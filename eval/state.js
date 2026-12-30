// Save, load and apply a game state. Runs inside the game's context. Complete player runs start from the level;
// state warp is for anything else: replay a moment, test a setup, run a sequence, compare the same setup on another map.
'use strict';
var State = (() => {
  const KITS = {
    pistol: { own: { pistol: true }, mag: { pistol: 12, shotgun: 6, smg: 40, launcher: 1, burner: 50 }, res: { cal: 48, shells: 0, drum: 0, rockets: 0, fuel: 0 }, nades: 2, cur: 'pistol' },
    shotgun: { own: { pistol: true, shotgun: true }, mag: { pistol: 12, shotgun: 6, smg: 40, launcher: 1, burner: 50 }, res: { cal: 48, shells: 12, drum: 0, rockets: 0, fuel: 0 }, nades: 2, cur: 'shotgun' },
    smg: { own: { pistol: true, shotgun: true, smg: true }, mag: { pistol: 12, shotgun: 6, smg: 40, launcher: 1, burner: 50 }, res: { cal: 48, shells: 12, drum: 80, rockets: 0, fuel: 0 }, nades: 3, cur: 'smg' },
    full: { own: { pistol: true, shotgun: true, smg: true, launcher: true, burner: true }, mag: { pistol: 12, shotgun: 6, smg: 40, launcher: 1, burner: 50 }, res: { cal: 120, shells: 48, drum: 200, rockets: 12, fuel: 200 }, nades: 4, cur: 'smg' },
  };
  const kitOf = (kit) => {
    if (!kit) return null;
    if (typeof kit === 'string') { if (!KITS[kit]) throw new Error('No kit called ' + kit + '. There are: ' + Object.keys(KITS).join(', ')); return { ...KITS[kit], own: { ...KITS[kit].own }, mag: { ...KITS[kit].mag }, res: { ...KITS[kit].res } }; }
    return kit;
  };
  const equip = (kit) => {
    const k = kitOf(kit); if (!k) return;
    const A = G.player.arms;
    if (k.own) Object.assign(A.own, k.own);
    if (k.mag) Object.assign(A.mag, k.mag);
    if (k.res) Object.assign(A.res, k.res);
    if (k.nades !== undefined) A.nades = k.nades;
    if (k.cur && A.own[k.cur]) { A.cur = k.cur; A.next = null; }
    if (k.hp !== undefined) G.player.hp = k.hp;
    if (k.armor !== undefined) G.player.armor = k.armor;
    if (k.score !== undefined) G.player.score = k.score;
  };
  const pack = () => { const p = G.player, A = p.arms; return { own: { ...A.own }, mag: { ...A.mag }, res: { ...A.res }, nades: A.nades, cur: A.cur, hp: Math.max(p.hp, 60), armor: p.armor, score: p.score }; };
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const doorKey = (d) => d.sec.id;

  const save = () => {
    const p = G.player, A = p.arms;
    return {
      v: 1, kind: 'save',
      level: G.level.id, levelI: G.levelI, diff: G.opts.difficulty, time: G.time, mode: G.mode, god: !!G.god,
      rng: typeof __rng !== 'undefined' ? __rng.s : null,
      objective: G.objective, flags: clone(G.flags), keys: clone(G.keys), stats: clone(G.stats),
      cp: G.cp ? { x: G.cp.x, z: G.cp.z, yaw: G.cp.yaw, id: G.cp.id, falls: G.cp.falls || 0 } : null,
      player: { x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch, hp: p.hp, armor: p.armor, dead: !!p.dead, deadT: p.deadT || 0, crouch: !!p.crouch, score: p.score, vx: p.vx, vy: p.vy, vz: p.vz },
      arms: { own: { ...A.own }, mag: { ...A.mag }, res: { ...A.res }, nades: A.nades, cur: A.cur },
      enemies: G.enemies.map((e) => ({ type: e.type, x: e.x, y: e.y, z: e.z, yaw: e.yaw, hp: e.hp, hpMax: e.hpMax, dead: !!e.dead, awake: !!e.awake, state: e.state, group: e.group, shield: e.shield || 0, ambush: !!e.ambush, gone: !!e.gone })),
      pickups: G.pickups.map((q) => ({ type: q.type, x: q.x, z: q.z, y: q.y })),
      doors: G.doors.map((d) => ({ id: doorKey(d), open: !!d.open, locked: !!d.locked, shut: !!d.shut, hidden: !!d.hidden })),
      chains: G.chains.map((c) => ({ id: c.id, begun: !!c.begun, over: !!c.over, i: c.i || 0 })),
      props: G.world.props.filter((q) => !q.alive).map((q) => ({ type: q.type, x: q.x, z: q.z })),
      kit: pack(),
    };
  };

  const start = (id, diff, kit) => {
    const i = typeof id === 'number' ? id : LEVELS.findIndex((l) => l.id === id);
    if (i < 0) throw new Error('No level ' + id);
    G.opts.difficulty = diff ?? G.opts.difficulty ?? 1;
    newGame(i, kit === undefined ? LEVELS[i].kit : kit);
    T.start(); G.mode = 'play';
  };

  const putPlayer = (s) => {
    const p = G.player;
    if (s.x !== undefined) { T.put(s.x, s.z, s.yaw ?? p.yaw, s.pitch ?? 0, s.y); }
    if (s.hp !== undefined) p.hp = s.hp;
    if (s.armor !== undefined) p.armor = s.armor;
    if (s.score !== undefined) p.score = s.score;
    if (s.dead) { p.dead = true; p.deadT = s.deadT || 0; p.hp = 0; }
    if (s.crouch) p.crouch = true;
  };

  const restoreEnemies = (list) => {
    G.enemies = [];
    for (const s of list) {
      const e = new Enemy(s.type, s.x, s.z, { yaw: s.yaw, group: s.group, y: s.y, ambush: s.ambush });
      e.hp = s.hp; e.hpMax = s.hpMax || e.hpMax; e.dead = !!s.dead; e.awake = !!s.awake; e.state = s.state || e.state; e.shield = s.shield || 0; e.gone = !!s.gone;
      if (e.dead) e.hp = 0;
      G.enemies.push(e);
      if (e.T.boss) G.bossE = e;
    }
  };

  const restoreDoors = (list) => {
    for (const s of list) {
      const d = G.doors.find((q) => doorKey(q) === s.id); if (!d) continue;
      d.locked = !!s.locked; d.shut = !!s.shut; d.hidden = !!s.hidden; d.open = !!s.open;
      if (d.sec) d.sec.c = d.open ? d.openC : d.closedC;
    }
    if (G.nav) G.nav.refresh(...G.world.bounds);
  };

  const restorePickups = (list) => {
    G.pickups = G.pickups.filter((q) => list.some((s) => s.type === q.type && Math.hypot(s.x - q.x, s.z - q.z) < 0.4));
  };

  const restoreProps = (gone) => {
    for (const s of gone || []) {
      const q = G.world.props.find((p) => p.alive && p.type === s.type && Math.hypot(p.x - s.x, p.z - s.z) < 0.4);
      if (q) q.alive = false;
    }
  };

  const restoreChains = (list) => {
    for (const s of list || []) {
      const c = G.chains.find((q) => q.id === s.id); if (!c) continue;
      c.begun = !!s.begun; c.over = !!s.over; if (s.i !== undefined) c.i = s.i;
    }
  };

  const load = (snap) => {
    if (!snap || snap.kind !== 'save') throw new Error('Not a saved game state');
    start(snap.level, snap.diff, snap.kit);
    G.time = snap.time || 0; G.stats = clone(snap.stats || G.stats); G.flags = clone(snap.flags || {}); G.keys = clone(snap.keys || {});
    G.objective = snap.objective; G.god = !!snap.god; G.mode = snap.mode === 'win' ? 'win' : 'play';
    if (snap.cp) G.cp = { ...snap.cp };
    equip(snap.arms); putPlayer(snap.player);
    restoreEnemies(snap.enemies || []); restoreDoors(snap.doors || []); restorePickups(snap.pickups || []); restoreProps(snap.props); restoreChains(snap.chains);
    if (snap.rng != null && typeof __rng !== 'undefined') __rng.s = snap.rng;
    G.player.camera(0.016);
    return snap;
  };

  const spawnFoes = (foes, origin) => {
    const p = G.player, ox = origin === 'player' || !origin ? p.x : origin[0], oz = origin === 'player' || !origin ? p.z : origin[1];
    for (const f of foes) {
      const [type, dx, dz, yaw] = Array.isArray(f) ? f : [f.type, f.x, f.z, f.yaw];
      const x = origin === 'world' ? dx : ox + dx, z = origin === 'world' ? dz : oz + dz;
      const e = new Enemy(type, x, z, { yaw: yaw || 0, group: 'setup' });
      e.awake = true; e.alert(true); G.enemies.push(e);
    }
  };

  // a specified setup, not a full save: level, place, kit, health, flags, optional foes
  const apply = (spec = {}) => {
    if (spec.kind === 'save') return load(spec);
    const keep = !!spec.keep;
    if (!keep) start(spec.level || G.level.id, spec.diff, spec.kit === undefined ? undefined : null);
    if (spec.diff !== undefined) G.opts.difficulty = spec.diff;
    if (spec.kit !== undefined) equip(spec.kit);
    if (spec.hp !== undefined) G.player.hp = spec.hp;
    if (spec.armor !== undefined) G.player.armor = spec.armor;
    if (spec.keys) Object.assign(G.keys, spec.keys);
    if (spec.flags) Object.assign(G.flags, spec.flags);
    if (spec.room && G.level.spec) { const b = G.level.spec.beats.find((q) => q.room === spec.room || q.id === spec.room); if (b) T.put(b.at[0], b.at[1], spec.yaw ?? G.player.yaw); }
    if (spec.beat && G.level.spec) { const b = G.level.spec.beats.find((q) => q.id === spec.beat); if (b && !spec.at) T.put(b.at[0], b.at[1], spec.yaw ?? G.player.yaw); }
    if (spec.at) { const a = spec.at; T.put(a[0], a[1], a[2] ?? spec.yaw ?? G.player.yaw, a[3] || 0, a[4]); }
    if (spec.clearFoes) G.enemies = G.enemies.filter((e) => e.T.boss);
    if (spec.foes) spawnFoes(spec.foes, spec.foeOrigin || 'player');
    if (spec.god !== undefined) G.god = !!spec.god;
    G.mode = 'play';
    return save();
  };

  return { KITS, save, load, apply, equip, pack, start, kitOf };
})();
