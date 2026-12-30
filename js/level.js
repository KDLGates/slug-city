'use strict';
// ================================================================
// E1M1: LAST CALL. Sectors first, then props, then who lives there.
// Coordinates are metres: +x east, +z south. ct: null means open sky.
// ================================================================
const NORTH = 0, SOUTH = Math.PI, WEST = Math.PI / 2, EAST = -Math.PI / 2;

const LEVELS = [];
const M1_SECTORS = [
  // ---- outside
  { id: 'alley', rect: [-16, 5, -2, 9], f: 0, c: 12, ft: 'asphalt', ct: null, wt: 'brickd', band: [4, 'facadeB'], light: [0.33, 0.33, 0.5] },
  { id: 'road', poly: [[-2, 4], [40, 4], [44, 8], [44, 11], [40, 14], [-2, 14]], f: 0, c: 12, ft: 'asphalt', ct: null, wt: 'brickd', band: [4, 'facadeB'], light: [0.38, 0.37, 0.54] },
  // a raised terrace along the sausage shop: high ground, up the step or the ramp or over the edge
  { id: 'tstep', rect: [26, 0, 27, 4], f: 0.65, c: 12, ft: 'sidewalk', ct: null, wt: 'brick', band: [4, 'facadeA'], loT: 'concrete', light: [0.43, 0.38, 0.52], grime: 'street' },
  { id: 'terrace', rect: [27, 0, 36.8, 4], f: 1.1, c: 12, ft: 'sidewalk', ct: null, wt: 'brick', band: [4, 'facadeA'], loT: 'hazard', light: [0.46, 0.4, 0.52], grime: 'street' },
  { id: 'tramp', rect: [36.8, 0, 40, 4], f: 1.1, fs: [-0.28, 0, 36.8, 0], c: 12, ft: 'metalfloor', ct: null, wt: 'brick', loT: 'concrete', light: [0.43, 0.38, 0.52] },
  // back rooms the reserves come out of
  { id: 'sdoor1', rect: [32.2, -0.8, 33.6, 0], f: 1.1, c: 1.1, openC: 3.5, upT: 'doormetal', ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.5, 0.5, 0.5] },
  { id: 'back1', rect: [31.7, -3.5, 35.6, -0.8], f: 1.1, c: 3.9, ft: 'kitchentile', ct: 'ceil', wt: 'walltile', light: [0.6, 0.55, 0.5] },
  { id: 'sdoor2', rect: [20, 17, 21.4, 18], f: 0.2, c: 0.2, openC: 2.6, upT: 'doormetal', ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.5, 0.5, 0.5] },
  { id: 'back2', rect: [18.9, 18, 23.4, 20.5], f: 0.2, c: 2.9, ft: 'concrete', ct: 'ceildark', wt: 'corr', light: [0.55, 0.5, 0.45] },
  { id: 'sdoor3', rect: [2, 17, 3.4, 18], f: 0.2, c: 0.2, openC: 2.6, upT: 'doormetal', ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.5, 0.5, 0.5] },
  { id: 'back3', rect: [0.6, 18, 5.2, 21], f: 0.2, c: 2.9, ft: 'concrete', ct: 'ceildark', wt: 'corr', light: [0.55, 0.5, 0.45] },
  { id: 'sdoor4', rect: [44, 8.8, 44.8, 10.2], f: 0, c: 0, openC: 2.4, upT: 'doorwood', ft: 'carpet', ct: 'ceildark', wt: 'darkwood', light: [0.5, 0.45, 0.45] },
  { id: 'back4', rect: [44.8, 8, 47.8, 11], f: 0, c: 2.8, ft: 'carpet', ct: 'ceildark', wt: 'curtain', light: [0.6, 0.4, 0.45] },
  { id: 'sdoor5', rect: [50.4, -2, 51.8, -1.2], f: 0, c: 0, openC: 2.6, upT: 'doormetal', ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.5, 0.5, 0.5] },
  { id: 'back5', rect: [49.4, -1.2, 53, 1.8], f: 0, c: 2.9, ft: 'concrete', ct: 'ceildark', wt: 'corr', light: [0.55, 0.5, 0.45] },
  { id: 'sdoor6', rect: [53, -18.8, 54.4, -18], f: 0, c: 0, openC: 2.6, upT: 'doormetal', ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.5, 0.5, 0.5] },
  { id: 'back6', rect: [52, -21.6, 56, -18.8], f: 0, c: 2.9, ft: 'concrete', ct: 'ceildark', wt: 'corr', light: [0.55, 0.5, 0.45] },
  { id: 'burdoor1', rect: [71.2, -25, 72.8, -24], f: -0.4, c: -0.4, openC: 1.9, upT: 'membrane', ft: 'nestfloor', ct: 'nest', wt: 'nest', light: [0.6, 0.8, 0.4] },
  { id: 'burrow1', rect: [69.8, -28.4, 74.2, -25], f: -0.4, c: 2.6, ft: 'nestfloor', ct: 'nest', wt: 'nest', light: [0.7, 0.9, 0.5] },
  { id: 'burdoor2', rect: [71.2, 2, 72.8, 3], f: -0.4, c: -0.4, openC: 1.9, upT: 'membrane', ft: 'nestfloor', ct: 'nest', wt: 'nest', light: [0.6, 0.8, 0.4] },
  { id: 'burrow2', rect: [69.8, 3, 74.2, 6.4], f: -0.4, c: 2.6, ft: 'nestfloor', ct: 'nest', wt: 'nest', light: [0.7, 0.9, 0.5] },
  { id: 'walkN', rect: [-2, 0, 26, 4], f: 0.2, c: 12, ft: 'sidewalk', ct: null, wt: 'brick', band: [4, 'facadeA'], loT: 'concrete', light: [0.43, 0.38, 0.52] },
  { id: 'walkS', rect: [-2, 14, 40, 17], f: 0.2, c: 12, ft: 'sidewalk', ct: null, wt: 'brickd', band: [4, 'facadeC'], loT: 'concrete', light: [0.41, 0.38, 0.52] },
  // ---- Gus's Guns & Bait
  { id: 'shopdoor', rect: [11, 17, 13, 18], f: 0.2, c: 2.7, ft: 'planks', ct: 'ceildark', wt: 'planks', light: [0.6, 0.55, 0.5] },
  { id: 'shopwin', rect: [14, 17, 17, 18], f: 1.1, c: 2.7, ft: 'planks', ct: 'ceildark', wt: 'planks', light: [0.6, 0.55, 0.5] },
  { id: 'shop', rect: [6, 18, 18, 27], f: 0.2, c: 3.4, ft: 'planks', ct: 'ceil', wt: 'darkwood', light: [0.82, 0.74, 0.6] },
  { id: 'shelfdoor', rect: [18, 22.5, 18.5, 24], f: 0.2, c: 0.2, openC: 2.4, upT: 'shelf', ft: 'planks', ct: 'ceildark', wt: 'planks', light: [0.4, 0.4, 0.4] },
  { id: 'stash', rect: [18.5, 21, 22, 25.5], f: 0.2, c: 2.8, ft: 'metalfloor', ct: 'ceildark', wt: 'metal', light: [0.5, 0.36, 0.3], secret: true },
  // ---- garage with a car lift up to a sniper loft
  { id: 'garagedoor', rect: [26, 17, 31, 18], f: 0.2, c: 0.2, openC: 3.4, upT: 'garage', ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.5, 0.5, 0.55] },
  { id: 'garage', poly: [[24, 18], [34, 18], [34, 21], [31, 21], [31, 25], [34, 25], [34, 28], [24, 28]], f: 0.2, c: 7, ft: 'concrete', ct: 'ceildark', wt: 'corr', light: [0.55, 0.55, 0.6], fx: 'flicker' },
  { id: 'lift', rect: [31, 21, 34, 25], f: 0.2, c: 7, ft: 'metalfloor', ct: 'ceildark', wt: 'corr', loT: 'hazard', light: [0.62, 0.6, 0.55] },
  { id: 'loft', rect: [34, 19.5, 39, 28], f: 3.2, c: 6, ft: 'planks', ct: 'ceildark', wt: 'corr', loT: 'corr', light: [0.5, 0.48, 0.5] },
  { id: 'loftwin', rect: [35.5, 17, 38.5, 19.5], f: 4.15, c: 5.7, ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.5, 0.48, 0.55] },
  // ---- The Salt Lick
  { id: 'bardoor', rect: [14, -1, 17, 0], f: 0.2, c: 0.2, openC: 2.95, upT: 'doorclub', ft: 'carpet', ct: 'ceildark', wt: 'darkwood', light: [0.6, 0.45, 0.5] },
  { id: 'barwin1', rect: [6, -1, 10, 0], f: 1.2, c: 2.9, ft: 'darkwood', ct: 'ceildark', wt: 'darkwood', light: [0.6, 0.45, 0.5] },
  { id: 'barwin2', rect: [20, -1, 24, 0], f: 1.2, c: 2.9, ft: 'darkwood', ct: 'ceildark', wt: 'darkwood', light: [0.6, 0.45, 0.5] },
  { id: 'vipstep', rect: [23.3, -4, 24.5, -1], f: 0.68, c: 5, ft: 'carpet', ct: 'ceildark', wt: 'wainscot', loT: 'neonstrip', light: [0.62, 0.43, 0.46] },
  { id: 'vip', rect: [24.5, -4, 30, -1], f: 1.15, c: 5, ft: 'carpet', ct: 'ceildark', wt: 'curtain', loT: 'neonstrip', light: [0.66, 0.42, 0.5], grime: 'bar' },
  { id: 'bar', poly: [[4, -17], [30, -17], [30, -4], [23.3, -4], [23.3, -1], [4, -1]], f: 0.2, c: 5, ft: 'carpet', ct: 'ceildark', wt: 'wainscot', light: [0.62, 0.43, 0.4] },
  { id: 'barcounter', in: 'bar', rect: [6.2, -14, 7.2, -4], f: 1.3, c: 5, ft: 'planks', ct: 'ceildark', wt: 'wainscot', loT: 'darkwood', light: [0.85, 0.62, 0.5] },
  { id: 'ring', in: 'bar', rect: [16.5, -15, 28.5, -4.5], f: -0.15, c: 5, ft: 'stagewood', ct: 'ceildark', wt: 'neonstrip', light: [0.6, 0.45, 0.55] },
  { id: 'dance', in: 'ring', rect: [17.5, -14, 27.5, -5.5], f: -0.5, c: 6.6, ft: 'dance', ffx: 3, ct: 'ceildark', wt: 'neonstrip', loT: 'neonstrip', light: [0.6, 0.5, 0.7], fx: 'disco' },
  { id: 'stage', rect: [30, -15, 35, -4], f: 1.1, c: 5.6, ft: 'stagewood', ct: 'ceildark', wt: 'curtain', loT: 'darkwood', light: [0.85, 0.6, 0.55] },
  { id: 'stagestep', rect: [30, -4, 31.5, -2], f: 0.65, c: 5, ft: 'stagewood', ct: 'ceildark', wt: 'curtain', loT: 'darkwood', light: [0.7, 0.5, 0.5] },
  // ---- relief
  { id: 'wcdoor', mir: true, rect: [8.4, -18, 9.8, -17], f: 0.2, c: 0.2, openC: 2.6, upT: 'doorwood', ft: 'floortile', ct: 'ceil', wt: 'walltile', light: [0.6, 0.6, 0.6] },
  { id: 'wc', rect: [4, -26, 13, -18], f: 0.2, c: 3.2, ft: 'floortile', ct: 'ceil', wt: 'walltile', light: [0.82, 0.88, 0.84], fx: 'flicker' },
  { id: 'wcbreak', rect: [13, -24.6, 13.6, -23.3], f: 0.2, c: 0.2, openC: 2.2, upT: 'cracktile', ft: 'concrete', ct: 'concrete', wt: 'brick', light: [0.4, 0.4, 0.4] },
  { id: 'cache', rect: [13.6, -26, 16.7, -22], f: 0.2, c: 2.8, ft: 'concrete', ct: 'concrete', wt: 'brick', light: [0.4, 0.5, 0.36], secret: true },
  // ---- kitchen, vent, security office
  { id: 'kitdoor', rect: [20, -18, 21.8, -17], f: 0.2, c: 0.2, openC: 2.6, upT: 'doormetal', ft: 'kitchentile', ct: 'ceil', wt: 'walltile', light: [0.6, 0.6, 0.6] },
  { id: 'kitchen', rect: [17.5, -27, 29, -18], f: 0.2, c: 3.4, ft: 'kitchentile', ct: 'ceil', wt: 'walltile', light: [0.9, 0.84, 0.74] },
  { id: 'vent', rect: [29, -26, 33.5, -25], f: 0.7, c: 1.85, ft: 'metalfloor', ct: 'metal', wt: 'metal', light: [0.3, 0.32, 0.36] },
  { id: 'office', rect: [33.5, -28, 42, -19], f: 0.2, c: 3.2, ft: 'floortile', ct: 'ceil', wt: 'concrete', light: [0.68, 0.72, 0.78] },
  { id: 'officewin', rect: [37, -19, 41, -18], f: 1.25, c: 2.7, ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.5, 0.5, 0.6] },
  { id: 'officedoor', rect: [33.5, -19, 34.8, -18.2], f: 0.2, c: 0.2, openC: 2.6, upT: 'doormetal', ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.5, 0.5, 0.5] },
  { id: 'corridor', rect: [33.5, -18.2, 34.8, -15], f: 0.65, c: 3.3, ft: 'stagewood', ct: 'ceildark', wt: 'curtain', light: [0.45, 0.35, 0.36] },
  // ---- loading dock
  { id: 'dockdoor', rect: [35, -11, 36, -9], f: 1.1, c: 1.1, openC: 3.8, upT: 'doorblue', ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.5, 0.5, 0.6] },
  { id: 'platform', rect: [36, -16, 40, -5], f: 1.1, c: 12, ft: 'concrete', ct: null, wt: 'brick', band: [4, 'facadeA'], loT: 'hazard', light: [0.55, 0.5, 0.62] },
  { id: 'ramp', rect: [40, -9, 45, -7], f: 1.1, fs: [-0.22, 0, 40, 0], c: 12, ft: 'metalfloor', ct: null, wt: 'concrete', loT: 'concrete', light: [0.5, 0.48, 0.6] },
  { id: 'yard', poly: [[36, -18], [58, -18], [58, -6], [54, -2], [36, -2], [36, -5], [40, -5], [40, -7], [45, -7], [45, -9], [40, -9], [40, -16], [36, -16]], f: 0, c: 12, ft: 'asphalt', ct: null, wt: 'corr', band: [4, 'facadeC'], light: [0.41, 0.39, 0.54] },
  { id: 'breach', rect: [58, -14, 59.5, -9], f: 0, c: 0, openC: 4.6, upT: 'crackbrick', ft: 'nestfloor', ct: 'nest', wt: 'nest', light: [0.45, 0.6, 0.34] },
  // ---- the nest
  { id: 'arena', poly: [[59.5, -18], [64, -24], [80, -24], [85, -18], [85, -4], [80, 2], [64, 2], [59.5, -4]], f: -0.4, c: 10, ft: 'nestfloor', ct: 'nest', wt: 'nest', light: [0.95, 1.0, 0.8], fx: 'pulse' },
  { id: 'pool', in: 'arena', poly: [[70, -14], [74, -14], [76, -12], [76, -10], [74, -8], [70, -8], [68, -10], [68, -12]], f: -0.8, c: 10, ft: 'slime', ffx: 1, ct: 'nest', wt: 'nest', loT: 'nest', light: [0.7, 0.9, 0.4], hurt: 14 },
  { id: 'exitdoor', rect: [85, -12.2, 85.8, -9.8], f: -0.4, c: -0.4, openC: 2.4, upT: 'doormetal', ft: 'metalfloor', ct: 'ceildark', wt: 'metal', light: [0.6, 0.6, 0.6] },
  { id: 'exit', rect: [85.8, -13, 89.5, -9], f: -0.4, c: 2.8, ft: 'metalfloor', ct: 'ceillight', wt: 'metal', light: [0.95, 0.95, 0.9] },
];

const HINGED = ['doorclub', 'doorwood', 'doormetal', 'doorblue'];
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
      if (this.locked) { if (this.key && G.keys[this.key]) { this.locked = false; Snd.play('key'); G.navDirty(this.x0 - 1, this.z0 - 1, this.x1 + 1, this.z1 + 1); } else { Snd.play('locked', this); return G.say(this.key ? 'NEED A ' + this.key.toUpperCase() + ' KEYCARD.' : this.msg || 'LOCKED.'); } }
    }
    if (this.locked || this.shut) { if (!ai && this.shut) { Snd.play('locked', this); G.say('SEALED. SOMEBODY WANTS YOU TO STAY.'); } return; } if (this.open && !ai) { this.open = false; } else this.open = true; this.wait = this.auto; Snd.play('door', this);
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

const M1_OBJ = {
  start: 'KICK YOUR WAY OUT OF THE ALLEY', street: 'GET INSIDE THE SALT LICK', bar: 'FIND THE BLUE KEYCARD', dock: 'BACKSTAGE: BLUE DOOR TO THE LOADING DOCK',
  yard: 'BLOW UP THE TANKER. BREACH THE NEST.', nest: 'ENTER THE NEST', boss: 'EVICT DON ESCARGOT', exit: 'HIT THE EXIT BUTTON',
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

function buildM1() {

  // ---- moving parts
  new Door('bardoor'); new Door('garagedoor', { auto: 0, speed: 2.6 }); new Door('wcdoor'); new Door('kitdoor');
  for (let i = 1; i < 7; i++) new Door('sdoor' + i, { staff: true, auto: 2.5 }); for (const d of ['burdoor1', 'burdoor2']) new Door(d, { staff: true, auto: 3 });
  new Door('shelfdoor', { hidden: true, auto: 0, speed: 1.6 }); new Door('officedoor', { from: 'corridor', auto: 0 });
  new Door('dockdoor', { locked: true, key: 'blue', auto: 6 }); const exitDoor = new Door('exitdoor', { locked: true, msg: 'NOT UNTIL THE DON IS DONE.', auto: 0 });
  const lift = new Lift('lift', 3.2); new BreakWall('wcbreak'); new BreakWall('breach', { big: true, onBlow: () => { G.say('KNOCK KNOCK.'); G.setObjective('nest'); } }); const nestSeal = new Seal('breach', { push: [1, 0] });

  // ---- alley: teaches kick, crouch, cover
  S('fence', -2.3, 7, 1, { w: 2 }); S('dumpster', -8.6, 5.65, 0); S('trash', -10.6, 5.5); S('trash', -10.4, 8.55); S('crate', -5, 8.4); S('propane', -15.4, 8.4); S('streetlamp', -13.4, 5.15, 0, { c: [0.7, 0.8, 1] });
  S('poster', -6, 5.02, 0, { y: 1.0, t: 'poster1' }); S('poster', -12.2, 8.98, 2, { y: 1.0, t: 'poster2' }); P('bullets', -7, 8.2); P('shotgun', -9.4, 7.4); P('shells', -4.4, 6);
  S('bags', -7, 5.5, 0); S('bags', -12.7, 5.5, 0); S('bags', -3.2, 8.5, 2); S('firebarrel', -12.2, 8.5); S('poster', -9.6, 8.98, 2, { y: 1.5, w: 3.4, h: 1.06, t: 'graf1' }); S('poster', -14.4, 5.02, 0, { y: 1.2, w: 1.1, h: 1.38, t: 'adnuts' });
  // ---- street
  S('car', 7.5, 6.2, 0, { t: 'carred' }); S('car', 17.5, 11.2, 0, { t: 'carcab' }); S('car', 28.4, 7, 1, { t: 'carteal' }); S('car', 35.5, 11.8, 0, { t: 'carred' });
  S('barrier', 13, 8.2, 1); S('barrier', 22.6, 5.6, 1); S('barrier', 22.8, 10.4, 1); S('sandbags', 32.4, 8.2, 1); S('barrier', 38, 6.2, 1); S('barrel', 24.2, 12.9); S('barrel', 33.4, 4.6); S('crate', 11.6, 13.3); S('crate', 17.2, 15.6);
  S('hydrant', 4.6, 3.4); S('phone', 2.4, 0.32, 0); S('trash', 12.4, 0.5); S('trash', 19, 16.4); S('trash', 32.6, 1.4); S('dumpster', 34.6, 0.65, 0); S('vending', 24.6, 0.42, 0); S('sandbags', 30.4, 3.4, 0); S('crate', 35.8, 3.2); P('shells', 31, 1.4); P('snack', 36.4, 2);
  for (const x of [1, 12.8, 25, 37]) S('streetlamp', x, 3.6, 0, { flick: x === 12.8 || x === 37 });
  S('neon', 29.6, 0.1, 0, { y: 3.7, w: 4.6, h: 1.44, t: 'signsausage', c: [1, 0.55, 0.25], ly: -0.4, lr: 6, flick: true, tough: true }); S('neon', 34.4, 0.1, 0, { y: 3.7, w: 4, h: 1.25, t: 'signlaundry', c: [0.35, 0.8, 1], lr: 5, tough: true }); S('neon', 43.9, 9.5, 3, { y: 2.6, w: 2.7, h: 1.58, t: 'signmotel', c: [1, 0.35, 0.7], lr: 6, tough: true });
  S('neon', 21.6, 16.9, 2, { y: 2.75, w: 4.6, h: 1.01, t: 'signpipe', dark: true, tough: true }); S('neon', 3.2, 16.9, 2, { y: 2.6, w: 4, h: 1, t: 'signtow', dark: true, tough: true });
  S('manhole', 20.4, 9); S('manhole', 6.4, 9.6); S('manhole', 33.4, 10.4); S('firebarrel', 23.4, 16); S('firebarrel', 39, 1.3);
  for (const [x, z, r] of [[11, 0.55, 0], [27.2, 0.55, 0], [33.6, 16.3, 2], [15.4, 16.4, 2], [-0.6, 16.4, 2], [5.6, 16.4, 2]]) S('bags', x, z, r);
  for (const [x, z, r, t] of [[3.6, 0.02, 0, 'adplumb'], [11.6, 0.02, 0, 'adstiff'], [28.2, 0.02, 0, 'adbuffet'], [18.8, 16.98, 2, 'adwood'], [0.2, 16.98, 2, 'adoyster'], [34.6, 16.98, 2, 'adnuts']]) S('poster', x, z, r, { y: x === 28.2 ? 2 : 0.9, w: 1.1, h: 1.38, t });
  S('poster', 25.15, 0.02, 0, { y: 2.6, w: 2, h: 0.83, t: 'graf4' }); S('poster', 7.4, 16.98, 2, { y: 0.8, w: 3, h: 1.13, t: 'graf2' }); S('poster', 38.6, 0.02, 0, { y: 1.5, w: 1.5, h: 0.5, t: 'graf6' }); S('poster', 24.2, 16.98, 2, { y: 0.9, w: 2.8, h: 0.88, t: 'graf3' }); for (const x of [8.2, 21.4, 33]) S('streetlamp', x, 14.4, 2);
  S('neon', 15.5, 0.1, 0, { y: 3.15, w: 4.4, h: 1.38, t: 'signsalt', c: [1, 0.35, 0.75], ly: -0.6, lr: 8, lk: 1.2, flick: true, hp: 60 });
  S('neon', 13.2, 16.9, 2, { y: 2.95, w: 5.2, h: 1.62, t: 'signguns', c: [1, 0.85, 0.5], lr: 5, ly: 0, tough: true }); S('neon', 28.5, 16.9, 2, { y: 3.6, w: 5, h: 0.94, t: 'signgarage', c: [0.5, 0.7, 1], lr: 5, tough: true });
  S('poster', 12.9, 0.02, 0, { y: 0.9, t: 'poster3' }); S('poster', 18.2, 0.02, 0, { y: 0.9, t: 'poster3' }); S('poster', 22.3, 16.98, 2, { y: 1, t: 'poster2' }); 
  P('snack', 37.4, 15.6); P('bullets', 23.6, 2.2); P('grenades', 42.6, 9.5);
  // ---- gun shop
  S('glass', 15.5, 17.4, 0, { y: 1.1, w: 3, h: 1.6 }); S('counter', 9.5, 24.2, 0, { w: 3, t: 'darkwood' }); S('register', 10.6, 24.2, 2, { y: 1.25 }); S('shelf', 13.2, 21.6, 1); S('shelf', 16.2, 24.8, 0); S('shelf', 6.35, 21.4, 1, { w: 1.6 });
  S('poster', 9.4, 26.98, 2, { y: 1.1, w: 3.4, h: 1.8, t: 'gunrack' }); S('switch', 10.6, 18.03, 0, { y: 1.35, secs: ['shop'] }); S('tv', 8.5, 24.2, 2, { y: 1.25 }); S('poster', 17.98, 21.2, 3, { y: 1, t: 'poster2' });
  P('smg', 9.4, 25.5); S('poster', 6.02, 25.2, 1, { y: 1, w: 1.1, h: 1.38, t: 'adplumb' }); P('shells', 7.4, 25.8); P('vest', 17.3, 26.2); P('grenades', 19.6, 22); P('medkit', 21, 24.4); P('drum', 20, 25); P('shells', 21.2, 21.8);
  // ---- garage
  S('car', 28, 22.6, 1, { t: 'carteal' }); S('barrel', 24.7, 27.2); S('barrel', 25.5, 27.4); S('propane', 24.5, 18.7); S('cratemetal', 32.8, 26.6); S('crate', 25, 20.4); S('crate', 31.6, 19); S('shelf', 30.4, 27.65, 2);
  S('button', 33.93, 20.1, 3, { y: 1.3, label: 'CALL LIFT', act: () => lift.toggle() }); S('button', 36.5, 27.93, 2, { y: 4.3, label: 'CALL LIFT', act: () => lift.toggle() });
  S('glass', 37, 17.4, 0, { y: 4.15, w: 3, h: 1.55 }); S('crate', 38.3, 23.4); S('sofa', 38.5, 26, 3); P('launcher', 37, 22.6); S('poster', 24.02, 23, 1, { y: 1.1, w: 1.1, h: 1.38, t: 'adwood' }); S('poster', 24.02, 25.4, 1, { y: 1.1, w: 3, h: 0.94, t: 'graf3' }); P('drum', 35.2, 27); P('medkit', 38, 21); P('shells', 26, 25.6);
  // ---- the bar
  S('glass', 8, -0.5, 0, { y: 1.2, w: 4, h: 1.7 }); S('glass', 22, -0.5, 0, { y: 1.2, w: 4, h: 1.7 });
  S('ledge', 4.15, -9, 1, { y: 1.55, w: 7 }); S('ledge', 4.15, -9, 1, { y: 2.2, w: 7 }); for (let i = 0; i < 11; i++) { S('bottle', 4.16, -12.2 + i * 0.64, 0, { y: 1.61 }); if (i % 2 === 0) S('bottle', 4.16, -11.9 + i * 0.64, 0, { y: 2.26 }); }
  for (const z of [-12.6, -10.4, -7.4, -5]) S('bottle', 6.7, z, 0); for (const z of [-12.8, -11.2, -9.6, -8, -6.4, -4.8]) S('stool', 7.8, z, 0); S('register', 6.7, -8.8, 1); S('tv', 4.35, -3, 1, { y: 2.4 });
  S('table', 11.4, -4.2, 0); S('table', 11, -8.2, 1); S('table', 14.3, -9.6, 0); S('table', 14.4, -5.6, 1); S('table', 28.6, -1.9, 1); S('sofa', 26.6, -1.5, 2); S('sofa', 12.2, -1.5, 2); S('stool', 12.6, -5.2); S('stool', 14.2, -11, 0); S('stool', 10, -7);
  S('pooltable', 11.6, -13.4, 0); S('jukebox', 15.3, -16.6, 0); S('arcade', 4.5, -1.7, 1); S('vending', 18.6, -1.45, 2); S('switch', 17.5, -1.03, 2, { y: 1.35, secs: ['bar', 'ring', 'dance', 'barcounter'] });
  S('disco', 22.5, -9.75, 0, { y: 4.9 }); S('speaker', 31, -14.3, 3); S('speaker', 32.6, -7.2, 3); S('piano', 33.6, -13, 3); S('crate', 33.4, -5.2); S('barrier', 18.6, -9.8, 1); S('sofa', 25.2, -16.4, 0); S('sofa', 28.9, -13, 3, {});
  S('neon', 9.1, -16.95, 0, { y: 2.75, w: 1.4, h: 0.56, t: 'signwc', lr: 2.5, c: [0.5, 0.7, 1], tough: true }); S('neon', 20.9, -16.95, 0, { y: 2.75, w: 1.8, h: 0.55, t: 'signkitchen', lr: 2.5, c: [1, 0.7, 0.5], tough: true }); S('neon', 34.95, -10, 3, { y: 3.9, w: 1.3, h: 0.52, t: 'signexit', lr: 4, c: [0.4, 1, 0.5], tough: true });
  S('poster', 13.4, -16.98, 0, { y: 1.8, t: 'poster3' }); S('poster', 24, -16.98, 0, { y: 1.8, t: 'poster3' }); FX.lamp(11, 3.6, -6.4, 6, [1, 0.7, 0.4], 0.7); FX.lamp(11.6, 2.9, -13.4, 4.2, [0.9, 1, 0.6], 0.9); FX.lamp(5.2, 3, -9, 5, [1, 0.6, 0.35], 0.8);
  S('poster', 19.4, -16.98, 0, { y: 1.5, w: 1.1, h: 1.38, t: 'adstiff' }); S('poster', 26.6, -16.98, 0, { y: 1.6, w: 1.1, h: 1.38, t: 'adoyster' }); S('poster', 28.8, -1.02, 2, { y: 2.6, w: 1.1, h: 1.38, t: 'adnuts' }); P('bullets', 5, -5); P('snack', 14.4, -15.6); P('shells', 5.1, -13); P('medkit', 29.2, -16); P('drum', 34.2, -4.7);
  // ---- restroom
  S('mirror', 4.03, -21.6, 1, { y: 1.3, w: 3.8, h: 1.35 }); for (const z of [-22.8, -21.6, -20.4]) S('sink', 4.28, z, 1); for (const x of [6, 7.1, 8.2]) S('urinal', x, -25.8, 0);
  S('stall', 12.1, -21.5, 0, { w: 0.9 }); S('stall', 12.1, -19.9, 0, { w: 0.9 }); S('stall', 12.1, -23.1, 0, { w: 0.9 }); S('toilet', 12.6, -20.7, 3); S('toilet', 12.6, -22.3, 3); S('toilet', 12.6, -18.9, 3); S('propane', 12.6, -25.5); S('trash', 4.6, -18.7); S('poster', 9.9, -25.98, 0, { y: 1, t: 'poster2' });
  S('poster', 7.1, -25.97, 0, { y: 1.75, w: 2.4, h: 0.8, t: 'graf5' }); S('poster', 11, -18.03, 2, { y: 1.3, w: 2.2, h: 0.73, t: 'graf6' }); S('poster', 4.03, -24.8, 1, { y: 1.2, w: 2.4, h: 0.9, t: 'graf2' });
  P('launcher', 15.4, -24); P('vest', 15.4, -25.3); P('rockets', 15.6, -22.7); P('snack', 10, -19);
  // ---- kitchen
  S('counter', 22.6, -22.4, 0, { w: 2 }); S('counter', 19.6, -26.55, 0, { w: 1.3 }); S('microwave', 19.2, -26.6, 0, { y: 1.25 }); S('stove', 21.6, -26.55, 0); S('stove', 22.7, -26.55, 0); S('counter', 25.6, -26.55, 0, { w: 1.4 }); S('fridge', 17.95, -23.6, 1); S('fridge', 17.95, -22.5, 1);
  S('propane', 23.8, -26.4); S('propane', 28.6, -18.6); S('crate', 27.2, -22.6); S('crate', 27.6, -19.6); S('grate', 28.97, -25.5, 3, { y: 0.7, w: 1, h: 1.15 }); S('switch', 19.6, -18.03, 2, { y: 1.35, secs: ['kitchen'] }); S('sink', 28.7, -23.5, 3); S('bottle', 21.6, -22.4, 0, { y: 1.25 }); S('bottle', 23.4, -22.3, 0, { y: 1.25 });
  S('poster', 17.53, -20.4, 1, { y: 1.1, w: 1.1, h: 1.38, t: 'adbuffet' }); S('poster', 28.97, -21.2, 3, { y: 1.1, w: 1.1, h: 1.38, t: 'adoyster' });
  P('shells', 25.2, -25.4); P('grenades', 27.4, -26.2);
  // ---- security office
  S('camdesk', 41.5, -23.6, 3); S('counter', 37.4, -23.6, 1, { w: 1.4, t: 'darkwood' }); S('table', 39.6, -26.4, 0); S('shelf', 36.6, -27.65, 0); S('sofa', 34, -22.8, 1); S('switch', 35.4, -19.03, 2, { y: 1.35, secs: ['office'] }); S('glass', 39, -18.5, 0, { y: 1.25, w: 4, h: 1.45 }); S('bars', 39, -18.2, 0, { y: 1.25, w: 4, h: 1.45 }); S('vending', 40.6, -27.55, 0); S('poster', 33.53, -26.8, 1, { y: 1, t: 'poster1' });
  P('keyblue', 37.4, -23.6, 1.3); P('vest', 34.2, -20.4); P('bullets', 41.2, -20); P('medkit', 34.4, -27.2);
  // ---- loading dock
  S('tanker', 55, -11.5, 0); S('cratemetal', 38.6, -14.8); S('crate', 38.6, -6); S('crate', 39.3, -11.8); S('sandbags', 39.3, -9.6, 1); S('crate', 39.2, -12.95); S('dumpster', 44, -17.2, 0); S('barrel', 47.9, -16.6); S('barrel', 48.8, -16.2); S('barrel', 41, -3); S('barrier', 43.4, -12.4, 1); S('cratemetal', 47, -10.4); S('crate', 47, -11.7); S('crate', 47.1, -9.2); S('barrier', 49.8, -7, 0); S('sandbags', 50.6, -14, 1); S('car', 47.4, -4.1, 0, { t: 'carcab' }); S('cratemetal', 52, -4.4); S('barrier', 44.6, -15, 0); S('trash', 37, -17.2);
  S('streetlamp', 42.5, -17.6, 0); S('streetlamp', 52, -17.6, 0); S('streetlamp', 45, -2.4, 2); S('poster', 57.97, -16.4, 3, { y: 1, w: 1.4, h: 1.4, t: 'signhazard' }); S('poster', 57.97, -7.8, 3, { y: 1, w: 1.4, h: 1.4, t: 'signhazard' }); FX.lamp(55, 3.8, -7, 6, [1, 0.45, 0.3], 0.9);
  S('firebarrel', 42, -5); S('firebarrel', 56.6, -17.2); S('manhole', 44.6, -10.4); S('manhole', 50.4, -11.6); for (const [x, z] of [[38.2, -17.4], [46.4, -17.3], [37.4, -2.6], [57.2, -9]]) S('bags', x, z); S('poster', 36.03, -12.8, 1, { y: 1.2, w: 3, h: 0.94, t: 'graf1' }); S('poster', 48.6, -17.97, 0, { y: 1.1, w: 3.2, h: 1.2, t: 'graf2' }); S('poster', 42.6, -2.03, 2, { y: 1.2, w: 2.4, h: 1, t: 'graf4' });
  P('launcher', 37.2, -14.6); P('rockets', 37.2, -6.2); P('medkit', 37, -3); P('shells', 45.6, -17); P('drum', 53, -3.4); P('grenades', 57, -16.8); P('vest', 36.8, -16.9);
  // ---- nest
  for (const [x, z] of [[66, -17], [66, -5], [78.5, -17], [78.5, -5]]) S('column', x, z, 0, { h: 4.6 });
  S('lowwall', 63, -8, 1, {}); S('lowwall', 63, -14.4, 1, {}); S('lowwall', 72, -18.6, 0, { w: 1.8 }); S('lowwall', 72, -3.4, 0, { w: 1.8 }); S('lowwall', 81.4, -13.6, 1, {}); S('lowwall', 81.4, -8, 1, {}); S('barrel', 64.6, -22.2); S('barrel', 79, 0.6); S('barrel', 70, -22.6); S('barrel', 74, 1);
  S('button', 89.42, -11, 3, { y: 0.9, label: 'EXIT LEVEL', act: () => G.win() }); S('neon', 84.95, -11, 3, { y: 2.6, w: 1.4, h: 0.56, t: 'signexit', c: [0.4, 1, 0.5], lr: 5, tough: true });
  for (const [x, z] of [[62, -21], [83, -21], [83, -1], [62, -1], [72, -23]]) FX.lamp(x, 2.8, z, 12, [0.6, 0.95, 0.4], 1.1); FX.lamp(72, 2.2, -11, 14, [0.65, 1, 0.35], 1.2); FX.lamp(80, 4, -11, 11, [1, 0.8, 0.6], 0.6);
  for (const [t, x, z] of [['medkit', 65, -23], ['medkit', 80, -23], ['medkit', 65, 1], ['shells', 72, -20.4], ['drum', 72, -1.6], ['rockets', 61, -17], ['rockets', 83.6, -4.6], ['shells', 61, -5], ['drum', 83.6, -17.4], ['vest', 72, -23.2], ['grenades', 79.6, 1], ['bullets', 60.6, -11]]) P(t, x, z);

  // ---- regulars
  S('regular', 5.3, -7.4, 0, { who: 'dee', face: EAST, drop: [5.3, -6.2] }); S('regular', 32.4, -7.2, 0, { who: 'roxie', face: WEST }); S('regular', 10.2, -15.4, 0, { who: 'tess', face: SOUTH });
  S('regular', 8.4, 25.4, 0, { who: 'marge', face: NORTH, drop: [8.4, 26.2] }); S('regular', 30.2, 25.6, 0, { who: 'val', face: WEST, drop: [29.6, 24.8] });

  // ---- residents
  E('goon', 11, 9.5, WEST, { group: 'street', patrol: [[11, 9.5], [15.5, 7]] }); E('goon', 19.4, 6.4, WEST, { group: 'street' }); E('goon', 31, 12.4, WEST, { group: 'street2' }); E('goon', 35, 8, WEST, { group: 'street2', patrol: [[35, 8], [30.6, 5]] });
  E('marksman', 37, 18, NORTH, { group: 'loft', post: true, ambush: true }); E('goon', 36, 24, NORTH, { group: 'loftin' }); E('goon', 15, 20, WEST, { group: 'shop', ambush: true }); E('bruiser', 28, 26.6, NORTH, { group: 'garage' }); for (const [x, z] of [[25.4, 24], [26, 25.4], [30.4, 20]]) E('leech', x, z, NORTH, { group: 'garage' });
  E('goon', 10, -5.6, SOUTH, { group: 'bar' }); E('goon', 13.2, -11.6, WEST, { group: 'bar' }); E('goon', 22, -8, WEST, { group: 'bar' }); E('goon', 5.1, -8.8, EAST, { group: 'bar' }); E('enforcer', 32.6, -9.4, WEST, { group: 'bar' });
  E('goon', 11.7, -22.3, WEST, { group: 'wc', ambush: true }); for (const z of [-19.2, -20.9, -23.6]) E('leech', 11.4, z, WEST, { group: 'wc', ambush: true });
  E('goon', 25, -24.4, WEST, { group: 'kitchen' }); E('enforcer', 19.6, -23.6, SOUTH, { group: 'kitchen' }); E('kegger', 26.6, -20.6, WEST, { group: 'kitchen' });
  E('enforcer', 39.6, -21.4, WEST, { group: 'office' }); E('goon', 35.8, -26, WEST, { group: 'office' }); E('drone', 38.6, -25, WEST, { group: 'office' });
  E('goon', 45.4, -12.6, WEST, { group: 'yard' }); E('goon', 49, -9.6, WEST, { group: 'yard' }); E('goon', 48.6, -14.4, WEST, { group: 'yard' }); E('marksman', 56.4, -5.6, WEST, { group: 'yard' }); E('enforcer', 51.4, -6, WEST, { group: 'yard' }); E('bruiser', 52, -9.8, WEST, { group: 'yard' }); E('drone', 46, -6, WEST, { group: 'yard' }); E('drone', 52, -15, WEST, { group: 'yard' });
  G.bossE = E('boss', 79, -11, WEST, { ambush: true });

  G.waves = {
    arena1: [['goon', 72, -26.5], ['goon', 72, 4.6], ['drone', 72, -26.5], ['leech', 72, 4.6], ['leech', 72, -26.5], ['leech', 72, 4.6], ['leech', 72, -26.5]],
    arena2: [['enforcer', 72, -26.5], ['drone', 72, -26.5], ['drone', 72, 4.6], ['kegger', 72, 4.6], ['kegger', 72, -26.5], ['leech', 72, -26.5], ['leech', 72, 4.6], ['leech', 72, 4.6]],
  };
  G.via.arena1 = G.via.arena2 = [{ x: 72, z: -26.6 }, { x: 72, z: 4.6 }];
  const drop = reward, at = (...l) => l.map(([x, z]) => ({ x, z }));
  G.fight('street', ['street', 'street2'], { doors: at([33.6, -2.2], [21.2, 19.3], [2.9, 19.6], [46.4, 9.5]), done: drop(['medkit', 'shells']), squads: [
    [['goon', 'goon'], 'DOOR. THEY HAVE DOORS NOW.'], [['leech', 'leech', 'leech', 'leech', 'leech'], 'SOMETHING WET IS COMING. AGAIN.'], [['kegger', 'goon', 'kegger'], 'WHO ORDERED THE KEGS?']] });
  G.fight('bar', ['bar'], { inside: (p) => p.x > 3 && p.x < 36 && p.z < -0.5, doors: at([25.6, -20], [21, -24.6], [7, -22.4], [34.1, -17], [15.4, 7]), done: drop(['medkit', 'drum', 'vest', 'shells']), squads: [
    [['leech', 'leech', 'leech', 'leech', 'leech'], 'THE DANCE FLOOR HAS CRABS. NO. WORSE.'], [['goon', 'kegger', 'goon'], 'SECOND SHIFT JUST CLOCKED IN.'], [['shellback', 'goon'], 'THEY BROUGHT PROTECTION. SENSIBLE.'], [['bruiser', 'kegger'], 'HERE COMES THE BIG FELLA.']] });
  G.fight('yard', ['yard'], { doors: at([51.2, 0.4], [54, -20.4], [34.1, -17]), inside: (p) => ['yard', 'platform', 'ramp'].includes(p.sec.id), done: drop(['medkit', 'rockets', 'drum']), squads: [
    [['kegger', 'kegger', 'goon'], 'MORE KEGS. MY KIND OF PARTY.'], [['leech', 'leech', 'leech', 'leech', 'leech'], 'WIPE YOUR FEET, BOYS. FOOT.'], [['shellback', 'goon', 'goon'], 'NIGHT SHIFT. BRING IT.']] });
  G.zones.push({ x0: 14, x1: 44, z0: 0, z1: 17, fn: () => { G.wake('loft'); G.say('RED DOT. SOMEBODY LIKES ME.'); } });
  G.secCams = [{ name: 'STREET', x: -1.5, y: 5.5, z: 1, yaw: -1.9, pitch: -0.35 }, { name: 'BAR', x: 29.5, y: 4.6, z: -1.6, yaw: 1.0, pitch: -0.35 }, { name: 'LOADING DOCK', x: 57.5, y: 6, z: -6.6, yaw: 1.15, pitch: -0.4 }, { name: 'THE NEST??', x: 62, y: 5.5, z: -20, yaw: -2.1, pitch: -0.35 }];

  // ---- what happens when you walk into places
  const enter = {
    road: () => { G.setObjective('street'); }, walkN: () => G.checkpoint('road'), shop: () => { G.wake('shop'); },
    garage: () => G.checkpoint('garage'), bar: () => { G.setObjective('bar'); G.checkpoint('bar'); G.say('SMELLS LIKE BRINE AND BAD DECISIONS.'); },
    wc: () => { G.wake('wc'); G.say('OCCUPIED!'); }, office: () => G.checkpoint('office'), platform: () => { G.setObjective('yard'); G.checkpoint('platform'); }, breach: () => G.setObjective('boss'),
  };
  // the Don waits until you are properly inside, then shuts the door behind you
  zone(61.4, -24, 85, 2, () => { G.checkpoint('arena'); nestSeal.close(); G.setObjective('boss'); Snd.play('stinger'); Snd.play('roar', G.bossE); G.bossE.awake = true; G.say('"YOU TRACK SALT INTO MY HOUSE? NOBODY LEAVES."'); Music.cue(1); });
  wireLevel(enter);
  G.onBossDead = () => { nestSeal.open(); exitDoor.free(); G.setObjective('exit'); G.say("BAR'S CLOSED, DON."); for (const e of G.enemies) if (!e.dead && String(e.group).startsWith('warena')) e.hurt(999, { blast: true, src: 'player', dx: 0, dz: 0 }); };
}

LEVELS.push({
  id: 'E1M1', name: 'LAST CALL', par: '9:00', rain: 0.2, sectors: M1_SECTORS, obj: M1_OBJ, loud: [4, -17, 35, -1], start: [-13.2, 7, EAST], first: 'start', keyObj: { blue: 'dock' }, music: 0, looks: ['goon', 'goonb'], build: buildM1,
  marks: [['walkN', 'gr_outline', 27.6, 2, 1.7], ['road', 'gr_tyre', 24, 9, 4], ['road', 'gr_tyre', 9, 10.4, 4], ['yard', 'gr_tyre', 48.6, -8.2, 4], ['stage', 'gr_outline', 33, -9.6, 1.5]],
  won: 'The Don is a stain, but his ledger survived. Every dirty dollar on 9th goes through one place: THE WET SPOT. Laundromat in front, bathhouse in back, happy endings by appointment.',
});
