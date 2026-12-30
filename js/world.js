'use strict';
// ================================================================
// Sector/portal world, in the spirit of Build: the map is a set of 2D
// polygons ("sectors"), each with a floor and ceiling height. Shared
// edges become portals automatically. Doors, lifts and blown-out walls
// are just sectors whose heights change at runtime.
// ================================================================
const STEP_H = 0.55;

// the share of a hit that soft cover lets through
const SOFT = 0.4;
class World {
  constructor(defs, solids = []) {
    this.sectors = defs.map((d, i) => {
      const poly = d.rect ? World.rect(...d.rect) : d.poly.map((p) => p.slice());
      if (World.area(poly) < 0) poly.reverse();
      return {
        ...d, idx: i, loops: [poly], walls: [], f: d.f, c: d.c, sky: d.ct === null || d.ct === undefined,
        lightBase: d.light || [0.6, 0.6, 0.6], lightMul: 1, lightCur: [0, 0, 0], on: true,
      };
    });
    this.byId = {};
    for (const s of this.sectors) this.byId[s.id] = s;
    for (const s of this.sectors) if (s.in) this.byId[s.in].loops.push(s.loops[0].slice().reverse());
    for (const h of solids) {
      const p = h.rect ? World.rect(...h.rect) : h.poly.slice();
      if (World.area(p) > 0) p.reverse();
      this.byId[h.in].loops.push(p);
    }
    this.link();
    this.walls = this.sectors.flatMap((s) => s.walls);
    this.props = [];
    let b = [1e9, 1e9, -1e9, -1e9];
    for (const w of this.walls) b = [Math.min(b[0], w.ax), Math.min(b[1], w.az), Math.max(b[2], w.ax), Math.max(b[3], w.az)];
    this.bounds = b;
    // Walls near each 2 m cell, padded by 1 m, in the same order as this.walls
    const S = 2, nx = (this.gw = Math.ceil((b[2] - b[0]) / S) + 1), nz = Math.ceil((b[3] - b[1]) / S) + 1;
    this.grid = Array.from({ length: nx * nz }, () => []);
    for (const w of this.walls) for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = b[0] + (i + 0.5) * S, z = b[1] + (j + 0.5) * S, t = clamp((x - w.ax) * w.nz - (z - w.az) * w.nx, 0, w.len);
      if (Math.hypot(x - w.ax - w.nz * t, z - w.az + w.nx * t) < S * 0.71 + 1) this.grid[j * nx + i].push(w);
    }
  }
  near(x, z, r) { return r > 1 ? this.walls : this.grid[Math.floor((z - this.bounds[1]) / 2) * this.gw + Math.floor((x - this.bounds[0]) / 2)] || this.walls; }
  static rect(x0, z0, x1, z1) { return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; }
  static area(p) {
    let a = 0;
    for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; }
    return a / 2;
  }
  link() {
    // Split every edge at any vertex lying on it, so neighbours share identical edges.
    const verts = this.sectors.flatMap((s) => s.loops.flat());
    const key = (a, b) => `${a[0].toFixed(3)},${a[1].toFixed(3)}|${b[0].toFixed(3)},${b[1].toFixed(3)}`;
    const edges = new Map();
    for (const s of this.sectors) {
      s.loops = s.loops.map((loop) => {
        const out = [];
        for (let i = 0; i < loop.length; i++) {
          const a = loop[i], b = loop[(i + 1) % loop.length];
          const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
          const cuts = [];
          for (const v of verts) {
            const t = ((v[0] - a[0]) * dx + (v[1] - a[1]) * dz) / (L * L);
            if (t * L < 1e-3 || (1 - t) * L < 1e-3) continue;
            if (Math.abs((v[0] - a[0]) * dz - (v[1] - a[1]) * dx) / L < 1e-3 && !cuts.some((c) => Math.abs(c[0] - t) * L < 1e-3)) cuts.push([t, v]);
          }
          cuts.sort((p, q) => p[0] - q[0]);
          out.push(a, ...cuts.map((c) => c[1]));
        }
        return out;
      });
      for (const loop of s.loops) {
        let u = 0;
        for (let i = 0; i < loop.length; i++) {
          const a = loop[i], b = loop[(i + 1) % loop.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
          const w = { ax: a[0], az: a[1], bx: b[0], bz: b[1], len: L, nx: -dz / L, nz: dx / L, s, nb: null, u0: u };
          u += L;
          s.walls.push(w);
          edges.set(key(a, b), w);
        }
      }
    }
    for (const w of edges.values()) {
      const o = edges.get(key([w.bx, w.bz], [w.ax, w.az]));
      if (o) w.nb = o.s;
      // high: { W: 6 } or { W: [6, 'stucco'] }: one side built up past the rest, for a room with a building on that side and a view on another
      const side = Math.abs(w.nx) > Math.abs(w.nz) ? (w.nx > 0 ? 'W' : 'E') : w.nz > 0 ? 'N' : 'S', h = w.s.high && w.s.high[side];
      w.top = h ? h[0] || h : null; w.tex = (h && h[1]) || null;
    }
  }
  fl(s, x, z) { return s.fs ? s.f + s.fs[0] * (x - s.fs[2]) + s.fs[1] * (z - s.fs[3]) : s.f; }
  inside(s, x, z) {
    let c = false;
    for (const loop of s.loops)
      for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
        const a = loop[i], b = loop[j];
        if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
      }
    return c;
  }
  find(x, z, hint) {
    if (hint) {
      if (this.inside(hint, x, z)) return hint;
      for (const w of hint.walls) if (w.nb && this.inside(w.nb, x, z)) return w.nb;
    }
    for (const s of this.sectors) if (this.inside(s, x, z)) return s;
    return null;
  }

  // Walks the ray sector by sector through portals. Exact, no grid.
  ray(ox, oy, oz, dx, dy, dz, max = 200, o = {}) {
    let s = o.sector && this.inside(o.sector, ox, oz) ? o.sector : this.find(ox, oz, o.sector);
    let hit = { t: max, kind: 'none', nx: 0, ny: 1, nz: 0, mat: 'none', sector: s };
    let t0 = 0;
    for (let it = 0; it < 80 && s; it++) {
      let tw = max, wall = null;
      for (const w of s.walls) {
        const dn = dx * w.nx + dz * w.nz;
        if (dn >= -1e-9) continue;
        const t = ((w.ax - ox) * w.nx + (w.az - oz) * w.nz) / dn;
        if (t < t0 - 1e-4 || t >= tw) continue;
        const px = ox + dx * t - w.ax, pz = oz + dz * t - w.az;
        const along = px * w.nz - pz * w.nx; // dot with edge direction
        if (along < -1e-4 || along > w.len + 1e-4) continue;
        tw = t; wall = w;
      }
      // floor
      const sx = s.fs ? s.fs[0] : 0, sz = s.fs ? s.fs[1] : 0;
      const fd = dy - sx * dx - sz * dz;
      if (fd < -1e-9) {
        const t = (this.fl(s, ox, oz) - oy) / fd;
        if (t >= t0 - 1e-3 && t < tw) { hit = { t: Math.max(t, 0), kind: 'floor', nx: 0, ny: 1, nz: 0, mat: matOf(s.ft), sector: s }; break; }
      }
      if (dy > 1e-9) {
        const t = ((s.sky ? Math.max(12, s.c) : s.c) - oy) / dy;
        if (t >= t0 - 1e-3 && t < tw) { hit = { t: Math.max(t, 0), kind: s.sky ? 'sky' : 'ceil', nx: 0, ny: -1, nz: 0, mat: matOf(s.ct), sector: s }; break; }
      }
      if (!wall) { hit.sector = s; break; }
      const y = oy + dy * tw;
      const nb = wall.nb;
      if (nb) {
        const hx = ox + dx * tw, hz = oz + dz * tw;
        if (y >= this.fl(nb, hx, hz) && y <= nb.c) { s = nb; t0 = tw; continue; }
        if (nb.sky && s.sky && y > nb.c) { s = nb; t0 = tw; continue; }
      } else if (s.sky && y > (wall.top || s.c)) { hit = { t: tw, kind: 'sky', nx: wall.nx, ny: 0, nz: wall.nz, mat: 'none', sector: s }; break; }
      hit = { t: tw, kind: 'wall', nx: wall.nx, ny: 0, nz: wall.nz, mat: matOf((nb && nb.upT) || s.wt), sector: s, wall };
      break;
    }
    if (!o.noProps) {
      const ex = ox + dx * hit.t, ez = oz + dz * hit.t, bx0 = Math.min(ox, ex), bx1 = Math.max(ox, ex), bz0 = Math.min(oz, ez), bz1 = Math.max(oz, ez);
      for (const p of this.props) {
        if (p.x0 > bx1 || p.x1 < bx0 || p.z0 > bz1 || p.z1 < bz0) continue;
        if (!p.shootable || !p.alive || (o.skip && o.skip.has(p)) || (o.see && p.seeThru)) continue;
        const r = rayBox(ox, oy, oz, dx, dy, dz, p.x0, p.y0, p.z0, p.x1, p.y1, p.z1, hit.t);
        if (r) hit = { t: r.t, tExit: r.t1, kind: 'prop', prop: p, nx: r.nx, ny: r.ny, nz: r.nz, mat: p.mat, sector: hit.sector };
      }
    }
    hit.x = ox + dx * hit.t; hit.y = oy + dy * hit.t; hit.z = oz + dz * hit.t;
    return hit;
  }
  // How much of a blow from a gets to b: none past a wall or hard cover, SOFT for each soft thing in the way (docs/SPEC-COVER.md)
  shield(ax, ay, az, bx, by, bz, sector) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, d = Math.hypot(dx, dy, dz) || 1e-6, skip = new Set();
    for (let k = 1; skip.size < 4; k *= SOFT) {
      const h = this.ray(ax, ay, az, dx / d, dy / d, dz / d, d, { see: true, sector, skip });
      if (h.t > d - 0.1) return k;
      if (!h.prop || !h.prop.pen) break;
      skip.add(h.prop);
    }
    return 0;
  }
  // True when nothing solid sits between two points (glass and tiny clutter are transparent).
  los(ax, ay, az, bx, by, bz, sector) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, d = Math.hypot(dx, dy, dz) || 1e-6;
    return this.ray(ax, ay, az, dx / d, dy / d, dz / d, d, { see: true, sector }).t >= d - 1e-3;
  }

  wallBlocks(w, x, z, feet, h) {
    if (!w.nb) return true;
    const f = this.fl(w.nb, x, z);
    return f > feet + STEP_H || (!w.nb.sky && (w.nb.c < feet + h - 0.02 || w.nb.c - f < h - 0.02));
  }
  // Is a cylinder free to stand here?
  fits(x, z, feet, r, h, ignore) {
    for (const w of this.near(x, z, r)) {
      const px = x - w.ax, pz = z - w.az, side = px * w.nx + pz * w.nz;
      if (side < -1e-3 || side > r) continue;
      const a = clamp(px * w.nz - pz * w.nx, 0, w.len);
      const cx = w.ax + w.nz * a, cz = w.az - w.nx * a;
      if (Math.hypot(x - cx, z - cz) < r - 1e-3 && this.wallBlocks(w, cx, cz, feet, h)) return false;
    }
    for (const p of this.props) {
      if (p.x0 > x + r || p.x1 < x - r || p.z0 > z + r || p.z1 < z - r) continue;
      if (!p.solid || !p.alive || p === ignore) continue;
      if (p.y1 <= feet + STEP_H || p.y0 >= feet + h) continue;
      const cx = clamp(x, p.x0, p.x1), cz = clamp(z, p.z0, p.z1);
      if ((x - cx) ** 2 + (z - cz) ** 2 < (r - 1e-3) ** 2) return false;
    }
    return true;
  }
  ground(x, z, feet, r, sector) {
    let y = sector ? this.fl(sector, x, z) : feet, prop = null;
    for (const p of this.props) {
      if (p.x0 > x + r || p.x1 < x - r || p.z0 > z + r || p.z1 < z - r) continue;
      if (!p.solid || !p.alive || p.y1 > feet + STEP_H || p.y1 <= y) continue;
      const cx = clamp(x, p.x0, p.x1), cz = clamp(z, p.z0, p.z1);
      if ((x - cx) ** 2 + (z - cz) ** 2 < r * r * 0.6) { y = p.y1; prop = p; }
    }
    return { y, prop };
  }
  // Slide a cylinder through the world. `a` needs x, z, y (feet), r, h, sec.
  slide(a, dx, dz, ignore) {
    const dist = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(dist / (a.r * 0.45)));
    let bumped = false;
    for (let i = 0; i < n; i++) {
      const ox = a.x, oz = a.z;
      a.x += dx / n; a.z += dz / n;
      for (let k = 0; k < 4; k++) {
        let moved = false;
        for (const w of this.near(a.x, a.z, a.r)) {
          const px = a.x - w.ax, pz = a.z - w.az, side = px * w.nx + pz * w.nz;
          if (side < -a.r * 0.5 || side > a.r) continue;
          const t = clamp(px * w.nz - pz * w.nx, 0, w.len);
          const cx = w.ax + w.nz * t, cz = w.az - w.nx * t;
          let ex = a.x - cx, ez = a.z - cz, d = Math.hypot(ex, ez);
          if (d >= a.r - 1e-4) continue;
          if (side < 0 && t > 0 && t < w.len && w.nb) continue;
          if (!this.wallBlocks(w, cx, cz, a.y, a.h)) continue;
          if (d < 1e-5 || (side < 0 && t > 0 && t < w.len)) { ex = w.nx; ez = w.nz; d = 1; a.x = cx + ex * a.r; a.z = cz + ez * a.r; }
          else { a.x = cx + (ex / d) * a.r; a.z = cz + (ez / d) * a.r; }
          moved = bumped = true;
        }
        for (const p of this.props) {
          if (p.x0 > a.x + a.r || p.x1 < a.x - a.r || p.z0 > a.z + a.r || p.z1 < a.z - a.r) continue;
          if (!p.solid || !p.alive || p === ignore || p.y1 <= a.y + STEP_H || p.y0 >= a.y + a.h) continue;
          const cx = clamp(a.x, p.x0, p.x1), cz = clamp(a.z, p.z0, p.z1);
          const ex = a.x - cx, ez = a.z - cz, d2 = ex * ex + ez * ez;
          if (d2 >= (a.r - 1e-4) ** 2) continue;
          if (d2 < 1e-9) {
            const l = a.x - p.x0, r = p.x1 - a.x, u = a.z - p.z0, b = p.z1 - a.z, m = Math.min(l, r, u, b);
            if (m === l) a.x = p.x0 - a.r; else if (m === r) a.x = p.x1 + a.r; else if (m === u) a.z = p.z0 - a.r; else a.z = p.z1 + a.r;
          } else { const d = Math.sqrt(d2); a.x = cx + (ex / d) * a.r; a.z = cz + (ez / d) * a.r; }
          a.touch = p;
          moved = bumped = true;
        }
        if (!moved) break;
      }
      const s = this.find(a.x, a.z, a.sec);
      if (!s) { a.x = ox; a.z = oz; bumped = true; } else a.sec = s;
    }
    return bumped;
  }
}

function rayBox(ox, oy, oz, dx, dy, dz, x0, y0, z0, x1, y1, z1, max) {
  let t0 = 0, t1 = max, ax = -1;
  const O = [ox, oy, oz], D = [dx, dy, dz], A = [x0, y0, z0], B = [x1, y1, z1];
  for (let i = 0; i < 3; i++) {
    if (Math.abs(D[i]) < 1e-9) { if (O[i] < A[i] || O[i] > B[i]) return null; continue; }
    let a = (A[i] - O[i]) / D[i], b = (B[i] - O[i]) / D[i];
    if (a > b) { const c = a; a = b; b = c; }
    if (a > t0) { t0 = a; ax = i; }
    if (b < t1) t1 = b;
    if (t0 > t1) return null;
  }
  if (ax < 0) return null; // started inside: ignore, so nobody shoots themselves in a prop
  const n = [0, 0, 0];
  n[ax] = -Math.sign(D[ax]);
  return { t: t0, t1, nx: n[0], ny: n[1], nz: n[2] };
}
// Vertical cylinder. Returns entry distance and how centred the hit is.
function rayCyl(ox, oy, oz, dx, dy, dz, cx, cz, y0, y1, r, max) {
  const a = dx * dx + dz * dz;
  if (a < 1e-9) return null;
  const px = ox - cx, pz = oz - cz, b = px * dx + pz * dz, c = px * px + pz * pz - r * r, q = b * b - a * c;
  if (q < 0) return null;
  let t = (-b - Math.sqrt(q)) / a;
  const tFar = (-b + Math.sqrt(q)) / a;
  if (tFar < 0) return null;
  if (t < 0) t = 0;
  let y = oy + dy * t;
  if (y < y0 || y > y1) {
    if (Math.abs(dy) < 1e-9) return null;
    const tc = ((y > y1 ? y1 : y0) - oy) / dy;
    if (tc < t || tc > tFar) return null;
    t = tc; y = oy + dy * t;
  }
  if (t > max) return null;
  return { t, y, miss: Math.abs(px * dz - pz * dx) / Math.sqrt(a) };
}

// ================================================================
// Navigation: half-metre grid sampled from the sector map
// ================================================================
class Nav {
  constructor(world, cell = 0.5) {
    this.w = world; this.c = cell;
    const b = world.bounds;
    this.x0 = b[0]; this.z0 = b[1];
    this.nx = Math.ceil((b[2] - b[0]) / cell); this.nz = Math.ceil((b[3] - b[1]) / cell);
    // two storeys: cell k is the ground, k + n1 the deck above it if there is one (props with `deck`)
    this.decks = world.props.filter((p) => p.deck); this.n1 = this.nx * this.nz; const n = this.n1 * (this.decks.length ? 2 : 1);
    this.y = new Float32Array(n).fill(-99);
    this.ok = new Uint8Array(n); this.top = new Float32Array(n).fill(99); this.cost = new Float32Array(n); this.tight = new Uint8Array(n); this.sec = new Array(n).fill(null);
    this.g = new Float32Array(n); this.from = new Int32Array(n); this.stamp = new Uint32Array(n); this.closed = new Uint32Array(n);
    this.gen = 0;
    this.refresh(b[0], b[1], b[2], b[3]);
  }
  // y picks the storey nearest that height; without it, the ground
  idx(x, z, y) {
    const i = Math.floor((x - this.x0) / this.c), j = Math.floor((z - this.z0) / this.c);
    if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) return -1; const k = j * this.nx + i, u = k + this.n1;
    return y !== undefined && u < this.ok.length && this.y[u] > -99 && Math.abs(this.y[u] - y) < Math.abs(this.y[k] - y) ? u : k;
  }
  // the cell one step away (d: 1, -1, nx, -nx) that can be walked onto from k, on whichever storey; -1 if none
  next(k, d) {
    const b = k % this.n1, q = b + d; if (q < 0 || q >= this.n1 || (Math.abs(d) === 1 && ((q / this.nx) | 0) !== ((b / this.nx) | 0))) return -1;
    for (const c of [q + this.n1, q]) if (this.ok[c]) { const up = this.y[c] - this.y[k]; if (up <= STEP_H && up >= -1.4) return c; }
    return -1;
  }
  cx(i) { return this.x0 + ((i % this.nx) + 0.5) * this.c; }
  cz(i) { return this.z0 + ((((i % this.n1) / this.nx) | 0) + 0.5) * this.c; }
  refresh(x0, z0, x1, z1) {
    // Unlocked doors count as open floor: the AI knows how to open them.
    const saved = [], nasty = this.w.sectors.some((s) => s.hurt || s.hot || s.grind || s.drown);
    for (const d of G.doors) if (!d.locked) { saved.push([d.sec, d.sec.c]); d.sec.c = d.openC; }
    for (let j = Math.max(0, Math.floor((z0 - this.z0) / this.c)); j < Math.min(this.nz, Math.ceil((z1 - this.z0) / this.c)); j++)
      for (let i = Math.max(0, Math.floor((x0 - this.x0) / this.c)); i < Math.min(this.nx, Math.ceil((x1 - this.x0) / this.c)); i++) {
        const k = j * this.nx + i, x = this.cx(k), z = this.cz(k);
        const s = this.sec[k] || (this.sec[k] = this.w.find(x, z));
        if (!s) continue;
        const f = this.w.fl(s, x, z);
        this.y[k] = f;
        this.ok[k] = !s.grind && !s.drown && (s.sky || s.c - f > 1.6) && this.w.fits(x, z, f, 0.33, 1.7) ? 1 : 0;
        this.tight[k] = this.ok[k] && (!this.w.fits(x, z, f, 0.5, 1.7) || (nasty && !s.hurt && !s.hot && [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6], [0.45, 0.45], [-0.45, 0.45], [0.45, -0.45], [-0.45, -0.45]].some(([a, b]) => { const n = this.w.find(x + a, z + b, s); return n && (n.hurt || n.hot || n.grind || n.drown); }))) ? 1 : 0; // a slime pool's edge is as good as a wall
        this.top[k] = this.ok[k] ? f : this.obstacle(s, x, z, f);
        this.cost[k] = s.hurt || s.hot ? 14 : 1;
        if (this.decks.length) {
          const u = k + this.n1; let y = -99; for (const p of this.decks) if (p.alive && x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) y = Math.max(y, p.y1);
          this.y[u] = y; this.ok[u] = 0; if (y === -99) continue; this.sec[u] = s; this.cost[u] = 1;
          this.ok[u] = this.w.fits(x, z, y, 0.33, 1.7) ? 1 : 0; this.tight[u] = this.ok[u] && !this.w.fits(x, z, y, 0.5, 1.7) ? 1 : 0; this.top[u] = this.ok[u] ? y : this.obstacle(s, x, z, y);
          if (this.ok[u] && y - f <= STEP_H) this.ok[k] = 0; // the bottom tread: you stand on it, not in it
        }
      }
    for (const [s, c] of saved) s.c = c;
  }
  // How high you would have to climb to get over whatever fills this cell. 99: no chance.
  obstacle(s, x, z, f) {
    if (s.grind || s.drown || (!s.sky && s.c - f < 1.5)) return 99;
    let top = f;
    for (const w of this.w.near(x, z, 0.33)) {
      const px = x - w.ax, pz = z - w.az, side = px * w.nx + pz * w.nz; if (side < -1e-3 || side > 0.33) continue;
      const a = clamp(px * w.nz - pz * w.nx, 0, w.len), cx = w.ax + w.nz * a, cz = w.az - w.nx * a; if (Math.hypot(x - cx, z - cz) > 0.33) continue;
      if (!w.nb) return 99; const g = this.w.fl(w.nb, cx, cz); if (!w.nb.sky && w.nb.c - Math.max(g, f) < 1.5) return 99; top = Math.max(top, g);
    }
    for (const p of this.w.props) if (p.solid && p.alive && x > p.x0 - 0.33 && x < p.x1 + 0.33 && z > p.z0 - 0.33 && z < p.z1 + 0.33 && p.y0 < f + 1.7) top = Math.max(top, p.y1);
    return top;
  }
  nearest(x, z, y = null, at) {
    let k = this.idx(x, z, at);
    if (k >= 0 && this.ok[k]) return k;
    let best = -1, bd = 1e9; const s0 = this.w.find(x, z), h0 = at !== undefined && k >= this.n1 ? this.y[k] + 1.3 : s0 ? this.w.fl(s0, x, z) + 1.3 : 1.3;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
      const q = this.idx(x + i * this.c, z + j * this.c, at);
      if (q < 0 || !this.ok[q] || (y !== null && Math.abs(this.y[q] - y) > 1.2)) continue;
      let d = i * i + j * j; if (d >= bd) continue;
      const X = this.cx(q), Z = this.cz(q); if (s0 && !this.w.los(X, Math.max(h0, this.y[q] + 1.2), Z, x, Math.max(h0, this.y[q] + 1.2), z, this.sec[q])) d += 30; // not through a wall, if it can be helped
      if (s0 && Math.abs(this.y[q] - h0 + 1.3) > 1) d += 20; // nor on the ledge above your head
      if (d < bd) { bd = d; best = q; }
    }
    return best;
  }
  // agile: may also vault low cover, climb ledges and drop off them. Those points come back marked hop.
  // squeeze: what a gap too narrow for broad shoulders costs. Nobody scrapes along a crate if there is room beside it.
  path(x0, z0, x1, z1, limit = 9000, agile = false, squeeze = 0.8, y0, y1) {
    const a = this.nearest(x0, z0, null, y0), b = this.nearest(x1, z1, null, y1);
    if (a < 0 || b < 0) return null;
    const gen = ++this.gen, nx = this.nx, n1 = this.n1, two = this.decks.length > 0, heap = [], row = (k) => ((k % n1) / nx) | 0, bx = b % nx, bz = row(b);
    const H = (k) => { const dx = Math.abs((k % nx) - bx), dz = Math.abs(row(k) - bz); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
    const push = (k, f) => {
      let i = heap.length; heap.push([f, k]);
      while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; }
    };
    const pop = () => {
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        for (let i = 0; ;) {
          let c = i * 2 + 1;
          if (c >= heap.length) break;
          if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
          if (heap[i][0] <= heap[c][0]) break;
          [heap[i], heap[c]] = [heap[c], heap[i]]; i = c;
        }
      }
      return top[1];
    };
    this.best = a; let bestH = H(a); this.g[a] = 0; this.stamp[a] = gen; this.from[a] = -1; push(a, H(a));
    let n = 0;
    while (heap.length && n++ < limit) {
      const k = pop();
      if (this.closed[k] === gen) continue;
      this.closed[k] = gen; { const h = H(k); if (h < bestH) { bestH = h; this.best = k; } }
      if (k === b) {
        const pts = [];
        for (let q = k; q >= 0; q = this.from[q]) { const f = this.from[q], n = f < 0 ? 0 : Math.max(Math.abs((q % nx) - (f % nx)), Math.abs(row(q) - row(f))), u = f < 0 ? 0 : this.y[q] - this.y[f]; pts.push({ x: this.cx(q), z: this.cz(q), y: this.y[q], hop: n > 1 || u > STEP_H || u < -1.4 }); }
        pts.reverse();
        // drop collinear points
        return pts.filter((p, i) => !i || i === pts.length - 1 || p.hop || pts[i + 1].hop ||
          Math.abs((p.x - pts[i - 1].x) - (pts[i + 1].x - p.x)) + Math.abs((p.z - pts[i - 1].z) - (pts[i + 1].z - p.z)) > 1e-3);
      }
      const x = k % nx;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if ((!dx && !dz) || x + dx < 0 || x + dx >= nx) continue;
        let q = (k % n1) + dx + dz * nx;
        if (q < 0 || q >= n1) continue;
        if (two && this.ok[q + n1] && Math.abs(this.y[q + n1] - this.y[k]) <= STEP_H) q += n1; // onto the tread, not the floor under it
        if (!this.ok[q] || this.closed[q] === gen) continue;
        const up = this.y[q] - this.y[k];
        if (up > STEP_H || up < -1.4) continue;
        if (dx && dz && (two ? this.next(k, dx) < 0 || this.next(k, dz * nx) < 0 : !this.ok[k + dx] || !this.ok[k + dz * nx])) continue;
        const g = this.g[k] + (dx && dz ? 1.414 : 1) * (this.cost[q] + this.tight[q] * squeeze);
        if (this.stamp[q] === gen && this.g[q] <= g) continue;
        this.stamp[q] = gen; this.g[q] = g; this.from[q] = k; push(q, g + H(q));
      }
      if (agile) for (const d of [1, -1, nx, -nx]) {
        const y = this.y[k]; let q = k % n1;
        for (let n = 1; n <= 4; n++) {
          q = (q % n1) + d; if (q < 0 || q >= n1 || (Math.abs(d) === 1 && ((q / nx) | 0) !== row(k)) || !this.sec[q]) break;
          if (k >= n1 && this.y[q + n1] > -99) q += n1; // still over the deck, or its rail
          if (!this.ok[q]) { if (this.top[q] > y + 1.32) break; continue; }
          const up = this.y[q] - y; if (up > 1.32 || up < -3.4 || (n === 1 && up <= STEP_H && up >= -1.4) || this.closed[q] === gen) break;
          const g = this.g[k] + n * this.cost[q] + (up > STEP_H ? 5 : up < -0.6 ? 2.5 : 4); if (this.stamp[q] === gen && this.g[q] <= g) break;
          this.stamp[q] = gen; this.g[q] = g; this.from[q] = k; push(q, g + H(q)); break;
        }
      }
    }
    return null;
  }
}
