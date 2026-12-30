'use strict';
// ================================================================
// Last Call (E1M1): textures and props that only this map uses. Prefix names with the
// map's own word, so that two maps never claim the same one.
// ================================================================
ART.push(() => {
  const edge = (p, c, n = 2, a = 128) => { for (let i = 0; i < n; i++) p.rect(i, i, p.w - 2 * i, 1, c, a).rect(i, p.h - 1 - i, p.w - 2 * i, 1, c, a).rect(i, i, 1, p.h - 2 * i, c, a).rect(p.w - 1 - i, i, 1, p.h - 2 * i, c, a); };
  // ---- shop fronts on 9th, three metres tall: painted timber, a lit window, a door
  const front = (name, w, paint, title, ink, inside, small) => tex(name, w, 96, 'wood', (p) => {
    p.each((x, y) => shade(paint, 0.72 + hash2(x >> 2, y, 3) * 0.2 + (hash2(x >> 1, y >> 1, 5) > 0.93 ? -0.25 : 0)));
    p.rect(2, 3, w - 4, 17, shade(paint, 0.4)).bevel(2, 3, w - 4, 17, 0.4); p.ctext(title, 8, ink, 1, 128);
    const W = w - 48; p.rect(6, 25, W, 48, [26, 22, 26]); for (let y = 0; y < 44; y++) for (let x = 0; x < W - 4; x++) p.set(8 + x, 27 + y, shade([250, 190, 104], 0.34 + 0.4 * (y / 44) + hash2(x >> 1, y >> 1, 7) * 0.08), 128);
    inside(p, 8, 27, W - 4, 44); p.rect(6 + (W >> 1), 25, 2, 48, [40, 32, 30]); p.rect(4, 73, W + 4, 4, [120, 112, 104]).bevel(4, 73, W + 4, 4);
    const d = w - 36; p.rect(d, 24, 30, 72, shade(paint, 0.45)).bevel(d, 24, 30, 72, 0.5); p.rect(d + 5, 30, 20, 30, [36, 40, 56]).rect(d + 6, 31, 18, 28, [84, 74, 70]); p.rect(d + 7, 38, 16, 11, [230, 224, 200]); p.text('SHUT', d + 8, 41, [170, 30, 40]); p.rect(d + 24, 64, 2, 5, [220, 180, 80]);
    p.text(small, 9, 81, shade(ink, 0.75)); p.grime(0.2, 4, w);
  });
  front('lcpawn', 144, [54, 84, 74], "UNCLE LUBO'S PAWN", [255, 214, 90], (p, x, y, w, h) => {
    for (let s = 0; s < 2; s++) { p.rect(x, y + 20 + s * 22, w, 2, [80, 50, 30]); for (let i = 0; i < 6; i++) { const X = x + 5 + i * 15, Y = y + 19 + s * 22, c = [[40, 30, 30], [120, 60, 40], [70, 80, 90]][(i + s) % 3]; if ((i + s) % 3 === 1) p.disc(X + 3, Y - 4, 4, c).rect(X + 2, Y - 15, 2, 9, c); else if ((i + s) % 3 === 2) p.rect(X, Y - 8, 11, 8, c).rect(X + 1, Y - 7, 7, 6, [150, 200, 210]); else p.rect(X, Y - 11, 6, 11, c).disc(X + 3, Y - 7, 2, [220, 190, 80]); } }
  }, 'WE HOLD YOUR JEWELS');
  front('lcink', 144, [96, 40, 58], 'INK AND STINK', [110, 236, 255], (p, x, y, w, h) => {
    for (let i = 0; i < 12; i++) { const X = x + 4 + (i % 6) * 15, Y = y + 4 + ((i / 6) | 0) * 20; p.rect(X, Y, 12, 15, [236, 228, 208]); const c = i & 1 ? [190, 30, 50] : [30, 60, 110]; if (i % 3 === 0) p.disc(X + 4, Y + 5, 2.4, c).disc(X + 8, Y + 5, 2.4, c).line(X + 2, Y + 6, X + 6, Y + 11, c).line(X + 10, Y + 6, X + 6, Y + 11, c); else if (i % 3 === 1) p.line(X + 6, Y + 2, X + 6, Y + 12, c).line(X + 3, Y + 5, X + 9, Y + 5, c).line(X + 2, Y + 9, X + 6, Y + 12, c).line(X + 10, Y + 9, X + 6, Y + 12, c); else for (let k = 0; k < 8; k++) p.set(X + 2 + k, Y + 7 + Math.round(Math.sin(k) * 3), c); }
  }, 'NO MIRRORS. NO REFUNDS');
  // the Rialto: poster cases either side of brass doors
  tex('lcrialto', 192, 96, 'wood', (p) => {
    p.each((x, y) => shade(y % 24 === 0 || (x + ((y / 24) & 1) * 16) % 32 === 0 ? [60, 30, 40] : [126, 50, 66], 0.76 + hash2(x >> 1, y >> 1, 4) * 0.2));
    for (const x of [62, 97]) { p.rect(x, 14, 33, 82, [190, 140, 60]).bevel(x, 14, 33, 82, 0.5).rect(x + 4, 20, 25, 48, [60, 20, 34]); for (let y = 21; y < 67; y++) for (let i = 5; i < 28; i++) p.set(x + i, y, shade([250, 160, 90], 0.42 + 0.3 * Math.sin(i * 0.9)), 128); p.rect(x === 62 ? 90 : 101, 72, 2, 12, [255, 226, 130]); }
    [[8, 'SLUGS IN', 'HEAT', [236, 90, 120]], [140, 'DEEP', 'TROUGH', [90, 160, 220]]].forEach(([x, a, b, c]) => {
      p.rect(x, 16, 44, 62, [230, 190, 90]).rect(x + 2, 18, 40, 58, shade(c, 0.4)); for (let y = 18; y < 76; y++) for (let i = 2; i < 42; i++) p.set(x + i, y, shade(c, 0.3 + 0.6 * (1 - Math.hypot(i - 22, y - 40) / 48)), 128);
      p.disc(x + 22, 38, 8, [24, 10, 20]).rect(x + 17, 44, 11, 16, [24, 10, 20]).line(x + 19, 31, x + 15, 24, [24, 10, 20]).line(x + 25, 31, x + 29, 24, [24, 10, 20]).disc(x + 15, 23, 1.6, [24, 10, 20]).disc(x + 29, 23, 1.6, [24, 10, 20]);
      const m = (s, y) => p.text(s, x + 22 - (textW(s) >> 1), y, [255, 244, 210], 1, 128); m(a, 61); m(b, 69); });
    p.grime(0.16, 4, 9);
  });
  tex('lcmarquee', 224, 48, 'glass', (p) => { p.each((x, y) => [...shade([250, 236, 196], 0.86 + hash2(x >> 2, y >> 2, 3) * 0.1), 128]); for (const y of [15, 27, 39]) p.rect(6, y, 212, 1, [150, 130, 100]); p.ctext('TONITE: SLUGS IN HEAT', 7, [180, 24, 50]); p.ctext('SHE HAD NO SPINE, HE NO SHAME', 19, [30, 26, 40]); p.ctext('ADULTS ONLY. MOP PROVIDED.', 31, [30, 26, 40]); edge(p, [220, 40, 70], 3); for (let x = 4; x < 220; x += 8) p.rect(x, 1, 3, 2, [255, 250, 200], 128).rect(x, 45, 3, 2, [255, 250, 200], 128); });
  tex('lcrialtosign', 32, 128, 'glass', (p) => { p.each(() => [44, 12, 30]); edge(p, [255, 200, 80], 2); 'RIALTO'.split('').forEach((c, i) => p.ctext(c, 8 + i * 19, [255, 110, 130], 2, 128)); });
  tex('lcboard', 224, 88, 'wood', (p) => {
    p.each((x, y) => [...shade([250, 120 + y * 0.9, 70 + x * 0.2], 0.62 + 0.3 * (y / 88) + hash2(x >> 1, y >> 1, 8) * 0.05), 128]);
    for (let y = 8; y < 84; y++) { const w = y < 24 ? 5 : y < 34 ? 5 + (y - 24) * 1.1 : 16; p.rect(Math.round(32 - w), y, Math.round(w * 2), 1, shade([34, 110, 70], 0.8 + ((y * 7) % 5) * 0.03), 128); } p.rect(17, 44, 30, 24, [246, 236, 200], 128); p.text('BRINE', 20, 50, [170, 30, 40], 1, 128); p.rect(26, 5, 12, 5, [240, 200, 80], 128);
    p.text('OLD BRINE', 66, 14, [60, 10, 30], 3, 128); p.text('IT GOES DOWN SALTY', 68, 44, [255, 250, 230], 1, 128); p.text('AND COMES BACK UP SORRY', 68, 56, [255, 250, 230], 1, 128); p.text('SERVED AT THE SALT LICK', 68, 72, [60, 10, 30], 1, 128); edge(p, [60, 40, 36], 2, 255);
  });
  tex('lcmartini', 64, 88, 'glass', (p) => {
    p.each(() => [20, 12, 32]); const C = [110, 236, 255], K = [255, 84, 170]; for (let i = 0; i < 3; i++) p.line(8, 18 + i, 56, 18 + i, C, 128).line(8 + i, 18, 31, 48 + i, C, 128).line(56 - i, 18, 33, 48 + i, C, 128); p.rect(31, 48, 3, 24, C, 128).rect(18, 72, 28, 3, C, 128);
    for (let i = 0; i < 2; i++) p.line(40, 24 + i, 54, 5 + i, K, 128); p.disc(37, 28, 5, [140, 240, 90], 128).disc(38, 27, 2, [240, 60, 60], 128); p.ctext('HAPPY HOUR', 78, K, 1, 128);
  });
  tex('lcvip', 96, 40, 'glass', (p) => { p.each(() => [30, 8, 24]); edge(p, [255, 200, 80], 2); p.ctext('VIP', 7, [255, 100, 170], 2, 128); p.ctext('VERY INVERTEBRATE', 27, [255, 220, 130], 1, 128); });
  // ---- the Salt Lick: back bar, panelled pillar, quilted booth
  tex('lcbottles', 112, 80, 'glass', (p) => {
    p.each((x, y) => [...shade([255, 170, 84], 0.3 + 0.42 * ((y % 26) / 26) + hash2(x >> 2, y >> 2, 3) * 0.06), 128]);
    for (let s = 0; s < 3; s++) { const Y = 23 + s * 26; p.rect(0, Y, 112, 3, [70, 40, 24]).rect(0, Y, 112, 1, [170, 110, 60]); for (let i = 0; i < 15; i++) { const h = 9 + ((hash2(i, s, 4) * 8) | 0), c = [[40, 130, 70], [190, 90, 30], [60, 90, 170], [170, 30, 60], [220, 220, 200]][(hash2(i, s, 9) * 5) | 0], x = 2 + i * 7.3 | 0; p.rect(x, Y - h, 5, h, c, 128).rect(x + 1, Y - h - 4, 3, 4, c, 128).rect(x + 1, Y - h + 3, 4, 3, [240, 230, 200]).rect(x, Y - h, 1, h, shade(c, 1.5), 128); } }
  });
  tex('lcpanel', 40, 96, 'wood', (p) => { p.each((x, y) => shade([112, 56, 34], 0.7 + hash2(x, y >> 4, 6) * 0.25)); for (const [y, h] of [[4, 34], [44, 46]]) p.bevel(5, y, 30, h, 0.6).rect(9, y + 4, 22, h - 8, [128, 22, 40]).bevel(9, y + 4, 22, h - 8, -0.4); p.rect(0, 39, 40, 3, [226, 180, 80]); });
  tex('lcquilt', 32, 32, 'soft', (p) => p.each((x, y) => { const a = (x + y) % 16, b = (x - y + 32) % 16; return a === 0 || b === 0 ? [74, 10, 24] : a === 8 && b === 8 ? [240, 200, 100] : shade([190, 28, 52], 0.72 + 0.3 * Math.sin(a / 16 * Math.PI) * Math.sin(b / 16 * Math.PI)); }));
  tex('lcwoofer', 64, 40, 'wood', (p) => { p.each(() => [30, 26, 36]); p.bevel(0, 0, 64, 40, 0.5); for (const x of [16, 48]) p.disc(x, 20, 13, [255, 80, 180], 128).disc(x, 20, 11, [54, 50, 62]).disc(x, 20, 5, [110, 108, 120]); });
  // ---- back of house and up top
  tex('lccontainer', 64, 80, 'metal', (p) => { p.each((x, y) => shade([44, 96, 116], (x % 8 < 3 ? 0.66 : 0.95) * (0.84 + hash2(x >> 1, y >> 2, 5) * 0.2))); p.rect(0, 0, 64, 4, [36, 70, 86]).rect(0, 75, 64, 5, [36, 70, 86]); for (let i = 0; i < 60; i++) p.rect((hash2(i, 1, 3) * 62) | 0, (hash2(i, 2, 3) * 74) | 0, 2, 1 + ((hash2(i, 3, 3) * 6) | 0), [120, 66, 40]); });
  tex('lcsalted', 96, 32, 'wood', (p) => { p.each(() => [236, 230, 214]); p.ctext('DON E. IMPORTS', 6, [30, 60, 90]); p.ctext('LIVE BAIT. MOSTLY.', 19, [170, 40, 40]); p.grime(0.3, 4, 6); });
  tex('lctank', 64, 64, 'wood', (p) => p.each((x, y) => (y % 22 < 2 ? [70, 72, 80] : shade([120, 78, 50], (x % 8 === 0 ? 0.45 : 0.72 + hash2(x >> 3, 0, 5) * 0.3) * (0.9 + hash2(x, y >> 2, 7) * 0.15)))));
  tex('lcfan', 48, 32, 'metal', (p) => { p.each((x, y) => shade([140, 144, 150], 0.76 + hash2(x >> 1, y >> 1, 6) * 0.2)); p.bevel(0, 0, 48, 32, 0.4); p.disc(16, 16, 12, [26, 26, 30]); for (let a = 0; a < 5; a++) p.line(16, 16, 16 + Math.cos(a * 1.257) * 11, 16 + Math.sin(a * 1.257) * 11, [90, 94, 100]); for (let y = 6; y < 28; y += 4) p.rect(32, y, 12, 2, [50, 52, 58]); });
});

Object.assign(TYPES, {
  // a shop front standing a hand proud of the wall, under a striped awning
  lcfront(p, o) {
    p.hw = (o.w || 4.5) / 2; p.hd = 0.12; p.h = 3; p.solid = false; p.mat = 'wood'; const a = o.awn || 'redpaint'; if (!o.dark) FX.lamp(p.x + p.fx, p.y + 1.6, p.z + p.fz, 4.6, [1, 0.74, 0.42], 0.8);
    p.build = (b) => { b.box(-p.hw, 0, -0.12, p.hw, 3, 0.12, { front: o.t, all: 'darkwood' }, { fit: true }); if (o.awn !== false) { const n = Math.round(p.hw * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) b.box(-p.hw + i * 0.5, 2.94 - k * 0.12, 0.12 + k * 0.26, -p.hw + (i + 1) * 0.5, 3.04 - k * 0.12, 0.4 + k * 0.26, i & 1 ? 'white' : a); } };
  },
  // the picture house: a lit box over the pavement, and its name up the wall
  lcmarquee(p) {
    p.hw = 3; p.hd = 0.8; p.h = 1.5; p.solid = false; p.mat = 'glass'; for (const s of [-1.8, 1.8]) FX.lamp(p.x + s, p.y - 0.7, p.z + 0.8, 5.5, [1, 0.8, 0.5], 1);
    p.build = (b) => { b.box(-3, 0, -0.8, 3, 1.5, 0.8, { front: 'lcmarquee', left: 'lcmarquee', right: 'lcmarquee', top: 'black', bottom: 'ceillight' }, { fit: true }); b.box(-0.55, 1.5, -0.1, 0.55, 5.6, 0.1, { front: 'lcrialtosign', back: 'lcrialtosign', all: 'gold' }, { fit: true }); };
  },
  // a hoarding on posts, readable from the street
  lcboard(p) { p.hw = 3.6; p.hd = 0.15; p.h = 4.6; p.solid = false; p.mat = 'wood'; for (const s of [-1.8, 1.8]) FX.lamp(p.x + s, p.y + 2, p.z + 1.4, 5, [1, 0.85, 0.6], 0.9); p.build = (b) => { for (const x of [-2.6, 0, 2.6]) { b.box(x - 0.08, 0, -0.14, x + 0.08, 4.4, -0.02, 'rust'); } b.box(-3.6, 1.8, -0.02, 3.6, 4.6, 0.12, { front: 'lcboard', all: 'planks' }, { fit: true }); b.box(-3.6, 1.6, 0.1, 3.6, 1.68, 0.7, 'metalfloor'); for (const x of [-2.4, 0, 2.4]) b.box(x - 0.15, 1.68, 0.5, x + 0.15, 1.84, 0.7, { all: 'black', back: 'ceillight', top: 'ceillight' }); }; },
  // bulbs on a wire from one side of the street to the other, sagging
  lcbulbs(p, o) {
    const L = o.w || 20, n = Math.round(L / 1.1), y = (k) => -Math.sin(k * Math.PI) * 1.1; p.hw = L / 2; p.hd = 0.05; p.h = 0.2; p.solid = p.shootable = false; for (const s of [-L / 4, L / 4]) FX.lamp(p.x + (p.r & 1 ? 0 : s), p.y - 1, p.z + (p.r & 1 ? s : 0), 7, [1, 0.76, 0.42], 0.6);
    p.build = (b) => { for (let i = 0; i < n; i++) { const a = i / n, c = (i + 1) / n, x0 = (a - 0.5) * L, x1 = (c - 0.5) * L, yy = (y(a) + y(c)) / 2; b.box(x0, yy, -0.015, x1, yy + 0.03, 0.015, 'black'); b.box(x0 - 0.06, yy - 0.16, -0.06, x0 + 0.06, yy, 0.06, ['ceillight', 'gold', 'ceillight', 'neonstrip'][i & 3], { fit: true }); } };
  },
  // iron landings bolted to a wall, for looks: nobody can climb these
  lcescape(p, o) { p.hw = 1.7; p.hd = 0.55; p.h = 5; p.solid = p.shootable = false; const n = o.n || 2; p.build = (b) => { for (let i = 0; i < n; i++) { const y = i * 3; b.box(-1.7, y, -0.55, 1.7, y + 0.08, 0.55, 'metalfloor'); for (const q of [0.5, 0.95]) { b.box(-1.7, y + q, 0.5, 1.7, y + q + 0.05, 0.55, 'black'); for (const x of [-1.7, 1.65]) b.box(x, y + q, -0.55, x + 0.05, y + q + 0.05, 0.55, 'black'); } for (let x = -1.7; x < 1.7; x += 0.42) b.box(x, y, 0.5, x + 0.04, y + 0.95, 0.54, 'black'); if (i < n - 1) for (let k = 0; k < 9; k++) b.box(-1.3 + k * 0.26, y + 0.33 * (k + 1), -0.3, -0.98 + k * 0.26, y + 0.33 * (k + 1) + 0.05, 0.2, 'rust'); } }; },
  lcwashing(p, o) { const L = o.w || 8; p.hw = L / 2; p.hd = 0.05; p.h = 1; p.solid = p.shootable = false; p.build = (b) => { b.box(-L / 2, 0.95, -0.01, L / 2, 0.98, 0.01, 'white'); const T = ['white', 'redpaint', 'quilt', 'leather', 'greenpaint', 'shag']; for (let i = 0; i < L / 1.1 - 1; i++) { const x = -L / 2 + 0.6 + i * 1.1, h = 0.45 + ((i * 7) % 4) * 0.13; b.box(x, 0.95 - h, -0.02, x + 0.7, 0.95, 0.02, T[(i * 5) % 6]); if (i % 3 === 0) b.box(x - 0.18, 0.72, -0.02, x + 0.88, 0.95, 0.02, T[(i * 5) % 6]); } }; },
  // ---- the bar
  lcpillar(p, o) { p.shelter = true; p.hw = p.hd = 0.5; p.h = o.h || 5; p.mat = 'wood'; p.hp = Infinity; const L = FX.lamp(p.x, p.y + 3.4, p.z, 4.5, [1, 0.4, 0.7], 0.8); p.build = (b) => { b.box(-0.5, 0, -0.5, 0.5, 0.25, 0.5, 'gold'); b.box(-0.42, 0.25, -0.42, 0.42, 3.2, 0.42, { all: 'lcpanel' }, { fit: true }); b.box(-0.52, 3.2, -0.52, 0.52, 3.5, 0.52, 'neonstrip', { fit: true }); b.box(-0.42, 3.5, -0.42, 0.42, p.h, 0.42, 'darkwood'); b.box(-0.6, p.h - 0.3, -0.6, 0.6, p.h, 0.6, 'gold'); }; },
  // the back bar: three lit shelves a side, and a crown of neon you can find from any corner
  lcbackbar(p) {
    p.shelter = true; p.hw = 1.75; p.hd = 0.32; p.h = 3.5; p.mat = 'glass'; p.hp = Infinity; for (const s of [-1.1, 1.1]) FX.lamp(p.x, p.y + 1.9, p.z + s, 5, [1, 0.66, 0.34], 1);
    p.build = (b) => { b.box(-1.75, 0, -0.32, 1.75, 0.7, 0.32, 'darkwood'); b.box(-1.7, 0.7, -0.26, 1.7, 3, 0.26, { front: 'lcbottles', back: 'lcbottles', all: 'darkwood' }, { fit: true }); for (const x of [-1.8, 1.62]) b.box(x, 0, -0.36, x + 0.18, 3.1, 0.36, 'gold'); b.box(-1.9, 3, -0.4, 1.9, 3.2, 0.4, 'neonstrip', { fit: true }); b.sign(0, 3.55, 0.1, 0, 1, 2.6, 0.8, 'signsalt'); b.sign(0, 3.55, -0.1, 0, -1, 2.6, 0.8, 'signsalt'); };
    p.onHit = (d, h) => { FX.burst(['fx_shard', 'fx_water'], 5, h.x ?? p.x, h.y ?? p.y + 1.8, h.z ?? p.z, 2.4, { size: 0.07, sec: p.sec }); Snd.play('glass', p, 0.5); return false; };
  },
  lcbooth(p) { p.shelter = true; p.hw = 1.4; p.hd = 0.45; p.h = 1.2; p.mat = 'soft'; p.build = (b) => { b.box(-1.4, 0, -0.45, 1.4, 0.45, 0.45, 'lcquilt'); b.box(-1.4, 0.45, -0.45, 1.4, 1.15, -0.2, 'lcquilt'); for (const x of [-1.4, 1.18]) b.box(x, 0.45, -0.45, x + 0.22, 0.85, 0.45, 'lcquilt'); b.box(-1.42, 1.15, -0.47, 1.42, 1.2, -0.18, 'gold'); }; },
  lcwoofer(p) { p.shelter = true; p.hw = 1.05; p.hd = 0.4; p.h = 1.15; p.mat = 'wood'; FX.lamp(p.x, p.y + 0.8, p.z, 3.4, [1, 0.3, 0.75], 0.7); p.build = (b) => { b.box(-1.05, 0, -0.4, 1.05, 1.1, 0.4, { front: 'lcwoofer', back: 'lcwoofer', all: 'black' }, { fit: true }); b.box(-1.05, 1.1, -0.4, 1.05, 1.15, 0.4, 'chrome'); }; },
  lctap(p) { p.hw = 0.3; p.hd = 0.12; p.h = 0.55; p.solid = false; p.mat = 'metal'; p.label = 'PULL A PINT'; p.build = (b) => { b.box(-0.04, 0, -0.04, 0.04, 0.32, 0.04, 'chrome'); b.box(-0.3, 0.32, -0.06, 0.3, 0.42, 0.06, 'chrome'); for (const [x, c] of [[-0.24, 'redpaint'], [0, 'gold'], [0.24, 'greenpaint']]) { b.box(x - 0.025, 0.42, -0.025, x + 0.025, 0.62, 0.025, c); b.box(x - 0.015, 0.24, 0.06, x + 0.015, 0.34, 0.1, 'chrome'); } }; p.use = () => { Snd.play('water', p, 0.6); if (p.sip) return G.say(pick(['ALL HEAD.', 'WARM. LIKE DEE SAID I WOULD LIKE IT.', 'I AM DRIVING. SOMEBODY ELSE TO THE MORGUE.'])); p.sip = true; heal(5); G.say('HOUSE BRINE. IT FIGHTS BACK.'); }; },
  // two neon frames hung over the dance floor
  lcring(p, o) { p.hw = o.w / 2; p.hd = o.d / 2; p.h = 0.1; p.solid = p.shootable = false; p.build = (b) => { for (const [k, y, t] of [[1, 0, 'neonstrip'], [0.72, -0.45, 'neonstrip']]) { const w = p.hw * k, d = p.hd * k; for (const s of [-1, 1]) { b.box(-w, y, s * d - 0.05, w, y + 0.1, s * d + 0.05, t); b.box(s * w - 0.05, y, -d, s * w + 0.05, y + 0.1, d, t); } for (const x of [-w, w]) for (const z of [-d, d]) b.box(x - 0.015, y, z - 0.015, x + 0.015, p.sec.c - p.y, z + 0.015, 'chrome'); } }; },
  lcdrape(p, o) { p.hw = o.w / 2; p.hd = 0.1; p.h = o.h || 4; p.solid = false; p.shootable = false; p.build = (b) => { b.box(-p.hw, 0, -0.1, p.hw, p.h, 0.02, 'curtain'); b.box(-p.hw, p.h - 0.5, 0, p.hw, p.h, 0.14, 'curtain'); b.box(-p.hw, p.h - 0.56, 0.02, p.hw, p.h - 0.5, 0.15, 'gold'); }; },
  // ---- kitchen
  lchood(p) { p.hw = 1.3; p.hd = 0.5; p.h = 1.2; p.solid = false; p.mat = 'metal'; FX.lamp(p.x, p.y - 0.2, p.z + 0.4, 3.4, [1, 0.8, 0.5], 0.7); p.build = (b) => { b.box(-1.3, 0, -0.5, 1.3, 0.3, 0.5, { all: 'steel', bottom: 'ceillight' }); b.box(-0.9, 0.3, -0.5, 0.9, 0.6, 0.2, 'steel'); b.box(-0.35, 0.6, -0.5, 0.35, p.sec.c - p.y, 0.05, 'chrome'); }; },
  lcpans(p) { p.hw = 1.2; p.hd = 0.3; p.h = 0.6; p.solid = false; p.mat = 'metal'; p.build = (b) => { b.box(-1.2, 0.5, -0.25, 1.2, 0.54, -0.21, 'black'); b.box(-1.2, 0.5, 0.21, 1.2, 0.54, 0.25, 'black'); for (const x of [-1.1, 1.06]) b.box(x, 0.5, -0.02, x + 0.04, p.sec.c - p.y, 0.02, 'black'); for (let i = 0; i < 6; i++) { const x = -1 + i * 0.4, z = i & 1 ? 0.23 : -0.23; b.box(x - 0.015, 0.2, z - 0.015, x + 0.015, 0.5, z + 0.015, 'black'); b.cyl(x, z, i % 3 ? 0.02 : -0.1, 0.2, 0.1 + (i % 3) * 0.03, i % 3 ? 'steel' : 'rust', i % 3 ? 'steel' : 'rust', 8); } }; p.onHit = () => { Snd.play('clang', p, 0.7); return false; }; },
  // ---- roof and yard
  lchvac(p) { p.shelter = true; p.hw = 0.95; p.hd = 0.6; p.h = 1.2; p.mat = 'metal'; p.build = (b) => { b.box(-0.95, 0.1, -0.6, 0.95, 1.2, 0.6, { front: 'lcfan', back: 'lcfan', all: 'metal' }, { fit: true }); b.box(-0.8, 0, -0.5, 0.8, 0.1, 0.5, 'black'); }; let t = 0; p.tick = (dt) => { if ((t -= dt) < 0) { t = 1.1; FX.smoke(p.x, p.y1, p.z, p.sec, 0.35, 0.9); } }; },
  lctank(p) { p.hw = p.hd = 1.3; p.h = 5.6; p.mat = 'wood'; p.label = 'KNOCK'; p.build = (b) => { for (const x of [-1, 0.86]) for (const z of [-1, 0.86]) b.box(x, 0, z, x + 0.14, 2, z + 0.14, 'rust'); b.box(-1.1, 0.95, -0.05, 1.1, 1.05, 0.05, 'rust'); b.box(-0.05, 0.95, -1.1, 0.05, 1.05, 1.1, 'rust'); b.box(-1.3, 1.95, -1.3, 1.3, 2.05, 1.3, 'planks'); b.cyl(0, 0, 2.05, 4.5, 1.25, 'lctank', null, 12, 1.2, { wrap: 4 }); b.cyl(0, 0, 4.5, 5.6, 1.4, 'rust', 'rust', 12, 0.1, { wrap: 4 }); }; p.use = () => G.say(pick(['HOLLOW. OR FULL OF SLUG.', 'THE WHOLE BLOCK DRINKS THIS. THAT EXPLAINS THE BLOCK.'])); },
  lccontainer(p) { p.shelter = true; p.hw = 3; p.hd = 1.2; p.h = 2.6; p.mat = 'metal'; p.build = (b) => { b.box(-3, 0.05, -1.2, 3, 2.55, 1.2, { all: 'lccontainer', top: 'metalfloor' }); b.box(-3.02, 0, -1.22, 3.02, 0.12, 1.22, 'black'); b.box(-3.02, 2.5, -1.22, 3.02, 2.6, 1.22, { all: 'black', top: 'metalfloor' }); b.sign(0, 1.6, 1.2, 0, 1, 3, 1, 'lcsalted', 0, 0.01); b.sign(0, 1.6, -1.2, 0, -1, 3, 1, 'lcsalted', 0, 0.01); }; },
});
