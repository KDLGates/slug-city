'use strict';
// ================================================================
// E1M4: BIG RICHARD'S. Meat packers, hard since 1969.
//
// 1. Tell a friend: you jam the ram on the sausage machine and hold the hall while one skin fills to the size of a van, until it
//    bursts and takes the wall with it. Then you fight Big Richard on his own grill, and his fifty-foot sign comes down on the way out.
// 2. New in each room: the gift shop (grillers indoors), the packing floor (belts that carry whatever is kicked onto them into
//    the grinders), the office (his portrait, and the alarm), the freezer (a floor of ice), the smokehouse (steam by turns), the
//    hall (the skin takes up more of the room every second), the grill (hotplates by turns, and a man who cannot turn corners).
// 3. Best spots. Floor: the gantry, until the office side opens. Hall: beside the machine, until the skin fills it. Grill: behind
//    a column, which is the idea, until his staff come round it.
// 4. Tells: a draught and a hum behind the gift shop shelves; a crack with firelight in it in the smokehouse.
// 5. Slugs on expenses: he has his name on everything, and nobody has ever dared to tell him what the sign looks like.
// ================================================================
{
  const night = [0.46, 0.42, 0.56], fact = { c: 8, ft: 'factfloor', ct: 'ceildark', wt: 'factory', grime: 'wet' }, sea = { hazard: 'water', f: -1.4, c: 0, ct: null, wt: 'planks', light: [0.42, 0.44, 0.62] };
  const yard = [[-43, -29], [-36, -36], [-18, -36], [-11, -29], [-11, -9], [-17, -3], [-37, -3], [-43, -9]], hot = (id, rect, t) => ({ id, in: 'grill', rect, c: 6, hazard: 'hot', hot: t, ft: 'hotplate', ct: null, wt: 'metal', light: [0.6, 0.42, 0.36] });

  MapKit.register({
    id: 'E1M4', name: "BIG RICHARD'S", par: '12:00', music: 4, looks: ['goonmeat', 'goonmeat', 'goon'], start: [-11, 15.2, 'N'], keyObj: { red: 'freezer' },
    won: 'Big Richard is off the menu. Bea reopened the laundry, Inga is booked through spring, Lola charges by the night again, and Frankie runs the plant, where the label now lists the ingredients. At the Salt Lick, Dee pours two stiff ones, slides you a mop, and points at the floor. Heroes clean up after themselves.',
    kit: { own: { shotgun: true, smg: true, launcher: true, burner: true }, res: { cal: 84, shells: 30, drum: 120, rockets: 3, fuel: 40 }, nades: 3, cur: 'shotgun', armor: 50 },
    quips: ['THE WURST IS OVER.', 'LINKED, SMOKED AND STUFFED.', 'CONTENTS MAY VARY.', 'NOW THAT IS GROUND CHUCK.', 'HOLD THE MUSTARD.', 'BEST SERVED MESSY.'],
    marks: [['wharf', 'gr_tyre', -6, 8, 4], ['gift', 'gr_outline', 10.4, 11.4, 1.6]],
    rooms: [
      { id: 'wharf', rect: [-32, 0, 6, 16], c: 5, high: { E: 8, N: 5.4 }, ft: 'planks', ct: null, wt: 'factory', light: night, grime: 'street' },
      { id: 'jetty', rect: [-14, 16, -8, 28], c: 1.35, ft: 'planks', ct: null, wt: 'planks', loT: 'darkwood', light: night },
      { id: 'seaW', rect: [-32, 16, -14, 36], ...sea }, { id: 'seaE', rect: [-8, 16, 6, 36], ...sea, high: { E: [8, 'factory'] } },
      { id: 'gift', rect: [7, 1, 20, 15], c: 3.5, ft: 'floortile', ct: 'ceil', wt: 'meatwall', light: [0.86, 0.76, 0.66], grime: 'shop' },
      { id: 'souvenir', rect: [11, -5, 19, 0], c: 2.8, ft: 'concrete', ct: 'ceildark', wt: 'brick', light: [0.6, 0.46, 0.36], secret: true, tell: 'a hum and a draught behind the gift shop shelves' },
      { id: 'plant', rect: [21, -7, 53, 23], poly: [[21, -7], [53, -7], [53, 9], [48.4, 9], [48.4, 18.6], [33, 18.6], [33, 23], [21, 23]], ...fact, light: [0.62, 0.52, 0.48] },
      { id: 'gantry', of: 'plant', rect: [36, 11, 53, 23], poly: [[48.4, 11], [53, 11], [53, 23], [36, 23], [36, 18.6], [48.4, 18.6]], ...fact, f: 1.65, ft: 'metalfloor', loT: 'hazard', light: [0.62, 0.54, 0.5] },
      { id: 'beltA', in: 'plant', rect: [25, -4.4, 47, -2], ...fact, hazard: 'conveyor', f: 0.45, push: [2.4, 0], load: true, light: [0.7, 0.58, 0.5] }, { id: 'grindA', in: 'beltA', rect: [43.6, -4.1, 46.7, -2.3], ...fact, hazard: 'grinder', f: 0.05, ft: 'blades', ffx: 6, wt: 'metal', loT: 'metal', light: [1, 0.4, 0.3] },
      { id: 'beltB', in: 'plant', rect: [25, 12.6, 45, 15], ...fact, hazard: 'conveyor', ffx: 5, f: 0.45, push: [-2.4, 0], load: true, light: [0.7, 0.58, 0.5] }, { id: 'grindB', in: 'beltB', rect: [25.3, 12.9, 28.4, 14.7], ...fact, hazard: 'grinder', f: 0.05, ft: 'blades', ffx: 6, wt: 'metal', loT: 'metal', light: [1, 0.4, 0.3] },
      { id: 'office', rect: [54, 9, 68, 22], f: 1.65, c: 5.1, ft: 'carpet', ct: 'ceil', wt: 'wainscot', light: [0.76, 0.6, 0.48], grime: 'shop' },
      { id: 'freezer', style: 'cold', rect: [38, -26, 54, -9], c: 3.8, ice: true },
      { id: 'smoke', rect: [22, -27, 37, -12], c: 4.2, ft: 'factfloor', ct: 'charred', wt: 'brick', light: [0.66, 0.4, 0.27], grime: 'shop' },
      { id: 'stash', rect: [25, -33, 34, -28], c: 2.8, ft: 'concrete', ct: 'ceildark', wt: 'brick', light: [0.62, 0.42, 0.32], secret: true, tell: 'firelight through a crack in the smokehouse wall' },
      { id: 'hall', rect: [2, -32, 21, -10], ...fact, c: 7, light: [0.66, 0.52, 0.48] }, { id: 'pit', in: 'hall', rect: [9, -24, 16, -17], ...fact, c: 7, f: -0.5, ft: 'grate', loT: 'hazard', light: [0.7, 0.48, 0.42] }, { id: 'dais', in: 'hall', rect: [14, -31.4, 20.4, -27.4], ...fact, c: 7, f: 0.5, ft: 'metalfloor', loT: 'hazard', light: [0.7, 0.56, 0.5] },
      { id: 'prep', style: 'kitchen', rect: [-9, -28, 0, -14], c: 4, wt: 'meatwall', grime: 'wet' },
      { id: 'grill', rect: [-43, -36, -11, -3], poly: yard, c: 6, ft: 'factfloor', ct: null, wt: 'factory', light: [0.62, 0.48, 0.46] },
      hot('hot1', [-38, -29, -32, -24], 0.01), hot('hot2', [-22, -29, -16, -24], 4.5), hot('hot3', [-38, -15, -32, -10], 4.5), hot('hot4', [-20, -15, -15, -10], 0.01),
      { id: 'deckN', in: 'grill', rect: [-29.4, -35, -24.6, -31.6], c: 6, f: 0.5, ft: 'metalfloor', loT: 'hazard', ct: null, wt: 'factory', light: [0.62, 0.48, 0.46] },
    ],
    stairs: [{ id: 'sa', rect: [48.4, 9, 53, 11], from: 0, to: 1.65, dir: 'S', style: 'factory', c: 8 }, { id: 'sb', rect: [33, 18.6, 36, 23], from: 0, to: 1.65, dir: 'E', style: 'factory', c: 8 }],
    links: [
      { id: 'front', rect: [6, 6, 7, 8.4], type: 'swing', skin: 'doorclub' }, { id: 'giftwin', rect: [6, 10.4, 7, 13.6], type: 'barred', f: 1.1 }, { id: 'shelfdoor', rect: [14, 0, 15.2, 1], type: 'hidden' },
      { id: 'floordoor', rect: [20, 6, 21, 8.4], type: 'metal' }, { id: 'officedoor', rect: [53, 13, 54, 14.6], type: 'swing', f: 1.65, skin: 'doorclub' }, { id: 'officewin', rect: [53, 17, 54, 20.4], type: 'barred', f: 2.75 },
      { id: 'cold', rect: [45, -9, 47, -7], type: 'locked', key: 'red', skin: 'doormetal', h: 2.8 }, { id: 'coldback', rect: [37, -25.4, 38, -23], type: 'metal' }, { id: 'crack', rect: [29, -28, 30.6, -27], type: 'break', tex: 'crackbrick' },
      { id: 'halldoor', rect: [21, -15, 22, -12.6], type: 'metal' }, { id: 'burst', rect: [0, -23.5, 2, -17.5], type: 'bigbreak', scripted: true, h: 3.6 }, { id: 'grillgate', rect: [-11, -23, -9, -19], type: 'metal', h: 2.8 },
      { id: 'breach', rect: [-27, -3, -21, 0], type: 'bigbreak', scripted: true, h: 4.4 },
    ],
    closets: [
      { id: 'plantN', room: 'plant', side: 'N', at: 8, style: 'factory' }, { id: 'plantE', room: 'plant', side: 'E', at: 5, style: 'factory' }, { id: 'plantS', room: 'plant', side: 'S', at: 5, style: 'factory' }, { id: 'plantW', room: 'plant', side: 'W', at: 26, style: 'factory' },
      { id: 'hallN', room: 'hall', side: 'N', at: 6, style: 'factory' }, { id: 'hallS', room: 'hall', side: 'S', at: 12, style: 'factory' }, { id: 'hallE', room: 'hall', side: 'E', at: 2.5, style: 'factory' },
      { id: 'grillN', room: 'grill', side: 'N', at: 12, style: 'kitchen' }, { id: 'grillW', room: 'grill', side: 'W', at: 16, style: 'kitchen' }, { id: 'grillE', room: 'grill', side: 'E', at: 24.4, style: 'kitchen' },
    ],
    props: [
      // ---- the wharf
      { type: 'polesign', at: [2.4, 3], r: 1, w: 5.4, h: 2.4, up: 3.4, t: 'signrich', c: [1, 0.5, 0.2], lr: 10 }, { type: 'crate', at: [-18, 3] }, { type: 'crate', at: [-18, 4.2] }, { type: 'cratemetal', at: [-3, 11] }, { type: 'meatbin', at: [2.4, 14.8], r: 2 }, { type: 'barrier', at: [-14, 7], r: 1 }, { type: 'barrier', at: [-2.6, 5], r: 1 }, { type: 'dumpster', at: [-12, 0.7] }, { type: 'streetlamp', at: [-8, 0.4] }, { type: 'streetlamp', at: [-30, 0.4], flick: true }, { type: 'bollard', at: [-15, 15.5] }, { type: 'bollard', at: [-7, 15.5] }, { type: 'firebarrel', at: [-23, 13.6] }, { type: 'bags', at: [-9, 0.7] }, { type: 'fishrack', at: [-29, 14.6], r: 2 }, { type: 'barrel', at: [4.8, 0.8] },
      { type: 'poster', at: [-15, 0.02], y: 0.9, w: 1.1, h: 1.38, t: 'adinches' }, { type: 'poster', at: [-31.98, 6], r: 1, y: 1, w: 1.1, h: 1.38, t: 'adtool' }, { type: 'bench', at: [-9, 24], r: 3 }, { type: 'bollard', at: [-13.5, 27.4] },
      // ---- the gift shop
      { type: 'footlong', at: [13.6, 7.6], r: 1 }, { type: 'shelf', at: [10, 1.35] }, { type: 'shelf', at: [17.6, 1.35] }, { type: 'shelf', at: [10.4, 10.6], r: 1, w: 1.4 }, { type: 'counter', at: [17, 4.6], r: 1, w: 1.5, t: 'darkwood' }, { type: 'register', at: [17, 4.2], r: 3, y: 1.05 }, { type: 'lovetest', at: [7.45, 14], r: 1 }, { type: 'vending', at: [19.4, 13], r: 3 }, { type: 'table', at: [16, 12] }, { type: 'table', at: [9.6, 4.4], r: 1 }, { type: 'switch', at: [19.97, 9.4], r: 3, y: 1.35, secs: ['gift'] }, { type: 'poster', at: [13, 14.98], r: 2, y: 1.3, w: 3, h: 1.25, t: 'signsafety' }, { type: 'poster', at: [19.98, 11], r: 3, y: 1, w: 1.1, h: 1.38, t: 'adinches' }, { type: 'plant', at: [7.6, 1.7] },
      { type: 'boiler', at: [17.6, -3.6], h: 2.6 }, { type: 'cratemetal', at: [12, -4.2] }, { type: 'poster', at: [15, -4.98], y: 0.8, t: 'poster2' }, { type: 'cash', at: [13.6, -4.4] },
      // ---- the packing floor
      ...[[27, 2, 0], [33, 5.4, 1], [40.6, 2.6, 0], [46, 6, 1], [31, 9.6, 0], [39, 9.4, 1]].map(([x, z, r]) => ({ type: 'meatbin', at: [x, z], r })), ...[[24, 7.4, 1], [28.6, 6.6, 1], [36, 6.6, 0], [43.6, 9.4, 0], [35.6, 0.6, 0], [50, 3, 1], [23.4, 11, 0], [29, 18.6, 0], [36, -5.8, 0], [48.6, -4.6, 1]].map(([x, z, r]) => ({ type: 'barrier', at: [x, z], r })),
      { type: 'cratemetal', at: [51.8, 6.4] }, { type: 'crate', at: [30, -5.6] }, { type: 'crate', at: [40, -0.6] }, { type: 'barrier', at: [31, 1.8], r: 1 }, { type: 'cratemetal', at: [47, 12] }, { type: 'barrier', at: [25.6, 17] }, { type: 'crate', at: [36.4, 11.4] }, { type: 'barrier', at: [29.6, 11.4] }, { type: 'crate', at: [22, 21.8] }, { type: 'crate', at: [44.4, 4.6] }, { type: 'crate', at: [22, 0.4] }, { type: 'barrel', at: [21.8, -6.2] }, { type: 'barrel', at: [52.2, -6.2] }, { type: 'barrel', at: [32, 21.8] }, { type: 'propane', at: [41.6, 6.2] }, { type: 'stuffer', at: [23, 16.6], r: 1, flag: 'never' },
      { type: 'barrier', at: [41, 19.4] }, { type: 'barrier', at: [46.4, 19.4] }, { type: 'cratemetal', at: [49.4, 16.6] }, { type: 'crate', at: [38.6, 22.2] }, ...[28, 31.4, 34.8, 38.2, 41.4].flatMap((x) => [{ type: 'links', at: [x, -3.2] }, { type: 'links', at: [x + 1.4, 13.8] }]),
      { type: 'neon', at: [37.6, -6.9], y: 3, w: 3, h: 1, t: 'signmeat', c: [1, 0.4, 0.4], lr: 5, tough: true }, { type: 'neon', at: [50, -6.9], y: 3.4, w: 3.4, h: 1.42, t: 'signsafety', c: [0.8, 1, 0.7], lr: 6, tough: true }, { type: 'poster', at: [44, 22.98], r: 2, y: 2.8, w: 3, h: 0.94, t: 'graf3' }, { type: 'poster', at: [21.02, 12], r: 1, y: 1, w: 1.1, h: 1.38, t: 'admanly' },
      // ---- the office
      { type: 'counter', at: [63, 16], r: 1, w: 1.6, t: 'darkwood' }, { type: 'sofa', at: [58, 20.8], r: 2 }, { type: 'sofa', at: [58.4, 10], r: 0 }, { type: 'safe', at: [67.4, 20.6], r: 3, loot: ['vest', 'rockets', 'fuel'] }, { type: 'piano', at: [64.6, 9.8] }, { type: 'jukebox', at: [54.7, 10.4], r: 1 }, { type: 'cash', at: [64.8, 21.2] }, { type: 'pooltable', at: [58.4, 15.6] }, { type: 'fountain', at: [67, 10] }, { type: 'switch', at: [54.03, 15.4], r: 1, y: 3, secs: ['office'] }, { type: 'poster', at: [67.98, 16], r: 3, y: 2.2, w: 2.4, h: 2.9, t: 'poster1' }, { type: 'plant', at: [54.7, 21.3] }, { type: 'tv', at: [63, 17.2], r: 1, y: 2.7 },
      // ---- the freezer
      ...[-12.4, -15.6, -18.8, -22].flatMap((z, i) => [40.6, 43.8, 48.6, 51.4].map((x) => ({ type: 'links', at: [x + (i & 1) * 0.8, z], r: i === 1 ? 1 : 0 }))), { type: 'cratemetal', at: [39.2, -11] }, { type: 'cratemetal', at: [43, -21.6] }, { type: 'crate', at: [49.6, -17.2] }, { type: 'crate', at: [45.4, -20.4] }, { type: 'barrier', at: [52, -22.6], r: 1 }, { type: 'barrier', at: [42.4, -17.2] }, { type: 'icebox', at: [53.4, -14], r: 3 }, { type: 'fishrack', at: [47, -25.5] }, { type: 'poster', at: [50, -25.98], y: 1.2, w: 3, h: 1, t: 'signmeat' },
      // ---- the smokehouse
      ...[[25.6, -15.6], [30, -15.6], [25.6, -23], [33.6, -23], [33.6, -16]].map((at) => ({ type: 'links', at })), { type: 'firebarrel', at: [23, -26] }, { type: 'firebarrel', at: [36.2, -20] }, { type: 'firebarrel', at: [29.8, -31.8] }, { type: 'stove', at: [25.4, -26.5] }, { type: 'stove', at: [26.5, -26.5] }, { type: 'boiler', at: [35.6, -13.4], h: 4 }, { type: 'steamjet', at: [29.4, -19.4], t: 1 }, { type: 'steamjet', at: [25, -19], t: 3 }, { type: 'barrier', at: [31.6, -20.4], r: 1 }, { type: 'barrier', at: [27.4, -17.6] }, { type: 'crate', at: [23, -21] }, { type: 'barrel', at: [31.6, -12.8] }, { type: 'poster', at: [33.98, -30], r: 3, y: 1, t: 'poster1' }, { type: 'cash', at: [26, -32.2] },
      // ---- the hall: the machine, the skin, and not enough room for both of you
      { type: 'stuffer', at: [4.8, -28.4], r: 1, flag: 'stuff' }, { type: 'casing', id: 'skin', at: [4.7, -20.5], len: 12, secs: 54, flag: 'stuff' }, { type: 'winch', at: [8.4, -29.4], label: 'JAM THE RAM', do: [{ flag: 'stuff' }, { hold: 'hall' }, { talk: [['FRANKIE', 'WHO IS OVERFILLING MY MACHINE?'], ['YOU', 'HOW MUCH CAN IT TAKE?'], ['FRANKIE', 'NOBODY EVER GOT TO FIND OUT.']] }] },
      { type: 'shelf', at: [2.4, -30.9], r: 1 }, { type: 'crate', at: [8, -23.4] }, { type: 'crate', at: [17.6, -23.6] }, { type: 'barrier', at: [4.6, -12] }, { type: 'meatbin', at: [10.6, -14] }, { type: 'meatbin', at: [17.6, -15.4], r: 1 }, { type: 'barrier', at: [12.4, -26] }, { type: 'barrier', at: [18.6, -21], r: 1 }, { type: 'barrier', at: [8.8, -16.4], r: 1 }, { type: 'barrier', at: [12.4, -20.4] }, { type: 'cratemetal', at: [18, -28.4] }, { type: 'cratemetal', at: [15, -11.4] }, { type: 'crate', at: [20.2, -24.6] }, { type: 'crate', at: [9.2, -11.2] }, { type: 'barrel', at: [20.2, -11] }, { type: 'propane', at: [15.4, -26.4] }, { type: 'lowwall', at: [15.4, -28], w: 0.8, t: 'metal' },
      ...[[12, -16], [15, -25], [18.4, -18]].map((at) => ({ type: 'links', at })), { type: 'neon', at: [2.1, -13], r: 1, y: 3.6, w: 3.4, h: 1.42, t: 'signsafety', c: [0.8, 1, 0.7], lr: 6, tough: true },
      // ---- the kitchen
      { type: 'counter', at: [-4.6, -24], w: 2 }, { type: 'stove', at: [-6, -27.5] }, { type: 'stove', at: [-4.9, -27.5] }, { type: 'fridge', at: [-0.6, -27], r: 3 }, { type: 'table', at: [-3, -15.4] }, { type: 'meatbin', at: [-8, -15], r: 2 }, { type: 'sink', at: [-0.3, -16], r: 3 }, { type: 'neon', at: [-8.9, -25.4], r: 1, y: 2.7, w: 1.8, h: 0.8, t: 'signrich', c: [1, 0.5, 0.2], lr: 4, tough: true },
      // ---- the grill, under the great foot long. The columns are for him
      { type: 'bigdog', id: 'dog', at: [-24, -8.4], dawn: true, do: [{ blow: 'breach' }, { say: 'WELL. THAT IS ONE WAY TO GET IT DOWN.' }] },
      ...[[-35, -19.5], [-19, -19.5], [-27, -28], [-31, -13]].map((at) => ({ type: 'column', at, h: 5.6 })), ...[[-40.6, -25, 1], [-40.6, -14, 1], [-31, -33.6, 0], [-21, -33.6, 0], [-13.4, -26, 1], [-13.6, -16, 1], [-30, -5, 0], [-27, -21.4, 0], [-23, -16.6, 1], [-30.6, -18.6, 1]].map(([x, z, r]) => ({ type: 'lowwall', at: [x, z], r, t: 'meatwall', w: 1.2 })),
      ...[[-27, -31, 0], [-38.6, -21.4, 1], [-30.4, -24, 0], [-23.6, -20, 1], [-34, -8.4, 0], [-25.6, -13.6, 0], [-17, -7, 0], [-39.4, -30, 0]].map(([x, z, r]) => ({ type: 'counter', at: [x, z], r, w: 0.9 })), ...[[-35.4, -31], [-19, -31], [-16.4, -21.6], [-28.4, -9.4], [-34.6, -22.6], [-12.4, -20.2]].map((at) => ({ type: 'crate', at })), { type: 'barrel', at: [-37, -33.4] }, { type: 'barrel', at: [-16, -32.6] }, { type: 'barrel', at: [-40.4, -8.4] }, { type: 'barrel', at: [-14.6, -8] }, { type: 'meatbin', at: [-34, -5] }, { type: 'meatbin', at: [-18.6, -5.2] }, { type: 'cratemetal', at: [-41.8, -16.4] }, { type: 'crate', at: [-25, -25.4] }, { type: 'fridge', at: [-42.4, -23], r: 1 },
    ],
    pickups: [
      ['shells', -17, 1.4], ['bullets', 4.8, 14.6], ['drum', -30, 2.4],
      ['snack', 9.6, 6.8], ['medkit', 18.8, 2.4], ['shells', 8, 11], ['drum', 14, 13], ['rockets', 13, -1.6], ['vest', 16, -1.4], ['fuel', 14.6, -3.4], ['footlong', 12, -2.6],
      ['medkit', 22, -5], ['shells', 49.6, 21.8], ['drum', 35, 10.8], ['medkit', 51.8, 18], ['grenades', 39, -6], ['bullets', 25, 21], ['fuel', 51.6, -4], ['shells', 22, 9.4], ['drum', 47.6, 9.8],
      ['keyred', 61.6, 16], ['medkit', 67, 12.6], ['drum', 55, 20], ['shells', 61, 20.6], ['vest', 39, -19],
      ['shells', 53, -10.4], ['medkit', 39.2, -14], ['drum', 52.6, -25], ['rockets', 36.4, -17.4], ['fuel', 23, -23.6], ['medkit', 34, -13], ['drum', 23, -17], ['shells', 30.4, -25.8],
      ['rockets', 26, -30], ['rockets', 27.2, -30], ['vest', 33, -31.6], ['drum', 32, -29.4], ['footlong', 28.4, -31.8],
      ['medkit', 19.4, -19], ['medkit', 19.6, -30], ['shells', 12.4, -30.6], ['drum', 13, -11.4], ['rockets', 12, -22.4], ['fuel', 17.6, -11], ['shells', 20, -17], ['drum', 16.6, -30.2], ['grenades', 13.6, -18.6], ['snack', 8.6, -13],
      ['medkit', -1, -21], ['medkit', -1, -22], ['vest', -7.8, -26.6], ['shells', -5.2, -23], ['shells', -4, -23], ['drum', -3, -23], ['drum', -6, -17], ['rockets', -1, -18.6], ['rockets', -1, -19.6], ['grenades', -2.4, -23], ['fuel', -7.8, -16.6],
      ['medkit', -39, -31], ['medkit', -14.6, -29.6], ['medkit', -39.6, -6.8], ['shells', -27, -33], ['shells', -28, -5], ['drum', -39.6, -18.4], ['drum', -13, -12.6], ['rockets', -33, -32], ['rockets', -21, -5.4], ['fuel', -27, -10.6], ['vest', -42, -26], ['shells', -13, -23.4], ['drum', -23, -24.6],
    ],
    npcs: [{ who: 'frankie', at: [-4.6, -25.2], face: Math.PI, drop: [-6, -20] }],
    lamps: [
      [-20, 3, 8, 9, [1, 0.7, 0.45], 0.7], [13, 2.8, 7, 9, [1, 0.8, 0.55], 0.8], [15, 2, -2.4, 6, [1, 0.5, 0.3], 0.9], [28, 5, -5, 11, [1, 0.6, 0.35], 0.9], [44, 5, -5, 11, [1, 0.6, 0.35], 0.9], [28, 5, 8, 11, [1, 0.75, 0.5], 0.9], [43, 5, 7, 11, [1, 0.75, 0.5], 0.9], [44, 5, 20.6, 10, [1, 0.6, 0.35], 0.9],
      [45, 1.6, -3.2, 5, [1, 0.25, 0.15], 1], [26.8, 1.6, 13.8, 5, [1, 0.25, 0.15], 1], [61, 4, 16, 9, [1, 0.8, 0.5], 0.8], [46, 3, -17.6, 12, [0.6, 0.85, 1], 0.8], [29.6, 3, -19.6, 10, [1, 0.5, 0.25], 0.8], [29.8, 1.8, -30.4, 6, [1, 0.5, 0.25], 1],
      [12.6, 4.6, -20.6, 11, [1, 0.6, 0.4], 0.9], [17, 4, -13, 8, [1, 0.7, 0.5], 0.7], [-4.6, 3, -20, 8, [1, 0.85, 0.65], 0.8], [-35, 4, -26.6, 10, [1, 0.5, 0.25], 0.9], [-19, 4, -26.6, 10, [1, 0.5, 0.25], 0.9], [-35, 4, -12.6, 10, [1, 0.5, 0.25], 0.9], [-17.6, 4, -12.6, 10, [1, 0.5, 0.25], 0.9],
    ],
    sounds: [
      { at: [-11, 17], sound: 'wave', every: 4.7, vol: 0.5 }, { at: [-20, 17], sound: 'gull', every: 11.3, vol: 0.35 }, { at: [2.4, 3], sound: 'buzz', every: 4.1, vol: 0.3 }, { at: [14.6, 0.4], sound: 'tumble', every: 2.1, vol: 0.4 }, { at: [45, -3.2], sound: 'tumble', every: 1.7, vol: 0.5 }, { at: [26.8, 13.8], sound: 'tumble', every: 1.9, vol: 0.5 }, { at: [45, -3.2], sound: 'squish', every: 3.7, vol: 0.35 },
      { at: [46, -25], sound: 'buzz', every: 5.3, vol: 0.3 }, { at: [29.8, -28], sound: 'fire', every: 2.3, vol: 0.5 }, { at: [25.6, -26], sound: 'fire', every: 2.9, vol: 0.4 }, { at: [4.8, -28.4], sound: 'tumble', every: 2.3, vol: 0.5 }, { at: [-5.4, -27], sound: 'fire', every: 3.1, vol: 0.4 }, { at: [-35, -26], sound: 'fire', every: 2.7, vol: 0.5 }, { at: [-18, -12], sound: 'fire', every: 3.3, vol: 0.5 },
    ],
    waves: { alarm: { foes: [['bellhop', 44, 21], ['enforcer', 40, 21], ['peeper', 50.6, 14], ['griller', 48, 6.6]], via: ['plantS', 'plantE'], line: '"WHO IS IN MY DRAWERS?"' } },
    cameras: [],
    triggers: [
      { on: { key: 'red' }, do: [{ wave: 'alarm' }, { say: 'ALARM. SOMEBODY IS TOUCHY ABOUT HIS DRAWERS.' }] },
      { on: { enter: 'beltA' }, do: [{ say: 'KICK THEM ONTO THE BELT. OR INTO THE GRINDER.' }] }, { on: { enter: 'souvenir' }, do: [{ say: 'THE GOOD STUFF. KEPT BEHIND THE NOVELTY MUGS.' }] }, { on: { enter: 'stash' }, do: [{ say: 'SLOW SMOKED ROCKETS. THAT IS A DELICACY.' }] },
      { on: { enter: 'pit' }, do: [{ say: 'THE DRAIN. DO NOT LOOK DOWN THE DRAIN.' }] },
    ],
    beats: [
      { id: 'wharf', kind: 'explore', room: 'wharf', at: [-9, 6], objective: 'GO IN THROUGH THE GIFT SHOP', talk: [['DEE', 'THAT IS THE PLACE. BIG RICHARD HIMSELF.'], ['YOU', 'IS HE COMPENSATING FOR SOMETHING?'], ['DEE', 'WITH A SIGN THAT SIZE? EVERYTHING.']] },
      { id: 'gift', kind: 'skirmish', room: 'gift', at: [10.6, 7.6], checkpoint: true, objective: 'GET ONTO THE PACKING FLOOR', foes: [['enforcer', 16, 9.6], ['goon', 18.6, 7], ['griller', 12.4, 12.6], ['goon', 15.4, 3.6]], say: 'EXIT THROUGH THE GIFT SHOP? I AM COMING IN THROUGH IT.' },
      { id: 'plant', kind: 'arena', room: 'plant', at: [25, 7.2], checkpoint: true, objective: 'SHUT DOWN THE PACKING FLOOR', seal: ['floordoor', 'officedoor', 'cold'], doors: ['plantN', 'plantE', 'plantS', 'plantW'], say: 'SO THIS IS HOW THE SAUSAGE GETS MADE.',
        foes: [['goon', 34, 1.6], ['goon', 41, 11.4], ['enforcer', 45, 1], ['griller', 38, 5], ['marksman', 50.6, 20, 'W']],
        squads: [[['kegger', 'masseur', 'goon', 'goon'], '"NIGHT SHIFT! CLOCK IN!"'], [['bellhop', 'enforcer', 'enforcer', 'drone'], '"DELIVERY! ON WHEELS!"'], [['shellback', 'masseur', 'griller', 'goon'], '"PUT HIM IN WITH THE CHUCK!"']],
        reward: ['medkit', 'drum', 'shells'], after: 'PRODUCTION HALTED. MORALE UNCHANGED.' },
      { id: 'office', kind: 'skirmish', room: 'office', at: [56, 14], before: [['stairs', 50.6, 12.6]], checkpoint: true, objective: "RED KEYCARD: FOREMAN'S OFFICE", foes: [['shellback', 65.4, 14], ['masseur', 61.6, 19], ['enforcer', 62, 11.6]], say: 'A PORTRAIT OF HIMSELF. HOLDING A PORTRAIT OF HIMSELF.' },
      { id: 'freezer', kind: 'skirmish', room: 'freezer', at: [46, -11], before: [['key', 61.6, 16], ['stairs', 50.6, 7]], checkpoint: true, objective: 'RED DOOR TO THE FREEZER', foes: [['bruiser', 46.6, -22.6, 'S'], ['peeper', 40, -19, 'S'], ['peeper', 52.4, -19, 'S'], ['bellhop', 49, -23.4, 'S']], say: 'IT IS COLD. ANYTHING YOU SEE IS NOT REPRESENTATIVE.' },
      { id: 'smoke', kind: 'skirmish', room: 'smoke', at: [35, -24.2], checkpoint: true, objective: 'THROUGH THE SMOKEHOUSE', foes: [['griller', 25.6, -20.4, 'E'], ['griller', 30, -14, 'E'], ['masseur', 24, -18.6, 'E'], ['enforcer', 28.6, -24.6, 'E']], say: 'SLOW AND LOW. THAT IS THE TEMPO.' },
      { id: 'hall', kind: 'holdout', manual: true, room: 'hall', at: [18.8, -13.6], checkpoint: true, secs: 54, objective: 'JAM THE MACHINE. FILL THE SKIN', during: 'HOLD OUT UNTIL IT BURSTS', seal: ['halldoor'], doors: ['hallN', 'hallS', 'hallE'], use: [[8.4, -29.4, 'use', 9.6, -29.4]], say: 'THAT IS A VERY LARGE EMPTY SAUSAGE.',
        foes: [],
        waves: [
          { at: 0, foes: [['enforcer', 14.6, -12], ['enforcer', 19.4, -26], ['goon', 13, -12.6], ['goon', 11.4, -28], ['kegger', 18, -13]], line: '"HE IS OVERFILLING IT! STOP HIM!"' },
          { at: 0.25, foes: [['griller', 13.6, -12.4], ['bellhop', 19.4, -23], ['masseur', 11, -28]], line: '"IT IS NOT RATED FOR THAT!"' },
          { at: 0.5, foes: [['shellback', 19.4, -23], ['enforcer', 14, -12], ['peeper', 11, -28], ['marksman', 17.4, -12.6]], line: '"IT IS GETTING BIGGER! WHY IS IT GETTING BIGGER?"' },
          { at: 0.74, foes: [['bruiser', 14, -12.4], ['griller', 11.4, -28], ['enforcer', 19.4, -23], ['sudser', 17.4, -12.6]], line: '"SHE IS GOING TO BLOW! COVER YOUR FACES!"' },
        ],
        reward: ['medkit', 'shells'], after: 'I NEEDED THAT. THE WALL DID NOT.', then: [{ topple: 'skin' }, { blow: 'burst' }] },
      { id: 'prep', kind: 'explore', room: 'prep', at: [-2.4, -25], checkpoint: true, objective: 'THROUGH THE HOLE, INTO THE KITCHEN', talk: [['FRANKIE', 'TWELVE YEARS I TOLD HIM. LABEL THE PRESSURE GAUGE.'], ['YOU', 'WHERE IS HE?'], ['FRANKIE', 'OUT BACK AT THE GRILL. HE CHARGES STRAIGHT AND NEVER LOOKS.'], ['YOU', 'SO I PUT SOMETHING SOLID IN HIS WAY.']] },
      { id: 'grill', kind: 'boss', room: 'grill', at: [-14.4, -21], checkpoint: true, objective: 'CUT BIG RICHARD DOWN TO SIZE', seal: ['grillgate'], doors: ['grillN', 'grillW', 'grillE'], boss: ['richard', -33, -21, 'E'], talk: [['BIG RICHARD', 'EVERYBODY WANTS A PIECE OF RICHARD.'], ['YOU', 'I WAS TOLD THERE WOULD BE MORE OF YOU.']],
        adds: [[['enforcer', -28, -33], ['goon', -40, -18], ['goon', -40, -21], ['griller', -30, -32], ['masseur', -13, -11.6]], [['bellhop', -28, -33], ['bellhop', -40, -20], ['shellback', -13, -11.6], ['enforcer', -30, -32], ['enforcer', -40, -22], ['marksman', -26, -33]]],
        reward: ['medkit'], then: [{ talk: [['YOU', 'BIG RICHARD. SMALL PORTIONS.'], ['FRANKIE', 'TWELVE YEARS I WAITED FOR THAT. MIND THE SIGN.'], ['YOU', 'WHAT ABOUT THE SIGN?']] }, { topple: 'dog' }] },
      { id: 'out', kind: 'exit', room: 'jetty', at: [-11, 24], before: [['breach', -24, 1.6], ['walk', -14.6, 3], ['walk', -12, 12]], objective: 'WALK OUT INTO THE MORNING', talk: [['DEE', 'COME HOME, HANDSOME. FIRST ROUND IS ON ME.'], ['YOU', 'AND THE SECOND?'], ['DEE', 'YOU ARE DOING THE DISHES.']], button: [-11, 27.92, 'S'] },
    ],
  });
}
