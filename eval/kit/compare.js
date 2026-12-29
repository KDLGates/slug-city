// Two builds, the same recipes: what changed by more than luck explains.
'use strict';
const { value } = require('./heuristics.js');
const MEASURES = { won: r => +r.sum.win, seconds: r => r.sum.length, dull: r => r.sum.dull, 'longest dull': r => r.sum.longestDull, 'close calls': r => r.sum.closeCalls, swings: r => r.sum.swings, help: r => r.help };
const sameRuler = (...B) => new Set(B.flat().map(r => r.ruler)).size < 2;
// Runs are paired by recipe, which takes the luck of the seed out as far as it goes. A mean difference counts when it is at least
// `sure` standard errors, three unless the game says otherwise: many things are compared at once, and at two, one in twenty would look like news.
function compare(fw, before, after) {
  if (!sameRuler(before, after)) throw new Error('These batches were measured by different versions of the framework, so a difference may not be the game\'s. Play the earlier build again with this framework.');
  const key = r => JSON.stringify([r.recipe.warp, r.recipe.seed, r.bot, r.recipe.script]), B = new Map(before.map(r => [key(r), r])), pairs = after.map(a => [B.get(key(a)), a]).filter(p => p[0]), by = {};
  for (const p of pairs) (by[p[1].bot] ||= []).push(p); const M = { ...MEASURES, ...Object.fromEntries(Object.keys(fw.signals).map(k => [k, r => r.sum.mean[k]])) }, out = [];
  for (const [bot, P] of Object.entries(by)) for (const [m, f] of Object.entries(M)) {
    const d = P.map(([b, a]) => f(a) - f(b)), n = d.length, mean = d.reduce((a, b) => a + b, 0) / n, se = n > 1 ? Math.sqrt(d.reduce((a, x) => a + (x - mean) ** 2, 0) / (n - 1) / n) : Infinity;
    out.push({ bot, measure: m, before: P.reduce((a, p) => a + f(p[0]), 0) / n, after: P.reduce((a, p) => a + f(p[1]), 0) / n, runs: n, sure: n >= value(fw, 'pairs') && Math.abs(mean) > 1e-9 && Math.abs(mean) >= value(fw, 'sure') * se });
  }
  return { pairs: pairs.length, unpaired: before.length + after.length - 2 * pairs.length, rows: out };
}
module.exports = { compare, sameRuler };
