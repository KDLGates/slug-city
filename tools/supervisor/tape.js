// The tape: what a run felt like, written down so that somebody who was not there can judge it.
// Load after tools/dbg.js and tools/playtest.js, with `node tools/supervisor/judge.mjs serve` running.
//   PT.tapes([[level, difficulty, skill, name, mod], ...])   then PT.wait(25) until FINISHED
// mod: toothless | grinder | monotone. These spoil a run on purpose, to check that the judge notices.
PT.receiver = 'http://127.0.0.1:8431';
PT.mods = {
  toothless(l) { l.bite = 1e-6; l.tough = 0.05; }, // nothing can hurt you and everything falls over
  grinder(l) { l.bite = (l.bite || 1) * 3; l.tough = (l.tough || 1) * 1.6; }, // unfair
  monotone() { const g = (t) => (ETYPE[t].boss ? t : 'goon'); G.enemies = G.enemies.map((e) => (e.T.boss ? e : new Enemy('goon', e.x, e.z, { yaw: e.yaw, group: e.group, ambush: e.ambush }))); for (const w in G.waves) G.waves[w] = G.waves[w].map(([t, x, z]) => [g(t), x, z]); for (const c of G.chains) c.squads = c.squads.map(([l, s]) => [l.map(g), s]); },
};
var Tape = {
  on: false, W: 6,
  start(meta) { Object.assign(this, { on: true, meta, beats: [], shots: [], b: null, seen: new Set(), calm: 99, lastShot: -99, obj: null, wasLow: false, peak: 0, objN: 0 }); this.open(0); },
  open(t) { this.b = { t: Math.round(t), ev: [], kills: {}, taken: 0, foes: 0, firing: 0, move: 0 }; },
  note(s) { if (this.on && this.b && this.b.ev.length < 14 && !this.b.ev.includes(s)) this.b.ev.push(s); },
  kill(e, i) { if (!this.on) return; const how = i.exec ? 'finisher' : i.src === 'friend' ? 'friendly fire' : i.zone === 'head' ? 'headshot' : i.blast ? 'explosion' : i.weapon || (i.fire ? 'fire' : 'gunfire'), k = e.type + ' by ' + how; this.b.kills[k] = (this.b.kills[k] || 0) + 1; },
  // a picture is worth taking when something starts, peaks or nearly ends
  snap(why, rank) {
    const t = PT.rec.t; if (t - this.lastShot < 5 && rank < 3) return; this.lastShot = t; drawWorld(); HUD.draw(1 / 60); const g = document.getElementById('game'), h = document.getElementById('hud'), c = this.c || (this.c = document.createElement('canvas')); c.width = 640; c.height = Math.round((640 * g.height) / g.width); const x = c.getContext('2d'); x.drawImage(g, 0, 0, c.width, c.height); x.drawImage(h, 0, 0, c.width, c.height);
    this.shots.push({ t: Math.round(t), why, rank, jpg: c.toDataURL('image/jpeg', 0.72).split(',')[1] });
  },
  tick(dt) {
    if (!this.on || !PT.rec) return; const R = PT.rec, p = G.player, b = this.b; let see = 0, fire = 0; for (const e of G.enemies) if (!e.dead && e.awake) { if (e.canSee) see++; if (e.muzzleT > 0 || e.jet > 0 || e.charge > 0 || e.aimT > 0) fire++; }
    b.foes = Math.max(b.foes, see); b.firing = Math.max(b.firing, fire); b.move += Math.hypot(p.vx, p.vz) * dt; if (!p.dead) { b.sec = p.sec.id; b.hp = Math.round(p.hp); b.armor = Math.round(p.armor); b.gun = p.arms.cur; }
    if (!p.dead && !this.seen.has(p.sec.id)) { this.seen.add(p.sec.id); if (!/door|^back|gap$|^gs|^bs|step/.test(p.sec.id)) this.note('enters ' + p.sec.id + ' for the first time'); }
    if (G.objective !== this.obj) { this.obj = G.objective; this.note('OBJECTIVE: ' + (G.level.obj[this.obj] || this.obj)); if (++this.objN > 1) this.snap('new objective', 1); }
    const k = HUD.barks[HUD.barks.length - 1]; if (k && k !== this.heard) { this.heard = k; this.note(k.e.type + ' shouts: "' + k.s + '"'); }
    if (see) { if (this.calm > 8) this.fresh = 1.2; this.calm = 0; } else this.calm += dt; if (this.fresh > 0 && (this.fresh -= dt) <= 0) this.snap('a fight begins', 2);
    if (see >= 5 && see > this.peak) { this.peak = see; this.snap(see + ' enemies on you', 2); }
    if (p.hp < 25 && !p.dead && !this.wasLow) { this.wasLow = true; this.note('NEARLY DEAD'); this.snap('nearly dead', 2); } else if (p.hp > 45) this.wasLow = false;
    if (R.t - b.t >= this.W) this.close();
  },
  close() { const b = this.b; b.kills = Object.entries(b.kills).map(([k, n]) => (n > 1 ? n + 'x ' : '') + k); b.taken = Math.round(b.taken); b.move = Math.round(b.move); this.beats.push(b); this.open(PT.rec ? PT.rec.t : b.t + this.W); },
  finish(out) {
    this.close(); this.on = false; const keep = this.shots.map((s, i) => ({ ...s, i })).sort((a, b) => b.rank - a.rank || (a.i * 7919) % 13 - ((b.i * 7919) % 13)).slice(0, 14).sort((a, b) => a.t - b.t);
    return { ...this.meta, level: G.level.id, title: G.level.name, minutes: out.mins, finished: out.mode === 'win', deaths: out.deaths, metrics: { ...out.fun, damageFrom: out.damageFrom, simultaneousAttackers: out.simultaneousAttackers, under30hp: out.hpUnder30, enemies: Object.fromEntries(Object.entries(out.types).map(([k, v]) => [k, v.split(' ').slice(0, 2).join(' ')])) }, beats: this.beats, shots: keep.map(({ t, why, jpg }) => ({ t, why, jpg })) };
  },
};
{ const after = PT.after; if (!after.tape) { PT.after = (dt, b) => { after(dt, b); Tape.tick(dt); }; PT.after.tape = true; } } // playtest.js makes a new one each time it loads
if (!PT.taped) {
  PT.taped = true; const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { f.apply(this, a); return g.apply(this, a); }; };
  wrap(G, 'say', (s) => Tape.note(/^[A-Z]+: "/.test(s) ? s : 'hero: "' + s + '"')); wrap(G, 'flash', (s) => Tape.note('[' + s + ']')); wrap(Rush, 'say', (s) => Tape.note('banner: ' + s));
  const hu = Enemy.prototype.hurt; Enemy.prototype.hurt = function (d, i = {}) { const was = this.dead, r = hu.call(this, d, i); if (!was && this.dead) Tape.kill(this, i); return r; };
  const ph = Player.prototype.hurt; Player.prototype.hurt = function (d, f, k) { const a = this.hp + this.armor, dead = this.dead; ph.call(this, d, f, k); if (!Tape.on) return; Tape.b.taken += Math.max(0, a - this.hp - this.armor); if (this.dead && !dead) { Tape.note('PLAYER DIES to ' + (f && f.type ? f.type : k)); Tape.snap('death', 3); } };
  const ar = G.arrive; G.arrive = (type, ...a) => { Tape.note('reinforcement walks in: ' + type); return ar(type, ...a); };
}
PT.tapes = (list) => { PT.res = []; PT.told = 0; PT.job(async () => { for (const [i, diff, skill, name, mod] of list) {
  const L = LEVELS[i], keep = { bite: L.bite, tough: L.tough }; let out; try { if (mod && mod !== 'monotone') PT.mods[mod](L); out = await PT.play(i, { diff, skill, begin: () => { if (mod === 'monotone') PT.mods.monotone(); Tape.start({ name, difficulty: ['easy', 'normal', 'hard'][diff], botSkill: skill }); } }); } finally { Object.assign(L, keep); }
  const tape = Tape.finish(out); let ok = 'not saved: is the receiver running?'; try { ok = await (await fetch(PT.receiver + '/tape', { method: 'POST', body: JSON.stringify({ ...tape, mod: mod || null }) })).text(); } catch (e) { PT.lastTape = tape; } PT.res.push(name + ' ' + tape.level + ' ' + out.mode + ' ' + out.mins + 'min deaths ' + out.deaths.length + ' beats ' + tape.beats.length + ' shots ' + tape.shots.length + ' ' + ok);
} return 'done'; }); };
