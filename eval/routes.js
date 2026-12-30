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

  // What the nosy one gets up to between two steps: somewhere to climb, or something to press. Its own dice, as in bot.js.
  const errands = () => {
    let s = 0x1b873593 ^ Math.floor(Math.random() * 1e9), job = null, rest = 6, spent = 0; const rand = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
    const been = new Map(), done = [], log = [], key = (q) => q.kind + Math.round(q.x) + ',' + Math.round(q.z), said = [];
    const speak = G.say; G.say = function (t) { if (job && job.did && !job.heard) job.heard = t; return speak.apply(this, arguments); };
    const pick = () => {
      const p = G.player, N = G.nav, C = [];
      for (const q of G.world.props) if (q.alive && q.use && Math.hypot(q.x - p.x, q.z - p.z) < 26 && !/^(button)$/.test(q.type)) C.push({ kind: 'press', x: q.x, z: q.z, y: q.sec ? G.world.fl(q.sec, q.x, q.z) : p.y, name: q.type, thing: q });
      for (const d of G.doors) if (!d.open && (d.locked || d.shut) && Math.hypot(d.x - p.x, d.z - p.z) < 26) C.push({ kind: 'press', x: d.x, z: d.z, y: p.y, name: d.sec.id, thing: d });
      for (let i = 0; i < 120; i++) { const a = rand() * TAU, r = 4 + rand() * 20, k = N.idx(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r, p.y + rand() * 5); if (k < 0 || !N.ok[k] || N.cost[k] > 1) continue; if (Math.abs(N.y[k] - p.y) > 0.8) C.push({ kind: 'climb', x: N.cx(k), z: N.cz(k), y: N.y[k], name: N.sec[k].id }); }
      const fresh = C.filter((q) => q.kind === 'press' && !been.has(key(q))); // buttons before ledges, as people do
      for (let i = 0; i < 8 && C.length; i++) {
        const q = fresh.length && rand() < 0.7 ? fresh.splice((rand() * fresh.length) | 0, 1)[0] : C.splice((rand() * C.length) | 0, 1)[0]; if ((been.get(key(q)) || 0) > 1) continue;
        const near = q.kind === 'press' ? N.nearest(q.x, q.z, null, q.y) : N.idx(q.x, q.z, q.y); if (near < 0) continue;
        const way = N.path(p.x, p.z, N.cx(near), N.cz(near), 20000, true, 0.8, p.y, N.y[near]); if (way && way.length < 60) { q.way = way; q.i = way.length > 1 ? 1 : 0; return q; }
      }
      return null;
    };
    return {
      log, said, did: (x, z) => done.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.7),
      // the controls for this tick, or null to get on with the level
      go(dt) {
        const p = G.player;
        if (!job) { if ((rest -= dt) > 0) return null; job = pick(); rest = 3 + rand() * 7; if (!job) return null; spent = 0; been.set(key(job), (been.get(key(job)) || 0) + 1); }
        spent += dt; const inp = {}, end = (how) => { log.push([job.kind, job.name, how]); job = null; };
        if (spent > 16) { end('gave up'); return null; }
        if (job.i < job.way.length) {
          const q = job.way[job.i], d = Math.hypot(q.x - p.x, q.z - p.z); if (d < 0.4 && Math.abs(q.y - p.y) < 1.2) { job.i++; return {}; }
          const off = angDiff(yawTo(q.x - p.x, q.z - p.z), p.yaw); p.yaw += clamp(off, -7 * dt, 7 * dt); p.pitch *= 0.9; inp.fwd = Math.abs(off) < 0.5;
          if (q.hop && inp.fwd && q.y > p.y + 0.4 && d < 2.2) { job.up = (job.up || 0) + dt; inp.jump = job.up % 0.5 < 0.1; }
          return inp;
        }
        if (job.kind === 'climb') { end(Math.abs(p.y - job.y) < 0.7 ? 'got up' : 'fell short'); return null; }
        const off = angDiff(yawTo(job.x - p.x, job.z - p.z), p.yaw); p.yaw += clamp(off, -7 * dt, 7 * dt); job.t = (job.t || 0) + dt;
        if (Math.abs(off) < 0.1 && job.t > 0.3) { if (!job.did) { job.did = true; done.push([job.x, job.z]); inp.use = true; return inp; } if (job.t > 0.6) { if (job.thing.sec && G.doors.includes(job.thing) && job.heard) said.push([job.name, job.heard]); end('pressed'); } }
        return inp;
      },
    };
  };

  const create = (level) => {
    const steps = level.spec && kit(level.spec);
    if (!steps) throw new Error('No route for level ' + level.id + ': only kit maps have one');
    const order = level.spec && level.spec.beats.map((b) => b.id);
    let i = 0, since = 0, stage = 0, wait = 0, tries = 0;
    let nose = null;
    const next = () => { i++; since = 0; stage = 0; wait = 0; tries = 0; };
    // returns the controls for one tick
    const drive = (dt, bot) => {
      const p = G.player;
      let s = steps[i];
      while (s && s.until && !s.press && !s.shoot && s.until()) { next(); s = steps[i]; }
      // a chase can carry the bot into the next beat, whose doors shut behind it: do not walk back for a spot already passed, or for a straggler
      while (s && order && s.beat && (!s.until || s.loose) && !s.press && G.cp && order.indexOf(G.cp.id) > order.indexOf(s.beat)) { next(); s = steps[i]; while (s && s.until && !s.press && !s.shoot && s.until()) { next(); s = steps[i]; } }
      if (nose && s && s.press && !s.until && stage === 0 && nose.did(...s.press)) { next(); return {}; } // it pressed that one already
      if (!s) return bot.input(dt, null);
      if (bot.persona && bot.persona.nosy && !bot.target && stage === 0 && !p.dirs.length) { bot.watch(dt); if (!bot.target) { nose = nose || errands(); const q = nose.go(dt); if (q) return q; } }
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
    // jump the plan to a beat, or catch up with flags and the checkpoint after a state warp
    const seek = (beat) => {
      if (beat) { const n = steps.findIndex((s) => s.beat === beat || s.id === beat); if (n >= 0) i = n; }
      let s = steps[i];
      while (s && s.until && !s.press && !s.shoot && s.until()) { next(); s = steps[i]; }
      while (s && order && s.beat && (!s.until || s.loose) && !s.press && G.cp && order.indexOf(G.cp.id) > order.indexOf(s.beat)) { next(); s = steps[i]; while (s && s.until && !s.press && !s.shoot && s.until()) { next(); s = steps[i]; } }
      while (s && s.beat && G.flags['done_' + s.beat] && !s.press) { next(); s = steps[i]; }
      if (!beat && G.player) {
        const p = G.player; let best = i, bd = 1e9;
        for (let n = i; n < steps.length; n++) { const q = steps[n]; if (!q.at) continue; const d = Math.hypot(q.at[0] - p.x, q.at[1] - p.z); if (d < bd) { bd = d; best = n; } }
        if (bd < 8) i = best;
      }
    };
    return { drive, steps, seek, get nose() { return nose; }, get i() { return i; }, get since() { return since; }, get step() { return steps[Math.min(i, steps.length - 1)]; } };
  };
  return { create };
})();
