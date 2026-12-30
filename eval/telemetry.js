// Runs inside the game's context: starts a run, plays it tick by tick with a bot, and says what happened.
'use strict';
var Telemetry = (() => {
  const DT = 1 / 60, STUCK = 100, DEATHS = 8;
  let bot, route, over = null, deadT = 0, helped = false, events = [], last = null, idleT = 0, beat = null, per = {}, heat = null, spot = 0, damage = 0, hpWas = 100, kills = 0;
  const say = (kind, text, weight = 1) => events.push({ t: G.time + clock, kind, text, weight });
  let stale = { id: '', t: 0 }, told = new Set();
  let clock = 0, base = 0, spots = []; // G.time stops counting while we respawn by hand, so keep our own

  const open = ({ id, diff, bot: name, spoiler }) => {
    const i = LEVELS.findIndex((l) => l.id === id); if (i < 0) throw new Error('No level ' + id);
    if (spoiler === 'toothless') G.spoil = { bite: 0.1, tough: 1 };
    if (spoiler === 'grinder') G.spoil = { bite: 3, tough: 1 };
    if (spoiler === 'sponge') G.spoil = { bite: 1, tough: 3 };
    T.level(i, diff); G.god = false; G.mode = 'play';
    const DROP = { starved: /medkit|vest|snack|soda|footlong/, stingy: /shells|bullets|rockets|fuel|drum|grenades/, nokeys: /^key/ }[spoiler];
    if (DROP) G.pickups = G.pickups.filter((q) => !DROP.test(q.type)); // what is placed at the start; drops and gifts still come
    if (spoiler === 'monotone') { const to = (e) => { if (!e.T.boss) { e.type = 'goon'; e.T = ETYPE.goon; e.hp = e.hpMax = ETYPE.goon.hp; e.r = e.T.r; e.h = e.T.h; e.shield = 0; } }; G.enemies.forEach(to); const ar = G.arrive; G.arrive = (type, ...a) => ar(type === 'boss' || type === 'richard' ? type : 'goon', ...a); }
    bot = Bots.create(name); route = Routes.create(G.level); over = null; clock = 0; base = 0; deadT = 0; helped = false; events = []; spots = []; idleT = 0; beat = null; per = {}; heat = new Map(); damage = 0; kills = 0;
    stale = { id: '', t: 0 }; told = new Set();
    last = { step: 0, kills: 0, pickups: G.pickups.length, secrets: 0, done: new Set(), kinds: new Set(), chains: new Set(), begun: new Set(), hp: G.player.hp, x: G.player.x, z: G.player.z };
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
    // where the fighting is done from, a metre to a cell
    if (p.muzzleT === undefined && inp.fire) { const k = Math.round(p.x) + ',' + Math.round(p.z); heat.set(k, (heat.get(k) || 0) + DT); }
    if (G.player.dead) { s.deaths++; spots.push([+p.x.toFixed(1), +p.z.toFixed(1)]); const near = G.enemies.filter((e) => !e.dead && e.awake && Math.hypot(e.x - p.x, e.z - p.z) < 25).map((e) => e.type); say('death', `died in ${p.sec.id} at ${beat}, with ${near.join(' ') || 'nobody'} near`, 3); deadT = 0; if (G.stats.deaths >= DEATHS) over = { win: false, why: `died ${DEATHS} times, the last at ${beat}`, about: 'safety' }; return; }
    for (const c of G.chains) { if (c.begun && !last.begun.has(c.id)) { last.begun.add(c.id); say('fight', `fight begins: ${c.id}`, 2); } if (c.over && !last.chains.has(c.id)) { last.chains.add(c.id); say('won', `fight won: ${c.id}`, 2); } }
    if (G.level.spec) for (const q of G.level.spec.beats) if (G.flags['done_' + q.id] && !last.done.has(q.id)) { last.done.add(q.id); say('beat', `done: ${q.id}`, 1); }
    if (G.stats.secrets > last.secrets) { last.secrets = G.stats.secrets; say('secret', 'found a secret in ' + G.player.sec.id, 1); }
    for (const e of G.enemies) if (e.dead && !last.kinds.has(e.type)) { last.kinds.add(e.type); say('kind', 'first ' + e.type + ' down', 0); }
    if (route.i !== last.step) { last.step = route.i; idleT = 0; say('step', 'on to ' + room(), 0); }
    if (G.stats.kills !== last.kills) { last.kills = G.stats.kills; idleT = 0; } else idleT += DT;
    // the line on screen still asks for something already done, with nobody to fight: a person would be lost by now
    const ask = String(G.objective || '').replace(/_on$/, ''); if (ask !== stale.id) { stale.id = ask; stale.t = 0; }
    if (G.flags['done_' + ask] && !G.enemies.some((e) => !e.dead && e.awake) && (stale.t += DT) > 20 && !told.has(ask)) { told.add(ask); say('lost', `the objective still says "${G.level.obj[G.objective]}", which is done`, 2); }
    if (G.mode === 'win') {
      const missed = G.level.spec ? G.level.spec.beats.filter((q) => /^(arena|holdout|boss|task)$/.test(q.kind) && !G.flags['done_' + q.id]).map((q) => q.id) : [];
      over = missed.length ? { win: false, why: 'reached the exit without ' + missed.join(', ') } : { win: true, why: 'reached the exit' };
    }
    else if (!over && idleT > STUCK * (bot.persona && bot.persona.nosy ? 2.5 : 1)) { const why = `no progress for ${Math.round(idleT)} s at ${room()}, in ${G.player.sec.id} at ${G.player.x.toFixed(1)},${G.player.z.toFixed(1)}; enemies awake: ${G.enemies.filter((e) => !e.dead && e.awake).map((e) => e.type + '@' + e.sec.id).join(' ') || 'none'}`; say('stuck', why, 3); over = { win: false, why, about: 'progress' }; }
  };

  const step = (ticks) => { events = []; for (let i = 0; i < ticks && !over; i++) tickOnce(); return events; };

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
  // what the map tools want beyond what the kit keeps
  const stats = () => ({ level: G.level.id, seconds: base, win: G.mode === 'win', over, deaths: G.stats.deaths, spots, at: [+G.player.x.toFixed(1), +G.player.z.toFixed(1)], secrets: G.stats.secrets + '/' + G.stats.secretTotal, beats: per, lost: [...told].map((k) => G.level.obj[k] || G.level.obj[k + '_on']), errands: route.nose ? route.nose.log : [], doors: route.nose ? route.nose.said : [], fired: [...heat].map(([k, v]) => [...k.split(',').map(Number), +v.toFixed(2)]) });

  return { open, now, step, look, text, act, bot: swap, stats, over: () => over, helped: () => helped };
})();
