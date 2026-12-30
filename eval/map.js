// The map designer's one command: the static rules, bot playtests with a table for each beat, and a picture from above.
//   node eval/map.js X2                       a level by id
//   node eval/map.js maps/mine.js             a map file, wherever it is
//     --seeds 5  --bots regular,veteran,rookie,nosy  --diff 1  --out eval/runs/map  --no-picture
//     --views   also a sheet of what the player sees at each beat of a kit map, from the real game in a browser
// The picture needs Playwright; everything else needs Node only.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

const DIFF = ['-easy', '', '-hard'];
const play = async ({ id, diff, bot, seed }) => {
  const fw = require('./framework.js'), r = await fw.open({ warp: id + DIFF[diff], seed, bot }, process.env.SLUG_SPOIL || null);
  const { low: LOW, back: BACK } = fw.heuristics; let low = null, close = 0; // a close call, as eval/kit/interest.js counts it
  while (!r.over() && r.now() < fw.tempo.limit) { r.step(fw.tempo.look); const h = r.look().health; if (low !== null && h >= low + BACK) { close++; low = null; } if (h <= LOW && (low === null || h < low)) low = h; }
  return { close, bot, seed, over: r.over() || { win: false, why: 'ran out of time' }, ...r.stats(), over_: undefined };
};

if (!isMainThread) {
  play(workerData).then((v) => parentPort.postMessage(JSON.parse(JSON.stringify(v))));
} else {
  const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; };
  const target = argv.find((a, i) => !a.startsWith('--') && !(i && argv[i - 1].startsWith('--') && !['--no-picture', '--views'].includes(argv[i - 1])));
  if (!target) { console.error('Name a level id or a map file. See the top of eval/map.js.'); process.exit(2); }
  const file = target.endsWith('.js') ? path.resolve(target) : null;
  if (file && path.dirname(file) !== path.join(__dirname, '..', 'maps')) process.env.SLUG_MAPS = file;
  const { load } = require('./headless.js');
  const g = load({ maps: process.env.SLUG_MAPS ? [process.env.SLUG_MAPS] : [] });
  g.file('tools/playtest.js');
  const id = file ? /MapKit\.register\(\{\s*id:\s*'([^']+)'/.exec(fs.readFileSync(file, 'utf8'))[1] : target;
  const i = g.run(`LEVELS.findIndex((l) => l.id === ${JSON.stringify(id)})`);
  if (i < 0) { console.error('No level ' + id); process.exit(2); }
  const size = g.run(`LEVELS[${i}].size || 'level'`), diff = +opt('diff', 1);

  const main = async () => {
    console.log(`== ${id}: rules read from the built level`);
    const checked = JSON.parse(g.run(`JSON.stringify(MapCheck.check(${i}).rules)`)), bad = checked.filter((r) => !r.ok);
    console.log(bad.length ? bad.map((r) => `  FAIL ${r.rule}  ${r.what}: ${r.value} (want ${r.want})`).join('\n') : `  all ${checked.length} pass`);

    const bots = opt('bots', 'regular,veteran,rookie,nosy').split(','), seeds = +opt('seeds', 5);
    const jobs = bots.flatMap((bot) => Array.from({ length: seeds }, (_, n) => ({ id, diff, bot, seed: n + 1 }))), done = [];
    let next = 0;
    await Promise.all(Array.from({ length: Math.min(jobs.length, Math.max(1, os.cpus().length)) }, async () => {
      while (next < jobs.length) { const n = next++; done[n] = await new Promise((ok, no) => { const w = new Worker(__filename, { workerData: jobs[n] }); w.once('message', ok); w.once('error', no); }); }
    }));

    const mean = (a) => a.reduce((n, v) => n + v, 0) / (a.length || 1), f1 = (v) => v.toFixed(1);
    console.log(`\n== playtests, difficulty ${diff}, ${seeds} seeds a bot`);
    for (const bot of bots) {
      const R = done.filter((r) => r.bot === bot);
      console.log(`  ${bot.padEnd(8)} won ${R.filter((r) => r.win).length}/${R.length}  ${f1(mean(R.map((r) => r.seconds)) / 60)} min  ${f1(mean(R.map((r) => r.deaths)))} deaths  ${f1(mean(R.map((r) => r.close)))} close calls`);
    }
    for (const r of done.filter((q) => !q.win)) console.log(`  ${r.bot} seed ${r.seed}: ${r.over.why}`);

    const lost = [...new Set(done.flatMap((r) => (r.lost || []).map((t) => `${r.bot}: ${t}`)))];
    if (lost.length) console.log('\n== objective on screen for 20 s or more after it was done, nobody about\n' + lost.map((t) => '    ' + t).join('\n'));
    const nosy = done.filter((r) => r.errands && r.errands.length);
    if (nosy.length) {
      const all = nosy.flatMap((r) => r.errands), n = (k, h) => all.filter((e) => e[0] === k && (!h || e[2] === h)).length;
      console.log(`\n== off the plan (nosy): pressed ${n('press', 'pressed')} things, got up on ${n('climb', 'got up')} of ${n('climb')} ledges it tried`);
      console.log('  what shut doors said. Would a stranger know what to do next?');
      const seen = new Map(); for (const [d, t] of nosy.flatMap((r) => r.doors)) seen.set(d + ': ' + t, (seen.get(d + ': ' + t) || 0) + 1); for (const [t] of seen) console.log('    ' + t);
    }

    // the beats, in the order first reached, for the middle bot if it played
    const who = bots.includes('regular') ? 'regular' : bots[0], R = done.filter((r) => r.bot === who), names = [...new Set(R.flatMap((r) => Object.keys(r.beats)))];
    console.log(`\n== beat by beat (${who}, means; "lull" is time with nothing after the player)`);
    console.log('  beat             seconds  lull  damage  deaths  kills  shots');
    for (const b of names) { const B = R.map((r) => r.beats[b]).filter(Boolean), m = (k) => mean(B.map((q) => q[k])); console.log(`  ${b.slice(0, 16).padEnd(16)} ${f1(m('seconds')).padStart(7)} ${f1(m('lull')).padStart(5)} ${String(Math.round(m('damage'))).padStart(7)} ${f1(m('deaths')).padStart(7)} ${f1(m('kills')).padStart(6)} ${String(Math.round(m('shots'))).padStart(6)}`); }

    const out = path.resolve(opt('out', path.join(__dirname, 'runs', 'map')));
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, id + '.json'), JSON.stringify({ id, diff, rules: checked, runs: done }));
    if (!argv.includes('--no-picture')) await picture(out, done);
    if (argv.includes('--views')) await views(out);
  };

  const picture = async (out, runs) => {
    const d = JSON.parse(g.run(`(() => { const s = MapCheck.stats(${i}), W = G.world; return JSON.stringify({
      bounds: W.bounds,
      sectors: W.sectors.map((q) => ({ l: q.loops[0], f: q.f, hurt: !!(q.hurt || q.drown), push: !!q.push, door: !!q.upT, secret: !!q.secret })),
      seen: s.fights.flatMap((f) => f.cells.map((c, n) => [c.x, c.z, f.seen[n]])),
      props: W.props.filter((p) => p.alive && p.solid).map((p) => [p.x0, p.z0, p.x1, p.z1, p.type]),
      pickups: G.pickups.map((q) => [q.x, q.z, q.type]), foes: G.enemies.map((e) => [e.x, e.z, e.type]),
      beats: G.level.spec ? G.level.spec.beats.map((b) => [b.at[0], b.at[1], b.id + ' (' + b.kind + ')']) : [],
      start: [G.player.x, G.player.z] }); })()`));
    const [x0, z0, x1, z1] = d.bounds, k = Math.min(14, 1600 / (x1 - x0), 1100 / (z1 - z0)), X = (x) => ((x - x0) * k + 10).toFixed(1), Z = (z) => ((z - z0) * k + 10).toFixed(1);
    const W = Math.ceil((x1 - x0) * k + 20), H = Math.ceil((z1 - z0) * k + 40), dot = (x, z, r, c) => `<circle cx="${X(x)}" cy="${Z(z)}" r="${r}" fill="${c}"/>`, text = (x, z, t, c = '#fff', s = 11) => `<text x="${X(x)}" y="${Z(z)}" fill="${c}" font-size="${s}" font-family="monospace" font-weight="bold" text-anchor="middle">${t}</text>`;
    const svg = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" style="background:#111">`,
      ...d.sectors.map((q) => `<polygon points="${q.l.map(([x, z]) => X(x) + ',' + Z(z)).join(' ')}" fill="${q.hurt ? '#7a2630' : q.push ? '#6a5a20' : q.door ? '#c9a24a' : `hsl(220,12%,${Math.max(20, Math.min(70, 34 + q.f * 9))}%)`}" stroke="${q.secret ? '#ffd24a' : '#000'}" stroke-width="${q.secret ? 2 : 1}"/>`),
      ...d.seen.map(([x, z, v]) => `<rect x="${X(x - 0.7)}" y="${Z(z - 0.7)}" width="${1.4 * k}" height="${1.4 * k}" fill="#ff3c28" opacity="${(v * 0.55).toFixed(2)}"/>`),
      ...d.props.map(([a, b, c, e]) => `<rect x="${X(a)}" y="${Z(b)}" width="${((c - a) * k).toFixed(1)}" height="${((e - b) * k).toFixed(1)}" fill="#8fd0ff" opacity="0.85"/>`),
      ...d.pickups.map(([x, z, t]) => dot(x, z, 3, /key/.test(t) ? '#ffd24a' : '#4ade80')),
      ...d.foes.map(([x, z, t]) => dot(x, z, 5, '#ff3b30') + text(x, z - 0.6, t.slice(0, 3))),
      ...runs.flatMap((r) => r.fired.filter((q) => q[2] > 0.3).map(([x, z, t]) => `<circle cx="${X(x)}" cy="${Z(z)}" r="${Math.min(9, 1 + Math.sqrt(t) * 1.5).toFixed(1)}" fill="#22d3ee" opacity="0.3"/>`)),
      ...runs.flatMap((r) => r.spots.map(([x, z]) => text(x, z, 'X', '#ff4dff', 16))),
      ...runs.filter((r) => !r.win).map((r) => text(r.at[0], r.at[1], 'STUCK', '#ffff00', 13)),
      ...d.beats.map(([x, z, t], n) => text(x, z + (n % 2 ? 2.6 : 1.4), n + 1 + ' ' + t, '#ffe08a')),
      dot(...d.start, 6, '#fff'), text(d.start[0], d.start[1] - 0.9, 'START'),
      `<text x="10" y="${H - 10}" fill="#aaa" font-size="12" font-family="monospace">red: seen from much of the fight. blue: solid props. cyan: where bots fired from. X: a death. green: pickups.</text></svg>`].join('\n');
    const svgFile = path.join(out, id + '.svg'), png = path.join(out, id + '.png');
    fs.writeFileSync(svgFile, svg);
    let chromium; try { ({ chromium } = require('playwright')); } catch { console.log('\nPicture (no Playwright, so SVG only): ' + svgFile); return; }
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } });
    await p.setContent('<body style="margin:0">' + svg); await p.screenshot({ path: png }); await b.close();
    console.log('\nPicture: ' + path.relative(process.cwd(), png));
  };

  // the real game in a browser: stand where each beat begins and look on to the next
  const views = async (out) => {
    const spots = JSON.parse(g.run(`JSON.stringify((() => { const m = LEVELS[${i}].spec; if (!m) return []; return m.beats.map((b, n) => { const to = (m.beats[n + 1] || m.beats[n - 1]).at, from = n ? m.beats[n - 1].at : m.start; const dx = to[0] - b.at[0], dz = to[1] - b.at[1]; return [b.at[0], b.at[1], Math.atan2(-dx, -dz)]; }); })())`));
    if (!spots.length) return console.log('Views: only kit maps say where their beats are.');
    const { chromium } = require('playwright'), root = path.join(__dirname, '..');
    const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on('pageerror', (e) => console.log('page error: ' + e.message));
    await p.route(/^https?:/, (r) => r.abort()); // the game falls back to vendor/
    await p.goto('file://' + path.join(root, 'index.html'));
    await p.waitForFunction(() => typeof G !== 'undefined' && typeof LEVELS !== 'undefined' && typeof R !== 'undefined' && !!R.decals, null, { timeout: 90000 });
    const mapFile = process.env.SLUG_MAPS || null, have = await p.evaluate((x) => LEVELS.some((l) => l.id === x), id);
    for (const f of ['tools/dbg.js', ...(have ? [] : ['js/mapkit.js', ...(mapFile ? [mapFile] : fs.readdirSync(path.join(root, 'maps')).map((n) => 'maps/' + n))])]) await p.addScriptTag({ content: fs.readFileSync(path.resolve(root, f), 'utf8') });
    await p.evaluate(([x, s]) => { T.level(LEVELS.findIndex((l) => l.id === x)); T.quiet(); HUD.card.t = 0; T.sheet(s, 3); }, [id, spots]);
    await p.waitForTimeout(500);
    const png = path.join(out, id + '-views.png'); await p.screenshot({ path: png }); await b.close();
    console.log('Views: ' + path.relative(process.cwd(), png));
  };

  main().catch((e) => { console.error(e); process.exit(1); });
}
