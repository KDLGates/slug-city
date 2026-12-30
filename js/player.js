'use strict';
// ================================================================
// Player movement and the cover system.
//
//  Q      stick to the cover you are facing (also: slide into it)
//  RMB    from cover: rise over low cover / lean round the nearest edge
//  LMB    from cover without aiming: blind fire, inaccurate but safe
//  SPACE  vault low cover, or climb on top if there's no room beyond
//
// Nothing about cover is faked: enemies' bullets are real rays, so what
// protects you is the geometry between you and them, and it can break.
// ================================================================
const EYE = 1.6, EYE_C = 0.84, COVER_LOW = 0.62; // sit back a little from low cover so you can see past it
const SPRINT_AFTER_FIRE = 0.25; // how long after the trigger before the legs take over again

class Player {
  constructor(x, z, yaw) {
    Object.assign(this, { x, z, yaw, pitch: 0, r: 0.32, h: 1.72, vx: 0, vy: 0, vz: 0, hp: 100, armor: 0, ground: true, crouch: false, eye: EYE, sec: G.world.find(x, z) });
    this.y = G.world.fl(this.sec, x, z);
    this.arms = new Arsenal();
    Object.assign(this, { ads: 0, lean: 0, rise: 0, recP: 0, recY: 0, recHold: 0, recov: 14, shake: 0, bob: 0, bobA: 0, roll: 0, suppress: 0, cover: null, near: null, edge: 0, blind: false, braced: false, slideT: 0, vault: null, dead: false, score: 0, awayT: 0, hurtT: 0, sinceHurt: 9, gotFlash: 0, dirs: [], coverT: 0, coverBuf: 0, pushed: false, breakOut: false, shotT: 0, soapT: 0, stepD: 0, landK: 0, healT: 0, iframe: 0, lungeT: 0, lx: 0, lz: 0, beatT: 0, target: null });
    this.camX = x; this.camY = this.y + EYE; this.camZ = z; this.viewSec = this.sec;
  }
  dir(ax, ay) { // view direction with small angular offsets
    const p = this.pitch + this.recP + ay, y = this.yaw + this.recY - ax, c = Math.cos(p);
    return [fwdX(y) * c, Math.sin(p), fwdZ(y) * c];
  }
  kickView(p, y, hold, recov) { this.recP += p; this.recY += y; this.recHold = Math.max(this.recHold || 0, hold || 0.05); if (recov) this.recov = recov; }
  look(dx, dy) {
    const k = 0.0022 * G.opts.sens * lerp(1, WEAPONS[this.arms.cur].zoom * 0.75, this.ads);
    this.yaw -= dx * k; this.pitch -= dy * k * (G.opts.invert ? -1 : 1);
    const lim = G.opts.shear ? 0.86 : 1.48; this.pitch = clamp(this.pitch, -lim, lim);
  }

  // ---- cover sensing --------------------------------------------------------
  // Look for something chest-high or better right in front of (dx,dz).
  probe(dx, dz, reach) {
    const W = G.world, o = { sector: this.sec, see: true };
    const a = W.ray(this.x, this.y + 0.62, this.z, dx, 0, dz, reach, o);
    if (a.kind !== 'wall' && a.kind !== 'prop') return null;
    if (a.kind === 'prop' && !a.prop.solid) return null;
    if (Math.abs(a.ny) > 0.5) return null;
    const b = W.ray(this.x, this.y + 0.82, this.z, dx, 0, dz, a.t + 0.35, o); if (b.t > a.t + 0.3) return null;
    const c = W.ray(this.x, this.y + 1.46, this.z, dx, 0, dz, a.t + 0.45, o);
    return { nx: a.nx, nz: a.nz, t: a.t, x: a.x, z: a.z, prop: a.prop || null, wall: a.wall || null, low: c.t > a.t + 0.4 };
  }
  sense(dt) {
    if (this.cover) {
      const c = this.cover, h = this.probe(-c.nx, -c.nz, this.r + 0.55);
      if (!h || h.nx * c.nx + h.nz * c.nz < 0.6) { // one bad sample at a corner or gap shouldn't throw you out
        if (!c.snap && (c.lostT += dt) > 0.15) { this.leaveCover(); return; }
      } else {
        c.lostT = 0; c.prop = h.prop; c.wall = h.wall; this.near = h;
        c.lowT = h.low === c.low ? 0 : c.lowT + dt; if (c.lowT > 0.1) c.low = h.low;
      }
    } else {
      this.near = null; let best = 1e9;
      for (const a of [0, 0.45, -0.45, 0.95, -0.95]) {
        const h = this.probe(fwdX(this.yaw + a), fwdZ(this.yaw + a), 1.7);
        if (h) { const s = h.t + Math.abs(a) * 0.5; if (s < best) { best = s; this.near = h; } }
      }
    }
    // which side could we lean out of?
    this.edge = 0;
    const c = this.cover || this.near;
    if (c && !c.low) {
      const tx = c.nz, tz = -c.nx, W = G.world; let bd = 9;
      const face = fwdX(this.yaw) * tx + fwdZ(this.yaw) * tz;
      for (const s of [1, -1]) {
        const room = W.ray(this.x, this.y + 1.3, this.z, tx * s, 0, tz * s, 1.25, { sector: this.sec }).t - 0.18;
        for (let d = 0.15; d <= Math.min(1.0, room); d += 0.12) {
          const h = W.ray(this.x + tx * s * d, this.y + 1.45, this.z + tz * s * d, -c.nx, 0, -c.nz, 1.5, { sector: this.sec, see: true });
          if (h.t > 1.35) { const score = d - face * s * 0.5; if (score < bd) { bd = score; this.edge = s * Math.min(1.0, room, d + 0.16); } break; }
        }
      }
    }
  }
  takeCover() {
    if (!this.near || this.vault) return false;
    const c = this.near; this.cover = { nx: c.nx, nz: c.nz, low: c.low, prop: c.prop, wall: c.wall, lostT: 0, lowT: 0, snap: this.coverSpot(c) }; this.coverT = 0; this.awayT = 0; this.coverBuf = 0; this.breakOut = false;
    if (this.slideT > 0) { this.slideT = 0; this.crouch = false; }
    Snd.play('cover'); if (!G.flags.cover) { G.flags.cover = true; G.hint('RMB: PEEK AND AIM   LMB: BLIND FIRE   SPACE: VAULT', () => !!this.cover && !this.dead); }
    return true;
  }
  // Where to stand against cover: the point you were facing, nudged along it
  // until there is something solid behind both shoulders.
  coverSpot(c) {
    const W = G.world, d = c.low ? COVER_LOW : this.r + 0.05, tx = c.nz, tz = -c.nx; let ok = null;
    for (const o of [0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45]) {
      const x = c.x + tx * o + c.nx * d, z = c.z + tz * o + c.nz * d; if (!W.fits(x, z, this.y, this.r * 0.9, 1.0)) continue;
      ok = ok || { x, z };
      if ([-0.22, 0.22].every((s) => W.ray(x + tx * s, this.y + 0.62, z + tz * s, -c.nx, 0, -c.nz, d + 0.25, { sector: this.sec, see: true }).t < d + 0.2)) return { x, z };
    }
    return ok || { x: c.x + c.nx * d, z: c.z + c.nz * d };
  }
  leaveCover() { if (!this.cover) return; if (!this.cover.low) this.crouch = false; this.cover = null; this.coverT = 0; this.blind = this.braced = false; }
  // Vault over or mantle onto a low obstacle in front of us
  tryVault() {
    const W = G.world, c = this.cover ? { ...this.near } : this.near; if (!c) return false;
    const dx = this.cover ? -c.nx : fwdX(this.yaw), dz = this.cover ? -c.nz : fwdZ(this.yaw);
    if (-(dx * c.nx + dz * c.nz) < 0.4 || c.t > 1.1) return false;
    const top = c.prop ? c.prop.y1 : c.wall && c.wall.nb ? W.fl(c.wall.nb, c.x - c.nx * 0.05, c.z - c.nz * 0.05) : 99, rise = top - this.y;
    if (rise < 0.5 || rise > 1.55) return false;
    const over = W.ray(this.x, top + 0.35, this.z, dx, 0, dz, 2.2, { sector: this.sec }), pane = over.prop && over.prop.type === 'glass' ? over.prop : null;
    const mx = c.x + dx * 0.25, mz = c.z + dz * 0.25, ms = W.find(mx, mz); if (!ms || (!ms.sky && ms.c - top < 1.02)) return false;
    for (const q of W.props) if (q.bars && q.alive && rayBox(this.x, top + 0.4, this.z, dx, 0, dz, q.x0, q.y0, q.z0, q.x1, q.y1, q.z1, 2.6)) return false;
    if (this.sec.drown) for (const o of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2]) { // shuffle along the edge until there is somewhere to flop out
      const x = c.x + dx * 0.5 + c.nz * o, z = c.z + dz * 0.5 - c.nx * o, s = W.find(x, z); if (!s || s.drown || Math.abs(W.fl(s, x, z) - top) > 0.3 || !W.fits(x, z, W.fl(s, x, z), this.r, 1.0)) continue;
      this.vault = { t: 0, dur: 0.4, fx: this.x, fy: this.y, fz: this.z, to: { x, z, y: W.fl(s, x, z) }, top: top + 0.02 }; this.leaveCover(); this.crouch = false; Snd.play('splash', null, 0.6); return true;
    }
    let to = null;
    for (let d = 0.45; d <= 2.3 && !to; d += 0.15) {
      const x = c.x + dx * d, z = c.z + dz * d, s = W.find(x, z); if (!s) break;
      if (!s.sky && s.c - top < 1.02) break;
      const g = W.ground(x, z, top - 0.3, 0.3, s);
      if (g.y < top - 0.35 && W.fits(x, z, g.y, this.r, 1.0, pane)) to = { x, z, y: Math.max(g.y, top - 0.5) };
    }
    if (!to) { const x = c.x + dx * 0.42, z = c.z + dz * 0.42; if (W.fits(x, z, top, this.r * 0.8, 1.0, pane)) to = { x, z, y: top + 0.01 }; }
    if (!to) return false;
    if (pane) FX.after(0.12, () => pane.hit(99, { x: pane.x, y: pane.y + 0.5, z: pane.z, nx: -dx, ny: 0, nz: -dz }, 'kick'));
    this.vault = { t: 0, dur: 0.34, fx: this.x, fy: this.y, fz: this.z, to, top: top + 0.02 }; this.leaveCover(); this.crouch = false; Snd.play('slide', null, 0.6);
    return true;
  }

  // Out of the water by whatever edge is nearest, over a railing if need be. It hurts too much in there to look for the gap.
  haul() {
    const W = G.world, N = G.nav; let to = null, bs = 1e9;
    for (let dz = -7; dz <= 7; dz++) for (let dx = -7; dx <= 7; dx++) {
      const k = N.idx(this.x + dx * N.c, this.z + dz * N.c, this.y); if (k < 0 || !N.ok[k] || N.cost[k] > 1 || N.y[k] - this.y > 1.9) continue;
      const x = N.cx(k), z = N.cz(k), d = Math.hypot(x - this.x, z - this.z), s = d * (1.6 - ((x - this.x) * fwdX(this.yaw) + (z - this.z) * fwdZ(this.yaw)) / (d || 1)); if (d > 3.5 || s >= bs || !W.los(this.x, N.y[k] + 1.35, this.z, x, N.y[k] + 1.35, z, this.sec)) continue; bs = s; to = { x, z, y: N.y[k] };
    }
    if (!to) return false; this.vault = { t: 0, dur: 0.55, fx: this.x, fy: this.y, fz: this.z, to, top: to.y + 1.15 }; this.leaveCover(); this.crouch = false; Snd.play('splash', null, 0.6); return true;
  }

  // ---- damage ---------------------------------------------------------------
  hitTest(ox, oy, oz, dx, dy, dz, max) {
    if (this.dead) return null;
    const top = Math.max(this.y + 0.5, this.camY + 0.1), body = rayCyl(ox, oy, oz, dx, dy, dz, this.x, this.z, this.y, Math.min(top, this.y + this.h), 0.27, max);
    if (body) return body;
    // head follows the lean, so peeking really does expose you
    return rayCyl(ox, oy, oz, dx, dy, dz, this.camX, this.camZ, this.camY - 0.32, top, 0.17, max);
  }
  hurt(d, from, kind) {
    if (this.dead || G.mode !== 'play' || G.god) return;
    if (this.iframe > 0) return; d *= [0.42, 0.7, 1.15][G.opts.difficulty] * (G.spoil ? G.spoil.bite : 1) * (Rush.on > 0 ? 0.4 : 1);
    if (this.armor > 0 && kind !== 'fire' && kind !== 'slime') { const a = Math.min(this.armor, d * 0.6); this.armor -= a; d -= a; }
    this.hp -= d; this.sinceHurt = 0; this.hurtT = Math.min(1, this.hurtT + 0.22 + d * 0.018); this.shake = Math.min(1.2, this.shake + 0.08 + d * 0.012);
    if (from) this.dirs.push({ x: from.x, z: from.z, t: 1 });
    if (kind !== 'slime' && kind !== 'fire') Snd.play('hurt', null, 0.8);
    if (this.hp <= 0 && kind !== 'slime' && kind !== 'fall' && G.time >= Rush.saveT) { // a killing blow buys one last round instead, then has to recharge
      Rush.saveT = G.time + [30, 45, 80][G.opts.difficulty]; this.hp = 15; Rush.on = 0; Rush.v = 100; Rush.fire(); this.iframe = 1.2; G.slowmo(0.8); Rush.say('LAST CALL', 2); return;
    }
    if (this.hp <= 0) this.die();
  }
  die() { this.hp = 0; this.dead = true; this.deadT = 0; this.cover = null; this.vault = null; G.stats.deaths++; Snd.play('die'); FX.burst('fx_blood', 14, this.x, this.y + 1, this.z, 3, { sec: this.sec }); }
  // he has no idea you are there
  sneak(e) { const dx = e.x - this.x, dz = e.z - this.z, d = Math.hypot(dx, dz) || 1; return !e.awake && !e.dead && !e.T.boss && !['leech', 'drone', 'kegger'].includes(e.type) && (dx * fwdX(e.yaw) + dz * fwdZ(e.yaw)) / d > 0.2; }
  // A dazed enemy in front: the kick carries you to him
  lunge() {
    const f = [fwdX(this.yaw), fwdZ(this.yaw)]; let best = null, bd = 4;
    for (const e of G.enemies) { if (e.dead || (e.state !== 'dazed' && !this.sneak(e))) continue; const dx = e.x - this.x, dz = e.z - this.z, d = Math.hypot(dx, dz); if (d < bd && Math.abs(e.y - this.y) < 1.2 && (dx * f[0] + dz * f[1]) / (d || 1) > 0.6 && G.world.los(this.x, this.y + 1.2, this.z, e.x, e.y + 1.2, e.z)) { bd = d; best = e; } }
    this.target = best; if (!best) return; this.leaveCover(); const d = bd || 1; this.lx = (best.x - this.x) / d; this.lz = (best.z - this.z) / d; this.lungeT = bd > 1.2 ? Math.min(0.24, (bd - 1.1) / 13) : 0; this.iframe = 0.6; best.t = Math.max(best.t, 0.5);
  }
  execute(e) {
    const f = [fwdX(this.yaw), fwdZ(this.yaw)], d = this.arms.d; e.wasAwake = e.awake; e.awake = true; this.target = null; this.iframe = 0.6; this.shake += 0.35; G.slowmo(0.3); Snd.play('finish');
    e.hurt(9999, { dx: f[0], dz: f[1], src: 'player', blast: true, exec: true, zone: 'body', weapon: 'boot', dist: 1 }); heal(18);
    if (!e.wasAwake && !G.flags.sneak) { G.flags.sneak = true; G.say('HE NEVER SAW ME COMING. THEY NEVER DO.'); }
    this.arms.addAmmo(d.ammo, { cal: 10, shells: 3, drum: 16, rockets: 1 }[d.ammo]); G.flash('FINISHED +HP +AMMO', 'good'); G.stats.execs = (G.stats.execs || 0) + 1;
    if (Math.random() < 0.4) G.say(pick(FINISH));
  }
  // the fence or grate the boot would land on right now (same rays as kickHit)
  kickable() {
    for (const hy of [0.35, 0.85, 1.35]) {
      const h = G.world.ray(this.x, this.y + hy, this.z, fwdX(this.yaw), 0, fwdZ(this.yaw), 1.8, { sector: this.sec });
      if (h.kind === 'prop') return h.prop.kickable ? h.prop : null;
    }
    return null;
  }
  // a slide goes straight through anything a kick would open
  smash(dt) {
    const v = Math.hypot(this.vx, this.vz); if (v < 3) return;
    const dx = this.vx / v, dz = this.vz / v, x = this.x + dx * (v * dt + 0.2), z = this.z + dz * (v * dt + 0.2), r = this.r;
    for (const q of G.world.props) {
      if (!q.alive || !q.kickable || this.y + 1 < q.y0 || this.y > q.y1 || x < q.x0 - r || x > q.x1 + r || z < q.z0 - r || z > q.z1 + r) continue;
      const side = Math.sign((this.x - q.x) * q.fx + (this.z - q.z) * q.fz); if (-(dx * q.fx + dz * q.fz) * side < 0.25) continue;
      q.hit(99, { x: q.x, y: q.y + q.h / 2, z: q.z, nx: -dx, ny: 0, nz: -dz, dx, dz }, 'kick'); Snd.play('kickhit'); this.shake += 0.2; G.noise(this.x, this.z, 9);
      if (this.near && this.near.prop === q) this.near = null;
    }
  }
  kickHit() {
    const W = G.world, f = [fwdX(this.yaw), fwdZ(this.yaw)]; let hit = false;
    const T = this.target; this.target = null; if (T && !T.dead && Math.hypot(T.x - this.x, T.z - this.z) < 2.6) { this.execute(T); return; }
    for (const q of G.projectiles) if (q.type === 'nade' && Math.hypot(q.x - this.x, q.z - this.z) < 2.1 && Math.abs(q.y - this.y) < 1.4) { q.vx = f[0] * 14; q.vz = f[1] * 14; q.vy = 4.5; q.src = 'player'; q.fuse = Math.max(q.fuse, 0.7); hit = true; G.flash('RETURN TO SENDER', 'good'); }
    for (const e of G.enemies) {
      if (e.dead) continue; const dx = e.x - this.x, dz = e.z - this.z, d = Math.hypot(dx, dz); if (d > 1.85 + e.r || Math.abs(e.y - this.y) > 1.3 || (dx * f[0] + dz * f[1]) / d < 0.5) continue;
      if (e.state === 'dazed' || this.sneak(e)) { this.execute(e); hit = true; continue; }
      e.hurt(48, { dx: f[0], dz: f[1], src: 'player', stagger: true, knock: 15, x: e.x, y: e.y + 1, z: e.z, zone: 'body', weapon: 'boot' }); hit = true;
    }
    if (!hit) { // props win over walls, so a grate above a sill still gets the boot
      let wall = null;
      for (const hy of [0.35, 0.85, 1.35]) {
        const h = W.ray(this.x, this.y + hy, this.z, f[0], 0, f[1], 1.8, { sector: this.sec });
        if (h.kind === 'prop') { h.dx = f[0]; h.dz = f[1]; h.prop.hit(35, h, 'kick'); hit = true; break; }
        if (h.kind === 'wall') wall = h;
      }
      if (!hit && wall) { const nb = wall.wall.nb, d = nb && G.doors.find((d) => d.sec === nb); if (d) d.kick(); hit = true; for (const b of G.breakwalls) if (!b.broken && !b.scripted && nb === b.sec) b.poke(); }
    }
    if (hit) { Snd.play('kickhit'); this.shake += 0.18; if (this.ground) { this.vx -= f[0] * 1.5; this.vz -= f[1] * 1.5; } G.noise(this.x, this.z, 9); }
  }
  // Where shots start. Blind fire holds the gun over / round the cover.
  muzzleOrigin() {
    if (this.blind && this.cover) {
      const c = this.cover;
      if (c.low) return { x: this.x - c.nx * 0.15, y: this.y + 1.42, z: this.z - c.nz * 0.15 };
      if (this.edge) return { x: this.x + c.nz * this.edge, y: this.y + 1.3, z: this.z - c.nx * this.edge };
    }
    return { x: this.camX, y: this.camY, z: this.camZ };
  }

  // ---- frame ----------------------------------------------------------------
  update(dt, inp) {
    const W = G.world;
    this.sinceHurt += dt; this.hurtT = Math.max(0, this.hurtT - dt * 1.4); this.gotFlash -= dt; this.suppress = Math.max(0, this.suppress - dt * 0.5); this.shake = Math.max(0, this.shake - dt * 2.4);
    for (const d of this.dirs) d.t -= dt; this.dirs = this.dirs.filter((d) => d.t > 0);
    this.iframe -= dt; if (inp.rush) Rush.fire();
    if (this.hp < 30 && !this.dead && (this.beatT -= dt) <= 0) { this.beatT = 0.45 + this.hp * 0.015; Snd.play('heart'); }
    this.recHold = Math.max(0, (this.recHold || 0) - dt);
    const recK = this.recHold > 0 ? 3.2 : (this.recov || 14);
    this.recP = damp(this.recP, 0, recK, dt); this.recY = damp(this.recY, 0, recK, dt);
    if (this.dead) { this.deadT += dt; this.eye = damp(this.eye, 0.25, 5, dt); this.roll = damp(this.roll, 0.5, 4, dt); this.ads = 0; this.camera(dt); return; }
    // a second wind, not a health bar: only tops up to 30
    if (this.hp < 30 && this.sinceHurt > 4) this.hp = Math.min(30, this.hp + dt * 6);

    this.sense(dt);
    if (inp.cover) { if (this.cover) this.leaveCover(); else if (!this.takeCover()) this.coverBuf = 0.35; }
    else if (this.coverBuf > 0 && !this.cover && !this.takeCover()) { this.coverBuf -= dt; if (this.coverBuf <= 0) G.hint('NO COVER HERE'); } // pressed a stride early still counts
    if (this.cover) this.coverT += dt;

    // ---- vaulting
    if (this.vault) {
      const v = this.vault; v.t += dt / v.dur; const k = Math.min(1, v.t), a = clamp(k / 0.55, 0, 1), b = clamp((k - 0.45) / 0.55, 0, 1);
      this.x = lerp(v.fx, v.to.x, k * k * (3 - 2 * k)); this.z = lerp(v.fz, v.to.z, k * k * (3 - 2 * k)); this.y = lerp(lerp(v.fy, v.top, Math.sin((a * Math.PI) / 2)), v.to.y, b * b);
      this.sec = W.find(this.x, this.z, this.sec) || this.sec; this.eye = damp(this.eye, 0.95, 14, dt); this.roll = damp(this.roll, 0.06, 10, dt); this.ads = damp(this.ads, 0, 14, dt); this.lean = damp(this.lean, 0, 14, dt); this.blind = this.braced = false;
      if (k >= 1) { const d = Math.hypot(v.to.x - v.fx, v.to.z - v.fz) || 1; this.vx = ((v.to.x - v.fx) / d) * 4; this.vz = ((v.to.z - v.fz) / d) * 4; this.vy = 0; this.vault = null; this.ground = false; if (!W.fits(this.x, this.z, this.y, this.r, 1.72)) this.crouch = true; }
      this.arms.update(dt, inp, this); this.camera(dt); return;
    }

    // ---- wish direction
    let mx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), mz = (inp.fwd ? 1 : 0) - (inp.back ? 1 : 0);
    const rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw), fx = fwdX(this.yaw), fz = fwdZ(this.yaw);
    let wx = rx * mx + fx * mz, wz = rz * mx + fz * mz; const wl = Math.hypot(wx, wz); if (wl > 0) { wx /= wl; wz /= wl; }

    // ---- aiming, peeking, blind fire
    const c = this.cover || (this.near && this.near.t < 0.95 && (this.crouch || !this.near.low) ? this.near : null), facing = c ? -(fx * c.nx + fz * c.nz) : 0;
    const canAim = inp.aim && this.arms.reloadT < 0 && !this.arms.next && this.arms.cook < 0;
    const over = !!c && c.low && (this.cover || this.crouch) && facing > 0.15, round = !!c && !c.low && this.edge !== 0 && facing > 0.1 && (!!this.cover || this.near.t < 0.7);
    this.peekKind = c ? (c.low ? 'over' : this.edge ? 'side' : 'none') : null;
    const peek = canAim && (over || round), blindOK = this.cover && facing > 0.25 && (c.low || this.edge);
    this.blind = !!(blindOK && !peek && this.rise < 0.35 && Math.abs(this.lean) < 0.2);
    this.braced = !!(peek && (this.rise > 0.6 || Math.abs(this.lean) > 0.2));
    this.ads = damp(this.ads, canAim ? 1 : 0, 13, dt); if (this.ads < 0.002) this.ads = 0;
    this.rise = damp(this.rise, peek && over ? 1 : 0, 13, dt);
    this.lean = damp(this.lean, peek && round ? this.edge : 0, 12, dt);
    this.exposed = peek;

    // ---- crouch / slide / jump
    const roomToStand = W.fits(this.x, this.z, this.y, this.r * 0.9, 1.68) && (!this.sec || this.sec.sky || this.sec.c - this.y > 1.7);
    // shooting stops a sprint; a fresh push for one gets you out of cover and up from a crouch (docs/SPEC-MOVEMENT.md)
    this.shotT = inp.fire || inp.firePressed ? SPRINT_AFTER_FIRE : Math.max(0, this.shotT - dt);
    const push = !!(inp.sprint && (inp.fwd || inp.back || inp.left || inp.right));
    if (!push || inp.crouch) this.breakOut = false; else if (!this.pushed) this.breakOut = true;
    this.pushed = push;
    if (this.breakOut && !this.shotT && !inp.aim && this.slideT <= 0) {
      this.leaveCover(); if (roomToStand) { this.crouch = false; this.breakOut = false; }
    }
    const sprint = inp.sprint && mz > 0 && !inp.aim && !this.shotT && !this.cover && !this.crouch;
    if (inp.crouch) {
      if (this.cover && this.cover.low) this.leaveCover();
      else if (inp.sprint && Math.hypot(this.vx, this.vz) > 5.5 && this.ground && !this.crouch) { this.slideT = 0.62; const v = Math.hypot(this.vx, this.vz); this.vx *= 11 / v; this.vz *= 11 / v; this.crouch = true; Snd.play('slide'); } else this.crouch = !this.crouch;
    }
    if (this.sec.drown && inp.fwd && this.near && this.near.t < 0.95 && this.ground) { this.climbT = (this.climbT || 0) + dt; if (this.climbT > 0.35) { this.climbT = 0; if (this.tryVault() || this.haul()) { this.arms.update(dt, inp, this); this.camera(dt); return; } } }
    if (inp.jump) {
      if (this.tryVault() || (this.sec.drown && this.haul())) { this.arms.update(dt, inp, this); this.camera(dt); return; }
      if (this.cover) this.leaveCover();
      else if (this.crouch && this.slideT <= 0) this.crouch = !roomToStand;
      else if (this.ground) { this.vy = 6.1; this.ground = false; this.slideT = 0; this.crouch = false; Snd.play('step'); }
    }
    let low = this.crouch || (this.cover && this.cover.low); if (!roomToStand) low = true;
    if (!low && wl > 0 && this.ground) { // walk at a vent and you duck into it
      const ax = this.x + wx * 0.55, az = this.z + wz * 0.55, s = W.find(ax, az, this.sec);
      if (s && s !== this.sec && !s.sky) { const f = W.fl(s, ax, az), gap = s.c - Math.max(f, this.y); if (gap > 1.02 && s.c - this.y < 1.72 && f - this.y < STEP_H) low = true; }
    }
    this.h = low ? 1.0 : 1.72;
    this.eye = damp(this.eye, low ? (this.cover ? 0.93 : EYE_C) : EYE, 13, dt);

    // ---- velocity
    if (this.slideT > 0) {
      this.smash(dt); this.slideT -= dt; const f = Math.exp(-1.7 * dt); this.vx *= f; this.vz *= f; if (Math.random() < dt * 22) FX.part({ tex: 'fx_dust', x: this.x, y: this.y, z: this.z, vy: 0.4, life: 0.5, size: 0.2, grow: 0.8, sec: this.sec });
      if (this.near && this.near.t < 0.85 && !this.cover && -(this.vx * this.near.nx + this.vz * this.near.nz) > 1) this.takeCover(); // slide straight into cover
      if (this.slideT <= 0 && !inp.crouchHeld && !this.cover) this.crouch = !roomToStand;
    } else {
      let sp = (sprint ? 9.2 : low ? 2.7 : 6.1) * Rush.speed(); sp *= lerp(1, 0.6, this.ads);
      if (this.cover) {
        const cv = this.cover, away = wx * cv.nx + wz * cv.nz; sp = cv.low ? 2.7 : 3.2;
        this.awayT = !cv.snap && wl > 0 && away > 0.65 && !inp.aim ? this.awayT + dt : 0; if (this.awayT > 0.16) this.leaveCover();
        const t = wx * cv.nz - wz * cv.nx; wx = cv.nz * t; wz = -cv.nx * t; if (peek) sp *= 0.35;
        if (cv.snap) { // pull in to the chosen spot: quick, eased, and the same at any frame rate
          const sx = cv.snap.x - this.x, sz = cv.snap.z - this.z, D = Math.hypot(sx, sz), m = Math.min(D, clamp(D * 13, 1.5, 6.5) * dt); wx = wz = 0; this.vx = this.vz = 0;
          if (D > 0.001) W.slide(this, (sx / D) * m, (sz / D) * m);
          if (D < 0.03 || this.coverT > 0.4) cv.snap = null;
        } else if (cv.lostT === 0 && this.near) { // then hold the snug distance
          const gap = this.near.t - (cv.low ? COVER_LOW : this.r + 0.05); if (Math.abs(gap) > 0.01) { const m = clamp(gap * (1 - Math.exp(-10 * dt)), -3 * dt, 3 * dt); W.slide(this, -cv.nx * m, -cv.nz * m); }
        }
        // don't slide off the end of cover by accident
        if (t && (!inp.sprint || this.shotT) && this.cover) { const ahead = W.ray(this.x + wx * 0.22, this.y + 0.62, this.z + wz * 0.22, -cv.nx, 0, -cv.nz, this.r + 0.6, { sector: this.sec, see: true }); if (ahead.t >= this.r + 0.55) { wx = wz = 0; } }
      }
      const acc = this.ground ? (this.sec.ice || this.soapT > 0 ? 2.4 : 13) : 2.6; const tx = wl ? wx * sp : 0, tz = wl ? wz * sp : 0;
      if (this.ground || wl) { this.vx = damp(this.vx, tx, acc, dt); this.vz = damp(this.vz, tz, acc, dt); }
    }
    this.soapT -= dt; if (this.sec.push && this.ground) W.slide(this, this.sec.push[0] * dt, this.sec.push[1] * dt);
    if (this.lungeT > 0) { this.lungeT -= dt; this.vx = this.lx * 13; this.vz = this.lz * 13; }
    W.slide(this, this.vx * dt, this.vz * dt);
    if (this.slideT > 0 || this.sprinting || this.vy < -2) for (const e of G.enemies) { // run over the small, take the legs off the rest
      if (e.dead || Math.abs(e.y - this.y) > 0.9) continue; const dx = e.x - this.x, dz = e.z - this.z, d = Math.hypot(dx, dz) || 0.01, v = Math.hypot(this.vx, this.vz) || 1;
      if (e.type === 'leech' && d < 0.75) e.hurt(99, { dx: this.vx / v, dz: this.vz / v, src: 'player', blast: true, dist: 1, weapon: 'boot' });
      else if (this.slideT > 0 && !e.T.boss && e.type !== 'drone' && d < e.r + 0.65 && !(e.tackled > G.time)) { e.tackled = G.time + 1; e.hurt(24, { dx: dx / d, dz: dz / d, src: 'player', stagger: true, knock: 9, weapon: 'boot', dist: 1 }); Snd.play('kickhit'); this.shake += 0.2; }
    }
    this.sprinting = sprint && Math.hypot(this.vx, this.vz) > 6;

    // ---- vertical
    this.vy -= 17 * dt; let ny = this.y + this.vy * dt; const g = W.ground(this.x, this.z, this.y, this.r, this.sec);
    if (!this.sec.sky && ny + this.h > this.sec.c - 0.03 && this.vy > 0) { ny = this.sec.c - 0.03 - this.h; this.vy = 0; }
    if (this.vy > 0) for (const q of G.nav.decks) if (q.y0 >= this.y + this.h - 0.1 && ny + this.h > q.y0 && this.x > q.x0 - 0.2 && this.x < q.x1 + 0.2 && this.z > q.z0 - 0.2 && this.z < q.z1 + 0.2) { ny = Math.max(this.y, q.y0 - this.h); this.vy = 0; } // the floor above
    const snap = this.ground && this.vy <= 0 && this.y - g.y < 0.6;
    if (ny <= g.y || snap) {
      if (!this.ground && this.vy < -4) { this.landK = Math.min(0.35, -this.vy * 0.025); Snd.play('land', null, clamp(-this.vy / 12, 0.2, 1)); if (this.vy < -13) this.hurt((-this.vy - 13) * 6, null, 'fall'); }
      if (g.y > this.y + 0.02 || snap) { this.stepOff = (this.stepOff || 0) + (this.y - g.y); } // smooth stairs
      this.y = g.y; this.vy = 0; this.ground = true;
    } else { this.y = ny; this.ground = false; }
    if (this.sec.hurt && this.ground && this.y < G.world.fl(this.sec, this.x, this.z) + 0.1) { this.hurt(this.sec.hurt * dt, null, this.sec.hot ? 'fire' : 'slime'); if (Math.random() < dt * 8) Snd.play('squish', null, 0.4); }

    // ---- footsteps + bob
    const v = Math.hypot(this.vx, this.vz); if (this.ground && this.slideT <= 0) { this.stepD += v * dt; if (this.stepD > (low ? 1.5 : 2.4)) { this.stepD = 0; Snd.play('step', null, low ? 0.35 : 1); if (!low) G.noise(this.x, this.z, sprint ? 9 : 5); } }
    this.bobA = damp(this.bobA, this.ground && this.slideT <= 0 ? clamp(v / 8, 0, 1) : 0, 8, dt); this.bob += v * dt * 1.35;
    this.roll = damp(this.roll, this.slideT > 0 ? 0.09 : -this.lean * 0.13 - mx * 0.008, 10, dt);
    if (inp.use) this.use();
    this.arms.update(dt, inp, this);
    this.camera(dt);
  }
  camera(dt) {
    this.stepOff = damp(this.stepOff || 0, 0, 14, dt); this.landK = damp(this.landK, 0, 9, dt);
    const c = this.cover || this.near, lx = c ? c.nz * this.lean : 0, lz = c ? -c.nx * this.lean : 0;
    const eye = lerp(this.eye, 1.5, this.rise), b = Math.sin(this.bob * 2) * 0.035 * this.bobA * (1 - this.ads * 0.7);
    this.camX = this.x + lx; this.camZ = this.z + lz; this.camY = Math.min(this.y + eye + b + this.stepOff - this.landK, (this.sec && !this.sec.sky ? this.sec.c : 99) - 0.08);
    this.viewSec = G.world.find(this.camX, this.camZ, this.sec) || this.sec;
  }

  // ---- E --------------------------------------------------------------------
  usable() {
    const W = G.world, d = this.dir(0, 0), h = W.ray(this.camX, this.camY, this.camZ, d[0], d[1], d[2], 2.3, { sector: this.viewSec });
    if (h.prop && h.prop.use && h.prop.label) return { prop: h.prop, label: h.prop.label };
    const door = (s) => G.doors.find((q) => q.sec === s); let o = h.wall && h.wall.nb && door(h.wall.nb);
    if (o && !h.prop) return { door: o, label: o.hidden ? '' : o.staff && !o.open && !closetDoor(this.sec) && !/^(back|bur|cabin)/.test(this.sec.id) ? 'STAFF ONLY' : o.locked ? (o.key ? o.key.toUpperCase() + ' KEY' : 'LOCKED') : o.open ? 'CLOSE' : 'OPEN' };
    let best = null, bs = 0.72;
    for (const p of W.props) {
      if (!p.alive || !p.use || !p.label) continue; const cx = clamp(this.x, p.x0, p.x1) - this.x, cz = clamp(this.z, p.z0, p.z1) - this.z, D = Math.hypot(cx, cz); if (D > (p.reach || 1.55) || p.y0 > this.y + 2 || p.y1 < this.y - 0.4) continue;
      const mx = p.x - this.x, mz = p.z - this.z, m = Math.hypot(mx, mz) || 1, dot = (mx * fwdX(this.yaw) + mz * fwdZ(this.yaw)) / m; if (dot > bs) { bs = dot; best = p; }
    }
    if (best) { // must actually be in view, not on the far side of a wall
      const tx = best.x - this.camX, ty = best.y + (best.useY || best.h / 2) - this.camY, tz = best.z - this.camZ, D = Math.hypot(tx, ty, tz) || 1, q = W.ray(this.camX, this.camY, this.camZ, tx / D, ty / D, tz / D, D, { sector: this.viewSec });
      if (q.prop === best || q.t > D - 0.15 || q.kind === 'prop') return { prop: best, label: best.label };
    }
    for (const l of G.lifts) if (this.sec === l.sec && !l.fixed) return { lift: l, label: 'RIDE LIFT' };
    return null;
  }
  use() { const u = this.usable(); if (!u) return; if (u.prop) u.prop.use(); else if (u.door) u.door.use(); else u.lift.toggle(); }
}
