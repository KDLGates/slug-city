'use strict';
// ================================================================
// Map kit: a map as data built into a level.
// Rules: docs/SPEC-MAPS.md. Format: docs/MAP-FORMAT.md. Checks: tools/mapcheck.js.
//   MapKit.register(spec)  validates, adds the level and returns its index
//   MapKit.validate(spec)  list of authoring faults (empty: good)
// Load after level.js. +x east, +z south, metres. See maps/ for worked specs.
// ================================================================
const MapKit = (() => {
  // a room's look, so a spec says what a place is rather than listing textures. c is height above the floor
  const STYLES = {
    lot: { c: 12, ft: 'asphalt', ct: null, wt: 'brickd', band: [4, 'facadeB'], light: [0.38, 0.37, 0.54] },
    street: { c: 12, ft: 'sidewalk', ct: null, wt: 'brick', band: [4, 'facadeA'], light: [0.43, 0.38, 0.52] },
    lounge: { c: 4, ft: 'carpet', ct: 'ceildark', wt: 'wainscot', light: [0.62, 0.43, 0.42] },
    tile: { c: 3.4, ft: 'floortile', ct: 'ceil', wt: 'walltile', light: [0.82, 0.86, 0.82] },
    shed: { c: 6, ft: 'concrete', ct: 'ceildark', wt: 'corr', light: [0.6, 0.6, 0.64] },
    office: { c: 3.2, ft: 'planks', ct: 'ceil', wt: 'darkwood', light: [0.8, 0.72, 0.6] },
    back: { c: 2.9, ft: 'concrete', ct: 'ceildark', wt: 'corr', light: [0.55, 0.5, 0.45] },
    factory: { c: 7.5, ft: 'metalfloor', ct: 'ceildark', wt: 'factory', light: [0.64, 0.5, 0.42] },
    roof: { c: 1.3, ft: 'concrete', ct: null, wt: 'brick', loT: 'brick', light: [0.44, 0.42, 0.58] },
    cold: { c: 3.2, ft: 'frost', ct: 'frost', wt: 'frost', light: [0.56, 0.68, 0.82] },
    kitchen: { c: 3.6, ft: 'kitchentile', ct: 'ceil', wt: 'walltile', light: [0.88, 0.82, 0.72] },
    nest: { c: 8, ft: 'nestfloor', ct: 'nest', wt: 'nest', light: [0.45, 0.6, 0.34] },
  };
  // floors that bite or move you. They override the room's style
  const HAZARDS = {
    conveyor: { ft: 'beltx', ffx: 4, loT: 'hazard' }, // needs push: [vx, vz]
    grinder: { ft: 'hazard', hurt: 55, grind: true },
    hot: { ft: 'hazard', hurt: 18, hot: true },
    water: { ft: 'seawater', ffx: 1, hurt: 9, drown: true },
  };
  // what fills a doorway. h: how high the opening is above the floor
  const LINKS = {
    open: { h: 3, ft: 'concrete', ct: 'ceildark', wt: 'concrete' },
    seal: { h: 3.4, ft: 'concrete', ct: 'ceildark', wt: 'concrete' },
    window: { h: 1.6, ft: 'planks', ct: 'ceildark', wt: 'darkwood' }, // f is the sill, about 1.1 above the floor
    barred: { h: 1.6, ft: 'concrete', ct: 'ceildark', wt: 'concrete' }, // a window nobody gets through: the kit fits the bars
    swing: { h: 2.6, door: 'doorwood' }, metal: { h: 2.6, door: 'doormetal' },
    staff: { h: 2.6, door: 'doormetal' }, hidden: { h: 2.4, door: 'shelf' }, locked: { h: 3.2, door: 'doorblue' },
    break: { h: 2.2, crack: 'cracktile' }, bigbreak: { h: 4.6, crack: 'crackbrick', big: true },
  };
  const YAW = { N: 0, S: Math.PI, W: Math.PI / 2, E: -Math.PI / 2 }, SIDE = { N: 0, E: 3, S: 2, W: 1 };
  const KINDS = ['explore', 'skirmish', 'task', 'arena', 'holdout', 'boss', 'exit'];
  const FIGHT = ['arena', 'holdout', 'boss'];
  const VERBS = ['say', 'talk', 'objective', 'wave', 'wake', 'open', 'close', 'unlock', 'blow', 'checkpoint', 'reward', 'quake', 'stinger', 'count', 'lift', 'hold', 'swap', 'topple', 'drop', 'warp', 'flag'];
  const BOSSES = { boss: 'arena', richard: 'rich' }; // the names each boss calls its help by

  const linkSector = (l) => {
    const k = LINKS[l.type], f = l.f || 0, h = l.h || k.h;
    const base = { id: l.id, rect: l.rect, f, ft: k.ft || 'concrete', ct: k.ct || 'ceildark', wt: k.wt || 'concrete', light: [0.55, 0.52, 0.52] };
    for (const o of ['ft', 'ct', 'wt', 'light', 'outside']) if (l[o] !== undefined) base[o] = l[o];
    if (k.door) return { ...base, c: f, openC: f + h, upT: l.skin || k.door };
    if (k.crack) return { ...base, c: f, openC: f + h, upT: l.tex || (l.scripted ? undefined : k.crack) }; // cracks are for walls the player can break: a scripted one looks like the wall around it
    return { ...base, c: f + h };
  };
  // A reserve's way in: a staff door in a wall and a small room behind it.
  // closet: { id, room, side: 'N'|'S'|'E'|'W', at: distance along that wall from its west or north end }
  const closet = (c, rooms) => {
    const r = rooms.find((q) => q.id === c.room), [x0, z0, x1, z1] = r.rect, f = r.f || 0, ns = c.side === 'N' || c.side === 'S', out = c.side === 'N' || c.side === 'W' ? -1 : 1;
    const u = (ns ? x0 : z0) + c.at, edge = ns ? (out < 0 ? z0 : z1) : (out < 0 ? x0 : x1);
    const box = (a, b, half) => (ns ? [u - half, Math.min(a, b), u + half, Math.max(a, b)] : [Math.min(a, b), u - half, Math.max(a, b), u + half]);
    const door = box(edge, edge + out, 0.7), room = box(edge + out, edge + out * 4, 2);
    return { sectors: [linkSector({ id: c.id, rect: door, type: 'staff', f, skin: c.skin }), { id: c.id + '_room', rect: room, ...STYLES.back, ...(c.style ? STYLES[c.style] : {}), f, c: f + STYLES.back.c }], point: { x: (room[0] + room[2]) / 2, z: (room[1] + room[3]) / 2 } };
  };
  // dirt suits the floor it lands on, unless a room names its own (`grime: 'bar'`) or wants none (`grime: false`)
  const DIRT = { asphalt: 'street', sidewalk: 'street', blades: 'street', concrete: 'shop', carpet: 'bar', shag: 'bar', dance: 'bar', stagewood: 'shop', planks: 'shop', metalfloor: 'shop', factfloor: 'shop', floortile: 'wet', kitchentile: 'wet', lino: 'wet', pooltile: 'wet', walltile: 'wet' };
  // What stands out from the walls, by what they are made of: see R.trim. A room adds to it or overrides it with `trim: { ... }`, or
  // has none with `trim: false`. Only to look at: it takes no room and stops nothing.
  const wood = { skirt: { t: 'darkwood', h: 0.16, d: 0.04 }, cornice: { t: 'darkwood', h: 0.14, d: 0.1, step: true }, frame: { t: 'darkwood', w: 0.14, d: 0.06 } };
  const stone = { skirt: { t: 'concrete', h: 0.3, d: 0.06 }, cornice: { t: 'concrete', h: 0.2, d: 0.18, step: true }, frame: { t: 'concrete', w: 0.18, d: 0.08 } };
  const tiles = { skirt: { t: 'concrete', h: 0.12, d: 0.04 }, cornice: { t: 'concrete', h: 0.1, d: 0.05 }, frame: { t: 'metal', w: 0.1, d: 0.05 } };
  const iron = { skirt: { t: 'metal', h: 0.14, d: 0.05 }, frame: { t: 'metal', w: 0.14, d: 0.07 }, beams: { t: 'metal', w: 0.22, h: 0.3, every: 4 }, pipes: [{ t: 'metal', y: -0.55, r: 0.07 }] };
  const TRIM = {
    brick: stone, brickd: stone, stucco: { ...stone, frame: wood.frame }, concrete: { skirt: tiles.skirt, frame: iron.frame }, wainscot: wood, darkwood: wood, wpmotel: wood, curtain: { cornice: wood.cornice, frame: wood.frame },
    walltile: tiles, bathtile: tiles, pooltile: tiles, meatwall: tiles, corr: iron, metal: iron, factory: { ...iron, beams: { t: 'metal', w: 0.3, h: 0.45, every: 5 }, pipes: [{ t: 'metal', y: -0.8, r: 0.11 }, { t: 'rust', y: -1.1, r: 0.06 }] },
  };
  const trimOf = (out, own) => {
    if (own === false || out.drown || out.in) return undefined;
    const t = { ...(TRIM[out.wt] || {}), ...(own || {}) }, tall = (out.c || 0) - out.f; if (!own && tall < 2.4) return undefined;
    if (out.band && /^facade/.test(out.band[1])) { if (t.sills === undefined) t.sills = { t: 'concrete' }; if (t.ledge === undefined) t.ledge = { t: 'concrete', y: out.band[0] - out.f - 0.2, h: 0.24, d: 0.14 }; }
    if (tall < 3.2 && !(own && own.beams)) delete t.beams; if (tall < 3.2 && !(own && own.pipes)) delete t.pipes; if (!out.ct && !(own && own.pipes)) delete t.pipes;
    return t;
  };
  const room = ({ style, hazard, slope, ...r }) => {
    const base = STYLES[style] || {}, f = r.f || 0, out = { ...base, ...(HAZARDS[hazard] || {}), ...r, f };
    if (r.c === undefined && base.c !== undefined) out.c = f + base.c;
    if (out.grime === undefined && !hazard) { const g = DIRT[out.ft]; if (g) out.grime = g === 'shop' && !out.ct ? 'street' : g; }
    out.trim = trimOf(out, r.trim);
    if (r.poly) delete out.rect; // given both, the poly is the outline and rect its bounds, which closets are measured from
    // slope: { dir, rise } climbs from f at one end to f + rise at the other
    if (slope) {
      const [x0, z0, x1, z1] = r.rect, d = slope.dir, len = d === 'E' || d === 'W' ? x1 - x0 : z1 - z0, k = slope.rise / len;
      out.fs = [d === 'E' ? k : d === 'W' ? -k : 0, d === 'S' ? k : d === 'N' ? -k : 0, d === 'W' ? x1 : x0, d === 'N' ? z1 : z0];
    }
    return out;
  };
  // stairs: { id, rect, from, to, dir } climbs from one floor to another in steps of half a metre or less
  const stairs = (s) => {
    const risers = Math.max(2, Math.ceil(Math.abs(s.to - s.from) / 0.5 - 1e-6)), n = risers - 1, [x0, z0, x1, z1] = s.rect, d = s.dir, top = Math.max(s.from, s.to);
    return Array.from({ length: n }, (_, k) => {
      const f = +(s.from + ((s.to - s.from) * (k + 1)) / risers).toFixed(3), a = d === 'W' || d === 'N' ? n - 1 - k : k, w = (x1 - x0) / n, h = (z1 - z0) / n;
      const rect = d === 'E' || d === 'W' ? [x0 + a * w, z0, x0 + (a + 1) * w, z1] : [x0, z0 + a * h, x1, z0 + (a + 1) * h];
      const style = STYLES[s.style || 'back'];
      return { ...style, id: s.id + '_' + k, rect, f, c: s.c === undefined ? top + style.c : s.c };
    });
  };
  // decks: { id, rect, y, thick, t, edge, under, rail: 'NESW', railT, legs } floors above the floor, y at the top.
  // steps: { id, rect, from, to, dir, t } a free-standing flight onto one. Rails open by themselves where steps, stairs, another
  // deck or a room's floor meets the edge.
  const flight = (s) => {
    const [x0, z0, x1, z1] = s.rect, d = s.dir, ew = d === 'E' || d === 'W', n = Math.max(1, Math.ceil(Math.abs(s.to - s.from) / 0.5 - 1e-6) - 1), len = (ew ? x1 - x0 : z1 - z0) / n;
    return Array.from({ length: n }, (_, k) => { const a = d === 'W' || d === 'N' ? n - 1 - k : k; return { y: +(s.from + ((s.to - s.from) * (k + 1)) / (n + 1)).toFixed(3), rect: ew ? [x0 + a * len, z0, x0 + (a + 1) * len, z1] : [x0, z0 + a * len, x1, z0 + (a + 1) * len] }; });
  };
  const railsOf = (m, d) => {
    const [x0, z0, x1, z1] = d.rect, near = 0.12, out = [];
    const meets = [...(m.decks || []).filter((q) => q !== d).map((q) => [q.rect, q.y]), ...(m.steps || []).flatMap((s) => flight(s).map((q) => [q.rect, q.y])), ...sectorsOf(m).filter((s) => s.rect && !s.in).map((s) => [s.rect, s.f])].filter(([, y]) => Math.abs(y - d.y) <= 0.55);
    for (const side of d.rail || '') {
      const ns = side === 'N' || side === 'S', at = side === 'N' ? z0 : side === 'S' ? z1 : side === 'W' ? x0 : x1, a = ns ? x0 : z0, b = ns ? x1 : z1;
      let bits = [[a, b]];
      for (const [q] of meets) { const lo = ns ? q[1] : q[0], hi = ns ? q[3] : q[2]; if (lo > at + near || hi < at - near) continue; const u = ns ? q[0] : q[1], v = ns ? q[2] : q[3]; bits = bits.flatMap(([s, e]) => (v <= s || u >= e ? [[s, e]] : [[s, u], [v, e]])).filter(([s, e]) => e - s > 0.3); }
      for (const [s, e] of bits) out.push({ side, x: ns ? (s + e) / 2 : at + (side === 'W' ? 0.05 : -0.05), z: ns ? at + (side === 'N' ? 0.05 : -0.05) : (s + e) / 2, r: ns ? 0 : 1, w: e - s });
    }
    return out;
  };
  const sectorsOf = (m) => [
    ...m.rooms.map(room),
    ...(m.stairs || []).flatMap(stairs),
    ...(m.lifts || []).map((l) => { const s = STYLES[l.style || 'back']; const { from, to, speed, delay, style, ...own } = l; if (l.poly) delete own.rect; return { ...s, ...own, f: l.from, c: l.c === undefined ? Math.max(l.from, l.to) + s.c : l.c }; }),
    ...m.links.map(linkSector),
    ...(m.closets || []).flatMap((c) => closet(c, m.rooms).sectors),
  ];

  // ---------------------------------------------------------------- authoring faults
  const validate = (m) => {
    const bad = [], need = (ok, what) => { if (!ok) bad.push(what); };
    const ids = (list) => new Set((list || []).map((q) => q.id));
    const rooms = ids(m.rooms), closets = new Set([...ids(m.closets), ...ids(m.landings)]), links = ids(m.links), lifts = ids(m.lifts), beats = ids(m.beats), waves = new Set(Object.keys(m.waves || {}));
    const all = [...(m.rooms || []), ...(m.stairs || []), ...(m.lifts || []), ...(m.links || []), ...(m.closets || [])].map((q) => q.id);
    need(new Set(all).size === all.length, 'two parts share an id');
    for (const r of m.rooms) { need(!r.style || STYLES[r.style], 'room ' + r.id + ': unknown style ' + r.style); need(!r.hazard || HAZARDS[r.hazard], 'room ' + r.id + ': unknown hazard ' + r.hazard); need(r.hazard !== 'conveyor' || r.push, 'room ' + r.id + ': a conveyor needs push'); need(r.rect || r.poly, 'room ' + r.id + ': needs rect or poly'); need(!r.in || rooms.has(r.in), 'room ' + r.id + ': is in unknown room ' + r.in); need(!r.secret || r.tell, 'room ' + r.id + ': a secret needs a tell'); }
    need((m.props || []).some((p) => p.type === 'jukebox'), 'no jukebox: every map needs one the player can reach');
    need(Number.isInteger(m.music) && !!Music.tracks[m.music], 'music: name a default track, 0 to ' + (Music.tracks.length - 1));
    for (const s of m.sounds || []) need(SFX[s.sound] && s.at && s.every >= 0.3, 'sound ' + s.sound + ': needs a known sound, at: [x, z] and every (seconds, 0.3 or more)');
    for (const l of m.links) need(LINKS[l.type], 'link ' + l.id + ': unknown type ' + l.type);
    for (const c of m.closets || []) need((m.rooms.find((r) => r.id === c.room) || {}).rect && SIDE[c.side] !== undefined, 'closet ' + c.id + ': needs a rectangular room and a side');
    const foe = (list, where) => { for (const f of list || []) need(ETYPE[f[0]], where + ': unknown enemy ' + f[0]); };
    const openable = (id) => (m.links.find((l) => l.id === id && LINKS[l.type] && (l.type === 'seal' || LINKS[l.type].door)) !== undefined) || closets.has(id);
    const acts = (list, where) => {
      for (const a of list || []) for (const [k, v] of Object.entries(a)) {
        need(VERBS.includes(k), where + ': unknown action ' + k);
        if (k === 'wave') need(waves.has(v), where + ': unknown wave ' + v);
        if (k === 'open' || k === 'close' || k === 'unlock') need(openable(v), where + ': nothing to ' + k + ' called ' + v);
        if (k === 'blow') need(m.links.some((l) => l.id === v && LINKS[l.type] && LINKS[l.type].crack), where + ': no breakable wall called ' + v);
        if (k === 'count' || k === 'hold' || k === 'objective') need(beats.has(v), where + ': no beat called ' + v);
        if (k === 'swap') need((m.props || []).some((p) => p.id === v.id) && v.t, where + ': no prop with id ' + v.id + ', or no texture to swap to');
        if (k === 'drop') need((m.decks || []).some((d) => d.id === v), where + ': no deck called ' + v);
        if (k === 'topple') need((m.props || []).some((p) => p.id === v), where + ': no prop with id ' + v);
        if (k === 'lift') for (const q of [].concat(v)) need(lifts.has(q), where + ': no lift called ' + q);
      }
    };
    for (const p of m.props || []) { need(TYPES[p.type], 'unknown prop ' + p.type); acts(p.do, 'prop ' + p.type); }
    for (const [t] of m.pickups || []) need(PICK[t], 'unknown pickup ' + t);
    const roomAt = (x, z) => m.rooms.filter((r) => { const q = r.rect || [Math.min(...r.poly.map((p) => p[0])), Math.min(...r.poly.map((p) => p[1])), Math.max(...r.poly.map((p) => p[0])), Math.max(...r.poly.map((p) => p[1]))]; return x > q[0] && x < q[2] && z > q[1] && z < q[3]; });
    for (const d of m.decks || []) {
      const w = 'deck ' + d.id; if (!d.id || !Array.isArray(d.rect) || typeof d.y !== 'number') { bad.push(w + ': needs id, rect and y'); continue; }
      const under = roomAt((d.rect[0] + d.rect[2]) / 2, (d.rect[1] + d.rect[3]) / 2), r = under[under.length - 1]; need(r, w + ': no room under it'); if (!r) continue;
      const gap = d.y - (d.thick || 0.25) - (r.f || 0), top = (r.c === undefined ? (r.f || 0) + ((STYLES[r.style] || {}).c || 9) : r.c) - d.y, sky = r.ct === null || (STYLES[r.style] || {}).ct === null;
      need(gap >= 2.05, w + ': ' + gap.toFixed(2) + ' m under it, needs 2.05 to walk under'); need(sky || top >= 1.9, w + ': ' + top.toFixed(2) + ' m above it, needs 1.9');
      need(Math.min(d.rect[2] - d.rect[0], d.rect[3] - d.rect[1]) >= 1.5, w + ': narrower than 1.5 m'); need(/^[NESW]*$/.test(d.rail || ''), w + ': rail is any of N, E, S, W');
      for (const q of m.decks) if (q !== d && Math.min(q.rect[2], d.rect[2]) - Math.max(q.rect[0], d.rect[0]) > 0.01 && Math.min(q.rect[3], d.rect[3]) - Math.max(q.rect[1], d.rect[1]) > 0.01) bad.push(w + ' overlaps deck ' + q.id + ': one storey above the ground is all there is');
    }
    for (const s of m.steps || []) { const w = 'steps ' + s.id; need(Array.isArray(s.rect) && SIDE[s.dir] !== undefined && s.to > s.from, w + ': need rect, from, to and dir'); if (Array.isArray(s.rect)) { const n = flight(s).length, L = (s.dir === 'E' || s.dir === 'W' ? s.rect[2] - s.rect[0] : s.rect[3] - s.rect[1]) / n; need(L >= 0.5, w + ': treads of ' + L.toFixed(2) + ' m, need 0.5: make it longer'); } }
    for (const b of m.beats) for (const f of b.foes || []) if (f[4] && f[4].on) need((m.decks || []).some((d) => d.id === f[4].on), 'beat ' + b.id + ': no deck called ' + f[4].on);
    for (const n of m.npcs || []) need(CAST[n.who], 'unknown person ' + n.who);
    for (const [n, w] of Object.entries(m.waves || {})) { foe(w.foes, 'wave ' + n); for (const v of w.via || []) need(closets.has(v), 'wave ' + n + ': no closet called ' + v); }
    for (const l of m.landings || []) if (l.machine) { const p = (m.props || []).find((q) => q.id === l.machine); need(p && (p.exit || p.type === 'bigdryer'), 'landing ' + l.id + ': no machine called ' + l.machine + ' that opens (exit: true)'); need(!m.beats.some((b) => (b.doors || []).includes(l.id) && b.kind !== 'arena'), 'landing ' + l.id + ': machines only serve arenas'); }
    for (const b of m.beats) if (b.kind === 'arena') { const M = (b.doors || []).map((d) => (m.landings || []).find((l) => l.id === d)).filter((l) => l && l.machine); need(!M.length || M.some((l) => !l.small), 'beat ' + b.id + ': its machines are all too small for grown men'); }
    for (const t of m.triggers || []) { acts(t.do, 'trigger'); for (const d of [].concat(t.on.done || [], t.on.not || [])) need(beats.has(d), 'trigger: no beat called ' + d); }
    need(m.beats.filter((b) => b.kind === 'boss').length <= 1, 'one boss a map');
    for (const b of m.beats) {
      const w = 'beat ' + b.id;
      need(KINDS.includes(b.kind), w + ': unknown kind ' + b.kind);
      need(!b.room || rooms.has(b.room), w + ': unknown room ' + b.room);
      need(Array.isArray(b.at), w + ': needs at, the spot the bot heads for');
      foe(b.foes, w);
      for (const s of b.squads || []) foe(s[0].map((t) => [t]), w);
      for (const d of b.doors || []) need(closets.has(d), w + ': no closet called ' + d);
      for (const s of b.seal || []) need(m.links.some((l) => l.id === s && LINKS[l.type] && (l.type === 'seal' || LINKS[l.type].door)), w + ': no shutter or door called ' + s);
      if (b.kind === 'arena') need(b.doors && b.squads, w + ': an arena needs doors and squads');
      if (b.kind === 'holdout') { need(b.secs && b.waves && b.doors && b.room, w + ': a holdout needs a room, secs, waves and doors'); for (const v of b.waves || []) foe(v.foes, w); }
      if (b.kind === 'task') need(b.need && b.count, w + ': a task needs need and count');
      if (b.kind === 'boss') { need(b.boss && BOSSES[b.boss[0]] && b.room, w + ': a boss beat needs a room and a boss'); for (const a of b.adds || []) foe(a, w); }
      if (b.kind === 'exit') need(b.button, w + ': an exit needs a button');
      need(!b.needs || beats.has(b.needs), w + ': needs an unknown beat ' + b.needs);
      acts(b.then, w);
    }
    for (const p of m.props || []) need(!p.needs || beats.has(p.needs), 'prop ' + p.type + ': needs an unknown beat ' + p.needs);
    return bad;
  };

  // ---------------------------------------------------------------- building
  // o.on: the deck he stands on
  const foe = ([type, x, z, face = 'W', o], beat) => E(type, x, z, YAW[face], { ...(o && o.on ? { y: G.level.spec.decks.find((d) => d.id === o.on).y } : {}), group: beat.id, ambush: beat.ambush ?? !!beat.seal, post: type === 'marksman', ...o });

  const build = (m) => () => {
    // reserves wait until the player is in the room: one sent out to a fight started from the doorway was left behind the shutter
    const partOf = (sec, id) => { for (let q = sec, n = 0; q && n < 4; q = G.world.byId[q.in], n++) if (q.id === id || q.of === id) return true; return false; };
    const made = {}, doors = {}, seals = {}, walls = {}, lifts = {}, via = {}, run = { count: {}, hold: null, done: {}, begun: {} };
    for (const l of m.links) {
      const k = LINKS[l.type];
      if (l.type === 'seal') seals[l.id] = new Seal(l.id, { tex: l.tex || 'garage' });
      else if (k.crack) walls[l.id] = new BreakWall(l.id, { big: k.big, scripted: l.scripted });
      else if (k.door) {
        const by = l.type === 'staff' ? { staff: true, auto: 2.5 } : l.type === 'hidden' ? { hidden: true, auto: 0, speed: 1.6 } : l.type === 'locked' ? { locked: true, key: l.key, auto: 6 } : {};
        for (const o of ['locked', 'key', 'auto', 'from', 'latch', 'msg', 'push']) if (l[o] !== undefined) by[o] = l[o];
        doors[l.id] = new Door(l.id, by);
      }
    }
    for (const c of m.closets || []) { doors[c.id] = new Door(c.id, { staff: true, auto: 2.5 }); via[c.id] = closet(c, m.rooms).point; }
    for (const l of m.landings || []) via[l.id] = { x: l.at[0], z: l.at[1], y: l.at[2], small: l.small }; // where boarders come over the side
    for (const l of m.lifts || []) lifts[l.id] = new Lift(l.id, l.to, l.speed, l.delay);
    // floors that move together belong to whatever works them: standing on one part must not send it back alone
    for (const q of [...(m.props || []), ...(m.triggers || []), ...m.beats.map((b) => ({ do: b.then }))]) for (const a of q.do || []) if (Array.isArray(a.lift)) for (const id of a.lift) lifts[id].fixed = true;

    // every scripted thing that can happen, in one place
    const beat = (id) => m.beats.find((b) => b.id === id);
    const wave = (name, foes, from, line) => { G.waves[name] = foes.map((f) => f.slice(0, 3)); G.via[name] = from.map((d) => via[d]); G.spawnWave(name); if (line) G.say(line); };
    const ACT = {
      say: (v) => G.say(v), talk: (v) => G.talk(v), objective: (v) => G.setObjective(v), wake: (v) => G.wake(v),
      wave: (v) => { const w = m.waves[v]; if (!G.waves[v]) return; G.spawnWave(v); if (w.line) G.say(w.line); },
      open: (v) => (seals[v] ? seals[v].open() : doors[v].free()), close: (v) => (seals[v] ? seals[v].close() : doors[v].seal(true)), unlock: (v) => doors[v].free(),
      blow: (v) => walls[v].blow(), checkpoint: (v) => G.checkpoint(v), reward: (v) => reward(v)(), quake: (v) => G.quake(v), stinger: () => Snd.play('stinger'),
      lift: (v) => [].concat(v).forEach((q, n) => lifts[q].toggle(n > 0)), // several at once make one noise
      swap: (v) => { const p = made[v.id]; p.o.t = v.t; p.rebuild(); if (v.lamp) FX.lamp(...v.lamp); }, // another picture on a sign, and light before it
      // to the same spot in another copy of a place, so that a boat can leave the quay. Nobody comes along
      warp: ({ from, to }) => { const p = G.player; p.x += to[0] - from[0]; p.z += to[1] - from[1]; if (!G.world.find(p.x, p.z)) [p.x, p.z] = to; p.sec = G.world.find(p.x, p.z); p.y = G.world.fl(p.sec, p.x, p.z); p.vault = p.cover = null; G.projectiles = []; G.quake(0.7); G.onEnter(p.sec); },
      flag: (v) => { G.flags[v] = true; },
      topple: (v) => made[v].topple(),
      drop: (v) => { for (const p of floors[v].splice(0)) p.destroy(); }, // a deck comes down, with its rails and legs
      hold: (v) => { if (!run.hold && !run.done[v]) { const b = beat(v), first = owed(b); if (first) return wait(b, first); run.hold = { b, t: 0, i: 0 }; for (const s of b.seal || []) if (doors[s]) doors[s].why = b.shut; G.setObjective(b.during ? v + '_on' : v); G.checkpoint(v); Snd.play('stinger'); } },
      count: (v) => { const b = beat(v), n = (run.count[v] = (run.count[v] || 0) + 1); if (n === b.need) { G.count = null; finish(b); } },
    };
    // The story goes in order. A fight somebody has found a way round to does not start, and the exit does not open, until
    // the fights before it are done. `needs` asks the same of any other beat or prop; `early` is what is said there meanwhile.
    const must = (b) => FIGHT.includes(b.kind) || b.kind === 'task';
    // Beats that share an `either` may be done in any order among themselves.
    const owed = (b) => m.beats.slice(0, m.beats.indexOf(b)).find((q) => !run.done[q.id] && !(b.either && q.either === b.either) && ((must(q) && (must(b) || b.kind === 'exit')) || q.id === b.needs));
    const wait = (q, first) => { G.say(q.early || 'NOT YET. FIRST: ' + (first.objective || 'FINISH THE FIGHT') + '.'); };
    const act = (list) => { for (const a of list || []) for (const [k, v] of Object.entries(a)) ACT[k](v); };
    // a beat is over: what it was holding opens, and the way on is pointed out
    const finish = (b) => {
      if (run.done[b.id]) return; run.done[b.id] = G.flags['done_' + b.id] = true;
      if (b.reward) reward(b.reward)();
      for (const s of b.seal || []) seals[s] ? seals[s].open() : doors[s].seal(false); // a sealed door goes back to how it was
      if (b.after) G.say(b.after);
      act(b.then);
      if (b.kind === 'arena') G.count = null;
      const mate = b.either && m.beats.find((q) => q.either === b.either && !run.done[q.id]), next = mate || m.beats.slice(m.beats.indexOf(b) + 1).find((q) => q.objective && !run.done[q.id]);
      if (next) G.setObjective(next.id, !!mate);
    };

    const floors = {};
    for (const d of m.decks || []) {
      const [x0, z0, x1, z1] = d.rect, thick = d.thick || 0.25;
      const F = (floors[d.id] = []);
      F.push(S('deck', (x0 + x1) / 2, (z0 + z1) / 2, 0, { y: d.y - thick, w: x1 - x0, d: z1 - z0, thick, t: d.t, edge: d.edge, under: d.under, mat: d.mat }));
      for (const q of railsOf(m, d)) F.push(S('rail', q.x, q.z, q.r, { y: d.y, w: q.w, t: d.railT, h: d.railH }));
      if (d.legs) for (const x of [x0 + 0.3, ...Array.from({ length: Math.max(0, Math.round((x1 - x0) / 5) - 1) }, (_, i, n = Math.round((x1 - x0) / 5)) => x0 + (x1 - x0) * (i + 1) / n), x1 - 0.3]) for (const z of z1 - z0 > 1 ? [z0 + 0.3, z1 - 0.3] : [(z0 + z1) / 2]) { const s = G.world.find(x, z); if (s) F.push(S('leg', x, z, 0, { h: d.y - thick - G.world.fl(s, x, z), t: typeof d.legs === 'string' ? d.legs : undefined })); }
    }
    for (const s of m.steps || []) for (const q of flight(s)) S('deck', (q.rect[0] + q.rect[2]) / 2, (q.rect[1] + q.rect[3]) / 2, 0, { y: s.from, w: q.rect[2] - q.rect[0], d: q.rect[3] - q.rect[1], thick: q.y - s.from, t: s.t || 'metalfloor', edge: s.edge || 'metal', under: 'black' });
    for (const p of m.props || []) {
      const { type, at, r = 0, do: does, id, float, ...o } = p;
      const q = S(type, at[0], at[1], r, does ? { ...o, act: () => act(does) } : o);
      if (id) made[id] = q;
      if (p.needs) { const use = q.use; q.use = () => (run.done[p.needs] ? use() : wait(p, beat(p.needs))); }
      if (float) { // rides the floor it stands on, for a lift that carries furniture
        const s = q.sec, y = q.y - s.f, was = q.tick;
        q.tick = (dt) => { if (Math.abs(q.y - y - s.f) > 1e-4) { q.y = y + s.f; q.bounds(); if (q.mesh) q.mesh.position.y = q.y; } if (was) was(dt); };
      }
    }
    for (const l of m.landings || []) if (l.machine) via[l.id].machine = made[l.machine]; // or fall out of the laundry
    for (const l of m.links) if (l.type === 'barred') { const [x0, z0, x1, z1] = l.rect, ns = x1 - x0 < z1 - z0; S('bars', (x0 + x1) / 2, (z0 + z1) / 2, ns ? 1 : 0, { y: l.f || 0, w: ns ? z1 - z0 : x1 - x0, h: l.h || LINKS.barred.h }); }
    for (const [t, x, z, y] of m.pickups || []) P(t, x, z, y);
    for (const [x, y, z, r, c, k] of m.lamps || []) FX.lamp(x, y, z, r, c, k);
    for (const n of m.npcs || []) S('regular', n.at[0], n.at[1], 0, { who: n.who, face: n.face, drop: n.drop });
    if (m.cameras) G.secCams = m.cameras;
    for (const [n, w] of Object.entries(m.waves || {})) { G.waves[n] = w.foes.map((f) => f.slice(0, 3)); G.via[n] = (w.via || []).map((d) => via[d]); }

    let boss = null;
    for (const b of m.beats) {
      for (const f of b.foes || []) foe(f, b);
      if (b.kind === 'arena') G.fight(b.id, [b.id], { inside: (p) => !!run.begun[b.id] && partOf(p.sec, b.room), doors: b.doors.map((d) => via[d]), squads: b.squads, done: () => finish(b) });
      if (b.kind === 'boss') {
        const [type, x, z, face = 'W'] = b.boss;
        boss = b; G.bossE = E(type, x, z, YAW[face], { ambush: true });
        (b.adds || []).forEach((foes, i) => { const n = BOSSES[type] + (i + 1); G.waves[n] = foes.map((f) => f.slice(0, 3)); G.via[n] = (b.doors || []).map((d) => via[d]); });
      }
      // button: [x, z, wall it is on]
      if (b.kind === 'exit') S('button', b.button[0], b.button[1], SIDE[b.button[2]], { y: 0.9, label: 'EXIT', act: () => { const first = owed(b); if (first) wait(b, first); else G.win(); } });
    }

    const enter = {}, waiting = [];
    const here = (b) => partOf(G.player.sec, b.room);
    for (const b of m.beats) if (b.room) enter[b.room] = () => {
      const first = owed(b); if (first) { wait(b, first); waiting.push({ when: () => !owed(b) && here(b), go: () => begin(b) }); } else begin(b);
    };
    const begin = (b) => {
      run.begun[b.id] = true;
      if (b.objective && (b.kind !== 'holdout' || b.manual)) G.setObjective(b.kind === 'explore' && b.during ? b.id + '_on' : b.id, !!b.either && !run.done[b.id]);
      if (b.say) G.say(b.say);
      if (b.talk) G.talk(b.talk);
      if (b.seal) recall(b);
      if (FIGHT.includes(b.kind) || b.checkpoint) G.checkpoint(b.id);
      if (b.foes) G.wake(b.id);
      for (const s of b.seal || []) if (seals[s]) seals[s].close(); else { doors[s].why = b.shut || (b.manual ? 'NO WAY BACK. ' + b.objective + '.' : undefined); doors[s].seal(true); }
      if (b.kind === 'arena' && !run.done[b.id]) { const c = G.chains.find((q) => q.id === b.id); G.count = () => c.left() + ' LEFT'; }
      if (b.kind === 'task') { run.count[b.id] = run.count[b.id] || 0; if (!run.done[b.id]) G.count = () => run.count[b.id] + '/' + b.need; }
      if (b.kind === 'holdout' && !b.manual) ACT.hold(b.id);
      if (b.kind === 'arena') Snd.play('stinger');
      if (b.kind === 'boss') { G.bossE.awake = true; Music.cue(1); Snd.play('stinger'); Snd.play('roar', G.bossE); }
    };
    // a room made of parts (of: its id) is entered by any of them, once
    for (const r of [...m.rooms, ...(m.lifts || [])]) if (r.of && enter[r.of]) { const f = enter[r.of]; if (!f.once) { let done = false; enter[r.of] = () => { if (!done) { done = true; f(); } }; enter[r.of].once = true; } enter[r.id] = enter[r.of]; }
    wireLevel(enter);
    // what rides a belt marked `load`: links and trimmings, all night, as far as the grinder if there is one
    const belts = m.rooms.filter((r) => r.hazard === 'conveyor' && r.load);
    if (belts.length) G.onDraw = (b) => {
      for (const r of belts) {
        const [x0, z0, x1, z1] = r.rect, [px, pz] = r.push, L = G.world.byId[r.id].lightCur, long = px ? x1 - x0 : z1 - z0, wide = px ? z1 - z0 : x1 - x0, v = px || pz, n = Math.ceil(long / 2.4);
        const g = m.rooms.find((q) => q.in === r.id && q.hazard === 'grinder'), end = g ? long - Math.abs(px ? g.rect[2] - g.rect[0] : g.rect[3] - g.rect[1]) / 2 : long;
        for (let i = 0; i < n; i++) { const u = (i * long / n + G.time * Math.abs(v)) % long; if (u > end) continue; const a = v > 0 ? u : long - u, c = wide / 2 + (((i * 7) % 5) - 2) * 0.2; b.tex(i % 3 ? 'fx_gut' : 'fx_rib', px ? x0 + a : x0 + c, r.f || 0, px ? z0 + c : z0 + a, 0.5, 0.28, L); }
      }
    };
    if (boss) G.onBossDead = () => { for (const e of G.enemies) if (!e.dead && String(e.group).startsWith('w' + BOSSES[boss.boss[0]])) e.hurt(999, { blast: true, src: 'player', dx: 0, dz: 0 }); Music.cue(G.level.music); finish(boss); };

    // things the player does that the map is waiting for
    for (const t of m.triggers || []) {
      const on = t.on;
      if (on.zone) zone(...on.zone, () => act(t.do));
      else if (on.enter) waiting.push({ when: () => G.player.sec.id === on.enter || G.player.sec.in === on.enter || G.player.sec.of === on.enter, t });
      else if (on.kill) waiting.push({ when: () => { const own = G.enemies.filter((e) => e.group === on.kill || e.group === 'w' + on.kill); return own.length > 0 && !own.some((e) => !e.dead) && !G.waves[on.kill] && !G.lateQ.some((q) => q.group === 'w' + on.kill); }, t });
      else if (on.key) waiting.push({ when: () => G.keys[on.key], t });
      else if (on.done) waiting.push({ when: () => [].concat(on.done).every((d) => run.done[d]) && !run.done[on.not], t });
    }
    // the place's own noises, each from its spot; the offsets keep two alike from sounding as one
    const emitters = (m.sounds || []).map((s, n) => ({ s, t: (n * 0.37) % s.every }));
    G.onTick = (dt) => {
      for (const e of emitters) if ((e.t -= dt) <= 0) { e.t += e.s.every; Snd.play(e.s.sound, { x: e.s.at[0], z: e.s.at[1] }, e.s.vol ?? 0.6); }
      if (G.player.dead) return;
      for (const w of waiting) if (!w.fired && w.when()) { w.fired = true; w.go ? w.go() : act(w.t.do); }
      const h = run.hold; if (!h) return;
      h.t += dt; G.count = () => Math.max(0, Math.ceil(h.b.secs - h.t)) + 's';
      const v = h.b.waves[h.i];
      if (v && h.t >= v.at * h.b.secs) { wave(h.b.id + h.i, v.foes, h.b.doors, v.line); h.i++; }
      if (h.t >= h.b.secs) { run.hold = null; G.count = null; finish(h.b); }
    };
    // a room that shuts behind the player must still hold all of its own enemies: one that
    // heard the last fight and walked out would leave a fight that cannot be finished
    function recall(b) {
      for (const e of G.enemies) {
        if (e.group !== b.id || e.dead || e.sec.id === b.room || e.sec.in === b.room || e.sec.of === b.room) continue;
        e.x = e.home.x; e.z = e.home.z; e.sec = G.world.find(e.x, e.z); e.y = e.home.y ?? G.world.fl(e.sec, e.x, e.z); e.path = null;
      }
    }
  };

  const register = (m) => {
    const bad = validate(m); if (bad.length) throw new Error('map ' + m.id + ':\n  ' + bad.join('\n  '));
    const obj = {}; for (const b of m.beats) { if (b.objective) obj[b.id] = b.objective; if (b.during) obj[b.id + '_on'] = b.during; }
    const keyObj = { ...(m.keyObj || {}) };
    const level = {
      id: m.id, name: m.name, par: m.par, music: m.music, loud: m.loud, rain: m.rain, won: m.won, quips: m.quips, looks: m.looks || ['goon', 'goonb'], kit: m.kit, size: m.size || 'level',
      sectors: sectorsOf(m), obj, keyObj, first: Object.keys(obj)[0], start: [m.start[0], m.start[1], YAW[m.start[2]]], marks: m.marks || [], beats: m.beats, spec: m, build: build(m),
    };
    const old = LEVELS.findIndex((l) => l.id === m.id);
    if (old >= 0) { LEVELS[old] = level; return old; }
    return LEVELS.push(level) - 1;
  };

  // the bot's route is the beats in order. Needs tools/playtest.js
  // beat.before: [[label, x, z]] points on the way. beat.use: [[x, z, 'use'|'kick', standX, standZ]] things to work there
  // where a warp puts the player down, so that the checks can follow
  const warps = (m) => [...(m.props || []), ...(m.triggers || []), ...m.beats.map((b) => ({ do: b.then }))].flatMap((q) => (q.do || []).filter((a) => a.warp).map((a) => a.warp.to));
  const route = (m) => async (g, w) => {
    for (const b of m.beats) {
      for (const [k, x, z, y] of b.before || []) await g(b.id + ' ' + k, x, z, { y });
      await g(b.id, b.at[0], b.at[1], { y: b.at[2] });
      for (const [x, z, how = 'use', sx = x, sz = z, sy] of b.use || []) { await g(b.id + ' use', sx, sz, { y: sy }); pUse(how, x, z); }
      if (b.kind === 'arena') w(b.id, await PT.hold(() => G.flags['done_' + b.id], 240, b.id)); // the shutters lift a moment after the last squad falls
      else if (b.kind === 'holdout' || b.kind === 'task') w(b.id, await PT.hold(() => G.flags['done_' + b.id], (b.secs || 30) + 120, b.id));
      else if (b.kind === 'boss') w(b.id, await PT.hold(() => G.bossE.dead, 300, b.id));
      else if (b.foes) w(b.id, await PT.hold(() => !G.enemies.some((e) => !e.dead && e.group === b.id), 90));
      if (b.kind === 'exit') pUse('use', b.button[0], b.button[1]);
    }
  };
  return { STYLES, LINKS, HAZARDS, KINDS, FIGHT, validate, register, route, sectorsOf, warps };
})();
