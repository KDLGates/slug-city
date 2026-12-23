'use strict';
// ================================================================
// Momentum. Kills fill the SALT RUSH meter, faster if you chain them,
// finish staggered enemies with the boot, or use the scenery. A fuller
// meter already makes you quicker; a full one is a button.
// ================================================================
const RUSH_GAIN = { leech: 5, drone: 10, kegger: 12, goon: 14, marksman: 17, enforcer: 20, shellback: 24, bruiser: 26, boss: 100 };
const CHAIN = { 2: 'DOUBLE POUR', 3: 'THREE-WAY', 4: 'HAPPY HOUR', 5: 'DEEP CLEANSE', 7: 'HAPPY ENDING', 9: 'FULL SERVICE', 12: 'MULTIPLE ORGANISMS', 16: 'SALT OF THE EARTH' };
const FINISH = ['SWEPT HIM OFF HIS FOOT.', 'THANKS, I NEEDED THAT.', 'WAS IT GOOD FOR YOU?', "THAT'S HOW I FINISH.", 'HE CAME. HE SAW. HE LEAKED.', 'I DO HOUSE CALLS.', 'LEAVE THEM WANTING LESS.'];
const Rush = {
  v: 0, on: 0, chain: 0, chainT: 0, idle: 0, ann: null, told: false, best: 0, saveT: 0,
  reset(full = true) { this.v = full ? 0 : this.v * 0.5; this.on = 0; this.chain = 0; this.chainT = 0; this.idle = 0; this.ann = null; if (full) { this.best = 0; this.told = false; this.saveT = 0; } },
  get k() { return this.on > 0 ? 1 : this.v / 100; },
  speed() { return this.on > 0 ? 1.22 : 1 + this.k * 0.1; },
  rate() { return this.on > 0 ? 1.5 : 1; },
  dmg() { return this.on > 0 ? 1.5 : 1; },
  reload() { return this.on > 0 ? 2 : 1 + this.k * 0.3; },
  say(s, big = 1) { this.ann = { s, t: 1.5, big }; },
  add(n) {
    this.idle = 0; if (this.on > 0) return; const was = this.v; this.v = Math.min(100, this.v + n);
    if (was < 100 && this.v >= 100) { Snd.play('ready'); if (!this.told) { this.told = true; G.hint('PRESS V FOR SALT RUSH'); } }
  },
  kill(e, i) {
    const p = G.player; if (i.src === 'self') return;
    this.chain = this.chainT > 0 ? this.chain + 1 : 1; this.chainT = 3.4; this.best = Math.max(this.best, this.chain);
    const n = this.chain, name = CHAIN[n]; if (name) { this.say(name, n >= 5 ? 2 : 1); Snd.play('chain', null, 1, n); }
    p.score += 25 * Math.min(12, n - 1);
    this.add((RUSH_GAIN[e.type] || 12) + (i.zone === 'head' ? 6 : 0) + (i.exec ? 16 : 0) + (i.blast ? 4 : 0) + Math.min(10, n));
    if (this.on > 0) { this.on = Math.min(9, this.on + (e.type === 'leech' ? 0.25 : 0.7)); heal(e.type === 'leech' ? 2 : 7); }
    else if (i.dist !== undefined && i.dist < 3.5 && p.hp < 100) heal(4); // close work pays
    if (e.type !== 'leech') G.hitStop = Math.max(G.hitStop, i.exec ? 0.09 : i.zone === 'head' || i.blast ? 0.05 : 0.025);
    if (n === 5 || n === 9) G.slowmo(0.45);
  },
  // The button. Refills the gun, staggers everyone who can see you, pops leeches.
  fire() {
    const p = G.player; if (this.on > 0 || p.dead) return; if (this.v < 100) { G.hint('SALT RUSH NOT READY. KILL SOMETHING.'); return; }
    HUD.hintT = 0; this.on = 7; this.v = 100; this.say('SALT RUSH', 2); Snd.play('rush'); G.slowmo(0.35); p.shake = Math.min(1.2, p.shake + 0.5); heal(25); p.arms.reloadT = -1; p.arms.mag[p.arms.cur] = p.arms.d.mag; p.iframe = 0.5;
    FX.light(p.x, p.y + 1.2, p.z, 11, [1.4, 1.2, 0.8], 0.5, 1.4); FX.burst(['fx_star', 'fx_leaf'], 40, p.x, p.y + 0.9, p.z, 9, { size: 0.14, life: 0.7, sec: p.sec, up: 1 });
    G.say(pick(['HOLD ONTO YOUR SHELLS.', 'I CAN GO ALL NIGHT.', 'THIS IS GOING TO STING.', 'BRACE YOURSELVES. NO, LOWER.']));
    for (const e of G.enemies) if (!e.dead && e.type !== 'boss' && Math.hypot(e.x - p.x, e.z - p.z) < 11 && G.world.los(p.x, p.y + 1.4, p.z, e.x, e.eyeY, e.z)) { const d = Math.hypot(e.x - p.x, e.z - p.z) || 1; e.hurt(e.type === 'leech' ? 50 : 8, { dx: (e.x - p.x) / d, dz: (e.z - p.z) / d, knock: 7, stagger: true, src: 'player', blast: e.type === 'leech' }); }
  },
  update(dt) {
    if (this.chainT > 0 && (this.chainT -= dt) <= 0) this.chain = 0;
    if (this.ann && (this.ann.t -= dt) <= 0) this.ann = null;
    if (this.on > 0) { this.on -= dt; if (this.on <= 0) { this.on = 0; this.v = 0; Snd.play('rushend'); } return; }
    this.idle += dt; if (this.idle > 6 && this.v < 100) this.v = Math.max(0, this.v - 3.5 * dt);
  },
};
G.slowT = 0;
G.slowmo = (t) => { G.slowT = Math.max(G.slowT, t); };

// ---------------------------------------------------------------- encounters
// A chain is a fight in stages: when enough of its groups are dead, the next lot arrives.
// stages: [kills needed, wave name, delay, line to say]
G.chain = (id, groups, stages, done) => G.chains.push({ id, set: new Set([...groups, ...stages.map((s) => 'w' + s[1])]), stages, i: 0, k: 0, wait: 0, done });
G.chainKill = (e) => {
  for (const c of G.chains) {
    if (c.over || !c.set.has(e.group)) continue; c.k++;
    while (c.i < c.stages.length && c.k >= c.stages[c.i][0]) { const [, w, delay, line] = c.stages[c.i++]; c.wait++; FX.after(delay, () => { c.wait--; if (line) G.say(line); G.spawnWave(w); }); }
    if (c.i === c.stages.length && !c.wait && !G.enemies.some((q) => !q.dead && c.set.has(q.group))) { c.over = true; G.slowmo(0.7); Rush.say('ROOM SERVICED', 2); Snd.play('secret'); G.player.score += 1500; if (c.done) FX.after(0.8, c.done); }
  }
};
