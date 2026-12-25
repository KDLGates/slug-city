// The supervisor: reads tapes of bot runs and says how much fun they were, and what to try next.
//   node tools/supervisor/judge.mjs serve                 receive tapes from the browser into playtests/
//   node tools/supervisor/judge.mjs pack  <run> ...       write each tape as a page a person (or any chat) can read
//   node tools/supervisor/judge.mjs score <run> ...       ask Claude, three votes a tape      (--votes n, --dry)
//   node tools/supervisor/judge.mjs versus <a> <b>        which run was more fun? asked both ways round (--dry)
//   node tools/supervisor/judge.mjs report                all verdicts together, checks on the judge, and what to run next
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, '..', '..', 'playtests'), MODEL = 'claude-opus-5-5', PRICE = { in: 4, out: 20 }; // dollars per million tokens
const args = process.argv.slice(2), cmd = args.shift(), flag = (n) => args.includes('--' + n), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1]; };
const names = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--votes');
const ASPECTS = ['tension', 'pacing', 'variety', 'power', 'fairness', 'clarity', 'character'];
const read = (n, f) => JSON.parse(fs.readFileSync(path.join(OUT, n, f), 'utf8')), rubric = () => fs.readFileSync(path.join(HERE, 'rubric.md'), 'utf8');
const mean = (l) => l.reduce((a, b) => a + b, 0) / (l.length || 1), r1 = (v) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------- the tape as text. The judge is never told which build it is, or that a run was spoiled on purpose
function story(t) {
  const L = [`Level "${t.title}", ${t.difficulty}. ${t.minutes} minutes, ${t.finished ? 'reached the exit' : 'did not reach the exit'}. Deaths: ${t.deaths.length ? t.deaths.join('; ') : 'none'}.`, '', 'Totals', ...Object.entries(t.metrics).map(([k, v]) => `- ${k}: ${typeof v === 'object' ? Object.entries(v).map(([a, b]) => a + ' ' + b).join(', ') : v}`), '', 'Timeline (start second | place | health/armour | gun | most enemies seeing you, most firing | damage taken | kills | events)'];
  for (const b of t.beats) L.push([b.t, b.sec || 'dead', `${b.hp ?? 0}/${b.armor ?? 0}`, b.gun || '-', `${b.foes} see, ${b.firing} fire`, b.taken ? '-' + b.taken : '0', b.kills.join(', ') || '-', b.ev.join(' / ')].join(' | '));
  return L.join('\n');
}
const blocks = (n, t, label = '') => [{ type: 'text', text: `${label}<tape>\n${story(t)}\n</tape>\nPictures, in order:` }, ...t.shots.flatMap((s) => [{ type: 'text', text: `${s.t} s: ${s.why}` }, { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: fs.readFileSync(path.join(OUT, n, s.file)).toString('base64') } }])];

const obj = (p) => ({ type: 'object', properties: p, required: Object.keys(p), additionalProperties: false }), str = { type: 'string' }, int = { type: 'integer' }, seven = { type: 'integer', enum: [1, 2, 3, 4, 5, 6, 7] }, list = (items) => ({ type: 'array', items });
const VERDICT = obj({
  ...Object.fromEntries(ASPECTS.map((a) => [a, obj({ evidence: list(obj({ second: int, what: str })), score: seven })])), // evidence first, so that the score follows from it
  again: seven, best: obj({ second: int, what: str }), dull: list(obj({ from: int, to: int, why: str })), faults: list(str), changes: list(obj({ where: str, change: str, should_move: str })), unsure: list(str),
});
const VERSUS = obj({ first_better_at: list(str), second_better_at: list(str), more_fun: { type: 'string', enum: ['first', 'second', 'neither'] }, why: str });

// ---------------------------------------------------------------- asking
async function ask(content, schema, client) {
  const m = await client.beta.messages.create({
    model: MODEL, max_tokens: 16000, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default', // a declined tape is retried on another model
    thinking: { type: 'adaptive' }, output_config: { effort: 'high', format: { type: 'json_schema', schema } },
    system: [{ type: 'text', text: rubric(), cache_control: { type: 'ephemeral' } }], messages: [{ role: 'user', content }],
  });
  const usd = ((m.usage.input_tokens + (m.usage.cache_creation_input_tokens || 0) * 1.25) * PRICE.in + m.usage.output_tokens * PRICE.out) / 1e6;
  if (m.stop_reason !== 'end_turn') return { error: m.stop_reason, usd }; // cut off or declined: not a low score, no score at all
  return { verdict: JSON.parse(m.content.filter((b) => b.type === 'text').map((b) => b.text).join('')), usd, model: m.model };
}
async function connect() { let S; try { S = (await import('@anthropic-ai/sdk')).default; } catch { console.error('The Claude SDK is not installed. In tools/supervisor, run: npm install'); process.exit(1); } return [new S(), S]; }
async function trying(S, f) {
  try { return await f(); } catch (e) {
    if (e instanceof S.AuthenticationError) { console.error('Not signed in to the Claude API. Sign in with `ant auth login`, or set ANTHROPIC_API_KEY.'); process.exit(1); }
    if (e instanceof S.RateLimitError) return { error: 'rate limited' }; if (e instanceof S.APIConnectionError) return { error: 'no connection' }; if (e instanceof S.APIError) return { error: `API error ${e.status}: ${e.message}` }; if (e instanceof SyntaxError) return { error: 'unreadable answer' }; throw e;
  }
}
// Does the evidence exist? A judge who quotes seconds that are not on the tape was not reading it
const check = (v, t) => { const end = t.beats.at(-1).t + 12, S = ASPECTS.flatMap((a) => v[a].evidence.map((e) => e.second)); return { cited: S.length, bad: S.filter((s) => s < 0 || s > end).length, bare: ASPECTS.filter((a) => !v[a].evidence.length) }; };
const guess = (n, t) => Math.round((rubric().length + story(t).length) / 3.3 + t.shots.length * 420); // rough: a 640x480 picture is about 410 tokens
const save = (n, v) => { const f = path.join(OUT, n, 'verdicts.json'), l = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : []; l.push(v); fs.writeFileSync(f, JSON.stringify(l, null, 1)); };

const commands = {
  serve() {
    http.createServer((q, s) => {
      const from = q.headers.origin || '', local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(from); s.setHeader('Access-Control-Allow-Origin', local ? from : 'null'); if (q.method !== 'POST' || q.url !== '/tape' || !local) { s.writeHead(q.method === 'OPTIONS' ? 204 : 404); return s.end(); }
      let d = ''; q.on('data', (c) => { d += c; if (d.length > 3e7) q.destroy(); }); q.on('end', () => {
        try { const t = JSON.parse(d); if (!/^[\w-]{1,60}$/.test(t.name)) throw new Error('bad name'); const dir = path.join(OUT, t.name); fs.mkdirSync(dir, { recursive: true }); t.shots.forEach((x, i) => { x.file = `shot-${String(i + 1).padStart(2, '0')}.jpg`; fs.writeFileSync(path.join(dir, x.file), Buffer.from(x.jpg, 'base64')); delete x.jpg; }); const v = path.join(dir, 'verdicts.json'); if (fs.existsSync(v)) fs.unlinkSync(v); fs.writeFileSync(path.join(dir, 'tape.json'), JSON.stringify(t, null, 1)); console.log('saved', t.name); s.end('saved'); } catch (e) { s.writeHead(400); s.end(String(e.message)); }
      });
    }).listen(8431, '127.0.0.1', () => console.log('waiting for tapes on 127.0.0.1:8431'));
  },
  pack() { for (const n of names) { const t = read(n, 'tape.json'); fs.writeFileSync(path.join(OUT, n, 'tape.md'), rubric() + '\n---\n\n' + story(t) + '\n\n' + t.shots.map((s) => `${s.t} s: ${s.why}\n\n![](${s.file})`).join('\n\n')); console.log(path.join('playtests', n, 'tape.md'), guess(n, t) + ' tokens or so'); } },
  async score() {
    const votes = +opt('votes', 3), est = names.reduce((a, n) => a + guess(n, read(n, 'tape.json')), 0) * votes; console.log(`${names.length} tapes, ${votes} votes each, about ${est} tokens in: roughly $${r1((est * PRICE.in + names.length * votes * 5000 * PRICE.out) / 1e6)}`); if (flag('dry')) return;
    const [client, S] = await connect(); let usd = 0;
    for (const n of names) { const t = read(n, 'tape.json'); for (let k = 0; k < votes; k++) { const a = await trying(S, () => ask([...blocks(n, t), { type: 'text', text: 'Judge this run.' }], VERDICT, client)); usd += a.usd || 0; if (a.error) { console.log(n, 'vote', k + 1, 'FAILED:', a.error); continue; } save(n, { by: a.model, verdict: a.verdict, check: check(a.verdict, t) }); console.log(n, 'vote', k + 1, ASPECTS.map((x) => x + ' ' + a.verdict[x].score).join(', '), 'again', a.verdict.again); } }
    console.log('spent $' + usd.toFixed(2)); commands.report();
  },
  async versus() {
    const [a, b] = names, A = read(a, 'tape.json'), B = read(b, 'tape.json'), end = { type: 'text', text: 'Which run would a person have enjoyed more? Judge the game, not the bot, and do not prefer a run for being longer.' }; if (flag('dry')) return console.log('two questions, about', 2 * (guess(a, A) + guess(b, B)), 'tokens in');
    const [client, S] = await connect(), won = { [a]: 0, [b]: 0, neither: 0 }; // asked both ways round: judges lean towards one side
    for (const [x, X, y, Y] of [[a, A, b, B], [b, B, a, A]]) { const v = await trying(S, () => ask([...blocks(x, X, 'First run\n'), ...blocks(y, Y, 'Second run\n'), end], VERSUS, client)); if (v.error) { console.log('FAILED:', v.error); continue; } won[v.verdict.more_fun === 'first' ? x : v.verdict.more_fun === 'second' ? y : 'neither']++; console.log(`${x} then ${y}: ${v.verdict.more_fun}. ${v.verdict.why}`); }
    console.log(won[a] === 2 ? a + ' wins both ways' : won[b] === 2 ? b + ' wins both ways' : 'no clear winner', JSON.stringify(won));
  },
  report() {
    if (!fs.existsSync(OUT)) return console.log('no tapes yet'); const rows = fs.readdirSync(OUT).filter((n) => fs.existsSync(path.join(OUT, n, 'verdicts.json'))).map((n) => { const t = read(n, 'tape.json'), V = read(n, 'verdicts.json'), s = (a) => V.map((v) => (a === 'again' ? v.verdict.again : v.verdict[a].score)); return { n, t, V, score: Object.fromEntries([...ASPECTS, 'again'].map((a) => [a, mean(s(a))])), spread: Math.max(...[...ASPECTS, 'again'].map((a) => Math.max(...s(a)) - Math.min(...s(a)))) }; });
    const pad = (s, k) => String(s).padEnd(k); console.log('\n' + pad('run', 22) + pad('level', 7) + pad('votes', 6) + ASPECTS.map((a) => pad(a, 10)).join('') + pad('again', 7) + 'spread'); for (const r of rows) console.log(pad(r.n, 22) + pad(r.t.level, 7) + pad(r.V.length, 6) + ASPECTS.map((a) => pad(r1(r.score[a]), 10)).join('') + pad(r1(r.score.again), 7) + r.spread);
    // Runs that were spoiled on purpose must score lower where it hurts, or the judge is not to be trusted
    const want = { toothless: 'tension', grinder: 'fairness', monotone: 'variety' }, plain = rows.filter((r) => !r.t.mod); console.log('\nCan the judge tell?'); let any = false; for (const r of rows.filter((r) => r.t.mod)) { const base = plain.filter((q) => q.t.level === r.t.level && q.t.difficulty === r.t.difficulty), a = want[r.t.mod]; if (!base.length) continue; any = true; const d = mean(base.map((q) => q.score[a])) - r.score[a]; console.log(`- ${r.t.mod}: ${a} ${r1(r.score[a])} against ${r1(mean(base.map((q) => q.score[a])))} for the honest run. ${d >= 1 ? 'Yes' : 'NO: do not trust its ' + a + ' scores'}`); } if (!any) console.log('- not tested: record a toothless, a grinder and a monotone run of the same level');
    const bad = rows.flatMap((r) => r.V.filter((v) => v.check && (v.check.bad || v.check.bare.length)).map(() => r.n)); if (bad.length) console.log('- evidence missing or made up in: ' + bad.join(', '));
    // what to run next: the weakest quality of each level, and the changes proposed for it
    console.log('\nNext'); for (const id of [...new Set(plain.map((r) => r.t.level))]) { const l = plain.filter((r) => r.t.level === id), low = ASPECTS.map((a) => [a, mean(l.map((r) => r.score[a]))]).sort((a, b) => a[1] - b[1])[0]; console.log(`- ${id}: weakest at ${low[0]} (${r1(low[1])}). Proposed:`); for (const c of l.flatMap((r) => r.V.flatMap((v) => v.verdict.changes)).slice(0, 6)) console.log(`    ${c.where}: ${c.change} (watch: ${c.should_move})`); }
    fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(rows.map(({ n, t, score, spread }) => ({ run: n, level: t.level, difficulty: t.difficulty, mod: t.mod, score, spread })), null, 1));
  },
};
if (!commands[cmd]) { console.log('serve | pack <run> | score <run> | versus <a> <b> | report'); process.exit(cmd ? 1 : 0); }
await commands[cmd]();
