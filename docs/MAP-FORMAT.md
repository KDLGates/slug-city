# Map format

A map is one object passed to `MapKit.register(spec)`. The kit (`js/mapkit.js`) validates it and builds it into a level;
it throws with the list of faults if the spec is wrong. What a good map does is in [SPEC-MAPS.md](SPEC-MAPS.md).
Worked maps: `maps/carwash.js` (small) and `maps/boilerworks.js` (every feature).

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
for a place: `water`, `steam`, `gas`, `buzz`, `static`, `ring`, `ding`, `fire`, `arcade`, `flush`. Give each a
reason to be there, keep it quieter than a gun, and use one as the tell for a secret where it fits.

## Ground

| Key | Entry | Notes |
|---|---|---|
| `rooms` | `{ id, style, rect \| poly, f, c, in, hazard, push, slope, secret, tell }` | `f` floor height; `c` ceiling height (default: floor plus the style's). `in` nests a platform or pit in another room. A `secret` needs a `tell`: what gives it away |
| `links` | `{ id, rect, type, f, h, key, msg, auto, from, latch, push, scripted, tex }` | fills a doorway |
| `stairs` | `{ id, rect, from, to, dir, style, c }` | treads of 0.5 m or less, climbing toward `dir` |
| `lifts` | `{ id, rect, from, to, speed, style, c }` | the player rides it; enemies cannot |
| `closets` | `{ id, room, side, at }` | a staff door and a small room behind it, where reserves come from. `at` is metres along that wall from its west or north end |

**Styles:** `lot street lounge tile shed office back factory nest`.
**Hazard floors:** `conveyor` (needs `push: [vx, vz]`), `grinder`, `hot`, `water`.
**Slope:** `{ dir, rise }`, climbing from `f` toward `dir`.

| Link type | What it is |
|---|---|
| `open` | a gap |
| `window` | shoot through or vault; set `f` to the sill height (about 1.1) |
| `swing`, `metal` | ordinary doors |
| `locked` | with `key` (`'blue'`…) opens to the key; without, only a script opens it (`msg` says why) |
| `staff` | only script and enemies use it |
| `hidden` | a shelf that is a door |
| `seal` | a shutter the story lowers and raises |
| `break`, `bigbreak` | a cracked wall an explosion opens |

## Contents

| Key | Entry |
|---|---|
| `props` | `{ type, at: [x, z], r, do: [actions], label, y, … }` (`do` runs when a button, switch or valve is used) |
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
`unlock`, `blow`, `lift`, `checkpoint`, `reward` (pickup list), `quake`, `stinger`, `count` (a task beat), `hold` (start a holdout).

## Beats

The map's script, in order. One place decides pacing, and it is this list.

Every beat: `{ id, kind, room, at }` plus any of `objective, say, talk, checkpoint, seal, foes, ambush, reward, after, then`.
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

The game page does not load maps. In the browser console of a running game, load `tools/dbg.js`, `tools/playtest.js`,
`tools/mapcheck.js`, `js/mapkit.js` and the map, then:

| Call | Gives |
|---|---|
| `MapKit.validate(spec)` | authoring faults |
| `MapCheck.check(i)` | every rule, passed or failed, with where |
| `MapCheck.plan(i)` | a plan view with cover, sightlines and fights drawn over it (`MapCheck.planOff()` closes it) |
| `MapCheck.curve(i)` | the pacing table, beat by beat |
| `PT.routes[i] = MapKit.route(LEVELS[i].spec); PT.batch([[i, difficulty, skill]])` | bot playthroughs (`PT.res`) |
| `T.level(i); T.start(); T.sheet([[x, z, yaw], …], cols)` | screenshots to look at |
