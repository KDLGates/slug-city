'use strict';
// ================================================================
// E1M4: BIG RICHARD'S. Gift shop, packing floor, freezer, smokehouse,
// foreman's office, and the grill. Conveyors end in grinders; anything
// that can be kicked can be kicked in.
// ================================================================
Object.assign(CAST, {
  frankie: { name: 'FRANKIE', gift: ['burner', 'BURNS HOT, KICKS HARD, NEVER CALLS. TAKE IT.'], busy: ['WATCH THE KNIVES!', 'I HAVE A CLEAVER AND A BAD MOOD!'],
    chat: [
      [['', 'TWELVE YEARS HEAD BUTCHER. HE CALLS ME "LITTLE LADY".'], ['YOU', 'WHAT DO YOU CALL HIM?'], ['', 'EIGHT CUTS, TWO ROASTS AND A STOCK.']],
      [['YOU', 'IS HE REALLY THAT BIG?'], ['', 'HE NAMED HIMSELF, HONEY. DRAW YOUR OWN CONCLUSIONS.']],
      [['', 'HE CHARGES STRAIGHT AND NEVER LOOKS.'], ['YOU', 'SO I PUT SOMETHING SOLID IN HIS WAY.'], ['', 'FIRST MAN TODAY TO FINISH MY THOUGHT CORRECTLY.']],
      [['YOU', 'I COULD GRILL SOMETHING FOR YOU SOMETIME.'], ['', 'YOU WILL POKE IT EVERY TEN SECONDS AND CALL IT COOKING.'], ['YOU', '...THAT IS COOKING.']],
    ] },
});

const M4_SECTORS = [
  { id: 'wharf', rect: [-14, 0, 6, 14], f: 0, c: 12, ft: 'planks', ct: null, wt: 'factory', light: [0.4, 0.38, 0.54], grime: 'street' },
  { id: 'giftdoor', rect: [6, 6, 7, 8], f: 0, c: 0, openC: 2.75, upT: 'doorclub', ft: 'floortile', ct: 'ceildark', wt: 'meatwall', light: [0.7, 0.65, 0.6] },
  { id: 'giftwin', rect: [6, 1.4, 7, 4.6], f: 1.1, c: 2.8, ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.7, 0.65, 0.6] },
  { id: 'gift', rect: [7, 1, 19, 13], f: 0, c: 3.5, ft: 'floortile', ct: 'ceil', wt: 'meatwall', light: [0.86, 0.76, 0.66], grime: 'shop' },
  { id: 'floordoor', rect: [19, 6, 20, 8], f: 0, c: 0, openC: 2.75, upT: 'doormetal', ft: 'factfloor', ct: 'ceildark', wt: 'metal', light: [0.6, 0.55, 0.5] },
  { id: 'mezz', poly: [[48.6, 10], [52, 10], [52, 22], [34, 22], [34, 18.4], [48.6, 18.4]], f: 1.65, c: 8, ft: 'metalfloor', ct: 'ceildark', wt: 'factory', loT: 'hazard', light: [0.62, 0.54, 0.5], grime: 'shop' },
  ...[[31, 18.4, 32, 22, 0.42], [32, 18.4, 33, 22, 0.84], [33, 18.4, 34, 22, 1.26], [48.6, 8.2, 52, 8.8, 0.42], [48.6, 8.8, 52, 9.4, 0.84], [48.6, 9.4, 52, 10, 1.26]].map(([a, b, c, d, f], i) => ({ id: 'ms' + i, rect: [a, b, c, d], f, c: 8, ft: 'metalfloor', ct: 'ceildark', wt: 'factory', loT: 'metal', light: [0.6, 0.52, 0.48] })),
  { id: 'plant', poly: [[20, -10], [52, -10], [52, 8.2], [48.6, 8.2], [48.6, 18.4], [31, 18.4], [31, 22], [20, 22]], f: 0, c: 8, ft: 'factfloor', ct: 'ceildark', wt: 'factory', light: [0.6, 0.5, 0.46], grime: 'wet' },
  { id: 'beltA', in: 'plant', rect: [24, -4.4, 48, -2], f: 0.45, c: 8, ft: 'beltx', ffx: 4, ct: 'ceildark', wt: 'factory', loT: 'hazard', light: [0.7, 0.58, 0.5], push: [2.4, 0] },
  { id: 'grindA', in: 'beltA', rect: [44.6, -4.1, 47.7, -2.3], f: 0.05, c: 8, ft: 'blades', ffx: 6, ct: 'ceildark', wt: 'metal', loT: 'metal', light: [1, 0.4, 0.3], hurt: 55, grind: true },
  { id: 'beltB', in: 'plant', rect: [24, 13.6, 48, 16], f: 0.45, c: 8, ft: 'beltx', ffx: 5, ct: 'ceildark', wt: 'factory', loT: 'hazard', light: [0.7, 0.58, 0.5], push: [-2.4, 0] },
  { id: 'grindB', in: 'beltB', rect: [24.3, 13.9, 27.4, 15.7], f: 0.05, c: 8, ft: 'blades', ffx: 6, ct: 'ceildark', wt: 'metal', loT: 'metal', light: [1, 0.4, 0.3], hurt: 55, grind: true },
  // ---- cold and hot
  { id: 'frzdoor', rect: [28, -11, 30, -10], f: 0, c: 0, openC: 2.75, upT: 'doormetal', ft: 'frost', ct: 'ceildark', wt: 'frost', light: [0.6, 0.7, 0.8] },
  { id: 'freezer', rect: [21, -26, 37, -11], f: 0, c: 3.8, ft: 'frost', ct: 'frost', wt: 'frost', light: [0.5, 0.6, 0.72], ice: true },
  { id: 'frzback', rect: [37, -20, 38.5, -18], f: 0, c: 0, openC: 2.6, upT: 'doormetal', ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.6, 0.55, 0.5] },
  { id: 'smkdoor', rect: [42, -11, 44, -10], f: 0, c: 0, openC: 2.75, upT: 'doormetal', ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.6, 0.5, 0.45] },
  { id: 'smoke', rect: [38.5, -26, 53, -11], f: 0, c: 4.2, ft: 'factfloor', ct: 'charred', wt: 'brick', light: [0.62, 0.38, 0.26], grime: 'shop' },
  { id: 'stashdoor', rect: [53, -24, 54, -22.6], f: 0, c: 0, openC: 2.2, upT: 'crackbrick', ft: 'concrete', ct: 'concrete', wt: 'brick', light: [0.4, 0.4, 0.4] },
  { id: 'stash4', rect: [54, -26, 59, -20.6], f: 0, c: 2.8, ft: 'concrete', ct: 'ceildark', wt: 'brick', light: [0.6, 0.46, 0.36], secret: true },
  // ---- south side
  { id: 'cutdoor', rect: [28, 22, 30, 23], f: 0, c: 0, openC: 2.75, upT: 'doormetal', ft: 'kitchentile', ct: 'ceil', wt: 'meatwall', light: [0.6, 0.6, 0.6] },
  { id: 'cut', rect: [21, 23, 37, 34], f: 0, c: 3.5, ft: 'kitchentile', ct: 'ceil', wt: 'meatwall', light: [0.84, 0.8, 0.76], grime: 'wet' },
  { id: 'cabdoor', rect: [44, 22, 45.6, 23], f: 1.65, c: 1.65, openC: 4.2, upT: 'doorblue', ft: 'planks', ct: 'ceil', wt: 'wainscot', light: [0.6, 0.55, 0.5] },
  { id: 'cab', rect: [39, 23, 53, 33], f: 1.65, c: 4.85, ft: 'carpet', ct: 'ceil', wt: 'wainscot', light: [0.74, 0.6, 0.48], grime: 'shop' },
  // ---- to the grill
  { id: 'goldgate', rect: [52, 4.4, 53.5, 7.8], f: 0, c: 0, openC: 3.4, upT: 'garage', ft: 'metalfloor', ct: 'ceildark', wt: 'metal', light: [0.6, 0.55, 0.5] },
  { id: 'prep', rect: [53.5, 0, 63, 12], f: 0, c: 3.8, ft: 'kitchentile', ct: 'ceil', wt: 'meatwall', light: [0.86, 0.76, 0.66], grime: 'wet' },
  { id: 'grillgate', rect: [63, 4, 64.5, 8], f: 0, c: 3.4, ft: 'metalfloor', ct: 'ceildark', wt: 'metal', light: [0.8, 0.5, 0.35] },
  { id: 'grill', poly: [[64.5, -8], [70, -14], [90, -14], [95.5, -8], [95.5, 20], [90, 26], [70, 26], [64.5, 20]], f: 0, c: 11, ft: 'factfloor', ct: 'ceildark', wt: 'factory', light: [0.74, 0.52, 0.42] },
  { id: 'hot1', in: 'grill', rect: [69, -7.5, 75, -2], f: 0, c: 11, ft: 'hotplate', ct: 'ceildark', wt: 'metal', light: [0.6, 0.42, 0.36], hot: 0.01 },
  { id: 'hot2', in: 'grill', rect: [85, -7.5, 91, -2], f: 0, c: 11, ft: 'hotplate', ct: 'ceildark', wt: 'metal', light: [0.6, 0.42, 0.36], hot: 4.5 },
  { id: 'hot3', in: 'grill', rect: [69, 14, 75, 19.5], f: 0, c: 11, ft: 'hotplate', ct: 'ceildark', wt: 'metal', light: [0.6, 0.42, 0.36], hot: 4.5 },
  { id: 'hot4', in: 'grill', rect: [85, 14, 91, 19.5], f: 0, c: 11, ft: 'hotplate', ct: 'ceildark', wt: 'metal', light: [0.6, 0.42, 0.36], hot: 0.01 },
  { id: 'sdoor1', rect: [78.2, -15, 79.8, -14], f: 0, c: 0, openC: 2.7, upT: 'doormetal', ft: 'factfloor', ct: 'ceildark', wt: 'metal', light: [0.6, 0.5, 0.45] },
  { id: 'back1', rect: [76.6, -18.4, 81.4, -15], f: 0, c: 3, ft: 'kitchentile', ct: 'ceil', wt: 'meatwall', light: [0.7, 0.6, 0.5] },
  { id: 'sdoor2', rect: [78.2, 26, 79.8, 27], f: 0, c: 0, openC: 2.7, upT: 'doormetal', ft: 'factfloor', ct: 'ceildark', wt: 'metal', light: [0.6, 0.5, 0.45] },
  { id: 'back2', rect: [76.6, 27, 81.4, 30.4], f: 0, c: 3, ft: 'kitchentile', ct: 'ceil', wt: 'meatwall', light: [0.7, 0.6, 0.5] },
  { id: 'enddoor', rect: [95.5, 5, 96.5, 7], f: 0, c: 0, openC: 2.7, upT: 'doormetal', ft: 'metalfloor', ct: 'ceildark', wt: 'metal', light: [0.6, 0.6, 0.6] },
  { id: 'dawn', rect: [96.5, 1, 104, 11], f: 0, c: 1.15, ft: 'planks', ct: null, wt: 'planks', light: [1.1, 0.8, 0.66] },
];

function buildM4() {
  new Door('giftdoor', { auto: 0 }); new Door('floordoor'); new Door('frzdoor'); new Door('frzback'); new Door('smkdoor'); new Door('cutdoor'); new Door('cabdoor', { locked: true, key: 'red', auto: 0 }); new Door('goldgate', { locked: true, key: 'gold', auto: 0, speed: 3 });
  for (const d of ['sdoor1', 'sdoor2']) new Door(d, { staff: true, auto: 3 });
  const end = new Door('enddoor', { locked: true, msg: 'NOT BEFORE THE MAIN COURSE.', auto: 0 }); new BreakWall('stashdoor'); const pit = new Seal('grillgate', { tex: 'garage', push: [1, 0] });

  // ---- wharf
  S('crate', -6, 3); S('crate', -6, 4.2); S('cratemetal', -1, 10.4); S('meatbin', 2.4, 12.6, 2); S('barrier', -2.6, 5.6, 1); S('barrier', 2.6, 8.4, 1); S('dumpster', -10, 0.65, 0); S('streetlamp', -7, 13.7, 2); S('streetlamp', 3, 0.3, 0, { flick: true }); S('bollard', -13.4, 4); S('bollard', -13.4, 10); S('firebarrel', -3.6, 13); S('bags', 0.6, 0.6); S('barrel', 5.2, 12.8); S('fishrack', -10.6, 13, 2);
  S('neon', 5.9, 7, 3, { y: 3.1, w: 7, h: 3.06, t: 'signrich', c: [1, 0.5, 0.2], lr: 10, lk: 1.3, ly: -0.3, tough: true }); S('glass', 6.5, 3, 1, { y: 1.1, w: 3.2, h: 1.7 }); S('poster', -5, 0.02, 0, { y: 0.9, w: 1.1, h: 1.38, t: 'adinches' }); S('poster', 1, 13.98, 2, { y: 1.2, w: 3, h: 0.94, t: 'graf7' }); S('poster', -13.98, 7, 1, { y: 1, w: 1.1, h: 1.38, t: 'adtool' }); P('shells', -4.6, 1.2); P('bullets', 4.8, 1.2); P('drum', -11.8, 12.6);
  // ---- gift shop
  S('footlong', 13, 7, 1); S('shelf', 10, 1.35, 0); S('shelf', 15.6, 1.35, 0); S('shelf', 10.4, 10, 1, { w: 1.4 }); S('counter', 16.6, 4.4, 1, { w: 1.5, t: 'darkwood' }); S('register', 16.6, 4, 3, { y: 1.05 }); S('lovetest', 7.45, 9.8, 1); S('vending', 7.45, 11.4, 1); S('table', 16, 10.8, 0); S('table', 9.6, 4.2, 1); S('switch', 18.97, 9.4, 3, { y: 1.35, secs: ['gift'] }); S('poster', 13, 12.98, 2, { y: 1.3, w: 3, h: 1.25, t: 'signsafety' }); S('poster', 18.98, 11.4, 3, { y: 1, w: 1.1, h: 1.38, t: 'adinches' }); P('footlong', 9.6, 6.6); P('footlong', 17.8, 2.2); P('vest', 8, 12.3);
  // ---- packing floor
  for (const [x, z] of [[26, 2], [32, 4.6], [40, 2], [46, 6], [30, 10], [38, 9.4]]) S('meatbin', x, z, x & 1); for (const [x, z, r] of [[23, 6, 1], [28, 6.4, 1], [35, 7, 0], [43, 9.6, 0], [35.6, 0.6, 0], [49.6, 2, 1], [22.6, 11, 0], [40, 18.8, 0], [45.4, 18.8, 0], [28, 18.2, 0], [36, -7, 0], [46.4, -7.4, 0]]) S('barrier', x, z, r); S('cratemetal', 50.8, 10.6); S('cratemetal', 50.8, 11.9); S('crate', 21, 20.6); S('crate', 22.2, 20.8); S('crate', 44, 4.4); for (const [x, z] of [[20.8, -9.2], [51.2, -9.2], [51.2, 21.2], [26, 21.2]]) S('barrel', x, z); S('propane', 41.6, 5.6);
  for (const x of [27, 30.4, 33.8, 37.2, 40.6]) { S('links', x, -3.2, 0); S('links', x + 1.6, 14.8, 0); } S('neon', 46, -9.9, 0, { y: 3, w: 3.4, h: 1.42, t: 'signsafety', c: [0.8, 1, 0.7], lr: 6, tough: true }); S('neon', 29, -9.9, 0, { y: 3, w: 3, h: 1, t: 'signmeat', c: [1, 0.4, 0.4], lr: 5, tough: true }); S('poster', 38, 21.98, 2, { y: 2.8, w: 3, h: 0.94, t: 'graf3' }); S('poster', 51.98, 15, 3, { y: 2.8, w: 3, h: 0.75, t: 'graf8' }); S('poster', 20.02, 14, 1, { y: 1, w: 1.1, h: 1.38, t: 'admanly' });
  for (const [x, z, c] of [[28, -6, [1, 0.6, 0.35]], [42, -6, [1, 0.6, 0.35]], [28, 8, [1, 0.75, 0.5]], [44, 10, [1, 0.75, 0.5]], [36, 18.6, [1, 0.6, 0.35]]]) FX.lamp(x, 5, z, 11, c, 0.9); FX.lamp(46.2, 1.6, -3.2, 5, [1, 0.25, 0.15], 1); FX.lamp(25.8, 1.6, 14.8, 5, [1, 0.25, 0.15], 1);
  for (const [t, x, z] of [['medkit', 21, -7], ['shells', 48, 20.6], ['drum', 34, 12], ['medkit', 50.6, 17.6], ['grenades', 38, -8.8], ['bullets', 24.6, 20.6], ['fuel', 50.6, -7], ['shells', 21, 16]]) P(t, x, z);
  // ---- freezer
  for (const z of [-14.4, -17.4, -20.4, -23.4]) for (const x of [24, 27, 30.6, 33.6]) S('links', x, z, z === -17.4 ? 1 : 0); S('cratemetal', 22, -13); S('cratemetal', 26, -22); S('crate', 32.4, -16); S('crate', 28.4, -18.8); S('barrier', 35, -22.4, 1); S('icebox', 21.6, -19, 1); S('fishrack', 29, -25.5, 0); FX.lamp(29, 3, -18, 12, [0.6, 0.85, 1], 0.8); P('keyred', 23, -24.6); P('vest', 36, -25); P('shells', 36, -12); P('medkit', 21.8, -11.8); P('drum', 32, -25);
  // ---- smokehouse
  for (const [x, z] of [[42, -15], [46, -15], [42, -20], [46, -20], [50, -17.6]]) S('links', x, z, 0); for (const [x, z] of [[40, -25], [48.6, -12], [52.2, -19.6]]) S('firebarrel', x, z); S('stove', 44, -25.5, 0); S('stove', 45.1, -25.5, 0); S('boiler', 50.6, -24, 0, { h: 4 }); S('steamjet', 44, -17.6, 0, { t: 1 }); S('steamjet', 40.4, -13, 0, { t: 3 }); S('barrier', 47.6, -22.4, 1); S('crate', 40, -21.4); S('barrel', 39.2, -12); P('rockets', 52.2, -12.2); P('fuel', 39.4, -24); P('medkit', 52, -21.4); P('drum', 47.6, -25.4);
  P('rockets', 55, -25); P('rockets', 56.2, -25); P('vest', 58, -25); P('medkit', 58.2, -21.6); P('launcher', 57, -23); P('footlong', 55, -21.4); S('cash', 58.2, -23.4); S('poster', 58.98, -24.6, 3, { y: 1, t: 'poster1' });
  // ---- cutting room
  S('counter', 26, 27, 0, { w: 2 }); S('counter', 32, 29.4, 0, { w: 2 }); S('meatbin', 23, 32.8); S('meatbin', 35.4, 24.6, 1); S('fridge', 21.45, 27, 1); S('fridge', 21.45, 28.2, 1); S('links', 24, 30.6, 0); S('links', 29.4, 32, 0); S('sink', 36.72, 30, 3); S('shelf', 32.6, 33.65, 2); S('propane', 21.6, 33.4); P('medkit', 36, 33.2); P('shells', 26.6, 33); P('grenades', 36.4, 27); S('poster', 29, 33.98, 2, { y: 1.3, w: 3, h: 1, t: 'signmeat' });
  // ---- foreman's office
  S('counter', 46, 28.4, 0, { w: 1.6, t: 'darkwood' }); S('sofa', 40, 31.4, 1); S('sofa', 52, 27, 3); S('safe', 52.4, 31.8, 3, { loot: ['vest', 'rockets', 'fuel'] }); S('piano', 41, 23.9, 0); S('jukebox', 39.4, 27.6, 1); S('cash', 49.8, 32.2); S('cash', 48.8, 32.3); S('tv', 46.8, 28.4, 2, { y: 2.7 }); S('pooltable', 42.6, 30.4, 0); S('fountain', 51.8, 24); S('switch', 46.4, 23.03, 0, { y: 3, secs: ['cab'] }); S('poster', 46, 32.98, 2, { y: 2.3, w: 1.8, h: 2.2, t: 'poster1' }); P('keygold', 45.4, 28.4, 2.77); P('medkit', 52.2, 29.4); P('drum', 39.8, 24);
  // ---- prep
  S('counter', 58, 2, 0, { w: 2 }); S('stove', 61, 0.45, 0); S('stove', 62.1, 0.45, 0); S('fridge', 54, 1.4, 1); S('table', 57, 9.4, 0); S('meatbin', 60.6, 11.2, 2); for (const [t, x, z] of [['medkit', 54.4, 10.6], ['medkit', 55.6, 11.2], ['vest', 62.2, 10.8], ['shells', 57.6, 3.4], ['shells', 58.6, 3.4], ['drum', 59.6, 3.4], ['drum', 60.4, 3.4], ['rockets', 62.2, 2.4], ['rockets', 62.2, 3.2], ['grenades', 56.4, 3.4], ['fuel', 61.4, 8.8], ['footlong', 54.2, 4]]) P(t, x, z);
  S('neon', 62.9, 9.4, 3, { y: 2.9, w: 1.6, h: 0.72, t: 'signrich', c: [1, 0.5, 0.2], lr: 4, tough: true });
  // ---- the grill. Columns are for him, not for you
  for (const [x, z] of [[72, 3], [72, 9.4], [80, -5], [80, 17], [88, 3], [88, 9.4]]) S('column', x, z, 0, { h: 6.4 }); for (const [x, z, r] of [[67.4, -5, 1], [67.4, 17, 1], [80, -11.4, 0], [80, 23.4, 0], [93, -5, 1], [93, 17, 1]]) S('lowwall', x, z, r, { t: 'meatwall', w: 1.3 }); for (const [x, z] of [[71.4, -12.2], [88.6, -12.2], [71.4, 24.2], [88.6, 24.2]]) S('barrel', x, z); S('footlong', 80, 6.2, 1);
  for (const [x, z] of [[72, -5], [88, -5], [72, 17], [88, 17]]) FX.lamp(x, 4.5, z, 11, [1, 0.55, 0.3], 0.9); FX.lamp(80, 7, 6, 14, [1, 0.8, 0.6], 0.9); S('neon', 95.4, 6, 3, { y: 4, w: 10, h: 4.4, t: 'signrich', c: [1, 0.5, 0.2], lr: 14, lk: 1, tough: true }); S('poster', 95.48, 13, 3, { y: 1.2, w: 3, h: 1.25, t: 'signsafety' });
  for (const [t, x, z] of [['medkit', 66, -7], ['medkit', 66, 19], ['medkit', 94, -7], ['medkit', 94, 19], ['shells', 80, -13], ['shells', 80, 25], ['drum', 76, -13], ['drum', 84, 25], ['rockets', 94, 1], ['rockets', 94, 11], ['fuel', 66, 11], ['fuel', 84, -13], ['vest', 76, 25], ['vest', 94.4, 14.4], ['grenades', 66, 1.4], ['footlong', 90, -13]]) P(t, x, z);
  S('bench', 101, 6, 1); S('streetlamp', 98, 1.3, 0); S('bollard', 103.4, 3); S('bollard', 103.4, 9); S('button', 103.93, 6, 3, { y: 0.9, label: 'WATCH THE SUNRISE', act: () => G.win() });

  S('regular', 58, 1, 0, { who: 'frankie', face: SOUTH, drop: [60.2, 4.8] });

  // ---- shift workers
  E('goon', -1, 3, WEST, { group: 'wharf', patrol: [[-1, 3], [-3, 9]] }); E('goon', 4, 10.6, WEST, { group: 'wharf' }); E('kegger', 3.6, 5, WEST, { group: 'wharf' }); E('sudser', -4, 11.4, WEST, { group: 'wharf' });
  E('enforcer', 15, 9, WEST, { group: 'gift' }); E('goon', 17.8, 6.6, WEST, { group: 'gift' }); E('griller', 12.6, 11.4, WEST, { group: 'gift' });
  E('goon', 27, 9, WEST, { group: 'plant' }); E('goon', 33, 1.6, WEST, { group: 'plant' }); E('enforcer', 41, 11, WEST, { group: 'plant' }); E('griller', 37, 4, WEST, { group: 'plant' }); E('goon', 45, 1, WEST, { group: 'plant' }); E('marksman', 50, 19.6, WEST, { group: 'plant' });
  E('bellhop', 29, -21.6, SOUTH, { group: 'freezer' }); E('peeper', 23, -16, SOUTH, { group: 'freezer' }); E('peeper', 35, -18.6, SOUTH, { group: 'freezer' }); E('goon', 25, -24, SOUTH, { group: 'freezer' });
  E('griller', 44, -22, SOUTH, { group: 'smoke' }); E('griller', 50, -14.4, WEST, { group: 'smoke' }); E('masseur', 48.6, -20, WEST, { group: 'smoke' }); for (const [x, z] of [[41, -17], [43, -13], [47, -17]]) E('leech', x, z, SOUTH, { group: 'smoke' });
  E('bruiser', 33, 26.4, NORTH, { group: 'cut' }); E('goon', 27, 31, NORTH, { group: 'cut' }); E('kegger', 34, 32, NORTH, { group: 'cut' }); E('shellback', 47, 30, NORTH, { group: 'cab', ambush: true }); E('masseur', 50, 30.6, NORTH, { group: 'cab', ambush: true }); E('enforcer', 41.6, 28, NORTH, { group: 'cab', ambush: true });
  E('enforcer', 60, 6, WEST, { group: 'prep' }); E('goon', 59, 10.4, WEST, { group: 'prep' });
  G.bossE = E('richard', 86, 6.2, WEST, { ambush: true });

  G.waves = {
    alarm: [['bellhop', 36, 11], ['peeper', 30, 1], ['peeper', 42, 0], ['goon', 48, 11], ['griller', 40, 7]], rich1: [['goon', 80, -12.6], ['goon', 80, 24.6], ['griller', 93, 6], ['leech', 74, 6], ['leech', 76, 8], ['leech', 76, 4]], rich2: [['bellhop', 78, -12.6], ['bellhop', 82, 24.6], ['masseur', 93, 2], ['kegger', 93, 10], ['kegger', 67, 4.4], ['enforcer', 84, -12.6]],
  };
  const at = (...l) => l.map(([x, z]) => ({ x, z })); G.via.rich1 = G.via.rich2 = at([79, -16.8], [79, 28.8]);
  G.fight('plant', ['plant'], { doors: at([29, -15.4], [43, -13], [29, 26], [10, 8]), done: reward(['medkit', 'drum', 'shells']), squads: [[['leech', 'leech', 'leech', 'kegger'], 'NIGHT SHIFT. HANDSY LOT.'], [['bellhop', 'enforcer', 'enforcer', 'goon'], 'DELIVERY. ON WHEELS.'], [['shellback', 'masseur', 'griller', 'enforcer', 'goon'], 'THEY KEEP PACKING IT IN.']] });

  G.secCams = [];
  // sausages ride the belts all night
  G.onDraw = (b) => { for (const [n, z, d] of [['beltA', -3.2, 1], ['beltB', 14.8, -1]]) { const L = G.world.byId[n].lightCur; for (let i = 0; i < 9; i++) { const u = ((i * 2.3 + G.time * 2.4) % 20.6), x = d > 0 ? 24.3 + u : 47.7 - u; b.tex(i % 3 ? 'fx_gut' : 'fx_rib', x, 0.45, z + ((i * 7) % 5) * 0.2 - 0.4, 0.5, 0.28, L); } } };
  let ground = 0; G.onTick = (dt) => { ground -= dt; if (ground <= 0) { ground = 0.4; for (const [x, z] of [[46.2, -3.2], [25.8, 14.8]]) if (Math.hypot(G.player.x - x, G.player.z - z) < 20) { Snd.play('fire', { x, z }, 0.8); FX.burst(['fx_blood', 'fx_gut', 'fx_goo'], 3, x + rnd(-1, 1), 0.3, z + rnd(-0.5, 0.5), 3, { size: 0.14, up: 2.5, sec: G.world.byId.plant }); } } if (G.keys.gold && !G.flags.alarm) { G.flags.alarm = true; Snd.play('buzz'); G.spawnWave('alarm'); G.say('ALARM. SOMEBODY IS TOUCHY ABOUT HIS DRAWERS.'); } };
  zone(-13, 0, -6, 14, () => G.talk([['DEE', 'THAT IS THE PLACE. BIG RICHARD HIMSELF.'], ['YOU', 'IS HE COMPENSATING FOR SOMETHING?'], ['DEE', 'WITH A SIGN THAT SIZE? EVERYTHING.']]));
  zone(66.6, -14, 95, 26, () => { G.checkpoint('grill'); pit.close(); G.setObjective('boss'); Snd.play('stinger'); Snd.play('roar', G.bossE); G.bossE.awake = true; G.talk([['BIG RICHARD', 'EVERYBODY WANTS A PIECE OF RICHARD.'], ['YOU', 'I WAS TOLD THERE WOULD BE MORE OF YOU.']]); Music.queued = undefined; Music.setTrack(1); });
  wireLevel({ gift: () => { G.checkpoint('gift'); G.setObjective('floor'); }, plant: () => { G.checkpoint('plant'); G.setObjective('red'); Music.cue(4); G.say('SO THIS IS HOW THE SAUSAGE GETS MADE.'); }, beltA: () => G.hint('KICK THEM ONTO THE BELT. OR INTO THE GRINDER'), freezer: () => { G.checkpoint('freezer'); G.say('IT IS COLD. ANYTHING YOU SEE IS NOT REPRESENTATIVE.'); }, smoke: () => { G.checkpoint('smoke'); G.say('SLOW AND LOW. THAT IS THE TEMPO.'); }, cab: () => { G.wake('cab'); G.checkpoint('cab'); G.say('A PORTRAIT OF HIMSELF. HOLDING A PORTRAIT OF HIMSELF.'); }, prep: () => { G.checkpoint('prep'); G.setObjective('grill'); } });
  G.onBossDead = () => { pit.open(); end.free(); Music.cue(2); G.setObjective('end'); G.talk([['YOU', 'BIG RICHARD. SMALL PORTIONS.'], ['FRANKIE', 'TWELVE YEARS I WAITED FOR THAT.'], ['DEE', 'COME HOME, HANDSOME. FIRST ROUND IS ON ME.'], ['YOU', 'AND THE SECOND?'], ['DEE', 'YOU ARE DOING THE DISHES.']]); for (const e of G.enemies) if (!e.dead && String(e.group).startsWith('wrich')) e.hurt(999, { blast: true, src: 'player', dx: 0, dz: 0 }); };
}

LEVELS.push({
  id: 'E1M4', name: "BIG RICHARD'S", par: '13:00', sectors: M4_SECTORS, start: [-12.6, 7, EAST], first: 'start', keyObj: { red: 'office', gold: 'gate' }, music: 4, looks: ['goonmeat', 'goonmeat', 'goon'], build: buildM4,
  obj: { start: 'GO IN THROUGH THE GIFT SHOP', floor: 'GET ONTO THE PACKING FLOOR', red: 'RED KEYCARD: IN THE FREEZER', office: "FOREMAN'S OFFICE, SOUTH SIDE", gate: 'GOLD GATE TO THE KITCHENS', grill: 'STEP UP TO THE GRILL', boss: 'CUT BIG RICHARD DOWN TO SIZE', end: 'WALK OUT INTO THE MORNING' },
  kit: { own: { shotgun: true, smg: true, launcher: true, burner: true }, res: { cal: 84, shells: 30, drum: 120, rockets: 4, fuel: 50 }, nades: 4, cur: 'shotgun', armor: 75 },
  quips: ['THE WURST IS OVER.', 'LINKED, SMOKED AND STUFFED.', 'CONTENTS MAY VARY.', 'NOW THAT IS GROUND CHUCK.', 'HOLD THE MUSTARD.', 'BEST SERVED MESSY.'],
  marks: [['wharf', 'gr_tyre', 0, 6.6, 4], ['gift', 'gr_outline', 9.4, 8.4, 1.6], ['cut', 'gr_outline', 24, 25, 1.6]],
  won: 'Big Richard is off the menu. Bea reopened the laundry, Inga is booked through spring, Lola charges by the night again, and Frankie runs the plant, where the label now lists the ingredients. At the Salt Lick, Dee pours two stiff ones, slides you a mop, and points at the floor. Heroes clean up after themselves.',
});
