// Map checks: docs/SPEC-MAPS.md, run on the level as built, so hand-coded and data maps are judged alike.
// Load after tools/dbg.js and tools/playtest.js.
//   MapCheck.stats(i)    what is in level i
//   MapCheck.check(i)    every static rule as {rule, ok, value, want}
//   MapCheck.report()    all shipped levels, one line each, plus the ramp rule
//   MapCheck.runs(rows)  outcome rules for bot runs: rows of {diff, win, mins, deaths, close}
//   MapCheck.plan(i)     draws level i from above, with what each spot in a fight can see; planOff() removes it
//   MapCheck.curve(i)    kit maps: one line per beat, the pacing and what the player has to hand
window.MapCheck = (() => {
  // threat: what one of these asks of the player, a goon being 1. role: what kind of problem it is.
  const FOE = {
    goon: [1, 'shooter'], enforcer: [2, 'shooter'], marksman: [2, 'sniper'], bruiser: [4, 'tank'], shellback: [3.5, 'tank'], bellhop: [3, 'tank'], griller: [3.5, 'tank'],
    leech: [0.25, 'rusher'], kegger: [1.5, 'rusher'], masseur: [2, 'rusher'], peeper: [1.5, 'flanker'], drone: [1, 'flyer'], sudser: [1.5, 'lobber'],
    boss: [12, 'boss'], richard: [12, 'boss'],
  };
  // a prop of a map's own (js/art) says what it is with `p.shelter = true` (cover) or `p.toy = true`
  const COVER = new Set(['bigdryer', 'crate', 'cratemetal', 'barrier', 'sandbags', 'lowwall', 'car', 'column', 'counter', 'dumpster', 'table', 'sofa', 'shelf', 'washers', 'dryers', 'lockers', 'boiler', 'tanker', 'piano', 'vending', 'slab', 'bed']);
  const TOYS = new Set(['propane', 'barrel', 'soapdrum', 'firebarrel', 'steamjet', 'tanker', 'glass', 'fence', 'grate', 'hydrant', 'vending', 'jukebox', 'arcade', 'valve', 'links']);
  const built = (p) => (p.at ? G.world.props.find((q) => q.type === p.type && q.x === p.at[0] && q.z === p.at[1]) || {} : p), isCover = (p) => COVER.has(p.type) || !!built(p).shelter, isToy = (p) => TOYS.has(p.type) || !!built(p).toy;
  // damage in one unit of ammunition, from the weapon that eats it
  const perRound = () => { const o = {}; for (const w of Object.values(WEAPONS)) if (w.ammo) o[w.ammo] = w.dmg * (w.pellets || 1); return o; };
  const GIVES = { bullets: ['cal', 18], shells: ['shells', 8], drum: ['drum', 40], rockets: ['rockets', 2], fuel: ['fuel', 40] };

  const sectorOf = (x, z) => G.world.find(x, z);
  const within = (e, secs) => secs.has(sectorOf(e.x, e.z));
  const kitTypes = (b) => [...(b.foes || []).map((f) => f[0]), ...(b.squads || []).flatMap((q) => q[0]), ...(b.waves || []).flatMap((w) => w.foes.map((f) => f[0])), ...(b.boss ? [b.boss[0]] : []), ...(b.adds || []).flatMap((a) => a.map((f) => f[0]))];
  // floor spots of a fight, a metre and a half apart
  const cellsOf = (secs, step = 1.5) => {
    const out = [];
    for (const s of secs) {
      const xs = s.loops[0].map((p) => p[0]), zs = s.loops[0].map((p) => p[1]);
      for (let x = Math.min(...xs) + step / 2; x < Math.max(...xs); x += step) for (let z = Math.min(...zs) + step / 2; z < Math.max(...zs); z += step) if (sectorOf(x, z) === s && !s.drown && G.world.fits(x, z, G.world.fl(s, x, z), 0.35, 1.5)) out.push({ x, z, y: G.world.fl(s, x, z), sec: s });
    }
    return out;
  };
  const gap = (c, p) => Math.hypot(c.x - clamp(c.x, p.x0, p.x1), c.z - clamp(c.z, p.z0, p.z1));
  // what each spot can see: from standing eye height to a crouching head
  const sight = (cells) => {
    const seen = cells.map(() => 0);
    for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) { const a = cells[i], b = cells[j]; if (G.world.los(a.x, a.y + 1.6, a.z, b.x, b.y + 0.9, b.z, a.sec)) seen[i]++; if (G.world.los(b.x, b.y + 1.6, b.z, a.x, a.y + 0.9, a.z, b.sec)) seen[j]++; }
    return seen.map((n) => n / Math.max(1, cells.length - 1));
  };
  const ground = (secs) => {
    const W = G.world, area = [...secs].reduce((n, s) => n + Math.abs(World.area(s.loops[0])), 0);
    const props = W.props.filter((p) => within(p, secs)), hide = props.filter((p) => p.solid && isCover(p));
    const cells = cellsOf(secs), far = hide.length ? Math.max(0, ...cells.map((c) => Math.min(...hide.map((p) => gap(c, p))))) : 999, see = sight(cells);
    const heights = new Set([...secs].map((s) => Math.round(s.f * 2))).size + (W.sectors.some((s) => !s.door && [...secs].some((a) => a !== s && a.walls.some((w) => w.nb === s) && Math.abs(s.f - a.f) > 0.9)) ? 1 : 0);
    return { area: Math.round(area), cover: hide.length, per: hide.length ? Math.round(area / hide.length) : null, toys: props.filter((p) => isToy(p)).length, far: +far.toFixed(1), see: Math.round((100 * see.reduce((n, v) => n + v, 0)) / Math.max(1, see.length)), heights, cells, seen: see };
  };
  // the fights of a level: a kit map says which beats they are, a shipped one has only its chains
  const fightsOf = () => {
    const W = G.world, m = G.level.spec;
    if (m) return m.beats.filter((b) => MapKit.FIGHT.includes(b.kind)).map((b) => ({ id: b.id, secs: new Set(W.sectors.filter((s) => s.id === b.room || s.in === b.room || s.of === b.room)), doors: (b.doors || []).length, squads: (b.squads || b.waves || b.adds || []).length, types: kitTypes(b) }));
    return G.chains.map((c) => { const here = G.enemies.filter((e) => c.set.has(e.group)); return { id: c.id, secs: new Set(here.map((e) => e.sec)), doors: c.doors.length, squads: c.stages.length, types: [...here.map((e) => e.type), ...c.stages.flatMap((q) => q[0])] }; });
  };
  const stats = (i) => {
    T.level(i);
    const m = G.level.spec, placed = G.enemies.map((e) => ({ type: e.type }));
    const waves = Object.values(G.waves).flat().map(([type]) => ({ type })), squads = G.chains.flatMap((c) => c.stages.flatMap(([types]) => types.map((type) => ({ type }))));
    const holds = m ? m.beats.flatMap((b) => (b.waves || []).flatMap((w) => w.foes.map(([type]) => ({ type })))) : [];
    const all = [...placed, ...waves, ...squads, ...holds].filter((e) => m || !ETYPE[e.type].boss), types = {}; for (const e of all) types[e.type] = (types[e.type] || 0) + 1;
    const hp = all.reduce((n, e) => n + ETYPE[e.type].hp + (ETYPE[e.type].shield || 0), 0), threat = all.reduce((n, e) => n + (FOE[e.type] || [1])[0], 0);
    const R = perRound(); let ammo = 0, heals = 0; for (const q of G.pickups) { const g = GIVES[q.type]; if (g) ammo += g[1] * (R[g[0]] || 0); if (/medkit|snack|soda|footlong/.test(q.type)) heals++; }
    const fights = fightsOf().map((f) => { const roles = new Set(f.types.map((t) => (FOE[t] || [0, 'other'])[1])); return { id: f.id, doors: f.doors, squads: f.squads, roles: roles.size, threat: threatOf(f.types), ...ground(f.secs) }; });
    return {
      level: G.level.id, enemies: all.length, placed: placed.length, reserve: all.length - placed.length, hp: Math.round(hp), threat: Math.round(threat), types,
      fights, secrets: G.level.sectors.filter((s) => s.secret).length, ammoRatio: +(ammo / hp).toFixed(2), threatPerHeal: heals ? Math.round(threat / heals) : null,
    };
  };

  const between = (v, lo, hi) => v !== null && v !== undefined && v >= lo && (hi === undefined || v <= hi);
  const rule = (out, id, what, value, lo, hi) => out.push({ rule: id, what, ok: between(value, lo, hi), value, want: hi === undefined ? '>= ' + lo : lo + '..' + hi });
  // types met in the levels before this one, so "new" means new to the player
  const before = (i) => { const seen = new Set(); for (let k = 0; k < i; k++) for (const t of Object.keys(stats(k).types)) seen.add(t); return seen; };
  // limits for a full level and for a small test section
  const SIZE = { level: { F1: [3, 5], E1: [1, 4], E2: [60, 150], S3: [2, 5], B1: [8, 16] }, section: { F1: [2, 3], E1: [0, 3], E2: [20, 60], S3: [1, 3], B1: [5, 9] } };
  const threatOf = (types) => types.reduce((n, t) => n + (FOE[t] || [1])[0], 0);
  const inRoom = (s, x, z) => {
    if (s.rect) return x >= s.rect[0] && x <= s.rect[2] && z >= s.rect[1] && z <= s.rect[3];
    let in_ = false; for (let i = 0, j = s.poly.length - 1; i < s.poly.length; j = i++) { const [ax, az] = s.poly[i], [bx, bz] = s.poly[j]; if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) in_ = !in_; }
    return in_;
  };
  // rules that need the map's own account of itself: kit maps only
  const beatRules = (out, L, Z) => {
    const m = L.spec, B = m.beats, typesIn = kitTypes, fight = (b) => MapKit.FIGHT.includes(b.kind);
    const faults = MapKit.validate(m); rule(out, 'V1', 'authoring faults ' + faults.join('; '), faults.length, 0, 0);
    const rects = MapKit.sectorsOf(m), over = [], byId = new Map(rects.map((r) => [r.id, r])), inside = (p, q) => { for (let r = p; r && r.in; r = byId.get(r.in)) if (r.in === q.id) return true; return false; };
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const p = rects[i], q = rects[j], a = p.rect, b = q.rect; if (a && b && !inside(p, q) && !inside(q, p) && Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0.01 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0.01) over.push(rects[i].id + '+' + rects[j].id); }
    rule(out, 'L1', 'overlapping rooms ' + over.join(' '), over.length, 0, 0);
    const things = [...(m.props || []).map((p) => [p.type, ...p.at]), ...m.pickups, ...B.flatMap((b) => b.foes || []).map((f) => f.slice(0, 3))];
    const lost = things.filter(([, x, z]) => !rects.some((s) => inRoom(s, x, z)));
    rule(out, 'L2', 'things outside the map ' + lost.map(String).join(' '), lost.length, 0, 0);
    // the way through turns: a string of rooms in one direction is a corridor however it is dressed
    const way = [m.start, ...B.map((b) => b.at)], headings = [];
    for (let i = 1; i < way.length; i++) { const dx = way[i][0] - way[i - 1][0], dz = way[i][1] - way[i - 1][1]; if (Math.hypot(dx, dz) >= 6) headings.push(Math.atan2(dz, dx)); }
    let turns = 0, held = headings[0];
    for (const h of headings) if (Math.abs(Math.atan2(Math.sin(h - held), Math.cos(h - held))) >= Math.PI / 3) { turns++; held = h; }
    rule(out, 'G6', 'turns in the way through', turns, L.size === 'section' ? 2 : 4);
    rule(out, 'N1', 'letters in the name', m.name.length, 1, 18);
    rule(out, 'B1', 'beats', B.length, ...Z.B1);
    rule(out, 'P1', 'fights back to back', B.filter((b, i) => i && fight(b) && fight(B[i - 1])).length, 0, 0);
    rule(out, 'P2', 'enemies in the first beat', typesIn(B[0]).length, 0, 0);
    const asks = B.filter(fight).map((b) => threatOf(typesIn(b)));
    rule(out, 'P3', 'fights asking less than the one before (' + asks.join(' -> ') + ')', asks.filter((v, i) => i && v < asks[i - 1]).length, 0, 0);
    const bare = B.filter((b) => { if (b.kind !== 'explore' || b.say) return false; const r = m.rooms.find((q) => q.id === b.room); if (!r) return !b.talk; return !r.secret && !b.talk && !m.pickups.some(([, x, z]) => inRoom(r, x, z)) && !(m.props || []).some((p) => isToy(p) && inRoom(r, ...p.at)); });
    rule(out, 'P4', 'quiet beats with nothing to find', bare.length, 0, 0);
    const met = new Set(), thrown = [];
    for (const b of B) { const n = {}; for (const t of typesIn(b)) if ((FOE[t] || [0, ''])[1] !== 'boss') n[t] = (n[t] || 0) + 1; for (const t in n) if (!met.has(t)) { met.add(t); if (n[t] * (FOE[t] || [1])[0] > 4) thrown.push(t + ' x' + n[t]); } }
    rule(out, 'E3', 'types met first in too big a group ' + thrown.join(' '), thrown.length, 0, 0);
    rule(out, 'F4', 'arenas with other than 2-4 squads of 2-6', B.filter((b) => b.kind === 'arena' && (b.squads.length < 2 || b.squads.length > 4 || b.squads.some((s) => s[0].length < 2 || s[0].length > 6))).length, 0, 0);
    const holds = B.filter((b) => b.kind === 'holdout');
    rule(out, 'H1', 'holdouts outside 20-60 s or with one wave', holds.filter((b) => b.secs < 20 || b.secs > 60 || b.waves.length < 2).length, 0, 0);
    const bare2 = B.filter((b) => { if (b.kind !== 'boss') return false; const r = m.rooms.find((q) => q.id === b.room); return (m.props || []).filter((p) => isCover(p) && inRoom(r, ...p.at)).length < 4 || m.pickups.filter(([, x, z]) => inRoom(r, x, z)).length < 3; });
    rule(out, 'H2', 'boss rooms short of cover or supplies', bare2.length, 0, 0);
    // every wave has a warning: its own line, a line beside it, or the player's own hand on the switch
    const quiet = [];
    for (const b of B) { for (const q of b.squads || []) if (!q[1]) quiet.push(b.id); for (const w of b.waves || []) if (!w.line) quiet.push(b.id); }
    for (const t of m.triggers || []) for (const a of t.do) if (a.wave && !m.waves[a.wave].line && !t.do.some((q) => q.say || q.talk)) quiet.push(a.wave);
    // a fight cannot be walked out of onward: every way on is shut for its duration, needs the story to open it, or is only a secret
    const M = L.spec, box = (r) => r.rect || [Math.min(...r.poly.map((p) => p[0])), Math.min(...r.poly.map((p) => p[1])), Math.max(...r.poly.map((p) => p[0])), Math.max(...r.poly.map((p) => p[1]))];
    const touch = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) >= 0 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) >= 0 && Math.min(a[2], b[2]) - Math.max(a[0], b[0]) + Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0;
    const leaks = [];
    M.beats.forEach((b, n) => {
      if (!['arena', 'holdout', 'boss'].includes(b.kind) || !b.room) return;
      const part = (r, id) => r.id === id || (id && r.of === id), here = M.rooms.filter((r) => part(r, b.room)), prev = M.rooms.filter((r) => part(r, M.beats[n - 1]?.room)); // of: a room made of parts
      for (const l of M.links) {
        if (!here.some((r) => touch(box(r), l.rect)) || prev.some((r) => touch(box(r), l.rect))) continue;
        if (M.rooms.filter((r) => touch(box(r), l.rect)).every((r) => part(r, b.room))) continue; // from one part of the fight's room to another
        // a sill too high to jump to is a view, not a way; a scripted wall is one only the story opens
        const high = l.type === 'window' && here.every((r) => (l.f || 0) - (r.f || 0) >= 1.8), story = l.scripted && /break/.test(l.type);
        const shut = high || l.type === 'barred' || story || (b.seal || []).includes(l.id) || l.type === 'staff' || l.type === 'hidden' || (l.type === 'locked' && !l.key);
        if (!shut && !M.rooms.some((r) => r.secret && touch(box(r), l.rect))) leaks.push(b.id + ':' + l.id);
      }
    });
    rule(out, 'F5', 'ways onward left open during a fight ' + leaks.join(' '), leaks.length, 0, 0);
    rule(out, 'W1', 'waves with no warning ' + quiet.join(' '), quiet.length, 0, 0);
    rule(out, 'W3', 'secrets with no tell', m.rooms.filter((r) => r.secret && !r.tell).length, 0, 0);
    // what the player has found by each fight, against what has been put in front of them
    const R = perRound(); let ammo = 0, hp = 0, low = 99;
    const found = (list) => { for (const t of list) { const g = GIVES[t]; if (g) ammo += g[1] * (R[g[0]] || 0); } };
    for (const b of B) {
      for (const r of m.rooms) if (b.room && (r.id === b.room || r.of === b.room)) found(m.pickups.filter(([, x, z]) => inRoom(r, x, z)).map(([t]) => t));
      hp += typesIn(b).reduce((n, t) => n + ETYPE[t].hp + (ETYPE[t].shield || 0), 0);
      if (fight(b) && hp) low = Math.min(low, ammo / hp);
      found(b.reward || []);
    }
    rule(out, 'S4', 'least ammunition found / enemy health at a fight', +low.toFixed(2), 0.6);
  };
  // walk the built map from the start, through every opening that can be opened by then
  const walk = (skip) => {
    const W = G.world, from = W.find(G.player.x, G.player.z), seen = new Set(), keys = new Set();
    const doorOf = new Map((G.doors || []).map((d) => [d.sec, d]));
    for (let again = true; again;) {
      again = false; seen.clear(); const todo = [from, ...(G.level.spec ? MapKit.warps(G.level.spec).map(([x, z]) => W.find(x, z)) : [])];
      while (todo.length) {
        const s = todo.pop(); if (seen.has(s)) continue; seen.add(s);
        for (const q of G.pickups) if (/^key/.test(q.type) && q.sec === s && !keys.has(q.type.slice(3))) { keys.add(q.type.slice(3)); again = true; }
        for (const w of s.walls) { const n = w.nb, d = n && doorOf.get(n); if (n && !seen.has(n) && !(d && d.locked && d.key && !keys.has(d.key)) && !(skip && skip(n))) todo.push(n); }
      }
    }
    return { seen, keys };
  };
  const walkRules = (out, m) => {
    T.level(G.levelI);
    const locked = m.links.filter((l) => l.type === 'locked' && l.key), open = walk();
    rule(out, 'K1', 'locked doors whose key cannot be had first', locked.filter((l) => !open.keys.has(l.key)).length, 0, 0);
    const dry = walk((s) => s.hurt || s.drown).seen, wet = m.beats.filter((b) => b.room && !dry.has(G.world.byId[b.room])).map((b) => b.id);
    rule(out, 'W2', 'beats that cannot be reached without a hazard floor ' + wet.join(' '), wet.length, 0, 0);
  };

  // Everything is drawn, seen through a doorway or not, so a wall too low to hide the next building shows that building's back
  // standing in empty space. From where the player can stand under the sky, level or looking up: which walls do that, and from
  // how many places. A sector with `outside: true` is meant to be looked at from outside (a boat).
  // things that hang on a wall and do not: nothing solid within a hand's width of their back
  const WALLED = new Set(['valve', 'switch', 'button', 'neon', 'poster', 'protection']);
  const adrift = (W) => W.props.filter((p) => WALLED.has(p.type)).filter((p) => {
    const y = p.y + p.h / 2, gap = (d) => { const x = p.x - p.fx * (p.hd + d), z = p.z - p.fz * (p.hd + d), s = W.find(x, z); return s && s.id !== undefined && y > W.fl(s, x, z) && y < (s.sky ? 99 : s.c) && !W.props.some((q) => q !== p && q.solid && x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && y > q.y0 && y < q.y1); };
    return gap(0.08);
  }).map((p) => p.type + ' at ' + [p.x, p.z]);
  const behind = (W) => {
    const backs = [], out = new Map();
    for (const s of W.sectors) if (!s.outside) for (const w of s.walls) { const c = w.top || s.c; if (!w.nb) backs.push([w, s.f, c, s]); else if (w.nb.c < c && !(w.nb.sky && s.sky)) backs.push([w, w.nb.c, c, s]); }
    for (const s of W.sectors) {
      if (!s.sky || s.hurt || s.drown) continue;
      const xs = s.loops[0].map((p) => p[0]), zs = s.loops[0].map((p) => p[1]);
      for (let x = Math.min(...xs) + 0.4; x < Math.max(...xs) - 0.3; x += 2) for (let z = Math.min(...zs) + 0.4; z < Math.max(...zs) - 0.3; z += 2) {
        if (!W.inside(s, x, z)) continue;
        const y = W.fl(s, x, z) + 1.65, saw = new Map();
        for (let a = 0; a < 40; a++) for (const up of [0, 0.1, 0.25, 0.5]) {
          const dx = Math.sin(a / 40 * TAU) * Math.cos(up), dz = Math.cos(a / 40 * TAU) * Math.cos(up), dy = Math.sin(up), h = W.ray(x, y, z, dx, dy, dz, 200, { sector: s, noProps: true });
          if (h.kind !== 'sky' || h.sector.outside) continue;
          for (const [w, y0, y1, b] of backs) {
            const dn = dx * w.nx + dz * w.nz; if (dn < 1e-6) continue;
            const t = ((w.ax - x) * w.nx + (w.az - z) * w.nz) / dn; if (t < h.t + 0.05) continue;
            const al = (x + dx * t - w.ax) * w.nz - (z + dz * t - w.az) * w.nx, yy = y + dy * t;
            if (al >= 0 && al <= w.len && yy >= y0 && yy <= y1) { const k = h.sector.id + ' shows ' + b.id; saw.set(k, (saw.get(k) || 0) + 1); break; }
          }
        }
        for (const [k, n] of saw) if (n > 2) out.set(k, (out.get(k) || 0) + 1); // a sliver at a corner is no matter
      }
    }
    return out;
  };

  // Every fight the story hangs on must be in the way. For each one, everything before it done and it not: how far can somebody
  // get who jumps from anything they can stand on? A beat with `needs` may be reached early: it will not start. A jump rises 1.1 m and a climb out of it 1.55 more.
  const skipped = (m) => {
    const W = G.world, REACH = 2.65, C = 0.5, holds = (b) => MapKit.FIGHT.includes(b.kind) || b.kind === 'task', found = [], was = W.sectors.map((s) => s.c), ups = new Map(G.lifts.map((l) => [l.sec, l]));
    const [x0, z0, x1, z1] = W.sectors.reduce((a, s) => s.loops[0].reduce((q, [x, z]) => [Math.min(q[0], x), Math.min(q[1], z), Math.max(q[2], x), Math.max(q[3], z)], a), [1e9, 1e9, -1e9, -1e9]);
    const nx = Math.ceil((x1 - x0) / C), nz = Math.ceil((z1 - z0) / C), cells = new Array(nx * nz), X = (k) => x0 + ((k % nx) + 0.5) * C, Zz = (k) => z0 + (((k / nx) | 0) + 0.5) * C;
    for (let k = 0; k < cells.length; k++) {
      const x = X(k), z = Zz(k), s = W.find(x, z); if (!s || s.drown) continue;
      const l = ups.get(s), f = W.fl(s, x, z), on = [l ? Math.min(l.sec.f, m.lifts.find((q) => q.id === s.id).from ?? f) : f];
      for (const p of W.props) if (p.solid && p.alive && x > p.x0 - 0.1 && x < p.x1 + 0.1 && z > p.z0 - 0.1 && z < p.z1 + 0.1) on.push(p.y1);
      cells[k] = { s, on: on.sort((a, b) => a - b), top: l ? m.lifts.find((q) => q.id === s.id).to : null };
    }
    const link = new Map(m.links.map((l) => [l.id, l])), freed = (b) => (b.then || []).flatMap((a) => [...['unlock', 'open', 'blow'].filter((v) => a[v]).map((v) => a[v]), ...(a.topple ? freed({ then: m.props.find((p) => p.id === a.topple).do }) : [])]);
    // what the story opens some other way than by finishing a beat is taken as open
    const falls = new Set(m.beats.flatMap((b) => (b.then || []).map((a) => a.topple))), other = [...(m.props || []).filter((p) => !p.id || !falls.has(p.id)), ...(m.triggers || []).filter((t) => !t.on.done)].flatMap((q) => freed({ then: q.do }));
    m.beats.forEach((b, i) => {
      if (!holds(b)) return;
      const done = m.beats.slice(0, i), free = new Set([...other, ...done.flatMap(freed), ...(m.triggers || []).filter((t) => t.on.done && [].concat(t.on.done).every((q) => done.some((d) => d.id === q))).flatMap((t) => freed({ then: t.do }))]), shut = new Set(b.seal || []), keys = new Set(), seen = new Map();
      const passable = (l) => l.type !== 'barred' && !shut.has(l.id) && (free.has(l.id) || (l.type === 'locked' ? !!l.key && keys.has(l.key) : l.type === 'staff' ? false : !(l.scripted)));
      const doors = () => { for (const s of W.sectors) { const l = link.get(s.id); if (s.openC !== undefined) s.c = l && passable(l) ? s.openC : s.f; else if (l && !passable(l)) s.c = s.f; } };
      const start = W.find(m.start[0], m.start[1]), k0 = Math.floor((m.start[1] - z0) / C) * nx + Math.floor((m.start[0] - x0) / C);
      for (let round = 0; round < 4; round++) {
        doors(); seen.clear(); const q = [[k0, W.fl(start, m.start[0], m.start[1])]]; seen.set(k0, q[0][1]);
        while (q.length) {
          const [k, y] = q.pop(); if (seen.get(k) > y) continue; const kx = k % nx, kz = (k / nx) | 0, x = X(k), z = Zz(k);
          for (let r = 1; r <= 7; r += r < 2 ? 1 : 2) for (let a = 0; a < 16; a++) {
            const ix = kx + Math.round(Math.sin(a / 16 * TAU) * r), iz = kz + Math.round(Math.cos(a / 16 * TAU) * r); if (ix < 0 || iz < 0 || ix >= nx || iz >= nz) continue;
            const j = iz * nx + ix, c = cells[j]; if (!c) continue;
            let to = null; for (const h of c.on) if (h <= y + REACH) to = h; if (to === null) continue; if (c.top !== null) to = Math.max(to, c.top); // it rides up
            if (seen.has(j) && seen.get(j) >= to) continue;
            const tx = X(j), tz = Zz(j), hh = Math.max(y, Math.min(to, y + REACH)) + 0.5, d = Math.hypot(tx - x, tz - z), h = W.ray(x, hh, z, (tx - x) / d, 0, (tz - z) / d, d, { sector: cells[k].s, noProps: true });
            if (h.kind === 'wall' || h.kind === 'sky' || h.kind === 'floor') continue;
            seen.set(j, to); q.push([j, to]);
          }
        }
        const n = keys.size; for (const [t, px, pz] of m.pickups) if (t.startsWith('key')) { const j = Math.floor((pz - z0) / C) * nx + Math.floor((px - x0) / C); if (seen.has(j)) keys.add(t.slice(3)); }
        if (keys.size === n) break;
      }
      const got = new Set([...seen.keys()].flatMap((k) => { const s = cells[k].s; return [s.id, s.in, s.of]; }));
      const late = m.beats.slice(i + 1).filter((a) => a.room && !a.needs && !(a.either && a.either === b.either) && a.kind !== 'exit' && a.room !== b.room && got.has(a.room) && !done.some((d) => d.room === a.room)).map((a) => a.id);
      if (late.length) found.push(late[0] + ' without ' + b.id);
    });
    W.sectors.forEach((s, i) => { s.c = was[i]; });
    return found;
  };

  const check = (i) => {
    const L = LEVELS[i], Z = SIZE[L.size || 'level'], out = [];
    // new means not met in the shipped levels before this one; a map that is not one of the four comes after them all
    const seen = before(Math.min(i, 4)), s = stats(i), ar = s.fights;
    if (L.spec) beatRules(out, L, Z);
    // the built map itself: needs tools/dbg.js and tools/playtest.js loaded
    if (L.spec && window.T && window.PT) {
      const a = T.audit(i), bad = [...a.overlap, ...a.voids, ...a.stuck, ...a.unlinked, ...a.spawns].map(String);
      rule(out, 'L3', 'faults in the built map ' + bad.join(' '), bad.length, 0, 0);
      const r = PT.map(i), lifted = new Set(G.lifts.flatMap((l) => l.sec.walls.map((w) => w.nb && w.nb.id))); // ground a lift serves: the player's alone, by design
      // a window sill too high to jump to is a view (F5): nobody is meant to stand in it
      const ports = new Set(L.spec.links.filter((l) => l.type === 'barred' || l.type === 'window' && L.spec.rooms.filter((q) => q.rect && q.rect[0] < l.rect[2] && q.rect[2] > l.rect[0] && q.rect[1] <= l.rect[3] && q.rect[3] >= l.rect[1]).every((q) => (l.f || 0) - (q.f || 0) >= 1.8)).map((l) => l.id));
      const cut = [...r.unreachable.filter((id) => !ports.has(id)), ...Object.keys(r.walkableButCutOff).filter((id) => !lifted.has(id) && !ports.has(id)), ...r.pickupsOutOfReach, ...r.offWall].map(String);
      rule(out, 'L4', 'places or pickups that cannot be reached, or fittings off the wall ' + cut.join(' '), cut.length, 0, 0);
      const back = [...behind(G.world)].map(([k, n]) => k + ' x' + n); rule(out, 'L5', 'low walls that show the back of the scenery ' + back.join(', '), back.length, 0, 0);
      { const by = adrift(G.world); rule(out, 'L6', 'taps, switches and signs hanging in the air ' + by.join(', '), by.length, 0, 0); }
      { const by = skipped(L.spec); rule(out, 'K2', 'fights that can be walked or climbed round ' + by.join(', '), by.length, 0, 0); }
      walkRules(out, L.spec);
    }
    rule(out, 'F1', 'fights', ar.length, ...Z.F1);
    rule(out, 'F2', 'fewest reinforcement doors', Math.min(...ar.map((a) => a.doors)), 2);
    rule(out, 'F3', 'fights with too few roles', ar.filter((a, k) => a.roles < (k ? 3 : 2)).length, 0, 0);
    rule(out, 'G4', 'furthest floor from cover in a fight (m)', Math.max(...ar.map((a) => a.far)), 0, 8);
    rule(out, 'G5', 'floor seen from the average spot in a fight (%)', Math.max(...ar.map((a) => a.see)), 0, 75);
    rule(out, 'G1', 'most floor (m2) per cover piece in a fight', Math.max(...ar.map((a) => a.per ?? 999)), 1, 45);
    rule(out, 'G2', 'fights with a toy or hazard in reach', ar.filter((a) => a.toys).length, ar.length);
    rule(out, 'G3', 'fights with a second height', ar.filter((a) => a.heights > 1).length, 1);
    rule(out, 'E1', 'enemy types new to the player', Object.keys(s.types).filter((t) => !seen.has(t)).length, ...(i === 0 ? [4, 8] : Z.E1));
    rule(out, 'E2', 'enemies in all', s.enemies, ...Z.E2);
    rule(out, 'S1', 'placed ammunition / enemy health', s.ammoRatio, 0.8);
    rule(out, 'S2', 'threat per healing item', s.threatPerHeal, 5, 30);
    rule(out, 'S3', 'secrets', s.secrets, ...Z.S3);
    return { stats: s, rules: out };
  };
  const report = () => {
    const rows = LEVELS.slice(0, 4).map((_, i) => check(i)), lines = rows.map((r) => r.stats.level + ' threat ' + r.stats.threat + ' hp ' + r.stats.hp + ' enemies ' + r.stats.enemies + ' | ' + (r.rules.filter((q) => !q.ok).map((q) => q.rule + ' ' + q.value + ' (want ' + q.want + ')').join(', ') || 'all rules met'));
    const t = rows.map((r) => +(r.stats.threat / r.stats.enemies).toFixed(2)); lines.push('R1 ramp (threat per enemy) ' + (t.every((v, i) => !i || v >= t[i - 1]) ? 'ok ' : 'FAIL ') + t.join(' -> '));
    return lines.join('\n');
  };

  // outcome rules, per difficulty, for a mid-skill bot (0.5), from several runs of one map
  const OUT = {
    level: [{ mins: [4, 9], deaths: [0, 1], close: [0, 4] }, { mins: [4.5, 10], deaths: [0, 2.5], close: [1, 6] }, { mins: [5, 12], deaths: [1, 5], close: [3, 12] }],
    section: [{ mins: [1, 5], deaths: [0, 0.5], close: [0, 3] }, { mins: [1, 5], deaths: [0, 1.5], close: [0, 5] }, { mins: [1.5, 6], deaths: [0, 3], close: [1, 9] }],
  };
  const runs = (rows, size = 'level') => {
    const out = [];
    for (const d of [0, 1, 2]) {
      const r = rows.filter((q) => q.diff === d); if (!r.length) continue; const avg = (k) => +(r.reduce((n, q) => n + q[k], 0) / r.length).toFixed(1);
      rule(out, 'O1', 'finished, d' + d, r.filter((q) => q.win).length, r.length);
      for (const k of ['mins', 'deaths', 'close']) rule(out, { mins: 'O2', deaths: 'O3', close: 'O4' }[k], k + ', d' + d + ', ' + r.length + ' runs', avg(k), ...OUT[size][d][k]);
    }
    return out;
  };
  // the map from above. Floor tint is height; in fights, red is how much of the fight a spot can see
  const plan = (i, o = {}) => {
    const s = stats(i), W = G.world, [bx0, bz0, bx1, bz1] = W.bounds, k = o.scale || Math.min(12, 1500 / (bx1 - bx0), 900 / (bz1 - bz0));
    planOff(); const c = document.createElement('canvas'), g = c.getContext('2d'); c.id = 'mapplan'; c.width = (bx1 - bx0) * k + 20; c.height = (bz1 - bz0) * k + 20;
    c.style.cssText = 'position:fixed;left:0;top:0;z-index:99;background:#111;max-width:100vw;max-height:100vh';
    const X = (x) => (x - bx0) * k + 10, Z = (z) => (z - bz0) * k + 10, box = (p, col) => { g.fillStyle = col; g.fillRect(X(p.x0), Z(p.z0), (p.x1 - p.x0) * k, (p.z1 - p.z0) * k); };
    const dot = (x, z, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(X(x), Z(z), r, 0, 7); g.fill(); };
    const text = (t, x, z, col = '#fff') => { g.fillStyle = col; g.font = 'bold 11px monospace'; g.textAlign = 'center'; g.fillText(t, X(x), Z(z)); };
    for (const q of W.sectors) {
      const l = q.loops[0], h = clamp(62 - q.f * 12, 20, 80) | 0;
      g.beginPath(); l.forEach(([x, z], n) => (n ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath();
      g.fillStyle = q.hurt || q.drown ? '#7a2630' : q.push ? '#6a5a20' : q.upT ? '#c9a24a' : 'hsl(220,12%,' + (90 - h) + '%)'; g.fill();
      g.strokeStyle = q.secret ? '#ffd24a' : '#000'; g.lineWidth = q.secret ? 2 : 1; g.stroke();
    }
    for (const f of s.fights) f.cells.forEach((q, n) => { g.fillStyle = 'rgba(255,60,40,' + (f.seen[n] * 0.55).toFixed(2) + ')'; g.fillRect(X(q.x) - k * 0.7, Z(q.z) - k * 0.7, k * 1.4, k * 1.4); });
    for (const p of W.props) if (p.alive && (p.solid && isCover(p) || isToy(p))) box(p, isToy(p) ? '#ff9a2a' : '#8fd0ff');
    for (const q of G.pickups) dot(q.x, q.z, 3, /key/.test(q.type) ? '#ffd24a' : '#4ade80');
    for (const e of G.enemies) { dot(e.x, e.z, 5, e.T.boss ? '#ff00c8' : '#ff3b30'); text(e.type.slice(0, 2), e.x, e.z - 0.6); }
    for (const c2 of G.chains) for (const d of c2.doors) { dot(d.x, d.z, 6, '#c084fc'); text('in', d.x, d.z - 0.8); }
    dot(G.player.x, G.player.z, 6, '#fff'); text('START', G.player.x, G.player.z - 0.9);
    if (G.level.spec) G.level.spec.beats.forEach((b, n) => text(n + 1 + ' ' + b.id + ' (' + b.kind + ')', b.at[0], b.at[1] + (n % 2 ? 2.8 : 1.4), '#ffe08a'));
    document.body.appendChild(c);
    return s.fights.map((f) => f.id + ': ' + f.area + ' m2, cover ' + f.cover + ', furthest floor from cover ' + f.far + ' m, average view ' + f.see + '%, threat ' + f.threat).join('\n');
  };
  const planOff = () => { const c = document.getElementById('mapplan'); if (c) c.remove(); };
  // the pacing curve of a kit map
  const curve = (i) => {
    const m = LEVELS[i].spec; let prev = m.start;
    return m.beats.map((b, n) => {
      const r = m.rooms.find((q) => q.id === b.room), here = r ? m.pickups.filter(([, x, z]) => inRoom(r, x, z)) : [], d = Math.round(Math.hypot(b.at[0] - prev[0], b.at[1] - prev[1])); prev = b.at;
      const t = threatOf(kitTypes(b));
      return String(n + 1).padStart(2) + ' ' + b.kind.padEnd(8) + ' ' + b.id.padEnd(10) + ' walk ' + String(d).padStart(3) + ' m  threat ' + String(Math.round(t)).padStart(3) + ' ' + '#'.repeat(Math.round(t / 3)) + (here.length ? '  finds ' + here.map((p) => p[0]).join(',') : '') + (b.reward ? '  reward ' + b.reward.join(',') : '');
    }).join('\n');
  };
  return { FOE, stats, check, report, runs, plan, planOff, curve };
})();
