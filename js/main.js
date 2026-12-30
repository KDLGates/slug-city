'use strict';
// ================================================================
// Glue: game services, input, main loop, menus
// ================================================================
const $ = (id) => document.getElementById(id);

Object.assign(G, {
  say(s) { HUD.quip = { s, t: 2 + s.length * 0.045 }; },
  hint(s, while_) { HUD.hintS = s; HUD.hintT = 4.5; HUD.hintWhile = while_ || null; },
  flash(s, kind) { HUD.msgs.push({ s, kind, t: 3 }); if (HUD.msgs.length > 5) HUD.msgs.shift(); },
  setObjective(o, back) { const order = Object.keys(G.level.obj); if (G.objective === o || (!back && G.objective && order.indexOf(o) <= order.indexOf(G.objective))) return; G.objective = o; HUD.objT = 4; if (G.time > 1) Snd.play('uikill'); },
  navDirty(x0, z0, x1, z1) { G.navQ.push([x0, z0, x1, z1]); },
  quake(k) { G.player.shake = Math.max(G.player.shake, k); G.quakeT = k; },
  // a conversation on the radio, or with someone in the room: [[who, line], ...]
  talk(lines) { G.talkQ = lines.slice(); G.talkT = 0; },
  checkpoint(id) { const p = G.player; if (!p.dead) G.cp = { x: p.x, z: p.z, yaw: p.yaw, id, falls: G.cp && G.cp.id === id ? G.cp.falls || 0 : 0 }; },
  onPlayerHit(zone, e) {
    if (zone === 'tank') zone = 'head';
    if (zone === 'shield') { HUD.mark = Math.max(HUD.mark, 0.06); HUD.markHead = false; return; }
    const head = zone === 'head', kill = !!(e && e.dead);
    G.hitThisShot = true;
    HUD.mark = Math.max(HUD.mark, kill ? 0.22 : head ? 0.2 : 0.15);
    HUD.markHead = HUD.markHead || head;
    if (kill) HUD.markKill = 0.24;
    if (!G.hitSndT || G.time - G.hitSndT > 0.035) { Snd.play(kill ? 'killmark' : head ? 'headmark' : 'hitmark'); G.hitSndT = G.time; }
    G.hitStop = Math.max(G.hitStop, kill ? (head ? 0.05 : 0.028) : head ? 0.042 : 0.018);
  },
  win() {
    if (G.mode === 'win') return; G.mode = 'win'; document.exitPointerLock && document.exitPointerLock(); const s = G.stats, acc = s.shots ? Math.round((s.hits / s.shots) * 100) : 0, m = Math.floor(s.time / 60), ss = String(Math.floor(s.time % 60)).padStart(2, '0');
    $('tally').innerHTML = [['Time', m + ':' + ss], ['Par', G.level.par], ['Pests controlled', Math.min(s.kills, s.total) + ' / ' + s.total], ['Secrets', s.secrets + ' / ' + s.secretTotal], ['Accuracy', acc + '%'], ['Headshots', s.heads], ['Finishers', s.execs || 0], ['Longest chain', Rush.best], ['Deaths', s.deaths], ['Invoice total', '$' + G.player.score.toLocaleString('en-US')]].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
    const last = G.levelI === LEVELS.length - 1; $('wintitle').textContent = last ? 'Episode complete' : G.level.name.toLowerCase().replace(/(^|\s)\w/g, (c) => c.toUpperCase()) + ' cleared'; $('story').textContent = G.level.won; $('next').hidden = last; if (!last) $('nextname').textContent = LEVELS[G.levelI + 1].id + ' ' + LEVELS[G.levelI + 1].name; show('win');
  },
});

// What you carry out of one level and into the next
const packUp = () => { const p = G.player, A = p.arms; return { own: { ...A.own }, mag: { ...A.mag }, res: { ...A.res }, nades: A.nades, cur: A.cur, hp: Math.max(p.hp, 60), armor: p.armor, score: p.score }; };
function equip(p, kit) {
  const A = p.arms; if (!kit) return; Object.assign(A.own, kit.own); Object.assign(A.res, kit.res); if (kit.mag) Object.assign(A.mag, kit.mag); A.nades = kit.nades; A.cur = kit.cur; p.hp = kit.hp || 100; p.armor = kit.armor || 0; p.score = kit.score || 0;
}
// i: which level. kit: what you bring; left out, the level hands you a sensible loadout
function newGame(i = G.levelI || 0, kit = LEVELS[i].kit) {
  G.levelI = i; G.level = LEVELS[i]; G.kit = kit; G.talkQ = []; G.pools = []; G.rings = []; G.seals = []; G.count = null; G.waves = {}; G.onTick = null; G.onDraw = null; HUD.objT = 0; HUD.barks = []; Object.assign(G, { via: {}, lateQ: [], dirT: 0, barkT: 0, cueT: 0, sudsT: 0, ramT: 0 });
  // tear down
  for (const m of R.sectorMeshes) if (m) { R.scene.remove(m); m.geometry.dispose(); }
  R.sectorMeshes = []; for (const d of G.doors || []) d.dispose(); for (const p of G.world ? G.world.props : []) { if (p.mesh) R.scene.remove(p.mesh); if (p.glass) R.scene.remove(p.glass); if (p.screen) R.scene.remove(p.screen); }
  for (const k in R.sheets) { R.sheets[k].batch.begin(); R.sheets[k].batch.end(); }
  const P = R.decals.geometry.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, -99); P.needsUpdate = true; R.decalOwner.fill(null);
  FX.reset(); Rush.reset(); Object.assign(G, { chains: [], zones: [], slowT: 0, fightT: 0, enemies: [], pickups: [], projectiles: [], doors: [], lifts: [], breakwalls: [], mirrors: [], flags: {}, keys: {}, tokens: new Set(), navQ: [], nadeCool: 10, aiBudget: 1, objective: null, bossE: null, camdesk: null, time: 0, quakeT: 0, cp: null, hitStop: 0, hitSndT: 0 }); HUD.mark = 0; HUD.markKill = 0; HUD.markHead = false;
  G.stats = { kills: 0, total: 0, secrets: 0, secretTotal: 0, shots: 0, hits: 0, heads: 0, time: 0, deaths: 0 }; HUD.msgs = []; HUD.goo = []; HUD.quip = null; HUD.hintT = 0; Music.level(G.level.music);
  G.world = new World(G.level.sectors.map((s) => ({ ...s })));
  for (const s of G.world.sectors) R.buildSector(s);
  const st = G.level.start; G.player = new Player(...st); equip(G.player, kit); G.keys = {};
  G.level.build(); G.updateHeights = null;
  G.nav = new Nav(G.world); G.setObjective(G.level.first); G.cp = { x: st[0], z: st[1], yaw: st[2] }; G.player.sec.seen = true; HUD.card = { id: G.level.id, s: G.level.name, t: 3.6 };
  // a fresh start says both ways into cover, once the title card has gone
  if (kit === LEVELS[i].kit) FX.after(3.6, () => { if (!G.flags.cover) { G.hint('[Q] TAKE COVER, OR SPRINT AND [C] TO SLIDE IN', () => !G.flags.cover); HUD.hintT = 7; } });
}
function respawn() {
  const o = G.player, p = (G.player = new Player(G.cp.x, G.cp.z, G.cp.yaw)); p.arms = o.arms; p.arms.reloadT = -1; p.arms.cook = -1; p.score = Math.max(0, o.score - 500); Rush.reset(false); p.iframe = 1.5; const again = (G.cp.falls = (G.cp.falls || 0) + 1) - 1; if (again > 0) { p.armor = Math.max(p.armor, Math.min(75, again * 25)); p.iframe = 2.5; G.flash('ON THE HOUSE: ARMOR +' + p.armor); } // dying twice in one spot is the room's fault: no death spirals
  p.arms.res.cal = Math.max(p.arms.res.cal, 24); if (p.arms.own.shotgun) p.arms.res.shells = Math.max(p.arms.res.shells, 6);
  G.projectiles = []; for (const e of G.enemies) if (!e.dead && e.awake && !e.T.boss) { e.releaseToken(); e.burst = e.aimT = 0; e.cover = e.leads = e.path = null; e.state = 'search'; e.lostT = 4; e.canSee = false; e.fear = 0; } if (G.bossE && G.bossE.awake && !G.bossE.dead) { G.bossE.phase = G.bossE.T.calm || 'crawl'; G.bossE.pt = 2; } G.pools = []; G.rings = []; G.say(G.deal('back', ['ROUND TWO. I USUALLY NEED A MINUTE.', 'I MEANT TO DO THAT.', 'UP AGAIN. STILL GOT IT.', 'NOBODY SAW THAT.', 'THEY DO NOT PAY ME ENOUGH.', 'HAZARD PAY. DEFINITELY HAZARD PAY.', 'WORSE THAN THE TERMITES.']));
}

// ---------------------------------------------------------------- simulation step
const EMPTY = {};
function tick(dt, inp) {
  G.time += dt; if (!G.player.dead) G.stats.time += dt; G.nadeCool -= dt; G.aiBudget = 1;
  if (G.navQ.length) { const q = G.navQ.shift(); G.nav.refresh(...q); }
  Rush.update(dt); const p = G.player, was = p.sec; p.update(dt, inp); Grime.update(dt);
  for (const z of G.zones) if (!z.done && !p.dead && (!z.when || z.when()) && p.x > z.x0 && p.x < z.x1 && p.z > z.z0 && p.z < z.z1) { z.done = true; z.fn(); }
  G.direct(dt);
  if (p.sec !== was || !p.sec.seen) { p.sec.seen = true; for (const w of p.sec.walls) if (w.nb) w.nb.seen = true; G.onEnter(p.sec); }
  if (p.dead && p.deadT > 1 && inp.firePressed) { respawn(); return; }
  for (const d of G.doors) d.update(dt); for (const l of G.lifts) l.update(dt); for (const s of G.seals) s.update(dt);
  hazards(dt); if (G.onTick) G.onTick(dt);
  if (G.talkQ.length && (G.talkT -= dt) <= 0) { const [who, line] = G.talkQ.shift(); G.say(who + ': "' + line + '"'); G.talkT = 1.5 + line.length * 0.05; }
  for (const q of G.world.props) if (q.tick && (q.alive || q.type === 'disco')) q.tick(dt);
  if (G.time % 1 < dt) G.world.props = G.world.props.filter((q) => q.alive || q.type === 'disco');
  let hot = 0; for (let i = 0; i < G.enemies.length; i++) { const e = G.enemies[i]; e.update(dt); if (!e.dead && e.awake && e.lostT < 5) hot++; }
  Music.heat = damp(Music.heat, hot ? 1 : 0, hot ? 3 : 0.4, dt);
  for (let i = G.projectiles.length - 1; i >= 0; i--) if (!G.projectiles[i].update(dt)) G.projectiles.splice(i, 1);
  updatePickups(dt); FX.update(dt);
  p.useTarget = p.dead ? null : p.usable(); p.kickTarget = p.dead ? null : p.kickable();
}

// ---------------------------------------------------------------- drawing
function drawWorld() {
  const p = G.player, W = G.world, menu = G.mode === 'menu';
  for (const s of R.dirty) R.buildSector(s); R.dirty.clear();
  R.shared.time.value = G.time; R.dawn.value = p.sec.id === 'dawn' || G.flags.dawn ? Math.min(1, R.dawn.value + 0.01) : 0; R.updateSectorLights();
  let ex = p.camX, ey = p.camY, ez = p.camZ, yaw = p.yaw + p.recY, pitch = p.pitch + p.recP, roll = p.roll;
  if (menu) { const t = performance.now() / 1000; ex = 1.5 + Math.sin(t * 0.1) * 2; ez = 9.4; ey = 2.1; yaw = -1.05 + Math.sin(t * 0.13) * 0.28; pitch = 0.06; roll = 0; }
  if (p.shake > 0 && !menu) { const s = p.shake * p.shake * 0.03; yaw += rnd(-s, s); pitch += rnd(-s, s); roll += rnd(-s, s) * 1.5; ey += rnd(-s, s); }
  const zoom = lerp(1, WEAPONS[p.arms.cur].zoom, p.ads) * (p.sprinting ? 1.05 : 1) * (R.rushK = damp(R.rushK || 1, Rush.on > 0 ? 1.1 : 1, 8, 1 / 60)), hf = (G.opts.fov * Math.PI) / 180, vf = 2 * Math.atan(Math.tan(hf / 2) / Math.max(1.2, R.cam.aspect)) * zoom; R.vfov = vf;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  R.setView(R.cam, ex, ey, ez, yaw, pitch, roll, (vf * 180) / Math.PI, G.opts.shear);
  R.shared.eye.value.set(ex, ey, ez);
  const lights = [...FX.lamps, ...FX.lights]; for (const q of G.projectiles) { const l = q.light(); if (l) lights.push({ x: q.x, y: q.y, z: q.z, r: l[0], c: l[1], k: 1, pri: 4 }); } for (const q of G.pickups) if (q.type.startsWith('key')) lights.push({ x: q.x, y: q.y + 0.4, z: q.z, r: 2, c: { keyblue: [0.3, 0.5, 1], keyred: [1, 0.3, 0.2], keygold: [1, 0.8, 0.2] }[q.type], k: 0.8 });
  R.uploadLights(lights, ex, ez);

  // sprites
  R.shadows.length = 0; R.spr.begin(); for (const k in R.sheets) R.sheets[k].batch.begin(); R.items.batch.begin();
  for (const q of W.props) if (q.sprites && q.alive) q.sprites(R.spr);
  for (const q of G.projectiles) q.draw(R.spr);
  for (const q of G.pickups) { const y = q.y + 0.06 + Math.sin(G.time * 2.6 + q.t) * 0.04, L = q.sec.lightCur, l = [Math.max(L[0], 0.55), Math.max(L[1], 0.55), Math.max(L[2], 0.55)]; if (ITEM[q.type] === undefined) R.spr.tex('fx_can', q.x, y, q.z, 0.18, 0.42, l); else R.items.add(q.x, y, q.z, ITEM[q.type], 0, l, 1); R.shadows.push([q.x, q.y, q.z, 0.45]); }
  for (const e of G.enemies) e.draw(); if (G.onDraw) G.onDraw(R.spr); drawPools(); FX.draw(R.spr); FX.drawTracers();
  R.drawShadows(); R.spr.end(); for (const k in R.sheets) if (k !== 'player') R.sheets[k].batch.end(); R.items.batch.end();
  const pl = R.sheets.player.batch; pl.mesh.visible = false;
  const playerSprite = (cx, cz) => { pl.begin(); const mv = Math.hypot(p.vx, p.vz) > 0.6; R.sheets.player.add(p.x, p.y, p.z, p.crouch ? FR.hide : p.arms.boot > 0.1 ? FR.kick : p.arms.flashT > 0 ? FR.fire : mv ? FR.walk + ((p.bob * 1.1) | 0) % 4 : FR.aim, spriteDir(p.yaw, cx, cz, p.x, p.z), p.sec.lightCur); pl.end(); };

  const r = R.r; r.setClearColor(0, 1);
  // mirrors
  for (const m of G.mirrors) { if (!m.alive) continue; const d = (ex - m.plane.x) * m.plane.nx + (ez - m.plane.z) * m.plane.nz; if (d <= 0 || Math.hypot(ex - m.x, ez - m.z) > 13 || (p.sec !== m.sec && !p.sec.mir)) { m.glass.visible = false; continue; } m.glass.visible = false; const mx = ex - 2 * d * m.plane.nx, mz = ez - 2 * d * m.plane.nz; playerSprite(mx, mz); R.renderMirror(m.plane); pl.mesh.visible = false; m.glass.visible = true; m.glass.material.uniforms.res.value.set(R.w, R.h); }
  // security monitor, a few frames a second like the real thing
  const cd = G.camdesk; if (cd && Math.hypot(ex - cd.x, ez - cd.z) < 14 && G.time - (R.camT || -9) > 0.12) { R.camT = G.time; const c = G.secCams[cd.cam], k = R.secCam || (R.secCam = new THREE.PerspectiveCamera(70, 4 / 3, 0.1, 200)); k.rotation.order = 'YXZ'; R.setView(k, c.x, c.y, c.z, c.yaw + Math.sin(G.time * 0.4) * 0.35, c.pitch, 0, 70, false); R.shared.eye.value.set(c.x, c.y, c.z); cd.screen.visible = false; playerSprite(c.x, c.z); r.setRenderTarget(R.camRT); r.clear(); r.render(R.scene, k); pl.mesh.visible = false; cd.screen.visible = true; R.shared.eye.value.set(ex, ey, ez); }

  r.setRenderTarget(R.main); r.clear(); r.render(R.scene, R.cam);
  if (!menu && !p.dead && G.mode !== 'win') { drawViewmodel(p); r.clearDepth(); r.render(R.vmScene, R.vmCam); }
  const u = R.postMat.uniforms; u.usePal.value = G.opts.palette ? 1 : 0; u.grey.value = p.dead ? 0.6 : 0; u.vig.value = p.cover && !p.exposed ? 0.55 : 0.28 + p.suppress * 0.4;
  if (p.hurtT > 0 || p.dead) u.tint.value.set(0.75, 0.06, 0.03, Math.min(0.75, p.hurtT + (p.dead ? 0.4 : 0))); else if (Rush.on > 0) u.tint.value.set(1, 0.66, 0.16, 0.08 + 0.04 * Math.sin(G.time * 9)); else if (p.gotFlash > 0) u.tint.value.set(1, 0.85, 0.35, p.gotFlash * 0.8); else if (p.hp < 30) u.tint.value.set(0.7, 0.05, 0.03, 0.18 + 0.1 * Math.sin(G.time * 5)); else u.tint.value.w = 0;
  r.setRenderTarget(null); r.render(R.postScene, R.postCam);
}
R.shadows = [];
R.initShadows = () => { const b = new GeoB(); for (let i = 0; i < 90; i++) b.quad([0, -99, 0], [0, -99, 0], [0, -99, 0], [0, -99, 0], [0, 1, 0], [0.02, 0.02, 31.9, 0.02, 31.9, 31.9, 0.02, 31.9], 'fx_shadow'); R.shMesh = b.mesh(R.decalMat); R.shMesh.frustumCulled = false; R.scene.add(R.shMesh); };
R.drawShadows = () => { const P = R.shMesh.geometry.attributes.position, n = Math.min(90, R.shadows.length); for (let i = 0; i < n; i++) { const [x, y, z, s] = R.shadows[i], h = s / 2; P.setXYZ(i * 4, x - h, y + 0.015, z - h); P.setXYZ(i * 4 + 1, x + h, y + 0.015, z - h); P.setXYZ(i * 4 + 2, x + h, y + 0.015, z + h); P.setXYZ(i * 4 + 3, x - h, y + 0.015, z + h); } P.needsUpdate = true; R.shMesh.geometry.setDrawRange(0, n * 6); };

// hip x, y, z, then aim z and how far the sights sit below centre
const VM = { pistol: [0.13, -0.125, -0.44, -0.46, 0.014], shotgun: [0.13, -0.135, -0.4, -0.5, 0.028], smg: [0.13, -0.14, -0.42, -0.52, 0.03], launcher: [0.16, -0.17, -0.42, -0.42, 0.03], burner: [0.15, -0.16, -0.42, -0.46, 0.04] };
function drawViewmodel(p) {
  const A = p.arms, d = A.d, L = p.sec.lightCur, fl = A.flashT > 0 ? 0.6 : 0; R.vmLit.set(clamp(L[0] * 1.15 + fl, 0.3, 1.5), clamp(L[1] * 1.15 + fl, 0.3, 1.4), clamp(L[2] * 1.15 + fl * 0.7, 0.3, 1.3));
  for (const k in R.vm) R.vm[k].root.visible = k === A.cur;
  const m = R.vm[A.cur], a = p.ads * p.ads * (3 - 2 * p.ads), sprint = (A.runK = damp(A.runK || 0, p.sprinting ? 1 : 0, 9, 1 / 60)), bob = p.bob * 1, bk = p.bobA * (1 - a * 0.85), hide = p.cover && !p.exposed ? 1 : 0;
  A.hideK = damp(A.hideK || 0, hide && !p.blind ? 1 : 0, 10, 1 / 60); A.blindK = damp(A.blindK || 0, p.blind && (A.flashT > 0 || A.cool > -0.15) ? 1 : 0, 16, 1 / 60);
  A.sway[0] = damp(A.sway[0], clamp((IN.mdx || 0) * -0.0009, -0.05, 0.05), 9, 1 / 60); A.sway[1] = damp(A.sway[1], clamp((IN.mdy || 0) * 0.0009, -0.05, 0.05), 9, 1 / 60);
  const V = VM[A.cur]; let x = lerp(V[0], 0, a), y = lerp(V[1], -m.sight - V[4], a), z = lerp(V[2], V[3], a), rx = lerp(0.03, 0, a), ry = lerp(0.09, 0, a), rz = 0;
  x += Math.sin(bob) * 0.016 * bk + A.sway[0] + (A.kickX || 0); y += -Math.abs(Math.cos(bob)) * 0.014 * bk + A.sway[1] - p.landK * 0.25; z += A.kickZ; rx += A.kickR * lerp(1, 0.35, a); y += A.kickZ * 0.22 * (1 - a);
  rx -= sprint * 0.35; ry += sprint * 0.55; y -= sprint * 0.05; // gun down while running
  y -= A.swap * 0.3; rx -= A.swap * 0.7;
  rx += A.hideK * 0.55; ry += A.hideK * 0.2; y -= A.hideK * 0.02; // muzzle up, tucked in
  if (A.blindK > 0.01 && p.cover) { const side = p.cover.low ? 0 : Math.sign(p.edge); y += A.blindK * (p.cover.low ? 0.24 : 0.05); x += A.blindK * side * 0.16; rz -= A.blindK * (p.cover.low ? 0.5 : side * 0.5); }
  // reload choreography
  if (m.mag) m.mag.visible = true; m.handL.position.copy(m.handL0);
  if (A.reloadT >= 0) { const t = A.reloadT / d.reload, dip = Math.sin(clamp(t, 0, 1) * Math.PI); if (d.perShell) { rx += 0.35; rz += 0.45; y += 0.01; m.handL.position.y -= 0.05 + 0.08 * Math.abs(Math.cos(t * Math.PI)); m.handL.position.z += 0.3; } else { rz += dip * 0.55; rx += dip * 0.3; y -= dip * 0.04; if (m.mag) { m.mag.visible = t < 0.15 || t > 0.5; if (t > 0.1 && t < 0.75) { m.handL.position.set(0, m.fore[1] - 0.1 - 0.1 * Math.sin(((t - 0.1) / 0.65) * Math.PI), (m.mag.position.z + m.fore[2]) / 2); } } } }
  if (m.pump) m.pump.position.z = -0.36 + (A.pumpT > 0 && A.pumpT < 1 ? Math.sin(A.pumpT * Math.PI) * 0.11 : 0); if (A.cur === 'shotgun' && A.pumpT > 0 && A.pumpT < 1) { rx += Math.sin(A.pumpT * Math.PI) * 0.1; }
  if (m.slide) m.slide.position.z = -0.09 + (A.mag.pistol === 0 ? 0.05 : A.flashT > 0 ? 0.05 : 0); if (A.cur === 'launcher' && m.mag) m.mag.visible = A.mag.launcher > 0 || (A.reloadT > 0 && A.reloadT / d.reload > 0.5);
  if (p.vault) { y -= 0.12; rz += 0.5; }
  if (A.cook >= 0 || A.tossT > 0) { y -= 0.2; } R.vmNade.visible = A.cook >= 0; if (A.cook >= 0) { R.vmNade.position.set(-0.13, -0.1, -0.34); R.vmNade.rotation.set(0.3 + Math.min(0.4, A.cook), 0.3, 0); }
  const b = A.boot; R.vmBoot.visible = b > 0; if (b > 0) { const t = 1 - b / 0.42, e = Math.sin(Math.min(1, t * 1.25) * Math.PI); R.vmBoot.position.set(0.05, -0.62 + e * 0.4, -0.55 - e * 0.45); R.vmBoot.rotation.x = 0.7 - e * 0.5; x += e * 0.08; y -= e * 0.05; rz -= e * 0.2; }
  m.g.position.set(x, y, z); m.g.rotation.set(rx, ry, rz); m.flash.visible = A.flashT > 0; m.flash.rotation.z = rnd(TAU); m.flash.scale.setScalar(rnd(0.9, 1.45) * lerp(1, 0.7, a) * (A.cur === 'shotgun' ? 1.25 : A.cur === 'launcher' ? 1.15 : 1));
}

// ---------------------------------------------------------------- input
const IN = { k: {}, fire: false, aim: false, q: {}, mdx: 0, mdy: 0, lastD: 0, locked: false, soft: false };
function gatherInput() {
  const k = IN.k, q = IN.q, inp = { fwd: k.KeyW, back: k.KeyS, left: k.KeyA, right: k.KeyD, sprint: k.ShiftLeft || k.ShiftRight, crouchHeld: k.KeyC, fire: IN.fire, aim: IN.aim, nadeHeld: k.KeyG, firePressed: q.fire, jump: q.Space, crouch: q.KeyC, cover: q.KeyQ, use: q.KeyE, rush: q.KeyV, reload: q.KeyR, kick: q.KeyF, nadeDown: q.KeyG };
  IN.q = {}; return inp;
}
const show = (id) => { for (const e of document.querySelectorAll('.screen')) e.hidden = e.id !== id; document.body.dataset.screen = id || ''; fitMenu(); };
// The menu's scrollbar is hidden, so anything below the fold would be lost: shrink it to fit instead.
function fitMenu() {
  const m = $('menu'), col = m.firstElementChild; if (m.hidden) return;
  col.style.zoom = '';
  for (let i = 0; i < 4 && m.scrollHeight > m.clientHeight; i++) col.style.zoom = (+col.style.zoom || 1) * (m.clientHeight / m.scrollHeight) * 0.99;
}
function play() {
  Snd.init(); G.mode = 'play'; show(null); IN.fire = IN.aim = false; IN.k = {}; IN.q = {}; $('game').focus(); grabMouse();
}
// Browsers refuse a new lock for about a second after Esc, and some embeds refuse it always.
// Until it succeeds we play with the plain cursor (arrow keys also turn), and every click tries again.
function grabMouse() {
  const soft = () => { IN.soft = true; }, c = $('game');
  try { if (!c.requestPointerLock) return soft(); const r = c.requestPointerLock(); if (r && r.catch) r.catch(soft); } catch (e) { soft(); }
}
function pause() { if (G.mode !== 'play') return; G.mode = 'pause'; syncOpts(); show('pause'); if (document.pointerLockElement) document.exitPointerLock(); }
function bindInput() {
  const act = (e) => G.mode === 'play';
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' || e.code === 'KeyP') { if (G.mode === 'play') { pause(); e.preventDefault(); } else if (G.mode === 'pause' && e.code === 'KeyP') play(); return; }
    if (!act()) return; if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Quote', 'Slash'].includes(e.code)) e.preventDefault();
    if (e.repeat) return; IN.k[e.code] = true; IN.q[e.code] = true; const A = G.player.arms; if (/^Digit[1-5]$/.test(e.code)) A.select(WLIST[+e.code[5] - 1]); if (e.code === 'Tab' || e.code === 'KeyM') HUD.map = !HUD.map;
  });
  addEventListener('keyup', (e) => { IN.k[e.code] = false; });
  addEventListener('blur', () => { IN.k = {}; IN.fire = IN.aim = false; });
  addEventListener('mousedown', (e) => { if (!act() || e.target.closest('.screen')) return; if (!IN.locked) { grabMouse(); if (!IN.soft) return; } if (e.button === 0) { IN.fire = true; IN.q.fire = true; } if (e.button === 2) IN.aim = true; e.preventDefault(); });
  addEventListener('mouseup', (e) => { if (e.button === 0) IN.fire = false; if (e.button === 2) IN.aim = false; });
  addEventListener('contextmenu', (e) => { if (!e.target.closest('.screen')) e.preventDefault(); });
  addEventListener('mousemove', (e) => { if (!act() || !(IN.locked || IN.soft)) return; if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return; IN.mdx = e.movementX; IN.mdy = e.movementY; if (!G.player.dead) G.player.look(e.movementX, e.movementY); });
  addEventListener('wheel', (e) => { if (!act()) return; e.preventDefault(); if (performance.now() - IN.lastD > 90) { IN.lastD = performance.now(); G.player.arms.cycle(e.deltaY > 0 ? 1 : -1); } }, { passive: false }); // or an embedding page scrolls
  document.addEventListener('pointerlockchange', () => { const l = !!document.pointerLockElement; if (IN.locked && !l && G.mode === 'play') pause(); IN.locked = l; if (l) IN.soft = false; });
  document.addEventListener('pointerlockerror', () => { IN.soft = true; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  addEventListener('resize', resize);
}
function resize() { R.resize(); HUD.resize(R.w, R.h); fitMenu(); }

// ---------------------------------------------------------------- options
const KEY = 'slugcity.opts';
function loadOpts() { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); if (o.v !== 2) { delete o.res; o.v = 2; } Object.assign(G.opts, o); } catch (e) { /* private mode */ } }
function saveOpts() { try { localStorage.setItem(KEY, JSON.stringify(G.opts)); } catch (e) { /* private mode */ } }
function syncOpts() { for (const e of document.querySelectorAll('[data-opt]')) { const v = G.opts[e.dataset.opt]; if (e.type === 'checkbox') e.checked = !!v; else e.value = v; } }
function bindOpts() {
  for (const e of document.querySelectorAll('[data-opt]')) e.addEventListener('input', () => { G.opts[e.dataset.opt] = e.type === 'checkbox' ? e.checked : +e.value; if (e.dataset.opt === 'res') resize(); Snd.setVol(); saveOpts(); syncOpts(); });
  for (const b of document.querySelectorAll('[data-diff]')) b.addEventListener('click', () => { G.opts.difficulty = +b.dataset.diff; saveOpts(); newGame(G.pickLevel || 0); play(); });
  for (const b of document.querySelectorAll('[data-level]')) b.addEventListener('click', () => { G.pickLevel = +b.dataset.level; for (const q of document.querySelectorAll('[data-level]')) q.setAttribute('aria-pressed', q === b); showSign(b); });
  $('resume').addEventListener('click', play); $('restart').addEventListener('click', () => { newGame(G.levelI, G.kit); play(); }); $('next').addEventListener('click', () => { newGame(G.levelI + 1, packUp()); play(); });
  // only the desktop release can close itself, and it has its own window for full screen
  const desktop = /[?&]desktop=1/.test(location.search); if (!desktop) bindFullscreen();
  if (desktop) for (const b of document.querySelectorAll('.quitapp')) { b.hidden = false; b.addEventListener('click', () => window.close()); }
  for (const id of ['again', 'quit']) $(id).addEventListener('click', () => { newGame(0); G.mode = 'menu'; show('menu'); });
}

// The neon sign under the title names the level picked, in that level's colour.
function showSign(b) {
  const s = $('sign'), own = b.dataset.level !== '0'; // the first keeps the sign's own pink
  s.textContent = b.querySelector('span').firstChild.textContent;
  s.style.setProperty('--sign', own ? getComputedStyle(b).getPropertyValue('--tag') : '');
  s.style.setProperty('--glow', own ? '#fff' : '');
  fitMenu();
}

// ---------------------------------------------------------------- full screen (docs/SPEC-FULLSCREEN.md)
// The browser owns this and only grants it on a click, so it is read from the page and never saved.
const isFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function setFullscreen(on) {
  if (on === isFullscreen()) return;
  const d = document, el = on ? d.documentElement : d, ask = on ? el.requestFullscreen || el.webkitRequestFullscreen : el.exitFullscreen || el.webkitExitFullscreen;
  const done = ask.call(el); if (done && done.catch) done.catch(syncFullscreen);
}
function syncFullscreen() { const on = isFullscreen(); $('fullscreen').checked = on; for (const b of document.querySelectorAll('.fsbtn')) b.textContent = on ? 'Exit full screen' : 'Full screen'; }
function bindFullscreen() {
  if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled)) return; // an embed can forbid it
  for (const e of document.querySelectorAll('.fsbtn, .fsopt')) e.hidden = false;
  for (const b of document.querySelectorAll('.fsbtn')) b.addEventListener('click', () => setFullscreen(!isFullscreen()));
  $('fullscreen').addEventListener('change', (e) => setFullscreen(e.target.checked));
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, syncFullscreen);
  syncFullscreen();
}
if (document.fonts) document.fonts.ready.then(fitMenu); // the real fonts are taller than the stand-ins

// ---------------------------------------------------------------- loop
let lastT = 0;
function frame_(t) {
  requestAnimationFrame(frame_); const raw = Math.min(0.1, (t - lastT) / 1000 || 0.016); lastT = t; G.fps = damp(G.fps || 60, 1 / Math.max(raw, 0.001), 3, raw);
  if (G.manual) return;
  G.frame(raw);
}
G.frame = (raw) => {
  if (G.mode === 'play') {
    const p = G.player, key = IN.k; if (!p.dead) { const tr = 2.6 * raw / (0.0022 * G.opts.sens); p.look(((key.ArrowRight ? 1 : 0) - (key.ArrowLeft ? 1 : 0)) * tr, ((key.ArrowDown ? 1 : 0) - (key.ArrowUp ? 1 : 0)) * tr * 0.6); }
    G.hitStop -= raw; G.slowT -= raw; const dt = raw * (G.hitStop > 0 ? 0.12 : G.slowT > 0 ? 0.35 : 1), n = Math.max(1, Math.ceil(dt / 0.02)), inp = gatherInput();
    for (let i = 0; i < n; i++) { tick(dt / n, inp); if (!i) for (const k of ['firePressed', 'jump', 'crouch', 'cover', 'use', 'reload', 'kick', 'rush', 'nadeDown']) inp[k] = false; }
    if (G.quakeT > 0) { G.quakeT -= raw; G.player.shake = Math.max(G.player.shake, Math.min(0.9, G.quakeT)); }
    IN.mdx *= 0.6; IN.mdy *= 0.6;
  } else if (G.mode === 'menu') { G.time += raw; Grime.update(raw); }
  Snd.setRain(); Music.update(); drawWorld(); HUD.draw(raw);
};

function boot() {
  const fail = (m) => { $('loading').textContent = m; show('load'); };
  if (typeof THREE === 'undefined') return fail('Could not load Three.js. Check your connection and reload.');
  try {
    loadOpts(); generateTextures(); initRenderer($('game')); HUD.init($('hud')); R.resize(); HUD.resize(R.w, R.h); bakeActors(); buildViewmodels(); R.initShadows(); initPools(); newGame(0); bindInput(); bindOpts(); syncOpts(); G.mode = 'menu'; show('menu'); requestAnimationFrame(frame_);
  } catch (e) { console.error(e); fail(/WebGL/i.test(e.message) ? 'This game needs WebGL, which this browser has turned off.' : 'Startup failed: ' + e.message); }
}
setTimeout(boot, 30);
