'use strict';
// ================================================================
// Enemy AI. Mobsters look for real cover by testing sight lines against
// the live world, so flipped tables count and shattered crates don't.
// ================================================================
const ETYPE = {
  goon: { hp: 62, speed: 3.9, r: 0.32, h: 1.72, dmg: 4.5, burst: [4, 7], rate: 0.105, spread: 0.052, score: 100, nade: 0.25 },
  enforcer: { hp: 115, speed: 4.2, r: 0.32, h: 1.72, dmg: 5.5, burst: [6, 9], rate: 0.092, spread: 0.042, score: 250, nade: 0.8 },
  bruiser: { hp: 290, speed: 2.7, r: 0.46, h: 1.85, dmg: 4.2, pellets: 8, spread: 0.095, score: 500 },
  drone: { hp: 46, speed: 4.4, r: 0.36, h: 0.8, dmg: 11, score: 150 },
  boss: { hp: 2300, speed: 1.5, r: 1.15, h: 3.1, dmg: 5.5, score: 10000 },
};

class Enemy {
  constructor(type, x, z, o = {}) {
    const T = ETYPE[type];
    Object.assign(this, { type, T, x, z, r: T.r, h: T.h, hp: T.hp * [0.8, 1, 1.25][G.opts.difficulty], yaw: 0, vx: 0, vz: 0, kx: 0, kz: 0, awake: false, dead: false, state: 'idle', t: 0, frame: 0, anim: rnd(4), path: null, pi: 0, seenT: 0, lostT: 99, suppress: 0, cool: rnd(0.5, 1.2), burst: 0, flash: 0, muzzleT: 0, cover: null, fails: 0, senseT: rnd(0.15), canSee: false, stuck: 0, group: null, flyY: 1.5, strafe: pick([-1, 1]), slow: 0, ...o });
    this.sec = G.world.find(x, z); this.y = o.y !== undefined ? o.y : G.world.fl(this.sec, x, z); this.hpMax = this.hp;
    this.home = { x, z }; this.last = null;
    if (type === 'boss') Object.assign(this, { phase: 'intro', pt: 2.2, armorT: 0, taken: 0, wave: 0 });
  }
  get low() { return this.state === 'hide' || this.state === 'flip' || this.state === 'reload'; }
  get eyeY() { return this.type === 'drone' ? this.y + 0.4 : this.y + (this.low ? 0.75 : this.type === 'boss' ? 2.6 : 1.5); }
  hitTest(ox, oy, oz, dx, dy, dz, max) {
    if (this.type === 'drone') { const cy = this.y + 0.42, tx = this.x - ox, ty = cy - oy, tz = this.z - oz, b = tx * dx + ty * dy + tz * dz, d2 = tx * tx + ty * ty + tz * tz - b * b; return b > 0 && b < max && d2 < 0.17 ? { t: b, zone: d2 < 0.02 ? 'head' : 'body' } : null; }
    const top = this.low ? this.y + 1.02 : this.y + this.h * (this.type === 'boss' ? 1.12 : 1.04), c = rayCyl(ox, oy, oz, dx, dy, dz, this.x, this.z, this.y, top, this.r, max);
    if (!c) return null;
    if (this.type === 'boss') { if (this.phase === 'shell') return { t: c.t, zone: 'armor' }; const front = -(dx * fwdX(this.yaw) + dz * fwdZ(this.yaw)); return { t: c.t, zone: front < 0.15 ? 'armor' : c.y > this.y + 1.55 && c.miss < 0.75 ? 'head' : 'body' }; }
    const k = (top - c.y) / (this.low ? 1.02 : this.h);
    if (k < (this.low ? 0.36 : 0.23)) return c.miss < 0.21 * (this.r / 0.32) ? { t: c.t, zone: 'head' } : null; // shots past the ears miss
    return { t: c.t, zone: k > 0.66 && !this.low ? 'leg' : 'body' };
  }
  alert(quiet) {
    if (this.awake || this.dead) return;
    this.awake = true; this.state = 'react'; this.t = rnd(0.25, 0.6); this.last = { x: G.player.x, z: G.player.z }; this.lostT = 0;
    if (!quiet) Snd.play('alert', this);
    if (this.group) for (const e of G.enemies) if (e.group === this.group && !e.awake) FX.after(rnd(0.1, 0.6), () => e.alert(true));
  }
  hurt(d, i = {}) {
    if (this.dead) return;
    if (this.type === 'boss' && this.phase === 'intro') return;
    if (this.type === 'boss' && this.phase === 'shell' && !i.blast) d *= 0.4;
    this.hp -= d; this.flash = 0.07; if (!this.awake) { if (i.src === 'player') { d *= 1.5; this.hp -= d / 3; } this.alert(); }
    if (i.src === 'player') { this.last = { x: G.player.x, z: G.player.z }; }
    const heavy = i.stagger || d > 34;
    if (i.dx !== undefined && this.type !== 'boss') { const k = (i.knock || Math.min(5, d * 0.09)) * (this.type === 'bruiser' ? 0.35 : 1); this.kx += i.dx * k; this.kz += i.dz * k; }
    if (this.hp <= 0) return this.die(i, d);
    if (this.type === 'boss') { this.taken += d; if (Math.random() < 0.12) Snd.play('pain', this); return; }
    this.slow = i.zone === 'leg' ? 0.9 : this.slow;
    const chance = this.type === 'bruiser' ? (heavy ? 0.35 : 0) : heavy ? 1 : d / 60;
    if (Math.random() < chance && this.state !== 'pain') { Snd.play('pain', this); this.releaseToken(); this.state = 'pain'; this.t = heavy ? 0.55 : 0.26; this.burst = 0; }
  }
  die(i, d) {
    this.dead = true; this.t = 0; this.releaseToken(); this.cover = null; G.stats.kills++; const p = G.player; p.score += this.T.score;
    if (i.zone === 'head') { G.stats.heads++; p.score += 50; }
    const gib = this.type !== 'boss' && ((i.blast && this.hp < -15) || (i.weapon === 'shotgun' && i.dist < 3.2 && this.hp < -20) || this.type === 'drone');
    if (gib) { this.gibbed = true; FX.gibs(this.x, this.y + this.h * 0.5, this.z, this.sec, this.type === 'drone' ? 5 : 11); } else { Snd.play(i.zone === 'head' ? 'head' : 'death', this); if (i.zone === 'head') FX.goo(this.x, this.eyeY + 0.2, this.z, 14, i.dx || 0, i.dz || 0, this.sec); }
    Snd.play('uikill'); G.onKill(this, i);
    if (this.type === 'goon' || this.type === 'enforcer') { const r = Math.random(), t = p.arms.own.smg && r < 0.45 ? 'drum' : r < 0.62 ? 'bullets' : r < 0.74 ? 'snack' : null; if (t) spawnPickup(t, this.x, this.z, this.y); }
    if (this.type === 'bruiser') spawnPickup('shells', this.x, this.z, this.y);
    if (this.type === 'enforcer' && Math.random() < 0.6) spawnPickup('grenades', this.x + 0.3, this.z, this.y);
  }
  // Only a couple of enemies may shoot at once; the rest keep moving. Keeps fights readable.
  takeToken() { if (this.token) return true; if (G.tokens.size >= 1 + G.opts.difficulty) return false; G.tokens.add(this); this.token = true; return true; }
  releaseToken() { if (this.token) { G.tokens.delete(this); this.token = false; } }

  sense(dt) {
    this.senseT -= dt; this.lostT += dt; if (this.senseT > 0) return; this.senseT = 0.12 + rnd(0.04);
    const p = G.player, dx = p.x - this.x, dz = p.z - this.z, d = Math.hypot(dx, dz); this.dist = d; this.canSee = false;
    if (p.dead || d > 45) return;
    const W = G.world, ey = this.eyeY; this.canSee = W.los(this.x, ey, this.z, p.camX, p.camY - 0.06, p.camZ, this.sec) || (!p.crouch && !p.cover && W.los(this.x, ey, this.z, p.x, p.y + 0.9, p.z, this.sec));
    if (this.awake) { if (this.canSee) { this.lostT = 0; this.last = { x: p.x, z: p.z }; } return; }
    if (!this.canSee || this.ambush) { this.seenT = Math.max(0, this.seenT - 0.1); return; }
    const dot = (dx * fwdX(this.yaw) + dz * fwdZ(this.yaw)) / (d || 1), lit = clamp((p.sec.lightCur[0] + p.sec.lightCur[1]) * 0.8, 0.25, 1.1);
    if (dot > 0.15 && d > 2.5) { const L = Math.hypot(dx, p.camY - ey, dz); if (W.ray(this.x, ey, this.z, dx / L, (p.camY - ey) / L, dz / L, L, { sector: this.sec }).t < L - 0.4) return; } // neon-lit glass: can't see out
    if (dot > 0.15 || d < 2.5) this.seenT += 0.12 * (d < 6 ? 3 : d < 14 ? 1.4 : 0.6) * lit * (p.crouch ? 0.6 : 1);
    if (this.seenT > 0.42) this.alert();
  }
  goto(x, z) { const p = G.nav.path(this.x, this.z, x, z); if (!p) return false; this.path = p; this.pi = p.length > 1 ? 1 : 0; this.stuck = 0; return true; }
  follow(dt, k = 1) {
    if (!this.path) return true;
    const q = this.path[this.pi], dx = q.x - this.x, dz = q.z - this.z, d = Math.hypot(dx, dz), sp = this.T.speed * k * (this.slow > 0 ? 0.55 : 1);
    if (d < 0.28) { this.pi++; if (this.pi >= this.path.length) { this.path = null; return true; } return false; }
    const ox = this.x, oz = this.z; this.vx = (dx / d) * sp; this.vz = (dz / d) * sp; this.move(dt); this.face(this.x + dx, this.z + dz, dt, 10);
    if (Math.hypot(this.x - ox, this.z - oz) < sp * dt * 0.3) { this.stuck += dt; if (this.stuck > 0.35) { for (const D of G.doors) if (!D.open && !D.locked && Math.hypot(clamp(this.x, D.x0, D.x1) - this.x, clamp(this.z, D.z0, D.z1) - this.z) < 1.2) D.use(true); } if (this.stuck > 1.1) { this.path = null; this.stuck = 0; return true; } } else this.stuck = Math.max(0, this.stuck - dt);
    return false;
  }
  move(dt) {
    for (const e of G.enemies) if (e !== this && !e.dead) { const dx = this.x - e.x, dz = this.z - e.z, m = this.r + e.r + 0.1, d = Math.hypot(dx, dz); if (d < m && d > 0.01) { this.vx += (dx / d) * (m - d) * 6; this.vz += (dz / d) * (m - d) * 6; } }
    G.world.slide(this, (this.vx + this.kx) * dt, (this.vz + this.kz) * dt); const f = Math.exp(-7 * dt); this.kx *= f; this.kz *= f; this.anim += Math.hypot(this.vx, this.vz) * dt * 1.7;
  }
  face(x, z, dt, k = 8) { this.yaw += clamp(angDiff(yawTo(x - this.x, z - this.z), this.yaw), -k * dt, k * dt); }

  // ---- cover ------------------------------------------------------------------
  findCover(flank) {
    if (G.aiBudget <= 0) return false; G.aiBudget--;
    const W = G.world, N = G.nav, p = G.player, ex = p.camX, ez = p.camZ, ey = p.y + 1.5; let best = null, bs = -1e9;
    // a table begging to be flipped?
    if (this.type !== 'bruiser') for (const t of W.props) if (t.type === 'table' && t.alive && !t.flipped && !t.claim) {
      const d = Math.hypot(t.x - this.x, t.z - this.z), pd = Math.hypot(t.x - ex, t.z - ez); if (d > 5.5 || pd < 4.5 || Math.abs(t.y - this.y) > 0.5) continue;
      const ax = (t.x - ex) / pd, az = (t.z - ez) / pd, X = Math.abs(ax) > Math.abs(az), sx = X ? Math.sign(ax) : 0, sz = X ? 0 : Math.sign(az), off = (X ? (t.r & 1 ? 0.5 : 0.8) : t.r & 1 ? 0.8 : 0.5) + 0.5, k = N.idx(t.x + sx * off, t.z + sz * off);
      if (k >= 0 && N.ok[k]) { best = { x: N.cx(k), z: N.cz(k), kind: 'up', table: t, ux: sx, uz: sz }; bs = 3.4 - d * 0.3; }
    }
    const fy = p.yaw;
    for (let i = 0; i < 64; i++) {
      const a = rnd(TAU), rr = Math.sqrt(Math.random()) * (flank ? 13 : 9), k = N.idx(this.x + Math.cos(a) * rr, this.z + Math.sin(a) * rr); if (k < 0 || !N.ok[k] || N.sec[k].hurt) continue;
      const x = N.cx(k), z = N.cz(k), y = N.y[k], pd = Math.hypot(x - ex, z - ez); if (pd < 4 || pd > 24 || Math.abs(y - this.y) > 2) continue;
      if (G.enemies.some((e) => e !== this && !e.dead && e.cover && Math.hypot(e.cover.x - x, e.cover.z - z) < 1.3)) continue;
      if (W.los(x, y + 0.6, z, ex, ey, ez, N.sec[k])) continue; // not protected
      let c = null;
      if (W.los(x, y + 1.5, z, ex, ey, ez, N.sec[k])) c = { x, z, kind: 'up' };
      else for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = N.idx(x + ox, z + oz); if (q >= 0 && N.ok[q] && Math.abs(N.y[q] - y) < 0.3 && W.los(x + ox * 0.9, y + 1.45, z + oz * 0.9, ex, ey, ez, N.sec[q])) { c = { x, z, kind: 'side', px: x + ox * 0.9, pz: z + oz * 0.9 }; break; } }
      if (!c) continue;
      let s = (c.kind === 'up' ? 3 : 2.2) - rr * 0.32 - Math.abs(pd - 9.5) * 0.2 + rnd(0.6);
      if (flank) s += Math.min(1.6, Math.abs(angDiff(yawTo(x - ex, z - ez), fy))) * 2;
      if (s > bs) { bs = s; best = c; }
    }
    if (!best || !this.goto(best.x, best.z)) return false;
    if (this.cover && this.cover.table) this.cover.table.claim = null; if (best.table) best.table.claim = this;
    this.cover = best; this.state = 'run'; this.peeks = 0; return true;
  }
  decide() {
    this.releaseToken(); this.burst = 0; const p = G.player;
    if (this.type === 'bruiser') { this.state = 'chase'; return; }
    if (this.dist < 1.7) { this.state = 'melee'; this.t = 0.45; this.did = false; return; }
    if (G.aiBudget <= 0 && this.fails < 5) { this.state = 'react'; this.t = 0.05; return; } // someone else is thinking this tick
    const flank = this.fails > 1 || (p.coverT > 4 && Math.random() < 0.55);
    if (this.fails < 5 && this.findCover(flank)) return;
    this.state = 'advance'; this.t = rnd(1.2, 2.4); if (this.last) this.goto(this.last.x, this.last.z);
  }
  tossNade() {
    const p = G.player, d = Math.hypot(p.x - this.x, p.z - this.z); if (G.nadeCool > 0 || d < 6 || d > 19 || Math.random() > this.T.nade) return false;
    const h = G.world.ray(this.x, this.y + 1.6, this.z, 0, 1, 0, 3, { sector: this.sec }); if (h.t < 1) return false;
    G.nadeCool = [13, 9, 6][G.opts.difficulty]; this.state = 'toss'; this.t = 0.75; this.did = false; Snd.play('alert', this); return true;
  }
  shoot(k = 1) {
    const p = G.player, f = [fwdX(this.yaw), fwdZ(this.yaw)], mx = this.x + f[0] * 0.55, mz = this.z + f[1] * 0.55, my = this.y + 1.3; let tx = p.camX, ty = p.camY - 0.16, tz = p.camZ;
    if (this.lostT > 0.4 && this.last) { tx = this.last.x; tz = this.last.z; ty = p.y + 0.95; } // hose down where you were
    const dx = tx - mx, dy = ty - my, dz = tz - mz, L = Math.hypot(dx, dy, dz) || 1, sp = this.T.spread * k * [1.45, 1, 0.75][G.opts.difficulty] * (p.sprinting ? 1.4 : 1) * (p.slideT > 0 ? 1.8 : 1) * (p.braced ? 1.4 : 1); // a peeking head is a small target
    const v = [dx / L + rnd(-sp, sp), dy / L + rnd(-sp, sp) * 0.8, dz / L + rnd(-sp, sp)], n = Math.hypot(...v);
    fireBullet(mx, my, mz, v[0] / n, v[1] / n, v[2] / n, { dmg: this.T.dmg, src: 'enemy', pen: 0.4, color: [1, 0.7, 0.35], sector: this.sec, trace: this.T.pellets ? Math.random() < 0.6 : true });
  }
  muzzle(snd) { this.muzzleT = 0.06; FX.light(this.x + fwdX(this.yaw) * 0.7, this.y + 1.35, this.z + fwdZ(this.yaw) * 0.7, 4.5, [1, 0.7, 0.3], 0.06); Snd.play(snd, this); }

  update(dt) {
    this.flash -= dt; this.muzzleT -= dt; this.slow -= dt; this.suppress = Math.max(0, this.suppress - dt * 0.45);
    if (this.dead) { this.t += dt; if (this.type === 'boss' && !this.gone) this.bossDeath(dt); else if (!this.gibbed && (this.kx || this.kz)) { G.world.slide(this, this.kx * dt, this.kz * dt); this.kx = damp(this.kx, 0, 6, dt); this.kz = damp(this.kz, 0, 6, dt); } return; }
    this.sense(dt); const p = G.player, g = G.world.ground(this.x, this.z, this.y, this.r, this.sec);
    if (this.type !== 'drone') this.y = this.y > g.y + 0.05 ? Math.max(g.y, this.y - 9 * dt) : g.y;
    if (!this.awake) { this.idle(dt); return; }
    if (this.type === 'drone') return this.drone(dt);
    if (this.type === 'boss') return this.boss(dt);
    this.t -= dt; this.vx = this.vz = 0; this.cool -= dt;
    switch (this.state) {
      case 'react': this.face(p.x, p.z, dt, 9); if (this.t <= 0) this.decide(); break;
      case 'pain': this.move(dt); if (this.t <= 0) this.decide(); break;
      case 'run': {
        // run and gun when caught in the open
        if (this.canSee && this.cool <= 0 && this.dist < 13 && this.takeToken()) { this.burst = 3; this.cool = 1.6; this.gap = 0; }
        if (this.burst > 0) { this.gap -= dt; if (this.gap <= 0) { this.gap = this.T.rate; this.burst--; const y = this.yaw; this.face(p.x, p.z, 1, 9); this.shoot(2.1); this.muzzle('tommy'); this.yaw = y; if (!this.burst) this.releaseToken(); } }
        if (this.dist < 1.5 && this.canSee) { this.decide(); break; }
        if (this.follow(dt, 1.1)) { this.burst = 0; this.releaseToken(); const c = this.cover; if (!c || Math.hypot(this.x - c.x, this.z - c.z) > 1) { this.fails++; this.state = 'react'; this.t = 0.2; break; } if (c.table && !c.table.flipped && c.table.alive) { this.state = 'flip'; this.t = 0.4; } else { this.state = 'hide'; this.t = rnd(0.4, 1.1); } this.exposed = 0; } break;
      }
      case 'flip': if (this.cover.table) this.face(this.cover.table.x, this.cover.table.z, dt, 12); if (this.t <= 0) { this.cover.table.flip(this.cover.ux, this.cover.uz); this.state = 'hide'; this.t = rnd(0.5, 1); } break;
      case 'hide': {
        const l = this.last || p; this.face(l.x, l.z, dt, 6); this.move(dt);
        // compromised? get out
        if (this.canSee) this.exposed = (this.exposed || 0) + dt; else this.exposed = 0; if (this.exposed > 0.45 && this.t < 1.2) { this.fails = 0; this.decide(); break; }
        if (this.suppress > 0.6) this.t = Math.max(this.t, 0.35);
        if (this.t > 0) break;
        if (this.peeks > 2 || (this.cover && this.cover.table && !this.cover.table.alive)) { this.fails = this.lostT > 3 ? 2 : 0; this.decide(); break; }
        if (p.coverT > 3.2 && this.lostT > 1.2 && this.tossNade()) break;
        if (this.takeToken()) { this.state = 'peek'; this.t = 0.34 + rnd(0.15); this.peeks++; this.burst = 0; this.shotsLeft = (rnd(...this.T.burst) | 0) + 1; this.first = 2; } else this.t = 0.35; break;
      }
      case 'peek': {
        const c = this.cover; if (c && c.kind === 'side') { const dx = c.px - this.x, dz = c.pz - this.z, d = Math.hypot(dx, dz); if (d > 0.08) { this.vx = (dx / d) * 3.2; this.vz = (dz / d) * 3.2; this.move(dt); } }
        const l = this.canSee ? p : this.last || p; this.face(l.x, l.z, dt, 9);
        if (this.suppress > 1.3 && Math.random() < dt * 5) { this.retreat(); break; }
        if (this.t > 0) break;
        if (!this.canSee && this.lostT > 4.5) { this.fails++; this.retreat(); break; }
        if (this.shotsLeft-- > 0) { this.t = this.T.rate; this.shoot(this.first-- > 0 ? 2.4 : 1); this.muzzle('tommy'); } else this.retreat(); break;
      }
      case 'back': { const c = this.cover; if (!c) { this.decide(); break; } const dx = c.x - this.x, dz = c.z - this.z, d = Math.hypot(dx, dz); if (d > 0.12 && this.t > 0) { this.vx = (dx / d) * 3.6; this.vz = (dz / d) * 3.6; this.move(dt); } else { this.state = 'hide'; this.t = rnd(0.7, 1.7) + this.suppress * 0.6; } break; }
      case 'advance': {
        if (this.canSee && this.dist < 15 && this.takeToken()) { this.state = 'peek'; this.cover = null; this.t = 0.3; this.shotsLeft = (rnd(...this.T.burst) | 0) + 1; this.first = 2; this.peeks = 0; break; }
        if (this.follow(dt, 0.85)) this.t = Math.min(this.t, 0.3); if (this.t <= 0) { this.fails = Math.max(0, this.fails - 2); if (this.lostT > 9 && this.dist > 3) { if (!this.goto(p.x, p.z)) { this.t = 1; this.face(p.x, p.z, dt); } else this.t = 2.5; } else this.decide(); } break;
      }
      case 'toss': this.face(p.x, p.z, dt, 9); if (this.t < 0.35 && !this.did) { this.did = true; const l = this.last || p, dx = l.x - this.x, dz = l.z - this.z, d = Math.hypot(dx, dz), T = clamp(d / 11, 0.6, 1.3); G.projectiles.push(new Projectile('nade', this.x + fwdX(this.yaw) * 0.4, this.y + 1.7, this.z + fwdZ(this.yaw) * 0.4, (dx / T) * 0.92, 7.5 * T - 0.9 / T, (dz / T) * 0.92, 'enemy', 85, T + 1.7)); G.flash('GRENADE! [F] KICKS IT BACK', 'bad'); } if (this.t <= 0) { this.state = 'hide'; this.t = 1; } break;
      case 'melee': this.face(p.x, p.z, dt, 12); if (this.t < 0.2 && !this.did) { this.did = true; Snd.play('kick', this); if (Math.hypot(p.x - this.x, p.z - this.z) < 1.9 && Math.abs(p.y - this.y) < 1.2) { p.hurt(this.type === 'bruiser' ? 24 : 12, this, 'melee'); Snd.play('kickhit', this); p.vx += fwdX(this.yaw) * 7; p.vz += fwdZ(this.yaw) * 7; p.leaveCover(); } } if (this.t <= 0) { this.fails = 0; this.decide(); if (this.state === 'melee') this.t = 0.8; } break;
      case 'chase': {
        if (this.dist < 1.8 && this.canSee) { this.state = 'melee'; this.t = 0.5; this.did = false; break; }
        if (this.canSee && this.dist < 9.5 && this.cool <= 0) { this.state = 'windup'; this.t = 0.5; break; }
        this.rep = (this.rep || 0) - dt; if (this.rep <= 0) { this.rep = 0.6 + rnd(0.3); const l = this.lostT < 3 ? p : this.last || p; if (!this.goto(l.x, l.z)) this.path = null; if (this.lostT > 7) this.last = { x: p.x, z: p.z }; }
        if (this.dist > 3.2 || !this.canSee) this.follow(dt, this.hp < this.hpMax * 0.4 ? 1.45 : 1); else this.face(p.x, p.z, dt); break;
      }
      case 'windup': this.face(p.x, p.z, dt, 5); if (this.t <= 0) { for (let i = 0; i < this.T.pellets; i++) this.shoot(1); this.muzzle('shotgun'); this.cool = rnd(1.2, 1.8); this.state = 'chase'; this.t = 0; } break;
      default: this.decide();
    }
  }
  retreat() { this.releaseToken(); this.shotsLeft = 0; if (this.cover) { this.state = 'back'; this.t = 0.7; } else { this.state = 'react'; this.t = rnd(0.2, 0.7); } }
  idle(dt) {
    if (this.type === 'drone') { this.y = damp(this.y, G.world.fl(this.sec, this.x, this.z) + 1.2 + Math.sin(G.time * 2 + this.home.x) * 0.15, 4, dt); this.yaw += dt * 0.5; return; }
    if (!this.patrol) { this.yaw += Math.sin(G.time * 0.6 + this.home.x * 3) * dt * 0.25; return; }
    this.t -= dt; if (this.path) { if (this.follow(dt, 0.34)) this.t = rnd(1.5, 3.5); } else if (this.t <= 0) { const q = this.patrol[(this.leg = ((this.leg || 0) + 1) % this.patrol.length)]; if (!this.goto(q[0], q[1])) this.t = 3; }
  }
  drone(dt) {
    const p = G.player, W = G.world; if (this.state === 'react') this.state = 'fly'; if (this.state === 'pain') { this.state = 'fly'; this.cool = Math.max(this.cool, 0.6); }
    this.cool -= dt; const d = this.dist || 9; this.face(p.x, p.z, dt, 6); this.vx = this.vz = 0;
    if (this.canSee) { this.path = null; const fx = fwdX(this.yaw), fz = fwdZ(this.yaw), push = d > 8 ? 1 : d < 5 ? -1 : 0; this.vx = (fx * push + fz * this.strafe * 0.7) * this.T.speed * 0.7; this.vz = (fz * push - fx * this.strafe * 0.7) * this.T.speed * 0.7; if (Math.random() < dt * 0.6) this.strafe *= -1; this.move(dt); }
    else { this.rep = (this.rep || 0) - dt; if (this.rep < 0) { this.rep = 0.8 + rnd(0.4); if (!this.goto(p.x, p.z)) this.path = null; } if (this.path) this.follow(dt, 0.9); }
    const f = W.fl(this.sec, this.x, this.z), over = Math.max(f, p.y) + 1.5; this.y = damp(this.y, Math.min(clamp(over + Math.sin(G.time * 2.4 + this.home.x) * 0.4, f + 0.3, this.sec.c - 1.0), this.sec.c - 0.9), 3, dt);
    if (this.canSee && this.cool <= 0 && !this.charge) this.charge = 0.42;
    if (this.charge) { this.charge -= dt; if (this.charge <= 0) { this.charge = 0; this.cool = rnd(1.5, 2.5); const x = this.x, y = this.y + 0.4, z = this.z, T = d / 14, ax = p.camX + p.vx * T * 0.5 - x, ay = p.camY - 0.25 - y, az = p.camZ + p.vz * T * 0.5 - z, L = Math.hypot(ax, ay, az) || 1; G.projectiles.push(new Projectile('plasma', x + (ax / L) * 0.45, y, z + (az / L) * 0.45, (ax / L) * 14, (ay / L) * 14, (az / L) * 14, 'enemy', this.T.dmg)); Snd.play('plasma', this); } }
  }

  // ---- Don Escargot -----------------------------------------------------------
  boss(dt) {
    const p = G.player; this.pt -= dt; this.vx = this.vz = 0; const k = this.hp / this.hpMax;
    if (this.phase !== 'shell' && this.phase !== 'intro' && this.taken > 330) { this.taken = 0; this.phase = 'shell'; this.pt = 2.8; Snd.play('squish', this, 2); G.flash('HE RETRACTED! EXPLOSIVES STILL HURT', 'bad'); }
    const waves = k < 0.36 ? 2 : k < 0.7 ? 1 : 0; if (waves > this.wave) { this.wave = waves; Snd.play('roar', this); G.say(waves === 1 ? '"BOYS! SHOW THE EXTERMINATOR THE DOOR."' : '"MY SHELL! DO YOU KNOW WHAT I PAID FOR THIS SHELL?"'); G.spawnWave('arena' + waves); }
    const dist = Math.hypot(p.x - this.x, p.z - this.z), creep = (s) => { if (dist > 5) { this.vx = fwdX(this.yaw) * s; this.vz = fwdZ(this.yaw) * s; this.move(dt); if (Math.random() < dt * 4) R.decal('fx_splat', this.x, this.y, this.z, 0, 1, 0, 1.6, this.sec); } };
    if (dist < 2.3 && this.phase !== 'shell') { p.hurt(26 * dt, this, 'crush'); p.vx += ((p.x - this.x) / dist) * 26 * dt; p.vz += ((p.z - this.z) / dist) * 26 * dt; }
    switch (this.phase) {
      case 'intro': this.face(p.x, p.z, dt, 2); if (this.pt <= 0) { this.phase = 'crawl'; this.pt = 1; } break;
      case 'crawl': this.face(p.x, p.z, dt, 1.7); creep(this.T.speed * (k < 0.4 ? 1.7 : 1.1)); if (this.pt <= 0) { if (Math.random() < (p.coverT > 2 || p.crouch ? 0.6 : 0.35)) { this.phase = 'mortar'; this.pt = 0.7; this.n = k < 0.5 ? 5 : 3; } else { this.phase = 'spin'; this.pt = 0.85; Snd.play('spin', this, 1.6); } } break;
      case 'spin': this.face(p.x, p.z, dt, 2.2); if (this.pt <= 0) { this.phase = 'gun'; this.pt = k < 0.5 ? 3.4 : 2.6; this.gap = 0; } break;
      case 'gun': { // tracks slower than you can run between cover
        const l = this.canSee ? p : this.last || p; this.face(l.x, l.z, dt, 0.85); this.gap -= dt; if (this.gap <= 0) { this.gap = 0.062; const s = (this.side = -(this.side || 1)), fx = fwdX(this.yaw), fz = fwdZ(this.yaw), x = this.x - fz * s + fx * 1.5, z = this.z + fx * s + fz * 1.5, y = this.y + 1.55, L = Math.hypot(l.x - x, l.z - z) || 1, ty = (this.canSee ? p.camY - 0.25 : p.y + 0.8) - y, dx = fx + rnd(-0.045, 0.045), dz = fz + rnd(-0.045, 0.045), dy = ty / L + rnd(-0.03, 0.03), n = Math.hypot(dx, dy, dz); fireBullet(x, y, z, dx / n, dy / n, dz / n, { dmg: this.T.dmg, src: 'enemy', pen: 0.5, color: [1, 0.8, 0.4], big: 1, sector: this.sec }); this.muzzleT = 0.05; FX.light(x, y, z, 5, [1, 0.7, 0.3], 0.05); Snd.play('tommy', this, 1.3); }
        if (this.pt <= 0) { this.phase = 'crawl'; this.pt = rnd(1.4, 2.4); } break;
      }
      case 'mortar': this.face(p.x, p.z, dt, 2); if (this.pt <= 0) { if (this.n-- > 0) { this.pt = 0.38; const T = clamp(dist / 11, 0.9, 1.6), tx = p.x + p.vx * T * 0.5 + rnd(-1.4, 1.4) - this.x, tz = p.z + p.vz * T * 0.5 + rnd(-1.4, 1.4) - this.z; G.projectiles.push(new Projectile('glob', this.x, this.y + 3, this.z, tx / T, 5.5 * T - 3 / T, tz / T, 'enemy', 55)); Snd.play('glob', this, 1.5); } else { this.phase = 'crawl'; this.pt = rnd(1.2, 2); } } break;
      case 'shell': if (this.pt <= 0) { this.phase = 'mortar'; this.pt = 0.4; this.n = 4; this.taken = 0; Snd.play('roar', this); } break;
    }
  }
  bossDeath(dt) {
    this.boomT = (this.boomT || 0) - dt; if (this.t < 3.4 && this.boomT <= 0) { this.boomT = 0.32; const x = this.x + rnd(-1.4, 1.4), z = this.z + rnd(-1.4, 1.4); FX.goo(x, this.y + rnd(0.5, 2.6), z, 18, 0, 0, this.sec); FX.light(x, this.y + 1.5, z, 8, [0.6, 1, 0.3], 0.3); Snd.play('gib', this); Snd.play('boom', this, 0.4); G.player.shake += 0.15; }
    if (this.t >= 3.4) { this.gone = true; FX.gibs(this.x, this.y + 1.6, this.z, this.sec, 40); Snd.play('bigboom', this); G.quake(1.2); G.onBossDead(); }
  }
  draw() {
    if (this.gibbed) return; const S = R.sheets[this.type], p = G.player, L = this.sec.lightCur, fl = this.flash > 0 ? 0.7 : 0; let f = 0, y = this.y, sc = 1;
    if (this.type === 'drone') { f = this.charge ? 2 : (G.time * 4) & 1; } else if (this.type === 'boss') { f = this.dead ? (this.t < 1.2 ? 5 : this.t < 2.4 ? 6 : 7) : this.phase === 'shell' ? 4 : this.muzzleT > 0 ? 3 : this.phase === 'spin' || this.phase === 'gun' ? 2 : this.phase === 'mortar' ? 5 : (G.time * 2.5) & 1; }
    else {
      if (this.type === 'bruiser') sc = 1.12;
      if (this.dead) f = Math.min(FR.dead, FR.die + ((this.t * 9) | 0));
      else { const s = this.state, mv = Math.hypot(this.vx, this.vz) > 0.4; f = s === 'pain' ? FR.pain : s === 'toss' ? FR.toss : s === 'melee' ? FR.kick : s === 'flip' ? FR.kick : s === 'hide' ? (this.t > 0.8 && ((G.time * 2) & 1) ? FR.reload : FR.hide) : this.muzzleT > 0 ? FR.fire : mv ? FR.walk + ((this.anim * 1.6) | 0) % 4 : s === 'peek' || s === 'windup' || s === 'react' ? FR.aim : FR.idle; }
    }
    S.add(this.x, y, this.z, f, spriteDir(this.yaw, p.camX, p.camZ, this.x, this.z), L, sc, fl);
    if (this.type !== 'boss' && !this.dead) { const gy = this.type === 'drone' ? G.world.fl(this.sec, this.x, this.z) : y; R.shadows.push([this.x, gy, this.z, this.r * 2.4]); }
  }
}
