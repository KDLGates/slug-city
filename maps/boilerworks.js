'use strict';
// SHOWCASE (test section, not in the shipped game): every part of the map kit in one small piece.
// Docs: docs/MAP-FORMAT.md. Load after js/mapkit.js.
//
// 1. Told to a friend: turning the taps and watching the boiler room fill with everything that hates you.
// 2. New in each room: climb a ramp (yard), work the taps (pump room), hold out (boiler), blow a wall (break room), dodge a boss (lair).
// 3. Best spots: yard: the deck, until flyers and the shutter squads come up the ramp. Boiler: the catwalk, until the sudser lobs onto it.
//    Lair: behind a column, until mortars make the player move.
// 4. Tells: the balcony shows from the floor with its vest on it; the stash wall is cracked.
// 5. Jokes: all in the pump room after the taps and in the break room.
MapKit.register({
  id: 'X2', name: 'BOILERWORKS', size: 'section', par: '5:00', loud: [0, -9, 105, 17], music: 4,
  kit: { own: { pistol: true, shotgun: true }, mag: { pistol: 15, shotgun: 8 }, res: { cal: 72, shells: 24 }, nades: 2, cur: 'shotgun', hp: 100, armor: 25, score: 0 },
  won: 'The boilers are yours. Nobody is going to thank you for the pressure.',
  start: [2, 6, 'E'],
  rooms: [
    { id: 'dock', style: 'lot', rect: [0, 0, 10, 12] },
    { id: 'porch', style: 'shed', rect: [11, 1, 16, 11] },
    { id: 'yard', style: 'lot', rect: [17, -2, 35, 14] },
    { id: 'ramp', style: 'lot', rect: [30, -4, 35, -2], slope: { dir: 'N', rise: 1 } },
    { id: 'deck', style: 'lot', rect: [30, -8, 35, -4], f: 1 },
    { id: 'pump', style: 'tile', rect: [36, 0, 50, 12], c: 4.5 },
    { id: 'belt', in: 'pump', style: 'tile', rect: [39, 3, 47, 4.5], c: 4.5, hazard: 'conveyor', push: [-1.6, 0] },
    { id: 'pool', in: 'pump', style: 'tile', rect: [42, 8, 46, 10], f: -0.45, c: 4.5, hazard: 'water' },
    { id: 'boiler', style: 'factory', rect: [51, -2, 69, 14] },
    { id: 'mound', in: 'boiler', style: 'factory', rect: [58, 4, 62, 8], f: 0.5, c: 7.5 },
    { id: 'catwalk', style: 'factory', rect: [56, -9, 64, -5], f: 1.5, c: 7.5 },
    { id: 'balcony', style: 'factory', rect: [55, 14, 63, 17], f: 2.6, c: 7.5, secret: true, tell: 'a vest in plain view, out of reach' },
    { id: 'rest', style: 'office', rect: [70, 0, 82, 12] },
    { id: 'stash', style: 'back', rect: [72, 13, 78, 17], secret: true, tell: 'cracked tiles in the south wall' },
    { id: 'lair', style: 'nest', rect: [83, -6, 105, 16] },
  ],
  stairs: [{ id: 'steps', rect: [60, -5, 64, -2], from: 0, to: 1.5, dir: 'N', style: 'factory' }],
  lifts: [{ id: 'hoist', rect: [52, 14, 55, 17], from: 0, to: 2.6, style: 'factory', c: 7.5 }],
  links: [
    { id: 'porchdoor', rect: [10, 5, 11, 7], type: 'swing' },
    { id: 'yardseal', rect: [16, 5, 17, 7], type: 'seal' },
    { id: 'pumpdoor', rect: [35, 5, 36, 7], type: 'metal' },
    { id: 'pumpout', rect: [50, 5, 51, 7], type: 'locked', auto: 0, msg: 'NO PRESSURE. TURN BOTH TAPS.' },
    { id: 'restdoor', rect: [69, 5, 70, 7], type: 'locked', key: 'blue' },
    { id: 'stashwall', rect: [74, 12, 76, 13], type: 'break' },
    { id: 'peep', rect: [82, 9, 83, 11], type: 'window', f: 1.1 },
    { id: 'lairseal', rect: [82, 5, 83, 7], type: 'seal' },
  ],
  closets: [
    { id: 'yardN', room: 'yard', side: 'N', at: 6 }, { id: 'yardS', room: 'yard', side: 'S', at: 11 }, { id: 'yardW', room: 'yard', side: 'S', at: 3 },
    { id: 'pumpN', room: 'pump', side: 'N', at: 7 }, { id: 'pumpS', room: 'pump', side: 'S', at: 3 },
    { id: 'boilN', room: 'boiler', side: 'N', at: 3 }, { id: 'boilS', room: 'boiler', side: 'S', at: 15 },
    { id: 'lairN', room: 'lair', side: 'N', at: 11 }, { id: 'lairS', room: 'lair', side: 'S', at: 11 },
  ],
  props: [
    { type: 'dumpster', at: [6, 0.7] }, { type: 'crate', at: [8, 9] }, { type: 'trash', at: [13, 1.6] }, { type: 'crate', at: [14, 3] },
    { type: 'barrier', at: [22, 2], r: 1 }, { type: 'barrier', at: [22, 10], r: 1 }, { type: 'sandbags', at: [27, 6], r: 1 }, { type: 'car', at: [30, 11] }, { type: 'crate', at: [32, 3] }, { type: 'cratemetal', at: [19, 12] }, { type: 'crate', at: [20, 0] }, { type: 'barrier', at: [27, 0] }, { type: 'column', at: [24, 4] }, { type: 'column', at: [24, 8] }, { type: 'dumpster', at: [25.5, 10.8] }, { type: 'propane', at: [25, 12] }, { type: 'barrel', at: [33, -0.8] }, { type: 'crate', at: [31, -7.2] },
    { type: 'counter', at: [40, 7] }, { type: 'crate', at: [48, 3] }, { type: 'crate', at: [49, 1] },
    { type: 'valve', at: [45, 0.1], r: 0, label: 'TURN COLD TAP', y: 1, do: [{ count: 'taps' }, { wave: 'tap1' }] },
    { type: 'valve', at: [45, 11.9], r: 2, label: 'TURN HOT TAP', y: 1, do: [{ count: 'taps' }, { wave: 'tap2' }] },
    { type: 'boiler', at: [54, 1] }, { type: 'boiler', at: [54, 10] }, { type: 'boiler', at: [66, 1] }, { type: 'boiler', at: [66, 10] }, { type: 'crate', at: [60, 11] }, { type: 'cratemetal', at: [59.5, 0.5] }, { type: 'propane', at: [63, 6] }, { type: 'barrel', at: [52, 5] }, { type: 'crate', at: [56, 3] }, { type: 'cratemetal', at: [64, 11] }, { type: 'crate', at: [57, -7.5] },
    { type: 'sofa', at: [73, 1], r: 0 }, { type: 'jukebox', at: [77, 0.5], r: 0 }, { type: 'table', at: [76, 8] }, { type: 'vending', at: [81.4, 2], r: 3 },
    { type: 'column', at: [90, 0] }, { type: 'column', at: [90, 10] }, { type: 'column', at: [98, 0] }, { type: 'column', at: [98, 10] }, { type: 'crate', at: [94, 5] }, { type: 'crate', at: [86, -3] }, { type: 'crate', at: [86, 13] }, { type: 'crate', at: [102, -3] }, { type: 'crate', at: [102, 13] },
    { type: 'crate', at: [94, -0.5] }, { type: 'crate', at: [94, 10.5] }, { type: 'crate', at: [99, 5] }, { type: 'barrel', at: [104, 2] }, { type: 'steamjet', at: [94, -2], t: 0 }, { type: 'steamjet', at: [94, 12], t: 1.5 },
  ],
  pickups: [
    ['smg', 6, 6], ['drum', 6, 4], ['bullets', 8, 8], ['shells', 12, 3], ['medkit', 14, 10],
    ['shells', 18, 6], ['drum', 34, -6], ['snack', 31, 13],
    ['shells', 38, 10], ['drum', 48, 10], ['medkit', 37, 2],
    ['vest', 59, 15.5], ['shells', 53, 7], ['drum', 68, 6], ['keyblue', 61, -7], ['medkit', 57, -6],
    ['grenades', 72, 6], ['medkit', 80, 10], ['shells', 75, 4], ['rockets', 75, 15], ['soda', 73, 15],
    ['drum', 85, 0], ['shells', 85, 10], ['medkit', 103, 6], ['rockets', 96, -4], ['drum', 96, 14],
  ],
  npcs: [{ who: 'marge', at: [80, 3], drop: [78, 4], face: 1.57 }],
  lamps: [[8, 3.5, 6, 7, [1, 0.8, 0.5], 0.8], [60, 5, 6, 10, [1, 0.45, 0.25], 0.9], [94, 6, 5, 12, [0.4, 1, 0.5], 0.7]],
  cameras: [{ name: 'BOILER', x: 68, y: 6, z: -1, yaw: 0.9, pitch: -0.45 }],
  waves: {
    tap1: { foes: [['goon', 38, 10], ['goon', 39, 10], ['leech', 40, 10]], via: ['pumpS'], line: '"WHO TOUCHED THE COLD?"' },
    tap2: { foes: [['enforcer', 38, 2], ['leech', 39, 2]], via: ['pumpN'], line: '"HOT TAP! SOMEBODY IS BATHING!"' },
  },
  triggers: [
    { on: { done: 'taps' }, do: [{ talk: [['DEE', 'PRESSURE IS UP. GO SEE TO THE BOILER.'], ['YOU', 'I ALWAYS SEE TO IT PERSONALLY.']] }] },
    { on: { kill: 'boil2' }, do: [{ say: 'WARM IN HERE.' }] },
  ],
  // the works you can hear: taps dripping, the boiler breathing, the break room's vending machine
  sounds: [
    { at: [43, 1], sound: 'water', every: 2.9, vol: 0.35 }, { at: [57, 0], sound: 'steam', every: 5.3, vol: 0.4 }, { at: [64, 12], sound: 'steam', every: 6.1, vol: 0.4 },
    { at: [81, 2], sound: 'buzz', every: 4.1, vol: 0.25 }, { at: [75, 16], sound: 'water', every: 1.7, vol: 0.45 },
  ],
  beats: [
    { id: 'dock', kind: 'explore', room: 'dock', at: [8, 6], objective: 'REACH THE BOILERS', say: 'THE PIPES ARE KNOCKING.' },
    { id: 'porch', kind: 'skirmish', room: 'porch', at: [13, 6], foes: [['goon', 15, 8], ['goon', 15, 3]] },
    { id: 'yard', kind: 'arena', room: 'yard', at: [21, 6], objective: 'CLEAR THE YARD', seal: ['yardseal', 'pumpdoor'], doors: ['yardN', 'yardS', 'yardW'],
      foes: [['goon', 29, 3], ['goon', 28, 9], ['enforcer', 33, -5.5, 'W']],
      squads: [[['goon', 'goon', 'goon'], '"SHIFT CHANGE!"'], [['goon', 'goon', 'enforcer'], '"OVERTIME!"'], [['shellback', 'kegger'], '"SEND THE BIG LADS."']],
      reward: ['shells', 'medkit'], after: 'YARD IS CLOSED.' },
    { id: 'taps', kind: 'task', room: 'pump', at: [38, 6], objective: 'TURN BOTH TAPS', need: 2, count: true, foes: [['goon', 46, 6], ['sudser', 48, 7]],
      use: [[45, 0.1, 'use', 45, 1.2], [45, 11.9, 'use', 45, 10.8]], then: [{ unlock: 'pumpout' }, { checkpoint: 'taps' }] },
    { id: 'boil', kind: 'holdout', room: 'boiler', at: [56, 6], objective: 'HOLD UNTIL THE PRESSURE BUILDS', secs: 40, seal: ['restdoor'], doors: ['boilN', 'boilS'],
      waves: [
        { at: 0, foes: [['goon', 66, 4], ['goon', 66, 8], ['leech', 64, 6], ['leech', 64, 7]], line: '"INTRUDER BY THE BOILERS!"' },
        { at: 0.3, foes: [['enforcer', 66, 5], ['kegger', 66, 7], ['drone', 62, 6], ['goon', 66, 3]], line: '"ROLL OUT THE KEG!"' },
        { at: 0.65, foes: [['bruiser', 66, 6], ['sudser', 66, 4], ['shellback', 66, 8], ['enforcer', 66, 9]], line: '"LAST ORDERS!"' },
      ],
      reward: ['shells', 'medkit'], after: 'SHE HOLDS. SO DID I.' },
    { id: 'rest', kind: 'explore', room: 'rest', at: [74, 6], before: [['key stairs', 62, -3.5], ['key', 61, -7]], checkpoint: true, say: 'BREAK ROOM. NOTHING IS BROKEN YET.' },
    { id: 'lair', kind: 'boss', room: 'lair', at: [88, 6], objective: 'PUT DOWN THE DON', seal: ['lairseal'], boss: ['boss', 101, 6, 'W'], doors: ['lairN', 'lairS'],
      adds: [[['goon', 94, -4], ['goon', 94, 14], ['enforcer', 96, -4]], [['shellback', 94, -4], ['kegger', 94, 14], ['drone', 96, 14]]],
      say: '"YOU AGAIN? DO YOU NEVER KNOCK?"', after: 'CLOSING TIME.' },
    { id: 'out', kind: 'exit', at: [103, 6], objective: 'LEAVE', button: [104.94, 6, 'E'] },
  ],
});
