// For design rules about how often something happens: what a number of runs can and cannot say.
'use strict';
const share = (R, f) => R.filter(f).length / (R.length || 1);
const err = (p, n) => Math.sqrt(Math.max(p * (1 - p), .25 / (n + 4)) / n); // never nothing: 0 of 30 does not prove 0
const pc = v => `${Math.round(v * 100)}%`;
// Is p, seen in n runs, at least (or, with most, at most) the limit? { ok: null } when it is within two standard errors.
function atLeast(p, n, limit, slack = err(p, n)) { return Math.abs(p - limit) < 2 * slack ? null : p > limit; }
const atMost = (p, n, limit) => { const r = atLeast(p, n, limit); return r === null ? null : !r; };
// Is a, seen in na runs, at least `times` b, seen in nb?
const atLeastTimes = (a, na, b, nb, times) => { const d = a - times * b; return Math.abs(d) < 2 * Math.hypot(err(a, na), times * err(b, nb)) ? null : d > 0; };
module.exports = { share, err, pc, atLeast, atMost, atLeastTimes };
