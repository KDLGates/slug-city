// One run that can be played, watched, rewound and taken over. Everything it does is in its recipe, so it can be made again.
'use strict';
const EPS = 1e-6;
const clone = x => JSON.parse(JSON.stringify(x));

class Session {
  // recipe: { warp, seed, bot, script: [{ t, act } | { t, bot }] }   script is what was done to the run on the way, in order
  constructor(fw, recipe) { this.fw = fw; this.recipe = { script: [], ...clone(recipe) }; this.saves = []; }

  static async open(fw, recipe) { const s = new Session(fw, recipe); await s.begin(); return s; }

  async begin() {
    if (this.world && this.world.close) await this.world.close();
    const by = this.recipe.spoiled ? this.fw.spoil : this.fw; if (!by) throw new Error(`${this.fw.id} has no spoiled version`);
    this.world = await by.open({ warp: this.recipe.warp, seed: this.recipe.seed, bot: this.recipe.bot });
    this.canSave = typeof this.world.save === 'function';
    this.t0 = await this.world.now(); this.at = 0; this.looks = []; this.events = [];
    await this.sample(); await this.keep();
  }
  // Samples and saves fall on a fixed grid from the start of the run, so how a run is cut into calls never changes it.
  next(every, t) { return this.t0 + (Math.floor((t - this.t0) / every + EPS) + 1) * every; }
  // The game moves in ticks, so a time between two is the later one.
  whole(t) { const k = this.fw.tempo.tick; return this.t0 + Math.ceil((t - this.t0) / k - EPS) * k; }
  async sample() { this.looks.push({ t: round(await this.world.now()), ...(await this.world.look()) }); }
  async keep() {
    if (!this.canSave) return; this.saves.push({ t: await this.world.now(), at: this.at, state: await this.world.save() });
    if (this.saves.length > 48) this.saves.splice(1, 1); // the first is always there to go back to
  }

  // Plays until the given time, or the end of the game.
  async to(until) {
    const { look, keep } = this.fw.tempo; let t = await this.world.now(); until = this.whole(until);
    for (;;) {
      while (this.at < this.recipe.script.length && this.recipe.script[this.at].t <= t + EPS) await this.apply(this.recipe.script[this.at++]);
      if (t >= until - EPS || await this.world.over()) break;
      const l = this.next(look, t), k = this.next(keep, t), s = this.recipe.script[this.at], stop = Math.min(until, l, k, s ? this.whole(s.t) : Infinity);
      this.events.push(...(await this.world.step(stop - t)).map(e => ({ ...e, t: round(e.t) })));
      const was = t; t = await this.world.now(); if (t <= was + EPS && !(await this.world.over())) throw new Error(`${this.fw.id}: time stands still at ${t}`);
      if (t >= l - EPS || await this.world.over()) await this.sample();
      if (t >= k - EPS) await this.keep();
    }
    return t;
  }
  async apply(c) { const no = c.bot !== undefined ? await this.world.bot(c.bot) : await this.world.act(c.act); this.refused = no || null; return this.refused; }

  // Something done from outside, now. It joins the recipe, and what had been scripted after it no longer happened.
  async do(command) {
    const t = await this.world.now(), was = this.canSave ? await this.world.save() : null; this.recipe.script.length = this.at; let no;
    try { no = await this.apply({ t, ...command }); } catch (e) { no = `the game could not carry it out (${e.message})`; if (was) await this.world.load(was); else { this.saves = []; await this.begin(); await this.to(t); } } // half done is not done
    if (!no) { this.recipe.script.push({ t, ...command }); this.at++; }
    return no;
  }

  // Back to an earlier moment. The commands given after it are forgotten.
  async rewind(t) {
    const now = await this.world.now(); if (t > now + EPS) throw new Error(`That is ahead: it is ${round(now)} now`); t = Math.max(this.whole(t), this.t0);
    const script = this.recipe.script.filter(c => c.t < t - EPS), from = [...this.saves].reverse().find(s => s.t <= t + EPS);
    this.recipe.script = script;
    if (from && this.canSave) {
      await this.world.load(from.state); this.at = Math.min(from.at, script.length); const at = await this.world.now();
      this.saves = this.saves.filter(s => s.t <= at + EPS); this.looks = this.looks.filter(l => l.t <= at + .001); this.events = this.events.filter(e => e.t <= at + .001);
    } else { this.saves = []; await this.begin(); }
    return this.to(t);
  }

  async record() {
    const over = await this.world.over();
    return { recipe: this.recipe, start: round(this.t0), end: round(await this.world.now()), over: over || null, help: this.world.help ? await this.world.help() : 0, looks: this.looks, events: this.events };
  }
  async close() { if (this.world.close) await this.world.close(); }
}
const round = v => Math.round(v * 1000) / 1000;

// A recipe may start at a moment of an earlier run: { from: <recipe>, at: <t> }. It becomes that run, cut there, with a new bot from then on.
function resolve(recipe) {
  if (!recipe.from) return recipe; const base = resolve(recipe.from);
  return { ...(base.spoiled ? { spoiled: true } : {}), warp: base.warp, seed: base.seed, bot: base.bot, script: [...(base.script || []).filter(c => c.t < recipe.at), ...(recipe.bot ? [{ t: recipe.at, bot: recipe.bot }] : []), ...(recipe.script || [])] };
}
module.exports = { Session, resolve };
