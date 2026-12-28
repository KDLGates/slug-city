'use strict';
// ================================================================
// E1M3: SNUG HARBOR. Motel, pool court, Woody Pier.
// The gate key is in the honeymoon suite. The boat is at the far end
// of a very long pier. Water bites, and slugs can't swim.
// ================================================================
Object.assign(CAST, {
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
});

const room3 = (id, x0, z0, x1, z1, light, o = {}) => ({ id, rect: [x0, z0, x1, z1], f: 0, c: 3, ft: 'shag', ct: 'ceil', wt: 'wpmotel', light, grime: 'shop', ...o });
const door3 = (id, x, z0, z1) => ({ id, rect: [x, z0, x + 1.5, z1], f: 0, c: 0, openC: 2.55, upT: 'doorwood', ft: 'planks', ct: 'ceildark', wt: 'concrete', light: [0.6, 0.55, 0.5] });
const win3 = (id, x, z0, z1) => ({ id, rect: [x, z0, x + 2, z1], f: 1.1, c: 2.5, ft: 'planks', ct: 'ceildark', wt: 'stucco', light: [0.6, 0.55, 0.5] });
const M3_SECTORS = [
  { id: 'carpark', rect: [-16, 0, 6, 16], f: 0, c: 12, ft: 'asphalt', ct: null, wt: 'stucco', light: [0.4, 0.38, 0.54], grime: 'street' },
  { id: 'lobdoor', rect: [6, 6.4, 7, 8.6], f: 0, c: 0, openC: 2.75, upT: 'doorclub', ft: 'shag', ct: 'ceildark', wt: 'darkwood', light: [0.7, 0.6, 0.5] },
  { id: 'lobwin', rect: [6, 10, 7, 13.4], f: 1.1, c: 2.7, ft: 'planks', ct: 'ceildark', wt: 'darkwood', light: [0.7, 0.6, 0.5] },
  { id: 'lobby', rect: [7, 2, 19, 14.5], f: 0, c: 3.4, ft: 'shag', ct: 'ceil', wt: 'wpmotel', light: [0.82, 0.66, 0.5], grime: 'bar' },
  { id: 'mgrdoor', rect: [12, 1, 13.5, 2], f: 0, c: 0, openC: 2.6, upT: 'doorwood', ft: 'planks', ct: 'ceildark', wt: 'darkwood', light: [0.6, 0.55, 0.5] },
  { id: 'mgr', rect: [8, -6, 18.4, 1], f: 0, c: 3, ft: 'planks', ct: 'ceil', wt: 'wainscot', light: [0.66, 0.58, 0.48], grime: 'shop' },
  { id: 'courtdoor', rect: [19, 6.4, 20, 8.6], f: 0, c: 0, openC: 2.75, upT: 'doorclub', ft: 'planks', ct: 'ceildark', wt: 'darkwood', light: [0.6, 0.55, 0.5] },
  { id: 'court', rect: [20, -12, 52, 28], f: 0, c: 9, ft: 'sidewalk', ct: null, wt: 'stucco', light: [0.58, 0.5, 0.62], grime: 'street' },
  { id: 'cs1', in: 'court', rect: [23.4, -9, 49, 24.8], f: -0.45, c: 9, ft: 'concrete', ct: null, wt: 'stucco', loT: 'pooltile', light: [0.56, 0.5, 0.62] },
  { id: 'cs2', in: 'cs1', rect: [24.2, -8.2, 48.2, 24], f: -0.9, c: 9, ft: 'concrete', ct: null, wt: 'stucco', loT: 'pooltile', light: [0.54, 0.5, 0.63] },
  { id: 'sunk', in: 'cs2', rect: [25, -7.4, 47.4, 23.2], f: -1.35, c: 9, ft: 'sidewalk', ct: null, wt: 'stucco', loT: 'pooltile', light: [0.52, 0.52, 0.66], grime: 'street' },
  { id: 'mpool', in: 'sunk', rect: [30, 1, 43, 15], f: -1.8, c: 12, ft: 'pooltile', ct: null, wt: 'pooltile', loT: 'pooltile', light: [0.5, 0.74, 0.85] },
  { id: 'mpool2', in: 'mpool', rect: [31.2, 2.2, 41.8, 13.8], f: -2.3, c: 12, ft: 'water', ffx: 1, ct: null, wt: 'pooltile', loT: 'pooltile', light: [0.5, 0.86, 1.0] },
  // ---- north wing
  room3('r1', 21, -21, 28, -13, [0.66, 0.52, 0.42]), room3('r2', 29, -21, 36, -13, [0.4, 0.42, 0.6]), room3('r3', 37, -21, 44, -13, [0.7, 0.5, 0.4], { fx: 'flicker' }),
  room3('suite', 45, -25, 58, -13, [0.85, 0.5, 0.56], { c: 3.6, ft: 'carpet', wt: 'curtain' }),
  door3('d1', 22.4, -13, -12), win3('w1', 25, -13, -12), door3('d2', 30.4, -13, -12), win3('w2', 33, -13, -12), door3('d3', 38.4, -13, -12), win3('w3', 41, -13, -12), door3('d4', 47.4, -13, -12),
  { id: 'gap12', rect: [28, -18.4, 29, -17], f: 0, c: 0, openC: 2.3, upT: 'crackbrick', ft: 'planks', ct: 'planks', wt: 'brick', light: [0.4, 0.4, 0.4] },
  { id: 'gap34', rect: [44, -19, 45, -17.6], f: 0, c: 0, openC: 2.3, upT: 'crackbrick', ft: 'planks', ct: 'planks', wt: 'brick', light: [0.4, 0.4, 0.4] },
  { id: 'closetdoor', rect: [31.6, -22, 33.1, -21], f: 0, c: 0, openC: 2.3, upT: 'shelf', ft: 'planks', ct: 'planks', wt: 'planks', light: [0.4, 0.4, 0.4] },
  { id: 'closet', rect: [29, -26, 37, -22], f: 0, c: 2.6, ft: 'planks', ct: 'ceildark', wt: 'brick', light: [0.44, 0.5, 0.4], secret: true },
  // ---- south wing
  door3('d5', 23.4, 28, 29), win3('w5', 26, 28, 29), door3('d6', 32.4, 28, 29), win3('w6', 35, 28, 29),
  room3('r5', 21, 29, 29, 37, [0.62, 0.5, 0.5]), room3('r6', 30, 29, 38, 37, [0.5, 0.56, 0.5]),
  { id: 'icegap', rect: [41, 28, 45, 29], f: 0, c: 3, ft: 'sidewalk', ct: 'ceildark', wt: 'stucco', light: [0.6, 0.65, 0.7] },
  { id: 'ice', rect: [39, 29, 48, 35], f: 0, c: 3, ft: 'floortile', ct: 'ceil', wt: 'walltile', light: [0.72, 0.8, 0.86], grime: 'wet' },
  // ---- boardwalk
  { id: 'gate', rect: [52, 6, 53, 10], f: 0, c: 0, openC: 3.4, upT: 'garage', ft: 'planks', ct: 'planks', wt: 'planks', light: [0.6, 0.55, 0.55] },
  { id: 'boardwalk', rect: [53, -8, 61, 24], f: 0, c: 5, ft: 'planks', ct: null, wt: 'planks', loT: 'darkwood', light: [0.44, 0.42, 0.56], grime: 'street' },
  { id: 'baitdoor', rect: [56, 24, 57.6, 25], f: 0, c: 0, openC: 2.6, upT: 'doorwood', ft: 'planks', ct: 'planks', wt: 'planks', light: [0.6, 0.55, 0.5] },
  { id: 'bait', rect: [53, 25, 61, 32], f: 0, c: 3, ft: 'planks', ct: 'planks', wt: 'darkwood', light: [0.76, 0.66, 0.5], grime: 'shop' },
  { id: 'piergate', rect: [61, 5, 62.5, 11], f: 0, c: 3.2, openC: 5, upT: 'planks', ft: 'planks', ct: 'planks', wt: 'planks', loT: 'darkwood', light: [0.55, 0.5, 0.5] },
  { id: 'pier', rect: [62.5, 4, 88, 12], f: 0, c: 5, ft: 'planks', ct: null, wt: 'planks', loT: 'darkwood', light: [0.46, 0.44, 0.58], grime: 'street' },
  { id: 'dock', rect: [88, -2, 110, 18], f: 0, c: 5, ft: 'planks', ct: null, wt: 'planks', loT: 'darkwood', light: [0.5, 0.48, 0.6], grime: 'street' },
  { id: 'seaN', poly: [[61, -16], [120, -16], [120, 2], [111.2, 2], [111.2, 6], [110, 6], [110, -2], [88, -2], [88, 4], [62.5, 4], [62.5, 5], [61, 5]], f: -1.35, c: 1.9, ft: 'seawater', ffx: 1, ct: null, wt: 'seawater', light: [0.44, 0.46, 0.66], hurt: 9, drown: true },
  { id: 'seaS', poly: [[61, 11], [62.5, 11], [62.5, 12], [88, 12], [88, 18], [110, 18], [110, 10], [111.2, 10], [111.2, 14], [120, 14], [120, 30], [61.4, 30], [61.4, 24], [61, 24]], f: -1.35, c: 1.9, ft: 'seawater', ffx: 1, ct: null, wt: 'seawater', light: [0.44, 0.46, 0.66], hurt: 9, drown: true },
  { id: 'hullN', rect: [111.2, 2, 120, 4], f: -1.35, c: 5, ft: 'seawater', ffx: 1, ct: null, wt: 'corr', light: [0.44, 0.46, 0.66], drown: true, hurt: 9 },
  { id: 'hullS', rect: [111.2, 12, 120, 14], f: -1.35, c: 5, ft: 'seawater', ffx: 1, ct: null, wt: 'corr', light: [0.44, 0.46, 0.66], drown: true, hurt: 9 },
  { id: 'gang', rect: [110, 6, 111.5, 10], f: 0, c: 5, ft: 'planks', ct: null, wt: 'corr', loT: 'darkwood', light: [0.55, 0.52, 0.6] },
  { id: 'boatdoor', rect: [111.5, 7, 112.2, 9], f: 0, c: 0, openC: 2.5, upT: 'doormetal', ft: 'metalfloor', ct: 'ceildark', wt: 'metal', light: [0.6, 0.6, 0.6] },
  { id: 'cabin', rect: [112.2, 4.3, 118, 11.7], f: 0, c: 2.8, ft: 'metalfloor', ct: 'ceildark', wt: 'corr', light: [0.8, 0.72, 0.56] },
];

function buildM3() {
  new Door('lobdoor'); new Door('mgrdoor'); new Door('courtdoor'); for (const d of ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'baitdoor']) new Door(d, { auto: 0 }); new Door('closetdoor', { hidden: true, auto: 0, speed: 1.6 });
  new Door('gate', { locked: true, key: 'red', auto: 0, speed: 3 }); const boat = new Door('boatdoor', { staff: true, auto: 2.5 }); new BreakWall('gap12'); new BreakWall('gap34'); const pierSeal = new Seal('piergate', { tex: 'garage', push: [1, 0] });

  // ---- car park
  S('car', -8, 3, 0, { t: 'carred' }); S('car', -1.4, 12.6, 0, { t: 'carteal' }); S('car', -9.6, 13, 0, { t: 'carcab' }); S('barrier', -4, 7.6, 1); S('barrier', 1.4, 5, 1); S('streetlamp', -12, 0.3, 0); S('streetlamp', 2, 15.7, 2, { flick: true }); S('dumpster', 1.4, 0.65, 0); S('phone', 4.6, 0.32, 0); S('firebarrel', -14.8, 14.6); S('trash', 5.4, 9.4); S('bags', -2, 0.6); S('manhole', -5, 9.6); S('barrel', 4.6, 15.2); S('plant', 5.4, 5.6);
  S('neon', 5.9, 7.5, 3, { y: 3.1, w: 6, h: 2.25, t: 'signsnug', c: [1, 0.35, 0.7], lr: 9, lk: 1.2, ly: -0.4, tough: true }); S('glass', 6.5, 11.7, 1, { y: 1.1, w: 3.4, h: 1.6 });
  for (const [x, z, r, t] of [[-6, 0.02, 0, 'adboys'], [-12.4, 15.98, 2, 'adoyster'], [-15.98, 5, 1, 'adwood'], [-4.4, 15.98, 2, 'admanly']]) S('poster', x, z, r, { y: 0.9, w: 1.1, h: 1.38, t }); S('poster', -15.98, 11, 1, { y: 1.3, w: 3, h: 0.75, t: 'graf8' }); P('bullets', -9.8, 1); P('shells', 0.6, 14.6); P('snack', 4.8, 1.6);
  // ---- lobby
  S('counter', 13.8, 4.6, 0, { w: 2.2, t: 'darkwood' }); S('bell', 13, 4.6, 0, { y: 1.05 }); S('register', 14.9, 4.6, 0, { y: 1.05 }); S('sofa', 9.4, 13.8, 2); S('sofa', 7.6, 3.8, 1); S('table', 9.6, 11.6, 0); S('table', 16, 10.4, 1); S('lovetest', 18.6, 12, 3); S('vending', 18.55, 3.4, 3); S('jukebox', 14, 14.1, 2); S('plant', 7.5, 9.4); S('plant', 18.5, 9.4); S('tv', 7.25, 5.8, 1, { y: 2 }); S('switch', 18.97, 5.6, 3, { y: 1.35, secs: ['lobby'] }); S('barrier', 11.6, 8, 1); S('poster', 16.4, 2.02, 0, { y: 1.2, w: 1.1, h: 1.38, t: 'adinches' }); FX.lamp(13.8, 2.6, 5, 5, [1, 0.8, 0.5], 0.9);
  P('vest', 17.8, 13.8); P('medkit', 17.6, 2.7);
  S('counter', 10.6, -3.4, 1, { w: 1.2, t: 'darkwood' }); S('safe', 17.8, -5.4, 3, { loot: ['drum', 'grenades', 'rockets'] }); S('camdesk', 13.4, -5.5, 0); S('shelf', 8.35, -4, 1); S('sofa', 16.4, 0.5, 2); S('cash', 16.6, -5.2); S('poster', 18.38, -2, 3, { y: 1, t: 'poster2' }); P('drum', 9.2, 0.2); P('shells', 17.6, -3.6); P('medkit', 11.6, -5.4);
  // ---- court
  for (const [x, z, r] of [[27.6, 3, 1], [27.6, 6, 1], [27.6, 12, 1], [45.4, 4, 3], [45.4, 7.4, 3], [45.4, 12.6, 3], [34, 17.4, 0], [38.4, 17.4, 0]]) S('lounger', x, z, r); for (const [x, z] of [[27.4, 9], [45.6, 10], [36.2, 18], [33, -1.6]]) S('umbrella', x, z); for (const [x, z] of [[21, -11], [51, -11], [21, 27], [51, 27], [29, 16.4], [44, -0.6]]) S('plant', x, z);
  for (const [x, z, r] of [[22.4, 15, 1], [22.4, 0.6, 1], [38, -5.2, 0], [50.2, 0.4, 1], [50.2, 17, 1], [30.6, 21, 0], [41.6, 20.6, 0], [28.4, -5, 1], [34, -10.4, 0], [42.4, 26.4, 0]]) S('lowwall', x, z, r, { t: 'stucco', w: 1.3 }); S('crate', 35, 22); S('crate', 22, 20.4); S('cratemetal', 50.6, 20.6); S('propane', 46.6, -10.8); S('barrel', 49.6, 13); S('icebox', 20.6, 12.4, 1);
  for (const [x, z, r] of [[26, -11.6, 0], [36.8, -11.6, 0], [45.6, -11.6, 0], [30, 27.6, 2], [39.4, 27.6, 2], [51.6, 3, 3], [51.6, 13.4, 3]]) S('streetlamp', x, z, r, { c: r === 3 ? [1, 0.4, 0.7] : undefined, flick: x === 36.8 }); FX.lamp(36.5, -1.5, 8, 11, [0.3, 0.85, 1], 1.1);
  for (const [n, x, z, r] of [[1, 24.4, -11.98, 0], [2, 32.4, -11.98, 0], [3, 40.4, -11.98, 0], [5, 23, 27.98, 2], [6, 32, 27.98, 2]]) S('poster', x, z, r, { y: 1.5, w: 0.4, h: 0.3, t: 'room' + n }); S('poster', 47, -11.98, 0, { y: 1.5, w: 0.4, h: 0.3, t: 'room4' }); S('neon', 48.2, -11.9, 0, { y: 2.8, w: 2.6, h: 0.78, t: 'signsuite', c: [1, 0.4, 0.6], lr: 5, tough: true }); S('neon', 51.9, 8, 3, { y: 3.6, w: 5, h: 1.25, t: 'signpier', c: [1, 0.85, 0.5], lr: 6, tough: true });
  for (const x of [26, 34, 42]) S('glass', x, -12.5, 0, { y: 1.1, w: 2, h: 1.4 }); for (const x of [27, 36]) S('glass', x, 28.5, 0, { y: 1.1, w: 2, h: 1.4 }); S('poster', 20.02, 22, 1, { y: 1.2, w: 3, h: 0.94, t: 'graf3' }); S('poster', 48.6, 27.98, 2, { y: 1.2, w: 3, h: 0.94, t: 'graf7' }); P('shells', 36.6, 20); P('medkit', 50.8, 26); P('drum', 21.2, -8); P('grenades', 36.4, 8); P('snack', 28.6, 11);
  // ---- rooms
  S('bed', 25, -19.8, 0); S('tv', 21.35, -16, 1, { y: 0.9 }); S('counter', 21.45, -16, 1, { w: 0.8, t: 'darkwood' }); S('sofa', 27.4, -15.4, 3); S('poster', 24.45, -13.02, 2, { y: 1.3, t: 'poster3' }); P('shells', 22, -20.2); P('medkit', 27.2, -20.2);
  S('bed', 34, -19.8, 0); S('table', 31, -16.6, 0); S('shelf', 35.6, -15.2, 3, { w: 0.9 }); S('switch', 32.2, -13.03, 2, { y: 1.35, secs: ['r2'] }); P('drum', 35.2, -14); P('grenades', 29.8, -14);
  S('bed', 40.6, -19.8, 0); S('table', 42.4, -15.6, 1, { flipped: 0 }); S('tv', 43.65, -14.4, 3, { y: 1.4 }); S('poster', 37.02, -17, 1, { y: 1.2, w: 2.4, h: 0.6, t: 'graf8' }); S('barrel', 43.2, -20.2); P('vest', 38, -20.2);
  S('bed', 52, -23.7, 0, { heart: true }); S('disco', 52, -17.4, 0, { y: 2.6 }); S('sofa', 46, -21.6, 1); S('table', 55.4, -16.2, 0); S('jukebox', 57.6, -19, 3); S('mirror', 57.97, -22.4, 3, { y: 0.9, w: 3, h: 1.6 }); S('plant', 45.6, -13.6); S('plant', 57.4, -13.6); S('protection', 45.2, -15.4, 1, { y: 0.7 }); S('fountain', 48, -23.6); S('barrier', 50, -16, 0); P('keyred', 52, -21.6); P('medkit', 57.2, -24.2); P('vest', 46, -24.2); P('fuel', 56, -24); P('burner', 54.6, -23.8); P('shells', 46.4, -17);
  S('cratemetal', 30, -25); S('shelf', 36.6, -24, 3, { w: 1.2 }); P('rockets', 33, -25); P('launcher', 34.2, -25); P('vest', 35.4, -25.2); P('drum', 31.4, -24.8); S('tv', 32.4, -25.8, 0, { y: 1.2 }); S('poster', 29.02, -24, 1, { y: 1, w: 1.1, h: 1.38, t: 'adboys' });
  S('bed', 25, 35.8, 2); S('table', 22.6, 32, 1); S('sofa', 28.4, 32.6, 3); S('toilet', 21.6, 36.2, 1); S('stall', 22.4, 35.6, 1, { w: 1 }); P('bullets', 28, 36); P('shells', 23, 30.2); S('bed', 34, 35.8, 2); S('arcade', 37.55, 31, 3); S('counter', 30.45, 33, 1, { w: 1 }); S('tv', 30.4, 33, 1, { y: 1.05 }); P('medkit', 36.8, 36); P('grenades', 31, 30);
  S('icebox', 43.4, 34.5, 2); S('vending', 39.45, 32.6, 1); S('vending', 39.45, 31.2, 1); S('protection', 47.8, 32, 3, { y: 0.7 }); S('sink', 47.72, 33.6, 3); P('drum', 47, 34.4); P('soda', 41, 34);
  // ---- boardwalk, bait
  for (const [x, z, r] of [[56, 1, 0], [58.4, 13.4, 0], [55, 17, 1]]) S('sandbags', x, z, r); S('crate', 54, -6.8); S('crate', 55.2, -6.9); S('cratemetal', 54, 21); S('fishrack', 59.2, 19.6, 1); S('bench', 60, -2, 1); S('streetlamp', 53.4, 3, 1); S('streetlamp', 53.4, 19, 1); S('barrel', 59.8, -6.8); S('lovetest', 53.45, 12.6, 1); S('neon', 56.8, 23.9, 2, { y: 2.9, w: 3.6, h: 0.9, t: 'signbait', c: [1, 0.8, 0.4], lr: 5, tough: true }); P('shells', 54, -4.6); P('medkit', 60, 22.8);
  S('counter', 56, 29.4, 0, { w: 1.6, t: 'darkwood' }); S('register', 55, 29.4, 2, { y: 1.05 }); S('shelf', 53.35, 28, 1); S('shelf', 60.65, 28, 3); S('fishrack', 59, 31.6, 2); S('poster', 57, 31.98, 2, { y: 1.1, w: 1.1, h: 1.38, t: 'adoyster' }); FX.lamp(57, 2.4, 28, 6, [1, 0.8, 0.5], 0.9); P('launcher', 54, 31.2); P('rockets', 60, 26); P('drum', 54, 26); P('vest', 60.2, 30.4);
  // ---- pier: shark nets either side, so nobody swims home
  S('net', 62.65, -6, 1, { w: 10, y: -1.35, h: 3.5 }); S('net', 62.65, 21, 1, { w: 9, y: -1.35, h: 3.5 }); for (const z of [4.85, 11.15]) S('post', 61.75, z, 0, { h: 5 });
  for (const [x, z, r] of [[67, 6, 1], [71, 10, 1], [76, 6.2, 1], [81, 9.8, 1]]) S('sandbags', x, z, r); for (const [x, z] of [[64, 4.4], [70, 4.4], [78, 4.4], [86, 4.4], [66, 11.6], [74, 11.6], [84, 11.6]]) S('bollard', x, z); for (const [x, z, r] of [[68, 4.2, 0], [80, 4.2, 0], [72, 11.8, 2], [85, 11.8, 2]]) S('streetlamp', x, z, r, { c: [0.6, 0.8, 1], flick: x === 80 }); S('fishrack', 73.4, 5, 0); S('barrel', 77.4, 11.2); S('barrel', 85.6, 5.4); S('crate', 82.6, 5.2); P('medkit', 74, 8); P('shells', 83.6, 8); P('drum', 69, 11);
  // ---- dock arena
  for (const [x, z] of [[93, 2], [93, 14], [100, 8], [105, 3], [105, 13.4]]) S('cratemetal', x, z); for (const [x, z] of [[94.3, 2], [93, 12.7], [101.2, 8.1], [98, 16.4], [98, -0.6]]) S('crate', x, z); for (const [x, z, r] of [[97, 5, 1], [97, 11, 1], [103, 0.4, 0], [103, 15.8, 0], [106.6, 8, 1]]) S('sandbags', x, z, r); S('barrel', 90, -1); S('barrel', 90, 17); S('barrel', 108.6, 16.6); S('propane', 108.8, -0.8); S('fishrack', 99.6, -1.4, 0);
  for (const [x, z, r] of [[92, -1.8, 0], [104, -1.8, 0], [92, 17.8, 2], [104, 17.8, 2]]) S('streetlamp', x, z, r, { c: [0.7, 0.85, 1] }); FX.lamp(111, 3, 8, 7, [1, 0.6, 0.35], 1); for (const [t, x, z] of [['medkit', 90, 1.4], ['medkit', 90, 15], ['shells', 96, -1], ['drum', 96, 17], ['rockets', 100, 5.6], ['vest', 100, 11], ['shells', 108.6, 11.6], ['fuel', 108.4, 4], ['drum', 94, 8], ['grenades', 102.4, 17]]) P(t, x, z);
  S('footlong', 115.4, 10.8, 0); S('meatbin', 113.2, 4.9, 0); S('neon', 117.9, 8, 3, { y: 1.7, w: 2.2, h: 0.96, t: 'signrich', c: [1, 0.55, 0.25], lr: 5, tough: true }); S('button', 117.92, 6, 3, { y: 0.9, label: 'CAST OFF', act: () => (pierSeal.on || G.objective === 'dock' ? G.say('CANNOT LEAVE WITH THE CREW STILL ON THE CLOCK.') : G.win()) });

  S('regular', 13.8, 3.4, 0, { who: 'lola', face: SOUTH, drop: [16.6, 5.6] }); S('regular', 56, 30.6, 0, { who: 'pearl', face: NORTH, drop: [57, 28.2] });

  // ---- guests
  E('goon', -2, 5, WEST, { group: 'park', patrol: [[-2, 5], [-6, 10]] }); E('goon', 3.6, 11, WEST, { group: 'park' }); E('bellhop', 4, 7.6, WEST, { group: 'park' });
  E('goon', 16.6, 12.4, WEST, { group: 'lobby' }); E('enforcer', 10, 6, WEST, { group: 'lobby' }); E('goon', 9.8, -1, SOUTH, { group: 'mgr', ambush: true }); E('griller', 15, -2, SOUTH, { group: 'mgr', ambush: true });
  E('goon', 26, 9.6, WEST, { group: 'court' }); E('goon', 40, -8, WEST, { group: 'court', patrol: [[40, -8], [30, -9]] }); E('bellhop', 46, 20, WEST, { group: 'court' }); E('enforcer', 50.4, 11, WEST, { group: 'court' }); E('sudser', 37, 5, WEST, { group: 'court' }); E('marksman', 50.4, 23.6, WEST, { group: 'court', post: true }); E('goon', 33, 20, WEST, { group: 'court' });
  E('peeper', 26.4, -15, SOUTH, { group: 'r1' }); E('peeper', 30, -19.6, SOUTH, { group: 'r2' }); E('leech', 32, -18, SOUTH, { group: 'r2' }); E('leech', 33, -17, SOUTH, { group: 'r2' }); E('masseur', 42.4, -18, SOUTH, { group: 'r3' }); E('bruiser', 39.6, -16.6, SOUTH, { group: 'r3' }); E('peeper', 26.6, 32, NORTH, { group: 'r5' }); E('peeper', 24, 33.6, NORTH, { group: 'r5' }); E('goon', 33.6, 32, NORTH, { group: 'r6' }); E('kegger', 36, 33, NORTH, { group: 'r6' }); for (const x of [42, 44, 46]) E('leech', x, 32, NORTH, { group: 'ice' });
  E('bellhop', 48.4, -19, SOUTH, { group: 'suite', ambush: true }); E('masseur', 55.6, -20, SOUTH, { group: 'suite', ambush: true }); E('enforcer', 54, -15, WEST, { group: 'suite', ambush: true });
  E('goon', 56, 11, WEST, { group: 'walk' }); E('griller', 58.6, 5, WEST, { group: 'walk' }); E('marksman', 57, 21, NORTH, { group: 'walk' }); E('drone', 58, -4, WEST, { group: 'walk' });
  E('goon', 75, 8, WEST, { group: 'pier' }); E('bellhop', 84, 7, WEST, { group: 'pier' }); E('marksman', 87, 9.8, WEST, { group: 'pier' }); E('goon', 79, 7, WEST, { group: 'pier' });
  E('enforcer', 104, 6, WEST, { group: 'dock', ambush: true }); E('goon', 101, 13, WEST, { group: 'dock', ambush: true }); E('goon', 101, 2.4, WEST, { group: 'dock', ambush: true }); E('sudser', 107.4, 9.8, WEST, { group: 'dock', ambush: true });

  G.waves = {
    gate1: [['peeper', 25, 24], ['peeper', 49, 24], ['shellback', 45, 0.6], ['masseur', 48, -2], ['goon', 25, -8]],
  };
  const at = (...l) => l.map(([x, z]) => ({ x, z }));
  G.fight('court', ['court'], { doors: at([25, 33], [33.6, 32], [24, -16.4], [40, -16.6], [43.4, 31.6], [13.4, 9]), done: reward(['medkit', 'shells', 'drum']), squads: [[['leech', 'leech', 'leech', 'leech'], 'POOL IS OPEN. SO ARE THEIR MOUTHS.'], [['peeper', 'kegger', 'enforcer', 'goon'], 'SOMEBODY LEFT THE CURTAINS OPEN.'], [['bellhop', 'griller', 'enforcer', 'enforcer'], 'ROOM SERVICE. I DID NOT ORDER ROOM SERVICE.']] });
  G.fight('dock', ['dock'], { doors: at([115, 8.4], [66, 8.6], [69, 7.4]), inside: (p) => G.locked() && p.x > 63, squads: [[['bellhop', 'peeper', 'bellhop'], 'TWO BELLHOPS. MUST BE THE DELUXE PACKAGE.'], [['griller', 'masseur', 'kegger', 'enforcer'], 'WHO BRINGS A FLAMETHROWER TO A WOODEN PIER?'], [['drone', 'drone', 'kegger', 'enforcer', 'enforcer'], 'AIR SUPPORT. FOR A PIER.'], [['shellback', 'bruiser', 'sudser', 'bellhop'], 'ALL HANDS ON DICK. DECK. ALL HANDS ON DECK.']], done: () => { reward(['medkit', 'vest', 'rockets'])(); pierSeal.open(); boat.free(); G.setObjective('boat'); G.talk([['PEARL', 'BOAT IS YOURS, SAILOR. BE GENTLE WITH HER.'], ['YOU', 'I AM ALWAYS GENTLE.'], ['PEARL', 'SHE STICKS IN REVERSE. LIKE MOST MEN.']]); } });

  G.secCams = [{ name: 'POOL', x: 51, y: 6, z: -11, yaw: 2.4, pitch: -0.4 }, { name: 'CAR PARK', x: -15, y: 5, z: 1, yaw: -2.3, pitch: -0.3 }, { name: 'ROOM 69. LIVE.', x: 45.6, y: 3, z: -24.4, yaw: -2.2, pitch: -0.3 }, { name: 'WOODY PIER', x: 109, y: 4.2, z: -1, yaw: 1.9, pitch: -0.3 }];
  zone(-15, 0, -8, 16, () => G.talk([['DEE', 'SNUG HARBOR. I HONEYMOONED THERE.'], ['YOU', 'ROMANTIC?'], ['DEE', 'HE FELL ASLEEP. I LEARNED TO PICK LOCKS.']]));
  // taking the key wakes the neighbours
  G.onTick = () => { if (G.keys.red && !G.flags.keyed) { G.flags.keyed = true; G.spawnWave('gate1'); G.say('GOT IT. AND NOW THE WHOLE FLOOR IS AWAKE.'); } };
  zone(90, -2, 110, 18, () => { pierSeal.close(); G.wake('dock'); G.checkpoint('dock'); G.setObjective('dock'); Snd.play('stinger'); Music.cue(1); G.say('END OF THE PIER. NOWHERE TO PULL OUT.'); });
  wireLevel({ lobby: () => { G.setObjective('key'); G.checkpoint('lobby'); }, mgr: () => G.wake('mgr'), court: () => { G.checkpoint('court'); Music.cue(3); G.say('NO DIVING. NO RUNNING. NO SURVIVORS.'); }, r2: () => G.say('SIGN SAID DO NOT DISTURB. I DISTURB PROFESSIONALLY.'), r3: () => G.say('SORRY, WRONG ROOM. ACTUALLY, NO.'), suite: () => { G.wake('suite'); G.checkpoint('suite'); G.say('MIRROR ON THE CEILING. SOMEBODY LIKES TO WATCH HIMSELF FAIL.'); }, boardwalk: () => { G.setObjective('pier'); G.checkpoint('boardwalk'); }, seaN: () => G.say('SOMETHING NIBBLED MY EVERYTHING.'), pier: () => { G.checkpoint('pier'); G.talk([['PEARL', 'THAT IS THE LONGEST PIER IN THE STATE.'], ['YOU', 'IT IS COLD OUT. GIVE IT A MINUTE.']]); }, cabin: () => G.say('SMELLS LIKE DIESEL AND BRATWURST. I AM IN LOVE.') });
}

LEVELS.push({
  id: 'E1M3', name: 'SNUG HARBOR', par: '12:00', sectors: M3_SECTORS, start: [-13.6, 8, EAST], first: 'start', keyObj: { red: 'gate' }, music: 0, looks: ['goonsail', 'goonsail', 'goonb'], build: buildM3,
  obj: { start: 'CHECK IN', key: 'PIER KEY: HONEYMOON SUITE, ROOM 69', gate: 'RED GATE TO WOODY PIER', pier: 'GO ALL THE WAY TO THE END', dock: 'HOLD THE DOCK', boat: 'TAKE THE BOAT' },
  kit: { own: { shotgun: true, smg: true, launcher: true }, res: { cal: 72, shells: 24, drum: 100, rockets: 2, fuel: 0 }, nades: 3, cur: 'shotgun', armor: 50 },
  quips: ['CHECKED OUT.', 'DO NOT DISTURB. TOO LATE.', 'HE WAS PAID UP TO THE HOUR.', 'LEAVE THE TIP ON THE DRESSER.', 'CONTINENTAL BREAKFAST. OF PAIN.'],
  marks: [['carpark', 'gr_tyre', -5, 6, 4], ['carpark', 'gr_outline', 3, 8, 1.6], ['court', 'gr_outline', 24, 18, 1.6], ['dock', 'gr_outline', 96, 8, 1.6]],
  won: 'Pearl\'s boat puts you ashore behind BIG RICHARD\'S, purveyor of foot longs to a city that never asked what was in them. You know now. It is time to have a word with the man himself.',
});
