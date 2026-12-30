// The players. Runs inside the game's own context (see framework.js). A bot holds the same controls a person does, and it
// knows only what a person could: what is on screen, what just hit it, what it heard, and the way through the level.
'use strict';
var Bots = (() => {
  // skill (how well) is kept apart from style (what it wants)
  const BASE = { react: 0.35, err: 0.035, turn: 6, strafe: 1, range: 1, kick: true, cover: false, rush: true, loot: true, camp: false, head: 0 };
  const PERSONAS = {
    rookie: { react: 0.65, err: 0.085, turn: 3.2, strafe: 0.35, kick: false, rush: false },
    regular: {},
    veteran: { react: 0.22, err: 0.014, turn: 9, cover: true, head: 0.5 },
    careful: { cover: true, range: 1.45 },
    rusher: { range: 0.45, strafe: 1.2 },
    camper: { camp: true, strafe: 0, loot: false, rush: false },
    nosy: { nosy: true },
  };

  const create = (name) => {
    const P = { ...BASE, ...PERSONAS[name] };
    // its own stream of chance, so how it plays never moves the game's dice
    let s = 0x2545f491;
    const rand = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
    const known = new Map(); // enemy -> { seen: when first noticed, last: when last in view, x, z, vis }
    let target = null, look = 0, path = null, pathT = 0, pi = 0, side = 1, sideT = 0, errX = 0, errY = 0, errT = 0, stall = 0, mark = null, unstick = 0, clickT = 0, camp = null, blockedT = 0, reloadHold = 0, skipped = new Set(), wantT = new Map(), lastUse = 0;

    const eyes = () => {
      const p = G.player, W = G.world;
      for (const e of G.enemies) {
        if (e.dead) { known.delete(e); continue; }
        const dx = e.x - p.camX, dz = e.z - p.camZ, d = Math.hypot(dx, dz) || 0.01;
        let vis = false;
        if (d < 42) {
          const ahead = (dx * fwdX(p.yaw) + dz * fwdZ(p.yaw)) / d > 0.62; // about the width of the screen
          const heard = e.awake && (d < 3 || e.muzzleT > 0 || p.dirs.some((h) => Math.abs(angDiff(yawTo(h.x - p.x, h.z - p.z), yawTo(dx, dz))) < 0.25));
          const ghost = e.type === 'peeper' && e.ghost() && d > 5;
          if ((ahead || heard) && !ghost) vis = W.los(p.camX, p.camY, p.camZ, e.x, e.eyeY, e.z, p.viewSec) || W.los(p.camX, p.camY, p.camZ, e.x, e.y + e.h * 0.5, e.z, p.viewSec);
        }
        let k = known.get(e);
        if (vis) { if (!k) known.set(e, (k = { seen: G.time })); else if (G.time - k.last > 4) k.seen = G.time; k.last = G.time; k.x = e.x; k.z = e.z; }
        if (k) k.vis = vis;
      }
    };

    // someone it cannot get at or hurt is not worth standing about for: after 12 seconds of nothing, leave them be for a while
    const given = new Map(); let onto = null, ontoHp = 0, ontoT = 0;
    const choose = () => {
      const p = G.player; let best = null, bs = -1e9;
      if (target && target === onto && target.hp === ontoHp) { if (G.time - ontoT > 12) { given.set(target, G.time + 15); onto = null; } } else { onto = target; ontoHp = target ? target.hp : 0; ontoT = G.time; }
      for (const [e, k] of known) {
        if (e.dead || !k.vis || G.time - k.seen < P.react || given.get(e) > G.time) continue;
        const d = Math.hypot(e.x - p.x, e.z - p.z);
        if (!e.awake && d > 30) continue;
        let sc = -d + (e === target ? 3 : 0) + (e.awake ? 6 : 0);
        if (e.type === 'kegger') sc += 9; if (e.type === 'marksman') sc += 8; if (e.type === 'masseur') sc += 6;
        if (e.type === 'leech') sc += d < 4 ? 6 : -4; if (e.state === 'dazed' && d < 4) sc += 12;
        if (sc > bs) { bs = sc; best = e; }
      }
      return best;
    };

    const weapon = (d, t) => {
      const A = G.player.arms, has = (w) => A.own[w] && A.mag[w] + A.res[WEAPONS[w].ammo] > 0;
      if (t && t.T.boss && has('launcher') && d > 7) return 'launcher';
      if (d < 8 && has('shotgun')) return 'shotgun';
      if (d < 22 && has('smg')) return 'smg';
      if (has('pistol')) return 'pistol';
      return ['smg', 'shotgun', 'burner', 'launcher'].find(has) || 'pistol';
    };

    // turn toward a point at a human speed, with a wandering error
    const aim = (x, y, z, dt, wobble) => {
      const p = G.player;
      if ((errT -= dt) <= 0) { errT = 0.18 + rand() * 0.25; errX = (rand() - 0.5) * 2 * P.err; errY = (rand() - 0.5) * P.err; }
      const d = Math.hypot(x - p.camX, z - p.camZ) || 0.01;
      const ty = yawTo(x - p.camX, z - p.camZ) + (wobble ? errX : 0), tp = Math.atan2(y - p.camY, d) + (wobble ? errY : 0);
      const dy = angDiff(ty, p.yaw), max = P.turn * dt;
      p.yaw += clamp(dy * 0.22, -max, max); p.pitch += clamp((tp - p.pitch) * 0.2, -max, max);
      return Math.abs(angDiff(yawTo(x - p.camX, z - p.camZ), p.yaw));
    };

    // press the movement keys that carry the player along (wx, wz), whichever way it is facing
    const move = (inp, wx, wz) => {
      const p = G.player, f = wx * fwdX(p.yaw) + wz * fwdZ(p.yaw), r = wx * Math.cos(p.yaw) - wz * Math.sin(p.yaw), L = Math.hypot(f, r) || 1;
      inp.fwd = f / L > 0.35; inp.back = f / L < -0.35; inp.right = r / L > 0.35; inp.left = r / L < -0.35;
    };

    const route = (x, z, y) => {
      const p = G.player;
      if (!path || (pathT -= 1) <= 0 || Math.hypot(path.gx - x, path.gz - z) > 0.6 || path.gy !== y) {
        const found = G.nav.path(p.x, p.z, x, z, 60000, false, 0.8, p.y, y);
        path = found ? found.slice(found.length > 1 ? 1 : 0).concat([{ x, z }]) : [{ x, z }];
        path.gx = x; path.gz = z; path.gy = y; path.none = !found; pi = 0; pathT = 30;
      }
      while (pi < path.length - 1 && Math.hypot(path[pi].x - p.x, path[pi].z - p.z) < 0.4) pi++;
      return path[pi];
    };

    // something worth a short detour. Once chosen, stay with it unless something is clearly nearer: two things about
    // as far off in opposite directions had the bot turning between them until it gave both up
    let chase = null, hunting = null;
    const loot = () => {
      const p = G.player, A = p.arms; let best = null, bd = 16;
      for (const q of G.pickups) {
        if (skipped.has(q) || Math.abs(q.y - p.y) > 1.4) continue;
        const d = Math.hypot(q.x - p.x, q.z - p.z); if (d >= bd && q !== chase) continue;
        if (d < 0.6) { skipped.add(q); continue; } // standing on it and it was not taken: no use for it
        if (/medkit|snack|soda|footlong/.test(q.type) && p.hp > 75) continue;
        if (q.type === 'vest' && p.armor >= 80) continue;
        if (q !== chase && d > 9 && !G.world.los(p.x, p.y + 1.2, p.z, q.x, q.y + 0.5, q.z)) continue;
        if (/bullets/.test(q.type) && A.res.cal >= AMMO_MAX.cal) continue;
        const way = G.nav.path(p.x, p.z, q.x, q.z, 900, false, 0.8, p.y, q.y); if (!way) continue;
        let far = 0, a = p; for (const b of way) { far += Math.hypot(b.x - a.x, b.z - a.z); a = b; }
        if (q === chase) far -= 4;
        if (far < bd) { bd = far; best = q; }
      }
      return chase = best;
    };

    // out of puddles and off burning floors, over shockwaves, out of the water. Belts only move you: walk across them.
    const dodge = (inp) => {
      const p = G.player; let ax = 0, az = 0;
      for (const q of G.pools || []) { const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz); if (d < q.r + 0.4 && Math.abs(p.y - q.y) < 0.6) { ax += dx / (d + 0.05); az += dz / (d + 0.05); } }
      const s = p.sec;
      if (s.hurt && !s.drown && p.ground) { const l = s.loops[0], xs = l.map((a) => a[0]), zs = l.map((a) => a[1]); const u = [[p.x - Math.min(...xs), -1, 0], [Math.max(...xs) - p.x, 1, 0], [p.z - Math.min(...zs), 0, -1], [Math.max(...zs) - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; ax += u[1] * 2; az += u[2] * 2; }
      if (s.drown) { const way = path && path[pi]; if (way) { ax = way.x - p.x; az = way.z - p.z; } inp.jump = true; }
      for (const q of G.rings || []) if (!q.hit) { const g = Math.hypot(p.x - q.x, p.z - q.z) - q.r; if (g > 0 && g < 2.2) inp.jump = true; }
      if (Math.hypot(ax, az) > 0.2) move(inp, ax, az);
    };

    // One tick. goal: { x, z, wait } where wait means "arrived: hold here"
    const input = (dt, goal) => {
      const p = G.player, A = p.arms, inp = {};
      if ((look -= dt) <= 0) { look = 0.1; eyes(); target = choose(); }
      if (target && target.dead) target = null;
      sideT -= dt; if (sideT <= 0) { sideT = 0.5 + rand() * 0.9; side = rand() < 0.5 ? -1 : 1; }
      clickT -= dt; lastUse -= dt;
      const gd = goal ? Math.hypot(goal.x - p.x, goal.z - p.z) : 0;
      let wx = 0, wz = 0, going = false;

      // a camper holds only for a fight it can shoot at; a sleeper or a lost one would hold it for ever
      if (target && (!P.camp || (target.awake && target.canSee))) {
        const e = target, d = Math.hypot(e.x - p.x, e.z - p.z);
        const want = weapon(d, e);
        if (A.cur !== want && !A.next && A.reloadT < 0) A.select(want);
        const headUp = P.head && d < 25 && rand() < 1 && (e.type === 'goon' || e.type === 'enforcer') && P.head > 0.4;
        const ty = e.type === 'leech' ? e.y + 0.25 : e.type === 'shellback' && e.shield > 0 ? e.y + 1.55 : headUp ? e.eyeY : e.y + e.h * 0.62;
        const off = aim(e.x, ty, e.z, dt, true);
        const close = e.state === 'dazed' && P.kick;
        if (close) { if (d < 3 && clickT <= 0) { inp.kick = true; clickT = 0.3; } }
        else if (P.kick && d < 2 && clickT <= 0) { inp.kick = true; clickT = 0.45; }
        const tol = Math.atan2(e.r * 1.6 + 0.05, d) + 0.01;
        const rocketSafe = A.cur !== 'launcher' || d > 6;
        if (off < tol && rocketSafe && !A.next) {
          if (A.d.auto) inp.fire = true; else if (A.cool <= 0 && A.reloadT < 0 && A.mag[A.cur] > 0) { inp.fire = true; inp.firePressed = true; }
          else if (A.d.perShell && A.mag[A.cur] > 0 && A.cool <= 0) { inp.fire = true; inp.firePressed = true; }
        }
        if (A.mag[A.cur] === 0 && A.reloadT < 0 && A.res[A.d.ammo] > 0) inp.reload = true;
        if (d > 16 && A.cur !== 'shotgun') inp.aim = true;
        if (A.nades > 0 && P.head && d > 7 && d < 18 && clickT <= 0) { let n = 0; for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - e.x, o.z - e.z) < 3) n++; if (n >= 3 && rand() < 0.03) { inp.nadeDown = true; } }
        // where to stand
        const near = (A.cur === 'shotgun' ? 5 : 11) * P.range, dx = (e.x - p.x) / (d || 1), dz = (e.z - p.z) / (d || 1);
        const low = p.hp < 40;
        if (!P.camp) {
          const inout = close ? 1 : d < Math.min(4, near * 0.6) || (low && d < 14) ? -1 : d > near + 3 ? 1 : 0;
          wx = dx * inout - dz * side * P.strafe; wz = dz * inout + dx * side * P.strafe;
          if (P.cover && (low || A.reloadT >= 0 || p.suppress > 0.5) && !p.cover && p.near && p.near.t < 1.1) inp.cover = true;
          if (p.cover) { if (A.reloadT < 0 && !low) inp.aim = true; if (p.cover && (close || (!p.peekKind && clickT <= 0))) { inp.cover = true; clickT = 0.5; } if (p.cover) { wx = wz = 0; reloadHold += dt; if (reloadHold > 4) { inp.cover = true; reloadHold = 0; wx = -dz * side; wz = dx * side; } } } else reloadHold = 0;
        }
        going = Math.hypot(wx, wz) > 0.1;
      } else {
        // nobody in view
        if (A.mag[A.cur] < A.d.mag * 0.6 && A.reloadT < 0 && A.res[A.d.ammo] > 0) inp.reload = true;
        if (p.cover) inp.cover = true;
        // turn to whatever just hit, or to where someone was last seen
        let from = null;
        if (p.dirs.length) from = p.dirs[p.dirs.length - 1];
        else { let bt = 2.5; for (const [e, k] of known) { const age = G.time - k.last; if (e.awake && age < bt) { bt = age; from = k; } } }
        let gx = goal ? goal.x : p.x, gz = goal ? goal.z : p.z, gy = goal ? goal.y : undefined, detour = null;
        if (P.loot && !from) {
          detour = loot();
          if (detour) { const n = (wantT.get(detour) || 0) + dt; wantT.set(detour, n); if (n > 9) skipped.add(detour); gx = detour.x; gz = detour.z; gy = detour.y; }
        }
        if (!goal || goal.hunt !== hunting) hunting = null;
        const arrived = !detour && goal && (hunting || gd < (goal.near || 0.7) && (goal.y === undefined || Math.abs(goal.y - p.y) < 1.2));
        if (from && (arrived || p.dirs.length)) aim(from.x, p.camY, from.z, dt, false);
        if (goal && (!arrived || goal.hunt)) {
          if (arrived && goal.hunt) { // go and find whoever is left
            let b = null, bd = 1e9; for (const e of G.enemies) if (!e.dead && (e.group === goal.hunt || e.awake)) { const d = flat(e, p) + (e.group === goal.hunt ? 0 : 50); if (d < bd) { bd = d; b = e; } }
            hunting = b ? goal.hunt : null; // see it through: the way up to a deck may start outside the fight's circle
            if (b) { gx = b.x; gz = b.z; gy = b.type === 'drone' ? undefined : b.y; }
          }
          const q = route(gx, gz, gy);
          if (q && Math.hypot(q.x - p.x, q.z - p.z) > 0.25) {
            if (!(from && p.dirs.length)) aim(q.x, p.camY, q.z, dt, false);
            wx = q.x - p.x; wz = q.z - p.z; going = true;
            const facing = Math.abs(angDiff(yawTo(wx, wz), p.yaw));
            if (facing > 1.1 && !p.dirs.length) going = false; // turn first
          }
          if (path && path.none && detour) skipped.add(detour);
        } else if (arrived && !from) { p.yaw += dt * 0.9 * side; p.pitch *= 0.9; } // waiting: look about
        if (!going) { wx = wz = 0; }
      }

      // doors, fences and whatever else is in the way
      const u = p.useTarget;
      if (u && u.door && !u.door.open && !u.door.locked && !u.door.shut && lastUse <= 0 && going) { inp.use = true; lastUse = 0.6; }
      if (p.kickTarget && going && clickT <= 0 && !target) { inp.kick = true; clickT = 0.5; }
      for (const d of G.doors) if (d.locked && !d.shut && d.key && G.keys[d.key]) { d.locked = false; G.nav.refresh(d.x0 - 1, d.z0 - 1, d.x1 + 1, d.z1 + 1); }

      // not getting anywhere: jump, step aside, then forget the path
      if (going) {
        if (!mark || Math.hypot(p.x - mark.x, p.z - mark.z) > 0.6) { mark = { x: p.x, z: p.z }; stall = 0; } else stall += dt;
        if (stall > 1.2) { stall = 0; unstick = 0.5; path = null; blockedT++; side = -side; if (p.near && p.near.low) inp.jump = true; if (p.useTarget && p.useTarget.lift) inp.use = true; }
      } else stall = 0;
      move(inp, wx, wz);
      if (unstick > 0) { unstick -= dt; inp.fwd = true; inp.left = side < 0; inp.right = side > 0; if (unstick < 0.15) inp.jump = true; }
      dodge(inp);
      for (const q of G.projectiles) if (q.type === 'nade' && q.fuse < 1.6) { const dx = p.x - q.x, dz = p.z - q.z; if (Math.hypot(dx, dz) < 4.5) { move(inp, dx, dz); inp.sprint = true; inp.fire = false; } }
      // sprint over empty ground
      if (!target && going && !inp.back && !p.cover && gd > 6 && !p.dirs.length && P.turn > 4) inp.sprint = true;
      if (P.rush && Rush.v >= 100 && Rush.on <= 0 && target && target.awake) inp.rush = true;
      return inp;
    };

    return { input, persona: P, watch(dt) { if ((look -= dt) <= 0) { look = 0.1; eyes(); target = choose(); } }, reset() { known.clear(); target = null; path = null; skipped.clear(); wantT.clear(); chase = hunting = null; }, get target() { return target; }, seen: () => [...known].filter(([, k]) => k.vis).map(([e]) => e), get blocked() { return blockedT; } };
  };

  return { create, PERSONAS };
})();
