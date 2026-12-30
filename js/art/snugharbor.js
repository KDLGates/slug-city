'use strict';
// ================================================================
// Snug Harbor (E1M3): textures and props that only this map uses. Prefix names with the
// map's own word, so that two maps never claim the same one.
// ================================================================
ART.push(() => {
  const PINK = [214, 128, 122], TEAL = [58, 140, 140], CREAM = [232, 216, 184];
  // one storey of motel, 3 m to the repeat: tiled foot, pink render, a cream band where the next floor starts
  tex('snugwall', 64, 96, 'stone', (p) => {
    p.each((x, y) => shade(y < 7 ? CREAM : y > 72 ? TEAL : PINK, 0.74 + vnoise(x / 4, y / 4, 16, 141) * 0.2 + hash2(x, y, 5) * 0.12));
    p.rect(0, 7, 64, 1, [84, 50, 52]).rect(0, 71, 64, 1, [180, 210, 200]).rect(0, 0, 64, 1, [250, 240, 214]);
    for (let y = 80; y < 96; y += 8) p.rect(0, y, 64, 1, [36, 92, 94]); for (let x = 0; x < 64; x += 8) p.rect(x, 73, 1, 23, [36, 92, 94]);
    p.grime(0.3, 4, 143);
  });
  const pane = (name, bg, draw) => tex(name, 64, 44, 'glass', (p) => {
    p.each((x, y) => { const c = bg(x, y); return c && [...c.slice(0, 3), 128]; }); draw(p);
    p.rect(0, 0, 64, 3, [226, 214, 190]).rect(0, 41, 64, 3, [226, 214, 190]).rect(0, 0, 3, 44, [226, 214, 190]).rect(61, 0, 3, 44, [226, 214, 190]).rect(31, 3, 2, 38, [150, 140, 126]);
  });
  const drape = (c) => (x, y) => shade(c, 0.62 + 0.3 * (0.5 + 0.5 * Math.sin(x * 1.1)) + (y / 44) * 0.12);
  // somebody's shadow on the curtain: two eyes on stalks give him away
  const slug = (p, x, s) => { const K = [54, 26, 20]; p.disc(x, 24, 6 * s, K).rect(x - 5 * s, 24, 10 * s, 17, K); for (const d of [-3, 3]) p.line(x + d * s, 20, x + d * 1.6 * s, 10, K).disc(x + d * 1.6 * s, 9, 2, K); };
  pane('snugwinA', drape([255, 176, 84]), () => {});
  pane('snugwinB', drape([255, 158, 92]), (p) => { slug(p, 17, 1); slug(p, 45, 0.9); });
  pane('snugwinC', (x, y) => shade([96, 150, 235], 0.45 + hash2(x >> 3, y >> 3, 4) * 0.5), (p) => slug(p, 46, 1));
  tex('snugwinD', 64, 44, 'glass', (p) => { p.each((x, y) => shade([34, 40, 62], 0.7 + ((x + y) % 23 < 5 ? 0.6 : 0))); p.rect(0, 0, 64, 3, [168, 158, 140]).rect(0, 41, 64, 3, [168, 158, 140]).rect(0, 0, 3, 44, [168, 158, 140]).rect(61, 0, 3, 44, [168, 158, 140]).rect(31, 3, 2, 38, [110, 102, 92]); });
  tex('snugdoor', 40, 80, 'wood', (p) => { p.each((x, y) => shade([52, 132, 136], 0.84 + hash2(x, y >> 3, 9) * 0.16)); p.rect(0, 0, 40, 3, CREAM).rect(0, 0, 3, 80, CREAM).rect(37, 0, 3, 80, CREAM); p.bevel(8, 28, 24, 20, -0.4).bevel(8, 53, 24, 20, -0.4); p.disc(32, 50, 2, [240, 206, 96]); p.grime(0.2, 4, 17); });
  tex('snugdnd', 10, 18, 'soft', (p) => { p.each(() => [226, 60, 80]); p.disc(4.5, 4, 2, [40, 20, 24]); for (let y = 9; y < 16; y += 3) p.rect(2, y, 6, 1, [250, 236, 220]); });
  // the sign on the roof
  tex('snugroof', 256, 72, 'glass', (p) => {
    p.each((x, y) => shade([36, 16, 40], 0.8 + hash2(x >> 2, y >> 2, 3) * 0.3)); for (let i = 0; i < 2; i++) p.rect(2 + i, 2 + i, 252 - 2 * i, 1, [255, 90, 180], 128).rect(2 + i, 69 - i, 252 - 2 * i, 1, [255, 90, 180], 128).rect(2 + i, 2 + i, 1, 68, [255, 90, 180], 128).rect(253 - i, 2 + i, 1, 68, [255, 90, 180], 128);
    p.ctext('SNUG HARBOR', 12, [255, 120, 200], 4, 128); p.ctext('MOTEL. POOL. REGRET.', 48, [120, 236, 255], 2, 128);
  });
  tex('snugvac', 96, 22, 'glass', (p) => { p.each(() => [22, 14, 26]); p.ctext('VACANCY', 5, [255, 80, 60], 2, 128); });
  tex('snugvacoff', 96, 22, 'glass', (p) => { p.each(() => [22, 14, 26]); p.ctext('VACANCY', 5, [84, 34, 34], 2); });
  tex('snugarch', 256, 48, 'wood', (p) => { p.each((x, y) => shade([44, 108, 120], 0.8 + hash2(x >> 4, y, 8) * 0.2)); p.rect(0, 0, 256, 3, CREAM).rect(0, 45, 256, 3, CREAM); p.ctext('WOODY PIER', 9, [255, 240, 200], 3, 128); p.ctext('LONGEST IN THE STATE. ASK ANYONE.', 33, [255, 200, 90], 1, 128); for (let x = 6; x < 256; x += 12) p.disc(x, 5, 1.5, [255, 230, 140], 128).disc(x, 42, 1.5, [255, 230, 140], 128); });
  [[255, 214, 120], [255, 96, 90], [110, 220, 255], [255, 120, 210]].forEach((c, i) => tex('snugbulb' + i, 8, 8, 'glass', (p) => p.each(() => [...c, 128])));
  tex('snugtiki', 128, 28, 'wood', (p) => { paintPlanks(p, [150, 96, 50], 21, 16); p.ctext('THE WET BAR', 5, [255, 230, 130], 2, 128); p.ctext('NO SHIRT. NO SALT.', 20, [250, 240, 220]); });
  tex('snugthatch', 32, 32, 'soft', (p) => p.each((x, y) => shade([190, 150, 76], 0.45 + hash2(x, y >> 3, 12) * 0.5 - (y % 11 < 2 ? 0.2 : 0))));
  tex('snugfrond', 64, 24, 'soft', (p) => p.each((x, y) => { const d = Math.abs(y - 11.5), w = 11 * Math.sin(Math.min(1, (x + 6) / 40) * Math.PI / 2) * (1 - x / 76); return d < 1 ? [96, 140, 70] : d < w && (x + d * 0.8) % 5 < 3.4 ? shade([52, 128, 66], 0.7 + hash2(x >> 1, y, 4) * 0.4) : [0, 0, 0, 0]; }));
  tex('snugtrunk', 32, 32, 'wood', (p) => p.each((x, y) => shade([128, 92, 62], (y % 8 < 2 ? 0.5 : 0.85) + hash2(x >> 1, y, 6) * 0.2)));
  tex('snugpink', 32, 32, 'soft', (p) => p.each((x, y) => shade([250, 104, 160], 0.86 + hash2(x >> 2, y >> 2, 7) * 0.14)));
  tex('snugring', 32, 32, 'soft', (p) => p.each((x, y) => { const dx = x - 15.5, dz = y - 15.5, r = Math.hypot(dx, dz); return r > 15.5 || r < 8 ? [0, 0, 0, 0] : shade((Math.floor((Math.atan2(dz, dx) / TAU + 1.125) * 4) & 1) ? [222, 52, 46] : [244, 238, 226], 0.85 + hash2(x, y, 2) * 0.15); }));
  tex('snugpot', 32, 24, 'wood', (p) => p.each((x, y) => x % 32 < 3 || y < 3 || y > 20 || x > 28 ? shade([150, 104, 62], 0.8 + hash2(x, y, 3) * 0.3) : (x + y) % 5 === 0 || (x - y + 60) % 5 === 0 ? [66, 120, 96] : (x > 9 && x < 22 && y > 13) ? [150, 48, 36] : [26, 22, 24]));
  tex('snugchart', 80, 48, 'soft', (p) => { p.each((x, y) => vnoise(x / 12, y / 12, 9, 31) > 0.55 ? [206, 186, 128] : shade([96, 156, 176], 0.9 + (y % 8 === 0 || x % 8 === 0 ? 0.12 : 0))); p.line(8, 40, 34, 22, [200, 40, 40]).line(34, 22, 70, 9, [200, 40, 40]); p.text('X', 68, 5, [200, 20, 20]); p.text('SAUSAGE', 6, 5, [70, 40, 30]); });
});

{
  const LIT = { A: [1, 0.68, 0.34], B: [1, 0.6, 0.36], C: [0.45, 0.65, 1] };
  Object.assign(TYPES, {
    // the front of a room nobody can enter: a door, a number, a lit window. o.win A to D, o.n the number (1 to 6), o.flip puts the window left
    snugfront(p, o) {
      p.hw = 2.1; p.hd = 0.05; p.h = 2.6; p.mat = 'wood'; p.solid = p.shootable = false; const s = o.flip ? -1 : 1, c = LIT[o.win]; if (c) { const q = 0.7 * s; FX.lamp(p.x + p.fx * 1.2 + p.fz * q, p.y + 1.5, p.z + p.fz * 1.2 - p.fx * q, 5.5, c, 0.85); }
      p.build = (b) => {
        b.box(-1.35 * s - 0.62, 0, 0, -1.35 * s + 0.62, 2.55, 0.05, { front: 'snugdoor', side: 'white', top: 'white' }, { fit: true });
        b.sign(0.75 * s, 1.75, 0, 0, 1, 2, 1.38, 'snugwin' + (o.win || 'D')); b.box(0.75 * s - 1.1, 0.96, 0, 0.75 * s + 1.1, 1.05, 0.16, 'concrete');
        if (o.n) b.sign(-1.35 * s, 2.1, 0.06, 0, 1, 0.4, 0.3, 'room' + o.n); if (o.dnd) b.sign(-1.35 * s + 0.3, 1.0, 0.06, 0, 1, 0.2, 0.36, 'snugdnd');
      };
    },
    // the motel's name on a frame above the roof, for both the car park and the pool. Half of VACANCY's bulbs are tired
    snugroofsign(p, o) {
      p.hw = 5; p.hd = 0.3; p.h = 5; p.mat = 'metal'; p.solid = p.shootable = false; const y = o.up || 1.2; let on = true;
      for (const s of [1, -1]) FX.lamp(p.x + p.fx * 3 * s, p.y + y + 0.6, p.z + p.fz * 3 * s, 12, [1, 0.4, 0.75], 1);
      p.build = (b) => { for (const x of [-4, -1.4, 1.4, 4]) b.box(x - 0.07, 0, -0.07, x + 0.07, y + 0.2, 0.07, 'rust'); b.box(-4.6, y, -0.14, 4.6, y + 2.6, 0.14, 'black'); for (const s of [1, -1]) { b.sign(0, y + 1.3, 0.15 * s, 0, s, 9.1, 2.56, 'snugroof', 0, 0.01); b.sign(0, y - 0.45, 0.15 * s, 0, s, 3, 0.7, on ? 'snugvac' : 'snugvacoff', 0, 0.01); } };
      p.tick = () => { const v = Math.sin(G.time * 2.1) + Math.sin(G.time * 13) * 0.5 > -0.7; if (v !== on) { on = v; p.rebuild(); } };
    },
    // coloured bulbs on a wire from here to `to`, sagging. y and y1 are the heights of the ends
    snugbulbs(p, o) {
      p.solid = p.shootable = false; const [tx, tz] = o.to, y0 = o.y, y1 = o.y1 ?? y0, dx = tx - p.x, dz = tz - p.z, L = Math.hypot(dx, dz), n = Math.round(L / 1.1), at = (k) => [dx * k, (y1 - y0) * k - Math.sin(k * Math.PI) * L * 0.05, dz * k];
      p.r = 0; for (const k of L > 14 ? [0.25, 0.75] : [0.5]) { const q = at(k); FX.lamp(p.x + q[0], y0 + q[1] - 0.6, p.z + q[2], 6, [1, 0.8, 0.55], 0.6); }
      p.build = (b) => { const nx = dz / L * 0.02, nz = dx / L * 0.02; for (let i = 0; i < n; i++) { const a = at(i / n), c = at((i + 1) / n), up = 0.03; for (const s of [1, -1]) { const f = s > 0 ? a : c, g = s > 0 ? c : a; b.quad([f[0], f[1] + up, f[2]], [g[0], g[1] + up, g[2]], g, f, [nx * 50 * s, 0, -nz * 50 * s], [1, 1, 20, 1, 20, 3, 1, 3], 'black'); } if (i) b.box(a[0] - 0.07, a[1] - 0.2, a[2] - 0.07, a[0] + 0.07, a[1] - 0.02, a[2] + 0.07, 'snugbulb' + (i & 3)); } };
    },
    snugpalm(p, o) {
      p.hw = p.hd = 0.3; p.h = o.h || 5; p.mat = 'wood'; p.label = 'ADMIRE'; const H = p.h;
      p.build = (b) => { b.box(-0.6, 0, -0.6, 0.6, 0.35, 0.6, 'snugwall'); b.cyl(0, 0, 0.3, H * 0.5, 0.2, 'snugtrunk', null, 8, 0.16); b.cyl(0, 0, H * 0.5, H, 0.16, 'snugtrunk', null, 8, 0.12);
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, c = Math.cos(a), s = Math.sin(a), w = 0.45, r1 = 1.1, r2 = 2.1, q = (r, y, k) => [c * r - s * w * k, y, s * r + c * w * k]; const y0 = H, y1 = H + 0.35, y2 = H - 0.5 - (i & 1) * 0.3; for (const f of [1, -1]) { b.quad(q(0, y0, f), q(r1, y1, f), q(r1, y1, -f), q(0, y0, -f), [0, 1, 0], [0.1, 0.1, 32, 0.1, 32, 23.9, 0.1, 23.9], 'snugfrond'); b.quad(q(r1, y1, f), q(r2, y2, f), q(r2, y2, -f), q(r1, y1, -f), [0, 1, 0], [32, 0.1, 63.9, 0.1, 63.9, 23.9, 32, 23.9], 'snugfrond'); } } };
      p.use = () => G.say(pick(['PLASTIC. LIKE EVERYTHING ELSE I HAVE LOVED.', 'SOMEBODY WATERS IT ANYWAY.']));
    },
    // an inflatable bird on the water. It takes being shot personally
    snugflamingo(p) {
      p.hw = 0.8; p.hd = 0.8; p.h = 1.7; p.mat = 'soft'; p.solid = false; p.hp = 30; p.label = 'BOOP'; const y = p.y;
      p.build = (b) => { b.cyl(0, 0, 0.05, 0.3, 0.75, 'snugpink', null, 12, 0.9); b.cyl(0, 0, 0.3, 0.55, 0.9, 'snugpink', 'snugpink', 12, 0.7); b.cyl(0, 0.6, 0.45, 1.35, 0.14, 'snugpink', null, 8, 0.11); b.ball(0, 1.45, 0.7, 0.2, 0.18, 0.26, 'snugpink'); b.box(-0.06, 1.32, 0.9, 0.06, 1.44, 1.12, 'black'); for (const s of [-1, 1]) b.box(s * 0.19 - 0.02, 1.48, 0.74, s * 0.19 + 0.02, 1.54, 0.8, 'black'); };
      p.tick = () => { if (p.mesh) { p.mesh.position.y = y + Math.sin(G.time * 1.4) * 0.05; p.mesh.rotation.y = G.time * 0.13; } };
      p.use = () => { Snd.play('quack', p, 0.6); G.say('ONE LEG. NO COMPLAINTS. MODEL GUEST.'); }; p.onDestroy = () => { Snd.play('gas', p); FX.burst('fx_chip', 12, p.x, p.y + 0.6, p.z, 4, { sec: p.sec }); G.say('IT DIED AS IT LIVED. FULL OF HOT AIR.'); };
    },
    // a thatched roof on four posts over whatever counter stands below
    snugtikiroof(p, o) {
      p.hw = o.w || 2.4; p.hd = o.d || 1.6; p.h = 3.6; p.solid = p.shootable = false; const w = p.hw, d = p.hd; FX.lamp(p.x, p.y + 2, p.z, 6, [1, 0.75, 0.4], 0.9);
      p.build = (b) => { for (const x of [-w, w]) for (const z of [-d, d]) b.box(x - 0.09, 0, z - 0.09, x + 0.09, 2.4, z + 0.09, 'snugtrunk'); for (let i = 0; i < 4; i++) { const k = 1 - i * 0.24; b.box(-(w + 0.5) * k, 2.3 + i * 0.3, -(d + 0.5) * k, (w + 0.5) * k, 2.62 + i * 0.3, (d + 0.5) * k, 'snugthatch'); } for (const s of [1, -1]) { b.box(-1.65, 1.68, Math.min(d * s, (d + 0.08) * s), 1.65, 2.42, Math.max(d * s, (d + 0.08) * s), 'snugtrunk'); b.sign(0, 2.05, (d + 0.08) * s, 0, s, 3.2, 0.7, 'snugtiki'); } };
    },
    // a striped changing tent: too tall to see over, too thin to trust
    snugcabana(p) { p.shelter = true; p.hw = 0.9; p.hd = 0.9; p.h = 2.3; p.mat = 'soft'; p.hp = 260; p.pen = true; p.label = 'KNOCK'; p.build = (b) => { b.box(-0.9, 0, -0.9, 0.9, 2.1, 0.9, 'awning'); b.sign(0, 0.95, 0.9, 0, 1, 0.8, 1.9, 'curtain'); b.cyl(0, 0, 2.1, 2.9, 1.4, 'awning', null, 4, 0.05, { wrap: 4 }); }; p.use = () => { Snd.play('wood', p); G.say(pick(['"OCCUPIED!" BY WHOM. BY HOW MANY.', 'I WILL CHANGE WHEN I AM READY. SO SAID MY WIFE.'])); }; },
    snugring(p) { p.hw = 0.4; p.hd = 0.06; p.h = 0.8; p.solid = false; p.mat = 'soft'; p.build = (b) => { b.sign(0, 0.4, 0, 0, 1, 0.8, 0.8, 'snugring'); }; },
    // lobster pots, stacked: cover you can partly see through and wholly shoot through
    snugpots(p, o) { const n = o.n || 2; p.hw = 1; p.hd = 0.4; p.h = 0.55 * n; p.hp = 90; p.pen = true; p.shelter = true; p.label = 'INSPECT CATCH'; p.build = (b) => { for (let j = 0; j < n; j++) for (let i = 0; i < 2 - (j > 1 ? 1 : 0); i++) b.box(-0.98 + i + (j > 1 ? 0.5 : 0), j * 0.55, -0.4, -0.02 + i + (j > 1 ? 0.5 : 0), j * 0.55 + 0.53, 0.4, 'snugpot', { fit: true }); }; p.use = () => G.say(pick(['LOBSTERS. THEY MATE FOR LIFE. SHOW-OFFS.', 'EVICTED TENANTS. I KNOW THAT LOOK.'])); },
    // the way on to the pier: two posts and a board of bulbs. It spans `w` metres
    snugarch(p, o) { p.hw = o.w / 2; p.hd = 0.3; p.h = 6; p.solid = p.shootable = false; const w = p.hw; for (const s of [-1, 1]) FX.lamp(p.x + p.fx * s * 1.6, p.y + 3.6, p.z + p.fz * s * 1.6, 8, [1, 0.85, 0.5], 0.9); p.build = (b) => { for (const x of [-w, w]) { b.box(x - 0.18, 0, -0.18, x + 0.18, 4, 0.18, 'darkwood'); b.box(x - 0.26, 0, -0.26, x + 0.26, 0.6, 0.26, 'concrete'); } b.box(-w - 0.4, 3.7, -0.12, w + 0.4, 3.7 + (w * 2 + 0.8) * 0.1875, 0.12, { all: 'darkwood', front: 'snugarch', back: 'snugarch' }, { fit: true }); }; },
    // a coin telescope on a stand
    snugscope(p) { p.hw = p.hd = 0.25; p.h = 1.5; p.mat = 'metal'; p.label = 'LOOK, 25C'; p.build = (b) => { b.cyl(0, 0, 0, 0.1, 0.25, 'black', 'black', 8); b.cyl(0, 0, 0.1, 1.1, 0.07, 'steel', null, 6); b.box(-0.16, 1.1, -0.35, 0.16, 1.42, 0.35, 'steel'); b.box(-0.1, 1.18, 0.35, 0.1, 1.36, 0.5, 'black'); }; p.use = () => { Snd.play('coin', p); G.say(pick(['A LIGHTHOUSE. A BOAT. FORTY SLUGS. LOVELY.', 'I CAN SEE MY HOUSE. IT IS ON FIRE.', 'SOMEBODY ON THAT BALCONY IS WAVING. WITH A RIFLE.'])); }; },
    // a quayside crane with a net of salt cod up on the hook, swinging `reach` metres out along its facing. Shoot the net
    snugcrane(p, o) {
      p.hw = p.hd = 0.8; p.h = 8; p.mat = 'metal'; const R0 = o.reach || 5, nx = p.x + p.fx * R0, nz = p.z + p.fz * R0, sec = G.world.find(nx, nz) || p.sec, fl = G.world.fl(sec, nx, nz); FX.lamp(nx, fl + 3.4, nz, 7, [1, 0.8, 0.5], 1);
      p.build = (b) => { b.box(-0.8, 0, -0.8, 0.8, 0.6, 0.8, 'hazard'); for (const x of [-0.5, 0.4]) for (const z of [-0.5, 0.4]) b.box(x, 0.6, z, x + 0.1, 7, z + 0.1, 'redpaint'); for (let y = 1.4; y < 7; y += 1.1) b.box(-0.5, y, -0.5, 0.5, y + 0.08, 0.5, 'redpaint', { skip: 'top bottom' }); b.box(-0.7, 6.9, -1.8, 0.7, 7.7, 0.9, 'rust'); b.box(-0.18, 7.1, 0.9, 0.18, 7.4, R0 + 0.4, 'redpaint'); b.box(-0.6, 7, -2.6, 0.6, 7.6, -1.8, 'concrete'); };
      prop('snugload', nx, nz, { y: fl + 3.6, top: p.y + 7.1, fl });
    },
    snugload(p, o) {
      p.hw = p.hd = 0.75; p.h = 1.4; p.mat = 'soft'; p.solid = false; p.hp = 14; p.toy = true; const rope = o.top - p.y;
      p.build = (b) => { if (p.empty) { b.cyl(0, 0, o.fl - p.y, o.fl - p.y + 0.35, 1.3, 'frost', 'frost', 9, 0.4); } else { b.cyl(0, 0, 0, 0.5, 0.35, 'snugpot', 'black', 9, 0.8, { wrap: 3 }); b.cyl(0, 0, 0.5, 1, 0.8, 'snugpot', 'frost', 9, 0.6, { wrap: 3 }); b.cyl(0, 0, 1, 1.6, 0.5, 'snugpot', null, 6, 0.05); } b.box(-0.03, 1.5, -0.03, 0.03, rope, 0.03, 'black'); };
      p.destroy = () => { if (p.empty) return; p.empty = true; p.hp = Infinity; p.shootable = false; p.rebuild(); Snd.play('clang', p); FX.after(0.3, () => { saltDump(p.x, p.z, p.sec, 3, 300); Snd.play('crash', p, 1.2); G.quake(0.5); }); if (!G.flags.snugload) { G.flags.snugload = true; G.say('CATCH OF THE DAY.'); } };
    },
    // a boat's mast: two booms, a lamp at the top, wires down to the rails
    snugmast(p, o) { p.hw = p.hd = 0.22; p.h = o.h || 9; p.mat = 'wood'; const H = p.h; FX.lamp(p.x, p.y + 3.4, p.z, 7, [1, 0.85, 0.6], 0.8); p.build = (b) => { b.cyl(0, 0, 0, H, 0.2, 'white', null, 8, 0.1); b.box(-2.6, H * 0.62, -0.06, 2.6, H * 0.62 + 0.12, 0.06, 'planks'); b.box(-0.18, H, -0.18, 0.18, H + 0.35, 0.18, 'neonstrip'); b.box(-0.5, H * 0.78, -0.5, 0.5, H * 0.78 + 0.7, 0.5, 'darkwood', { skip: 'top' }); b.sign(0.9, H * 0.92, 0, 0, 1, 1.4, 0.8, 'redpaint'); b.sign(0.9, H * 0.92, 0, 0, -1, 1.4, 0.8, 'redpaint'); }; },
  });
}
