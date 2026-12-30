# Map format

A map is one object passed to `MapKit.register(spec)`. The kit (`js/mapkit.js`) validates it and builds it into a level;
it throws with the list of faults if the spec is wrong. What a good map does is in [SPEC-MAPS.md](SPEC-MAPS.md).
Worked maps: `maps/carwash.js` (small), `maps/boilerworks.js` (most features) and the four levels the game ships.

Coordinates are metres, +x east, +z south. A rect is `[x0, z0, x1, z1]`. Facings are `'N' 'S' 'E' 'W'`.
Rooms that share an edge are open to each other along it. For a doorway, leave a 1 m gap between them and put a link in it.

## Head

`id`, `name`, `size: 'section'` (a test piece, held to the section's size rules), `par`, `loud` (rect where the action is),
`music` (the map's default track, see below), `kit` (what the player starts with), `won`, `start: [x, z, facing]`, and optionally `marks`, `rain`, `keyObj`
(`{ keyColour: beatId }`), `quips`, `looks`.

## Music

`music` is required: the track the map starts on and keeps. 0 Brine and Punishment, 1 Sodium Nights, 2 Slow Death Blues,
3 Surf, Turf and Regret, 4 Meat Is Murder. A boss fight plays Sodium Nights and then returns to the map's track.

Every map also needs at least one jukebox the player can reach: a prop, `{ type: 'jukebox', at: [x, z], r }`, where `r`
is the wall behind it (0 north, 1 west, 2 south, 3 east). Using it moves to the next track, and that choice holds until
the next map. Where a jukebox does not suit the place, hide it somewhere that does: a break room, a manager's office, a
secret. The kit rejects a map without `music` or a jukebox.

## Sound

`sounds` places the room's own noises: `{ at: [x, z], sound, every, vol? }`. `sound` is a name from `SFX` in `js/audio.js`,
`every` the seconds between plays, `vol` how loud at the spot (0.6 if unset). It fades and pans with distance. Good ones
for a place: `water`, `steam`, `gas`, `buzz`, `static`, `ring`, `ding`, `fire`, `arcade`, `flush`, `wave`, `gull`, `horn`, `tumble`. Give each a
reason to be there, keep it quieter than a gun, and use one as the tell for a secret where it fits.

## Ground

| Key | Entry | Notes |
|---|---|---|
| `rooms` | `{ id, style, rect \| poly, f, c, in, hazard, push, slope, secret, tell }` | `f` floor height; `c` ceiling height (default: floor plus the style's). `in` nests a platform or pit in another room. A `secret` needs a `tell`: what gives it away |
| `links` | `{ id, rect, type, f, h, key, msg, auto, from, latch, push, scripted, tex }` | fills a doorway |
| `stairs` | `{ id, rect, from, to, dir, style, c }` | treads of 0.5 m or less, climbing toward `dir` |
| `lifts` | `{ id, rect, from, to, speed, style, c }` | the player rides it; enemies cannot |
| `closets` | `{ id, room, side, at, skin, style }` | a staff door and a small room behind it, where reserves come from. `at` is metres along that wall from its west or north end |
| `landings` | `{ id, at: [x, z, y], machine, small }` | a spot in the open where reserves turn up (with `y`, on a deck), usable wherever a closet id is: a gangplank, a rail they climb. With `machine: <prop id>` they fall out of that washer or dryer in front of you (arenas only; the prop needs `exit: true` or type `bigdryer`; `small` ones hold only leeches and drones) |
| `decks` | `{ id, rect, y, thick, t, edge, under, rail, railT, railH, legs }` | a floor above the floor: walk on it and under it. `y` is its top. Leave 2.05 m under it and 1.9 m above. `rail: 'NES'` names the sides with a rail, which opens by itself where steps, stairs, another deck or a room's floor meets it. `railT` makes the rail a solid panel, which is cover. `legs: true` or a texture |
| `steps` | `{ id, rect, from, to, dir, t, edge }` | a free-standing flight onto a deck. Treads of 0.5 m or more; leave a metre of clear floor at the foot |

Dirt suits the floor's texture; `grime: 'street' | 'bar' | 'wet' | 'shop'` picks another, `grime: false` none. A map's own textures and props
live in `js/art/<map>.js`; a prop there sets `p.shelter = true` if it is cover and `p.toy = true` if it is a toy, so the checks count it.

Walls get trim from what they are made of: skirting, cornice, door frames, and in tall sheds and factories beams and pipes. Facades get sills,
lintels, air conditioners and window boxes. `trim: { ... }` on a room adds to that or overrides it, `trim: false` has none: `skirt`, `rail`,
`cornice`, `ledge` are `{ t, h, d, y }` (a strip of texture `t`, `h` tall, standing `d` out), `posts` `{ t, w, d, every, h }`, `pipes`
`[{ t, y, r }]` (a negative `y` counts down from the ceiling), `frame` `{ t, w, d }`, `beams` `{ t, w, h, every, dir: 'EW' | 'NS' }`, `sills`
`{ t }`. It is only to look at and stops nothing, so keep it under 0.2 m deep where people walk.

Any sector field (`ft`, `ct`, `wt`, `loT`, `light`, `c`…) set on a room or lift overrides its style; links take `ft`, `ct`, `wt`, `light` and
`skin` (the door's texture). `ct: null` is open sky, and `c` is then how high the walls stand. A room given both `poly` and `rect` has the poly's
outline, and closets measure from the rect. Lifts also take `poly`, `in` and `delay` (seconds before moving).

`high: { W: 6, S: [4, 'stucco'] }` builds up one side of an outdoor room (its height, then a texture if it differs). Everything is drawn, so a
low wall with a building behind it shows that building's back in empty space (rule L5): build that side up, and keep it low where the view is
sky or sea. `outside: true` marks a room or link meant to be seen from outside, such as a boat.

**A room in parts:** `of: roomId` on a room or lift makes it part of that room. Entering any part counts once, and a fight there covers them all.
**Belts:** `load: true` on a `conveyor` sends meat along it, as far as its `grinder`.

**Styles:** `lot street lounge tile shed office back factory roof cold kitchen nest`.
**Hazard floors:** `conveyor` (needs `push: [vx, vz]`), `grinder`, `hot`, `water`.
**Slope:** `{ dir, rise }`, climbing from `f` toward `dir`.

| Link type | What it is |
|---|---|
| `open` | a gap |
| `window` | shoot through or vault; set `f` to the sill height (about 1.1) |
| `barred` | a window with bars fitted: see and shoot through, never climb |
| `swing`, `metal` | ordinary doors |
| `locked` | with `key` (`'blue'`…) opens to the key; without, only a script opens it (`msg` says why) |
| `staff` | only script and enemies use it |
| `hidden` | a shelf that is a door |
| `seal` | a shutter the story lowers and raises |
| `break`, `bigbreak` | a cracked wall the player's explosives open. With `scripted: true` only the story opens it, and it looks like the wall around it: cracks are a promise to the player |

## Contents

| Key | Entry |
|---|---|
| `props` | `{ type, at: [x, z], r, id, do: [actions], label, y, float, … }`. `do` runs when a button, switch, valve, winch or helm is used; `id` lets `topple` and `swap` find it; `float: true` rides the lift it stands on |
| `pickups` | `[type, x, z, y?]` |
| `lamps` | `[x, y, z, radius, [r, g, b], strength]` |
| `npcs` | `{ who, at, face, drop }` |
| `cameras` | `{ name, x, y, z, yaw, pitch }` |

An enemy is `[type, x, z, facing, options]`.

## Encounters

`waves: { name: { foes, via: [closet ids], line } }`. A wave is sent once. Every wave has a `line`: it is the warning.
Reserves walk out of their closet before doing anything else, so any enemy type can be sent, a `marksman` included.

`triggers: [{ on, do: [actions] }]`, where `on` is one of `{ zone: rect }`, `{ enter: roomId }`, `{ kill: beatId or wave }`,
`{ key: colour }`, `{ done: beatId }`.

**Actions**, one key each: `say`, `talk` (`[[speaker, line], …]`), `objective` (beat id), `wave`, `wake`, `open`, `close`,
`unlock`, `blow`, `lift`, `checkpoint`, `reward` (pickup list), `quake`, `stinger`, `count` (a task beat), `hold` (start a holdout),
`topple` (prop id: whatever that prop does when it goes), `drop` (deck id: it comes down with its rails and legs), `swap` (`{ id, t, lamp }`, another picture on a sign), `flag` (raises
`G.flags[name]`, which props can watch), `warp` (`{ from: [x, z], to: [x, z] }`, moves the player by that much without a cut, for two copies of
the same place). `lift` takes one id or a list. Floors in a list belong to what works them: the player cannot send one back from on top.

**Set-piece props:** `shaker` (topples), `duckhead ducktail duckwing spout`, `lighthouse` and `buoy` (slide by while the `sail` flag is up), `helm`,
`winch`, `stuffer` and `casing` (fills over `secs` once its `flag` is up; `topple` bursts it), `bigdog` (`topple` lays it out to the south and runs
its `do`; `dawn: true` brings the morning), `polesign` (a lit sign where walls are low).

## Beats

The map's script, in order. One place decides pacing, and it is this list.

Every beat: `{ id, kind, room, at }` plus any of `objective, during, say, talk, checkpoint, seal, shut, foes, ambush, reward, after, then, needs, early, either`.
Fights, tasks and the exit wait for every earlier fight and task. `needs: <beat>` asks the same of any other beat, or of a prop; `early`
is what is said meanwhile. Beats sharing an `either` go in any order. `shut` is what a sealed door says, `during` the objective once a holdout runs.
On a deck: `at` and `before` take its height as one more number, `use` as a sixth, and a foe takes `{ on: <deck id> }` as its fifth entry.
A trigger's `done` may be a list (all of them), and `not` a beat that must still be open.
`at` is where the bot heads. `seal` lists shutters or doors shut while the fight runs; they go back when it ends.
`before: [[label, x, z]]` are points the bot visits first; `use: [[x, z, 'use' | 'kick', standX, standZ]]` things it works there.

| Kind | Also needs | Ends when |
|---|---|---|
| `explore` | | entered |
| `skirmish` | `foes` | they are dead |
| `task` | `need`, `count: true` | `count` has run `need` times |
| `arena` | `doors` (closets), `squads: [[[types], line], …]` | the last squad falls |
| `holdout` | `secs`, `doors`, `waves: [{ at: 0..1, foes, line }]`; `manual: true` if a `hold` action starts it | the time is up |
| `boss` | `boss: [type, x, z, facing]` (`boss` or `richard`), `adds: [foes, foes]`, `doors` | the boss dies. One a map |
| `exit` | `button: [x, z, wall]` | the button is used |

## Working on a map

`node eval/map.js <map file>` checks and plays a map with no browser. The page loads the maps listed in `index.html`. To try another there,
in the browser console of a running game load `tools/dbg.js`, `tools/playtest.js`,
`tools/mapcheck.js` and the map, then:

| Call | Gives |
|---|---|
| `MapKit.validate(spec)` | authoring faults |
| `MapCheck.check(i)` | every rule, passed or failed, with where |
| `MapCheck.plan(i)` | a plan view with cover, sightlines and fights drawn over it (`MapCheck.planOff()` closes it) |
| `MapCheck.curve(i)` | the pacing table, beat by beat |
| `PT.batch([[i, difficulty, skill]])` | bot playthroughs (`PT.res`) |
| `T.level(i); T.start(); T.sheet([[x, z, yaw], …], cols)` | screenshots to look at |
