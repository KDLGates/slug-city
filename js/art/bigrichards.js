'use strict';
// ================================================================
// Big Richard's (E1M4): textures and props that only this map uses. Prefix names with the
// map's own word, so that two maps never claim the same one.
// ================================================================
ART.push(() => {
  const tileUp = (p, y0, seed) => { // glazed butcher's tile from y0 to the foot of the wall, a green course on top, and what has run down it
    for (let y = y0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      const u = x % 8, v = (y - y0) % 8, k = 0.86 + hash2(x >> 3, (y - y0) >> 3, seed) * 0.2, d = p.h - y;
      const c = y - y0 < 8 ? [36, 96, 78] : d < 8 ? [54, 58, 62] : [214, 208, 192];
      p.set(x, y, u === 0 || v === 0 ? shade(c, 0.6) : shade(c, k * (u === 1 || v === 1 ? 1.1 : 1)));
    }
    for (let i = 0; i < 9; i++) { const x = (hash2(i, 3, seed) * p.w) | 0, y = y0 + 8 + ((hash2(i, 5, seed) * (p.h - y0) * 0.5) | 0), L = 6 + hash2(i, 7, seed) * 26; for (let k = 0; k < L; k++) for (let w = 0; w < (k < 5 ? 3 : 1); w++) { const q = p.get(x + w, y + k); p.set(x + w, y + k, [q[0] * 0.8, q[1] * 0.28, q[2] * 0.24]); } }
  };
  const girder = (p, y, h) => { for (let j = 0; j < h; j++) for (let x = 0; x < p.w; x++) p.set(x, y + j, shade(j < 2 || j > h - 3 ? [116, 122, 126] : [70, 78, 82], 0.85 + hash2(x >> 2, j, 8) * 0.25)); for (let x = 5; x < p.w; x += 16) p.disc(x, y + h / 2, 1.4, [160, 160, 156]); };
  // six metres of wall: tile to head height, brick above, a girder to carry the roof
  tex('br_wall', 128, 192, 'tile', (p) => { paintBrick(p, [112, 50, 42], [58, 44, 42], 71); tileUp(p, 112, 5); girder(p, 0, 12); p.grime(0.3, 5, 15); });
  // the storey over it: tall works windows, somebody's lamp behind most of them
  tex('br_glass', 128, 160, 'stone', (p) => {
    paintBrick(p, [104, 46, 40], [54, 42, 40], 72); girder(p, 0, 10);
    for (const x0 of [10, 74]) { p.rect(x0 - 3, 132, 50, 6, [120, 112, 104]).bevel(x0 - 3, 132, 50, 6); for (let y = 24; y < 132; y++) for (let x = 0; x < 44; x++) {
      if (y < 40 && Math.hypot(x - 21.5, (40 - y) * 1.35) > 22) continue; const pane = [(x / 11) | 0, ((y - 24) / 13.5) | 0], on = hash2(pane[0] + x0, pane[1], 6);
      if (x % 11 === 0 || x === 43 || (y - 24) % 13.5 < 1.2) p.set(x0 + x, y, [30, 30, 34]);
      else if (on < 0.12) p.set(x0 + x, y, [18, 16, 22]); else if (on < 0.3) p.set(x0 + x, y, shade([70, 66, 74], 0.8 + hash2(x, y, 3) * 0.2));
      else p.set(x0 + x, y, shade([255, 150, 62], 0.42 + on * 0.34 + hash2(x >> 1, y >> 1, 4) * 0.08), 128);
    } }
    p.grime(0.25, 5, 19);
  });
  // out of doors: eight metres of soot, blind arches and a parapet; and the name, painted straight on to the brick in 1969
  tex('br_yard', 128, 256, 'stone', (p) => {
    paintBrick(p, [122, 56, 45], [62, 48, 46], 73); p.rect(0, 0, 128, 9, [112, 104, 98]).bevel(0, 0, 128, 9, 0.4); for (let x = 0; x < 128; x += 8) if (x & 8) p.rect(x, 9, 8, 6, [92, 42, 36]).bevel(x, 9, 8, 6, 0.3); p.rect(0, 118, 128, 6, [128, 112, 92]).bevel(0, 118, 128, 6, 0.4);
    for (const x0 of [14, 78]) for (let y = 138; y < 222; y++) for (let x = 0; x < 36; x++) { if (y < 156 && Math.hypot(x - 17.5, 156 - y) > 18) continue; p.set(x0 + x, y, x < 2 || x > 33 || y > 218 ? [78, 58, 52] : shade([76, 38, 34], 0.7 + hash2(x >> 3, (y >> 2) + (x >> 3), 9) * 0.4)); }
    for (const x0 of [22, 86]) { p.rect(x0 - 2, 88, 24, 4, [118, 108, 98]); for (let y = 44; y < 88; y++) for (let x = 0; x < 20; x++) { if (y < 54 && Math.hypot(x - 9.5, 54 - y) > 10) continue; const bar = x % 7 === 6 || (y - 44) % 11 === 10; p.set(x0 + x, y, bar ? [30, 28, 32] : x0 < 50 && y > 54 ? shade([255, 150, 60], 0.35 + hash2(x / 7 | 0, y / 11 | 0, 5) * 0.4) : [26, 22, 32], !bar && x0 < 50 && y > 54 ? 128 : 255); } }
    p.rect(0, 236, 128, 20, [60, 52, 52]); p.grime(0.36, 6, 21);
  });
  tex('br_ghost', 256, 64, 'stone', (p) => { for (const [s, y, c, k] of [["BIG RICHARD'S", 6, [236, 214, 172], 3], ['ALL MEAT. ALL MAN.', 40, [222, 164, 90], 2]]) eachGlyphPx(s, (gx, gy) => { for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) { const x = Math.round((p.w - textW(s, k)) / 2) + gx * k + a, v = y + gy * k + b; if (hash2(x, v, 6) > 0.2) p.set(x, v, shade(c, 0.6 + hash2(x >> 2, v >> 2, 5) * 0.4)); } }); });
  // floors: red quarry tile hosed down twice a night, and the drain it all goes to
  tex('br_floor', 64, 64, 'tile', (p) => { p.each((x, y) => { const u = x % 16, v = y % 16, wet = vnoise(x / 8, y / 8, 8, 33); if (!u || !v) return [58, 40, 38]; return shade(wet > 0.62 ? [150, 78, 66] : [126, 60, 50], (0.82 + hash2(x >> 4, y >> 4, 12) * 0.28) * (u === 1 || v === 1 ? 1.15 : 1)); }); p.grime(0.2, 4, 31); });
  tex('br_drain', 32, 32, 'metal', (p) => p.each((x, y) => (x % 8 < 3 || y % 16 < 2 ? shade([112, 108, 106], x % 8 === 0 ? 1.3 : 0.85) : shade([112, 16, 20], 0.5 + hash2(x >> 1, y >> 1, 4) * 0.5))));
  tex('br_soot', 64, 96, 'wood', (p) => { paintPlanks(p, [92, 58, 38], 41, 10); for (let y = 0; y < 96; y++) for (let x = 0; x < 64; x++) p.mul(x, y, 0.34 + (y / 96) * 0.7 + vnoise(x / 6, y / 14, 32, 8) * 0.25); });
  tex('br_coal', 32, 32, 'stone', (p) => p.each((x, y) => { const n = vnoise(x / 4, y / 4, 8, 55); return n > 0.6 ? [255, 190, 70, 128] : n > 0.5 ? [255, 96, 26, 128] : n > 0.42 ? [170, 34, 14, 128] : shade([44, 32, 30], 0.7 + hash2(x, y, 3) * 0.5); }));
  tex('br_check', 32, 32, 'soft', (p) => p.each((x, y) => { const a = x % 16 < 8, b = y % 16 < 8; return shade(a && b ? [186, 28, 34] : a || b ? [214, 112, 108] : [236, 226, 208], 0.92 + hash2(x, y, 4) * 0.1); }));
  // the goods
  tex('br_beef', 32, 64, 'soft', (p) => p.each((x, y) => { const n = vnoise(x / 5, y / 9, 12, 17), rib = y > 16 && y < 46 && x > 5 && x < 27 && (y + Math.abs(x - 16) * 0.5) % 6 < 2; return rib ? shade([232, 210, 178], 0.9 + hash2(x, y, 2) * 0.12) : n > 0.62 ? shade([236, 206, 176], 0.92) : shade([168, 42, 38], 0.62 + n * 0.75 + hash2(x, y, 5) * 0.1); }));
  tex('br_fat', 32, 32, 'soft', (p) => p.each((x, y) => shade(vnoise(x / 6, y / 6, 6, 19) > 0.58 ? [186, 66, 54] : [232, 200, 166], 0.82 + hash2(x >> 1, y >> 1, 4) * 0.22)));
  tex('br_mince', 32, 32, 'soft', (p) => p.each((x, y) => { const w = Math.sin(x * 0.9 + Math.sin(y * 0.55) * 3) * 0.5 + 0.5; return w < 0.16 ? [80, 18, 18] : shade(hash2(x >> 2, y >> 1, 3) > 0.84 ? [240, 206, 180] : [204, 74, 62], 0.6 + w * 0.5); }));
  tex('br_steel', 64, 64, 'metal', (p) => { p.each((x, y) => shade([150, 156, 160], 0.82 + hash2(x >> 4, y, 7) * 0.22)); for (const y of [0, 31]) for (let x = 0; x < 64; x++) { p.set(x, y, [84, 88, 92]); p.set(x, y + 1, [196, 200, 202]); } for (let x = 4; x < 64; x += 8) for (const y of [5, 36]) p.set(x, y, [60, 62, 66]).set(x, y - 1, [214, 216, 216]); p.grime(0.34, 4, 23); });
  tex('br_box', 36, 32, 'wood', (p) => { p.each((x, y) => shade([186, 142, 88], 0.88 + hash2(x, y >> 1, 3) * 0.16)); p.bevel(0, 0, 36, 32, 0.3); p.rect(15, 0, 6, 32, [206, 176, 122]).rect(2, 9, 32, 14, [170, 30, 32]).ctext('RICH', 13, [250, 236, 206]); });
  tex('br_merch', 77, 64, 'wood', (p) => { p.each((x, y) => shade([88, 48, 30], 0.8 + hash2(x >> 2, y, 3) * 0.25)); for (let r = 0; r < 3; r++) { p.rect(2, 2 + r * 21, 73, 17, [34, 20, 18]); for (let x = 5; x < 70; x += 11) { const k = (hash2(x, r, 6) * 3) | 0, y = 19 + r * 21; if (k === 0) p.rect(x, y - 9, 6, 9, [236, 230, 214]).rect(x + 6, y - 7, 2, 5, [236, 230, 214]).rect(x + 1, y - 6, 4, 2, [190, 30, 36]); else if (k === 1) p.rect(x + 1, y - 13, 4, 13, [196, 78, 50]).rect(x + 2, y - 12, 1, 11, [250, 206, 60]); else p.rect(x, y - 11, 8, 11, [250, 206, 60]).rect(x + 1, y - 8, 6, 4, [190, 30, 36]); } } });
  tex('br_strip', 32, 64, 'soft', (p) => p.each((x, y) => (x % 8 === 7 ? [0, 0, 0, 0] : (x * 3 + y) % 5 < 2 ? shade([206, 196, 150], 0.8 + y / 300) : y > 44 && hash2(x >> 1, y >> 2, 9) > 0.7 ? [140, 44, 38] : (x + y) & 1 ? [0, 0, 0, 0] : [176, 186, 160])));
  // signs
  tex('br_neon', 256, 96, 'glass', (p) => {
    p.each((x, y) => shade([36, 12, 14], 0.8 + hash2(x >> 2, y >> 2, 3) * 0.3)); frame(p, [255, 184, 60], 3, 128); for (let x = 8; x < 250; x += 10) for (const y of [7, 88]) p.disc(x, y, 1.6, [255, 236, 170], 128);
    neon(p, "BIG RICHARD'S", 16, [255, 74, 48], 3); p.ctext('MEAT PACKERS', 42, [255, 224, 120], 2, 128);
    p.rect(30, 64, 196, 14, [226, 160, 84], 128).disc(30, 71, 7, [226, 160, 84], 128).disc(226, 71, 7, [226, 160, 84], 128).rect(20, 63, 216, 7, [235, 70, 44], 128).disc(20, 66, 3.5, [235, 70, 44], 128).disc(236, 66, 3.5, [235, 70, 44], 128); for (let i = 0; i < 100; i++) p.rect(28 + i * 2, 64 + Math.round(Math.sin(i * 0.8) * 2 + 2), 2, 1, [255, 230, 80], 128);
  });
  tex('br_cuts', 128, 88, 'soft', (p) => { // the butcher's chart
    p.each((x, y) => shade([232, 218, 184], 0.88 + hash2(x >> 1, y >> 1, 5) * 0.14)); frame(p, [120, 30, 28], 2); p.ctext('KNOW YOUR CUTS', 6, [130, 26, 26], 1);
    const S = (x, y) => { const h = 13 + 9 * Math.sin((x - 18) / 88 * Math.PI); return x > 16 && x < 108 && y > 62 - h * 1.25 && y < 66; };
    for (let y = 18; y < 72; y++) for (let x = 14; x < 116; x++) { const head = Math.hypot(x - 104, y - 44) < 9 || (x > 98 && x < 112 && y > 44 && y < 66); if (!S(x, y) && !head) continue; const edge = !(S(x - 1, y) && S(x + 1, y) && S(x, y - 1)) && !head, cut = x < 99 && (x - 18) % 20 < 1 || (y === 52 && x < 96); p.set(x, y, edge || cut ? [90, 24, 24] : head ? [206, 140, 110] : [220, 150 - ((x - 18) / 20 | 0) * 14, 120 - ((x - 18) / 20 | 0) * 12]); }
    for (const x of [101, 108]) p.rect(x, 26, 1, 10, [90, 24, 24]).disc(x, 26, 2, [250, 250, 240]); [['A', 25], ['B', 45], ['C', 65], ['D', 85]].forEach(([s, x]) => p.text(s, x, 56, [90, 24, 24])); p.ctext('ALL OF THEM RUMP', 76, [130, 26, 26]);
  });
  tex('br_portrait', 80, 104, 'soft', (p) => { // a portrait of himself, holding a portrait of himself, and so on down
    const paint = (x0, y0, w, h, n) => {
      p.rect(x0, y0, w, h, [206, 160, 60]).bevel(x0, y0, w, h, 0.5); const b = Math.max(1, w * 0.06 | 0), X = x0 + b, Y = y0 + b, W = w - 2 * b, H = h - 2 * b, cx = X + W / 2; p.rect(X, Y, W, H, [58, 26, 30]);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x - W / 2) / W, v = y / H; if (v > 0.44 && Math.abs(u) < 0.2 + (v - 0.44) * 0.9) p.set(X + x, Y + y, v < 0.9 && Math.abs(u) < 0.2 ? [238, 230, 214] : [196, 96, 84]); if (Math.hypot(u * 1.15, v - 0.32) < 0.17) p.set(X + x, Y + y, [224, 134, 108]); if (v > 0.04 && v < 0.19 && Math.abs(u) < 0.15) p.set(X + x, Y + y, [244, 242, 234]); }
      if (w > 24) { for (const s of [-1, 1]) p.disc(cx + s * W * 0.07, Y + H * 0.29, W * 0.035, [250, 250, 244]).set(Math.round(cx + s * W * 0.07), Math.round(Y + H * 0.29), [20, 18, 20]); p.rect(Math.round(cx - W * 0.09), Math.round(Y + H * 0.38), Math.round(W * 0.18), Math.max(1, H * 0.03 | 0), [70, 34, 24]); }
      if (n) paint(Math.round(cx - W * 0.19), Math.round(Y + H * 0.54), Math.round(W * 0.38), Math.round(H * 0.42), n - 1);
    }; paint(0, 0, 80, 104, 3);
  });
  const plate = (name, w, bg, fg, a, b) => tex(name, w, 32, 'metal', (p) => { p.each((x, y) => shade(bg, 0.9 + hash2(x >> 1, y, 4) * 0.14)); frame(p, fg, 1); p.ctext(a, 6, fg).ctext(b, 18, fg); p.grime(0.2, 4, 7); });
  plate('br_sign_cut', 112, [40, 96, 78], [244, 236, 214], 'CUTTING ROOM', 'COUNT YOUR FINGERS'); plate('br_sign_hall', 112, [176, 34, 34], [255, 232, 170], 'STUFFING HALL', 'FILL TO THE LINE'); plate('br_sign_smoke', 112, [60, 42, 34], [255, 190, 90], 'SMOKEHOUSE', 'LOW, SLOW, LOUD'); plate('br_sign_grill', 120, [30, 28, 32], [255, 150, 60], 'THE GRILL', 'HE COOKS. YOU CLAP.');
  tex('br_label', 96, 40, 'soft', (p) => { p.each(() => [238, 226, 196]); frame(p, [170, 30, 32], 2); p.ctext('GRADE "EH"', 6, [170, 30, 32]).ctext('LIPS, TIPS', 17, [60, 40, 36]).ctext('AND QUIPS', 28, [60, 40, 36]); p.grime(0.2, 4, 3); });
  // locked freezer door: ice-white slab, red key band, and a card reader. Staff doors stay grey metal.
  tex('br_door_cold', 96, 128, 'metal', (p) => {
    p.each((x, y) => {
      const frost = vnoise(x / 10, y / 12, 8, 41), ice = frost > 0.62;
      return ice ? shade([214, 236, 246], 0.92 + hash2(x, y, 4) * 0.08) : shade([168, 206, 222], 0.9 + hash2(x >> 2, y >> 2, 7) * 0.12);
    });
    p.bevel(0, 0, 96, 128, 0.4);
    frame(p, [48, 92, 118], 3);
    p.rect(8, 10, 80, 28, [28, 72, 98]).bevel(8, 10, 80, 28, -0.25);
    p.ctext('FREEZER', 18, [226, 246, 255], 2, 128);
    p.rect(0, 50, 96, 26, [196, 28, 34]);
    p.rect(0, 50, 96, 2, [255, 210, 120], 128).rect(0, 74, 96, 2, [120, 16, 20]);
    p.ctext('RED KEY', 57, [255, 244, 220], 2, 128);
    p.rect(34, 86, 28, 18, [22, 26, 34]).rect(38, 90, 20, 4, [80, 190, 255], 128).rect(38, 96, 8, 3, [255, 70, 50], 128);
    p.rect(10, 108, 18, 8, [70, 110, 128]).rect(68, 108, 18, 8, [70, 110, 128]);
    for (let i = 0; i < 18; i++) { const x = 6 + ((hash2(i, 2, 19) * 84) | 0), y = 40 + ((hash2(i, 5, 19) * 8) | 0); p.set(x, y, [236, 248, 255], 128); }
  });
});

// `shelter` is good cover, `toy` something to shoot, kick or burn: tools/mapcheck.js reads both
Object.assign(TYPES, {
  // a side of beef on a hook. Bodies push past it, bullets half stop. With o.loop [x0, z0, x1, z1] it rides the line round that oblong, o.u of the way along
  br_carcass(p, o) {
    p.hw = 0.42; p.hd = 0.3; p.h = 2; const fl = p.y, top = p.sec.c; p.y += 0.45; p.mat = 'soft'; p.solid = false; p.pen = true; p.toy = true; p.hp = 110; p.sw = p.v = 0;
    p.build = (b) => { b.ball(0, 0.62, 0, 0.42, 0.66, 0.28, 'br_beef', { seg: 9, rings: 6, wrap: 2 }); b.ball(0, 1.3, 0, 0.3, 0.6, 0.23, 'br_fat', { seg: 8, rings: 5, wrap: 2 }); b.cyl(0, 0, 1.7, 2.02, 0.08, 'br_fat', null, 6, 0.06); b.box(-0.03, 1.95, -0.03, 0.03, 2.3, 0.03, 'chrome'); b.box(-0.015, 2.3, -0.015, 0.015, Math.min(o.rail || 3.4, top - fl) - 0.45, 0.015, 'black'); };
    p.tick = (dt) => {
      if (o.loop) { const [a, c, d, e] = o.loop, w = d - a, h = e - c, L = 2 * (w + h); let s = ((o.u || 0) * L + G.time * (o.v || 0.9)) % L; [p.x, p.z] = s < w ? [a + s, c] : (s -= w) < h ? [d, c + s] : (s -= h) < w ? [d - s, e] : [a, e - (s - w)]; p.bounds(); }
      const u = G.player; if (Math.hypot(u.x - p.x, u.z - p.z) < 0.75 && Math.abs(u.y - fl) < 1.5 && Math.hypot(u.vx, u.vz) > 2) p.v += dt * 8;
      p.v += -p.sw * 18 * dt - p.v * 0.9 * dt; p.sw += p.v * dt; if (p.mesh) { p.mesh.position.set(p.x + p.sw * 0.5 * p.fz, p.y, p.z + p.sw * 0.5 * p.fx); p.mesh.rotation.y = p.r * Math.PI / 2 + p.sw * 0.4; }
    };
    p.onHit = (d) => { p.v += Math.min(1.6, d * 0.04); FX.burst('fx_blood', 2, p.x, p.y + 1, p.z, 2, { size: 0.08, sec: p.sec }); };
    p.onDestroy = () => { FX.burst(['fx_gut', 'fx_rib', 'fx_blood'], 16, p.x, p.y + 0.8, p.z, 5, { size: 0.28, sec: p.sec }); Snd.play('squish', p, 1.2); if (Math.random() < 0.3) spawnPickup('footlong', p.x, p.z); };
  },
  // the rail it hangs from: o.w long, or right round o.loop
  br_rail(p, o) {
    const y = o.y || 3.3, L = o.loop, top = p.sec.c - (o.y0 || 0); p.hw = p.hd = 0.1; p.h = 0.1; p.solid = p.shootable = false;
    p.build = (b) => {
      const bar = (x0, z0, x1, z1) => { b.box(Math.min(x0, x1) - 0.05, 0, Math.min(z0, z1) - 0.05, Math.max(x0, x1) + 0.05, 0.14, Math.max(z0, z1) + 0.05, 'rust'); const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 3)); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n); b.box(x - 0.04, 0.14, z - 0.04, x + 0.04, Math.max(0.2, top - y), z + 0.04, 'black'); } };
      if (L) { const [a, c, d, e] = [L[0] - p.x, L[1] - p.z, L[2] - p.x, L[3] - p.z]; bar(a, c, d, c); bar(d, c, d, e); bar(a, e, d, e); bar(a, c, a, e); } else bar(-(o.w || 3), 0, o.w || 3, 0);
    };
  },
  // butcher's block: end grain, and a cleaver nobody put away
  br_block(p) { p.hw = 0.85; p.hd = 0.6; p.h = 1.05; p.pen = false; p.shelter = true; p.label = 'INSPECT'; p.build = (b) => { b.box(-0.85, 0.42, -0.6, 0.85, 1.0, 0.6, 'planks'); b.box(-0.87, 0.94, -0.62, 0.87, 1.05, 0.62, { all: 'darkwood', top: 'br_fat' }); for (const x of [-0.8, 0.6]) for (const z of [-0.55, 0.35]) b.box(x, 0, z, x + 0.2, 0.42, z + 0.2, 'darkwood'); b.box(-0.75, 0.1, -0.5, 0.75, 0.42, 0.5, 'black'); b.box(0.25, 1.05, -0.03, 0.62, 1.4, 0.01, 'chrome'); b.box(0.56, 1.3, -0.04, 0.95, 1.38, 0.02, 'darkwood'); b.ball(-0.35, 1.12, 0.05, 0.34, 0.14, 0.24, 'br_beef', { seg: 8, rings: 4 }); }; p.use = () => G.say(pick(['IT IS STILL WARM. SO IS THE CLEAVER.', 'SOMEBODY LEFT IN A HURRY. MOST OF HIM.', 'TENDER. UNLIKE THE STAFF.'])); },
  // a steel vat, full, and simmering
  br_vat(p, o) {
    p.hw = p.hd = 0.95; p.h = o.h || 1.3; p.mat = 'metal'; p.shelter = true; p.label = 'TASTE'; const L = FX.lamp(p.x, p.y + p.h + 0.9, p.z, 4, [1, 0.42, 0.3], 0.6);
    p.build = (b) => { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.78; b.box(Math.sin(a) * 0.75 - 0.08, 0, Math.cos(a) * 0.75 - 0.08, Math.sin(a) * 0.75 + 0.08, 0.3, Math.cos(a) * 0.75 + 0.08, 'black'); } b.cyl(0, 0, 0.12, p.h - 0.12, 0.9, 'br_steel', null, 14, 0.94, { wrap: 3 }); b.cyl(0, 0, p.h - 0.12, p.h, 1, 'chrome', 'br_mince', 14, 1, { wrap: 2 }); b.sign(0, p.h * 0.55, 0.95, 0, 1, 1, 0.42, 'br_label', 0, 0.01); };
    p.tick = (dt) => { L.k = 0.5 + Math.sin(G.time * 5 + p.x) * 0.12; if (Math.random() < dt * 2.5) FX.smoke(p.x + rnd(-0.5, 0.5), p.y + p.h, p.z + rnd(-0.5, 0.5), p.sec, 0.35, 1.4); };
    p.use = () => { if (p.done) return G.say('ONE SPOONFUL WAS A LIFETIME SUPPLY.'); p.done = true; heal(10); Snd.play('squish', p); G.say(pick(['NEEDS SALT. EVERYTHING HERE NEEDS SALT. +10', 'NOTES OF OAK, SMOKE AND KEVIN. +10'])); };
    p.onHit = (d, h) => { FX.burst(['fx_gut', 'fx_blood'], 2, h.x, h.y, h.z, 2, { size: 0.1, sec: p.sec, up: 1 }); };
  },
  // the mincer: a hopper, a throat, and a lot coming out of the front
  br_mincer(p) {
    p.hw = 0.95; p.hd = 0.8; p.h = 2.6; p.mat = 'metal'; p.shelter = true; p.label = 'LOOK DOWN IT'; let t = 0;
    p.build = (b) => { b.box(-0.8, 0, -0.75, 0.8, 0.7, 0.4, 'br_steel'); b.cyl(0, -0.2, 0.7, 1.6, 0.5, 'br_steel', null, 12, 0.5, { wrap: 2 }); b.cyl(0, -0.2, 1.6, 2.6, 0.45, 'br_steel', 'br_mince', 12, 0.95, { wrap: 3 }); b.box(-0.38, 0.85, 0.1, 0.38, 1.5, 0.62, 'chrome'); b.sign(0, 1.17, 0.63, 0, 1, 0.68, 0.58, 'br_mince', 0, 0.01); for (let i = 0; i < 5; i++) b.box(-0.3 + i * 0.13, 0.3, 0.64, -0.22 + i * 0.13, 1.1 + (i % 2) * 0.2, 0.72, 'br_mince'); b.ball(0, 0.12, 0.72, 0.5, 0.26, 0.3, 'br_mince', { seg: 9, rings: 4 }); b.box(0.8, 1, -0.3, 0.95, 1.1, -0.1, 'redpaint'); };
    p.tick = (dt) => { if ((t -= dt) < 0) { t = 0.12; if (p.mesh) p.mesh.position.x = p.x + rnd(-0.008, 0.008); } }; p.use = () => G.say(pick(['I CAN SEE A WEDDING RING.', 'IT GOES IN BIG. IT COMES OUT EVERYWHERE.', 'NOTHING WASTED. NOBODY MISSED.']));
  },
  // cartons of twelve proud inches on a pallet
  br_pallet(p, o) { const n = o.n || 2; p.hw = 0.85; p.hd = 0.62; p.h = 0.14 + n * 0.5; p.pen = true; p.hp = 160; p.shelter = true; p.build = (b) => { for (const z of [-0.55, 0, 0.45]) b.box(-0.85, 0, z, 0.85, 0.14, z + 0.12, 'planks'); for (let j = 0; j < n; j++) for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) { if (j === n - 1 && n > 2 && i === 2 && k) continue; const q = hash2(i + p.x, j + k * 3, 4) * 0.04; b.box(-0.84 + i * 0.56 + q, 0.14 + j * 0.5, -0.6 + k * 0.6 + q, -0.3 + i * 0.56, 0.63 + j * 0.5, -0.03 + k * 0.6, 'br_box', { fit: true }); } }; p.onDestroy = () => { FX.burst(['fx_gut', 'fx_leaf'], 14, p.x, p.y + 0.7, p.z, 4, { size: 0.2, sec: p.sec }); if (Math.random() < 0.4) spawnPickup('footlong', p.x, p.z); }; },
  // a long steel table with the evening's work on it
  br_table(p, o) { p.hw = o.w || 1.6; p.hd = 0.5; p.h = 1.05; p.mat = 'metal'; p.shelter = true; p.build = (b) => { b.box(-p.hw, 0.9, -0.5, p.hw, 1.0, 0.5, 'chrome'); b.box(-p.hw + 0.05, 0.1, -0.42, p.hw - 0.05, 0.9, 0.42, 'br_steel'); for (let i = 0; i < Math.floor(p.hw * 2.2); i++) { const x = -p.hw + 0.4 + i * 0.85, k = (i + Math.abs(p.x | 0)) % 3; if (k === 0) b.ball(x, 1.08, 0, 0.3, 0.13, 0.22, 'br_beef', { seg: 8, rings: 4 }); else if (k === 1) for (let j = 0; j < 3; j++) b.box(x - 0.28, 1, -0.24 + j * 0.17, x + 0.28, 1.1, -0.12 + j * 0.17, 'sausage'); else { b.box(x - 0.2, 1, -0.02, x + 0.12, 1.03, 0.12, 'chrome'); b.box(x + 0.12, 1, 0.02, x + 0.34, 1.05, 0.08, 'darkwood'); } } }; },
  // band saw: taller than a man, and running
  br_saw(p) { p.hw = 0.75; p.hd = 0.45; p.h = 2.1; p.mat = 'metal'; p.shelter = true; p.label = 'DO NOT'; p.build = (b) => { b.box(-0.75, 0, -0.4, 0.75, 0.9, 0.4, 'br_steel'); b.box(-0.75, 0.9, -0.45, 0.75, 0.98, 0.45, 'chrome'); b.box(-0.75, 0.98, -0.25, -0.35, 2.1, 0.25, 'greenpaint'); b.box(-0.75, 1.7, -0.25, 0.35, 2.1, 0.25, 'greenpaint'); b.box(0.1, 0.98, -0.02, 0.14, 1.7, 0.02, 'neonstrip'); b.ball(0.3, 1.1, 0.05, 0.28, 0.13, 0.22, 'br_beef', { seg: 8, rings: 4 }); }; p.use = () => { Snd.play('clang', p); G.say('I HAVE TEN GOOD REASONS NOT TO TOUCH THAT.'); }; },
  // strips across a doorway: nothing to a body, everything to a view
  br_strips(p, o) { p.hw = o.w || 0.9; p.hd = 0.05; p.h = o.h || 2.4; p.solid = p.shootable = false; let s = 0; p.build = (b) => { b.sign(0, p.h / 2, 0.02, 0, 1, p.hw * 2, p.h, 'br_strip', 0, 0); b.sign(0, p.h / 2, -0.02, 0, -1, p.hw * 2, p.h, 'br_strip', 0, 0); b.box(-p.hw, p.h, -0.05, p.hw, p.h + 0.08, 0.05, 'metal'); }; p.tick = (dt) => { const u = G.player, near = Math.hypot(u.x - p.x, u.z - p.z) < 1 && Math.hypot(u.vx, u.vz) > 1; s = damp(s, near ? 0.5 : 0, 7, dt); if (p.mesh) p.mesh.rotation.x = p.r & 1 ? 0 : s * 0.5; }; },
  // the lad himself, in plaster, life size and a half: the gift shop has been selling him since 1969
  br_mascot(p) {
    p.hw = p.hd = 0.6; p.h = 2.9; p.mat = 'stone'; p.hp = 220; p.label = 'PINCH CHEEK'; const L = FX.lamp(p.x + p.fx * 1.4, p.y + 2.4, p.z + p.fz * 1.4, 5, [1, 0.8, 0.5], 0.9);
    p.build = (b) => { b.cyl(0, 0, 0, 0.3, 0.6, 'redpaint', 'gold', 12); b.cyl(0, 0, 0.3, 2.3, 0.36, 'redpaint', null, 12, 0.38); b.ball(0, 2.3, 0, 0.38, 0.4, 0.38, 'redpaint', { seg: 12, rings: 6 }); for (const s of [-1, 1]) { b.ball(s * 0.36, 1.15, -0.08, 0.24, 0.82, 0.34, 'bun', { seg: 10, rings: 6 }); b.box(s * 0.62 - 0.07, 1.1, 0, s * 0.62 + 0.07, 1.7 + (s > 0 ? 0.6 : 0), 0.14, 'white'); b.dome(s * 0.14, 2.32, 0.31, s * 0.15, 0.05, 1, 0.11, 'duckeye'); } for (let i = 0; i < 9; i++) b.box(-0.05 + Math.sin(i * 1.5) * 0.12, 0.45 + i * 0.17, 0.33, 0.07 + Math.sin(i * 1.5) * 0.12, 0.62 + i * 0.17, 0.42, 'gold'); b.box(-0.16, 2.08, 0.34, 0.16, 2.14, 0.4, 'black'); b.cyl(0, 0, 2.62, 2.9, 0.26, 'white', 'white', 10, 0.32); };
    p.use = () => { Snd.play('squish', p); G.say(pick(['HE IS WAVING. OR DROWNING.', 'THIRTY YEARS OF HANDS, RIGHT THERE.', 'EVEN IN PLASTER HE LOOKS SMUG.'])); }; p.onDestroy = () => { L.k = 0; G.player.score += 500; G.say('MADE OF THE SAME STUFF AS THE SAUSAGE.'); };
  },
  // pipes run up a wall and along it. o.w half its length, o.y how high
  br_pipes(p, o) { const h = o.up || 3.4, w = o.w || 3; p.hw = w; p.hd = 0.2; p.h = h + 0.6; p.solid = p.shootable = false; p.build = (b) => { for (const [d, r, t] of [[0, 0.13, 'rust'], [0.34, 0.09, 'redpaint'], [0.6, 0.07, 'chrome']]) { b.box(-w, h + d - r, -r, w, h + d + r, r, t); b.box(-w + 0.4 + d - r, 0, -r, -w + 0.4 + d + r, h + d, r, t); } for (let x = -w + 1.6; x < w; x += 2.4) b.box(x, h - 0.2, -0.2, x + 0.08, h + 0.75, 0.16, 'black'); b.cyl(-w + 0.4, 0.18, 1.3, 1.6, 0.16, 'gold', 'white', 8); }; },
  // brick stack with a fire at the bottom of it. The smoke is the smell of the whole wharf
  br_stack(p, o) { p.hw = p.hd = 1.3; p.h = o.h || 14; p.mat = 'stone'; p.shelter = true; const L = FX.lamp(p.x + p.fx * 2, p.y + 1.2, p.z + p.fz * 2, 8, [1, 0.48, 0.18], 1.2); p.build = (b) => { b.box(-1.3, 0, -1.3, 1.3, 2.8, 1.3, 'brickd'); b.box(-0.75, 0.3, 1.3, 0.75, 1.6, 1.33, 'br_coal'); b.box(-0.95, 1.6, 1.3, 0.95, 1.85, 1.45, 'concrete'); b.cyl(0, 0, 2.8, p.h - 0.5, 1.05, 'brickd', null, 12, 0.75, { wrap: 2 }); b.cyl(0, 0, p.h - 0.5, p.h, 0.95, 'concrete', 'charred', 12); }; p.tick = (dt) => { L.k = 1.1 + Math.sin(G.time * 9) * 0.12 + Math.sin(G.time * 23) * 0.08; if (Math.random() < dt * 4) FX.smoke(p.x, p.y + p.h, p.z, p.sec, 1.1, 3.4); }; },
  // the brazier: an iron basket of coals
  br_coals(p) { p.hw = p.hd = 0.75; p.h = 1.1; p.mat = 'metal'; p.shelter = true; const L = FX.lamp(p.x, p.y + 1.9, p.z, 8, [1, 0.46, 0.16], 1.1); p.build = (b) => { b.cyl(0, 0, 0, 0.5, 0.25, 'black', null, 8, 0.4); b.cyl(0, 0, 0.5, 1.02, 0.4, 'rust', null, 10, 0.78, { wrap: 2 }); b.cyl(0, 0, 1.02, 1.1, 0.8, 'black', 'br_coal', 10); }; p.tick = (dt) => { L.k = 1 + Math.sin(G.time * 11 + p.x) * 0.15; if (Math.random() < dt * 6) FX.part({ frames: ['fx_fire0', 'fx_fire1'], x: p.x + rnd(-0.5, 0.5), y: p.y + 1.1, z: p.z + rnd(-0.5, 0.5), vy: rnd(0.8, 1.8), life: 0.5, size: rnd(0.2, 0.45), sec: p.sec }); }; },
  // the works lorry, back doors to the dock
  br_lorry(p) { p.hw = 3.6; p.hd = 1.25; p.h = 3; p.mat = 'metal'; p.shelter = true; p.label = 'READ SIDE'; p.build = (b) => { b.box(-3.6, 0.7, -1.25, 1.7, 3, 1.25, { all: 'white', top: 'white' }); for (const s of [1, -1]) b.sign(-0.95, 1.9, s * 1.26, 0, s, 4.6, 1.72, 'br_neon', 0, 0.01); b.box(1.8, 0.6, -1.2, 3.6, 2.3, 1.2, 'redpaint'); b.box(2.7, 1.45, -1.21, 3.2, 2.1, 1.21, 'black'); b.box(3.6, 1.45, -1, 3.62, 2.1, 1, 'black'); b.box(-3.6, 0.45, -0.9, 3.5, 0.7, 0.9, 'black'); for (const x of [-2.9, -1.9, 2.6]) for (const z of [-1.1, 1.1]) b.ball(x, 0.42, z, 0.42, 0.42, 0.16, 'black', { seg: 10, rings: 4 }); for (const z of [-0.85, 0.85]) b.box(3.6, 0.8, z - 0.15, 3.64, 1.05, z + 0.15, 'neonstrip'); }; p.use = () => G.say(pick(['REFRIGERATED. SO WAS THE DRIVER.', 'HOW IS MY DRIVING? CALL SOMEBODY WHO CARES.'])); },
  // his chair, on the terrace, where he can be seen eating
  br_throne(p) { p.hw = 1; p.hd = 0.8; p.h = 2.8; p.shelter = true; p.label = 'SIT'; p.build = (b) => { b.box(-1, 0, -0.8, 1, 0.75, 0.8, 'darkwood'); b.box(-0.8, 0.75, -0.6, 0.8, 0.9, 0.75, 'leather'); b.box(-1, 0.75, -0.8, 1, 2.6, -0.55, { all: 'darkwood', front: 'leather' }); for (const s of [-1, 1]) { b.box(s * 0.88 - 0.12, 0.75, -0.6, s * 0.88 + 0.12, 1.25, 0.7, 'gold'); b.ball(s * 0.88, 2.7, -0.68, 0.18, 0.18, 0.18, 'gold', { seg: 8, rings: 5 }); } b.sign(0, 1.9, -0.54, 0, 1, 0.9, 1.1, 'br_portrait', 0, 0.01); }; p.use = () => G.say('STILL WARM. AND WIDE.'); },
});
