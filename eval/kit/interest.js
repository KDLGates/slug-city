// Finds the moments worth looking at, from signals and events alone. Knows nothing about what kind of game it is.
'use strict';
// Not every game is a contest: a run may end without being won or lost.
const outcome = o => o.win === true ? 'won' : o.win === false ? 'lost' : 'ended';
const of = (fw, role) => Object.keys(fw.signals).filter(k => fw.signals[k].role === role);
const { value } = require('./heuristics.js'); // what counts as a close call or a dull stretch is a judgement, and a game may set its own

function moments(fw, run) {
  const LOW = value(fw, 'low'), BACK = value(fw, 'back'), SWING = value(fw, 'swing'), out = [], L = run.looks, add = (t, kind, text, score) => out.push({ t, kind, text, score }), lost = run.over && run.over.win === false;
  for (const k of of(fw, 'safety')) {
    let low = null; // the bottom of the dip we are in
    for (const l of L) {
      if (low && l[k] >= low.v + BACK) { add(low.t, 'close call', `${k} fell to ${low.v.toFixed(2)} and recovered`, 2 + (LOW - low.v) * 4); low = null; }
      if (l[k] <= LOW && (!low || l[k] < low.v)) low = { t: l.t, v: l[k] };
    }
  }
  for (const k of of(fw, 'standing')) {
    const n = Math.max(1, Math.round(fw.tempo.beat * 2 / fw.tempo.look)); let last = -Infinity;
    for (let i = n; i < L.length; i++) { const d = L[i][k] - L[i - n][k]; if (Math.abs(d) >= SWING && L[i].t - last > fw.tempo.beat * 3) { last = L[i].t; add(L[i].t, 'swing', `${k} went from ${L[i - n][k].toFixed(2)} to ${L[i][k].toFixed(2)}`, 1.5 + Math.abs(d)); } }
  }
  for (const e of run.events) if (e.weight >= value(fw, 'moment')) add(e.t, e.kind, e.text, e.weight);
  if (run.over) add(run.end, 'end', `${outcome(run.over)}: ${run.over.why}`, lost ? 3.2 : 2.8);
  out.sort((a, b) => b.score - a.score); const kept = []; // the strongest first, and nothing else within a beat of it
  for (const m of out) if (kept.length < 12 && !kept.some(q => Math.abs(q.t - m.t) < fw.tempo.beat)) kept.push(m);
  return kept.sort((a, b) => a.t - b.t);
}

// Stretches with no pressure, nothing to decide and no news. A game with no `choice` signal is judged on the other two.
function dull(fw, run) {
  const CALM = value(fw, 'calm'), IDLE = value(fw, 'idle'), NEWS = value(fw, 'news'), P = of(fw, 'pressure'), C = of(fw, 'choice'), out = []; let from = null, seen = null, e = 0;
  const news = run.events.filter(x => x.weight >= NEWS).sort((a, b) => a.t - b.t), end = t => { if (from !== null && t - from >= fw.tempo.dull) out.push({ from, to: t }); from = null; };
  if (!P.length && !C.length) return out;
  for (const l of run.looks) {
    let hit = false; while (e < news.length && news[e].t <= l.t) { hit = true; e++; }
    const quiet = !hit && P.every(k => l[k] < CALM) && C.every(k => l[k] < IDLE);
    if (quiet) { if (from === null) from = seen === null ? l.t : seen; } else end(l.t); seen = l.t;
  }
  end(run.end); return out;
}

// How long before a loss the danger could be seen: the time safety last stayed under `warned`. Null when the run was
// not lost, or was lost some other way: a loss is only about safety when safety ended at nothing.
function warning(fw, run) {
  if (!run.over || run.over.win !== false || (run.over.about && run.over.about !== 'safety')) return null; const S = of(fw, 'safety'); const last = run.looks[run.looks.length - 1]; if (!S.some(k => last[k] <= 0)) return null; let t = run.end;
  for (let i = run.looks.length - 1; i >= 0; i--) { const l = run.looks[i]; if (l.t >= run.end) continue; if (Math.min(...S.map(k => l[k])) >= value(fw, 'warned')) break; t = l.t; }
  return run.end - t;
}

function sumUp(fw, run) {
  const n = run.looks.length || 1, mean = k => run.looks.reduce((a, l) => a + l[k], 0) / n, D = dull(fw, run), M = moments(fw, run), length = run.end - run.start;
  return { length, win: !!(run.over && run.over.win), finished: !!run.over, dull: D.reduce((a, d) => a + d.to - d.from, 0) / (length || 1), longestDull: Math.max(0, ...D.map(d => d.to - d.from)), closeCalls: M.filter(m => m.kind === 'close call').length, swings: M.filter(m => m.kind === 'swing').length, warning: warning(fw, run), mean: Object.fromEntries(Object.keys(fw.signals).map(k => [k, Math.round(mean(k) * 1000) / 1000])), moments: M, dulls: D };
}
module.exports = { outcome, moments, dull, warning, sumUp };
