'use strict';
// ================================================================
// Art for the rest of the episode: laundromat, bathhouse, motel, pier,
// sausage factory, and what comes out of slugs. Same rules as textures.js.
// ================================================================
Object.assign(WEAR, {
  bathtile: { stain: 0.6, tint: [0.62, 0.7, 0.5], drips: 10, chips: 8, seed: 41 }, washer: { stain: 0.4, tint: [0.8, 0.66, 0.44], drips: 4, chips: 4, seed: 42 }, dryer: { stain: 0.45, tint: [0.8, 0.66, 0.44], drips: 4, seed: 43 }, locker: { stain: 0.5, drips: 5, chips: 6, seed: 44 },
  wpmotel: { stain: 0.7, tint: [0.72, 0.56, 0.36], drips: 9, chips: 6, seed: 45 }, shag: { stain: 0.7, tint: [0.5, 0.4, 0.36], seed: 46 }, stucco: { stain: 0.3, tint: [0.7, 0.62, 0.6], drips: 7, chips: 6, seed: 47 }, pooltile: { stain: 0.4, tint: [0.5, 0.66, 0.5], chips: 8, seed: 48 },
  meatwall: { stain: 0.7, tint: [0.72, 0.36, 0.3], drips: 16, chips: 8, seed: 49 }, frost: { stain: 0.3, tint: [0.7, 0.8, 0.95], seed: 50 }, factory: { stain: 0.7, tint: [0.66, 0.46, 0.36], drips: 12, chips: 12, seed: 51 }, quilt: { stain: 0.35, tint: [0.7, 0.6, 0.4], seed: 52 }, factfloor: { stain: 0.8, tint: [0.6, 0.34, 0.3], chips: 14, seed: 53 },
});

function episodeTextures({ graf, ad, rag }) {
  landmarkTextures(); for (const f of ART) f();
  // --- arena membrane, water, skyline
  tex('membrane', 64, 64, 'goo', (p) => p.each((x, y) => { const v = Math.abs(vnoise(x / 8, y / 8, 8, 91) - 0.5), n = vnoise(x / 4, y / 4, 16, 92); return v < 0.05 ? [230, 255, 120, 128] : n > 0.6 ? [150, 210, 60, 128] : shade([104, 60, 96], 0.7 + n * 0.6); }));
  tex('water', 64, 64, 'goo', (p) => p.each((x, y) => { const n = vnoise(x / 8, y / 8, 8, 94) * 0.6 + vnoise(x / 4, y / 4, 16, 95) * 0.4; return n > 0.66 ? [196, 236, 244] : n > 0.56 ? [96, 170, 196] : shade([38, 98, 132], 0.8 + n * 0.4); }));
  tex('seawater', 64, 64, 'goo', (p) => p.each((x, y) => { const n = vnoise(x / 8, y / 8, 8, 96) * 0.6 + vnoise(x / 4, y / 4, 16, 97) * 0.4; return n > 0.68 ? [120, 150, 180] : shade([26, 40, 72], 0.7 + n * 0.8); }));
  tex('skyline', 128, 160, 'none', (p) => { p.each((x, y) => (y > 128 ? shade([26, 40, 72], 0.8 + vnoise(x / 8, y / 4, 16, 3) * 0.7) : [lerp(20, 190, y / 128), lerp(14, 80, y / 128), lerp(46, 72, y / 128), 128])); for (let x = 0; x < 128;) { const w = 7 + ((hash2(x, 4, 5) * 13) | 0), h = 14 + hash2(x, 6, 5) * 44; for (let i = 0; i < w && x + i < 128; i++) for (let y = 128 - h; y < 128; y++) p.set(x + i, y | 0, i % 4 > 1 && (y | 0) % 5 > 2 && hash2((x + i) >> 2, (y / 5) | 0, 7) > 0.7 ? [255, 200, 110] : [22, 16, 38], 128); x += w; } });
  // --- laundromat and baths
  tex('bathtile', 64, 64, 'tile', (p) => { p.each((x, y) => { const a = x >> 3, b = y >> 3; return shade(b === 2 || b === 6 ? ((a & 1) ? [226, 190, 96] : [40, 96, 120]) : (a + b) & 1 ? [132, 188, 184] : [154, 206, 198], 0.88 + hash2(a, b, 6) * 0.18); }); for (let i = 0; i < 64; i += 8) p.rect(i, 0, 1, 64, [86, 110, 108]).rect(0, i, 64, 1, [86, 110, 108]); p.grime(0.2, 4, 3); });
  tex('pooltile', 64, 64, 'tile', (p) => { p.each((x, y) => shade([88, 176, 204], 0.86 + hash2(x >> 3, y >> 3, 9) * 0.22)); for (let i = 0; i < 64; i += 8) p.rect(i, 0, 1, 64, [186, 220, 228]).rect(0, i, 64, 1, [186, 220, 228]); });
  tex('lino', 64, 64, 'tile', (p) => { p.each((x, y) => shade(((x >> 5) + (y >> 5)) & 1 ? [196, 178, 138] : [150, 74, 60], 0.88 + hash2(x, y, 6) * 0.16)); p.grime(0.3, 4, 13); });
  tex('washer', 28, 36, 'metal', (p) => { p.each((x, y) => shade([214, 216, 210], 0.92 + hash2(0, y, 4) * 0.1)); p.bevel(0, 0, 28, 36, 0.35).rect(2, 2, 24, 6, [120, 128, 140]).rect(4, 4, 6, 2, [255, 90, 60], 128).disc(20, 4.5, 1.6, [40, 40, 46]); p.disc(13.5, 21, 10, [150, 156, 166]).disc(13.5, 21, 8, (x, y) => ((x * 2 + y) % 9 < 2 ? [170, 210, 226] : y > 22 ? [120, 176, 206] : [42, 56, 78])); p.rect(23, 19, 2, 5, [90, 94, 104]); });
  tex('dryer', 28, 64, 'metal', (p) => { p.each((x, y) => shade([226, 206, 160], 0.92 + hash2(0, y, 4) * 0.1)); for (const o of [0, 32]) { p.bevel(0, o, 28, 32, 0.35).disc(13.5, o + 17, 10, [120, 110, 96]).disc(13.5, o + 17, 8, (x, y) => ((x + y * 2) % 11 < 2 ? [240, 170, 90] : [60, 34, 30])); p.rect(3, o + 2, 9, 3, [70, 70, 76]).rect(16, o + 2, 3, 2, [255, 180, 60], 128); } });
  tex('locker', 20, 64, 'metal', (p) => { p.each((x, y) => shade([72, 118, 128], 0.9 + hash2(0, y, 4) * 0.12)); p.bevel(0, 0, 20, 64, 0.45); for (let y = 6; y < 16; y += 3) p.rect(5, y, 10, 1, [34, 54, 60]); p.rect(15, 30, 2, 6, [210, 206, 190]); });
  tex('cash', 16, 16, 'soft', (p) => { p.each((x, y) => shade([112, 158, 92], 0.8 + hash2(x, y, 3) * 0.3)); p.rect(0, 0, 16, 1, [66, 98, 56]).rect(0, 8, 16, 1, [66, 98, 56]).rect(6, 0, 4, 16, [222, 214, 176]); });
  tex('safe', 32, 32, 'metal', (p) => { p.each((x, y) => shade([74, 80, 92], 0.9 + hash2(x, y, 3) * 0.15)); p.bevel(0, 0, 32, 32, 0.5).bevel(4, 4, 24, 24, -0.4).disc(16, 16, 6, [170, 174, 184]).disc(16, 16, 4, [60, 62, 70]).rect(15, 9, 2, 14, [200, 204, 212]).rect(9, 15, 14, 2, [200, 204, 212]); });
  tex('signbath', 128, 40, 'glass', (p) => { p.each(() => [16, 34, 44]); frame(p, [120, 240, 220], 2, 128); neon(p, 'HAPPY ENDINGS', 6, [120, 240, 220]); p.ctext('BATHHOUSE', 17, [255, 220, 130], 1, 128); p.ctext('READ ALOUD NIGHTLY', 28, [180, 196, 200], 1); });
  tex('signdeep', 96, 32, 'glass', (p) => { p.each(() => [44, 14, 40]); frame(p, [255, 120, 190], 2, 128); p.ctext('DEEP TISSUE', 6, [255, 150, 210], 1, 128); p.ctext('WE KNEAD YOU', 18, [250, 240, 230]); });
  // --- motel and pier
  tex('stucco', 64, 64, 'stone', (p) => { p.each((x, y) => shade([206, 132, 122], 0.8 + vnoise(x / 3, y / 3, 99, 7) * 0.3)); p.rect(0, 52, 64, 12, [90, 150, 150]).rect(0, 51, 64, 1, [60, 90, 92]); p.grime(0.22, 5, 8); });
  tex('wpmotel', 64, 96, 'soft', (p) => { p.each((x, y) => { const u = (x % 16) - 8, v = (y % 16) - 8, d = Math.abs(u) + Math.abs(v); return shade(d < 3 ? [230, 170, 70] : d < 5 ? [190, 90, 50] : x % 32 < 16 ? [110, 78, 58] : [126, 90, 62], 0.9 + hash2(x, y, 2) * 0.12); }); p.rect(0, 84, 64, 12, [74, 44, 30]).bevel(0, 84, 64, 12, 0.3); });
  tex('shag', 64, 64, 'soft', (p) => p.each((x, y) => shade([196, 92, 40], 0.5 + vnoise(x / 2, y / 2, 32, 7) * 0.8)));
  tex('quilt', 32, 32, 'soft', (p) => { p.each((x, y) => shade(((x >> 3) + (y >> 3)) & 1 ? [196, 60, 92] : [226, 150, 170], 0.9 + hash2(x, y, 5) * 0.12)); p.ctext('ZZZ', 12, [250, 230, 220]); });
  tex('awning', 32, 32, 'soft', (p) => p.each((x, y) => (x % 16 < 8 ? [226, 70, 60] : [240, 232, 214])));
  tex('lovetest', 32, 64, 'glass', (p) => { p.each(() => [150, 24, 60]); p.bevel(0, 0, 32, 64, 0.4); p.rect(2, 3, 28, 17, [255, 214, 90], 128).ctext('HOW', 3, [170, 20, 50], 1, 128).ctext('HOT?', 11, [170, 20, 50], 1, 128); for (let i = 0; i < 6; i++) p.rect(6, 23 + i * 5, 20, 3, [[255, 60, 50], [255, 120, 50], [255, 190, 60], [180, 230, 80], [90, 200, 220], [100, 120, 220]][i], 128); p.disc(16, 57, 4, [220, 220, 226]); });
  tex('protection', 32, 64, 'metal', (p) => { p.each(() => [40, 70, 120]); p.bevel(0, 0, 32, 64, 0.4); p.rect(2, 4, 28, 20, [240, 240, 236], 128).ctext('PLAY', 5, [30, 50, 130], 1, 128).ctext('SAFE', 14, [200, 30, 40], 1, 128); for (let j = 0; j < 3; j++) p.rect(5, 29 + j * 7, 16, 5, [90, 120, 170]).bevel(5, 29 + j * 7, 16, 5, 0.3); p.rect(24, 30, 4, 10, [30, 28, 34]).rect(6, 53, 20, 7, [20, 18, 24]); });
  tex('signsnug', 128, 48, 'glass', (p) => { p.each(() => [30, 12, 34]); frame(p, [255, 80, 170], 2, 128); neon(p, 'SNUG HARBOR', 7, [255, 100, 190]); p.ctext('SLIP IN ANYTIME', 18, [120, 230, 255], 1, 128); p.ctext('DOCKING FEES APPLY', 28, [240, 236, 226]); p.ctext('CLEAN SHEETS EXTRA', 37, [250, 200, 110]); });
  tex('signsuite', 80, 24, 'metal', (p) => { p.each(() => [150, 30, 60]); frame(p, [250, 220, 160], 1); p.ctext('HONEYMOON', 4, [255, 236, 200]); p.ctext('SUITE', 13, [255, 236, 200]); });
  tex('signpier', 112, 28, 'wood', (p) => { paintPlanks(p, [120, 150, 160], 9, 14); p.ctext('WOODY PIER', 4, [250, 244, 220]); p.ctext('LONG, HARD, WET', 16, [255, 220, 110]); });
  tex('signbait', 96, 24, 'wood', (p) => { paintPlanks(p, [150, 110, 60], 19, 12); p.ctext('MASTER BAITERS', 4, [60, 24, 20]); p.ctext('TACKLE & LURES', 14, [60, 24, 20]); });
  for (let i = 1; i < 7; i++) tex('room' + i, 16, 12, 'metal', (p) => { p.each(() => [226, 190, 96]); p.bevel(0, 0, 16, 12, 0.3).text(i === 4 ? '69' : String(i), i === 4 ? 2 : 5, 2, [50, 24, 20]); });
  // --- sausage factory
  tex('meatwall', 64, 64, 'tile', (p) => { p.each((x, y) => shade([206, 198, 184], 0.9 + hash2(x >> 4, y >> 3, 6) * 0.12)); for (let i = 0; i < 64; i += 16) p.rect(i, 0, 1, 64, [140, 128, 118]); for (let i = 0; i < 64; i += 8) p.rect(0, i, 64, 1, [140, 128, 118]); p.grime(0.25, 4, 5); });
  tex('factory', 64, 128, 'stone', (p) => { paintBrick(p, [128, 60, 48], [70, 58, 54], 61); p.rect(0, 0, 64, 6, [90, 96, 104]).bevel(0, 0, 64, 6, 0.4).rect(0, 88, 64, 40, [150, 40, 34]).rect(0, 86, 64, 3, [230, 200, 80]); p.grime(0.3, 5, 14); });
  tex('factfloor', 64, 64, 'stone', (p) => { p.each((x, y) => shade([118, 104, 100], 0.8 + hash2(x, y, 3) * 0.25)); for (let i = 0; i < 64; i += 32) p.rect(i, 0, 1, 64, [66, 58, 58]).rect(0, i, 64, 1, [66, 58, 58]); p.grime(0.3, 4, 24); });
  tex('frost', 64, 64, 'tile', (p) => p.each((x, y) => { const n = vnoise(x / 6, y / 6, 99, 7) * 0.6 + hash2(x, y, 3) * 0.4; return shade(n > 0.74 ? [214, 230, 240] : [160, 190, 212], 0.86 + n * 0.2); }));
  tex('belt', 32, 32, 'metal', (p) => { p.each((x, y) => shade([52, 50, 56], 0.8 + hash2(x, y, 3) * 0.3)); p.rect(0, 0, 32, 2, [92, 88, 92]).rect(0, 16, 32, 2, [92, 88, 92]); for (let i = 0; i < 8; i++) { p.set(8 + i, 6 + i, [220, 180, 60]).set(9 + i, 6 + i, [220, 180, 60]); } });
  tex('beltx', 32, 32, 'metal', (p) => { p.each((x, y) => shade([52, 50, 56], 0.8 + hash2(x, y, 3) * 0.3)); p.rect(0, 0, 2, 32, [92, 88, 92]).rect(16, 0, 2, 32, [92, 88, 92]); for (let i = 0; i < 7; i++) p.set(5 + i, 9 + i, [220, 180, 60]).set(5 + i, 22 - i, [220, 180, 60]).set(6 + i, 9 + i, [220, 180, 60]).set(6 + i, 22 - i, [220, 180, 60]); });
  tex('blades', 32, 32, 'metal', (p) => p.each((x, y) => { const k = (x + (y % 16 < 8 ? y : -y) + 64) % 8; return k < 2 ? [226, 230, 236] : k < 4 ? [130, 134, 142] : hash2(x, y, 3) > 0.8 ? [130, 170, 60] : [46, 30, 34]; }));
  tex('hotplate', 32, 32, 'metal', (p) => p.each((x, y) => (y % 8 < 3 ? shade([96, 92, 94], y % 8 === 0 ? 1.4 : 1) : hash2(x, y, 5) > 0.6 ? [70, 30, 22] : [40, 24, 24])));
  tex('sausage', 16, 48, 'soft', (p) => { p.each((x, y) => shade([196, 84, 52], (0.55 + 0.55 * Math.sin((x / 16) * Math.PI)) * (y % 16 < 2 ? 0.5 : 0.95 + hash2(x, y, 2) * 0.12))); });
  tex('bun', 32, 16, 'soft', (p) => p.each((x, y) => shade([226, 168, 92], 0.7 + 0.4 * (1 - y / 16) + hash2(x, y, 2) * 0.08)));
  tex('signrich', 128, 56, 'glass', (p) => { p.each(() => [34, 14, 12]); frame(p, [255, 170, 40], 2, 128); neon(p, "BIG RICHARD'S", 7, [255, 120, 60]); p.ctext('MEAT PACKERS', 18, [255, 230, 120], 1, 128); p.ctext('HARD SINCE 1969', 29, [240, 230, 216]); p.rect(14, 43, 100, 5, [230, 90, 50], 128).disc(14, 45, 3, [230, 90, 50], 128).disc(113, 45, 3, [230, 90, 50], 128); for (let i = 0; i < 46; i++) p.set(18 + i * 2, 44 + Math.round(Math.sin(i * 0.8)), [255, 226, 60], 128); });
  tex('signsafety', 96, 40, 'metal', (p) => { p.each(() => [230, 226, 210]); frame(p, [40, 120, 70], 2); p.ctext('SAFETY FIRST', 5, [40, 120, 70]); p.ctext('DAYS SINCE LAST', 15, [40, 38, 44]); p.ctext('GRINDING: 0', 26, [190, 40, 34]); });
  tex('signmeat', 96, 32, 'metal', (p) => { p.each(() => [170, 30, 34]); frame(p, [250, 240, 220], 2); p.ctext('NO TOUCHING', 6, [255, 244, 220]); p.ctext('HIS MEAT. EVER.', 17, [255, 220, 120]); });
  tex('signlocker', 80, 24, 'metal', (p) => { p.each(() => [40, 80, 90]); frame(p, [220, 224, 230], 1); p.ctext('LOCKERS', 4, [240, 244, 250]); p.ctext('NO PEEKING', 13, [250, 200, 110]); });
  ad('adinches', [230, 120, 50], [['12 PROUD', 6, [255, 244, 210]], ['INCHES', 16, [255, 244, 210]], ['(6 IF', 56, [90, 24, 20]], ['MEASURED)', 67, [90, 24, 20]]], (p) => { p.rect(8, 36, 48, 10, [226, 168, 92]).rect(6, 33, 52, 6, [190, 74, 46]).rect(10, 35, 44, 1, [255, 220, 70]); });
  ad('admanly', [60, 70, 60], [['REAL MEN', 6, [250, 240, 200]], ['MOISTURIZE', 16, [255, 220, 90]], ['BUT TELL', 56, [250, 240, 200]], ['NO ONE', 67, [250, 240, 200]]], (p) => { p.rect(24, 30, 16, 20, [70, 60, 56]).rect(27, 26, 10, 5, [40, 36, 34]).rect(26, 36, 12, 7, [220, 60, 50]); });
  ad('adboys', [70, 110, 180], [['ASK FOR', 6, [255, 255, 255]], ['DIRECTIONS', 16, [255, 230, 90]], ['WE WONT', 56, [255, 255, 255]], ['TELL HIM', 67, [255, 255, 255]]], (p) => { p.rect(12, 28, 40, 24, [226, 214, 170]).line(14, 48, 26, 34, [200, 40, 40]).line(26, 34, 36, 44, [200, 40, 40]).line(36, 44, 50, 30, [200, 40, 40]); });
  ad('adtool', [170, 60, 50], [['HIS SHED', 6, [255, 240, 200]], ['HER DRILL', 16, [255, 220, 90]], ['SHE KNOWS', 56, [255, 240, 200]], ['THE TORQUE', 67, [255, 240, 200]]], (p) => { p.rect(16, 32, 24, 9, [230, 190, 50]).rect(40, 35, 12, 3, [180, 186, 196]).rect(18, 41, 8, 12, [40, 40, 46]); });
  graf('graf7', 128, 40, [['RICHARD', 6, 3, 2, [250, 120, 60]], ['WAS HERE', 12, 21, 2, [250, 120, 60]]]);
  graf('graf8', 128, 32, [['HE SAID EIGHT INCHES', 3, 3, 1, [230, 230, 240]], ["IT WAS A SUBWAY", 14, 14, 1, [230, 230, 240]]]);
  graf('graf9', 128, 40, [['WASH YOUR', 6, 3, 2, [110, 230, 230]], ['OWN SOCKS', 10, 21, 2, [110, 230, 230]]]);

  // --- what comes out
  const chunk = (name, w, h, fn) => tex(name, w, h, 'none', (p) => p.each((x, y) => fn(x, y) || [0, 0, 0, 0]));
  chunk('fx_eye', 9, 9, (x, y) => { const r = Math.hypot(x - 4, y - 4); return r > 4.4 ? null : r < 1.4 ? [120, 16, 20] : r < 2.4 ? [240, 90, 40] : hash2(x, y, 3) > 0.85 ? [220, 90, 80] : [250, 244, 220]; });
  chunk('fx_gut', 18, 10, (x, y) => { const c = 5 + Math.sin(x * 0.7) * 2.6, d = Math.abs(y - c); return d > 2.2 ? null : shade([196, 96, 120], 1.25 - d * 0.3 - (x % 4 === 0 ? 0.3 : 0)); });
  chunk('fx_rib', 14, 12, (x, y) => (Math.abs(x - 7) < 1.2 || (y % 4 < 1.2 && Math.hypot(x - 7, (y - 6) * 0.4) < 6.4) ? [232, 224, 190] : hash2(x, y, 6) > 0.55 && Math.hypot(x - 7, y - 6) < 6 ? [150, 60, 70] : null));
  chunk('fx_arm', 18, 8, (x, y) => (x < 5 ? (Math.hypot(x - 2.5, y - 3.5) < 3 ? [140, 176, 66] : null) : x < 15 ? (Math.abs(y - 3.5) < 2.6 ? shade([70, 74, 106], 1.2 - y * 0.08) : null) : Math.abs(y - 3.5) < 2 ? [190, 70, 80] : null));
  chunk('fx_hat', 18, 10, (x, y) => (y > 6 && y < 9 ? [48, 52, 78] : y <= 6 && x > 4 && x < 13 ? (y === 5 || y === 6 ? [176, 40, 56] : [58, 62, 92]) : null));
  chunk('fx_brain', 12, 9, (x, y) => (Math.hypot((x - 5.5) / 5.8, (y - 4) / 4.4) < 1 ? shade([222, 132, 150], ((x + Math.round(Math.sin(y * 1.4) * 1.5)) % 3 === 0 ? 0.65 : 1.05)) : null));
  rag('gore0', 48, 48, 131, 0.22, (x, y, n) => shade(n > 0.6 ? [190, 70, 84] : [104, 156, 40], 0.6 + n * 0.6));
  rag('gore1', 40, 56, 133, 0.26, (x, y, n) => shade(n > 0.62 ? [150, 44, 62] : [84, 130, 34], 0.6 + n * 0.6));
  tex('fx_suds', 24, 24, 'none', (p) => p.each((x, y) => { const r = Math.hypot(x - 11.5, y - 11.5) / 12; return r > 0.75 + vnoise(x / 4, y / 4, 6, 5) * 0.3 ? [0, 0, 0, 0] : hash2(x >> 1, y >> 1, 6) > 0.8 ? [255, 255, 255, 128] : shade([170, 214, 240], 0.8 + hash2(x >> 2, y >> 2, 8) * 0.4); }));
  tex('fx_mustard', 24, 24, 'none', (p) => p.each((x, y) => { const r = Math.hypot(x - 11.5, y - 11.5) / 12; return r > 0.75 + vnoise(x / 4, y / 4, 6, 15) * 0.3 ? [0, 0, 0, 0] : [...shade([250, 200, 40], 0.75 + hash2(x >> 2, y >> 2, 8) * 0.4), 128]; }));
  rag('pool_suds', 64, 64, 141, 0.2, (x, y, n) => (hash2(x >> 1, y >> 1, 6) > 0.86 ? [255, 255, 255] : shade([150, 200, 230], 0.8 + n * 0.4)));
  rag('pool_mustard', 64, 64, 143, 0.2, (x, y, n) => shade([240, 186, 40], 0.7 + n * 0.5));
  tex('fx_heart', 9, 8, 'none', (p) => p.each((x, y) => (['011000110', '111101111', '111111111', '111111111', '011111110', '001111100', '000111000', '000010000'][y][x] === '1' ? [255, 90, 150, 128] : [0, 0, 0, 0])));
}
