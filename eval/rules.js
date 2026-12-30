// What a batch of runs must show. The outcome numbers are docs/SPEC-MAPS.md's (O1-O4), written for the middle-skill bot;
// the rest are marked proposed until Kris agrees to them. A rule returns null when the batch has no runs of its kind.
'use strict';
const OUT = {
  level: { '-easy': { mins: [4, 9], deaths: [0, 1], close: [0, 4] }, '': { mins: [4.5, 10], deaths: [0, 2.5], close: [1, 6] }, '-hard': { mins: [5, 12], deaths: [1, 5], close: [3, 12] } },
  section: { '-easy': { mins: [1, 5], deaths: [0, 0.5], close: [0, 3] }, '': { mins: [1, 5], deaths: [0, 1.5], close: [0, 5] }, '-hard': { mins: [1.5, 6], deaths: [0, 3], close: [1, 9] } },
};
const mean = (a) => a.reduce((n, v) => n + v, 0) / (a.length || 1);
const deaths = (r) => r.events.filter((e) => e.kind === 'death').length;

module.exports = (sizes) => {
  const by = (runs, bot) => { const m = new Map(); for (const r of runs) if (r.bot === bot) { if (!m.has(r.recipe.warp)) m.set(r.recipe.warp, []); m.get(r.recipe.warp).push(r); } return m; };
  // every map and difficulty the bot played, judged one by one
  const each = (runs, bot, min, f) => {
    const groups = [...by(runs, bot)].filter(([, R]) => R.length >= min); if (!groups.length) return null;
    const bad = []; let judged = 0;
    for (const [warp, R] of groups) { const [id, d = ''] = warp.split('-'); const saw = f(R, sizes[id] || 'level', d ? '-' + d : ''); judged++; if (saw) bad.push(`${warp}: ${saw}`); }
    return { ok: !bad.length, saw: bad.length ? bad.join('; ') : `${judged} map settings, ${groups.reduce((n, g) => n + g[1].length, 0)} runs` };
  };
  const outcome = (key, of, unit) => (runs) => each(runs, 'regular', 3, (R, size, d) => { const v = mean(R.map(of)), [lo, hi] = OUT[size][d][key]; return v < lo || v > hi ? `${+v.toFixed(1)}${unit} (want ${lo}-${hi})` : null; });
  return [
    { id: 'P1', text: 'no run of a player who moves stops making progress', proposed: false, check: (all) => { const runs = all.filter((r) => r.bot !== 'camper'); if (!runs.length) return null; const s = runs.filter((r) => r.events.some((e) => e.kind === 'stuck')); return { ok: !s.length, saw: s.length ? `${s.length} of ${runs.length}: ${s.slice(0, 4).map((r) => r.id + ' ' + r.events.find((e) => e.kind === 'stuck').text).join('; ')}` : `${runs.length} runs` }; } },
    { id: 'O1', text: 'the middle bot finishes every run', check: (runs) => each(runs, 'regular', 1, (R) => { const n = R.filter((r) => r.over && r.over.win).length; return n < R.length ? `${n} of ${R.length}` : null; }) },
    { id: 'O2', text: 'length is in the spec range', check: outcome('mins', (r) => r.end / 60, ' min') },
    { id: 'O3', text: 'deaths are in the spec range', check: outcome('deaths', deaths, ' deaths') },
    { id: 'O4', text: 'close calls are in the spec range', check: outcome('close', (r) => r.sum.closeCalls, ' close calls') },
    { id: 'V1', text: 'a map puts several kinds of enemy in front of the player: 6 in a level, 4 in a section', proposed: true, check: (runs) => each(runs, 'regular', 1, (R, size) => {
      const v = mean(R.map((r) => r.events.filter((e) => e.kind === 'kind').length)), want = size === 'section' ? 4 : 6; return v < want ? `${+v.toFixed(1)} kinds (want ${want})` : null; }) },
    { id: 'S1', text: 'playing better pays: the veteran dies less than the rookie', proposed: true, check: (runs) => {
      const v = runs.filter((r) => r.bot === 'veteran'), k = runs.filter((r) => r.bot === 'rookie'); if (v.length < 3 || k.length < 3) return null;
      const a = mean(v.map(deaths)), b = mean(k.map(deaths)); return { ok: a < b || (a === 0 && b === 0 ? null : false), saw: `veteran ${a.toFixed(2)}, rookie ${b.toFixed(2)} deaths a run` }; } },
    { id: 'C1', text: 'standing still is not the best way: the camper does no better than the player who moves', proposed: true, check: (runs) => {
      const c = runs.filter((r) => r.bot === 'camper'), m = runs.filter((r) => r.bot === 'regular'); if (c.length < 3 || m.length < 3) return null;
      const a = mean(c.map(deaths)), b = mean(m.map(deaths)); return { ok: a >= b, saw: `camper ${a.toFixed(2)}, regular ${b.toFixed(2)} deaths a run` }; } },
  ];
};
