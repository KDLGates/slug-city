'use strict';
// ================================================================
// Landmarks and set pieces: the thing in each level that a player tells
// a friend about. A prop with topple() can be brought down by the story.
// ================================================================
// a load of salt landing at (x, z): white cloud, and any slug under it is cooked. The bosses are only stunned
const saltDump = (x, z, sec, rad, dmg) => {
  const y = G.world.fl(sec, x, z);
  for (let i = 0; i < rad * 16; i++) { const a = rnd(TAU), d = rnd(rad); FX.part({ tex: 'fx_dust', x: x + Math.cos(a) * d, y: y + rnd(0.2, 3), z: z + Math.sin(a) * d, vx: Math.cos(a) * 2, vz: Math.sin(a) * 2, vy: rnd(0, 3), g: 7, life: rnd(0.8, 2), size: rnd(0.2, 0.7), sec }); }
  for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - x, e.z - z) < rad + e.r) {
    e.hurt(e.T.boss ? 260 : dmg, { blast: true, src: 'player', dx: 0, dz: 0 });
    if (e.T.boss && !e.dead && e.phase !== 'intro') { e.phase = 'stun'; e.pt = 4; e.taken = 0; G.flash('SALTED! HIT HIM NOW', 'good'); }
  }
  G.noise(x, z, 18);
};

Object.assign(TYPES, {
  // the giant shaker on the roof of the Salt Lick. topple() tips it north over the edge into the yard, o.drop metres down
  shaker(p, o) {
    p.hw = p.hd = 1.7; p.h = 11; p.mat = 'metal'; p.label = 'ADMIRE'; const L = [FX.lamp(p.x, p.y + 5, p.z + 3.4, 13, [1, 0.45, 0.8], 1), FX.lamp(p.x, p.y + 5, p.z - 3.4, 13, [0.55, 0.85, 1], 1)];
    p.build = (b) => {
      if (!p.down) for (const [x, z] of [[-1.35, -1.35], [1.15, -1.35], [-1.35, 1.15], [1.15, 1.15]]) b.box(x, 0, z, x + 0.2, 1.3, z + 0.2, 'rust');
      b.cyl(0, 0, 1.2, 1.5, 1.7, 'chrome', 'chrome', 12); b.cyl(0, 0, 1.5, 8.4, 1.3, 'saltjar', null, 12, 1.62, { wrap: 4 });
      b.cyl(0, 0, 8.4, 10.2, 1.7, 'shakercap', null, 12, 1.5, { wrap: 4 }); b.cyl(0, 0, 10.2, 11, 1.5, 'shakercap', 'shakertop', 12, 0.9, { wrap: 4 });
      for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.sign(nx * 1.78, 5, nz * 1.78, nx, nz, 1.75, 5.6, 'signshaker', 0, 0.01);
    };
    p.use = () => G.say(pick(['ELEVEN METRES. SHE TOLD ME SIZE DOES NOT MATTER.', 'IF THAT EVER TIPS, I WANT TO BE WATCHING.']));
    p.topple = () => { if (p.fallT === undefined && !p.down) { p.fallT = 0; p.label = null; Snd.play('lift', p, 1.6); Snd.play('crash', p, 1.2); G.player.shake += 0.5; } };
    const x0 = p.x, y0 = p.y, z0 = p.z, drop = o.drop || 4.5, edge = z0 - 1.7;
    p.tick = (dt) => {
      if (p.fallT === undefined || p.down) return;
      p.fallT += dt / 1.5; const a = Math.min(1, p.fallT) ** 2.2 * (Math.PI / 2), k = clamp((p.fallT - 1) * 3, 0, 1) ** 2;
      if (p.mesh) { p.mesh.rotation.set(-a, 0, 0); p.mesh.position.set(x0, y0 + 1.7 * Math.sin(a) - drop * k, edge + 1.7 * Math.cos(a) - k); }
      if (Math.random() < dt * 30) FX.part({ tex: 'fx_dust', x: x0 + rnd(-1, 1), y: y0 + 9 * Math.cos(a), z: edge - 9 * Math.sin(a), vy: -1, g: 9, life: 1.5, size: 0.35, sec: p.sec });
      if (p.fallT < 1.34) return;
      // down: a wall of its own across the yard, and salt everywhere
      p.down = true; const N = edge - 1; p.z = N - 5.5; p.y = y0 - drop; p.hw = 1.7; p.hd = 5.5; p.h = 3.3; p.sec = G.world.find(p.x, p.z) || p.sec;
      p.place = () => { if (p.mesh) { p.mesh.position.set(x0, p.y + 1.65, N + 1.2); p.mesh.rotation.set(-Math.PI / 2, 0, 0); } };
      p.bounds(); p.rebuild(); for (const l of L) { l.y = p.y + 2.6; l.z += -9; }
      const u = G.player; if (u.x > p.x0 - 0.4 && u.x < p.x1 + 0.4 && u.z > p.z0 - 0.4 && u.z < p.z1 + 0.4 && u.y < p.y1) { u.x = p.x1 + 0.8; u.sec = G.world.find(u.x, u.z, u.sec) || u.sec; }
      for (const dz of [0, 3, 6, 9, 11]) saltDump(p.x, N - dz, p.sec, 3.4, 400);
      for (let i = 0; i < 30; i++) FX.smoke(p.x + rnd(-4, 4), p.y + rnd(3), rnd(p.z0, p.z1), p.sec, rnd(1, 2), rnd(1.5, 3.4), 'fx_dust');
      Snd.play('bigboom', p, 1.2); Snd.play('glass', p, 1.4); G.quake(1.4); G.navDirty(p.x0 - 1, p.z0 - 1, p.x1 + 1, p.z1 + 1); if (o.act) o.act();
    };
  },
  // a winch holding a guy wire: work it once
  winch(p, o) {
    p.hw = 0.5; p.hd = 0.4; p.h = 1.05; p.mat = 'metal'; p.label = o.label || 'RELEASE CABLE'; const L = FX.lamp(p.x, p.y + 1.5, p.z, 4, [1, 0.3, 0.2], 1);
    p.build = (b) => { b.box(-0.5, 0, -0.4, 0.5, 0.35, 0.4, 'hazard'); b.cyl(0, 0, 0.35, 0.9, 0.3, p.done ? 'black' : 'rust', 'chrome', 9); b.box(-0.45, 0.85, -0.05, 0.45, 0.95, 0.05, 'redpaint'); b.box(0.35, 0.85, -0.05, 0.45, 1.05, 0.05, 'redpaint'); };
    p.use = () => { if (p.done) return; p.done = true; p.label = null; L.c = [0.3, 1, 0.4]; p.rebuild(); Snd.play('clang', p, 1.3); Snd.play('lift', p); G.player.shake += 0.2; o.act(p); };
  },
  // a bus: too tall to shoot over, too long to ignore
  bus(p) {
    p.hw = 4.5; p.hd = 1.25; p.h = 3; p.mat = 'metal'; FX.lamp(p.x, p.y + 2, p.z + (p.r & 1 ? 0 : 1.9), 6, [1, 0.85, 0.5], 0.8); FX.lamp(p.x, p.y + 2, p.z - (p.r & 1 ? 0 : 1.9), 6, [1, 0.85, 0.5], 0.8);
    p.build = (b) => { b.box(-4.5, 0.3, -1.25, 4.5, 3, 1.25, { front: 'busside', back: 'busside', left: 'busend', right: 'busend', top: 'gold', bottom: 'black' }, { fit: true }); for (const x of [-3.2, 2.4]) for (const z of [-1.2, 0.95]) b.box(x, 0, z, x + 0.9, 0.8, z + 0.25, 'black'); };
    p.label = 'CHECK TIMETABLE'; p.use = () => G.say(pick(['LAST BUS LEFT AN HOUR AGO. IT DID NOT GET FAR.', 'NOT IN SERVICE. WE HAVE THAT IN COMMON.']));
  },
  // a salt hopper on a rope. One shot drops the lot on whatever stands below it
  hopper(p) {
    p.hw = p.hd = 0.8; p.h = 1.7; p.mat = 'metal'; p.solid = false; p.hp = 12; const top = p.sec.c, fl = G.world.fl(p.sec, p.x, p.z), L = FX.lamp(p.x, fl + 2.4, p.z, 5, [0.85, 0.92, 1], 0.9);
    p.build = (b) => { b.cyl(0, 0, 0.5, 1.7, 0.8, 'cratemetal', p.empty ? 'black' : 'saltpile', 8, 0.95, { wrap: 4 }); b.cyl(0, 0, 0, 0.5, 0.3, 'hazard', 'black', 8, 0.8, { wrap: 2 }); b.box(-0.03, 1.7, -0.03, 0.03, top - p.y, 0.03, 'chrome'); if (p.empty) b.cyl(0, 0, fl - p.y, fl - p.y + 0.3, 1.5, 'saltpile', 'saltpile', 9, 0.3); else b.cyl(0, 0, fl - p.y, fl - p.y + 0.06, 0.6, 'saltpile', 'saltpile', 8, 0.4); };
    p.destroy = () => { if (p.empty) return; p.empty = true; p.hp = Infinity; p.shootable = false; L.k = 0.3; p.rebuild(); Snd.play('clang', p); Snd.play('gas', p, 1.2); FX.after(0.25, () => { saltDump(p.x, p.z, p.sec, 3, 300); Snd.play('crash', p); }); if (!G.flags.hopper) { G.flags.hopper = true; G.say('SEASON TO TASTE.'); } };
  },
  // ---- a floor above the floor: walked on, walked under, stood on by anybody (Nav keeps a second storey for these)
  deck(p, o) { p.hw = o.w / 2; p.hd = o.d / 2; p.h = o.thick; p.mat = o.mat || 'metal'; p.deck = true; p.build = (b) => b.box(-p.hw, 0, -p.hd, p.hw, p.h, p.hd, { top: o.t || 'metalfloor', side: o.edge || 'metal', bottom: o.under || 'ceildark' }); },
  rail(p, o) { // 'pipe' can be shot through, 'panel' (with a texture) is cover
    p.hw = o.w / 2; p.hd = 0.05; p.h = o.h || 1; p.mat = o.t ? 'wood' : 'metal'; if (!o.t) { p.shootable = false; p.seeThru = true; }
    p.build = (b) => { if (o.t) { b.box(-p.hw, 0, -0.05, p.hw, p.h, 0.05, o.t); return; } const n = Math.max(1, Math.round(p.hw * 2 / 1.4)); for (let i = 0; i <= n; i++) { const x = lerp(-p.hw + 0.03, p.hw - 0.03, i / n); b.box(x - 0.03, 0, -0.03, x + 0.03, p.h, 0.03, 'black'); } for (const y of [p.h * 0.5, p.h - 0.06]) b.box(-p.hw, y, -0.035, p.hw, y + 0.06, 0.035, o.pipe || 'chrome'); };
  },
  leg(p, o) { p.hw = p.hd = 0.12; p.h = o.h; p.mat = 'metal'; p.build = (b) => { b.box(-0.12, 0, -0.12, 0.12, p.h, 0.12, o.t || 'metal'); b.box(-0.2, 0, -0.2, 0.2, 0.08, 0.2, 'black'); }; },
  // ---- the great duck, in parts that stand on a floating floor (float: true in the map)
  duckhead(p) {
    p.hw = 1.9; p.hd = 2; p.h = 4.2; p.mat = 'soft'; p.label = 'BOOP'; const L = FX.lamp(p.x, p.y + 2.6, p.z - 2.6, 9, [1, 0.85, 0.35], 0.9), squeak = () => { if (G.time > (p.next || 0)) { p.next = G.time + 0.25; Snd.play('quack', p, 1.2); } return false; };
    p.build = (b) => {
      const line = [[0, 1.35], [0.5, 1.66], [1.1, 1.85], [1.8, 1.9], [2.5, 1.82], [3.1, 1.63], [3.6, 1.32], [3.95, 0.92], [4.2, 0.12]];
      for (let i = 1; i < line.length; i++) b.cyl(0, 0, line[i - 1][0], line[i][0], line[i - 1][1], 'duck', i === line.length - 1 ? 'duck' : null, 22, line[i][1], { wrap: 5 });
      b.ball(0, 1.68, -1.95, 0.88, 0.2, 1.05, 'duckbill', { seg: 16 }); b.ball(0, 1.36, -1.8, 0.68, 0.17, 0.85, 'duckbill', { seg: 16 });
      for (const s of [-1, 1]) b.dome(s * 1.02, 2.62, -1.3, s * 0.62, 0.12, -0.78, 0.46, 'duckeye', { deep: 0.3 });
    };
    p.onHit = squeak; p.use = () => { squeak(); G.say(pick(['HELLO, HANDSOME.', 'SIX METRES OF RUBBER. NOBODY ASK.', 'WHO IS A BIG DUCK?'])); }; p.tick = () => { L.y = p.y + 2.6; };
  },
  ducktail(p) { p.hw = 1.3; p.hd = 0.6; p.h = 1.7; p.mat = 'soft'; p.build = (b) => { b.ball(0, 0.35, 0, 1.3, 0.6, 0.6, 'duck'); b.ball(0, 0.9, 0.15, 0.85, 0.5, 0.45, 'duck'); b.ball(0, 1.35, 0.33, 0.42, 0.36, 0.27, 'duck'); }; p.onHit = () => { Snd.play('quack', p); return false; }; },
  duckwing(p, o) { p.hw = o.w || 1.1; p.hd = 0.32; p.h = 1.15; p.mat = 'soft'; p.build = (b) => { b.ball(0, 0.5, 0, p.hw, 0.65, 0.32, 'duck'); b.ball(p.hw * 0.25, 0.72, 0, p.hw * 0.7, 0.42, 0.26, 'duck'); }; p.onHit = () => { if (Math.random() < 0.4) Snd.play('quack', p, 0.7); return false; }; },
  // a tiled mouth in the wall that pours while the floor o.lift is rising
  spout(p, o) {
    p.hw = 0.7; p.hd = 0.35; p.h = 0.9; p.solid = false; p.mat = 'stone'; let on = false, t = 0;
    p.build = (b) => { b.box(-0.7, 0, -0.35, 0.7, 0.9, 0.1, 'bathtile'); b.box(-0.45, 0.15, 0.1, 0.45, 0.6, 0.3, 'gold'); if (on) { b.box(-0.35, 0.2, 0.3, 0.35, 0.35, 1.1, 'water'); b.box(-0.35, -p.y - 2.4, 0.9, 0.35, 0.3, 1.1, 'water'); } };
    p.tick = (dt) => { const l = G.lifts.find((q) => q.sec.id === o.lift), now = !!(l && l.moving); if (now !== on) { on = now; p.rebuild(); } if (on && (t -= dt) < 0) { t = 0.7; Snd.play('water', p, 0.8); } };
  },
  // ---- the harbour light. The beam goes round; with o.v it slides past once the boat has sailed (flag 'sail')
  lighthouse(p, o) {
    p.hw = p.hd = 2.1; p.h = 25; p.mat = 'stone'; p.label = 'ADMIRE'; const L = FX.lamp(p.x, p.y + 22.1, p.z, 36, [1, 0.94, 0.7], 1.1), D = FX.lamp(p.x, p.y + 2.4, p.z + 3, 7, [1, 0.8, 0.5], 0.9);
    p.build = (b) => {
      b.cyl(0, 0, 0, 1, 2.4, 'concrete', 'concrete', 14, 2.3, { wrap: 4 }); b.cyl(0, 0, 1, 20.6, 2.1, 'lighthouse', null, 14, 1.35, { wrap: 3 }); b.cyl(0, 0, 20.6, 21, 2, 'metal', 'metalfloor', 14, 2, { wrap: 4 });
      b.cyl(0, 0, 21, 23.2, 0.95, 'neonstrip', null, 10, 0.9, { wrap: 2 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.box(Math.cos(a) * 1.15 - 0.05, 21, Math.sin(a) * 1.15 - 0.05, Math.cos(a) * 1.15 + 0.05, 23.2, Math.sin(a) * 1.15 + 0.05, 'black'); }
      b.cyl(0, 0, 23.2, 25, 1.7, 'redpaint', 'redpaint', 12, 0.2, { wrap: 2 }); b.sign(0, 2.6, 2.18, 0, 1, 2.4, 0.8, 'signlight');
    };
    p.use = () => G.say(pick(['EIGHTY FEET AND NEVER BLINKS.', 'IT GOES ROUND ALL NIGHT. SHOW-OFF.']));
    p.tick = (dt) => {
      if (!p.glass) { const b = new GeoB(p.sec.idx); for (const s of [1, -1]) { b.sign(s * 11.5, 0, 0.02, 0, 1, 21, 2.6, s > 0 ? 'beam' : 'beam2', 0, 0); b.sign(s * 11.5, 0, -0.02, 0, -1, 21, 2.6, s > 0 ? 'beam2' : 'beam', 0, 0); } p.glass = b.mesh(); R.scene.add(p.glass); }
      if (o.v && G.flags.sail) { p.x = Math.max(o.stop, p.x + o.v * dt); p.bounds(); if (p.mesh) p.mesh.position.x = p.x; D.x = p.x; }
      if (o.v || o.quay) { const on = !!o.v === !!G.flags.sail; p.glass.visible = on; if (p.mesh) p.mesh.visible = on; D.k = on ? 0.9 : 0; L.k = on ? 1.1 : 0; }
      const a = G.time * 0.7; p.glass.position.set(p.x, p.y + 22.1, p.z); p.glass.rotation.y = a; L.x = p.x + Math.cos(a) * 11; L.y = p.y + 22.1; L.z = p.z - Math.sin(a) * 11;
    };
  },
  // a sign on a tall pole, lit on both sides: for places too low-built to hang one on
  polesign(p, o) { p.hw = p.hd = 0.2; p.h = 5; p.mat = 'metal'; const w = o.w || 4, h = o.h || 1.5, y0 = o.up || 3.2, L = FX.lamp(p.x, p.y + y0, p.z, o.lr || 8, o.c || [1, 0.8, 0.6], 1.1); p.build = (b) => { b.box(-0.12, 0, -0.12, 0.12, y0, 0.12, 'rust'); b.box(-w / 2 - 0.08, y0 - 0.08, -0.12, w / 2 + 0.08, y0 + h + 0.08, 0.12, 'black'); b.sign(0, y0 + h / 2, 0.13, 0, 1, w, h, o.t, 0, 0.01); b.sign(0, y0 + h / 2, -0.13, 0, -1, w, h, o.t, 0, 0.01); }; },
  // a buoy on the water. Under way it goes by and comes round again
  buoy(p, o) { p.hw = p.hd = 0.5; p.h = 2; p.mat = 'metal'; p.solid = false; const L = FX.lamp(p.x, p.y + 2.2, p.z, 5, [1, 0.3, 0.2], 1), y = p.y; p.build = (b) => { b.cyl(0, 0, -0.3, 0.6, 0.8, 'redpaint', 'rust', 9, 0.7); b.cyl(0, 0, 0.6, 1.8, 0.4, 'rust', null, 6, 0.1); b.box(-0.12, 1.8, -0.12, 0.12, 2, 0.12, 'neonstrip'); }; p.tick = (dt) => { if (G.flags.sail) { p.x += (o.v || -5) * dt; if (p.x < o.from) p.x = o.to; p.bounds(); } if (p.mesh) p.mesh.position.set(p.x, y + Math.sin(G.time * 1.3 + p.z) * 0.15, p.z); L.x = p.x; L.k = Math.sin(G.time * 4 + p.z) > 0.2 ? 1 : 0.1; }; },
  // the wheel and throttle of a boat: one go
  helm(p, o) { p.hw = 0.5; p.hd = 0.35; p.h = 1.3; p.mat = 'wood'; p.label = o.label || 'CAST OFF'; p.build = (b) => { b.box(-0.35, 0, -0.25, 0.35, 0.95, 0.25, 'darkwood'); b.box(-0.45, 0.95, -0.35, 0.45, 1.05, 0.35, 'planks'); b.cyl(0, -0.3, 0.75, 0.8, 0.1, 'gold', 'gold', 8); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; b.box(-0.5 * Math.cos(a) - 0.04, 1.02 - 0.45 * Math.sin(a), 0.36, 0.5 * Math.cos(a) + 0.04, 1.1 + 0.45 * Math.sin(a), 0.42, 'planks'); } }; p.use = () => { if (p.done) return; p.done = true; p.label = null; Snd.play('horn', p, 1.6); o.act(p); }; },
  // ---- Big Richard's
  // the sign over the works: a foot long the length of a bus, turning on a pole. topple() lays it out to the south
  bigdog(p, o) {
    p.hw = p.hd = 1.3; p.h = 15; p.mat = 'metal'; p.label = 'ADMIRE'; const x0 = p.x, y0 = p.y, z0 = p.z, H = 15.4, L = FX.lamp(x0, y0 + 5, z0 + 3, 13, [1, 0.6, 0.3], 1);
    p.build = (b) => { if (p.down) return; b.cyl(0, 0, 0, 1.2, 1.5, 'concrete', 'concrete', 10, 1.4, { wrap: 3 }); b.cyl(0, 0, 1.2, 14.6, 0.55, 'hazard', null, 9, 0.4, { wrap: 2 }); for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b.sign(nx * 0.75, 6.4, nz * 0.75, nx, nz, 4.6, 2, 'signrich', 0, 0.01); };
    p.use = () => G.say(pick(['FIFTY FEET OF PORK ON A STICK. HE OWNS NO MIRRORS.', 'IT TURNS. OF COURSE IT TURNS.', 'HE CALLS IT A FOOT LONG. THAT IS SOME FOOT.']));
    p.topple = () => { if (p.fallT === undefined) { p.fallT = 0; p.label = null; Snd.play('lift', p, 1.6); Snd.play('crash', p, 1.4); G.player.shake += 0.6; } };
    p.tick = (dt) => {
      if (!p.dog) {
        const b = new GeoB(p.sec.idx), m = new THREE.Group(), roll = (x, z, l, r, t) => { b.cyl(x, z, -l, l, r, t, null, 10, r, { wrap: 2 }); b.cyl(x, z, l, l + r * 0.8, r, t, t, 10, r * 0.4, { wrap: 2 }); b.cyl(x, z, -l - r * 0.8, -l, r * 0.4, t, null, 10, r, { wrap: 2 }); b.cyl(x, z, -l - r * 0.8 - 0.02, -l - r * 0.8, r * 0.4, t, t, 10); };
        roll(0.75, 0, 7.6, 1.25, 'dogskin'); roll(-0.5, 1.2, 5.4, 0.95, 'dogbun'); roll(-0.5, -1.2, 5.4, 0.95, 'dogbun'); for (let i = 0; i < 16; i++) b.box(1.9, -6.4 + i * 0.8, i & 1 ? -0.1 : -0.7, 2.12, -5.5 + i * 0.8, i & 1 ? 0.7 : 0.1, 'dogmustard');
        const q = b.mesh(); q.rotation.z = Math.PI / 2; m.add(q); p.dog = m; R.scene.add(m);
      }
      if (p.down) return; const d = p.dog;
      if (p.fallT === undefined) { d.position.set(x0, y0 + H, z0); d.rotation.set(0, G.time * 0.5, 0); return; }
      p.fallT += dt / 1.7; const a = Math.min(1, p.fallT) ** 2.4 * (Math.PI / 2 - 0.1); if (p.mesh) { p.mesh.rotation.set(a, 0, 0); p.mesh.position.set(x0, y0, z0); }
      d.rotation.set(a, d.rotation.y - angDiff(d.rotation.y, 0) * Math.min(1, dt * 4), 0); d.position.set(x0, y0 + H * Math.cos(a), z0 + H * Math.sin(a));
      if (p.fallT < 1) return;
      // down: it lies where it fell, and the pole is somebody else's problem
      p.down = true; p.x = x0; p.z = z0 + H; p.hw = 7.4; p.hd = 1.7; p.h = 2; p.sec = G.world.find(p.x, p.z) || p.sec; p.y = G.world.fl(p.sec, p.x, p.z); p.bounds(); p.rebuild(); d.rotation.set(0, 0, 0); d.position.set(p.x, p.y + 1.1, p.z); L.z = p.z - 2.6; L.y = p.y + 2;
      const u = G.player; if (u.x > p.x0 - 0.4 && u.x < p.x1 + 0.4 && u.z > p.z0 - 0.4 && u.z < p.z1 + 0.4) { u.z = p.z0 - 0.8; u.sec = G.world.find(u.x, u.z, u.sec) || u.sec; }
      for (let i = 0; i < 40; i++) FX.smoke(rnd(p.x0, p.x1), p.y + rnd(2), p.z + rnd(-3, 3), p.sec, rnd(1, 2), rnd(1.5, 3.4), 'fx_dust'); for (let i = 0; i < 26; i++) Gore.chunk(pick(['fx_gut', 'fx_rib']), rnd(p.x0, p.x1), p.y + 1.5, p.z, p.sec, 0, -0.4, 7);
      Snd.play('bigboom', p, 1.4); Snd.play('squish', p, 2); G.quake(1.6); if (o.dawn) { G.flags.dawn = true; for (const q of G.world.sectors) if (q.sky && !q.hot) q.lightBase = q.lightBase.map((v, i) => v * [2, 1.55, 1.25][i]); } if (o.act) o.act(p); G.navDirty(p.x0 - 1, p.z0 - 1, p.x1 + 1, p.z1 + 1);
    };
  },
  // the machine that fills the casing: its ram works while the flag is up
  stuffer(p, o) {
    p.hw = p.hd = 1.5; p.h = 4.4; p.mat = 'metal'; p.label = 'READ LABEL'; FX.lamp(p.x + p.fx * 2.4, p.y + 2.6, p.z + p.fz * 2.4, 6, [1, 0.45, 0.25], 1);
    p.build = (b) => { b.box(-1.5, 0, -1.5, 1.5, 0.5, 1.5, 'hazard'); b.cyl(0, 0, 0.5, 2, 1.1, 'steel', null, 12, 1.4, { wrap: 3 }); b.cyl(0, 0, 2, 3.6, 1.4, 'steel', 'sausage', 12, 1.5, { wrap: 3 }); b.sign(0, 1.6, 1.46, 0, 1, 2.4, 0.8, 'signstuffer', 0, 0.02); };
    p.use = () => G.say('"DO NOT OVERFILL." WORDS HE NEVER LIVED BY.');
    p.tick = () => { if (!p.ram) { const b = new GeoB(p.sec.idx); b.cyl(0, 0, 0, 0.3, 1.2, 'black', 'metal', 12, 1.2, { wrap: 2 }); b.cyl(0, 0, 0.3, 3, 0.35, 'chrome', 'chrome', 8); p.ram = b.mesh(); R.scene.add(p.ram); } p.ram.position.set(p.x, p.y + 3.4 + (G.flags[o.flag] && !G.flags.burst ? Math.abs(Math.sin(G.time * 2.2)) * 0.9 : 0.7), p.z); };
  },
  // a sausage skin lying north to south, filling for `secs` once the flag is up. topple() is the end of it
  casing(p, o) {
    const len = o.len || 10, y0 = p.y; p.hw = 1; p.hd = len / 2; p.h = 2; p.mat = 'soft'; p.label = 'POKE IT'; const L = FX.lamp(p.x + 2.6, p.y + 2, p.z, 9, [1, 0.5, 0.45], 0.8); let was = 0;
    p.build = (b) => { const h = len / 2; b.cyl(0, 0, -h + 1, h - 1, 1, 'casing', null, 14, 1, { wrap: 2 }); b.cyl(0, 0, h - 1, h, 1, 'casing', 'casing', 14, 0.25, { wrap: 2 }); b.cyl(0, 0, -h, -h + 1, 0.25, 'casing', null, 14, 1, { wrap: 2 }); b.cyl(0, 0, -h - 0.02, -h, 0.25, 'casing', 'casing', 14); };
    p.use = () => G.say(G.flags[o.flag] ? 'IT IS WARM. AND IT IS GETTING BIGGER.' : pick(['LIMP. THAT WILL CHANGE.', 'SOMEBODY SHOULD PUT SOMETHING IN THAT.']));
    p.tick = (dt) => {
      if (!p.mesh || !p.alive) return; if (G.flags[o.flag]) p.u = Math.min(1, (p.u || 0) + dt / (o.secs || 50));
      const u = p.u || 0, r = 0.55 + 1.75 * u + (u ? Math.sin(G.time * (4 + u * 16)) * 0.035 * (0.3 + u) : 0); p.mesh.rotation.set(Math.PI / 2, 0, 0); p.mesh.scale.set(r, 1, r * (1 - 0.2 * (1 - u))); p.mesh.position.set(p.x, y0 + r * 0.95, p.z); L.k = 0.6 + u * 0.8;
      if (Math.floor(u * 12) > was) { was = Math.floor(u * 12); Snd.play('stretch', p, 0.6 + u); if (r + 0.1 > p.hw) { p.hw = Math.max(1, r * 0.85); p.h = r * 1.9; p.bounds(); } }
    };
    p.topple = () => {
      if (!p.alive) return; G.flags.burst = true; for (let i = 0; i < 90; i++) Gore.chunk(pick(['fx_gut', 'fx_rib', 'fx_gut']), p.x, p.y + rnd(0.5, 3.6), p.z + rnd(-len / 2, len / 2), p.sec, 0.5, 0, 11);
      for (let i = 0; i < 7; i++) Gore.paint(p.x + 1, p.y + 2, p.z + rnd(-len / 2, len / 2), p.sec, 8, 9); FX.burst(['fx_goo', 'fx_blood', 'fx_gut'], 60, p.x + 1, p.y + 2, p.z, 12, { size: 0.4, life: 1.6, sec: p.sec, up: 5 });
      p.alive = p.solid = false; p.label = null; if (p.mesh) p.mesh.visible = false; L.k = 0; Snd.play('bigboom', p, 1.4); Snd.play('squish', p, 2.4); G.quake(1.8); G.navDirty(p.x0 - 1, p.z0 - 1, p.x1 + 1, p.z1 + 1);
    };
  },
});
