// Does the framework notice a game made worse? Plants one fault at a time, plays the same recipes, and says what moved.
//   node eval/faults.js [--seeds 5] [--bots regular] [--warps E1M1,X2] [--only starved,nokeys]   (--only reuses the last unfaulted batch)
'use strict';
const path = require('path'), { execFileSync } = require('child_process');
const fw = require('./framework.js'), store = require('./kit/store.js'), { compare } = require('./kit/compare.js'), { rules } = require('./kit/report.js');

const FAULTS = {
  toothless: 'enemies do a tenth of the damage', grinder: 'enemies do three times the damage', sponge: 'enemies take three times the killing',
  monotone: 'every enemy but a boss is a goon', starved: 'no health or armour lying about', stingy: 'no ammunition lying about', nokeys: 'no keys, so doors stay locked',
};
const opt = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const args = ['--bots', opt('bots', 'regular'), '--warps', opt('warps', 'E1M1,E1M2,E1M3,E1M4,X1,X2'), '--seeds', opt('seeds', '5')];
const play = (name, spoil) => { execFileSync(process.execPath, [path.join(__dirname, 'run.js'), 'play', name, ...args], { env: { ...process.env, SLUG_SPOIL: spoil }, stdio: ['ignore', 'ignore', 'inherit'] }); return store.read(fw, name); };
const mean = (R, f) => R.reduce((n, r) => n + f(r), 0) / R.length;
const line = (R) => `won ${(100 * mean(R, (r) => +r.sum.win)).toFixed(0)}%, ${mean(R, (r) => r.end).toFixed(0)} s, ${mean(R, (r) => r.events.filter((e) => e.kind === 'death').length).toFixed(2)} deaths, ${mean(R, (r) => r.sum.closeCalls).toFixed(2)} close calls, ${R.filter((r) => r.events.some((e) => e.kind === 'stuck')).length} stuck`;
const failing = (R) => rules(fw, R).filter((r) => r.ok === false).map((r) => r.id);

const only = opt('only');
const base = only ? store.read(fw, 'fault-none') : play('fault-none', ''), was = failing(base);
console.log(`as it is: ${base.length} runs, ${line(base)}; rules failing: ${was.join(' ') || 'none'}`);
for (const [name, what] of Object.entries(FAULTS).filter(([n]) => !only || only.split(',').includes(n))) {
  const R = play('fault-' + name, name), c = compare(fw, base, R), moved = c.rows.filter((r) => r.sure).map((r) => `${r.measure} ${+r.before.toFixed(2)}>${+r.after.toFixed(2)}`), now = failing(R);
  console.log(`\n${name} (${what}): ${line(R)}\n  rules newly failing: ${now.filter((x) => !was.includes(x)).join(' ') || 'none'}\n  sure changes: ${moved.join(', ') || 'none'}`);
}
