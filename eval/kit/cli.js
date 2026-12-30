// The commands every framework has. A game's eval/run.js is one line: require('./kit/cli.js').main(require.resolve('./framework.js'))
'use strict';
const fs = require('fs'), path = require('path'), store = require('./store.js'), D = require('./dossier.js'), R = require('./report.js'), J = require('./judge.js'), { Session, resolve } = require('./session.js'), { sumUp } = require('./interest.js');
const FIRST = `${require('./product.json').name}'s kit is a recommendation. Develop the framework that is right for your game yourself: see kit/README.md.`;
const HELP = `${FIRST}

Playing (costs no tokens)
  about                                   bots, starting points, signals, actions
  check   [--warps a,b]                   does the framework keep its promises: runs repeat, going back works
  play    <batch> [--bots a,b] [--warps a,b] [--seeds 8] [--seconds n] [--spoiled 1]
  report  <batch>                         table, design rules, the runs worth a look
  compare <before> <after>                two batches of the same recipes: what changed by more than luck. Exit 1 if a design rule broke
Taking over a run
  live new [--warp w] [--bot b] [--seed n] | live from <batch> <run> <second>
  live state | to <second> | on <seconds> | back <second> | bot <name> | do <json> | look <file.jpg>
Judging (costs tokens)
  pack    <batch> [--limit 12000] [--pictures 3]     write the dossier, and send nothing
  judge   <batch> [--model sonnet] [--daily 2]       pack it, ask, check the citations
  accept  <batch> <verdict.json> --model <name>      check a verdict that came another way
  trial   <good batch> <spoiled batch>               did the judge tell them apart? Both must have verdicts
  judges                                             each model's record so far
  next    <batch>                                    play what the last verdict asked for, as batch <batch>-next`;

const showRules = R => { for (const r of R) console.log(`  ${r.ok === null ? '  - ' : r.ok ? 'pass' : r.proposed ? ' ask' : 'FAIL'}  ${r.id.padEnd(4)} ${r.text}${r.saw ? `\n              ${r.saw}` : ''}`); return R.filter(r => r.ok === false && !r.proposed).length; };
async function main(framework) {
  const fw = require(framework), argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; }, pos = argv.filter((a, i) => !a.startsWith('--') && !(i && argv[i - 1].startsWith('--'))), [cmd, ...a] = pos;
  const list = (k, all) => { const v = opt(k); if (!v) return all; const l = v.split(','), no = l.filter(x => !all.includes(x)); if (no.length) throw new Error(`No ${k.slice(0, -1)} called ${no.join(', ')}. There are: ${all.join(', ')}`); return l; };
  const at = (b, ...f) => path.join(store.dir(fw), b, ...f), save = (f, x) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, x); return path.relative(process.cwd(), f); };
  const rules = runs => R.rules(fw, runs);
  const play = async (batch, jobs) => {
    if (/[^\w.-]/.test(batch || '/')) throw new Error('A batch name is letters, digits, dots and dashes'); const { playAll } = require('./pool.js'), t = Date.now(), build = store.build(fw), ruler = store.ruler(fw); jobs.forEach(j => { j.build = build; j.ruler = ruler; });
    const all = await playAll(framework, jobs, { workers: +opt('workers') || undefined, tell: (n, of) => { if (process.stderr.isTTY) process.stderr.write(`\r${n}/${of}`); } }), bad = all.filter(r => r.error), ok = all.filter(r => !r.error); bad.slice(0, 5).forEach(r => console.log(`FAILED ${r.id}: ${r.error}`)); if (!ok.length) throw new Error('No run finished');
    const f = store.write(fw, batch, ok); console.log(`${ok.length} runs on build ${build} in ${((Date.now() - t) / 1000).toFixed(0)} s, ${bad.length} failed. ${(fs.statSync(f).size / 1024).toFixed(0)} KB in ${path.relative(process.cwd(), f)}`); return bad.length;
  };
  const jobs = (B, W, seeds, seconds) => B.flatMap(bot => W.flatMap(warp => Array.from({ length: seeds }, (_, i) => ({ id: `${bot}-${warp}-${i + 1}`, recipe: { warp, seed: i + 1, bot, ...(opt('spoiled') ? { spoiled: true } : {}) }, seconds }))));
  const recreate = async (run, t) => { if (run.build !== store.build(fw)) console.log(`Note: ${run.id} was played on build ${run.build}, and this is ${store.build(fw)}. The moment may differ.`); const s = await Session.open(fw, resolve(run.recipe)); await s.to(t); return s; };
  const pictures = async (batch, picks, n) => { // the strongest moments of the chosen runs, one run after another
    if (!fw.capture || !n) return []; const want = []; for (let i = 0; want.length < n && i < 4; i++) for (const p of picks) { const m = [...p.run.sum.moments].sort((x, y) => y.score - x.score)[i]; if (m && want.length < n) want.push({ run: p.run, m }); }
    const states = [], out = []; for (const { run, m } of want) { const t = m.kind === 'end' ? Math.max(run.start, m.t - 2 * fw.tempo.look) : m.t, s = await recreate(run, t); // just before the end: after it there is nothing left to see
      if (!s.canSave) throw new Error('Pictures need a world that can save'); states.push(await s.world.save()); await s.close(); out.push({ run: run.id, t: +t.toFixed(2), why: `${m.kind === 'end' ? 'just before the end' : m.kind}: ${m.text}`, file: at(batch, 'pictures', `${run.id.replace(/[^\w-]/g, '_')}-${Math.round(t)}.jpg`) }); }
    if (out.length) fs.mkdirSync(at(batch, 'pictures'), { recursive: true }); if (out.length) await fw.capture(states, out.map(o => o.file)); return out;
  };
  const pack = async batch => { const runs = store.read(fw, batch), picks = D.pick(fw, runs), pics = await pictures(batch, picks, +opt('pictures', 3)), d = D.write(fw, runs, picks, pics, { limit: +opt('limit', 12000), size: fw.pictureSize, rules: rules(runs) }); save(at(batch, 'dossier.md'), d.text + '\n' + d.pictures.map(p => `\nPicture: run ${p.run} at ${p.t} s, ${p.why}: pictures/${path.basename(p.file)}`).join('')); save(at(batch, 'brief.md'), J.brief(fw)); save(at(batch, 'schema.json'), JSON.stringify(J.schema(fw), null, 1)); console.log(`Dossier: about ${d.tokens} tokens, ${d.pictures.length} pictures, ${picks.length} of ${runs.length} runs.${d.cut.length ? ` Left out: ${d.cut.join(', ')}.` : ''}\n${path.relative(process.cwd(), at(batch, 'dossier.md'))}`); return { runs, d }; };
  const tell = v => { for (const [k, s] of [['FUN', v.fun], ['BALANCE', v.balance], ...Object.entries(v.aspects)]) console.log(`${k.padEnd(12)} ${s.score}/7  ${s.verdict}\n${s.evidence.map(e => `               ${e.run} ${e.t} s: ${e.what}`).join('\n')}`); for (const d of v.dull) console.log(`dull         ${d.run} ${d.from}-${d.to} s: ${d.why}`); for (const c of v.changes) console.log(`change       ${c.change} (should move: ${c.should_move})`); for (const n of v.next) console.log(`next         ${n.bot} from ${n.warp}, ${n.seeds} seeds: ${n.why}`); for (const n of v.refused) console.log(`refused      ${n.bot} from ${n.warp}: ${n.refused}`); for (const u of v.unsure) console.log(`unsure       ${u}`); console.log(v.faults.length ? `NOT SUPPORTED BY THE RECORDING\n  ${v.faults.join('\n  ')}` : 'Every citation is in the recording.'); };

  if (cmd === 'about') { console.log(`${fw.title}\n${fw.promise}`); for (const [h, o] of [['Bots', fw.bots], ['Starting points', fw.warps], ['Signals', fw.signals], ['Actions', fw.actions]]) { console.log(`\n${h}`); for (const [k, v] of Object.entries(o || {})) console.log(`  ${k.padEnd(12)} ${typeof v === 'string' ? v : v.intent ? `${v.intent} Skill: ${v.skill}. Help: ${v.help || 'none'}` : `${v.role}: ${v.text}`}`); } const H = require('./heuristics.js'); console.log('\nHeuristics, which this game may set for itself'); for (const [k, h] of Object.entries(H.HEURISTICS)) console.log(`  ${k.padEnd(12)} ${H.value(fw, k)}${H.value(fw, k) !== h.value ? ` (the kit has ${h.value})` : ''}: ${h.means}. Can mislead: ${h.wrong}`); return 0; }
  if (cmd === 'check') { const bad = (await require('./check.js').check(fw, { warps: list('warps', Object.keys(fw.warps)), tell: console.log })).some(r => !r.ok); console.log(bad ? '\nSomething in the plumbing does not hold.' : `\nThe plumbing works. Whether this framework measures what matters in this game is yours to judge. ${FIRST}`); return bad ? 1 : 0; }
  if (cmd === 'play') return play(a[0], jobs(list('bots', Object.keys(fw.bots)), list('warps', Object.keys(fw.warps).slice(0, 1).concat(opt('warps') ? Object.keys(fw.warps).slice(1) : [])), +opt('seeds', 8), +opt('seconds') || undefined));
  if (cmd === 'report') { const runs = store.read(fw, a[0]); console.log(D.table(D.rows(fw, runs)) + '\n\nDesign rules'); const bad = showRules(rules(runs)); console.log('\nWorth a look'); for (const p of D.pick(fw, runs)) console.log(`  ${p.run.id}: ${p.why}\n    ${p.run.sum.moments.map(m => `${Math.round(m.t)} ${m.kind}`).join(', ')}`); return bad ? 1 : 0; }
  if (cmd === 'compare') {
    const B = store.read(fw, a[0]), A = store.read(fw, a[1]), c = require('./compare.js').compare(fw, B, A); console.log(`${c.pairs} pairs of runs, build ${B[0].build} and build ${A[0].build}${c.unpaired ? `, ${c.unpaired} runs without a partner left out` : ''}`); if (!c.pairs) throw new Error('The batches share no recipes'); const S = c.rows.filter(r => r.sure); for (const r of S) console.log(`  ${r.bot.padEnd(12)} ${r.measure.padEnd(13)} ${+r.before.toFixed(3)} to ${+r.after.toFixed(3)}  (${r.runs} runs)`); if (!S.length) console.log('  Nothing changed by more than luck could explain in this many runs. A small change could still be hiding.');
    const was = rules(B), now = rules(A), broke = now.filter((r, i) => r.ok === false && !r.proposed && was[i].ok !== false), mended = now.filter((r, i) => r.ok && was[i].ok === false); for (const r of broke) console.log(`  BROKE  ${r.id} ${r.text} ${r.saw}`); for (const r of mended) console.log(`  mended ${r.id} ${r.text} ${r.saw}`); return broke.length ? 1 : 0;
  }
  if (cmd === 'pack') { await pack(a[0]); return 0; }
  if (cmd === 'judge') { const { runs, d } = await pack(a[0]), v = await J.judge(fw, runs, d, { model: opt('model', 'sonnet'), daily: +opt('daily', 2) }); save(at(a[0], 'verdict.json'), JSON.stringify(v, null, 1)); console.log(v.again ? 'Already judged: nothing was sent.\n' : `$${v.cost.usd.toFixed(3)}, ${v.cost.in} tokens in, ${v.cost.out} out. Today: $${J.spent(fw).toFixed(2)}\n`); if (!v.again) J.noteVerdict(fw, a[0], v); tell(v); return 0; }
  if (cmd === 'accept') { const model = opt('model'); if (!model) throw new Error('Say who judged: --model <name>'); const v = { model, kit: J.kit(), ...J.check(fw, store.read(fw, a[0]), JSON.parse(fs.readFileSync(a[1], 'utf8'))) }; J.noteVerdict(fw, a[0], v); save(at(a[0], 'verdict.json'), JSON.stringify(v, null, 1)); tell(v); return v.faults.length ? 1 : 0; }
  if (cmd === 'next') { const v = JSON.parse(fs.readFileSync(at(a[0], 'verdict.json'), 'utf8')); if (!v.next.length) { console.log('The last verdict asked for nothing.'); return 0; } const J2 = v.next.flatMap(n => jobs([n.bot], [n.warp], n.seeds, n.seconds)), seen = new Set(); return play(`${a[0]}-next`, J2.filter(j => !seen.has(j.id) && seen.add(j.id))); }
  if (cmd === 'trial') { const [g, s] = a.map(b => JSON.parse(fs.readFileSync(at(b, 'verdict.json'), 'utf8'))); if (g.model !== s.model) throw new Error(`Two judges: ${g.model} and ${s.model}`); const sum = v => v.fun.score + v.balance.score, right = sum(g) > sum(s); J.note(fw, { trial: true, model: g.model, good: sum(g), spoiled: sum(s), how: fw.spoil && fw.spoil.how, right }); console.log(`${g.model} gave ${sum(g)} to the good batch and ${sum(s)} to the spoiled one: ${right ? 'told apart' : 'NOT told apart'}`); return right ? 0 : 1; }
  if (cmd === 'judges') { console.log(D.table(J.record(fw))); return 0; }
  if (cmd === 'live') {
    const f = path.join(store.dir(fw), 'live.json'), [what, x, y, z] = a; let recipe, now;
    if (what === 'new') recipe = { warp: opt('warp', Object.keys(fw.warps)[0]), seed: +opt('seed', 1), bot: opt('bot', 'none') };
    else if (what === 'from') { const r = store.read(fw, x).find(q => q.id === y); if (!r) throw new Error(`No run ${y} in ${x}`); if (r.build !== store.build(fw)) console.log(`Note: played on build ${r.build}, not this one.`); recipe = resolve({ from: r.recipe, at: +z }); now = +z; }
    else { if (!fs.existsSync(f)) throw new Error('No run is open. Start with: live new'); ({ recipe, now } = JSON.parse(fs.readFileSync(f, 'utf8'))); }
    const s = await Session.open(fw, recipe); if (now !== undefined) await s.to(now); const t = await s.world.now(), n0 = s.events.length; let no = null;
    if (what === 'to') await s.to(+x); else if (what === 'on') await s.to(t + +x); else if (what === 'back') await s.rewind(+x); else if (what === 'bot') no = await s.do({ bot: x }); else if (what === 'do') no = await s.do({ act: JSON.parse(x) }); else if (what === 'look') { await fw.capture([await s.world.save()], [path.resolve(x)]); console.log(path.resolve(x)); } else if (!['new', 'from', 'state'].includes(what)) throw new Error(HELP);
    if (no) console.log(`Refused: ${no}`); if (what === 'to' || what === 'on') for (const e of s.events.slice(n0).filter(e => e.weight >= 1).slice(-20)) console.log(`${e.t.toFixed(1).padStart(8)}  ${e.text}`);
    const r = await s.record(), over = await s.world.over(); save(f, JSON.stringify({ recipe: r.recipe, now: r.end })); console.log(`${r.end} s${over ? `, over: ${require('./interest.js').outcome(over)}, ${over.why}` : ''}\n${await s.world.text()}`); await s.close(); return no ? 1 : 0;
  }
  console.log(HELP); return cmd ? 1 : 0;
}
module.exports = { showRules, main: f => main(f).then(c => { process.exitCode = c ? 1 : 0; }, e => { console.error(e.message); process.exitCode = 1; }), sumUp };
