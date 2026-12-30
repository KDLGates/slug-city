'use strict';
// ================================================================
// What they know, what they say, and who turns up next.
//
// Nobody here is told where you are. Each enemy keeps a belief (`last`, and
// how stale it is in `lostT`) that comes from seeing you, hearing you, being
// shot, or a friend shouting. When it goes stale they search, then give up.
// Every AI state is handed mark(): you while in sight, the belief otherwise.
//
// Reinforcements are a reserve held by a director, not a kill counter. They
// walk in through real doors you are not looking at.
// ================================================================

// ---------------------------------------------------------------- barks
const BARK = {
  spot: ['THERE HE IS!', 'CONTACT! ORANGE SUIT!', 'EXTERMINATOR!', 'HEY! WE ARE CLOSED!', 'IT IS THE SALT GUY!', 'NOT THE FACE! SHOOT!'],
  where: ['HE IS BEHIND THE $!', 'BY THE $!', 'ON THE $!', 'CHECK THE $!'],
  flank: ['GOING AROUND!', 'TAKING HIM FROM BEHIND. PHRASING.', 'YOU FLANK HIM. NO, YOU.', 'SLIPPING ROUND THE BACK!'],
  push: ['ALL THE WAY IN, BOYS!', 'I WILL GET ON TOP OF HIM!', 'STAY CLOSE! NOT THAT CLOSE!', 'MOVING UP!', 'CLOSING IN! SLOWLY!', 'I AM GOING IN DEEP!'],
  pin: ['I CAN DO THIS ALL DAY! ALMOST!', 'KEEP IT UP! KEEP IT UP!', 'KEEP HIS HEAD DOWN!', 'COVERING! MOSTLY MYSELF!', 'STAY DOWN, HANDSOME!'],
  lost: ['WHERE DID HE GO?', 'I LOST HIM.', 'HE PULLED OUT EARLY.', 'HE WAS RIGHT HERE.'],
  search: ['COME OUT. WE JUST WANT TO TALK.', 'CHECK THE CORNERS.', 'I CAN SMELL THE SALT.', 'HERE, BUG MAN...', 'LOOK UNDER THINGS. BIG THINGS.'],
  quit: ['MUST HAVE LEFT. THEY ALL LEAVE.', 'FORGET HIM. BREAK TIME.', 'I SCARED HIM OFF. TELL EVERYONE.', 'NOT PAID FOR THIS MUCH WALKING.'],
  huh: ['HUH? WHAT WAS THAT?', 'DID YOU HEAR THAT?', 'WHO IS THERE?', 'THAT YOU, VINNY?'],
  rats: ['RATS. AGAIN.', 'NOTHING. NERVES.', 'MY WIFE SAYS I IMAGINE THINGS.', 'JUST THE PIPES. SAME AS MINE.'],
  nade: ['IT IS GOING OFF EARLY!', 'WHO THREW THEIR BALLS IN HERE?', 'GRENADE! SLIDE!', 'THAT IS NOT MINE!', 'HOT POTATO!', 'EVACUATE! I ALREADY DID!'],
  man: ['HE WAS SO MOIST!', 'NOT GARY! WELL. SOMETIMES GARY!', 'THAT WAS MY RIDE HOME!', 'DIBS ON HIS LOCKER!', 'THEY GOT TONY!', 'HE OWED ME MONEY!', 'HE WAS TWO DAYS FROM DESSERT!', 'HE POPPED. HE JUST POPPED.', 'WHO IS GOING TO TELL HIS MOTHER?'],
  oi: ['WRONG HOLE! I MEAN GOAL!', 'I FELT THAT!', 'WHOSE SIDE IS THAT ON?', 'WATCH IT!', 'I AM ON YOUR SIDE!', 'THAT WAS MY GOOD EYE!', 'AIM, YOU MOLLUSK!', 'STOP HELPING!'],
  move: ['MOVE YOUR SHELL!', 'YOU ARE IN MY SHOT!', 'DUCK, GENIUS!'],
  help: ['I AM GETTING HELP!', 'BOYS! BOYS!', 'I NEED AN ADULT!', 'NOT RUNNING! RELOCATING!'],
  beg: ['PLEASE! I HAVE KIDS! HUNDREDS!', 'I AM ONLY A TEMP!', 'I CAN CHANGE! I HAVE A COUPON!', 'NOT IN THE SOFT PARTS!'],
  sucker: ['PSYCH!', 'SUCKER!', 'MY FINGERS WERE CROSSED. IF I HAD FINGERS.'],
  mad: ['FINE! COME HERE!', 'FOR TONY! AND THE DENTAL PLAN!', 'I DID NOT WANT TO RETIRE ANYWAY!'],
  body: ['MAN DOWN! WELL. SLUG DOWN!', 'WHO LEFT TONY ON THE FLOOR?', 'THAT IS NOT A NAP.'],
  come: ['OVERTIME! FINALLY!', 'I LEFT A HOT TUB FOR THIS!', 'THIS HAD BETTER BE BIG!', 'WHICH ONE OF YOU YELLED? NICE LUNGS.', 'WHERE IS HE?', 'SHIFT CHANGE!', 'SOMEBODY CALL FOR BACKUP?', 'I WAS ON THE TOILET. WHAT DID I MISS?'],
  tumble: ['I WAS ON GENTLE CYCLE!', 'WHO PUT ME IN WITH THE REDS?', 'I SHRANK. TELL NO ONE.', 'TEN MORE MINUTES. I AM STILL DAMP.', 'SO. MANY. SOCKS.', 'I LOST MY WEDDING RING IN THERE. GOOD.', 'DO I SMELL LIKE LAVENDER? BE HONEST.', 'THE ROOM IS SPINNING. IS THE ROOM SPINNING?', 'STATIC. EVERYWHERE. EVERYWHERE!'],
  guard: ['I CAN HOLD IT. I HAVE A STRONG CORE.', 'TAKE YOUR TIME. EVERYONE DOES.', 'HE HAS TO COME OUT SOME TIME.', 'WATCH THAT DOOR.', 'I HAVE GOT ALL NIGHT. SHE LEFT ME.'],
  chat: ['SO I SAID, THAT IS NOT A ROLEX, THAT IS A RASH.', 'SHE SAYS I NEVER LISTEN. OR SOMETHING.', 'MY DOCTOR SAYS LESS SALT.', 'IS IT ME OR IS IT MOIST IN HERE?', 'I DO PILATES NOW. FOR THE CORE.', 'BOSS HUGGED ME. I STILL SMELL OF IT.', 'I AM NOT LOST. I DO NOT NEED DIRECTIONS.', 'FOUR MARRIAGES. SAME SOFA.', 'I COULD COMMIT. I JUST HAVE NOT MET THE RIGHT CRIME.', 'IT IS NOT A BALD SPOT. IT IS A SOLAR PANEL.', 'REAL MEN DO NOT CRY, I TOLD HER. THEN I CRIED.', 'SHE SAID SIZE DOES NOT MATTER. SHE SAID IT TWICE.', 'I LIFT. MOSTLY MY SPIRITS.', 'HE CALLED IT A BUSINESS TRIP. HE PACKED OIL.', 'I TOLD HER I WAS THE BIG SPOON. WE WERE BOTH THE BIG SPOON.', 'MY MOTHER THINKS I WORK IN SALAD.', 'I READ THE MANUAL ONCE. DO NOT TELL THE BOYS.', 'THERAPIST SAYS I HIDE IN MY SHELL. I SAID, WHAT SHELL?', 'I ASKED FOR A RAISE. HE ASKED FOR A MASSAGE.', 'IT IS NOT SWEAT. IT IS AMBITION.'],
};
const TALKERS = new Set(['goon', 'enforcer', 'bruiser', 'marksman', 'shellback', 'sudser', 'masseur', 'bellhop', 'griller', 'peeper']);
const NAMES = { car: 'CAR', crate: 'CRATE', cratemetal: 'CRATE', barrier: 'BARRIER', sandbags: 'SANDBAGS', dumpster: 'DUMPSTER', table: 'TABLE', sofa: 'SOFA', counter: 'COUNTER', shelf: 'SHELVES', pooltable: 'POOL TABLE', jukebox: 'JUKEBOX', arcade: 'ARCADE', vending: 'VENDING MACHINE', column: 'PILLAR', lowwall: 'WALL', piano: 'PIANO', washers: 'WASHERS', dryers: 'DRYERS', slab: 'MASSAGE TABLE', bed: 'BED', meatbin: 'MEAT', boiler: 'BOILER', speaker: 'SPEAKER', stall: 'TOILET', toilet: 'TOILET', sink: 'SINK', fridge: 'FRIDGE', stove: 'STOVE', lockers: 'LOCKERS', footlong: 'BIG SAUSAGE', fountain: 'FOUNTAIN', tanker: 'TANKER', trash: 'TRASH', icebox: 'ICE', links: 'SAUSAGES', towels: 'TOWELS', plant: 'POTTED PLANT', hydrant: 'HYDRANT', phone: 'PHONE' };
// deal lines like cards: every one of them once before any comes round again
G.deal = (k, list) => { const bag = (G.bag = G.bag || {}); if (!bag[k] || !bag[k].length) { bag[k] = list.slice(); for (let i = bag[k].length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [bag[k][i], bag[k][j]] = [bag[k][j], bag[k][i]]; } } return bag[k].pop(); };
// how far a line carries, and the quiet it leaves behind it. Small talk is for eavesdroppers; warnings carry
const EARSHOT = { chat: [9, 14], rats: [9, 5], quit: [10, 5], search: [11, 5], guard: [11, 6], huh: [12, 4], lost: [12, 4], nade: [18, 1], beg: [14, 1], help: [18, 2], flank: [18, 3], where: [18, 4] };
G.audible = (e, far) => { const p = G.player, d = Math.hypot(e.x - p.x, e.z - p.z); return d < far && (d < 4 || G.world.los(p.x, p.y + 1.5, p.z, e.x, e.eyeY, e.z)); };
const SMALL = new Set(['leech', 'drone']); // who fits in an ordinary washing machine
const bark = (e, k, chance = 1) => {
  if (!TALKERS.has(e.type) || e.dead || Math.random() > chance || G.time < (G.barkT || 0) || G.time < (e.barkT || 0)) return;
  const p = G.player, [far, rest] = EARSHOT[k] || [15, 3.5]; if (!G.audible(e, far)) return; let s = k === 'where' ? '' : G.deal(k, BARK[k]);
  if (k === 'where') { // name the nearest thing worth hiding behind
    let q = null, bd = 2.2; const l = e.last || p; for (const w of G.world.props) if (NAMES[w.type] && w.alive) { const D = Math.hypot(clamp(l.x, w.x0, w.x1) - l.x, clamp(l.z, w.z0, w.z1) - l.z); if (D < bd) { bd = D; q = w; } }
    if (!q) return; s = (l.y !== undefined && l.y > q.y1 - 0.2 && bd < 0.3 ? BARK.where[2] : pick([BARK.where[0], BARK.where[1], BARK.where[3]])).replace('$', NAMES[q.type]);
  }
  G.barkT = G.time + rest; e.barkT = G.time + 7; HUD.barks = HUD.barks.filter((b) => b.e !== e).slice(-1); HUD.barks.push({ e, s, far: far + 3, t: 1.1 + s.length * 0.045 }); Snd.play('mutter', e, 0.9);
};

// ---------------------------------------------------------------- senses
const FAR = 45, SHOUT = 13;
// states in which he is fighting where he thinks you are, and may decide you have gone
const ENGAGED = new Set(['run', 'hide', 'back', 'advance', 'chase', 'swarm', 'bomb', 'press', 'snipe', 'reloc', 'lob', 'stalk', 'ride', 'grill', 'fly', 'rub']);
const WALKS = new Set(['advance', 'chase', 'swarm', 'bomb', 'press', 'stalk', 'ride', 'grill', 'fly', 'rub']);
// how far off something at (x,z) sounds to e: distance, nearly doubled by walls
// (and the jukebox drowns out the street: G.level.loud says where the music is)
const inLoud = (x, z) => { const r = G.level.loud; return !!r && x > r[0] && x < r[2] && z > r[1] && z < r[3]; };
const carry = (e, x, z) => { const dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz) || 0.01; if (inLoud(x, z) !== inLoud(e.x, e.z)) return d * 3; if (d < 4) return d; const y = Math.max(e.y + 1.5, G.player.y + 1.2); return G.world.ray(e.x, y, e.z, dx / d, 0, dz / d, d, { sector: e.sec, see: true, noProps: true }).t > d - 0.7 ? d : d * 1.75; };

Object.assign(Enemy.prototype, {
  // The player, as far as this one knows
  mark() {
    const P = G.player; if (this.canSee || this.T.boss) return P;
    const l = this.last || this.home, m = this.idea || (this.idea = { hurt() {}, leaveCover() {}, ground: true, crouch: false, vault: null, slideT: 0, sprinting: false, braced: false, cover: null, iframe: 0 });
    m.x = m.camX = l.x; m.z = m.camZ = l.z; m.y = l.y === undefined ? this.y : l.y; m.camY = m.y + 1.5; m.vx = m.vy = m.vz = 0; m.yaw = P.yaw; m.coverT = this.lostT < 7 ? P.coverT : 0; m.sec = P.sec; m.dead = P.dead; return m;
  },
  sense(dt) {
    this.senseT -= dt; this.lostT += dt; if (this.senseT > 0) return; const step = 0.12 + rnd(0.04); this.senseT = step;
    const p = G.player, dx = p.x - this.x, dz = p.z - this.z, d = Math.hypot(dx, dz), W = G.world, was = this.canSee; this.canSee = false;
    if (this.T.boss) { this.dist = d; if (!p.dead && d < FAR) this.canSee = W.los(this.x, this.eyeY, this.z, p.camX, p.camY - 0.06, p.camZ, this.sec); if (this.canSee) { this.lostT = 0; this.last = { x: p.x, z: p.z, y: p.y }; } return; }
    const dot = (dx * fwdX(this.yaw) + dz * fwdZ(this.yaw)) / (d || 1), ey = this.eyeY; let see = false;
    if (!p.dead && d < FAR && (!this.awake || dot > -0.2 || d < 3.2 || this.lostT < 1)) see = W.los(this.x, ey, this.z, p.camX, p.camY - 0.06, p.camZ, this.sec) || (!p.crouch && !p.cover && W.los(this.x, ey, this.z, p.x, p.y + 0.9, p.z, this.sec));
    // under your feet or round the corner of the same crate: he can smell the salt
    if (this.awake && !see && !p.dead && d < 2.4 && Math.abs(p.y - this.y) < 2) see = !d || W.ray(this.x, this.y + 0.4, this.z, dx / d, 0, dz / d, d, { sector: this.sec, noProps: true }).t > d - 0.4;
    if (this.awake) {
      this.canSee = see; this.fear = Math.max(0, this.fear - step * 0.06); this.danger();
      if (see) {
        if (!was && this.lostT > 5) { bark(this, 'spot'); this.tell(); } this.lostT = 0; this.last = { x: p.x, z: p.z, y: p.y, vx: p.vx, vz: p.vz };
        if ((this.tellT -= step) <= 0) { this.tellT = 1.4; this.tell(); if (p.cover || p.coverT > 0) bark(this, 'where', 0.35); }
      }
      this.dist = see || !this.last ? d : Math.hypot(this.last.x - this.x, this.last.z - this.z); return;
    }
    this.dist = d;
    if (see && dot > 0.15 && d > 2.5) { const L = Math.hypot(dx, p.camY - ey, dz); if (W.ray(this.x, ey, this.z, dx / L, (p.camY - ey) / L, dz / L, L, { sector: this.sec }).t < L - 0.4) see = false; } // neon-lit glass: can't see out
    if (!see || (dot < 0.15 && d > (p.crouch ? 0.4 : 1.4))) { this.seenT = Math.max(0, this.seenT - 0.06); if (Math.random() < 0.12) this.findBody(); return; }
    const lit = clamp((p.sec.lightCur[0] + p.sec.lightCur[1]) * 0.8, 0.25, 1.1);
    if (this.ambush) { // waiting for his moment, unless you are plainly looking straight at him
      const stare = -(dx * fwdX(p.yaw) + dz * fwdZ(p.yaw)) / (d || 1); this.last = { x: p.x, z: p.z, y: p.y }; this.face(p.x, p.z, step, 3); this.seenT += step * (d < 5 ? 2 : stare > 0.93 ? 0.8 : 0.2) * Math.max(0.55, lit);
      if (this.seenT > 1.1) { this.canSee = true; this.alert(); } return;
    }
    this.seenT += step * (d < 6 ? 3 : d < 14 ? 1.4 : 0.6) * lit * (p.crouch ? 0.6 : 1) * (this.wary ? 1.7 : 1);
    if (this.seenT > 0.42) { this.canSee = true; this.alert(); } else if (this.seenT > 0.2 && !this.susp) this.suspect(p.x, p.z);
  },
  // Up and fighting. `at`: where the news says you are; without it, he has seen it for himself.
  alert(quiet, at) {
    if (this.awake || this.dead) return;
    if (!G.enemies.some((e) => e !== this && e.awake && !e.dead && e.lostT < 8)) G.fightT = G.time; // fights open with one shooter, then build
    const p = G.player; HUD.barks = HUD.barks.filter((b) => b.e !== this); this.awake = true; this.ambush = false; this.susp = null; this.state = 'react'; this.t = rnd(0.25, 0.6); this.path = null; this.last = at || { x: p.x, z: p.z, y: p.y }; this.lostT = at ? 1 : 0; this.yell = !quiet; if (!quiet) Snd.play('alert', this);
  },
  // Killing him before he gets this out keeps the news local
  shout() {
    this.yell = false; bark(this, 'spot', 0.8);
    for (const e of G.enemies) if (e !== this && !e.dead && !e.T.boss && !e.awake && carry(e, this.x, this.z) < SHOUT) FX.after(rnd(0.15, 0.5), () => { if (!e.dead && !e.awake && !this.dead) e.alert(true, { ...this.last }); }); this.tell();
  },
  // pass on where you are to friends in earshot who have lost you
  tell() {
    if (!this.last) return;
    for (const e of G.enemies) if (e !== this && e.awake && !e.dead && !e.canSee && e.lostT > this.lostT + 1.2 && carry(e, this.x, this.z) < SHOUT + 3) { e.last = { ...this.last, x: this.last.x + rnd(-1, 1), z: this.last.z + rnd(-1, 1) }; e.lostT = this.lostT + 0.8; if (e.state === 'search' || e.state === 'guard') { e.state = 'react'; e.t = rnd(0.1, 0.3); } }
  },
  // a noise, not a fight: stop, look, go and see
  suspect(x, z) { if (this.awake || this.ambush || this.dead || this.T.boss) return; if (!this.susp) { bark(this, 'huh', 0.7); this.path = null; } this.susp = { x, z, t: rnd(0.5, 1.1), n: 0 }; },
  findBody() {
    for (const c of this.ambush ? [] : G.enemies) if (c.dead && !c.found && !c.T.boss && c.type !== 'leech' && c.t > 0.8) {
      const dx = c.x - this.x, dz = c.z - this.z, d = Math.hypot(dx, dz) || 1; if (d > 11 || (dx * fwdX(this.yaw) + dz * fwdZ(this.yaw)) / d < 0.3 || !G.world.los(this.x, this.eyeY, this.z, c.x, c.y + 0.4, c.z, this.sec)) continue;
      c.found = true; bark(this, 'body'); this.wary = true; this.alert(true, { x: c.x + rnd(-3, 3), z: c.z + rnd(-3, 3), y: c.y }); this.lostT = 9; return;
    }
  },
  giveUp() { this.releaseToken(); this.awake = this.canSee = this.guarding = false; this.wary = true; this.seenT = 0; this.state = 'idle'; this.cover = this.leads = this.goal = this.path = null; this.burst = this.aimT = 0; this.t = rnd(0.4, 1.5); bark(this, 'quit', 0.7); if (!this.post) this.goto(this.home.x, this.home.z, this.home.y); },

  // Sent from behind a staff door he walks out first, and that is home from then on. You cannot open the door,
  // so one who waits for a shot in there, or goes back in to sulk, could never be reached and the fight never ends
  comeOut() {
    const d = closetDoor(this.sec), w = d && d.sec.walls.find((q) => q.nb && q.nb !== this.sec); if (!w) return;
    this.out = { door: d.sec, room: this.sec }; this.home = { x: (w.ax + w.bx) / 2 - w.nx * 1.2, z: (w.az + w.bz) / 2 - w.nz * 1.2 }; this.state = 'enter'; this.path = null;
  },

  // ---- things worth running from
  danger() {
    if (['leech', 'kegger', 'drone'].includes(this.type) || ['dive', 'dazed', 'ram', 'punt'].includes(this.state)) return; let s = null, bd = 5;
    for (const q of G.projectiles) if (q.type === 'nade' && q.fuse < 2.5 && Math.abs(q.y - this.y) < 2) { const d = Math.hypot(q.x - this.x, q.z - this.z); if (d < bd) { bd = d; s = q; } }
    if (s && this.type === 'bruiser' && bd < 2 && !s.booted) { s.booted = true; if (Math.random() < 0.5) { const l = this.last || this.home, D = Math.hypot(l.x - this.x, l.z - this.z) || 1; s.vx = ((l.x - this.x) / D) * 11; s.vz = ((l.z - this.z) / D) * 11; s.vy = 5; s.src = 'enemy'; s.fuse = Math.max(s.fuse, 0.9); Snd.play('kickhit', this); G.flash('HE KICKED IT BACK', 'bad'); return; } }
    if (!s) for (const e of G.enemies) if (!e.dead && e.type === 'kegger' && e !== this && (e.state === 'fuse' || e.state === 'punt')) { const d = Math.hypot(e.x - this.x, e.z - this.z); if (d < 4.4) { s = e; bd = d; } }
    if (!s) for (const q of G.world.props) if (q.cook > 0 && !q.burnt && Math.hypot(q.x - this.x, q.z - this.z) < 5) { s = q; break; }
    if (!s || this.fled === s) return; this.fled = s; bark(this, 'nade', 0.9); this.releaseToken(); this.burst = this.aimT = 0; this.cover = this.path = null; this.scare = s; this.state = 'dive'; this.t = rnd(0.9, 1.3); this.did = false;
  },
  // is a friend standing in the way?
  clearShot(p) {
    const dx = p.camX - this.x, dz = p.camZ - this.z, L = Math.hypot(dx, dz) || 1;
    for (const e of G.enemies) if (e !== this && !e.dead && Math.abs(e.y - this.y) < 1.2) { const ax = e.x - this.x, az = e.z - this.z, al = (ax * dx + az * dz) / L; if (al > 0.4 && al < L && Math.abs(ax * dz - az * dx) / L < e.r + 0.12) return false; } return true;
  },
  // Enough of them shooting to keep you honest, few enough to read
  takeToken() { if (this.token) return true; const p = G.player, max = G.time - (G.fightT || 0) < 3.5 ? 1 : 1 + G.opts.difficulty + (this.pals().length > 3 ? 1 : 0) + (G.opts.difficulty && p.hp > 65 && p.sinceHurt > 5 ? 1 : 0); if (G.tokens.size >= (p.hp < 32 ? Math.max(1, max - 1) : max)) return false; // on your last legs they lose their nerve too: close calls, not executions
    G.tokens.add(this); this.token = true; return true; },
  releaseToken() { if (this.token) { G.tokens.delete(this); this.token = false; } },
  pals(r = 18) { return G.enemies.filter((e) => e !== this && e.awake && !e.dead && !e.T.boss && Math.hypot(e.x - this.x, e.z - this.z) < r); },

  // ---- nerve: once in his life, a gunman who has seen too much does something else
  nerve() {
    if (this.lostIt || this.fear < 0.8 || !['goon', 'enforcer', 'sudser'].includes(this.type) || this.pals(20).length > 1) return false; this.lostIt = true; const r = Math.random();
    if (r < 0.45) {
      const near = (l) => l.sort((a, b) => flat(a, this) - flat(b, this))[0], c = G.chains.find((c) => !c.over && c.set.has(this.group) && c.i < c.squads.length), f = near(G.enemies.filter((e) => !e.dead && !e.awake && !e.T.boss && !e.ambush && TALKERS.has(e.type))), to = f && flat(f, this) < 40 ? f : c && near(c.doors.slice());
      if (to && this.goto(to.x, to.z)) { this.state = 'flee'; this.t = 9; this.friend = f === to ? f : null; this.call = c; bark(this, 'help'); return true; }
    }
    if (r < 0.72 && this.canSee && this.dist < 14) { this.state = 'beg'; this.t = rnd(2.2, 3.4); bark(this, 'beg'); return true; }
    if (r < 0.9) { this.state = 'berserk'; this.t = 4; this.gap = 0; bark(this, 'mad'); return true; } return false;
  },

  // ---- when he is not fighting
  idle(dt) {
    this.vx = this.vz = 0; const drone = this.type === 'drone', s = this.susp; if (drone) this.y = damp(this.y, G.world.fl(this.sec, this.x, this.z) + 1.2 + Math.sin(G.time * 2 + this.home.x) * 0.15, 4, dt);
    if (s) { // n: 0 staring, 1 walking over, 2 looking about
      if (s.n === 1) { if (!this.path || this.follow(dt, 0.5)) { s.n = 2; s.t = rnd(1.5, 2.8); this.path = null; } return; }
      s.t -= dt; if (s.t > 0) { if (s.n) this.yaw += Math.sin(G.time * 2.6 + this.home.z) * dt * 1.8; else this.face(s.x, s.z, dt, 5); return; }
      if (!s.n && !this.post && Math.hypot(s.x - this.x, s.z - this.z) < 16 && this.goto(s.x, s.z, s.y)) { s.n = 1; if (this.path.length > 2) this.path.pop(); return; }
      this.susp = this.path = null; bark(this, 'rats', 0.7); if (!this.post) this.goto(this.home.x, this.home.z, this.home.y); return;
    }
    if (this.path) { if (this.follow(dt, 0.34)) this.t = rnd(1.5, 4); return; }
    if (this.ambush || this.post || drone || this.type === 'leech') { this.yaw += Math.sin(G.time * 0.6 + this.home.x * 3) * dt * 0.25; return; }
    this.t -= dt; if (this.t > 0) { if (this.chum) this.face(this.chum.x, this.chum.z, dt, 3); else this.yaw += Math.sin(G.time * 0.7 + this.home.x * 3) * dt * 0.5; return; } this.chum = null;
    if (this.patrol) { const q = this.patrol[(this.leg = ((this.leg || 0) + 1) % this.patrol.length)]; if (!this.goto(q[0], q[1])) this.t = 3; return; }
    // stretch your foot, bother a colleague, look busy
    const f = G.enemies.find((e) => e !== this && !e.dead && !e.awake && !e.ambush && !e.susp && TALKERS.has(e.type) && flat(e, this) < 6 && flat(e, this) > 1);
    if (f && Math.random() < 0.45) { this.chum = f; if (!f.path) { f.chum = this; f.t = 3; } this.t = rnd(3, 5); bark(this, 'chat', 0.7); return; }
    const N = G.nav, h = this.home; for (let i = 0; i < 6; i++) { const a = rnd(TAU), r = rnd(1.5, 5), k = N.idx(h.x + Math.cos(a) * r, h.z + Math.sin(a) * r, h.y); if (k >= 0 && N.ok[k] && N.cost[k] === 1 && Math.abs(N.y[k] - h.y) < 0.6 && G.world.los(h.x, h.y + 1, h.z, N.cx(k), N.y[k] + 1, N.cz(k)) && this.goto(N.cx(k), N.cz(k), N.y[k])) return; }
    this.t = rnd(2, 5);
  },
  // Cannot get to you: find somewhere that watches the way you will have to come
  guard() {
    const N = G.nav, D = N.best, dx = N.cx(D), dz = N.cz(D), dy = N.y[D]; this.door = { x: dx, z: dz }; this.releaseToken(); this.burst = 0; this.cover = this.path = null; this.state = 'guard'; this.t = rnd(3.5, 7); if (!this.guarding) { this.guarding = true; bark(this, 'guard', 0.5); }
    for (let i = 0, tries = 0; i < 40 && tries < 3; i++) { const a = rnd(TAU), r = rnd(3.5, 10), k = N.idx(dx + Math.cos(a) * r, dz + Math.sin(a) * r, dy); if (k < 0 || !N.ok[k] || N.cost[k] > 1 || Math.abs(N.y[k] - dy) > 2 || Math.hypot(N.cx(k) - this.x, N.cz(k) - this.z) < 1.5 || !G.world.los(N.cx(k), N.y[k] + 1.4, N.cz(k), dx, dy + 1.3, dz, N.sec[k])) continue; tries++; if (this.goto(N.cx(k), N.cz(k), N.y[k])) return; }
  },
  // y says which storey; left out, it is the player's if that is who is there
  goto(x, z, y = Math.hypot(x - G.player.x, z - G.player.z) < 1.5 ? G.player.y : undefined) {
    if (this.noway > G.time && Math.hypot(x - this.nx, z - this.nz) < 2.5) return false;
    const p = G.nav.path(this.x, this.z, x, z, 9000, !this.T.boss && this.type !== 'bellhop' && this.type !== 'drone', this.r > 0.35 ? 5 : 0.8, this.y, y); if (!p) { this.noway = G.time + 1.5; this.nx = x; this.nz = z; return false; }
    this.path = p; this.pi = p.length > 1 ? 1 : 0; this.stuck = 0; return true;
  },
  // Which places would you hide in, if he were you?
  makeLeads() {
    const l = this.last || this.home, N = G.nav, W = G.world, y0 = l.y === undefined ? this.y : l.y, L = [{ x: l.x, z: l.z, y: l.y, hot: true }], cx = l.x + (l.vx || 0) * 1.1, cz = l.z + (l.vz || 0) * 1.1, C = [], far = this.wide || 0;
    const taken = G.enemies.filter((e) => e !== this && e.state === 'search' && !e.dead && e.goal).map((e) => e.goal), near = (q, l, d) => l.some((o) => Math.hypot(o.x - q.x, o.z - q.z) < d);
    for (let i = 0; i < 26; i++) {
      const a = rnd(TAU), r = rnd(3, 10 + far), k = N.idx(cx + Math.cos(a) * r, cz + Math.sin(a) * r, y0); if (k < 0 || !N.ok[k] || N.cost[k] > 1 || Math.abs(N.y[k] - y0) > 3) continue;
      const q = { x: N.cx(k), z: N.cz(k), y: N.y[k] }; q.s = rnd(2) - Math.hypot(q.x - cx, q.z - cz) * 0.15; if (!W.los(q.x, N.y[k] + 0.8, q.z, l.x, y0 + 1.5, l.z, N.sec[k])) q.s += 2.5; if (near(q, taken, 4)) q.s -= 3; C.push(q);
    }
    C.sort((a, b) => b.s - a.s); for (const c of C) { if (L.length > 3) break; if (!near(c, L, 3.5)) L.push(c); }
    if (near(l, taken, 2) && L.length > 2) L.shift(); return L;
  },
});

Object.assign(AI2, {
  enter(dt) {
    if (this.sec !== this.out.room && this.sec !== this.out.door) { this.out = this.path = null; this.state = this.canSee ? 'react' : 'search'; this.t = 0.2; return; }
    if (this.path) this.follow(dt, 1); else this.goto(this.home.x, this.home.z, this.home.y);
  },
  search(dt) {
    if (this.canSee) { this.leads = this.goal = null; this.guarding = this.fresh = false; this.wide = 0; this.state = 'react'; this.t = rnd(0.12, 0.3); return; }
    if (this.last !== this.leadOf && this.lostT < 3) this.leads = null; // fresh news
    if (!this.leads) { this.leads = this.makeLeads(); this.leadOf = this.last; this.path = this.goal = null; this.gaze = 0; bark(this, 'lost', this.fresh ? 0 : 0.5); }
    if (this.gaze > 0) { this.gaze -= dt; this.yaw += Math.sin(G.time * 3 + this.home.x) * dt * 2.6; this.move(dt); return; }
    if (this.path) { if (this.follow(dt, this.fresh ? 1 : this.goal && this.goal.hot ? 0.85 : 0.62)) { this.fresh = false; this.gaze = rnd(0.5, 1.3); this.goal = null; bark(this, 'search', 0.4); } return; }
    const q = this.leads.shift();
    if (!q) { // nowhere left to look
      if (!this.post && (this.hunt || G.locked())) { this.wide = Math.min(16, (this.wide || 0) + 5); this.leads = null; this.lostT = Math.max(this.lostT, 3.1); this.gaze = 0; return; } return this.giveUp();
    }
    if (this.goto(q.x, q.z, q.y)) this.goal = q; else if (q.hot) this.guard(); else this.gaze = 0.15;
  },
  guard(dt) {
    if (this.canSee) { this.guarding = false; this.state = 'react'; this.t = rnd(0.1, 0.25); return; } if (this.path) { this.follow(dt, 0.7); return; }
    this.face(this.door.x, this.door.z, dt, 5); this.move(dt); this.yaw += Math.sin(G.time * 1.7 + this.home.x) * dt * 0.8; if (this.t > 0) return; const l = this.last || this.home;
    if (this.goto(l.x, l.z, l.y)) { this.guarding = false; this.state = 'search'; this.leads = this.path = null; } else if (this.lostT > 40 && !this.hunt && !G.locked()) this.giveUp(); else { G.nav.path(this.x, this.z, l.x, l.z, 9000, true, 0.8, this.y, l.y); this.guard(); }
  },
  dive(dt) {
    const s = this.scare, dx = this.x - s.x, dz = this.z - s.z, d = Math.hypot(dx, dz) || 1, a = this.balk > G.time - 0.3 ? 1.3 * this.strafe : 0, c = Math.cos(a), k = Math.sin(a), sp = this.T.speed * 1.35, x0 = this.x, z0 = this.z;
    this.vx = ((dx * c - dz * k) / d) * sp; this.vz = ((dx * k + dz * c) / d) * sp; this.face(this.x + this.vx, this.z + this.vz, dt, 14); this.move(dt); if (Math.hypot(this.x - x0, this.z - z0) < sp * dt * 0.4) this.balk = G.time; if (this.t <= 0 || d > 6.5) { this.state = 'react'; this.t = 0.15; }
  },
  flee(dt) {
    if (this.path && !this.follow(dt, 1.25) && this.t > 0) return;
    this.path = null; if (this.friend && !this.friend.dead && !this.friend.awake && flat(this.friend, this) < 6) this.friend.alert(false, { ...this.last }); else if (this.call) this.call.hurry = true; this.state = 'react'; this.t = 0.4; this.yell = true; this.fear = 0;
  },
  // hands up. He means it about as much as you would
  beg(dt, p) {
    this.move(dt); this.face(p.x, p.z, dt, 5); const P = G.player, d = flat(P, this) || 1, away = ((this.x - P.x) * fwdX(P.yaw) + (this.z - P.z) * fwdZ(P.yaw)) / d < 0.5; if (this.t > 0 && !(away && this.t < 1.6)) return;
    if (Math.random() < 0.7) { bark(this, 'sucker'); this.cover = null; this.state = 'peek'; this.t = 0.35; this.shotsLeft = 6; this.first = 1; this.peeks = 0; } else { this.fear = 0; this.state = 'react'; this.t = 0.2; }
  },
  berserk(dt, p) { this.gap -= dt; if (this.reach(p, 1.7) && this.canSee) { this.state = 'melee'; this.t = 0.4; this.did = false; return; } this.close(p, dt, 1.25, 0.4); if (this.canSee && this.gap <= 0 && this.T.rate && this.dist < 14) { this.gap = this.T.rate * 1.7; this.shoot(2.4); this.muzzle('tommy'); } if (this.t <= 0) this.decide(); },
});
Object.assign(AI2FR, { beg: () => FR.toss });

const floorAt = (q) => { if (q.y !== undefined) return q.y; const s = G.world.find(q.x, q.z); return s ? G.world.fl(s, q.x, q.z) : 0; };
Object.assign(G, {
  // ---------------------------------------------------------------- the world makes noise
  // is there a fight you are shut in with?
  locked() { return G.seals.some((s) => s.on) || G.doors.some((d) => d.shut); },
  // r: how far it carries in the open. 13 and up is trouble; below that is only odd
  noise(x, z, r) {
    for (const e of G.enemies) {
      if (e.dead || e.canSee || e.T.boss || Math.hypot(e.x - x, e.z - z) > r || (e.awake && G.time < e.hearT)) continue; const d = carry(e, x, z); if (d > r * 0.8) continue; const er = d * 0.09, at = { x: x + rnd(-er, er), z: z + rnd(-er, er), y: G.player.y };
      if (e.awake) { e.hearT = G.time + 0.4; if (e.lostT > 1) { e.last = at; e.lostT = Math.min(e.lostT, 1.4); } }
      else if (e.ambush) { if (r >= 20) { e.last = at; e.seenT = Math.min(1, e.seenT + 0.25); } }
      else if (r >= 13) FX.after(rnd(0.05, 0.4), () => e.alert(d > 14, at)); else if (r > 5 || d < 3) e.suspect(x, z);
    }
  },
  // friends hear friends shooting
  cue(who) { if (G.time < (G.cueT || 0)) return; G.cueT = G.time + 0.5; for (const e of G.enemies) if (e !== who && !e.dead && !e.awake && !e.ambush && !e.T.boss && Math.hypot(e.x - who.x, e.z - who.z) < 20 && carry(e, who.x, who.z) < 18) FX.after(rnd(0.2, 0.9), () => e.alert(true, { ...(who.last || who.home) })); },
  // scripted: they hear you walk in
  wake(g) { for (const e of G.enemies) if (e.group === g && !e.dead) e.alert(); },
  // somebody just died: those who saw it take it personally
  shock(v, i = {}) {
    if (v.type === 'leech') return; let said = false;
    for (const e of G.enemies) if (e !== v && !e.dead && !e.T.boss && Math.hypot(e.x - v.x, e.z - v.z) < 14 && G.world.los(e.x, e.eyeY, e.z, v.x, v.y + 1, v.z, e.sec)) {
      if (e.awake) { e.fear += i.exec ? 0.7 : i.blast ? 0.5 : 0.3; if (!said) { said = true; bark(e, 'man', 0.4); } }
      else if (!e.ambush) { const p = G.player; v.found = true; FX.after(rnd(0.15, 0.5), () => e.alert(false, { x: p.x + rnd(-3, 3), z: p.z + rnd(-3, 3), y: p.y })); }
    }
  },

  // ---------------------------------------------------------------- the director
  // Can you see this spot, or are you close enough to feel cheated?
  watched(x, y, z) { const p = G.player, dx = x - p.camX, dz = z - p.camZ, d = Math.hypot(dx, dz) || 1; if (d < 5) return true; if ((dx * fwdX(p.yaw) + dz * fwdZ(p.yaw)) / d < 0.4) return false; return G.world.los(p.camX, p.camY, p.camZ, x, y + 0.5, z) || G.world.los(p.camX, p.camY, p.camZ, x, y + 1.7, z); },
  // Somebody walks in. He was told roughly where you are, no more
  arrive(type, x, z, group, line = 'come', y) {
    const W = G.world, N = G.nav, r = ETYPE[type].r, foot = (X, Z, s) => { const k = y === undefined ? -1 : N.idx(X, Z, y); return k >= N.n1 ? N.y[k] : W.fl(s, X, Z); }, free = (X, Z) => { const s = W.find(X, Z); return s && !s.drown && W.fits(X, Z, foot(X, Z, s), r, 1.6) && !G.enemies.some((e) => !e.dead && Math.hypot(e.x - X, e.z - Z) < r + e.r + 0.05); }; let X = x, Z = z; for (let i = 0; i < 30 && !free(X, Z); i++) { X = x + rnd(-1.1, 1.1); Z = z + rnd(-1.1, 1.1); } if (!free(X, Z)) { X = x; Z = z; }
    const p = G.player, e = new Enemy(type, X, Z, { group, y: foot(X, Z, W.find(X, Z)) }); G.enemies.push(e); e.awake = e.fresh = true; e.state = 'search'; e.last = { x: p.x + rnd(-3, 3), z: p.z + rnd(-3, 3), y: p.y }; e.lostT = 1.5; e.yaw = yawTo(p.x - X, p.z - Z); e.hunt = G.locked(); e.comeOut(); FX.after(rnd(0.6, 1.6), () => bark(e, line, line === 'come' ? 0.6 : 1)); return e;
  },
  // somebody falls out of a machine, in front of you and everyone, not at his best
  tumble(type, m, group) {
    const at = m.pop(), e = G.arrive(type, at.x, at.z, group, 'tumble'); e.y = at.y; e.kx = m.fx * 6; e.kz = m.fz * 6;
    if (type !== 'drone' && type !== 'kegger') { e.state = 'pain'; e.t = type === 'leech' ? 0.4 : 0.9; }
    if (m.hot) { e.hurt(e.hpMax * 0.4, { src: 'player', dx: 0, dz: 0, knock: 0 }); FX.burst('fx_smoke', 8, e.x, e.y + 0.8, e.z, 1, { size: 0.4, g: -0.5, life: 0.9, sec: e.sec }); }
    return e;
  },
  // the nearest reachable place to (x,z) that you cannot see
  outOfSight(x, z) { const N = G.nav, p = G.player, C = []; for (let i = 0; i < 160; i++) { const a = rnd(TAU), r = Math.sqrt(Math.random()) * 26, k = N.idx(x + Math.cos(a) * r, z + Math.sin(a) * r); if (k < 0 || !N.ok[k] || N.cost[k] > 1) continue; const q = { x: N.cx(k), z: N.cz(k), y: N.y[k] }; q.d = Math.hypot(q.x - x, q.z - z); if (Math.hypot(q.x - p.x, q.z - p.z) > 7) C.push(q); } C.sort((a, b) => a.d - b.d); let n = 0; for (const q of C) if (!G.watched(q.x, q.y, q.z)) { if (N.path(q.x, q.z, p.x, p.z, 6000, true, 0.8, undefined, p.y)) return q; if (++n > 5) break; } return null; },
  // scripted arrivals (bosses, alarms). They use G.via[wave] if there is one, and never appear in front of you
  spawnWave(n) { const via = G.via[n]; (G.waves[n] || []).forEach(([type, x, z], i) => G.lateQ.push({ t: 0.1 + i * 0.3, n: 0, type, x, z, via, group: 'w' + n })); G.waves[n] = null; },
  // A fight: the people already there, and a reserve who get sent for when things go badly.
  // squads: [[types], line]; the last one always comes last. doors: [{x, z}], where they can come from.
  fight(id, groups, o) {
    const s = o.squads.slice(), end = s.pop(); for (let i = s.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [s[i], s[j]] = [s[j], s[i]]; }
    G.chains.push({ id, set: new Set([...groups, 'r_' + id]), squads: [...s, end], stages: o.squads, doors: o.doors, inside: o.inside, low: o.low === undefined ? 2 : o.low, i: 0, k: 0, t: 3, gap: 0, stall: 0, q: [], done: o.done, begun: false, left() { return G.enemies.filter((e) => !e.dead && this.set.has(e.group)).length + this.q.length + this.squads.slice(this.i).reduce((n, q) => n + q[0].length, 0); } });
  },
  direct(dt) {
    const p = G.player;
    for (let i = G.lateQ.length - 1; i >= 0; i--) {
      const q = G.lateQ[i]; if ((q.t -= dt) > 0) continue; let at = null; if (q.via) at = pick(q.via.filter((v) => !G.watched(v.x, floorAt(v), v.z))); else if (!G.watched(q.x, floorAt(q), q.z)) at = q;
      if (!at && ++q.n > 4) at = G.outOfSight(q.x, q.z); if (at) { G.lateQ.splice(i, 1); G.arrive(q.type, at.x, at.z, q.group, 'come', at.y); } else q.t = 0.3;
    }
    if ((G.dirT -= dt) > 0) return; const step = (G.dirT = 0.25);
    for (const c of G.chains) {
      if (c.over || p.dead) continue; let n = 0, all = 0; for (const e of G.enemies) if (!e.dead && c.set.has(e.group)) { all++; if (e.awake) n++; } const inn = !c.inside || c.inside(p);
      if (!c.begun) { if (n || (c.k && inn)) c.begun = true; else continue; }
      // a fight must not fizzle because the last two are sulking in a corner: somebody comes to look, roughly where you are
      if (!inn || G.enemies.some((e) => !e.dead && e.awake && e.canSee)) c.cold = 0; else if ((c.cold = (c.cold || 0) + step) > 6 && !c.q.length) { c.cold = 2.5; const e = G.enemies.filter((e) => !e.dead && !e.post && !e.ambush && !e.T.boss && c.set.has(e.group) && flat(e, p) < 40).sort((a, b) => flat(a, p) - flat(b, p))[0], at = { x: p.x + rnd(-4, 4), z: p.z + rnd(-4, 4), y: p.y }; if (e && !e.awake) e.alert(true, at); else if (e) { e.last = at; e.lostT = 2; if (e.state === 'guard') e.state = 'search'; } else if (c.i < c.squads.length) c.hurry = true; }
      if (c.q.length) { // a squad on its way through the door, one at a time
        if ((c.gap -= step) > 0) continue; const q = c.q[0];
        if (q.m) { c.q.shift(); c.gap = 0.55; if (c.q[0] && c.q[0].m) c.q[0].m.stir(0.7); G.tumble(q.type, q.m, 'r_' + c.id); continue; }
        if (!G.watched(q.d.x, q.d.y, q.d.z)) { c.stall = 0; c.q.shift(); c.gap = 0.45; G.arrive(q.type, q.d.x, q.d.z, 'r_' + c.id, 'come', q.d.y); continue; }
        c.stall += step; const d = c.stall > 1 && (G.pickDoor(c) || (c.stall > 6 && G.outOfSight(p.x, p.z))); if (d) for (const r of c.q) r.d = { x: d.x, z: d.z, y: floorAt(d) }; continue;
      }
      if (c.i < c.squads.length && c.doors.some((d) => d.machine)) c.machines = c.doors.filter((d) => d.machine && d.machine.alive && Math.hypot(d.x - p.x, d.z - p.z) > 2.6);
      if (c.i >= c.squads.length) { if (!all) { c.over = true; G.slowmo(0.7); Rush.say('ROOM SERVICED', 2); Snd.play('secret'); p.score += 1500; if (c.done) FX.after(0.8, c.done); } continue; }
      c.t -= n ? step : step * 2; if (!inn) continue; const reeling = p.hp < 30 && p.sinceHurt < 6;
      // send for more when the room is going quiet: sooner if you are coasting, later if you are on your knees
      if (!c.hurry && (c.t > 0 || !(n === 0 || (n <= c.low && !reeling) || (n <= c.low + 2 && p.sinceHurt > 9)))) continue;
      if (c.machines && c.machines.length) { // out of the machines, wherever you are looking: they shake first
        const [types, line] = c.squads[c.i++], M = c.machines.map((d) => [Math.random(), d]).sort((a, b) => a[0] - b[0]).map((q) => q[1]), big = M.filter((d) => !d.small), used = [0, 0];
        c.q = types.map((type) => { const s = SMALL.has(type) ? 1 : 0, L = s ? (M.some((d) => d.small) ? M.filter((d) => d.small) : M) : big.length ? big : c.doors.filter((d) => d.machine && !d.small), d = L[used[s]++ % L.length]; return { type, m: d.machine }; });
        for (const q of c.q) q.m.stir(2); c.hurry = false; c.stall = 0; c.gap = 1.7; c.t = [11, 8, 5.5][G.opts.difficulty]; if (line) G.say(line); continue;
      }
      let d = G.pickDoor(c); if (!d) { if ((c.stall += step) < 5) continue; if (!(d = G.outOfSight(p.x, p.z))) continue; } c.stall = 0; c.hurry = false; c.lastDoor = d;
      const [types, line] = c.squads[c.i++], two = types.length > 3 && G.pickDoor(c); c.q = types.map((type, i) => { const a = two && i & 1 ? two : d; return { type, d: { x: a.x, z: a.z, y: floorAt(a) } }; }); c.gap = 0.2; c.t = [11, 8, 5.5][G.opts.difficulty]; if (line) G.say(line);
    }
  },
  pickDoor(c) {
    const p = G.player, L = c.doors.map((d) => ({ d, D: Math.hypot(d.x - p.x, d.z - p.z) })).filter((q) => q.D > 6 && !G.watched(q.d.x, floorAt(q.d), q.d.z)); for (const q of L) q.w = rnd(3) - Math.abs(q.D - 15) * 0.08 - (c.lastDoor === q.d ? 2.5 : 0);
    L.sort((a, b) => b.w - a.w); for (const q of L) if (G.nav.path(q.d.x, q.d.z, p.x, p.z, 14000, true, 0.8, floorAt(q.d), p.y)) return q.d; return null;
  },
  chainKill(e) { for (const c of G.chains) if (!c.over && c.set.has(e.group)) c.k++; },
  via: {}, lateQ: [], dirT: 0,
});
