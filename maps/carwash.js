'use strict';
// ================================================================
// Test section: HAPPY ENDINGS HAND WASH. Built to prove the map kit.
// Not in the shipped game.
//
// Tell a friend: the wash bay door comes down behind you.
// New here: a sealed room, then a long yard with a loading ledge above it.
// Best spot, and why leave it: in the bay, the middle counter, until leeches and
//   kegs come from both sides. In the yard, the ledge, until the drones arrive.
// Secret: the store room's shelf that does not quite meet the wall.
// ================================================================
MapKit.register({
  id: 'X1', name: 'HAPPY ENDINGS', par: '3:00', size: 'section', music: 1,
  won: 'THE SUDS SETTLE. SOMEBODY OWES YOU A TOWEL.',
  kit: { own: { shotgun: true }, res: { cal: 60, shells: 18, drum: 0, rockets: 0, fuel: 0 }, nades: 2, cur: 'shotgun', armor: 25 },
  start: [2, 7, 'E'],
  rooms: [
    { id: 'lot', style: 'lot', rect: [0, 0, 16, 14] },
    { id: 'front', style: 'lounge', rect: [17, 1, 31, 13] },
    { id: 'bay', style: 'shed', rect: [32, -2, 52, 16] },
    { id: 'store', style: 'tile', rect: [53, 2, 61, 12] },
    { id: 'stash', style: 'back', rect: [55, -3, 59, 1], secret: true, tell: 'the shelving does not sit flush' },
    { id: 'yard', style: 'street', rect: [62, -4, 86, 14] },
    { id: 'stepup', style: 'street', rect: [66, 14, 68, 18], f: 0.5, loT: 'concrete' },
    { id: 'ledge', style: 'street', rect: [68, 14, 80, 18], f: 1, loT: 'hazard' },
  ],
  links: [
    { id: 'frontdoor', type: 'swing', rect: [16, 6, 17, 8] },
    { id: 'baydoor', type: 'seal', rect: [31, 5.5, 32, 8.5] },
    { id: 'storedoor', type: 'metal', rect: [52, 6, 53, 8] },
    { id: 'shelfdoor', type: 'hidden', rect: [56.2, 1, 57.8, 2] },
    { id: 'yarddoor', type: 'seal', rect: [61, 5.5, 62, 8.5] },
  ],
  closets: [
    { id: 'bayN', room: 'bay', side: 'N', at: 12 },
    { id: 'bayS', room: 'bay', side: 'S', at: 12 },
    { id: 'yardN', room: 'yard', side: 'N', at: 8 },
    { id: 'yardS', room: 'yard', side: 'S', at: 20.5 },
    { id: 'yardE', room: 'yard', side: 'E', at: 3 },
  ],
  props: [
    // lot
    { type: 'car', at: [8, 3], r: 1, t: 'carteal' }, { type: 'dumpster', at: [4, 0.65] }, { type: 'streetlamp', at: [13, 0.4] }, { type: 'trash', at: [14, 13] },
    { type: 'poster', at: [15.98, 4], r: 3, y: 1.5, w: 3, h: 1.13, t: 'graf1' },
    // front desk
    { type: 'counter', at: [24, 4], r: 0, w: 3 }, { type: 'sofa', at: [21, 11.8], r: 2 }, { type: 'table', at: [27, 9.5] }, { type: 'arcade', at: [18, 2], r: 1 }, { type: 'jukebox', at: [28, 1.5], r: 0 },
    // wash bay
    { type: 'counter', at: [42, 7], r: 1, w: 3 }, { type: 'barrier', at: [37, 3], r: 1 }, { type: 'barrier', at: [37, 11], r: 1 }, { type: 'car', at: [46, 2], r: 0, t: 'carred' }, { type: 'car', at: [46, 12], r: 0, t: 'carred' },
    { type: 'crate', at: [34, 0] }, { type: 'crate', at: [34, 14] }, { type: 'crate', at: [50, 7] }, { type: 'barrel', at: [49, -0.8] }, { type: 'barrel', at: [49, 14.8] }, { type: 'propane', at: [40, 15] },
    // store
    { type: 'shelf', at: [54.4, 11.2], r: 0 }, { type: 'shelf', at: [59.6, 11.2], r: 0 },
    // yard
    { type: 'car', at: [69, 1], r: 1, t: 'carred' }, { type: 'car', at: [79, 9], r: 1, t: 'carred' }, { type: 'sandbags', at: [68, 8], r: 1 }, { type: 'barrier', at: [74, 4], r: 1 }, { type: 'barrier', at: [81, 2], r: 1 },
    { type: 'crate', at: [73, 11] }, { type: 'cratemetal', at: [77, -1] }, { type: 'dumpster', at: [65, -3.35] }, { type: 'sandbags', at: [74, 14.5] }, { type: 'lowwall', at: [65, 3], r: 1 }, { type: 'lowwall', at: [83, 11], r: 1 }, { type: 'crate', at: [82, -2] },
    { type: 'propane', at: [72, -2.5] }, { type: 'barrel', at: [80, 12.8] }, { type: 'streetlamp', at: [64, 13.4] }, { type: 'streetlamp', at: [85, -3.4] },
  ],
  pickups: [
    ['bullets', 6, 9], ['shells', 10, 12], ['vest', 14, 2],
    ['shells', 29, 2.5], ['snack', 29, 11.5],
    ['medkit', 33, -1], ['shells', 33, 15], ['bullets', 51, 1],
    ['smg', 57, 6], ['drum', 55, 10], ['shells', 59, 10], ['medkit', 59.8, 3.2],
    ['medkit', 56, -1.5], ['grenades', 58, -1.5], ['drum', 57, -2.4],
    ['shells', 63, 12], ['drum', 70, 16], ['medkit', 78, 16], ['shells', 84, -2], ['grenades', 84, 12],
  ],
  // water where they wash, a sign on its way out, and a radio behind the shelf that gives the stash away
  sounds: [
    { at: [42, -1], sound: 'water', every: 2.3, vol: 0.35 }, { at: [42, 15], sound: 'water', every: 3.1, vol: 0.35 },
    { at: [64, 13], sound: 'buzz', every: 4.7, vol: 0.3 }, { at: [57, 0], sound: 'static', every: 3.7, vol: 0.45 },
  ],
  beats: [
    { id: 'lot', kind: 'explore', room: 'lot', at: [13, 7], objective: 'TRY THE FRONT DESK', say: 'HAND WASH. MY HANDS ARE FILTHY. PERFECT.' },
    { id: 'front', kind: 'skirmish', room: 'front', at: [26, 7], objective: 'GET BACK TO THE WASH BAY', foes: [['goon', 27, 5, 'W'], ['goon', 29, 9, 'W']] },
    {
      id: 'bay', kind: 'arena', room: 'bay', at: [39, 7], objective: 'CLEAR THE WASH BAY', say: 'DOOR DOWN. NOBODY LEAVES UNRINSED.', seal: ['baydoor', 'storedoor'], doors: ['bayN', 'bayS'], reward: ['medkit', 'shells'],
      foes: [['goon', 45, 6, 'W'], ['goon', 47, 9, 'W'], ['enforcer', 50, 4, 'W']],
      squads: [[['leech', 'leech', 'leech', 'leech'], 'RINSE CYCLE. THEY BITE.'], [['goon', 'goon', 'goon', 'kegger'], 'THE EXTRA SERVICE HAS ARRIVED.']],
    },
    { id: 'store', kind: 'explore', room: 'store', at: [57, 6], objective: 'OUT THROUGH THE BACK YARD', say: 'TOWELS, WAX, AND A CALENDAR FROM A MUCH WARMER MONTH.', checkpoint: true },
    {
      id: 'yard', kind: 'arena', room: 'yard', at: [72, 6], objective: 'HOLD THE YARD', say: 'THEY BROUGHT THE WHOLE NIGHT SHIFT.', seal: ['yarddoor'], doors: ['yardN', 'yardS', 'yardE'], reward: ['medkit', 'vest'], after: 'SPOTLESS.',
      foes: [['goon', 76, 2, 'W'], ['goon', 80, 6, 'W'], ['goon', 78, 12, 'W'], ['enforcer', 83, 5, 'W'], ['marksman', 78, 16.6, 'W']],
      squads: [[['drone', 'drone'], 'INCOMING. FROM ABOVE.'], [['leech', 'leech', 'leech', 'leech', 'kegger', 'kegger'], 'SOMETHING WET THIS WAY COMES.'], [['bruiser', 'enforcer', 'goon', 'goon'], 'AND HERE COMES THE BIG FINISH.']],
    },
    { id: 'out', kind: 'exit', objective: 'HIT THE BUTTON AT THE EAST END', at: [85, 6], button: [85.94, 6, 'E'] },
  ],
});
