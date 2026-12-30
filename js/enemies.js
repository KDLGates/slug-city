'use strict';
// ================================================================
// Enemy AI. Mobsters look for real cover by testing sight lines against
// the live world, so flipped tables count and shattered crates don't.
// ================================================================
const ETYPE = {
  goon: { hp: 50, speed: 3.9, r: 0.32, h: 1.72, dmg: 4.5, burst: [4, 7], rate: 0.105, spread: 0.052, score: 100, nade: 0.25 },
  enforcer: { hp: 100, speed: 4.2, r: 0.32, h: 1.72, dmg: 5.5, burst: [6, 9], rate: 0.092, spread: 0.042, score: 250, nade: 0.8 },
  bruiser: { hp: 260, speed: 2.7, r: 0.46, h: 1.85, dmg: 4.2, pellets: 8, spread: 0.095, score: 500 },
  drone: { hp: 46, speed: 4.4, r: 0.36, h: 0.8, dmg: 11, score: 150 },
  // swarms: one hit each, dangerous only if you stand still
  leech: { hp: 9, speed: 6.4, r: 0.2, h: 0.42, dmg: 5, score: 40 },
  // one patient shot down a visible laser; the beam locks just before he fires
  marksman: { hp: 52, speed: 4, r: 0.32, h: 1.72, dmg: 30, score: 200 },
  // bulletproof from the front until the shield breaks; kick it aside or get round him
  shellback: { hp: 130, shield: 170, speed: 2.7, r: 0.38, h: 1.75, dmg: 4.5, rate: 0.115, spread: 0.055, score: 350 },
  // a lit keg on legs. Shoot him near his friends, or punt him into them
  kegger: { hp: 40, speed: 5.3, r: 0.34, h: 1.72, dmg: 100, score: 150 },
  boss: { hp: 2300, speed: 1.5, r: 1.15, h: 3.1, dmg: 5.5, score: 10000, boss: true, name: 'DON ESCARGOT', eye: 2.6 },
};

class Enemy {
  constructor(type, x, z, o = {}) {
    const T = ETYPE[type];
    Object.assign(this, { type, T, x, z, r: T.r, h: T.h, hp: T.hp * [0.8, 1, 1.25][G.opts.difficulty] * (G.spoil ? G.spoil.tough : 1), yaw: 0, vx: 0, vz: 0, kx: 0, kz: 0, awake: false, dead: false, state: 'idle', t: 0, frame: 0, anim: rnd(4), path: null, pi: 0, seenT: 0, lostT: 99, suppress: 0, cool: rnd(0.5, 1.2), burst: 0, flash: 0, muzzleT: 0, cover: null, fails: 0, senseT: rnd(0.15), canSee: false, stuck: 0, group: null, flyY: 1.5, strafe: pick([-1, 1]), slow: 0, fear: 0, tellT: 0.8, hearT: 0, waits: 0, ...o });
    this.sec = G.world.find(x, z); this.y = o.y !== undefined ? o.y : G.world.fl(this.sec, x, z); this.hpMax = this.hp;
    this.home = { x, z, y: this.y }; this.last = null; this.shield = T.shield || 0; this.thrown = 0; this.aimT = 0; this.peeks = 0; this.dist = 99; const looks = G.level.looks; this.look = type === 'goon' ? looks[(hash2((x * 10) | 0, (z * 10) | 0, 5) * looks.length) | 0] : T.look || type;
    if (T.boss) Object.assign(this, { phase: 'intro', pt: 2.2, armorT: 0, taken: 0, wave: 0 });
  }
  get low() { return this.state === 'hide' || this.state === 'flip' || this.state === 'reload'; }
  get eyeY() { return this.type === 'leech' ? this.y + 0.35 : this.type === 'drone' ? this.y + 0.4 : this.y + (this.low ? 0.75 : this.T.eye || 1.5); }
  hitTest(ox, oy, oz, dx, dy, dz, max) {
    if (this.type === 'drone') { const cy = this.y + 0.42, tx = this.x - ox, ty = cy - oy, tz = this.z - oz, b = tx * dx + ty * dy + tz * dz, d2 = tx * tx + ty * ty + tz * tz - b * b; return b > 0 && b < max && d2 < 0.17 ? { t: b, zone: d2 < 0.02 ? 'head' : 'body' } : null; }
    if (this.type === 'leech') { const c = rayCyl(ox, oy, oz, dx, dy, dz, this.x, this.z, this.y, this.y + 0.55, 0.3, max); return c ? { t: c.t, zone: 'body' } : null; }
    const top = this.low ? this.y + 1.02 : this.y + this.h * (this.T.boss ? 1.12 : 1.04), c = rayCyl(ox, oy, oz, dx, dy, dz, this.x, this.z, this.y, top, this.r, max);
    if (!c) return null;
    if (this.type === 'boss') { if (this.phase === 'shell') return { t: c.t, zone: 'armor' }; const front = -(dx * fwdX(this.yaw) + dz * fwdZ(this.yaw)); return { t: c.t, zone: front < 0.15 ? 'armor' : c.y > this.y + 1.55 && c.miss < 0.75 ? 'head' : 'body' }; }
    if (this.type === 'richard') return { t: c.t, zone: c.y > this.y + 2.35 && c.miss < 0.6 ? 'head' : 'body' };
    if (this.T.tank && c.y > this.y + 0.75 && c.y < this.y + 1.5 && dx * fwdX(this.yaw) + dz * fwdZ(this.yaw) > 0.35) return { t: c.t, zone: 'tank' };
    if (this.shield > 0 && this.state !== 'pain' && this.state !== 'dazed' && c.y < this.y + 1.36 && -(dx * fwdX(this.yaw) + dz * fwdZ(this.yaw)) > 0.3) return { t: c.t, zone: 'shield' };
    const k = (top - c.y) / (this.low ? 1.02 : this.h);
    if (k < (this.low ? 0.36 : 0.23)) return c.miss < 0.21 * (this.r / 0.32) ? { t: c.t, zone: 'head' } : null; // shots past the ears miss
    return { t: c.t, zone: k > 0.66 && !this.low ? 'leg' : 'body' };
  }
  hurt(d, i = {}) {
    if (this.dead) return;
    if (this.T.boss && this.phase === 'intro') return;
    if (this.phase === 'stun') d *= 2.2;
    if (this.type === 'peeper') this.seenAt = G.time;
    if (i.zone === 'tank') { this.tankHp = (this.tankHp === undefined ? 44 : this.tankHp) - d; FX.burst('fx_spark', 5, this.x, this.y + 1.1, this.z, 4, { life: 0.4, sec: this.sec }); if (this.tankHp <= 0) { this.hp = 0; G.flash('PROPANE. ACCESSORY TO MURDER.', 'good'); return this.die({ ...i, blast: true, src: 'player' }, d); } }
    if (this.type === 'boss' && this.phase === 'shell' && !i.blast) d *= 0.4;
    if (this.shield > 0 && (i.zone === 'shield' || i.blast) && !i.exec) {
      this.shield -= d; this.alert();
      if (this.shield <= 0) { Snd.play('clang', this, 1.6); FX.burst(['fx_metal', 'fx_spark'], 22, this.x + fwdX(this.yaw) * 0.4, this.y + 0.9, this.z + fwdZ(this.yaw) * 0.4, 6, { size: 0.18, life: 1.2, sec: this.sec }); this.releaseToken(); this.burst = 0; this.state = 'pain'; this.t = 1.1; G.flash('SHIELD DOWN', 'good'); Rush.add(6); }
      if (i.zone === 'shield') return;
    }
    if (this.type === 'kegger' && i.weapon === 'boot' && !i.exec) { this.alert(true); this.state = 'punt'; this.t = 0.85; this.thrown = 0.85; this.kx = i.dx * 17; this.kz = i.dz * 17; Snd.play('clang', this); if (!G.flags.punt) { G.flags.punt = true; G.say('RETURN THE KEG FOR A DEPOSIT.'); } return; }
    if (i.src === 'friend') { bark(this, 'oi', 0.8); if (!G.flags.ff) { G.flags.ff = true; G.say('THEY ARE DOING MY JOB FOR ME.'); } }
    this.hp -= d; this.flash = i.src === 'player' ? 0.13 : 0.07; if (!this.awake) { if (i.src === 'player') { d *= 1.5; this.hp -= d / 3; } this.alert(false, i.src === 'player' ? { x: G.player.x + rnd(-2, 2), z: G.player.z + rnd(-2, 2), y: G.player.y } : undefined); }
    if (i.src === 'player' && !i.fire && !this.canSee) { this.last = { x: G.player.x + rnd(-2, 2), z: G.player.z + rnd(-2, 2), y: G.player.y }; this.lostT = Math.min(this.lostT, 1); }
    const heavy = i.stagger || d > 34;
    if (i.dx !== undefined && !this.T.boss) { const k = (i.knock || Math.min(5, d * 0.09)) * (this.type === 'bruiser' ? 0.35 : this.state === 'ram' ? 0 : 1); this.kx += i.dx * k; this.kz += i.dz * k; }
    if (this.hp <= 0) return this.die(i, d);
    if (i.weapon === 'boot') this.thrown = 0.5;
    if (!this.dazedOnce && this.hp < this.hpMax * 0.32 && !this.T.boss && !['drone', 'leech', 'kegger'].includes(this.type)) { // on the ropes: finish him
      this.dazedOnce = true; this.releaseToken(); this.burst = 0; this.aimT = 0; this.cover = null; this.path = null; this.state = 'dazed'; this.t = 2.8; Snd.play('pain', this); if (!G.flags.daze) { G.flags.daze = true; G.hint('HE IS DAZED. PRESS F UP CLOSE TO FINISH HIM'); } return;
    }
    if (this.T.boss) { this.taken += d; if (Math.random() < 0.12) Snd.play('pain', this); return; }
    this.slow = i.zone === 'leg' ? 0.9 : this.slow;
    if (this.state === 'dazed' || this.state === 'ram') return;
    const chance = i.fire && !i.stagger ? 0.04 : this.type === 'bruiser' || this.type === 'griller' ? (heavy ? 0.35 : 0) : heavy ? 1 : d / 60;
    if (Math.random() < chance && this.state !== 'pain') { Snd.play('pain', this); this.releaseToken(); this.state = 'pain'; this.t = heavy ? 0.55 : 0.26; this.burst = 0; }
  }
  die(i, d) {
    this.dead = true; this.t = 0; this.releaseToken(); this.cover = null; G.stats.kills++; const p = G.player; p.score += this.T.score;
    if (i.zone === 'head') { G.stats.heads++; p.score += 50; }
    const gib = !this.T.boss && ((i.blast && this.hp < -15) || (i.weapon === 'shotgun' && i.dist < 3.2 && this.hp < -20) || i.exec || ['drone', 'leech', 'kegger'].includes(this.type) || (this.T.tank && i.blast));
    if (this.type === 'leech') { this.gibbed = true; FX.goo(this.x, this.y + 0.2, this.z, 9, i.dx || 0, i.dz || 0, this.sec); Snd.play('squish', this); }
    else if (gib) { this.gibbed = true; if (this.type === 'drone') FX.gibs(this.x, this.y + this.h * 0.5, this.z, this.sec, 6); else Gore.burst(this, i, i.exec || i.grind ? 1.4 : 1); } else { Snd.play(i.zone === 'head' ? 'head' : 'death', this); if (i.zone === 'head' && !this.T.boss) Gore.headPop(this, i); else Gore.paint(this.x, this.y + 1, this.z, this.sec, 2, 2.4); }
    if (this.T.tank && i.blast) FX.after(0.05, () => FX.explode(this.x, this.y + 0.9, this.z, 4.4, 120, { src: 'player' }));
    if (this.type === 'kegger') { const mine = i.src === 'self' ? 'enemy' : 'player'; FX.after(0.06, () => FX.explode(this.x, this.y + 0.8, this.z, 4.7, this.T.dmg * (mine === 'player' ? 1.5 : 1), { src: mine })); }
    if (i.exec) FX.light(this.x, this.y + 1, this.z, 6, [0.8, 1.2, 0.5], 0.25);
    if (i.src !== 'self') Snd.play('uikill'); G.onKill(this, i);
    if (this.type === 'goon' || this.type === 'enforcer') { const r = Math.random(), t = p.arms.own.smg && r < 0.45 ? 'drum' : r < 0.62 ? 'bullets' : r < 0.74 ? 'snack' : null; if (t) spawnPickup(t, this.x, this.z, this.y); }
    if (this.type === 'bruiser' || this.type === 'bellhop') spawnPickup('shells', this.x, this.z, this.y);
    if (this.type === 'griller') spawnPickup(p.arms.own.burner ? 'fuel' : 'drum', this.x, this.z, this.y);
    if (this.type === 'sudser' && Math.random() < 0.6) spawnPickup('soda', this.x, this.z, this.y);
    if (this.type === 'masseur') spawnPickup('medkit', this.x, this.z, this.y);
    if (this.type === 'peeper' && Math.random() < 0.5) spawnPickup('bullets', this.x, this.z, this.y);
    if (this.type === 'enforcer' && Math.random() < 0.6) spawnPickup('grenades', this.x + 0.3, this.z, this.y);
  }
  // the plate under him is about to light
  offPlate(dt) { const l = this.sec.loops[0], e = [[this.x - l[0][0], -1, 0], [l[2][0] - this.x, 1, 0], [this.z - l[0][1], 0, -1], [l[2][1] - this.z, 0, 1]].sort((a, b) => a[0] - b[0])[0], W = G.world; this.releaseToken(); this.burst = 0; this.path = null; this.face(this.x + e[1], this.z + e[2], dt, 14); W.slide(this, e[1] * this.T.speed * 1.25 * dt, e[2] * this.T.speed * 1.25 * dt); this.vx = e[1] * 3; this.vz = e[2] * 3; this.anim += dt * 7; return true; }
  follow(dt, k = 1) {
    if (!this.path || this.pi >= this.path.length) { this.path = null; return true; }
    if (((this.doorT = (this.doorT || 0) - dt) <= 0)) { this.doorT = 0.12; const n = this.path[this.pi]; for (const D of G.doors) if (!D.open && !D.locked && !D.hidden && Math.hypot(clamp(this.x, D.x0, D.x1) - this.x, clamp(this.z, D.z0, D.z1) - this.z) < 1.3 && ((D.x - this.x) * (n.x - this.x) + (D.z - this.z) * (n.z - this.z) > 0)) D.use(true); }
    if (this.sec.push) k = Math.max(k, 1.3); // nobody strolls on a moving belt
    const q = this.path[this.pi], dx = q.x - this.x, dz = q.z - this.z, d = Math.hypot(dx, dz), sp = this.T.speed * k * (this.slow > 0 ? 0.55 : 1);
    if (q.hop && this.pi) { this.hop = { t: 0, dur: 0.34 + Math.abs(q.y - this.y) * 0.09, x: this.x, y: this.y, z: this.z, to: q, top: Math.max(this.y, q.y, Math.min(this.y + 1.3, this.hopTop(q))) + 0.15 }; this.pi++; return false; }
    if (d < 0.28) { this.pi++; if (this.pi >= this.path.length) { this.path = null; return true; } return false; }
    const ox = this.x, oz = this.z; this.vx = (dx / d) * sp; this.vz = (dz / d) * sp; this.move(dt); this.face(this.x + dx, this.z + dz, dt, 10);
    if (Math.hypot(this.x - ox, this.z - oz) < sp * dt * 0.3) { this.stuck += dt; if (this.stuck > 0.35) { for (const D of G.doors) if (!D.open && !D.locked && Math.hypot(clamp(this.x, D.x0, D.x1) - this.x, clamp(this.z, D.z0, D.z1) - this.z) < 1.2) D.use(true); } if (this.stuck > 0.6) { // wedged: clamber to the next spot, or think again
      this.stuck = 0; if (!this.T.boss && this.type !== 'drone' && d < 2 && !q.hop && G.world.fits(q.x, q.z, q.y, this.r, 1.6) && !G.enemies.some((e) => e !== this && !e.dead && Math.hypot(e.x - q.x, e.z - q.z) < this.r + e.r)) { this.hop = { t: 0, dur: 0.4, x: this.x, y: this.y, z: this.z, to: q, top: Math.max(this.y, q.y) + 0.25 }; this.pi++; return false; }
      this.path = null; return true; } } else this.stuck = Math.max(0, this.stuck - dt);
    return false;
  }
  // highest thing between here and the landing spot
  hopTop(q) { const N = G.nav, n = Math.ceil(Math.hypot(q.x - this.x, q.z - this.z) / 0.25); let t = -99; for (let i = 0; i <= n; i++) { const k = N.idx(lerp(this.x, q.x, i / n), lerp(this.z, q.z, i / n), this.y); if (k >= 0 && N.top[k] < 90) t = Math.max(t, N.top[k]); } return t; }
  hopping(dt) {
    const h = this.hop, q = h.to; h.t += dt / h.dur; const k = Math.min(1, h.t); this.x = lerp(h.x, q.x, k); this.z = lerp(h.z, q.z, k); this.y = k < 0.5 ? lerp(h.y, h.top, Math.sin(k * Math.PI)) : lerp(q.y, h.top, Math.sin(k * Math.PI)); this.sec = G.world.find(this.x, this.z, this.sec) || this.sec; this.face(q.x, q.z, dt, 12); if (k >= 1) { this.hop = null; this.y = q.y; Snd.play('land', this, 0.6); }
  }
  // somewhere nobody sane would walk
  deadly(s) { return !!s && (s.drown || s.grind || ((s.hurt || s.warn) && s !== this.sec)); }
  // close enough to grab, even if you are standing on the furniture
  reach(p, r) { const dy = p.y - this.y; return Math.hypot(p.x - this.x, p.z - this.z) < r + (dy > 0.6 ? 0.65 : 0) && dy > -1.2 && dy < 1.75 && this.clear(p); }
  // a blow gets over anything below the chest, not through a wall or a bookshelf (docs/SPEC-COVER.md)
  clear(p) { return G.world.shield(this.x, this.y + 1.3, this.z, p.x, p.y + 1.2, p.z, this.sec) > 0; }
  // where a muzzle or a throw at (x, z) really starts: pulled back to this side of anything in the way
  inFront(x, y, z) {
    const dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz) || 1e-6, h = G.world.ray(this.x, y, this.z, dx / d, 0, dz / d, d, { see: true, sector: this.sec }), k = h.t < d ? Math.max(0, h.t - 0.05) / d : 1;
    return [this.x + dx * k, this.z + dz * k];
  }
  tug(p) { if (p.y - this.y < 0.6) return; const d = Math.hypot(this.x - p.x, this.z - p.z) || 1; p.vx = ((this.x - p.x) / d) * 7; p.vz = ((this.z - p.z) / d) * 7; p.vy = 2.5; p.ground = false; p.leaveCover(); if (!G.flags.tug) { G.flags.tug = true; G.say('HANDS OFF THE UNIFORM.'); } }
  move(dt) {
    for (const e of G.enemies) if (e !== this && !e.dead) { const dx = this.x - e.x, dz = this.z - e.z, m = this.r + e.r + 0.1, d = Math.hypot(dx, dz); if (d < m && d > 0.01) { this.vx += (dx / d) * (m - d) * 6; this.vz += (dz / d) * (m - d) * 6; } }
    const v0 = Math.hypot(this.vx, this.vz); if (v0 > 0.1) { const W = G.world, s = W.find(this.x + (this.vx / v0) * 0.55, this.z + (this.vz / v0) * 0.55, this.sec); if (this.deadly(s)) { // skirt it, if there is a way round; otherwise stop
      const x = this.vx, z = this.vz; this.balk = G.time; this.vx = this.vz = 0; for (const a of [0.7, -0.7, 1.4, -1.4]) { const c = Math.cos(a), k = Math.sin(a), X = x * c - z * k, Z = x * k + z * c; if (!this.deadly(W.find(this.x + (X / v0) * 0.55, this.z + (Z / v0) * 0.55, this.sec))) { this.vx = X; this.vz = Z; break; } } } }
    const bump = G.world.slide(this, (this.vx + this.kx) * dt, (this.vz + this.kz) * dt);
    if (this.thrown > 0) { // a kicked body is a projectile
      this.thrown -= dt; const v = Math.hypot(this.kx, this.kz);
      if (v > 4.5) {
        const other = G.enemies.find((e) => e !== this && !e.dead && !e.T.boss && Math.abs(e.y - this.y) < 1 && Math.hypot(e.x - this.x, e.z - this.z) < this.r + e.r + 0.25);
        if (bump || other) {
          this.thrown = 0; const dx = this.kx / v, dz = this.kz / v; this.kx *= -0.25; this.kz *= -0.25; Snd.play('slam', this); FX.burst('fx_dust', 6, this.x, this.y + 0.9, this.z, 2, { size: 0.25, g: 0, life: 0.5, sec: this.sec }); G.player.shake += 0.12;
          if (other) other.hurt(34, { dx, dz, src: 'player', stagger: true, knock: 9 });
          if (this.type === 'kegger') { this.hp = 0; this.die({ src: 'player', blast: true }, 99); return; }
          this.hurt(40, { dx: -dx, dz: -dz, knock: 0, src: 'player', stagger: true }); if (this.dead) return;
        }
      }
    }
    const f = Math.exp((this.thrown > 0 ? -2.6 : -7) * dt); this.kx *= f; this.kz *= f; this.anim += Math.hypot(this.vx, this.vz) * dt * 1.7;
  }
  face(x, z, dt, k = 8) { this.yaw += clamp(angDiff(yawTo(x - this.x, z - this.z), this.yaw), -k * dt, k * dt); }

  // ---- cover ------------------------------------------------------------------
  findCover(flank) {
    if (G.aiBudget <= 0) return false; G.aiBudget--;
    const W = G.world, N = G.nav, p = this.mark(), ex = p.camX, ez = p.camZ, ey = p.y + 1.5, pd0 = Math.hypot(this.x - ex, this.z - ez), want = flank === 'push' ? Math.max(5, pd0 - 5) : flank ? 9 : 9.5; let best = null, bs = -1e9;
    // a table begging to be flipped?
    if (this.type === 'goon' || this.type === 'enforcer') for (const t of W.props) if (t.type === 'table' && t.alive && !t.flipped && !t.claim) {
      const d = Math.hypot(t.x - this.x, t.z - this.z), pd = Math.hypot(t.x - ex, t.z - ez); if (d > 5.5 || pd < 4.5 || Math.abs(t.y - this.y) > 0.5) continue;
      const ax = (t.x - ex) / pd, az = (t.z - ez) / pd, X = Math.abs(ax) > Math.abs(az), sx = X ? Math.sign(ax) : 0, sz = X ? 0 : Math.sign(az), off = (X ? (t.r & 1 ? 0.5 : 0.8) : t.r & 1 ? 0.8 : 0.5) + 0.5, k = N.idx(t.x + sx * off, t.z + sz * off, this.y);
      if (k >= 0 && N.ok[k]) { best = { x: N.cx(k), z: N.cz(k), y: N.y[k], kind: 'up', table: t, ux: sx, uz: sz }; bs = 3.4 - d * 0.3; }
    }
    const fy = p.yaw;
    for (let i = 0; i < 64; i++) {
      const a = rnd(TAU), rr = Math.sqrt(Math.random()) * (flank ? 13 : 9) + (flank ? 1.5 : 0), k = N.idx(this.x + Math.cos(a) * rr, this.z + Math.sin(a) * rr, this.y); if (k < 0 || !N.ok[k] || N.sec[k].hurt || N.sec[k].hot) continue;
      const x = N.cx(k), z = N.cz(k), y = N.y[k], pd = Math.hypot(x - ex, z - ez); if (pd < 4 || pd > 24 || Math.abs(y - this.y) > 2) continue;
      if (G.enemies.some((e) => e !== this && !e.dead && e.cover && Math.hypot(e.cover.x - x, e.cover.z - z) < 1.3)) continue;
      if (W.los(x, y + 0.6, z, ex, ey, ez, N.sec[k])) continue; // not protected
      let c = null;
      if (W.los(x, y + 1.5, z, ex, ey, ez, N.sec[k])) c = { x, z, y, kind: 'up' };
      else for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = N.idx(x + ox, z + oz, y); if (q >= 0 && N.ok[q] && Math.abs(N.y[q] - y) < 0.3 && W.los(x + ox * 0.9, y + 1.45, z + oz * 0.9, ex, ey, ez, N.sec[q])) { c = { x, z, y, kind: 'side', px: x + ox * 0.9, pz: z + oz * 0.9 }; break; } }
      if (!c) continue;
      let s = (c.kind === 'up' ? 3 : 2.2) - rr * (flank ? 0.14 : 0.3) - Math.abs(pd - want) * (flank === 'push' ? 0.32 : 0.2) + rnd(0.9);
      if (flank && flank !== 'push') s += Math.min(1.6, Math.abs(angDiff(yawTo(x - ex, z - ez), fy))) * 2;
      if (s > bs) { bs = s; best = c; }
    }
    if (!best || !this.goto(best.x, best.z, best.y)) return false;
    if (this.cover && this.cover.table) this.cover.table.claim = null; if (best.table) best.table.claim = this;
    this.cover = best; this.state = 'run'; this.peeks = 0; return true;
  }
  decide() {
    this.releaseToken(); this.burst = 0; this.waits = 0; const p = this.mark(); if (this.nerve()) return;
    const own = { bruiser: 'chase', leech: 'swarm', kegger: 'bomb', shellback: 'press', marksman: 'snipe' }[this.type] || this.T.own; if (own) { this.state = own; this.path = null; this.rep = 0; return; }
    if (this.canSee && this.reach(p, 1.7)) { this.state = 'melee'; this.t = 0.45; this.did = false; return; }
    if (G.aiBudget <= 0 && this.fails < 5) { this.state = 'react'; this.t = 0.05; return; } // someone else is thinking this tick
    // somebody keeps you busy, somebody goes round, somebody gets closer
    const mates = this.pals().filter((e) => e.T.rate), going = mates.some((e) => e.role === 'flank' && e.state === 'run'), r = Math.random();
    const plan = this.fails > 1 || (p.coverT > 3.5 && r < 0.55) || (mates.length && !going && r < 0.5) ? 'flank' : r > (this.dist > 13 ? 0.35 : 0.68) ? 'push' : null; this.role = plan || 'pin';
    if (this.fails < 5 && this.findCover(plan)) { bark(this, this.role, 0.22); return; }
    this.state = 'advance'; this.t = rnd(1.2, 2.4); if (this.last) this.goto(this.last.x, this.last.z, this.last.y);
  }
  tossNade() {
    const p = this.mark(), d = Math.hypot(p.x - this.x, p.z - this.z); if (G.nadeCool > 0 || d < 6 || d > 19 || Math.random() > this.T.nade) return false;
    const h = G.world.ray(this.x, this.y + 1.6, this.z, 0, 1, 0, 3, { sector: this.sec }); if (h.t < 1) return false;
    G.nadeCool = [13, 9, 6][G.opts.difficulty]; this.state = 'toss'; this.t = 0.75; this.did = false; Snd.play('alert', this); return true;
  }
  shoot(k = 1) {
    const p = G.player, my = this.y + 1.3, [mx, mz] = this.inFront(this.x + fwdX(this.yaw) * 0.55, my, this.z + fwdZ(this.yaw) * 0.55); let tx = p.camX, ty = p.camY - 0.16, tz = p.camZ;
    if (this.lostT > 0.4 && this.last) { tx = this.last.x; tz = this.last.z; ty = p.y + 0.95; } // hose down where you were
    const dx = tx - mx, dy = ty - my, dz = tz - mz, L = Math.hypot(dx, dy, dz) || 1, sp = this.T.spread * k * [1.45, 1, 0.75][G.opts.difficulty] * (p.sprinting ? 1.4 : 1) * (p.slideT > 0 ? 1.8 : 1) * (p.braced ? 1.4 : 1); // a peeking head is a small target
    const v = [dx / L + rnd(-sp, sp), dy / L + rnd(-sp, sp) * 0.8, dz / L + rnd(-sp, sp)], n = Math.hypot(...v);
    fireBullet(mx, my, mz, v[0] / n, v[1] / n, v[2] / n, { dmg: this.T.dmg, src: 'enemy', by: this, pen: 0.4, color: [1, 0.7, 0.35], sector: this.sec, trace: this.T.pellets ? Math.random() < 0.6 : true });
  }
  muzzle(snd) { this.muzzleT = 0.06; G.cue(this); FX.light(this.x + fwdX(this.yaw) * 0.7, this.y + 1.35, this.z + fwdZ(this.yaw) * 0.7, 4.5, [1, 0.7, 0.3], 0.06); Snd.play(snd, this); }

  update(dt) {
    if (this.burn > 0 && !this.dead) this.burning(dt);
    this.flash -= dt; this.muzzleT -= dt; this.slow -= dt; this.suppress = Math.max(0, this.suppress - dt * 0.45);
    if (this.dead) { this.t += dt; Gore.spurt(this, dt); if (this.T.boss && !this.gone) this.bossDeath(dt); else if (!this.gibbed && (this.kx || this.kz)) { G.world.slide(this, this.kx * dt, this.kz * dt); this.kx = damp(this.kx, 0, 6, dt); this.kz = damp(this.kz, 0, 6, dt); } return; }
    this.sense(dt); if (this.hop) return this.hopping(dt); const p = this.mark(), g = G.world.ground(this.x, this.z, this.y, this.r, this.sec);
    if (this.type !== 'drone') this.y = this.y > g.y + 0.05 ? Math.max(g.y, this.y - 9 * dt) : g.y;
    if (!this.awake) { this.idle(dt); return; }
    if (this.T.boss) return this[this.type](dt);
    // he has lost you
    if (!this.canSee && this.lostT > (this.T.rate ? 5 : 3.5) && ENGAGED.has(this.state) && !this.post) { this.releaseToken(); this.burst = this.aimT = 0; this.cover = this.leads = this.path = null; this.state = 'search'; } else if (this.post && this.lostT > 22) return this.giveUp();
    // he knows where you are and there is no way through: watch the door instead of the wall
    else if (!this.canSee && !this.path && this.noway > G.time && !this.post && WALKS.has(this.state)) this.guard();
    if (this.out && !['pain', 'dazed', 'punt'].includes(this.state)) this.state = 'enter'; // whatever else he had in mind, the doorway comes first
    if (this.type === 'drone') { if (!['search', 'guard', 'enter'].includes(this.state)) return this.drone(dt); this.y = damp(this.y, G.world.fl(this.sec, this.x, this.z) + 1.5, 3, dt); }
    if (this.sec.push) G.world.slide(this, this.sec.push[0] * dt, this.sec.push[1] * dt);
    if (this.sec.grind) { this.hp = 0; return this.die({ src: 'player', blast: true, exec: true, grind: true }, 99); }
    if (this.sec.drown) return this.drown();
    if ((this.sec.warn || (this.sec.hot && this.sec.hurt)) && this.offPlate(dt)) return;
    this.t -= dt; this.vx = this.vz = 0; this.cool -= dt;
    switch (this.state) {
      case 'react': this.face(p.x, p.z, dt, 9); if (this.t <= 0) { if (this.yell) this.shout(); this.decide(); } break;
      case 'pain': this.move(dt); if (!this.dead && this.t <= 0) this.decide(); break;
      case 'dazed': this.move(dt); if (this.dead) break; this.yaw += Math.sin(G.time * 7) * dt * 1.5; if (this.t <= 0) { this.hp = Math.max(this.hp, this.hpMax * 0.4); this.decide(); } break;
      case 'swarm': {
        const dx = p.x - this.x, dz = p.z - this.z, d = (this.dist = Math.hypot(dx, dz)), wob = Math.sin(G.time * 5 + this.home.x * 9) * 0.55;
        this.rep -= dt;
        if (this.canSee && Math.abs(p.y - this.y) < 0.7 && !(this.round > G.time)) { this.path = null; const x0 = this.x, z0 = this.z, c = Math.cos(wob), s = Math.sin(wob), sp = this.T.speed * (d < 2 ? 0.8 : 1); this.vx = ((dx * c - dz * s) / (d || 1)) * sp; this.vz = ((dx * s + dz * c) / (d || 1)) * sp; this.face(p.x, p.z, dt, 14); if (d < 0.85) this.vx = this.vz = 0; this.move(dt); if (d > 1.2) this.bumped(dt, x0, z0, sp); }
        else { if (this.rep <= 0) { this.rep = 0.7 + rnd(0.5); if (!this.goto(p.x, p.z)) this.path = null; } if (this.path) this.follow(dt, 1); }
        if (this.reach(p, 1.05) && this.cool <= 0 && !p.vault) { this.cool = rnd(0.8, 1.2); p.hurt(this.T.dmg, this, 'bite'); Snd.play('squish', this); }
        break;
      }
      case 'bomb': {
        const d = (this.dist = Math.hypot(p.x - this.x, p.z - this.z)); this.beep = (this.beep || 0) - dt; if (this.beep <= 0) { this.beep = clamp(d * 0.045, 0.1, 0.5); Snd.play('fuse', this); }
        if (Math.random() < dt * 30) FX.part({ tex: 'fx_spark', x: this.x + fwdX(this.yaw) * 0.3, y: this.y + 1.5, z: this.z + fwdZ(this.yaw) * 0.3, vx: rnd(-1, 1), vy: rnd(1, 2.5), vz: rnd(-1, 1), g: 6, life: 0.4, size: 0.06, sec: this.sec });
        if (d < 1.9 && this.canSee) { this.state = 'fuse'; this.t = 0.6; Snd.play('alert', this); break; }
        this.rep -= dt; if (this.rep <= 0) { this.rep = 0.45 + rnd(0.25); if (!this.goto(p.x, p.z)) this.path = null; }
        if (this.path) this.follow(dt, this.slow > 0 ? 0.7 : 1); else if (this.canSee) this.close(p, dt); break;
      }
      case 'fuse': this.face(p.x, p.z, dt, 9); this.move(dt); if (!this.dead && this.t <= 0) { this.hp = 0; this.die({ src: 'self', blast: true }, 99); } break;
      case 'punt': this.move(dt); if (!this.dead && this.t <= 0) { this.hp = 0; this.die({ src: 'player', blast: true }, 99); } break;
      case 'press': { // turns slowly, so the way in is round the side
        const d = (this.dist = Math.hypot(p.x - this.x, p.z - this.z)), l = this.canSee ? p : this.last || p; this.face(l.x, l.z, dt, this.shield > 0 ? 1.9 : 5);
        if (d < 1.9 && this.canSee) { this.releaseToken(); this.burst = 0; this.state = 'bash'; this.t = 0.42; this.did = false; break; }
        if (this.burst > 0) { this.gap -= dt; if (this.gap <= 0) { this.gap = this.T.rate; this.burst--; this.shoot(1); this.muzzle('tommy'); if (!this.burst) { this.releaseToken(); this.cool = rnd(1.1, 1.8); } } break; }
        if (this.canSee && d < 15 && this.cool <= 0 && Math.abs(angDiff(yawTo(p.x - this.x, p.z - this.z), this.yaw)) < 0.3 && this.takeToken()) { this.burst = 7; this.gap = 0.3; break; }
        this.rep -= dt; if (this.rep <= 0) { this.rep = 0.8 + rnd(0.3); if (!this.goto(l.x, l.z, l.y)) this.path = null; }
        if (this.path && (d > 2.6 || !this.canSee)) { const y = this.yaw; this.follow(dt, this.shield > 0 ? 1 : 1.5); if (this.canSee) this.yaw = y; } break;
      }
      case 'bash': this.face(p.x, p.z, dt, 4); if (this.t < 0.16 && !this.did) { this.did = true; Snd.play('kick', this); if (this.reach(p, 2.1)) { p.hurt(14, this, 'melee'); Snd.play('shield', this); p.leaveCover(); p.vx += fwdX(this.yaw) * 10; p.vz += fwdZ(this.yaw) * 10; } } if (this.t <= 0) { this.state = 'press'; this.cool = 0.5; } break;
      case 'snipe': {
        this.dist = Math.hypot(p.x - this.x, p.z - this.z); const A = this.aim || (this.aim = { x: p.camX, y: p.camY, z: p.camZ });
        if (this.canSee && this.cool <= 0) {
          if (this.aimT === 0) { A.x = p.camX + rnd(-1.5, 1.5); A.y = p.camY - 0.4; A.z = p.camZ + rnd(-1.5, 1.5); Snd.play('laser', this); } this.aimT += dt; const lock = this.aimT > 1.35;
          if (!lock) { const k = 1 - Math.exp(-5.5 * dt); A.x += (p.camX - A.x) * k; A.y += (p.camY - 0.12 - A.y) * k; A.z += (p.camZ - A.z) * k; } else if (!this.locked) { this.locked = true; Snd.play('lock'); }
          this.face(A.x, A.z, 1, 20); const oy = this.y + 1.4, [ox, oz] = this.inFront(this.x + fwdX(this.yaw) * 0.6, oy, this.z + fwdZ(this.yaw) * 0.6), dx = A.x - ox, dy = A.y - oy, dz = A.z - oz, L = Math.hypot(dx, dy, dz) || 1, h = G.world.ray(ox, oy, oz, dx / L, dy / L, dz / L, 60, { sector: this.sec, see: true });
          if (!lock || (G.time * 24) & 1) FX.tracers.push({ a: [ox, oy, oz], b: [h.x, h.y, h.z], c: lock ? [1, 0.75, 0.6] : [1, 0.1, 0.08], t: dt + 0.002 });
          if (this.aimT > 1.68) { fireBullet(ox, oy, oz, dx / L, dy / L, dz / L, { dmg: this.T.dmg, src: 'enemy', pen: 0.6, color: [1, 0.9, 0.7], sector: this.sec }); this.muzzle('shotgun'); this.aimT = 0; this.locked = false; this.cool = rnd(1.3, 2); if (!this.post && ++this.peeks > 1) { this.peeks = 0; if (this.findCover(true)) { this.cover = null; this.state = 'reloc'; } } }
        } else { this.locked = false; this.aimT = 0; const l = this.last || p; this.face(l.x, l.z, dt, 4); if (!this.post && this.lostT > 4) { this.rep -= dt; if (this.rep <= 0) { this.rep = 1.5; if (!this.goto(p.x, p.z)) this.path = null; } if (this.path) this.follow(dt, 0.7); } }
        break;
      }
      case 'reloc': if (this.follow(dt, 1.2)) { this.state = 'snipe'; this.cool = 0.4; } break;
      case 'run': {
        // run and gun when caught in the open
        if (this.canSee && this.cool <= 0 && this.dist < 13 && this.takeToken()) { this.burst = 3; this.cool = 1.6; this.gap = 0; }
        if (this.burst > 0) { this.gap -= dt; if (this.gap <= 0) { this.gap = this.T.rate; this.burst--; const y = this.yaw; this.face(p.x, p.z, 1, 9); this.shoot(2.1); this.muzzle('tommy'); this.yaw = y; if (!this.burst) this.releaseToken(); } }
        if (this.dist < 1.5 && this.canSee) { this.decide(); break; }
        if (this.follow(dt, 1.1)) { this.burst = 0; this.releaseToken(); const c = this.cover; if (!c || Math.hypot(this.x - c.x, this.z - c.z) > 1) { this.fails++; this.state = 'react'; this.t = 0.2; break; } if (c.table && !c.table.flipped && c.table.alive) { this.state = 'flip'; this.t = 0.4; } else { this.state = 'hide'; this.t = rnd(0.15, 0.6); } this.exposed = 0; } break;
      }
      case 'flip': if (this.cover.table) this.face(this.cover.table.x, this.cover.table.z, dt, 12); if (this.t <= 0) { this.cover.table.flip(this.cover.ux, this.cover.uz); this.state = 'hide'; this.t = rnd(0.3, 0.7); } break;
      case 'hide': {
        const l = this.last || p; this.face(l.x, l.z, dt, 6); this.move(dt);
        // compromised? get out
        if (this.canSee) this.exposed = (this.exposed || 0) + dt; else this.exposed = 0; if (this.exposed > 0.45 && this.t < 1.2) { this.fails = 0; this.decide(); break; }
        if (this.suppress > 0.6) this.t = Math.max(this.t, 0.35);
        if (this.t > 0) break;
        if (this.peeks > (this.role === 'pin' ? 1 : 0) || this.waits > 1 || (this.cover && this.cover.table && !this.cover.table.alive)) { this.fails = this.lostT > 3 ? 2 : 0; this.decide(); break; }
        if (p.coverT > 3.2 && this.lostT > 1.2 && this.tossNade()) break;
        if (this.takeToken()) { this.state = 'peek'; this.t = 0.34 + rnd(0.15); this.peeks++; this.burst = 0; this.shotsLeft = (rnd(...this.T.burst) | 0) + 1; this.first = 2; } else { this.t = 0.35; this.waits++; } break;
      }
      case 'peek': {
        const c = this.cover; if (c && c.kind === 'side') { const dx = c.px - this.x, dz = c.pz - this.z, d = Math.hypot(dx, dz); if (d > 0.08) { this.vx = (dx / d) * 3.2; this.vz = (dz / d) * 3.2; this.move(dt); } }
        else { // shuffle while you shoot: nobody stands in the open like a lamp post
          const sx = fwdZ(this.yaw), sz = -fwdX(this.yaw); if (c ? Math.hypot(this.x - c.x, this.z - c.z) > 0.65 && ((this.x - c.x) * sx + (this.z - c.z) * sz) * this.strafe > 0 : Math.random() < dt * 1.3 || this.balk > G.time - 0.1) { this.strafe *= -1; this.balk = 0; } const s = this.strafe * (c ? 1.2 : 2.3); this.vx = sx * s; this.vz = sz * s; this.move(dt); if (this.dead) break;
        }
        const l = this.canSee ? p : this.last || p; this.face(l.x, l.z, dt, 9);
        if (this.suppress > 1.3 && Math.random() < dt * 5) { this.retreat(); break; }
        if (this.t > 0) break;
        if (!this.canSee && this.lostT > 4.5) { this.fails++; this.retreat(); break; }
        if (this.canSee && this.shotsLeft > 0 && !this.clearShot(p)) { this.t = 0.12; this.jam = (this.jam || 0) + 0.12; bark(this, 'move', 0.3); if (this.jam > 0.7) { this.jam = 0; this.cover = null; this.retreat(); } break; }
        if (this.shotsLeft-- > 0) { this.t = this.T.rate; this.shoot(this.first-- > 0 ? 2.4 : 1); this.muzzle('tommy'); } else this.retreat(); break;
      }
      case 'back': { const c = this.cover; if (!c) { this.decide(); break; } const dx = c.x - this.x, dz = c.z - this.z, d = Math.hypot(dx, dz); if (d > 0.12 && this.t > 0) { this.vx = (dx / d) * 3.6; this.vz = (dz / d) * 3.6; this.move(dt); } else { this.state = 'hide'; this.t = rnd(0.3, 0.95) + this.suppress * 0.6; } break; }
      case 'advance': {
        if (this.canSee && this.dist < 15 && this.takeToken()) { this.state = 'peek'; this.cover = null; this.t = 0.3; this.shotsLeft = (rnd(...this.T.burst) | 0) + 1; this.first = 2; this.peeks = 0; break; }
        if (this.follow(dt, 0.85)) this.t = Math.min(this.t, 0.3); if (this.t <= 0) { this.fails = Math.max(0, this.fails - 2); if (this.lostT > 9 && this.dist > 3) { if (!this.goto(p.x, p.z)) { this.t = 1; this.face(p.x, p.z, dt); } else this.t = 2.5; } else this.decide(); } break;
      }
      case 'toss': this.face(p.x, p.z, dt, 9); if (this.t < 0.35 && !this.did) { this.did = true; const l = this.last || p, dx = l.x - this.x, dz = l.z - this.z, d = Math.hypot(dx, dz), T = clamp(d / 11, 0.6, 1.3); G.projectiles.push(new Projectile('nade', ...(([mx, mz]) => [mx, this.y + 1.7, mz])(this.inFront(this.x + fwdX(this.yaw) * 0.4, this.y + 1.7, this.z + fwdZ(this.yaw) * 0.4)), (dx / T) * 0.92, 7.5 * T - 0.9 / T, (dz / T) * 0.92, 'enemy', 85, T + 1.7)); G.flash('GRENADE! [F] KICKS IT BACK', 'bad'); } if (this.t <= 0) { this.state = 'hide'; this.t = 1; } break;
      case 'melee': this.face(p.x, p.z, dt, 12); if (this.t < 0.2 && !this.did) { this.did = true; Snd.play('kick', this); if (this.reach(p, 1.9)) { p.hurt(this.type === 'bruiser' ? 24 : 12, this, 'melee'); Snd.play('kickhit', this); p.vx += fwdX(this.yaw) * 7; p.vz += fwdZ(this.yaw) * 7; p.leaveCover(); this.tug(p); } } if (this.t <= 0) { this.fails = 0; this.decide(); if (this.state === 'melee') this.t = 0.8; } break;
      case 'chase': {
        if (this.dist < 1.8 && this.canSee) { this.state = 'melee'; this.t = 0.5; this.did = false; break; }
        if (this.canSee && this.dist < 9.5 && this.cool <= 0) { this.state = 'windup'; this.t = 0.5; break; }
        this.rep = (this.rep || 0) - dt; if (this.rep <= 0) { this.rep = 0.6 + rnd(0.3); const l = this.lostT < 3 ? p : this.last || p; if (!this.goto(l.x, l.z, l.y)) this.path = null; if (this.lostT > 7) this.last = { x: p.x, z: p.z }; }
        if (this.dist > 3.2 || !this.canSee) this.follow(dt, this.hp < this.hpMax * 0.4 ? 1.45 : 1); else this.face(p.x, p.z, dt); break;
      }
      case 'windup': this.face(p.x, p.z, dt, 5); if (this.t <= 0) { for (let i = 0; i < this.T.pellets; i++) this.shoot(1); this.muzzle('shotgun'); this.cool = rnd(1.2, 1.8); this.state = 'chase'; this.t = 0; } break;
      default: if (AI2[this.state]) AI2[this.state].call(this, dt, p); else this.decide();
    }
  }
  retreat() { this.releaseToken(); this.shotsLeft = 0; if (this.cover) { this.state = 'back'; this.t = 0.7; } else { this.state = 'react'; this.t = rnd(0.2, 0.7); } }
  drone(dt) {
    const p = this.mark(), W = G.world; if (this.state === 'react' && this.t <= 0) { if (this.yell) this.shout(); this.state = 'fly'; } this.t -= dt; if (this.state === 'pain') { this.state = 'fly'; this.cool = Math.max(this.cool, 0.6); }
    this.cool -= dt; const d = this.dist || 9; this.face(p.x, p.z, dt, 6); this.vx = this.vz = 0;
    if (this.canSee) { this.path = null; const fx = fwdX(this.yaw), fz = fwdZ(this.yaw), push = d > 8 ? 1 : d < 5 ? -1 : 0; this.vx = (fx * push + fz * this.strafe * 0.7) * this.T.speed * 0.7; this.vz = (fz * push - fx * this.strafe * 0.7) * this.T.speed * 0.7; if (Math.random() < dt * 0.6) this.strafe *= -1; this.move(dt); }
    else { this.rep = (this.rep || 0) - dt; if (this.rep < 0) { this.rep = 0.8 + rnd(0.4); if (!this.goto(p.x, p.z)) this.path = null; } if (this.path) this.follow(dt, 0.9); }
    const f = W.fl(this.sec, this.x, this.z), over = Math.max(f, p.y) + 1.5; this.y = damp(this.y, Math.min(clamp(over + Math.sin(G.time * 2.4 + this.home.x) * 0.4, f + 0.3, (this.sec.sky ? 9 : this.sec.c) - 1.0), (this.sec.sky ? 9 : this.sec.c) - 0.9), 3, dt);
    if (this.canSee && this.cool <= 0 && !this.charge) this.charge = 0.42;
    if (this.charge) { this.charge -= dt; if (this.charge <= 0) { this.charge = 0; this.cool = rnd(1.5, 2.5); const x = this.x, y = this.y + 0.4, z = this.z, T = d / 14, ax = p.camX + p.vx * T * 0.5 - x, ay = p.camY - 0.25 - y, az = p.camZ + p.vz * T * 0.5 - z, L = Math.hypot(ax, ay, az) || 1; G.projectiles.push(new Projectile('plasma', ...(([mx, mz]) => [mx, y, mz])(this.inFront(x + (ax / L) * 0.45, y, z + (az / L) * 0.45)), (ax / L) * 14, (ay / L) * 14, (az / L) * 14, 'enemy', this.T.dmg)); Snd.play('plasma', this); } }
  }

  // ---- Don Escargot -----------------------------------------------------------
  boss(dt) {
    const p = G.player; this.pt -= dt; this.vx = this.vz = 0; const k = this.hp / this.hpMax;
    if (this.phase !== 'shell' && this.phase !== 'intro' && this.taken > 330) { this.taken = 0; this.phase = 'shell'; this.pt = 2.8; Snd.play('squish', this, 2); G.flash('HE RETRACTED! EXPLOSIVES STILL HURT', 'bad'); }
    const waves = k < 0.36 ? 2 : k < 0.7 ? 1 : 0; if (waves > this.wave) { this.wave = waves; Snd.play('roar', this); G.say(waves === 1 ? '"BOYS! SHOW THE EXTERMINATOR THE DOOR."' : '"MY SHELL! DO YOU KNOW WHAT I PAID FOR THIS SHELL?"'); G.spawnWave('arena' + waves); }
    const dist = Math.hypot(p.x - this.x, p.z - this.z), creep = (s) => { if (dist > 5) { this.vx = fwdX(this.yaw) * s; this.vz = fwdZ(this.yaw) * s; this.move(dt); if (Math.random() < dt * 4) R.decal('fx_splat', this.x, this.y, this.z, 0, 1, 0, 1.6, this.sec); } };
    if (dist < 2.3 && this.phase !== 'shell' && this.clear(p)) { p.hurt(26 * dt, this, 'crush'); p.vx += ((p.x - this.x) / dist) * 26 * dt; p.vz += ((p.z - this.z) / dist) * 26 * dt; }
    switch (this.phase) {
      case 'intro': this.face(p.x, p.z, dt, 2); if (this.pt <= 0) { this.phase = 'crawl'; this.pt = 1; } break;
      case 'crawl': this.face(p.x, p.z, dt, 1.7); creep(this.T.speed * (k < 0.4 ? 1.7 : 1.1)); if (this.pt <= 0) { if (Math.random() < (p.coverT > 2 || p.crouch ? 0.6 : 0.35)) { this.phase = 'mortar'; this.pt = 0.7; this.n = k < 0.5 ? 5 : 3; } else { this.phase = 'spin'; this.pt = 0.85; Snd.play('spin', this, 1.6); } } break;
      case 'spin': this.face(p.x, p.z, dt, 2.2); if (this.pt <= 0) { this.phase = 'gun'; this.pt = k < 0.5 ? 3.4 : 2.6; this.gap = 0; } break;
      case 'gun': { // tracks slower than you can run between cover
        const l = this.canSee ? p : this.last || p; this.face(l.x, l.z, dt, 0.85); this.gap -= dt; if (this.gap <= 0) { this.gap = 0.062; const s = (this.side = -(this.side || 1)), fx = fwdX(this.yaw), fz = fwdZ(this.yaw), y = this.y + 1.55, [x, z] = this.inFront(this.x - fz * s + fx * 1.5, y, this.z + fx * s + fz * 1.5), L = Math.hypot(l.x - x, l.z - z) || 1, ty = (this.canSee ? p.camY - 0.25 : p.y + 0.8) - y, dx = fx + rnd(-0.045, 0.045), dz = fz + rnd(-0.045, 0.045), dy = ty / L + rnd(-0.03, 0.03), n = Math.hypot(dx, dy, dz); fireBullet(x, y, z, dx / n, dy / n, dz / n, { dmg: this.T.dmg, src: 'enemy', pen: 0.5, color: [1, 0.8, 0.4], big: 1, sector: this.sec }); this.muzzleT = 0.05; FX.light(x, y, z, 5, [1, 0.7, 0.3], 0.05); Snd.play('tommy', this, 1.3); }
        if (this.pt <= 0) { this.phase = 'crawl'; this.pt = rnd(1.4, 2.4); } break;
      }
      case 'mortar': this.face(p.x, p.z, dt, 2); if (this.pt <= 0) { if (this.n-- > 0) { this.pt = 0.38; const T = clamp(dist / 11, 0.9, 1.6), tx = p.x + p.vx * T * 0.5 + rnd(-1.4, 1.4) - this.x, tz = p.z + p.vz * T * 0.5 + rnd(-1.4, 1.4) - this.z; G.projectiles.push(new Projectile('glob', this.x, this.y + 3, this.z, tx / T, 5.5 * T - 3 / T, tz / T, 'enemy', 55)); Snd.play('glob', this, 1.5); } else { this.phase = 'crawl'; this.pt = rnd(1.2, 2); } } break;
      case 'stun': if (this.pt <= 0) { this.phase = 'crawl'; this.pt = 1; } break; // salted: see the hopper in props3.js
      case 'shell': if (this.pt <= 0) { this.phase = 'mortar'; this.pt = 0.4; this.n = 4; this.taken = 0; Snd.play('roar', this); } break;
    }
  }
  bossDeath(dt) {
    this.boomT = (this.boomT || 0) - dt; if (this.t < 3.4 && this.boomT <= 0) { this.boomT = 0.32; const x = this.x + rnd(-1.4, 1.4), z = this.z + rnd(-1.4, 1.4); FX.goo(x, this.y + rnd(0.5, 2.6), z, 18, 0, 0, this.sec); Gore.chunk(pick(Gore.bits), x, this.y + 2, z, this.sec); Gore.paint(x, this.y + 1.5, z, this.sec, 2, 6); FX.light(x, this.y + 1.5, z, 8, [0.6, 1, 0.3], 0.3); Snd.play('gib', this); Snd.play('boom', this, 0.4); G.player.shake += 0.15; }
    if (this.t >= 3.4) { this.gone = true; Gore.burst(this, {}, 4); Gore.paint(this.x, this.y + 1.6, this.z, this.sec, 26, 9); Snd.play('bigboom', this); G.quake(1.2); G.onBossDead(); }
  }
  draw() {
    if (this.gibbed) return; const S = R.sheets[this.type === 'shellback' && this.shield <= 0 ? 'shellbare' : this.type === 'peeper' && this.ghost() ? 'peeperghost' : this.look], p = G.player, L = this.sec.lightCur.map((v) => Math.max(v, 0.56)), fl = this.flash > 0 ? 0.7 : this.dead ? 0 : this.state === 'dazed' && (G.time * 6) & 1 ? 0.3 : this.state === 'fuse' && (G.time * 20) & 1 ? 0.8 : 0; let f = 0, y = this.y, sc = 1;
    if (this.type === 'leech') f = Math.hypot(this.vx, this.vz) > 0.4 ? ((this.anim * 1.4) | 0) % 3 : 0; else if (this.type === 'drone') { f = this.charge ? 2 : (G.time * 4) & 1; } else if (this.type === 'boss') { f = this.dead ? (this.t < 1.2 ? 5 : this.t < 2.4 ? 6 : 7) : this.phase === 'shell' ? 4 : this.muzzleT > 0 ? 3 : this.phase === 'spin' || this.phase === 'gun' ? 2 : this.phase === 'mortar' ? 5 : (G.time * 2.5) & 1; }
    else if (this.type === 'richard') f = this.richFrame();
    else {
      if (this.type === 'bruiser') sc = 1.12;
      if (this.dead) f = Math.min(FR.dead, FR.die + ((this.t * 9) | 0)) + (this.headless ? FR.headless - FR.die : 0);
      else { const s = this.state, mv = Math.hypot(this.vx, this.vz) > 0.4; f = s === 'pain' || s === 'dazed' || s === 'punt' ? FR.pain : s === 'toss' ? FR.toss : s === 'melee' || s === 'bash' ? FR.kick : s === 'flip' ? FR.kick : s === 'hide' ? (this.t > 0.8 && ((G.time * 2) & 1) ? FR.reload : FR.hide) : AI2FR[s] && AI2FR[s](this) !== undefined ? AI2FR[s](this) : this.muzzleT > 0 ? FR.fire : mv ? FR.walk + ((this.anim * 1.6) | 0) % 4 : s === 'peek' || s === 'snipe' || s === 'windup' || s === 'react' ? FR.aim : FR.idle; }
    }
    S.add(this.x, y, this.z, f, spriteDir(this.yaw, p.camX, p.camZ, this.x, this.z), L, sc, fl);
    if (this.aimT > 0 && !this.dead && this.state === 'snipe') { const g = this.locked ? 0.7 : 0.15 + this.aimT * 0.25; R.spr.tex('fx_star', this.x + fwdX(this.yaw) * 0.6, y + 1.42 - g / 2, this.z + fwdZ(this.yaw) * 0.6, g, g, [1, 1, 1]); }
    if (this.state === 'dazed' && !this.dead) for (let i = 0; i < 3; i++) { const a = G.time * 5 + i * 2.1; R.spr.tex('fx_star', this.x + Math.cos(a) * 0.3, y + 1.85, this.z + Math.sin(a) * 0.3, 0.16, 0.16, [1, 1, 1]); }
    if (!this.T.boss && !this.dead && !(this.type === 'peeper' && this.ghost())) { const gy = this.type === 'drone' ? G.world.fl(this.sec, this.x, this.z) : y; R.shadows.push([this.x, gy, this.z, this.r * 2.4]); }
  }
}
