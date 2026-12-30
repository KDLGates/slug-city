// Does eval/map.js notice a map made worse? Plants one layout fault at a time in a copy of a kit map and compares.
//   node eval/mapfaults.js [maps/boilerworks.js] [--seeds 5] [--only leak,silent]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');

const FAULTS = {
  none: ['as it is', () => {}],
  nocover: ['no cover in fight rooms', (m) => { m.props = m.props.filter((p) => !/crate|barrier|sandbags|lowwall|column|counter|dumpster|table|sofa|shelf|boiler|tanker|car|lockers|slab/.test(p.type)); }],
  leak: ['fights no longer shut their doors', (m) => { for (const b of m.beats) delete b.seal; }],
  silent: ['reinforcements come with no warning line', (m) => { for (const b of m.beats) for (const q of b.squads || []) q[1] = ''; for (const b of m.beats) for (const w of b.waves || []) w.line = ''; }],
  starved: ['no health or ammunition placed', (m) => { m.pickups = m.pickups.filter(([t]) => /^key/.test(t)); }],
  onekind: ['every enemy a goon', (m) => { const g = (l) => (l || []).forEach((f) => { f[0] = 'goon'; }); for (const b of m.beats) { g(b.foes); for (const w of b.waves || []) g(w.foes); for (const q of b.squads || []) q[0] = q[0].map(() => 'goon'); for (const a of b.adds || []) g(a); } for (const w of Object.values(m.waves || {})) g(w.foes); }],
  nothing: ['quiet rooms with nothing to find', (m) => { for (const b of m.beats) if (b.kind === 'explore') { delete b.say; delete b.talk; } const rooms = m.beats.filter((b) => b.kind === 'explore').map((b) => m.rooms.find((r) => r.id === b.room).rect); const inQuiet = (x, z) => rooms.some(([a, b2, c, d]) => x >= a && x <= c && z >= b2 && z <= d); m.pickups = m.pickups.filter(([t, x, z]) => /^key/.test(t) || !inQuiet(x, z)); m.props = m.props.filter((p) => p.type === 'jukebox' || !inQuiet(...p.at)); }],
};
const opt = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const root = path.join(__dirname, '..'), source = fs.readFileSync(path.resolve(root, process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'maps/boilerworks.js'), 'utf8');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mapfaults-'));

let base = null;
const only = opt('only');
for (const [name, [what, mutate]] of Object.entries(FAULTS).filter(([n]) => !only || n === 'none' || only.split(',').includes(n))) {
  const id = 'Z' + name, file = path.join(dir, name + '.js');
  // the same map under another id, changed just before the kit reads it
  fs.writeFileSync(file, `// id: '${id}'\n{ const reg = MapKit.register; MapKit.register = (m) => { MapKit.register = reg; m.id = '${id}'; (${mutate.toString()})(m); return reg.call(MapKit, m); };\n${source}\n}\n`);
  let r;
  try {
    execFileSync(process.execPath, [path.join(__dirname, 'map.js'), file, '--seeds', opt('seeds', '5'), '--bots', 'regular', '--no-picture', '--out', dir], { stdio: 'pipe' });
    r = JSON.parse(fs.readFileSync(path.join(dir, id + '.json'), 'utf8'));
  } catch (e) { console.log(`\n${name} (${what}): the kit refused it: ${String(e.stderr).split('\n').find((l) => /Error|fault|Map/.test(l)) || e.message}`); continue; }
  const mean = (f) => r.runs.reduce((n, q) => n + f(q), 0) / r.runs.length;
  const v = { bad: r.rules.filter((q) => !q.ok).map((q) => q.rule), won: r.runs.filter((q) => q.win).length, mins: mean((q) => q.seconds) / 60, deaths: mean((q) => q.deaths), damage: mean((q) => Object.values(q.beats).reduce((n, b) => n + b.damage, 0)) };
  if (!base) base = v;
  console.log(`\n${name} (${what}): won ${v.won}/${r.runs.length}, ${v.mins.toFixed(1)} min, ${v.deaths.toFixed(1)} deaths, ${v.damage.toFixed(0)} damage taken\n  static rules newly failing: ${v.bad.filter((x) => !base.bad.includes(x)).join(' ') || 'none'}`);
}
