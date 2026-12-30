'use strict';
// ================================================================
// E1M2: THE WET SPOT. A laundromat in front, a bathhouse in back, and a
// rubber duck the size of a van in between.
//
// 1. Tell a friend: you pull a chain, the great bath fills under fire, and you ride a giant rubber duck up to the high board.
// 2. New in each room: the wash (folding deck over the machines, slugs tumble out of the washers and dryers), the counting room (the
//    red card, and money drying on a line), the showers (steam grates that cook whoever stands on them), the sauna (three
//    benches of height, hot at the top), the bath (a floor that rises), the pump room (the duck's private landing), the
//    boiler floor (fight in a ring round something that is going to explode).
// 3. Best spots. Wash: the folding deck, until the machines open on three sides of it. Bath: the duck, until the man on the high board
//    and the drones have a clear line at it. Boilers: the plinth, until kegs roll up its steps.
// 4. Tells: a shelf with a draught of banknotes; frost on the sauna wall, of all places; the duck lifts you to a door.
// 5. The Don's money goes in dirty and comes out clean, with extras. The slugs are staff. Nobody has ever just had a bath here.
// ================================================================
MapKit.register({
  id: 'E1M2', name: 'THE WET SPOT', par: '10:00', loud: [5, -4, 26, 16], music: 2, looks: ['goonspa', 'goonspa', 'goonb'], start: [-14, 9, 'E'], keyObj: { red: 'hall' },
  won: 'The books name a supplier: BIG RICHARD, who moves his product by boat from Woody Pier. The only road to it runs through the SNUG HARBOR MOTEL, where nobody signs their real name and the walls hear everything.',
  kit: { own: { shotgun: true, smg: true }, res: { cal: 60, shells: 18, drum: 80, rockets: 0, fuel: 0 }, nades: 3, cur: 'shotgun', armor: 25 },
  quips: ['RINSE AND REPEAT.', 'THAT STAIN IS NOT COMING OUT.', 'TUMBLE DRY, LOWLIFE.', 'YOU MISSED A SPOT. NOW YOU ARE ONE.', 'EXFOLIATED.', 'SQUEAKY CLEAN.'],
  marks: [['lot', 'gr_tyre', -5, 7, 4], ['lot', 'gr_outline', 1, 9, 1.6], ['counting', 'gr_outline', 15, -8, 1.5]],
  rooms: [
    { id: 'lot', style: 'lot', rect: [-16, -4, 4, 16] },
    { id: 'laundry', rect: [5, -4, 26, 16], c: 4.6, ft: 'lino', ct: 'ceil', wt: 'walltile', light: [0.82, 0.86, 0.84] },
    { id: 'foldA', in: 'laundry', rect: [13.4, 7.6, 25.2, 12], f: 0.45, c: 4.6, ft: 'planks', ct: 'ceil', wt: 'walltile', loT: 'greenpaint', light: [0.86, 0.86, 0.78] },
    { id: 'foldB', in: 'foldA', rect: [14.6, 8.2, 24.6, 11.4], f: 0.95, c: 4.6, ft: 'planks', ct: 'ceil', wt: 'walltile', loT: 'greenpaint', light: [0.9, 0.88, 0.78] },
    { id: 'counting', rect: [6, -15, 18, -5], c: 3.2, ft: 'carpet', ct: 'ceil', wt: 'wainscot', light: [0.72, 0.6, 0.42] },
    { id: 'vault', rect: [19, -15, 25, -9.4], c: 2.8, ft: 'metalfloor', ct: 'ceildark', wt: 'metal', light: [0.56, 0.5, 0.3], secret: true, tell: 'banknotes on the floor in front of a shelf that breathes' },
    // the hall climbs to a lookout over the bath and comes down again
    { id: 'hallS1', of: 'hall', rect: [27, 9.6, 30, 10.6], f: 0.45, c: 4.7, ft: 'planks', ct: 'ceildark', wt: 'bathtile', loT: 'darkwood', light: [0.62, 0.54, 0.46] },
    { id: 'lookout', of: 'hall', rect: [27, 10.6, 30, 17.4], f: 0.9, c: 4.7, ft: 'planks', ct: 'ceildark', wt: 'bathtile', loT: 'darkwood', light: [0.66, 0.56, 0.5] },
    { id: 'hallS2', of: 'hall', rect: [27, 17.4, 30, 18.4], f: 0.45, c: 4.7, ft: 'planks', ct: 'ceildark', wt: 'bathtile', loT: 'darkwood', light: [0.62, 0.54, 0.46] },
    { id: 'hallSouth', of: 'hall', rect: [27, 18.4, 30, 27], c: 3.6, ft: 'planks', ct: 'ceildark', wt: 'bathtile', light: [0.62, 0.5, 0.46] },
    { id: 'hall', rect: [27, -12, 30, 9.6], c: 3.6, ft: 'planks', ct: 'ceildark', wt: 'bathtile', light: [0.62, 0.54, 0.46] },
    { id: 'massage', rect: [13, 18, 26, 26], trim: { skirt: { t: 'darkwood', h: 0.3, d: 0.05 }, cornice: { t: 'gold', h: 0.12, d: 0.08 } }, c: 3.6, ft: 'carpet', ct: 'darkwood', wt: 'curtain', light: [0.76, 0.5, 0.46] },
    { id: 'dais', in: 'massage', rect: [13.3, 21.6, 17, 25.7], f: 0.4, c: 3.6, ft: 'stagewood', ct: 'darkwood', wt: 'curtain', loT: 'darkwood', light: [0.86, 0.6, 0.46] },
    { id: 'showers', rect: [31, -17, 47, -5], poly: [[31, -17], [44, -17], [47, -14], [47, -5], [31, -5]], c: 3.6, ft: 'pooltile', ct: 'ceil', wt: 'pooltile', light: [0.58, 0.72, 0.76] },
    { id: 'plunge', in: 'showers', rect: [35, -12.4, 41, -8.6], f: -0.45, c: 3.6, ft: 'water', ffx: 1, ct: 'ceil', wt: 'pooltile', loT: 'pooltile', light: [0.6, 0.74, 0.78] },
    { id: 'steam', rect: [31, 21, 47, 33], trim: { skirt: { t: 'darkwood', h: 0.25, d: 0.05 }, cornice: { t: 'darkwood', h: 0.2, d: 0.08 } }, c: 4.4, ft: 'planks', ct: 'wetcedar', wt: 'wetcedar', light: [0.74, 0.5, 0.34] },
    { id: 'tier1', in: 'steam', rect: [33, 26.4, 46.4, 32.8], f: 0.5, c: 4.4, ft: 'stagewood', ct: 'wetcedar', wt: 'wetcedar', loT: 'darkwood', light: [0.76, 0.5, 0.32] },
    { id: 'tier2', in: 'tier1', rect: [34, 28.2, 46.2, 32.6], f: 1, c: 4.4, ft: 'stagewood', ct: 'wetcedar', wt: 'wetcedar', loT: 'darkwood', light: [0.8, 0.48, 0.28] },
    { id: 'tier3', in: 'tier2', rect: [35, 30, 46, 32.4], f: 1.5, c: 4.4, ft: 'stagewood', ct: 'wetcedar', wt: 'wetcedar', loT: 'darkwood', light: [0.86, 0.46, 0.24] },
    { id: 'icebath', style: 'cold', rect: [48, 23, 54, 30], secret: true, tell: 'frost on a cracked wall in the hottest room in town' },
    // the great bath: a deck round two pools, split by a pier, the duck and the high board
    { id: 'bath', rect: [31, -4, 36, 20], c: 8, ft: 'floortile', ct: null, wt: 'bathtile', light: [0.5, 0.6, 0.68] },
    { id: 'deckN', of: 'bath', rect: [36, -4, 56, 0], c: 8, ft: 'floortile', ct: null, wt: 'bathtile', light: [0.5, 0.6, 0.68] },
    { id: 'deckS', of: 'bath', rect: [36, 16, 56, 20], c: 8, ft: 'floortile', ct: null, wt: 'bathtile', light: [0.5, 0.6, 0.68] },
    { id: 'deckNE', of: 'bath', rect: [56, -4, 61, 6], c: 8, ft: 'floortile', ct: null, wt: 'bathtile', light: [0.5, 0.6, 0.68] },
    { id: 'deckSE', of: 'bath', rect: [56, 8.4, 61, 20], c: 8, ft: 'floortile', ct: null, wt: 'bathtile', light: [0.5, 0.6, 0.68] },
    { id: 'pier', of: 'bath', rect: [36, 6.4, 43, 8.4], c: 8, ft: 'planks', ct: null, wt: 'bathtile', loT: 'pooltile', light: [0.56, 0.6, 0.62] },
    { id: 'dive', of: 'bath', rect: [49, 6, 61, 8.4], f: 1.9, c: 8, ft: 'stagewood', ct: null, wt: 'bathtile', loT: 'hazard', light: [0.56, 0.62, 0.7] },
    { id: 'gantry', rect: [62, 5, 70, 8.6], f: 1.9, c: 5.2, ft: 'metalfloor', ct: 'ceildark', wt: 'factory', light: [0.64, 0.5, 0.4] },
    { id: 'pump', rect: [62, 12.6, 70, 20], c: 5.2, ft: 'metalfloor', ct: 'ceildark', wt: 'factory', light: [0.6, 0.5, 0.42] },
    { id: 'boiler', style: 'factory', rect: [71, -6, 95, 22], poly: [[75, -6], [91, -6], [95, -2], [95, 18], [91, 22], [75, 22], [71, 18], [71, -2]], c: 9, light: [0.66, 0.46, 0.34] },
    { id: 'plinthA', in: 'boiler', style: 'factory', rect: [77, 2, 89, 14], f: 0.5, c: 9, loT: 'hazard', light: [0.76, 0.48, 0.3] },
    { id: 'plinthB', in: 'plinthA', style: 'factory', rect: [78.4, 3.4, 87.6, 12.6], f: 1, c: 9, loT: 'hazard', light: [0.84, 0.5, 0.28] },
    { id: 'alley', style: 'lot', rect: [96, -2, 110, 18] },
  ],
  stairs: [{ id: 'gs', rect: [62, 8.6, 65, 12.6], from: 0, to: 1.9, dir: 'N', style: 'factory', c: 5.2 }],
  // a gallery on two sides of the bath, up by the windows, and a ring of catwalk round the big boilers
  decks: [
    { id: 'galW', rect: [31, -4, 33.4, 0], y: 3.3, t: 'stagewood', edge: 'gold', rail: 'ES', legs: true },
    { id: 'galN', rect: [33.4, -4, 55.6, -1.9], y: 3.3, t: 'stagewood', edge: 'gold', rail: 'SE', legs: true },
    { id: 'catN', rect: [77.2, 3.6, 88.8, 5.4], y: 3.4, rail: 'NESW', legs: true },
    { id: 'catS', rect: [77.2, 10.8, 88.8, 12.6], y: 3.4, rail: 'NESW', legs: true },
    { id: 'catW', rect: [77.2, 5.4, 79, 10.8], y: 3.4, rail: 'EW' },
    { id: 'catE', rect: [87, 5.4, 88.8, 10.8], y: 3.4, rail: 'EW' },
  ],
  steps: [
    { id: 'galA', rect: [31, 0, 32.8, 4.8], from: 0, to: 3.3, dir: 'N', t: 'stagewood', edge: 'gold' },
    { id: 'galB', rect: [55.6, -4, 60, -2.2], from: 0, to: 3.3, dir: 'W', t: 'stagewood', edge: 'gold' },
    { id: 'catA', rect: [72.8, 3.6, 77.2, 5.4], from: 0, to: 3.4, dir: 'E' },
    { id: 'catB', rect: [88.8, 3.6, 93.2, 5.4], from: 0, to: 3.4, dir: 'W' },
  ],
  // the bath fills: both pools, the steps out of them, and the duck on top of it all
  lifts: [
    { id: 'tubN', of: 'bath', rect: [36, 0, 56, 6.4], poly: [[39.2, 0], [56, 0], [56, 6], [49, 6], [49, 1.8], [43, 1.8], [43, 6.4], [36, 6.4], [36, 2.4], [39.2, 2.4]], from: -2.4, to: -0.4, speed: 0.046, c: 8, ft: 'water', ffx: 1, ct: null, wt: 'pooltile', loT: 'pooltile', light: [0.6, 0.74, 0.78] },
    { id: 'tubS', of: 'bath', rect: [36, 8.4, 56, 16], poly: [[43, 8.4], [43, 12], [49, 12], [49, 8.4], [56, 8.4], [56, 13.6], [52.8, 13.6], [52.8, 16], [36, 16], [36, 8.4]], from: -2.4, to: -0.4, speed: 0.046, c: 8, ft: 'water', ffx: 1, ct: null, wt: 'pooltile', loT: 'pooltile', light: [0.6, 0.74, 0.78] },
    ...[0, 1, 2, 3].flatMap((i) => [['n' + i, 36 + i * 0.8, 0, 2.4], ['s' + i, 55.2 - i * 0.8, 13.6, 16]].map(([id, x, z0, z1]) => ({ id: 'step' + id, of: 'bath', rect: [+x.toFixed(2), z0, +(x + 0.8).toFixed(2), z1], from: +(-0.48 * (i + 1)).toFixed(2), to: i ? -0.4 : -0.41, speed: 0.046, delay: (2.4 - 0.48 * (i + 1)) / 0.046, c: 8, ft: 'water', ffx: 1, ct: null, wt: 'pooltile', loT: 'pooltile', light: [0.6, 0.74, 0.78] }))),
    { id: 'duck', of: 'bath', rect: [43, 1.8, 49, 12], from: -0.5, to: 1.5, speed: 0.046, c: 8, ft: 'duck', ct: null, wt: 'pooltile', loT: 'wetduckside', light: [0.72, 0.7, 0.5] },
  ],
  // the laundromat's staff keep themselves in the machines: goons in the big dryers, small fry in the washers
  landings: [
    { id: 'galL', at: [50, -3, 3.3] }, { id: 'catL', at: [82.4, 11.7, 3.4] }, { id: 'catM', at: [87.9, 4.5, 3.4] },
    { id: 'bigN', at: [22.6, -1.9], machine: 'bigN' }, { id: 'bigS', at: [10.4, 14], machine: 'bigS' }, { id: 'bigT', at: [21.8, 14], machine: 'bigT' },
    { id: 'washA', at: [12, 2.1], machine: 'washA', small: true }, { id: 'washB', at: [12.2, 8.6], machine: 'washB', small: true }, { id: 'washC', at: [19.6, 2.1], machine: 'washC', small: true }, { id: 'dryA', at: [16, -2.2], machine: 'dryA', small: true },
  ],
  links: [
    { id: 'front', rect: [4, 5, 5, 7], type: 'swing', skin: 'doormetal' }, { id: 'win1', rect: [4, -1.6, 5, 2.4], type: 'barred', f: 1.1, wt: 'walltile' }, { id: 'win2', rect: [4, 9.6, 5, 13.6], type: 'barred', f: 1.1, wt: 'walltile' },
    { id: 'countdoor', rect: [9, -5, 11, -4], type: 'swing' }, { id: 'vaultdoor', rect: [18, -13, 19, -11.5], type: 'hidden' },
    { id: 'reddoor', rect: [26, 3.6, 27, 5.8], type: 'locked', key: 'red', skin: 'doorclub', h: 2.75 },
    { id: 'massdoor', rect: [26, 20.4, 27, 22.4], type: 'swing' },
    { id: 'showdoor', rect: [30, -10.6, 31, -8.8], type: 'swing' }, { id: 'steamdoor', rect: [30, 23, 31, 25], type: 'swing' },
    { id: 'peek1', rect: [30, -2, 31, 2], type: 'barred', f: 1.1, wt: 'bathtile' }, { id: 'peek2', rect: [30, 12, 31, 16], type: 'barred', f: 2, wt: 'bathtile' }, { id: 'peek3', rect: [38, -5, 42, -4], type: 'barred', f: 1.1, wt: 'pooltile' },
    { id: 'bathdoor', rect: [30, 6, 31, 8.6], type: 'locked', skin: 'doorclub', h: 2.8, auto: 0, msg: 'NO PRESSURE, NO BATH. TURN BOTH TAPS.' },
    { id: 'icewall', rect: [47, 24, 48, 26], type: 'break' },
    { id: 'divedoor', rect: [61, 6.2, 62, 8.2], type: 'locked', skin: 'doormetal', f: 1.9, h: 2.6, auto: 0, msg: 'ENGINEERS AND DUCKS ONLY.' }, { id: 'sluice', rect: [61, 15.4, 62, 17.4], type: 'locked', skin: 'doormetal', h: 2.6, auto: 0, msg: 'IT IS LOCKED UNTIL THE BATH IS FULL.' },
    { id: 'boildoor', rect: [70, 13.4, 71, 16], type: 'metal' },
    { id: 'breach', rect: [95, 5, 96, 12], type: 'bigbreak', scripted: true, h: 4.2 },
  ],
  closets: [
    { id: 'showN', room: 'showers', side: 'N', at: 4 }, { id: 'showE', room: 'showers', side: 'E', at: 8 }, { id: 'steamS', room: 'steam', side: 'W', at: 9.6 },
    { id: 'bathN', room: 'deckN', side: 'N', at: 17 }, { id: 'bathS', room: 'deckSE', side: 'S', at: 2 }, { id: 'bathE', room: 'deckNE', side: 'E', at: 4 },
    { id: 'boilN', room: 'boiler', side: 'N', at: 7 }, { id: 'boilM', room: 'boiler', side: 'N', at: 17 }, { id: 'boilS', room: 'boiler', side: 'S', at: 7 }, { id: 'boilT', room: 'boiler', side: 'S', at: 17 },
  ],
  props: [
    // ---- the lot, in the glow of the duck
    { type: 'car', at: [-5, 1], t: 'carteal' }, { type: 'car', at: [-7.4, 13], t: 'carcab' }, { type: 'dumpster', at: [-13, -3.3] }, { type: 'streetlamp', at: [-10, -3.6] }, { type: 'streetlamp', at: [-1, 15.6], r: 2, flick: true }, { type: 'barrier', at: [-9, 7.4], r: 1 }, { type: 'crate', at: [-1, 4] }, { type: 'firebarrel', at: [-15, 14.6] }, { type: 'bags', at: [2.8, -3] }, { type: 'phone', at: [0, -3.65] }, { type: 'manhole', at: [-3, 8] }, { type: 'trash', at: [3.3, 8.4] },
    { type: 'neon', at: [3.9, 6, ], r: 3, y: 3.1, w: 5.4, h: 1.68, t: 'signlaundry', c: [0.35, 0.8, 1], lr: 8, lk: 1.2, ly: -0.4, tough: true }, { type: 'neon', at: [3.9, 11.6], r: 3, y: 2.9, w: 4, h: 3.4, t: 'signduck', c: [1, 0.85, 0.35], lr: 9, lk: 1.2, ly: -0.6, tough: true },
    { type: 'poster', at: [-10, 15.98], r: 2, y: 0.9, w: 1.1, h: 1.38, t: 'admanly' }, { type: 'poster', at: [-15.98, 3], r: 1, y: 1.2, w: 3, h: 0.94, t: 'graf9' }, { type: 'poster', at: [-6, -3.98], r: 0, y: 0.9, w: 1.1, h: 1.38, t: 'adboys' },
    { type: 'wetbulbs', at: [-6, 2.6], y: 5.4, w: 9.9, sag: 1.1 }, { type: 'wetbulbs', at: [-6, 9.6], y: 5.4, w: 9.9, sag: 1.1 }, { type: 'wetcart', at: [2.6, 3.2], r: 1 }, { type: 'poster', at: [3.98, 8.4], r: 3, y: 1.1, w: 0.94, h: 0.6, t: 'wetsocks' },
    // ---- the wash
    { type: 'washers', at: [12, 0.1], r: 2, n: 5 }, { type: 'washers', id: 'washA', at: [12, 0.95], r: 0, n: 5, exit: true }, { type: 'washers', at: [19.6, 0.1], r: 2, n: 4 }, { type: 'washers', id: 'washC', at: [19.6, 0.95], r: 0, n: 4, exit: true }, { type: 'washers', at: [10.2, 8.6], r: 3, n: 4 }, { type: 'washers', id: 'washB', at: [11.05, 8.6], r: 1, n: 4, exit: true }, { type: 'dryers', id: 'dryA', at: [16, -3.55], n: 5, loot: 'snack', exit: true }, { type: 'dryers', at: [25.55, 1], r: 3, n: 3, loot: 'shells' },
    { type: 'bigdryer', id: 'bigN', at: [22.6, -3.48] }, { type: 'bigdryer', id: 'bigS', at: [10.4, 15.48], r: 2 }, { type: 'bigdryer', id: 'bigT', at: [21.8, 15.48], r: 2 },
    { type: 'table', at: [16.4, 9.8] }, { type: 'table', at: [22.4, 9.8] }, { type: 'lowwall', at: [19.4, 8.5], w: 1.4, t: 'greenpaint' }, { type: 'lowwall', at: [19.4, 11.1], w: 1.4, t: 'greenpaint' }, { type: 'towels', at: [24.2, 8.8], r: 3 }, { type: 'table', at: [17, 4.4] }, { type: 'table', at: [7.6, 3], r: 1 }, { type: 'soapdrum', at: [22.4, 5] }, { type: 'soapdrum', at: [8.4, 13.6] }, { type: 'crate', at: [14.6, 14] }, { type: 'crate', at: [6, -1.4] }, { type: 'crate', at: [25, 14.6] },
    { type: 'counter', at: [7.4, 9.6], r: 1, w: 1.4, t: 'darkwood' }, { type: 'register', at: [7.4, 9], r: 3, y: 1.05 }, { type: 'bell', at: [7.4, 10.2], r: 3, y: 1.05 }, { type: 'jukebox', at: [5.45, 14.8], r: 1 }, { type: 'vending', at: [13.4, 15.5], r: 2 }, { type: 'bench', at: [18.4, 15.6], r: 2 }, { type: 'protection', at: [25.8, 7], r: 3, y: 0.7 }, { type: 'propane', at: [19.4, -3.3] }, { type: 'switch', at: [5.02, 4.4], r: 1, y: 1.35, secs: ['laundry'] },
    { type: 'wetline', at: [19.6, 9.8], y: 3.05, w: 5.4, seed: 3 }, { type: 'wetline', at: [14.6, 5.4], y: 2.5, w: 5.2, seed: 5 }, { type: 'wetline', at: [7.4, 1.6], r: 1, y: 2.5, w: 5, seed: 8 }, { type: 'wetpipe', at: [15.5, -3.84], y: 3.5, w: 10, drop: -7.6, leak: 3 }, { type: 'wetpipe', at: [16, 15.84], r: 2, y: 3.5, w: 9.6, drop: 1.6, leak: -2 }, { type: 'wetcart', at: [21, 6.8] }, { type: 'wetcart', at: [13, 14.8], r: 2 }, { type: 'poster', at: [25.98, 13], r: 3, y: 1.2, w: 1.9, h: 1.2, t: 'wetsocks' },
    { type: 'neon', at: [25.95, 4.7], r: 3, y: 3.1, w: 2.8, h: 0.88, t: 'signbath', lr: 5, c: [0.4, 1, 0.8], tough: true }, { type: 'poster', at: [6.8, -3.98], r: 0, y: 1.1, w: 1.1, h: 1.38, t: 'adplumb' }, { type: 'poster', at: [13, -3.98], r: 0, y: 1.1, w: 1.1, h: 1.38, t: 'admanly' },
    // ---- where the money gets laundered, and hung up to dry
    { type: 'wetline', at: [12, -7.4], y: 1.9, w: 5.9, cash: true, seed: 2 }, { type: 'wetline', at: [12, -12.2], y: 1.9, w: 5.9, cash: true, seed: 6 },
    { type: 'counter', at: [12, -10], w: 1.6, t: 'darkwood' }, { type: 'counter', at: [8.6, -12.6], r: 1, w: 1.4, t: 'darkwood' }, { type: 'cash', at: [16.8, -11.2] }, { type: 'cash', at: [17.2, -13.4] }, { type: 'cash', at: [7, -6.4] }, { type: 'cash', at: [7, -14.4] }, { type: 'safe', at: [12.4, -14.5], loot: ['rockets', 'vest'] }, { type: 'sofa', at: [15.8, -5.6], r: 2 }, { type: 'tv', at: [11.2, -10], y: 1.05 }, { type: 'poster', at: [6.02, -9], r: 1, y: 1, t: 'poster1' }, { type: 'dryers', at: [6.45, -11.4], r: 1, n: 3, loot: 'drum' }, { type: 'switch', at: [12.4, -5.03], r: 2, y: 1.35, secs: ['counting'] },
    { type: 'cash', at: [20, -14.2] }, { type: 'cash', at: [21.4, -14.4] }, { type: 'cash', at: [24.2, -10.2] }, { type: 'cash', at: [24.2, -14] },
    // ---- the hall: barred windows on the bath and the duck
    { type: 'towels', at: [27.4, 1], r: 1 }, { type: 'plant', at: [29.5, 4.4] }, { type: 'plant', at: [27.5, 7.2] }, { type: 'bench', at: [27.35, 14], r: 1 }, { type: 'wetlantern', at: [28.5, -8], y: 2.6 }, { type: 'wetlantern', at: [28.5, -2], y: 2.6 }, { type: 'wetlantern', at: [28.5, 4], y: 2.6 }, { type: 'wetlantern', at: [28.5, 14], y: 3.6 }, { type: 'wetlantern', at: [28.5, 21.4], y: 2.6 }, { type: 'poster', at: [28.5, 26.98], r: 2, y: 0.8, w: 2.8, h: 2.24, t: 'wetmosaic' }, { type: 'wetfrieze', at: [27.01, -1], r: 1, y: 3.1, w: 10.4 }, { type: 'wetfrieze', at: [29.99, -1], r: 3, y: 3.1, w: 10.4 }, { type: 'poster', at: [27.02, 7.6], r: 1, y: 1, w: 1.3, h: 1.14, t: 'wetrules' }, { type: 'wetpipe', at: [27.16, 14], r: 1, y: 3.9, w: 3.3 }, { type: 'fountain', at: [28.5, -11.3] }, { type: 'neon', at: [29.9, -9.7], r: 3, y: 2.75, w: 1.7, h: 0.51, t: 'signlocker', lr: 3, c: [0.6, 0.9, 1], tough: true }, { type: 'neon', at: [27.1, 21.4], r: 1, y: 2.75, w: 1.8, h: 0.6, t: 'signdeep', lr: 4, c: [1, 0.45, 0.75], tough: true }, { type: 'poster', at: [27.02, -5], r: 1, y: 1, t: 'poster3' },
    // ---- Inga's parlour: three tables, two customers who are not customers
    { type: 'slab', at: [16, 20.6], r: 1 }, { type: 'slab', at: [19.6, 20.6], r: 1 }, { type: 'slab', at: [23, 24.2] }, { type: 'wetscreen', at: [17.8, 19.8], r: 1, w: 1.3 }, { type: 'wetscreen', at: [21.4, 19.8], r: 1, w: 1.3 }, { type: 'wetgong', at: [16.2, 25.3], r: 2 }, { type: 'wetoils', at: [14.6, 18.6] }, { type: 'wetoils', at: [24.9, 23.9], r: 3 }, { type: 'wetlantern', at: [16, 20.4], y: 2.5 }, { type: 'wetlantern', at: [19.6, 23], y: 2.5, c: [1, 0.45, 0.6] }, { type: 'wetlantern', at: [23.4, 20.6], y: 2.5 }, { type: 'wetlantern', at: [14.6, 24], y: 2.6, c: [1, 0.6, 0.35] }, { type: 'poster', at: [23.6, 18.02], r: 0, y: 1, w: 1.6, h: 1.23, t: 'wetprices' }, { type: 'poster', at: [13.02, 23.4], r: 1, y: 1, w: 2.4, h: 1.92, t: 'wetmosaic' }, { type: 'towels', at: [13.6, 25.2], r: 1 }, { type: 'plant', at: [25.4, 25.4] }, { type: 'plant', at: [25.4, 18.6] }, { type: 'sofa', at: [20, 25.5], r: 2 }, { type: 'poster', at: [15.6, 18.02], r: 0, y: 1, w: 1.1, h: 1.38, t: 'adboys' }, { type: 'switch', at: [25.98, 23.4], r: 3, y: 1.35, secs: ['massage'] },
    // ---- cold
    { type: 'wetshower', at: [36.8, -16.76], on: true }, { type: 'wetshower', at: [39.2, -16.76] }, { type: 'wetshower', at: [41.7, -16.76], on: true }, { type: 'wetpipe', at: [40, -16.84], y: 2.9, w: 3.6 }, { type: 'wetpipe', at: [46.84, -11.2], r: 3, y: 2.7, w: 2.6, drop: 1.2, leak: -1 }, { type: 'poster', at: [31.02, -7.4], r: 1, y: 1, w: 1.5, h: 1.31, t: 'wetrules' }, { type: 'wetfrieze', at: [39, -5.01], r: 2, y: 2.9, w: 7.8 }, { type: 'wetduck', at: [36.4, -11.4] }, { type: 'wetduck', at: [39.8, -9.4] },
    { type: 'valve', at: [46.86, -10], r: 3, y: 1, label: 'TURN COLD TAP', do: [{ count: 'showers' }, { wave: 'cold' }] }, { type: 'stall', at: [33.4, -16.2], r: 1, w: 1.2 }, { type: 'stall', at: [38, -16.2], r: 1, w: 1.2 }, { type: 'stall', at: [40.4, -16.2], r: 1, w: 1.2 }, { type: 'steamjet', at: [34, -14.6], t: 0 }, { type: 'steamjet', at: [42.6, -10.4], t: 1.4 }, { type: 'steamjet', at: [38, -7], t: 2.6 }, { type: 'lockers', at: [34, -5.4], r: 2, n: 5, loot: 'shells' }, { type: 'lockers', at: [44.4, -5.4], r: 2, n: 4, loot: 'bullets' }, { type: 'lowwall', at: [33.6, -10.4], r: 1, w: 1.2, t: 'bathtile' }, { type: 'lowwall', at: [43.6, -13], r: 1, w: 1.2, t: 'bathtile' }, { type: 'lowwall', at: [38, -13.6], w: 1.4, t: 'bathtile' }, { type: 'towels', at: [31.6, -12.8], r: 1 }, { type: 'poster', at: [36, -16.98], r: 0, y: 1.3, w: 3, h: 0.94, t: 'graf3' },
    // ---- hot
    { type: 'poster', at: [40, 32.97], r: 2, y: 2.05, w: 1.5, h: 1.5, t: 'wethot' }, { type: 'wetpipe', at: [40, 32.84], r: 2, y: 3.7, w: 3.4 }, { type: 'valve', at: [40, 32.88], r: 2, y: 2.5, label: 'TURN HOT TAP', do: [{ count: 'steam' }, { wave: 'hot' }] }, { type: 'wetstove', at: [35.4, 21.7] }, { type: 'poster', at: [33.6, 21.02], r: 0, y: 1.3, w: 1.6, h: 0.56, t: 'wetstoveplate' }, { type: 'crate', at: [38.6, 24.4] }, { type: 'barrier', at: [35, 24], r: 1 }, { type: 'barrier', at: [42.4, 23.4] }, { type: 'soapdrum', at: [45.8, 21.8] }, { type: 'steamjet', at: [38, 22.4], t: 0 }, { type: 'steamjet', at: [44.4, 25], t: 1.5 }, { type: 'bench', at: [40, 21.4] }, { type: 'towels', at: [32, 32.4], r: 2 }, { type: 'crate', at: [32.2, 25.8] }, { type: 'barrel', at: [45.4, 31.8] },
    { type: 'icebox', at: [53.3, 29], r: 3 }, { type: 'icebox', at: [53.3, 27], r: 3 }, { type: 'fishrack', at: [50.6, 29.4], r: 2 },
    // ---- the great bath
    { type: 'poster', at: [60.98, 7.2], r: 3, y: 4.6, w: 3.9, h: 3.12, t: 'wetmosaic' }, { type: 'poster', at: [31.02, 7.3], r: 1, y: 3.2, w: 5, h: 4, t: 'wetmosaic' }, { type: 'wetfrieze', at: [46, -3.99], y: 7.3, w: 14.9, h: 0.6 }, { type: 'wetfrieze', at: [46, 19.99], r: 2, y: 7.3, w: 14.9, h: 0.6 }, { type: 'wetfrieze', at: [31.01, 13.5], r: 1, y: 7.3, w: 6.4, h: 0.6 }, { type: 'wetfrieze', at: [31.01, 0.4], r: 1, y: 7.3, w: 4.3, h: 0.6 },
    { type: 'wetarch', at: [37, -3.98], y: 4.5 }, { type: 'wetarch', at: [39.4, -3.98], y: 4.5 }, { type: 'wetarch', at: [41.8, -3.98], y: 4.5, who: true }, { type: 'wetarch', at: [50.2, -3.98], y: 4.5 }, { type: 'wetarch', at: [52.6, -3.98], y: 4.5 }, { type: 'wetarch', at: [55, -3.98], y: 4.5, who: true }, { type: 'wetarch', at: [37.4, 19.98], r: 2, y: 4.5 }, { type: 'wetarch', at: [39.8, 19.98], r: 2, y: 4.5, who: true }, { type: 'wetarch', at: [52.2, 19.98], r: 2, y: 4.5 }, { type: 'wetarch', at: [54.6, 19.98], r: 2, y: 4.5 }, { type: 'wetarch', at: [60.98, -0.6], r: 3, y: 4.5 }, { type: 'wetarch', at: [60.98, 1.8], r: 3, y: 4.5, who: true }, { type: 'wetarch', at: [60.98, 13], r: 3, y: 4.5 }, { type: 'wetarch', at: [60.98, 15.6], r: 3, y: 4.5 }, { type: 'wetarch', at: [31.02, 0.4], r: 1, y: 4.7, who: true }, { type: 'wetarch', at: [31.02, 2.8], r: 1, y: 4.7 }, { type: 'wetarch', at: [31.02, 12.4], r: 1, y: 4.7 }, { type: 'wetarch', at: [31.02, 15], r: 1, y: 4.7 },
    { type: 'wetbulbs', at: [46, -0.4], y: 7, w: 14.9, sag: 1.4 }, { type: 'wetbulbs', at: [46, 15.6], y: 7, w: 14.9, sag: 1.4 }, { type: 'wetbulbs', at: [37, 8], r: 1, y: 7, w: 11.9, sag: 1.4 }, { type: 'wetbulbs', at: [55, 8], r: 1, y: 7, w: 11.9, sag: 1.4 },
    { type: 'wetstatue', at: [40.4, 18.9], r: 2 }, { type: 'wetstatue', at: [50, 18.9], r: 2 }, { type: 'wetstatue', at: [46.9, 18.9], r: 2 }, { type: 'wetduck', at: [38.6, 4.6], float: true }, { type: 'wetduck', at: [51.4, 4.4], float: true }, { type: 'wetduck', at: [54, 1.4], float: true }, { type: 'wetduck', at: [39, 10.4], float: true }, { type: 'wetduck', at: [38.4, 13.8], float: true }, { type: 'wetduck', at: [53, 11], float: true },
    { type: 'duckhead', at: [46, 4], float: true }, { type: 'ducktail', at: [46, 11.3], float: true }, { type: 'duckwing', at: [43.4, 10], r: 1, w: 1.2, float: true }, { type: 'duckwing', at: [48.6, 10.2], r: 1, w: 1.2, float: true },
    { type: 'winch', at: [35.4, 9.5], label: 'FILL THE BATH', do: [{ hold: 'bath' }, { lift: ['tubN', 'tubS', 'duck', 'stepn0', 'stepn1', 'stepn2', 'stepn3', 'steps0', 'steps1', 'steps2', 'steps3'] }, { talk: [['DEE', 'GET ON THE DUCK, HANDSOME.'], ['YOU', 'SAY THAT AGAIN?'], ['DEE', 'THE DUCK. GET ON IT.']] }] },
    { type: 'spout', at: [46, -3.7], y: 2.1, lift: 'tubN' }, { type: 'spout', at: [42, 19.7], r: 2, y: 3.6, lift: 'tubN' }, { type: 'spout', at: [52, 19.7], r: 2, y: 3.6, lift: 'tubN' },
    { type: 'column', at: [34.4, 0.7], h: 8 }, { type: 'column', at: [34, 18.6], h: 8 }, { type: 'column', at: [59.8, 4.9], h: 8 }, { type: 'column', at: [59.4, 18.6], h: 8 }, { type: 'lowwall', at: [40, -1], w: 1.4, t: 'bathtile' }, { type: 'lowwall', at: [47, -1.6], w: 1.4, t: 'bathtile' }, { type: 'lowwall', at: [40, 17], w: 1.4, t: 'bathtile' }, { type: 'lowwall', at: [48, 17.2], w: 1.4, t: 'bathtile' }, { type: 'lowwall', at: [35, 3], r: 1, w: 1.4, t: 'bathtile' }, { type: 'lowwall', at: [35, 12], r: 1, w: 1.4, t: 'bathtile' }, { type: 'lowwall', at: [57, 2], r: 1, w: 1.4, t: 'bathtile' }, { type: 'lowwall', at: [57, 11.4], r: 1, w: 1.4, t: 'bathtile' },
    { type: 'lounger', at: [38, 18.8], r: 1 }, { type: 'lounger', at: [44.6, 18.8], r: 1 }, { type: 'lounger', at: [52, -3], r: 1 }, { type: 'towels', at: [31.5, 10], r: 1 }, { type: 'towels', at: [60.5, 11], r: 3 }, { type: 'plant', at: [31.6, -3.4] }, { type: 'plant', at: [31.6, 19.4] }, { type: 'soapdrum', at: [36.6, -3.2] }, { type: 'soapdrum', at: [54.6, 19] }, { type: 'propane', at: [58, 4.9] }, { type: 'barrel', at: [60.3, 13.4] }, { type: 'slab', at: [33, 14.6], r: 1 }, { type: 'crate', at: [55, 17.4] }, { type: 'crate', at: [55, -1.2] }, { type: 'crate', at: [41.6, 14.4] }, { type: 'crate', at: [52, 2] }, { type: 'lowwall', at: [53, 6.35], w: 1.4, t: 'bathtile' },
    { type: 'neon', at: [46, 19.9], r: 2, y: 5, w: 7, h: 2.2, t: 'signbath', lr: 6, lk: 0.8, c: [0.6, 1, 0.9], tough: true },
    // ---- the duck's landing and the pumps
    { type: 'wetpipe', at: [66, 19.84], r: 2, y: 3.2, w: 3.8, drop: 2 }, { type: 'wetpipe', at: [66, 5.16], y: 4.2, w: 3.8 }, { type: 'wetgauge', at: [66.6, 12.68], y: 1.6, size: 0.6 },
    { type: 'cratemetal', at: [69, 7.8] }, { type: 'poster', at: [66, 5.02], r: 0, y: 1, w: 1.4, h: 1.4, t: 'signhazard' }, { type: 'boiler', at: [68.7, 18.6], r: 3, h: 4 }, { type: 'crate', at: [63, 19] }, { type: 'steamjet', at: [66.6, 18], t: 1 }, { type: 'fridge', at: [62.6, 13.6], r: 1 }, { type: 'poster', at: [66, 19.98], r: 2, y: 1.2, w: 1.1, h: 1.38, t: 'adinches' },
    // ---- the boilers
    { type: 'wetpipe', at: [83, -5.8], y: 3.6, w: 7.8, drop: 3, thick: 0.16 }, { type: 'wetpipe', at: [83, 21.8], r: 2, y: 3.6, w: 7.8, drop: 3, thick: 0.16 }, { type: 'wetpipe', at: [94.8, 8], r: 3, y: 5.6, w: 9.8, thick: 0.16 }, { type: 'wetpipe', at: [71.2, 7], r: 1, y: 5, w: 8.8, thick: 0.16, drop: 4 }, { type: 'wetgauge', at: [71.06, 10.2], r: 1, y: 1.6, size: 0.8 }, { type: 'wetgauge', at: [80, -5.94], y: 1.6, size: 0.6 }, { type: 'wetgauge', at: [94.94, 3], r: 3, y: 2, size: 0.8 },
    { type: 'wetmain', at: [83, 8], r: 1, y: 6.9, w: 13.9 }, { type: 'wetmain', at: [83, 8], y: 7.7, w: 11.9 }, { type: 'wetfire', at: [85, -5.96], y: 0.7, size: 0.65 }, { type: 'wetfire', at: [80.6, 21.96], r: 2, y: 0.5 }, { type: 'wetfire', at: [85.6, 21.96], r: 2, y: 0.5 }, { type: 'wetfire', at: [71.04, 4.6], r: 1, y: 0.5 }, { type: 'poster', at: [79, -5.98], y: 4.8, w: 3.6, h: 1.5, t: 'wetbertha' },
    { type: 'wetchain', at: [75.6, 8.6], y: 4.4, bag: true }, { type: 'wetchain', at: [76.4, 11.6], y: 3.8, bag: 'cash' }, { type: 'wetchain', at: [79, 16.6], y: 4.6 }, { type: 'wetchain', at: [87.6, 16.4], y: 4, bag: true }, { type: 'wetchain', at: [90.6, 11], y: 4.4, bag: 'cash' }, { type: 'wetchain', at: [90.4, 1.4], y: 3.8 }, { type: 'wetchain', at: [86.6, -1.6], y: 4.2, bag: true }, { type: 'wetchain', at: [79.4, -1.4], y: 3.9 },
    { type: 'boiler', at: [83, 8], h: 7 }, { type: 'boiler', at: [81, 8], r: 1, h: 5 }, { type: 'boiler', at: [85, 8], r: 3, h: 5 }, { type: 'boiler', at: [72.6, 7], r: 1 }, { type: 'boiler', at: [83, -4.8] }, { type: 'boiler', at: [83, 20.8], r: 2 }, { type: 'steamjet', at: [75.4, 11], t: 0 }, { type: 'steamjet', at: [76, 15], t: 1.4 }, { type: 'steamjet', at: [84, 16.6], t: 2.6 }, { type: 'steamjet', at: [90.6, 13.4], t: 0.7 },
    { type: 'barrier', at: [74, 2], r: 1 }, { type: 'barrier', at: [79, -1] }, { type: 'barrier', at: [87, -1] }, { type: 'barrier', at: [92, 2], r: 1 }, { type: 'barrier', at: [92, 15], r: 1 }, { type: 'barrier', at: [79, 17.4] }, { type: 'barrier', at: [87, 17.4] }, { type: 'cratemetal', at: [74.4, 14.6] }, { type: 'cratemetal', at: [75, -2.6] }, { type: 'crate', at: [76.2, -2.6] }, { type: 'cratemetal', at: [91, 18.6] }, { type: 'crate', at: [89.8, 18.8] }, { type: 'crate', at: [92.6, 9.6] }, { type: 'cratemetal', at: [91, -2.6] }, { type: 'crate', at: [75.4, 18.6] }, { type: 'lowwall', at: [79.6, 12], w: 1.1, t: 'factory' }, { type: 'lowwall', at: [86.2, 4], w: 1.1, t: 'factory' },
    { type: 'barrel', at: [94, 0] }, { type: 'barrel', at: [72.2, 0.4] }, { type: 'barrel', at: [90, 21] }, { type: 'propane', at: [80, 20.9] }, { type: 'propane', at: [87.4, -5] }, { type: 'poster', at: [94.98, 15], r: 3, y: 1.4, w: 1.4, h: 1.4, t: 'signhazard' },
    // ---- out the back
    { type: 'car', at: [102, 4], r: 1, t: 'carred' }, { type: 'streetlamp', at: [104, -1.6] }, { type: 'dumpster', at: [99, 17.3], r: 2 }, { type: 'neon', at: [109.95, 8], r: 3, y: 2.4, w: 1.3, h: 0.52, t: 'signexit', c: [0.4, 1, 0.5], lr: 5, tough: true }, { type: 'poster', at: [109.98, 13], r: 3, y: 1.4, w: 4.4, h: 2.2, t: 'signsnug' }, { type: 'poster', at: [104, 17.98], r: 2, y: 1.1, w: 3, h: 0.94, t: 'graf7' }, { type: 'crate', at: [107.6, 1.4] },
  ],
  pickups: [
    ['shells', -9, 9], ['bullets', -12.6, 1], ['snack', -14.6, -2.4],
    ['medkit', 6.2, 1], ['shells', 15.8, 2.6], ['bullets', 23.6, 2.6], ['shells', 20.8, 10.6], ['medkit', 15.4, 9], ['drum', 12.6, 13.4], ['grenades', 24.8, -2], ['drum', 8.8, -2.6],
    ['keyred', 12.6, -10, 1.08], ['shells', 9.8, -13.6], ['medkit', 17, -8], ['drum', 14, -13.4],
    ['launcher', 22, -12.6], ['rockets', 20.4, -10.6], ['rockets', 23.4, -10.6], ['vest', 23.4, -13.4], ['drum', 21, -11.4], ['grenades', 22.4, -14],
    ['medkit', 28.6, 25], ['grenades', 13.8, 19], ['vest', 24.8, 19.4], ['drum', 27.8, -7.4], ['shells', 29.4, 9.6],
    ['shells', 32, -15.8], ['medkit', 45.6, -15], ['drum', 32, -6.4], ['vest', 42.4, -15.8], ['bullets', 38, -10.4],
    ['soda', 32, 22], ['shells', 46, 22.8], ['medkit', 32, 30.4], ['drum', 37, 31.2], ['rockets', 44, 31.4], ['soda', 35, 26.8],
    ['medkit', 49.6, 28.8], ['rockets', 52.4, 24], ['vest', 49, 24], ['drum', 52.6, 25.6], ['footlong', 50.8, 26.6], ['shells', 51, 24],
    ['medkit', 32, 10.4], ['shells', 32, 5], ['drum', 41.6, -3], ['shells', 58.6, 4.6], ['drum', 60, 15], ['shells', 52.4, 18.2], ['grenades', 57.6, 19.2], ['drum', 34, -0.6], ['shells', 44.2, 8], ['rockets', 44.6, -3.2, 3.3], ['shells', 37, -3.2, 3.3], ['vest', 32, -3.2, 3.3],
    ['rockets', 68, 6], ['burner', 66.4, 6.2], ['fuel', 65, 5.8], ['vest', 69.2, 5.8],
    ['medkit', 67, 13.4], ['shells', 64.8, 18.8], ['drum', 63.4, 15], ['rockets', 68.4, 15.8],
    ['shells', 76, -4.6], ['drum', 90, -4.4], ['shells', 93.4, 13], ['drum', 76, 20.6], ['rockets', 80, 10], ['medkit', 85.6, 5.4], ['fuel', 86.4, 20.4], ['shells', 88, 9], ['rockets', 83, 4.5, 3.4], ['shells', 87.9, 8, 3.4], ['medkit', 83, 11.7, 3.4], ['shells', 72.4, 15.8],
    ['medkit', 98, 2],
  ],
  npcs: [{ who: 'bea', at: [6.4, 9.6], face: -1.57, drop: [8.6, 5.4] }, { who: 'inga', at: [14.4, 23.2], face: -1.57, drop: [15.6, 23.4] }],
  lamps: [
    [-6, 3.4, 6, 9, [0.5, 0.7, 1], 0.6], [12, 3.6, 3, 9, [0.8, 1, 0.95], 0.6], [19.6, 3.6, 9.8, 9, [1, 0.95, 0.75], 0.8], [12, 2.6, -10, 8, [1, 0.8, 0.45], 0.9], [22, 2.2, -12, 6, [1, 0.8, 0.35], 1],
    [28.5, 2.8, -6, 6, [1, 0.65, 0.4], 0.8], [28.5, 2.8, 7, 6, [1, 0.65, 0.4], 0.8], [28.5, 2.8, 19, 6, [1, 0.5, 0.5], 0.9], [16, 2.2, 21, 5, [1, 0.5, 0.4], 0.9], [23, 2.2, 22, 5, [1, 0.45, 0.6], 0.9], [38, 2.6, -10.5, 9, [0.5, 0.9, 1], 1], [40, 3.4, 30, 9, [1, 0.55, 0.25], 1], [38.6, 2, 24, 6, [1, 0.6, 0.3], 1], [51, 2.4, 26.6, 6, [0.6, 0.85, 1], 1],
    [38, 1, 4, 6, [0.6, 0.92, 1], 0.7], [54, 1, 3, 6, [0.6, 0.92, 1], 0.7], [38, 1, 13, 6, [0.6, 0.92, 1], 0.7], [54, 1, 12, 6, [0.6, 0.92, 1], 0.7], [41, 3.4, 5, 7, [1, 0.94, 0.8], 0.9], [51.6, 3.4, 9, 7, [1, 0.94, 0.8], 0.8], [59, 4, 0, 8, [0.6, 0.9, 1], 0.7], [58.4, 6, 7.2, 6, [1, 0.86, 0.6], 1], [33.6, 5.4, 7.3, 5, [1, 0.86, 0.6], 0.9], [40, 5, -2.6, 6, [1, 0.86, 0.6], 0.8], [51, 5, -2.6, 6, [1, 0.86, 0.6], 0.8], [46, 2.2, -2.4, 7, [0.6, 0.9, 1], 0.8], [45, 3, 17.6, 7, [0.8, 0.95, 1], 0.8], [59, 4, 16, 8, [0.6, 0.9, 1], 0.7],
    [66, 4, 6.8, 6, [1, 0.6, 0.35], 0.9], [66, 3, 16, 7, [1, 0.6, 0.35], 0.8], [83, 5, 2, 13, [1, 0.5, 0.25], 1], [83, 5, 15, 13, [1, 0.45, 0.2], 1], [74, 4, 8, 8, [1, 0.6, 0.35], 0.7], [92, 4, 8, 8, [1, 0.6, 0.35], 0.7], [103, 3.4, 9, 10, [0.6, 0.8, 1], 0.7],
  ],
  sounds: [
    { at: [16, -3.5], sound: 'tumble', every: 2.2, vol: 0.5 }, { at: [6.5, -11.4], sound: 'tumble', every: 2.6, vol: 0.4 }, { at: [3.9, 11.6], sound: 'buzz', every: 4.1, vol: 0.3 }, { at: [18.6, -12.2], sound: 'gas', every: 5.3, vol: 0.3 },
    { at: [38, -10.5], sound: 'water', every: 2.4, vol: 0.4 }, { at: [44, -10], sound: 'steam', every: 7.3, vol: 0.3 }, { at: [40, 30], sound: 'steam', every: 5.9, vol: 0.4 }, { at: [47.4, 25], sound: 'water', every: 2.1, vol: 0.5 },
    { at: [46, 4], sound: 'quack', every: 19, vol: 0.3 }, { at: [40, 12], sound: 'water', every: 3.7, vol: 0.35 }, { at: [68.7, 18], sound: 'steam', every: 4.7, vol: 0.4 }, { at: [83, 8], sound: 'steam', every: 3.9, vol: 0.5 }, { at: [83, 8], sound: 'fire', every: 2.7, vol: 0.4 },
  ],
  waves: {
    cold: { foes: [['leech', 33, -14], ['leech', 34, -13], ['leech', 35, -14], ['enforcer', 33, -13], ['masseur', 45, -8], ['goon', 45, -7]], via: ['showN', 'showE'], line: '"SIR, THE SHOWERS ARE FOR MEMBERS."' },
    hot: { foes: [['sudser', 32, 31], ['goon', 32, 30], ['kegger', 32, 28], ['enforcer', 32, 29], ['masseur', 33, 31]], via: ['steamS'], line: '"HE IS LETTING THE HEAT OUT! GET HIM!"' },
  },
  cameras: [{ name: 'THE WASH', x: 5.6, y: 4.2, z: -3.4, yaw: -2.3, pitch: -0.35 }, { name: 'THE GREAT BATH', x: 32, y: 6.6, z: -3, yaw: -2.2, pitch: -0.35 }, { name: 'BOILERS', x: 74, y: 7.4, z: -3, yaw: -2.4, pitch: -0.35 }],
  triggers: [
    { on: { zone: [-15, -4, -9, 16] }, do: [{ say: 'A NEON DUCK. SUBTLE.' }] }, { on: { key: 'red' }, do: [{ say: 'RED CARD. IT IS DAMP.' }] },
    { on: { enter: 'vault' }, do: [{ say: 'SO THAT IS WHAT CLEAN MONEY SMELLS LIKE.' }] }, { on: { enter: 'icebath' }, do: [{ say: 'COLD PLUNGE. EVERYTHING JUST LEFT.' }] }, { on: { enter: 'gantry' }, do: [{ say: 'THANK YOU, DUCK.' }] },
    { on: { done: 'laundry' }, do: [{ talk: [['BEA', 'YOU MOPPED THAT UP NICE. RED CARD IS IN THE COUNTING ROOM.'], ['YOU', 'WHAT DO THEY COUNT?'], ['BEA', 'SOCKS, THEY SAY. IN HUNDREDS.']] }] },
    { on: { done: 'showers', not: 'steam' }, do: [{ talk: [['YOU', 'COLD. I HAVE HAD WORSE SHOWERS. AND MARRIAGES.'], ['DEE', 'NOW THE HOT ONE, HONEY. TOP BENCH OF THE SAUNA.']] }] },
    { on: { done: 'steam', not: 'showers' }, do: [{ talk: [['YOU', 'HOT. FINALLY, SOME STEAM.'], ['DEE', 'NOW COOL OFF, HONEY. COLD TAP, FAR WALL OF THE SHOWERS.']] }] },
    { on: { done: ['showers', 'steam'] }, do: [{ unlock: 'bathdoor' }, { quake: 0.4 }, { talk: [['YOU', 'HOT AND COLD. LIKE EVERY WOMAN WHO EVER LEFT ME.'], ['DEE', 'THERE SHE GOES. THE GREAT BATH IS OPEN.']] }] },
  ],
  beats: [
    { id: 'lot', kind: 'explore', room: 'lot', at: [-6, 6], objective: 'GET INTO THE LAUNDROMAT', talk: [['DEE', 'YOU ON THE LINE, HANDSOME?'], ['YOU', 'READING YOU. WHERE DOES THE MONEY GO?'], ['DEE', 'IN DIRTY, OUT CLEAN. LIKE MY LAST BOYFRIEND, BACKWARDS.']] },
    { id: 'laundry', kind: 'arena', room: 'laundry', at: [8, 6], objective: 'CLEAN OUT THE LAUNDROMAT', seal: ['front', 'countdoor', 'reddoor'], doors: ['bigN', 'bigS', 'bigT', 'washA', 'washB', 'washC', 'dryA'], say: 'HEAVY SOIL. HOT CYCLE.',
      foes: [['goon', 16.6, 2.6], ['goon', 19.4, 9.8], ['goon', 23, 13.6], ['sudser', 24, 10.6]],
      squads: [[['leech', 'leech', 'leech', 'leech', 'leech', 'leech'], 'SOMETHING IS MOVING IN THE WASHERS.'], [['goon', 'drone', 'drone', 'kegger'], '"HEAVY LOAD COMING THROUGH!"'], [['enforcer', 'enforcer', 'sudser', 'kegger', 'drone', 'drone'], '"SPIN CYCLE, BOYS!"']],
      reward: ['medkit', 'shells'], after: 'RINSED.' },
    { id: 'counting', kind: 'skirmish', room: 'counting', at: [10, -7], checkpoint: true, objective: 'RED KEYCARD: COUNTING ROOM', foes: [['bruiser', 14.4, -8.4], ['goon', 11, -12.6, 'S'], ['goon', 16, -12.4], ['sudser', 8, -9, 'S'], ['goon', 13, -6.4]], say: 'SO THIS IS WHERE THEY GET THEIR HANDS DIRTY.' },
    { id: 'hall', kind: 'explore', room: 'hall', at: [28.5, 2], before: [['key', 12.6, -11]], checkpoint: true, objective: 'RED DOOR TO THE BATHHOUSE', during: 'TURN BOTH TAPS: SHOWERS AND SAUNA', say: 'SMELLS LIKE EUCALYPTUS AND LIES.', talk: [['YOU', 'DEE, IS THAT... A DUCK?'], ['DEE', 'HE BATHES WITH IT. GET THE BATH RUNNING AND YOU CAN RIDE IT.'], ['YOU', 'I HAVE SAID YES TO WORSE.'], ['DEE', 'TWO TAPS. COLD IN THE SHOWERS, HOT IN THE SAUNA. ANY ORDER YOU LIKE.']] },
    { id: 'massage', kind: 'explore', room: 'massage', at: [24.4, 21.6], foes: [['masseur', 19, 23.2, 'E'], ['bruiser', 22.4, 21.8, 'E']], ambush: true, say: 'DEEP TISSUE. SHALLOW STAFF.', talk: [['INGA', 'YOU ARE ONE LARGE KNOT.'], ['YOU', 'YOU SHOULD SEE THE OTHER GUY.'], ['INGA', 'I HAVE. ALSO A KNOT. SHOES OFF.']] },
    { id: 'showers', kind: 'task', either: 'taps', room: 'showers', at: [32.4, -9.6], checkpoint: true, need: 1, count: true, objective: 'TURN THE COLD TAP IN THE SHOWERS', foes: [['goon', 36.2, -14.6], ['sudser', 44, -7.6], ['leech', 37, -11, 'W'], ['leech', 39, -10, 'W'], ['masseur', 45, -12.6]], use: [[46.86, -10, 'use', 45.9, -10]], say: 'RULE ONE: EYES UP.' },
    { id: 'steam', kind: 'task', either: 'taps', room: 'steam', at: [33, 24], checkpoint: true, need: 1, count: true, objective: 'TURN THE HOT TAP IN THE SAUNA', foes: [['masseur', 41.4, 25.2], ['goon', 38, 29], ['goon', 44, 29.4], ['peeper', 33, 31]], use: [[40, 32.88, 'use', 40, 31.4]], say: 'HOT, DAMP, FULL OF MEN SIGHING. NEVER AGAIN.' },
    { id: 'bath', kind: 'holdout', manual: true, room: 'bath', at: [34, 7.4], secs: 56, objective: 'PULL THE CHAIN. FILL THE BATH', during: 'STAY ALIVE WHILE IT FILLS', seal: ['bathdoor'], doors: ['bathN', 'bathS', 'bathE', 'galL'], use: [[35.4, 9.5, 'use', 34.4, 9.5]], say: 'IT IS LOOKING AT ME.',
      foes: [['marksman', 58.6, 7.2], ['goon', 48, -3, 'S', { on: 'galN' }]],
      waves: [
        { at: 0, foes: [['goon', 53, -3], ['goon', 58, 18.6], ['enforcer', 54, -3], ['enforcer', 59, 18.6], ['sudser', 59.6, 0], ['leech', 53, -2.4], ['leech', 54, -2.6], ['leech', 58.8, 18], ['leech', 58, 17.4], ['goon', 59.6, 1]], line: '"HE IS TOUCHING THE CHAIN! NOBODY TOUCHES THE CHAIN!"' },
        { at: 0.34, foes: [['drone', 53, -3], ['drone', 58, 18.6], ['masseur', 59.6, 0], ['enforcer', 53, -2.4], ['goon', 58.8, 18], ['kegger', 59.6, 1], ['goon', 53, -1.6]], line: '"GET HIM OFF THE DUCK!"' },
        { at: 0.68, foes: [['enforcer', 58, 18.6], ['enforcer', 59.6, 0], ['kegger', 53, -3], ['sudser', 58.8, 17.6], ['leech', 53, -2.4], ['leech', 54, -2.6], ['drone', 59.6, 1]], line: '"FORGET THE DEPOSIT! EVERYBODY IN!"' },
      ],
      reward: ['medkit', 'shells', 'drum'], after: 'BATH TIME IS OVER.', then: [{ unlock: 'divedoor' }, { unlock: 'sluice' }, { talk: [['DEE', 'HIGH BOARD OR SLUICE GATE, BOTH GO TO THE BOILERS.'], ['YOU', 'I AM TAKING THE DUCK.']] }] },
    { id: 'pump', kind: 'explore', room: 'pump', at: [66, 15], checkpoint: true, objective: 'GET TO THE BOILER ROOM', foes: [['leech', 67.6, 14.6, 'W'], ['leech', 67, 16, 'W'], ['goon', 68.6, 14, 'W'], ['sudser', 65, 18.8, 'W'], ['goon', 64, 14]], say: 'EVERYTHING IN HERE IS THROBBING.', talk: [['DEE', 'ALL THAT WATER WENT SOMEWHERE. PRESSURE IS WAY UP.'], ['YOU', 'WHAT HAPPENS THEN?'], ['DEE', 'RELEASE, SWEETHEART. BIG RELEASE.']] },
    { id: 'boiler', kind: 'arena', room: 'boiler', at: [74.6, 13], objective: 'KEEP THEM OFF THE VALVES UNTIL SHE BLOWS', seal: ['boildoor'], doors: ['boilN', 'boilM', 'boilS', 'boilT', 'catL', 'catM'],
      foes: [['goon', 82, 16, 'W'], ['shellback', 79, 1], ['goon', 90, 10], ['sudser', 86, 0], ['goon', 83, 11.7, 'W', { on: 'catS' }]],
      squads: [[['kegger', 'kegger', 'enforcer', 'goon', 'leech', 'leech'], '"ROLL OUT THE BARRELS!"'], [['bruiser', 'sudser', 'goon', 'goon', 'drone', 'drone'], '"THE MANAGER WOULD LIKE A WORD!"'], [['masseur', 'enforcer', 'enforcer', 'goon', 'goon', 'kegger'], '"FULL SERVICE!"'], [['enforcer', 'enforcer', 'bruiser', 'sudser', 'drone', 'drone'], '"SHE IS GOING TO BLOW! TAKE HIM WITH US!"']],
      reward: ['medkit', 'rockets'], after: 'SHE IS GONNA BLOW. AND NOT IN THE FUN WAY.', then: [{ quake: 1.6 }, { blow: 'breach' }, { talk: [['DEE', 'THE EARTH MOVED, HONEY.'], ['YOU', 'FINALLY. SOMEBODY SAID IT.']] }] },
    { id: 'out', kind: 'exit', room: 'alley', at: [99, 8.6], objective: 'OUT THROUGH THE HOLE', button: [109.92, 9.6, 'E'] },
  ],
});
