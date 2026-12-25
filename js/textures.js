'use strict';
// ================================================================
// All art is generated. 32 texels per metre, packed into one atlas.
// Alpha is a material flag: 0 = hole, 128 = fullbright, 255 = shaded.
// ================================================================
const ATLAS = 2048, PPM = 32;
const Tex = {};
const atlasData = new Uint8Array(ATLAS * ATLAS * 4);
const matOf = (t) => (t && Tex[t] ? Tex[t].mat : 'stone');

class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8Array(w * h * 4); }
  i(x, y) { x = ((x % this.w) + this.w) % this.w; y = ((y % this.h) + this.h) % this.h; return ((y | 0) * this.w + (x | 0)) * 4; }
  set(x, y, c, a = 255) { const i = this.i(x, y); this.d[i] = clamp(c[0], 0, 255); this.d[i + 1] = clamp(c[1], 0, 255); this.d[i + 2] = clamp(c[2], 0, 255); this.d[i + 3] = a; return this; }
  get(x, y) { const i = this.i(x, y); return [this.d[i], this.d[i + 1], this.d[i + 2], this.d[i + 3]]; }
  mul(x, y, k) { const i = this.i(x, y); for (let q = 0; q < 3; q++) this.d[i + q] = clamp(this.d[i + q] * k, 0, 255); }
  each(fn) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const c = fn(x, y); if (c) this.set(x, y, c, c[3] === undefined ? 255 : c[3]); } return this; }
  rect(x, y, w, h, c, a) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c, a); return this; }
  // raised (k>0) or sunken panel edges
  bevel(x, y, w, h, k = 0.35) {
    for (let i = 0; i < w; i++) { this.mul(x + i, y, 1 + k); this.mul(x + i, y + h - 1, 1 - k); }
    for (let j = 1; j < h - 1; j++) { this.mul(x, y + j, 1 + k * 0.7); this.mul(x + w - 1, y + j, 1 - k * 0.7); }
    return this;
  }
  grime(amt = 0.25, cells = 8, seed = 1) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const n = vnoise((x / this.w) * cells, (y / this.h) * cells, cells, seed) * 0.6 + vnoise((x / this.w) * cells * 3, (y / this.h) * cells * 3, cells * 3, seed + 9) * 0.25 + hash2(x, y, seed) * 0.15;
      this.mul(x, y, 1 - amt + n * amt * 2);
    }
    return this;
  }
  text(s, x, y, c, k = 1, a = 255) { eachGlyphPx(s, (gx, gy) => this.rect(x + gx * k, y + gy * k, k, k, c, a)); return this; }
  ctext(s, y, c, k = 1, a = 255) { return this.text(s, Math.round((this.w - textW(s, k)) / 2), y, c, k, a); }
  disc(cx, cy, r, c, a) { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r && x >= 0 && y >= 0 && x < this.w && y < this.h) this.set(x, y, typeof c === 'function' ? c(x, y) : c, a); return this; }
  line(x0, y0, x1, y1, c, a) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.set(Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n)), c, a); return this; }
}

const TEXDEF = [];
const tex = (name, w, h, mat, fn) => { const p = new Px(w, h); fn(p); TEXDEF.push({ name, w, h, mat, p }); };
const pick2 = (x, y) => (hash2(x, y, 32) > 0.5 ? [170, 214, 200] : [96, 150, 100]);
const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

function paintBrick(p, base, mortar, seed, bw = 16, bh = 8) {
  p.each((x, y) => {
    const row = Math.floor(y / bh), ox = (x + (row & 1 ? bw / 2 : 0)) % p.w, col = Math.floor(ox / bw), lx = ox % bw, ly = y % bh;
    if (lx === 0 || ly === 0) return shade(mortar, 0.8 + hash2(x, y, seed) * 0.4);
    let k = 0.75 + hash2(col, row, seed) * 0.45;
    if (ly === 1 || lx === 1) k *= 1.18;
    if (ly === bh - 1 || lx === bw - 1) k *= 0.78;
    return shade(base, k * (0.9 + hash2(x, y, seed + 3) * 0.2));
  });
}
function paintPlanks(p, base, seed, pw = 16) {
  p.each((x, y) => {
    const c = Math.floor(x / pw), lx = x % pw;
    const g = vnoise((x / p.w) * 32, (y / p.h) * 4 + c * 1.7, 32, seed);
    let k = 0.7 + hash2(c, 0, seed) * 0.25 + g * 0.35;
    if (lx === 0) k *= 0.45; if (lx === 1) k *= 1.15;
    if ((y + c * 23) % p.h === 0) k *= 0.5;
    return shade(base, k);
  });
}
function paintFacade(p, wall, seed, lit) {
  paintBrick(p, wall, shade(wall, 0.55), seed);
  [18, 80].forEach((wx, n) => {
    const on = lit[n], wy = 34, ww = 30, wh = 58;
    p.rect(wx - 3, wy - 6, ww + 6, 5, [120, 116, 118]).bevel(wx - 3, wy - 6, ww + 6, 5);
    p.rect(wx - 4, wy + wh, ww + 8, 5, [128, 122, 120]).bevel(wx - 4, wy + wh, ww + 8, 5);
    for (let y = 0; y < wh; y++) for (let x = 0; x < ww; x++) {
      const frame = x < 2 || x > ww - 3 || y < 2 || y > wh - 3 || Math.abs(y - wh / 2) < 1.5 || Math.abs(x - ww / 2) < 1;
      if (frame) p.set(wx + x, wy + y, [54, 44, 40]);
      else if (on) {
        const blind = on === 2 && y % 4 < 2;
        const c = on === 3 ? [110, 150, 230] : [255, 196, 96];
        p.set(wx + x, wy + y, shade(c, blind ? 0.55 : 0.7 + 0.3 * (y / wh)), 128);
      } else p.set(wx + x, wy + y, shade([44, 54, 84], 0.55 + ((x + y) % 23 < 4 ? 0.7 : 0) + 0.2 * hash2(x, y, 4)));
    }
  });
  p.grime(0.3, 4, seed + 5);
}
function neon(p, s, y, c, k = 1) {
  p.ctext(s, y, shade(c, 0.45), k, 128);
  eachGlyphPx(s, (gx, gy) => { const x0 = Math.round((p.w - textW(s, k)) / 2); p.rect(x0 + gx * k, y + gy * k, k, k, c, 128); });
}
function frame(p, c, t = 2, a = 255) { p.rect(0, 0, p.w, t, c, a).rect(0, p.h - t, p.w, t, c, a).rect(0, 0, t, p.h, c, a).rect(p.w - t, 0, t, p.h, c, a); }

// Years of neglect: blotches, chips and drips baked over a clean texture
function wear(p, { stain = 0.4, tint = [0.62, 0.56, 0.5], drips = 0, drip = 0.6, chips = 0, dark = 0.9, seed = 1 }) {
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const i = p.i(x, y); if (p.d[i + 3] < 200) continue;
    const n = vnoise((x / p.w) * 3, (y / p.h) * 3, 3, seed) * 0.65 + vnoise((x / p.w) * 12, (y / p.h) * 12, 12, seed + 1) * 0.35, k = clamp((n - 0.5) * 6, 0, 1) * stain;
    for (let q = 0; q < 3; q++) p.d[i + q] = clamp(p.d[i + q] * dark * (1 - k + k * tint[q]), 0, 255);
  }
  for (let i = 0; i < drips; i++) { const x = (hash2(i, 1, seed) * p.w) | 0, y = (hash2(i, 2, seed) * p.h) | 0, L = 8 + hash2(i, 3, seed) * 26; for (let k = 0; k < L; k++) { const f = 1 - (1 - drip) * (1 - k / L); p.mul(x, y + k, f); if (k < L * 0.5) p.mul(x + 1, y + k, (f + 1) / 2); } }
  for (let i = 0; i < chips; i++) { const x = (hash2(i, 4, seed) * p.w) | 0, y = (hash2(i, 5, seed) * p.h) | 0, r = 1 + ((hash2(i, 6, seed) * 3) | 0); for (let b = 0; b < r; b++) for (let a = 0; a < r + 1; a++) p.mul(x + a, y + b, b === 0 ? 0.45 : 0.68); }
}
const WEAR = {
  brick: { stain: 0.75, drips: 7, chips: 12, seed: 3 }, brickd: { stain: 0.8, drips: 7, chips: 12, seed: 4 }, facadeA: { stain: 0.6, drips: 12, chips: 14, seed: 5 }, facadeB: { stain: 0.6, drips: 12, chips: 14, seed: 6 }, facadeC: { stain: 0.6, drips: 12, chips: 14, seed: 7 },
  concrete: { stain: 0.7, drips: 4, chips: 10, seed: 8 }, asphalt: { stain: 0.75, chips: 16, tint: [0.5, 0.5, 0.58], seed: 9 }, sidewalk: { stain: 0.7, chips: 16, seed: 10 }, planks: { stain: 0.6, chips: 10, seed: 11 }, darkwood: { stain: 0.55, chips: 8, seed: 12 }, stagewood: { stain: 0.6, chips: 12, seed: 13 },
  wainscot: { stain: 0.5, drips: 6, chips: 6, seed: 14 }, carpet: { stain: 0.8, tint: [0.5, 0.42, 0.4], seed: 15 }, walltile: { stain: 0.7, tint: [0.7, 0.68, 0.42], drips: 10, chips: 8, seed: 16 }, floortile: { stain: 0.7, tint: [0.66, 0.6, 0.42], chips: 10, seed: 17 }, kitchentile: { stain: 0.8, tint: [0.5, 0.42, 0.36], chips: 8, seed: 18 },
  ceil: { stain: 0.75, tint: [0.72, 0.58, 0.36], seed: 19 }, corr: { stain: 0.8, tint: [0.78, 0.5, 0.34], drips: 14, seed: 20 }, metal: { stain: 0.6, tint: [0.8, 0.56, 0.4], drips: 8, seed: 21 }, garage: { stain: 0.6, tint: [0.78, 0.56, 0.4], drips: 10, seed: 22 }, dumpster: { stain: 0.7, tint: [0.8, 0.5, 0.36], drips: 8, seed: 23 }, dumpsterend: { stain: 0.7, tint: [0.8, 0.5, 0.36], drips: 4, seed: 25 }, cratemetal: { stain: 0.4, chips: 6, seed: 24 },
  curtain: { stain: 0.5, seed: 25 }, doorclub: { stain: 0.5, drips: 5, chips: 8, seed: 26 }, doormetal: { stain: 0.6, tint: [0.8, 0.56, 0.4], drips: 8, chips: 6, seed: 27 }, doorwood: { stain: 0.5, chips: 8, seed: 28 }, white: { stain: 0.5, tint: [0.8, 0.74, 0.5], seed: 29, dark: 0.94 }, leather: { stain: 0.5, chips: 3, seed: 30 }, fridge: { stain: 0.5, tint: [0.8, 0.66, 0.44], drips: 4, seed: 31 }, steel: { stain: 0.5, tint: [0.7, 0.6, 0.44], seed: 32 },
};

function generateTextures() {
  // --- structure
  tex('brick', 64, 64, 'stone', (p) => { paintBrick(p, [150, 72, 52], [92, 78, 70], 11); p.grime(0.28, 4, 2); });
  tex('brickd', 64, 64, 'stone', (p) => { paintBrick(p, [84, 80, 104], [48, 46, 58], 21); p.grime(0.3, 4, 3); });
  tex('facadeA', 128, 128, 'stone', (p) => paintFacade(p, [126, 66, 56], 31, [1, 0]));
  tex('facadeB', 128, 128, 'stone', (p) => paintFacade(p, [78, 76, 100], 41, [0, 2]));
  tex('facadeC', 128, 128, 'stone', (p) => paintFacade(p, [132, 104, 74], 51, [3, 1]));
  tex('concrete', 64, 64, 'stone', (p) => { p.each(() => [128, 126, 122]).grime(0.3, 6, 7); p.rect(0, 0, 64, 1, [80, 78, 76]).rect(0, 0, 1, 64, [84, 82, 80]); for (const [x, y] of [[8, 8], [56, 8], [8, 56], [56, 56]]) p.disc(x, y, 1.5, [76, 74, 74]); });
  tex('asphalt', 64, 64, 'stone', (p) => { p.each((x, y) => shade([72, 72, 80], 0.75 + hash2(x, y, 3) * 0.5)).grime(0.25, 4, 13); });
  tex('roadline', 64, 64, 'stone', (p) => { p.each((x, y) => shade([72, 72, 80], 0.75 + hash2(x, y, 3) * 0.5)); for (let y = 28; y < 36; y++) for (let x = 6; x < 46; x++) if (hash2(x, y, 9) > 0.16) p.set(x, y, [196, 168, 66]); p.grime(0.25, 4, 13); });
  tex('sidewalk', 64, 64, 'stone', (p) => { p.each((x, y) => shade([132, 126, 126], 0.86 + hash2(x, y, 5) * 0.2)); for (const o of [0, 32]) p.rect(o, 0, 1, 64, [74, 70, 74]).rect(0, o, 64, 1, [74, 70, 74]).rect(o + 1, 0, 1, 64, [156, 150, 150]).rect(0, o + 1, 64, 1, [156, 150, 150]); p.grime(0.22, 5, 6); });
  tex('planks', 64, 64, 'wood', (p) => { paintPlanks(p, [146, 92, 52], 8); p.grime(0.15, 4, 2); });
  tex('darkwood', 64, 64, 'wood', (p) => { paintPlanks(p, [104, 58, 36], 18, 16); p.grime(0.15, 4, 4); });
  tex('stagewood', 64, 64, 'wood', (p) => paintPlanks(p, [176, 122, 66], 28, 8));
  tex('wainscot', 64, 128, 'wood', (p) => {
    p.each((x, y) => { const d = (Math.abs((x % 32) - 16) + Math.abs(((y + 8) % 32) - 16)); return d < 5 ? [172, 128, 60] : shade([116, 26, 42], 0.8 + ((x >> 3) & 1) * 0.18 + hash2(x, y, 1) * 0.1); });
    p.rect(0, 84, 64, 44, [104, 60, 36]); for (let x = 0; x < 64; x += 32) { p.rect(x + 4, 94, 24, 26, [122, 72, 42]).bevel(x + 4, 94, 24, 26, -0.35); } p.rect(0, 82, 64, 5, [150, 96, 54]).bevel(0, 82, 64, 5).rect(0, 123, 64, 5, [70, 40, 26]); p.grime(0.2, 4, 6);
  });
  tex('carpet', 64, 64, 'soft', (p) => p.each((x, y) => { const a = (x + y) % 32, b = (x - y + 64) % 32; const k = 0.75 + hash2(x, y, 2) * 0.4; return shade(a < 3 || b < 3 ? [178, 132, 56] : (Math.abs((x % 32) - 16) + Math.abs((y % 32) - 16) < 5 ? [58, 92, 128] : [112, 26, 48]), k); }));
  tex('walltile', 64, 64, 'tile', (p) => { p.each((x, y) => shade(y > 40 ? [66, 128, 128] : [196, 204, 200], 0.92 + hash2(x >> 3, y >> 3, 6) * 0.12)); for (let i = 0; i < 64; i += 8) p.rect(i, 0, 1, 64, [112, 116, 114]).rect(0, i, 64, 1, [112, 116, 114]); p.grime(0.22, 4, 3); });
  tex('floortile', 64, 64, 'tile', (p) => { p.each((x, y) => shade(((x >> 4) + (y >> 4)) & 1 ? [204, 200, 190] : [46, 46, 54], 0.92 + hash2(x, y, 6) * 0.12)); p.grime(0.25, 4, 13); });
  tex('kitchentile', 64, 64, 'tile', (p) => { p.each((x, y) => (x % 16 === 0 || y % 16 === 0 ? [92, 70, 58] : shade([166, 92, 62], 0.85 + hash2(x >> 4, y >> 4, 16) * 0.25))); p.grime(0.25, 5, 14); });
  tex('ceil', 64, 64, 'soft', (p) => { p.each((x, y) => shade([158, 154, 146], hash2(x, y, 8) > 0.88 ? 0.65 : 0.95)); for (const o of [0, 32]) p.rect(o, 0, 2, 64, [102, 98, 94]).rect(0, o, 64, 2, [102, 98, 94]); p.grime(0.2, 4, 23); });
  tex('ceildark', 64, 64, 'metal', (p) => { p.each((x, y) => shade([58, 54, 66], 0.9 + hash2(x, y, 8) * 0.2)); p.rect(0, 28, 64, 8, [84, 78, 88]).bevel(0, 28, 64, 8); p.grime(0.2, 4, 23); });
  tex('ceillight', 64, 64, 'glass', (p) => { p.each((x, y) => shade([158, 154, 146], 0.9)); p.rect(8, 8, 48, 48, [236, 240, 220], 128); for (let i = 14; i < 56; i += 8) p.rect(i, 8, 1, 48, [180, 186, 170], 128); });
  tex('metal', 64, 64, 'metal', (p) => { p.each((x, y) => shade([112, 118, 128], 0.88 + hash2(0, y, 4) * 0.16)); for (const o of [0, 32]) { p.bevel(o, 0, 32, 64, 0.35); for (const y of [4, 58]) p.disc(o + 5, y, 1, [170, 174, 180]).disc(o + 26, y, 1, [170, 174, 180]); } p.grime(0.25, 5, 33); });
  tex('metalfloor', 32, 32, 'metal', (p) => { p.each(() => [92, 96, 102]); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) p.set(i * 8 + 2 + k, j * 8 + ((i + j) & 1 ? 2 + k : 5 - k), [150, 154, 160]); p.grime(0.25, 4, 3); });
  tex('corr', 64, 64, 'metal', (p) => { p.each((x, y) => shade([112, 128, 124], 0.7 + 0.35 * Math.sin(((x % 8) / 8) * TAU))); p.rect(0, 0, 64, 2, [60, 66, 64]); for (let i = 0; i < 40; i++) { const x = (hash2(i, 1) * 64) | 0, y = (hash2(i, 2) * 30) | 0; for (let k = 0; k < 6 + hash2(i, 3) * 20; k++) if (hash2(k, i) > 0.3) p.set(x, y + k, [122, 70, 40]); } p.grime(0.2, 5, 43); });
  tex('garage', 64, 64, 'metal', (p) => { p.each((x, y) => shade([150, 146, 136], y % 8 === 0 ? 0.45 : y % 8 === 1 ? 1.2 : 0.95)); p.grime(0.28, 5, 53); p.rect(0, 56, 64, 8, [180, 150, 40]); for (let x = 0; x < 64; x++) for (let y = 56; y < 64; y++) if ((x + y) % 16 < 8) p.set(x, y, [30, 28, 28]); });
  tex('doorwood', 48, 88, 'wood', (p) => { paintPlanks(p, [142, 84, 44], 3, 48); p.bevel(0, 0, 48, 88, 0.4); p.rect(8, 8, 32, 30, [122, 70, 36]).bevel(8, 8, 32, 30, -0.4); p.rect(8, 48, 32, 32, [122, 70, 36]).bevel(8, 48, 32, 32, -0.4); p.disc(41, 45, 2.5, [214, 176, 70]); });
  tex('doorclub', 96, 88, 'metal', (p) => { p.each((x, y) => shade([96, 24, 34], 0.85 + hash2(x, y, 5) * 0.2)); for (const o of [0, 48]) { p.bevel(o, 0, 48, 88, 0.45); for (let y = 10; y < 82; y += 12) for (let x = 8; x < 44; x += 10) p.set(o + x, y, [240, 200, 100]).set(o + x + 1, y + 1, [110, 80, 30]); p.disc(o + 24, 26, 10, [30, 26, 40]).disc(o + 24, 26, 8, (x, y) => ((x + y) % 7 < 2 ? [190, 210, 230] : [66, 86, 130])); } p.rect(40, 40, 3, 20, [220, 190, 90]).rect(53, 40, 3, 20, [220, 190, 90]); });
  tex('doormetal', 64, 88, 'metal', (p) => { p.each((x, y) => shade([104, 112, 126], 0.9 + hash2(0, y, 14) * 0.14)); p.bevel(0, 0, 64, 88, 0.45).rect(8, 10, 48, 26, [84, 90, 104]).bevel(8, 10, 48, 26, -0.35).rect(8, 62, 48, 16, [196, 160, 40]); for (let y = 62; y < 78; y++) for (let x = 8; x < 56; x++) if ((x + y) % 12 < 6) p.set(x, y, [36, 32, 32]); p.grime(0.2, 4, 8); });
  tex('doorblue', 64, 88, 'metal', (p) => { p.each((x, y) => shade([58, 78, 134], 0.9 + hash2(0, y, 14) * 0.14)); p.bevel(0, 0, 64, 88, 0.45).rect(6, 8, 52, 34, [44, 62, 112]).bevel(6, 8, 52, 34, -0.35).rect(6, 50, 52, 30, [44, 62, 112]).bevel(6, 50, 52, 30, -0.35); p.rect(24, 40, 16, 12, [24, 24, 34]).rect(27, 43, 10, 3, [70, 150, 255], 128).rect(27, 48, 4, 2, [255, 60, 50], 128); });
  const crack = (p, dark, seed) => { for (let k = 0; k < 7; k++) { let x = 32, y = 32; const a = (k / 7) * TAU + hash2(k, seed); for (let i = 0; i < 38; i++) { x += Math.cos(a + (hash2(i, k, seed) - 0.5) * 2.4); y += Math.sin(a + (hash2(k, i, seed) - 0.5) * 2.4); if (x < 1 || y < 1 || x > 62 || y > 62) break; p.set(x | 0, y | 0, dark); if (i < 16) p.set((x + 1) | 0, y | 0, shade(dark, 1.4)); } } p.disc(32, 32, 4, dark); };
  tex('crackbrick', 64, 64, 'stone', (p) => { paintBrick(p, [136, 68, 52], [92, 78, 70], 11); crack(p, [20, 14, 16], 3); p.grime(0.3, 4, 2); });
  tex('cracktile', 64, 64, 'tile', (p) => { p.each((x, y) => shade(y > 40 ? [66, 128, 128] : [196, 204, 200], 0.9)); for (let i = 0; i < 64; i += 8) p.rect(i, 0, 1, 64, [112, 116, 114]).rect(0, i, 64, 1, [112, 116, 114]); crack(p, [30, 34, 36], 5); p.grime(0.25, 4, 3); });
  tex('slime', 64, 64, 'goo', (p) => p.each((x, y) => { const n = vnoise(x / 8, y / 8, 8, 4) * 0.6 + vnoise(x / 4, y / 4, 16, 5) * 0.4; return n > 0.62 ? [206, 255, 90, 128] : n > 0.5 ? [130, 206, 44, 128] : [70, 140, 34, 128]; }));
  tex('nest', 64, 64, 'goo', (p) => p.each((x, y) => { const n = vnoise(x / 10.667, y / 10.667, 6, 14), m = vnoise(x / 4, y / 4, 16, 15), v = Math.abs(n - 0.5); return v < 0.04 ? shade([128, 176, 66], 0.55 + m * 0.7) : shade([112, 62, 108], 0.5 + m * 0.6 + (0.5 - v) * 0.4); }));
  tex('nestfloor', 64, 64, 'goo', (p) => p.each((x, y) => { const n = vnoise(x / 8, y / 8, 8, 24), m = vnoise(x / 4, y / 4, 16, 25); return shade(n > 0.62 ? [104, 130, 52] : [84, 62, 78], 0.6 + m * 0.6); }));
  tex('curtain', 64, 64, 'soft', (p) => p.each((x, y) => shade([158, 22, 40], 0.45 + 0.4 * (0.5 + 0.5 * Math.sin((x / 64) * TAU * 5)) + 0.15 * hash2(x, 0, 3) + (y > 56 ? 0.2 : 0))));
  tex('dance', 64, 64, 'glass', (p) => p.each((x, y) => ((x % 32) < 1 || (y % 32) < 1 ? [30, 28, 40] : [200, 200, 200, 128])));
  tex('neonstrip', 32, 32, 'glass', (p) => { p.each(() => [52, 44, 64]); p.rect(0, 8, 32, 5, [255, 70, 180], 128).rect(0, 10, 32, 1, [255, 220, 250], 128).rect(0, 20, 32, 5, [60, 210, 255], 128).rect(0, 22, 32, 1, [220, 250, 255], 128); });
  tex('steel', 64, 32, 'metal', (p) => { p.each((x, y) => shade([168, 176, 182], 0.8 + hash2(0, y, 2) * 0.25)); p.bevel(0, 0, 32, 32, 0.3).bevel(32, 0, 32, 32, 0.3).rect(12, 5, 8, 2, [70, 74, 80]).rect(44, 5, 8, 2, [70, 74, 80]); });
  tex('white', 16, 16, 'tile', (p) => p.each((x, y) => shade([218, 222, 220], 0.94 + hash2(x, y, 3) * 0.08)));
  tex('black', 16, 16, 'metal', (p) => p.each((x, y) => shade([34, 32, 38], 0.8 + hash2(x, y, 3) * 0.4)));
  tex('chrome', 16, 16, 'metal', (p) => p.each((x, y) => shade([190, 198, 210], 0.6 + ((y % 8) / 8) * 0.5)));
  tex('gold', 16, 16, 'metal', (p) => p.each((x, y) => shade([226, 176, 60], 0.7 + ((x + y) % 8) / 16)));
  tex('redpaint', 16, 16, 'metal', (p) => p.each((x, y) => shade([196, 40, 34], 0.85 + hash2(x, y, 3) * 0.2)));
  tex('greenpaint', 16, 16, 'metal', (p) => p.each((x, y) => shade([56, 112, 74], 0.85 + hash2(x, y, 3) * 0.2)));
  tex('leather', 16, 16, 'soft', (p) => { p.each((x, y) => shade([148, 34, 36], 0.85 + hash2(x, y, 3) * 0.25)); p.bevel(0, 0, 16, 16, 0.3); });
  tex('charred', 32, 32, 'metal', (p) => { p.each((x, y) => shade([44, 38, 36], 0.6 + hash2(x, y, 3) * 0.7)); p.grime(0.5, 4, 6); });
  // --- props
  tex('crate', 32, 32, 'wood', (p) => { paintPlanks(p, [168, 116, 62], 6, 8); for (let i = 0; i < 32; i++) for (let k = -2; k <= 2; k++) if (i + k >= 0 && i + k < 32) p.set(i, i + k, shade([186, 134, 74], k === 2 ? 0.6 : 1)); for (const [x, y, w, h] of [[0, 0, 32, 5], [0, 27, 32, 5], [0, 0, 5, 32], [27, 0, 5, 32]]) p.rect(x, y, w, h, [190, 136, 76]).bevel(x, y, w, h, 0.35); });
  tex('cratemetal', 32, 32, 'metal', (p) => { p.each((x, y) => shade([88, 104, 82], 0.9 + hash2(x, y, 3) * 0.15)); p.bevel(0, 0, 32, 32, 0.5).bevel(4, 4, 24, 24, -0.4); p.ctext('SALT', 12, [210, 206, 170]); });
  tex('barrel', 32, 32, 'metal', (p) => { p.each((x, y) => shade([190, 52, 34], (0.6 + 0.5 * Math.sin((x / 32) * Math.PI)) * (y % 11 < 2 ? 1.25 : 1))); p.rect(8, 11, 16, 11, [230, 200, 50]); p.line(16, 12, 11, 20, [30, 24, 20]).line(16, 12, 21, 20, [30, 24, 20]).line(11, 20, 21, 20, [30, 24, 20]).set(16, 17, [30, 24, 20]); });
  tex('dumpster', 64, 32, 'metal', (p) => { p.each((x, y) => shade([44, 92, 66], 0.85 + hash2(x, y, 3) * 0.2)); for (let x = 0; x < 64; x += 16) p.bevel(x, 6, 16, 26, 0.35); p.rect(0, 0, 64, 5, [32, 66, 50]).bevel(0, 0, 64, 5); p.ctext('NO SALT', 14, [190, 196, 180]); p.grime(0.35, 4, 7); });
  tex('dumpsterend', 32, 32, 'metal', (p) => { p.each((x, y) => shade([44, 92, 66], 0.85 + hash2(x, y, 3) * 0.2)); for (let x = 0; x < 32; x += 16) p.bevel(x, 6, 16, 26, 0.35); p.rect(0, 0, 32, 5, [32, 66, 50]).bevel(0, 0, 32, 5); p.grime(0.35, 4, 7); });
  const car = (p, c) => { p.each((x, y) => shade(c, y < 4 ? 1.35 : y < 12 ? 1.05 : 0.8)); p.rect(0, 11, 128, 1, [200, 200, 206]).rect(0, 20, 128, 4, [36, 34, 38]); for (const x of [42, 80]) p.rect(x, 1, 1, 19, shade(c, 0.4)); p.rect(48, 7, 6, 2, [210, 210, 214]).rect(86, 7, 6, 2, [210, 210, 214]); for (const cx of [22, 106]) p.disc(cx, 20, 9, [24, 22, 26]).disc(cx, 21, 7.5, [42, 40, 44]).disc(cx, 21, 4, [176, 178, 186]).disc(cx, 21, 1.6, [90, 90, 96]); };
  tex('carred', 128, 28, 'metal', (p) => car(p, [178, 38, 40]));
  tex('carteal', 128, 28, 'metal', (p) => car(p, [40, 128, 132]));
  tex('carcab', 128, 28, 'metal', (p) => { car(p, [222, 168, 40]); for (let x = 30; x < 100; x += 4) p.rect(x, 13, 2, 2, [24, 22, 24]).rect(x + 2, 15, 2, 2, [24, 22, 24]); });
  tex('carglass', 64, 20, 'glass', (p) => { p.each((x, y) => ((x + y * 2) % 40 < 7 ? [150, 180, 210] : [44, 58, 88])); p.rect(31, 0, 3, 20, [30, 28, 32]).rect(0, 0, 64, 2, [30, 28, 32]).rect(0, 0, 2, 20, [30, 28, 32]).rect(62, 0, 2, 20, [30, 28, 32]); });
  tex('carfront', 56, 28, 'metal', (p) => { p.each((x, y) => shade([120, 116, 122], 0.9)); p.rect(3, 6, 10, 7, [255, 244, 190], 128).rect(43, 6, 10, 7, [255, 244, 190], 128); for (let x = 16; x < 40; x += 3) p.rect(x, 6, 2, 8, [40, 38, 44]); p.rect(0, 17, 56, 5, [180, 182, 190]).bevel(0, 17, 56, 5).rect(20, 17, 16, 6, [230, 226, 200]).text('GO', 23, 16, [40, 40, 120]); });
  tex('tanker', 128, 64, 'metal', (p) => { p.each((x, y) => shade([198, 200, 204], 0.55 + 0.5 * Math.sin(((y + 6) / 76) * Math.PI))); for (let x = 0; x < 128; x += 32) p.rect(x, 0, 2, 64, [110, 112, 118]); p.rect(0, 38, 128, 8, [200, 50, 34]); p.ctext('FLAMMABLE', 14, [190, 34, 28], 2); p.grime(0.2, 4, 8); });
  tex('felt', 64, 32, 'soft', (p) => { p.each((x, y) => shade([26, 122, 74], 0.9 + hash2(x, y, 3) * 0.2)); for (const [x, y] of [[2, 2], [32, 1], [61, 2], [2, 29], [32, 30], [61, 29]]) p.disc(x, y, 2.6, [16, 12, 14]); });
  tex('bottles', 64, 32, 'glass', (p) => { p.each(() => [54, 32, 24]); p.rect(0, 28, 64, 4, [120, 76, 42]).bevel(0, 28, 64, 4); });
  tex('arcadeside', 32, 64, 'wood', (p) => p.each((x, y) => ((x + y) % 24 < 6 ? [255, 90, 40] : (x + y) % 24 < 12 ? [255, 200, 40] : [44, 30, 88])));
  tex('arcadefront', 32, 64, 'glass', (p) => { p.each(() => [36, 26, 60]); p.rect(0, 0, 32, 9, [255, 220, 60], 128).text('ZORP', 5, 1, [180, 20, 60], 1, 128); p.rect(3, 12, 26, 22, [10, 20, 34], 128); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) p.rect(6 + i * 5, 14 + j * 4, 3, 2, [[90, 255, 90], [255, 90, 200], [90, 200, 255]][j], 128); p.rect(14, 30, 5, 2, [255, 255, 255], 128); p.rect(2, 37, 28, 7, [70, 60, 90]).disc(8, 40, 1.5, [255, 60, 60]).disc(20, 40, 1.5, [60, 200, 255]).disc(25, 40, 1.5, [255, 220, 60]); p.rect(11, 50, 10, 9, [90, 86, 100]).rect(14, 53, 1, 4, [255, 80, 40], 128).rect(18, 53, 1, 4, [255, 80, 40], 128); });
  tex('juke', 32, 48, 'glass', (p) => { p.each(() => [94, 48, 28]); for (let y = 0; y < 48; y++) for (let x = 0; x < 32; x++) { const d = Math.hypot(x - 15.5, Math.min(0, y - 16)); if (d < 15 && d > 11) p.set(x, y, [[255, 120, 40], [255, 210, 70], [90, 220, 255], [255, 80, 190]][(y >> 3) & 3], 128); else if (d <= 11) p.set(x, y, y < 24 ? [40, 26, 60] : [120, 66, 34]); } p.disc(16, 14, 6, [20, 18, 24]).disc(16, 14, 2, [230, 60, 60], 128); for (let y = 27; y < 44; y += 3) p.rect(6, y, 20, 1, [214, 170, 80]); });
  tex('vending', 32, 64, 'metal', (p) => { p.each(() => [188, 34, 46]); p.bevel(0, 0, 32, 64, 0.4); p.rect(3, 4, 26, 13, [255, 240, 220], 128).ctext('BRINE', 7, [200, 20, 40], 1, 128); for (let j = 0; j < 4; j++) { p.rect(4, 21 + j * 6, 14, 4, [60, 210, 230], 128).rect(6, 22 + j * 6, 8, 1, [255, 255, 255], 128); } p.rect(21, 22, 7, 10, [50, 46, 54]).rect(22, 24, 5, 1, [120, 255, 120], 128); p.rect(5, 50, 22, 9, [24, 20, 26]); });
  tex('tvstatic', 32, 24, 'glass', (p) => p.each((x, y) => { const v = 60 + hash2(x, y, 3) * 180; return [v, v, v * 1.05, 128]; }));
  tex('tvshow', 32, 24, 'glass', (p) => { p.each((x, y) => [40, 60 + y * 5, 150, 128]); p.disc(16, 12, 6, [170, 200, 80], 128).rect(13, 3, 1, 5, [170, 200, 80], 128).rect(19, 3, 1, 5, [170, 200, 80], 128).rect(12, 13, 9, 2, [60, 30, 40], 128); p.rect(0, 18, 32, 6, [210, 30, 40], 128); p.text('NEWS', 4, 17, [255, 255, 255], 1, 128); });
  tex('screenoff', 32, 24, 'glass', (p) => p.each((x, y) => ((x + y) % 26 < 3 ? [70, 80, 84] : [24, 28, 30])));
  tex('phone', 32, 64, 'metal', (p) => { p.each(() => [54, 84, 148]); p.bevel(0, 0, 32, 64, 0.4); p.rect(2, 2, 28, 10, [250, 250, 255], 128).text('PHONE', 2, 3, [30, 60, 150], 1, 128); p.rect(8, 20, 16, 26, [40, 40, 46]).rect(10, 22, 4, 16, [16, 16, 18]); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) p.set(17 + i * 2, 25 + j * 3, [220, 220, 220]); });
  tex('shelf', 64, 64, 'wood', (p) => { p.each(() => [58, 42, 32]); for (let y = 0; y < 64; y += 16) { p.rect(0, y + 13, 64, 3, [132, 92, 56]).bevel(0, y + 13, 64, 3); for (let x = 1; x < 62;) { const w = 3 + ((hash2(x, y, 6) * 6) | 0), h = 5 + ((hash2(x, y, 7) * 7) | 0); p.rect(x, y + 13 - h, w, h, [[190, 60, 50], [70, 130, 180], [200, 170, 70], [90, 150, 80], [180, 176, 168]][(hash2(x, y, 8) * 5) | 0]).bevel(x, y + 13 - h, w, h, 0.3); x += w + 1; } } });
  tex('gunrack', 64, 64, 'wood', (p) => { paintPlanks(p, [120, 78, 46], 9, 8); for (let y = 6; y < 60; y += 14) { p.rect(6, y + 3, 40, 3, [70, 72, 80]).rect(8, y + 6, 14, 3, [120, 70, 34]).rect(44, y + 2, 12, 7, [140, 82, 40]).rect(34, y + 6, 4, 5, [60, 60, 66]); } });
  tex('sand', 32, 32, 'soft', (p) => { p.each((x, y) => { const r = Math.floor(y / 8), lx = (x + (r & 1 ? 8 : 0)) % 16, ly = y % 8; const d = Math.hypot((lx - 7.5) / 8, (ly - 3.5) / 4); return shade([168, 146, 100], d > 1 ? 0.45 : 1.1 - d * 0.4 + hash2(x, y, 3) * 0.1); }); });
  tex('keys', 48, 8, 'wood', (p) => p.each((x, y) => (x % 4 === 0 ? [90, 90, 90] : y < 5 && x % 12 !== 11 && x % 4 > 2 ? [20, 20, 24] : [236, 232, 220])));
  tex('stovetop', 32, 32, 'metal', (p) => { p.each(() => [60, 60, 66]); for (const [x, y] of [[8, 8], [24, 8], [8, 24], [24, 24]]) { p.disc(x, y, 6, [30, 28, 30]).disc(x, y, 4, [70, 66, 66]).disc(x, y, 2.5, [30, 28, 30]); } });
  tex('ovenfront', 32, 32, 'metal', (p) => { p.each(() => [180, 184, 188]); p.bevel(0, 0, 32, 32, 0.3).rect(4, 10, 24, 16, [36, 30, 32]).bevel(4, 10, 24, 16, -0.3).rect(6, 7, 20, 1, [90, 92, 98]); for (let i = 0; i < 4; i++) p.disc(6 + i * 7, 3.5, 1.5, [40, 40, 46]); });
  tex('fridge', 32, 64, 'metal', (p) => { p.each((x, y) => shade([190, 196, 200], 0.9 + hash2(0, y, 4) * 0.12)); p.bevel(0, 0, 32, 24, 0.35).bevel(0, 25, 32, 39, 0.35).rect(26, 12, 2, 8, [90, 94, 100]).rect(26, 30, 2, 14, [90, 94, 100]); });
  tex('speaker', 32, 48, 'wood', (p) => { p.each(() => [38, 34, 42]); p.bevel(0, 0, 32, 48, 0.5); for (const [y, r] of [[12, 7], [33, 11]]) p.disc(16, y, r, [80, 78, 86]).disc(16, y, r - 2, [26, 24, 30]).disc(16, y, r / 3, [90, 88, 96]); });
  tex('disco', 32, 32, 'glass', (p) => p.each((x, y) => (x % 4 === 0 || y % 4 === 0 ? [60, 62, 80] : hash2(x >> 2, y >> 2, 4) > 0.6 ? [255, 255, 255, 128] : shade([150, 160, 190], 0.5 + hash2(x >> 2, y >> 2, 9) * 0.6))));
  tex('grate', 32, 32, 'metal', (p) => p.each((x, y) => (y % 5 < 2 || x < 2 || x > 29 || y > 29 ? shade([130, 134, 142], y % 5 === 0 ? 1.2 : 0.8) : [20, 20, 24])));
  tex('glass', 32, 32, 'glass', (p) => p.each((x, y) => ((x + y) % 32 < 2 || (x + y) % 32 === 5 ? [170, 214, 226] : ((x * 7 + y * 3) % 5 === 0 && (x + y) % 2 ? [92, 130, 150] : [0, 0, 0, 0]))));
  tex('screenfence', 32, 32, 'metal', (p) => p.each((x, y) => ((x + y) % 8 === 0 || (x - y + 32) % 8 === 0 ? [150, 154, 160] : [0, 0, 0, 0])));
  // --- switches and signs
  const sw = (on) => (p) => { p.each(() => [206, 200, 186]); p.bevel(0, 0, 12, 16, 0.3).rect(4, 4, 4, 8, [90, 84, 78]).rect(4, on ? 4 : 8, 4, 4, on ? [120, 255, 120] : [240, 236, 226], on ? 128 : 255); };
  tex('switch0', 12, 16, 'metal', sw(false)); tex('switch1', 12, 16, 'metal', sw(true));
  const btn = (c) => (p) => { p.each((x, y) => [92, 94, 104]); p.bevel(0, 0, 24, 24, 0.45).disc(11.5, 11.5, 7, [40, 38, 44]).disc(11.5, 11.5, 5.5, c, 128).disc(10, 10, 1.5, [255, 255, 255], 128); };
  tex('btnred', 24, 24, 'metal', btn([240, 50, 40])); tex('btngreen', 24, 24, 'metal', btn([60, 230, 80]));
  tex('signsalt', 128, 40, 'glass', (p) => { p.each(() => [26, 18, 40]); frame(p, [255, 70, 170], 2, 128); p.ctext('THE', 5, [90, 220, 255], 1, 128); neon(p, 'SALT LICK', 17, [255, 90, 190], 2); });
  tex('signguns', 128, 40, 'wood', (p) => { p.each((x, y) => shade([44, 84, 52], 0.9 + hash2(x, y, 2) * 0.15)); frame(p, [220, 180, 80], 2); p.ctext("MARGE'S GUNS & BAIT", 6, [255, 210, 70]); p.rect(12, 17, 104, 1, [220, 180, 80]); p.ctext('WE HANDLE YOUR ROD', 24, [250, 236, 190]); });
  tex('signgarage', 128, 24, 'metal', (p) => { p.each(() => [28, 44, 104]); frame(p, [230, 230, 236], 2); p.ctext("VAL'S LUBE & TUNE", 8, [250, 250, 255], 1, 128); });
  tex('signwc', 40, 16, 'metal', (p) => { p.each(() => [30, 60, 110]); frame(p, [220, 224, 230], 1); p.ctext('RELIEF', 4, [240, 244, 250]); });
  tex('signkitchen', 52, 16, 'metal', (p) => { p.each(() => [120, 40, 30]); frame(p, [240, 220, 180], 1); p.ctext('KITCHEN', 4, [250, 240, 220]); });
  tex('signexit', 40, 16, 'glass', (p) => { p.each(() => [20, 40, 24]); p.ctext('EXIT', 4, [90, 255, 110], 1, 128); });
  tex('signhazard', 32, 32, 'metal', (p) => { p.each((x, y) => [230, 190, 40]); for (let y = 4; y < 27; y++) { const w = (y - 4) * 0.55; for (let x = 16 - w; x < 16 + w; x++) p.set(x | 0, y, [30, 26, 24]); } p.rect(15, 12, 2, 8, [230, 190, 40]).rect(15, 22, 2, 2, [230, 190, 40]); });
  tex('poster1', 48, 64, 'soft', (p) => { p.each((x, y) => [236, 206 - y, 130 - y]); p.disc(24, 28, 12, [150, 190, 70]).rect(17, 10, 2, 10, [150, 190, 70]).rect(29, 10, 2, 10, [150, 190, 70]).disc(18, 9, 2.5, [255, 255, 255]).disc(30, 9, 2.5, [255, 255, 255]).rect(18, 31, 13, 2, [60, 20, 30]); p.ctext('VOTE', 44, [130, 20, 30]).ctext('SLUG', 54, [130, 20, 30]); });
  tex('poster2', 48, 64, 'soft', (p) => { p.each((x, y) => [24, 30 + y, 70 + y]); p.disc(24, 26, 14, [240, 240, 235]).disc(24, 26, 10, [200, 40, 50]); p.ctext('SALT', 23, [255, 255, 255]).ctext('IT IS', 46, [240, 230, 160]).ctext('GOOD', 55, [240, 230, 160]); });
  tex('poster3', 48, 64, 'soft', (p) => { p.each((x, y) => (((x >> 2) + (y >> 2)) & 1 ? [250, 90, 150] : [236, 70, 130])); p.rect(4, 6, 40, 24, [30, 20, 44]).ctext('LIVE', 9, [255, 240, 90]).ctext('TONITE', 19, [90, 230, 255]).ctext('THE DON', 40, [255, 255, 255]).ctext('SINGS', 51, [255, 255, 255]); });
  // the neighbourhood
  tex('signsausage', 128, 40, 'glass', (p) => { p.each(() => [34, 14, 12]); frame(p, [255, 170, 40], 2, 128); neon(p, "BIG RICHARD'S", 7, [255, 120, 60]); p.ctext('FOOT LONGS', 20, [255, 230, 120], 1, 128); p.rect(14, 32, 100, 3, [230, 90, 50], 128).disc(14, 33, 2, [230, 90, 50], 128).disc(113, 33, 2, [230, 90, 50], 128); });
  tex('signlaundry', 128, 40, 'glass', (p) => { p.each(() => [12, 24, 40]); frame(p, [90, 210, 255], 2, 128); neon(p, 'THE WET SPOT', 7, [90, 220, 255]); p.ctext('LAUNDROMAT', 18, [240, 250, 255], 1, 128); p.ctext('WE GET IT OUT', 28, [160, 190, 220]); });
  tex('signmotel', 96, 56, 'glass', (p) => { p.each(() => [30, 12, 34]); frame(p, [255, 80, 170], 2, 128); p.ctext('THE', 5, [255, 220, 120], 1, 128); neon(p, 'SNUG HARBOR', 15, [255, 100, 190]); p.ctext('MOTEL', 26, [120, 230, 255], 1, 128); p.ctext('HOURLY RATES', 36, [240, 236, 226]); p.ctext('NO VACANCY', 45, [255, 60, 50], 1, 128); });
  tex('signtow', 112, 28, 'metal', (p) => { p.each((x, y) => shade([210, 160, 40], 0.85 + hash2(x, y, 2) * 0.2)); frame(p, [40, 34, 30], 2); p.ctext('RUBS & TUGS', 5, [40, 30, 28]); p.ctext('BOAT DETAILING', 16, [90, 30, 26]); });
  tex('signpipe', 128, 28, 'metal', (p) => { p.each((x, y) => shade([190, 196, 200], 0.85 + hash2(x, y, 2) * 0.15)); frame(p, [40, 70, 130], 2); p.ctext('LONGFELLOW & SONS', 5, [30, 50, 110]); p.ctext('WE LAY PIPE 24 HRS', 16, [170, 40, 36]); });
  const ad = (name, bg, lines, art) => tex(name, 64, 80, 'soft', (p) => { p.each((x, y) => shade(bg, 0.86 + hash2(x >> 1, y >> 1, 7) * 0.2)); frame(p, shade(bg, 0.5), 2); if (art) art(p); for (const [s, y, c] of lines) p.ctext(s, y, c); for (let i = 0; i < 5; i++) { const x = (hash2(i, 3, bg[0]) * 60) | 0, w = 3 + hash2(i, 4, bg[1]) * 8; for (let a = 0; a < w; a++) for (let b = 0; b < w - a; b++) if (i < 2) p.set(i ? 63 - a : a, i ? 79 - b : b, [0, 0, 0], 0); } });
  ad('adnuts', [214, 170, 90], [['BIG SACK', 6, [120, 30, 24]], ['SALTY NUTS', 56, [120, 30, 24]], ['GRAB SOME!', 67, [50, 34, 26]]], (p) => { p.disc(32, 36, 14, [150, 104, 60]).rect(24, 17, 16, 5, [120, 80, 44]).ctext('NUTS', 33, [250, 236, 200]); });
  ad('adwood', [84, 130, 96], [['MORNING', 6, [250, 240, 200]], ['WOOD?', 16, [255, 220, 90]], ['WE CAN', 58, [250, 240, 200]], ['HELP. SAWS', 67, [250, 240, 200]]], (p) => { for (let i = 0; i < 3; i++) p.rect(10, 30 + i * 8, 44, 7, [150, 96, 54]).bevel(10, 30 + i * 8, 44, 7, 0.3).disc(53, 33 + i * 8, 3, [220, 180, 120]); });
  ad('adoyster', [56, 84, 124], [['SHUCK ME!', 6, [255, 240, 200]], ['OYSTER BAR', 56, [255, 220, 90]], ['SLURP LATE', 67, [220, 230, 240]]], (p) => { p.disc(32, 38, 13, [120, 116, 124]).disc(32, 38, 10, [210, 206, 216]).disc(34, 39, 4, [250, 250, 255]); });
  ad('adstiff', [130, 40, 70], [['STIFF ONES', 6, [255, 240, 200]], ['HALF PRICE', 56, [255, 220, 90]], ['ALL NIGHT', 67, [255, 240, 200]]], (p) => { p.rect(24, 22, 16, 28, [190, 210, 220]).rect(26, 30, 12, 18, [220, 150, 50]).rect(28, 32, 4, 4, [240, 220, 180]).bevel(24, 22, 16, 28, 0.3); });
  ad('adplumb', [196, 196, 184], [['CLOGGED?', 6, [170, 40, 36]], ['LET US', 56, [40, 50, 90]], ['SNAKE IT', 67, [40, 50, 90]]], (p) => { p.rect(14, 24, 8, 26, [130, 136, 146]).rect(14, 42, 36, 8, [130, 136, 146]).rect(42, 24, 8, 26, [130, 136, 146]).rect(12, 22, 12, 4, [160, 166, 176]).rect(40, 22, 12, 4, [160, 166, 176]); });
  ad('adbuffet', [220, 110, 50], [['ALL YOU', 6, [255, 244, 210]], ['CAN EAT', 16, [255, 244, 210]], ['CLAMS', 56, [90, 24, 20]], ["DON'T ASK", 67, [90, 24, 20]]], (p) => { p.disc(32, 40, 13, [236, 226, 210]); for (let i = 0; i < 5; i++) p.line(32, 50, 21 + i * 5.5, 30, [170, 150, 130]); });
  const graf = (name, w, h, lines) => tex(name, w, h, 'none', (p) => { p.each(() => [0, 0, 0, 0]); let i = 0; for (const [s, x, y, k, c] of lines) eachGlyphPx(s, (gx, gy) => { const j = Math.round(Math.sin(gx * 0.35 + y) * k * 0.8); for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (hash2(gx * k + a, gy * k + b, y) > 0.1) p.set(x + gx * k + a, clamp(y + gy * k + b + j, 0, h - 1), c); if (hash2(gx, gy, ++i) > 0.95) for (let q = 0; q < 9; q++) if (y + gy * k + j + q < h) p.set(x + gx * k, y + gy * k + j + q, shade(c, 0.8)); }); });
  graf('graf1', 128, 40, [['SLUGS', 6, 3, 2, [230, 60, 150]], ['SUCK', 68, 14, 2, [230, 60, 150]]]);
  graf('graf2', 128, 48, [['FOR A GOOD TIME', 4, 4, 1, [120, 220, 240]], ['CALL PEST', 4, 14, 2, [120, 220, 240]], ['CONTROL', 30, 31, 2, [120, 220, 240]]]);
  graf('graf3', 128, 40, [['SIZE', 4, 3, 2, [250, 200, 60]], ['MATTERS', 38, 20, 2, [250, 200, 60]]]);
  graf('graf4', 96, 40, [['DON', 6, 3, 2, [150, 230, 90]], ['IS LIMP', 6, 21, 2, [150, 230, 90]]]);
  graf('graf5', 96, 32, [['AIM', 4, 2, 2, [220, 80, 60]], ['HIGHER, CHAMP', 8, 21, 1, [220, 80, 60]]]);
  graf('graf6', 96, 32, [['I LICKED IT', 4, 3, 1, [230, 230, 240]], ["SO IT'S MINE", 10, 14, 1, [230, 230, 240]]]);
  tex('rust', 32, 32, 'metal', (p) => { p.each((x, y) => shade(vnoise(x / 4, y / 4, 8, 3) > 0.5 ? [138, 76, 42] : [92, 58, 44], 0.7 + hash2(x, y, 3) * 0.45)); p.rect(0, 9, 32, 2, [60, 40, 34]).rect(0, 21, 32, 2, [60, 40, 34]); });
  tex('binbag', 16, 16, 'soft', (p) => p.each((x, y) => shade([40, 40, 50], 0.6 + vnoise(x / 2, y / 2, 8, 5) * 1.2)));
  tex('hazard', 32, 32, 'metal', (p) => p.each((x, y) => ((x + y) % 16 < 8 ? [214, 176, 44] : [34, 30, 32])));
  // --- fx sprites and decals
  const blob = (name, s, cols, seed, bright, rag = 0.35) => tex(name, s, s, 'none', (p) => p.each((x, y) => { const cx = x - s / 2 + 0.5, cy = y - s / 2 + 0.5, a = Math.atan2(cy, cx), r = Math.hypot(cx, cy) / (s / 2); const lim = 1 - rag * vnoise(((a + Math.PI) / TAU) * 9, seed * 1.3, 9, seed); if (r > lim) return [0, 0, 0, 0]; const c = cols[Math.min(cols.length - 1, ((r / lim) * cols.length + (hash2(x, y, seed) - 0.5) * 0.7) | 0)] || cols[0]; return [...c, bright ? 128 : 255]; }));
  blob('fx_flash0', 32, [[255, 255, 235], [255, 240, 150], [255, 190, 60], [240, 110, 20]], 1, true, 0.75);
  blob('fx_flash1', 32, [[255, 255, 235], [255, 230, 130], [255, 170, 40], [220, 80, 20]], 2, true, 0.75);
  blob('fx_boom0', 48, [[255, 255, 235], [255, 240, 150], [255, 190, 60], [255, 140, 30]], 3, true, 0.3);
  blob('fx_boom1', 48, [[255, 240, 160], [255, 180, 50], [240, 110, 24], [180, 50, 20]], 4, true, 0.4);
  blob('fx_boom2', 48, [[255, 170, 50], [220, 90, 24], [130, 44, 26], [60, 44, 44]], 5, true, 0.45);
  blob('fx_boom3', 48, [[110, 80, 70], [80, 70, 70], [60, 56, 60], [44, 42, 46]], 6, false, 0.5);
  blob('fx_smoke', 24, [[150, 146, 146], [126, 122, 124], [98, 96, 100]], 7, false, 0.45);
  blob('fx_dust', 16, [[176, 164, 146], [150, 138, 122]], 8, false, 0.5);
  blob('fx_goo', 12, [[214, 255, 110], [140, 206, 50], [84, 140, 34]], 9, false, 0.45);
  blob('fx_blood', 10, [[210, 40, 34], [150, 20, 24]], 10, false, 0.4);
  blob('fx_fire0', 24, [[255, 250, 190], [255, 200, 70], [250, 120, 30], [190, 50, 20]], 12, true, 0.6);
  blob('fx_fire1', 24, [[255, 250, 190], [255, 180, 50], [240, 100, 24], [160, 40, 20]], 13, true, 0.6);
  blob('fx_plasma', 20, [[255, 255, 255], [220, 160, 255], [180, 70, 255], [110, 30, 200]], 14, true, 0.35);
  blob('fx_glob', 24, [[240, 255, 170], [180, 240, 60], [100, 170, 30], [50, 100, 20]], 15, true, 0.35);
  blob('fx_splat', 40, [[120, 176, 44], [96, 150, 36], [76, 124, 32]], 16, false, 0.8);
  blob('fx_scorch', 48, [[20, 18, 20], [32, 28, 30], [44, 40, 40]], 17, false, 0.6);
  blob('fx_star', 16, [[255, 255, 255], [255, 240, 120], [255, 170, 40]], 18, true, 0.85);
  tex('fx_spark', 3, 3, 'none', (p) => p.each(() => [255, 220, 110, 128]));
  tex('fx_water', 5, 7, 'none', (p) => p.each((x, y) => (Math.abs(x - 2) < (y < 3 ? 1 : 2) ? [150, 206, 255, 255] : [0, 0, 0, 0])));
  tex('fx_chip', 5, 4, 'none', (p) => p.each((x, y) => shade([150, 142, 132], 0.6 + hash2(x, y) * 0.6)));
  tex('fx_splinter', 9, 3, 'none', (p) => p.each((x, y) => shade([190, 134, 76], 0.6 + hash2(x, y) * 0.6)));
  tex('fx_shard', 6, 6, 'none', (p) => p.each((x, y) => (x + y > 4 && x < 5 ? [190, 230, 240] : [0, 0, 0, 0])));
  tex('fx_metal', 6, 5, 'none', (p) => p.each((x, y) => shade([140, 146, 156], 0.5 + hash2(x, y) * 0.8)));
  tex('fx_leaf', 4, 4, 'none', (p) => p.each(() => [230, 226, 210]));
  tex('fx_casing', 4, 2, 'none', (p) => p.each(() => [236, 190, 80]));
  tex('fx_shell', 5, 3, 'none', (p) => p.each((x) => (x > 3 ? [220, 180, 80] : [200, 40, 40])));
  tex('fx_hole', 6, 6, 'none', (p) => p.disc(2.5, 2.5, 2.6, [66, 60, 58]).disc(2.5, 2.5, 1.5, [14, 12, 14]));
  tex('fx_holeglass', 14, 14, 'none', (p) => { for (let i = 0; i < 7; i++) p.line(7, 7, 7 + Math.cos(i * 0.9) * 6, 7 + Math.sin(i * 0.9) * 6, [220, 240, 245]); });
  tex('fx_grenade', 10, 12, 'none', (p) => { p.disc(4.5, 7, 4, (x, y) => shade([88, 110, 60], 1.3 - y * 0.06)); p.rect(3, 0, 4, 3, [170, 170, 176]).rect(7, 1, 2, 5, [190, 190, 196]).rect(1, 6, 8, 1, [230, 60, 40], 128); });
  tex('fx_rocket', 12, 12, 'none', (p) => p.disc(5.5, 5.5, 5, [180, 184, 176]).disc(5.5, 5.5, 3, [200, 50, 40]).disc(5.5, 5.5, 1.5, [255, 230, 150], 128));
  tex('fx_shadow', 32, 32, 'none', (p) => p.each((x, y) => { const r = Math.hypot(x - 15.5, y - 15.5) / 16; return r < 1 && (r < 0.7 || (x + y) & 1) ? [12, 10, 14] : [0, 0, 0, 0]; }));
  [['fx_bottleg', [66, 140, 66]], ['fx_bottleb', [150, 92, 40]], ['fx_bottlec', [180, 210, 220]], ['fx_can', [60, 200, 226]]].forEach(([n, c]) => tex(n, 6, 14, 'glass', (p) => { p.each((x, y) => (y < 5 ? (x === 2 || x === 3 ? shade(c, 1.1) : [0, 0, 0, 0]) : shade(c, x < 2 ? 1.4 : x > 4 ? 0.6 : 1))); p.rect(0, 8, 6, 3, [230, 220, 190]); }));
  [[240, 236, 226], [240, 200, 50], [50, 80, 200], [210, 40, 40], [130, 50, 150], [230, 120, 40], [40, 130, 70], [130, 40, 40], [30, 28, 34]].forEach((c, i) => tex('ball' + i, 5, 5, 'none', (p) => p.disc(2, 2, 2.3, c).set(1, 1, [255, 255, 255])));
  for (let i = 0; i < 4; i++) tex('fx_gib' + i, 14, 14, 'none', (p) => p.each((x, y) => { const r = Math.hypot(x - 6.5, y - 6.5) / 7, n = vnoise(x / 3, y / 3, 9, 60 + i); return r + n * 0.6 < 1.05 ? shade(n > 0.6 ? [210, 240, 120] : i === 3 ? [70, 66, 90] : [140, 170, 60], 0.7 + n * 0.6) : [0, 0, 0, 0]; }));

  // --- grime decals
  const rag = (name, w, h, seed, cut, col, soft = 0.25) => tex(name, w, h, 'none', (p) => p.each((x, y) => { const cx = (x + 0.5) / w * 2 - 1, cy = (y + 0.5) / h * 2 - 1, r = Math.hypot(cx, cy), n = vnoise(x / 5, y / 5, 99, seed) * 0.7 + vnoise(x / 2, y / 2, 99, seed + 1) * 0.3, v = 1 - r + (n - 0.5) * 0.9; return v < cut || (v < cut + soft && (x + y) & 1) ? [0, 0, 0, 0] : [...col(x, y, n, v), 255]; }));
  rag('gr_stain', 40, 40, 81, 0.3, (x, y, n) => shade([40, 36, 40], 0.7 + n * 0.5));
  rag('gr_spill', 32, 32, 83, 0.38, (x, y, n) => shade([74, 40, 30], 0.7 + n * 0.5));
  rag('gr_puddle', 48, 40, 85, 0.36, (x, y, n, v) => (hash2(x >> 2, y, 5) > 0.93 && v > 0.55 ? [190, 120, 190] : (x + y * 3) % 17 < 2 && v > 0.5 ? [110, 122, 170] : shade([34, 38, 62], 0.8 + n * 0.5)));
  rag('gr_soot', 40, 32, 87, 0.34, (x, y, n) => shade([36, 32, 34], 0.7 + n * 0.5), 0.4);
  rag('gr_mould', 40, 32, 89, 0.38, (x, y, n) => shade([70, 84, 48], 0.6 + n * 0.6), 0.4);
  tex('gr_drip', 20, 56, 'none', (p) => p.each((x, y) => { const L = 14 + hash2(x >> 1, 3, 9) * 44, k = y / L; return y < L && hash2(x >> 1, 7, 9) > 0.35 && (k < 0.5 || (x + y) & 1) ? shade([50, 42, 38], 0.8 + hash2(x, y, 2) * 0.3) : [0, 0, 0, 0]; }));
  tex('gr_crack', 40, 40, 'none', (p) => { p.each(() => [0, 0, 0, 0]); let x = 2, y = 20; for (let i = 0; i < 36; i++) { p.set(x | 0, clamp(y, 0, 39) | 0, [26, 24, 28]); if (hash2(i, 2, 6) > 0.8) { let a = x, b = y; const d = hash2(i, 3, 6) > 0.5 ? 1 : -1; for (let q = 0; q < 10; q++) { a += 0.6; b += d * (0.5 + hash2(q, i, 6)); if (b > 1 && b < 38 && a < 38) p.set(a | 0, b | 0, [30, 28, 32]); } } x += 1; y += (hash2(i, 1, 6) - 0.5) * 3; } });
  tex('gr_paper', 12, 16, 'none', (p) => p.each((x, y) => (hash2(x >> 1, y >> 1, 8) < 0.08 && (x < 2 || y < 2 || x > 9) ? [0, 0, 0, 0] : shade(y % 3 === 1 && x > 1 && x < 10 ? [110, 106, 104] : [196, 190, 172], 0.85 + hash2(x, y, 4) * 0.15))));
  tex('gr_butts', 24, 20, 'none', (p) => { p.each(() => [0, 0, 0, 0]); for (let i = 0; i < 7; i++) { const x = 2 + hash2(i, 1, 3) * 17, y = 1 + hash2(i, 2, 3) * 17, v = hash2(i, 3, 3) > 0.5; p.line(x, y, x + (v ? 3 : 2), y + (v ? 0 : 2), [214, 208, 196]).set(x | 0, y | 0, [206, 130, 60]); } });
  tex('gr_glass', 24, 24, 'none', (p) => p.each((x, y) => (hash2(x, y, 31) > 0.93 ? pick2(x, y) : [0, 0, 0, 0])));
  tex('gr_flyer', 14, 20, 'none', (p) => { p.each((x, y) => (x > 10 && y > 15 && x + y > 28 ? [0, 0, 0, 0] : shade([188, 180, 150], 0.8 + hash2(x, y, 6) * 0.2))); p.rect(2, 3, 10, 2, [70, 30, 40]); for (let y = 8; y < 18; y += 3) p.rect(2, y, 9, 1, [110, 104, 96]); });
  tex('gr_tyre', 96, 24, 'none', (p) => p.each((x, y) => ((y > 2 && y < 7) || (y > 17 && y < 22)) && hash2(x >> 1, y, 12) > 0.35 + Math.abs(x - 48) / 90 ? [26, 25, 30] : [0, 0, 0, 0]));
  tex('gr_outline', 56, 32, 'none', (p) => { p.each(() => [0, 0, 0, 0]); const c = [226, 224, 214]; for (let i = 0; i < 150; i++) { const a = (i / 150) * TAU, x = 26 + Math.cos(a) * 21, y = 18 + Math.sin(a) * 9; if (hash2(i, 1, 2) > 0.12) p.set(x | 0, y | 0, c).set((x + 1) | 0, y | 0, c); } p.line(43, 12, 50, 3, c).line(39, 10, 42, 1, c); });

  episodeTextures({ graf, ad, rag });
  for (const t of TEXDEF) if (WEAR[t.name]) wear(t.p, WEAR[t.name]);
  // --- pack (shelf)
  TEXDEF.sort((a, b) => b.h - a.h || b.w - a.w);
  let x = 0, y = 0, rowH = 0;
  for (const t of TEXDEF) {
    if (x + t.w > ATLAS) { x = 0; y += rowH; rowH = 0; }
    rowH = Math.max(rowH, t.h);
    if (y + t.h > ATLAS) throw new Error('atlas overflow at ' + t.name);
    Tex[t.name] = { x, y, w: t.w, h: t.h, mat: t.mat };
    for (let j = 0; j < t.h; j++) atlasData.set(t.p.d.subarray(j * t.w * 4, (j + 1) * t.w * 4), ((y + j) * ATLAS + x) * 4);
    x += t.w;
  }
}

// Parallax sky: a panorama strip, like every Build night level.
function generateSky() {
  const w = 1024, h = 256, p = new Px(w, h);
  p.each((x, y) => {
    const t = y / h, n = vnoise((x / w) * 16, t * 7, 16, 3) * 0.6 + vnoise((x / w) * 48, t * 18, 48, 4) * 0.4;
    let c = t < 0.55 ? [lerp(14, 58, t / 0.55), lerp(10, 22, t / 0.55), lerp(38, 82, t / 0.55)] : [lerp(58, 220, (t - 0.55) / 0.45), lerp(22, 92, (t - 0.55) / 0.45), lerp(82, 70, (t - 0.55) / 0.45)];
    if (n > 0.55) c = c.map((v, i) => v + (n - 0.55) * [190, 90, 150][i]);
    if (t < 0.6 && hash2(x, y, 77) > 0.9975) c = [220, 220, 255];
    return c;
  });
  p.disc(300, 74, 24, (x, y) => shade([244, 232, 200], 0.82 + 0.18 * vnoise(x / 6, y / 6, 99, 4)));
  // the mothership: a snail, obviously
  p.disc(690, 86, 26, (x, y) => shade([78, 62, 104], 0.7 + 0.5 * (Math.sin(Math.hypot(x - 690, y - 86) * 0.9) > 0 ? 1 : 0.4)));
  p.rect(650, 104, 92, 9, [66, 54, 88]).disc(742, 102, 8, [66, 54, 88]).line(744, 96, 750, 84, [66, 54, 88]).line(740, 96, 739, 82, [66, 54, 88]);
  for (let i = 0; i < 9; i++) p.disc(656 + i * 10, 110, 1.6, i & 1 ? [255, 90, 190] : [110, 255, 160]);
  for (let layer = 0; layer < 2; layer++)
    for (let x = 0; x < w;) {
      const bw = 18 + ((hash2(x, layer, 5) * 38) | 0), bh = (layer ? 26 : 50) + hash2(x, layer, 6) * (layer ? 42 : 66), c = layer ? [14, 11, 24] : [38, 24, 56];
      for (let i = 0; i < bw && x + i < w; i++) for (let y = h - bh; y < h; y++) {
        const win = i % 5 > 1 && (y | 0) % 6 > 2 && i > 1 && i < bw - 2 && hash2(((x + i) / 5) | 0, (y / 6) | 0, layer) > 0.72;
        p.set(x + i, y, win ? (layer ? [255, 200, 100] : [160, 110, 100]) : c);
      }
      x += bw;
    }
  return { w, h, d: p.d };
}

// 256 colours in hand-placed ramps, plus a 32^3 nearest-colour table.
function generatePalette() {
  const pal = [];
  const ramp = (n, ...stops) => { for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * (stops.length - 1), k = Math.min(stops.length - 2, t | 0); pal.push([0, 1, 2].map((q) => Math.round(lerp(stops[k][q], stops[k + 1][q], t - k)))); } };
  ramp(32, [4, 4, 6], [252, 252, 250]);
  ramp(24, [12, 12, 22], [84, 88, 116], [190, 200, 226]);
  ramp(28, [18, 8, 4], [122, 70, 36], [232, 184, 128]);
  ramp(24, [22, 2, 6], [160, 26, 32], [255, 96, 80], [255, 190, 170]);
  ramp(20, [40, 14, 0], [226, 110, 20], [255, 214, 90], [255, 252, 210]);
  ramp(22, [6, 8, 32], [36, 60, 160], [96, 160, 250], [210, 236, 255]);
  ramp(24, [4, 18, 8], [44, 110, 50], [130, 200, 60], [224, 255, 150]);
  ramp(18, [6, 22, 26], [40, 120, 124], [110, 230, 240]);
  ramp(24, [16, 6, 26], [84, 36, 110], [170, 80, 220], [236, 180, 255]);
  ramp(18, [32, 4, 20], [150, 24, 80], [255, 80, 180], [255, 190, 230]);
  ramp(22, [20, 16, 14], [110, 96, 80], [214, 200, 172]);
  const lut = new Uint8Array(32 * 32 * 32 * 4);
  for (let b = 0; b < 32; b++) for (let g = 0; g < 32; g++) for (let r = 0; r < 32; r++) {
    const R = r * 8.226, Gc = g * 8.226, B = b * 8.226;
    let best = 0, bd = 1e9;
    for (let i = 0; i < pal.length; i++) {
      const p = pal[i], dr = R - p[0], dg = Gc - p[1], db = B - p[2], d = dr * dr * 0.35 + dg * dg * 0.5 + db * db * 0.2;
      if (d < bd) { bd = d; best = i; }
    }
    const i = (g * 1024 + b * 32 + r) * 4;
    lut[i] = pal[best][0]; lut[i + 1] = pal[best][1]; lut[i + 2] = pal[best][2]; lut[i + 3] = 255;
  }
  return lut;
}
