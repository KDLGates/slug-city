'use strict';
// ---------------------------------------------------------------- helpers
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (v, target, k, dt) => target + (v - target) * Math.exp(-k * dt);
const approach = (v, target, step) => (v < target ? Math.min(v + step, target) : Math.max(v - step, target));
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const pick = (a) => a[(Math.random() * a.length) | 0];
const angDiff = (a, b) => {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};
// Yaw convention everywhere: forward = (-sin yaw, -cos yaw), right = (cos yaw, -sin yaw)
const fwdX = (yaw) => -Math.sin(yaw), fwdZ = (yaw) => -Math.cos(yaw);
const yawTo = (dx, dz) => Math.atan2(-dx, -dz);
const hash2 = (x, y, s = 0) => {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
// Tileable value noise
function vnoise(x, y, period, seed) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const w = (n) => ((n % period) + period) % period;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash2(w(xi), w(yi), seed), b = hash2(w(xi + 1), w(yi), seed);
  const c = hash2(w(xi), w(yi + 1), seed), d = hash2(w(xi + 1), w(yi + 1), seed);
  return lerp(lerp(a, b, sx), lerp(c, d, sx), sy);
}

// ---------------------------------------------------------------- 5x7 bitmap font (ASCII 32..93), column bytes
const FONT_HEX =
  '0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0008070300 001C224100 0041221C00 ' +
  '2A1C7F1C2A 08083E0808 0080703000 0808080808 0000606000 2010080402 3E5149453E 00427F4000 7249494946 2141494D33 ' +
  '1814127F10 2745454539 3C4A494931 4121110907 3649494936 464949291E 0036360000 0056360000 0008142241 1414141414 ' +
  '0041221408 0201590906 3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173 ' +
  '7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E ' +
  '7F09192946 2649494932 03017F0103 3F4040403F 1F2040201F 3F4038403F 6314081463 0304780403 6159494D43 ' +
  '007F414141 0204081020 004141417F';
const FONT = FONT_HEX.split(' ').map((g) => [0, 1, 2, 3, 4].map((i) => parseInt(g.substr(i * 2, 2), 16)));
const textW = (s, k = 1) => s.length * 6 * k - k;
function eachGlyphPx(str, fn) {
  str = String(str).toUpperCase();
  for (let i = 0; i < str.length; i++) {
    const g = FONT[str.charCodeAt(i) - 32];
    if (!g) continue;
    for (let c = 0; c < 5; c++) for (let r = 0; r < 8; r++) if (g[c] & (1 << r)) fn(i * 6 + c, r);
  }
}

// Shared mutable game state. Filled in by the other scripts.
const G = {
  mode: 'menu', time: 0, timeScale: 1, hitStop: 0,
  world: null, player: null, enemies: [], props: [], pickups: [], projectiles: [], doors: [], lifts: [], triggers: [],
  stats: { kills: 0, total: 0, secrets: 0, secretTotal: 0, shots: 0, hits: 0, heads: 0, time: 0, deaths: 0 },
  opts: { v: 2, res: 540, shear: true, palette: true, sens: 1, vol: 0.7, music: 0.5, fov: 92, invert: false, difficulty: 1 },
};
