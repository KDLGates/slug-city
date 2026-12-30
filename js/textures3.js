'use strict';
// ================================================================
// Art for the landmarks: the one thing in each level you can see from
// half the map. Same rules as textures.js.
// ================================================================
function landmarkTextures() {
  // Last Call: the salt shaker on the roof, three parts full, and the number 9 bus
  tex('saltjar', 128, 128, 'glass', (p) => p.each((x, y) => {
    const top = 44 + Math.sin(x / 128 * TAU * 2) * 4, rim = x % 32 < 2;
    if (rim) return [150, 196, 214, 128];
    if (y < top) return y % 32 < 2 ? [120, 160, 190] : shade([70, 104, 132], 0.8 + hash2(x >> 1, y >> 1, 4) * 0.3);
    const v = 196 + hash2(x, y, 9) * 50; return y < top + 3 ? [255, 255, 255, 128] : [v, v, Math.min(255, v + 8), 128];
  }));
  tex('shakercap', 64, 32, 'metal', (p) => p.each((x, y) => shade([190, 194, 204], (x % 8 < 2 ? 0.62 : 1) * (1.15 - y * 0.014))));
  tex('shakertop', 64, 64, 'metal', (p) => { p.each((x, y) => shade([190, 194, 204], 0.8 + hash2(x >> 1, y >> 1, 2) * 0.2)); for (let i = 0; i < 8; i++) p.disc(32 + Math.cos(i / 8 * TAU) * 14, 32 + Math.sin(i / 8 * TAU) * 14, 3, [24, 22, 28]); p.disc(32, 32, 3, [24, 22, 28]); });
  tex('signshaker', 40, 128, 'glass', (p) => { p.each(() => [24, 16, 38]); for (let i = 0; i < 2; i++) { p.rect(1 + i, 1 + i, 38 - 2 * i, 1, [255, 70, 170], 128).rect(1 + i, 126 - i, 38 - 2 * i, 1, [255, 70, 170], 128).rect(1 + i, 1 + i, 1, 126, [255, 70, 170], 128).rect(38 - i, 1 + i, 1, 126, [255, 70, 170], 128); } 'SALT'.split('').forEach((c, i) => p.ctext(c, 8 + i * 29, [130, 236, 255], 3, 128)); });
  tex('busside', 288, 90, 'metal', (p) => {
    p.each((x, y) => shade(y > 60 && y < 66 ? [40, 44, 60] : [204, 150, 40], 0.82 + hash2(x >> 1, y >> 1, 5) * 0.2));
    for (let i = 0; i < 7; i++) { p.rect(12 + i * 38, 14, 32, 26, [22, 26, 40]); if (i !== 2 && i !== 5) p.rect(14 + i * 38, 16, 28, 22, [250, 214, 130], 128); else p.line(16 + i * 38, 16, 38 + i * 38, 36, [90, 100, 120]).line(30 + i * 38, 16, 20 + i * 38, 37, [90, 100, 120]); }
    p.rect(60, 44, 168, 15, [240, 236, 220]); p.ctext('NINTH ST LOCAL. MIND THE GAP.', 48, [160, 30, 40]);
    for (let y = 84; y < 90; y++) for (let x = 0; x < 288; x++) p.mul(x, y, 0.5);
  });
  tex('busend', 80, 90, 'metal', (p) => { p.each((x, y) => shade([204, 150, 40], 0.82 + hash2(x >> 1, y >> 1, 6) * 0.2)); p.rect(8, 16, 64, 30, [22, 26, 40]).rect(10, 18, 60, 26, [70, 90, 116]); p.rect(16, 3, 48, 11, [16, 16, 20]).ctext('9 LAST', 5, [255, 170, 50], 1, 128); p.rect(6, 62, 14, 8, [255, 244, 200], 128).rect(60, 62, 14, 8, [255, 244, 200], 128); p.rect(0, 76, 80, 6, [60, 62, 70]); });
  tex('saltpile', 32, 32, 'stone', (p) => p.each((x, y) => { const v = 200 + hash2(x, y, 3) * 50; return [v, v, v]; }));
}
