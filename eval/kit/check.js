// Tests the plumbing between a framework and the kit, on the game itself, and says nothing about whether the framework is the right one: do runs repeat, does going back arrive where it should?
'use strict';
const { Session } = require('./session.js');
async function check(fw, { warps = Object.keys(fw.warps), seconds, tell = () => { } } = {}) {
  const out = [], put = (what, ok, saw = '') => { out.push({ what, ok, saw }); tell(`  ${ok ? 'pass' : 'FAIL'}  ${what}${saw ? `: ${saw}` : ''}`); };
  const roles = ['safety', 'pressure', 'choice', 'standing', 'info'], bad = Object.entries(fw.signals).filter(([, s]) => !roles.includes(s.role)).map(([k]) => k); put('every signal has a known role', !bad.length, bad.join(', '));
  const T = fw.tempo, off = ['look', 'keep'].filter(k => Math.abs(T[k] / T.tick - Math.round(T[k] / T.tick)) > 1e-6); put('samples and saves fall on whole ticks', T.tick > 0 && !off.length, off.join(', '));
  const odd = require('./heuristics.js').unknown(fw); put('the heuristics it sets are ones the kit has', !odd.length, odd.join(', '));
  const bot = Object.keys(fw.bots)[0], span = seconds || fw.tempo.beat * 12;
  // where two tellings of one run first part
  const same = (a, b) => { for (const k of ['looks', 'events']) for (let i = 0; i < Math.max(a[k].length, b[k].length); i++) if (JSON.stringify(a[k][i]) !== JSON.stringify(b[k][i])) return `${k} part at ${(a[k][i] || b[k][i]).t} s: ${JSON.stringify(a[k][i])} and ${JSON.stringify(b[k][i])}`; return null; };
  for (const warp of warps) {
    const go = async () => { const s = await Session.open(fw, { warp, seed: 3, bot }); await s.to(s.t0 + span); return s; }, a = await go(), first = await a.record();
    const wild = first.looks.flatMap(l => Object.entries(fw.signals).filter(([k, s]) => typeof l[k] !== 'number' || !Number.isFinite(l[k]) || (s.role !== 'info' && (l[k] < 0 || l[k] > 1))).map(([k]) => `${k} is ${l[k]} at ${l.t}`)); put(`${warp}: signals are numbers in range`, !wild.length, wild[0]);
    const b = await go(), d1 = same(first, await b.record()); put(`${warp}: the same recipe gives the same run`, !d1, d1 || ''); await b.close();
    const mid = a.t0 + (first.end - a.t0) * .43, end = first.end; await a.rewind(mid); await a.to(end); const d2 = same(first, await a.record()); put(`${warp}: going back${a.canSave ? ' to a save' : ' by replaying'} and on again changes nothing`, !d2, d2 || '');
    if (a.canSave) { a.canSave = false; await a.rewind(mid); await a.to(end); const d3 = same(first, await a.record()); put(`${warp}: replaying arrives at the same place as the save`, !d3, d3 || ''); }
    await a.close();
  }
  return out;
}
module.exports = { check };
