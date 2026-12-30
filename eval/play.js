// Headless play, time warp and state warp. Complete runs still start from the level; everything else can jump to a state.
//   node eval/play.js E1M1 [--bot regular] [--seed 1] [--diff 1] [--seconds 900]
//   node eval/play.js episode [--bot regular] [--diff 1]
//   node eval/play.js E1M1 --seconds 20 --save eval/runs/moment.json
//   node eval/play.js load eval/runs/moment.json --seconds 10 --bot veteran
//   node eval/play.js E1M1 --beat street --kit shotgun --seconds 15
//   node eval/play.js E1M1 --at 3.6,11.5 --seconds 12
//   node eval/play.js compare --setup eval/setups/street.json --levels E1M1,X1 --kits pistol,shotgun --diffs 1
// A complete run from the start is the default. --beat, --at, --keep, load and compare are state warps, not full runs.
'use strict';
const fs = require('fs'), path = require('path');
const { load } = require('./headless.js');

const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; };
const flag = (k) => argv.includes('--' + k);
const pos = argv.filter((a, i) => !a.startsWith('--') && !(i && argv[i - 1].startsWith('--')));
const DIFF = { easy: 0, '0': 0, '': 1, '1': 1, hard: 2, '2': 2 };

const boot = () => {
  const g = load({ maps: process.env.SLUG_MAPS ? process.env.SLUG_MAPS.split(path.delimiter).filter(Boolean) : [] });
  for (const f of ['tools/playtest.js', 'eval/bot.js', 'eval/routes.js', 'eval/state.js', 'eval/telemetry.js']) g.file(f);
  return g;
};

const playOnce = (g, open, seconds) => {
  g.ctx.__open = open;
  g.run('Telemetry.open(__open)');
  const t0 = Date.now();
  const cap = seconds ?? (open.episode ? 3600 : 900);
  while (!g.run('Telemetry.over()') && g.run('Telemetry.now()') < cap) g.run('Telemetry.warp(0.5)');
  const wall = (Date.now() - t0) / 1000;
  const over = g.run('Telemetry.over()') || { win: false, why: 'ran out of time' };
  const stats = g.run('Telemetry.stats()');
  return { wall, sim: stats.seconds, over, stats, text: g.run('Telemetry.text()'), save: g.run('Telemetry.save()') };
};

const parseAt = (s) => s.split(',').map(Number);
const readJson = (f) => JSON.parse(fs.readFileSync(path.resolve(f), 'utf8'));

const main = () => {
  if (!pos[0] || pos[0] === 'help') {
    console.log(fs.readFileSync(__filename, 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));
    return;
  }
  const bot = opt('bot', 'regular'), seed = +opt('seed', 1), diff = DIFF[opt('diff', '1')] ?? 1;
  const seconds = opt('seconds') !== undefined ? +opt('seconds') : undefined;

  if (pos[0] === 'compare') {
    const setup = opt('setup') ? readJson(opt('setup')) : { kit: opt('kit', 'shotgun'), foes: [['goon', 6, 0], ['goon', 8, 1.5], ['goon', 7, -1.5]], foeOrigin: 'player', clearFoes: true, seconds: 10 };
    const levels = (opt('levels') || 'E1M1,X1').split(','), kits = (opt('kits') || setup.kit || 'pistol').split(','), diffs = (opt('diffs') || String(diff)).split(',').map((d) => DIFF[d] ?? +d);
    const rows = [];
    for (const level of levels) for (const kit of kits) for (const d of diffs) {
      const g = boot(); g.seed(seed * 7919 + 17);
      const spec = { ...setup, level, diff: d, kit, keep: false };
      const r = playOnce(g, { id: level, diff: d, bot, spec, god: !!setup.god }, seconds ?? setup.seconds ?? 10);
      rows.push({ level, kit, diff: d, wall: +r.wall.toFixed(2), sim: +r.sim.toFixed(1), hp: Math.round(r.stats.hp), kills: r.stats.kills, deaths: r.stats.deaths, over: r.over.why, at: r.stats.at });
    }
    console.log('setup comparison (state warp, not a full run)');
    for (const r of rows) console.log(`  ${r.level.padEnd(6)} ${String(r.kit).padEnd(8)} d${r.diff}  ${r.sim}s sim in ${r.wall}s  hp ${r.hp}  kills ${r.kills}  deaths ${r.deaths}  ${r.over}`);
    if (opt('out')) { fs.mkdirSync(path.dirname(path.resolve(opt('out'))), { recursive: true }); fs.writeFileSync(path.resolve(opt('out')), JSON.stringify({ setup, rows }, null, 2)); }
    return;
  }

  const g = boot(); g.seed(seed * 7919 + 17);
  let open;
  if (pos[0] === 'load') {
    const snap = readJson(pos[1]);
    open = { id: snap.level, diff: snap.diff, bot, state: snap };
  } else if (pos[0] === 'episode') {
    open = { id: 'EPISODE', diff, bot, episode: true };
  } else {
    open = { id: pos[0], diff, bot };
    if (opt('beat')) open.beat = opt('beat');
    if (opt('room')) open.room = opt('room');
    if (opt('at')) open.at = parseAt(opt('at'));
    if (opt('kit')) open.kit = opt('kit');
    if (opt('hp')) open.hp = +opt('hp');
    if (flag('god')) open.god = true;
    if (opt('state')) open.state = readJson(opt('state'));
  }

  const r = playOnce(g, open, seconds);
  if (opt('save')) { const f = path.resolve(opt('save')); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(r.save)); console.log('saved ' + f); }
  const speed = r.sim / Math.max(0.001, r.wall);
  console.log(`${open.id || r.stats.level}  ${r.over.win ? 'won' : 'stopped'}: ${r.over.why}`);
  console.log(`  sim ${r.sim.toFixed(1)}s in ${r.wall.toFixed(2)}s wall (${speed.toFixed(1)}x real time)  hp ${Math.round(r.stats.hp)}  deaths ${r.stats.deaths}  kills ${r.stats.kills}`);
  console.log('  ' + r.text);
};

main();
