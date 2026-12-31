'use strict';
// ================================================================
// E1M3: SNUG HARBOR. A motel, a pool, a very long pier, and a boat that
// really does leave.
//
// 1. Tell a friend: you take the wheel of the PEARL NECKLACE, blow the horn, and fight the last fight at sea, with the
//    lighthouse you have been walking towards all level sliding away behind you.
// 2. New in each room: the lobby (bellhops ride luggage carts at you, one more waits on the landing), the court (a pool to be
//    kicked into, and a gallery round three sides to fight along or under), the suite (a heart-shaped bed, and the whole floor
//    awake once you have the key), the bait shop (rockets and a view of the next half hour), the pier (snipers in a straight
//    line, a loading stage to go over or round, a net of cod to drop), the light (an arena with a tower in it that blinds and
//    shows by turns, a ring four metres up), the boat (nowhere to back off to but up).
// 3. Best spots. Court: the gallery, until they come along it from the linen room. Light: the ring, until they come over the
//    bridge. Boat: the flybridge, until boarders land on it.
// 4. Tells: a television left on behind a wardrobe; a flare burning on a raft; both are in plain view of the way through.
// 5. Slugs on expenses: nobody signs a real name, and the sausages go out by boat at night.
// ================================================================
{
  // the same boat twice: once at the quay, once in open water
  const O = [0, 62], sea = { ct: null, wt: 'planks', light: [0.42, 0.46, 0.64] };
  const hull = (n, [dx, dz], of) => {
    const R = (a, b, c, d) => [a + dx, b + dz, c + dx, d + dz], deck = { of, outside: true, c: 1.3, ft: 'planks', loT: 'hull', ...sea };
    return [
      { id: 'aft' + n, ...deck, of: undefined, rect: R(122, 3, 134, 13), f: 0.4, c: 4.2, high: { E: [5.6, 'hull'] } },
      { id: 'poop' + n, in: 'aft' + n, ...deck, of: undefined, rect: R(122.6, 4, 126.4, 12), f: 0.9, ft: 'stagewood' },
      { id: 'pooptop' + n, in: 'poop' + n, ...deck, of: undefined, rect: R(123, 5, 125.6, 11), f: 1.4, c: 1.6, ft: 'stagewood' },
      { id: 'port' + n, ...deck, rect: R(134, 3, 142, 5.4), f: 0.4, c: 4.2 }, { id: 'star' + n, ...deck, rect: R(134, 10.6, 142, 13), f: 0.4, c: 4.2 },
      { id: 'fore' + n, ...deck, rect: R(142, 3, 157, 13), poly: [[142, 3], [151, 3], [157, 8], [151, 13], [142, 13]].map(([x, z]) => [x + dx, z + dz]), f: 0.4, c: 4.2 },
      { id: 'prow' + n, in: 'fore' + n, ...deck, rect: R(148.6, 5, 155, 11), poly: [[148.6, 5], [152, 5], [155, 8], [152, 11], [148.6, 11]].map(([x, z]) => [x + dx, z + dz]), f: 0.9, ft: 'stagewood' },
      { id: 'prowtop' + n, in: 'prow' + n, ...deck, rect: R(150, 6.4, 152.4, 9.6), f: 1.4, c: 1.6, ft: 'stagewood' },
    ].map((r) => { if (!r.of) delete r.of; return r; });
  };
  const fittings = ([dx, dz]) => [
    ['crate', 131.2, 6.6], ['cratemetal', 129.4, 11.4], ['sandbags', 128, 7.4, 1], ['sandbags', 124.6, 4.6], ['sandbags', 124.6, 11.4], ['fishrack', 132.6, 12.2], ['barrel', 133.2, 3.7], ['icebox', 138, 3.6], ['crate', 139, 12.2], ['fishrack', 147, 4], ['snugpots', 144.4, 3.6], ['cratemetal', 146, 11.8], ['meatbin', 145.4, 7.6, 1], ['sandbags', 149.4, 7.9, 1], ['barrel', 143, 12.3], ['propane', 150.6, 4],
  ].map(([type, x, z, r = 0, o = {}]) => ({ type, at: [x + dx, z + dz], r, ...o }));
  const wheelhouse = (n, [dx, dz]) => [
    { type: 'neon', at: [133.98 + dx, 8 + dz], r: 3, y: 4.2, w: 3.6, h: 0.7, t: 'signnecklace', c: [1, 0.9, 0.8], lr: 5, tough: true }, { type: 'neon', at: [142.02 + dx, 8 + dz], r: 1, y: 3, w: 2.2, h: 0.96, t: 'signrich', c: [1, 0.55, 0.25], lr: 5, tough: true },
  ];

  MapKit.register({
    id: 'E1M3', name: 'SNUG HARBOR', par: '11:00', loud: [20, -12, 51, 22], music: 3, looks: ['goonsail', 'goonsail', 'goonb'], start: [-17, 9, 'E'], keyObj: { red: 'walk' },
    won: 'Pearl\'s boat puts you ashore behind BIG RICHARD\'S, purveyor of foot longs to a city that never asked what was in them. You know now. It is time to have a word with the man himself.',
    kit: { own: { shotgun: true, smg: true, launcher: true }, res: { cal: 72, shells: 24, drum: 100, rockets: 2, fuel: 0 }, nades: 3, cur: 'shotgun', armor: 25 },
    quips: ['CHECKED OUT.', 'DO NOT DISTURB. TOO LATE.', 'HE WAS PAID UP TO THE HOUR.', 'LEAVE THE TIP ON THE DRESSER.', 'CONTINENTAL BREAKFAST. OF PAIN.', 'MAN OVERBOARD. OH WELL.'],
    marks: [['park', 'gr_tyre', -6, 8, 4], ['r12', 'gr_outline', 25, -17, 1.6], ['step2', 'gr_outline', 28, -2.6, 1.6]],
    rooms: [
      { id: 'park', style: 'lot', rect: [-20, 0, 4, 18], c: 3, high: { E: [6.6, 'snugwall'], N: [6, 'snugwall'] }, wt: 'snugwall', band: undefined, trim: { cornice: { t: 'white', h: 0.22, d: 0.16 } }, light: [0.42, 0.4, 0.56] },
      { id: 'lobby', style: 'lounge', rect: [5, 2, 19, 17], c: 6.4, ft: 'shag', ct: 'ceil', wt: 'wpmotel', light: [0.8, 0.66, 0.5] },
      { id: 'mgr', style: 'office', rect: [6, -9, 15, 1], c: 3 },
      // the court: a sunk garden three steps down, the pool in the middle of it, and two storeys of motel looking on
      { id: 'court', rect: [20, -12, 51, 22], c: 4.6, high: { N: [7.5, 'snugwall'], W: [7.5, 'snugwall'], S: [7.5, 'snugwall'] }, ft: 'sidewalk', ct: null, wt: 'snugwall', trim: { cornice: { t: 'white', h: 0.22, d: 0.16 } }, light: [0.62, 0.56, 0.72] },
      { id: 'step1', in: 'court', rect: [24.8, -6.4, 47, 17.2], f: -0.5, c: 4.6, ft: 'concrete', ct: null, wt: 'snugwall', loT: 'pooltile', light: [0.48, 0.47, 0.62] },
      { id: 'step2', in: 'step1', rect: [25.7, -5.5, 46.1, 16.3], f: -1, c: 4.6, ft: 'sidewalk', ct: null, wt: 'snugwall', loT: 'pooltile', light: [0.48, 0.5, 0.64] },
      { id: 'pool1', in: 'step2', rect: [30, 0, 41, 10.4], f: -1.5, c: 4.6, ft: 'pooltile', ct: null, wt: 'pooltile', loT: 'pooltile', light: [0.5, 0.74, 0.84] },
      { id: 'pool2', in: 'pool1', rect: [31, 1, 40, 9.4], f: -2, c: 4.6, ft: 'water', ffx: 1, ct: null, wt: 'pooltile', loT: 'pooltile', light: [0.46, 0.8, 0.92] },
      { id: 'r12', rect: [20, -23, 30, -13], f: 3, c: 6, ft: 'shag', ct: 'ceil', wt: 'wpmotel', light: [0.7, 0.52, 0.46] },
      { id: 'r13', rect: [20, -30, 29, -24], f: 3, c: 5.6, ft: 'shag', ct: 'ceildark', wt: 'wpmotel', light: [0.42, 0.4, 0.56], secret: true, tell: 'a television left on behind a wardrobe in room 12' },
      { id: 'suite', rect: [31, -27, 46, -13], poly: [[31, -27], [42, -27], [46, -23], [46, -13], [31, -13]], f: 3, c: 7.2, ft: 'carpet', ct: 'ceildark', wt: 'curtain', light: [0.85, 0.5, 0.56] },
      { id: 'dais1', in: 'suite', rect: [35, -26.2, 42, -20.6], f: 3.4, c: 7.2, ft: 'carpet', ct: 'ceildark', wt: 'curtain', loT: 'gold', light: [0.95, 0.5, 0.6] },
      { id: 'dais2', in: 'dais1', rect: [36, -25.4, 41, -21.6], f: 3.8, c: 7.2, ft: 'shag', ct: 'ceildark', wt: 'curtain', loT: 'gold', light: [1, 0.5, 0.62] },
      { id: 'linen', style: 'back', rect: [47, -18, 51, -13], f: 3 },
      { id: 'r1', rect: [20, 23, 26.6, 31], c: 3, ft: 'shag', ct: 'ceil', wt: 'wpmotel', light: [0.66, 0.54, 0.46] },
      { id: 'r2', rect: [27.6, 23, 34.6, 31], c: 3, ft: 'shag', ct: 'ceil', wt: 'wpmotel', light: [0.42, 0.44, 0.62] },
      { id: 'ice', style: 'tile', rect: [35.6, 23, 45.5, 29], c: 3, light: [0.7, 0.8, 0.86] },
      { id: 'boardwalk', rect: [52, -2.6, 64, 14], c: 1.2, high: { W: [4.6, 'snugwall'], S: 4.4 }, ft: 'planks', ct: null, wt: 'planks', light: [0.46, 0.44, 0.6] },
      { id: 'lookout', of: 'boardwalk', rect: [52, -6, 60, -2.6], f: 1, c: 2.1, high: { W: [4.6, 'snugwall'] }, ft: 'planks', ct: null, wt: 'planks', loT: 'darkwood', light: [0.46, 0.44, 0.6] },
      { id: 'ramp', of: 'boardwalk', rect: [60, -6, 64, -2.6], slope: { dir: 'W', rise: 1 }, c: 2.1, ft: 'planks', ct: null, wt: 'planks', loT: 'darkwood', light: [0.46, 0.44, 0.6] },
      { id: 'bait', style: 'office', rect: [53, 15, 64, 25], c: 3.2 },
      { id: 'pierA', rect: [64, 1.5, 80, 9.5], c: 0.4, ft: 'planks', ct: null, wt: 'planks', loT: 'darkwood', light: [0.42, 0.44, 0.62] },
      { id: 'pierB', of: 'pierA', rect: [80, 1, 90, 9.5], c: 0.4, ft: 'planks', ct: null, wt: 'planks', loT: 'darkwood', light: [0.42, 0.44, 0.62] },
      // the loading stage: over the top of it or round the south side
      { id: 'stageW', of: 'pierA', rect: [80, -4, 82.6, 1], slope: { dir: 'E', rise: 1.2 }, c: 1.4, ft: 'planks', ct: null, wt: 'planks', loT: 'darkwood', light: [0.44, 0.46, 0.62] },
      { id: 'stage', of: 'pierA', rect: [82.6, -4, 87.4, 1], f: 1.2, c: 1.4, ft: 'planks', ct: null, wt: 'planks', loT: 'darkwood', light: [0.44, 0.46, 0.62] },
      { id: 'stageE', of: 'pierA', rect: [87.4, -4, 90, 1], slope: { dir: 'W', rise: 1.2 }, c: 1.4, ft: 'planks', ct: null, wt: 'planks', loT: 'darkwood', light: [0.44, 0.46, 0.62] },
      { id: 'pierC', of: 'pierA', rect: [90, -4, 100, 3], c: 0.4, high: { E: [3.2, 'concrete'], N: [3.2, 'concrete'] }, ft: 'planks', ct: null, wt: 'planks', loT: 'darkwood', light: [0.42, 0.44, 0.62] },
      { id: 'raft', rect: [74, 10.5, 78, 13.5], f: -1, c: 0.4, ft: 'planks', ct: null, wt: 'planks', loT: 'darkwood', light: [0.7, 0.42, 0.4], secret: true, tell: 'a flare burning on a raft below the pier' },
      { id: 'pontoon', of: 'pierA', rect: [74, 9.5, 78, 10.5], f: -0.5, c: 0.4, ft: 'planks', ct: null, wt: 'planks', loT: 'darkwood', light: [0.5, 0.42, 0.5] },
      { id: 'light', rect: [101, -10, 121, 18], poly: [[101, -10], [117, -10], [121, -6], [121, 18], [101, 18]], c: 1, high: { W: [3.2, 'concrete'] }, ft: 'concrete', ct: null, wt: 'concrete', loT: 'concrete', light: [0.46, 0.46, 0.62] },
      { id: 'rockA', in: 'light', rect: [106, -1, 116, 9], f: 0.5, c: 0.6, ft: 'concrete', ct: null, wt: 'concrete', loT: 'brickd', light: [0.52, 0.5, 0.62] },
      { id: 'rockB', in: 'rockA', rect: [107.4, 0.4, 114.6, 7.6], f: 1, c: 1, ft: 'concrete', ct: null, wt: 'concrete', loT: 'brickd', light: [0.58, 0.54, 0.62] },
      // ---- water: along the pier, round the light, and the open sea
      ...[['seaN1', [64, -26, 80, 1.5]], ['seaN0', [52, -12, 64, -6]], ['seaN3', [52, -26, 64, -12]], ['seaN2', [80, -26, 101, -4]], ['seaS1', [65, 9.5, 74, 30]], ['seaS0', [64, 9.5, 65, 14.6]], ['seaS2', [74, 13.5, 78, 30]], ['seaS3', [78, 9.5, 90, 30]], ['seaS4', [90, 3, 100, 30]], ['seaE1', [121, -26, 160, 3]], ['seaE2', [121, 13, 160, 30]], ['seaF1', [101, -26, 121, -10]], ['seaF2', [101, 18, 121, 30]]].map(([id, rect]) => ({ id, rect, hazard: 'water', f: -1.4, c: -1, ...sea, high: { seaN3: { W: [7.6, 'snugwall'] }, seaN0: { W: [4.6, 'snugwall'] }, seaS0: { S: 4.4 }, seaS1: { W: 4.4 }, seaS4: { E: [3.2, 'concrete'] }, seaN2: { E: [3.2, 'concrete'], S: [3.2, 'concrete'] }, seaF2: { W: [3.2, 'concrete'] } }[id] })),
      { id: 'seaB1', rect: [96, 34, 190, 72], poly: [[96, 34], [190, 34], [190, 70], [157, 70], [151, 65], [122, 65], [122, 70], [96, 70]], hazard: 'water', f: -1.4, c: -1.2, ...sea }, { id: 'seaB2', rect: [96, 70, 190, 106], poly: [[96, 70], [122, 70], [122, 75], [130, 75], [130, 77.6], [134, 77.6], [134, 75], [151, 75], [157, 70], [190, 70], [190, 106], [96, 106]], hazard: 'water', f: -1.4, c: -1.2, ...sea },
      { id: 'launch', of: 'aftB', rect: [130, 75, 134, 77.6], f: 0.1, c: 0.6, ft: 'planks', loT: 'hull', ...sea },
      ...hull('A', [0, 0]), ...hull('B', O, 'aftB'),
      { id: 'cabin', rect: [135, 6.4, 141, 9.6], f: 0.4, c: 2.9, ft: 'planks', ct: 'planks', wt: 'planks', light: [0.8, 0.62, 0.44] },
    ],
    // the motel's upper floor runs round three sides of the pool; the lobby's own landing lets on to it
    decks: [
      { id: 'mezz', rect: [13.4, 9.6, 19, 17], y: 3, rail: 'NW', t: 'shag', edge: 'darkwood', under: 'darkwood', legs: 'darkwood' },
      { id: 'galN', rect: [20, -12, 51, -9.2], y: 3, rail: 'S', t: 'planks', edge: 'white', under: 'darkwood', legs: true }, { id: 'galW', rect: [20, -9.2, 22.6, 19.2], y: 3, rail: 'E', t: 'planks', edge: 'white', under: 'darkwood', legs: true }, { id: 'galS', rect: [20, 19.2, 39.5, 22], y: 3, rail: 'N', t: 'planks', edge: 'white', under: 'darkwood', legs: true },
      // round the lighthouse, four metres up, with a bridge out to the sea wall
      { id: 'bridge', rect: [111, -10, 113.2, -0.4], y: 4, rail: 'EW', legs: true }, { id: 'ringN', rect: [106.6, -0.4, 115.4, 1.6], y: 4, rail: 'NEW', legs: true }, { id: 'ringS', rect: [106.6, 6.4, 115.4, 8.4], y: 4, rail: 'SEW', legs: true }, { id: 'ringW', rect: [106.6, 1.6, 108.6, 6.4], y: 4, rail: 'W' }, { id: 'ringE', rect: [113.4, 1.6, 115.4, 6.4], y: 4, rail: 'E' },
      ...[['A', 0], ['B', 62]].map(([n, dz]) => ({ id: 'fly' + n, rect: [131, 3.1 + dz, 134, 12.9 + dz], y: 3.1, rail: 'NSW', t: 'planks', edge: 'white', under: 'darkwood', legs: 'white' })),
    ],
    steps: [
      { id: 'lobup', rect: [7, 15, 13.4, 17], from: 0, to: 3, dir: 'E', t: 'shag', edge: 'darkwood' }, { id: 'upNE', rect: [48.4, -9.2, 51, -2.7], from: 0, to: 3, dir: 'N', t: 'concrete', edge: 'pooltile' }, { id: 'upSE', rect: [39.5, 19.6, 46, 22], from: 0, to: 3, dir: 'W', t: 'concrete', edge: 'pooltile' },
      { id: 'lightN', rect: [104, -10, 111, -8], from: 0, to: 4, dir: 'E' }, { id: 'lightS', rect: [108.6, 8.4, 110.6, 15.4], from: 0, to: 4, dir: 'N' }, ...[['A', 0], ['B', 62]].map(([n, dz]) => ({ id: 'flyup' + n, rect: [127.6, 3.1 + dz, 131, 4.7 + dz], from: 0.4, to: 3.1, dir: 'E', t: 'planks', edge: 'white' })),
    ],
    links: [
      { id: 'front', rect: [4, 8, 5, 10.4], type: 'swing', skin: 'doorclub' }, { id: 'lobwin', rect: [4, 12, 5, 15.6], type: 'barred', f: 1.1, wt: 'darkwood' }, { id: 'mgrdoor', rect: [10.6, 1, 12, 2], type: 'swing' },
      { id: 'courtdoor', rect: [19, 6, 20, 8.4], type: 'swing', skin: 'doorclub' }, { id: 'updoor', rect: [19, 12.4, 20, 13.8], type: 'swing', f: 3, skin: 'snugdoor' }, { id: 'd12', rect: [24, -13, 25.4, -12], type: 'swing', f: 3, skin: 'snugdoor' }, { id: 'dsuite', rect: [35, -13, 36.6, -12], type: 'swing', skin: 'doorclub', f: 3 },
      { id: 'linendoor', rect: [48.2, -13, 49.6, -12], type: 'staff', f: 3 }, { id: 'wardrobe', rect: [23, -24, 24.4, -23], type: 'hidden', f: 3 }, { id: 'thinwall', rect: [30, -18, 31, -16], type: 'break', f: 3 },
      { id: 'd1', rect: [22.4, 22, 23.8, 23], type: 'swing', skin: 'snugdoor' }, { id: 'd2', rect: [30, 22, 31.4, 23], type: 'swing', skin: 'snugdoor' }, { id: 'thinwall2', rect: [26.6, 26.4, 27.6, 28.2], type: 'break' }, { id: 'icegap', rect: [36.6, 22, 39.4, 23], type: 'seal', h: 2.6, wt: 'walltile' },
      { id: 'gate', rect: [51, 4.6, 52, 8], type: 'locked', key: 'red', skin: 'doormetal', h: 2.9 }, { id: 'baitdoor', rect: [57, 14, 58.6, 15], type: 'swing' }, { id: 'baitwin', rect: [64, 17, 65, 22], type: 'barred', f: 1.1 },
      { id: 'piergate', rect: [100, -3.4, 101, 2.4], type: 'seal', outside: true, h: 3, ft: 'planks', wt: 'hull', ct: 'ceildark' }, { id: 'gang', rect: [121, 7, 122, 9], type: 'locked', skin: 'doormetal', f: 0.4, h: 2.2, auto: 0, msg: 'THE CREW IS STILL ON THE CLOCK.' },
      { id: 'cabindoor', rect: [134, 7.3, 135, 8.7], type: 'swing', f: 0.4, h: 2.3 },
    ],
    closets: [
      { id: 'courtW', room: 'court', side: 'W', at: 5.6 }, { id: 'courtS', room: 'court', side: 'S', at: 28.6 },
      { id: 'suiteN', room: 'suite', side: 'N', at: 1.6, style: 'office' },
      { id: 'cabinA', room: 'aftB', side: 'E', at: 5, style: 'office' }, { id: 'cabinB', room: 'foreB', side: 'W', at: 5, style: 'office' },
    ],
    // where boarders come over the side: a launch tied up to starboard, and the quay's own steps
    landings: [{ id: 'bridgeup', at: [112.1, -8.4, 4] }, { id: 'linenup', at: [49, -15.4, 3] }, { id: 'flyover', at: [132.6, 72.6, 3.1] }, { id: 'overside', at: [132, 76.2] }, { id: 'steps1', at: [103, 16.4] }, { id: 'steps2', at: [119.4, -5.4] }, { id: 'steps3', at: [119, 16.4] }],
    props: [
      // ---- car park: the light is already going round
      { type: 'car', at: [-9, 3], t: 'carred' }, { type: 'car', at: [-3, 14.6], t: 'carteal' }, { type: 'car', at: [-12.4, 15], t: 'carcab' }, { type: 'barrier', at: [-6, 9], r: 1 }, { type: 'barrier', at: [0, 5.6], r: 1 }, { type: 'streetlamp', at: [-14, 0.4] }, { type: 'streetlamp', at: [1, 17.6], r: 2, flick: true }, { type: 'dumpster', at: [0.6, 0.7] }, { type: 'phone', at: [3.6, 6.4], r: 3 }, { type: 'firebarrel', at: [-18.6, 16.4] }, { type: 'crate', at: [1.4, 11.6] }, { type: 'plant', at: [3.4, 7.3] }, { type: 'bags', at: [-4, 0.7] },
      { type: 'snugroofsign', at: [6.4, 9], r: 1, y: 6.6 }, { type: 'neon', at: [3.9, 9.2], r: 3, y: 3.1, w: 6, h: 2.25, t: 'signsnug', c: [1, 0.35, 0.7], lr: 9, tough: true },
      { type: 'snugfront', at: [-15.6, 0.02], y: 0, n: 5, win: 'B', dnd: true }, { type: 'snugfront', at: [-1.4, 0.02], y: 3, n: 6, win: 'C', flip: true }, ...[-15.6, -10.4, -5.6].map((x, i) => ({ type: 'snugfront', at: [x, 0.02], y: 3, n: i + 1, win: 'ADA'[i] })), ...[3, 14.6].map((z, i) => ({ type: 'snugfront', at: [3.98, z], r: 3, y: 3, n: 3 - i, win: 'AC'[i], flip: !i })),
      { type: 'snugpalm', at: [-11, 12.4], h: 6 }, { type: 'snugpalm', at: [2.4, 4.6], h: 5 }, { type: 'snugbulbs', at: [-11, 12.4], to: [3.9, 6.6], y: 5, y1: 3 }, { type: 'snugbulbs', at: [-11, 12.4], to: [-19.9, 17], y: 5, y1: 2.8 }, { type: 'trash', at: [-0.4, 11.4] }, { type: 'manhole', at: [-7, 6] }, { type: 'snugring', at: [3.96, 11.3], r: 3, y: 1.3 }, { type: 'poster', at: [-10, 17.98], r: 2, y: 0.9, w: 1.1, h: 1.38, t: 'adoyster' }, { type: 'poster', at: [-19.98, 5], r: 1, y: 0.9, w: 1.1, h: 1.38, t: 'adwood' }, { type: 'poster', at: [-6, 0.02], r: 0, y: 0.9, w: 1.1, h: 1.38, t: 'adboys' },
      // ---- lobby
      { type: 'counter', at: [13.4, 5], w: 2.2, t: 'darkwood' }, { type: 'bell', at: [12.6, 5], y: 1.05 }, { type: 'register', at: [14.5, 5], y: 1.05 }, { type: 'sofa', at: [5.7, 10.6], r: 1 }, { type: 'sofa', at: [6, 4.4], r: 1 }, { type: 'table', at: [9.4, 12] }, { type: 'table', at: [15.6, 11], r: 1 }, { type: 'lovetest', at: [18.6, 13], r: 3 }, { type: 'vending', at: [18.5, 3.4], r: 3 }, { type: 'jukebox', at: [15.6, 16.5], r: 2 }, { type: 'sofa', at: [16.4, 16.4], r: 2, y: 3 }, { type: 'plant', at: [18.5, 10.1], y: 3 }, { type: 'poster', at: [18.98, 15.4], r: 3, y: 4.1, w: 1.1, h: 1.38, t: 'adoyster' }, { type: 'snugfront', at: [8.6, 2.02], y: 3, n: 2, win: 'A' }, { type: 'snugfront', at: [14, 2.02], y: 3, n: 3, win: 'D' }, { type: 'fountain', at: [9.6, 7.6] }, { type: 'plant', at: [5.5, 7.2] }, { type: 'plant', at: [18.5, 9.4] }, { type: 'tv', at: [5.3, 6], r: 1, y: 2 }, { type: 'switch', at: [18.97, 5.2], r: 3, y: 1.35, secs: ['lobby'] }, { type: 'barrier', at: [10.6, 9], r: 1 }, { type: 'poster', at: [16.6, 2.02], y: 1.2, w: 1.1, h: 1.38, t: 'adinches' },
      { type: 'counter', at: [8.4, -5], r: 1, w: 1.2, t: 'darkwood' }, { type: 'safe', at: [14.4, -7], r: 3, loot: ['drum', 'grenades', 'rockets'] }, { type: 'camdesk', at: [11, -8.5] }, { type: 'shelf', at: [6.35, -2], r: 1 }, { type: 'cash', at: [14, -8.4] }, { type: 'poster', at: [14.98, -3], r: 3, y: 1, t: 'poster2' },
      // ---- the court
      ...[[27.4, 1, 1], [27.4, 3, 1], [27.4, 8, 1], [43.8, 2, 3], [43.8, 7, 3], [43.8, 9, 3]].map(([x, z, r]) => ({ type: 'lounger', at: [x, z], r })), ...[[27.6, 5.6], [44, 4.6], [28, 13], [32.6, -3]].map((at) => ({ type: 'umbrella', at })), { type: 'snugflamingo', at: [37.4, 6.6] }, { type: 'snugflamingo', at: [33.2, 3] },
      ...[[28.2, -4], [44.6, 13.6], [26, 19.6], [46.9, 19.8], [28.6, 18.6]].map((at) => ({ type: 'snugcabana', at })), ...[[33, -5, 0], [26.8, 11, 1], [44.8, 0.2, 1], [40, 11.8, 0], [31.4, 11.8, 0], [45, 17.9, 0], [38, 18, 0], [36, -8, 0], [24, -3.6, 1], [47.9, 14.4, 1], [30, 21, 1]].map(([x, z, r]) => ({ type: 'lowwall', at: [x, z], r, t: 'snugwall', w: 1.1 })),
      ...[[24, 5], [33, 18.6], [48.4, 4.6], [40.6, 13.8], [34.6, -7.6], [42.4, 15.4], [24, 19.4], [43.4, -0.6], [40.4, -5], [31.6, -7.6], [26.8, -4.6]].map((at, i) => ({ type: 'table', at, r: i & 1 })),
      { type: 'snugtikiroof', at: [36, 13.6] }, { type: 'counter', at: [34.6, 13], w: 1.1, t: 'snugtrunk' }, { type: 'counter', at: [37.4, 13], w: 1.1, t: 'snugtrunk' }, { type: 'shelf', at: [36, 15.4], r: 2 }, ...[33.8, 35, 37, 38.2].map((x) => ({ type: 'stool', at: [x, 12.1] })), { type: 'bottle', at: [34.4, 13], y: 0.05 }, { type: 'bottle', at: [37.7, 13], y: 0.05 },
      ...[[22.6, 12.6, 1], [22.6, 1, 1], [38, -3.6, 0], [48.6, 1.6, 1], [49.4, 11.6, 0], [31, 19, 0], [42, 19, 0], [28.4, -7.6, 0], [41, -7.6, 0]].map(([x, z, r]) => ({ type: 'lowwall', at: [x, z], r, t: 'snugwall', w: 1.4 })), { type: 'crate', at: [35, 20.4] }, { type: 'crate', at: [46, 7.4] }, { type: 'crate', at: [28.8, 11.2] }, { type: 'crate', at: [47.8, -1.6] }, { type: 'crate', at: [22.6, 18] }, { type: 'cratemetal', at: [50, 14.6] }, { type: 'cratemetal', at: [44.6, -4.4] }, { type: 'crate', at: [21.4, 10] }, { type: 'propane', at: [50.2, 0] }, { type: 'barrel', at: [47.6, 12.4] }, { type: 'barrel', at: [26.6, 15.4] }, { type: 'lowwall', at: [35.5, 0.5], w: 1.4, t: 'pooltile' }, { type: 'lowwall', at: [35.5, 9.9], w: 1.4, t: 'pooltile' },
      ...[[24, -7.8], [46.4, -7.8], [47.6, 18.2], [49.8, 18.4]].slice(0, 3).map((at, i) => ({ type: 'snugpalm', at, h: 5.4 + (i & 1) * 0.8 })), { type: 'snugbulbs', at: [24, -7.8], to: [46.4, -7.8], y: 5.2 }, { type: 'snugbulbs', at: [22.7, 19.1], to: [47.6, 18.2], y: 5.2 }, { type: 'snugbulbs', at: [24, -7.8], to: [36, 13.6], y: 5.2, y1: 2.6 }, { type: 'snugbulbs', at: [47.6, 18.2], to: [36, 13.6], y: 5.2, y1: 2.6 },
      { type: 'crate', at: [31.2, -11.3], y: 3 }, { type: 'crate', at: [40.6, -11.3], y: 3 }, { type: 'plant', at: [38.4, -11.6], y: 3 }, { type: 'vending', at: [44.4, -11.5], y: 3 }, { type: 'icebox', at: [21, -3], r: 1, y: 3 }, { type: 'crate', at: [20.7, 10.4], y: 3 }, { type: 'sofa', at: [26, 21.5], r: 2, y: 3 }, { type: 'crate', at: [33.4, 21.3], y: 3 }, { type: 'towels', at: [20.6, 21.4], y: 3 }, { type: 'vending', at: [28.4, -11.5] }, { type: 'bench', at: [38, -11.5] }, ...[[23.4, 4, 'C'], [33, 5, 'A'], [43.4, 6, 'B']].map(([x, n, win]) => ({ type: 'snugfront', at: [x, -11.98], y: 0, n, win })),
      // two storeys of other people's business
      ...[[28.6, 4, 'B'], [42, 5, 'A']].map(([x, n, win]) => ({ type: 'snugfront', at: [x, -11.98], y: 3, n, win })), ...[[26, 5, 'C'], [34.4, 6, 'D'], [48.6, 1, 'B']].map(([x, n, win]) => ({ type: 'snugfront', at: [x, 21.98], r: 2, y: 0, n, win, dnd: n === 6 })), ...[23, 29, 35, 41, 47].map((x, i) => ({ type: 'snugfront', at: [x, 21.98], r: 2, y: 3, n: 1 + i, win: 'ACBDA'[i], flip: i & 1 })), ...[-5.6, 1, 6.4, 17].map((z, i) => ({ type: 'snugfront', at: [20.02, z], r: 1, y: 3, n: 1 + i, win: 'BADC'[i] })), { type: 'snugfront', at: [20.02, 15], r: 1, y: 0, n: 3, win: 'A' },
      { type: 'streetlamp', at: [21, 17], r: 1 }, { type: 'streetlamp', at: [50.6, 0.8], r: 3, c: [1, 0.4, 0.7] }, { type: 'streetlamp', at: [44.6, 21.4], r: 2, flick: true }, { type: 'neon', at: [36, -11.9], y: 5.8, w: 2.6, h: 0.78, t: 'signsuite', c: [1, 0.4, 0.6], lr: 5, tough: true }, { type: 'neon', at: [50.9, 6.3], r: 3, y: 3.2, w: 5, h: 1.25, t: 'signpier', c: [1, 0.85, 0.5], lr: 6, tough: true }, { type: 'poster', at: [23.4, -11.98], y: 4.6, w: 0.4, h: 0.3, t: 'room2' }, { type: 'poster', at: [22, 21.98], r: 2, y: 1.5, w: 0.4, h: 0.3, t: 'room1' }, { type: 'poster', at: [31.8, 21.98], r: 2, y: 1.5, w: 0.4, h: 0.3, t: 'room3' }, { type: 'poster', at: [20.02, 4], r: 1, y: 1.2, w: 3, h: 0.94, t: 'graf3' }, { type: 'snugring', at: [50.96, 3.4], r: 3, y: 1.4 }, { type: 'snugring', at: [20.04, 9.6], r: 1, y: 1.4 },
      // ---- rooms
      { type: 'bed', at: [27.4, -21.8] }, { type: 'tv', at: [20.4, -19], r: 1, y: 4.1 }, { type: 'sofa', at: [29.2, -15], r: 3 }, { type: 'table', at: [22.4, -15] }, { type: 'counter', at: [21, -21.4], w: 0.8, t: 'darkwood' },
      { type: 'tv', at: [23.6, -29.6], y: 4.2 }, { type: 'sofa', at: [24, -25.8], r: 2 }, { type: 'cratemetal', at: [28, -29] }, { type: 'poster', at: [20.02, -27], r: 1, y: 4, w: 1.1, h: 1.38, t: 'adboys' }, { type: 'camdesk', at: [27.6, -24.6], r: 2 },
      { type: 'bed', at: [38.5, -23.6], heart: true }, { type: 'disco', at: [38.5, -17], y: 6.2 }, { type: 'jukebox', at: [45.5, -16], r: 3 }, { type: 'sofa', at: [32, -22], r: 1 }, { type: 'sofa', at: [43.6, -13.6], r: 2 }, { type: 'table', at: [43.4, -18.4] }, { type: 'fountain', at: [33, -26] }, { type: 'plant', at: [31.6, -13.6] }, { type: 'plant', at: [45.4, -14] }, { type: 'mirror', at: [38.5, -26.97], y: 4.2, w: 5, h: 2 }, { type: 'barrier', at: [39, -17], r: 0 }, { type: 'protection', at: [31.2, -15], r: 1, y: 3.7 }, { type: 'lowwall', at: [34, -19.4], w: 1.2, t: 'gold' }, { type: 'lowwall', at: [43.4, -20], r: 1, w: 1, t: 'gold' },
      { type: 'shelf', at: [50.6, -16], r: 3 }, { type: 'towels', at: [47.6, -17.4] },
      { type: 'bed', at: [24.6, 29.6], r: 2 }, { type: 'toilet', at: [20.6, 30.2], r: 1 }, { type: 'stall', at: [21.4, 29.4], r: 1, w: 1 }, { type: 'sofa', at: [26, 25.4], r: 3 }, { type: 'tv', at: [20.3, 25.6], r: 1, y: 1 }, { type: 'table', at: [23.4, 26] }, { type: 'poster', at: [20.02, 27.4], r: 1, y: 1.1, w: 1.1, h: 1.38, t: 'adwood' },
      { type: 'bed', at: [32.6, 29.6], r: 2 }, { type: 'arcade', at: [34.1, 24.6], r: 3 }, { type: 'counter', at: [28.1, 25.4], r: 1, w: 0.9, t: 'darkwood' }, { type: 'camdesk', at: [29.4, 30.5], r: 2 }, { type: 'poster', at: [34.58, 27], r: 3, y: 1.1, t: 'poster3' }, { type: 'barrel', at: [28.1, 30.4] },
      { type: 'icebox', at: [40.4, 28.5], r: 2 }, { type: 'icebox', at: [42.6, 28.5], r: 2 }, { type: 'vending', at: [36.05, 25], r: 1 }, { type: 'vending', at: [36.05, 26.2], r: 1 }, { type: 'protection', at: [45.3, 26], r: 3, y: 0.7 }, { type: 'sink', at: [45.2, 24.4], r: 3 }, { type: 'soapdrum', at: [36.2, 28.4] },
      // ---- boardwalk and bait
      { type: 'sandbags', at: [56, 0] }, { type: 'sandbags', at: [60.6, 6], r: 1 }, { type: 'sandbags', at: [57, 9.6] }, { type: 'snugpots', at: [53.4, -3], n: 2 }, { type: 'crate', at: [63.2, 13.2] }, { type: 'cratemetal', at: [58.6, 1.6] }, { type: 'bench', at: [57, -5.5] }, { type: 'snugscope', at: [59.4, -5.3], r: 3 }, { type: 'snugpots', at: [58.4, -2.9], n: 2 }, { type: 'streetlamp', at: [52.5, 2], r: 1 }, { type: 'streetlamp', at: [52.5, 11], r: 1 }, { type: 'lovetest', at: [54, 13.6], r: 2 }, { type: 'barrel', at: [63.2, 0.4] }, { type: 'bollard', at: [63.5, 10] }, { type: 'polesign', at: [60, 13.4], w: 3.2, h: 0.8, up: 2.6, t: 'signbait', c: [1, 0.8, 0.4], lr: 6 }, 
      { type: 'snugpots', at: [55, 24.5], n: 3 }, { type: 'snugring', at: [53.04, 22], r: 1, y: 1.5 }, { type: 'poster', at: [60, 15.02], y: 1.2, w: 1.6, h: 0.96, t: 'snugchart' }, { type: 'counter', at: [57, 21], w: 1.8, t: 'darkwood' }, { type: 'register', at: [56, 21], r: 2, y: 1.05 }, { type: 'shelf', at: [53.4, 19], r: 1 }, { type: 'fishrack', at: [61, 24.4], r: 2 }, { type: 'poster', at: [57, 24.98], r: 2, y: 1.1, w: 1.1, h: 1.38, t: 'adoyster' }, { type: 'icebox', at: [63, 16], r: 3 },
      // ---- the pier
      { type: 'snugarch', at: [64.4, 5.5], r: 3, w: 7.4 }, { type: 'snugcrane', at: [84.8, 8.6], r: 2, reach: 5 }, ...[[65.2, 9.2, 72.8, 9.2], [72.8, 9.2, 79.6, 9.2]].map(([x, z, a, c]) => ({ type: 'snugbulbs', at: [x, z], to: [a, c], y: 3.4 })), ...[[72.8, 9.1], [79.6, 9.1], [65.2, 9.1]].map((at) => ({ type: 'post', at, h: 3.4 })), { type: 'snugpots', at: [66.4, 8.7], n: 3 }, { type: 'snugpots', at: [78, 6.6], r: 1, n: 2 }, { type: 'snugpots', at: [91, 2.4], n: 2 }, { type: 'snugring', at: [79.6, 8.94], r: 2, y: 1.4 }, { type: 'sandbags', at: [69, 4], r: 1 }, { type: 'sandbags', at: [74, 7.4], r: 1 }, { type: 'sandbags', at: [79, 3.6], r: 1 }, { type: 'sandbags', at: [88.4, 4.4] }, { type: 'sandbags', at: [92.6, -1.4], r: 1 }, { type: 'sandbags', at: [97, 1], r: 1 }, { type: 'crate', at: [83, 7.6] }, { type: 'cratemetal', at: [83.4, -3.2] }, { type: 'sandbags', at: [83.2, -0.6], r: 1 }, { type: 'crate', at: [86.7, -3.2] }, { type: 'barrel', at: [87, 8.6] }, { type: 'barrel', at: [95.4, -3] }, { type: 'fishrack', at: [71.6, 2] }, { type: 'fishrack', at: [85, 0.6] }, { type: 'bench', at: [76, 2] }, { type: 'lovetest', at: [88, 9.1], r: 2 },
      ...[[66, 1.9], [89.6, 9.1], [99.4, -3.6], [99.4, 2.6]].map((at) => ({ type: 'bollard', at })), ...[[68, 1.8, 0], [77, 9.2, 2], [85.2, -3.7, 0], [94, 2.7, 2]].map(([x, z, r], i) => ({ type: 'streetlamp', at: [x, z], r, c: [0.6, 0.8, 1], flick: i === 1 })),
      { type: 'firebarrel', at: [77.3, 12.3] }, { type: 'crate', at: [74.7, 12.4] },
      // ---- the light
      { type: 'lighthouse', at: [111, 4], quay: true }, { type: 'sandbags', at: [104, -5] }, { type: 'sandbags', at: [104, 9], r: 1 }, { type: 'sandbags', at: [112, 13.4] }, { type: 'sandbags', at: [118, 3], r: 1 }, { type: 'sandbags', at: [111, -6.4] }, { type: 'cratemetal', at: [102, 13] }, { type: 'crate', at: [106, 15.6] }, { type: 'cratemetal', at: [117, 13] }, { type: 'crate', at: [116, -7] }, { type: 'cratemetal', at: [119.6, 10.8] }, { type: 'crate', at: [102.4, -8.8] }, { type: 'crate', at: [108.6, -6.8] }, { type: 'lowwall', at: [108, 7.2], w: 0.5, t: 'brickd' }, { type: 'crate', at: [119.6, -1] }, { type: 'crate', at: [104.6, 2.6] }, { type: 'cratemetal', at: [112.6, 10.6] }, { type: 'sandbags', at: [106, 11.6] }, { type: 'barrel', at: [102, 6] }, { type: 'barrel', at: [116.6, 17] }, { type: 'propane', at: [120.2, 15] }, { type: 'barrel', at: [106.4, -7] }, { type: 'fishrack', at: [109, 17.4], r: 2 }, { type: 'bollard', at: [120.6, 6] }, { type: 'bollard', at: [120.6, 9.8] },
      { type: 'streetlamp', at: [101.4, 10], r: 1, c: [0.7, 0.85, 1] }, { type: 'streetlamp', at: [114, 17.6], r: 2, c: [0.7, 0.85, 1] },
      { type: 'buoy', at: [92, 20], from: 60, to: 120 }, { type: 'buoy', at: [74, -14], from: 60, to: 120 }, { type: 'buoy', at: [140, -10], from: 122, to: 159 },
      // ---- the Pearl Necklace, at the quay and at sea
      ...[[0, 0], O].map(([dx, dz]) => ({ type: 'snugmast', at: [128 + dx, 11.6 + dz], h: 9 })), ...fittings([0, 0]), ...fittings(O), ...wheelhouse('A', [0, 0]), ...wheelhouse('B', O),
      { type: 'jukebox', at: [137.4, 9.2], r: 2 }, { type: 'bed', at: [139.9, 8.4], r: 2 },
      { type: 'helm', at: [133.4, 9.8], r: 3, needs: 'light', early: 'NOT WITH THE LIGHTHOUSE STILL FULL OF THEM.', label: 'CAST OFF', do: [{ flag: 'sail' }, { warp: { from: [132, 9.8], to: [132, 71.8] } }, { hold: 'sea' }, { talk: [['PEARL', 'HOLD ON TO SOMETHING, SAILOR.'], ['YOU', 'SUCH AS?'], ['PEARL', 'NOT ME.']] }] }, { type: 'helm', at: [133.4, 71.8], r: 3, label: null, do: [{ say: 'SHE STEERS HERSELF. I LIKE THAT IN A BOAT.' }] },
      { type: 'lighthouse', at: [111, 54], v: -0.62, stop: 98 }, { type: 'buoy', at: [120, 50], v: -6, from: 98, to: 188 }, { type: 'buoy', at: [160, 56], v: -6, from: 98, to: 188 }, { type: 'buoy', at: [140, 90], v: -6, from: 98, to: 188 }, { type: 'buoy', at: [184, 84], v: -6, from: 98, to: 188 },
    ],
    pickups: [
      ['bullets', -10, 0.8], ['shells', -1, 8], ['snack', 2.8, 16.8],
      ['medkit', 17.4, 2.8], ['shells', 7.4, 12.6], ['vest', 18, 11.4, 3], ['bullets', 15, 14], ['drum', 9.4, 0], ['shells', 13.4, -5.4], ['medkit', 7, -8.2],
      ['shells', 36, 14.6], ['medkit', 49.6, 13], ['drum', 21.2, 16], ['grenades', 35.5, 5], ['shells', 42, -10.6, 3], ['shells', 47, -10.6, 3], ['medkit', 21.4, 20.2, 3], ['rockets', 21.2, 6, 3], ['drum', 45, 12], ['rockets', 23, -7],
      ['shells', 23, -21.6], ['medkit', 26.8, -14.2], ['launcher', 26, -28.6], ['rockets', 22, -28.6], ['vest', 21.2, -25.4], ['drum', 25.4, -27.4], ['rockets', 27, -26.6],
      ['keyred', 38.5, -21.9], ['burner', 43.4, -23.6], ['fuel', 34.4, -26.2], ['drum', 44.6, -17], ['shells', 33, -14.4], ['medkit', 48, -14],
      ['bullets', 25.8, 27.6], ['medkit', 21.4, 24], ['grenades', 28.6, 27.2], ['shells', 33.8, 23.8], ['drum', 44.6, 28], ['soda', 38, 27],
      ['shells', 54, -4.6], ['medkit', 62.6, 3.4], ['drum', 60.4, 11.6], ['rockets', 54.4, 23.6], ['grenades', 60, 22.4], ['drum', 56, 23.6], ['shells', 55.6, 16.6], 
      ['medkit', 81.4, 1.6], ['shells', 72.6, 5.6], ['drum', 88.6, 7.2], ['shells', 95, 1.6], ['rockets', 75.8, 12.4], ['vest', 76.2, 11.2], ['footlong', 74.8, 11],
      ['medkit', 119.8, 1], ['shells', 104.4, -5.4], ['drum', 114, 15.6], ['rockets', 114.4, 4, 4], ['medkit', 112, -4, 4], ['shells', 118.4, 8], ['fuel', 103, 11], ['drum', 113.4, -8.6], ['shells', 104.4, 17],
      ['medkit', 136, 9], ['drum', 130, 9.4], ['shells', 127, 9], ['rockets', 152, 8],
      ['medkit', 123.4, 70], ['shells', 131, 67.6], ['rockets', 132.4, 70, 3.1], ['drum', 127.2, 71.6], ['shells', 144, 72.2], ['drum', 147.4, 68.2], ['rockets', 152, 69], ['shells', 136, 66.4], ['drum', 136, 73.8], ['snack', 144, 66.2],
    ],
    npcs: [{ who: 'lola', at: [13.4, 3.6], face: Math.PI, drop: [16.4, 6] }, { who: 'pearl', at: [130, 8.8], face: 1.57, drop: [130, 6] }],
    lamps: [
      [-8, 3, 9, 9, [0.7, 0.7, 1], 0.6], [12, 2.8, 10, 9, [1, 0.8, 0.55], 0.7], [10.6, 2.4, -4, 6, [1, 0.8, 0.5], 0.8], [35, 0, 5, 13, [0.3, 0.85, 1], 1.2], [31, 5.4, -10.6, 8, [1, 0.6, 0.4], 0.7], [25, 4.8, -18, 6, [1, 0.6, 0.45], 0.8], [24, 4.4, -28.4, 5, [0.5, 0.7, 1], 0.9],
      [38.5, 6, -22, 8, [1, 0.4, 0.6], 1.1], [43, 5.4, -16, 7, [1, 0.5, 0.7], 0.8], [23.4, 2.4, 27, 6, [1, 0.7, 0.45], 0.8], [31, 2.4, 27, 6, [0.5, 0.7, 1], 0.8], [40, 2.6, 26, 7, [0.75, 0.95, 1], 1], [58, 3, 4, 9, [1, 0.8, 0.6], 0.6], [58, 2.4, 20, 7, [1, 0.8, 0.5], 0.9], [76, 0, 11.6, 6, [1, 0.35, 0.25], 1.2],
      [128, 3, 8, 9, [1, 0.8, 0.55], 0.9], [138, 2.4, 8, 5, [1, 0.8, 0.5], 1], [148, 3, 8, 9, [1, 0.75, 0.5], 0.8], [128, 3, 70, 9, [1, 0.8, 0.55], 0.9], [148, 3, 70, 9, [1, 0.75, 0.5], 0.8], [138, 2.6, 66, 6, [1, 0.6, 0.4], 0.8], [138, 2.6, 74, 6, [1, 0.6, 0.4], 0.8], [132, 2, 76.4, 5, [1, 0.4, 0.3], 0.9],
    ],
    sounds: [
      { at: [18.6, 13], sound: 'arcade', every: 13, vol: 0.2 }, { at: [35, 5], sound: 'water', every: 3.1, vol: 0.35 }, { at: [40, 27], sound: 'buzz', every: 5.7, vol: 0.3 }, { at: [23.7, -23.4], sound: 'static', every: 2.4, vol: 0.4 }, { at: [3.9, 9.2], sound: 'buzz', every: 4.3, vol: 0.3 }, { at: [63.5, -2], sound: 'gull', every: 9.7, vol: 0.4 }, { at: [70, 11], sound: 'wave', every: 4.6, vol: 0.5 }, { at: [84, 11], sound: 'wave', every: 5.3, vol: 0.5 },
      { at: [77, 12], sound: 'fire', every: 2.2, vol: 0.5 }, { at: [95, 5], sound: 'gull', every: 13.1, vol: 0.35 }, { at: [111, 4], sound: 'horn', every: 27, vol: 0.25 }, { at: [120, 15], sound: 'wave', every: 4.9, vol: 0.45 }, { at: [128, 1], sound: 'wave', every: 5.1, vol: 0.45 }, { at: [128, 63], sound: 'wave', every: 2.7, vol: 0.55 }, { at: [148, 77], sound: 'wave', every: 3.1, vol: 0.55 }, { at: [138, 70], sound: 'tumble', every: 1.9, vol: 0.35 },
    ],
    waves: { floor: { foes: [['bellhop', 43, -23], ['goon', 42.6, -21], ['enforcer', 44, -21.6], ['leech', 44.4, -19.6], ['leech', 45, -19], ['leech', 42, -15.6]], via: ['suiteN'], line: '"ROOM SERVICE!"' } },
    cameras: [{ name: 'POOL', x: 50, y: 5.6, z: -11, yaw: 2.4, pitch: -0.4 }, { name: 'CAR PARK', x: -19, y: 3, z: 1, yaw: -2.3, pitch: -0.3 }, { name: 'ROOM 69. LIVE.', x: 32, y: 6.4, z: -26, yaw: -2.2, pitch: -0.35 }, { name: 'OLD STIFFY', x: 102, y: 5, z: 17, yaw: -0.8, pitch: -0.1 }],
    triggers: [
      { on: { zone: [-19, 0, -12, 18] }, do: [{ say: 'LIGHTHOUSE. BOAT WILL BE UNDER IT. THEY ALWAYS ARE.' }] }, { on: { key: 'red' }, do: [{ wave: 'floor' }, { say: 'GOT IT. AND NOW THE WHOLE FLOOR IS AWAKE.' }] },
      { on: { enter: 'mgr' }, do: [{ say: 'HE WATCHES THE GUESTS. NOW I DO.' }] }, { on: { enter: 'r12' }, do: [{ say: 'SOMEBODY LEFT THE TV ON. NOT THIS ONE.' }] }, { on: { enter: 'r13' }, do: [{ say: 'ROOM THIRTEEN. THEY SAID THERE WAS NO ROOM THIRTEEN.' }] },
      { on: { enter: 'raft' }, do: [{ say: 'SOMEBODY SAVED A LITTLE FOR A RAINY DAY.' }] }, { on: { enter: 'bait' }, do: [{ say: 'WORMS, FLARES AND ROCKETS. A PROPER SHOP.' }] },
      { on: { done: 'court' }, do: [{ talk: [['LOLA', 'GATE KEY? THE SUITE HAS IT. UP THE STAIRS, SWEETIE.'], ['YOU', 'WHO IS IN THE SUITE?'], ['LOLA', 'MISTER AND MISTER SMITH. AND MISTER SMITH.']] }] },
      { on: { done: 'light' }, do: [{ unlock: 'gang' }, { talk: [['PEARL', 'BOAT IS YOURS, SAILOR. BE GENTLE WITH HER.'], ['YOU', 'I AM ALWAYS GENTLE.'], ['PEARL', 'SHE STICKS IN REVERSE. LIKE MOST MEN.']] }] },
    ],
    beats: [
      { id: 'park', kind: 'explore', room: 'park', at: [-6, 7], objective: 'CHECK IN AT THE SNUG HARBOR', talk: [['DEE', 'SNUG HARBOR. I HONEYMOONED THERE.'], ['YOU', 'ROMANTIC?'], ['DEE', 'HE FELL ASLEEP. I LEARNED TO PICK LOCKS.']] },
      { id: 'lobby', kind: 'skirmish', room: 'lobby', at: [8, 9.4], checkpoint: true, objective: 'GET THROUGH THE LOBBY', foes: [['goon', 16.4, 8.6], ['enforcer', 11.4, 10.8], ['bellhop', 17.4, 7.2], ['goon', 14.6, 11, 'W', { on: 'mezz' }]], say: 'I HAVE A RESERVATION. SEVERAL, ACTUALLY.' },
      { id: 'court', kind: 'arena', room: 'court', at: [24, 7.4], objective: 'CLEAR THE POOL COURT', seal: ['courtdoor', 'updoor', 'd12', 'dsuite', 'gate', 'd1', 'd2', 'icegap'], doors: ['courtW', 'courtS', 'linenup'],
        foes: [['goon', 45, -2.4], ['goon', 38, -6.6], ['enforcer', 49, 7.4], ['marksman', 32.4, 20.4, 'N', { on: 'galS' }], ['goon', 40, -10.4, 'S', { on: 'galN' }], ['sudser', 36, 11.4]],
        squads: [[['leech', 'leech', 'leech', 'leech', 'goon', 'goon'], 'POOL IS OPEN. SO ARE THEIR MOUTHS.'], [['bellhop', 'enforcer', 'drone', 'drone'], '"BAGGAGE COMING THROUGH!"'], [['marksman', 'peeper', 'sudser', 'enforcer', 'goon'], '"EVERYBODY WITH A ROOM NUMBER, GET ON THE BALCONY!"'], [['bellhop', 'griller', 'enforcer', 'kegger', 'goon'], '"DID SOMEBODY ORDER A BARBECUE?"']],
        reward: ['snack', 'shells', 'drum'], after: 'POOL IS CLOSED.' },
      { id: 'suite', kind: 'skirmish', room: 'suite', at: [36, -15.4], checkpoint: true, objective: 'GATE KEY: THE HONEYMOON SUITE', before: [['foot', 49.7, -1.6], ['stairs', 49.7, -10.6, 3], ['walk', 36, -10.4, 3]], foes: [['masseur', 43, -17], ['bruiser', 38.4, -18.8], ['peeper', 44.6, -20.6, 'W']], say: 'SORRY, GENTS. WRONG ROOM. NO. RIGHT ROOM.' },
      { id: 'walk', kind: 'skirmish', room: 'boardwalk', at: [54.6, 6.2], before: [['key', 38.5, -21.9], ['door', 35.8, -10.4, 3], ['stairs', 49.7, -10.6, 3]], checkpoint: true, objective: 'RED GATE TO THE PIER', foes: [['goon', 61, 1], ['griller', 61.4, 10], ['peeper', 58, 12], ['enforcer', 62, 4.6], ['marksman', 57.4, -4, 'W']], say: 'SALT AIR. THEY MUST HATE IT HERE.' },
      { id: 'bait', kind: 'explore', room: 'bait', at: [58, 17.6], objective: 'TRY THE BAIT SHOP', foes: [['kegger', 60, 19], ['goon', 57, 22.6]] },
      { id: 'pier', kind: 'skirmish', room: 'pierA', at: [67.4, 5.6], checkpoint: true, objective: 'WALK THE PIER TO THE LIGHTHOUSE', foes: [['goon', 83, 5.6], ['bellhop', 87, 6.4], ['marksman', 85.4, -1.4], ['enforcer', 86, 3], ['marksman', 98.6, -1], ['goon', 93.4, 0.6], ['drone', 86, 3], ['drone', 92, 1]], say: 'THAT IS ONE LONG PIER. SOMEBODY IS COMPENSATING.' },
      { id: 'light', kind: 'arena', room: 'light', at: [103.4, -0.4], objective: 'CLEAR THE LIGHTHOUSE', seal: ['piergate'], doors: ['steps1', 'steps2', 'steps3', 'bridgeup'],
        foes: [['enforcer', 118, 8], ['goon', 115, 11], ['goon', 113, -7.6], ['sudser', 118.4, -3.4], ['marksman', 107.4, 0.5, 'W', { on: 'ringN' }]],
        squads: [[['bellhop', 'bellhop', 'peeper', 'marksman'], '"EXPRESS CHECKOUT!"'], [['griller', 'masseur', 'kegger'], '"WHO BRINGS A FLAMETHROWER TO A PIER? WE DO!"'], [['shellback', 'enforcer', 'drone', 'drone', 'goon'], '"ROUND THE BACK OF THE TOWER!"'], [['bruiser', 'griller', 'sudser'], '"HE DOES NOT GET THE BOAT!"']],
        reward: ['medkit', 'rockets', 'shells'], after: 'ALL QUIET. EXCEPT THE LIGHT. IT IS QUIET ANYWAY.' },
      { id: 'aboard', kind: 'explore', room: 'aftA', at: [124.4, 8], needs: 'light', early: 'NOT WITH THE LIGHTHOUSE STILL FULL OF THEM.', checkpoint: true, objective: 'BOARD THE PEARL NECKLACE. TAKE THE HELM', say: 'PERMISSION TO COME ABOARD?', use: [[133.4, 9.8, 'use', 132.5, 9.8]] },
      { id: 'sea', kind: 'holdout', manual: true, room: 'aftB', at: [129.4, 69.6], secs: 58, objective: 'KEEP THE BOAT. PEARL IS STEERING', doors: ['cabinA', 'cabinB', 'overside', 'flyover'],
        foes: [],
        waves: [
          { at: 0, foes: [['enforcer', 131.6, 69], ['enforcer', 145, 70], ['enforcer', 132, 76.2], ['leech', 131.6, 71], ['leech', 131, 70.4], ['leech', 144.6, 71], ['drone', 146, 69]], line: '"STOWAWAYS! WAIT. HE IS THE STOWAWAY!"' },
          { at: 0.24, foes: [['bellhop', 131.4, 69], ['marksman', 146, 68], ['griller', 145, 71], ['enforcer', 132, 76.2], ['goon', 133, 76]], line: '"THEY ARE COMING OVER THE SIDE!"' },
          { at: 0.5, foes: [['shellback', 131.4, 69], ['masseur', 145, 71], ['kegger', 132, 76.2], ['enforcer', 133, 76], ['drone', 146, 69], ['drone', 144, 72]], line: '"PUSH HIM IN! HE SINKS, WE DO NOT! WAIT."' },
          { at: 0.74, foes: [['bruiser', 131.4, 69], ['enforcer', 145, 71], ['griller', 132, 76.2], ['masseur', 146, 69], ['sudser', 133, 76], ['kegger', 144, 73]], line: '"ALL HANDS! ALL OF THEM!"' },
        ],
        reward: ['medkit', 'shells'], after: 'MUTINY OVER.', then: [{ talk: [['PEARL', 'LAND HO. SMELLS LIKE SAUSAGE.'], ['YOU', 'THAT IS THE PLACE. DROP ANCHOR.']] }] },
      { id: 'out', kind: 'exit', room: 'foreB', at: [144, 72], objective: 'DROP ANCHOR AT THE BOW', button: [142.08, 72, 'W'] },
    ],
  });
}
