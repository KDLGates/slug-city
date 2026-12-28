// Map checks: docs/SPEC-MAPS.md, run on the level as built, so hand-coded and data maps are judged alike.
// Load after tools/dbg.js and tools/playtest.js.
//   MapCheck.stats(i)    what is in level i
//   MapCheck.check(i)    every static rule as {rule, ok, value, want}
//   MapCheck.report()    all shipped levels, one line each, plus the ramp rule
//   MapCheck.runs(rows)  outcome rules for bot runs: rows of {diff, win, mins, deaths, close}
window.MapCheck = (() => {
  // threat: what one of these asks of the player, a goon being 1. role: what kind of problem it is.
  const FOE = {
    goon: [1, 'shooter'], enforcer: [2, 'shooter'], marksman: [2, 'sniper'], bruiser: [4, 'tank'], shellback: [3.5, 'tank'], bellhop: [3, 'tank'], griller: [3.5, 'tank'],
    leech: [0.25, 'rusher'], kegger: [1.5, 'rusher'], masseur: [2, 'rusher'], peeper: [1.5, 'flanker'], drone: [1, 'flyer'], sudser: [1.5, 'lobber'],
  };
  const COVER = new Set(['crate', 'cratemetal', 'barrier', 'sandbags', 'lowwall', 'car', 'column', 'counter', 'dumpster', 'table', 'sofa', 'shelf', 'washers', 'dryers', 'lockers', 'boiler', 'tanker', 'piano', 'vending', 'slab', 'bed']);
  const TOYS = new Set(['propane', 'barrel', 'soapdrum', 'firebarrel', 'steamjet', 'tanker', 'glass', 'fence', 'grate', 'hydrant', 'vending', 'jukebox', 'arcade', 'valve', 'links']);
  // damage in one unit of ammunition, from the weapon that eats it
  const perRound = () => { const o = {}; for (const w of Object.values(WEAPONS)) if (w.ammo) o[w.ammo] = w.dmg * (w.pellets || 1); return o; };
  const GIVES = { bullets: ['cal', 18], shells: ['shells', 8], drum: ['drum', 40], rockets: ['rockets', 2], fuel: ['fuel', 40] };

  const sectorOf = (x, z) => G.world.find(x, z);
  const stats = (i) => {
    T.level(i);
    const W = G.world, placed = G.enemies.filter((e) => !e.T.boss).map((e) => ({ type: e.type, group: e.group }));
    const waves = Object.values(G.waves).flat().map(([type]) => ({ type })), squads = G.chains.flatMap((c) => c.stages.flatMap(([types]) => types.map((type) => ({ type }))));
    const all = [...placed, ...waves, ...squads], types = {}; for (const e of all) types[e.type] = (types[e.type] || 0) + 1;
    const hp = all.reduce((n, e) => n + ETYPE[e.type].hp + (ETYPE[e.type].shield || 0), 0), threat = all.reduce((n, e) => n + (FOE[e.type] || [1])[0], 0);
    const R = perRound(); let ammo = 0, heals = 0; for (const q of G.pickups) { const g = GIVES[q.type]; if (g) ammo += g[1] * (R[g[0]] || 0); if (/medkit|snack|soda|footlong/.test(q.type)) heals++; }
    const arenas = G.chains.map((c) => {
      const here = G.enemies.filter((e) => c.set.has(e.group)), secs = new Set(here.map((e) => e.sec));
      const area = [...secs].reduce((n, s) => n + Math.abs(World.area(s.loops[0])), 0);
      const props = W.props.filter((p) => secs.has(sectorOf(p.x, p.z)));
      const cover = props.filter((p) => p.solid && COVER.has(p.type)).length, toys = props.filter((p) => TOYS.has(p.type)).length;
      const roles = new Set([...here.map((e) => e.type), ...c.stages.flatMap((s) => s[0])].map((t) => (FOE[t] || [0, 'other'])[1]));
      const heights = new Set([...secs].map((s) => Math.round(s.f * 2))).size + (W.sectors.some((s) => !s.door && [...secs].some((a) => a !== s && a.walls.some((w) => w.nb === s) && Math.abs(s.f - a.f) > 0.9)) ? 1 : 0);
      return { id: c.id, area: Math.round(area), cover, per: cover ? Math.round(area / cover) : null, toys, doors: c.doors.length, squads: c.stages.length, roles: roles.size, heights };
    });
    return {
      level: G.level.id, enemies: all.length, placed: placed.length, reserve: waves.length + squads.length, hp: Math.round(hp), threat: Math.round(threat), types,
      arenas, secrets: G.level.sectors.filter((s) => s.secret).length, ammoRatio: +(ammo / hp).toFixed(2), threatPerHeal: heals ? Math.round(threat / heals) : null,
    };
  };

  const between = (v, lo, hi) => v !== null && v !== undefined && v >= lo && (hi === undefined || v <= hi);
  const rule = (out, id, what, value, lo, hi) => out.push({ rule: id, what, ok: between(value, lo, hi), value, want: hi === undefined ? '>= ' + lo : lo + '..' + hi });
  // types met in the levels before this one, so "new" means new to the player
  const before = (i) => { const seen = new Set(); for (let k = 0; k < i; k++) for (const t of Object.keys(stats(k).types)) seen.add(t); return seen; };
  // limits for a full level and for a small test section
  const SIZE = { level: { F1: [3, 5], E1: [1, 4], E2: [60, 150], S3: [2, 5], B1: [8, 16] }, section: { F1: [2, 3], E1: [0, 3], E2: [20, 60], S3: [1, 3], B1: [5, 9] } };
  const threatOf = (types) => types.reduce((n, t) => n + (FOE[t] || [1])[0], 0);
  const inRect = (r, x, z) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3];
  // rules that need the map's own account of itself: kit maps only
  const beatRules = (out, L, Z) => {
    const m = L.spec, B = m.beats, typesIn = (b) => [...(b.foes || []).map((f) => f[0]), ...(b.squads || []).flatMap((s) => s[0])];
    const rects = MapKit.sectorsOf(m), over = [];
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const a = rects[i].rect, b = rects[j].rect; if (Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0.01 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0.01) over.push(rects[i].id + '+' + rects[j].id); }
    rule(out, 'L1', 'overlapping rooms ' + over.join(' '), over.length, 0, 0);
    const things = [...(m.props || []).map((p) => [p.type, ...p.at]), ...m.pickups, ...B.flatMap((b) => b.foes || []).map((f) => f.slice(0, 3))];
    const lost = things.filter(([, x, z]) => !rects.some((s) => inRect(s.rect, x, z)));
    rule(out, 'L2', 'things outside the map ' + lost.map(String).join(' '), lost.length, 0, 0);
    rule(out, 'N1', 'letters in the name', m.name.length, 1, 18);
    rule(out, 'B1', 'beats', B.length, ...Z.B1);
    rule(out, 'P1', 'arenas back to back', B.filter((b, i) => i && b.kind === 'arena' && B[i - 1].kind === 'arena').length, 0, 0);
    rule(out, 'P2', 'enemies in the first beat', typesIn(B[0]).length, 0, 0);
    const asks = B.filter((b) => b.kind === 'arena').map((b) => threatOf(typesIn(b)));
    rule(out, 'P3', 'arenas asking less than the one before (' + asks.join(' -> ') + ')', asks.filter((v, i) => i && v < asks[i - 1]).length, 0, 0);
    const bare = B.filter((b) => { if (b.kind !== 'explore' || b.say) return false; const r = m.rooms.find((q) => q.id === b.room); return !r.secret && !m.pickups.some(([, x, z]) => inRect(r.rect, x, z)) && !(m.props || []).some((p) => TOYS.has(p.type) && inRect(r.rect, ...p.at)); });
    rule(out, 'P4', 'quiet beats with nothing to find', bare.length, 0, 0);
    rule(out, 'K1', 'locked doors with no key in the map', m.links.filter((l) => l.type === 'locked' && !m.pickups.some(([t]) => t === 'key' + l.key)).length, 0, 0);
    const met = new Set(), thrown = [];
    for (const b of B) { const n = {}; for (const t of typesIn(b)) n[t] = (n[t] || 0) + 1; for (const t in n) if (!met.has(t)) { met.add(t); if (n[t] * (FOE[t] || [1])[0] > 4) thrown.push(t + ' x' + n[t]); } }
    rule(out, 'E3', 'types met first in too big a group ' + thrown.join(' '), thrown.length, 0, 0);
    rule(out, 'F4', 'arenas with other than 2-4 squads of 2-6', B.filter((b) => b.kind === 'arena' && (b.squads.length < 2 || b.squads.length > 4 || b.squads.some((s) => s[0].length < 2 || s[0].length > 6))).length, 0, 0);
  };
  const check = (i) => {
    const L = LEVELS[i], Z = SIZE[L.size || 'level'], out = [];
    // new means not met in the shipped levels before this one; a kit map comes after all four
    const seen = before(L.spec ? 4 : i), s = stats(i), ar = s.arenas;
    if (L.spec) beatRules(out, L, Z);
    // the built map itself: needs tools/dbg.js and tools/playtest.js loaded
    if (L.spec && window.T && window.PT) {
      const a = T.audit(i), bad = [...a.overlap, ...a.voids, ...a.stuck, ...a.unlinked, ...a.spawns].map(String);
      rule(out, 'L3', 'faults in the built map ' + bad.join(' '), bad.length, 0, 0);
      const r = PT.map(i), cut = [...r.unreachable, ...Object.keys(r.walkableButCutOff), ...r.pickupsOutOfReach, ...r.offWall].map(String);
      rule(out, 'L4', 'places or pickups that cannot be reached, or fittings off the wall ' + cut.join(' '), cut.length, 0, 0);
    }
    rule(out, 'F1', 'set-piece fights', ar.length, ...Z.F1);
    rule(out, 'F2', 'fewest reinforcement doors', Math.min(...ar.map((a) => a.doors)), 2);
    rule(out, 'F3', 'fights with too few roles', ar.filter((a, k) => a.roles < (k ? 3 : 2)).length, 0, 0);
    rule(out, 'G1', 'most floor (m2) per cover piece in a fight', Math.max(...ar.map((a) => a.per ?? 999)), 1, 45);
    rule(out, 'G2', 'fights with a toy or hazard in reach', ar.filter((a) => a.toys).length, ar.length);
    rule(out, 'G3', 'fights with a second height', ar.filter((a) => a.heights > 1).length, 1);
    rule(out, 'E1', 'enemy types new to the player', Object.keys(s.types).filter((t) => !seen.has(t)).length, ...(!L.spec && i === 0 ? [4, 8] : Z.E1));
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
  return { FOE, stats, check, report, runs };
})();
