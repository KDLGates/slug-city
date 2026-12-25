'use strict';
// ================================================================
// Interactive props. Each type sets a collision box, a material, a mesh
// builder and whatever it does when used, shot, kicked or blown up.
// `r` is quarter turns: 0 faces +z (south), 1 +x, 2 -z, 3 -x.
// ================================================================
class Prop {
  constructor(type, x, z, o = {}) {
    const W = G.world;
    Object.assign(this, { type, x, z, o, r: o.r || 0, hw: 0.5, hd: 0.5, h: 1, hp: Infinity, mat: 'wood', solid: true, shootable: true, alive: true, pen: false, seeThru: false, dyn: false, label: null, build: null });
    this.sec = W.find(x, z);
    this.y = o.y !== undefined ? o.y : W.fl(this.sec, x, z);
    TYPES[type](this, o);
    if (o.hp) this.hp = o.hp;
    this.hp0 = this.hp;
    this.bounds();
    this.rebuild();
    W.props.push(this);
  }
  bounds() {
    const odd = this.r & 1, w = odd ? this.hd : this.hw, d = odd ? this.hw : this.hd;
    this.x0 = this.x - w; this.x1 = this.x + w; this.z0 = this.z - d; this.z1 = this.z + d; this.y0 = this.y; this.y1 = this.y + this.h;
  }
  place() { if (this.mesh) { this.mesh.position.set(this.x, this.y, this.z); this.mesh.rotation.y = (this.r * Math.PI) / 2; } }
  rebuild() {
    if (this.mesh) { R.scene.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh = null; }
    if (!this.build || !this.alive) return;
    const b = new GeoB(this.sec.idx); this.build(b);
    if (!b.idx.length) return;
    this.mesh = b.mesh(); this.place(); R.scene.add(this.mesh);
  }
  hit(dmg, h, kind) {
    if (this.onHit && this.onHit(dmg, h, kind) === false) return;
    if (this.hp === Infinity) return;
    this.hp -= dmg;
    if (this.hp <= 0) this.destroy(kind, h);
  }
  destroy(kind, h) {
    if (!this.alive) return;
    this.alive = false;
    if (this.mesh) { R.scene.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh = null; }
    R.clearDecals(this);
    const cx = this.x, cy = this.y + this.h / 2, cz = this.z, n = clamp(Math.round(this.hw * this.hd * this.h * 26) + 5, 5, 26);
    const T = { wood: 'fx_splinter', glass: 'fx_shard', metal: 'fx_metal', stone: 'fx_chip', tile: 'fx_chip', soft: 'fx_leaf' }[this.mat] || 'fx_chip';
    for (let i = 0; i < n; i++) FX.part({ tex: T, x: rnd(this.x0, this.x1), y: rnd(this.y0, this.y1), z: rnd(this.z0, this.z1), vx: rnd(-3, 3), vy: rnd(0.5, 4), vz: rnd(-3, 3), g: 11, life: rnd(0.8, 2), size: rnd(0.08, 0.26), bounce: 0.3, sec: this.sec });
    Snd.play(this.mat === 'glass' ? 'glass' : this.mat === 'metal' ? 'clang' : 'crash', this);
    if (this.onDestroy) this.onDestroy(kind, h);
    if (this.o.drop) spawnPickup(this.o.drop, cx, cz, this.y);
    if (this.solid) G.navDirty(this.x0 - 0.6, this.z0 - 0.6, this.x1 + 0.6, this.z1 + 0.6);
  }
  remove() { this.alive = false; if (this.mesh) { R.scene.remove(this.mesh); this.mesh = null; } R.clearDecals(this); }
  // facing vector
  get fx() { return [0, 1, 0, -1][this.r]; }
  get fz() { return [1, 0, -1, 0][this.r]; }
}
const prop = (type, x, z, o) => new Prop(type, x, z, o);
const heal = (n, max = 100) => { const p = G.player; if (p.hp >= max) return false; p.hp = Math.min(max, p.hp + n); Snd.play('heal'); return true; };
const boomProp = (p, rad, dmg, delay = 0.13) => { p.onDestroy = () => FX.after(delay, () => FX.explode(p.x, p.y + p.h * 0.5, p.z, rad, dmg, { src: 'prop' })); };
// burn for a while, then go up
const cookOff = (p, rad, dmg, at, onBlow) => {
  p.onHit = (d, h, kind) => {
    if (p.burnt) return false;
    p.fuel = (p.fuel === undefined ? at : p.fuel) - (kind === 'kick' ? 2 : d);
    if (p.fuel <= 0 && !p.cook) p.cook = kind === 'blast' ? 0.25 : 2.6;
    return false;
  };
  p.onBlast = true;
  p.tick = (dt) => {
    if (p.burnt) { if (Math.random() < dt * 3 && p.smokeT > 0) { p.smokeT -= dt * 3; FX.smoke(p.x + rnd(-0.6, 0.6), p.y1, p.z + rnd(-0.4, 0.4), p.sec, 0.5, 1.8); } return; }
    if (!p.cook) return;
    p.cook -= dt;
    if (Math.random() < dt * 30) FX.part({ frames: ['fx_fire0', 'fx_fire1', 'fx_fire0'], x: rnd(p.x0, p.x1), y: p.y1 - 0.4, z: rnd(p.z0, p.z1), vy: rnd(1, 2.4), life: 0.5, size: rnd(0.4, 0.9), sec: p.sec });
    if (Math.random() < dt * 5) { Snd.play('fire', p); FX.light(p.x, p.y1, p.z, 6, [1, 0.5, 0.15], 0.25); }
    if (p.cook <= 0) { p.burnt = true; p.smokeT = 30; R.clearDecals(p); p.rebuild(); FX.explode(p.x, p.y + 0.8, p.z, rad, dmg, { src: 'prop' }); if (onBlow) onBlow(); }
  };
};

const TYPES = {
  // ---------------------------------------------------------------- cover
  crate(p) { p.hw = p.hd = 0.55; p.h = 1.1; p.hp = 90; p.pen = true; p.build = (b) => b.box(-0.55, 0, -0.55, 0.55, 1.1, 0.55, 'crate', { fit: true }); },
  cratemetal(p) { p.hw = p.hd = 0.6; p.h = 1.2; p.mat = 'metal'; p.build = (b) => b.box(-0.6, 0, -0.6, 0.6, 1.2, 0.6, 'cratemetal', { fit: true }); },
  barrier(p) { p.hw = 1.2; p.hd = 0.28; p.h = 1.08; p.mat = 'stone'; p.build = (b) => { b.box(-1.2, 0, -0.28, 1.2, 0.35, 0.28, 'concrete'); b.box(-1.2, 0.35, -0.15, 1.2, 1.08, 0.15, 'concrete'); b.box(-1.21, 0.7, -0.16, 1.21, 0.9, 0.16, 'hazard'); }; },
  sandbags(p) { p.hw = 1.1; p.hd = 0.35; p.h = 1.05; p.mat = 'soft'; p.build = (b) => { b.box(-1.1, 0, -0.35, 1.1, 0.75, 0.35, 'sand'); b.box(-1.0, 0.75, -0.26, 1.0, 1.05, 0.26, 'sand'); }; },
  lowwall(p, o) { p.hw = o.w || 1.4; p.hd = 0.3; p.h = 1.15; p.mat = 'stone'; p.build = (b) => { b.box(-p.hw, 0, -0.3, p.hw, 1.05, 0.3, o.t || 'nest'); b.box(-p.hw - 0.05, 1.05, -0.35, p.hw + 0.05, 1.15, 0.35, 'concrete'); }; },
  column(p, o) {
    p.hw = p.hd = 0.6; p.h = o.h || 4; p.mat = 'stone'; p.hp = 420;
    p.build = (b) => { b.box(-0.6, 0, -0.6, 0.6, 0.4, 0.6, 'concrete'); b.cyl(0, 0, 0.4, p.h - 0.3, 0.48, 'concrete', null, 10, 0.44, { wrap: 2 }); b.box(-0.6, p.h - 0.3, -0.6, 0.6, p.h, 0.6, 'concrete'); };
    p.onDestroy = () => { for (let i = 0; i < 5; i++) FX.smoke(p.x + rnd(-0.6, 0.6), p.y + rnd(3), p.z + rnd(-0.6, 0.6), p.sec, 0.9, 1.4, 'fx_dust'); p.rubble = true; prop('rubble', p.x, p.z); };
  },
  rubble(p) { p.hw = p.hd = 0.6; p.h = 0.5; p.mat = 'stone'; p.build = (b) => { b.box(-0.6, 0, -0.6, 0.6, 0.35, 0.6, 'concrete'); b.box(-0.3, 0.35, -0.4, 0.4, 0.5, 0.2, 'concrete'); }; },
  dumpster(p) {
    p.hw = 1.1; p.hd = 0.6; p.h = 1.3; p.mat = 'metal'; p.label = 'RUMMAGE';
    p.build = (b) => { b.box(-1.1, 0.08, -0.6, 1.1, 1.15, 0.6, { front: 'dumpster', back: 'dumpster', left: 'dumpsterend', right: 'dumpsterend', top: 'black', bottom: 'black' }, { fit: true }); b.box(-1.12, 1.15, -0.62, 1.12, 1.3, 0.62, 'greenpaint'); };
    p.use = () => { if (p.done) return G.say(pick(['ONE DUMPSTER DIVE PER SHIFT.', 'I HAVE STANDARDS. LOW ONES.', 'NOT MY DIRTIEST TUESDAY.'])); p.done = true; Snd.play('crash', p, 0.5); G.say('SOMEBODY THREW OUT PERFECTLY GOOD AMMO.'); spawnPickup('bullets', p.x + p.fx * 1.1, p.z + p.fz * 1.1, p.y); spawnPickup('snack', p.x + p.fx * 1.1 + p.fz * 0.7, p.z + p.fz * 1.1 + p.fx * 0.7, p.y); };
  },
  car(p, o) {
    p.hw = 2; p.hd = 0.88; p.h = 1.38; p.mat = 'metal'; const t = o.t || 'carred';
    p.build = (b) => {
      const S = p.burnt ? 'charred' : t, C = p.burnt ? 'charred' : 'carglass', E = p.burnt ? 'charred' : 'carfront', top = p.burnt ? 'charred' : t === 'carred' ? 'redpaint' : t === 'carcab' ? 'gold' : 'greenpaint';
      b.box(-2, 0.2, -0.88, 2, 0.84, 0.88, { front: S, back: S, left: E, right: E, top, bottom: 'black' }, { fit: true });
      b.box(-0.95, 0.84, -0.74, 1.15, 1.34, 0.74, { side: C, top }, { fit: true });
      for (const x of [-1.32, 1.32]) for (const z of [-0.8, 0.62]) b.box(x - 0.3, 0, z, x + 0.3, 0.5, z + 0.18, 'black');
      if (t === 'carcab' && !p.burnt) b.box(-0.3, 1.34, -0.12, 0.4, 1.5, 0.12, 'ceillight', { fit: true });
    };
    cookOff(p, 5.5, 130, 230);
    p.label = 'HONK'; p.use = () => { if (p.burnt) return; Snd.play('locked', p, 1.4); G.noise(p.x, p.z, 16); G.say(pick(['HONK IF YOU HATE SLUGS.', 'KEYS ARE IN IT. SO IS THE SMELL.', 'ROOMY BACK SEAT. ASK ME HOW I KNOW.'])); };
  },
  table(p, o) {
    // The star of the show: flip it and it becomes cover facing away from you.
    p.hw = 0.8; p.hd = 0.5; p.h = 0.78; p.hp = 130; p.pen = true; p.label = 'FLIP TABLE';
    const flat = (b) => { b.box(-0.8, 0.7, -0.5, 0.8, 0.78, 0.5, 'darkwood'); for (const x of [-0.7, 0.62]) for (const z of [-0.42, 0.34]) b.box(x, 0, z, x + 0.08, 0.7, z + 0.08, 'black'); };
    const up = (b) => { b.box(-0.8, 0, -0.06, 0.8, 1.08, 0.04, 'darkwood'); for (const x of [-0.7, 0.62]) for (const y of [0.12, 0.86]) b.box(x, y, 0.04, x + 0.08, y + 0.08, 0.3, 'black'); };
    p.build = flat;
    const things = () => (p.r & 1 ? [[0, 0.3], [0.1, -0.3]] : [[0.3, 0], [-0.35, 0.1]]);
    p.tops = things().map(([dx, dz], i) => ({ dx, dz, t: ['fx_bottleg', 'fx_bottlec', 'fx_bottleb', 'fx_can'][(p.x * 3 + i * 5) & 3] }));
    p.sprites = (q) => { if (p.tops) for (const t of p.tops) q.tex(t.t, p.x + t.dx, p.y + 0.78, p.z + t.dz, 0.11, 0.26, p.sec.lightCur); };
    p.spill = () => { if (!p.tops) return; for (const t of p.tops) FX.burst(['fx_shard', 'fx_shard', 'fx_water'], 7, p.x + t.dx, p.y + 0.9, p.z + t.dz, 3, { size: 0.08, sec: p.sec }); p.tops = null; Snd.play('glass', p, 0.8); };
    p.flip = (ux, uz) => { // (ux,uz): from the table toward whoever flips it
      if (p.flipped || !p.alive) return;
      p.flipped = true; p.spill(); p.label = null; p.use = null;
      const alongX = Math.abs(ux) > Math.abs(uz);
      p.r = alongX ? (ux > 0 ? 1 : 3) : uz > 0 ? 0 : 2; // legs point at the user
      p.hw = 0.8; p.hd = 0.12; p.h = 1.08; p.build = up; p.bounds(); p.rebuild(); R.clearDecals(p);
      p.flipT = 0; Snd.play('crash', p); FX.burst('fx_dust', 6, p.x, p.y + 0.1, p.z, 1.6, { size: 0.25, g: 0, life: 0.5, sec: p.sec });
      G.navDirty(p.x - 1.6, p.z - 1.6, p.x + 1.6, p.z + 1.6);
    };
    p.tick = (dt) => { if (p.flipT !== undefined && p.flipT < 1 && p.mesh) { p.flipT = Math.min(1, p.flipT + dt * 5); p.mesh.rotation.x = 0; p.mesh.scale.y = 0.72 + 0.28 * p.flipT + Math.sin(p.flipT * Math.PI) * 0.12; } };
    p.use = () => { const u = G.player; p.flip(u.x - p.x, u.z - p.z); u.kickView(-0.02, 0); if (!G.flags.flip) { G.flags.flip = true; G.say('DINNER IS CANCELLED.'); } };
    p.onHit = (d, h, kind) => { if (kind === 'kick' && !p.flipped) { p.use(); return false; } if (p.tops && Math.random() < 0.5) p.spill(); };
    if (o.flipped !== undefined) { p.tops = null; const v = [[0, 1], [1, 0], [0, -1], [-1, 0]][o.flipped]; FX.after(0, () => p.flip(v[0], v[1])); }
  },
  sofa(p) { p.hw = 1.1; p.hd = 0.42; p.h = 0.95; p.mat = 'soft'; p.hp = 160; p.pen = true; p.build = (b) => { b.box(-1.1, 0.1, -0.42, 1.1, 0.45, 0.42, 'leather'); b.box(-1.1, 0.45, -0.42, 1.1, 0.95, -0.16, 'leather'); for (const s of [-1.1, 0.92]) b.box(s, 0.45, -0.42, s + 0.18, 0.66, 0.42, 'leather'); }; },
  shelf(p, o) { p.hw = o.w || 1.2; p.hd = 0.28; p.h = 2.0; p.hp = 200; p.pen = true; p.build = (b) => b.box(-p.hw, 0, -0.28, p.hw, 2, 0.28, { all: 'shelf', left: 'darkwood', right: 'darkwood', top: 'darkwood' }); },
  counter(p, o) { p.hw = o.w || 1.2; p.hd = 0.4; p.h = 1.05; p.mat = o.t ? 'wood' : 'metal'; p.build = (b) => { b.box(-p.hw, 0, -0.38, p.hw, 0.98, 0.38, o.t || 'steel'); b.box(-p.hw - 0.03, 0.98, -0.42, p.hw + 0.03, 1.05, 0.42, o.t ? 'planks' : 'chrome'); }; },

  // ---------------------------------------------------------------- things that go bang
  barrel(p) { p.hw = p.hd = 0.33; p.h = 1.0; p.mat = 'metal'; p.hp = 28; p.build = (b) => b.cyl(0, 0, 0, 1, 0.33, 'barrel', 'redpaint', 9, 0.33, { wrap: 2 }); boomProp(p, 5.2, 150); },
  propane(p) { p.hw = p.hd = 0.2; p.h = 0.7; p.mat = 'metal'; p.hp = 14; p.build = (b) => { b.cyl(0, 0, 0, 0.55, 0.19, 'white', 'white', 8); b.cyl(0, 0, 0.55, 0.7, 0.07, 'gold', 'gold', 6); b.sign(0, 0.3, 0.18, 0, 1, 0.22, 0.22, 'signhazard'); }; boomProp(p, 4.4, 120, 0.18); },
  tanker(p) {
    p.hw = 1.15; p.hd = 3.4; p.h = 3.1; p.mat = 'metal';
    p.build = (b) => {
      const T = p.burnt ? 'charred' : 'tanker';
      b.box(-1.1, 0.75, -3.4, 1.1, 0.95, 1.6, 'black'); b.box(-1.15, 0.95, -3.4, 1.15, 3.1, 1.5, { left: T, right: T, front: p.burnt ? 'charred' : 'chrome', back: p.burnt ? 'charred' : 'signhazard', top: p.burnt ? 'charred' : 'chrome' }, { fit: true });
      b.box(-1.05, 0.5, 1.75, 1.05, 2.5, 3.4, { side: p.burnt ? 'charred' : 'redpaint', top: p.burnt ? 'charred' : 'redpaint', front: p.burnt ? 'charred' : 'carfront' }, { fit: true });
      for (const z of [-2.8, -1.7, 2.3]) for (const x of [-1.15, 0.85]) b.box(x, 0, z, x + 0.3, 0.9, z + 0.9, 'black');
    };
    cookOff(p, 9.5, 420, 60, () => { G.quake(1.6); FX.after(0.15, () => { for (const b of G.breakwalls) if (b.big) b.blow(); }); G.flags.tanker = true; });
    p.label = 'READ LABEL'; p.use = () => { if (!p.burnt) G.say('"KEEP AWAY FROM BULLETS." YOU GOT IT, BOSS.'); };
  },

  // ---------------------------------------------------------------- street furniture
  trash(p) {
    p.hw = p.hd = 0.27; p.h = 0.78; p.mat = 'metal'; p.hp = 60; p.dyn = true; p.vx = p.vz = 0;
    p.build = (b) => { b.cyl(0, 0, 0, 0.7, 0.24, 'corr', null, 8, 0.27, { wrap: 0.75 }); b.cyl(0, 0, 0.7, 0.78, 0.29, 'chrome', 'chrome', 8); };
    p.body = { x: p.x, z: p.z, y: p.y, r: 0.27, h: 0.7, sec: p.sec };
    p.onHit = (d, h, kind) => { const k = kind === 'kick' ? 9 : kind === 'blast' ? 10 : 2.4; const dx = h.dx !== undefined ? h.dx : -h.nx, dz = h.dz !== undefined ? h.dz : -h.nz; p.vx += dx * k; p.vz += dz * k; Snd.play('clang', p, 0.8); G.noise(p.x, p.z, 9); if (kind === 'kick') return false; };
    p.tick = (dt) => {
      const v = Math.hypot(p.vx, p.vz); if (v < 0.15) { p.vx = p.vz = 0; return; }
      const b = p.body; if (G.world.slide(b, p.vx * dt, p.vz * dt, p)) { p.vx *= -0.5; p.vz *= -0.5; if (v > 2) Snd.play('clang', p, 0.6); }
      for (const e of G.enemies) if (!e.dead && v > 4 && Math.hypot(e.x - b.x, e.z - b.z) < e.r + 0.4) { e.hurt(18, { dx: p.vx / v, dz: p.vz / v, src: 'player', stagger: true }); p.vx *= -0.3; p.vz *= -0.3; }
      p.x = b.x; p.z = b.z; p.sec = b.sec; p.y = b.y = G.world.fl(b.sec, b.x, b.z); p.bounds(); p.place(); const f = Math.exp(-2.6 * dt); p.vx *= f; p.vz *= f;
    };
  },
  hydrant(p) {
    p.hw = p.hd = 0.18; p.h = 0.72; p.mat = 'metal'; p.hp = 24;
    p.build = (b) => { b.cyl(0, 0, 0, 0.12, 0.2, 'redpaint', 'redpaint', 8); if (!p.burst) { b.cyl(0, 0, 0.1, 0.6, 0.13, 'redpaint', null, 8); b.cyl(0, 0, 0.6, 0.72, 0.14, 'redpaint', 'redpaint', 8, 0.07); b.box(-0.22, 0.34, -0.06, 0.22, 0.46, 0.06, 'gold'); } };
    p.destroy = () => { p.burst = true; p.hp = Infinity; p.solid = false; p.h = 0.3; p.bounds(); p.rebuild(); R.clearDecals(p); Snd.play('clang', p); Snd.play('water', p); p.label = 'DRINK'; };
    p.tick = (dt) => {
      if (!p.burst) return;
      FX.spray(p.x, p.y + 0.2, p.z, p.sec, 8.5); if (Math.random() < dt * 2.5) Snd.play('water', p, 0.6);
      const u = G.player; if (Math.hypot(u.x - p.x, u.z - p.z) < 0.6 && u.y < p.y + 3.2) { u.vy = Math.min(u.vy + 42 * dt, 7.5); u.ground = false; if (!G.flags.geyser) { G.flags.geyser = true; G.say('WHO NEEDS A LADDER?'); } }
    };
    p.use = () => { if (!p.burst) return; if (!heal(2)) G.say('I AM NOW MOSTLY HYDRANT.'); };
  },
  streetlamp(p, o) {
    p.hw = p.hd = 0.1; p.h = 4.6; p.mat = 'metal'; const c = o.c || [1, 0.78, 0.45];
    const L = FX.lamp(p.x + p.fx * 0.9, p.y + 4.1, p.z + p.fz * 0.9, 7.5, c, 1.1), G2 = FX.lamp(p.x + p.fx * 0.9, p.y + 0.8, p.z + p.fz * 0.9, 4.2, c, 0.6);
    p.build = (b) => { b.box(-0.07, 0, -0.07, 0.07, 4.5, 0.07, 'black'); b.box(-0.16, 0, -0.16, 0.16, 0.3, 0.16, 'black'); b.box(-0.05, 4.4, 0, 0.05, 4.5, 1.1, 'black'); b.box(-0.18, 4.28, 0.6, 0.18, 4.42, 1.2, { all: 'black', bottom: p.out ? 'black' : 'ceillight' }, { fit: true }); };
    if (o.flick) p.tick = () => { if (p.out) return; const on = Math.sin(G.time * 19 + p.x) + Math.sin(G.time * 41) + Math.sin(G.time * 1.3) * 1.4 < 1.1; L.k = on ? 1.1 : 0.12; G2.k = on ? 0.6 : 0.06; };
    p.onHit = (d, h) => { if (!p.out && h.y > p.y + 3.6) { p.out = true; L.k = G2.k = 0; p.rebuild(); Snd.play('glass', p); FX.burst(['fx_shard', 'fx_spark'], 12, p.x + p.fx * 0.9, p.y + 4.2, p.z + p.fz * 0.9, 3, { sec: p.sec }); } return false; };
  },
  phone(p) { p.hw = 0.45; p.hd = 0.3; p.h = 2; p.mat = 'metal'; p.label = 'ANSWER'; p.build = (b) => { b.box(-0.45, 0, -0.3, 0.45, 2, 0.1, { all: 'metal', front: 'phone' }, { fit: true }); b.box(-0.45, 1.85, -0.3, 0.45, 2.0, 0.3, 'metal'); }; p.tick = (dt) => { p.t = (p.t || 0) - dt; const u = G.player; if (p.t < 0 && !p.done && Math.hypot(u.x - p.x, u.z - p.z) < 12) { p.t = 2.6; Snd.play('ring', p, 0.9); } }; p.use = () => { Snd.play('click', p); G.say(p.done ? 'DIAL TONE. STORY OF MY LIFE.' : '"HELLO, EXTERMINATOR? YES. HOW MANY? ...HOW BIG?"'); p.done = true; }; },
  fence(p, o) { p.hw = o.w || 1; p.hd = 0.05; p.h = 2.4; p.mat = 'metal'; p.hp = 40; p.seeThru = p.pen = true; p.label = 'KICK IT [F]'; p.build = (b) => { b.box(-p.hw, 0, -0.03, p.hw, 2.3, 0.03, 'screenfence', { skip: 'top left right bottom' }); b.box(-p.hw, 2.3, -0.05, p.hw, 2.4, 0.05, 'metal'); b.box(-p.hw, 0, -0.05, -p.hw + 0.08, 2.3, 0.05, 'metal'); b.box(p.hw - 0.08, 0, -0.05, p.hw, 2.3, 0.05, 'metal'); }; p.onHit = (d, h, k) => { Snd.play('clang', p, 0.8); if (k === 'kick') { p.hp = 0; G.say('FRONT DOOR.'); } else if (k !== 'blast') return false; }; p.use = () => G.hint('PRESS F TO KICK'); },

  // ---------------------------------------------------------------- bar fun
  stool(p) { p.hw = p.hd = 0.2; p.h = 0.72; p.hp = 14; p.pen = true; p.build = (b) => { b.cyl(0, 0, 0.64, 0.72, 0.21, 'leather', 'leather', 8); b.cyl(0, 0, 0.04, 0.64, 0.035, 'chrome', null, 5); b.cyl(0, 0, 0, 0.05, 0.17, 'chrome', 'chrome', 8); }; },
  bottle(p, o) {
    p.hw = p.hd = 0.05; p.h = 0.27; p.mat = 'glass'; p.solid = false; p.hp = 1; p.pen = true; p.seeThru = true; const t = o.t || pick(['fx_bottleg', 'fx_bottleb', 'fx_bottlec']);
    p.sprites = (q) => q.tex(t, p.x, p.y, p.z, 0.12, 0.28, p.sec.lightCur);
    p.onDestroy = () => { FX.burst(['fx_shard', 'fx_water'], 8, p.x, p.y + 0.15, p.z, 2.6, { size: 0.07, sec: p.sec }); G.flags.bottles = (G.flags.bottles || 0) + 1; if (G.flags.bottles === 10) G.say('LAST CALL!'); };
  },
  pooltable(p) {
    p.hw = 1.25; p.hd = 0.7; p.h = 0.92; p.mat = 'wood'; p.label = 'BREAK';
    p.build = (b) => { b.box(-1.25, 0.55, -0.7, 1.25, 0.84, 0.7, 'darkwood', { skip: 'top' }); b.box(-1.17, 0.8, -0.62, 1.17, 0.84, 0.62, { top: 'felt', all: 'felt' }, { fit: true }); for (const s of [-1, 1]) { b.box(-1.25, 0.84, s > 0 ? 0.62 : -0.7, 1.25, 0.92, s > 0 ? 0.7 : -0.62, 'planks'); b.box(s > 0 ? 1.17 : -1.25, 0.84, -0.62, s > 0 ? 1.25 : -1.17, 0.92, 0.62, 'planks'); } for (const x of [-1.1, 0.95]) for (const z of [-0.55, 0.4]) b.box(x, 0, z, x + 0.15, 0.55, z + 0.15, 'darkwood'); };
    p.balls = [{ x: -0.7, z: 0, i: 0 }]; let n = 1;
    for (let row = 0; row < 4 && n < 9; row++) for (let k = 0; k <= row && n < 9; k++) p.balls.push({ x: 0.45 + row * 0.095, z: (k - row / 2) * 0.108, i: n++ });
    p.balls.forEach((b) => (b.vx = b.vz = 0));
    const W2L = (x, z) => (p.r & 1 ? [z - p.z, -(x - p.x)] : [x - p.x, z - p.z]), L2W = (x, z) => (p.r & 1 ? [p.x - z, p.z + x] : [p.x + x, p.z + z]);
    p.sprites = (q) => { for (const b of p.balls) { const [x, z] = L2W(b.x, b.z); q.tex('ball' + b.i, x, p.y + 0.84, z, 0.1, 0.1, p.sec.lightCur); } };
    p.use = () => { const c = p.balls.find((b) => b.i === 0); if (!c) return; const u = G.player, [dx, dz] = p.r & 1 ? [fwdZ(u.yaw), -fwdX(u.yaw)] : [fwdX(u.yaw), fwdZ(u.yaw)]; c.vx = dx * 5; c.vz = dz * 5; Snd.play('ball', p, 1.3); if (!G.flags.pool) { G.flags.pool = true; G.say("IT'S ALL IN HOW YOU STROKE IT."); } };
    p.onHit = (d, h, kind) => { const [lx, lz] = W2L(h.x, h.z); for (const b of p.balls) { const ex = b.x - lx, ez = b.z - lz, q = Math.hypot(ex, ez) + 0.05; const k = kind === 'kick' || kind === 'blast' ? 3 : h.ny > 0.5 ? 1.2 / q : 0.4; b.vx += (ex / q) * k * rnd(0.5, 1); b.vz += (ez / q) * k * rnd(0.5, 1); } };
    p.tick = (dt) => {
      if (!p.balls.some((b) => b.vx || b.vz)) return;
      for (let s = 0; s < 3; s++) {
        const h = dt / 3;
        for (const b of p.balls) {
          b.x += b.vx * h; b.z += b.vz * h; const f = Math.exp(-0.75 * h); b.vx *= f; b.vz *= f; if (Math.hypot(b.vx, b.vz) < 0.03) b.vx = b.vz = 0;
          for (const px of [-1.13, 0, 1.13]) for (const pz of [-0.58, 0.58]) if (Math.hypot(b.x - px, b.z - pz) < 0.1) b.gone = true;
          if (Math.abs(b.x) > 1.12 && !b.gone) { b.x = Math.sign(b.x) * 1.12; b.vx *= -0.8; } if (Math.abs(b.z) > 0.57 && !b.gone) { b.z = Math.sign(b.z) * 0.57; b.vz *= -0.8; }
        }
        for (let i = 0; i < p.balls.length; i++) for (let j = i + 1; j < p.balls.length; j++) {
          const a = p.balls[i], b = p.balls[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d > 0.1 || d < 1e-6) continue;
          const nx = dx / d, nz = dz / d, rel = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz, push = (0.1 - d) / 2; a.x -= nx * push; a.z -= nz * push; b.x += nx * push; b.z += nz * push;
          if (rel > 0) { a.vx -= rel * nx * 0.96; a.vz -= rel * nz * 0.96; b.vx += rel * nx * 0.96; b.vz += rel * nz * 0.96; Snd.play('ball', p, clamp(rel / 3, 0.15, 1)); }
        }
      }
      for (const b of p.balls.filter((b) => b.gone)) { Snd.play('wood', p, 0.8); if (b.i === 0) { b.gone = false; b.x = -0.7; b.z = 0; b.vx = b.vz = 0; } }
      p.balls = p.balls.filter((b) => !b.gone);
      if (p.balls.length === 1 && !p.won) { p.won = true; Snd.play('coin'); G.say('RACK EM. HUSTLER BONUS!'); spawnPickup('vest', p.x + 1.8, p.z, p.y); G.player.score += 5000; }
    };
  },
  jukebox(p) { p.hw = 0.45; p.hd = 0.35; p.h = 1.5; p.mat = 'glass'; p.hp = 90; p.label = 'CHANGE TRACK'; const L = FX.lamp(p.x + p.fx * 0.8, p.y + 1, p.z + p.fz * 0.8, 3.2, [1, 0.5, 0.7], 0.7); p.build = (b) => b.box(-0.45, 0, -0.35, 0.45, 1.5, 0.35, { all: 'darkwood', front: 'juke' }, { fit: true }); p.tick = () => { L.c = [0.6 + 0.4 * Math.sin(G.time * 3), 0.5 + 0.3 * Math.sin(G.time * 3 + 2), 0.6 + 0.4 * Math.sin(G.time * 3 + 4)]; }; p.use = () => { Snd.play('click', p); Music.on = true; Music.setTrack(Music.track + 1); G.say('TRACK ' + (Music.track + 1) + ': ' + ['BRINE AND PUNISHMENT', 'SODIUM NIGHTS', 'SLOW DEATH BLUES', 'SURF, TURF AND REGRET', 'MEAT IS MURDER (EXTENDED)'][Music.track]); }; p.onDestroy = () => { L.k = 0; Music.on = false; Snd.play('static', p); G.say('EVERYONE IS A CRITIC.'); }; },
  arcade(p) { p.hw = 0.42; p.hd = 0.4; p.h = 1.8; p.mat = 'glass'; p.hp = 70; p.label = 'PLAY ZORP'; const L = FX.lamp(p.x + p.fx * 0.8, p.y + 1.2, p.z + p.fz * 0.8, 2.6, [0.4, 0.7, 1], 0.6); p.build = (b) => b.box(-0.42, 0, -0.4, 0.42, 1.8, 0.4, { all: 'arcadeside', front: 'arcadefront', top: 'black' }, { fit: true }); p.plays = 0; p.use = () => { p.plays++; Snd.play('coin', p); FX.after(0.4, () => Snd.play('arcade', p)); const s = (rnd(20, 99) | 0) * 10; G.player.score += s; G.say(p.plays === 3 ? 'HIGH SCORE! I LASTED FOUR WHOLE MINUTES.' : 'ZORP SCORE +' + s + '. GAME OVER, MAN.'); if (p.plays === 3) G.player.score += 2500; }; p.onDestroy = () => { L.k = 0; FX.burst('fx_spark', 14, p.x, p.y + 1.2, p.z, 5, { sec: p.sec }); spawnPickup('bullets', p.x + p.fx * 0.8, p.z + p.fz * 0.8, p.y); }; },
  vending(p) { p.hw = 0.5; p.hd = 0.4; p.h = 1.95; p.mat = 'metal'; p.hp = 110; p.stock = 3; p.label = 'BUY A BRINE'; const L = FX.lamp(p.x + p.fx * 0.9, p.y + 1.3, p.z + p.fz * 0.9, 3, [1, 0.5, 0.5], 0.6); p.build = (b) => b.box(-0.5, 0, -0.4, 0.5, 1.95, 0.4, { all: 'redpaint', front: 'vending', top: 'black' }, { fit: true }); const can = () => { if (p.stock-- <= 0) return false; Snd.play('clang', p, 0.7); spawnPickup('soda', p.x + p.fx * 0.85 + rnd(-0.3, 0.3), p.z + p.fz * 0.85 + rnd(-0.3, 0.3), p.y); return true; }; p.use = () => { Snd.play('coin', p); if (!can()) G.say('TOOK MY MONEY AND LEFT ME HANGING.'); }; p.onHit = (d, h, k) => { if (k === 'kick') { can(); return false; } }; p.onDestroy = () => { L.k = 0; while (p.stock > 0) can(); }; },
  tv(p, o) { p.hw = 0.42; p.hd = 0.2; p.h = 0.62; p.mat = 'glass'; p.hp = 12; p.solid = false; p.label = 'CHANGE CHANNEL'; p.ch = 0; const L = FX.lamp(p.x + p.fx * 0.6, p.y + 0.3, p.z + p.fz * 0.6, 2.6, [0.5, 0.7, 1], 0.6); p.build = (b) => { b.box(-0.42, 0, -0.2, 0.42, 0.62, 0.17, 'black'); const t = ['tvshow', 'tvstatic', 'screenoff'][p.ch]; b.sign(0, 0.31, 0.17, 0, 1, 0.72, 0.5, t, t === 'tvstatic' ? 2 : 0, 0.01); }; p.use = () => { p.ch = (p.ch + 1) % 3; L.k = p.ch === 2 ? 0 : 0.6; p.rebuild(); Snd.play('static', p); if (p.ch === 1) G.say('NOTHING ON BUT PROPAGANDA.'); }; p.onDestroy = () => { L.k = 0; FX.burst('fx_spark', 8, p.x, p.y + 0.3, p.z, 4, { sec: p.sec }); }; },
  piano(p) { p.hw = 0.85; p.hd = 0.4; p.h = 1.25; p.hp = 160; p.pen = true; p.label = 'PLAY'; p.n = 0; p.build = (b) => { b.box(-0.85, 0, -0.4, 0.85, 1.25, 0.1, 'darkwood'); b.box(-0.85, 0.65, 0.1, 0.85, 0.78, 0.4, { all: 'darkwood', top: 'keys' }, { fit: true }); for (const x of [-0.82, 0.72]) b.box(x, 0, 0.28, x + 0.1, 0.65, 0.38, 'darkwood'); }; const N = [262, 262, 311, 262, 349, 262, 392, 370, 349, 311, 262, 233, 196, 233, 262]; const note = (f, v = 0.35) => { if (!Snd.ctx) return; const b = Snd.bus(p, 1); if (b) { Snd.tone(b, { dur: 0.9, vol: v, type: 'triangle', f0: f }); Snd.tone(b, { dur: 0.5, vol: v * 0.4, f0: f * 2 }); } }; p.use = () => { note(N[p.n++ % N.length]); if (p.n === 15) G.say("THANK YOU, YOU'VE BEEN SLIMY."); }; p.onHit = () => { note(pick(N)); note(pick(N) * 1.06); }; },
  speaker(p) { p.hw = 0.4; p.hd = 0.4; p.h = 1.35; p.hp = 80; p.pen = true; p.build = (b) => b.box(-0.4, 0, -0.4, 0.4, 1.35, 0.4, { all: 'black', front: 'speaker' }, { fit: true }); },
  disco(p) {
    // Shoot the ball down. Gravity does the rest.
    p.hw = p.hd = 0.45; p.h = 0.9; p.mat = 'glass'; p.solid = false; p.hp = 1; p.vy = 0;
    const lamps = [0, 1, 2, 3].map((i) => FX.lamp(p.x, p.y - 3, p.z, 4.2, [[1, 0.3, 0.8], [0.3, 0.8, 1], [1, 0.8, 0.3], [0.4, 1, 0.5]][i], 0.9)), top = p.sec.c;
    p.build = (b) => { for (let i = 0; i < 4; i++) { const y0 = i * 0.225, r = (k) => Math.sqrt(Math.max(0.01, 0.2025 - (k - 0.45) ** 2)); b.cyl(0, 0, y0, y0 + 0.225, r(y0), 'disco', null, 10, r(y0 + 0.225), { wrap: 2 }); } if (!p.fall) b.box(-0.02, 0.88, -0.02, 0.02, top - p.y, 0.02, 'chrome'); };
    p.destroy = () => { if (p.fall) return; p.fall = true; p.hp = Infinity; p.rebuild(); Snd.play('clang', p); };
    p.tick = (dt) => {
      if (p.gone) return;
      if (p.mesh) p.mesh.rotation.y += dt * 0.8;
      lamps.forEach((l, i) => { const a = G.time * 0.9 + i * 1.57; l.x = p.x + Math.cos(a) * 2.8; l.z = p.z + Math.sin(a) * 2.8; l.y = p.sec.f + 0.5; });
      if (!p.fall) return;
      p.vy -= 18 * dt; p.y += p.vy * dt; p.bounds(); p.place(); const f = G.world.fl(p.sec, p.x, p.z);
      for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - p.x, e.z - p.z) < 1.1 && p.y < e.y + e.h) { e.hurt(400, { blast: true, dx: 0, dz: 0, src: 'player' }); G.say('SATURDAY NIGHT FLATLINE.'); }
      const u = G.player; if (Math.hypot(u.x - p.x, u.z - p.z) < 0.8 && p.y < u.y + u.h && !p.hitP) { p.hitP = true; u.hurt(35, p, 'crush'); }
      if (p.y <= f) { p.gone = true; lamps.forEach((l) => (l.k = 0)); p.alive = false; p.y = f; if (p.mesh) R.scene.remove(p.mesh); FX.burst(['fx_shard', 'fx_shard', 'fx_metal'], 50, p.x, f + 0.4, p.z, 7, { sec: p.sec, size: 0.12, up: 2, life: 1.6 }); FX.light(p.x, f + 1, p.z, 8, [1, 1, 1], 0.3); Snd.play('crash', p); Snd.play('glass', p, 1.5); G.player.shake += 0.4; G.noise(p.x, p.z, 20); }
    };
  },
  register(p) { p.hw = 0.25; p.hd = 0.22; p.h = 0.4; p.mat = 'metal'; p.solid = false; p.label = 'OPEN TILL'; p.build = (b) => { b.box(-0.25, 0, -0.22, 0.25, 0.2, 0.22, 'metal'); b.box(-0.25, 0.2, -0.22, 0.25, 0.4, 0, 'gold'); }; p.use = () => { Snd.play('ding', p); if (p.done) return G.say('EVEN THE MOTHS LEFT.'); p.done = true; G.player.score += 1000; G.say('EMERGENCY SURCHARGE. +$1000'); FX.burst('fx_leaf', 16, p.x, p.y + 0.4, p.z, 2.5, { size: 0.12, g: 4, up: 2, sec: p.sec }); }; },
  neon(p, o) { p.hw = o.w / 2; p.hd = 0.08; p.h = o.h; p.mat = 'glass'; p.solid = false; p.hp = o.tough ? Infinity : 20; const c = o.c || [1, 0.4, 0.7], L = o.dark ? null : FX.lamp(p.x + p.fx * 0.8, p.y + (o.ly || 0), p.z + p.fz * 0.8, o.lr || 5, c, o.lk || 0.9); p.build = (b) => { b.box(-p.hw, 0, -0.08, p.hw, p.h, 0.05, 'black'); b.sign(0, p.h / 2, 0.05, 0, 1, o.w, o.h, o.t, 0, 0.01); }; if (o.flick && L) p.tick = () => { L.k = (Math.sin(G.time * 17) + Math.sin(G.time * 31) > 1.2 ? 0.25 : 1) * L.base; }; p.onDestroy = () => { if (L) L.k = 0; p.tick = null; FX.burst('fx_spark', 14, p.x, p.y + p.h / 2, p.z, 4, { sec: p.sec }); }; },
  poster(p, o) { p.hw = (o.w || 0.9) / 2; p.hd = 0.02; p.h = o.h || 1.2; p.solid = p.shootable = false; p.build = (b) => b.sign(0, p.h / 2, 0, 0, 1, p.hw * 2, p.h, o.t); },

  // ---------------------------------------------------------------- plumbing
  toilet(p) {
    p.hw = 0.24; p.hd = 0.36; p.h = 0.8; p.mat = 'tile'; p.hp = 30; p.label = 'FLUSH';
    p.build = (b) => { if (p.broken) { b.box(-0.2, 0, -0.3, 0.2, 0.18, 0.2, 'white'); return; } b.box(-0.13, 0, -0.2, 0.13, 0.25, 0.2, 'white'); b.box(-0.2, 0.25, -0.15, 0.2, 0.4, 0.34, 'white'); b.box(-0.14, 0.401, -0.08, 0.14, 0.405, 0.26, 'black'); b.box(-0.22, 0.35, -0.34, 0.22, 0.8, -0.15, 'white'); };
    p.use = () => { if (p.broken) { if (!heal(1)) G.say('NO MORE. PLEASE.'); return; } Snd.play('flush', p); if (!p.used) { p.used = true; heal(10, 110); G.say('THE PAPERWORK IS FINISHED. +10'); } else G.say(pick(['STILL GOT IT.', 'COURTESY FLUSH.'])); };
    p.destroy = () => { if (p.broken) return; p.broken = true; p.hp = Infinity; p.h = 0.25; p.solid = false; p.bounds(); p.rebuild(); R.clearDecals(p); FX.burst('fx_chip', 16, p.x, p.y + 0.4, p.z, 4, { sec: p.sec, size: 0.12 }); Snd.play('crash', p); Snd.play('water', p); p.label = 'DRINK (REALLY?)'; };
    p.tick = (dt) => { if (p.broken) { FX.spray(p.x, p.y + 0.2, p.z, p.sec, 4.2); if (Math.random() < dt * 2) Snd.play('water', p, 0.4); } };
  },
  urinal(p) { TYPES.toilet(p); p.hw = 0.2; p.hd = 0.18; p.h = 0.75; p.y += 0.45; p.build = (b) => { if (p.broken) { b.box(-0.05, 0.1, -0.18, 0.05, 0.2, 0, 'chrome'); return; } b.box(-0.2, 0, -0.18, 0.2, 0.75, -0.06, 'white'); b.box(-0.2, 0, -0.06, 0.2, 0.22, 0.18, 'white'); b.box(-0.2, 0.22, -0.06, -0.14, 0.7, 0.08, 'white'); b.box(0.14, 0.22, -0.06, 0.2, 0.7, 0.08, 'white'); b.box(-0.03, 0.75, -0.18, 0.03, 0.95, -0.12, 'chrome'); }; },
  sink(p) { p.hw = 0.35; p.hd = 0.25; p.h = 0.9; p.mat = 'tile'; p.hp = 40; p.label = 'WASH UP'; p.build = (b) => { b.box(-0.08, 0, -0.2, 0.08, 0.7, 0, 'white'); b.box(-0.35, 0.7, -0.25, 0.35, 0.9, 0.25, { all: 'white', top: 'chrome' }); b.box(-0.03, 0.9, -0.22, 0.03, 1.05, -0.05, 'chrome'); }; p.use = () => { Snd.play('water', p); for (let i = 0; i < 6; i++) FX.part({ tex: 'fx_water', x: p.x + p.fx * -0.05, y: p.y + 1, z: p.z + p.fz * -0.05, vy: 0, g: 8, life: 0.25 + i * 0.05, size: 0.06, sec: p.sec }); G.say(G.flags.wash ? 'STILL A PROFESSIONAL.' : 'SAFETY FIRST. THEN VIOLENCE.'); G.flags.wash = true; }; },
  stall(p, o) { p.hw = o.w || 0.75; p.hd = 0.04; p.h = 1.95; p.mat = 'metal'; p.hp = 80; p.pen = true; p.build = (b) => b.box(-p.hw, 0.15, -0.04, p.hw, 1.95, 0.04, 'greenpaint'); },
  mirror(p, o) {
    p.hw = o.w / 2; p.hd = 0.04; p.h = o.h; p.mat = 'glass'; p.solid = false; p.hp = 50; p.label = 'ADMIRE';
    p.build = (b) => { b.box(-p.hw - 0.05, -0.05, -0.04, p.hw + 0.05, p.h + 0.05, 0.02, 'chrome'); };
    const m = new THREE.ShaderMaterial({ uniforms: { t: { value: R.mirrorRT.texture }, res: { value: new THREE.Vector2(1, 1) } }, side: THREE.DoubleSide, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D t; uniform vec2 res; void main(){ gl_FragColor = vec4(texture2D(t, gl_FragCoord.xy / res).rgb * vec3(0.86, 0.95, 0.95), 1.0); }' });
    p.glass = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), m); p.glass.position.set(p.x + p.fx * 0.03, p.y + p.h / 2, p.z + p.fz * 0.03); p.glass.rotation.y = (p.r * Math.PI) / 2; R.scene.add(p.glass);
    p.plane = { x: p.x + p.fx * 0.03, z: p.z + p.fz * 0.03, nx: p.fx, nz: p.fz }; G.mirrors.push(p);
    p.use = () => G.say(pick(['LICENSED. BONDED. GORGEOUS.', 'STILL GOT IT. NOT SURE WHERE.', 'WHO LET THIS GUY HAVE A SHOTGUN?', 'ORANGE IS MY COLOR.']));
    p.onDestroy = () => { R.scene.remove(p.glass); G.say('SEVEN YEARS OF BAD LUCK. FOR THEM.'); };
  },

  // ---------------------------------------------------------------- kitchen / office
  stove(p) { p.hw = 0.5; p.hd = 0.4; p.h = 1.0; p.mat = 'metal'; p.label = 'LIGHT BURNER'; const L = FX.lamp(p.x, p.y + 1.3, p.z, 3.4, [0.4, 0.6, 1], 0); p.build = (b) => b.box(-0.5, 0, -0.4, 0.5, 1.0, 0.4, { all: 'steel', front: 'ovenfront', top: 'stovetop' }, { fit: true }); p.use = () => { p.lit = !p.lit; L.k = p.lit ? 0.8 : 0; Snd.play(p.lit ? 'gas' : 'click', p); if (p.lit) G.say('NOTHING BEATS A SLOW SIMMER.'); }; p.tick = (dt) => { if (p.lit) { if (Math.random() < dt * 26) FX.part({ frames: ['fx_plasma', 'fx_fire0', 'fx_fire1'], x: p.x + rnd(-0.3, 0.3), y: p.y + 1.02, z: p.z + rnd(-0.2, 0.2), vy: 0.8, life: 0.3, size: 0.2, sec: p.sec }); const u = G.player; if (Math.hypot(u.x - p.x, u.z - p.z) < 0.7 && u.y > p.y + 0.8) u.hurt(20 * dt, p, 'fire'); } }; },
  fridge(p) { p.hw = 0.5; p.hd = 0.42; p.h = 2; p.mat = 'metal'; p.label = 'RAID FRIDGE'; p.build = (b) => b.box(-0.5, 0, -0.42, 0.5, 2, 0.42, { all: 'steel', front: 'fridge' }, { fit: true }); p.use = () => { Snd.play('click', p); if (p.done) return G.say('JUST MUSTARD AND REGRET.'); p.done = true; spawnPickup('medkit', p.x + p.fx * 0.9, p.z + p.fz * 0.9, p.y); G.say('WHO KEEPS A MEDKIT BY THE MAYO?'); }; },
  microwave(p) { p.hw = 0.3; p.hd = 0.2; p.h = 0.34; p.mat = 'metal'; p.solid = false; p.hp = 20; p.label = 'START'; p.build = (b) => { b.box(-0.3, 0, -0.2, 0.3, 0.34, 0.2, 'chrome'); b.sign(-0.06, 0.17, 0.2, 0, 1, 0.4, 0.24, p.on ? 'ceillight' : 'screenoff'); }; p.use = () => { if (p.on) return; p.on = true; p.rebuild(); Snd.play('lift', p, 0.5); FX.after(2.5, () => { if (!p.alive) return; p.on = false; p.rebuild(); Snd.play('ding', p); G.noise(p.x, p.z, 10); if (!p.done) { p.done = true; spawnPickup('snack', p.x + p.fx * 0.7, p.z + p.fz * 0.7); G.say('THAT WAS QUICK. IT HAPPENS TO EVERYONE.'); } }); }; },
  camdesk(p) {
    p.hw = 1.3; p.hd = 0.4; p.h = 1.7; p.mat = 'metal'; p.label = 'NEXT CAMERA';
    p.build = (b) => { b.box(-1.3, 0, -0.4, 1.3, 0.8, 0.4, 'darkwood'); b.box(-0.75, 0.8, -0.35, 0.75, 1.7, 0.1, 'black'); b.box(0.85, 0.8, -0.2, 1.25, 1.2, 0.1, 'black'); b.sign(1.05, 1.0, 0.1, 0, 1, 0.34, 0.28, 'tvstatic', 2); b.box(-1.25, 0.8, -0.2, -0.85, 1.2, 0.1, 'black'); b.sign(-1.05, 1.0, 0.1, 0, 1, 0.34, 0.28, 'tvshow'); };
    const m = new THREE.ShaderMaterial({ uniforms: { t: { value: R.camRT.texture }, time: R.shared.time }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D t; uniform float time; varying vec2 u; void main(){ float l = dot(texture2D(t, u).rgb, vec3(0.4, 0.5, 0.2)) * 1.7; l *= 0.8 + 0.2 * step(0.5, fract(u.y * 40.0 - time * 2.0)); gl_FragColor = vec4(l * 0.45, l, l * 0.55, 1.0); }' });
    p.screen = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.78), m); const e = 0.115; p.screen.position.set(p.x + p.fx * e, p.y + 1.25, p.z + p.fz * e); p.screen.rotation.y = (p.r * Math.PI) / 2; R.scene.add(p.screen); FX.lamp(p.x + p.fx * 0.8, p.y + 1.3, p.z + p.fz * 0.8, 3, [0.4, 1, 0.5], 0.6);
    p.cam = 0; G.camdesk = p; p.use = () => { p.cam = (p.cam + 1) % G.secCams.length; Snd.play('static', p); G.say('CAM ' + (p.cam + 1) + ': ' + G.secCams[p.cam].name); };
  },
  switch(p, o) { p.hw = 0.1; p.hd = 0.04; p.h = 0.26; p.solid = false; p.on = true; p.mat = 'metal'; p.label = 'LIGHTS'; p.build = (b) => b.sign(0, 0.13, 0, 0, 1, 0.2, 0.26, p.on ? 'switch1' : 'switch0'); p.use = () => { p.on = !p.on; p.rebuild(); Snd.play('click', p); for (const id of o.secs) { const s = G.world.byId[id]; s.on = p.on; } if (!p.on && !G.flags.dark) { G.flags.dark = true; G.say("SLUGS CAN'T HIT WHAT THEY CAN'T SEE."); } }; p.onHit = () => { p.use(); return false; }; },
  button(p, o) { p.hw = 0.16; p.hd = 0.06; p.h = 0.32; p.solid = false; p.mat = 'metal'; p.label = o.label || 'PRESS'; p.lit = o.lit; const L = FX.lamp(p.x + p.fx * 0.3, p.y + 0.2, p.z + p.fz * 0.3, 1.3, [1, 0.3, 0.2], 0.6); p.build = (b) => { b.box(-0.16, 0, -0.06, 0.16, 0.32, 0.04, 'metal'); b.sign(0, 0.16, 0.04, 0, 1, 0.3, 0.3, p.green ? 'btngreen' : 'btnred', 0, 0.01); }; p.set = (g) => { p.green = g; L.c = g ? [0.3, 1, 0.4] : [1, 0.3, 0.2]; p.rebuild(); }; p.use = () => { Snd.play('click', p); o.act(p); }; },
  glass(p, o) { p.hw = o.w / 2; p.hd = 0.05; p.h = o.h; p.mat = 'glass'; p.hp = 4; p.seeThru = p.pen = true; p.build = (b) => b.quad([-p.hw, p.h, 0], [p.hw, p.h, 0], [p.hw, 0, 0], [-p.hw, 0, 0], [0, 0, 1], [0.02, 0.02, o.w * 32, 0.02, o.w * 32, o.h * 32, 0.02, o.h * 32], 'glass'); p.onDestroy = () => { for (let i = 0; i < 24; i++) FX.part({ tex: 'fx_shard', x: rnd(p.x0, p.x1), y: rnd(p.y0, p.y1), z: rnd(p.z0, p.z1), vx: rnd(-2, 2), vy: rnd(0, 2), vz: rnd(-2, 2), g: 11, life: 1.4, size: rnd(0.08, 0.2), bounce: 0.3, sec: p.sec }); G.noise(p.x, p.z, 14); }; },
  grate(p, o) { p.hw = o.w / 2; p.hd = 0.04; p.h = o.h; p.mat = 'metal'; p.hp = 30; p.label = 'KICK IT [F]'; p.pen = true; p.build = (b) => b.box(-p.hw, 0, -0.04, p.hw, p.h, 0.04, 'grate', { fit: true }); p.use = () => G.hint('PRESS F TO KICK'); p.onHit = (d, h, k) => { if (k === 'kick') p.hp = 0; }; },
};
