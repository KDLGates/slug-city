'use strict';
// ================================================================
// Figures built from primitives. Actors and pickups get baked to sprite
// sheets; weapons are drawn live as the first-person viewmodel.
// ================================================================
const FR = { idle: 0, walk: 1, aim: 5, fire: 6, hide: 7, reload: 8, pain: 9, die: 10, dead: 13, toss: 14, kick: 15, headless: 16 };

function makeGunProp(parent, kind) {
  const g = joint(parent, 0, 0, 0), M = 0x3a3c44, W = 0x7a4a26;
  if (kind === 'rifle') { part(g, PART.box(0.05, 0.08, 0.36), W, 0, -0.02, -0.16); part(g, PART.cyl(0.018, 0.022, 0.8), M, 0, 0.02, 0.34, { rot: [Math.PI / 2, 0, 0] }); part(g, PART.cyl(0.03, 0.03, 0.22, 8), 0x20222a, 0, 0.09, 0, { rot: [Math.PI / 2, 0, 0] }); part(g, PART.sph(0.034, 7, 5), 0xff3020, 0, 0.09, 0.12, { bright: true }); }
  if (kind === 'tommy') {
    part(g, PART.box(0.05, 0.09, 0.34), M, 0, 0, 0); part(g, PART.cyl(0.018, 0.018, 0.26), 0x555862, 0, 0.01, 0.28, { rot: [Math.PI / 2, 0, 0] });
    part(g, PART.cyl(0.1, 0.1, 0.06, 12), 0x2a2b32, 0, -0.1, 0.04, { rot: [0, 0, Math.PI / 2] }); part(g, PART.box(0.045, 0.1, 0.2), W, 0, -0.03, -0.24); part(g, PART.box(0.04, 0.05, 0.12), W, 0, -0.04, 0.2);
  } else if (kind === 'shotgun') {
    part(g, PART.cyl(0.028, 0.028, 0.6), 0x555862, 0, 0.03, 0.22, { rot: [Math.PI / 2, 0, 0] }); part(g, PART.cyl(0.026, 0.026, 0.5), M, 0, -0.03, 0.2, { rot: [Math.PI / 2, 0, 0] }); part(g, PART.box(0.07, 0.1, 0.24), M, 0, 0, -0.1); part(g, PART.box(0.06, 0.12, 0.24), W, 0, -0.04, -0.32); part(g, PART.box(0.08, 0.07, 0.16), W, 0, -0.03, 0.24);
  }
  const f = part(g, PART.cone(0.13, 0.3, 6), 0xffe27a, 0, 0.01, 0.58, { bright: true, rot: [Math.PI / 2, 0, 0] }), f2 = part(g, PART.sph(0.1, 6, 4), 0xfffbe0, 0, 0.01, 0.48, { bright: true });
  g.userData.flash = (v) => { f.visible = f2.visible = v; };
  g.userData.flash(false);
  return g;
}

// o: head 'slug'|'human', suit, skin, hat, gun, bulk, stripe
function makeBiped(o) {
  const root = new THREE.Group(), body = joint(root, 0, 0, 0), hips = joint(body, 0, 0.86, 0), torso = joint(hips, 0, 0, 0), B = o.bulk || 1;
  part(torso, PART.box(0.42 * B, 0.5, 0.27 * B), o.suit, 0, 0.28, 0, { stripe: o.stripe || 0 });
  if (B > 1.1) part(torso, PART.sph(0.3, 10, 8), o.belly || o.suit, 0, 0.16, 0.08, { scl: [1.05, 0.95, 0.95] });
  part(torso, PART.cyl(0.21 * B, 0.27 * B, 0.24), o.suit, 0, -0.04, 0, { stripe: o.stripe || 0, scl: [1, 1, 0.75] });
  if (o.head === 'slug') {
    if (!o.belly) { part(torso, PART.box(0.15, 0.34, 0.02), 0xe8e2d0, 0, 0.35, 0.14 * B); part(torso, PART.box(0.055, 0.3, 0.03), 0xc02838, 0, 0.33, 0.15 * B); }
    else for (const s of [-1, 1]) part(torso, PART.box(0.05, 0.5, 0.02), 0x6a3418, s * 0.13, 0.3, 0.33);
  } else {
    part(torso, PART.box(0.44, 0.09, 0.29), 0xe8e060, 0, 0.18, 0, { bright: false }); part(torso, PART.box(0.2, 0.26, 0.13), 0x40484c, 0, 0.32, -0.2); part(torso, PART.cyl(0.07, 0.07, 0.34), 0xd8d8d8, 0, 0.34, -0.3);
  }
  for (const s of [-1, 1]) part(torso, PART.sph(0.115 * B, 8, 6), o.suit, s * 0.24 * B, 0.46, 0);
  const head = joint(torso, 0, 0.56, 0);
  if (o.head === 'slug') {
    part(head, PART.cyl(0.13, 0.17, 0.16), o.skin, 0, -0.02, 0, { spots: 16 });
    part(head, PART.sph(0.17 * (B > 1.1 ? 1.15 : 1), 12, 9), o.skin, 0, 0.14, 0.02, { scl: [1, 1.12, 1.08], spots: 18 });
    part(head, PART.box(0.2, 0.028, 0.08), 0x3a1018, 0, 0.06, 0.15); for (let i = 0; i < 4; i++) part(head, PART.box(0.024, 0.03, 0.02), 0xf4ecc8, -0.066 + i * 0.044, 0.072, 0.195);
    for (const s of [-1, 1]) { part(head, PART.cyl(0.02, 0.03, 0.2, 6), o.skin, s * 0.09, 0.32, 0.1, { rot: [0.3, 0, -s * 0.25] }); part(head, PART.sph(0.052, 8, 6), 0xfff2c0, s * 0.12, 0.43, 0.13, { bright: true }); part(head, PART.sph(0.028, 6, 5), 0x801010, s * 0.125, 0.43, 0.17, { bright: true }); }
  } else {
    part(head, PART.cyl(0.07, 0.08, 0.12), 0xc88a62, 0, -0.02, 0); part(head, PART.box(0.21, 0.27, 0.22), 0xd89a70, 0, 0.13, 0.01); part(head, PART.box(0.22, 0.09, 0.23), 0x5a3420, 0, 0.03, 0.02);
    part(head, PART.box(0.23, 0.065, 0.1), 0x101014, 0, 0.17, 0.09); part(head, PART.box(0.24, 0.09, 0.26), 0xd86a1c, 0, 0.29, 0); part(head, PART.box(0.2, 0.025, 0.16), 0xd86a1c, 0, 0.255, 0.18);
  }
  if (o.spikes) for (let i = 0; i < 5; i++) part(head, PART.cone(0.035, 0.16, 6), o.spikes, 0, 0.33 - Math.abs(i - 1.5) * 0.03, 0.1 - i * 0.07, { rot: [-i * 0.25, 0, 0] });
  if (o.goggles) { part(head, PART.box(0.3, 0.07, 0.06), 0x201c24, 0, 0.2, 0.17); part(head, PART.cyl(0.045, 0.045, 0.05, 8), 0xff4030, 0.07, 0.2, 0.2, { rot: [Math.PI / 2, 0, 0], bright: true }); }
  if (o.helmet) { part(head, PART.sph(0.2, 12, 8), o.helmet, 0, 0.2, -0.01, { scl: [1, 0.85, 1.05] }); part(head, PART.cyl(0.215, 0.215, 0.03, 12), o.helmet, 0, 0.17, 0); }
  if (o.hat) { part(head, PART.cyl(0.24, 0.25, 0.03, 12), o.hat, 0, 0.27, -0.03); part(head, PART.cyl(0.13, 0.16, 0.15, 12), o.hat, 0, 0.35, -0.04); part(head, PART.cyl(0.162, 0.165, 0.035, 12), 0xb02838, 0, 0.3, -0.04); }
  const arms = [], legs = [];
  for (const s of [-1, 1]) {
    const sh = joint(torso, s * 0.26 * B, 0.44, 0), el = joint(sh, 0, -0.28, 0);
    part(sh, PART.cyl(0.075 * B, 0.065 * B, 0.3, 8), o.suit, 0, -0.14, 0); part(el, PART.cyl(0.06 * B, 0.05 * B, 0.26, 8), o.sleeve || o.suit, 0, -0.12, 0); part(el, PART.sph(0.062 * B, 7, 5), o.glove || o.skin, 0, -0.27, 0);
    arms.push({ sh, el });
    const hp = joint(hips, s * 0.11 * B, -0.04, 0), kn = joint(hp, 0, -0.4, 0);
    part(hp, PART.cyl(0.1 * B, 0.075 * B, 0.42, 8), o.pants || o.suit, 0, -0.2, 0, { stripe: o.stripe || 0 }); part(kn, PART.cyl(0.075 * B, 0.06 * B, 0.4, 8), o.pants || o.suit, 0, -0.19, 0); part(kn, PART.box(0.11 * B, 0.09, 0.24), 0x1c1a20, 0, -0.38, 0.05);
    legs.push({ hp, kn });
  }
  const gun = makeGunProp(torso, o.gun || 'tommy'), extra = joint(torso, 0, 0, 0);
  if (o.shield) { part(extra, PART.cyl(0.52, 0.52, 0.07, 14), 0x6a5a44, 0.02, 0.12, 0.46, { rot: [Math.PI / 2, 0, 0], spots: 9 }); part(extra, PART.torus(0.5, 0.045, 6, 18), 0xa08850, 0.02, 0.12, 0.48); part(extra, PART.torus(0.27, 0.035, 6, 14), 0x8a7848, 0.02, 0.12, 0.5); part(extra, PART.sph(0.1, 8, 6), 0xc8a850, 0.02, 0.12, 0.5); }
  if (o.cart) { for (const x of [-0.3, 0.3]) part(extra, PART.cyl(0.02, 0.02, 1.3, 6), 0xe0b040, x, -0.05, 0.62); part(extra, PART.cyl(0.02, 0.02, 0.62, 6), 0xe0b040, 0, 0.6, 0.62, { rot: [0, 0, Math.PI / 2] }); part(extra, PART.box(0.7, 0.05, 0.5), 0xa02030, 0, -0.68, 0.62); part(extra, PART.box(0.56, 0.36, 0.36), 0x7a4a26, 0, -0.46, 0.64); part(extra, PART.box(0.46, 0.28, 0.32), 0x2c6a78, 0.03, -0.12, 0.64); part(extra, PART.box(0.3, 0.2, 0.26), 0xb03870, -0.04, 0.13, 0.64); for (const x of [-0.28, 0.28]) part(extra, PART.sph(0.06, 6, 5), 0x18181c, x, -0.76, 0.62); }
  if (o.nozzle) { part(gun, PART.cyl(0.04, 0.05, 0.5, 8), 0x8a8e98, 0, 0, 0.2, { rot: [Math.PI / 2, 0, 0] }); part(gun, PART.cone(0.07, 0.14, 8), 0x40444c, 0, 0, 0.5, { rot: [-Math.PI / 2, 0, 0] }); part(gun, PART.sph(0.03, 6, 5), 0x60a0ff, 0, 0.03, 0.56, { bright: true }); }
  if (o.claws) for (const s of [0, 1]) for (let i = 0; i < 3; i++) part(arms[s].el, PART.cone(0.014, 0.2, 5), 0xe8ecf4, -0.03 + i * 0.03, -0.4, 0.02, { rot: [Math.PI, 0, 0] });
  if (o.keg) { part(extra, PART.cyl(0.2, 0.2, 0.46, 12), 0xb0b4bc, 0, 0.3, 0.36); for (const y of [0.12, 0.3, 0.48]) part(extra, PART.torus(0.2, 0.022, 5, 14), 0x7a2020, 0, y, 0.36, { rot: [Math.PI / 2, 0, 0] }); part(extra, PART.cyl(0.012, 0.012, 0.14, 5), 0xe0d0a0, 0, 0.58, 0.36); part(extra, PART.sph(0.055, 7, 5), 0xffd040, 0, 0.67, 0.36, { bright: true }); }
  const puddle = part(root, PART.cyl(0.55, 0.6, 0.02, 14), 0x86b838, 0, 0.012, -0.7, { scl: [1, 1, 1.3] });
  // trade gear
  if (o.turban) { part(head, PART.sph(0.2, 12, 8), o.turban, 0, 0.3, -0.01, { scl: [1, 0.72, 1.05] }); part(head, PART.torus(0.15, 0.05, 6, 14), o.turban, 0, 0.24, 0, { rot: [Math.PI / 2, 0.15, 0] }); }
  if (o.pillbox) { part(head, PART.cyl(0.13, 0.13, 0.11, 12), o.pillbox, 0, 0.33, -0.02); part(head, PART.cyl(0.135, 0.135, 0.03, 12), 0xe8c050, 0, 0.29, -0.02); }
  if (o.chef) { part(head, PART.cyl(0.15, 0.13, 0.13, 12), 0xf0ece4, 0, 0.32, -0.02); part(head, PART.sph(0.19, 10, 8), 0xf0ece4, 0, 0.44, -0.02, { scl: [1, 0.6, 1] }); }
  if (o.brim) part(head, PART.cyl(0.3, 0.3, 0.02, 14), o.brim, 0, 0.28, 0);
  if (o.apronS) { part(torso, PART.box(0.34 * B, 0.36, 0.02), o.apronS, 0, 0.26, 0.17 * B + (B > 1.1 ? 0.14 : 0)); part(torso, PART.box(0.42 * B, 0.44, 0.02), o.apronS, 0, -0.2, 0.17 * B); }
  if (o.robe) { part(hips, PART.cyl(0.2 * B, 0.3 * B, 0.62, 12), o.suit, 0, -0.26, 0, { scl: [1, 1, 0.85] }); part(torso, PART.cyl(0.235 * B, 0.235 * B, 0.07, 12), o.sash || 0x5a88b0, 0, 0.03, 0, { scl: [1, 1, 0.78] }); }
  if (o.buttons) for (let i = 0; i < 3; i++) for (const s of [-1, 1]) part(torso, PART.sph(0.022, 6, 5), 0xf0d060, s * 0.07, 0.42 - i * 0.12, 0.155 * B, { bright: false });
  const pack = joint(torso, 0, 0, 0);
  if (o.tank) { part(pack, PART.cyl(0.15, 0.15, 0.46, 10), 0xe8e4dc, 0, 0.22, -0.32 * B); part(pack, PART.cyl(0.152, 0.152, 0.1, 10), 0xd03020, 0, 0.24, -0.32 * B); part(pack, PART.sph(0.15, 10, 6), 0xe8e4dc, 0, 0.45, -0.32 * B, { scl: [1, 0.6, 1] }); part(pack, PART.cyl(0.03, 0.03, 0.1, 6), 0xc8a040, 0, 0.56, -0.32 * B); }
  if (o.jug) { part(pack, PART.box(0.3, 0.36, 0.2), 0x3a88d0, 0, 0.24, -0.26); part(pack, PART.cyl(0.05, 0.05, 0.08, 8), 0xe84040, 0, 0.46, -0.26); part(pack, PART.box(0.2, 0.16, 0.02), 0xf0f0f0, 0, 0.24, -0.37); }
  const setArm = (i, x, z, e, y = 0) => { arms[i].sh.rotation.set(x, y, z); arms[i].el.rotation.set(e, 0, 0); };
  const setLeg = (i, h, k, z = 0) => { legs[i].hp.rotation.set(h, 0, z); legs[i].kn.rotation.x = k; };
  const pose = (f) => {
    head.visible = f < FR.headless; if (f >= FR.headless) f = FR.die + f - FR.headless;
    body.rotation.set(0, 0, 0); body.position.set(0, 0, 0); hips.position.set(0, 0.86, 0); torso.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); puddle.visible = false; gun.visible = true;
    gun.position.set(-0.04, 0.2, 0.26); gun.rotation.set(0.5, -0.5, 0); gun.userData.flash(false);
    setArm(0, -0.6, 0.15, -1.0); setArm(1, -0.75, -0.15, -0.9); setLeg(0, 0, 0.05, -0.06); setLeg(1, 0, 0.05, 0.06);
    const aim = () => { gun.position.set(-0.05, 0.4, 0.38); gun.rotation.set(0, 0, 0); setArm(0, -1.0, 0.35, -0.85); setArm(1, -1.35, -0.55, -0.35); torso.rotation.y = 0.12; };
    if (f >= FR.walk && f < FR.walk + 4) {
      const t = ((f - FR.walk) / 4) * TAU + 0.4, s = Math.sin(t), c = Math.cos(t);
      setLeg(0, -s * 0.75, 0.25 + Math.max(0, -c) * 0.9); setLeg(1, s * 0.75, 0.25 + Math.max(0, c) * 0.9);
      hips.position.y = 0.83 + Math.abs(c) * 0.04; torso.rotation.x = 0.16; gun.position.set(-0.04, 0.28, 0.32); gun.rotation.set(0.15, -0.25, 0);
    } else if (f === FR.aim || f === FR.fire) { aim(); setLeg(0, -0.3, 0.3, -0.08); setLeg(1, 0.25, 0.25, 0.1); if (f === FR.fire) { gun.position.z -= 0.05; gun.userData.flash(true); torso.rotation.x = -0.06; } }
    else if (f === FR.hide || f === FR.reload) {
      hips.position.y = 0.42; setLeg(0, -1.75, 2.1, -0.15); setLeg(1, -0.7, 2.0, 0.2); torso.rotation.x = 0.45; head.rotation.x = -0.25;
      if (f === FR.reload) { gun.rotation.set(-0.7, -0.4, 0.4); setArm(1, -0.5, -0.3, -1.5); }
    } else if (f === FR.pain) { torso.rotation.set(-0.35, 0.4, 0.15); head.rotation.x = -0.3; setArm(0, -0.2, -0.9, -0.5); setLeg(0, -0.4, 0.5); gun.position.set(-0.2, 0.2, 0.2); gun.rotation.set(0.9, -0.8, 0); }
    else if (f >= FR.die && f <= FR.dead) {
      const k = f - FR.die; gun.visible = k < 1;
      body.rotation.x = [-0.35, -0.85, -1.3, -1.52][k]; body.position.y = [0, 0.04, 0.1, 0.13][k]; setLeg(0, [-0.6, -0.9, -0.5, -0.1][k], [1, 1.2, 0.8, 0.2][k], -0.15); setLeg(1, [-0.2, -0.3, -0.2, -0.05][k], [0.8, 0.5, 0.3, 0.1][k], 0.2);
      setArm(0, -1.6 + k * 0.3, -0.8, -0.4); setArm(1, -1.4 + k * 0.4, 0.9, -0.4); head.rotation.x = -0.3; puddle.visible = k >= 2; puddle.scale.set(k === 3 ? 1 : 0.6, 1, k === 3 ? 1.3 : 0.8);
    } else if (f === FR.toss) { setArm(1, -2.7, -0.2, -0.5); torso.rotation.set(-0.15, -0.4, 0); gun.position.set(-0.22, 0.15, 0.2); gun.rotation.set(1, 0, 0); }
    else if (f === FR.kick) { setLeg(1, -1.5, 0.15); torso.rotation.x = -0.3; setLeg(0, 0.1, 0.15); }
  };
  return { root, pose(f) {
    pose(f); const down = (f >= FR.die && f <= FR.dead) || f >= FR.headless; extra.visible = !down && (f !== FR.pain || !!o.keg);
    if (o.noGun) gun.visible = false; if (o.cart && !down) { gun.visible = false; setArm(0, -1.15, 0.12, -0.3); setArm(1, -1.15, -0.12, -0.3); }
    if (o.open && f === FR.aim) { setArm(0, -1.45, 0.1, -0.15); setArm(1, -1.45, -0.1, -0.15); }
    if (o.claws && !down && f !== FR.pain) { const k = f === FR.kick ? 1 : 0; setArm(0, -0.9 - k * 1.3, 0.3, -1.1 + k); setArm(1, -0.9 - k * 0.9, -0.3, -1.1 + k * 0.9); torso.rotation.x += 0.2; }
    if (o.keg) { gun.visible = false; if (!down) { setArm(0, -1.0, 0.35, -0.75); setArm(1, -1.0, -0.35, -0.75); } }
    if (o.shield && extra.visible) { setArm(0, -0.9, 0.2, -0.7); gun.position.set(-0.3, f === FR.fire || f === FR.aim ? 0.52 : 0.42, 0.36); gun.rotation.set(0, 0, 0); }
  } };
}

// One muscle, one mouth
function makeLeech() {
  const root = new THREE.Group(), seg = [], RX = { rot: [Math.PI / 2, 0, 0] };
  for (let i = 0; i < 6; i++) { const r = 0.105 - Math.abs(i - 1.6) * 0.014; seg.push(part(root, PART.sph(r, 9, 7), i & 1 ? 0x7a2c48 : 0xa03c5c, 0, r, 0.26 - i * 0.12, { spots: 26 })); }
  const mouth = part(root, PART.cyl(0.075, 0.05, 0.05, 10), 0xe07088, 0, 0.11, 0.35, RX), hole = part(root, PART.cyl(0.045, 0.045, 0.055, 8), 0x20040c, 0, 0.11, 0.355, RX), teeth = [];
  for (let i = 0; i < 6; i++) teeth.push(part(root, PART.cone(0.014, 0.05, 4), 0xf4ecc8, 0, 0.11, 0.39, RX));
  const eyes = [-1, 1].map((s) => part(root, PART.sph(0.024, 6, 5), 0xffe060, s * 0.055, 0.2, 0.27, { bright: true }));
  return { root, pose(f) {
    const up = [0, 0.09, 0.04, 0][f]; seg.forEach((m, i) => { m.position.y = 0.09 + Math.max(0, Math.sin(i * 1.1 + f * 2.1)) * up + (i === 0 ? up * 0.8 : 0); m.position.z = (0.26 - i * 0.12) * (f === 1 ? 0.75 : 1.05); });
    const z = f === 1 ? 0.27 : 0.34, y = seg[0].position.y + 0.02; mouth.position.set(0, y, z); hole.position.set(0, y, z + 0.005); teeth.forEach((t, i) => { const a = (i / 6) * TAU; t.position.set(Math.cos(a) * 0.05, y + Math.sin(a) * 0.05, z + 0.04); }); eyes.forEach((e, i) => e.position.set(i ? 0.055 : -0.055, y + 0.09, z - 0.07));
  } };
}

// Regulars and staff at the Salt Lick. Frames: 0-1 idle, 2-3 talking, 4 ducking, 5 waving.
function makeWoman(o) {
  const root = new THREE.Group(), body = joint(root, 0, 0, 0), hips = joint(body, 0, 0.86, 0), torso = joint(hips, 0, 0, 0), top = o.top, coat = o.coat || top;
  part(torso, PART.cyl(0.18, 0.14, 0.34, 10), coat, 0, 0.35, 0, { scl: [1, 1, 0.68], stripe: o.stripe || 0 }); part(torso, PART.cyl(0.14, 0.19, 0.24, 10), coat, 0, 0.07, 0, { scl: [1, 1, 0.75], stripe: o.stripe || 0 });
  part(torso, PART.box(0.11, 0.36, 0.02), top, 0, 0.32, 0.12); part(torso, PART.cyl(0.165, 0.17, 0.05, 10), o.belt || 0x2a2024, 0, 0.0, 0, { scl: [1, 1, 0.78] });
  if (o.apron) { part(torso, PART.box(0.26, 0.24, 0.02), o.apron, 0, 0.28, 0.135); part(torso, PART.box(0.32, 0.4, 0.02), o.apron, 0, -0.18, 0.155); }
  if (o.tie) { for (const s of [-1, 1]) part(torso, PART.box(0.06, 0.05, 0.02), o.tie, s * 0.035, 0.49, 0.14, { rot: [0, 0, s * 0.35] }); }
  for (const s of [-1, 1]) part(torso, PART.sph(0.075, 8, 6), coat, s * 0.19, 0.47, 0);
  const head = joint(torso, 0, 0.56, 0), hr = o.hair;
  part(head, PART.cyl(0.05, 0.06, 0.12, 8), o.skin, 0, -0.01, 0); part(head, PART.sph(0.125, 12, 9), o.skin, 0, 0.15, 0.01, { scl: [0.92, 1.12, 0.98] });
  part(head, PART.sph(0.14, 12, 8), hr, 0, 0.2, -0.035, { scl: [1, 0.98, 1] });
  if (o.style === 'long') { part(head, PART.box(0.25, 0.32, 0.09), hr, 0, 0.03, -0.1); for (const s of [-1, 1]) part(head, PART.box(0.05, 0.28, 0.12), hr, s * 0.12, 0.06, -0.04); }
  if (o.style === 'bun') part(head, PART.sph(0.075, 8, 6), hr, 0, 0.35, -0.06);
  if (o.style === 'curly') for (let i = 0; i < 9; i++) { const q = (i / 8) * Math.PI; part(head, PART.sph(0.075, 7, 5), hr, Math.cos(q) * 0.14, 0.14 + Math.sin(q) * 0.14, -0.05); }
  if (o.style === 'tail') { part(head, PART.cyl(0.05, 0.02, 0.32, 8), hr, 0, 0.08, -0.18, { rot: [0.25, 0, 0] }); part(head, PART.cyl(0.13, 0.14, 0.07, 10), o.cap, 0, 0.29, -0.01); part(head, PART.box(0.17, 0.02, 0.12), o.cap, 0, 0.265, 0.14); }
  for (const s of [-1, 1]) { part(head, PART.box(0.034, 0.03, 0.02), 0xf4f0e8, s * 0.045, 0.165, 0.118); part(head, PART.box(0.018, 0.03, 0.02), 0x201820, s * 0.045, 0.165, 0.124); part(head, PART.box(0.05, 0.012, 0.02), hr, s * 0.046, 0.2, 0.116); }
  if (o.glasses) for (const s of [-1, 1]) part(head, PART.torus(0.036, 0.007, 5, 10), 0x202028, s * 0.046, 0.165, 0.135);
  const lips = part(head, PART.box(0.05, 0.016, 0.02), 0xb02c3c, 0, 0.082, 0.118), arms = [], legs = [];
  for (const s of [-1, 1]) {
    const sh = joint(torso, s * 0.2, 0.45, 0), el = joint(sh, 0, -0.26, 0);
    part(sh, PART.cyl(0.055, 0.047, 0.28, 8), coat, 0, -0.13, 0); part(el, PART.cyl(0.045, 0.036, 0.24, 8), coat, 0, -0.11, 0); part(el, PART.sph(0.042, 7, 5), o.skin, 0, -0.25, 0); arms.push({ sh, el });
    const hp = joint(hips, s * 0.085, -0.04, 0), kn = joint(hp, 0, -0.4, 0);
    part(hp, PART.cyl(0.092, 0.066, 0.42, 8), o.pants, 0, -0.2, 0); part(kn, PART.cyl(0.066, 0.052, 0.4, 8), o.pants, 0, -0.19, 0); part(kn, PART.box(0.085, 0.08, 0.2), o.shoe || 0x1c1a20, 0, -0.38, 0.04); legs.push({ hp, kn });
  }
  const mic = part(arms[1].el, PART.cyl(0.018, 0.013, 0.15, 7), 0x707888, 0, -0.27, 0.06, { rot: [Math.PI / 2, 0, 0] }), micTop = part(arms[1].el, PART.sph(0.034, 7, 5), 0xc8ccd8, 0, -0.27, 0.15); mic.visible = micTop.visible = !!o.mic;
  const A = (i, x, z, e) => { arms[i].sh.rotation.set(x, 0, z); arms[i].el.rotation.set(e, 0, 0); };
  return { root, pose(f) {
    hips.position.set(0, 0.86, 0); torso.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); lips.scale.set(1, 1, 1);
    for (const [i, s] of [[0, -1], [1, 1]]) { legs[i].hp.rotation.set(0, 0, s * 0.05); legs[i].kn.rotation.x = 0.03; }
    A(0, -0.1, -0.16, -0.35); A(1, o.mic ? -0.75 : -0.1, o.mic ? -0.25 : 0.16, o.mic ? -1.75 : -0.35);
    if (f === 1) { torso.rotation.z = 0.035; head.rotation.y = 0.18; }
    if (f === 2) { lips.scale.y = 2.2; head.rotation.z = 0.08; A(0, -0.6, -0.3, -1.1); }
    if (f === 3) { head.rotation.z = -0.06; A(0, -0.8, -0.2, -0.8); }
    if (f === 4) { hips.position.y = 0.42; legs[0].hp.rotation.x = -1.75; legs[0].kn.rotation.x = 2.1; legs[1].hp.rotation.x = -0.7; legs[1].kn.rotation.x = 2; torso.rotation.x = 0.5; head.rotation.x = 0.2; A(0, -2.3, 0.25, -1.5); A(1, -2.3, -0.25, -1.5); }
    if (f === 5) { A(0, -2.75, -0.35, -0.3); lips.scale.y = 1.8; }
  } };
}

function makeDrone() {
  const root = new THREE.Group(), b = joint(root, 0, 0.72, 0);
  part(b, PART.sph(0.34, 14, 10), 0xe0c8d0, 0, 0, 0, { spots: 9 });
  const iris = part(b, PART.sph(0.2, 10, 8), 0xff3060, 0, 0, 0.19, { bright: true }), pup = part(b, PART.sph(0.1, 8, 6), 0x18040c, 0, 0, 0.33, { bright: true });
  const lid = part(b, PART.sph(0.37, 14, 6), 0x7a3a8a, 0, 0.06, -0.05, { spots: 12, scl: [1, 0.95, 1] });
  lid.geometry = new THREE.SphereGeometry(0.37, 14, 6, 0, TAU, 0, 1.25);
  const tent = [];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, j = joint(b, Math.sin(a) * 0.2, -0.24, Math.cos(a) * 0.2); part(j, PART.cyl(0.045, 0.012, 0.42, 6), 0x9a4aa8, 0, -0.2, 0); tent.push(j); }
  return { root, pose(f) { tent.forEach((j, i) => { j.rotation.x = Math.sin(f * 2.1 + i) * 0.5; j.rotation.z = Math.cos(f * 1.7 + i * 2) * 0.45; }); b.position.y = 0.72 + (f & 1) * 0.04; const fire = f === 2; iris.scale.setScalar(fire ? 1.25 : 1); iris.material.uniforms.col.value.set(fire ? 0xffe0ff : 0xff3060); pup.visible = !fire; b.scale.setScalar(f === 3 ? 0.8 : 1); } };
}

function makeRichard() {
  const root = new THREE.Group(), skin = 0xd08a70, foot = joint(root, 0, 0, 0);
  part(foot, PART.sph(1, 14, 8), skin, 0, 0.22, -0.3, { scl: [0.8, 0.36, 1.7], spots: 5 }); part(foot, PART.cone(0.4, 1.1, 10), skin, 0, 0.18, -1.9, { rot: [-Math.PI / 2, 0, 0], spots: 6, scl: [1, 1, 0.5] });
  const bod = joint(root, 0, 0.5, 0); part(bod, PART.sph(1.0, 16, 12), skin, 0, 0.75, 0, { scl: [1, 1.05, 0.9], spots: 5 }); part(bod, PART.sph(0.72, 14, 10), skin, 0, 1.5, 0.02, { scl: [1.1, 0.8, 0.9], spots: 6 });
  part(bod, PART.sph(0.98, 16, 12), 0xeae4d6, 0, 0.72, 0.1, { scl: [0.86, 1, 0.9] }); for (const [x, y] of [[0.3, 0.7], [-0.25, 0.4], [0.05, 1.0], [-0.4, 0.95]]) part(bod, PART.sph(0.13, 8, 6), 0xb03828, x, y, 0.93, { scl: [1, 0.8, 0.3] }); part(bod, PART.torus(0.86, 0.05, 6, 20), 0x6a4a30, 0, 0.72, 0, { rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 9; i++) { const a = -1.25 + i * 0.31; part(bod, PART.sph(0.13, 8, 6), i & 1 ? 0xb84a30 : 0xd06038, Math.sin(a) * 0.75, 1.42 - Math.cos(a) * 0.38, 0.72 + Math.cos(a) * 0.12, { scl: [1.25, 0.8, 0.8] }); } // a necklace of links
  const head = joint(bod, 0, 2.05, 0.12); part(head, PART.sph(0.5, 14, 10), skin, 0, 0, 0, { spots: 6, scl: [1.08, 0.9, 1] }); part(head, PART.box(0.6, 0.12, 0.26), 0x3a1018, 0, -0.16, 0.4); for (let i = 0; i < 5; i++) part(head, PART.box(0.08, 0.09, 0.05), i === 1 ? 0xffd040 : 0xf4ecc8, -0.22 + i * 0.11, -0.12, 0.53);
  part(head, PART.box(0.5, 0.09, 0.08), 0x2c1c18, 0, -0.03, 0.5); for (const s of [-1, 1]) { part(head, PART.cone(0.07, 0.24, 6), 0x2c1c18, s * 0.3, -0.02, 0.48, { rot: [0, 0, s * 1.9] }); part(head, PART.cyl(0.05, 0.08, 0.36, 7), skin, s * 0.24, 0.42, 0.18, { rot: [0.25, 0, -s * 0.35] }); part(head, PART.sph(0.15, 10, 8), 0xfff6d8, s * 0.32, 0.62, 0.24, { bright: true }); part(head, PART.sph(0.08, 8, 6), 0xc01818, s * 0.34, 0.62, 0.36, { bright: true }); }
  part(head, PART.cyl(0.42, 0.36, 0.3, 14), 0xf0ece4, 0, 0.5, -0.12); part(head, PART.sph(0.5, 12, 8), 0xf0ece4, 0, 0.8, -0.12, { scl: [1, 0.6, 1] }); part(head, PART.cyl(0.38, 0.38, 0.08, 14), 0xd03828, 0, 0.4, -0.12);
  const arm = [-1, 1].map((s) => { const a = joint(bod, s * 0.85, 1.5, 0.1), e = joint(a, 0, -0.62, 0); part(a, PART.cyl(0.24, 0.2, 0.7, 9), 0xeae4d6, 0, -0.28, 0); part(e, PART.cyl(0.2, 0.17, 0.6, 9), skin, 0, -0.26, 0, { spots: 7 }); part(e, PART.sph(0.21, 8, 6), skin, 0, -0.6, 0); return { a, e }; });
  part(arm[1].e, PART.cyl(0.06, 0.06, 0.9, 7), 0x7a4a26, 0, -0.62, 0.35, { rot: [Math.PI / 2, 0, 0] }); part(arm[1].e, PART.box(0.5, 0.5, 0.34), 0xa8b0bc, 0, -0.62, 0.92); for (let i = 0; i < 3; i++) part(arm[1].e, PART.box(0.44, 0.05, 0.04), 0x606874, 0, -0.78 + i * 0.16, 1.1); // the tenderiser
  part(arm[0].e, PART.cyl(0.15, 0.2, 0.5, 10), 0xf0c020, 0, -0.68, 0.26, { rot: [Math.PI / 2, 0, 0] }); part(arm[0].e, PART.cone(0.12, 0.3, 8), 0xd02020, 0, -0.68, 0.64, { rot: [Math.PI / 2, 0, 0] });
  const set = (i, x, z, e) => { arm[i].a.rotation.set(x, 0, z); arm[i].e.rotation.x = e; };
  return { root, pose(f) {
    bod.rotation.set(0, 0, 0); bod.position.set(0, 0.5, 0); head.rotation.set(0, 0, 0); foot.scale.set(1, 1, 1); root.scale.set(1, 1, 1); set(0, -0.5, -0.25, -0.9); set(1, -0.5, 0.25, -0.9);
    if (f === 0) { foot.scale.z = 0.94; bod.rotation.z = 0.05; } if (f === 1) { foot.scale.z = 1.06; bod.rotation.z = -0.05; }
    if (f === 2) { bod.rotation.x = -0.25; bod.position.z = -0.25; head.rotation.x = 0.4; set(0, 0.6, -0.4, -1.2); set(1, 0.6, 0.4, -1.2); }
    if (f === 3) { bod.rotation.x = 0.5; bod.position.z = 0.3; head.rotation.x = -0.2; foot.scale.z = 1.15; set(0, 0.9, -0.3, -0.5); set(1, 0.9, 0.3, -0.5); }
    if (f === 4) { bod.rotation.set(-0.3, 0.2, 0.22); head.rotation.set(-0.4, 0.3, 0.3); set(0, 0.1, -0.7, -0.1); set(1, 0.1, 0.7, -0.1); }
    if (f === 5) { set(0, -1.5, 0.1, -0.1); bod.rotation.y = -0.25; }
    if (f === 6) { set(1, -2.8, 0.1, -0.5); set(0, -2.6, -0.1, -0.5); bod.rotation.x = -0.18; }
    if (f === 7) { set(1, -0.9, 0, -0.1); set(0, -0.9, 0, -0.1); bod.rotation.x = 0.4; bod.position.y = 0.4; }
    if (f === 8) { bod.rotation.set(0.6, 0.2, 0.3); bod.position.y = 0.3; head.rotation.x = 0.6; } if (f === 9) { bod.rotation.set(1.2, 0.2, 0.4); bod.position.y = 0.1; foot.scale.y = 0.6; }
  } };
}

function makeBoss() {
  const root = new THREE.Group(), skin = 0xb8b040, foot = joint(root, 0, 0, 0);
  part(foot, PART.sph(1, 14, 8), skin, 0, 0.2, -0.1, { scl: [0.75, 0.36, 2.1], spots: 5 });
  part(foot, PART.cone(0.4, 1.3, 10), skin, 0, 0.18, -2.0, { rot: [-Math.PI / 2, 0, 0], spots: 6, scl: [1, 1, 0.5] });
  const shell = joint(root, 0, 1.35, -0.5);
  part(shell, PART.sph(1.15, 18, 12), 0x8a4a2c, 0, 0, 0, { scl: [0.78, 1, 1] });
  for (const s of [-1, 1]) { let r = 0.95, z = 0, y = 0; for (let i = 0; i < 4; i++) { part(shell, PART.torus(r * 0.72, 0.16 - i * 0.02, 7, 20), i & 1 ? 0xd89a4c : 0xb06a34, s * (0.55 + i * 0.12), y, z, { rot: [0, Math.PI / 2, 0] }); r *= 0.66; z += 0.05; y -= 0.03; } }
  part(shell, PART.torus(0.98, 0.1, 6, 20), 0xe8c050, 0, 0, 0, { rot: [0, 0, 0], scl: [0.8, 1, 1] });
  const neck = joint(root, 0, 0.4, 1.1);
  part(neck, PART.cyl(0.42, 0.55, 1.2, 12), skin, 0, 0.5, 0.05, { rot: [0.2, 0, 0], spots: 6 });
  const head = joint(neck, 0, 1.25, 0.25);
  part(head, PART.sph(0.52, 14, 10), skin, 0, 0, 0, { spots: 6, scl: [1, 0.9, 1.05] });
  const jaw = part(head, PART.box(0.62, 0.1, 0.3), 0x3a1018, 0, -0.2, 0.4);
  for (let i = 0; i < 6; i++) part(head, PART.box(0.07, 0.09, 0.05), i === 2 ? 0xffd040 : 0xf4ecc8, -0.25 + i * 0.1, -0.15, 0.55);
  part(head, PART.cyl(0.04, 0.05, 0.42, 7), 0x6a3a1c, 0.25, -0.18, 0.72, { rot: [Math.PI / 2, 0, -0.3] }); part(head, PART.sph(0.055, 6, 5), 0xff7020, 0.32, -0.18, 0.93, { bright: true });
  for (const s of [-1, 1]) { part(head, PART.cyl(0.06, 0.09, 0.6, 7), skin, s * 0.27, 0.6, 0.12, { rot: [0.2, 0, -s * 0.3] }); part(head, PART.sph(0.17, 10, 8), 0xfff6d8, s * 0.37, 0.95, 0.2, { bright: true }); part(head, PART.sph(0.09, 8, 6), 0xc01818, s * 0.39, 0.95, 0.33, { bright: true }); part(head, PART.box(0.3, 0.06, 0.3), 0x2a2a30, s * 0.37, 1.1, 0.2, { rot: [0.25, 0, s * 0.35] }); }
  part(head, PART.cyl(0.62, 0.64, 0.06, 14), 0x22222c, 0, 0.42, -0.1); part(head, PART.cyl(0.36, 0.44, 0.42, 14), 0x22222c, 0, 0.64, -0.12); part(head, PART.cyl(0.445, 0.45, 0.1, 14), 0xe0b040, 0, 0.5, -0.12);
  part(neck, PART.box(0.5, 0.24, 0.12), 0xd02040, 0, 0.72, 0.5, { rot: [0.2, 0, 0] });
  const guns = [], fl = [];
  for (const s of [-1, 1]) {
    const g = joint(root, s * 1.0, 1.55, 0.35); guns.push(g);
    part(g, PART.box(0.3, 0.34, 0.6), 0x4a4e58, 0, 0, -0.1); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; part(g, PART.cyl(0.035, 0.035, 0.95, 6), 0x8a909c, Math.sin(a) * 0.09, Math.cos(a) * 0.09, 0.6, { rot: [Math.PI / 2, 0, 0] }); } part(g, PART.cyl(0.15, 0.15, 0.08, 10), 0xe0b040, 0, 0, 0.85, { rot: [Math.PI / 2, 0, 0] });
    fl.push(part(g, PART.cone(0.34, 0.7, 7), 0xffe27a, 0, 0, 1.4, { bright: true, rot: [Math.PI / 2, 0, 0] }));
  }
  return { root, pose(f) {
    neck.visible = true; neck.position.set(0, 0.4, 1.1); neck.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); shell.rotation.set(0, 0, 0); shell.position.y = 1.35; foot.scale.set(1, 1, 1); foot.visible = true; root.scale.set(1, 1, 1);
    guns.forEach((g) => { g.visible = f !== 4 && f < 6; g.rotation.set(0.1, 0, 0); }); fl.forEach((m, i) => (m.visible = f === 3 || (f === 2 && false && i)));
    if (f === 0) { foot.scale.z = 0.95; neck.position.z = 1.0; shell.position.y = 1.38; } if (f === 1) { foot.scale.z = 1.06; neck.position.z = 1.18; head.rotation.x = 0.1; }
    if (f === 3) head.rotation.x = -0.15;
    if (f === 4) { neck.visible = false; foot.scale.set(0.8, 0.5, 0.5); shell.position.y = 1.12; }
    if (f === 5) { neck.rotation.x = -0.35; head.rotation.set(-0.4, 0.3, 0.2); }
    if (f === 6) { neck.rotation.x = 0.7; head.rotation.x = 0.5; shell.rotation.z = 0.3; }
    if (f === 7) { neck.rotation.x = 1.35; neck.position.y = 0.2; head.rotation.x = 0.2; shell.rotation.z = 1.1; shell.position.y = 0.95; foot.scale.y = 0.6; }
  } };
}

// ---------------------------------------------------------------- weapons (barrel along -z, grip near origin)
const GUNMODEL = {
  pistol(g, o) {
    const st = 0x8c929e, dk = 0x363840;
    const slide = joint(g, 0, 0.06, -0.09); part(slide, PART.box(0.036, 0.045, 0.25), st, 0, 0, 0, o); part(slide, PART.box(0.03, 0.006, 0.24), 0xaeb4c0, 0, 0.024, 0, o); for (let i = 0; i < 5; i++) part(slide, PART.box(0.038, 0.034, 0.005), dk, 0, 0, 0.07 + i * 0.011, o);
    part(slide, PART.box(0.006, 0.012, 0.01), 0xff5030, 0, 0.032, -0.115, { ...o, bright: true }); for (const s of [-1, 1]) part(slide, PART.box(0.008, 0.013, 0.01), dk, s * 0.01, 0.031, 0.115, o);
    part(g, PART.cyl(0.011, 0.011, 0.02, 8), 0x101014, 0, 0.062, -0.222, { ...o, rot: [Math.PI / 2, 0, 0] }); part(g, PART.box(0.032, 0.03, 0.2), dk, 0, 0.024, -0.08, o);
    part(g, PART.box(0.034, 0.12, 0.052), 0x7a4a28, 0, -0.045, 0.015, { ...o, rot: [0.22, 0, 0] }); part(g, PART.torus(0.022, 0.004, 5, 10), dk, 0, 0, -0.045, { ...o, rot: [0, Math.PI / 2, 0] });
    const mag = joint(g, 0, -0.1, 0.028); part(mag, PART.box(0.026, 0.08, 0.04), 0x5a5e68, 0, 0, 0, { ...o, rot: [0.22, 0, 0] });
    return { muzzle: [0, 0.062, -0.25], slide, mag, sight: 0.094, grip: [0, -0.05, 0.02], fore: [-0.02, -0.06, 0.0] };
  },
  shotgun(g, o) {
    const dk = 0x33353c;
    part(g, PART.cyl(0.02, 0.02, 0.62, 10), 0x6a6e78, 0, 0.055, -0.4, { ...o, rot: [Math.PI / 2, 0, 0] }); part(g, PART.cyl(0.014, 0.014, 0.01, 8), 0x08080a, 0, 0.055, -0.712, { ...o, rot: [Math.PI / 2, 0, 0] }); part(g, PART.cyl(0.018, 0.018, 0.5, 8), dk, 0, 0.014, -0.34, { ...o, rot: [Math.PI / 2, 0, 0] });
    part(g, PART.box(0.052, 0.085, 0.24), 0x747a86, 0, 0.03, -0.02, o); part(g, PART.box(0.004, 0.03, 0.08), 0x181a1e, 0.027, 0.045, -0.03, o); part(g, PART.box(0.046, 0.075, 0.2), 0x86502a, 0, -0.012, 0.18, { ...o, rot: [0.18, 0, 0] });
    part(g, PART.box(0.008, 0.014, 0.008), 0xffd040, 0, 0.083, -0.7, { ...o, bright: true });
    part(g, PART.box(0.054, 0.03, 0.1), 0xe8e4d8, 0, 0.03, -0.02, o);
    const pump = joint(g, 0, 0.012, -0.36); part(pump, PART.box(0.058, 0.05, 0.17), 0x86502a, 0, 0, 0, o); for (let i = 0; i < 6; i++) part(pump, PART.box(0.061, 0.052, 0.008), 0x5a3218, 0, 0, -0.065 + i * 0.026, o);
    return { muzzle: [0, 0.055, -0.74], pump, sight: 0.1, grip: [0, -0.03, 0.09], fore: [0, -0.03, -0.36] };
  },
  smg(g, o) {
    const dk = 0x34363e, md = 0x646a76;
    part(g, PART.box(0.05, 0.08, 0.32), md, 0, 0.03, -0.06, o); part(g, PART.box(0.03, 0.02, 0.26), dk, 0, 0.08, -0.06, o); part(g, PART.cyl(0.024, 0.024, 0.2, 9), dk, 0, 0.04, -0.32, { ...o, rot: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 5; i++) part(g, PART.cyl(0.032, 0.032, 0.01, 9), md, 0, 0.04, -0.25 - i * 0.034, { ...o, rot: [Math.PI / 2, 0, 0] });
    part(g, PART.cyl(0.013, 0.013, 0.1, 8), 0x15161a, 0, 0.04, -0.46, { ...o, rot: [Math.PI / 2, 0, 0] }); part(g, PART.box(0.036, 0.1, 0.05), 0x7a4420, 0, -0.05, 0.05, { ...o, rot: [0.25, 0, 0] }); part(g, PART.box(0.036, 0.1, 0.045), 0x7a4420, 0, -0.03, -0.27, { ...o, rot: [-0.1, 0, 0] }); part(g, PART.box(0.036, 0.06, 0.2), 0x7a4420, 0, 0.0, 0.2, o);
    const mag = joint(g, 0, -0.06, -0.12); part(mag, PART.cyl(0.075, 0.075, 0.05, 14), 0x2a2c34, 0, 0, 0, { ...o, rot: [0, 0, Math.PI / 2] }); part(mag, PART.cyl(0.03, 0.03, 0.055, 10), 0xc89a40, 0, 0, 0, { ...o, rot: [0, 0, Math.PI / 2] });
    for (const s of [-1, 1]) part(g, PART.box(0.006, 0.022, 0.012), dk, s * 0.012, 0.1, 0.05, o); part(g, PART.box(0.006, 0.02, 0.008), 0x60ff70, 0, 0.1, -0.18, { ...o, bright: true });
    return { muzzle: [0, 0.04, -0.53], mag, sight: 0.106, grip: [0, -0.05, 0.05], fore: [0, -0.06, -0.27] };
  },
  burner(g, o) {
    part(g, PART.cyl(0.03, 0.03, 0.46, 10), 0x9a9ea8, 0, 0.04, -0.26, { ...o, rot: [Math.PI / 2, 0, 0] }); part(g, PART.cyl(0.055, 0.035, 0.12, 10), 0x4a4e58, 0, 0.04, -0.52, { ...o, rot: [-Math.PI / 2, 0, 0] }); part(g, PART.box(0.06, 0.08, 0.22), 0x40905c, 0, 0.03, 0, o); part(g, PART.box(0.036, 0.1, 0.045), 0x26282e, 0, -0.05, 0.05, { ...o, rot: [0.2, 0, 0] }); part(g, PART.box(0.036, 0.09, 0.045), 0x26282e, 0, -0.04, -0.27, o);
    part(g, PART.cone(0.018, 0.06, 7), 0x60b0ff, 0, 0.085, -0.56, { ...o, bright: true, rot: [-Math.PI / 2, 0, 0] }); part(g, PART.torus(0.05, 0.008, 5, 12), 0xc8a040, 0.045, 0.06, -0.08, { ...o, rot: [0, Math.PI / 2, 0] });
    const mag = joint(g, 0, -0.07, -0.1); part(mag, PART.cyl(0.055, 0.055, 0.17, 12), 0xf0e8d8, 0, -0.02, 0, o); part(mag, PART.cyl(0.056, 0.056, 0.06, 12), 0xd83828, 0, -0.02, 0, o);
    return { muzzle: [0, 0.04, -0.6], mag, sight: 0.11, grip: [0, -0.05, 0.05], fore: [0, -0.07, -0.27] };
  },
  launcher(g, o) {
    part(g, PART.cyl(0.062, 0.062, 0.74, 12), 0x5a6a4a, 0, 0.05, -0.16, { ...o, rot: [Math.PI / 2, 0, 0] }); part(g, PART.cyl(0.076, 0.07, 0.1, 12), 0x3e4a34, 0, 0.05, -0.52, { ...o, rot: [Math.PI / 2, 0, 0] }); part(g, PART.cyl(0.05, 0.05, 0.02, 12), 0x08080a, 0, 0.05, -0.572, { ...o, rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 3; i++) part(g, PART.cyl(0.064, 0.064, 0.03, 12), 0xe0b030, 0, 0.05, -0.05 - i * 0.07, { ...o, rot: [Math.PI / 2, 0, 0] });
    part(g, PART.box(0.036, 0.1, 0.045), 0x26282e, 0, -0.06, 0.02, { ...o, rot: [0.2, 0, 0] }); part(g, PART.box(0.036, 0.1, 0.045), 0x26282e, 0, -0.06, -0.28, o); part(g, PART.box(0.02, 0.06, 0.05), 0x26282e, -0.05, 0.12, -0.2, o); part(g, PART.box(0.006, 0.03, 0.03), 0x50ff80, -0.05, 0.135, -0.228, { ...o, bright: true });
    const mag = joint(g, 0, 0.05, -0.56); part(mag, PART.cone(0.045, 0.1, 10), 0xc83424, 0, 0, -0.02, { ...o, rot: [-Math.PI / 2, 0, 0] });
    return { muzzle: [0, 0.05, -0.62], mag, sight: 0.14, grip: [0, -0.06, 0.02], fore: [0, -0.07, -0.28] };
  },
};
function buildViewmodels() {
  const lit = (R.vmLit = new THREE.Vector3(1, 1, 1)), o = { lit }, glove = 0xb86a20, sleeve = 0xd86a1c;
  R.vm = {};
  const hand = (parent, at, left) => {
    const h = joint(parent, ...at);
    part(h, PART.box(0.05, 0.06, 0.07), glove, 0, 0, 0, o); for (let i = 0; i < 4; i++) part(h, PART.box(0.056, 0.015, 0.035), 0x9a541a, 0, 0.022 - i * 0.017, -0.03, o); part(h, PART.box(0.02, 0.02, 0.05), glove, left ? 0.03 : -0.03, 0.025, -0.01, o);
    part(h, PART.cyl(0.034, 0.046, 0.3, 9), sleeve, left ? -0.07 : 0.05, -0.1, 0.14, { ...o, rot: [0.95, 0, left ? -0.42 : 0.3] }); part(h, PART.cyl(0.04, 0.04, 0.03, 9), 0xe8e060, left ? -0.03 : 0.022, -0.045, 0.06, { ...o, rot: [0.95, 0, left ? -0.42 : 0.3] });
    return h;
  };
  for (const k of Object.keys(GUNMODEL)) {
    const root = new THREE.Group(), g = joint(root, 0, 0, 0), m = GUNMODEL[k](g, o);
    m.root = root; m.g = g; m.handR = hand(g, m.grip, false); m.handL = hand(k === 'shotgun' ? m.pump : g, k === 'shotgun' ? [0, -0.045, 0] : m.fore, true); m.handL0 = m.handL.position.clone();
    m.flash = joint(g, ...m.muzzle); const s = k === 'shotgun' ? 1.7 : k === 'launcher' ? 1.6 : 1;
    part(m.flash, PART.cone(0.05 * s, 0.2 * s, 6), 0xffd860, 0, 0, -0.09 * s, { bright: true, rot: [-Math.PI / 2, 0, 0] }); part(m.flash, PART.sph(0.045 * s, 7, 5), 0xfffce0, 0, 0, -0.02, { bright: true }); for (let i = 0; i < 3; i++) part(m.flash, PART.cone(0.022 * s, 0.17 * s, 4), 0xffb030, Math.sin(i * 2.1) * 0.05 * s, Math.cos(i * 2.1) * 0.05 * s, -0.03, { bright: true, rot: [0, 0, -i * 2.1] });
    m.flash.visible = false; root.visible = false; R.vmScene.add(root); R.vm[k] = m;
  }
  // boot, thrown grenade hand
  const boot = (R.vmBoot = new THREE.Group()); part(boot, PART.cyl(0.075, 0.1, 0.55, 10), 0x4a4434, 0, 0, 0.3, { ...o, rot: [Math.PI / 2, 0, 0] }); part(boot, PART.box(0.13, 0.24, 0.12), 0x2a2422, 0, 0.05, -0.02, o); part(boot, PART.box(0.14, 0.26, 0.035), 0x15120f, 0, 0.05, -0.09, o); for (let i = 0; i < 6; i++) part(boot, PART.box(0.12, 0.016, 0.02), 0x3c3632, 0, -0.05 + i * 0.04, -0.11, o); part(boot, PART.box(0.135, 0.03, 0.02), 0xc8a040, 0, 0.1, 0.05, o); boot.visible = false; R.vmScene.add(boot);
  const nade = (R.vmNade = new THREE.Group()); hand(nade, [0, -0.03, 0.02], true); part(nade, PART.sph(0.04, 10, 7), 0x5a7038, 0, 0.02, -0.04, { ...o, spots: 60 }); part(nade, PART.box(0.02, 0.03, 0.02), 0xa8aab0, 0, 0.065, -0.04, o); nade.visible = false; R.vmScene.add(nade);
}

const ITEM = {};
function bakeActors() {
  R.sheets = {
    goon: R.bakeSheet(makeBiped({ head: 'slug', skin: 0xb4c04a, suit: 0x3e4466, stripe: 13, hat: 0x30344e, gun: 'tommy' }), 20, 8, 96, 2.3, 40),
    enforcer: R.bakeSheet(makeBiped({ head: 'slug', skin: 0xc88a50, suit: 0x6a2434, stripe: 13, hat: 0x4a1824, gun: 'tommy' }), 20, 8, 96, 2.3, 20),
    goonb: R.bakeSheet(makeBiped({ head: 'slug', skin: 0x86b070, suit: 0x5a4a34, pants: 0x2e3644, spikes: 0xe04890, gun: 'tommy' }), 20, 8, 96, 2.3, 40),
    marksman: R.bakeSheet(makeBiped({ head: 'slug', skin: 0x78a0a8, suit: 0x34302c, goggles: true, hat: 0x26221e, gun: 'rifle' }), 20, 8, 96, 2.3, 8),
    shellback: R.bakeSheet(makeBiped({ head: 'slug', skin: 0xb88858, suit: 0x3c4438, helmet: 0x7a6a50, gun: 'tommy', shield: true, bulk: 1.1 }), 20, 8, 96, 2.3, 8),
    shellbare: R.bakeSheet(makeBiped({ head: 'slug', skin: 0xb88858, suit: 0x3c4438, helmet: 0x7a6a50, gun: 'tommy', bulk: 1.1 }), 20, 8, 96, 2.3, 8),
    kegger: R.bakeSheet(makeBiped({ head: 'slug', skin: 0xd06848, suit: 0xc8b890, pants: 0x4a2a2a, spikes: 0xffb030, keg: true }), 20, 8, 96, 2.3, 12),
    // the same thugs, dressed for the neighbourhood
    goonspa: R.bakeSheet(makeBiped({ head: 'slug', skin: 0x9cc4a0, suit: 0xe8ecf0, robe: true, sash: 0x4a90c0, turban: 0xf0b8c8, gun: 'tommy' }), 20, 8, 96, 2.3, 40),
    goonsail: R.bakeSheet(makeBiped({ head: 'slug', skin: 0xc8b058, suit: 0xe07030, pants: 0xd8cca8, brim: 0xe0c880, stripe: 7, gun: 'tommy' }), 20, 8, 96, 2.3, 40),
    goonmeat: R.bakeSheet(makeBiped({ head: 'slug', skin: 0xb88890, suit: 0xd8d4cc, pants: 0x4a5870, chef: true, apronS: 0xc86050, gun: 'tommy' }), 20, 8, 96, 2.3, 40),
    sudser: R.bakeSheet(makeBiped({ head: 'slug', skin: 0x70b4c4, suit: 0xf0e070, pants: 0x3a6a90, jug: true, turban: 0xe06070, noGun: true }), 20, 8, 96, 2.3, 14),
    masseur: R.bakeSheet(makeBiped({ head: 'slug', skin: 0xe0a0a8, suit: 0xf4f4f0, belly: 0xf4f4f0, pants: 0xf4f4f0, sleeve: 0xe0a0a8, bulk: 1.18, noGun: true, open: true }), 20, 8, 96, 2.3, 10),
    peeper: R.bakeSheet(makeBiped({ head: 'slug', skin: 0x708060, suit: 0xb09468, robe: true, sash: 0x6a5030, hat: 0x5a4a34, claws: true, noGun: true }), 20, 8, 96, 2.3, 12),
    peeperghost: (() => { R.stip.value = 1; const s = R.bakeSheet(makeBiped({ head: 'slug', skin: 0x6a88b0, suit: 0x54709c, robe: true, sash: 0x54709c, hat: 0x54709c, claws: true, noGun: true }), 16, 8, 96, 2.3, 12); R.stip.value = 0; return s; })(),
    bellhop: R.bakeSheet(makeBiped({ head: 'slug', skin: 0xa8b860, suit: 0xb02030, pants: 0x2a2430, pillbox: 0xb02030, buttons: true, cart: true, bulk: 1.15, belly: 0xb02030 }), 20, 8, 96, 2.3, 10),
    griller: R.bakeSheet(makeBiped({ head: 'slug', skin: 0xc06040, suit: 0x3a3a40, pants: 0x2a2a30, apronS: 0xb84030, tank: true, goggles: true, nozzle: true, bulk: 1.12 }), 20, 8, 96, 2.3, 10),
    richard: R.bakeSheet(makeRichard(), 10, 8, 184, 5.2, 2),
    bea: R.bakeSheet(makeWoman({ skin: 0xc89878, hair: 0xd8d4d0, style: 'curly', top: 0x6a4a80, coat: 0x6a4a80, stripe: 8, pants: 0x4a4650, glasses: true, apron: 0xe8c860 }), 6, 8, 128, 2.3, 4),
    inga: R.bakeSheet(makeWoman({ skin: 0xecc0a0, hair: 0xf0dc98, style: 'bun', top: 0xf4f4f0, coat: 0x3c8c88, pants: 0x3c8c88, belt: 0xf4f4f0, shoe: 0xf4f4f0 }), 6, 8, 128, 2.3, 4),
    lola: R.bakeSheet(makeWoman({ skin: 0x9c6040, hair: 0x1c1420, style: 'long', top: 0xf0e8d0, coat: 0x8a2c50, pants: 0x2a2630, belt: 0xd0a840, glasses: true }), 6, 8, 128, 2.3, 4),
    pearl: R.bakeSheet(makeWoman({ skin: 0xd09870, hair: 0x7a4028, style: 'tail', cap: 0x2c4870, top: 0xe8e4d0, coat: 0xe0b830, pants: 0x3a4a60, shoe: 0x2a5a40 }), 6, 8, 128, 2.3, 4),
    frankie: R.bakeSheet(makeWoman({ skin: 0x8c5a40, hair: 0xb02c40, style: 'tail', cap: 0xf0ece4, top: 0xe8e4dc, coat: 0x4a4c54, pants: 0x3a3c44, apron: 0xc8c0b0 }), 6, 8, 128, 2.3, 4),
    leech: R.bakeSheet(makeLeech(), 4, 8, 48, 0.9, 50),
    bruiser: R.bakeSheet(makeBiped({ head: 'slug', skin: 0x9a7ab0, suit: 0xd8d0c0, belly: 0xd8d0c0, pants: 0x3a3a44, gun: 'shotgun', bulk: 1.45 }), 20, 8, 96, 2.3, 12),
    drone: R.bakeSheet(makeDrone(), 4, 8, 48, 1.4, 16),
    boss: R.bakeSheet(makeBoss(), 8, 8, 184, 5.6, 2),
    dee: R.bakeSheet(makeWoman({ skin: 0xa86c48, hair: 0x2a1a18, style: 'bun', top: 0xf0ece0, coat: 0x4a2430, pants: 0x26262e, tie: 0xd02840, apron: 0x2c3a34 }), 6, 8, 128, 2.3, 4),
    roxie: R.bakeSheet(makeWoman({ skin: 0xe0a882, hair: 0xb8381c, style: 'curly', top: 0x20202e, coat: 0x2458a0, pants: 0x2458a0, belt: 0xe0b040, shoe: 0xe0b040, mic: true }), 6, 8, 128, 2.3, 4),
    marge: R.bakeSheet(makeWoman({ skin: 0xe4b494, hair: 0xc8c4cc, style: 'bun', top: 0xc84830, coat: 0xc84830, stripe: 9, pants: 0x3a4a68, glasses: true, apron: 0x6a5430 }), 6, 8, 128, 2.3, 4),
    val: R.bakeSheet(makeWoman({ skin: 0x7c4c34, hair: 0x18141a, style: 'tail', top: 0xd8d4c8, coat: 0x38648c, pants: 0x38648c, cap: 0xd0402c, belt: 0x6a4a28 }), 6, 8, 128, 2.3, 4),
    tess: R.bakeSheet(makeWoman({ skin: 0xd89c70, hair: 0xe0b850, style: 'long', top: 0xe8e4d8, coat: 0x2c5c48, pants: 0x383040 }), 6, 8, 128, 2.3, 4),
    player: R.bakeSheet(makeBiped({ head: 'human', skin: 0xb86a20, glove: 0xb86a20, suit: 0xd86a1c, pants: 0x4a5058, gun: 'shotgun' }), 20, 8, 96, 2.3, 2),
  };
  // pickups: one frame each
  const root = new THREE.Group(), figs = [], add = (name, fn, s = 1, rot = [0.12, 0.7, 0]) => { const g = joint(root, 0, 0, 0), i = joint(g, 0, 0.14, 0); i.rotation.set(...rot); i.scale.setScalar(s); fn(i); ITEM[name] = figs.length; figs.push(g); };
  const gun = (k) => (g) => { const q = joint(g, 0, 0, 0); q.rotation.y = -Math.PI / 2 + 0.2; const r = joint(q, 0, 0.05, 0.22); GUNMODEL[k](r, {}); };
  add('medkit', (g) => { part(g, PART.box(0.4, 0.26, 0.16), 0xece8e0); part(g, PART.box(0.18, 0.055, 0.17), 0xd02828, 0, 0, 0); part(g, PART.box(0.055, 0.18, 0.17), 0xd02828, 0, 0, 0); part(g, PART.box(0.12, 0.04, 0.05), 0x50505a, 0, 0.15, 0); });
  add('snack', (g) => { part(g, PART.cyl(0.1, 0.07, 0.2, 10), 0xe04030, 0, 0, 0, { stripe: 18 }); for (let i = 0; i < 9; i++) part(g, PART.sph(0.04, 6, 5), i & 1 ? 0xfff0b8 : 0xf0d070, Math.sin(i * 2.4) * 0.06, 0.11 + (i % 3) * 0.02, Math.cos(i * 2.4) * 0.06); });
  add('vest', (g) => { part(g, PART.box(0.36, 0.36, 0.14), 0x3a5a94, 0, 0.04, 0); for (const s of [-1, 1]) part(g, PART.box(0.09, 0.12, 0.13), 0x3a5a94, s * 0.11, 0.26, 0); part(g, PART.box(0.37, 0.05, 0.15), 0xe8e060, 0, -0.02, 0); part(g, PART.box(0.26, 0.08, 0.02), 0xe8e4d8, 0, 0.12, 0.075); });
  add('bullets', (g) => { part(g, PART.box(0.24, 0.16, 0.14), 0xc8a048); part(g, PART.box(0.25, 0.05, 0.145), 0x803020, 0, 0, 0); for (let i = 0; i < 4; i++) part(g, PART.cyl(0.015, 0.018, 0.08, 6), 0xf0c860, -0.08 + i * 0.05, 0.11, 0); });
  add('shells', (g) => { part(g, PART.box(0.26, 0.14, 0.16), 0xb82a28); part(g, PART.box(0.2, 0.08, 0.17), 0xf0ece0); for (let i = 0; i < 4; i++) { part(g, PART.cyl(0.026, 0.026, 0.08, 7), 0xd03028, -0.09 + i * 0.06, 0.1, 0); part(g, PART.cyl(0.027, 0.027, 0.02, 7), 0xf0c050, -0.09 + i * 0.06, 0.145, 0); } });
  add('drum', (g) => { part(g, PART.cyl(0.13, 0.13, 0.08, 14), 0x8c96ac, 0, 0.02, 0, { rot: [Math.PI / 2, 0, 0] }); part(g, PART.cyl(0.05, 0.05, 0.1, 10), 0xd0a040, 0, 0.02, 0, { rot: [Math.PI / 2, 0, 0] }); part(g, PART.box(0.06, 0.08, 0.06), 0x8c96ac, 0, 0.16, 0); });
  add('rockets', (g) => { for (const s of [-1, 1]) { part(g, PART.cyl(0.045, 0.045, 0.24, 8), 0xb8bcae, s * 0.06, 0.04, 0); part(g, PART.cone(0.045, 0.1, 8), 0xd03828, s * 0.06, 0.21, 0); part(g, PART.box(0.14, 0.06, 0.012), 0x5a6a4a, s * 0.06, -0.06, 0); } });
  add('grenades', (g) => { for (const s of [-1, 0, 1]) { part(g, PART.sph(0.065, 9, 7), 0x5a7038, s * 0.1, 0.02 + (s ? 0 : 0.05), s ? 0 : 0.05, { spots: 40 }); part(g, PART.box(0.03, 0.05, 0.03), 0xc0c2c8, s * 0.1, 0.1 + (s ? 0 : 0.05), s ? 0 : 0.05); } });
  add('keyblue', (g) => { part(g, PART.box(0.3, 0.2, 0.02), 0x2a60e8, 0, 0.06, 0, { bright: true }); part(g, PART.box(0.07, 0.07, 0.03), 0xffd050, -0.08, 0.09, 0, { bright: true }); part(g, PART.box(0.3, 0.035, 0.03), 0xe8f0ff, 0, 0.0, 0, { bright: true }); });
  const key = (c) => (g) => { part(g, PART.box(0.3, 0.2, 0.02), c, 0, 0.06, 0, { bright: true }); part(g, PART.box(0.07, 0.07, 0.03), 0xf0f0f0, -0.08, 0.09, 0, { bright: true }); part(g, PART.box(0.3, 0.035, 0.03), 0xffffff, 0, 0, 0, { bright: true }); };
  add('keyred', key(0xe03828)); add('keygold', key(0xe0a020)); add('burner', gun('burner'), 1.1);
  add('fuel', (g) => { part(g, PART.cyl(0.09, 0.09, 0.24, 10), 0xf0e8d8, 0, 0.04, 0); part(g, PART.cyl(0.092, 0.092, 0.09, 10), 0xd83828, 0, 0.05, 0); part(g, PART.cyl(0.03, 0.05, 0.06, 8), 0x40905c, 0, 0.19, 0); });
  add('footlong', (g) => { part(g, PART.cyl(0.075, 0.075, 0.4, 9), 0xe0a860, 0, 0, 0.05, { rot: [0, 0, Math.PI / 2] }); part(g, PART.cyl(0.075, 0.075, 0.4, 9), 0xe0a860, 0, 0, -0.05, { rot: [0, 0, Math.PI / 2] }); part(g, PART.cyl(0.05, 0.05, 0.5, 9), 0xc04c30, 0, 0.06, 0, { rot: [0, 0, Math.PI / 2] }); for (let i = 0; i < 7; i++) part(g, PART.sph(0.02, 5, 4), 0xffd830, -0.18 + i * 0.06, 0.115, i & 1 ? 0.02 : -0.02); });
  add('shotgun', gun('shotgun'), 1); add('smg', gun('smg'), 1.1); add('launcher', gun('launcher'), 1);
  R.items = R.bakeSheet({ root, pose(f) { figs.forEach((g, i) => (g.visible = i === f)); } }, figs.length, 1, 48, 1.0, 60, 0.35);
}
