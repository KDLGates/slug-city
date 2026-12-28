'use strict';
// ================================================================
// E1M2: THE WET SPOT. Laundromat, bathhouse, boiler room.
// Red card from the counting room, then through to the great bath,
// then blow the boilers and leave through the hole.
// ================================================================
Object.assign(CAST, {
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
});

const M2_SECTORS = [
  { id: 'lot', rect: [-14, -2, 6, 12], f: 0, c: 12, ft: 'asphalt', ct: null, wt: 'brickd', band: [4, 'facadeA'], light: [0.38, 0.38, 0.54], grime: 'street' },
  { id: 'wfront', rect: [6, 4, 7, 6], f: 0, c: 0, openC: 2.75, upT: 'doormetal', ft: 'lino', ct: 'ceildark', wt: 'walltile', light: [0.7, 0.7, 0.7] },
  { id: 'wwin1', rect: [6, -1, 7, 2.6], f: 1.1, c: 2.8, ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.7, 0.7, 0.7] },
  { id: 'wwin2', rect: [6, 7.4, 7, 11], f: 1.1, c: 2.8, ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.7, 0.7, 0.7] },
  { id: 'laundry', rect: [7, -4, 25, 14], f: 0, c: 3.7, ft: 'lino', ct: 'ceil', wt: 'walltile', light: [0.82, 0.86, 0.84], grime: 'wet' },
  { id: 'countdoor', rect: [10, -5, 11.5, -4], f: 0, c: 0, openC: 2.6, upT: 'doorwood', ft: 'lino', ct: 'ceil', wt: 'darkwood', light: [0.6, 0.6, 0.55] },
  { id: 'counting', rect: [7, -13, 15, -5], f: 0, c: 3, ft: 'carpet', ct: 'ceil', wt: 'wainscot', light: [0.72, 0.6, 0.42], grime: 'shop' },
  { id: 'soapdoor', rect: [19, -5, 20.6, -4], f: 0, c: 0, openC: 2.6, upT: 'doormetal', ft: 'concrete', ct: 'ceil', wt: 'concrete', light: [0.6, 0.6, 0.6] },
  { id: 'soap', rect: [16, -12, 25, -5], f: 0, c: 3.4, ft: 'concrete', ct: 'ceildark', wt: 'corr', light: [0.55, 0.58, 0.62], fx: 'flicker', grime: 'shop' },
  { id: 'vaultdoor', rect: [21, -13, 22.5, -12], f: 0, c: 0, openC: 2.3, upT: 'shelf', ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.4, 0.4, 0.4] },
  { id: 'vault', rect: [18, -17, 25, -13], f: 0, c: 2.8, ft: 'metalfloor', ct: 'ceildark', wt: 'metal', light: [0.5, 0.46, 0.3], secret: true },
  // the pressing room: a back way between the washers and the massage parlour, bolted on this side
  { id: 'pressdoor', rect: [8.6, 14, 10.2, 15], f: 0, c: 0, openC: 2.6, upT: 'doormetal', ft: 'concrete', ct: 'ceil', wt: 'concrete', light: [0.6, 0.6, 0.6] },
  { id: 'press', rect: [4, 15, 12, 22.5], f: 0, c: 3.2, ft: 'concrete', ct: 'ceildark', wt: 'walltile', light: [0.66, 0.6, 0.5], grime: 'wet' },
  { id: 'pdeck', in: 'press', rect: [4.8, 19.6, 9.6, 21.8], f: 0.5, c: 3.2, ft: 'planks', ct: 'ceildark', wt: 'walltile', loT: 'darkwood', light: [0.66, 0.6, 0.5] },
  { id: 'pressmass', rect: [12, 15.7, 13, 17.2], f: 0, c: 0, openC: 2.6, upT: 'doorwood', ft: 'planks', ct: 'ceildark', wt: 'darkwood', light: [0.6, 0.5, 0.45] },
  // ---- the bathhouse
  { id: 'halldoor', rect: [25, 3, 26, 5], f: 0, c: 0, openC: 2.75, upT: 'doorclub', ft: 'planks', ct: 'ceildark', wt: 'darkwood', light: [0.6, 0.55, 0.5] },
  { id: 'hall', rect: [26, -10, 29.2, 21], f: 0, c: 3.2, ft: 'planks', ct: 'ceildark', wt: 'bathtile', light: [0.6, 0.5, 0.42], grime: 'wet' },
  { id: 'massdoor', rect: [25, 16.4, 26, 18], f: 0, c: 0, openC: 2.6, upT: 'doorwood', ft: 'planks', ct: 'ceildark', wt: 'darkwood', light: [0.6, 0.5, 0.45] },
  { id: 'massage', rect: [13, 15, 25, 22.5], f: 0, c: 3, ft: 'carpet', ct: 'ceildark', wt: 'curtain', light: [0.72, 0.46, 0.44], grime: 'bar' },
  { id: 'lockdoor', rect: [29.2, -6, 30.2, -4.4], f: 0, c: 0, openC: 2.6, upT: 'doorwood', ft: 'floortile', ct: 'ceil', wt: 'bathtile', light: [0.6, 0.6, 0.6] },
  { id: 'lockers', rect: [30.2, -11, 42, 0.5], f: 0, c: 3.3, ft: 'floortile', ct: 'ceil', wt: 'bathtile', light: [0.78, 0.84, 0.8], grime: 'wet' },
  { id: 'showergap', rect: [34, -12, 38, -11], f: 0, c: 2.6, ft: 'floortile', ct: 'ceil', wt: 'bathtile', light: [0.6, 0.66, 0.66] },
  { id: 'showers', rect: [31, -18, 41, -12], f: 0, c: 3.1, ft: 'pooltile', ct: 'ceil', wt: 'pooltile', light: [0.55, 0.68, 0.72], fx: 'flicker', grime: 'wet' },
  { id: 'steamdoor', rect: [29.2, 13, 30.2, 14.6], f: 0, c: 0, openC: 2.6, upT: 'doorwood', ft: 'planks', ct: 'ceildark', wt: 'planks', light: [0.6, 0.5, 0.45] },
  { id: 'steam', rect: [30.2, 7.5, 42, 21], f: 0, c: 3.4, ft: 'planks', ct: 'planks', wt: 'planks', light: [0.68, 0.48, 0.34] },
  { id: 'tier1', in: 'steam', rect: [31, 17.6, 41.2, 19], f: 0.45, c: 3.4, ft: 'stagewood', ct: 'planks', wt: 'planks', loT: 'darkwood', light: [0.68, 0.48, 0.34] },
  { id: 'lockbath', rect: [42, -6, 43, -4.4], f: 0, c: 0, openC: 2.6, upT: 'doorclub', ft: 'floortile', ct: 'ceil', wt: 'bathtile', light: [0.6, 0.6, 0.6] },
  { id: 'steambath', rect: [42, 13, 43, 14.6], f: 0, c: 0, openC: 2.6, upT: 'doorclub', ft: 'floortile', ct: 'ceil', wt: 'bathtile', light: [0.6, 0.6, 0.6] },
  { id: 'bath', poly: [[43, -7], [52, -7], [52, -9], [66, -9], [66, 18], [43, 18]], f: 0, c: 8, ft: 'floortile', ct: 'ceildark', wt: 'bathtile', light: [0.6, 0.72, 0.7], grime: 'wet' },
  { id: 'basin', in: 'bath', rect: [48, -3, 61, 13], f: -0.45, c: 8, ft: 'pooltile', ct: 'ceildark', wt: 'pooltile', loT: 'pooltile', light: [0.55, 0.78, 0.82] },
  { id: 'basin2', in: 'basin', rect: [49, -2, 60, 12], f: -0.9, c: 8, ft: 'water', ffx: 1, ct: 'ceildark', wt: 'pooltile', loT: 'pooltile', light: [0.5, 0.82, 0.9] },
  { id: 'isle', in: 'basin2', rect: [53, 3.5, 56, 6.5], f: 0.1, c: 8, ft: 'pooltile', ct: 'ceildark', wt: 'pooltile', loT: 'pooltile', light: [0.6, 0.8, 0.85] },
  { id: 'gs1', rect: [50.2, -9, 52, -7], f: 0.45, c: 8, ft: 'floortile', ct: 'ceildark', wt: 'bathtile', loT: 'bathtile', light: [0.6, 0.7, 0.68] },
  { id: 'gs2', rect: [48.4, -9, 50.2, -7], f: 0.9, c: 8, ft: 'floortile', ct: 'ceildark', wt: 'bathtile', loT: 'bathtile', light: [0.6, 0.7, 0.68] },
  { id: 'gs3', rect: [46.6, -9, 48.4, -7], f: 1.35, c: 8, ft: 'floortile', ct: 'ceildark', wt: 'bathtile', loT: 'bathtile', light: [0.6, 0.7, 0.68] },
  { id: 'gs4', rect: [44.8, -9, 46.6, -7], f: 1.8, c: 8, ft: 'floortile', ct: 'ceildark', wt: 'bathtile', loT: 'bathtile', light: [0.6, 0.7, 0.68] },
  { id: 'gs5', rect: [43, -9, 44.8, -7], f: 2.25, c: 8, ft: 'floortile', ct: 'ceildark', wt: 'bathtile', loT: 'bathtile', light: [0.6, 0.7, 0.68] },
  { id: 'gallery', rect: [43, -14, 66, -9], f: 2.6, c: 8, ft: 'planks', ct: 'ceildark', wt: 'bathtile', loT: 'bathtile', light: [0.58, 0.6, 0.56] },
  { id: 'sdoor1', rect: [51, 18, 52.6, 19], f: 0, c: 0, openC: 2.6, upT: 'doormetal', ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.5, 0.5, 0.5] },
  { id: 'back1', rect: [49.4, 19, 54.4, 22], f: 0, c: 3, ft: 'floortile', ct: 'ceil', wt: 'bathtile', light: [0.6, 0.62, 0.6] },
  { id: 'sdoor2', rect: [59, -15, 60.4, -14], f: 2.6, c: 2.6, openC: 5.1, upT: 'doormetal', ft: 'planks', ct: 'ceildark', wt: 'concrete', light: [0.5, 0.5, 0.5] },
  { id: 'back2', rect: [57.4, -18, 62, -15], f: 2.6, c: 5.4, ft: 'planks', ct: 'ceildark', wt: 'bathtile', light: [0.55, 0.52, 0.48] },
  { id: 'sdoor3', rect: [27.4, 21, 28.8, 22], f: 0, c: 0, openC: 2.6, upT: 'doormetal', ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.5, 0.5, 0.5] },
  { id: 'back3', rect: [25.6, 22, 30.2, 25], f: 0, c: 3, ft: 'floortile', ct: 'ceil', wt: 'bathtile', light: [0.6, 0.62, 0.6] },
  { id: 'sdoor4', rect: [26.8, -11, 28.2, -10], f: 0, c: 0, openC: 2.6, upT: 'doormetal', ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.5, 0.5, 0.5] },
  { id: 'back4', rect: [25.4, -14.4, 29.8, -11], f: 0, c: 3, ft: 'floortile', ct: 'ceil', wt: 'bathtile', light: [0.6, 0.62, 0.6] },
  { id: 'sluice', rect: [66, 8.2, 67, 9.8], f: 0, c: 0, openC: 2.6, upT: 'doormetal', ft: 'metalfloor', ct: 'ceildark', wt: 'metal', light: [0.6, 0.55, 0.5] },
  // ---- the boiler room
  { id: 'boildoor', rect: [66, -13, 67, -11], f: 2.6, c: 2.6, openC: 5.2, upT: 'doormetal', ft: 'metalfloor', ct: 'ceildark', wt: 'metal', light: [0.6, 0.5, 0.45] },
  { id: 'landing', rect: [67, -14, 70, -10], f: 2.6, c: 7.5, ft: 'metalfloor', ct: 'ceildark', wt: 'factory', loT: 'hazard', light: [0.6, 0.48, 0.4] },
  { id: 'bs1', rect: [70, -14, 71.2, -10], f: 2.15, c: 7.5, ft: 'metalfloor', ct: 'ceildark', wt: 'factory', loT: 'metal', light: [0.6, 0.48, 0.4] },
  { id: 'bs2', rect: [71.2, -14, 72.4, -10], f: 1.7, c: 7.5, ft: 'metalfloor', ct: 'ceildark', wt: 'factory', loT: 'metal', light: [0.6, 0.48, 0.4] },
  { id: 'bs3', rect: [72.4, -14, 73.6, -10], f: 1.25, c: 7.5, ft: 'metalfloor', ct: 'ceildark', wt: 'factory', loT: 'metal', light: [0.6, 0.48, 0.4] },
  { id: 'bs4', rect: [73.6, -14, 74.8, -10], f: 0.8, c: 7.5, ft: 'metalfloor', ct: 'ceildark', wt: 'factory', loT: 'metal', light: [0.6, 0.48, 0.4] },
  { id: 'bs5', rect: [74.8, -14, 76, -10], f: 0.4, c: 7.5, ft: 'metalfloor', ct: 'ceildark', wt: 'factory', loT: 'metal', light: [0.6, 0.48, 0.4] },
  { id: 'boil', poly: [[67, -10], [76, -10], [76, -14], [92, -14], [92, 10], [67, 10]], f: 0, c: 7.5, ft: 'concrete', ct: 'ceildark', wt: 'factory', light: [0.62, 0.46, 0.36], grime: 'shop' },
  { id: 'mound1', in: 'boil', rect: [81, -6, 87.6, 0.2], f: 0.45, c: 7.5, ft: 'metalfloor', ct: 'ceildark', wt: 'factory', loT: 'hazard', light: [0.66, 0.5, 0.38] },
  { id: 'mound2', in: 'mound1', rect: [81.8, -5.2, 86.8, -0.6], f: 0.9, c: 7.5, ft: 'metalfloor', ct: 'ceildark', wt: 'factory', loT: 'metal', light: [0.66, 0.5, 0.38] },
  { id: 'mound3', in: 'mound2', rect: [82.6, -4.4, 86, -1.4], f: 1.35, c: 7.5, ft: 'metalfloor', ct: 'ceildark', wt: 'factory', loT: 'hazard', light: [0.7, 0.52, 0.38] },
  { id: 'sdoor5', rect: [92, 5, 93, 6.6], f: 0, c: 0, openC: 2.6, upT: 'doormetal', ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.5, 0.5, 0.5] },
  { id: 'back5', rect: [93, 3.8, 97.6, 8.4], f: 0, c: 3, ft: 'concrete', ct: 'ceildark', wt: 'factory', light: [0.5, 0.45, 0.4] },
  { id: 'sdoor6', rect: [73.6, 10, 75.2, 11], f: 0, c: 0, openC: 2.6, upT: 'doormetal', ft: 'concrete', ct: 'ceildark', wt: 'concrete', light: [0.5, 0.5, 0.5] },
  { id: 'back6', rect: [71.8, 11, 77, 14.4], f: 0, c: 3, ft: 'concrete', ct: 'ceildark', wt: 'factory', light: [0.5, 0.45, 0.4] },
  { id: 'blast', rect: [92, -4, 93.5, 1], f: 0, c: 0, openC: 3.1, upT: 'crackbrick', ft: 'concrete', ct: 'concrete', wt: 'brick', light: [0.5, 0.5, 0.4] },
  { id: 'sewer', rect: [93.5, -6, 108, 3], f: -0.4, c: 3.2, ft: 'concrete', ct: 'concrete', wt: 'brick', light: [0.42, 0.52, 0.36], grime: 'wet' },
  { id: 'muck', in: 'sewer', rect: [96, -3, 106.5, 0], f: -0.8, c: 3.2, ft: 'slime', ffx: 1, ct: 'concrete', wt: 'brick', loT: 'concrete', light: [0.6, 0.8, 0.35], hurt: 10 },
  { id: 'wayout', rect: [108, -3, 111, 0], f: -0.4, c: 2.6, ft: 'metalfloor', ct: 'ceillight', wt: 'metal', light: [0.9, 0.9, 0.85] },
];

function buildM2() {
  new Door('wfront', { auto: 0 }); new Door('countdoor'); new Door('soapdoor'); new Door('vaultdoor', { hidden: true, auto: 0, speed: 1.6 }); new Door('halldoor', { locked: true, key: 'red', auto: 6 });
  new Door('massdoor'); new Door('lockdoor'); new Door('steamdoor'); const b1 = new Door('lockbath', { locked: true, msg: 'NO PRESSURE. BOTH TAPS NEED TURNING.', push: [1, 0] }), b2 = new Door('steambath', { locked: true, msg: 'NO PRESSURE. BOTH TAPS NEED TURNING.', push: [1, 0] }), up = new Door('boildoor', { locked: true, msg: 'BOLTED. CLEAR THE BATH FIRST.', auto: 0, push: [1, 0] });
  for (let i = 1; i < 7; i++) new Door('sdoor' + i, { staff: true, auto: 2.5 }); new Door('pressdoor'); new Door('pressmass', { locked: true, latch: 'massage', msg: 'BOLTED FROM THE OTHER SIDE.' }); const sluice = new Door('sluice', { locked: true, msg: 'STEAM LOCK. CLEAR THE BATH FIRST.', auto: 6, push: [1, 0] });
  const hole = new BreakWall('blast', { big: true, scripted: true, onBlow: () => G.setObjective('out') });

  // ---- parking lot
  S('car', -4, 1.2, 0, { t: 'carteal' }); S('car', 1.5, 9.4, 0, { t: 'carcab' }); S('dumpster', -11.6, -1.35, 0); S('streetlamp', -9, -1.7, 0); S('streetlamp', 3, 11.7, 2, { flick: true }); S('barrier', -6.6, 6.6, 1); S('barrier', 0.4, 4.6, 1); S('firebarrel', -12.6, 10.6); S('trash', 5.4, 3.2); S('bags', -8.4, 11.4, 2); S('bags', 5.2, -1.4); S('manhole', -2.2, 6.4); S('phone', -6.4, -1.68, 0); S('barrel', 3.4, -0.8);
  S('neon', 5.9, 5, 3, { y: 3.0, w: 5.2, h: 1.62, t: 'signlaundry', c: [0.35, 0.8, 1], lr: 8, lk: 1.2, ly: -0.4, tough: true }); S('neon', 5.9, 9.75, 3, { y: 3.2, w: 3.8, h: 1.19, t: 'signbath', c: [0.4, 1, 0.8], lr: 6, flick: true, tough: true });
  S('glass', 6.5, 0.8, 1, { y: 1.1, w: 3.6, h: 1.7 }); S('glass', 6.5, 9.2, 1, { y: 1.1, w: 3.6, h: 1.7 });
  for (const [x, z, r, t] of [[-10, 11.98, 2, 'admanly'], [-4, -1.98, 0, 'adboys'], [-1, 11.98, 2, 'adinches'], [-13.98, 3, 1, 'adtool']]) S('poster', x, z, r, { y: 0.9, w: 1.1, h: 1.38, t }); S('poster', -13.98, 7, 1, { y: 1.3, w: 3, h: 0.94, t: 'graf9' }); S('poster', 1.6, -1.98, 0, { y: 1.2, w: 3, h: 0.75, t: 'graf8' });
  P('shells', -7.6, 6.6); P('bullets', 4.6, 10.8); P('snack', -11.6, 0.2);
  // ---- laundry
  for (const z of [0.6, 4.6]) { S('washers', 13.4, z - 0.42, 2, { n: 5 }); S('washers', 13.4, z + 0.42, 0, { n: 5 }); } S('washers', 20.6, 8.2, 2, { n: 4 }); S('washers', 20.6, 9.04, 0, { n: 4 }); S('washers', 12.6, 9.6, 1, { n: 3 }); S('washers', 13.44, 9.6, 3, { n: 3 });
  S('dryers', 14.6, 13.55, 2, { n: 5, loot: 'snack' }); S('dryers', 20.4, 13.55, 2, { n: 5, loot: 'shells' }); S('dryers', 24.55, -1.2, 3, { n: 4 }); S('table', 18.8, 1.4, 1); S('table', 21.4, 5.4, 0); S('table', 9.4, 12, 0); S('bench', 8, 8.8, 1); S('vending', 7.45, 12.9, 1); S('tv', 24.75, 7.6, 3, { y: 2.2 }); S('trash', 24.4, 12.8); S('arcade', 7.45, -3, 1); S('protection', 24.79, 1.3, 3, { y: 0.7 });
  S('counter', 9.2, 3.2, 1, { w: 1.4, t: 'darkwood' }); S('register', 9.2, 2.6, 3, { y: 1.05 }); S('bell', 9.2, 3.7, 3, { y: 1.05 }); S('switch', 7.02, 6.6, 1, { y: 1.35, secs: ['laundry'] }); S('poster', 18, -3.98, 0, { y: 1.1, w: 1.1, h: 1.38, t: 'admanly' }); S('poster', 8.4, -3.98, 0, { y: 1.1, w: 1.1, h: 1.38, t: 'adplumb' }); S('poster', 15, -3.98, 0, { y: 1.6, w: 3, h: 0.94, t: 'graf9' });
  S('neon', 24.95, 4, 3, { y: 2.85, w: 2.4, h: 0.75, t: 'signbath', lr: 4, c: [0.4, 1, 0.8], tough: true }); P('bullets', 23.4, -3); P('medkit', 16.6, 12.4); P('vest', 8, -1.6);
  // ---- counting room: this is where the money gets laundered
  S('counter', 11, -9, 0, { w: 1.6, t: 'darkwood' }); for (const [x, z] of [[8, -12.3], [9, -12.2], [14.3, -6.2], [14.2, -12.2], [8, -6]]) S('cash', x, z); S('safe', 12.2, -12.5, 0, { loot: ['rockets', 'vest', 'launcher'] }); S('sofa', 7.5, -9, 1); S('tv', 10.2, -9, 0, { y: 1.05 }); S('switch', 12.6, -5.03, 2, { y: 1.35, secs: ['counting'] }); S('poster', 14.97, -9, 3, { y: 1, t: 'poster1' }); P('keyred', 11.4, -9, 1.12); P('grenades', 8.4, -7.6); P('drum', 13.6, -10.4);
  // ---- soap store
  S('shelf', 18, -11.65, 0); S('shelf', 24.65, -9, 3); S('cratemetal', 17, -7.6); S('crate', 18.4, -7.4); S('crate', 21.8, -8.6); for (const [x, z] of [[16.6, -10.4], [17.4, -9.8], [23.8, -6], [24.3, -7.2]]) S('soapdrum', x, z); P('shells', 24, -11); P('rockets', 16.6, -5.8); P('medkit', 22.6, -5.7);
  for (const [x, z] of [[19, -16.2], [24, -16.2], [21.4, -16.4]]) S('cash', x, z); P('vest', 24, -14.4); P('drum', 19, -14.4); P('drum', 20, -14.4); P('grenades', 22.8, -15.4); P('launcher', 21.6, -14.8); P('rockets', 18.8, -15.2);
  // ---- pressing room
  S('table', 9.8, 17.6, 0); S('table', 6, 17.6, 0); S('shelf', 7.4, 22.05, 2); S('towels', 5.2, 21.2, 1); S('towels', 11.5, 21.6, 3); S('soapdrum', 11.4, 19.4); S('barrel', 4.6, 15.6); S('steamjet', 7.9, 17.4, 0, { t: 1 }); S('poster', 4.02, 18, 1, { y: 1, w: 1.1, h: 1.38, t: 'adplumb' }); FX.lamp(8, 2.4, 19, 6, [1, 0.75, 0.45], 0.9); P('medkit', 8.6, 20.6); P('drum', 6.2, 20.6); P('shells', 11.2, 15.8);
  // ---- hall, massage
  S('towels', 28.7, 2, 3); S('towels', 26.5, -8.8, 1); S('plant', 28.8, 8.4); S('plant', 26.4, 12); S('bench', 26.35, 8.6, 1); S('fountain', 26.6, 20.4); S('neon', 26.1, 15.2, 1, { y: 2.2, w: 1.8, h: 0.6, t: 'signdeep', lr: 4, c: [1, 0.45, 0.75], tough: true }); S('neon', 29.1, -7.2, 3, { y: 2.2, w: 1.7, h: 0.51, t: 'signlocker', lr: 3, c: [0.6, 0.9, 1], tough: true }); S('poster', 26.02, -3, 1, { y: 1, t: 'poster3' }); S('barrier', 26.9, -1.6, 1); P('shells', 28.6, -9.2); P('medkit', 28.7, 18.4);
  S('slab', 16, 17.4, 1); S('slab', 19.4, 17.4, 1); S('slab', 22.6, 20.6, 0); S('stall', 17.7, 17, 1, { w: 1.3 }); S('stall', 21, 17, 1, { w: 1.3 }); S('towels', 13.6, 21.6, 1); S('plant', 24.4, 21.8); S('jukebox', 13.45, 18, 1); S('sofa', 18, 22, 2); S('poster', 15.6, 15.02, 0, { y: 1, w: 1.1, h: 1.38, t: 'adboys' }); FX.lamp(16, 2.2, 18, 5, [1, 0.5, 0.4], 0.9); FX.lamp(22, 2.2, 19, 5, [1, 0.45, 0.6], 0.9); P('grenades', 13.8, 16); P('vest', 24, 15.8);
  // ---- lockers and showers
  for (const z of [-8.6, -2.6]) { S('lockers', 34.2, z, 0, { n: 5, loot: z < -5 ? 'shells' : 'drum' }); S('lockers', 38.8, z, 2, { n: 4 }); } S('bench', 34, -5.6, 0); S('bench', 38.4, -5.4, 0); S('lockers', 36, 0.2, 2, { n: 7, loot: 'bullets' }); S('mirror', 41.97, -2, 3, { y: 1.2, w: 2.4, h: 1.3 }); S('sink', 41.72, -1.4, 3); S('sink', 41.72, -2.6, 3); S('trash', 30.8, 0); S('switch', 30.23, -7.4, 1, { y: 1.35, secs: ['lockers'] }); P('medkit', 41.4, -10.4); P('drum', 30.8, -10.3);
  for (const x of [32.4, 34.4, 37.6, 39.6]) S('stall', x, -16.6, 1, { w: 1 }); S('steamjet', 36, -14, 0, { t: 0 }); S('steamjet', 33, -13.2, 0, { t: 2 }); S('steamjet', 39, -13.2, 0, { t: 3 }); S('poster', 36, -17.98, 0, { y: 1.3, w: 3, h: 0.94, t: 'graf3' }); P('vest', 31.6, -17.3); P('rockets', 40.4, -17.3); P('shells', 36, -17);
  // ---- two taps, at the far ends of the place. Turn them both and the great bath has the pressure to open
  let taps = 0; const tap = (wave, line) => () => { G.spawnWave(wave); if (++taps === 1) { Snd.play('steam'); G.talk([['YOU', line], ['DEE', 'THAT IS ONE. SHE NEEDS HOT AND COLD, HONEY. DO NOT WE ALL.']]); } else { G.quake(0.5); Snd.play('steam'); b1.locked = b2.locked = false; G.navDirty(41, -7, 44, 16); G.setObjective('open'); G.talk([['YOU', line], ['DEE', 'THERE SHE GOES. BOTH DOORS TO THE GREAT BATH ARE OPEN.']]); } };
  S('valve', 40.86, -14.6, 3, { y: 1, label: 'TURN COLD TAP', act: tap('cold', 'COLD. I HAVE HAD WORSE SHOWERS. AND MARRIAGES.') }); S('valve', 36, 20.86, 2, { y: 1, label: 'TURN HOT TAP', act: tap('hot', 'HOT. FINALLY, SOME STEAM.') });
  // ---- steam room
  S('bench', 31, 11, 1); S('bench', 41.2, 10, 1); S('firebarrel', 36, 12.6); S('barrier', 33.6, 14.6, 0); S('barrier', 38.6, 11, 0); for (const [x, z, t] of [[34, 9.4, 0], [39.6, 15.4, 1.5], [32.4, 16.2, 3], [38, 8.6, 2.6]]) S('steamjet', x, z, 0, { t }); FX.lamp(36, 2.6, 14, 8, [1, 0.6, 0.35], 0.9); P('soda', 31, 8.2); P('soda', 41, 20.4); P('shells', 41.2, 8.4); P('medkit', 31, 20.3);
  // ---- the great bath
  S('fountain', 54.5, 5, 0, { y: 0.1 }); for (const [x, z] of [[46.6, -4.6], [46.6, 15], [63, -4.6], [63, 15], [46, 5], [63.4, 5]]) S('column', x, z, 0, { h: 8, }); for (const [x, z, r] of [[50, 15.6, 0], [58, 15.6, 0], [57, -5.6, 0], [64.8, 0.6, 1], [44.4, 1, 1], [44.4, 9.6, 1]]) S('lowwall', x, z, r, { t: 'bathtile', w: 1.2 }); S('lounger', 48.6, 17, 1); S('lounger', 60.4, 17, 1); S('plant', 65.4, 17.4); S('plant', 43.6, 17.4); S('towels', 65.4, 12.4, 3); S('barrel', 65.4, -8.2); S('soapdrum', 53.4, -8.2); S('soapdrum', 62.4, 17.2);
  S('lowwall', 45.6, -1.6, 0); for (const x of [54, 58.5, 63]) S('barrier', x, -9.6, 0); for (const [x, z] of [[49, -8], [60, -8], [47, 16.6], [62, 16.6]]) FX.lamp(x, 4, z, 9, [0.5, 0.9, 1], 0.9); FX.lamp(54.5, 2, 5, 9, [0.4, 0.9, 1], 0.9); S('neon', 54.5, 17.9, 2, { y: 4, w: 6, h: 1.9, t: 'signbath', lr: 9, lk: 1.2, c: [0.4, 1, 0.8], flick: true, tough: true });
  for (const [t, x, z] of [['medkit', 44, 16.8], ['medkit', 65, 16.4], ['shells', 56, 16.8], ['drum', 65, -6.6], ['shells', 44, 4], ['vest', 54.5, 16.9], ['rockets', 65.2, 3]]) P(t, x, z); P('drum', 45, -13); P('medkit', 64.8, -13.2); P('grenades', 50, -13.2);
  // ---- boiler room
  const valves = 3; let turned = 0, press = 0; const turn = () => {
    turned++; if (turned === 1) { up.seal(true); sluice.seal(true); G.talk([['DEE', 'KEEP TURNING. OLD BOILERS JUST NEED A FIRM HAND.']]); G.spawnWave('boil1'); } else if (turned === 2) { G.talk([['YOU', 'SHE IS GETTING HOT.'], ['DEE', 'THAT IS WHAT THEY ALL THINK. ONE MORE.']]); G.spawnWave('boil2'); }
    else { G.setObjective('hold'); G.talk([['DEE', 'NOW STAY ALIVE WHILE SHE BUILDS UP. DO NOT RUSH HER.'], ['YOU', 'I HAVE NEVER RUSHED ANYONE.']]); G.quake(0.6); Snd.play('steam'); let said = false; G.onTick = (dt) => { if (G.player.dead) return; const was = press; press = Math.min(1, press + dt / 30); if (was < 0.34 && press >= 0.34) { G.quake(0.5); Snd.play('steam'); G.spawnWave('boil4'); } if (!said && press > 0.8) { said = true; G.quake(0.8); G.say('SHE IS GONNA BLOW. AND NOT IN THE FUN WAY.'); } if (press < 1) return; G.onTick = null; G.setObjective('out'); G.quake(1.6); FX.explode(91.2, 1.5, -1.5, 8, 200, { src: 'player' }); hole.blow(); G.talk([['DEE', 'THE EARTH MOVED, HONEY.'], ['YOU', 'FINALLY. SOMEBODY SAID IT.']]); }; G.spawnWave('boil3'); }
  };
  for (const [x, z, r] of [[72, -3, 1], [72, 5, 1], [80, -10.8, 0], [87, 6.4, 2], [80, 6.6, 2]]) S('boiler', x, z, r); S('valve', 67.14, 1, 1, { y: 1, act: turn }); S('valve', 84, -13.86, 0, { y: 1, act: turn }); S('valve', 83.4, 9.86, 2, { y: 1, act: turn });
  for (const [x, z, t] of [[76, 1, 0], [83.6, -7, 1.4], [77, 6.4, 2.6], [88.4, -8, 0.7], [70, 8, 3.2]]) S('steamjet', x, z, 0, { t }); S('cratemetal', 78, -5); S('crate', 79.3, -5); S('cratemetal', 85.6, 1.6); S('crate', 76.4, -3); S('barrier', 81.4, 1.4, 1); S('barrier', 88.2, -3.4, 1); S('barrier', 77.6, 8.4, 1); S('cratemetal', 84.3, -2.9); S('barrel', 90.8, 8.8); S('barrel', 91.2, -12.8); S('barrel', 68, -8.8); S('propane', 77, -13.2);
  FX.lamp(80, 4, -2, 13, [1, 0.5, 0.25], 0.9); FX.lamp(88, 4, 4, 10, [1, 0.45, 0.2], 0.8); FX.lamp(70, 5, -12, 7, [1, 0.6, 0.4], 0.8); for (const [t, x, z] of [['medkit', 91, -10], ['medkit', 68, 9], ['shells', 78, -12.8], ['drum', 90.8, 3.4], ['vest', 69, 8.8], ['rockets', 85, 9], ['shells', 74, 1], ['burner', 77.8, -8.6], ['fuel', 91, 6.6], ['drum', 68, -6]]) P(t, x, z);
  S('barrel', 95, 2); S('streetlamp', 100, 2.6, 2, { c: [0.6, 1, 0.5] }); P('medkit', 95, -5.2); S('neon', 107.95, 1.5, 3, { y: 2.2, w: 1.2, h: 0.48, t: 'signexit', c: [0.4, 1, 0.5], lr: 5, tough: true }); S('poster', 101, 2.98, 2, { y: 1.1, w: 3, h: 0.94, t: 'graf7' }); S('button', 110.92, -1.5, 3, { y: 0.8, label: 'EXIT LEVEL', act: () => G.win() });

  // ---- regulars
  S('regular', 8.2, 3.2, 0, { who: 'bea', face: EAST, drop: [8, 1.6] }); S('regular', 14.6, 20, 0, { who: 'inga', face: EAST, drop: [15.6, 20.6] });

  // ---- staff
  E('goon', 0.6, 2.6, WEST, { group: 'lot', patrol: [[0.6, 2.6], [-1, 8]] }); E('goon', -1.6, 9.6, WEST, { group: 'lot' }); P('vest', -12.8, 7.4);
  E('goon', 16.8, 2.6, WEST, { group: 'laundry' }); E('goon', 18.4, 6.6, WEST, { group: 'laundry' }); E('sudser', 22.8, 11.2, WEST, { group: 'laundry' }); E('goon', 10.6, 11, NORTH, { group: 'laundry' }); E('enforcer', 22.6, 1.2, WEST, { group: 'laundry' });
  E('bruiser', 12, -7, SOUTH, { group: 'counting', ambush: true }); E('goon', 9.4, -10.8, SOUTH, { group: 'counting', ambush: true }); E('sudser', 7, 20.6, NORTH, { group: 'press', ambush: true }); E('goon', 10.6, 20.8, NORTH, { group: 'press', ambush: true }); E('kegger', 5, 18.6, EAST, { group: 'press', ambush: true }); E('sudser', 22.4, -7, SOUTH, { group: 'soap' }); for (const [x, z] of [[18, -9], [20, -10.4], [22.6, -9.8]]) E('leech', x, z, SOUTH, { group: 'soap' });
  E('goon', 27.4, -7, SOUTH, { group: 'hall' }); E('masseur', 27.8, 11, NORTH, { group: 'hall' }); E('enforcer', 27, 14.4, NORTH, { group: 'hall' });
  E('masseur', 18, 20.2, EAST, { group: 'massage', ambush: true }); E('bruiser', 21, 19.2, EAST, { group: 'massage', ambush: true });
  E('goon', 36.6, -5.6, WEST, { group: 'lockers' }); E('goon', 40.8, -7.4, WEST, { group: 'lockers' }); E('peeper', 32, -0.4, NORTH, { group: 'lockers' }); E('peeper', 36, -15.6, SOUTH, { group: 'showers' }); for (const x of [32, 35, 40]) E('leech', x, -13, SOUTH, { group: 'showers' });
  E('sudser', 39.6, 9.4, WEST, { group: 'steam' }); E('masseur', 40.4, 12.6, WEST, { group: 'steam' }); E('goon', 36, 16.6, WEST, { group: 'steam' }); E('shellback', 38.6, 13.4, WEST, { group: 'steam' });
  E('goon', 58.6, 14.4, WEST, { group: 'bath', ambush: true }); E('goon', 62, 2, WEST, { group: 'bath', ambush: true }); E('enforcer', 55, -6.4, WEST, { group: 'bath', ambush: true }); E('marksman', 60.6, -11.4, SOUTH, { group: 'bath', post: true, ambush: true }); E('masseur', 64.4, 7.4, WEST, { group: 'bath', ambush: true });
  E('goon', 82, -4, WEST, { group: 'boil' }); E('griller', 85.4, -3.8, WEST, { group: 'boil' }); E('shellback', 78.6, 1.4, WEST, { group: 'boil' });
  for (const [x, z] of [[104, 1.6], [105.4, 2.2], [106.6, 1]]) E('leech', x, z, WEST, { group: 'sewer' }); E('peeper', 107, -4.6, WEST, { group: 'sewer' });

  const at = (...l) => l.map(([x, z]) => ({ x, z }));
  Object.assign(G.via, { cold: at([27.5, -12.6], [40.8, -9.6], [27.6, 0]), hot: at([28, 23.4], [27.6, 6]) }); for (const n of ['boil1', 'boil2', 'boil3', 'boil4']) G.via[n] = at([95.4, 6], [74.4, 12.8]);
  G.waves = {
    cold: [['leech', 34, -9.6], ['leech', 35, -9.6], ['leech', 36, -9.6], ['peeper', 31, -9.6], ['goon', 27.6, 0], ['sudser', 27.6, 2]], hot: [['shellback', 27.6, 6], ['masseur', 27.6, 8], ['goon', 27.6, 9], ['enforcer', 27.6, 18]], boil4: [['bruiser', 90, -11], ['griller', 90, 4], ['sudser', 79.8, 9], ['goon', 69, 7.4], ['goon', 90, -12]],
    boil1: [['goon', 90, -12], ['goon', 90, 5], ['sudser', 78.4, 9]], boil2: [['griller', 90, 0], ['masseur', 90.6, -11], ['goon', 69, 7.4], ['kegger', 89.8, 5.4]], boil3: [['leech', 80, 0], ['leech', 81, -2], ['leech', 84, -2], ['leech', 79, 2.6], ['enforcer', 90, -11], ['kegger', 79.8, 9]],
  };
  // the middle of the building fights back as one: front desk, lockers and steam all send for help
  G.fight('spa', ['hall', 'lockers', 'steam'], { doors: at([28, 23.4], [27.5, -12.6]), inside: (p) => p.x > 25.5 && p.x < 42.5, done: reward(['medkit', 'drum']), squads: [[['goon', 'sudser', 'goon'], 'HOUSEKEEPING.'], [['enforcer', 'enforcer', 'peeper'], 'SOMEBODY RANG THE FRONT DESK.']] });
  G.fight('laundry', ['laundry'], { doors: at([22.4, -9.6], [10.6, -6.6], [-5, 5], [0.6, 11.2]), done: reward(['medkit', 'shells']), squads: [[['leech', 'leech', 'leech', 'goon'], 'RINSE CYCLE.'], [['kegger', 'sudser', 'goon'], 'HEAVY LOAD COMING THROUGH.']] });
  G.fight('bath', ['bath'], { doors: at([51.8, 20.6], [59.7, -16.6]), inside: (p) => G.locked() && p.x > 43, squads: [[['leech', 'leech', 'leech', 'leech', 'goon'], 'SOMETHING BIT ME IN THE SHALLOW END.'], [['shellback', 'masseur', 'peeper', 'enforcer'], 'WHO INVITED THE WHOLE SPA PACKAGE?'], [['kegger', 'sudser', 'kegger'], 'TOWEL BOYS. WITH KEGS.'], [['bruiser', 'enforcer', 'sudser', 'goon'], 'FULL SERVICE, HUH?']], done: () => { reward(['medkit', 'vest', 'shells', 'drum'])(); b1.seal(false); b2.seal(false); up.free(); sluice.free(); G.setObjective('valves'); G.talk([['DEE', 'BOILER ROOM IS UP THE STAIRS. THREE VALVES. TURN THEM ALL.'], ['YOU', 'WHAT HAPPENS THEN?'], ['DEE', 'RELEASE, SWEETHEART. BIG RELEASE.']]); } });
  G.count = () => (G.objective === 'valves' ? turned + '/' + valves : G.objective === 'taps' ? taps + '/2' : G.objective === 'hold' ? Math.floor(press * 100) + '%' : '');

  G.secCams = []; const bathIn = () => { G.checkpoint('bath'); b1.seal(true); b2.seal(true); G.wake('bath'); G.setObjective('bath'); Snd.play('stinger'); Music.cue(1); G.say('TOWELS OFF, GENTLEMEN. OR ON. PLEASE, ON.'); };
  zone(44.6, -7, 66, 18, bathIn); zone(-13, -2, -4, 12, () => G.talk([['DEE', 'YOU ON THE LINE, HANDSOME?'], ['YOU', 'READING YOU. WHERE DOES THE MONEY GO?'], ['DEE', 'IN DIRTY, OUT CLEAN. LIKE MY LAST BOYFRIEND, BACKWARDS.']]));
  wireLevel({ laundry: () => { G.setObjective('red'); G.checkpoint('laundry'); }, counting: () => { G.wake('counting'); G.say('SO THIS IS WHERE THEY GET THEIR HANDS DIRTY.'); }, press: () => { G.wake('press'); G.say('PRESSED FOR TIME. SORRY.'); }, hall: () => { G.setObjective('taps'); G.checkpoint('hall'); Music.cue(2); G.say('SMELLS LIKE EUCALYPTUS AND LIES.'); }, massage: () => G.wake('massage'), lockers: () => G.checkpoint('lockers'), showers: () => G.say('RULE ONE: EYES UP.'), steam: () => { G.checkpoint('steam'); G.say('HOT, DAMP, FULL OF MEN SIGHING. NEVER AGAIN.'); }, landing: () => G.checkpoint('boiler'), sewer: () => { G.checkpoint('sewer'); G.wake('sewer'); Music.cue(2); } });
}

LEVELS.push({
  id: 'E1M2', loud: [6.5, -4, 25, 14], name: 'THE WET SPOT', par: '13:00', sectors: M2_SECTORS, start: [-12.4, 5, EAST], first: 'start', keyObj: { red: 'hall' }, music: 2, looks: ['goonspa', 'goonspa', 'goonb'], build: buildM2,
  obj: { start: 'GET INTO THE LAUNDROMAT', red: 'FIND THE RED KEYCARD: COUNTING ROOM', hall: 'RED DOOR TO THE BATHHOUSE', taps: 'TURN BOTH TAPS: SHOWERS AND STEAM ROOM', open: 'THE GREAT BATH IS OPEN', bath: 'DRAIN THE SWAMP', valves: 'TURN THE BOILER VALVES', hold: 'HOLD OUT. PRESSURE', out: 'OUT THROUGH THE HOLE' },
  kit: { own: { shotgun: true, smg: true }, res: { cal: 60, shells: 18, drum: 80, rockets: 0, fuel: 0 }, nades: 3, cur: 'shotgun', armor: 50 },
  quips: ['RINSE AND REPEAT.', 'THAT STAIN IS NOT COMING OUT.', 'TUMBLE DRY, LOWLIFE.', 'YOU MISSED A SPOT. NOW YOU ARE ONE.', 'EXFOLIATED.'],
  marks: [['lot', 'gr_tyre', -4, 5, 4], ['lot', 'gr_outline', 2.4, 3.4, 1.6], ['counting', 'gr_outline', 12.6, -7, 1.5]],
  won: 'The books name a supplier: BIG RICHARD, who moves his product by boat from Woody Pier. The only road to it runs through the SNUG HARBOR MOTEL, where nobody signs their real name and the walls hear everything.',
});
