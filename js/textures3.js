'use strict';
// ================================================================
// Art for the landmarks: the one thing in each level you can see from
// half the map. Same rules as textures.js.
// ================================================================
const ART = []; // each map's own art: ART.push(() => { tex(...); }) in js/art/<map>.js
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
  // The Wet Spot: a rubber duck the size of a van, its neon cousin over the door, and doors for the big dryers
  tex('duck', 64, 64, 'soft', (p) => p.each((x, y) => shade([250, 206, 40], 0.86 + hash2(x >> 2, y >> 2, 7) * 0.12 + Math.sin(y / 64 * TAU) * 0.05)));
  tex('duckbill', 32, 32, 'soft', (p) => p.each((x, y) => shade([240, 116, 30], 0.86 + hash2(x >> 1, y >> 1, 3) * 0.16)));
  tex('duckeye', 64, 64, 'glass', (p) => { p.each((x, y) => shade([248, 248, 242], 1 - Math.max(0, Math.hypot(x - 31.5, y - 31.5) - 24) * 0.03)); p.disc(31.5, 32, 16, [20, 18, 26]); p.disc(26, 25, 5, [255, 255, 255], 128); });
  tex('signduck', 128, 112, 'glass', (p) => {
    p.each(() => [14, 22, 34]); const Y = [255, 214, 60], O = [255, 130, 40], B = [90, 220, 255];
    p.disc(58, 62, 27, Y, 128).disc(58, 62, 24, [40, 34, 24]); p.disc(80, 34, 17, Y, 128).disc(80, 34, 14, [40, 34, 24]);
    p.rect(96, 32, 18, 3, O, 128).rect(96, 41, 14, 3, O, 128).rect(112, 32, 3, 9, O, 128); p.disc(84, 30, 3, [255, 255, 255], 128);
    p.line(28, 58, 16, 40, Y, 128).line(16, 40, 36, 48, Y, 128); for (let i = 0; i < 3; i++) p.line(44 + i, 62, 68 + i, 70, Y, 128);
    for (let x = 6; x < 122; x++) { const y = 92 + Math.round(Math.sin(x / 7) * 3); p.rect(x, y, 1, 3, B, 128).rect(x, y + 10, 1, 2, B, 128); }
  });
  tex('bigdryer', 64, 96, 'metal', (p) => {
    p.each((x, y) => shade([214, 220, 224], 0.86 + hash2(x >> 1, y >> 1, 8) * 0.12)); p.bevel(0, 0, 64, 96, 0.4); p.rect(4, 4, 56, 15, [40, 44, 60]); p.ctext('BIG LOAD', 9, [255, 220, 120], 1, 128); p.rect(8, 82, 48, 8, [150, 156, 162]); for (let x = 10; x < 55; x += 4) p.rect(x, 83, 2, 6, [60, 62, 70]);
    p.disc(31.5, 50, 26, [120, 126, 134]).disc(31.5, 50, 22, [30, 26, 34]).disc(31.5, 56, 14, [92, 54, 40]).disc(24, 42, 6, [120, 90, 70]).disc(39, 45, 5, [150, 60, 80]); p.rect(55, 46, 4, 9, [60, 62, 70]);
  });
  tex('dryerdrum', 48, 48, 'metal', (p) => p.each((x, y) => { const r = Math.hypot(x - 23.5, y - 23.5); return r > 23 ? [0, 0, 0, 0] : r > 20 ? shade([120, 126, 134], 0.9) : shade([44, 40, 50], (0.35 + r / 28) * ((x % 5 < 2 && y % 5 < 2) ? 0.4 : 1)); }));
  tex('fx_sock', 10, 12, 'none', (p) => { p.rect(3, 0, 4, 8, [236, 236, 230]).rect(3, 7, 7, 4, [236, 236, 230]).rect(3, 1, 4, 1, [220, 60, 70]).rect(3, 3, 4, 1, [220, 60, 70]); });
  tex('fx_undies', 14, 9, 'none', (p) => { for (let y = 0; y < 8; y++) p.rect(y, y, 14 - y * 2, 1, (hash2(y, 3, 5) > 0.5 ? [214, 150, 60] : [170, 100, 40])); });
  // Snug Harbor: the lighthouse, its beam (a dither, so the sky shows through), and the name on the boat
  tex('lighthouse', 128, 128, 'stone', (p) => p.each((x, y) => [...shade((y + (x >> 1)) % 64 < 32 ? [176, 36, 48] : [186, 178, 178], 0.76 + hash2(x >> 2, y >> 2, 11) * 0.18 - (x % 64 < 1 ? 0.2 : 0)).slice(0, 3), 128]));
  tex('beam', 128, 16, 'glass', (p) => p.each((x, y) => { const k = (1 - x / 128) * (1 - Math.abs(y - 7.5) / 9); return hash2(x, y, 13) < k * 0.55 ? [255, 246, 196, 128] : [0, 0, 0, 0]; }));
  tex('beam2', 128, 16, 'glass', (p) => p.each((x, y) => { const k = (x / 128) * (1 - Math.abs(y - 7.5) / 9); return hash2(x, y, 13) < k * 0.55 ? [255, 246, 196, 128] : [0, 0, 0, 0]; }));
  // the great foot long, lit from inside, and what comes out of the stuffer
  tex('dogskin', 64, 64, 'soft', (p) => p.each((x, y) => [...shade([206, 74, 44], 0.72 + 0.3 * Math.sin((x / 64) * TAU) + hash2(x >> 1, y >> 1, 5) * 0.12 - (y % 21 < 2 ? 0.25 : 0)).slice(0, 3), 128]));
  tex('dogbun', 64, 32, 'soft', (p) => p.each((x, y) => [...shade([228, 168, 88], 0.74 + 0.22 * Math.sin((x / 64) * TAU) + hash2(x >> 1, y >> 1, 6) * 0.1 - (hash2(x >> 2, y >> 1, 9) > 0.93 ? -0.2 : 0)).slice(0, 3), 128]));
  tex('dogmustard', 8, 8, 'soft', (p) => p.each(() => [255, 214, 40, 128]));
  tex('casing', 64, 64, 'soft', (p) => p.each((x, y) => shade([222, 118, 108], 0.72 + 0.3 * Math.sin((x / 64) * TAU * 2) + (hash2(x >> 2, y >> 2, 8) > 0.86 ? 0.22 : 0) + (y % 32 < 2 ? -0.3 : 0))));
  tex('signstuffer', 96, 32, 'glass', (p) => { p.each(() => [30, 12, 12]); p.ctext('THE STUFFER', 5, [255, 150, 80], 1, 128); p.ctext('DO NOT OVERFILL', 18, [255, 230, 120], 1, 128); });
  tex('signlight', 96, 32, 'wood', (p) => { p.each((x, y) => shade([40, 70, 96], 0.86 + hash2(x >> 1, y >> 1, 12) * 0.16)); p.ctext('OLD STIFFY LIGHT', 6, [255, 240, 200]); p.ctext('UP ALL NIGHT', 18, [255, 200, 110]); });
  tex('signnecklace', 128, 24, 'wood', (p) => { p.each((x, y) => shade([236, 232, 220], 0.86 + hash2(x >> 1, y >> 1, 15) * 0.14)); p.ctext('PEARL NECKLACE', 8, [30, 50, 90]); for (let x = 6; x < 124; x += 6) p.disc(x, 21, 1.5, [190, 200, 214]); });
  tex('hull', 64, 32, 'metal', (p) => p.each((x, y) => shade(y > 22 ? [150, 40, 36] : y > 19 ? [240, 236, 220] : [36, 62, 96], 0.84 + hash2(x >> 1, y >> 1, 16) * 0.16 - (x % 32 < 1 ? 0.2 : 0))));
  tex('saltpile', 32, 32, 'stone', (p) => p.each((x, y) => { const v = 200 + hash2(x, y, 3) * 50; return [v, v, v]; }));
}
