'use strict';
// ================================================================
// E1M1: LAST CALL. The bar on 9th, and the giant salt shaker on its roof.
//
// 1. Told to a friend: you ring the bell for last call and the whole bar comes for you, then you cut the eleven-metre salt
//    shaker loose on the roof and it goes through the wall of the Don's den.
// 2. New in each room: kick the fence (alley), use a wall (lane), a bus and a stoop to fight round (street), buy and hear a
//    secret (shop), start the fight yourself and climb (bar), burn things (kitchen), take the key (office), look down on where
//    you have been and are going while you cut the cables (roof), fight round the thing you dropped (yard), salt the Don (den).
// 3. Best spots. Street: the stoop, until leeches run up both ends and the man in Val's loft window sees it; or his loft, up the
//    garage stairs, until the next squad comes in through the garage underneath. Bar: the gallery, until
//    its own two doors open behind you. Yard: the fire escape, until drones and kegs climb it. Den: behind a column, until
//    he lobs; the hoppers pay for standing in the open.
// 4. Tells: static behind Marge's shelf; a launcher in plain sight on the ledge over 9th (ride the window cleaner's
//    cradle); cold light and dripping through cracked tiles in the kitchen.
// 5. The slugs run the neighbourhood from the cellar behind the bar. Salt is the house joke, and the house weapon.
//
// The way through: east down the alley and 9th, south to the shop, back up into the bar, north through the kitchen, east for
// the key, west over the roof, down into the yard and north into the den. The shaker is in sight from 9th until it falls.
// ================================================================
MapKit.register({
  id: 'E1M1', name: 'LAST CALL', par: '10:00', rain: 0.2, loud: [33, 0, 58, 22], music: 0, looks: ['goon', 'goonb'],
  won: 'The Don is a stain, but his ledger survived. Every dirty dollar on 9th goes through one place: THE WET SPOT. Laundromat in front, bathhouse in back, happy endings by appointment.',
  start: [-26, 11.5, 'E'], keyObj: { blue: 'roof' },
  rooms: [
    { id: 'alley', style: 'lot', rect: [-28, 9, -13, 14], c: 12 },
    { id: 'lane', style: 'lot', rect: [-13, 2, -3, 22], c: 12 },
    { id: 'street', style: 'lot', rect: [-2, 3.2, 32, 17], c: 12, wt: 'brick', band: [4, 'facadeA'] },
    { id: 'walkN', of: 'street', style: 'street', rect: [-2, 0, 32, 3.2], f: 0.2, c: 12, loT: 'concrete' },
    { id: 'walkS', of: 'street', style: 'street', rect: [-2, 17, 32, 20], f: 0.2, c: 12, loT: 'concrete', wt: 'brickd', band: [4, 'facadeC'] },
    { id: 'stoop', style: 'street', rect: [6, 20, 21, 24], f: 1.1, c: 12, loT: 'concrete' },
    { id: 'ramp', style: 'street', rect: [21, 20, 24, 24], f: 0.2, c: 12, slope: { dir: 'W', rise: 0.9 }, ft: 'metalfloor' },
    { id: 'ledge', style: 'roof', rect: [0, -1.6, 2.2, 0], f: 2.4, c: 12, secret: true, tell: 'a launcher in plain sight over the street, and a window cleaner\'s cradle beside it' },
    { id: 'shop', style: 'office', rect: [8, 25, 20, 34], f: 1.1, c: 4.4 },
    { id: 'stash', style: 'back', rect: [21, 27, 26, 33], f: 1.1, light: [0.6, 0.4, 0.3], secret: true, tell: 'a radio hissing behind the shelf' },
    // Val's: the car lift goes up to a loft with a window over the street
    { id: 'garage', of: 'street', style: 'shed', rect: [24.6, 21, 40, 35], poly: [[24.6, 21], [29.2, 21], [29.2, 32], [31.2, 32], [31.2, 26], [37, 26], [37, 29], [40, 29], [40, 35], [26.6, 35], [26.6, 26.4], [24.6, 26.4]], f: 0.2, c: 7, fx: 'flicker' },
    { id: 'loft', of: 'street', style: 'shed', rect: [29.2, 21, 40, 26], poly: [[29.2, 21], [32.5, 21], [32.5, 23], [40, 23], [40, 26], [29.2, 26]], f: 3.6, c: 7, ft: 'planks', loT: 'corr' },
    { id: 'bar', style: 'lounge', rect: [33, 0, 58, 18], c: 5.4, band: [4, 'darkwood'] },
    { id: 'stage', in: 'bar', style: 'lounge', rect: [52, 2, 57.4, 11], f: 0.5, c: 5.4, ft: 'stagewood', loT: 'neonstrip', light: [0.85, 0.6, 0.55] },
    { id: 'ring', in: 'bar', style: 'lounge', rect: [34.2, 10.9, 47.8, 17.6], f: -0.2, c: 5.4, ft: 'stagewood', loT: 'neonstrip' },
    { id: 'dance', in: 'ring', style: 'lounge', rect: [35.2, 11.8, 46.8, 17], f: -0.5, c: 7, ft: 'dance', ffx: 3, wt: 'neonstrip', loT: 'neonstrip', light: [0.6, 0.5, 0.7], fx: 'disco' },
    { id: 'gallery', style: 'lounge', rect: [38, 18, 58, 22.5], f: 2.2, c: 5.4, ft: 'shag', wt: 'curtain', loT: 'neonstrip', light: [0.66, 0.42, 0.5] },
    { id: 'wc', style: 'tile', rect: [30.6, -11, 35, -1], fx: 'flicker' },
    { id: 'kitchen', style: 'kitchen', rect: [36, -11, 52, -1] },
    { id: 'larder', style: 'cold', rect: [44, -17, 52, -12], secret: true, tell: 'cold light and dripping behind cracked tiles' },
    { id: 'office', style: 'office', rect: [53, -11, 63, -1], wt: 'wainscot', ft: 'carpet' },
    { id: 'backhall', style: 'back', rect: [37, -15, 42, -12] },
    { id: 'roof', style: 'roof', rect: [4, -16, 26, -1], poly: [[4, -16], [26, -16], [26, -1], [16, -1], [16, -1.7], [13, -1.7], [13, -1], [4, -1]], f: 4.5, c: 12, band: [5.9, 'facadeA'] },
    // too high to climb from anything in the street: the way up here is through the bar
    { id: 'kerb', of: 'roof', style: 'roof', rect: [13, -1.7, 16, -1], f: 5, c: 12 },
    { id: 'parapet', of: 'roof', style: 'roof', rect: [4, -1, 26, 0], f: 5.5, c: 12, band: [5.9, 'facadeA'] },
    // the west winch stands on the tank deck, a step above the rest of the roof
    { id: 'deck0', in: 'roof', style: 'roof', rect: [5.4, -8.6, 10.8, -2.6], f: 5, c: 12, ft: 'planks', loT: 'planks' }, { id: 'deck1', in: 'deck0', style: 'roof', rect: [6, -8, 10.2, -3.2], f: 5.5, c: 12, ft: 'planks', loT: 'planks' },
    { id: 'landing', style: 'roof', rect: [22, -20, 26, -16], f: 4.5, c: 5.8, ft: 'metalfloor' },
    { id: 'yard', style: 'lot', rect: [-6, -34, 38, -16], poly: [[-6, -34], [38, -34], [38, -16], [34, -16], [34, -20], [22, -20], [22, -16], [-6, -16]], c: 12, wt: 'brickd', band: [4, 'facadeC'] },
    { id: 'dock', style: 'lot', rect: [-13, -34, -6, -20], f: 1.2, c: 12, ft: 'concrete', loT: 'hazard' },
    { id: 'dockramp', style: 'lot', rect: [-13, -20, -6, -16], c: 12, ft: 'metalfloor', slope: { dir: 'N', rise: 1.2 } },
    { id: 'cellar', style: 'nest', rect: [6, -46, 24, -36], poly: [[9, -46], [21, -46], [24, -43], [24, -36], [6, -36], [6, -43]], c: 4.2, wt: 'brick', ct: 'ceildark', light: [0.6, 0.62, 0.44] },
    { id: 'den', style: 'nest', rect: [0.6, -71.9, 29.4, -47.5], poly: [[7, -71.9], [23, -71.9], [29.4, -65.5], [29.4, -53.9], [23, -47.5], [7, -47.5], [0.6, -53.9], [0.6, -65.5]], f: -0.5, c: 10, light: [0.9, 1, 0.76], fx: 'pulse' },
    { id: 'pool', in: 'den', style: 'nest', poly: [[12.6, -62.3], [17.4, -62.3], [19, -60.7], [19, -57.5], [17.4, -55.9], [12.6, -55.9], [11, -57.5], [11, -60.7]], f: -0.9, c: 10, ft: 'slime', ffx: 1, hurt: 14, light: [0.7, 0.9, 0.4] },
    { id: 'shelfE', in: 'den', style: 'nest', rect: [23, -63.1, 27.8, -56.7], f: 0, c: 10 }, { id: 'topE', in: 'shelfE', style: 'nest', rect: [24.2, -61.9, 27.8, -57.9], f: 0.5, c: 10 },
    { id: 'shelfW', in: 'den', style: 'nest', rect: [2.2, -63.1, 7, -56.7], f: 0, c: 10 }, { id: 'topW', in: 'shelfW', style: 'nest', rect: [2.2, -61.9, 5.8, -57.9], f: 0.5, c: 10 },
    { id: 'wayout', style: 'back', rect: [12.6, -76.7, 17.4, -72.7], f: -0.5, ft: 'metalfloor', wt: 'metal', light: [0.9, 0.9, 0.85] },
  ],
  lifts: [{ id: 'vallift', of: 'street', rect: [37, 26, 40, 29], from: 0.2, to: 3.6, style: 'shed', c: 7, ft: 'metalfloor', loT: 'hazard' }, { id: 'cradle', rect: [2.2, -1.6, 3.8, 0], from: 0.2, to: 2.4, style: 'street', c: 12 }],
  stairs: [
    { id: 'loftstair', of: 'street', rect: [29.2, 26, 31.2, 32], from: 0.2, to: 3.6, dir: 'N', style: 'shed', c: 7, ft: 'planks', loT: 'planks' },
    { id: 'steps', rect: [3, 20, 6, 24], from: 0.2, to: 1.1, dir: 'E', style: 'street', c: 12 },
    { id: 'galstair', rect: [33, 18, 38, 22.5], from: 0, to: 2.2, dir: 'E', style: 'lounge', c: 5.4 },
    { id: 'backstair', rect: [27, -15, 37, -12], from: 0, to: 4.5, dir: 'W' },
    { id: 'escape', rect: [26, -20, 34, -16], from: 0, to: 4.5, dir: 'W', style: 'lot', c: 12 },
  ],
  // floors over the fights. Each one meets a floor you already know at its own height
  decks: [
    // 9th: from Val's loft window along the shop fronts, and down to the pavement by the stoop
    { id: 'balcony', rect: [21.4, 17.9, 32, 20], y: 3.6, thick: 0.2, t: 'planks', edge: 'rust', under: 'planks', rail: 'N', legs: 'rust' },
    // the Salt Lick: off the VIP gallery, out over the dance floor
    { id: 'catS', rect: [40.1, 12, 42, 18], y: 2.2, thick: 0.12, t: 'metalfloor', edge: 'neonstrip', under: 'black', rail: 'WE' },
    { id: 'catN', rect: [35.9, 10.2, 42, 12], y: 2.2, thick: 0.12, t: 'metalfloor', edge: 'neonstrip', under: 'black', rail: 'NWES' },
    // the yard: a gantry from the fire escape to the dock side. The shaker takes the middle out of it
    { id: 'gantryE', rect: [22.4, -24.8, 24.4, -20], y: 4.5, t: 'metalfloor', edge: 'hazard', rail: 'NWE', legs: 'rust' },
    { id: 'gantryM', rect: [17.4, -24.8, 22.4, -22.8], y: 4.5, t: 'metalfloor', edge: 'hazard', rail: 'NS', legs: 'rust' },
    { id: 'gantryX', rect: [12.6, -24.8, 17.4, -22.8], y: 4.5, t: 'metalfloor', edge: 'hazard', rail: 'NS' },
    { id: 'gantryW', rect: [2, -24.8, 12.6, -22.8], y: 4.5, t: 'metalfloor', edge: 'hazard', rail: 'NS', legs: 'rust' },
  ],
  steps: [
    { id: 'balstep', rect: [16.4, 18.3, 21.4, 20], from: 0.2, to: 3.6, dir: 'E', t: 'planks', edge: 'rust' },
    { id: 'catstep', rect: [36, 12, 37.6, 15.4], from: -0.5, to: 2.2, dir: 'N' },
    { id: 'gantstep', rect: [-3.4, -24.8, 2, -22.8], from: 0, to: 4.5, dir: 'E', edge: 'hazard' },
  ],
  links: [
    { id: 'laneway', rect: [-3, 9, -2, 14], type: 'open', ft: 'asphalt', wt: 'brickd' },
    { id: 'shopdoor', rect: [10, 24, 12, 25], type: 'swing', f: 1.1 }, { id: 'shopwin', rect: [14.5, 24, 18.5, 25], type: 'barred', f: 2.2 },
    { id: 'shelfdoor', rect: [20, 29, 21, 30.5], type: 'hidden', f: 1.1 },
    { id: 'valdoor', rect: [25, 20, 28.4, 21], type: 'metal', skin: 'garage', f: 0.2, h: 3.2, auto: 0 }, { id: 'loftwin', rect: [29.6, 20, 32, 21], type: 'window', f: 4.1, h: 2.2 },
    { id: 'bardoor', rect: [32, 8, 33, 11], type: 'swing', skin: 'doorclub' }, { id: 'barwin', rect: [32, 2, 33, 6], type: 'barred', f: 1.9 },
    { id: 'wcdoor', rect: [33.4, -1, 34.8, 0], type: 'swing' }, { id: 'kitdoor', rect: [41, -1, 43, 0], type: 'locked', skin: 'doormetal', h: 2.6, auto: 0, msg: 'THE COOKS BOLTED IT. THE BELL ON THE BAR WILL BRING THEM OUT.' },
    { id: 'larderwall', rect: [47, -12, 49, -11], type: 'break' }, { id: 'officedoor', rect: [52, -7.5, 53, -6], type: 'swing' },
    { id: 'backdoor', rect: [38.5, -12, 40.5, -11], type: 'locked', key: 'blue', h: 2.6 }, { id: 'roofdoor', rect: [26, -14.6, 27, -12.6], type: 'metal', f: 4.5 },
    { id: 'breach', rect: [11, -36, 19, -34], type: 'bigbreak', scripted: true, h: 4 }, { id: 'denseal', rect: [13, -47.5, 17, -46], type: 'seal', tex: 'membrane', f: -0.2, ft: 'nestfloor', wt: 'nest', ct: 'nest' },
    { id: 'exitdoor', rect: [14.2, -72.7, 15.8, -71.9], type: 'locked', skin: 'doormetal', f: -0.5, h: 2.6, auto: 0, msg: 'NOT WHILE THE LANDLORD IS IN.' },
  ],
  closets: [
    { id: 'streetN', room: 'walkN', side: 'N', at: 30 }, { id: 'garE', room: 'garage', side: 'E', at: 11 }, { id: 'stoopE', room: 'walkS', side: 'S', at: 2 },
    { id: 'barE', room: 'bar', side: 'E', at: 14 }, { id: 'galS', room: 'gallery', side: 'S', at: 5 }, { id: 'galT', room: 'gallery', side: 'S', at: 17 },
    { id: 'roofW', room: 'roof', side: 'W', at: 6 },
    { id: 'yardE', room: 'yard', side: 'E', at: 6 }, { id: 'yardN', room: 'yard', side: 'N', at: 38 }, { id: 'dockW', room: 'dock', side: 'W', at: 6 }, { id: 'yardM', room: 'yard', side: 'N', at: 6 },
    { id: 'denN', room: 'den', side: 'N', at: 8.8, skin: 'membrane', style: 'nest' }, { id: 'denE', room: 'den', side: 'E', at: 12, skin: 'membrane', style: 'nest' }, { id: 'denW', room: 'den', side: 'W', at: 12, skin: 'membrane', style: 'nest' },
  ],
  props: [
    // ---- the alley: a fence to kick, and the shaker over the roofs
    { type: 'fence', at: [-13.4, 11.5], r: 1, w: 2.5 }, { type: 'dumpster', at: [-20, 9.7] }, { type: 'trash', at: [-17, 13.3] }, { type: 'bags', at: [-24, 9.8] }, { type: 'streetlamp', at: [-22, 13.7], r: 2 }, { type: 'poster', at: [-25, 9.02], r: 0, y: 1.2, w: 3, h: 1.13, t: 'graf2' }, { type: 'poster', at: [-18, 13.98], r: 2, y: 0.9, w: 1.1, h: 1.38, t: 'adplumb' },
    // ---- the lane: dice round a burning barrel
    { type: 'firebarrel', at: [-6, 9] }, { type: 'barrier', at: [-9.6, 12.6], r: 1 }, { type: 'crate', at: [-9, 7] }, { type: 'dumpster', at: [-4, 18], r: 3 }, { type: 'crate', at: [-10, 17] }, { type: 'barrel', at: [-4.2, 5] }, { type: 'car', at: [-10.5, 4], t: 'carteal' }, { type: 'streetlamp', at: [-12.6, 19], r: 1, flick: true }, { type: 'poster', at: [-12.98, 7], r: 1, y: 1.2, w: 3, h: 0.94, t: 'graf3' }, { type: 'bags', at: [-12, 21] },
    // ---- 9th: the bus that did not make it, the stoop, the marquee
    { type: 'bus', at: [13, 9], r: 0 }, { type: 'car', at: [23.5, 5], r: 1, t: 'carred' }, { type: 'car', at: [24, 15.5], t: 'carcab' }, { type: 'car', at: [3, 4.5], t: 'carteal' },
    { type: 'barrier', at: [4.5, 14], r: 1 }, { type: 'barrier', at: [19, 13.5], r: 1 }, { type: 'barrier', at: [29.6, 9.5], r: 1 }, { type: 'barrier', at: [10, 4] }, { type: 'crate', at: [17.4, 3.8] }, { type: 'crate', at: [0, 16.2] }, { type: 'cratemetal', at: [30.6, 16.2] }, { type: 'dumpster', at: [25.4, 0.75] }, { type: 'sandbags', at: [10.5, 16.5] }, { type: 'sandbags', at: [20.4, 9.2], r: 1 }, { type: 'crate', at: [29.5, 5] },
    { type: 'crate', at: [30.8, 0.8] }, { type: 'crate', at: [7.4, 16.2] }, { type: 'barrel', at: [18.4, 5.2] }, { type: 'propane', at: [5.4, 8] }, { type: 'hydrant', at: [0.8, 0.6] }, { type: 'button', at: [3.1, -1.57], r: 0, y: 1.2, label: 'WORK THE CRADLE', do: [{ lift: 'cradle' }] }, { type: 'phone', at: [4.5, 0.35] }, { type: 'trash', at: [27, 19.4] }, { type: 'manhole', at: [22, 11] },
    { type: 'streetlamp', at: [4.4, 2.8] }, { type: 'streetlamp', at: [15.4, 2.8] }, { type: 'streetlamp', at: [26.6, 2.8], flick: true }, { type: 'streetlamp', at: [1.6, 17.4], r: 2, flick: true }, { type: 'streetlamp', at: [14, 17.4], r: 2 }, { type: 'streetlamp', at: [24.4, 17.4], r: 2 },
    { type: 'lcfront', at: [7.4, 0.14], r: 0, w: 4.5, t: 'lcpawn', awn: 'greenpaint' }, { type: 'lcfront', at: [12.4, 0.14], r: 0, w: 4.5, t: 'lcink' }, { type: 'lcfront', at: [20.4, 0.14], r: 0, w: 6, t: 'lcrialto', awn: false }, { type: 'lcmarquee', at: [20.4, 0.82], r: 0, y: 3.3 },
    { type: 'lcboard', at: [8.6, -0.5], r: 0, y: 5.5 }, { type: 'lcbulbs', at: [3.6, 10], r: 1, y: 7.6 }, { type: 'lcbulbs', at: [17.6, 10], r: 1, y: 7.6 }, { type: 'lcbulbs', at: [28.6, 10], r: 1, y: 7.6 },
    { type: 'lcescape', at: [-1.4, 5], r: 1, y: 4.4 }, { type: 'lcescape', at: [9, 23.4], r: 2, y: 5.6 }, { type: 'lcwashing', at: [20.6, 22], r: 1, y: 8.4, w: 4 },
    { type: 'lowwall', at: [9, 20.4], w: 1.6, t: 'brick' }, { type: 'lowwall', at: [18, 20.4], w: 1.6, t: 'brick' }, { type: 'crate', at: [13.6, 21.4] }, { type: 'bench', at: [16.5, 23.6], r: 2 },
    { type: 'neon', at: [31.9, 9.5], r: 3, y: 2.95, w: 6, h: 1.9, t: 'signsalt', c: [1, 0.35, 0.75], ly: -0.6, lr: 9, lk: 1.2, tough: true }, { type: 'neon', at: [31.9, 14.4], r: 3, y: 1.9, w: 2.2, h: 3, t: 'lcmartini', c: [0.6, 0.6, 1], lr: 7, tough: true }, { type: 'neon', at: [-1.9, 17], r: 1, y: 3.2, w: 4.6, h: 1.44, t: 'signsausage', c: [1, 0.55, 0.25], lr: 6, tough: true }, { type: 'neon', at: [-1.9, 7.4], r: 1, y: 2.6, w: 2.7, h: 1.58, t: 'signmotel', c: [1, 0.35, 0.7], lr: 6, tough: true }, { type: 'neon', at: [0.6, 19.9], r: 2, y: 3.1, w: 4, h: 1.25, t: 'signlaundry', c: [0.35, 0.8, 1], lr: 6, tough: true }, { type: 'neon', at: [26.7, 19.9], r: 2, y: 7.7, w: 4.6, h: 0.86, t: 'signgarage', c: [0.5, 0.7, 1], lr: 6, tough: true },
    { type: 'neon', at: [12.5, 23.9], r: 2, y: 3.72, w: 3.8, h: 1.19, t: 'signguns', c: [1, 0.85, 0.5], lr: 7, ly: 0, tough: true },
    { type: 'glass', at: [32.5, 4], r: 1, y: 1.9, w: 4, h: 1.6 }, { type: 'glass', at: [16.5, 24.5], y: 2.2, w: 4, h: 1.6 },
    { type: 'poster', at: [15.8, 0.02], r: 0, y: 1.1, w: 1.1, h: 1.38, t: 'adstiff' }, { type: 'poster', at: [24.6, 0.02], r: 0, y: 1.1, w: 1.1, h: 1.38, t: 'adbuffet' }, { type: 'poster', at: [31.98, 7], r: 3, y: 0.9, t: 'poster3' }, { type: 'poster', at: [31.98, 12], r: 3, y: 0.9, t: 'poster3' }, { type: 'poster', at: [-1.98, 3.6], r: 1, y: 1.2, w: 2.8, h: 0.9, t: 'graf4' }, { type: 'poster', at: [7.6, 23.98], r: 2, y: 2, w: 1.1, h: 1.38, t: 'adoyster' }, { type: 'poster', at: [20, 23.98], r: 2, y: 1.9, w: 1.1, h: 1.38, t: 'adwood' },
    { type: 'bags', at: [2.6, 19.4], r: 2 }, { type: 'bags', at: [16.6, 0.6], r: 0 }, { type: 'vending', at: [30.6, 0.5], r: 0 }, { type: 'manhole', at: [6.4, 11] },
    // ---- Val's Lube & Tune
    { type: 'car', at: [34.4, 31], r: 0, t: 'carteal' }, { type: 'button', at: [36.2, 26.07], r: 0, y: 1.5, label: 'CALL LIFT', do: [{ lift: 'vallift' }] }, { type: 'button', at: [36, 23.07], r: 0, y: 4.9, label: 'CALL LIFT', do: [{ lift: 'vallift' }] },
    { type: 'shelf', at: [30.6, 34.6], r: 2 }, { type: 'barrel', at: [27.2, 34.3] }, { type: 'barrel', at: [28, 34.5] }, { type: 'propane', at: [25, 25.9] }, { type: 'crate', at: [32.2, 27] }, { type: 'cratemetal', at: [35.4, 33.8] }, { type: 'poster', at: [26.62, 30.6], r: 1, y: 1.2, w: 1.1, h: 1.38, t: 'adwood' }, { type: 'poster', at: [35, 34.98], r: 2, y: 1.4, w: 3, h: 0.94, t: 'graf3' }, { type: 'poster', at: [24.62, 23.6], r: 1, y: 1.2, w: 1.1, h: 1.38, t: 'adplumb' },
    { type: 'glass', at: [30.8, 20.5], y: 4.1, w: 2.4, h: 2.2 }, { type: 'sofa', at: [38.6, 23.5], r: 0 }, { type: 'crate', at: [33.4, 25.2] }, { type: 'table', at: [35, 24.6] }, { type: 'tv', at: [32.2, 23.4], r: 0, y: 3.6 },
    // ---- Marge's
    { type: 'counter', at: [11, 31.4], w: 2.2, t: 'darkwood' }, { type: 'register', at: [12.2, 31.4], r: 2, y: 2.15 }, { type: 'shelf', at: [15.4, 28] }, { type: 'shelf', at: [18.6, 33.6], r: 2 }, { type: 'poster', at: [11, 33.98], r: 2, y: 2.1, w: 3.4, h: 1.8, t: 'gunrack' }, { type: 'poster', at: [8.02, 28], r: 1, y: 2, w: 1.1, h: 1.38, t: 'adoyster' }, { type: 'tv', at: [9.4, 31.4], r: 2, y: 2.15 }, { type: 'switch', at: [13, 25.03], r: 0, y: 2.4, secs: ['shop'] }, { type: 'fishrack', at: [16.6, 31.4] },
    { type: 'crate', at: [25, 32] },
    // ---- the Salt Lick. The bell is on the island, in the middle of everything
    { type: 'counter', at: [45.5, 9.4], w: 2.4, t: 'darkwood' }, { type: 'counter', at: [45.5, 4.6], w: 2.4, t: 'darkwood' }, { type: 'counter', at: [48.6, 7], r: 1, w: 1.3, t: 'darkwood' },
    { type: 'bell', at: [45.5, 9.4], y: 1.05, label: 'RING LAST CALL', do: [{ hold: 'bar' }, { talk: [['DEE', 'LAST CALL, BOYS! HE IS PAYING.']] }] }, { type: 'register', at: [47, 9.4], y: 1.05 }, { type: 'bottle', at: [44, 9.3], y: 1.05 }, { type: 'bottle', at: [44.5, 9.5], y: 1.05 }, { type: 'bottle', at: [46.2, 4.6], y: 1.05 }, { type: 'bottle', at: [44.6, 4.6], y: 1.05 },
    { type: 'lcbackbar', at: [45.5, 6.7] }, { type: 'stool', at: [43.4, 10.4] }, { type: 'stool', at: [44.3, 10.4] }, { type: 'stool', at: [46.8, 10.4] }, { type: 'stool', at: [47.7, 10.4] }, { type: 'stool', at: [43.4, 3.6] }, { type: 'stool', at: [44.5, 3.6] }, { type: 'stool', at: [45.6, 3.6] }, { type: 'stool', at: [46.7, 3.6] }, { type: 'stool', at: [47.7, 3.6] }, { type: 'lctap', at: [48.6, 7.6], y: 1.05, r: 1 }, { type: 'lctap', at: [45.4, 4.9], y: 1.05 },
    { type: 'lcpillar', at: [41, 5], h: 5.4 }, { type: 'lcpillar', at: [50, 12.6], h: 5.4 }, { type: 'lcring', at: [41, 14.4], y: 5.9, w: 9.6, d: 4 }, { type: 'lcdrape', at: [57.97, 6.5], r: 3, y: 0, w: 9.6, h: 5.3 }, { type: 'pooltable', at: [36.6, 3.6], r: 1 }, { type: 'jukebox', at: [38.8, 0.4], r: 0 }, { type: 'arcade', at: [33.5, 13.2], r: 1 }, { type: 'vending', at: [57.5, 16.8], r: 3 },
    { type: 'table', at: [38, 8.6] }, { type: 'table', at: [50.4, 16.2], r: 1 }, { type: 'table', at: [53.6, 13.4] }, { type: 'lcbooth', at: [51.6, 8.8], r: 1 }, { type: 'lcbooth', at: [33.6, 3], r: 1 }, { type: 'lcbooth', at: [33.5, 15.3], r: 1 }, { type: 'lcbooth', at: [54.6, 0.6], r: 0 }, { type: 'lcbooth', at: [47, 0.6], r: 0 }, { type: 'lcwoofer', at: [41, 14.4], r: 1 },
    { type: 'disco', at: [41, 14.4], y: 5 }, { type: 'piano', at: [56.8, 5], r: 3 }, { type: 'speaker', at: [56.8, 9.8], r: 3 }, { type: 'speaker', at: [56.8, 2.6], r: 3 }, { type: 'propane', at: [52, 0.6] },
    { type: 'lowwall', at: [44, 18.4], w: 1.5, t: 'darkwood' }, { type: 'lowwall', at: [50, 18.4], w: 1.5, t: 'darkwood' }, { type: 'lowwall', at: [57, 18.4], w: 1.3, t: 'darkwood' }, { type: 'table', at: [47, 20.8] }, { type: 'table', at: [52, 21] }, { type: 'lcbooth', at: [40, 22], r: 2 }, { type: 'lcbooth', at: [48, 22], r: 2 }, { type: 'lcbooth', at: [57.4, 20.4], r: 3 }, { type: 'neon', at: [48, 22.4], r: 2, y: 4, w: 2.4, h: 1, t: 'lcvip', c: [1, 0.45, 0.6], lr: 5, tough: true },
    { type: 'neon', at: [42, 0.05], r: 0, y: 2.8, w: 1.8, h: 0.55, t: 'signkitchen', lr: 3, c: [1, 0.7, 0.5], tough: true }, { type: 'neon', at: [34.1, 0.05], r: 0, y: 2.8, w: 1.4, h: 0.56, t: 'signwc', lr: 2.5, c: [0.5, 0.7, 1], tough: true }, { type: 'neon', at: [57.85, 6.4], r: 3, y: 3, w: 3.2, h: 1, t: 'signsalt', c: [1, 0.35, 0.75], lr: 6, tough: true }, { type: 'poster', at: [50.4, 0.02], r: 0, y: 1.5, t: 'poster3' }, { type: 'switch', at: [33.03, 12], r: 1, y: 1.35, secs: ['bar', 'dance', 'stage', 'gallery'] },
    // ---- relief
    { type: 'urinal', at: [31.2, -10.8] }, { type: 'urinal', at: [32.2, -10.8] }, { type: 'urinal', at: [33.2, -10.8] }, { type: 'sink', at: [34.7, -7], r: 3 }, { type: 'sink', at: [34.7, -8.4], r: 3 }, { type: 'mirror', at: [34.97, -7.7], r: 3, y: 1.3, w: 3, h: 1.35 }, { type: 'toilet', at: [31.1, -2.4], r: 1 }, { type: 'toilet', at: [31.1, -4.2], r: 1 }, { type: 'stall', at: [31.6, -3.3], w: 0.9 }, { type: 'stall', at: [31.6, -5.1], w: 0.9 }, { type: 'poster', at: [32, -1.02], r: 2, y: 1.2, w: 2.2, h: 0.9, t: 'graf5' },
    // ---- kitchen, office
    { type: 'counter', at: [42, -6], w: 2 }, { type: 'counter', at: [47.4, -6], w: 1.6 }, { type: 'lchood', at: [43.55, -10.5], r: 0, y: 2.1 }, { type: 'lcpans', at: [42, -6], y: 2.2 }, { type: 'lcpans', at: [47.4, -6], y: 2.2 }, { type: 'stove', at: [43, -10.55] }, { type: 'stove', at: [44.1, -10.55] }, { type: 'fridge', at: [36.5, -8], r: 1 }, { type: 'fridge', at: [36.5, -6.9], r: 1 }, { type: 'microwave', at: [47, -6], y: 1.05 }, { type: 'propane', at: [45.4, -10.5] }, { type: 'propane', at: [51.4, -1.6] }, { type: 'sink', at: [51.7, -4], r: 3 }, { type: 'crate', at: [37, -2] }, { type: 'crate', at: [50.6, -9] }, { type: 'neon', at: [39.5, -10.9], r: 0, y: 2.75, w: 1.4, h: 0.52, t: 'signexit', c: [0.4, 0.7, 1], lr: 4, tough: true }, { type: 'poster', at: [36.02, -3.6], r: 1, y: 1.1, w: 1.1, h: 1.38, t: 'adnuts' },
    { type: 'shelf', at: [51.6, -15], r: 3 }, { type: 'links', at: [46, -15] }, { type: 'links', at: [48.4, -14.4] },
    { type: 'counter', at: [58.6, -6], r: 1, w: 1.6, t: 'darkwood' }, { type: 'camdesk', at: [60, -10.4], r: 0 }, { type: 'safe', at: [62.4, -2], r: 3, loot: ['rockets', 'vest'] }, { type: 'sofa', at: [55, -1.6], r: 2 }, { type: 'cash', at: [58, -9.9] }, { type: 'cash', at: [61.6, -3.6] }, { type: 'poster', at: [53.02, -9.4], r: 1, y: 1, t: 'poster1' }, { type: 'table', at: [55.4, -9.4] }, { type: 'plant', at: [53.6, -1.6] },
    // ---- the roof: the shaker, its two winches, and the view both ways
    { type: 'shaker', at: [15, -13.6], id: 'shaker', drop: 4.5, do: [{ drop: 'gantryX' }] }, { type: 'winch', at: [20.4, -4.4], label: 'RELEASE EAST CABLE', do: [{ count: 'roof' }, { wave: 'roof1' }] }, { type: 'winch', at: [8, -5.4], label: 'RELEASE WEST CABLE', do: [{ count: 'roof' }, { wave: 'roof2' }] },
    { type: 'lctank', at: [6.6, -13.4] }, { type: 'lcwashing', at: [18, -2.4], y: 6, w: 9 }, { type: 'lchvac', at: [22, -9], r: 1 }, { type: 'lchvac', at: [14.4, -6.4] }, { type: 'crate', at: [6, -10.4] }, { type: 'crate', at: [18.6, -10.6] }, { type: 'steamjet', at: [11.6, -9], t: 1 }, { type: 'lowwall', at: [7.4, -15.5], w: 1.8, t: 'brick' }, { type: 'barrel', at: [24.8, -2.4] }, { type: 'sandbags', at: [12, -3.6], r: 1 },
    // ---- the yard
    { type: 'lccontainer', at: [6.4, -29] }, { type: 'lcescape', at: [14, -33.4], r: 0, y: 4.6 }, { type: 'lcescape', at: [37.4, -28.6], r: 3, y: 4.4 }, { type: 'lcwashing', at: [30, -33.7], r: 0, y: 8, w: 8 }, { type: 'bus', at: [30, -29.4] }, { type: 'car', at: [6, -21], t: 'carred' }, { type: 'dumpster', at: [20.6, -33.3] }, { type: 'dumpster', at: [2, -33.3] }, { type: 'barrier', at: [10, -24], r: 1 }, { type: 'barrier', at: [21, -24.6], r: 1 }, { type: 'barrier', at: [3, -27.4], r: 1 }, { type: 'barrier', at: [27, -23] }, { type: 'cratemetal', at: [10.4, -29.6] }, { type: 'crate', at: [11.6, -29.6] }, { type: 'cratemetal', at: [24.8, -28] }, { type: 'crate', at: [36.6, -18] }, { type: 'crate', at: [35.4, -23.6] }, { type: 'cratemetal', at: [-3, -18] }, { type: 'crate', at: [-4.6, -20.6] }, { type: 'sandbags', at: [18.6, -20.4], r: 1 }, { type: 'sandbags', at: [-1.6, -29.6], r: 1 }, { type: 'barrier', at: [34, -30], r: 1 }, { type: 'crate', at: [18, -28.8] },
    { type: 'barrel', at: [0, -20] }, { type: 'barrel', at: [22.4, -31.6] }, { type: 'propane', at: [9, -18] }, { type: 'cratemetal', at: [-9, -27] }, { type: 'crate', at: [-11.6, -32] }, { type: 'sandbags', at: [-6.8, -31], r: 1 }, { type: 'sandbags', at: [-6.8, -23.6], r: 1 }, { type: 'firebarrel', at: [36.8, -32.6] },
    { type: 'streetlamp', at: [-1, -33.6] }, { type: 'streetlamp', at: [28, -33.6] }, { type: 'streetlamp', at: [37.6, -22], r: 3, flick: true }, { type: 'streetlamp', at: [0, -16.4], r: 2 }, { type: 'poster', at: [24, -33.98], r: 0, y: 1, w: 1.4, h: 1.4, t: 'signhazard' }, { type: 'poster', at: [6.6, -33.98], r: 0, y: 1.2, w: 3.2, h: 1.2, t: 'graf2' },
    // ---- cellar and den
    { type: 'barrel', at: [7, -37] }, { type: 'crate', at: [22.6, -38] }, { type: 'crate', at: [22.8, -39.4] }, { type: 'table', at: [10, -41.6] }, { type: 'boiler', at: [21.4, -43], r: 3, h: 3 }, { type: 'shelf', at: [6.4, -40], r: 1 },
    { type: 'column', at: [7.8, -53.5], h: 5 }, { type: 'column', at: [22.2, -53.5], h: 5 }, { type: 'column', at: [7.8, -66.3], h: 5 }, { type: 'column', at: [22.2, -66.3], h: 5 }, { type: 'lowwall', at: [15, -53.02], w: 2 }, { type: 'lowwall', at: [15, -65.82], w: 2 }, { type: 'lowwall', at: [21.24, -59.1], r: 1, w: 1.6 }, { type: 'lowwall', at: [8.76, -59.1], r: 1, w: 1.6 }, { type: 'lowwall', at: [25.4, -61.5], w: 1.2 }, { type: 'lowwall', at: [3.8, -61.5], w: 1.2 }, { type: 'lowwall', at: [26.04, -54.3] }, { type: 'lowwall', at: [3.8, -54.3] }, { type: 'lowwall', at: [26.2, -66.3] }, { type: 'lowwall', at: [3.8, -66.3] },
    { type: 'cratemetal', at: [12, -49.4] }, { type: 'cratemetal', at: [9.4, -53.6] }, { type: 'cratemetal', at: [20.6, -53.6] }, { type: 'cratemetal', at: [18, -49.4] }, { type: 'crate', at: [3.4, -58] }, { type: 'crate', at: [26.6, -58] }, { type: 'cratemetal', at: [8.4, -69.4] }, { type: 'cratemetal', at: [19.4, -69.6] }, { type: 'hopper', at: [11.4, -54.62], y: 5 }, { type: 'hopper', at: [18.6, -54.62], y: 5 }, { type: 'hopper', at: [11.4, -64.06], y: 5 }, { type: 'hopper', at: [18.6, -64.06], y: 5 }, { type: 'barrel', at: [24.6, -69.02] }, { type: 'barrel', at: [5.4, -69.02] },
    { type: 'neon', at: [15, -71.82], r: 0, y: 2.5, w: 1.4, h: 0.56, t: 'signexit', c: [0.4, 1, 0.5], lr: 5, tough: true },
  ],
  pickups: [
    ['shotgun', -17, 11.5], ['shells', -15.4, 12.6], ['bullets', -21, 13],
    ['shells', -5, 13], ['bullets', -11.6, 9.4], ['snack', -11, 20.6],
    ['bullets', 8, 12], ['shells', 21.8, 7.4], ['medkit', 30.8, 2.4], ['shells', 12.4, 14.4], ['medkit', 1, 18.6], ['grenades', 26.4, 11.6], ['shells', 8, 22],
    ['launcher', 1.4, -0.8], ['rockets', 0.6, -0.8],
    ['smg', 11, 32.8], ['drum', 14, 33], ['grenades', 38.6, 25], ['drum', 33.4, 24], ['medkit', 30, 24.6], ['shells', 33.8, 34.2], ['shells', 18.8, 26.4], ['vest', 9, 26.4], ['medkit', 19, 31], ['grenades', 22.4, 32], ['drum', 24.6, 28.4], ['medkit', 22.4, 28], ['shells', 24.4, 30.4],
    ['shells', 34, 1], ['drum', 57, 15.2], ['medkit', 42.4, 1], ['shells', 47.4, 7], ['medkit', 56.8, 21.8], ['drum', 42, 21], ['bullets', 34.8, 16.6], ['shells', 49.6, 21.6], ['snack', 51.4, 3],
    ['medkit', 31.4, -6.6], ['bullets', 34, -10],
    ['shells', 51, -10.2], ['drum', 37, -10], ['medkit', 38, -3.4], ['rockets', 45.4, -13], ['vest', 50.4, -13], ['footlong', 47.2, -16.2], ['drum', 45, -16.4],
    ['keyblue', 60.4, -6], ['shells', 61.6, -5.6], ['drum', 54, -3.4], ['medkit', 61.8, -7.6], ['shells', 41, -14],
    ['shells', 25, -8], ['drum', 11, -14.8], ['medkit', 4.8, -2], ['rockets', 24.6, -18.8],
    ['vest', 2.4, -30.6], ['medkit', 36.8, -26.4], ['shells', 34, -22], ['drum', 27, -31], ['medkit', -11.6, -21.6], ['drum', -10, -24.4], ['rockets', -12, -29], ['shells', 0, -31.6], ['vest', 23.6, -21], ['shells', 8, -31], ['bullets', 17, -33],
    ['medkit', 7.4, -42], ['shells', 11.6, -44.6], ['drum', 18.6, -44.6], ['vest', 23, -41], ['grenades', 8.6, -38],
    ['medkit', 27, -59.9], ['medkit', 3, -59.9], ['shells', 23.8, -49.82], ['drum', 6.2, -49.82], ['rockets', 27.48, -64.38], ['shells', 2.52, -64.38], ['drum', 19.8, -70.3], ['medkit', 15, -69.98], ['rockets', 8.6, -70.3], ['shells', 15, -49.5],
  ],
  npcs: [{ who: 'marge', at: [10, 32.8], face: 0, drop: [13.6, 29.6] }, { who: 'dee', at: [46.5, 8.1], face: 3.14, drop: [42.6, 7.6] }, { who: 'roxie', at: [54.6, 8], face: 1.57 }, { who: 'val', at: [29.4, 28.8], face: 0.6, drop: [28.6, 29.8] }, { who: 'tess', at: [34.4, 5.4], face: -1.57 }],
  lamps: [
    [-18, 3.4, 11.5, 6, [1, 0.75, 0.45], 0.7], [13, 4, 21.6, 9, [1, 0.8, 0.5], 0.9], [28.4, 3.6, 18.6, 6, [0.6, 0.75, 1], 0.8], [34.5, 5, 31, 10, [0.86, 0.9, 1], 1], [27.4, 4, 24, 6, [1, 0.8, 0.55], 1], [36, 5.8, 24.6, 6, [1, 0.75, 0.45], 0.8], [12, 3.4, 30, 7, [1, 0.85, 0.6], 0.7], [23.4, 2.6, 30, 5, [1, 0.5, 0.35], 0.9],
    [45.5, 3.4, 7, 7, [1, 0.7, 0.4], 0.9], [36.6, 3, 3.6, 4.6, [0.9, 1, 0.6], 0.9], [48, 4.4, 20.4, 8, [1, 0.6, 0.35], 0.7], [55, 3.6, 6.4, 6, [1, 0.4, 0.8], 0.9],
    [44, 2.8, -6, 8, [1, 0.9, 0.7], 0.6], [48, 2.4, -14.6, 6, [0.6, 0.85, 1], 1], [58, 2.6, -6, 7, [1, 0.8, 0.5], 0.8], [39.5, 2.2, -13.4, 4, [1, 0.6, 0.4], 0.8], [31, 4, -13.5, 5, [1, 0.6, 0.4], 0.7],
    [21, 6.8, -4, 7, [1, 0.6, 0.4], 0.7], [8, 6.8, -6, 7, [1, 0.6, 0.4], 0.7], [15, 3.6, -31, 8, [1, 0.6, 0.35], 0.8], [31, 3, -21, 8, [1, 0.8, 0.5], 0.9], [6, 4, -25.6, 9, [1, 0.7, 0.4], 0.9], [24, 4, -30.6, 8, [0.6, 0.8, 1], 0.8], [36, 4, -26, 8, [1, 0.6, 0.35], 0.8], [-3, 4, -18.6, 7, [0.6, 0.8, 1], 0.7], [-9, 4, -27, 9, [0.6, 0.8, 1], 0.7],
    [15, 2.8, -41, 8, [0.8, 1, 0.45], 0.9], [15, 2, -59.1, 13, [0.65, 1, 0.35], 1.1], [4.6, 3, -51.9, 10, [0.6, 0.95, 0.4], 0.9], [25.4, 3, -51.9, 10, [0.6, 0.95, 0.4], 0.9], [4.6, 3, -67.9, 10, [0.6, 0.95, 0.4], 0.9], [25.4, 3, -67.9, 10, [0.6, 0.95, 0.4], 0.9],
  ],
  sounds: [
    { at: [15, -8], sound: 'buzz', every: 3.7, vol: 0.35 }, { at: [31, 9.5], sound: 'buzz', every: 4.6, vol: 0.3 }, { at: [-6, 9], sound: 'fire', every: 2.3, vol: 0.35 }, { at: [21.5, 29.7], sound: 'static', every: 2.6, vol: 0.4 },
    { at: [33.5, 14], sound: 'arcade', every: 11, vol: 0.25 }, { at: [31.4, -3], sound: 'flush', every: 17, vol: 0.4 }, { at: [34.6, -7.6], sound: 'water', every: 3.4, vol: 0.3 }, { at: [43.5, -10], sound: 'fire', every: 3.1, vol: 0.3 }, { at: [48, -13], sound: 'water', every: 1.9, vol: 0.45 },
    { at: [11.6, -9], sound: 'steam', every: 6.3, vol: 0.3 }, { at: [21.4, -43], sound: 'steam', every: 5.1, vol: 0.4 }, { at: [15, -59.1], sound: 'squish', every: 4.4, vol: 0.4 },
  ],
  waves: {
    roof1: { foes: [['drone', 18, -14], ['drone', 20, -14], ['drone', 10, -14]], via: ['roofW'], line: 'SOMETHING IS BUZZING. NOT THE GOOD KIND.' },
    roof2: { foes: [['goon', 22, -12], ['goon', 23, -6], ['enforcer', 24, -12]], via: ['roofW'], line: '"GET HIM OFF THE ROOF!"' },
  },
  cameras: [{ name: '9TH STREET', x: -1.4, y: 5.4, z: 1, yaw: -2.0, pitch: -0.35 }, { name: 'THE SALT LICK', x: 57.4, y: 4.8, z: 1, yaw: 2.4, pitch: -0.35 }, { name: 'THE YARD', x: 37, y: 6, z: -33, yaw: 2.2, pitch: -0.35 }, { name: 'THE CELLAR??', x: 31, y: 6, z: -70, yaw: 1.9, pitch: -0.4 }],
  triggers: [
    { on: { zone: [0, 12, 4, 20] }, do: [{ say: 'BIG SHAKER UP THERE. SOMEBODY IS COMPENSATING.' }] },
    { on: { enter: 'wc' }, do: [{ say: 'OCCUPIED! ...NEVER MIND.' }] }, { on: { enter: 'larder' }, do: [{ say: 'COLD CUTS. DO NOT ASK WHO.' }] },
    { on: { kill: 'office' }, do: [{ say: 'BLUE CARD, ON THE DESK. HE LEFT IT FOR ME.' }] },
    { on: { done: 'bar' }, do: [{ talk: [['DEE', 'KITCHEN IS OPEN. ROOF IS PAST THE BLUE DOOR.'], ['YOU', 'WHAT IS ON THE ROOF?'], ['DEE', 'ELEVEN METRES OF SALT ON TWO OLD CABLES, HANDSOME.']] }] },
  ],
  beats: [
    { id: 'alley', kind: 'explore', room: 'alley', at: [-15.4, 11.5], objective: 'KICK YOUR WAY OUT OF THE ALLEY', use: [[-13.4, 11.5, 'kick', -14.5, 11.5]], talk: [['DEE', 'YOU THE EXTERMINATOR? SLUGS IN THE BAR. BIG ONES.'], ['YOU', 'HOW BIG?'], ['DEE', 'THEY TIP.']] },
    { id: 'lane', kind: 'skirmish', room: 'lane', at: [-10, 11.5], foes: [['goon', -7.2, 8, 'E'], ['goon', -4.8, 8.4, 'W'], ['goon', -5, 15.4, 'W']], checkpoint: true, objective: 'GET TO THE SALT LICK' },
    { id: 'street', kind: 'arena', room: 'street', at: [3.6, 11.5], objective: 'CLEAR 9TH STREET TO GET INTO THE BAR', shut: 'BARRED. THEY WILL NOT OPEN UP UNTIL 9TH STREET IS CLEAR.', seal: ['bardoor', 'shopdoor'], doors: ['streetN', 'garE', 'stoopE'],
      foes: [['goon', 20, 4], ['goon', 21, 12], ['goon', 28, 13], ['goon', 23.4, 18.9, 'N', { on: 'balcony' }], ['marksman', 30.8, 22, 'N', { post: false }]],
      squads: [[['leech', 'leech', 'leech', 'leech', 'leech'], 'SOMETHING WET IS COMING UP THE GUTTER.'], [['goon', 'goon', 'kegger'], '"DOOR SERVICE!"'], [['goon', 'goon', 'goon', 'kegger', 'leech', 'leech'], '"EVERYBODY OUT! THE BAR IS THAT WAY, HE IS THIS WAY!"']],
      reward: ['medkit', 'shells'], after: 'STREET IS CLEAN. THE SALT LICK IS OPEN.' },
    { id: 'shop', kind: 'explore', room: 'shop', at: [14, 30], checkpoint: true, objective: 'STOCK UP AT THE GUN SHOP, THEN GO TO THE SALT LICK', say: 'GUNS AND BAIT. ONE STOP ROMANCE.' },
    { id: 'bar', kind: 'holdout', manual: true, room: 'bar', at: [41, 9.4], objective: 'RING THE BELL ON THE BAR TO EMPTY THE KITCHEN', during: 'LAST CALL! HOLD THE BAR', secs: 48, seal: ['bardoor', 'wcdoor', 'kitdoor'], doors: ['barE', 'galS', 'galT'], use: [[45.5, 9.4, 'use', 45.5, 10.6]], talk: [['DEE', 'YOU WANT THE DON? THROUGH THE KITCHEN. THE COOKS BOLTED IT WHEN THEY HEARD YOU.'], ['YOU', 'SO HOW DO I GET THEM OUT?'], ['DEE', 'RING THE BELL ON THE BAR. LAST CALL MEANS FREE DRINKS. EVERY SLUG IN THE PLACE COMES RUNNING.']],
      foes: [['goon', 38, 13.4, 'W'], ['goon', 53.6, 15.4]],
      waves: [
        { at: 0, foes: [['goon', 55, 14], ['goon', 44, 20], ['goon', 55, 20], ['leech', 55, 14], ['leech', 55, 15], ['leech', 55, 13]], line: '"LAST CALL? OVER MY DEAD BODY!"' },
        { at: 0.32, foes: [['enforcer', 44, 20], ['goon', 55, 20], ['kegger', 55, 14], ['drone', 55, 13], ['drone', 44, 21], ['leech', 55, 15], ['leech', 55, 16]], line: '"BALCONY! GET ABOVE HIM!"' },
        { at: 0.66, foes: [['enforcer', 55, 14], ['kegger', 44, 20], ['kegger', 55, 20], ['goon', 44, 21], ['goon', 55, 13], ['leech', 55, 15], ['leech', 55, 16], ['leech', 55, 12]], line: '"ONE FOR THE ROAD! ALL OF YOU!"' },
      ],
      reward: ['medkit', 'drum', 'shells'], after: 'BAR IS CLOSED. KITCHEN IS OPEN.', then: [{ unlock: 'kitdoor' }] },
    { id: 'kitchen', kind: 'skirmish', room: 'kitchen', at: [42, -3.4], checkpoint: true, objective: 'FIND THE BLUE CARD', foes: [['goon', 40, -8, 'S'], ['kegger', 49, -8], ['drone', 46, -8], ['goon', 50, -4]], say: 'HEALTH INSPECTOR. YOU FAILED.' },
    { id: 'office', kind: 'skirmish', room: 'office', at: [56.6, -7], foes: [['shellback', 59.8, -4], ['goon', 60, -8.8], ['goon', 57, -2.4]], say: 'SO THIS IS MIDDLE MANAGEMENT.' },
    { id: 'roof', kind: 'task', room: 'roof', at: [23.6, -11.6], objective: 'CUT THE SHAKER LOOSE', need: 2, count: true, checkpoint: true, before: [['key', 60.4, -6], ['back door', 39.5, -10], ['stairs', 38, -13.5]], foes: [['goon', 20, -7, 'S'], ['goon', 9, -10, 'S'], ['marksman', 6, -7, 'E']],
      use: [[20.4, -4.4, 'use', 21.4, -4.4], [8, -5.4, 'use', 9, -5.4]], talk: [['YOU', 'THAT IS A LOT OF SALT.'], ['DEE', 'TWO WINCHES. AND THE DON SLEEPS RIGHT BEHIND THAT YARD.']], then: [{ topple: 'shaker' }, { say: 'TIMBER.' }] },
    { id: 'yard', kind: 'arena', room: 'yard', at: [30, -24], objective: 'CLEAR THE YARD', needs: 'roof', early: 'NOT WITHOUT THAT SALT. BACK UP THE FIRE ESCAPE AND CUT IT LOOSE.', doors: ['yardE', 'yardN', 'dockW', 'yardM'], before: [['fire escape', 25, -18]],
      foes: [['goon', 6, -25, 'E'], ['goon', 0, -27, 'E'], ['enforcer', 24, -31], ['enforcer', 12, -32, 'S'], ['goon', -9, -29, 'E']],
      squads: [[['kegger', 'kegger', 'leech', 'leech', 'leech', 'leech'], '"IT IS RAINING SALT! GET HIM!"'], [['shellback', 'goon', 'goon', 'enforcer'], '"SHIELD UP! MOVE UP!"'], [['drone', 'drone', 'drone', 'enforcer'], '"SEND THE BIRDS!"'], [['shellback', 'enforcer', 'kegger', 'goon', 'goon'], '"PROTECT THE DON!"']],
      reward: ['medkit', 'rockets', 'drum'], after: 'WALL IS GOING.', then: [{ quake: 0.8 }, { blow: 'breach' }] },
    { id: 'cellar', kind: 'explore', room: 'cellar', at: [15, -41], checkpoint: true, objective: 'GO THROUGH THE WALL', say: 'A WINE CELLAR. FOR BRINE.', talk: [['DEE', 'HE HANGS SALT IN THERE TO SCARE THE STAFF.'], ['YOU', 'SHOOT THE HOPPERS. GOT IT.']] },
    { id: 'den', kind: 'boss', room: 'den', at: [15, -50.6], objective: 'EVICT DON ESCARGOT', seal: ['denseal'], boss: ['boss', 15, -67.6, 'S'], doors: ['denN', 'denE', 'denW'],
      adds: [[['goon', 11, -68.7], ['goon', 23.8, -55.9], ['goon', 6.2, -55.9], ['drone', 24.52, -55.9], ['drone', 6.92, -55.9], ['leech', 11.72, -68.7], ['leech', 12.44, -68.7], ['leech', 25.24, -55.9], ['leech', 7.64, -55.9]], [['enforcer', 23.8, -55.18], ['enforcer', 6.2, -55.18], ['shellback', 11, -67.98], ['kegger', 24.52, -55.18], ['kegger', 6.92, -55.18], ['shellback', 11.72, -67.98], ['drone', 25.24, -55.18], ['leech', 12.44, -67.98], ['leech', 11, -67.26]]],
      say: '"YOU TRACK SALT INTO MY HOUSE? NOBODY LEAVES."', after: "BAR'S CLOSED, DON.", then: [{ unlock: 'exitdoor' }] },
    { id: 'out', kind: 'exit', room: 'wayout', at: [15, -73.82], objective: 'HIT THE EXIT BUTTON', button: [15, -76.65, 'N'] },
  ],
});
