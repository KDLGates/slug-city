// The way through each level, as a list of steps, and the thing that follows it. Runs inside the game's context.
// Kit maps need nothing here: their beats are the route. The four hand-written levels are spelled out below.
// A step: { id, at: [x, z], near, until, hunt, press: [x, z, how], direct, seconds }
'use strict';
var Routes = (() => {
  const chain = (id) => () => G.chains.find((c) => c.id === id).over;
  const go = (id, x, z, more) => ({ id, at: [x, z], ...more });
  const hold = (id, x, z, until) => ({ id, at: [x, z], near: 4, until, hunt: id, fight: true });
  const valve = (x, z, sx, sz) => ({ id: 'valve', at: [sx, sz], near: 0.45, press: [x, z, 'use'], prop: 'valve' });

  const HAND = {
    E1M1: [
      go('shotgun', -9.4, 7.4), go('fence', -3.2, 7, { press: [0, 7, 'kick'], near: 0.5 }), go('street', 13, 6), go('garage', 28.6, 19.2), go('shop', 9.4, 25.3), hold('street', 13, 6, chain('street')),
      go('bar door', 15.5, -3), hold('bar', 15.5, -6, chain('bar')), go('wc', 9, -21), go('kitchen', 27.4, -25.4, { near: 0.5 }), go('grate', 28.2, -25.5, { direct: true, near: 0.2, press: [30, -25.5, 'kick'] }),
      go('vent', 35, -25.5, { direct: true, near: 1 }), go('key', 38.2, -23.6), go('corridor', 34.2, -16), go('platform', 37.5, -10), hold('yard', 46.5, -7.5, chain('yard')),
      go('tanker', 44, -8, { shoot: 'tanker', until: () => G.breakwalls.some((b) => b.broken) }), go('arena', 62.4, -12), hold('arena', 66, -12, () => G.bossE.gone), go('exit', 88.4, -11, { press: [92, -11, 'use'], until: () => G.mode === 'win' }),
    ],
    E1M2: [
      go('laundry', 9, 6), hold('laundry', 9, 6, chain('laundry')), go('press', 8, 18.6), go('counting', 11.4, -8), go('soap', 20, -7.4), go('hall', 27.6, 6), go('massage', 18, 19), go('lockers', 36, -5.4), go('showers', 36, -14),
      valve(40.9, -14.6, 40.2, -14.6), go('steam', 36, 14), valve(36, 20.9, 36, 20.2), go('bath door', 46.2, 9.6), hold('bath', 46.2, 9.6, chain('bath')), go('gallery', 60, -11.6), go('landing', 68.6, -12),
      valve(67.1, 1, 67.9, 1), valve(84, -13.8, 84, -13), valve(83.4, 9.8, 83.4, 9), hold('mound', 84.3, -4, () => G.objective === 'out'), go('sewer', 95, 1.6), go('exit', 110, -1.5, { press: [112, -1.5, 'use'], until: () => G.mode === 'win' }),
    ],
    E1M3: [
      go('lobby', 12, 9), go('mgr', 14, -3), go('court door', 24, 8), hold('court', 24, 8, chain('court')), go('r1', 24, -16), go('r2', 32, -15), go('r3', 39.4, -15), go('r5', 24, 31), go('r6', 33, 31), go('ice', 43, 31),
      go('suite', 52, -21.4), go('boardwalk', 57, 8), go('bait', 57, 28), go('pier', 75, 8.4), go('dock door', 92, 8), hold('dock', 92, 8, chain('dock')), go('cabin', 116.8, 6, { press: [119, 6, 'use'], until: () => G.mode === 'win' }),
    ],
    E1M4: [
      go('gift', 9.4, 8), go('floor', 22, 9), hold('plant', 22, 9, chain('plant')), go('freezer', 23, -24), go('smoke', 45, -17), go('cut', 28, 25), go('cab', 45.4, 27.4), go('prep', 57, 6), go('grill', 68, 6),
      hold('richard', 70, 6, () => G.bossE.gone), go('dawn', 102.9, 6, { near: 0.5, press: [104, 6, 'use'], until: () => G.mode === 'win' }),
    ],
  };

  const kit = (m) => m.beats.flatMap((b) => {
    const steps = [];
    for (const [k, x, z] of b.before || []) steps.push(go(b.id + ' ' + k, x, z));
    steps.push(go(b.id, b.at[0], b.at[1], { beat: b.id }));
    for (const [x, z, how = 'use', sx = x, sz = z] of b.use || []) steps.push({ id: b.id + ' ' + how, at: [sx, sz], near: 0.45, press: [x, z, how] });
    const done = () => !!G.flags['done_' + b.id];
    if (b.kind === 'arena' || b.kind === 'holdout' || b.kind === 'task') steps.push({ id: b.id + ' fight', at: b.at, near: 4, until: done, hunt: b.id, fight: true, beat: b.id });
    else if (b.kind === 'boss') steps.push({ id: b.id + ' fight', at: b.at, near: 4, until: () => G.bossE.gone || G.bossE.dead, hunt: b.id, fight: true, beat: b.id });
    else if (b.foes) steps.push({ id: b.id + ' fight', at: b.at, near: 4, until: () => !G.enemies.some((e) => !e.dead && e.group === b.id), hunt: b.id, fight: true, beat: b.id });
    // stand a stride off the button's wall
    if (b.kind === 'exit') { const [bx, bz, side] = b.button, [ox, oz] = { N: [0, 1], S: [0, -1], W: [1, 0], E: [-1, 0] }[side]; steps.push({ id: b.id + ' button', at: [bx + ox * 0.9, bz + oz * 0.9], near: 0.5, press: [bx, bz, 'use'], until: () => G.mode === 'win' }); }
    return steps;
  });

  const create = (level) => {
    const steps = level.spec ? kit(level.spec) : HAND[level.id];
    if (!steps) throw new Error('No route for level ' + level.id + ': add one to eval/routes.js');
    const order = level.spec && level.spec.beats.map((b) => b.id);
    let i = 0, since = 0, stage = 0, wait = 0, tries = 0;
    const next = () => { i++; since = 0; stage = 0; wait = 0; tries = 0; };
    // returns the controls for one tick
    const drive = (dt, bot) => {
      const p = G.player;
      let s = steps[i];
      while (s && s.until && !s.press && !s.shoot && s.until()) { next(); s = steps[i]; }
      // a chase can carry the bot into the next beat, whose doors shut behind it: do not walk back for a spot already passed
      while (s && order && s.beat && !s.until && !s.press && G.cp && order.indexOf(G.cp.id) > order.indexOf(s.beat)) { next(); s = steps[i]; while (s && s.until && !s.press && !s.shoot && s.until()) { next(); s = steps[i]; } }
      if (!s) return bot.input(dt, null);
      since += dt;
      const [x, z] = s.at, d = Math.hypot(x - p.x, z - p.z), near = s.near || 0.8;
      const fighting = !!bot.target;
      if (stage === 1) { // at the spot: face the thing and work it
        const [tx, tz, how] = s.press, yaw = yawTo(tx - p.x, tz - p.z), off = angDiff(yaw, p.yaw);
        p.yaw += clamp(off, -5 * dt, 5 * dt); p.pitch += (-0.12 - p.pitch) * 0.2; wait += dt;
        const inp = {};
        if (Math.abs(off) < 0.1 && wait > 0.25) { inp[how === 'kick' ? 'kick' : 'use'] = true; stage = 2; wait = 0; }
        return inp;
      }
      if (stage === 2) {
        if ((wait += dt) > 0.6) { if (s.until && !s.until() && ++tries < 6) stage = 0; else next(); }
        return {};
      }
      if (s.shoot && d < near + 0.5 && !fighting) {
        const q = G.world.props.filter((o) => o.type === s.shoot && !o.burnt).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
        if (s.until() || !q) { next(); return {}; }
        const yaw = yawTo(q.x - p.camX, q.z - p.camZ); p.yaw += clamp(angDiff(yaw, p.yaw), -5 * dt, 5 * dt); p.pitch += (Math.atan2(q.y + 0.6 - p.camY, Math.hypot(q.x - p.camX, q.z - p.camZ)) - p.pitch) * 0.2;
        const A = p.arms, inp = {};
        if (A.mag[A.cur] === 0) inp.reload = A.reloadT < 0; else if (A.cool <= 0 && Math.abs(angDiff(yaw, p.yaw)) < 0.05) { inp.fire = true; inp.firePressed = true; }
        return inp;
      }
      if (s.direct && d > near && !fighting) { // somewhere the pathfinder will not go: walk straight at it
        const yaw = yawTo(x - p.x, z - p.z); p.yaw += clamp(angDiff(yaw, p.yaw), -5 * dt, 5 * dt); p.pitch *= 0.8;
        return { fwd: Math.abs(angDiff(yaw, p.yaw)) < 0.3 };
      }
      if (d <= near && !fighting) {
        if (s.press) { stage = 1; return {}; }
        if (!s.until) { next(); return {}; }
      }
      return bot.input(dt, { x, z, near, hunt: s.hunt && since > 6 ? s.hunt : null });
    };
    return { drive, steps, get i() { return i; }, get since() { return since; }, get step() { return steps[Math.min(i, steps.length - 1)]; } };
  };
  return { create, HAND };
})();
