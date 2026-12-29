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

This is for maps built with the kit. The shipped levels (E1M1 to E1M4) are written by hand in `js/level.js` and `js/e1m*.js`. Edit those in place; only the rules that can be read from a built level apply to them, and the spec lists where they already fail.

## 1. Idea before geometry

Write these five answers at the top of the map file, then design to them. If the first answer is weak, keep thinking; rules cannot rescue a map with nothing to tell a friend about.

1. The one thing a player will tell a friend about.
2. What the player can do in each room that they could not in the room before.
3. For each fight: the best spot, and what makes the player leave it.
4. For each secret: what gives it away.
5. The place, and why the slugs are in it. The jokes come from the place and belong in quiet moments.

Choose a size. Build and play a `section` before going on to a full level. Then write the beats as one line each and check the shape (tension, breather, bigger tension) before drawing any room. Vary the fights: an arena, a holdout and a boss ask different things of the player.

## 2. Write the map as data

Copy the nearer example: `maps/carwash.js` (small and plain) or `maps/boilerworks.js` (nearly every feature). A map is one object passed to `MapKit.register`. Its beats decide all pacing; do not put timing or spawn code anywhere else. If the kit lacks something, add it to `js/mapkit.js` as data and to `docs/MAP-FORMAT.md`, not as a special case in the map.

Things that have gone wrong before:

- **Rooms that share an edge are open to each other along it.** For a doorway, leave a 1 m gap and put a link in it.
- **A fight must shut every way onward** (F5). List each shutter or door in the beat's `seal`; a shutter does not close just by being there. A bot once took a key in the middle of a holdout and walked out.
- A `marksman` can be placed in a beat's `foes` or sent in a wave, squad or boss's `adds`. A sent one steps out of the closet and then hunts, so place him in `foes` when you want him on a particular perch.
- **A step is at most 0.55 m.** Use `stairs` or a `slope`, or keep hand-made steps to 0.5.
- **Enemies cannot ride lifts.** Do not put anything a fight needs up one.
- **Every wave needs a `line`**, and every secret a `tell`.
- Enemies need clear floor: not inside a table. A poster needs its texture `t`. An exit button's side is the wall it is on. Names over 18 characters run off the screen.

## Sound is part of the map

A level's assets and its own sound sources are map work, not someone else's job. For each room, ask what you would hear standing in it (a dryer drum, a dripping pipe, a jukebox through a wall) and whether that sound can point the player somewhere or give a secret away. The kit cannot place a sound source yet, so add it to `js/mapkit.js` as data when a map needs one. Rain stays under everything (`docs/SPEC-SOUND.md`): leave `rain` unset unless the place calls for less, and listen to it with gunfire.

## 3. Load it

The game page does not load maps. Serve the repository (`slug-city` in `.claude/launch.json`), open the game, and run this in the page:

```js
for (const f of ['tools/dbg.js', 'tools/playtest.js', 'tools/mapcheck.js', 'js/mapkit.js', 'maps/boilerworks.js']) {
  const s = document.createElement('script'); s.textContent = await (await fetch(f, { cache: 'no-store' })).text(); document.body.append(s);
}
window.i = LEVELS.findIndex((l) => l.id === 'X2'); // your map's file and id
```

Reload the page before loading an edited map or tool. `register` throws with a list if the map itself is faulty.

## 4. Check it

```js
MapCheck.check(i).rules.filter((r) => !r.ok); // empty when every rule passes
MapCheck.curve(i);                            // pacing, beat by beat
MapCheck.plan(i);                             // the map from above; MapCheck.planOff() closes it
```

On the plan, red floor sees much of its fight, blue is cover, orange is a toy, purple is where an arena's squads come in (holdout and boss doors are not marked), and a yellow outline is a secret. Look for red with no blue near it, and for fights that all read the same.

Fix failures by changing the map. If a rule is wrong, change `docs/SPEC-MAPS.md` and the check openly and say why; never bend a check to get a pass. A passing map can still be dull.

## 5. Play it with bots

```js
PT.routes[i] = MapKit.route(LEVELS[i].spec);
PT.batch([[i, 0, 0.5], [i, 1, 0.5], [i, 2, 0.5], [i, 0, 0.5], [i, 1, 0.5], [i, 2, 0.5]]); // [level, difficulty 0-2, skill 0-1]
```

```js
await PT.wait(25); // again, until it says FINISHED; every result so far is in PT.res
```

- Compare with the outcome table in the spec, which is for skill 0.5. Then add a low-skill and a high-skill run to see who it is too hard or too easy for.
- Every run should say `win`. `TIMEOUT`, `BLOCKED` or `NO PATH` later in the map may be a soft-lock; treat it as one until shown otherwise.
- `BLOCKED` in a closet (a room ending `_room`) can be the bot catching on the doorway's corner. The player can open that door from inside, so check by hand before changing the map.
- `play` with no such note usually means the bot reached the exit and missed the button.
- `under fire` and `lulls` show whether the pressure rose and fell. The places listed after `deaths` show whether one fight does all the killing.
- Runs are not seeded, so they differ each time. Do several before and after a change, and do not read much into one.

## 6. Look at it

```js
T.level(i); T.quiet(); HUD.card.t = 0; T.sheet([[2, 6, -Math.PI / 2], [21, 6, -Math.PI / 2]], 2); // [x, z, yaw]: 0 north, -PI/2 east, PI south, PI/2 west
```

`HUD.card.t = 0` takes the title card off the picture. Take one view from each room's entrance, then a screenshot. Ask: can I see where to go, where to hide and what to shoot? Is it worth looking at? Is anything floating, buried or cut off? `T.off()` removes the sheet.

## 7. Judge and report

Give two verdicts, each citing moments from the runs and pictures:

- **Engagement:** tension and release, variety, decisions, surprise, dull stretches.
- **Balance:** was each death explained and avoidable, and does one spot or weapon make the rest pointless?

Change one thing at a time and compare before and after. `docs/SUPERVISOR.md` describes tapes and a rubric for a closer reading; its `score` and `versus` commands cost money, so ask first. Say what bots cannot tell you: a person has to play it.

## 8. Ship

Only when asked: add `js/mapkit.js` and then the map to `index.html`, after `js/e1m4.js` and before `js/main.js`. `npm run package` includes whatever `index.html` loads.

## Content

Softcore-tier adult shooter in the line of Duke Nukem 3D: suggestive, not explicit, everyone adult. Original places, characters and jokes only.
