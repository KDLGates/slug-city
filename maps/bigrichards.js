'use strict';
// ================================================================
// E1M4: BIG RICHARD'S. Meat packers, hard since 1969.
//
// 1. Tell a friend: you jam the ram on the sausage machine and hold the hall while one skin fills to the size of a van, until it
//    bursts and takes the wall with it. Then you fight Big Richard in his own fire pit, and his fifty-foot sign comes down on the way out.
// 2. New in each room: the dock (the front of the house, lit up), the gift shop (grillers indoors), the packing floor (three levels: a
//    drain to drop into, belts that end in grinders, a gantry over both, and beef going round on a rail), the office (his portrait), the
//    freezer (a hill of ice), the cutting room (cover that walks past you on hooks), the smokehouse (steam by turns), the hall (a gallery
//    round a skin that takes up more of the room every second), the grill (a pit in terraces, hotplates by turns, and a man who cannot turn corners).
// 3. Best spots. Floor: the gantry, until the office side opens; the drain, until they stand round it. Hall: the gallery, until its
//    own doors open. Grill: behind a column in the pit, which is the idea, until his staff line the terraces.
// 4. Tells: a draught and a hum behind the gift shop shelves; a crack with firelight in it in the smokehouse.
// 5. Slugs on expenses: he has his name on everything, and nobody has ever dared to tell him what the sign looks like.
// ================================================================
{
  const night = [0.46, 0.42, 0.56], sea = { hazard: 'water', f: -1.4, c: 0, ct: null, wt: 'planks', light: [0.42, 0.44, 0.62] };
  const front = { ft: 'planks', ct: null, wt: 'br_yard', c: 5, light: night, grime: 'street' };
  const works = { c: 11, ft: 'br_floor', ct: 'ceildark', wt: 'br_wall', band: [6, 'br_glass'], grime: 'wet', light: [0.72, 0.6, 0.54], trim: { skirt: { t: 'metal', h: 0.14, d: 0.05 }, frame: { t: 'metal', w: 0.14, d: 0.07 }, beams: { t: 'metal', w: 0.3, h: 0.45, every: 5 } } }; // the packing floor and the hall: tile, brick, then tall lit windows
  const deck = { ...works, ft: 'metalfloor', loT: 'br_wall', light: [0.64, 0.54, 0.48] }, drain = { ...works, loT: 'br_wall', light: [0.7, 0.46, 0.42] }, grinder = { ...works, hazard: 'grinder', f: 0.05, ft: 'blades', ffx: 6, wt: 'metal', loT: 'metal', light: [1, 0.4, 0.3] };
  const yard = { c: 8, ft: 'factfloor', ct: null, wt: 'br_yard', light: [0.62, 0.48, 0.46] }, pit = { ...yard, loT: 'brickd', light: [0.72, 0.48, 0.4] };
  const hot = (id, rect, t) => ({ id, in: 'pit3', rect, c: 8, f: -1.5, hazard: 'hot', hot: t, ft: 'hotplate', ct: null, wt: 'metal', light: [0.6, 0.42, 0.36] });
  const all = (type, list) => list.map(([x, z, r = 0, o]) => ({ type, at: [x, z], r, ...o }));
  const beef = (loop, n, v, rail) => Array.from({ length: n }, (_, i) => ({ type: 'br_carcass', at: [loop[0], loop[1]], r: i & 1, loop, u: i / n, v, rail })); // n sides of beef going round on one line

  MapKit.register({
    id: 'E1M4', name: "BIG RICHARD'S", par: '13:00', music: 4, looks: ['goonmeat', 'goonmeat', 'goon'], start: [-27, 8, 'E'], keyObj: { red: 'freezer' },
    won: 'Big Richard is off the menu. Bea reopened the laundry, Inga is booked through spring, Lola charges by the night again, and Frankie runs the plant, where the label now lists the ingredients. At the Salt Lick, Dee pours two stiff ones, slides you a mop, and points at the floor. Heroes clean up after themselves.',
    kit: { own: { shotgun: true, smg: true, launcher: true, burner: true }, res: { cal: 84, shells: 30, drum: 120, rockets: 3, fuel: 40 }, nades: 3, cur: 'shotgun', armor: 50 },
    quips: ['THE WURST IS OVER.', 'LINKED, SMOKED AND STUFFED.', 'CONTENTS MAY VARY.', 'NOW THAT IS GROUND CHUCK.', 'HOLD THE MUSTARD.', 'BEST SERVED MESSY.'],
    marks: [['quay', 'gr_tyre', -20, 9, 4], ['gift', 'gr_outline', 10.4, 11.4, 1.6], ['cut', 'gr_outline', 54, -34, 1.6]],
    rooms: [
      // ---- the wharf: open water on the south, the front of the house at the east end, on its loading dock
      { id: 'quay', rect: [-32, 0, -12, 16], ...front, high: { N: 8 } },
      { id: 'yard', rect: [-12, 0, 1.4, 16], ...front, high: { N: 8 } },
      { id: 'dstep', of: 'yard', rect: [1.4, 0, 2, 16], ...front, f: 0.5, loT: 'hazard', high: { N: 8 } },
      { id: 'dock', of: 'yard', rect: [2, 0, 6, 16], ...front, f: 1, ft: 'concrete', loT: 'hazard', high: { N: 8, E: 9.4 } },
      { id: 'jetty', rect: [-14, 16, -8, 28], c: 1.35, ft: 'planks', ct: null, wt: 'planks', loT: 'darkwood', light: night },
      { id: 'seaW', rect: [-32, 16, -14, 36], ...sea }, { id: 'seaE', rect: [-8, 16, 6, 36], ...sea, high: { E: [9, 'br_yard'] } },
      { id: 'gift', rect: [7, 1, 20, 15], f: 1, c: 5, ft: 'floortile', ct: 'ceil', wt: 'br_check', light: [0.86, 0.76, 0.66], grime: 'shop' },
      { id: 'souvenir', rect: [11, -5, 19, 0], f: 1, c: 3.8, ft: 'concrete', ct: 'ceildark', wt: 'brick', light: [0.6, 0.46, 0.36], secret: true, tell: 'a hum and a draught behind the gift shop shelves' },
      // ---- the packing floor: in on a landing, down to the floor, down again into the drain, or up to the gantry
      { id: 'plant', rect: [21, -7, 53, 23], poly: [[21, -7], [53, -7], [53, 4.4], [48.4, 4.4], [48.4, 11], [53, 11], [53, 23], [36, 23], [36, 18.6], [31, 18.6], [31, 23], [21, 23], [21, 11], [25.4, 11], [25.4, 3], [21, 3]], ...works },
      { id: 'landing', of: 'plant', rect: [21, 3, 24.6, 11], ...deck, f: 1, loT: 'hazard' }, { id: 'lstep', of: 'plant', rect: [24.6, 3, 25.4, 11], ...deck, f: 0.5, loT: 'hazard' },
      { id: 'drain1', in: 'plant', rect: [28, 0.4, 46, 9.6], ...drain, f: -0.5 }, { id: 'drain2', in: 'drain1', rect: [28.8, 1.2, 45.2, 8.8], ...drain, f: -1 }, { id: 'drain3', in: 'drain2', rect: [29.6, 2, 44.4, 8], ...drain, f: -1.5, ft: 'br_drain' },
      { id: 'beltA', in: 'plant', rect: [25, -4.4, 47, -2], ...works, hazard: 'conveyor', ft: 'beltx', loT: 'hazard', f: 0.45, push: [2.4, 0], load: true, light: [0.7, 0.58, 0.5] }, { id: 'grindA', in: 'beltA', rect: [43.6, -4.1, 46.7, -2.3], ...grinder },
      { id: 'beltB', in: 'plant', rect: [25, 12.6, 45, 15], ...works, hazard: 'conveyor', ft: 'beltx', loT: 'hazard', ffx: 5, f: 0.45, push: [-2.4, 0], load: true, light: [0.7, 0.58, 0.5] }, { id: 'grindB', in: 'beltB', rect: [25.3, 12.9, 28.4, 14.7], ...grinder },
      { id: 'office', rect: [54, 9, 68, 22], f: 3.3, c: 7.5, ft: 'carpet', ct: 'ceil', wt: 'wainscot', light: [0.76, 0.6, 0.48], grime: 'bar' },
      // ---- cold: a hill of ice up to the cutting room, and beef on the move round its kill floor
      { id: 'freezer', style: 'cold', rect: [38, -19.4, 54, -9], c: 5, ice: true }, { id: 'icehill', of: 'freezer', style: 'cold', rect: [38, -22.4, 54, -19.4], c: 5, slope: { dir: 'N', rise: 1.2 }, ice: true }, { id: 'icetop', of: 'freezer', style: 'cold', rect: [38, -27, 54, -22.4], f: 1.2, c: 5, ice: true },
      { id: 'cut', rect: [35.4, -44, 56, -28], f: 1.2, c: 6, ft: 'kitchentile', ct: 'ceil', wt: 'br_wall', light: [0.82, 0.8, 0.74], grime: 'wet' },
      { id: 'kill1', in: 'cut', rect: [39.4, -41, 52, -32.4], f: 0.7, c: 6, ft: 'br_floor', ct: 'ceil', wt: 'br_wall', loT: 'br_steel', light: [0.82, 0.72, 0.68], grime: 'wet' }, { id: 'kill2', in: 'kill1', rect: [40.2, -40.2, 51.2, -33.2], f: 0.2, c: 6, ft: 'br_drain', ct: 'ceil', wt: 'br_wall', loT: 'br_steel', light: [0.86, 0.62, 0.58] },
      // ---- hot: in on a ledge, down among the racks
      { id: 'smoke', rect: [22, -27, 37, -12], poly: [[22, -27], [30.8, -27], [30.8, -22.6], [37, -22.6], [37, -12], [22, -12]], c: 5.6, ft: 'factfloor', ct: 'charred', wt: 'br_soot', light: [0.66, 0.4, 0.27], grime: 'shop' },
      { id: 'smokeledge', of: 'smoke', rect: [32.4, -27, 37, -22.6], f: 1.2, c: 5.6, ft: 'planks', ct: 'charred', wt: 'br_soot', loT: 'darkwood', light: [0.66, 0.42, 0.3], grime: 'shop' },
      { id: 'stash', rect: [26, -33, 34, -28], c: 2.8, ft: 'concrete', ct: 'ceildark', wt: 'brick', light: [0.62, 0.42, 0.32], secret: true, tell: 'firelight through a crack in the smokehouse wall' },
      // ---- the hall, with a gallery round two sides of it
      { id: 'hall', rect: [2, -32, 21, -10], ...works, light: [0.66, 0.52, 0.48] },
      { id: 'sump', in: 'hall', rect: [9, -23, 15.6, -16.6], ...drain, f: -0.5, ft: 'br_drain' },
      { id: 'prep', style: 'kitchen', rect: [-9, -28, 0, -14], c: 4, wt: 'meatwall', grime: 'wet' },
      // ---- the grill: his terrace at the back, three steps down to the fire
      { id: 'grill', rect: [-43, -36, -11, -3], poly: [[-43, -29], [-36, -36], [-36, -32.6], [-18, -32.6], [-18, -36], [-11, -29], [-11, -9], [-17, -3], [-37, -3], [-43, -9]], ...yard },
      { id: 'terrace', of: 'grill', rect: [-33, -36, -21, -32.6], ...yard, f: 1.5, ft: 'br_check', loT: 'brickd' },
      { id: 'pit1', in: 'grill', rect: [-37, -30, -17, -11.6], ...pit, f: -0.5 }, { id: 'pit2', in: 'pit1', rect: [-36, -29, -18, -12.6], ...pit, f: -1 }, { id: 'pit3', in: 'pit2', rect: [-35, -28, -19, -13.6], ...pit, f: -1.5, ft: 'br_floor' },
      hot('hot1', [-34.4, -27.4, -29.4, -22.8], 0.01), hot('hot2', [-24.6, -27.4, -19.6, -22.8], 4.5), hot('hot3', [-34.4, -18.8, -29.4, -14.2], 4.5), hot('hot4', [-24.6, -18.8, -19.6, -14.2], 0.01),
    ],
    stairs: [
      { id: 'sa', rect: [48.4, 4.4, 53, 11], from: 0, to: 3.3, dir: 'S', style: 'factory', c: 11 }, { id: 'sb', rect: [31, 18.6, 36, 23], from: 0, to: 3.3, dir: 'E', style: 'factory', c: 11 },
      { id: 'sm', rect: [30.8, -27, 32.4, -22.6], from: 0, to: 1.2, dir: 'E', style: 'back', c: 5.6 },
      { id: 'ta', rect: [-36, -36, -33, -32.6], from: 0, to: 1.5, dir: 'E', style: 'roof', c: 8 }, { id: 'tb', rect: [-21, -36, -18, -32.6], from: 0, to: 1.5, dir: 'W', style: 'roof', c: 8 },
    ],
    // ---- the storeys: a gantry round the corner of the packing floor, and a gallery over the hall. Both can be fought on and under
    decks: [
      { id: 'gantryE', rect: [48.4, 11, 53, 23], y: 3.3, rail: 'NW', legs: true }, { id: 'gantryS', rect: [36, 18.6, 48.4, 23], y: 3.3, rail: 'NW', legs: true },
      { id: 'galleryN', rect: [9, -32, 21, -28], y: 2.6, rail: 'SW', legs: true }, { id: 'galleryE', rect: [17.4, -28, 21, -19.6], y: 2.6, rail: 'SW', legs: true },
    ],
    steps: [{ id: 'ha', rect: [17.4, -19.6, 21, -15.2], from: 0, to: 2.6, dir: 'N' }, { id: 'hb', rect: [9, -28, 12, -24.4], from: 0, to: 2.6, dir: 'N' }],
    links: [
      { id: 'front', rect: [6, 6, 7, 8.4], type: 'swing', f: 1, skin: 'doorclub' }, { id: 'giftwin', rect: [6, 10.4, 7, 13.6], type: 'barred', f: 2.1 }, { id: 'giftwin2', rect: [6, 2, 7, 4.6], type: 'barred', f: 2.1 }, { id: 'shelfdoor', rect: [14, 0, 15.2, 1], type: 'hidden', f: 1 },
      { id: 'floordoor', rect: [20, 6, 21, 8.4], type: 'metal', f: 1 }, { id: 'officedoor', rect: [53, 13, 54, 14.6], type: 'swing', f: 3.3, skin: 'doorclub' }, { id: 'officewin', rect: [53, 16.4, 54, 21], type: 'barred', f: 4.4, h: 1.9 },
      { id: 'cold', rect: [45, -9, 47, -7], type: 'locked', key: 'red', skin: 'br_door_cold', h: 2.8 }, { id: 'cutdoor', rect: [45, -28, 47, -27], type: 'metal', f: 1.2 }, { id: 'smokedoor', rect: [35.5, -28, 37, -27], type: 'metal', f: 1.2 }, { id: 'crack', rect: [28.4, -28, 30, -27], type: 'break', tex: 'crackbrick' },
      { id: 'halldoor', rect: [21, -15, 22, -12.6], type: 'metal' }, { id: 'burst', rect: [0, -23.5, 2, -17.5], type: 'bigbreak', scripted: true, h: 3.6 }, { id: 'grillgate', rect: [-11, -23, -9, -19], type: 'metal', h: 2.8 },
      { id: 'breach', rect: [-27, -3, -21, 0], type: 'bigbreak', scripted: true, h: 4.4 },
    ],
    closets: [
      { id: 'plantN', room: 'plant', side: 'N', at: 8, style: 'factory' }, { id: 'plantE', room: 'plant', side: 'E', at: 5, style: 'factory' }, { id: 'plantS', room: 'plant', side: 'S', at: 5, style: 'factory' }, { id: 'plantW', room: 'plant', side: 'W', at: 26, style: 'factory' }, { id: 'plantUp', room: 'plant', side: 'S', at: 26, style: 'factory' },
      { id: 'hallN', room: 'hall', side: 'N', at: 10, style: 'factory' }, { id: 'hallS', room: 'hall', side: 'S', at: 12, style: 'factory' }, { id: 'hallE', room: 'hall', side: 'E', at: 2.5, style: 'factory' },
      { id: 'grillN', room: 'terrace', side: 'N', at: 1.6, style: 'kitchen' }, { id: 'grillW', room: 'grill', side: 'W', at: 16, style: 'kitchen' }, { id: 'grillE', room: 'grill', side: 'E', at: 24.4, style: 'kitchen' },
    ],
    props: [
      // ---- the wharf. The sign says it all, and it can be read from the far end
      { type: 'neon', at: [5.9, 7.2], r: 3, y: 4.2, w: 13, h: 4.9, t: 'br_neon', c: [1, 0.45, 0.2], lr: 18, lk: 1.4, ly: -0.6, tough: true }, { type: 'br_lorry', at: [-5.6, 2], r: 0 }, { type: 'br_stack', at: [-10.4, 1.4], h: 15 },
      ...all('br_pallet', [[-20, 5], [-17.6, 11.4, 1], [-3, 11.4, 0, { n: 3 }], [-6.4, 7.6, 1], [3.4, 13.4, 1], [-26.6, 13.4]]), ...all('meatbin', [[4.8, 1.4], [-9, 13.6, 1]]), { type: 'barrier', at: [-0.6, 5], r: 1 }, { type: 'dumpster', at: [-16, 0.75] }, { type: 'streetlamp', at: [-13.4, 0.4] }, { type: 'streetlamp', at: [-29.6, 0.4], flick: true }, { type: 'bollard', at: [-15, 15.5] }, { type: 'bollard', at: [-7, 15.5] }, { type: 'bollard', at: [0.4, 15.4] }, { type: 'firebarrel', at: [-23.6, 13.6] }, { type: 'bags', at: [-18.4, 0.7] }, { type: 'fishrack', at: [-29, 14.6], r: 2 }, { type: 'barrel', at: [4.9, 15.2] }, { type: 'barrel', at: [-1.4, 15] },
      { type: 'poster', at: [-19.2, 0.02], y: 0.9, w: 1.1, h: 1.38, t: 'adinches' }, { type: 'poster', at: [-31.98, 6], r: 1, y: 1, w: 1.1, h: 1.38, t: 'adtool' }, { type: 'poster', at: [5.98, 5.3], r: 3, y: 2, w: 0.75, h: 1.6, t: 'adinches' }, { type: 'bench', at: [-9, 24], r: 3 }, { type: 'bollard', at: [-13.5, 27.4] }, { type: 'poster', at: [-20, 0.02], y: 4.9, w: 9.6, h: 2.4, t: 'br_ghost' }, { type: 'br_pipes', at: [-29.4, 0.24], w: 1.8 },
      // ---- the gift shop
      { type: 'br_mascot', at: [18.6, 13.4], r: 3 }, { type: 'footlong', at: [13.6, 7.6], r: 1 }, { type: 'shelf', at: [10, 1.35] }, { type: 'shelf', at: [17.6, 1.35] }, { type: 'shelf', at: [10.4, 10.6], r: 1, w: 1.4 }, { type: 'counter', at: [17, 4.6], r: 1, w: 1.5, t: 'darkwood' }, { type: 'register', at: [17, 4.2], r: 3, y: 2.05 }, { type: 'lovetest', at: [7.45, 14.3], r: 1 }, { type: 'vending', at: [15.6, 14.6], r: 2 }, { type: 'table', at: [14.6, 12] }, { type: 'table', at: [9.6, 4.4], r: 1 }, { type: 'switch', at: [19.97, 9.4], r: 3, y: 2.35, secs: ['gift'] },
      { type: 'poster', at: [11.6, 14.98], r: 2, y: 1.7, w: 4.8, h: 2.4, t: 'br_merch' }, { type: 'poster', at: [19.98, 3.4], r: 3, y: 2, w: 3.2, h: 2.2, t: 'br_cuts' }, { type: 'poster', at: [7.02, 9.4], r: 1, y: 2, w: 1.1, h: 1.38, t: 'adinches' }, { type: 'plant', at: [7.6, 1.7] },
      { type: 'boiler', at: [17.6, -3.6], h: 2.6 }, { type: 'cratemetal', at: [12, -4.2] }, { type: 'poster', at: [15, -4.98], y: 1.8, t: 'poster2' }, { type: 'cash', at: [13.6, -4.4] },
      // ---- the packing floor
      { type: 'br_strips', at: [21.15, 7.2], r: 1, w: 1.2, h: 2.5 }, { type: 'br_rail', at: [27, -0.8], loop: [27, -0.8, 47.2, 11.2], y: 3.3 }, ...beef([27, -0.8, 47.2, 11.2], 13, 0.8, 3.4),
      ...all('br_vat', [[32.4, 4], [36, 6.6], [39.4, 3.6], [42.8, 6.2]]), ...all('br_pallet', [[30.8, 7], [35.6, 3, 0, { n: 4 }], [43.2, 2.8, 1, { n: 4 }], [30, -5.9, 0, { n: 4 }], [38.4, -5.9, 0, { n: 4 }], [35, 10.2, 0, { n: 3 }], [41.6, 10.2, 0, { n: 4 }], [22.6, 13.4, 1], [33.4, 17.2, 0, { n: 4 }], [46.8, 16.4, 1, { n: 3 }], [25.4, 5.6, 1, { n: 3 }], [49.6, 8.6, 1, { n: 3 }], [28.4, 11.8, 0, { n: 3 }]]), ...all('br_table', [[27.4, 17.2], [40, 17.2], [36, -1.3, 0, { w: 1.1 }]]), ...all('br_mincer', [[51.8, -3.6, 3], [22.2, 20.6, 1]]), ...all('br_block', [[50.4, 0.6], [23.4, -4.6, 1], [28.6, 20.8]]), ...all('meatbin', [[47, -5.8], [24, 17.6, 1]]), ...all('barrier', [[42.4, -5.6], [26.6, 5.4, 1]]),
      ...all('column', [[34, 5.4], [40.6, 5.6]]).map((p) => ({ ...p, h: 12.4 })), ...all('column', [[24.2, -0.2], [47, 13.6]]).map((p) => ({ ...p, h: 10.9 })),
      ...all('br_pallet', [[44.6, 19.5], [38.8, 19.5], [49.2, 14.8, 1]]).map((p) => ({ ...p, y: 3.3 })), { type: 'cratemetal', at: [51.6, 21.8], y: 3.3 }, { type: 'crate', at: [41.8, 22.2], y: 3.3 }, ...all('br_vat', [[50.4, 21.8], [37.6, 21.6]]), { type: 'br_table', at: [43, 22] }, { type: 'br_mincer', at: [51.8, 13.4], r: 3 }, { type: 'br_pallet', at: [50, 17.4], n: 3 }, ...all('barrel', [[21.8, -6.2], [52.2, 2.6], [29.8, 22.2]]), { type: 'propane', at: [44.6, 11.9] }, { type: 'propane', at: [23, 9.8] },
      { type: 'br_pipes', at: [31.4, -6.76], w: 5.4, up: 3.6 }, { type: 'br_pipes', at: [47.6, 22.76], r: 2, w: 3.6, y: 3.3, up: 2.9 }, { type: 'neon', at: [41.2, -6.9], y: 3, w: 3, h: 1, t: 'signmeat', c: [1, 0.4, 0.4], lr: 5, tough: true }, { type: 'neon', at: [50, -6.9], y: 3.4, w: 3.4, h: 1.42, t: 'signsafety', c: [0.8, 1, 0.7], lr: 6, tough: true }, { type: 'poster', at: [40.6, 22.98], r: 2, y: 5, w: 3, h: 0.94, t: 'graf3' }, { type: 'poster', at: [21.02, 12.4], r: 1, y: 1, w: 1.1, h: 1.38, t: 'admanly' }, { type: 'neon', at: [21.1, 7.2], r: 1, y: 6.6, w: 8, h: 3, t: 'br_neon', c: [1, 0.45, 0.2], lr: 10, lk: 1, tough: true },
      // ---- the office
      { type: 'counter', at: [63, 16], r: 1, w: 1.6, t: 'darkwood' }, { type: 'sofa', at: [58, 20.8], r: 2 }, { type: 'sofa', at: [58.4, 10], r: 0 }, { type: 'safe', at: [67.4, 20.6], r: 3, loot: ['vest', 'rockets', 'fuel'] }, { type: 'piano', at: [64.6, 9.8] }, { type: 'jukebox', at: [54.7, 10.4], r: 1 }, { type: 'cash', at: [64.8, 21.2] }, { type: 'pooltable', at: [58.4, 15.6] }, { type: 'fountain', at: [67, 10] }, { type: 'switch', at: [54.03, 15.4], r: 1, y: 4.65, secs: ['office'] }, { type: 'poster', at: [67.98, 16], r: 3, y: 4, w: 2.55, h: 3.3, t: 'br_portrait' }, { type: 'poster', at: [61, 21.98], r: 2, y: 4.4, w: 2.9, h: 2, t: 'br_cuts' }, { type: 'plant', at: [54.7, 21.3] }, { type: 'tv', at: [63, 17.2], r: 1, y: 4.35 },
      // ---- the freezer
      ...all('br_carcass', [[40.6, -12.4, 0, { rail: 5 }], [43.8, -12.4, 1, { rail: 5 }], [48.6, -12.4, 0, { rail: 5 }], [51.4, -12.4, 1, { rail: 5 }], [41.6, -15.6, 1, { rail: 5 }], [44.6, -16, 0, { rail: 5 }], [49.6, -15.6, 1, { rail: 5 }], [40.8, -24.6, 0, { rail: 5 }], [43.4, -25.2, 1, { rail: 5 }], [49.4, -24.6, 0, { rail: 5 }], [52, -25.2, 1, { rail: 5 }]]),
      { type: 'cratemetal', at: [39.2, -11] }, { type: 'cratemetal', at: [43, -23.4] }, { type: 'crate', at: [48.6, -18] }, { type: 'crate', at: [41.4, -18.2] }, ...all('br_pallet', [[50.6, -23.4], [45, -14, 1]]), { type: 'icebox', at: [53.4, -14], r: 3 }, { type: 'fishrack', at: [39.4, -26.5] }, { type: 'neon', at: [46, -26.9], y: 4, w: 2.8, h: 0.8, t: 'br_sign_cut', c: [0.7, 1, 0.85], lr: 4, tough: true },
      // ---- the cutting room
      { type: 'br_rail', at: [41.4, -39], loop: [41.4, -39, 50, -34.4], y: 3.3 }, ...beef([41.4, -39, 50, -34.4], 7, 1, 3.2), ...all('br_table', [[45.6, -36.7], [40.6, -30.2], [51.4, -42.6]]), ...all('br_block', [[53.8, -33.4, 1], [37.4, -36, 1], [43.4, -42.8]]), ...all('br_saw', [[37, -42.8], [54.8, -38.4, 3]]), { type: 'br_mincer', at: [54.6, -42.4], r: 3 }, { type: 'br_vat', at: [37.2, -39.4] }, { type: 'sink', at: [55.7, -30.4], r: 3 }, { type: 'sink', at: [55.7, -31.6], r: 3 }, { type: 'fridge', at: [35.9, -32.6], r: 1 }, { type: 'propane', at: [49, -30.6] }, { type: 'poster', at: [46, -43.98], y: 2.8, w: 4.4, h: 3, t: 'br_cuts' }, { type: 'poster', at: [36.6, -28.02], r: 2, y: 3.9, w: 2, h: 0.6, t: 'br_sign_smoke' },
      // ---- the smokehouse
      ...[[25.6, -15.6], [30, -15.6], [25.6, -23], [28.4, -20.6], [33.6, -16], [35, -19.6]].map((at) => ({ type: 'links', at })), { type: 'br_coals', at: [24, -25.4] }, { type: 'br_coals', at: [35.4, -14] }, { type: 'br_coals', at: [27.8, -13.4] }, { type: 'firebarrel', at: [28.4, -31.8] }, { type: 'stove', at: [26.4, -26.5] }, { type: 'steamjet', at: [29.4, -18.4], t: 1 }, { type: 'steamjet', at: [25, -19], t: 3 }, ...all('br_pallet', [[31.8, -19.4, 1], [33.4, -23.4]]), { type: 'br_table', at: [24.6, -17.4], w: 1.1 }, { type: 'br_table', at: [28.6, -23.6], w: 1 }, { type: 'barrel', at: [31.6, -12.8] }, { type: 'poster', at: [33.98, -30], r: 3, y: 1, t: 'poster1' }, { type: 'cash', at: [27, -32.2] }, { type: 'poster', at: [22.02, -17.4], r: 1, y: 3, w: 2.8, h: 0.8, t: 'br_sign_hall' },
      // ---- the hall: the machine, the skin, and not enough room for both of you
      { type: 'stuffer', at: [5, -28.8], r: 1, flag: 'stuff' }, { type: 'casing', id: 'skin', at: [4.7, -20.5], len: 12, secs: 54, flag: 'stuff' }, { type: 'winch', at: [10, -30.4], y: 2.6, label: 'JAM THE RAM', do: [{ flag: 'stuff' }, { hold: 'hall' }, { talk: [['FRANKIE', 'WHO IS OVERFILLING MY MACHINE?'], ['YOU', 'HOW MUCH CAN IT TAKE?'], ['FRANKIE', 'NOBODY EVER GOT TO FIND OUT.']] }] },
      ...all('br_vat', [[11, -14, 0, { h: 1.4 }], [15, -24.6]]), ...all('br_pallet', [[16.4, -13], [4.6, -19.4, 1], [5, -27.6, 0], [8.6, -14.4, 1], [13.8, -18], [10.4, -21.4, 1], [13.4, -31.2, 0, { y: 2.6 }], [18.6, -27, 1, { y: 2.6 }], [19.6, -22.6, 1, { y: 2.6 }], [15.4, -29.6, 1], [19.4, -25.4]]), ...all('br_table', [[5, -11.8], [8.6, -12.2]]), { type: 'br_mincer', at: [19.8, -11], r: 3 }, { type: 'br_block', at: [15.8, -20.6], r: 1 }, { type: 'cratemetal', at: [16.6, -28.8], y: 2.6 }, { type: 'propane', at: [14.4, -27.2] }, { type: 'barrel', at: [20.4, -31.4], y: 2.6 },
      ...[[12, -15.6], [14.6, -22], [8, -18]].map((at) => ({ type: 'links', at })), { type: 'neon', at: [2.1, -13], r: 1, y: 3.6, w: 3.4, h: 1.42, t: 'signsafety', c: [0.8, 1, 0.7], lr: 6, tough: true }, { type: 'br_pipes', at: [5.6, -31.76], w: 3, up: 5 }, { type: 'br_pipes', at: [11, -10.24], r: 2, w: 4.6, up: 3.6 },
      // ---- the kitchen
      { type: 'counter', at: [-4.6, -24], w: 2 }, { type: 'stove', at: [-6, -27.5] }, { type: 'stove', at: [-4.9, -27.5] }, { type: 'fridge', at: [-0.6, -27], r: 3 }, { type: 'table', at: [-3, -15.4] }, { type: 'meatbin', at: [-8, -15], r: 2 }, { type: 'sink', at: [-0.3, -16], r: 3 }, { type: 'br_block', at: [-4.4, -18.6] }, { type: 'neon', at: [-8.9, -25.4], r: 1, y: 2.7, w: 2.6, h: 0.7, t: 'br_sign_grill', c: [1, 0.5, 0.2], lr: 4, tough: true }, { type: 'poster', at: [-4.4, -14.02], r: 2, y: 1.6, w: 2.6, h: 1.8, t: 'br_cuts' },
      // ---- the grill, under the great foot long. The columns are for him
      { type: 'bigdog', id: 'dog', at: [-24, -8], dawn: true, do: [{ blow: 'breach' }, { say: 'WELL. THAT IS ONE WAY TO GET IT DOWN.' }] }, { type: 'neon', at: [-27, -35.9], y: 4.3, w: 9.4, h: 3.5, t: 'br_neon', c: [1, 0.45, 0.2], lr: 15, lk: 1.4, ly: -0.6, tough: true }, { type: 'br_throne', at: [-27, -35] },
      ...all('column', [[-32, -20.8], [-22, -20.8], [-27, -25.4], [-27, -16.2]]).map((p) => ({ ...p, h: 5.6 })), { type: 'br_stack', at: [-40.4, -24.4], r: 1, h: 13 }, { type: 'br_stack', at: [-40.4, -13], r: 1, h: 13 }, ...all('br_coals', [[-36.6, -31.4], [-17.4, -31.4], [-16, -10.6], [-38, -10.6]]),
      ...all('lowwall', [[-15, -26.4, 1], [-15, -15.2, 1], [-31, -31, 0], [-23, -31, 0], [-32.6, -9.6, 0], [-18.6, -9.4, 0]]).map((p) => ({ ...p, t: 'brickd', w: 1.4 })), ...all('br_table', [[-30.6, -33.6, 0, { w: 1.1 }], [-23.4, -33.6, 0, { w: 1.1 }], [-29.6, -5.4], [-18.6, -5]]), ...all('br_block', [[-38.8, -19, 1], [-13, -18], [-35, -6.4]]), ...all('br_vat', [[-12.6, -13.6], [-38.6, -28.6]]), ...all('br_pallet', [[-14, -23.6], [-41.6, -17.8, 1]]), ...all('crate', [[-20.6, -12.1], [-33.4, -29.5], [-36.5, -20.8], [-17.5, -20.8]]), ...all('barrel', [[-16.2, -33], [-40.4, -8.8], [-14.8, -7.6]]), { type: 'footlong', at: [-27, -20.8] }, ...all('boiler', [[-40.2, -11], [-14, -28.8, 3], [-31.4, -7.4, 2]]).map((p) => ({ ...p, h: 2.8 })),
    ],
    pickups: [
      ['shells', -21, 1.4], ['bullets', 4.8, 14], ['drum', -30, 2.4], ['snack', -9.4, 4.4],
      ['snack', 9.6, 6.8], ['medkit', 18.8, 2.4], ['shells', 8, 11], ['drum', 13, 13.4], ['rockets', 13, -1.6], ['vest', 16, -1.4], ['fuel', 14.6, -3.4], ['footlong', 12, -2.6],
      ['medkit', 22, -5.2], ['shells', 49.6, 21.8, 3.3], ['drum', 32.4, 6], ['medkit', 51.8, 18, 3.3], ['grenades', 34.6, -6], ['bullets', 25.6, 21.8], ['fuel', 51.6, -1.4], ['shells', 22, 4], ['drum', 47.4, 8.4], ['medkit', 40.8, 6.8], ['rockets', 41, 21, 3.3],
      ['keyred', 62.95, 15.55, 4.38], ['medkit', 67, 12.6], ['drum', 55, 20], ['shells', 61, 20.6], ['vest', 39, -17],
      ['shells', 53, -10.4], ['medkit', 39.2, -14], ['drum', 52.6, -26],
      ['shells', 38.6, -29], ['medkit', 54.8, -29], ['drum', 46, -42], ['grenades', 36.4, -41], ['footlong', 52.6, -36.6],
      ['rockets', 36.2, -18], ['fuel', 23, -23.4], ['medkit', 33.6, -13], ['drum', 23, -14], ['shells', 29.6, -26],
      ['rockets', 27.2, -30], ['rockets', 31.6, -32], ['vest', 33, -31.6], ['drum', 32, -29.4], ['footlong', 29.6, -31.8],
      ['medkit', 16.6, -17], ['medkit', 19.6, -30, 2.6], ['shells', 18.6, -31.2, 2.6], ['drum', 14.6, -11.2], ['rockets', 12.2, -20.4], ['fuel', 18, -11], ['shells', 19, -20.6, 2.6], ['drum', 13.2, -29.4, 0], ['grenades', 13, -14.8], ['snack', 8.2, -11.4],
      ['medkit', -1, -21], ['medkit', -1, -22], ['vest', -7.8, -26.6], ['shells', -5.2, -23], ['shells', -4, -23], ['drum', -3, -23], ['drum', -6, -17], ['rockets', -1, -18.6], ['rockets', -1, -19.6], ['grenades', -2.4, -23], ['fuel', -7.8, -16.6],
      ['medkit', -38.6, -31], ['medkit', -17.6, -28.4], ['medkit', -39.6, -6.8], ['shells', -25, -33.4], ['shells', -26.8, -4.6], ['drum', -38.4, -16.4], ['drum', -13, -11.6], ['rockets', -29, -33.8], ['rockets', -21, -5.4], ['fuel', -27, -12.2], ['vest', -42, -26.6], ['shells', -13, -21.6], ['drum', -27, -23.4],
    ],
    npcs: [{ who: 'frankie', at: [-4.6, -25.2], face: Math.PI, drop: [-6, -20] }],
    lamps: [
      [-20, 3, 8, 9, [1, 0.7, 0.45], 0.7], [4, 3.4, 3, 7, [1, 0.8, 0.55], 0.8], [2, 4, 14.4, 9, [1, 0.55, 0.3], 0.9], [13, 3.8, 7, 9, [1, 0.8, 0.55], 0.8], [15, 3, -2.4, 6, [1, 0.5, 0.3], 0.9],
      [28, 5, -5, 11, [1, 0.6, 0.35], 0.9], [44, 5, -5, 11, [1, 0.6, 0.35], 0.9], [28, 5, 17, 11, [1, 0.75, 0.5], 0.9], [44, 7, 20.6, 10, [1, 0.6, 0.35], 0.9], [33, 2.4, 5, 8, [1, 0.4, 0.3], 0.9], [41, 2.4, 5, 8, [1, 0.4, 0.3], 0.9], [50.6, 6, 8, 8, [1, 0.8, 0.5], 0.8], [37, 9, 8, 15, [1, 0.66, 0.4], 0.8],
      [45, 1.6, -3.2, 5, [1, 0.25, 0.15], 1], [26.8, 1.6, 13.8, 5, [1, 0.25, 0.15], 1], [61, 5.7, 16, 9, [1, 0.8, 0.5], 0.8], [46, 2.4, -6.3, 6, [0.55, 0.88, 1], 1], [46, 3.6, -14, 11, [0.6, 0.85, 1], 0.8], [46, 4, -24.4, 9, [0.6, 0.85, 1], 0.7],
      [45.6, 4.6, -36.6, 11, [1, 0.9, 0.78], 0.8], [38, 4.4, -31, 7, [1, 0.88, 0.7], 0.6], [54, 4.4, -31, 7, [1, 0.88, 0.7], 0.6], [29.6, 3, -19.6, 10, [1, 0.5, 0.25], 0.8], [34.8, 3.6, -25, 6, [1, 0.6, 0.35], 0.8], [29.8, 1.8, -30.4, 6, [1, 0.5, 0.25], 1],
      [12.6, 4.6, -20.6, 11, [1, 0.6, 0.4], 0.9], [17, 4, -12.6, 8, [1, 0.7, 0.5], 0.7], [13, 5.4, -30, 8, [1, 0.65, 0.4], 0.8], [15, 1.9, -29.6, 6, [1, 0.5, 0.3], 0.8], [19.2, 1.9, -23.4, 6, [1, 0.5, 0.3], 0.8], [42, 2.5, 20.8, 7, [1, 0.5, 0.3], 0.9], [50.8, 2.5, 17, 7, [1, 0.5, 0.3], 0.9], [6, 7.6, -22, 12, [1, 0.62, 0.35], 0.6], [-4.6, 3, -20, 8, [1, 0.85, 0.65], 0.8],
      [-32, 1.6, -25, 9, [1, 0.42, 0.18], 0.9], [-22, 1.6, -25, 9, [1, 0.42, 0.18], 0.9], [-32, 1.6, -16.4, 9, [1, 0.42, 0.18], 0.9], [-22, 1.6, -16.4, 9, [1, 0.42, 0.18], 0.9], [-24, 4, -5.6, 9, [1, 0.6, 0.35], 0.8],
    ],
    sounds: [
      { at: [-11, 17], sound: 'wave', every: 4.7, vol: 0.5 }, { at: [-20, 17], sound: 'gull', every: 11.3, vol: 0.35 }, { at: [5.4, 7], sound: 'buzz', every: 4.1, vol: 0.3 }, { at: [14.6, 0.4], sound: 'tumble', every: 2.1, vol: 0.4 }, { at: [45, -3.2], sound: 'tumble', every: 1.7, vol: 0.5 }, { at: [26.8, 13.8], sound: 'tumble', every: 1.9, vol: 0.5 }, { at: [45, -3.2], sound: 'squish', every: 3.7, vol: 0.35 }, { at: [37, 5], sound: 'water', every: 4.3, vol: 0.3 },
      { at: [46, -26], sound: 'buzz', every: 5.3, vol: 0.3 }, { at: [54.6, -42.4], sound: 'tumble', every: 2.2, vol: 0.4 }, { at: [45.6, -36.6], sound: 'squish', every: 5.1, vol: 0.3 }, { at: [28.8, -28], sound: 'fire', every: 2.3, vol: 0.5 }, { at: [24, -25.4], sound: 'fire', every: 2.9, vol: 0.4 }, { at: [5, -28.8], sound: 'tumble', every: 2.3, vol: 0.5 }, { at: [-5.4, -27], sound: 'fire', every: 3.1, vol: 0.4 }, { at: [-32, -25], sound: 'fire', every: 2.7, vol: 0.5 }, { at: [-22, -16], sound: 'fire', every: 3.3, vol: 0.5 },
    ],
    waves: { alarm: { foes: [['bellhop', 45.6, 20], ['enforcer', 40.4, 20], ['peeper', 46, 10.6], ['griller', 47.4, 20.6]], via: ['plantUp', 'plantE'], line: '"WHO IS IN MY DRAWERS?"' } },
    cameras: [],
    triggers: [
      { on: { key: 'red' }, do: [{ wave: 'alarm' }, { say: 'ALARM. SOMEBODY IS TOUCHY ABOUT HIS DRAWERS.' }] },
      { on: { enter: 'beltA' }, do: [{ say: 'KICK THEM ONTO THE BELT. OR INTO THE GRINDER.' }] }, { on: { enter: 'souvenir' }, do: [{ say: 'THE GOOD STUFF. KEPT BEHIND THE NOVELTY MUGS.' }] }, { on: { enter: 'stash' }, do: [{ say: 'SLOW SMOKED ROCKETS. THAT IS A DELICACY.' }] },
      { on: { enter: 'drain3' }, do: [{ say: 'THE DRAIN. DO NOT ASK WHAT SQUELCHED.' }] }, { on: { enter: 'terrace' }, do: [{ say: 'BEST TABLE IN THE HOUSE. NOBODY SAID WHOSE HOUSE.' }] },
    ],
    beats: [
      { id: 'quay', kind: 'explore', room: 'quay', at: [-20, 8], objective: 'GO IN THROUGH THE GIFT SHOP', talk: [['DEE', 'THAT IS THE PLACE. BIG RICHARD HIMSELF.'], ['YOU', 'IS HE COMPENSATING FOR SOMETHING?'], ['DEE', 'WITH A SIGN THAT SIZE? EVERYTHING.']] },
      { id: 'yard', kind: 'skirmish', room: 'yard', at: [-9.4, 9.4], checkpoint: true, objective: 'GO IN THROUGH THE GIFT SHOP', foes: [['goon', -2, 8.6], ['goon', 3.6, 10], ['kegger', 0, 13], ['sudser', 4, 4.4]], say: 'EVENING, GENTLEMEN. IS THE KITCHEN STILL OPEN?' },
      { id: 'gift', kind: 'skirmish', room: 'gift', at: [10.6, 7.6], checkpoint: true, objective: 'GET ONTO THE PACKING FLOOR', foes: [['enforcer', 16, 9.6], ['goon', 18.6, 7], ['griller', 12.4, 12.6], ['goon', 15.4, 3.6]], say: 'EXIT THROUGH THE GIFT SHOP? I AM COMING IN THROUGH IT.' },
      { id: 'plant', kind: 'arena', room: 'plant', at: [26.6, 8.4], checkpoint: true, objective: 'SHUT DOWN THE PACKING FLOOR', seal: ['floordoor', 'officedoor', 'cold'], doors: ['plantN', 'plantE', 'plantS', 'plantW', 'plantUp'], say: 'SO THIS IS HOW THE SAUSAGE GETS MADE.',
        foes: [['goon', 32.2, 9], ['goon', 38.4, 8.4], ['enforcer', 46.6, 3], ['griller', 38, 11.4], ['marksman', 50.6, 20, 'W', { on: 'gantryE' }]],
        squads: [[['kegger', 'masseur', 'goon', 'goon'], '"NIGHT SHIFT! CLOCK IN!"'], [['bellhop', 'enforcer', 'enforcer', 'drone'], '"DELIVERY! ON WHEELS!"'], [['shellback', 'masseur', 'griller', 'goon'], '"PUT HIM IN WITH THE CHUCK!"']],
        reward: ['medkit', 'drum', 'shells'], after: 'PRODUCTION HALTED. MORALE UNCHANGED.' },
      { id: 'office', kind: 'skirmish', room: 'office', at: [56, 14], before: [['stairs', 50.6, 12.6, 3.3]], checkpoint: true, objective: "RED KEYCARD: FOREMAN'S OFFICE", foes: [['shellback', 65.4, 14], ['masseur', 61.6, 19], ['enforcer', 62, 11.6]], say: 'A PORTRAIT OF HIMSELF. HOLDING A PORTRAIT OF HIMSELF.' },
      { id: 'freezer', kind: 'skirmish', room: 'freezer', at: [46, -11], before: [['key', 62.2, 15.55, 3.3], ['stairs', 50.6, 3]], checkpoint: true, objective: 'RED DOOR TO THE FREEZER', foes: [['peeper', 40, -20.4, 'S'], ['peeper', 52.4, -18.4, 'S'], ['bellhop', 47.4, -24.6, 'S'], ['enforcer', 44.8, -25.6, 'S']], say: 'IT IS COLD. ANYTHING YOU SEE IS NOT REPRESENTATIVE.' },
      { id: 'cut', kind: 'skirmish', room: 'cut', at: [47.4, -41.4], checkpoint: true, objective: 'UP THE ICE TO THE CUTTING ROOM', foes: [['bruiser', 44.6, -41.6, 'S'], ['goon', 38.6, -41, 'S'], ['kegger', 53, -40.6, 'S'], ['leech', 42.4, -36], ['leech', 48.6, -37.6], ['leech', 44, -35]], say: 'MIND THE HOOKS. MIND THE FLOOR. MIND KEVIN.' },
      { id: 'smoke', kind: 'skirmish', room: 'smoke', at: [35, -25], checkpoint: true, objective: 'THROUGH THE SMOKEHOUSE', foes: [['griller', 25.6, -20.4, 'E'], ['griller', 30, -14, 'E'], ['masseur', 23.4, -18.8, 'E'], ['enforcer', 27, -24.8, 'E']], say: 'SLOW AND LOW. THAT IS THE TEMPO.' },
      { id: 'hall', kind: 'holdout', manual: true, room: 'hall', at: [18.8, -13.6], checkpoint: true, secs: 54, objective: 'JAM THE MACHINE. FILL THE SKIN', during: 'HOLD OUT UNTIL IT BURSTS', seal: ['halldoor'], doors: ['hallN', 'hallS', 'hallE'], use: [[10, -30.4, 'use', 11.1, -30.2, 2.6]], say: 'THAT IS A VERY LARGE EMPTY SAUSAGE.',
        foes: [],
        waves: [
          { at: 0, foes: [['enforcer', 14.6, -12.6], ['enforcer', 19.4, -26], ['goon', 13, -13], ['goon', 13, -29.4], ['kegger', 18, -13]], line: '"HE IS OVERFILLING IT! STOP HIM!"' },
          { at: 0.25, foes: [['griller', 14, -13], ['bellhop', 19.4, -24], ['masseur', 12, -29.4]], line: '"IT IS NOT RATED FOR THAT!"' },
          { at: 0.5, foes: [['shellback', 19.4, -24], ['enforcer', 14, -13], ['peeper', 12, -29.4], ['marksman', 17.4, -29.6]], line: '"IT IS GETTING BIGGER! WHY IS IT GETTING BIGGER?"' },
          { at: 0.74, foes: [['bruiser', 14, -13], ['griller', 13, -29.4], ['enforcer', 19.4, -24], ['sudser', 17.4, -29.6]], line: '"SHE IS GOING TO BLOW! COVER YOUR FACES!"' },
        ],
        reward: ['medkit', 'shells'], after: 'I NEEDED THAT. THE WALL DID NOT.', then: [{ topple: 'skin' }, { blow: 'burst' }] },
      { id: 'prep', kind: 'explore', room: 'prep', at: [-2.4, -25], checkpoint: true, objective: 'THROUGH THE HOLE, INTO THE KITCHEN', talk: [['FRANKIE', 'TWELVE YEARS I TOLD HIM. LABEL THE PRESSURE GAUGE.'], ['YOU', 'WHERE IS HE?'], ['FRANKIE', 'OUT BACK AT THE GRILL. HE CHARGES STRAIGHT AND NEVER LOOKS.'], ['YOU', 'SO I PUT SOMETHING SOLID IN HIS WAY.']] },
      { id: 'grill', kind: 'boss', room: 'grill', at: [-14.4, -21], checkpoint: true, objective: 'CUT BIG RICHARD DOWN TO SIZE', seal: ['grillgate'], doors: ['grillN', 'grillW', 'grillE'], boss: ['richard', -30, -20.8, 'E'], talk: [['BIG RICHARD', 'EVERYBODY WANTS A PIECE OF RICHARD.'], ['YOU', 'I WAS TOLD THERE WOULD BE MORE OF YOU.']],
        adds: [[['enforcer', -28, -31.6], ['goon', -40, -18], ['goon', -40, -21], ['griller', -26.6, -31.8], ['masseur', -13, -11.6]], [['bellhop', -28, -31.6], ['bellhop', -40, -20], ['shellback', -13, -11], ['enforcer', -26.6, -31.8], ['enforcer', -40, -22], ['marksman', -25, -34.6]]],
        reward: ['medkit'], then: [{ talk: [['YOU', 'BIG RICHARD. SMALL PORTIONS.'], ['FRANKIE', 'TWELVE YEARS I WAITED FOR THAT. MIND THE SIGN.'], ['YOU', 'WHAT ABOUT THE SIGN?']] }, { topple: 'dog' }] },
      { id: 'out', kind: 'exit', room: 'jetty', at: [-11, 24], before: [['breach', -24, 1.6], ['walk', -14.6, 3], ['walk', -12, 12]], objective: 'WALK OUT INTO THE MORNING', talk: [['DEE', 'COME HOME, HANDSOME. FIRST ROUND IS ON ME.'], ['YOU', 'AND THE SECOND?'], ['DEE', 'YOU ARE DOING THE DISHES.']], button: [-11, 27.92, 'S'] },
    ],
  });
}
