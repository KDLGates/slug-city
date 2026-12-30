'use strict';
// ================================================================
// The rest of the family: five more trades, a second boss, and the mess
// they make. States here plug into the switch in enemies.js via AI2.
// ================================================================
Object.assign(ETYPE, {
  // lobs detergent over cover; the puddles burn and take your grip away
  sudser: { hp: 62, speed: 3.7, r: 0.32, h: 1.72, dmg: 16, score: 200, own: 'lob' },
  // rubs his friends better. Kill him first
  masseur: { hp: 95, speed: 4.5, r: 0.36, h: 1.75, dmg: 12, score: 250, own: 'rub' },
  // invisible until he is on you, or until you shoot him
  peeper: { hp: 58, speed: 5.4, r: 0.3, h: 1.72, dmg: 17, score: 250, own: 'stalk' },
  // luggage cart, no brakes. Sidestep and he dazes himself on the wall
  bellhop: { hp: 170, speed: 3.3, r: 0.42, h: 1.78, dmg: 30, score: 350, own: 'ride' },
  // short-range flamethrower with a gas bottle strapped to his back
  griller: { hp: 165, speed: 3.1, r: 0.42, h: 1.8, dmg: 4.6, score: 350, own: 'grill', tank: true },
  richard: { hp: 5400, speed: 2.5, r: 1.05, h: 3.3, dmg: 34, score: 20000, boss: true, name: 'BIG RICHARD', eye: 2.7, calm: 'walk' },
});

const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
Object.assign(Enemy.prototype, {
  ignite() { if (this.T.boss) return; this.burn = 2.2; this.burnT = this.burnT || 0.25; },
  burning(dt) {
    this.burn -= dt; this.burnT -= dt; if (Math.random() < dt * 22) FX.part({ frames: ['fx_fire0', 'fx_fire1'], x: this.x + rnd(-0.25, 0.25), y: this.y + rnd(0.2, this.h), z: this.z + rnd(-0.25, 0.25), vy: 1.3, life: 0.35, size: rnd(0.2, 0.42), sec: this.sec });
    if (this.burnT <= 0) { this.burnT = 0.25; this.hurt(4, { src: 'player', fire: true, zone: 'body' }); }
  },
  drown() { this.gibbed = true; this.hp = 0; for (let i = 0; i < 18; i++) FX.part({ tex: 'fx_water', x: this.x + rnd(-0.4, 0.4), y: this.y + 0.2, z: this.z + rnd(-0.4, 0.4), vx: rnd(-1.5, 1.5), vy: rnd(3, 7), vz: rnd(-1.5, 1.5), g: 12, life: 1.2, size: 0.16, sec: this.sec }); Snd.play('splash', this); if (!G.flags.drown) { G.flags.drown = true; G.say('MAN OVERBOARD. WELL. SLUG.'); } this.die({ src: 'player' }, 1); },
  ghost() { return !this.dead && this.state !== 'slash' && this.state !== 'pain' && this.state !== 'dazed' && this.state !== 'punt' && !(this.burn > 0) && G.time - (this.seenAt || -9) > 1.1; },
  // walk straight at something in view, otherwise follow the map
  close(p, dt, k = 1, weave = 0) {
    if (this.canSee && Math.abs(p.y - this.y) < 0.8 && !(this.round > G.time)) { this.path = null; const x0 = this.x, z0 = this.z, dx = p.x - this.x, dz = p.z - this.z, d = Math.hypot(dx, dz) || 1, a = Math.sin(G.time * 3 + this.home.x * 5) * weave, c = Math.cos(a), s = Math.sin(a), sp = this.T.speed * k * (this.slow > 0 ? 0.6 : 1); this.face(p.x, p.z, dt, 9); this.vx = ((dx * c - dz * s) / d) * sp; this.vz = ((dx * s + dz * c) / d) * sp; this.move(dt); this.bumped(dt, x0, z0, sp); return; }
    this.rep = (this.rep || 0) - dt; if (this.rep <= 0) { this.rep = 0.55 + rnd(0.3); const l = this.lostT < 5 ? p : this.last || p; if (!this.goto(l.x, l.z, l.y)) this.path = null; if (this.lostT > 6) this.last = { x: p.x, z: p.z }; } if (this.path) this.follow(dt, k);
  },
  // he can see you over a crate he cannot walk through: go round it
  bumped(dt, x0, z0, sp) { if (Math.hypot(this.x - x0, this.z - z0) < sp * dt * 0.35) { if ((this.bumpT = (this.bumpT || 0) + dt) > 0.25) { this.bumpT = 0; this.round = G.time + 1.4; this.rep = 0; } } else this.bumpT = Math.max(0, (this.bumpT || 0) - dt); },
  backOff(p, dt, k = 1) { const d = flat(p, this) || 1; this.face(p.x, p.z, dt, 9); this.vx = ((this.x - p.x) / d) * this.T.speed * k; this.vz = ((this.z - p.z) / d) * this.T.speed * k; this.move(dt); },
  // throw something in an arc that lands on (x,y,z), kept under the ceiling
  lobAt(type, x, y, z, dmg, h0 = 1.7) {
    const d = Math.hypot(x - this.x, z - this.z), room = Math.max(0.4, (this.sec.sky ? 9 : this.sec.c) - this.y - h0 - 0.3), vm = Math.sqrt(22 * room), T = Math.min(clamp(d / 10.5, 0.55, 1.5), (vm + Math.sqrt(vm * vm + 22 * h0)) / 11);
    const [mx, mz] = this.inFront(this.x + fwdX(this.yaw) * 0.4, this.y + h0, this.z + fwdZ(this.yaw) * 0.4);
    G.projectiles.push(new Projectile(type, mx, this.y + h0, mz, (x - this.x) / T, (y - this.y - h0 + 5.5 * T * T) / T, (z - this.z) / T, 'enemy', dmg)); Snd.play('glob', this);
  },
});

const AI2 = {
  // ---- sudser
  lob(dt, p) {
    const d = (this.dist = flat(p, this)); this.act = null;
    if (this.wind > 0) { this.act = 'throw'; this.face(p.x, p.z, dt, 9); this.move(dt); this.wind -= dt; if (this.wind <= 0) { const l = this.canSee ? p : this.last || p, k = this.canSee ? 0.55 : 0; this.lobAt('suds', l.x + p.vx * k + rnd(-0.7, 0.7), p.y, l.z + p.vz * k + rnd(-0.7, 0.7), this.T.dmg); this.cool = rnd(2, 3); } return; }
    if (this.cool <= 0 && d > 3.5 && d < 20 && (this.canSee || this.lostT < 9) && G.time > (G.sudsT || 0)) { G.sudsT = G.time + [1.7, 1.1, 0.7][G.opts.difficulty]; this.wind = 0.6; Snd.play('alert', this, 0.7); return; }
    if (this.canSee && d < 6.5) this.backOff(p, dt, 0.9);
    else if (!this.canSee || d > 13) this.close(p, dt, 0.9);
    else { this.face(p.x, p.z, dt, 7); this.vx = fwdZ(this.yaw) * this.strafe * 1.6; this.vz = -fwdX(this.yaw) * this.strafe * 1.6; if (Math.random() < dt * 0.7) this.strafe *= -1; this.move(dt); }
  },
  // ---- masseur
  rub(dt, p) {
    const d = (this.dist = flat(p, this)); this.act = null; this.scan = (this.scan || 0) - dt;
    if (this.scan <= 0) { this.scan = 0.35; let best = null, bs = 1; for (const e of G.enemies) if (e !== this && !e.dead && e.awake && !e.T.boss && e.type !== 'masseur' && e.type !== 'leech' && flat(e, this) < 13) { const k = e.hp / e.hpMax; if (k < bs - 0.02) { bs = k; best = e; } } this.client = best; this.friend = G.enemies.find((e) => e !== this && !e.dead && e.awake && !e.T.boss && e.type !== 'masseur' && e.type !== 'leech'); }
    const c = this.client;
    if (c && !c.dead && flat(c, this) < 8 && G.world.los(this.x, this.y + 1.3, this.z, c.x, c.y + 1.1, c.z, this.sec)) {
      this.act = 'rub'; this.face(c.x, c.z, dt, 9); this.move(dt); c.hp = Math.min(c.hpMax, c.hp + 26 * dt); if (c.hp > c.hpMax * 0.6) c.dazedOnce = false; if (c.state === 'dazed') c.t -= dt * 2;
      for (let i = 0; i < 3; i++) { const j = () => rnd(-0.12, 0.12); FX.tracers.push({ a: [this.x + fwdX(this.yaw) * 0.5, this.y + 1.25, this.z + fwdZ(this.yaw) * 0.5], b: [c.x + j(), c.y + 1.1 + j(), c.z + j()], c: [1, 0.4, 0.7], t: dt + 0.002 }); }
      if (Math.random() < dt * 7) FX.part({ tex: 'fx_heart', x: c.x + rnd(-0.3, 0.3), y: c.y + 1.5, z: c.z + rnd(-0.3, 0.3), vy: 0.9, life: 0.8, size: 0.2, sec: c.sec }); if (!G.flags.rub && d < 18 && this.canSee) { G.flags.rub = true; G.say('HE IS RUBBING THEM BETTER. RUB HIM OUT FIRST.'); } return;
    }
    if (!this.friend) { if (this.reach(p, 1.7) && this.canSee) { this.state = 'melee'; this.t = 0.5; this.did = false; } else this.close(p, dt, 1.1, 0.3); return; }
    if (this.canSee && d < 7) this.backOff(p, dt); else { const f = c && !c.dead ? c : this.friend; this.rep = (this.rep || 0) - dt; if (this.rep <= 0) { this.rep = 0.8; if (flat(f, this) < 3 || !this.goto(f.x, f.z)) this.path = null; } if (this.path) this.follow(dt, 0.9); else this.face(p.x, p.z, dt, 5); }
  },
  // ---- peeper
  stalk(dt, p) {
    const d = (this.dist = flat(p, this)); this.sniff = (this.sniff || rnd(2)) - dt; if (this.sniff <= 0 && d < 9) { this.sniff = rnd(1.6, 3); Snd.play('sniff', this); if (!G.flags.peep) { G.flags.peep = true; G.say('I HEAR HEAVY BREATHING. IT IS NOT ME THIS TIME.'); } }
    if (this.fade > 0) { this.fade -= dt; if (this.canSee && d < 7) this.backOff(p, dt, 1.15); return; }
    if (this.reach(p, 1.9) && this.canSee) { this.state = 'slash'; this.t = 0.44; this.did = false; Snd.play('cloak', this); return; }
    this.close(p, dt, d > 9 ? 1.15 : 0.9, 0.55);
  },
  slash(dt, p) { this.face(p.x, p.z, dt, 8); if (this.t < 0.14 && !this.did) { this.did = true; Snd.play('kick', this); if (this.reach(p, 2.1)) { p.hurt(this.T.dmg, this, 'melee'); Snd.play('flesh', this); this.tug(p); } } if (this.t <= 0) { this.state = 'stalk'; this.fade = rnd(1.2, 1.9); } },
  // ---- bellhop
  ride(dt, p) {
    const d = (this.dist = flat(p, this));
    if (this.canSee && this.cool <= 0 && d > 3 && d < 17 && p.y - this.y > -0.6 && p.y - this.y < 1.6 && G.time > (G.ramT || 0)) { G.ramT = G.time + 1.3; this.state = 'rev'; this.t = 0.75; Snd.play('bell', this); return; }
    if (this.reach(p, 1.8) && this.canSee) { this.state = 'melee'; this.t = 0.45; this.did = false; return; } this.close(p, dt, 1);
  },
  rev(dt, p) { if (this.t > 0.2) this.face(p.x + p.vx * 0.25, p.z + p.vz * 0.25, dt, 6); this.vx = -fwdX(this.yaw) * 0.8; this.vz = -fwdZ(this.yaw) * 0.8; this.move(dt); if (this.t <= 0) { this.state = 'ram'; this.t = 1.5; this.did = false; this.t0 = { x: this.x, z: this.z }; Snd.play('ram', this); } },
  ram(dt, p) {
    const fx = fwdX(this.yaw), fz = fwdZ(this.yaw), bump = G.world.slide(this, fx * 13 * dt, fz * 13 * dt); this.anim += dt * 14; if (Math.random() < dt * 25) FX.part({ tex: 'fx_dust', x: this.x, y: this.y + 0.05, z: this.z, vy: 0.5, life: 0.4, size: 0.3, sec: this.sec });
    if (this.touch && p.y > this.y + 0.6 && Math.abs(p.y - this.touch.y1) < 0.3 && p.x > this.touch.x0 - 0.3 && p.x < this.touch.x1 + 0.3 && p.z > this.touch.z0 - 0.3 && p.z < this.touch.z1 + 0.3) { p.hurt(12, this, 'melee'); p.vx = -fx * 6; p.vz = -fz * 6; p.vy = 4; p.ground = false; } // shaken off your perch
    if (this.touch && this.touch.alive && this.touch.hp < Infinity) this.touch.hit(200, { x: this.x, y: this.y + 0.6, z: this.z, nx: -fx, ny: 0, nz: -fz, dx: fx, dz: fz }, 'blast'); this.touch = null;
    if (!this.did && flat(p, this) < this.r + 0.75 && Math.abs(p.y - this.y) < 1.1 && this.clear(p)) { this.did = true; p.leaveCover(); p.hurt(this.T.dmg, this, 'melee'); Snd.play('slam', this); p.vx += fx * 15; p.vz += fz * 15; p.vy = 3.5; p.ground = false; this.t = Math.min(this.t, 0.25); }
    for (const e of G.enemies) if (e !== this && !e.dead && !e.T.boss && flat(e, this) < this.r + e.r + 0.25) { e.hurt(45, { dx: fx, dz: fz, src: 'player', stagger: true, knock: 13 }); }
    if (bump) { Snd.play('slam', this, 1.3); G.player.shake += 0.15; FX.burst('fx_dust', 8, this.x + fx * 0.6, this.y + 0.8, this.z + fz * 0.6, 3, { size: 0.3, g: 0, life: 0.6, sec: this.sec }); this.state = 'dazed'; this.t = 2.4; this.cool = 1; if (this.t0 && Math.hypot(this.x - this.t0.x, this.z - this.t0.z) < 2.5) { this.cool = 5; this.round = G.time + 6; } /* straight into the furniture: go round it next */ if (!G.flags.ram) { G.flags.ram = true; G.say('NO BRAKES, NO BRAINS. BIG TIPPER THOUGH.'); } }
    else if (this.t <= 0) { this.state = 'ride'; this.cool = rnd(1.4, 2.2); }
  },
  // ---- griller
  grill(dt, p) {
    const d = (this.dist = flat(p, this)); this.act = null;
    if (this.jet > 0) {
      this.act = 'fire'; this.jet -= dt; this.face(p.x, p.z, dt, 1.5); this.vx = fwdX(this.yaw) * 1.2; this.vz = fwdZ(this.yaw) * 1.2; this.move(dt); this.gap = (this.gap || 0) - dt;
      if (this.gap <= 0) { this.gap = 0.065; const a = this.yaw + rnd(-0.13, 0.13), ty = clamp((p.camY - 0.4 - this.y - 1.2) / Math.max(2, d), -0.4, 0.4) + rnd(-0.06, 0.06); G.projectiles.push(new Projectile('flame', ...(([mx, mz]) => [mx, this.y + 1.15, mz])(this.inFront(this.x + fwdX(a) * 0.7, this.y + 1.15, this.z + fwdZ(a) * 0.7)), fwdX(a) * 11.5, ty * 11.5, fwdZ(a) * 11.5, 'enemy', this.T.dmg, 0.62)); G.projectiles[G.projectiles.length - 1].by = this; Snd.play('flame', this, 0.8); G.cue(this); }
      if (this.jet <= 0) { this.releaseToken(); this.cool = rnd(1.3, 2); } return;
    }
    if (this.canSee && d < 6.8 && this.cool <= 0 && Math.abs(angDiff(yawTo(p.x - this.x, p.z - this.z), this.yaw)) < 0.5 && this.takeToken()) { this.jet = 1.9; Snd.play('gas', this); if (!G.flags.tank) { G.flags.tank = true; G.hint('SHOOT THE GAS BOTTLE ON HIS BACK'); } return; }
    if (d > 3.4 || !this.canSee) this.close(p, dt, 1); else this.face(p.x, p.z, dt, 3);
  },
};
const AI2FR = {
  lob: (e) => (e.act === 'throw' ? FR.toss : undefined), rub: (e) => (e.act === 'rub' ? FR.aim : undefined), slash: () => FR.kick, rev: () => FR.aim, grill: (e) => (e.act === 'fire' ? ((G.time * 14) & 1 ? FR.fire : FR.aim) : undefined),
  ram: (e) => FR.walk + ((e.anim | 0) % 4),
};

// ---------------------------------------------------------------- Big Richard
// He charges. Put something solid between you and he knocks himself silly.
Enemy.prototype.richard = function (dt) {
  const p = G.player, k = this.hp / this.hpMax, d = (this.dist = flat(p, this)); this.pt -= dt; this.vx = this.vz = 0;
  const w = k < 0.36 ? 2 : k < 0.7 ? 1 : 0; if (w > this.wave) { this.wave = w; Snd.play('roar', this); G.say(w === 1 ? '"KITCHEN! WE GOT A WALK-IN!"' : '"I BUILT THIS PLACE WITH MY BARE FOOT!"'); G.spawnWave('rich' + w); }
  if (d < 2 && this.phase !== 'stun' && this.phase !== 'ram' && this.clear(p)) { p.hurt(24 * dt, this, 'crush'); p.vx += ((p.x - this.x) / d) * 26 * dt; p.vz += ((p.z - this.z) / d) * 26 * dt; }
  switch (this.phase) {
    case 'intro': this.face(p.x, p.z, dt, 2); if (this.pt <= 0) { this.phase = 'walk'; this.pt = 1; } break;
    case 'walk': {
      this.face(p.x, p.z, dt, 2.1); if (d > 3) { this.vx = fwdX(this.yaw) * this.T.speed * (k < 0.4 ? 1.35 : 1); this.vz = fwdZ(this.yaw) * this.T.speed * (k < 0.4 ? 1.35 : 1); this.move(dt); }
      if (this.pt <= 0) { const r = Math.random(); if (d < 6.5 && r < 0.6) { this.phase = 'slam'; this.pt = 0.75; this.n = k < 0.5 ? 2 : 1; } else if (this.canSee && r < 0.62) { this.phase = 'rev'; this.pt = 1; Snd.play('roar', this, 0.7); } else { this.phase = 'mustard'; this.pt = 0.55; this.n = k < 0.5 ? 6 : 4; } } break;
    }
    case 'rev': if (this.pt > 0.22) this.face(p.x + p.vx * 0.2, p.z + p.vz * 0.2, dt, 3.2); if (Math.random() < dt * 25) FX.smoke(this.x + rnd(-0.8, 0.8), this.y + 0.1, this.z + rnd(-0.8, 0.8), this.sec, 0.5, 0.8, 'fx_dust'); if (this.pt <= 0) { this.phase = 'ram'; this.pt = 2; this.did = false; this.ran = 0; Snd.play('ram', this, 1.6); } break;
    case 'ram': {
      const fx = fwdX(this.yaw), fz = fwdZ(this.yaw), bump = G.world.slide(this, fx * 14.5 * dt, fz * 14.5 * dt), T = this.touch; this.touch = null; this.ran += 14.5 * dt; G.player.shake = Math.max(G.player.shake, clamp(0.5 - d * 0.02, 0, 0.4)); if (Math.random() < 0.6) R.decal('fx_splat', this.x, this.y, this.z, 0, 1, 0, 1.4, this.sec);
      if (!this.did && d < this.r + 0.8 && Math.abs(p.y - this.y) < 1.6 && this.clear(p)) { this.did = true; p.leaveCover(); p.hurt(this.T.dmg, this, 'melee'); Snd.play('slam', this, 1.5); p.vx += fx * 18; p.vz += fz * 18; p.vy = 5; p.ground = false; }
      for (const e of G.enemies) if (e !== this && !e.dead && flat(e, this) < this.r + e.r + 0.3) e.hurt(200, { dx: fx, dz: fz, src: 'player', blast: true, knock: 14 });
      if (bump) {
        const light = T && T.alive && T.hp < Infinity && T.type !== 'column'; if (T && T.alive && T.hp < Infinity) T.hit(999, { x: T.x, y: this.y + 1, z: T.z, nx: -fx, ny: 0, nz: -fz, dx: fx, dz: fz }, 'blast'); if (light) break; if (this.ran < 2) { this.phase = 'walk'; this.pt = 0.6; break; } // no run-up, no headache
        this.phase = 'stun'; this.pt = 3.4; Snd.play('slam', this, 2); Snd.play('pain', this, 2); G.quake(0.5); FX.burst(['fx_dust', 'fx_chip'], 20, this.x + fx, this.y + 1.4, this.z + fz, 5, { size: 0.35, life: 1, sec: this.sec }); if (!G.flags.rstun) { G.flags.rstun = true; G.say('BIG RICHARD GOES DOWN HARD.'); }
      } else if (this.pt <= 0) { this.phase = 'walk'; this.pt = rnd(0.8, 1.6); } break;
    }
    case 'stun': if (this.pt <= 0) { this.phase = 'walk'; this.pt = 0.7; Snd.play('roar', this); } break;
    case 'mustard': this.face(p.x, p.z, dt, 2.4); if (this.pt <= 0) { if (this.n-- > 0) { this.pt = 0.3; this.lobAt('mustard', p.x + p.vx * 0.5 + rnd(-1.8, 1.8), p.y, p.z + p.vz * 0.5 + rnd(-1.8, 1.8), 20, 2.4); } else { this.phase = 'walk'; this.pt = rnd(1, 2); } } break;
    case 'slam': this.face(p.x, p.z, dt, 1.5); if (this.pt <= 0) { if (this.n-- > 0) { this.pt = 0.65; this.hitT = 0.25; G.rings.push({ x: this.x, z: this.z, y: this.y, r: 1, v: 11, dmg: 26, hit: false }); Snd.play('slam', this, 2); Snd.play('boom', this, 0.6); G.player.shake += 0.4; if (!G.flags.ring) { G.flags.ring = true; G.hint('JUMP THE SHOCKWAVE'); } } else { this.phase = 'walk'; this.pt = rnd(1, 1.8); } } break;
  }
};
Enemy.prototype.richFrame = function () {
  if (this.dead) return this.t < 1.2 ? 4 : this.t < 2.4 ? 8 : 9; const f = this.phase, h = (G.time * 6) & 1;
  return f === 'stun' ? 4 : f === 'rev' ? 2 : f === 'ram' ? 3 : f === 'mustard' ? 5 : f === 'slam' ? (this.pt > 0.3 && this.n > 0 ? 6 : 7) : (G.time * 3) & 1;
};

// ---------------------------------------------------------------- puddles, shockwaves
const spill = (q) => {
  const s = G.world.find(q.x, q.z, q.sec); if (!s) return; const y = G.world.fl(s, q.x, q.z), kind = q.type; FX.burst('fx_' + kind, 9, q.x, y + 0.3, q.z, 3, { size: 0.22, sec: s, up: 1.5 }); Snd.play('squish', q); G.pools.push({ x: q.x, z: q.z, y, r: 1.5, t: kind === 'suds' ? 4 : 5.5, kind, sec: s }); if (G.pools.length > 24) G.pools.shift();
  const p = G.player, d = Math.hypot(p.x - q.x, p.z - q.z); const k = d < 1.9 && Math.abs(p.y - q.y) < 2 ? G.world.shield(q.x, q.y + 0.3, q.z, p.x, p.y + 0.7, p.z, s) : 0; if (k > 0) p.hurt(q.dmg * (1 - d / 2.8) * k, q, 'splash');
};
function hazards(dt) {
  const p = G.player;
  for (let i = G.pools.length - 1; i >= 0; i--) {
    const q = G.pools[i]; q.t -= dt; if (q.t <= 0) { G.pools.splice(i, 1); continue; }
    if (Math.random() < dt * 5) FX.part({ tex: q.kind === 'suds' ? 'fx_suds' : 'fx_mustard', x: q.x + rnd(-1, 1), y: q.y + 0.05, z: q.z + rnd(-1, 1), vy: 0.5, life: 0.6, size: 0.12, sec: q.sec });
    if (p.ground && Math.hypot(p.x - q.x, p.z - q.z) < q.r && Math.abs(p.y - q.y) < 0.3 && G.world.shield(q.x, q.y + 0.15, q.z, p.x, p.y + 0.15, p.z, q.sec) > 0) { p.hurt(8 * dt, null, 'slime'); if (q.kind === 'suds') { p.soapT = 0.25; if (!G.flags.soap) { G.flags.soap = true; G.say('WHO KEEPS DROPPING THE SOAP?'); } } }
  }
  for (let i = G.rings.length - 1; i >= 0; i--) {
    const q = G.rings[i]; q.r += q.v * dt; if (q.r > 17) { G.rings.splice(i, 1); continue; }
    const n = 34, at = (a, h) => [q.x + Math.cos(a) * q.r, q.y + h, q.z + Math.sin(a) * q.r]; for (let j = 0; j < n; j++) FX.tracers.push({ a: at((j / n) * TAU, 0.2), b: at(((j + 1) / n) * TAU, 0.2), c: [1, 0.75, 0.3], t: dt + 0.002 }); if (Math.random() < 0.7) { const a = rnd(TAU), v = at(a, 0.1); FX.smoke(v[0], v[1], v[2], null, 0.3, 0.5, 'fx_dust'); }
    if (!q.hit && Math.abs(Math.hypot(p.x - q.x, p.z - q.z) - q.r) < 0.45 && p.y < q.y + 0.35 && !p.vault) { q.hit = true; const k = G.world.shield(q.x, q.y + 0.5, q.z, p.x, p.y + 0.5, p.z); if (k > 0) { p.hurt(q.dmg * k, q, 'blast'); p.vy = 4; p.ground = false; p.leaveCover(); } }
  }
  // grills, steam and the like switch themselves on and off
  for (const s of G.world.sectors) if (s.hot) { const k = (G.time + s.hot) % 9, on = k > 6, warn = k > 4.6 && !on; s.hurt = on ? 20 : 0; s.warn = warn; s.lightBase = on ? [1.7, 0.75, 0.3] : warn && (G.time * 7) & 1 ? [1.2, 0.5, 0.25] : [0.6, 0.42, 0.36]; if (on) { const l = s.loops[0]; if (Math.random() < dt * 16) FX.part({ frames: ['fx_fire0', 'fx_fire1'], x: rnd(l[0][0], l[2][0]), y: s.f + 0.1, z: rnd(l[0][1], l[2][1]), vy: 1, life: 0.5, size: 0.4, sec: s }); for (const e of G.enemies) if (!e.dead && !e.T.boss && e.sec === s) e.ignite(); } }
}
function initPools() { const b = new GeoB(); for (let i = 0; i < 24; i++) b.quad([0, -99, 0], [0, -99, 0], [0, -99, 0], [0, -99, 0], [0, 1, 0], [0.02, 0.02, 63.9, 0.02, 63.9, 63.9, 0.02, 63.9], 'pool_suds'); R.poolMesh = b.mesh(R.decalMat); R.poolMesh.frustumCulled = false; R.scene.add(R.poolMesh); }
function drawPools() {
  const g = R.poolMesh.geometry, P = g.attributes.position, T = g.attributes.atile, I = g.attributes.ainfo, n = Math.min(24, G.pools.length);
  for (let i = 0; i < n; i++) { const q = G.pools[i], t = Tex['pool_' + q.kind], h = q.r * 1.15 * Math.min(1, q.t * 0.8), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let k = 0; k < 4; k++) { P.setXYZ(i * 4 + k, q.x + c[k][0] * h, q.y + 0.02, q.z + c[k][1] * h); T.setXYZW(i * 4 + k, t.x, t.y, t.w, t.h); I.setXY(i * 4 + k, q.sec.idx, 0); } }
  P.needsUpdate = T.needsUpdate = I.needsUpdate = true; g.setDrawRange(0, n * 6);
}

// ---------------------------------------------------------------- gore
// Chunks fly, walls get painted, heads come off, and the dead can still be popped.
const Gore = {
  bits: ['fx_gut', 'fx_rib', 'fx_arm', 'fx_eye', 'fx_brain', 'fx_gut'],
  chunk(tex, x, y, z, sec, dx = 0, dz = 0, v = 5) { const a = rnd(TAU), s = rnd(1.5, v); FX.part({ tex, x, y, z, vx: Math.cos(a) * s + dx * v, vy: rnd(3, 7.5), vz: Math.sin(a) * s + dz * v, g: 14, life: rnd(5, 9), size: tex === 'fx_eye' ? 0.15 : rnd(0.28, 0.42), bounce: 0.35, sec, splat: 0.8, trail: true }); },
  // paint whatever is nearby in every direction
  paint(x, y, z, sec, n = 8, reach = 3.4) { for (let i = 0; i < n; i++) { const a = rnd(TAU), e = rnd(-0.8, 0.75), c = Math.cos(e), h = G.world.ray(x, y, z, Math.cos(a) * c, Math.sin(e), Math.sin(a) * c, reach, { sector: sec }); if (h.kind === 'wall' || h.kind === 'floor' || h.kind === 'ceil') R.decal(pick(['gore0', 'gore1', 'fx_splat']), h.x, h.y, h.z, h.nx, h.ny, h.nz, rnd(0.6, 1.5) * (1.2 - h.t / reach / 2), h.sector); } },
  burst(e, i = {}, big = 1) {
    const x = e.x, y = e.y + e.h * 0.55, z = e.z, s = e.sec; FX.gibs(x, y, z, s, 9 * big | 0); for (let k = 0; k < 6 * big; k++) this.chunk(pick(this.bits), x, y, z, s, (i.dx || 0) * 0.6, (i.dz || 0) * 0.6, 6); this.chunk('fx_eye', x, y + 0.5, z, s); this.chunk('fx_eye', x, y + 0.5, z, s); if (e.type === 'goon' || e.type === 'enforcer') this.chunk('fx_hat', x, y + 0.8, z, s);
    this.paint(x, y, z, s, 7 * big | 0); R.decal('gore0', x, G.world.fl(s, x, z), z, 0, 1, 0, 2.2 * big, s); this.visor(x, z, 0.8 * big);
  },
  headPop(e, i) { const y = e.y + 1.55; e.headless = true; FX.goo(e.x, y, e.z, 20, i.dx || 0, i.dz || 0, e.sec); for (const t of ['fx_brain', 'fx_brain', 'fx_eye', 'fx_eye']) this.chunk(t, e.x, y, e.z, e.sec, (i.dx || 0) * 0.5, (i.dz || 0) * 0.5, 4); if (e.type === 'goon' || e.type === 'enforcer') this.chunk('fx_hat', e.x, y + 0.3, e.z, e.sec, 0, 0, 2); this.paint(e.x, y, e.z, e.sec, 3, 3); this.visor(e.x, e.z, 0.5); e.neckT = 1.6; },
  // a severed neck keeps pumping for a moment
  spurt(e, dt) { if (!(e.neckT > 0)) return; e.neckT -= dt; if (Math.random() < dt * 40 * e.neckT) { const k = clamp(1 - e.t * 2.4, 0.12, 1), b = 1 - k; FX.part({ tex: 'fx_goo', x: e.x - fwdX(e.yaw) * b * 1.3, y: e.y + 1.45 * k, z: e.z - fwdZ(e.yaw) * b * 1.3, vx: rnd(-0.8, 0.8), vy: rnd(1.5, 3.4), vz: rnd(-0.8, 0.8), g: 10, life: 0.9, size: 0.12, sec: e.sec, splat: 0.4 }); } },
  // goo on your goggles when it happens in your face
  visor(x, z, k = 1) { const p = G.player, d = Math.hypot(p.x - x, p.z - z); if (d > 3.6 || !HUD.goo) return; for (let i = 0; i < (4 - d) * 2.4 * k; i++) HUD.goo.push({ x: Math.random(), y: Math.random() * 0.75, r: rnd(3, 13), t: rnd(1.6, 3.4), v: rnd(0.01, 0.05), s: (rnd(99)) | 0 }); if (HUD.goo.length > 26) HUD.goo.splice(0, HUD.goo.length - 26); },
  // explosions and point-blank fire finish off what is lying around
  corpses(x, y, z, rad) { for (const e of G.enemies) if (e.dead && !e.gibbed && !e.T.boss && e.t > 0.25 && Math.abs(e.y - y) < 2 && Math.hypot(e.x - x, e.z - z) < rad) { e.gibbed = true; e.h = 0.5; this.burst(e, {}, 0.8); e.h = e.T.h; if (!G.flags.corpse) { G.flags.corpse = true; G.say('HE LOOKED LIKE HE WAS STILL THINKING ABOUT IT.'); } } },
};
