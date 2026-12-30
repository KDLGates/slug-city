// The way through each level, as a list of steps, and the thing that follows it. Runs inside the game's context.
// Kit maps need nothing here: their beats are the route.
// A step: { id, at: [x, z], near, until, hunt, press: [x, z, how], direct, seconds }
'use strict';
var Routes = (() => {
  const kit = (m) => m.beats.flatMap((b) => {
    const steps = [];
    for (const [k, x, z, y] of b.before || []) steps.push({ id: b.id + ' ' + k, at: [x, z, y] }); // y: which storey, where there are two
    steps.push({ id: b.id, at: b.at, beat: b.id });
    for (const [x, z, how = 'use', sx = x, sz = z, sy] of b.use || []) steps.push({ id: b.id + ' ' + how, at: [sx, sz, sy], near: 0.45, press: [x, z, how] });
    const done = () => !!G.flags['done_' + b.id];
    if (b.kind === 'arena' || b.kind === 'holdout' || b.kind === 'task') steps.push({ id: b.id + ' fight', at: b.at, near: 4, until: done, hunt: b.id, fight: true, beat: b.id });
    else if (b.kind === 'boss') steps.push({ id: b.id + ' fight', at: b.at, near: 4, until: () => G.bossE.gone || G.bossE.dead, hunt: b.id, fight: true, beat: b.id });
    else if (b.foes) steps.push({ id: b.id + ' fight', at: b.at, near: 4, loose: true, until: () => !G.enemies.some((e) => !e.dead && e.group === b.id), hunt: b.id, fight: true, beat: b.id });
    // stand a stride off the button's wall
    if (b.kind === 'exit') { const [bx, bz, side] = b.button, [ox, oz] = { N: [0, 1], S: [0, -1], W: [1, 0], E: [-1, 0] }[side]; steps.push({ id: b.id + ' button', at: [bx + ox * 0.9, bz + oz * 0.9], near: 0.5, press: [bx, bz, 'use'], until: () => G.mode === 'win' }); }
    return steps;
  });

  const create = (level) => {
    const steps = level.spec && kit(level.spec);
    if (!steps) throw new Error('No route for level ' + level.id + ': only kit maps have one');
    const order = level.spec && level.spec.beats.map((b) => b.id);
    let i = 0, since = 0, stage = 0, wait = 0, tries = 0;
    const next = () => { i++; since = 0; stage = 0; wait = 0; tries = 0; };
    // returns the controls for one tick
    const drive = (dt, bot) => {
      const p = G.player;
      let s = steps[i];
      while (s && s.until && !s.press && !s.shoot && s.until()) { next(); s = steps[i]; }
      // a chase can carry the bot into the next beat, whose doors shut behind it: do not walk back for a spot already passed, or for a straggler
      while (s && order && s.beat && (!s.until || s.loose) && !s.press && G.cp && order.indexOf(G.cp.id) > order.indexOf(s.beat)) { next(); s = steps[i]; while (s && s.until && !s.press && !s.shoot && s.until()) { next(); s = steps[i]; } }
      if (!s) return bot.input(dt, null);
      since += dt;
      const [x, z, y] = s.at, up = y !== undefined && Math.abs(y - p.y) > 1.2, d = Math.hypot(x - p.x, z - p.z) + (up ? 9 : 0), near = s.near || 0.8;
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
      return bot.input(dt, { x, z, y, near, hunt: s.hunt && since > 6 ? s.hunt : null });
    };
    return { drive, steps, get i() { return i; }, get since() { return since; }, get step() { return steps[Math.min(i, steps.length - 1)]; } };
  };
  return { create };
})();
