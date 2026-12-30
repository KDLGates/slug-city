'use strict';
// ================================================================
// Dirt and weather. A static layer of stains, puddles, litter and drips
// scattered over the map from a fixed seed, plus rain and lightning.
// ================================================================
const GRIME = {
  street: { floor: ['gr_stain', 'gr_stain', 'gr_puddle', 'gr_puddle', 'gr_crack', 'gr_paper', 'gr_butts', 'gr_paper'], wall: ['gr_drip', 'gr_drip', 'gr_soot', 'gr_soot', 'gr_flyer'], per: 5 },
  bar: { floor: ['gr_stain', 'gr_spill', 'gr_spill', 'gr_butts', 'gr_glass', 'gr_stain'], wall: ['gr_soot', 'gr_drip'], per: 6 },
  wet: { floor: ['gr_puddle', 'gr_stain', 'gr_spill', 'gr_paper', 'gr_paper'], wall: ['gr_mould', 'gr_mould', 'gr_drip'], per: 3 },
  shop: { floor: ['gr_stain', 'gr_paper', 'gr_butts', 'gr_crack'], wall: ['gr_drip', 'gr_soot', 'gr_mould'], per: 5 },
};
const GRIME_AT = { alley: 'street', road: 'street', walkN: 'street', walkS: 'street', yard: 'street', platform: 'street', bar: 'bar', ring: 'bar', stage: 'bar', wc: 'wet', cache: 'wet', kitchen: 'wet', shop: 'shop', garage: 'shop', loft: 'shop', office: 'shop', stash: 'shop', corridor: 'bar' };
const SOAKED = new Set(['gr_stain', 'gr_spill', 'gr_puddle', 'gr_soot', 'gr_mould', 'gr_drip']); // soaked in, not lying on top
const DROPS = 280;
const Grime = {
  build() {
    for (const m of [this.mesh, this.soft]) if (m) { R.scene.remove(m); m.geometry.dispose(); }
    const W = G.world, b = new GeoB(), soft = new GeoB(), on = (name) => (SOAKED.has(name) ? soft : b); let n = 0; const rand = () => hash2(n++, 77, 13);
    for (const s of W.sectors) {
      const set = GRIME[s.grime || GRIME_AT[s.id]]; if (!set) continue; b.sec = soft.sec = s.idx;
      const l = s.loops[0], xs = l.map((p) => p[0]), zs = l.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), count = Math.min(70, ((x1 - x0) * (z1 - z0)) / set.per);
      for (let i = 0; i < count; i++) {
        const name = set.floor[(rand() * set.floor.length) | 0], t = Tex[name], x = lerp(x0, x1, rand()), z = lerp(z0, z1, rand()), a = rand() * TAU, k = (t.w > 20 ? 0.8 + rand() * 1.3 : 1) / PPM, hw = (t.w * k) / 2, hh = (t.h * k) / 2, c = Math.cos(a), q = Math.sin(a);
        const pts = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([u, v]) => [x + u * c - v * q, z + u * q + v * c]);
        if (!pts.every((p) => W.inside(s, p[0], p[1]))) continue;
        on(name).quad(...pts.map((p) => [p[0], W.fl(s, p[0], p[1]) + 0.008, p[1]]), [0, 1, 0], [0.02, 0.02, t.w - 0.02, 0.02, t.w - 0.02, t.h - 0.02, 0.02, t.h - 0.02], name);
      }
      if (s.c - s.f < 2.4) continue;
      for (const w of s.walls) {
        if (w.nb || w.len < 1.4) continue;
        for (let i = 0; i < w.len / 1.7; i++) {
          const name = set.wall[(rand() * set.wall.length) | 0], t = Tex[name], k = (name === 'gr_flyer' ? 1 : 1 + rand() * 0.8) / PPM, hw = (t.w * k) / 2, h = t.h * k, d = rand() * w.len; if (d < hw || d > w.len - hw) continue;
          const y = name === 'gr_soot' || name === 'gr_mould' ? h / 2 : name === 'gr_flyer' ? 1.1 + rand() * 0.8 : Math.min(3.9, s.c - s.f) - h / 2 - rand() * 0.8, x = w.ax + ((w.bx - w.ax) * d) / w.len, z = w.az + ((w.bz - w.az) * d) / w.len;
          if (y - h / 2 < -0.01) continue; on(name).sign(x, s.f + y, z, w.nx, w.nz, t.w * k, h, name, 0, 0.008);
        }
      }
    }
    for (const [id, name, x, z, k] of G.level.marks || []) { const s = W.byId[id], y = s.f + 0.01, h = k * (Tex[name].h / Tex[name].w) / 2, w = k / 2; b.sec = s.idx; b.quad([x - w, y, z - h], [x + w, y, z - h], [x + w, y, z + h], [x - w, y, z + h], [0, 1, 0], [0.02, 0.02, Tex[name].w - 0.02, 0.02, Tex[name].w - 0.02, Tex[name].h - 0.02, 0.02, Tex[name].h - 0.02], name); }
    this.count = (b.idx.length + soft.idx.length) / 6; this.mesh = b.mesh(R.decalMat); this.soft = soft.mesh(R.stainMat); R.scene.add(this.mesh, this.soft);
    // rain
    if (!this.rain) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DROPS * 6), 3).setUsage(THREE.DynamicDrawUsage)); const C = new Float32Array(DROPS * 6); for (let i = 0; i < DROPS; i++) C.set([0.36, 0.44, 0.66, 0.16, 0.2, 0.34], i * 6);
      g.setAttribute('color', new THREE.BufferAttribute(C, 3)); this.rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true })); this.rain.frustumCulled = false; R.scene.add(this.rain);
    }
    this.drops = Array.from({ length: DROPS }, () => ({ y: -99, v: 13 + Math.random() * 6, ok: false, t: Math.random() })); this.boltT = 9; R.bolt = 0; this.hint = null;
  },
  update(dt) {
    const p = G.player, W = G.world, P = this.rain.geometry.attributes.position.array;
    for (let i = 0; i < DROPS; i++) {
      const d = this.drops[i]; d.t -= dt; if (d.ok) d.y -= d.v * dt;
      if (!d.ok ? d.t <= 0 : d.y < d.f) {
        if (d.ok && i % 5 === 0 && Math.hypot(d.x - p.x, d.z - p.z) < 9) FX.part({ tex: 'fx_water', x: d.x, y: d.f + 0.02, z: d.z, vx: rnd(-0.5, 0.5), vy: rnd(0.7, 1.4), vz: rnd(-0.5, 0.5), g: 9, life: 0.22, size: 0.035, sec: d.s });
        d.x = p.x + rnd(-13, 13); d.z = p.z + rnd(-13, 13); d.s = W.find(d.x, d.z, d.s); d.ok = !!(d.s && d.s.sky); d.t = rnd(0.2, 0.6); if (d.ok) { d.f = W.fl(d.s, d.x, d.z); d.y = Math.max(p.y, d.f) + rnd(5, 11); }
      }
      const o = i * 6; if (d.ok) { P[o] = P[o + 3] = d.x; P[o + 2] = P[o + 5] = d.z; P[o] += 0.03; P[o + 1] = d.y; P[o + 4] = d.y + 0.42; } else P[o + 1] = P[o + 4] = -99;
    }
    this.rain.geometry.attributes.position.needsUpdate = true;
    // lightning: two quick flashes, thunder a moment later
    this.boltT -= dt; R.bolt = this.boltT < 0 && this.boltT > -0.07 ? 0.75 : this.boltT < -0.14 && this.boltT > -0.24 ? 0.45 : 0;
    if (this.boltT < -0.3) { this.boltT = rnd(16, 34); FX.after(rnd(0.5, 1.4), () => Snd.play('thunder', null, p.sec.sky ? 0.8 : 0.35)); }
  },
};

// ---------------------------------------------------------------- street dressing
Object.assign(TYPES, {
  bags(p) { p.hw = 0.55; p.hd = 0.4; p.h = 0.62; p.mat = 'soft'; p.hp = 22; p.pen = true; p.build = (b) => { b.cyl(-0.24, 0.05, 0, 0.42, 0.3, 'binbag', null, 7, 0.2); b.cyl(-0.24, 0.05, 0.42, 0.55, 0.2, 'binbag', 'binbag', 7, 0.05); b.cyl(0.26, -0.05, 0, 0.38, 0.28, 'binbag', null, 7, 0.18); b.cyl(0.26, -0.05, 0.38, 0.5, 0.18, 'binbag', 'binbag', 7, 0.05); b.cyl(0.02, -0.12, 0.3, 0.62, 0.22, 'binbag', 'binbag', 7, 0.06); }; p.onDestroy = () => { FX.burst(['fx_leaf', 'fx_chip', 'fx_can'], 14, p.x, p.y + 0.4, p.z, 3, { sec: p.sec, size: 0.1 }); if (Math.random() < 0.3) spawnPickup('snack', p.x, p.z, p.y); }; },
  firebarrel(p) {
    p.hw = p.hd = 0.32; p.h = 0.95; p.mat = 'metal'; p.label = 'WARM UP'; const L = FX.lamp(p.x, p.y + 1.5, p.z, 6.5, [1, 0.5, 0.18], 1.2);
    p.build = (b) => b.cyl(0, 0, 0, 0.95, 0.31, 'rust', 'charred', 9, 0.31, { wrap: 2 });
    p.tick = (dt) => { L.k = 1 + Math.sin(G.time * 13 + p.x) * 0.16 + Math.sin(G.time * 23) * 0.12; const u = G.player; if (Math.hypot(u.x - p.x, u.z - p.z) > 26) return; if (Math.random() < dt * 18) FX.part({ frames: ['fx_fire0', 'fx_fire1', 'fx_fire0'], x: p.x + rnd(-0.18, 0.18), y: p.y + 1.05, z: p.z + rnd(-0.18, 0.18), vy: rnd(0.7, 1.4), life: 0.32, size: rnd(0.18, 0.36), sec: p.sec }); if (Math.random() < dt * 2) FX.smoke(p.x, p.y + 1.6, p.z, p.sec, 0.3, 1.6); };
    p.use = () => G.say(pick(['NOTHING LIKE A HOT DRUM BETWEEN YOUR HANDS.', 'TOASTED BOTH MY BUNS.', 'I LIKE IT ROUGH AND WARM.']));
  },
  manhole(p) { p.hw = p.hd = 0.45; p.h = 0.03; p.solid = p.shootable = false; p.build = (b) => b.box(-0.45, 0, -0.45, 0.45, 0.02, 0.45, { top: 'grate', side: 'black' }, { fit: true }); p.tick = (dt) => { const u = G.player; if (Math.hypot(u.x - p.x, u.z - p.z) < 24 && Math.random() < dt * 5) FX.smoke(p.x + rnd(-0.25, 0.25), p.y + 0.1, p.z + rnd(-0.25, 0.25), p.sec, 0.35, 1.7); }; },
});
