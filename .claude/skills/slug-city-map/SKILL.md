---
name: slug-city-map
description: Design, build, test and tune maps for Slug City (this repository's FPS). Use whenever the user wants a new level, section, arena, holdout, boss fight, room, encounter or secret, wants an existing map to be more fun, harder, easier or better paced, or reports that a part of a level is dull, unfair, confusing or gets players stuck.
---

# Designing a Slug City map

The aim is exceptional fun and engagement. This file is the order of work. The facts live elsewhere, so read them first:

| File | For |
|---|---|
| `docs/SPEC-MAPS.md` | what a good map does: every rule, its limits and its number (F5, G4…) |
| `docs/MAP-FORMAT.md` | how to write one: every room, link, action and beat the kit knows |
| `docs/DESIGN.md` | tone, and difficulty by design |

The shipped levels (E1M1 to E1M4) are kit maps in `maps/` and pass every rule. Edit them there, and keep them passing.

## The kind of game this is

A boomer shooter, with influence from Duke Nukem 3D. That settles many arguments about a map:

- **A real place first, an arena second.** A bar has a cellar, a back office, a lavatory and a roof. A stranger should name the place from one screenshot, and every room should have a job in it that is not "fight here".
- **Up, down and round.** Roofs, ledges, balconies, cellars, vents. The player is fast, jumps and climbs, and will try every wall they can reach, so what looks climbable goes somewhere worth going.
- **The place answers back.** Things break, spill, flush, play, talk and explode. At least one thing to poke in each room, and a joke where it is quiet.
- **Move to live.** Fights reward pushing, circling and changing height over sitting behind one crate. Mix enemies so that each wants a different answer.
- **Secrets are the second game.** Hidden behind something odd about the place, with a view or a joke as well as the loot.
- **Set pieces change the building.** A wall comes down, a floor drops, a tower falls, and the way on is through the damage.

## 1. Idea before geometry

Write these five answers at the top of the map file, then design to them. If the first answer is weak, keep thinking; rules cannot rescue a map with nothing to tell a friend about.

1. The one thing a player will tell a friend about.
2. What the player can do in each room that they could not in the room before.
3. For each fight: the best spot, and what makes the player leave it.
4. For each secret: what gives it away.
5. The place, and why the slugs are in it. The jokes come from the place and belong in quiet moments.

Choose a size. Build and play a `section` before going on to a full level. Then write the beats as one line each and check the shape (tension, breather, bigger tension) before drawing any room. Vary the fights: an arena, a holdout and a boss ask different things of the player.

## 2. Shape the place before writing rooms

Left alone, a map comes out as boxes in a row with a door between each. Decide these on a sketch of coordinates first:

- **A route that turns** (G6): an L, a U or a loop around something, with at least one stretch where the player looks down on, or across at, somewhere they have been or are going.
- **A landmark** that names the place, seen from three or more beats and reached at the end. From one screenshot a stranger should be able to say where this is.
- **No two rooms alike:** vary size, outline (use `poly`), ceiling, floor height and light. Outdoors, indoors, tight, tall.
- **A real second level** in at least one fight that the player can get to, fight from, and be chased off. `decks` are floors with room to walk underneath, with `steps`, and enemies use both storeys. Use them for balconies, catwalks, mezzanines and bridges, and let the upper floor lead somewhere.
- **Open sky where the place is open.** A lot, a pier or a field walled in by tall brick reads as a courtyard. Low walls, fences, a far skyline. But a low wall shows whatever is behind it: build up the sides that have a building behind (`high`), and stand on every roof and look all the way round.
- **The landmark is seen before it matters.** In trials the set piece was often hidden until the last beat.
- **Light to read by.** Dark is mood; black is a fault. Put a lamp where the next way is and where enemies come from.

## 3. Write the map as data

Copy the nearer example: `maps/carwash.js` (small and plain), `maps/boilerworks.js` (nearly every feature), or a shipped level: `maps/snugharbor.js` for open sky, water and a set piece that moves the player, `maps/bigrichards.js` for a boss. A map is one object passed to `MapKit.register`. Its beats decide all pacing; do not put timing or spawn code anywhere else. If the kit lacks something, add it to `js/mapkit.js` as data and to `docs/MAP-FORMAT.md`, not as a special case in the map.

Things that have gone wrong when a person played, after every rule and bot had passed:

- **The best scene could be walked round.** The bar in E1M1 was skippable over a roof. A scene the level is named for is a beat with a fight or task in it, and nothing leads past it (K2).
- **Doors that would not say why.** A door that is shut says what opens it (`shut`, `early`), in words that match the objective on screen.
- **An order nobody needed.** If two jobs do not depend on each other, give them the same `either` and let the player choose.
- **The wrong wall texture.** Cracks mean "blow me up". Use them on breakable walls only.
- **Fittings in mid air.** Taps, switches and signs hang on a wall (L6).
- **Doors dressed as machines, and machines dressed as doors.** If a thing looks like a dryer, make it one: `landings` with a `machine` let enemies fall out of it.
- **Rooms that lost their dressing.** Dirt and trim come from the floor and wall textures. Your own textures need `grime` and `trim` set by hand.
- **A character moved into the furniture.** People keep their own room and their own business; they do not point the way.

Things that have gone wrong before that:

- **Rooms that share an edge are open to each other along it.** For a doorway, leave a 1 m gap and put a link in it.
- **A fight must shut every way onward** (F5). List each shutter or door in the beat's `seal`; a shutter does not close just by being there. A bot once took a key in the middle of a holdout and walked out.
- A `marksman` can be placed in a beat's `foes` or sent in a wave, squad or boss's `adds`. A sent one steps out of the closet and then hunts, so place him in `foes` when you want him on a particular perch.
- **A step is at most 0.55 m.** Use `stairs` or a `slope`, or keep hand-made steps to 0.5.
- **Enemies cannot ride lifts.** Do not put anything a fight needs up one.
- **Every wave needs a `line`**, and every secret a `tell`.
- **The set piece needs a machine of its own.** The best parts of the shipped levels are props with a moving part (a shaker that topples, a duck that floats up, a boat that leaves, a skin that bursts), worked by an action the player takes. Build that prop first, look at it in the browser, then design the level round it.
- **Nothing the player presses may undo the set piece.** Pressing Use in a pool once sent the water back down. Floors that move together are now fixed for you; check anything new by pressing Use everywhere near it.
- **A landmark in the open must be tall and lit from inside.** Give its texture an alpha of 128, or the dark hides it past 30 m.
- **Do not let the next room see the boss through an open doorway.** A bot killed Big Richard from the kitchen before the fight began.
- **Cover that breaks still counts, but only some props count as cover.** `node eval/map.js` names the fight that lacks it.
- Enemies need clear floor: not inside a table. A poster needs its texture `t`. An exit button's side is the wall it is on. Names over 18 characters run off the screen.

## Sound is part of the map

A level's assets and its own sound sources are map work, not someone else's job. For each room, ask what you would hear standing in it (a dryer drum, a dripping pipe, a jukebox through a wall) and whether that sound can point the player somewhere or give a secret away. Place them with `sounds` in the map (`docs/MAP-FORMAT.md`, Sound). Every map also needs a default `music` track and a jukebox the player can reach, hidden where it would not belong. Rain stays under everything (`docs/SPEC-SOUND.md`): leave `rain` unset unless the place calls for less, and listen to it with gunfire.

## 4. Check and play it

Needs Node only. One command runs the static rules, four bots at several seeds, a table for each beat and a picture:

```sh
node eval/map.js maps/mine.js            # or a level id: X2, E1M1
node eval/map.js maps/mine.js --views    # also what the player sees at each beat (needs Playwright)
node eval/map.js maps/mine.js --diff 0   # Pinch of Salt; --diff 2 Hypertension
```

`register` throws with a list if the map itself is faulty. Run it after every change that you mean to keep.

- **Fix every static failure first.** These are what catch layout faults: in planted tests they caught stripped cover, unsealed fights, silent waves, missing supplies, one-kind enemy lists and empty quiet rooms, while the bots' results barely moved. A bot winning is not evidence that the layout is good.
- **Never bend a check to get a pass.** Do not edit `tools/mapcheck.js` while designing a map. If a rule looks wrong, say so in your report and let the owner decide.
- **A run that does not win** may be a soft-lock or the bot's fault. The line says where it stopped and what was awake. Check by hand before changing the map, and treat one stall in many seeds as a question.

- **Read what the nosy bot found.** Rookie, regular and veteran keep to your plan. Nosy climbs and presses whatever it can reach, in any order. If it alone gets stuck or skips a scene, that is a fault in the map until shown otherwise. Read its list of what shut doors said as if you had never seen the level.
- **Run at least 8 seeds after any change to a set piece.** A boss that enters through a blown wall once stayed behind it in 11 runs of 24 and passed every static rule.

## 5. Read the numbers

Compare with the outcome table in the spec, which is for the regular bot. The veteran and rookie show who the map is too easy or too hard for.

- **Length.** Bots know the way, so a person takes longer. A level under 4 minutes for the bot is still short: add a beat or a second job to a room, not more hit points.
- **Close calls and damage.** A level where the regular bot averages under one close call never frightens anyone. Press from two sides, take the easy spot away mid-fight (a shutter, a lob, a floor that turns on), and place the healing where it has to be run for.
- **Beat table.** Damage should climb and fall from beat to beat. A long `lull` inside a fight means the next squad is late. A quiet beat far longer than the others is a walk with nothing in it. All the deaths in one beat means one spike.

## 6. Read the picture

`eval/runs/map/<id>.png` is the map from above. Red floor is seen from much of its fight, blue is solid cover, cyan is where bots fired from, X is a death, STUCK where a run gave up.

- Red with no blue near it is a shooting gallery.
- Cyan in one blob means one spot answers the fight. Give a reason to leave it, and another spot worth reaching.
- Xs piled at a doorway mean the player is hit before they can read the room.
- Rectangles strung in a line with one door each make a corridor, however they are dressed. Loop back, look down on where you have been or are going, and stack heights.

## 7. Look at it

Open the `--views` sheet. For each beat ask: can I see where to go, where to hide and what to shoot? Is there one thing here worth looking at that no other room has? Is anything floating, buried, cut off or filling the screen? Could you name the place, and is there detail at three distances: outline, furniture, and small things on the walls and floor? A view that is a blank wall or an enemy's back at arm's length is a fault to fix.

## 8. Judge and report

Give two verdicts, each citing numbers, beats and pictures:

- **Engagement:** tension and release, variety, decisions, surprise, dull stretches.
- **Balance:** was each death explained and avoidable, and does one spot or weapon make the rest pointless?

Change one thing at a time and compare before and after with the same seeds. `docs/SUPERVISOR.md` describes tapes and a rubric for a closer reading; its `score` and `versus` commands cost money, so ask first. Say what bots cannot tell you: a person has to play it.

## 9. Ship

Only when asked: add the map to `index.html` after the other `maps/` lines and before `js/hud.js`. Levels play in that order. `npm run package` includes whatever `index.html` loads.

## Content

Softcore-tier adult boomer shooter in the line of Duke Nukem 3D: suggestive, not explicit, everyone adult. Original places, characters and jokes only.
