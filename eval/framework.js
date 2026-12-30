// Slug City's playtesting framework, in the shape the kit in eval/kit plays. Read eval/README.md.
'use strict';
const path = require('path');
const { load, ROOT } = require('./headless.js');
const ruleset = require('./rules.js');

const DT = 1 / 60;
const DIFF = { easy: 0, '': 1, hard: 2 };
const BOTS = {
  rookie: { intent: 'Slow to react, poor aim, never kicks or uses the meter. Stands for a first evening.', skill: 'low', help: 'knows the way through' },
  regular: { intent: 'Keeps moving, grabs what is lying near, kicks what is close. The player the outcome rules are written for.', skill: 'middle', help: 'knows the way through' },
  veteran: { intent: 'Quick, accurate, goes for heads, uses cover and grenades.', skill: 'high', help: 'knows the way through' },
  careful: { intent: 'Middle skill. Hangs back and takes cover.', skill: 'middle', help: 'knows the way through' },
  rusher: { intent: 'Middle skill. Gets in close.', skill: 'middle', help: 'knows the way through' },
  camper: { intent: 'Middle skill. Stands where it arrives and shoots what comes: the lazy way, which a fight should punish.', skill: 'middle', help: 'knows the way through' },
  nosy: { intent: 'Middle skill. Wanders off the way through, climbs what can be climbed and presses whatever can be pressed, in any order. Finds what the others, who keep to the plan, cannot: scenes skipped, doors that stay shut, places with no way back.', skill: 'middle', help: 'knows the way through' },
};

const extra = () => (process.env.SLUG_MAPS ? process.env.SLUG_MAPS.split(path.delimiter).filter(Boolean) : []);
const boot = () => {
  const g = load({ maps: extra() });
  for (const f of ['tools/playtest.js', 'eval/bot.js', 'eval/routes.js', 'eval/state.js', 'eval/telemetry.js']) g.file(f);
  return g;
};
const levels = boot().run('LEVELS.map((l) => [l.id, l.size || "level"])');
const sizes = Object.fromEntries(levels.map(([id, size]) => [id, size]));

// a warp is a level id, with -easy or -hard for the other difficulties
const warps = {};
for (const id of Object.keys(sizes)) for (const d of Object.keys(DIFF)) warps[id + (d ? '-' + d : '')] = `${id} from the start, difficulty ${DIFF[d]}`;
const parse = (warp) => { const [id, d = ''] = warp.split('-'); return { id, diff: DIFF[d] }; };

const open = async ({ warp, seed = 1, bot = 'regular', ...rest }, spoiler = null) => {
  const g = boot(), parsed = warp === 'EPISODE' ? { id: 'E1M1', diff: 1, episode: true } : parse(warp);
  g.seed(seed * 7919 + 17);
  g.ctx.__open = { ...parsed, bot, spoiler, ...rest };
  g.run('Telemetry.open(__open)');
  return {
    now: () => g.run('Telemetry.now()'),
    over: () => g.run('Telemetry.over()'),
    step: (seconds) => g.run(`Telemetry.step(${Math.round(seconds / DT)})`),
    warp: (seconds) => g.run(`Telemetry.warp(${seconds})`),
    look: () => g.run('Telemetry.look()'),
    text: () => g.run('Telemetry.text()'),
    act: (c) => { g.ctx.__act = c; return g.run('Telemetry.act(__act)'); },
    bot: (name) => { g.ctx.__bot = name; return g.run('Telemetry.bot(__bot)'); },
    stats: () => g.run('Telemetry.stats()'),
    help: () => (g.run('Telemetry.helped()') ? 1 : 0),
    save: () => g.run('Telemetry.save()'),
    game: g,
  };
};

module.exports = {
  id: 'slug-city',
  title: 'Slug City',
  root: ROOT,
  promise: 'Fights that could go wrong, won by a player who feels unstoppable, in places somebody will want to tell a friend about.',
  tempo: { tick: DT, look: 0.5, beat: 6, dull: 14, keep: 60, limit: 900 },
  bots: BOTS,
  warps,
  signals: {
    health: { role: 'safety', text: 'health, with armour counting half' },
    pressure: { role: 'pressure', text: 'how many enemies are on the player, four being all of it' },
    choice: { role: 'choice', text: 'kinds of enemy in view, things to shoot or kick near, and guns with ammunition' },
    ammo: { role: 'info', text: 'ammunition in hand, as damage it could do, over 1000' },
    progress: { role: 'info', text: 'share of the route done' },
    enemies: { role: 'info', text: 'enemies awake' },
  },
  actions: { 'level': 'not used: play the run again with another warp' },
  aspects: {
    memorable: 'Is there a moment a player would tell a friend about, and which?',
    readability: 'Could the player see where to go, where to hide and what was hurting them?',
  },
  // the same game made worse on purpose, for trials of the judge and of these measures
  spoil: { how: 'enemies cannot hurt much: nothing is at stake', open: (o) => open(o, 'toothless') },
  rubric: path.join(__dirname, 'rubric.md'),
  heuristics: { low: 0.3, back: 0.25 },
  rules: ruleset(sizes),
  metrics: (run) => ({ deaths: run.events.filter((e) => e.kind === 'death').length, stuck: run.events.some((e) => e.kind === 'stuck') ? 1 : 0, kinds: run.events.filter((e) => e.kind === 'kind').length }),
  open: (o) => open(o, process.env.SLUG_SPOIL || null), // eval/faults.js plants one this way
};
