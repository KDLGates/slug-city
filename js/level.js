'use strict';
// ================================================================
// What every level is made of: doors, seals, lifts, walls that break, the
// regulars and what they say. The levels themselves are in maps/.
// Coordinates are metres: +x east, +z south. ct: null means open sky.
// ================================================================
const NORTH = 0, SOUTH = Math.PI, WEST = Math.PI / 2, EAST = -Math.PI / 2;

const LEVELS = [];
const HINGED = ['doorclub', 'doorwood', 'doormetal', 'doorblue', 'br_door_cold'];
class Door {
  constructor(id, o = {}) {
    const s = G.world.byId[id]; Object.assign(this, { sec: s, closedC: s.f, openC: s.openC, open: false, v: 0, wait: 0, auto: 5, speed: 5, locked: false, ...o });
    const xs = s.loops[0].map((p) => p[0]), zs = s.loops[0].map((p) => p[1]); this.x0 = Math.min(...xs); this.x1 = Math.max(...xs); this.z0 = Math.min(...zs); this.z1 = Math.max(...zs); this.x = (this.x0 + this.x1) / 2; this.z = (this.z0 + this.z1) / 2;
    // Hinged doors (docs/SPEC-DOORS.md): t runs 0 shut to 1 open and the leaf follows it
    if (HINGED.includes(s.upT)) { this.t = 0; this.side = 0; s.swing = true; s.door = this; this.hang(); R.touchSector(s); }
    G.doors.push(this);
  }
  // One set of leaves flush with each face, so it reads as shut from both rooms
  hang() {
    const s = this.sec, T = Tex[s.upT], H = this.openC - this.closedC;
    const along = s.walls.some((w) => w.nb && Math.abs(w.nz) > 0.5); // true: you walk through it along z
    const lo = along ? this.x0 : this.z0, hi = along ? this.x1 : this.z1, width = hi - lo, n = s.upT === 'doorclub' || width > 2.2 ? 2 : 1, L = width / n - 0.04;
    this.along = along; this.leaves = [];
    for (let side = 0; side < 2; side++) {
      const face = along ? (side ? this.z1 - 0.04 : this.z0 + 0.04) : (side ? this.x1 - 0.04 : this.x0 + 0.04);
      const out = (side ? 1 : -1) * 0.3, room = G.world.find(along ? this.x : face + out, along ? face + out : this.z) || s;
      for (let k = 0; k < n; k++) {
        const u = (x) => clamp(s.upT === 'doorclub' ? (k ? 96 - (x / L) * 48 : (x / L) * 48) : (x / L) * T.w, 0.02, T.w - 0.02), b = new GeoB(room.idx);
        for (const z of [0.03, -0.03]) { const x0 = z > 0 ? 0 : L, x1 = L - x0; b.quad([x0, H, z], [x1, H, z], [x1, 0, z], [x0, 0, z], [0, 0, z > 0 ? 1 : -1], [u(x0), 0.02, u(x1), 0.02, u(x1), T.h - 0.02, u(x0), T.h - 0.02], s.upT); }
        b.quad([L, H, 0.03], [L, H, -0.03], [L, 0, -0.03], [L, 0, 0.03], [1, 0, 0], [1, 1, 3, 1, 3, T.h - 1, 1, T.h - 1], s.upT);
        const m = b.mesh(), h = k ? hi - 0.02 : lo + 0.02, dir = k ? -1 : 1, swing = side ? -1 : 1; // swing: away from this face, into the doorway
        m.position.set(along ? h : face, this.closedC, along ? face : h);
        const shut = along ? Math.atan2(0, dir) : Math.atan2(-dir, 0), wide = along ? Math.atan2(-swing, 0) : Math.atan2(0, swing);
        m.userData = { side, shut, turn: angDiff(wide, shut) };
        m.rotation.y = shut; R.scene.add(m); this.leaves.push(m);
      }
    }
  }
  pose() {
    const e = this.t * this.t * (3 - 2 * this.t);
    for (const m of this.leaves) { const d = m.userData, mine = d.side === this.side; m.visible = this.t === 0 || mine; m.rotation.y = d.shut + (mine ? d.turn * e : 0); }
  }
  dispose() { for (const m of this.leaves || []) { R.scene.remove(m); m.geometry.dispose(); } }
  // A leaf swings away from whoever is nearest when it starts to move
  pickSide() {
    let who = G.player, best = Math.hypot(who.x - this.x, who.z - this.z);
    for (const e of G.enemies) { const d = Math.hypot(e.x - this.x, e.z - this.z); if (!e.dead && d < best) { who = e; best = d; } }
    this.side = (this.along ? who.z > this.z : who.x > this.x) ? 1 : 0;
  }
  use(ai) {
    if (!ai && this.staff && !this.open && !closetDoor(G.player.sec) && !/^(back|bur|cabin)/.test(G.player.sec.id)) { Snd.play('locked', this); return G.say(pick(['STAFF ONLY. FOR NOW.', 'BOLTED FROM THE OTHER SIDE.', 'I KNOCKED. NOBODY EVER LETS ME IN.'])); }
    if (!ai) {
      if (this.from && G.player.sec.id === this.from) { Snd.play('locked', this); return G.say('JAMMED FROM THE OTHER SIDE.'); }
      if (this.latch && G.player.sec.id === this.latch) { this.locked = false; this.latch = null; Snd.play('click', this); G.navDirty(this.x0 - 1, this.z0 - 1, this.x1 + 1, this.z1 + 1); } // bolted on one side only: a short cut once you have been round
      if (this.locked && !this.shut) { if (this.key && G.keys[this.key]) { this.locked = false; Snd.play('key'); G.navDirty(this.x0 - 1, this.z0 - 1, this.x1 + 1, this.z1 + 1); } else { Snd.play('locked', this); return G.say(this.key ? 'NEED A ' + this.key.toUpperCase() + ' KEYCARD.' : this.msg || 'LOCKED.'); } }
    }
    if (this.locked || this.shut) { if (!ai && this.shut) { Snd.play('locked', this); G.say(this.why || 'THEY ARE HOLDING IT SHUT. FINISH THEM FIRST.'); } return; } if (this.open && !ai) { this.open = false; } else this.open = true; this.wait = this.auto; Snd.play('door', this);
  }
  // arena doors: slam shut behind you, and stay that way until the room is done
  seal(on) { if (this.shut === on) return; this.shut = on; if (on) { this.wasLocked = this.locked; this.locked = true; this.open = false; this.fast = true; Snd.play('crash', this); } else { this.locked = this.wasLocked; if (!this.locked) { this.open = true; this.wait = this.auto; Snd.play('door', this); } } G.navDirty(this.x0 - 1, this.z0 - 1, this.x1 + 1, this.z1 + 1); }
  kick() { if (this.locked || this.staff || this.open || this.hidden || (this.from && G.player.sec.id === this.from)) { Snd.play('clang', this); return; } this.open = true; this.wait = this.auto; this.fast = true; Snd.play('crash', this); G.noise(this.x, this.z, 14); for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - this.x, e.z - this.z) < 2) e.hurt(20, { dx: 0, dz: 0, src: 'player', stagger: true }); }
  // unlocked and opened by the story rather than by a key
  free() { this.locked = this.staff = false; this.open = true; this.wait = this.auto; G.navDirty(this.x0 - 1, this.z0 - 1, this.x1 + 1, this.z1 + 1); }
  occupied() { const m = 0.4, inb = (a) => a.x > this.x0 - m && a.x < this.x1 + m && a.z > this.z0 - m && a.z < this.z1 + m; return inb(G.player) || G.enemies.some((e) => !e.dead && inb(e)); }
  update(dt) {
    const s = this.sec, tgt = this.open ? this.openC : this.closedC, goal = this.open ? 1 : 0;
    if (this.open && this.auto && (s.swing ? this.t === 1 : s.c >= this.openC - 0.01)) { this.wait -= dt; if (this.wait <= 0) { if (this.occupied()) this.wait = 1; else { this.open = false; Snd.play('door', this, 0.7); } } }
    if (s.swing ? this.t === goal : Math.abs(s.c - tgt) < 1e-4) { this.fast = false; return; }
    if (!this.open && !this.shut && this.occupied()) { this.open = true; this.wait = 2; return; }
    if (this.shut && this.occupied()) crush(this);
    const v = this.speed * (this.fast ? 3.5 : 1) * dt;
    if (s.swing) { // the doorway counts as clear once the leaf is half way round
      if (this.t === 0) { this.pickSide(); R.clearDecals(this); }
      this.t = approach(this.t, goal, v / (this.openC - this.closedC)); s.c = this.t < 0.5 ? this.closedC : this.openC; this.pose();
    } else { s.c = approach(s.c, tgt, v); R.touchSector(s); }
    if (this.locked && (s.swing ? this.t === goal : Math.abs(s.c - tgt) < 1e-4)) G.navDirty(this.x0 - 1, this.z0 - 1, this.x1 + 1, this.z1 + 1);
  }
}
// The staff door of a closet: a room with no other way to walk out. null for any other room. Whoever is in one can
// leave it. A gap too high to step through does not count (Boilerworks has one up to its catwalk)
const closetDoor = (s) => { let found = null; for (const w of s.walls) if (w.nb) { const d = G.doors.find((q) => q.sec === w.nb); if (d && d.staff) found = d; else if (Math.abs(w.nb.f - s.f) <= STEP_H) return null; } return found; };
// Nobody gets caught halfway: enemies pop, you are shoved into the room
const crush = (g) => { const inb = (a, m) => a.x > g.x0 - m && a.x < g.x1 + m && a.z > g.z0 - m && a.z < g.z1 + m; for (const e of G.enemies) if (!e.dead && !e.T.boss && inb(e, 0.1)) e.hurt(9999, { blast: true, src: 'player', dx: 0, dz: 0 }); const p = G.player; if (g.push && inb(p, 0.35)) { p.x += g.push[0] * 0.12; p.z += g.push[1] * 0.12; p.sec = G.world.find(p.x, p.z, p.sec) || p.sec; p.leaveCover(); p.vault = null; } };
// An opening that can be closed off for a fight: a sector whose ceiling comes down as a wall.
// It starts open and drops in under half a second once `close` is called.
class Seal {
  constructor(id, o = {}) { const s = G.world.byId[id], l = s.loops[0], xs = l.map((p) => p[0]), zs = l.map((p) => p[1]); Object.assign(this, { sec: s, tex: 'membrane', on: false, ...o, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }); this.x = (this.x0 + this.x1) / 2; this.z = (this.z0 + this.z1) / 2; G.seals.push(this); }
  dirty() { G.navDirty(this.x0 - 1, this.z0 - 1, this.x1 + 1, this.z1 + 1); }
  close() { if (this.on) return; this.on = true; const s = this.sec; this.top = s.c; s.openC = s.c; s.upT = this.tex; this.moving = true; Snd.play('seal', this, 1.6); G.player.shake += 0.35; const inside = G.player.sec !== s; if (inside) G.checkpoint(s.id + '-in'); }
  open() { if (!this.on) return; this.on = false; this.moving = true; Snd.play('squish', this, 1.6); }
  update(dt) {
    if (!this.moving) return; const s = this.sec, t = this.on ? s.f : this.top; if (this.on) crush(this); s.c = approach(s.c, t, 11 * dt); R.touchSector(s);
    if (Math.random() < 0.5) FX.part({ tex: this.tex === 'membrane' ? 'fx_goo' : 'fx_dust', x: rnd(this.x0, this.x1), y: s.c, z: rnd(this.z0, this.z1), vy: -1, g: 8, life: 0.7, size: 0.3, sec: s });
    if (Math.abs(s.c - t) < 1e-4) { this.moving = false; this.dirty(); if (this.on) Snd.play('slam', this, 1.4); }
  }
}
class Lift {
  constructor(id, f1, speed = 1.7, delay = 0) { this.delay = delay; this.sec = G.world.byId[id]; this.f0 = this.sec.f; this.f1 = f1; this.up = false; this.speed = speed; G.lifts.push(this); }
  toggle(quiet) { this.up = !this.up; this.wait = this.up ? this.delay : 0; if (!quiet) Snd.play('lift', G.player); }
  update(dt) { if (this.wait > 0) { this.wait -= dt; return; } const s = this.sec, t = this.up ? this.f1 : this.f0; if (Math.abs(s.f - t) < 1e-4) { if (this.moving) { this.moving = false; const l = s.loops[0], xs = l.map((q) => q[0]), zs = l.map((q) => q[1]); G.navDirty(Math.min(...xs) - 1, Math.min(...zs) - 1, Math.max(...xs) + 1, Math.max(...zs) + 1); } return; } this.moving = true; s.f = approach(s.f, t, this.speed * dt); R.touchSector(s); }
}
class BreakWall {
  constructor(id, o = {}) { const s = G.world.byId[id]; Object.assign(this, { sec: s, broken: false, ...o }); const l = s.loops[0], xs = l.map((p) => p[0]), zs = l.map((p) => p[1]); this.x0 = Math.min(...xs); this.x1 = Math.max(...xs); this.z0 = Math.min(...zs); this.z1 = Math.max(...zs); G.breakwalls.push(this); }
  poke() { if (this.poked) return; this.poked = true; G.say(this.big ? 'THAT WALL NEEDS A BIGGER ARGUMENT.' : 'SOUNDS HOLLOW. NEEDS EXPLOSIVES.'); }
  blow() {
    if (this.broken) return; this.broken = true; const s = this.sec, cx = (this.x0 + this.x1) / 2, cz = (this.z0 + this.z1) / 2; s.c = s.openC; R.touchSector(s);
    const n = this.big ? 90 : 34, a = this.big ? 7 : 4; for (let i = 0; i < n; i++) FX.part({ tex: pick(['fx_chip', 'fx_chip', 'fx_metal']), x: rnd(this.x0, this.x1), y: s.f + rnd(s.openC - s.f), z: rnd(this.z0, this.z1), vx: rnd(-a, a), vy: rnd(0, 5), vz: rnd(-a, a), g: 12, life: rnd(1, 3), size: rnd(0.12, this.big ? 0.6 : 0.3), bounce: 0.3, sec: s });
    for (let i = 0; i < (this.big ? 26 : 9); i++) FX.smoke(rnd(this.x0 - 1, this.x1 + 1), s.f + rnd(2.6), rnd(this.z0, this.z1), s, rnd(0.9, 1.6), rnd(1.5, 3.4), 'fx_dust');
    // decals on the vanished wall would float
    const P = R.decals.geometry.attributes.position; for (let i = 0; i < P.count; i++) if (P.getX(i) > this.x0 - 0.05 && P.getX(i) < this.x1 + 0.05 && P.getZ(i) > this.z0 - 0.05 && P.getZ(i) < this.z1 + 0.05) P.setY(i, -99); P.needsUpdate = true;
    Snd.play('crash', { x: cx, z: cz }, 1.6); G.navDirty(this.x0 - 2, this.z0 - 2, this.x1 + 2, this.z1 + 2);
    if (this.onBlow) this.onBlow();
  }
}
TYPES.ledge = (p, o) => { p.hw = o.w / 2; p.hd = 0.14; p.h = 0.06; p.solid = false; p.build = (b) => b.box(-p.hw, 0, -0.14, p.hw, 0.06, 0.14, 'planks'); };

// ---------------------------------------------------------------- the regulars
// Lines are [who, text]: '' is the person you're talking to, 'YOU' is you.
const CAST = {
  dee: { name: 'DEE', gift: ['medkit', 'THIS ONE IS ON THE HOUSE. SO WAS THE LAST GUY.'],
    busy: ['DUCK NOW, FLIRT LATER!', 'MIND THE GOOD BOURBON!'],
    chat: [
      [['', 'YOU HERE FOR THE SLUGS, OR JUST THE VIEW?'], ['YOU', 'I CAN MULTITASK.']],
      [['', 'WHAT CAN I GET YOU, HANDSOME?'], ['YOU', 'SOMETHING STIFF.'], ['', 'I MEANT TO DRINK.']],
      [['YOU', 'WHAT TIME DO YOU GET OFF?'], ['', "WHEN I'M GOOD AND READY."]],
      [['', 'THAT IS QUITE A HOSE YOU CARRY.'], ['YOU', 'INDUSTRIAL GRADE. FULLY LICENSED.']],
    ] },
  roxie: { name: 'ROXIE', busy: ['THIS IS NOT IN MY RIDER!', 'CUT THE LIGHTS, HONEY!'],
    chat: [
      [['', 'I TAKE REQUESTS. MOST I TURN DOWN.'], ['YOU', 'STORY OF MY LIFE.']],
      [['', 'I GO ALL NIGHT. TWO SETS AND AN ENCORE.'], ['YOU', 'I USUALLY NEED A SANDWICH.']],
      [['YOU', 'I LOVE A WOMAN WITH PIPES.'], ['', "I'VE SEEN YOUR VAN. YOU LOVE ANY PIPES."]],
    ] },
  marge: { name: 'MARGE', gift: ['shells', "TAKE A BOX. DON'T BLOW IT ALL AT ONCE."], busy: ['NOT NEAR THE LIVE BAIT!'],
    chat: [
      [['', 'BIG GUN. COMPENSATING FOR SOMETHING?'], ['YOU', 'MOSTLY MY AIM.']],
      [['', "IT'S NOT THE SIZE OF THE BARREL, DEAR."], ['YOU', 'YOU SELL SIZES?'], ['', 'I SELL HOPE.']],
      [['', 'MY WORMS ARE THE LIVELIEST IN TOWN.'], ['YOU', 'I BET YOU SAY THAT TO ALL THE FISHERMEN.']],
    ] },
  val: { name: 'VAL', gift: ['grenades', 'FOUND THESE UNDER A SEAT. PULL OUT EARLY.'], busy: ['WATCH THE PAINT!'],
    chat: [
      [['', 'WANT ME TO LOOK UNDER YOUR HOOD?'], ['YOU', "SHE'S HIGH MILEAGE."], ['', 'I LIKE A PROJECT.']],
      [['', 'EVERYTHING HERE NEEDS A GOOD LUBE JOB.'], ['YOU', 'THE SLUGS BROUGHT THEIR OWN.']],
      [['YOU', 'NICE LIFT.'], ['', "BUY A GIRL DINNER BEFORE YOU RIDE IT."]],
    ] },
  tess: { name: 'TESS', busy: ['BEST. DATE. EVER.', 'GET THE ONE WITH THE HAT!'],
    chat: [
      [['', 'YOU ANY GOOD WITH A STICK?'], ['YOU', "I'VE NEVER HAD COMPLAINTS."], ['', "THAT'S NOT A YES."]],
      [['', 'MY DATE LEFT A TRAIL ON THE SEAT.'], ['YOU', 'SLUG?'], ['', 'ACCOUNTANT.']],
      [['', "LOSER BUYS. WINNER PICKS WHERE WE GO."], ['YOU', 'I SHOULD WARN YOU, I LOSE FAST.']],
    ] },
  bea: { name: 'BEA', gift: ['smg', 'LOST AND FOUND. MOSTLY LOST. TAKE IT.'], busy: ['NOT ON THE DELICATES!', 'YOU BLEED IT, YOU CLEAN IT!'],
    chat: [
      [['', 'FORTY YEARS I GET MEN OUT OF THEIR STAINS.'], ['YOU', 'ANY TOUGH ONES?'], ['', 'MARRIED TWO OF THEM.']],
      [['', 'YOU SEPARATE YOUR WHITES, SWEETHEART?'], ['YOU', 'I OWN ONE SHIRT.'], ['', 'IT SHOWS. IT WALKED IN BEFORE YOU DID.']],
      [['YOU', 'WHERE DOES THE BATHHOUSE LEAD?'], ['', 'FOR MOST MEN? A COLD SHOWER.']],
      [['YOU', 'I COULD FIX THAT WASHER FOR YOU.'], ['', 'I FIXED IT TUESDAY. YOU CAN HOLD THE FLASHLIGHT.']],
    ] },
  inga: { name: 'INGA', gift: ['medkit', 'YOU ARE ONE LARGE KNOT. TAKE THIS.'], busy: ['HEAD DOWN! BREATHE!', 'I BILL FOR THIS!'],
    chat: [
      [['', 'WHERE DOES IT HURT?'], ['YOU', 'HOW LONG HAVE YOU GOT?'], ['', 'FOR YOU? EIGHT MINUTES. LIKE EVERYONE.']],
      [['', 'STRONG MEN COME TO ME. THEY ALL CRY.'], ['YOU', 'I DO NOT CRY.'], ['', '...I HAVE NOT TOUCHED YOU YET.']],
      [['YOU', 'IS THERE A HAPPY ENDING?'], ['', 'YES. YOU LEAVE.']],
      [['', 'I ONCE CRACKED A BOUNCER LIKE A GLOW STICK.'], ['YOU', 'DID HE LIGHT UP?'], ['', 'FOR A MOMENT, HE WAS BEAUTIFUL.']],
    ] },
  lola: { name: 'LOLA', gift: ['grenades', 'MINIBAR. SOMEBODY LEFT THESE NEXT TO THE GIN.'], busy: ['CHECKOUT IS AT ELEVEN, YOU ANIMALS!', 'THAT IS COMING OFF YOUR DEPOSIT!'],
    chat: [
      [['', 'ROOM BY THE HOUR OR BY THE NIGHT?'], ['YOU', 'HOW LONG DO MOST GUYS TAKE?'], ['', 'I STARTED RENTING BY THE MINUTE.']],
      [['', 'SIGN IN, MR... SMITH?'], ['YOU', 'IS THAT A PROBLEM?'], ['', 'YOU ARE THE NINTH SMITH TONIGHT. TWO CAME TOGETHER.']],
      [['YOU', 'ANY MESSAGES FOR ME?'], ['', 'YES. "PICK UP YOUR SOCKS." FROM EVERY WOMAN YOU EVER MET.']],
      [['', 'WALLS ARE THIN. I HEAR EVERYTHING.'], ['YOU', 'SHOCKING?'], ['', 'MOSTLY SNORING, HONEY. AND APOLOGIES.']],
    ] },
  pearl: { name: 'CAPTAIN PEARL', gift: ['rockets', 'FLARES. BIG ONES. DO NOT HOLD THE WRONG END.'], busy: ['KEEP IT OFF THE CHUM!', 'I JUST MOPPED THE DECK!'],
    chat: [
      [['', 'EVER HANDLED A ROD THIS LONG?'], ['YOU', 'EVERY MORNING.'], ['', 'I MEANT THE FISHING ONE, SAILOR.']],
      [['', 'IT IS NOT THE SIZE OF THE BOAT.'], ['YOU', 'IT IS THE MOTION OF THE OCEAN?'], ['', 'NO. IT IS THE SIZE OF THE BOAT.']],
      [['YOU', 'WOMEN ON SHIPS ARE BAD LUCK, THEY SAY.'], ['', 'THEY ARE ALL AT THE BOTTOM. I AM NOT.']],
      [['YOU', 'I COULD ASK FOR DIRECTIONS.'], ['', '...IS THIS A MEDICAL EMERGENCY?']],
    ] },
  frankie: { name: 'FRANKIE', gift: ['burner', 'BURNS HOT, KICKS HARD, NEVER CALLS. TAKE IT.'], busy: ['WATCH THE KNIVES!', 'I HAVE A CLEAVER AND A BAD MOOD!'],
    chat: [
      [['', 'TWELVE YEARS HEAD BUTCHER. HE CALLS ME "LITTLE LADY".'], ['YOU', 'WHAT DO YOU CALL HIM?'], ['', 'EIGHT CUTS, TWO ROASTS AND A STOCK.']],
      [['YOU', 'IS HE REALLY THAT BIG?'], ['', 'HE NAMED HIMSELF, HONEY. DRAW YOUR OWN CONCLUSIONS.']],
      [['', 'HE CHARGES STRAIGHT AND NEVER LOOKS.'], ['YOU', 'SO I PUT SOMETHING SOLID IN HIS WAY.'], ['', 'FIRST MAN TODAY TO FINISH MY THOUGHT CORRECTLY.']],
      [['YOU', 'I COULD GRILL SOMETHING FOR YOU SOMETIME.'], ['', 'YOU WILL POKE IT EVERY TEN SECONDS AND CALL IT COOKING.'], ['YOU', '...THAT IS COOKING.']],
    ] },
};
TYPES.regular = (p, o) => {
  const C = CAST[o.who]; p.hw = p.hd = 0.24; p.h = 1.7; p.solid = false; p.shootable = false; p.reach = 2.7; p.useY = 1.5; p.label = 'TALK TO ' + C.name; p.face = o.face || 0; p.n = 0; p.talkT = 0; p.duck = 0; p.lineT = 0;
  const speak = (who, s) => G.say((who || C.name) + ': "' + s + '"');
  const danger = () => G.enemies.some((e) => !e.dead && e.awake && e.lostT < 6 && Math.hypot(e.x - p.x, e.z - p.z) < 18);
  p.use = () => {
    if (p.script) return; Snd.play('click', p, 0.5);
    if (p.duck > 0) { speak('', pick(C.busy)); return; }
    if (C.gift && p.n === 1 && !p.gave) { p.gave = true; p.talkT = 2.5; speak('', C.gift[1]); spawnPickup(C.gift[0], ...(o.drop || [p.x, p.z])); return; }
    p.script = C.chat[p.n++ % C.chat.length].slice(); p.lineT = 0;
  };
  p.tick = (dt) => {
    const u = G.player, d = Math.hypot(u.x - p.x, u.z - p.z); p.talkT -= dt; p.duck -= dt; p.chk = (p.chk || 0) - dt;
    if (p.chk <= 0) { p.chk = 0.25; if (danger()) { p.duck = 1.5; p.script = null; } }
    if (p.duck > 0) return;
    if (d < 5) p.face += clamp(angDiff(yawTo(u.x - p.x, u.z - p.z), p.face), -5 * dt, 5 * dt); else p.face += clamp(angDiff(o.face || 0, p.face), -2 * dt, 2 * dt);
    if (p.script) { p.lineT -= dt; if (d > 7 || u.dead) p.script = null; else if (p.lineT <= 0) { const q = p.script.shift(); if (!q) p.script = null; else { speak(q[0], q[1]); p.lineT = 1.5 + q[1].length * 0.045; if (!q[0]) p.talkT = p.lineT - 0.5; } } }
  };
  p.sprites = () => {
    const u = G.player, d = Math.hypot(u.x - p.x, u.z - p.z), f = p.duck > 0 ? 4 : p.talkT > 0 ? 2 + (((G.time * 5) | 0) & 1) : d > 4 && d < 9 && (G.time + p.x) % 5 < 1.2 ? 5 : (G.time * 0.8 + p.x) & 1;
    R.sheets[o.who].add(p.x, p.y, p.z, f, spriteDir(p.face, u.camX, u.camZ, p.x, p.z), p.sec.lightCur.map((v) => Math.max(v, 0.5))); R.shadows.push([p.x, p.y, p.z, 0.65]);
  };
};

// Shorthand every map uses
const S = (t, x, z, r, o) => prop(t, x, z, { r, ...o }), E = (t, x, z, yaw, o) => { const e = new Enemy(t, x, z, { yaw, ...o }); G.enemies.push(e); return e; }, P = (t, x, z, y) => spawnPickup(t, x, z, y);
// supplies that drop in front of you when a fight is won
const reward = (list) => () => { const p = G.player; list.forEach((t, i) => { const a = p.yaw + (i - (list.length - 1) / 2) * 0.7, x = p.x + fwdX(a) * 1.6, z = p.z + fwdZ(a) * 1.6, ok = G.world.fits(x, z, p.y, 0.2, 0.6); P(t, ok ? x : p.x, ok ? z : p.z); }); };
const zone = (x0, z0, x1, z1, fn, when) => G.zones.push({ x0, z0, x1, z1, fn, when });
const QUIPS = ["THAT'S GONNA LEAVE A TRAIL.", 'ASSAULTED. PEPPERED NEXT.', 'YOU GOT SERVED. WITH FRIES.', 'CLEANUP ON EVERY AISLE.', 'HE WENT SOFT ON ME.', 'THAT WAS OVER FAST. FOR HIM.', 'I PREFER THEM FIRM.', 'WHO WANTS IT NEXT?', 'SALTY, BUT IT WENT DOWN EASY.', 'BIGGER THEY ARE, THE WETTER THEY LAND.', 'NO REFUNDS.', 'PEST CONTROLLED.', "THAT'LL BE $49.95.", 'I HAVE THAT EFFECT ON PEOPLE.', 'YOU SHOULD SEE ME WITH MY BOOTS OFF.', 'CAME ON STRONG. FINISHED WEAK.', 'IT HAPPENS TO EVERY SLUG.', 'NOW WE BOTH NEED A TOWEL.', 'I USUALLY CHARGE EXTRA FOR THAT.', 'DOES THIS COUNT AS A SECOND DATE?', 'ROUGH IS MY DEFAULT SETTING.', "DON'T GET UP. YOU CAN'T.", 'ANOTHER SATISFIED CUSTOMER.', 'WET WORK. LITERALLY.'];
// What all maps share: secrets, first visits, kill quips
function wireLevel(enter) {
  G.stats.total = G.enemies.length + Object.values(G.waves).reduce((n, w) => n + w.length, 0) + G.chains.reduce((n, c) => n + c.squads.reduce((m, s) => m + s[0].length, 0), 0);
  G.onEnter = (s) => { if (s.secret) { s.secret = false; G.stats.secrets++; Snd.play('secret'); G.flash('A SECRET PLACE!', 'good'); G.player.score += 2000; } const f = enter[s.id]; if (f) { delete enter[s.id]; f(); } };
  G.stats.secretTotal = G.level.sectors.filter((s) => s.secret).length;
  Grime.build();
  G.onKill = (e, i = {}) => {
    Rush.kill(e, i); G.chainKill(e); G.shock(e, i);
    if (i.grind && !G.flags.grind) { G.flags.grind = true; G.say("NOW THAT'S A GROUND GAME."); }
    else if (!e.T.boss && e.type !== 'leech' && !i.exec && !G.talkQ.length && Math.random() < 0.15) { const q = [...QUIPS, ...(G.level.quips || []), ...(G.level.quips || [])]; G.say(pick(q)); }
    if (G.enemies.every((q) => q.dead || q.T.boss)) Music.heat = 0;
  };
}
