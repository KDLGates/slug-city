// Chooses which runs are worth an LLM's time and writes them up inside a token limit.
'use strict';
const { outcome } = require('./interest.js');
const fs = require('fs');
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
const n2 = v => typeof v === 'number' ? String(Math.round(v * 100) / 100) : String(v), pc = v => Math.round(v * 100) + '%';
const words = s => Math.ceil(s.length / 3.2), PICTURE = (w, h) => Math.ceil(w * h / 750); // both on the high side, so that the limit holds

// A heuristic for which runs say most, and why. Never two for one reason, and never the same run twice.
function pick(fw, runs, k = 4) {
  const out = [], left = () => runs.filter(r => !out.some(o => o.run === r)), take = (list, f, why) => { const best = list.map(r => [f(r), r]).filter(x => Number.isFinite(x[0])).sort((a, b) => b[0] - a[0] || (a[1].id < b[1].id ? -1 : 1))[0]; if (best && out.length < k) out.push({ run: best[1], why: why(best[1]) }); };
  if (!runs.length) return out;
  const L = med(runs.map(r => r.sum.length)), D = avg(runs.map(r => r.sum.dull)), M = avg(runs.map(r => r.sum.moments.length)), W = avg(runs.map(r => +r.sum.win)) >= .5, spread = Math.max(1, ...runs.map(r => Math.abs(r.sum.length - L)));
  take(runs, r => -(Math.abs(r.sum.length - L) / spread + Math.abs(r.sum.dull - D) + Math.abs(r.sum.moments.length - M) / 6 + (r.sum.win === W ? 0 : 1)), () => 'typical: nearest the middle in result, length, quiet and incident');
  take(left().filter(r => r.sum.warning !== null), r => -r.sum.warning, r => `the loss hardest to see coming: ${n2(r.sum.warning)} s between danger and defeat`);
  take(left().filter(r => r.sum.closeCalls), r => r.sum.closeCalls + (r.sum.win ? .5 : 0), r => `most close calls: ${r.sum.closeCalls}`);
  take(left().filter(r => r.sum.longestDull), r => r.sum.longestDull, r => `longest quiet stretch: ${n2(r.sum.longestDull)} s`);
  if (out.length < 2) take(left(), r => Math.abs(r.sum.length - L) / spread + Math.abs(r.sum.dull - D) + (r.sum.win === W ? 0 : 1), () => 'least like the typical run');
  return out;
}

function rows(fw, runs) {
  const by = {}; for (const r of runs) (by[`${r.bot} from ${name(r.recipe.warp)}`] ||= []).push(r);
  return Object.entries(by).map(([who, R]) => { const lost = R.filter(r => r.sum.warning !== null), extra = fw.metrics ? R.map(r => fw.metrics(r)) : [];
    return { who, runs: R.length, won: R.some(r => r.over && typeof r.over.win !== 'boolean') ? '–' : pc(avg(R.map(r => +r.sum.win))), unfinished: R.filter(r => !r.sum.finished).length, seconds: Math.round(avg(R.map(r => r.sum.length))), dull: pc(avg(R.map(r => r.sum.dull))), 'longest dull': Math.round(avg(R.map(r => r.sum.longestDull))), 'close calls': n2(avg(R.map(r => r.sum.closeCalls))), swings: n2(avg(R.map(r => r.sum.swings))), 'warning s': lost.length ? Math.round(med(lost.map(r => r.sum.warning))) : '-', help: n2(avg(R.map(r => r.help))), ...Object.fromEntries(Object.keys(fw.signals).map(k => [k, n2(avg(R.map(r => r.sum.mean[k])))])), ...(extra.length ? Object.fromEntries(Object.keys(extra[0]).map(k => [k, n2(avg(extra.map(e => e[k])))])) : {}) }; });
}
const name = w => typeof w === 'string' ? w : JSON.stringify(w);
const table = R => { if (!R.length) return '(none)'; const K = Object.keys(R[0]); return [K.join(' | '), K.map(() => '---').join(' | '), ...R.map(r => K.map(k => r[k] ?? '').join(' | '))].join('\n'); };

function story(fw, { run, why }, o) {
  const S = Object.keys(fw.signals), out = [`### Run ${run.id}`, `Chosen as ${why}.`, `Bot: ${run.bot}. ${fw.bots[run.bot] ? fw.bots[run.bot].intent : ''} From ${name(run.recipe.warp)}, ${n2(run.start)} s to ${n2(run.end)} s. ${run.over ? outcome(run.over).replace(/^./, c => c.toUpperCase()) + ': ' + run.over.why : 'Stopped at the time limit, unfinished'}.${run.help ? ` Helped ${run.help} times.` : ''}`];
  if (run.sum.dulls.length) out.push(`Quiet stretches: ${run.sum.dulls.map(d => `${Math.round(d.from)}-${Math.round(d.to)}`).join(', ')}`);
  out.push(`Moments: ${run.sum.moments.map(m => `${n2(m.t)} ${m.kind} (${m.text})`).join('; ') || 'none'}`, '', `second | ${S.join(' | ')} | what happened`);
  const beat = fw.tempo.beat * o.coarse, ev = run.events.filter(e => e.weight >= o.weight); let still = null;
  for (let t = run.start; t < run.end; t += beat) {
    const L = run.looks.filter(l => l.t >= t && l.t < t + beat); if (!L.length) continue; const E = ev.filter(e => e.t >= t && e.t < t + beat), say = {};
    for (const e of E) say[e.text] = (say[e.text] || 0) + 1;
    // safety shows its lowest and pressure its highest, or a scare between two samples would vanish in an average
    const v = S.map(k => { const a = L.map(l => l[k]), r = fw.signals[k].role; return n2(r === 'safety' ? Math.min(...a) : r === 'pressure' ? Math.max(...a) : a[a.length - 1]); }).join(' | ');
    if (!E.length && v === still) continue; still = v; out.push(`${Math.round(t)} | ${v} | ${Object.entries(say).map(([x, c]) => c > 1 ? `${x} x${c}` : x).join('; ')}`);
  }
  return out.join('\n');
}

// { text, pictures, tokens, cut }. pictures: [{ run, t, why, file }], made beforehand. Never over the limit: it is thinned in this order.
function write(fw, runs, picks, pictures = [], { limit = 12000, size = [1200, 750], rules = [] } = {}) {
  const head = ['# ' + fw.title, fw.promise, '', '## Every run in this batch', `${runs.length} runs on build ${[...new Set(runs.map(r => r.build))].join(', ')}.`, table(rows(fw, runs)), '', '## Bots', ...Object.entries(fw.bots).filter(([b]) => runs.some(r => r.bot === b)).map(([b, x]) => `- ${b}: ${x.intent} Skill: ${x.skill}. Help: ${x.help || 'none'}.`), '', '## What the signals mean', ...Object.entries(fw.signals).map(([k, s]) => `- ${k} (${s.role}): ${s.text}`), ...(rules.length ? ['', '## The design rules, checked on these runs', ...rules.map(r => `- ${r.id} ${r.ok === null ? 'not enough to say' : r.ok ? 'holds' : r.proposed ? 'not met (only proposed, not agreed)' : 'BROKEN'}: ${r.text}${r.saw ? ` Seen: ${r.saw}` : ''}`)] : []), '', '## Runs chosen for a closer look', ''].join('\n');
  const rubric = fs.readFileSync(fw.rubric, 'utf8'), steps = [[0, 1, 99, 9], [1, 1, 99, 9], [1, 2, 99, 9], [1, 2, 4, 9], [2, 2, 4, 9], [2, 4, 3, 9], [2, 4, 2, 3], [2, 6, 1, 2], [2, 8, 0, 2], [2, 10, 0, 1]];
  for (const [weight, coarse, pics, many] of steps) {
    const use = picks.slice(0, many), P = pictures.filter(p => use.some(u => u.run.id === p.run)).slice(0, pics), cut = [];
    if (weight) cut.push(`events of weight below ${weight}`); if (coarse > 1) cut.push(`lines cover ${coarse * fw.tempo.beat} s instead of ${fw.tempo.beat}`); if (P.length < pictures.length) cut.push(`${pictures.length - P.length} pictures`); if (use.length < picks.length) cut.push(`${picks.length - use.length} runs`);
    const text = head + use.map(p => story(fw, p, { weight, coarse })).join('\n\n') + (cut.length ? `\n\nLeft out to save space: ${cut.join(', ')}.` : ''), tokens = words(text) + words(rubric) + P.length * (PICTURE(...size) + 30);
    if (tokens <= limit) return { text, pictures: P, tokens, cut };
  }
  throw new Error(`Even the shortest dossier is over ${limit} tokens. Judge fewer kinds of run at once.`);
}
module.exports = { pick, rows, table, write };
