// Playtest telemetry. Load after tools/dbg.js.
//   PT.play(level, {diff, skill})  a mortal bot plays the level from start to exit and records what every enemy did
//   PT.map(level)                  sweeps the map: perches, sequence breaks, tight gaps, floating posters
//   PT.lab.*()                     single questions about enemy behaviour
// Long jobs yield, so they can be polled: PT.job(() => PT.play(1)), then read PT.out.
window.PT = Object.assign(window.PT || {}, { out: null });
PT.job = async (f) => { if (PT.busy) { PT.stop = true; while (PT.busy) await new Promise((r) => setTimeout(r, 50)); } PT.stop = false; PT.busy = true; PT.out = null; PT.err = null; try { PT.out = await f(); } catch (e) { PT.err = String(e.stack).slice(0, 900); } PT.busy = false; };
PT.breathe = (() => { const c = new MessageChannel(); let r = null; c.port1.onmessage = () => { const f = r; r = null; f && f(); }; return () => new Promise((f) => { r = f; c.port2.postMessage(0); }); })();
var r1 = (v) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------- recording
PT.inView = (x, y, z) => { const p = G.player, dx = x - p.camX, dz = z - p.camZ, d = Math.hypot(dx, dz) || 1; if ((dx * fwdX(p.yaw) + dz * fwdZ(p.yaw)) / d < 0.64) return false; return G.world.los(p.camX, p.camY, p.camZ, x, y, z); };
PT.record = () => {
  const rec = (PT.rec = { t: 0, spawns: [], enemies: new Map(), dmg: { front: 0, side: 0, back: 0 }, dmgBy: {}, deaths: [], air: [], shooters: [0, 0, 0, 0, 0, 0], awakeHist: [0, 0, 0, 0], secT: {}, calm: 0, pops: [], stuck: [], psychic: 0, blindT: 0, lowhp: 0, ammo: [], fun: { kills: 0, friend: 0, execs: 0, blasts: 0, close: 0, lull: 0, lulls: 0, longLull: 0, hot: 0, fight: 0, states: {} } });
  if (!PT.hooked) {
    PT.hooked = true; const t0 = window.tick; window.tick = (dt, inp) => { const b = PT.rec && PT.before(); t0(dt, inp); if (PT.rec) PT.after(dt, b); };
    const ar = G.arrive; G.arrive = (type, x, z, n) => { const R = PT.rec, e = ar(type, x, z, n); if (R) { const v = PT.inView(e.x, e.y + 1, e.z), d = r1(Math.hypot(e.x - G.player.x, e.z - G.player.z)); R.spawns.push({ wave: n, type, seen: v, d }); PT.info(e).wave = n; if (v || d < 5) R.pops.push(n + ' ' + type + ' ' + (v ? 'in view' : 'behind') + ' ' + d + 'm'); } return e; };
    const eh = Enemy.prototype.hurt; Enemy.prototype.hurt = function (d, i = {}) { const was = this.dead; const r = eh.call(this, d, i); if (PT.rec && !was && this.dead) { const F = PT.rec.fun; F.kills++; F.last = PT.rec.t; if (i.src === 'friend') F.friend++; if (i.exec) F.execs++; if (i.blast) F.blasts++; } return r; };
    const h = Player.prototype.hurt; Player.prototype.hurt = function (d, f, k) { const a = this.hp; h.call(this, d, f, k); const R = PT.rec, n = a - this.hp; if (!R || !(n > 0)) return; const w = k + (f && f.type ? ':' + f.type : ''); R.dmgBy[w] = (R.dmgBy[w] || 0) + n; if (f && f.x !== undefined) { const a2 = Math.abs(angDiff(yawTo(f.x - this.x, f.z - this.z), this.yaw)); R.dmg[a2 < 0.9 ? 'front' : a2 < 2 ? 'side' : 'back'] += n; } if (this.dead) R.deaths.push({ at: this.sec.id, by: w, t: r1(R.t) }); };
    const sh = Enemy.prototype.shoot; Enemy.prototype.shoot = function (k) { if (PT.rec) { const q = PT.info(this); q.shots++; if (!this.canSee) q.blindShots++; const v = [this.x + fwdX(this.yaw) * 0.55, this.y + 1.3, this.z + fwdZ(this.yaw) * 0.55], p = G.player, L = Math.hypot(p.x - v[0], p.z - v[2]) || 1; for (const e of G.enemies) if (e !== this && !e.dead) { const ax = e.x - v[0], az = e.z - v[2], al = (ax * (p.x - v[0]) + az * (p.z - v[2])) / L; if (al > 0 && al < L && Math.abs(ax * (p.z - v[2]) - az * (p.x - v[0])) / L < e.r && Math.abs(e.y - this.y) < 1) { PT.rec.through = (PT.rec.through || 0) + 1; break; } } PT.rec.shots = (PT.rec.shots || 0) + 1; } return sh.call(this, k); };
  }
  return rec;
};
PT.info = (e) => { const m = PT.rec.enemies; let q = m.get(e); if (!q) m.set(e, (q = { type: e.type, group: e.group, born: PT.rec.t, awake: 0, moved: 0, still: 0, longStill: 0, stuckRun: 0, stuck: 0, shots: 0, blindShots: 0, st: {}, far: 0, seen: 0, psychic: 0, hidden: 0, x: e.x, z: e.z })); return q; };
var MOVERS = new Set(['run', 'advance', 'chase', 'swarm', 'bomb', 'reloc', 'ride', 'stalk', 'press', 'grill', 'rub', 'lob', 'fly']);
PT.before = () => { for (const e of G.enemies) { e._x = e.x; e._z = e.z; } return 0; };
PT.after = (dt) => {
  if ((PT.drawN = (PT.drawN || 0) + 1) % 45 === 0) { drawWorld(); HUD.draw(1 / 60); } // rendering can fail too
  const R = PT.rec, p = G.player; R.t += dt; if (p.dead) return; let on = 0, fire = 0; R.secT[p.sec.id] = (R.secT[p.sec.id] || 0) + dt; if (p.hp < 30) R.lowhp += dt;
  for (const e of G.enemies) {
    if (e.dead) { const q = R.enemies.get(e); if (q && !q.died) { q.died = R.t; } continue; } if (!e.awake) { PT.info(e); continue; } const q = PT.info(e); if (!q.wake) q.wake = R.t; on++;
    const mv = Math.hypot(e.x - (e._x ?? e.x), e.z - (e._z ?? e.z)); q.awake += dt; q.moved += mv; q.st[e.state] = (q.st[e.state] || 0) + dt; if (e.canSee) q.seen += dt; else q.hidden += dt; q.far = Math.max(q.far, Math.hypot(e.x - e.home.x, e.z - e.home.z));
    if (e.muzzleT > 0 || e.jet > 0 || e.charge > 0 || e.aimT > 0) fire++;
    if (mv < 0.004) { q.run = (q.run || 0) + dt; q.still += dt; q.longStill = Math.max(q.longStill, q.run); if (!e.canSee && q.run > 6 && !q.flagIdle && !e.T.boss) { q.flagIdle = e.state + '@' + e.sec.id; } } else q.run = 0;
    if (MOVERS.has(e.state) && e.path && mv < 0.006 && !e.burst && !e.act && e.dist > 2.7) { q.stuckRun += dt; if (q.stuckRun > 1 && !q.flag) { q.flag = 1; R.stuck.push([e.type, e.state, e.sec.id, r1(e.x), r1(e.z)].join(' ')); } } else q.stuckRun = 0;
    if (e.lostT > 3) { R.blindT += dt; const g = e.path && e.path[e.path.length - 1]; if (g && Math.hypot(g.x - p.x, g.z - p.z) < 2.5) { R.psychic += dt; q.psychic += dt; } }
  }
  // fun: how much of a fight is pressure, how much is waiting, and how often it nearly goes wrong
  const F = R.fun, live = G.chains.some((c) => c.begun && !c.over && (!c.inside || c.inside(p))) || (G.bossE && G.bossE.awake && !G.bossE.dead), near = G.enemies.some((e) => !e.dead && e.awake && e.canSee); if (live) { F.fight += dt; if (near) { F.hot += dt; if (fire) F.fired = (F.fired || 0) + dt; if (F.lull > 5) F.lulls++; F.longLull = Math.max(F.longLull, F.lull); F.lull = 0; } else F.lull += dt; } if (p.hp < 25 && !F.low) { F.low = true; } else if (p.hp > 45 && F.low) { F.low = false; F.close++; }
  R.shooters[Math.min(5, fire)] += on ? dt : 0; R.awakeHist[on === 0 ? 0 : on < 4 ? 1 : on < 8 ? 2 : 3] += dt; if (!on) R.calm += dt; else { if (R.calm > 25) R.air.push(r1(R.calm) + 's before ' + p.sec.id); R.calm = 0; }
};
PT.report = () => {
  const R = PT.rec, by = {}, all = [...R.enemies.values()]; for (const q of all) { const b = (by[q.type] = by[q.type] || { n: 0, killed: 0, neverWoke: 0, life: 0, still: 0, awake: 0, moved: 0, shots: 0, st: {} }); b.n++; if (!q.wake) b.neverWoke++; else { if (q.died) { b.killed++; b.life += q.died - q.wake; } b.still += q.still; b.awake += q.awake; b.moved += q.moved; b.shots += q.shots; for (const k in q.st) b.st[k] = (b.st[k] || 0) + q.st[k]; } }
  const types = {}; for (const k in by) { const b = by[k], T = b.awake || 1; types[k] = `n${b.n} killed${b.killed} asleep${b.neverWoke} life${r1(b.life / (b.killed || 1))}s still${Math.round((b.still / T) * 100)}% speed${r1(b.moved / T)} ` + Object.entries(b.st).sort((a, c) => c[1] - a[1]).slice(0, 5).map(([s, v]) => s + Math.round((v / T) * 100)).join(' '); }
  const tot = R.dmg.front + R.dmg.side + R.dmg.back || 1, sh = R.shooters.reduce((a, b) => a + b, 0) || 1;
  const F = R.fun, mins = R.t / 60 || 1;
  return { mins: r1(R.t / 60), fun: { killsPerMin: r1(F.kills / mins), pressure: Math.round((F.hot / (F.fight || 1)) * 100) + '% of ' + Math.round(F.fight) + 's fighting', underFire: Math.round(((F.fired || 0) / (F.hot || 1)) * 100) + '% of that', lullsOver5s: F.lulls, longestLull: r1(F.longLull), closeCalls: F.close, executions: F.execs, blastKills: F.blasts, friendlyFireKills: F.friend, arrivals: R.spawns.length, inViewOrClose: R.pops.length }, types, damageFrom: Object.fromEntries(Object.entries(R.dmg).map(([k, v]) => [k, Math.round((v / tot) * 100) + '%'])), dmgBy: Object.fromEntries(Object.entries(R.dmgBy).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([k, v]) => [k, Math.round(v)])), deaths: R.deaths.map((d) => d.at + ' ' + d.by), simultaneousAttackers: R.shooters.map((v) => Math.round((v / sh) * 100) + '%').join(' '), awake_0_1to3_4to7_8up: R.awakeHist.map((v) => Math.round((v / R.t) * 100) + '%').join(' '), quiet: R.air, spawnedInView: R.pops, spawned: R.spawns.length, snags: [...new Set(R.snags || [])], stuck: R.stuck, frozen: all.filter((q) => q.flagIdle).map((q) => q.type + ' ' + q.flagIdle + ' ' + r1(q.longStill) + 's'), psychicShare: Math.round((R.psychic / (R.blindT || 1)) * 100) + '% of ' + r1(R.blindT) + 's out of sight', shots: R.shots, throughFriends: R.through || 0, sectors: Object.fromEntries(Object.entries(R.secT).filter((a) => a[1] > 20).map(([k, v]) => [k, Math.round(v)])), hpUnder30: Math.round(R.lowhp) + 's' };
};

// ---------------------------------------------------------------- the player
PT.threat = () => { const p = G.player; return G.enemies.some((e) => !e.dead && e.awake && (e.canSee || (e.lostT < 2.5 && Math.hypot(e.x - p.x, e.z - p.z) < 14)) && Math.hypot(e.x - p.x, e.z - p.z) < 32); };
PT.keys = () => { for (const d of G.doors) if (d.locked && !d.shut && d.key && G.keys[d.key]) { d.locked = false; G.nav.refresh(d.x0 - 1, d.z0 - 1, d.x1 + 1, d.z1 + 1); } };
PT.live = () => { const p = G.player; if (p.dead) { for (let i = 0; i < 80; i++) tick(1 / 60, {}); respawn(); return false; } return true; };
// walk to a point, stopping to fight; returns a complaint if it cannot get there
PT.to = async (x, z, o = {}) => {
  let t = 0, snag = 0, sit = 0, near = o.near || 0.6; const S = PT.o, fight = (n) => { const r = T.brawl(n, S); t += r.t; };
  while (t < (o.max || 200)) {
    if (PT.stop) throw new Error('stopped'); if (G.mode === 'win') return 'won'; PT.live(); PT.keys(); await PT.breathe(); const p = G.player; if (!o.calm && PT.threat()) { fight(1); continue; }
    if (Math.hypot(p.x - x, p.z - z) < near) return 'ok';
    // pick up what is lying about if hurt or dry
    let gx = x, gz = z; if (!o.calm && !o.direct) { let bd = 9; for (const q of G.pickups) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d > bd || Math.abs(q.y - p.y) > 1.4 || p.skipped?.has(q)) continue; if (/medkit|snack|soda/.test(q.type) && p.hp > 80) continue; if (q.type === 'vest' && p.armor >= 100) continue; const way = G.nav.path(p.x, p.z, q.x, q.z, 700); if (!way) continue; let far = 0, a = p; for (const b of way) { far += Math.hypot(b.x - a.x, b.z - a.z); a = b; } if (far > 16) continue; /* near, but on the far side of a wall: it used to wander off for a minute */ bd = d; gx = q.x; gz = q.z; p.want = q; } }
    const path = o.direct ? [{ x: gx, z: gz }] : G.nav.path(p.x, p.z, gx, gz, 60000); if (!path) { // the nearest nav cell can be a window sill or some other island: note it, then shuffle off
      const id = p.sec.id + ' ' + r1(p.x) + ',' + r1(p.z); if (!p.skipped?.has(p.want) && (gx !== x || gz !== z)) { (p.skipped = p.skipped || new Set()).add(p.want); continue; } (PT.rec.snags = PT.rec.snags || []).push(id); let c = null, bd = 9; for (let a = 0; a < 6.28; a += 0.4) for (const rr of [0.7, 1.2, 1.8]) { const X = p.x + Math.cos(a) * rr, Z = p.z + Math.sin(a) * rr, k = G.nav.idx(X, Z); if (k < 0 || !G.nav.ok[k] || rr > bd || !G.nav.path(X, Z, gx, gz, 60000)) continue; bd = rr; c = [X, Z]; }
      if (!c || (snag = (snag || 0) + 1) > 12) return 'NO PATH from ' + id; for (let i = 0; i < 40; i++) { p.yaw = yawTo(c[0] - p.x, c[1] - p.z); tick(1 / 60, { fwd: true }); } t += 0.7; continue; } if (path.length > 1) path.shift(); if (!o.direct) path.push({ x: gx, z: gz });
    const x0 = p.x, z0 = p.z; let pi = 0; if (gx !== x || gz !== z) { p.tries = p.tries || new Map(); const n = (p.tries.get(p.want) || 0) + 1; p.tries.set(p.want, n); if (n > 14) (p.skipped = p.skipped || new Set()).add(p.want); } for (let i = 0; i < 40 && !p.dead; i++) { const q = path[pi]; if (!q) break; if (Math.hypot(q.x - p.x, q.z - p.z) < 0.3) { pi++; continue; } p.yaw += angDiff(yawTo(q.x - p.x, q.z - p.z), p.yaw) * 0.35; p.pitch *= 0.8; const inp = { fwd: Math.abs(angDiff(yawTo(q.x - p.x, q.z - p.z), p.yaw)) < 0.8, sprint: false }, u = p.useTarget; if (u && u.door && !u.door.open && !u.door.locked && i % 20 === 5) inp.use = true; tick(1 / 60, inp); t += 1 / 60; }
    if (Math.hypot(p.x - x0, p.z - z0) < 0.12) { sit++; if (sit > 5) { if (gx !== x || gz !== z) { (p.skipped = p.skipped || new Set()).add(p.want); sit = 0; } else return 'BLOCKED in ' + p.sec.id + ' ' + r1(p.x) + ',' + r1(p.z) + ' u:' + (p.useTarget ? p.useTarget.label : '-'); } } else sit = 0;
  }
  return 'TIMEOUT in ' + G.player.sec.id;
};
PT.hold = async (cond, max = 240, id) => { let t = 0, idle = 0; const c = id && G.chains.find((q) => q.id === id), home = [G.player.x, G.player.z]; while (!cond() && t < max) { if (PT.stop) throw new Error('stopped'); PT.live(); await PT.breathe(); const awake = G.enemies.some((e) => !e.dead && e.awake), p = G.player; if (awake) { t += Math.max(0.2, T.brawl(1.5, PT.o).t); idle = 0; continue; } T.step(30); t += 0.5; if ((idle += 0.5) < 2 || !c) continue; if (idle > 12) return 'moved on, reserves left ' + (c.squads.length - c.i); const q = G.enemies.filter((e) => !e.dead && c.set.has(e.group)).sort((a, b) => flat(a, p) - flat(b, p))[0]; if (q) { const t0 = PT.rec.t; await PT.to(q.x, q.z, { near: 3, max: 12 }); t += PT.rec.t - t0; } else if (c.inside && !c.inside(p)) { const t0 = PT.rec.t; await PT.to(...home, { max: 20 }); t += PT.rec.t - t0; } } return cond() ? 'ok ' + r1(t) + 's' : 'TIMEOUT in ' + G.player.sec.id + (c ? ' reserves ' + (c.squads.length - c.i) + ' queued ' + c.q.length : '') + ' left ' + G.enemies.filter((e) => !e.dead && e.awake).map((e) => e.type + ':' + e.state + '@' + e.sec.id + ' ' + r1(e.x) + ',' + r1(e.z)).join(); };
var pUse = (k, x, z) => { const p = G.player; if (x !== undefined) p.yaw = yawTo(x - p.x, z - p.z); p.pitch = -0.1; T.step(2); T.step(1, { [k]: true }); T.step(25); };
var chainOver = (id) => () => G.chains.find((c) => c.id === id).over;
var nearProp = (type, x, z) => G.world.props.filter((p) => p.type === type).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
PT.routes = [
  async (g, w) => { await g('shotgun', -9.4, 7.4); await g('fence', -3.2, 7, { direct: true }); pUse('kick', 0, 7); await g('street', 13, 6); await g('garage', 28.6, 19.2); await g('shop', 9.4, 25.3); w('street', await PT.hold(chainOver('street'), 120, 'street')); await g('bar', 15.5, -3); w('bar', await PT.hold(chainOver('bar'), 240, 'bar')); await g('wc', 9, -21); await g('kitchen', 28.1, -25.5); for (let k = 0; k < 8 && G.player.sec.id !== 'office'; k++) { if (G.player.sec.id !== 'vent') { await PT.to(27.4, -25.4, { calm: true, near: 0.4, max: 20 }); await PT.to(28.2, -25.5, { direct: true, calm: true, near: 0.1, max: 4 }); pUse('kick', 30, -25.5); } await PT.to(35, -25.5, { direct: true, calm: true, max: 8 }); } w('vent', G.player.sec.id); await g('key', 38.2, -23.6); await g('corridor', 34.2, -16); await g('platform', 37.5, -10); await g('yard', 46.5, -7.5); w('yard', await PT.hold(chainOver('yard'), 240, 'yard')); const tk = nearProp('tanker', 55, -11); if (tk) { await g('back off', 44, -8); tk.hit(80, {}, 'bullet'); T.step(260); } await g('arena', 62.4, -12); w('boss', await PT.hold(() => G.bossE.gone, 300)); await g('exit', 88.4, -11); },
  async (g, w) => { await g('laundry', 9, 6); w('laundry', await PT.hold(chainOver('laundry'), 120, 'laundry')); await g('press', 8, 18.6); await g('counting', 11.4, -8); await g('soap', 20, -7.4); await g('hall', 27.6, 6); await g('massage', 18, 19); await g('lockers', 36, -5.4); await g('showers', 36, -14); await g('cold tap', 40.2, -14.6); nearProp('valve', 40.9, -14.6).use(); T.step(30); await g('steam', 36, 14); await g('hot tap', 36, 20.2); nearProp('valve', 36, 20.9).use(); T.step(60); await g('bath', 46.2, 9.6); w('bath', await PT.hold(chainOver('bath'), 240, 'bath')); await g('gallery', 60, -11.6); await g('landing', 68.6, -12); for (const [x, z, sx, sz] of [[67.1, 1, 67.9, 1], [84, -13.8, 84, -13], [83.4, 9.8, 83.4, 9]]) { await g('valve', sx, sz); nearProp('valve', x, z).use(); T.step(60); } await g('mound', 84.3, -4); w('holdout', await PT.hold(() => G.objective === 'out', 120)); T.step(60); await g('sewer', 95, 1.6); await g('exit', 110, -1.5); },
  async (g, w) => { await g('lobby', 12, 9); await g('mgr', 14, -3); await g('court', 24, 8); w('court', await PT.hold(chainOver('court'), 200, 'court')); for (const [n, x, z] of [['r1', 24, -16], ['r2', 32, -15], ['r3', 39.4, -15], ['r5', 24, 31], ['r6', 33, 31], ['ice', 43, 31]]) await g(n, x, z); await g('suite', 52, -21.4); await g('boardwalk', 57, 8); await g('bait', 57, 28); await g('pier', 75, 8.4); await g('dock', 92, 8); w('dock', await PT.hold(chainOver('dock'), 240, 'dock')); await g('cabin', 116.8, 6); },
  async (g, w) => { await g('gift', 9.4, 8); await g('floor', 22, 9); w('plant', await PT.hold(chainOver('plant'), 200, 'plant')); await g('freezer', 23, -24); await g('smoke', 45, -17); await g('cut', 28, 25); await g('cab', 45.4, 27.4); await g('prep', 57, 6); await g('grill', 68, 6); w('richard', await PT.hold(() => G.bossE.gone, 300)); await g('dawn', 102.6, 6); },
];
PT.play = async (i, o = {}) => {
  T.level(i, o.diff ?? 1); G.god = false; PT.o = { skill: o.skill ?? 0.5 }; if (o.begin) o.begin(); PT.record(); const log = [], t0 = performance.now(); PT.log = log;
  const w = (n, s) => log.push(r1(PT.rec.t) + 's ' + n + ' ' + s), g = async (n, x, z, q) => { const s = await PT.to(x, z, q); w(n, s + ' hp' + Math.round(G.player.hp) + '/' + Math.round(G.player.armor)); };
  await PT.routes[i](g, w); if (G.mode !== 'win') T.act('use', EAST, 0); const out = { level: G.level.id, mode: G.mode, wall: r1((performance.now() - t0) / 1000), log, ...PT.report() }; PT.rec = null; return out;
};


// a batch of runs, one line each: PT.batch([[level, difficulty, skill], ...]), then PT.wait(seconds)
PT.batch = (list) => { PT.res = []; PT.told = 0; PT.job(async () => { for (const [i, diff, skill] of list) { const o = await PT.play(i, { diff, skill }), f = o.fun; PT.res.push([o.level, 'd' + diff, 's' + (skill ?? 0.5), o.mode, o.mins + 'min', 'deaths ' + o.deaths.length + (o.deaths.length ? ' (' + o.deaths.join('; ') + ')' : ''), 'close ' + f.closeCalls, 'low ' + o.hpUnder30, 'kpm ' + f.killsPerMin, 'pressure ' + f.pressure, 'under fire ' + f.underFire, 'lulls ' + f.lullsOver5s + '/' + f.longestLull + 's', 'exec ' + f.executions, 'ff ' + f.friendlyFireKills + ' thru ' + o.throughFriends + '/' + o.shots, 'arrivals ' + f.arrivals + ' seen ' + o.spawnedInView.join(','), 'from ' + Object.values(o.damageFrom).join('/'), 'dmg ' + Object.entries(o.dmgBy).slice(0, 5).map(([k, v]) => k + v).join(' '), 'psychic ' + o.psychicShare, 'stuck ' + o.stuck.join(', '), 'frozen ' + o.frozen.filter((s) => !s.startsWith('marksman')).join(', '), o.log.filter((l) => /NO PATH|BLOCKED|TIMEOUT/.test(l)).join(' ! ')].join(' | ')); } return 'done'; }); };
PT.wait = async (s) => { const e = performance.now() + s * 1000, n = PT.told || 0; while (PT.busy && performance.now() < e) await new Promise((r) => setTimeout(r, 200)); const fresh = (PT.res || []).slice(n); PT.told = n + fresh.length; return (PT.busy ? 'running, ' + r1(PT.rec ? PT.rec.t : 0) + 's in' : 'FINISHED ' + (PT.err || '')) + '\n' + fresh.join('\n'); };

// ---------------------------------------------------------------- the map
// Flood the level the way a player moves (steps, jumps, mantles, drops, swimming) and compare with where enemies can walk.
PT.map = (i) => {
  T.level(i); const W = G.world, N = G.nav, out = {}, C = 0.5, WARP = G.level.spec ? MapKit.warps(G.level.spec) : [], key = (k, y) => k + ':' + Math.round(y * 5), p0 = G.level.start;
  for (const p of W.props) if (['fence', 'grate', 'glass', 'stall', 'fountain'].includes(p.type)) p.alive = false; N.refresh(...W.bounds);
  const flood = (openAll) => { // openAll false: every locked or hidden door stays shut
    const save = []; for (const d of G.doors) { const open = openAll || (!d.locked && !d.hidden); if (open) { save.push([d.sec, d.sec.c]); d.sec.c = d.openC; } }
    if (openAll) for (const b of G.breakwalls) { save.push([b.sec, b.sec.c]); b.sec.c = b.sec.openC; } const seen = new Map(), q = []; const add = (k, y, how, from) => { const id = key(k, y); if (seen.has(id)) return; seen.set(id, { k, y, how, from }); q.push(id); };
    const k0 = N.idx(p0[0], p0[1]); add(k0, W.fl(W.find(p0[0], p0[1]), p0[0], p0[1]), 'walk', null); for (const [x, z] of WARP) { const s = W.find(x, z); add(N.idx(x, z), W.fl(s, x, z), 'warp', null); }
    while (q.length) { const id = q.shift(), a = seen.get(id), x = N.cx(a.k), z = N.cz(a.k); const L = G.lifts.find((l) => l.sec === N.sec[a.k]); if (L) for (const y of [L.f0, L.f1]) add(a.k, y, 'lift', id); for (const [ux, uz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let n = 1; n <= 3; n++) { const X = x + ux * C * n, Z = z + uz * C * n, k = N.idx(X, Z); if (k < 0) break; const mid = N.sec[k]; if (!mid || W.fl(mid, X, Z) - a.y > 1.55 || (!mid.sky && mid.c - Math.max(a.y, W.fl(mid, X, Z)) < 1.05)) break; const s = N.sec[k]; if (!s) continue; const f = W.fl(s, X, Z), hs = [f]; for (const p of W.props) if (p.solid && p.alive && X > p.x0 - 0.1 && X < p.x1 + 0.1 && Z > p.z0 - 0.1 && Z < p.z1 + 0.1) hs.push(p.y1); for (const y of hs) { const up = y - a.y; if (up > 1.55 || (!s.sky && s.c - y < 1.05)) continue; if (!W.fits(X, Z, y, 0.3, 1.0)) continue; add(k, y, up > STEP_H ? 'climb' : 'walk', id); } } }
    for (const [s, c] of save) s.c = c; return seen; };
  const A = flood(true), secs = new Set([...A.values()].map((a) => N.sec[a.k].id)); out.unreachable = W.sectors.map((s) => s.id).filter((s) => !secs.has(s));
  const B = flood(false), got = new Set([...B.values()].map((a) => N.sec[a.k].id)); out.withoutKeys = [...got].join(' ');
  // where enemies can walk with doors open
  const e0 = new Set(), qs = [N.nearest(p0[0], p0[1])]; e0.add(qs[0]); for (const [x, z] of WARP) { const k = N.nearest(x, z); e0.add(k); qs.push(k); } const sv = []; for (const d of G.doors) if (d.locked) { d.locked = false; sv.push(d); } for (const b of G.breakwalls) b.sec.c = b.sec.openC; N.refresh(...W.bounds);
  while (qs.length) { const k = qs.pop(); for (const d of [1, -1, N.nx, -N.nx]) { const q = k + d; if (q < 0 || q >= N.ok.length || !N.ok[q] || e0.has(q)) continue; const up = N.y[q] - N.y[k]; if (up > STEP_H || up < -1.4) continue; e0.add(q); qs.push(q); } }
  const isl = {}; for (let k = 0; k < N.ok.length; k++) if (N.ok[k] && !e0.has(k)) { const s = N.sec[k].id; (isl[s] = isl[s] || []).push([r1(N.cx(k)), r1(N.cz(k))]); } out.walkableButCutOff = Object.fromEntries(Object.entries(isl).map(([k, v]) => [k, v.length + ' cells e.g. ' + v[0]]));
  const perch = {}; for (const a of A.values()) { const s = N.sec[a.k]; if (a.y - W.fl(s, N.cx(a.k), N.cz(a.k)) > 0.9) { const x = N.cx(a.k), z = N.cz(a.k), p = W.props.find((p) => p.solid && x > p.x0 - 0.1 && x < p.x1 + 0.1 && z > p.z0 - 0.1 && z < p.z1 + 0.1 && Math.abs(p.y1 - a.y) < 0.3); const n = (p ? p.type : '?'); (perch[s.id] = perch[s.id] || {})[n] = (perch[s.id][n] || 0) + 1; } } out.perches = Object.fromEntries(Object.entries(perch).map(([k, v]) => [k, Object.keys(v).join(' ')]));
  out.pickupsOutOfReach = G.pickups.filter((q) => ![...A.values()].some((a) => Math.hypot(N.cx(a.k) - q.x, N.cz(a.k) - q.z) < 1.1 && Math.abs(a.y - q.y) < 1.6)).map((q) => q.type + '@' + q.x + ',' + q.z);
  out.fat = G.enemies.concat(Object.entries(G.waves).flatMap(([w, l]) => l.map(([t, x, z]) => ({ type: t, x, z, r: ETYPE[t].r, h: ETYPE[t].h, y: W.fl(W.find(x, z), x, z), w })))).filter((e) => e.type !== 'drone' && !W.fits(e.x, e.z, e.y, e.r, e.h * 0.95)).map((e) => e.type + '@' + e.x + ',' + e.z);
  // a poster or sign needs a wall right behind it, all along its width
  out.offWall = []; for (const p of W.props) if (['poster', 'neon', 'mirror', 'switch', 'button'].includes(p.type)) { const w = p.w || (p.o && p.o.w) || Math.max(p.x1 - p.x0, p.z1 - p.z0), r = p.r || 0, n = [[0, 1], [1, 0], [0, -1], [-1, 0]][r], t = [n[1], n[0]]; let miss = 0; for (const u of [-0.46, 0, 0.46]) for (const v of [0.08, 0.92]) { const x = p.x + t[0] * w * u + n[0] * 0.06, z = p.z + t[1] * w * u + n[1] * 0.06, y = p.y0 + (p.y1 - p.y0) * v, s = W.find(x, z); if (!s) { miss++; continue; } const h = W.ray(x, y, z, -n[0], 0, -n[1], 0.4, { sector: s, noProps: true }); if (h.kind !== 'wall') miss++; } if (miss) out.offWall.push(p.type + '@' + p.x + ',' + p.z + ' ' + miss + '/6'); }
  T.level(i); return out;
};

// ---------------------------------------------------------------- one question at a time
PT.lab = {
  // an empty level with just these: [[type, x, z, opts]]; the player is told nothing and nothing else happens
  set(lv, px, pz, yaw, list) { T.level(lv); G.god = true; G.enemies = []; G.zones = []; G.chains = []; G.onTick = null; const on = G.onEnter; G.onEnter = () => {}; T.put(px, pz, yaw); const es = list.map(([t, x, z, o]) => { const e = new Enemy(t, x, z, { yaw: 0, ...o }); G.enemies.push(e); return e; }); G._on = on; return es; },
  run(secs, f, inp = {}) { for (let i = 0; i < secs * 60; i++) { tick(1 / 60, inp); if (f && f(i / 60) === false) return i / 60; } return secs; },
};
Object.assign(PT.lab, {
  // you are seen, then vanish somewhere far away without a sound. Who still walks to you?
  psychic() { const o = {}; for (const t of ['goon', 'enforcer', 'bruiser', 'leech', 'kegger', 'drone', 'shellback', 'marksman', 'sudser', 'masseur', 'peeper', 'bellhop', 'griller']) { const [e] = this.set(0, 8, 9, EAST, [[t, 16, 9, { yaw: WEST }]]); e.alert(true); G.player.hurt = () => {}; this.run(1.5); T.put(8, 21, NORTH); G.player.hurt = () => {}; G.noise = () => {}; const x0 = e.x, z0 = e.z; let near = 99, when = 0; const found = this.run(30, (s) => { const d = Math.hypot(e.x - G.player.x, e.z - G.player.z); if (d < near) { near = d; when = s; } return !(d < 3 || (e.canSee && d < 8)); }); o[t] = near < 8 ? 'found you in ' + r1(found) + 's' : 'closest ' + r1(near) + 'm, ' + e.state; } return o; },
  // climb on something: who can still hurt you in 15 s?
  perch(lv = 0, prop = 'car', x = 17.5, z = 11.2) { const o = {}; for (const t of ['leech', 'kegger', 'bruiser', 'peeper', 'bellhop', 'griller', 'shellback', 'masseur', 'goon', 'sudser', 'drone']) { const [e] = this.set(lv, x - 6, z, EAST, [[t, x + 7, z, { yaw: WEST }]]); const q = nearProp(prop, x, z); T.put(q.x, q.z, EAST, 0, q.y1); G.player.ground = true; let hurt = 0; G.player.hurt = (d) => { hurt += d; }; e.alert(true); this.run(15); o[t] = Math.round(hurt) + ' dmg ' + (e.dead ? 'blew up' : e.state + ' ' + r1(Math.hypot(e.x - G.player.x, e.z - G.player.z)) + 'm'); } return o; },
  // hug a window sill once the glass is out: can anything find a path to you?
  sill() { const spots = [[0, 8, 0.33, 14, 9], [0, 22, 0.33, 14, 9], [1, 5.67, 0.8, -4, 6], [1, 5.67, 9.2, -4, 6], [2, 5.67, 11.7, -4, 8], [2, 26, -11.67, 30, 8], [3, 5.67, 3, -4, 8]], o = []; for (const [lv, x, z, ex, ez] of spots) { this.set(lv, x, z, EAST, []); for (const q of G.world.props) if (q.type === 'glass') q.alive = false; G.nav.refresh(...G.world.bounds); let bad = 0, n = 0; for (let u = -1.4; u <= 1.4; u += 0.2) { const ns = lv === 0 || (lv === 2 && z < 0); n++; if (!G.nav.path(ex, ez, ns ? x + u : x, ns ? z : z + u, 60000, true)) bad++; } o.push(G.level.id + ' ' + G.world.find(x, z).id + ' ' + x + ',' + z + ': ' + bad + '/' + n + ' spots unreachable'); } return o; },
  // sit behind cover for 40 s without firing. From where, relative to the cover, does the trouble come?
  siege(types = ['goon', 'goon', 'goon', 'enforcer']) { const es = this.set(3, 36, 8.6, NORTH, types.map((t, i) => [t, 30 + i * 4, -8.4, { yaw: SOUTH, group: 'g' }])); T.put(35, 8, NORTH); T.step(1, { cover: true }); T.step(20); const ang = [0, 0, 0], own = {}; let hurt = 0; G.player.hurt = (d) => { hurt += d; }; es.forEach((e) => e.alert(true)); let first = null; this.run(40, (s) => { for (const e of es) { const a = Math.abs(angDiff(yawTo(e.x - G.player.x, e.z - G.player.z), NORTH)); ang[a < 0.9 ? 0 : a < 1.7 ? 1 : 2] += 1 / 60; if (a > 1.2 && first === null) first = r1(s); own[e.state] = r1((own[e.state] || 0) + 1 / 60); } }); return { cover: !!G.player.cover, front: r1(ang[0]), side: r1(ang[1]), behind: r1(ang[2]), firstFlank: first, dmg: Math.round(hurt), states: own, ends: es.map((e) => e.type + ' ' + r1(e.x) + ',' + r1(e.z)) }; },
  // the same fight, eight times: how alike are they?
  replay(lv, x, z, group, secs = 8, n = 8) { const runs = []; for (let k = 0; k < n; k++) { T.level(lv); G.god = true; T.put(x, z, EAST); G.enemies = G.enemies.filter((e) => e.group === group); G.chains = []; G.enemies.forEach((e) => { e.ambush = false; e.alert(true); }); this.run(secs); runs.push(G.enemies.map((e) => [e.x, e.z])); } const out = G.enemies.map((e, i) => { const mx = runs.reduce((a, r) => a + r[i][0], 0) / n, mz = runs.reduce((a, r) => a + r[i][1], 0) / n; return e.type + ' spread ' + r1(Math.sqrt(runs.reduce((a, r) => a + (r[i][0] - mx) ** 2 + (r[i][1] - mz) ** 2, 0) / n)) + 'm'; }); return out; },
  // things a living creature would notice
  senses() { const o = {}; G.noise.name; let e, f;
    [e, f] = this.set(0, 5, 9, WEST, [['goon', 14, 9, { yaw: WEST, group: 'a' }], ['goon', 16, 9, { yaw: WEST, group: 'b' }]]); T.put(8, 21, NORTH); e.awake = true; e.hurt(9999, { src: 'player', dx: 1, dz: 0 }); this.run(4); o.friendDropsDeadInFront = f.awake ? 'reacts' : 'no reaction';
    [e] = this.set(0, 8, 9, EAST, [['goon', 16, 9, { yaw: WEST, ambush: true }]]); this.run(4); o.ambusherStaredAt = e.awake ? 'wakes' : 'ignores you for 4 s in plain view'; G.noise(8, 9, 26); this.run(1); o.ambusherHearsGun = e.awake ? 'wakes' : 'ignores gunfire 8 m away';
    [e, f] = this.set(0, 8, 21, NORTH, [['goon', 14, 9, { yaw: WEST, group: 'a' }], ['goon', 22, 9, { yaw: EAST, group: 'b' }]]); e.alert(true); e.last = { x: 8, z: 9 }; e.state = 'peek'; e.t = 0; e.shotsLeft = 6; e.cover = null; e.lostT = 1; this.run(3); o.friendsGunfire = f.awake ? 'reacts' : 'no reaction to a friend firing 8 m away';
    [e] = this.set(0, 8, 9, EAST, [['goon', 14, 9, { yaw: WEST }]]); G.projectiles.push(new Projectile('nade', 14.4, 0.3, 9.3, 0, 0, 0, 'player', 1, 3)); e.alert(true); const x = e.x, z = e.z; this.run(2.9); o.grenadeAtFeet = Math.hypot(e.x - 14.4, e.z - 9.3) > 4 ? 'runs' : 'stays within ' + r1(Math.hypot(e.x - 14.4, e.z - 9.3)) + 'm';
    [e] = this.set(3, 80, 9, NORTH, [['goon', 72, -5, { yaw: SOUTH }]]); let on = 0; e.alert(true); this.run(20, () => { if (e.sec.id.startsWith('hot') && e.sec.hurt) on += 1 / 60; }); o.hotplate = r1(on) + 's of 20 standing on a lit hot plate, burning: ' + !!(e.burn > 0 || e.dead);
    [e, f] = this.set(0, 30, 9, WEST, [['goon', 14, 9, { yaw: EAST }], ['goon', 20, 9, { yaw: EAST }]]); let hp = f.hp; f.update = () => {}; e.awake = true; e.last = { x: 30, z: 9 }; for (let i = 0; i < 60; i++) { e.canSee = true; e.lostT = 0; e.yaw = EAST; e.shoot(1); } o.friendlyFire = f.hp < hp ? 'hits friends' : '60 shots through a friend, no damage';
    return o; },
  // awake and unable to reach you: what do they do?
  cutoff() { const o = {}; for (const t of ['goon', 'bruiser', 'drone', 'leech', 'bellhop', 'griller', 'kegger']) { const [e] = this.set(0, 37.5, -20.2, SOUTH, [[t, 46, -10, { yaw: NORTH }]]); e.alert(true); const x = e.x, z = e.z; let mv = 0, st = {}; let a = x, b = z; this.run(15, () => { mv += Math.hypot(e.x - a, e.z - b); a = e.x; b = e.z; st[e.state] = (st[e.state] || 0) + 1; }); o[t] = 'moved ' + r1(mv) + 'm in 15s, ' + Object.entries(st).sort((p, q) => q[1] - p[1])[0][0] + (e.canSee ? ', sees you' : ''); } return o; },
  // seal the dock, then swim for it
  dockEscape() { T.level(2); G.god = true; G.keys.red = true; T.put(92, 8, EAST); T.step(60); const s = G.seals[0], shut = s.on; T.put(89, 1, NORTH); T.step(70, { fwd: true }); const wet = G.player.sec.id; const p = G.player; p.yaw = WEST; T.step(100, { fwd: true, sprint: true }); p.yaw = SOUTH; for (let i = 0; i < 30 && p.sec.drown; i++) { T.step(6, { fwd: true }); T.step(1, { jump: true, fwd: true }); T.step(25, { fwd: true }); } return { sealShut: shut, swam: wet, endedIn: p.sec.id, at: [r1(p.x), r1(p.z), r1(p.y)], objective: G.objective }; },
});
Object.assign(PT.lab, {
  // do enemies know a sealed door is shut?
  sealNav() { T.level(1); G.god = true; T.put(43.4, -5.2, EAST); G.enemies = []; const d = G.doors.filter((q) => ['lockbath', 'steambath'].includes(q.sec.id)); d[0].use(); T.step(60); T.put(46, 5, EAST); T.step(180); const ok = (q) => [0.3, 0.6].map((u) => G.nav.ok[G.nav.idx(q.x0 + u, q.z)]).join(); const r = d.map((q) => q.sec.id + ' shut ' + !!q.shut + ' height ' + r1(q.sec.c - q.sec.f) + ' nav says open ' + ok(q)); const p = G.nav.path(46, 5, 36, -5.4, 60000); return { doors: r, pathOutOfSealedRoom: !!p }; },
  // can you get out of the water, all the way round?
  seaExit() { T.level(2); G.god = true; G.enemies = []; G.zones = []; const out = []; let n = 0; for (const [x0, z0, dx, dz, len, yaw] of [[64, 3.2, 1, 0, 23, SOUTH], [64, 12.8, 1, 0, 23, NORTH], [89, -2.8, 1, 0, 20, SOUTH], [89, 18.8, 1, 0, 20, NORTH], [60.2 + 1.6, -6, 0, 1, 10, WEST], [61.8, 14, 0, 1, 9, WEST]]) for (let u = 0; u <= len; u += 1) { n++; T.put(x0 + dx * u, z0 + dz * u, yaw); let free = false; for (let k = 0; k < 6 && !free; k++) { T.step(8, { fwd: true }); T.step(1, { jump: true, fwd: true }); T.step(24, { fwd: true }); free = !G.player.sec.drown; } if (!free) out.push(r1(x0 + dx * u) + ',' + r1(z0 + dz * u)); } return { tried: n, stuckAt: out }; },
  // shoot the arena's garrison from outside the door: does the fight run without ever locking you in?
  outside(lv, x, z, group, inX, inZ) { T.level(lv); G.god = true; T.put(x, z, EAST); const c = G.chains.find((q) => q.id === group); let n = 0; while (!c.over && n++ < 200) { for (const e of G.enemies) if (!e.dead && c.set.has(e.group)) { e.hurt(9999, { src: 'player', dx: 1, dz: 0 }); break; } T.step(15); } const over = c.over; T.step(90); T.put(inX, inZ, EAST); T.step(60); return { foughtFrom: G.world.find(x, z).id, allWavesDone: over, thenOnEntry: { doorsShut: G.doors.filter((d) => d.shut).map((d) => d.sec.id), seal: G.seals.map((s) => s.on), alive: G.enemies.filter((e) => !e.dead && c.set.has(e.group)).length, objective: G.objective } }; },
  // the goon in the loft over the street
  loft() { const [e] = this.set(0, 26, 5, SOUTH, [['goon', 36, 24, { yaw: NORTH }]]); for (const q of G.world.props) if (q.type === 'glass') q.alive = false; e.alert(true); let saw = 0, n = 0, shots = 0; const s0 = e.shoot; e.shoot = function (k) { shots++; return s0.call(this, k); }; this.run(40, (s) => { G.player.x = 26 + Math.sin(s * 0.5) * 9; G.player.z = 5; G.player.sec = G.world.find(G.player.x, 5); n++; if (e.canSee) saw++; }); return { state: e.state, seesYou: Math.round((saw / n) * 100) + '%', shots, musicHeat: r1(Music.heat), at: [r1(e.x), r1(e.z)] }; },
  // walk up behind somebody who has not noticed, and kick
  sneak() { const [e] = this.set(0, 10, 9, EAST, [['goon', 13, 9, { yaw: EAST, post: true }]]); T.step(1, { crouch: true }); for (let i = 0; i < 200 && flat(e, G.player) > 1.1; i++) T.step(1, { fwd: true }); const near = r1(flat(e, G.player)), aware = e.awake; T.step(1, { kick: true }); T.step(90); return { near, aware, dead: e.dead }; },
  // a gunman who has had enough: what does he do, and does it end?
  nerve(n = 30) { const o = {}; for (let k = 0; k < n; k++) { const [e] = this.set(0, 8, 9, EAST, [['goon', 16, 9, { yaw: WEST }], ['goon', 40, 9, { yaw: EAST, group: 'far' }]]); G.player.hurt = () => {}; e.alert(true); e.fear = 2; let s = 'nothing', end = 0; this.run(12, (t) => { if (['flee', 'beg', 'berserk'].includes(e.state)) { s = e.state; end = t; } }); o[s] = (o[s] || 0) + 1; if (end > 11) o.stuck = (o.stuck || 0) + 1; } return o; },
  // chase someone across a grill plate that switches on and off
  plate() { let burnt = 0; for (let k = 0; k < 6; k++) { const [e] = this.set(3, 72, 0.4, NORTH, [['bruiser', 72, -10.5, { yaw: SOUTH }]]); G.player.hurt = () => {}; G.time = 6 + k * 0.4; e.alert(true); this.run(8, () => { if (e.burn > 0) { burnt++; return false; } }); } return burnt + ' of 6 walked onto a lit plate'; },
});

// ---------------------------------------------------------------- stuck spots
// Every place a player can physically get into must let them out again. Floods the level the way a player moves, then drops
// a real player into every reachable cell that is not plain open floor and has them blunder about, walking and jumping.
//   PT.job(() => PT.traps(level)), then PT.out
PT.openUp = (i) => { T.level(i); G.god = true; G.enemies = []; G.zones = []; G.chains = []; G.lateQ = []; G.onEnter = () => {}; G.onTick = null; const W = G.world; for (const d of G.doors) { d.locked = d.shut = d.hidden = false; d.open = true; d.sec.c = d.openC; d.update = () => {}; } for (const b of G.breakwalls) b.sec.c = b.sec.openC; for (const p of W.props) if (['fence', 'grate', 'glass'].includes(p.type)) p.alive = false; G.nav.refresh(...W.bounds); };
PT.traps = async (i, o = {}) => {
  PT.openUp(i); const W = G.world, N = G.nav, C = 0.5, p0 = G.level.start, main = new Set([N.nearest(p0[0], p0[1])]), qs = [...main];
  while (qs.length) { const k = qs.pop(); for (const d of [1, -1, N.nx, -N.nx]) { const q = k + d; if (q < 0 || q >= N.ok.length || !N.ok[q] || main.has(q)) continue; const up = N.y[q] - N.y[k]; if (up > STEP_H || up < -1.4) continue; main.add(q); qs.push(q); } }
  const seen = new Map(), q = [], id = (k, y) => k + ':' + Math.round(y * 5), add = (k, y, from) => { const a = id(k, y); if (seen.has(a)) return; seen.set(a, { k, y, from }); q.push(a); }; for (const k of main) add(k, N.y[k], null);
  while (q.length) { const a = seen.get(q.shift()), x = N.cx(a.k), z = N.cz(a.k); for (const [ux, uz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let n = 1; n <= 3; n++) { const X = x + ux * C * n, Z = z + uz * C * n, k = N.idx(X, Z), s = k < 0 ? null : N.sec[k]; if (!s || W.fl(s, X, Z) - a.y > 1.55 || s.c - Math.max(a.y, W.fl(s, X, Z)) < 1.05) break; const hs = [W.fl(s, X, Z)]; for (const p of W.props) if (p.solid && p.alive && X > p.x0 - 0.1 && X < p.x1 + 0.1 && Z > p.z0 - 0.1 && Z < p.z1 + 0.1) hs.push(p.y1); for (const y of hs) if (y - a.y <= 1.55 && s.c - y >= 1.05 && W.fits(X, Z, y, 0.32, 1.0)) add(k, y, a); } }
  const odd = [...seen.values()].filter((a) => (!main.has(a.k) || Math.abs(a.y - N.y[a.k]) > 0.3) && (!N.sec[a.k].drown || a.k % 7 === 0)), bad = [], p = G.player, slow = []; let n = 0, worst = 0;
  const free = () => { if (!p.ground || p.vault) return false; const k = N.idx(p.x, p.z); return [k, k + 1, k - 1, k + N.nx, k - N.nx].some((q) => main.has(q) && Math.abs(p.y - N.y[q]) < 0.35 && (q === k || W.fits((p.x + N.cx(q)) / 2, (p.z + N.cz(q)) / 2, p.y, 0.3, 1.0))); };
  for (const a of odd) {
    if (PT.stop) break; if (n++ % 10 === 0) { PT.at = i + ': ' + n + '/' + odd.length; await PT.breathe(); } const x = N.cx(a.k), z = N.cz(a.k); const R = N.sec[a.k].drown ? 40 : 12, wet = R > 12; let best = 0, bd = 1e9; for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) { if (Math.abs((a.k % N.nx) + dx - N.nx / 2) > N.nx / 2) continue; const k = a.k + dx + dz * N.nx; if (main.has(k) && dx * dx + dz * dz < bd) { bd = dx * dx + dz * dz; best = Math.atan2(dz, dx); } }
    T.put(x, z, 0, 0, a.y); p.ground = true; p.vault = null; p.vy = 0; p.slideT = 0; p.climbT = 0; let ok = free(), t = 0; const dirs = [0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4, 3.1, 0, 1.2, -1.2, 2]; // a person tries the obvious way first, then the rest
    for (const d of dirs) { if (ok) break; const A = best + d; p.yaw = yawTo(Math.cos(A), Math.sin(A)); p.crouch = false; for (let j = 0; j < (wet ? 260 : 54) && !ok; j++) { tick(1 / 60, { fwd: true, jump: j % 60 === 20 }); t++; ok = free(); } }
    worst = Math.max(worst, t); if (ok && t > 150) slow.push(W.find(x, z).id + ' ' + r1(x) + ',' + r1(z) + ' h' + r1(a.y - W.fl(W.find(x, z), x, z)) + ' ' + r1(t / 60) + 's'); if (!ok) bad.push([W.find(x, z).id, r1(x), r1(z), 'h' + r1(a.y - W.fl(W.find(x, z), x, z)), 'ends ' + p.sec.id + ' ' + r1(p.x) + ',' + r1(p.z) + ' h' + r1(p.y - W.fl(p.sec, p.x, p.z))].join(' '));
  }
  const by = {}; for (const b of bad) { const s = b.split(' ends ')[1]; (by[s] = by[s] || []).push(b.split(' ends ')[0]); }
  return { level: G.level.id, openFloor: main.size, oddSpots: odd.length, tested: n, slowestEscape: r1(worst / 60) + 's', over2s: slow.length + ': ' + slow.slice(0, 25).join(' | '), stuck: bad.length, where: Object.entries(by).sort((a, b) => b[1].length - a[1].length).slice(0, 30).map(([k, v]) => v.length + 'x end at ' + k + ' (from ' + v[0] + ')') };
};
// The same for enemies: send each build of body from anywhere to anywhere and see who gets wedged.
PT.snags = async (i, trips = 120) => {
  PT.openUp(i); const N = G.nav, W = G.world, main = [], seen = new Set([N.nearest(...G.level.start)]), qs = [...seen], bad = [], dt = 1 / 30; let done = 0, slow = 0, none = 0;
  while (qs.length) { const k = qs.pop(); main.push(k); for (const d of [1, -1, N.nx, -N.nx]) { const q = k + d; if (q < 0 || q >= N.ok.length || !N.ok[q] || seen.has(q) || Math.abs(N.y[q] - N.y[k]) > STEP_H) continue; seen.add(q); qs.push(q); } }
  T.put(...G.level.start); for (const type of ['bruiser', 'bellhop', 'masseur', 'goon']) for (let n = 0; n < trips / 4; n++) {
    if (PT.stop) break; await PT.breathe(); const a = pick(main), b = pick(main); if (N.cost[a] > 1 || N.cost[b] > 1) continue; const e = new Enemy(type, N.cx(a), N.cz(a), { yaw: 0 }); G.enemies = [e]; e.awake = true; if (!e.goto(N.cx(b), N.cz(b))) { none++; continue; }
    let t = 0, still = 0, tries = 0, x = e.x, z = e.z; while (t < 90 && tries < 4) { t += dt; e.sec = W.find(e.x, e.z, e.sec) || e.sec; if (e.hop) e.hopping(dt); else { e.y = W.ground(e.x, e.z, e.y, e.r, e.sec).y; if (e.follow(dt)) { if (Math.hypot(e.x - N.cx(b), e.z - N.cz(b)) < 0.8) break; tries++; e.noway = 0; if (!e.goto(N.cx(b), N.cz(b))) { tries = 9; break; } } } if (Math.hypot(e.x - x, e.z - z) < 0.3) { still += dt; if (still > 1.2) { slow++; bad.push(type + ' ' + e.sec.id + ' ' + r1(e.x) + ',' + r1(e.z)); break; } } else { still = 0; x = e.x; z = e.z; } }
    if (tries > 3) bad.push(type + ' gave up ' + e.sec.id + ' ' + r1(e.x) + ',' + r1(e.z) + ' for ' + r1(N.cx(b)) + ',' + r1(N.cz(b))); else done++;
  }
  return { level: G.level.id, arrived: done - slow, noRoute: none, wedged: bad };
};

// ---------------------------------------------------------------- docs/SPEC-MOVEMENT.md, rule by rule
PT.lab.sprint = () => {
  const o = {}, P = () => G.player, speed = () => Math.hypot(P().vx, P().vz);
  const open = () => { PT.lab.set(0, 18, 12, EAST, []); P().arms.res.cal = 90; };
  const run = { fwd: true, sprint: true }, shot = { ...run, fire: true };
  const inCover = (low) => { open(); const q = G.world.props.find((q) => q.alive && q.type === (low ? 'barrier' : 'column')); const hw = (q.x1 - q.x0) / 2, hd = (q.z1 - q.z0) / 2;
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { T.put(q.x + nx * (hw + 0.6), q.z + nz * (hd + 0.6), yawTo(-nx, -nz)); T.step(1); T.step(1, { cover: true }); T.step(30); if (P().cover && P().cover.low === low) return true; } return false; };
  for (const low of [true, false]) { const ok = inCover(low); T.step(2, { left: true, sprint: true }); const out = !P().cover && !P().crouch; P().yaw += Math.PI; T.step(30, run); o['1 sprint leaves ' + (low ? 'low' : 'tall') + ' cover'] = ok && out && !P().cover; }
  open(); T.step(1, { crouch: true }); T.step(30); const down = P().crouch; T.step(40, run); o['2 sprint stands you up'] = down && !P().crouch && P().sprinting;
  open(); T.step(30, run); T.step(1, { ...run, cover: true }); const q = G.world.props.find((q) => q.alive && q.type === 'barrier'); T.put(q.x + (q.x1 - q.x0) / 2 + 2.2, q.z, WEST); T.step(1, run); T.step(1, { ...run, cover: true }); for (let i = 0; i < 60 && !P().cover; i++) T.step(1, run); T.step(30, run); o['3 held sprint does not undo cover'] = !!P().cover;
  open(); T.step(10, run); T.step(1, { ...run, crouch: true }); T.step(60, run); o['4 later crouch wins (after the slide)'] = P().slideT <= 0;
  open(); T.step(1, { crouch: true }); T.step(30); T.step(1, { crouch: false, left: true, sprint: true }); const up = !P().crouch; T.step(1, { crouch: true, left: true, sprint: true }); T.step(30, { left: true, sprint: true }); o['4 later crouch wins (standing)'] = up && P().crouch;
  open(); T.step(40, run); const fast = speed(); T.step(1, { ...shot, firePressed: true }); const flag = P().sprinting, shots = G.stats.shots; T.step(30, shot); o['5 trigger ends the sprint'] = fast > 8.5 && !flag && shots > 0 && speed() < 6.5;
  o['5 gun is up for the shot'] = (P().arms.runK || 0) < 0.2;
  T.step(8, run); const early = P().sprinting; T.step(40, run); o['6 sprint comes back'] = !early && P().sprinting && speed() > 8.5;
  const held = inCover(true), side = { left: true, sprint: true }; T.step(6, { ...side, fire: true }); const stayed = !!P().cover; T.step(30, side); o['7 push while firing waits for the trigger'] = held && stayed && !P().cover;
  inCover(true); T.step(1, run); T.step(1, { cover: true, sprint: true, fwd: true }); T.step(30, run); if (!P().cover) T.step(1, { cover: true, ...run }); T.step(20, shot); T.step(30, run); o['7 firing with sprint held stays put'] = !!P().cover;
  inCover(true); T.step(30, { ...run, aim: true }); o['8 aiming blocks it'] = !!P().cover;
  open(); T.step(20, run); T.step(1, { ...run, crouch: true, crouchHeld: true }); T.step(10, { ...shot, crouchHeld: true }); o['9 slide survives shooting'] = P().slideT > 0 && speed() > 7;
  return o;
};

// ---------------------------------------------------------------- docs/SPEC-COVER.md, rule by rule
PT.lab.shield = () => {
  const o = {}, W = () => G.world, P = () => G.player;
  const open = () => { PT.lab.set(0, 18, 12, EAST, []); G.rings.length = G.pools.length = G.projectiles.length = 0; };
  const type = () => { T.level(0); return G.enemies.find((e) => e.T.rate && e.type !== 'marksman' && !e.T.pellets).type; }, TYPE = type();
  const foe = (x, z) => { const e = new Enemy(TYPE, x, z, { yaw: yawTo(P().x - x, P().z - z) }); G.enemies.push(e); return e; };
  const hurtBy = (fn) => { const p = P(); p.hp = 100; p.armor = 0; p.iframe = 0; p.dead = false; G.god = false; G.mode = 'play'; Rush.saveT = 0; fn(); return +(100 - p.hp).toFixed(2); };
  const stand = (x, z, yaw) => { T.put(x, z, yaw); T.step(1, { crouch: true }); T.step(30); G.rings.length = G.pools.length = G.projectiles.length = 0; };
  const attacks = {
    shot: (a) => hurtBy(() => foe(a.x, a.z).shoot(0)),
    blast: (a) => hurtBy(() => FX.explode(a.x, 1, a.z, 5, 60, { src: 'enemy' })),
    wave: (a) => hurtBy(() => { const d = Math.hypot(P().x - a.x, P().z - a.z); G.rings.push({ x: a.x, z: a.z, y: P().y, r: 0.05, v: 11, dmg: 26, hit: false }); P().crouch = false; T.step(Math.ceil((d / 11) * 60) + 8); }),
    splash: (a) => hurtBy(() => spill({ x: a.x, y: P().y, z: a.z, type: 'mustard', dmg: 20 })),
    flame: (a) => hurtBy(() => { const f = new Projectile('flame', a.x, 0.9, a.z, 0, 0, 0, 'enemy', 10, 0.62); f.t = 0.7; f.update(1 / 60); }),
  };
  // two sides of a wall, in different rooms
  const thinWall = () => { for (const s of W().sectors) for (const w of s.walls) { if (w.nb || w.len < 1.6) continue; const mx = w.ax + w.nz * w.len / 2, mz = w.az - w.nx * w.len / 2;
    for (let t = 0.1; t <= 1.2; t += 0.1) { const n = { x: mx + w.nx * 0.32, z: mz + w.nz * 0.32 }, f = { x: mx - w.nx * (t + 0.32), z: mz - w.nz * (t + 0.32) }, b = W().find(f.x, f.z);
      if (b && b !== s && Math.abs(W().fl(b, f.x, f.z) - W().fl(s, n.x, n.z)) < 0.1 && W().fits(n.x, n.z, W().fl(s, n.x, n.z), 0.28, 1.7) && W().fits(f.x, f.z, W().fl(b, f.x, f.z), 0.28, 1.7)) return { n, f, yaw: yawTo(f.x - n.x, f.z - n.z), t: +t.toFixed(1) }; } } return null; };
  open(); const wall = thinWall(); o['found a thin wall'] = !!wall;
  for (const k of Object.keys(attacks)) { open(); stand(wall.n.x, wall.n.z, wall.yaw); o['1 wall stops ' + k] = attacks[k](wall.f); }
  // a prop put across the open lane, between the player and the attacker
  const put = (t) => { open(); let q = prop(t, 20, 12, { r: 1 }); if (q.x1 - q.x0 > q.z1 - q.z0) { W().props.splice(W().props.indexOf(q), 1); q = prop(t, 20, 12, { r: 0 }); } return q; };
  const behind = (t, gap, k, from, half = 0.28) => { const q = t ? put(t) : (open(), null), hw = q ? (q.x1 - q.x0) / 2 : half; stand(20 - hw - gap, 12, EAST); const d = attacks[k]({ x: 20 + hw + from, z: 12 }); if (q) W().props.splice(W().props.indexOf(q), 1); return d; };
  const reach = { shot: 4, blast: 1.6, wave: 3, splash: 0.4, flame: 0.02 };
  for (const k of Object.keys(attacks)) { const gap = k === 'flame' ? 0.3 : 0.45; o['2 bookshelf stops ' + k] = behind('shelf', gap, k, reach[k]); o['2 open, ' + k + ' still hurts'] = behind(null, gap, k, reach[k]) > 0; }
  for (const k of ['shot', 'blast', 'wave']) { const bare = behind(null, 0.45, k, reach[k], 0.55), soft = behind('crate', 0.45, k, reach[k]); o['4 crate passes, ' + k] = +(soft / bare).toFixed(2); }
  // hugging the far side
  { open(); stand(wall.n.x, wall.n.z, wall.yaw); const e = foe(wall.f.x, wall.f.z); o['3 shot hugging a wall'] = hurtBy(() => e.shoot(0));
    G.projectiles.length = 0; e.lobAt('suds', P().x, P().y, P().z, 10); const q = G.projectiles[0]; o['3 throw starts on their side of the wall'] = W().find(q.x, q.z) === e.sec; }
  { const q = put('shelf'), hw = (q.x1 - q.x0) / 2; stand(20 - hw - 0.3, 12, EAST); const e = foe(20 + hw + 0.3, 12); o['3 shot hugging a bookshelf'] = hurtBy(() => e.shoot(0)); o['1 no melee through a bookshelf'] = !e.reach(P(), 2.1); W().props.splice(W().props.indexOf(q), 1); }
  { open(); stand(wall.n.x, wall.n.z, wall.yaw); o['1 no melee through a wall'] = !foe(wall.f.x, wall.f.z).reach(P(), 2.1); }
  { const q = put('crate'), hw = (q.x1 - q.x0) / 2; stand(20 - hw - 0.3, 12, EAST); o['4 melee reaches over a crate'] = foe(20 + hw + 0.3, 12).reach(P(), 2.1); W().props.splice(W().props.indexOf(q), 1); }
  { const label = (t) => { const q = put(t), l = G.coverKind ? G.coverKind({ prop: q }) : '?'; W().props.splice(W().props.indexOf(q), 1); return l; }; o['5 indicator'] = [label('crate'), label('shelf'), G.coverKind ? G.coverKind({ wall: true }) : '?'].join('/'); }
  return o;
};

// A body must not blink: kill one of each kind out of each state, then watch what gets drawn for two seconds.
PT.lab.corpses = () => {
  const o = {};
  for (const type of ['goon', 'enforcer', 'bruiser', 'shellback', 'griller', 'bellhop', 'sudser', 'masseur', 'peeper', 'marksman', 'hydrant']) {
    for (const state of ['idle', 'dazed', 'pain', 'fuse']) {
      PT.lab.set(0, 18, 12, EAST, []); let e; try { e = new Enemy(type, 20, 12, { yaw: 0 }); } catch (x) { continue; }
      G.enemies.push(e); e.state = state; e.hp = 0; e.die({ src: 'player', zone: 'body' }, 10); if (e.gibbed) continue;
      const S = R.sheets[e.look], add = S.add, seen = new Set();
      for (let i = 0; i < 180; i++) { T.step(1); S.add = (x, y, z, f, d, l, s, flash) => { if (Math.abs(x - e.x) < 0.01 && Math.abs(z - e.z) < 0.01 && i > 60) seen.add(f + ':' + (flash || 0)); }; e.draw(); S.add = add; }
      if (seen.size !== 1 || ![...seen][0].endsWith(':0')) o[type + ' from ' + state] = [...seen];
    }
  }
  return o;
};
