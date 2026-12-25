'use strict';
// ================================================================
// Particles, tracers, transient lights, decals, explosions
// ================================================================
const FX = {
  parts: [], tracers: [], lights: [], lamps: [], timers: [],
  reset() { this.parts = []; this.tracers = []; this.lights = []; this.lamps = []; this.timers = []; },
  after(t, fn) { this.timers.push({ t, fn }); },
  lamp(x, y, z, r, c, k = 1) { const l = { x, y, z, r, c, k, base: k, on: true }; this.lamps.push(l); return l; },
  light(x, y, z, r, c, life = 0.08, k = 1) { this.lights.push({ x, y, z, r, c, k, k0: k, life, t: 0, pri: 6 }); },
  part(o) {
    if (this.parts.length > 620) this.parts.shift();
    const p = { vx: 0, vy: 0, vz: 0, g: 0, life: 1, t: 0, size: 0.2, grow: 0, bounce: 0, drag: 0, sec: null, ...o };
    p.sec = G.world.find(p.x, p.z, p.sec);
    this.parts.push(p);
    return p;
  },
  burst(tex, n, x, y, z, sp, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = rnd(TAU), e = rnd(-0.4, 1), s = sp * rnd(0.35, 1);
      this.part({ tex: Array.isArray(tex) ? pick(tex) : tex, x, y, z, vx: Math.cos(a) * s + (o.nx || 0) * sp * 0.6, vy: e * s + (o.up || 0), vz: Math.sin(a) * s + (o.nz || 0) * sp * 0.6, g: 11, life: rnd(0.4, 1), size: 0.09, bounce: 0.35, ...o, nx: undefined, nz: undefined, up: undefined });
    }
  },
  tracer(a, b, c = [1, 0.85, 0.4]) { this.tracers.push({ a, b, c, t: 0.05 }); if (this.tracers.length > 190) this.tracers.shift(); },
  impact(h, big = 1) {
    const x = h.x + h.nx * 0.03, y = h.y + h.ny * 0.03, z = h.z + h.nz * 0.03, m = h.mat, s = h.sector, o = { nx: h.nx, nz: h.nz, up: h.ny * 2, sec: s };
    if (h.kind === 'sky' || h.kind === 'none') return;
    const owner = h.prop || null, still = !owner || !owner.dyn;
    if (m === 'wood') { this.burst('fx_splinter', 3 * big, x, y, z, 2.6, { ...o, size: 0.11 }); Snd.play('wood', h, 0.55); }
    else if (m === 'metal') { this.burst('fx_spark', 4 * big, x, y, z, 5, { ...o, life: 0.25, size: 0.05 }); this.light(x, y, z, 1.6, [0.8, 0.6, 0.2], 0.05); Snd.play(Math.random() < 0.4 ? 'clang' : 'impact', h, 0.5); }
    else if (m === 'glass') { this.burst('fx_shard', 3 * big, x, y, z, 2.5, { ...o, size: 0.08 }); Snd.play('glass', h, 0.35); }
    else if (m === 'goo') { this.burst('fx_goo', 3 * big, x, y, z, 2.5, { ...o, size: 0.12 }); Snd.play('flesh', h, 0.4); }
    else if (m === 'soft') { this.burst('fx_leaf', 2 * big, x, y, z, 1.8, { ...o, size: 0.06, g: 4 }); Snd.play('impact', h, 0.3); }
    else { this.burst('fx_chip', 3 * big, x, y, z, 3, { ...o, size: 0.07 }); this.part({ tex: 'fx_dust', x: x + h.nx * 0.08, y: y - 0.1, z: z + h.nz * 0.08, vy: 0.4, life: 0.35, size: 0.22, grow: 0.8, sec: s }); Snd.play('impact', h, 0.5); }
    if (still) R.decal(m === 'glass' ? 'fx_holeglass' : 'fx_hole', h.x, h.y, h.z, h.nx, h.ny, h.nz, m === 'glass' ? 0.35 : rnd(0.1, 0.16), s, owner);
  },
  goo(x, y, z, n = 6, dx = 0, dz = 0, sec = null) {
    this.burst('fx_goo', n, x, y, z, 3, { nx: dx, nz: dz, up: 1, size: 0.13, sec, splat: 0.35 });
  },
  gibs(x, y, z, sec, n = 9) {
    for (let i = 0; i < n; i++) { const a = rnd(TAU), s = rnd(2, 6.5); this.part({ tex: 'fx_gib' + (i % 4), x, y, z, vx: Math.cos(a) * s, vy: rnd(3, 8), vz: Math.sin(a) * s, g: 14, life: rnd(1.5, 3), size: rnd(0.2, 0.38), bounce: 0.35, sec, splat: 0.7, trail: true }); }
    this.goo(x, y, z, 16, 0, 0, sec); Snd.play('gib', { x, z });
  },
  smoke(x, y, z, sec, size = 0.4, life = 1.2, tex = 'fx_smoke') { this.part({ tex, x: x + rnd(-0.1, 0.1), y, z: z + rnd(-0.1, 0.1), vx: rnd(-0.2, 0.2), vz: rnd(-0.2, 0.2), vy: rnd(0.5, 1), life, size, grow: size * 0.8, sec }); },
  spray(x, y, z, sec, h = 5) { for (let i = 0; i < 2; i++) this.part({ tex: 'fx_water', x, y, z, vx: rnd(-0.9, 0.9), vz: rnd(-0.9, 0.9), vy: h * rnd(0.75, 1.05), g: 11, life: 1.1, size: 0.13, sec }); },

  explode(x, y, z, rad, dmg, o = {}) {
    const W = G.world, sec = W.find(x, z);
    if (!sec) return;
    y = Math.max(y, W.fl(sec, x, z) + 0.25);
    for (let i = 0; i < 9; i++) { const a = rnd(TAU), d = rnd(rad * 0.28), p = { x: x + Math.cos(a) * d, z: z + Math.sin(a) * d }; this.part({ frames: ['fx_boom0', 'fx_boom1', 'fx_boom2', 'fx_boom3'], x: p.x, y: y + rnd(-0.6, 0.5), z: p.z, vy: rnd(0.4, 2), life: rnd(0.35, 0.75), size: rnd(0.8, 1.5) * rad * 0.3, grow: rad * 0.35, sec, delay: rnd(0.1) }); }
    for (let i = 0; i < 6; i++) this.smoke(x + rnd(-0.8, 0.8), y + rnd(0.5), z + rnd(-0.8, 0.8), sec, rnd(0.6, 1.1), rnd(1, 2.4));
    this.burst(['fx_spark', 'fx_chip'], 18, x, y, z, 9, { size: 0.09, life: 0.8, sec, up: 3 });
    this.light(x, y + 0.5, z, rad * 2.6, [1.5, 0.95, 0.4], 0.45, 1.6);
    R.decal('fx_scorch', x, W.fl(sec, x, z), z, 0, 1, 0, rad * 0.55, sec);
    Snd.play(rad > 7 ? 'bigboom' : 'boom', { x, z });
    const p = G.player, pd = Math.hypot(p.x - x, p.y + 0.8 - y, p.z - z);
    p.shake = Math.min(1.6, p.shake + clamp(1.5 - pd / (rad * 3.2), 0, 1.3));
    const clear = (tx, ty, tz) => { const dx = tx - x, dy = ty - y, dz = tz - z, d = Math.hypot(dx, dy, dz) || 0.01; const h = W.ray(x, y, z, dx / d, dy / d, dz / d, d, { see: true, sector: sec }); return h.t > d - 0.1 || (h.prop && h.prop.pen); };
    if (pd < rad && clear(p.x, p.y + p.h * 0.75, p.z)) { const k = 1 - pd / rad; p.hurt(dmg * k * (o.src === 'player' ? 0.45 : 0.55), { x, z }, 'blast'); p.vx += ((p.x - x) / pd) * k * 9; p.vz += ((p.z - z) / pd) * k * 9; if (p.ground) p.vy = k * 4; }
    for (const e of G.enemies) { if (e.dead) continue; const d = Math.max(0, Math.hypot(e.x - x, e.y + e.h * 0.5 - y, e.z - z) - e.r); if (d < rad && clear(e.x, e.y + e.h * 0.55, e.z)) e.hurt(dmg * (1 - (d / rad) * 0.75), { blast: true, dx: (e.x - x) / (d || 1), dz: (e.z - z) / (d || 1), src: o.src }); }
    for (const q of W.props.slice()) { if (!q.alive || q.hp === Infinity && !q.onBlast) continue; const cx = clamp(x, q.x0, q.x1), cy = clamp(y, q.y0, q.y1), cz = clamp(z, q.z0, q.z1), d = Math.hypot(cx - x, cy - y, cz - z); if (d < rad) q.hit(dmg * (1 - d / rad) * 1.2, { x: cx, y: cy, z: cz, nx: 0, ny: 1, nz: 0, blast: true }, 'blast'); }
    for (const b of G.breakwalls) if (!b.broken && !b.scripted && Math.hypot(clamp(x, b.x0, b.x1) - x, clamp(z, b.z0, b.z1) - z) < rad * 0.75) b.blow();
    Gore.corpses(x, y, z, rad * 0.6); G.noise(x, z, 40);
  },

  update(dt) {
    for (let i = this.timers.length - 1; i >= 0; i--) if ((this.timers[i].t -= dt) <= 0) this.timers.splice(i, 1)[0].fn();
    const W = G.world;
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      if (p.delay > 0) { p.delay -= dt; continue; }
      p.t += dt;
      if (p.t >= p.life) { this.parts.splice(i, 1); continue; }
      p.vy -= p.g * dt; p.size += p.grow * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (!p.g) continue;
      const s = W.find(p.x, p.z, p.sec);
      if (!s || s.c - W.fl(s, p.x, p.z) < 0.05 || p.y < W.fl(s, p.x, p.z) - 0.4) { p.x -= p.vx * dt; p.z -= p.vz * dt; p.vx *= -0.4; p.vz *= -0.4; if (p.splat && Math.random() < 0.3) { p.splat = 0; } continue; }
      p.sec = s;
      const f = W.fl(s, p.x, p.z);
      if (p.y < f) {
        p.y = f;
        if (p.splat && Math.random() < 0.7) { R.decal('fx_splat', p.x, f, p.z, 0, 1, 0, p.splat * rnd(0.6, 1.3), s); p.splat = 0; if (p.tex === 'fx_goo') { this.parts.splice(i, 1); continue; } }
        if (p.snd && p.vy < -1) { Snd.play(p.snd, p, 0.6); }
        if (p.vy < -0.8) { p.vy *= -p.bounce; p.vx *= 0.6; p.vz *= 0.6; } else { p.vy = 0; p.vx *= 0.7; p.vz *= 0.7; }
      }
      if (p.trail && Math.random() < dt * 12) this.part({ tex: 'fx_goo', x: p.x, y: p.y, z: p.z, life: 0.4, size: 0.08, g: 6, sec: s });
    }
    for (let i = this.tracers.length - 1; i >= 0; i--) if ((this.tracers[i].t -= dt) <= 0) this.tracers.splice(i, 1);
    for (let i = this.lights.length - 1; i >= 0; i--) { const l = this.lights[i]; l.t += dt; l.k = l.k0 * (1 - l.t / l.life); if (l.t >= l.life) this.lights.splice(i, 1); }
  },
  draw(batch) {
    for (const p of this.parts) {
      if (p.delay > 0) continue;
      const tex = p.frames ? p.frames[Math.min(p.frames.length - 1, ((p.t / p.life) * p.frames.length) | 0)] : p.tex, t = Tex[tex], w = p.size, h = (p.size * t.h) / t.w;
      batch.tex(tex, p.x, p.y - (p.g ? 0 : h * 0.3), p.z, w, h, p.sec ? p.sec.lightCur : [0.5, 0.5, 0.5]);
    }
  },
  drawTracers() {
    const g = R.tracers.geometry, P = g.attributes.position.array, C = g.attributes.color.array;
    this.tracers.forEach((t, i) => { P.set([...t.a, ...t.b], i * 6); C.set([t.c[0] * 0.3, t.c[1] * 0.3, t.c[2] * 0.3, ...t.c], i * 6); });
    g.setDrawRange(0, this.tracers.length * 2); g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; R.tracers.visible = this.tracers.length > 0;
  },
};
