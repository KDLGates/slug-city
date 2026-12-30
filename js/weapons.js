'use strict';
// ================================================================
// Weapons, bullets (with penetration), projectiles, pickups
// ================================================================
const WEAPONS = {
  pistol: { slot: 1, name: 'NOTARY .45', dmg: 26, rpm: 400, mag: 12, ammo: 'cal', spread: 0.009, bloom: 0.011, kick: [0.028, 0.005], hold: 0.055, recov: 16, pat: 'snap', flash: 0.06, shake: 0.08, knock: 2.8, punch: 1.2, reload: 1.25, head: 2.4, zoom: 0.78, snd: 'pistol', pen: 0.6, casing: 'fx_casing' },
  shotgun: { slot: 2, name: 'SALT SHAKER', dmg: 11, pellets: 9, rpm: 72, mag: 6, ammo: 'shells', spread: 0.058, adsSpread: 0.46, bloom: 0.022, kick: [0.082, 0.01], hold: 0.1, recov: 9, pat: 'up', flash: 0.095, shake: 0.3, knock: 7.2, punch: 1.85, reload: 0.46, perShell: true, head: 1.6, zoom: 0.84, snd: 'shotgun', pen: 0.35, casing: 'fx_shell', pump: true },
  smg: { slot: 3, name: 'RIPSAW', dmg: 15, rpm: 720, auto: true, mag: 40, ammo: 'drum', spread: 0.014, bloom: 0.006, kick: [0.015, 0.01], hold: 0.028, recov: 12, pat: 'weave', climb: 0.075, flash: 0.038, shake: 0.04, knock: 1.5, punch: 0.95, reload: 1.9, head: 1.9, zoom: 0.74, snd: 'smg', pen: 0.55, casing: 'fx_casing' },
  launcher: { slot: 4, name: 'EVICTION NOTICE', dmg: 190, rpm: 60, mag: 1, ammo: 'rockets', spread: 0.004, bloom: 0, kick: [0.072, 0.008], hold: 0.12, recov: 8, pat: 'up', flash: 0.11, shake: 0.42, knock: 4, punch: 1.55, reload: 1.7, head: 1, zoom: 0.8, snd: 'launch', rocket: true },
};
WEAPONS.burner = { slot: 5, name: 'THE DEGREASER', dmg: 9, rpm: 760, auto: true, mag: 50, ammo: 'fuel', spread: 0.03, bloom: 0, kick: [0.006, 0.004], hold: 0.02, recov: 14, pat: 'spray', flash: 0.1, shake: 0.025, knock: 0.45, punch: 0.45, reload: 1.7, head: 1, zoom: 0.92, snd: 'flame', flame: true };
const WLIST = ['pistol', 'shotgun', 'smg', 'launcher', 'burner'];
const AMMO_MAX = { cal: 120, shells: 48, drum: 200, rockets: 12, fuel: 200 };
// active-reload sweet spot, as a fraction of the reload
const SWEET = [0.5, 0.66];

// One bullet, by anyone. Thin materials let it through at reduced damage.
function fireBullet(ox, oy, oz, dx, dy, dz, o) {
  const W = G.world, skip = new Set(o.skip || []);
  let dmg = o.dmg, from = [ox, oy, oz], end = null;
  const sec = o.sector || W.find(ox, oz);
  for (let i = 0; i < 4; i++) {
    const h = W.ray(ox, oy, oz, dx, dy, dz, o.range || 120, { skip, sector: sec });
    let best = null, bt = h.t;
    if (o.src === 'player') {
      for (const e of G.enemies) {
        if (e.dead) { continue; }
        const r = e.hitTest(ox, oy, oz, dx, dy, dz, bt);
        if (r) { best = { e, r }; bt = r.t; }
        else { // near miss suppresses
          const tx = e.x - ox, tz = e.z - oz, along = tx * dx + tz * dz;
          if (along > 0 && along < h.t && Math.abs(tx * dz - tz * dx) < 1.1) e.suppress = Math.min(2, (e.suppress || 0) + 0.25);
        }
      }
      if (best) {
        const x = ox + dx * bt, y = oy + dy * bt, z = oz + dz * bt, mul = best.r.zone === 'head' ? o.head || 2 : best.r.zone === 'leg' ? 0.7 : best.r.zone === 'armor' ? 0.12 : 1;
        best.e.hurt(dmg * mul, { x, y, z, dx, dz, zone: best.r.zone, src: 'player', weapon: o.weapon, dist: bt, knock: o.knock });
        end = [x, y, z];
        G.onPlayerHit(best.r.zone, best.e);
        if (best.r.zone === 'armor') { FX.burst('fx_spark', 4, x, y, z, 4, { life: 0.3 }); Snd.play('clang', { x, z }, 0.6); }
        else if (best.r.zone === 'shield') { FX.burst('fx_spark', 5, x, y, z, 5, { life: 0.3 }); Snd.play('shield', { x, z }, 0.8); }
        else { FX.goo(x, y, z, best.r.zone === 'head' ? 12 : 6, dx, dz, best.e.sec); Snd.play(best.r.zone === 'head' ? 'head' : 'flesh', { x, z }, best.r.zone === 'head' ? 0.85 : 0.7); splatBehind(x, y, z, dx, dy, dz, best.e.sec); }
        break;
      }
    } else {
      const p = G.player, r = p.hitTest(ox, oy, oz, dx, dy, dz, bt); let pal = null, pt = r ? r.t : bt; if (o.by) for (const e of G.enemies) if (e !== o.by && !e.dead && !e.T.boss) { const q = e.hitTest(ox, oy, oz, dx, dy, dz, pt); if (q) { pal = e; pt = q.t; } }
      if (pal) { const x = ox + dx * pt, y = oy + dy * pt, z = oz + dz * pt; end = [x, y, z]; if (pal.shield > 0) { FX.burst('fx_spark', 4, x, y, z, 4, { life: 0.3 }); break; } pal.hurt(dmg * 1.1, { x, y, z, dx, dz, zone: 'body', src: 'friend', dist: pt, knock: 1 }); FX.goo(x, y, z, 4, dx, dz, pal.sec); break; }
      if (r) { p.hurt(dmg, { x: ox, z: oz }, 'bullet'); end = [ox + dx * r.t, oy + dy * r.t, oz + dz * r.t]; break; }
      const tx = p.x - ox, tz = p.z - oz, along = tx * dx + tz * dz;
      if (along > 0 && along < h.t && Math.abs(tx * dz - tz * dx) < 0.9) { p.suppress = Math.min(1, p.suppress + 0.12); Snd.play('whiz', { x: p.x + dz, z: p.z - dx }); }
    }
    // chain link: the round carries on at full strength
    if (h.kind === 'prop' && h.prop.thru) { h.dx = dx; h.dz = dz; h.prop.hit(dmg, h, 'bullet'); FX.burst('fx_spark', 2, h.x, h.y, h.z, 3, { life: 0.2 }); skip.add(h.prop); i--; continue; }
    end = [h.x, h.y, h.z];
    FX.impact(h, o.big || 1); if (o.src === 'player' && h.kind === 'floor' && h.t < 7) Gore.corpses(h.x, h.y, h.z, 0.65);
    if (h.kind === 'prop') {
      const q = h.prop; h.dx = dx; h.dz = dz;
      q.hit(dmg, h, 'bullet');
      if (q.pen && o.pen && i < 3) { dmg *= o.pen; skip.add(q); continue; }
    } else if (h.kind === 'wall' && h.wall && h.wall.nb) for (const b of G.breakwalls) if (!b.broken && !b.scripted && b.sec === h.wall.nb) b.poke();
    if (o.src === 'player') for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - h.x, e.z - h.z) < 1.6) e.suppress = Math.min(2, (e.suppress || 0) + 0.35);
    break;
  }
  if (o.trace !== false && end) { const s = o.muzzle || from; FX.tracer(s, end, o.color); }
  return end;
}
function splatBehind(x, y, z, dx, dy, dz, sec) {
  const h = G.world.ray(x, y, z, dx, dy - 0.15, dz, 2.6, { sector: sec });
  if (h.kind === 'wall' || h.kind === 'floor') R.decal('fx_splat', h.x, h.y, h.z, h.nx, h.ny, h.nz, rnd(0.4, 0.9), h.sector);
}

// ---------------------------------------------------------------- the player's arsenal
class Arsenal {
  constructor() {
    this.own = { pistol: true }; this.mag = { pistol: 12, shotgun: 6, smg: 40, launcher: 1, burner: 50 };
    this.res = { cal: 48, shells: 0, drum: 0, rockets: 0, fuel: 0 }; this.nades = 2;
    this.cur = 'pistol'; this.next = null; this.swap = 0; this.cool = 0; this.bloom = 0; this.reloadT = -1; this.tried = false; this.boost = 0;
    this.kickZ = 0; this.kickR = 0; this.kickX = 0; this.pumpT = 1; this.flashT = 0; this.boot = 0; this.cook = -1; this.tossT = 0; this.sway = [0, 0]; this.burstN = 0;
  }
  get d() { return WEAPONS[this.cur]; }
  has(w) { return this.own[w]; }
  give(w) {
    const isNew = !this.own[w], d = WEAPONS[w];
    this.own[w] = true;
    if (isNew) { this.mag[w] = d.mag; this.addAmmo(d.ammo, { shells: 6, drum: 40, rockets: 2, cal: 12, fuel: 50 }[d.ammo]); this.select(w); } else return this.addAmmo(d.ammo, d.mag);
    return true;
  }
  addAmmo(a, n) { if (this.res[a] >= AMMO_MAX[a]) return false; this.res[a] = Math.min(AMMO_MAX[a], this.res[a] + n); return true; }
  select(w) { if (!this.own[w] || (w === this.cur && !this.next)) return; this.next = w; this.reloadT = -1; }
  cycle(dir) { const l = WLIST.filter((w) => this.own[w]), i = l.indexOf(this.next || this.cur); this.select(l[(i + dir + l.length) % l.length]); }
  startReload() {
    const d = this.d;
    if (this.reloadT >= 0) { // second press: go for the sweet spot
      if (d.perShell || this.tried) return;
      this.tried = true; const k = this.reloadT / d.reload;
      if (k >= SWEET[0] && k <= SWEET[1]) { this.finishReload(); this.boost = this.mag[this.cur]; Snd.play('perfect'); G.flash('PERFECT RELOAD', 'good'); }
      else { this.reloadT = Math.max(0, this.reloadT - d.reload * 0.35); Snd.play('jam'); G.flash('FUMBLED', 'bad'); }
      return;
    }
    if (this.mag[this.cur] >= d.mag || this.res[d.ammo] <= 0 || this.next) return;
    this.reloadT = 0; this.tried = false; this.boost = 0;
    if (!d.perShell) Snd.play('magout');
  }
  finishReload() { const d = this.d, n = Math.min(d.mag - this.mag[this.cur], this.res[d.ammo]); this.mag[this.cur] += n; this.res[d.ammo] -= n; this.reloadT = -1; }
  spreadNow(p) {
    const d = this.d; let s = d.spread;
    s *= lerp(1, d.adsSpread || 0.22, p.ads);
    s += this.bloom * lerp(1, 0.55, p.ads);
    const v = Math.hypot(p.vx, p.vz); s += v * 0.0032 * lerp(1, 0.4, p.ads) + (p.ground ? 0 : 0.03) + p.suppress * 0.012;
    if (p.braced) s *= 0.7;
    if (p.blind) s = s * 1.4 + 0.075;
    return s;
  }
  update(dt, inp, p) {
    const d = this.d;
    this.cool -= dt; this.bloom = damp(this.bloom, 0, 6, dt); this.flashT -= dt; this.kickZ = damp(this.kickZ, 0, d.kickZ || 11, dt); this.kickR = damp(this.kickR, 0, d.kickR || 9, dt); this.kickX = damp(this.kickX, 0, 10, dt); this.pumpT = Math.min(1, this.pumpT + dt * 2.4 * Rush.rate());
    if (!inp.fire) this.burstN = 0;
    if (this.boot > 0) { const was = this.boot; this.boot -= dt; if (was > 0.3 && this.boot <= 0.3) p.kickHit(); }
    if (inp.kick && this.boot <= 0) { this.boot = 0.42; Snd.play('kick'); p.lunge(); }
    // grenades: hold to cook, release to throw
    this.tossT -= dt;
    if (inp.nadeDown && this.cook < 0 && this.nades > 0 && this.tossT <= 0) { this.cook = 0; Snd.play('click'); }
    if (this.cook >= 0) { this.cook += dt; if (this.cook > 2.7) { this.nades--; this.cook = -1; FX.explode(p.x, p.y + 1, p.z, 5.5, 160, { src: 'self' }); G.say('MIGHT HAVE COOKED THAT ONE A LITTLE LONG.'); } else if (!inp.nadeHeld) { this.throwNade(p); } return; }
    if (this.next) { this.swap = Math.min(1, this.swap + dt * 6); if (this.swap >= 1) { this.cur = this.next; this.next = null; this.bloom = 0; this.boost = 0; Snd.play('click'); } return; }
    this.swap = Math.max(0, this.swap - dt * 5);
    if (this.reloadT >= 0) {
      this.reloadT += dt * Rush.reload();
      if (this.reloadT >= d.reload) {
        if (d.perShell) { this.mag[this.cur]++; this.res[d.ammo]--; Snd.play('shell'); if (this.mag[this.cur] >= d.mag || this.res[d.ammo] <= 0) { this.reloadT = -1; this.pumpT = 0; Snd.play('pump'); } else this.reloadT = 0; }
        else { this.finishReload(); Snd.play('magin'); }
      }
    }
    if (inp.reload) this.startReload();
    const want = d.auto ? inp.fire : inp.firePressed || (inp.fire && d.pump && this.cool <= 0 && this.queued);
    if (inp.firePressed && d.pump && this.cool > 0 && this.cool < 0.3) this.queued = true;
    if (!want || this.cool > 0 || this.swap > 0.3 || this.boot > 0.15 || p.vault) return;
    this.queued = false;
    if (this.mag[this.cur] <= 0) { if (inp.firePressed || this.reloadT < 0) { if (this.res[d.ammo] > 0) this.startReload(); else { Snd.play('dry'); const alt = WLIST.slice().reverse().find((w) => w !== 'launcher' && this.own[w] && this.mag[w] + this.res[WEAPONS[w].ammo] > 0); if (alt) this.select(alt); } this.cool = 0.25; } return; }
    if (this.reloadT >= 0) { if (d.perShell) this.reloadT = -1; else return; }
    this.fire(p);
  }
  fire(p) {
    const d = this.d; this.runK = 0; this.cool = 60 / d.rpm / Rush.rate(); if (Rush.on <= 0) this.mag[this.cur]--; G.stats.shots++;
    this.burstN = (this.burstN || 0) + 1;
    const eye = p.muzzleOrigin(), spread = this.spreadNow(p), boosted = this.boost > 0; if (boosted) this.boost--;
    const m = R.vm[this.cur].muzzle, f = p.dir(0, 0), rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw), side = lerp(0.17, 0, p.ads), dn = lerp(0.13, 0.05, p.ads);
    const mz = [eye.x + f[0] * 0.75 + rx * side, eye.y + f[1] * 0.75 - dn, eye.z + f[2] * 0.75 + rz * side];
    if (d.rocket) {
      const v = p.dir(rnd(-spread, spread), rnd(-spread, spread)); G.projectiles.push(new Projectile('rocket', mz[0], mz[1], mz[2], v[0] * 27, v[1] * 27, v[2] * 27, 'player', d.dmg));
    } else if (d.flame) {
      const v = p.dir(rnd(-spread, spread), rnd(-spread, spread)); G.projectiles.push(new Projectile('flame', mz[0], mz[1], mz[2], v[0] * 15 + p.vx * 0.6, v[1] * 15, v[2] * 15 + p.vz * 0.6, 'player', d.dmg * Rush.dmg(), 0.62));
    } else {
      const n = d.pellets || 1; let hitAny = false; G.hitThisShot = false;
      for (let i = 0; i < n; i++) { const a = rnd(TAU), r = Math.sqrt(Math.random()) * spread, v = p.dir(Math.cos(a) * r, Math.sin(a) * r); fireBullet(eye.x, eye.y, eye.z, v[0], v[1], v[2], { dmg: d.dmg * (boosted ? 1.25 : 1) * Rush.dmg(), src: 'player', head: d.head, pen: d.pen, knock: d.knock, muzzle: mz, weapon: this.cur, sector: p.viewSec, skip: eye.skip, trace: n === 1 || i % 2 === 0, color: Rush.on > 0 ? [1, 0.95, 0.7] : boosted ? [0.6, 1, 0.6] : d.pellets ? [1, 0.72, 0.28] : undefined }); }
      hitAny = G.hitThisShot; if (hitAny) G.stats.hits++;
    }
    const brace = p.braced ? 0.6 : 1, k = lerp(1, 0.72, p.ads) * brace;
    const climb = 1 + (d.climb || 0) * Math.min(this.burstN - 1, 10);
    let yawK;
    if (d.pat === 'weave') yawK = Math.sin(this.burstN * 1.45) * d.kick[1];
    else if (d.pat === 'up') yawK = rnd(-0.35, 0.35) * d.kick[1];
    else if (d.pat === 'spray') yawK = rnd(-1, 1) * d.kick[1];
    else yawK = rnd(-1, 1) * d.kick[1];
    p.kickView(d.kick[0] * climb * k, yawK * k, d.hold, d.recov);
    const punch = d.punch || 1;
    this.bloom = Math.min(0.1, this.bloom + d.bloom); this.kickZ = Math.min(0.36, this.kickZ + d.kick[0] * 2.6 * punch); this.kickR = Math.min(1.05, this.kickR + d.kick[0] * 5.4 * punch); this.kickX = Math.min(0.06, this.kickX + yawK * 1.8); this.flashT = d.flash || 0.055;
    p.shake = Math.min(1.2, p.shake + (d.shake || 0.04) * k);
    if (d.pump) { this.pumpT = -0.25; FX.after(0.24, () => Snd.play('pump')); }
    FX.light(mz[0], mz[1], mz[2], d.pellets ? 10 : d.rocket ? 9 : 7.5, [1.15, 0.82, 0.38], d.flash || 0.07, d.pellets ? 1.35 : 1.1); Snd.play(d.snd);
    if (!d.flame) FX.smoke(mz[0], mz[1], mz[2], p.sec, d.pellets ? 0.26 : d.rocket ? 0.22 : 0.12, d.pellets ? 0.42 : 0.28);
    if (!d.flame) FX.after(d.pump ? 0.35 : 0, () => { FX.part({ tex: d.casing || 'fx_casing', x: p.camX + f[0] * 0.4 + rx * 0.2, y: p.camY - 0.15, z: p.camZ + f[2] * 0.4 + rz * 0.2, vx: rx * rnd(1.5, 2.6), vy: rnd(1.5, 2.6), vz: rz * rnd(1.5, 2.6), g: 11, life: 1.6, size: 0.05, bounce: 0.45, snd: 'casing', sec: p.sec }); });
    G.noise(p.x, p.z, d.pellets || d.rocket ? 32 : 26);
  }
  throwNade(p) {
    this.nades--; this.tossT = 0.45; const c = this.cook; this.cook = -1; const o = p.muzzleOrigin(), v = p.dir(0, 0.12);
    G.projectiles.push(new Projectile('nade', o.x + v[0] * 0.4, o.y - 0.05, o.z + v[2] * 0.4, v[0] * 14 + p.vx * 0.5, v[1] * 14 + 1.5, v[2] * 14 + p.vz * 0.5, 'player', 170, 2.7 - c));
    Snd.play('kick');
  }
}

// ---------------------------------------------------------------- projectiles
const ARCS = { glob: 1, suds: 1, mustard: 1 };
let flameN = 0;
class Projectile {
  constructor(type, x, y, z, vx, vy, vz, src, dmg, fuse = 6) { Object.assign(this, { type, x, y, z, vx, vy, vz, src, dmg, fuse, sec: G.world.find(x, z), t: 0, r: 0.1 }); if (type === 'flame') { this.lit = ++flameN % 5 === 0; this.hits = new Set(); } }
  // a lick of fire: passes through bodies, dies on walls
  flame(dt) {
    if (this.fuse <= 0) return false; const f = Math.exp(-1.6 * dt); this.vx *= f; this.vy = this.vy * f + 1.2 * dt; this.vz *= f; const rad = 0.3 + this.t * 0.8;
    if (this.src === 'player') { for (const e of G.enemies) if (!e.dead && !this.hits.has(e) && Math.hypot(e.x - this.x, e.z - this.z) < e.r + rad && this.y > e.y - 0.3 && this.y < e.y + e.h + 0.4) { this.hits.add(e); const v = Math.hypot(this.vx, this.vz) || 1; e.ignite(); e.hurt(this.dmg, { src: 'player', dx: this.vx / v, dz: this.vz / v, knock: 0.45, zone: 'body', weapon: 'burner', dist: 4, fire: true }); G.onPlayerHit('body', e); } }
    else { const p = G.player; for (const e of G.enemies) if (!e.dead && e !== this.by && e.type !== 'griller' && !e.T.boss && !this.hits.has(e) && this.t > 0.12 && Math.hypot(e.x - this.x, e.z - this.z) < e.r + rad * 0.7 && this.y > e.y && this.y < e.y + e.h) { this.hits.add(e); e.ignite(); e.hurt(this.dmg * 0.6, { src: 'friend', fire: true, zone: 'body' }); } if (!this.hits.has(p) && Math.hypot(p.camX - this.x, p.camZ - this.z) < 0.25 + rad && this.y > p.y - 0.2 && this.y < p.camY + 0.5) { const k = G.world.shield(this.x, this.y, this.z, p.camX, clamp(this.y, p.y + 0.2, p.camY), p.camZ, this.sec); if (k > 0) { this.hits.add(p); p.hurt(this.dmg * k, { x: this.x - this.vx, z: this.z - this.vz }, 'fire'); } } }
    const sp = Math.hypot(this.vx, this.vy, this.vz) || 0.01, st = sp * dt, h = G.world.ray(this.x, this.y, this.z, this.vx / sp, this.vy / sp, this.vz / sp, st + 0.1, { sector: this.sec });
    if (h.kind !== 'none' && h.t < st + 0.1 && !(h.prop && h.prop.thru)) { if (h.prop) h.prop.hit(this.src === 'player' ? 5 : 2, h, 'bullet'); return false; }
    return this.fly(dt);
  }
  update(dt) {
    this.t += dt; this.fuse -= dt;
    if (this.type === 'flame') return this.flame(dt);
    if (this.type === 'nade' && this.fuse <= 0) { FX.explode(this.x, this.y + 0.1, this.z, 5.5, this.dmg, { src: this.src }); return false; }
    if (this.fuse <= 0) return this.type !== 'rocket' ? false : this.boom();
    const grav = this.type === 'nade' ? 15 : ARCS[this.type] ? 11 : 0; this.vy -= grav * dt;
    const sp = Math.hypot(this.vx, this.vy, this.vz); if (sp < 1e-4) return true;
    const dx = this.vx / sp, dy = this.vy / sp, dz = this.vz / sp, step = sp * dt;
    if (this.type !== 'nade') {
      if (this.src === 'player') { for (const e of G.enemies) if (!e.dead && e.hitTest(this.x, this.y, this.z, dx, dy, dz, step + 0.2)) { this.x += dx * step * 0.5; this.y += dy * step * 0.5; this.z += dz * step * 0.5; return this.boom(); } }
      else { const r = G.player.hitTest(this.x, this.y, this.z, dx, dy, dz, step + 0.15); if (r) { if (this.type === 'plasma') { G.player.hurt(this.dmg, { x: this.x - dx * 3, z: this.z - dz * 3 }, 'plasma'); return this.fizz(); } return this.boom(); } }
    }
    const h = G.world.ray(this.x, this.y, this.z, dx, dy, dz, step + 0.08, { sector: this.sec, noProps: false });
    if (h.kind !== 'none' && h.t < step + 0.08) {
      if (h.kind === 'sky') return this.type === 'nade' || ARCS[this.type] ? this.fly(dt) : false;
      if (h.prop && h.prop.thru && this.type !== 'nade') return this.fly(dt);
      if (h.prop && h.prop.type === 'glass') { h.prop.hit(99, h, 'bullet'); return this.fly(dt); }
      if (this.type === 'nade') {
        const dn = this.vx * h.nx + this.vy * h.ny + this.vz * h.nz, e = 1.42; this.vx = (this.vx - e * dn * h.nx) * 0.72; this.vy = (this.vy - e * dn * h.ny) * 0.72; this.vz = (this.vz - e * dn * h.nz) * 0.72;
        this.x = h.x + h.nx * 0.09; this.y = h.y + h.ny * 0.09; this.z = h.z + h.nz * 0.09; if (sp > 1.5) Snd.play('bounce', this, clamp(sp / 9, 0.1, 1)); if (h.ny > 0.5 && Math.abs(this.vy) < 1) { this.vy = 0; this.vx *= 0.9; this.vz *= 0.9; }
        this.sec = G.world.find(this.x, this.z, this.sec) || this.sec; return true;
      }
      this.x = h.x + h.nx * 0.1; this.y = h.y + h.ny * 0.1; this.z = h.z + h.nz * 0.1;
      if (this.type === 'plasma') { if (h.prop) h.prop.hit(this.dmg, h, 'plasma'); return this.fizz(); }
      return this.boom();
    }
    return this.fly(dt);
  }
  fly(dt) {
    this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt; this.sec = G.world.find(this.x, this.z, this.sec); if (!this.sec) return false;
    if (this.type === 'rocket') { FX.smoke(this.x, this.y, this.z, this.sec, 0.22, 0.6); if (Math.random() < 0.5) FX.part({ tex: 'fx_fire0', x: this.x - this.vx * 0.01, y: this.y, z: this.z - this.vz * 0.01, life: 0.12, size: 0.3, sec: this.sec }); }
    if (this.type === 'glob' && Math.random() < dt * 30) FX.part({ tex: 'fx_goo', x: this.x, y: this.y, z: this.z, life: 0.5, size: 0.14, g: 5, sec: this.sec });
    return true;
  }
  boom() {
    if (this.type === 'suds' || this.type === 'mustard') { spill(this); return false; }
    if (this.type === 'glob') { FX.goo(this.x, this.y, this.z, 16, 0, 0, this.sec); FX.explode(this.x, this.y, this.z, 3.2, this.dmg, { src: 'boss' }); } else FX.explode(this.x, this.y, this.z, 5, this.dmg, { src: this.src });
    return false;
  }
  fizz() { FX.burst('fx_plasma', 5, this.x, this.y, this.z, 3, { size: 0.14, life: 0.3, sec: this.sec }); FX.light(this.x, this.y, this.z, 3, [0.7, 0.3, 1], 0.12); Snd.play('squish', this, 0.4); return false; }
  draw(b) {
    const L = this.sec ? this.sec.lightCur : [1, 1, 1];
    if (this.type === 'nade') b.tex('fx_grenade', this.x, this.y - 0.09, this.z, 0.17, 0.2, L, this.fuse < 0.8 && (this.t * 14) & 1 ? 0.8 : 0);
    else if (this.type === 'rocket') b.tex('fx_rocket', this.x, this.y - 0.1, this.z, 0.2, 0.2, L);
    else if (this.type === 'plasma') { const s = 0.34 + Math.sin(this.t * 30) * 0.05; b.tex('fx_plasma', this.x, this.y - s / 2, this.z, s, s, L); }
    else if (this.type === 'flame') { const s = 0.16 + this.t * 1.5; b.tex((this.t * 24) & 1 ? 'fx_fire0' : 'fx_fire1', this.x, this.y - s / 2, this.z, s, s, L); }
    else if (this.type === 'suds' || this.type === 'mustard') b.tex('fx_' + this.type, this.x, this.y - 0.25, this.z, 0.5, 0.5, L);
    else b.tex('fx_glob', this.x, this.y - 0.3, this.z, 0.6, 0.6, L);
  }
  light() { return this.type === 'plasma' ? [2.8, [0.7, 0.3, 1]] : this.type === 'rocket' ? [5, [1, 0.6, 0.2]] : this.type === 'glob' ? [3.5, [0.5, 0.9, 0.2]] : this.type === 'flame' ? (this.lit ? [3.6, [1, 0.5, 0.15]] : null) : null; }
}

// ---------------------------------------------------------------- pickups
const PICK = {
  medkit: { say: 'MEDKIT +25', get: (p) => heal(25) }, snack: { say: 'POPCORN +10', get: () => heal(10) }, soda: { say: 'BRINE SODA +10', get: () => heal(10, 110) },
  vest: { say: 'BODY ARMOR +50', get: (p) => { if (p.armor >= 100) return false; p.armor = Math.min(100, p.armor + 50); return true; } },
  bullets: { say: '.45 ROUNDS', get: (p) => p.arms.addAmmo('cal', 18) }, shells: { say: 'ROCK SALT SHELLS', get: (p) => p.arms.addAmmo('shells', 8) }, drum: { say: 'RIPSAW DRUM', get: (p) => p.arms.addAmmo('drum', 40) }, rockets: { say: 'EVICTION PAPERWORK', get: (p) => p.arms.addAmmo('rockets', 2) },
  grenades: { say: 'GRENADES', get: (p) => { if (p.arms.nades >= 6) return false; p.arms.nades = Math.min(6, p.arms.nades + 2); return true; } },
  keyblue: { say: 'BLUE KEYCARD', snd: 'key', get: () => takeKey('blue') }, keyred: { say: 'RED KEYCARD', snd: 'key', get: () => takeKey('red') }, keygold: { say: 'GOLD KEYCARD', snd: 'key', get: () => takeKey('gold') },
  fuel: { say: 'DEGREASER FLUID', get: (p) => p.arms.addAmmo('fuel', 40) }, footlong: { say: 'FOOT LONG +40', quip: 'THAT WAS A LOT TO TAKE IN ONE SITTING.', get: () => heal(40, 130) },
  burner: { say: 'THE DEGREASER', snd: 'weapon', quip: 'TIME TO HEAT THINGS UP.', get: (p) => p.arms.give('burner') },
  shotgun: { say: 'SALT SHAKER', snd: 'weapon', quip: "SEASON'S GREETINGS.", get: (p) => p.arms.give('shotgun') }, smg: { say: 'RIPSAW', snd: 'weapon', quip: 'NOW WE ARE COOKING WITH LEAD.', get: (p) => p.arms.give('smg') }, launcher: { say: 'EVICTION NOTICE', snd: 'weapon', quip: 'TIME TO SERVE SOME PAPERS.', get: (p) => p.arms.give('launcher') },
};
const takeKey = (c) => { G.keys[c] = true; if (G.level.keyObj && G.level.keyObj[c]) G.setObjective(G.level.keyObj[c]); return true; };
function spawnPickup(type, x, z, y) {
  const s = G.world.find(x, z); if (!s) return null;
  const q = { type, x, z, y: y === undefined ? G.world.fl(s, x, z) : y, sec: s, t: rnd(6), vy: 0 };
  q.y = Math.max(q.y, G.world.fl(s, x, z)); G.pickups.push(q); return q;
}
function updatePickups(dt) {
  const p = G.player;
  for (let i = G.pickups.length - 1; i >= 0; i--) {
    const q = G.pickups[i]; q.t += dt;
    if (Math.hypot(q.x - p.x, q.z - p.z) > (q.type.startsWith('key') ? 1.4 : 0.85) || q.y > p.y + 1.6 || q.y < p.y - 1.0 || p.dead) continue;
    const d = PICK[q.type]; if (!d.get(p)) continue;
    Snd.play(d.snd || 'pickup'); G.flash(d.say, 'item'); p.gotFlash = 0.25; if (d.quip && !G.flags['q' + q.type]) { G.flags['q' + q.type] = true; G.say(d.quip); }
    G.pickups.splice(i, 1);
  }
}
