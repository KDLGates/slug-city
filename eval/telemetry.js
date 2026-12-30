// Runs inside the game's context: starts a run, plays it tick by tick with a bot, and says what happened.
// Complete runs start from the level. Pass keep, at, beat, kit, state or spec to attach to another game state.
'use strict';
var Telemetry = (() => {
  const DT = 1 / 60, STUCK = 100, DEATHS = 8, EPISODE = ['E1M1', 'E1M2', 'E1M3', 'E1M4'];
  let bot, route, over = null, deadT = 0, helped = false, events = [], last = null, idleT = 0, beat = null, per = {}, heat = null, spot = 0, damage = 0, hpWas = 100, kills = 0;
  const say = (kind, text, weight = 1) => events.push({ t: G.time + clock, kind, text, weight });
  let stale = { id: '', t: 0 }, told = new Set();
  let clock = 0, base = 0, spots = []; // G.time stops counting while we respawn by hand, so keep our own
  let run = {}, episode = false, limitDeaths = DEATHS;

  const resetRec = () => {
    over = null; clock = 0; base = 0; deadT = 0; helped = false; events = []; spots = []; idleT = 0; beat = null; per = {}; heat = new Map(); damage = 0; kills = 0;
    stale = { id: '', t: 0 }; told = new Set();
    last = { step: 0, kills: 0, pickups: G.pickups.length, secrets: 0, done: new Set(), kinds: new Set(), chains: new Set(), begun: new Set(), hp: G.player.hp, x: G.player.x, z: G.player.z };
  };

  const attachBot = (name, beatId) => {
    bot = Bots.create(name || 'regular');
    route = Routes.create(G.level);
    if (route.seek) route.seek(beatId);
  };

  const spoilers = (spoiler) => {
    if (spoiler === 'toothless') G.spoil = { bite: 0.1, tough: 1 };
    if (spoiler === 'grinder') G.spoil = { bite: 3, tough: 1 };
    if (spoiler === 'sponge') G.spoil = { bite: 1, tough: 3 };
    const DROP = { starved: /medkit|vest|snack|soda|footlong/, stingy: /shells|bullets|rockets|fuel|drum|grenades/, nokeys: /^key/ }[spoiler];
    if (DROP) G.pickups = G.pickups.filter((q) => !DROP.test(q.type));
    if (spoiler === 'monotone') { const to = (e) => { if (!e.T.boss) { e.type = 'goon'; e.T = ETYPE.goon; e.hp = e.hpMax = ETYPE.goon.hp; e.r = e.T.r; e.h = e.T.h; e.shield = 0; } }; G.enemies.forEach(to); const ar = G.arrive; G.arrive = (type, ...a) => ar(type === 'boss' || type === 'richard' ? type : 'goon', ...a); }
  };

  const open = (opts = {}) => {
    run = opts;
    episode = !!opts.episode || opts.id === 'EPISODE';
    const id = episode && (!opts.id || opts.id === 'EPISODE') ? 'E1M1' : opts.id;
    const diff = opts.diff ?? 1, name = opts.bot || 'regular';
    const partial = !!(opts.keep || opts.state || opts.spec || opts.at || opts.beat || opts.room || opts.kit || opts.foes);
    limitDeaths = partial ? (opts.deaths ?? 99) : DEATHS;
    if (opts.state) State.load(typeof opts.state === 'string' ? JSON.parse(opts.state) : opts.state);
    else if (opts.spec) State.apply({ level: id, diff, ...opts.spec });
    else if (!opts.keep) {
      const i = LEVELS.findIndex((l) => l.id === id); if (i < 0) throw new Error('No level ' + id);
      if (opts.spoiler === 'toothless') G.spoil = { bite: 0.1, tough: 1 };
      if (opts.spoiler === 'grinder') G.spoil = { bite: 3, tough: 1 };
      if (opts.spoiler === 'sponge') G.spoil = { bite: 1, tough: 3 };
      T.level(i, diff); G.god = !!opts.god; G.mode = 'play';
      spoilers(opts.spoiler);
    } else {
      G.manual = true; if (G.mode !== 'play' && G.mode !== 'win') G.mode = 'play';
    }
    if (!opts.state && !opts.spec) {
      if (opts.kit) State.equip(opts.kit);
      if (opts.hp !== undefined) G.player.hp = opts.hp;
      if (opts.armor !== undefined) G.player.armor = opts.armor;
      if (opts.room && G.level.spec) { const b = G.level.spec.beats.find((q) => q.room === opts.room || q.id === opts.room); if (b) T.put(b.at[0], b.at[1], opts.yaw ?? G.player.yaw); }
      if (opts.beat && G.level.spec && !opts.at) { const b = G.level.spec.beats.find((q) => q.id === opts.beat); if (b) T.put(b.at[0], b.at[1], opts.yaw ?? G.player.yaw); }
      if (opts.at) { const a = opts.at; T.put(a[0], a[1], a[2] ?? opts.yaw ?? G.player.yaw, a[3] || 0, a[4]); }
      if (opts.foes) State.apply({ keep: true, foes: opts.foes, foeOrigin: opts.foeOrigin, clearFoes: opts.clearFoes });
    }
    if (opts.god !== undefined) G.god = !!opts.god; else if (!partial) G.god = false;
    attachBot(name, opts.beat);
    resetRec();
  };

  const nextLevel = () => {
    const n = EPISODE.indexOf(G.level.id); if (n < 0 || n >= EPISODE.length - 1) return false;
    const kit = State.pack();
    State.start(EPISODE[n + 1], G.opts.difficulty, kit);
    attachBot(run.bot, null); idleT = 0; beat = null;
    last = { step: 0, kills: G.stats.kills, pickups: G.pickups.length, secrets: 0, done: new Set(), kinds: last.kinds, chains: new Set(), begun: new Set(), hp: G.player.hp, x: G.player.x, z: G.player.z };
    say('level', 'on to ' + G.level.id, 2);
    return true;
  };

  const now = () => base;
  const room = () => (G.level.spec ? (route.step && route.step.beat) || (route.step && route.step.id) : (route.step && route.step.id)) || '?';
  const stat = () => (per[beat] = per[beat] || { seconds: 0, damage: 0, deaths: 0, kills: 0, shots: 0, ammo: 0, moved: 0, lull: 0 });

  const tickOnce = () => {
    const p = G.player;
    base += DT;
    if (p.dead) {
      tick(DT, {}); deadT += DT;
      if (deadT > 1.6) { respawn(); deadT = 0; bot.reset(); }
      return;
    }
    const b = room(); if (b !== beat) { beat = b; }
    const s = stat(); s.seconds += DT;
    const hp = p.hp + p.armor, x = p.x, z = p.z, ks = G.stats.kills, shots = G.stats.shots;
    const inp = G.mode === 'play' ? route.drive(DT, bot) : {};
    if (inp.use === undefined) inp.use = false;
    tick(DT, inp);
    const lost = Math.max(0, hp - (G.player.hp + G.player.armor)); s.damage += lost; damage += lost;
    s.kills += G.stats.kills - ks; s.shots += G.stats.shots - shots;
    if (G.player === p) s.moved += Math.hypot(p.x - x, p.z - z);
    if (!G.enemies.some((e) => !e.dead && e.awake && e.lostT < 2)) s.lull += DT;
    if (p.muzzleT === undefined && inp.fire) { const k = Math.round(p.x) + ',' + Math.round(p.z); heat.set(k, (heat.get(k) || 0) + DT); }
    if (G.player.dead) { s.deaths++; spots.push([+p.x.toFixed(1), +p.z.toFixed(1)]); const near = G.enemies.filter((e) => !e.dead && e.awake && Math.hypot(e.x - p.x, e.z - p.z) < 25).map((e) => e.type); say('death', `died in ${p.sec.id} at ${beat}, with ${near.join(' ') || 'nobody'} near`, 3); deadT = 0; if (G.stats.deaths >= limitDeaths) over = { win: false, why: `died ${limitDeaths} times, the last at ${beat}`, about: 'safety' }; return; }
    for (const c of G.chains) { if (c.begun && !last.begun.has(c.id)) { last.begun.add(c.id); say('fight', `fight begins: ${c.id}`, 2); } if (c.over && !last.chains.has(c.id)) { last.chains.add(c.id); say('won', `fight won: ${c.id}`, 2); } }
    if (G.level.spec) for (const q of G.level.spec.beats) if (G.flags['done_' + q.id] && !last.done.has(q.id)) { last.done.add(q.id); say('beat', `done: ${q.id}`, 1); }
    if (G.stats.secrets > last.secrets) { last.secrets = G.stats.secrets; say('secret', 'found a secret in ' + G.player.sec.id, 1); }
    for (const e of G.enemies) if (e.dead && !last.kinds.has(e.type)) { last.kinds.add(e.type); say('kind', 'first ' + e.type + ' down', 0); }
    if (route.i !== last.step) { last.step = route.i; idleT = 0; say('step', 'on to ' + room(), 0); }
    if (G.stats.kills !== last.kills) { last.kills = G.stats.kills; idleT = 0; } else idleT += DT;
    const ask = String(G.objective || '').replace(/_on$/, ''); if (ask !== stale.id) { stale.id = ask; stale.t = 0; }
    if (G.flags['done_' + ask] && !G.enemies.some((e) => !e.dead && e.awake) && (stale.t += DT) > 20 && !told.has(ask)) { told.add(ask); say('lost', `the objective still says "${G.level.obj[G.objective]}", which is done`, 2); }
    if (G.mode === 'win') {
      if (episode && nextLevel()) return;
      const missed = G.level.spec ? G.level.spec.beats.filter((q) => /^(arena|holdout|boss|task)$/.test(q.kind) && !G.flags['done_' + q.id]).map((q) => q.id) : [];
      over = missed.length ? { win: false, why: 'reached the exit without ' + missed.join(', ') } : { win: true, why: episode ? 'episode complete' : 'reached the exit' };
    }
    else if (!over && idleT > STUCK * (bot.persona && bot.persona.nosy ? 2.5 : 1)) { const why = `no progress for ${Math.round(idleT)} s at ${room()}, in ${G.player.sec.id} at ${G.player.x.toFixed(1)},${G.player.z.toFixed(1)}; enemies awake: ${G.enemies.filter((e) => !e.dead && e.awake).map((e) => e.type + '@' + e.sec.id).join(' ') || 'none'}`; say('stuck', why, 3); over = { win: false, why, about: 'progress' }; }
  };

  const step = (ticks) => { events = []; for (let i = 0; i < ticks && !over; i++) tickOnce(); return events; };
  const warp = (seconds) => step(Math.round(seconds / DT)); // skip that much game time as fast as the CPU can

  const attackers = () => G.enemies.filter((e) => !e.dead && e.awake && (e.canSee || e.lostT < 2) && Math.hypot(e.x - G.player.x, e.z - G.player.z) < 30);
  const ammo = () => { const A = G.player.arms; let n = 0; for (const [k, w] of Object.entries(WEAPONS)) if (A.own[k]) n += (A.res[w.ammo] + A.mag[k]) * w.dmg * (w.pellets || 1); return n; };
  const look = () => {
    const p = G.player, on = attackers();
    const kinds = new Set(bot.seen().map((e) => e.type)).size;
    const toys = G.world.props.filter((q) => q.alive && ['propane', 'barrel', 'soapdrum', 'firebarrel', 'steamjet', 'tanker', 'glass', 'fence', 'vending'].includes(q.type) && Math.hypot(q.x - p.x, q.z - p.z) < 10).length;
    const guns = Object.entries(WEAPONS).filter(([k, w]) => p.arms.own[k] && p.arms.mag[k] + p.arms.res[w.ammo] > 0).length;
    return {
      health: p.dead ? 0 : clamp((p.hp + p.armor * 0.5) / 100, 0.001, 1),
      pressure: clamp(on.length / 4, 0, 1),
      choice: clamp((kinds * 1.5 + Math.min(2, toys) + guns - 1) / 7, 0, 1),
      ammo: ammo() / 1000,
      progress: route.i / route.steps.length,
      enemies: G.enemies.filter((e) => !e.dead && e.awake).length,
    };
  };

  const text = () => { const p = G.player; return `${G.level.id} ${room()} (${p.sec.id} ${p.x.toFixed(1)},${p.z.toFixed(1)}) hp ${Math.round(p.hp)} armour ${Math.round(p.armor)} ${p.arms.cur}; awake: ${attackers().map((e) => e.type).join(' ') || 'none'}; ${G.objective}`; };

  const act = () => 'this game takes no commands: change the bot, or play another warp';
  const swap = (name) => { if (name === 'none') { bot = { input: () => ({}), reset() {}, seen: () => [], target: null }; return null; } if (!Bots.PERSONAS[name]) return 'no bot called ' + name; bot = Bots.create(name); return null; };
  const stats = () => ({ level: G.level.id, seconds: base, win: G.mode === 'win' || !!(over && over.win), over, deaths: G.stats.deaths, spots, at: [+G.player.x.toFixed(1), +G.player.z.toFixed(1)], secrets: G.stats.secrets + '/' + G.stats.secretTotal, beats: per, lost: [...told].map((k) => G.level.obj[k] || G.level.obj[k + '_on']), errands: route.nose ? route.nose.log : [], doors: route.nose ? route.nose.said : [], fired: [...heat].map(([k, v]) => [...k.split(',').map(Number), +v.toFixed(2)]), hp: G.player.hp, armor: G.player.armor, gun: G.player.arms.cur, kills: G.stats.kills });

  return { open, now, step, warp, look, text, act, bot: swap, stats, over: () => over, helped: () => helped, save: () => State.save(), episode: () => episode };
})();
