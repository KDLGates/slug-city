'use strict';
// ================================================================
// Map kit: a map as data (rooms, links, beats) built into a level.
// Rules: docs/SPEC-MAPS.md. Checks: tools/mapcheck.js.
//   MapKit.register(spec)  adds the level and returns its index
// Load after level.js. +x east, +z south, metres. See maps/ for a worked spec.
// ================================================================
const MapKit = (() => {
  // a room's look, so a spec says what a place is rather than listing textures
  const STYLES = {
    lot: { c: 12, ft: 'asphalt', ct: null, wt: 'brickd', band: [4, 'facadeB'], light: [0.38, 0.37, 0.54] },
    street: { c: 12, ft: 'sidewalk', ct: null, wt: 'brick', band: [4, 'facadeA'], light: [0.43, 0.38, 0.52] },
    lounge: { c: 4, ft: 'carpet', ct: 'ceildark', wt: 'wainscot', light: [0.62, 0.43, 0.42] },
    tile: { c: 3.4, ft: 'floortile', ct: 'ceil', wt: 'walltile', light: [0.82, 0.86, 0.82] },
    shed: { c: 6, ft: 'concrete', ct: 'ceildark', wt: 'corr', light: [0.6, 0.6, 0.64] },
    office: { c: 3.2, ft: 'planks', ct: 'ceil', wt: 'darkwood', light: [0.8, 0.72, 0.6] },
    back: { c: 2.9, ft: 'concrete', ct: 'ceildark', wt: 'corr', light: [0.55, 0.5, 0.45] },
  };
  // what fills a doorway. h: how high the opening is above the floor
  const LINKS = {
    open: { h: 3, ft: 'concrete', ct: 'ceildark', wt: 'concrete' },
    seal: { h: 3.4, ft: 'concrete', ct: 'ceildark', wt: 'concrete' },
    swing: { h: 2.6, door: 'doorwood' }, metal: { h: 2.6, door: 'doormetal' },
    staff: { h: 2.6, door: 'doormetal' }, hidden: { h: 2.4, door: 'shelf' }, locked: { h: 3.2, door: 'doorblue' },
  };
  const YAW = { N: 0, S: Math.PI, W: Math.PI / 2, E: -Math.PI / 2 }, SIDE = { N: 0, E: 3, S: 2, W: 1 };

  const linkSector = (id, rect, type, f) => {
    const k = LINKS[type], base = { id, rect, f, ft: k.ft || 'concrete', ct: k.ct || 'ceildark', wt: k.wt || 'concrete', light: [0.55, 0.52, 0.52] };
    return k.door ? { ...base, c: f, openC: f + k.h, upT: k.door } : { ...base, c: f + k.h };
  };
  // A reserve's way in: a staff door in a wall and a small room behind it.
  // closet: { id, room, side: 'N'|'S'|'E'|'W', at: distance along that wall from its west or north end }
  const closet = (c, rooms) => {
    const r = rooms.find((q) => q.id === c.room), [x0, z0, x1, z1] = r.rect, f = r.f || 0, ns = c.side === 'N' || c.side === 'S', out = c.side === 'N' || c.side === 'W' ? -1 : 1;
    const u = (ns ? x0 : z0) + c.at, edge = ns ? (out < 0 ? z0 : z1) : (out < 0 ? x0 : x1);
    const box = (a, b, half) => (ns ? [u - half, Math.min(a, b), u + half, Math.max(a, b)] : [Math.min(a, b), u - half, Math.max(a, b), u + half]);
    const door = box(edge, edge + out, 0.7), room = box(edge + out, edge + out * 4, 2);
    return { sectors: [linkSector(c.id, door, 'staff', f), { id: c.id + '_room', rect: room, f, ...STYLES.back }], point: { x: (room[0] + room[2]) / 2, z: (room[1] + room[3]) / 2 } };
  };
  const sectorsOf = (m) => {
    const rooms = m.rooms.map(({ style, ...r }) => ({ f: 0, ...STYLES[style], ...r }));
    const links = m.links.map((l) => linkSector(l.id, l.rect, l.type, l.f || 0));
    return [...rooms, ...links, ...(m.closets || []).flatMap((c) => closet(c, m.rooms).sectors)];
  };
  const foe = ([type, x, z, face = 'W'], beat, extra) => E(type, x, z, YAW[face], { group: beat.id, ambush: beat.ambush ?? !!beat.seal, post: type === 'marksman', ...extra });

  // A room that shuts behind the player must still hold all of its own enemies: one that
  // heard the last fight and walked out would leave a fight that cannot be finished
  const recall = (b, rooms) => {
    const r = rooms.find((q) => q.id === b.room).rect;
    for (const e of G.enemies) if (e.group === b.id && !e.dead && !(e.x >= r[0] && e.x <= r[2] && e.z >= r[1] && e.z <= r[3])) { e.x = e.home.x; e.z = e.home.z; e.sec = G.world.find(e.x, e.z); e.y = G.world.fl(e.sec, e.x, e.z); e.path = null; }
  };
  const build = (m) => () => {
    const doors = {}, seals = {};
    for (const l of m.links) {
      if (l.type === 'seal') seals[l.id] = new Seal(l.id, { tex: 'garage' });
      else if (LINKS[l.type].door) doors[l.id] = new Door(l.id, l.type === 'staff' ? { staff: true, auto: 2.5 } : l.type === 'hidden' ? { hidden: true, auto: 0, speed: 1.6 } : l.type === 'locked' ? { locked: true, key: l.key, auto: 6 } : {});
    }
    const via = {};
    for (const c of m.closets || []) { new Door(c.id, { staff: true, auto: 2.5 }); via[c.id] = closet(c, m.rooms).point; }
    for (const p of m.props || []) { const { type, at, r = 0, ...o } = p; S(type, at[0], at[1], r, o); }
    for (const [t, x, z] of m.pickups || []) P(t, x, z);
    for (const [i, b] of m.beats.entries()) {
      const out = m.beats[i + 1]; // winning the last fight points at the way out
      for (const f of b.foes || []) foe(f, b);
      if (b.kind === 'arena') G.fight(b.id, [b.id], { doors: b.doors.map((d) => via[d]), squads: b.squads, done: () => { if (b.reward) reward(b.reward)(); for (const s of b.seal || []) seals[s].open(); if (b.after) G.say(b.after); if (out && out.kind === 'exit' && out.objective) G.setObjective(out.id); } });
      // button: [x, z, wall it is on]
      if (b.kind === 'exit') S('button', b.button[0], b.button[1], SIDE[b.button[2]], { y: 0.9, label: 'EXIT', act: () => G.win() });
    }
    const enter = {};
    for (const b of m.beats) if (b.room) enter[b.room] = () => {
      if (b.objective) G.setObjective(b.id);
      if (b.say) G.say(b.say);
      if (b.seal) recall(b, m.rooms);
      if (b.kind === 'arena' || b.checkpoint) G.checkpoint(b.id);
      if (b.foes) G.wake(b.id);
      for (const s of b.seal || []) seals[s].close();
      if (b.kind === 'arena') { Music.cue(3); Snd.play('stinger'); }
    };
    wireLevel(enter);
  };

  const register = (m) => {
    const obj = {}; for (const b of m.beats) if (b.objective) obj[b.id] = b.objective;
    const level = {
      id: m.id, name: m.name, par: m.par, music: m.music || 0, loud: m.loud, won: m.won, quips: m.quips, looks: m.looks || ['goon', 'goonb'], kit: m.kit, size: m.size || 'level',
      sectors: sectorsOf(m), obj, first: Object.keys(obj)[0], start: [m.start[0], m.start[1], YAW[m.start[2]]], marks: [], beats: m.beats, spec: m, build: build(m),
    };
    const old = LEVELS.findIndex((l) => l.id === m.id);
    if (old >= 0) { LEVELS[old] = level; return old; }
    return LEVELS.push(level) - 1;
  };

  // the bot's route is the beats in order. Needs tools/playtest.js
  const route = (m) => async (g, w) => {
    for (const b of m.beats) {
      for (const [k, x, z] of b.before || []) { await g(b.id + ' ' + k, x, z); }
      await g(b.id, b.at[0], b.at[1]);
      if (b.kind === 'arena') w(b.id, await PT.hold(() => G.chains.find((c) => c.id === b.id).over, 240, b.id));
      else if (b.foes) w(b.id, await PT.hold(() => !G.enemies.some((e) => !e.dead && e.group === b.id), 90));
      if (b.kind === 'exit') pUse('use', b.button[0], b.button[1]);
    }
  };
  return { STYLES, LINKS, register, route, sectorsOf };
})();
