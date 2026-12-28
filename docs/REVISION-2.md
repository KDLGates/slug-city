# Revision 2: findings, plan and results

## Status: built

This is a record of revision 2, not the current design: see `DESIGN.md`. Changes since include cover that walls and bookshelves no longer leak through, sprint that breaks cover, hinged doors, kickable fences and a desktop build.

All six stages are in, on all four levels. The findings and the plan they led to are kept below as written, so "now" there means before this revision.

| Measure | Before | Now | Target | |
|---|---|---|---|---|
| Reinforcements appearing in view | 36% | 1 of 751 | 0 | met, one straggler 27 m away on the pier |
| Goons motionless | 75% | 31% | under 45% | met |
| Time in sight of an enemy with nobody attacking | 75% (of all fighting) | about 72% | 45 to 60% | missed |
| Enemy types that know where you are without cause | 10 of 13 | 0 of 13 | 0 | met: 2 still found the player, by searching for 15 s or more |
| Longest quiet stretch inside a main fight | not measured | 15.8s | | was 61 s midway through this revision |
| Bot deaths on hard, levels 1 to 4 | 6, 1, 2, 2 | 1, 0.5, 1, 4.5 a run | rising | mostly met: level 4 is now the hardest, level 2 is the easiest |
| Bot deaths on normal | 1 in 11 runs | 1 in 9 runs | | normal may still be too kind |
| Floor on a single height, levels 1 to 4 | 93, 86, 95, 100% | 63, 78, 70, 91% | under 75% | met on 1 and 3 |

"Now" is from 19 bot runs (9 normal, 10 hard) on the final settings. All but one reached the exit; that bot got walled into a corner of the yard, which is now open. The bot measures pace, fairness and bugs. It cannot tell whether a joke lands or a fight is fun, so this still needs people.

### Follow-up: level 2 and stuck spots

The tables above are from before this follow-up. Level 2 was the easiest level; it is now clearly harder than level 1, and more complex: a pressing room loop, two taps that open the great bath, a third large fight in the middle of the building, stepped mounds in the boiler room, and a 30-second holdout at the end.

| Hard, final settings | Level 1 | Level 2 | Level 3 | Level 4 |
|---|---|---|---|---|
| Runs | 5 | 3 | 3 | 3 |
| Bot deaths each run | 0, 2, 0, 0, 2 | 2, 3, 3 | 2, 2, 2 | 3, 3, 3 |
| Average damage taken | 790 | 1,447 | 963 | 1,158 |

- All 14 runs reached the exit. On normal the bot still finishes level 2 without dying.
- Level 2 is longer than level 3 and deals more damage in total, so by that measure level 3 is now the dip.
- Stuck spots: 920 enemy trips across the four levels, none wedged; 4,420 places tried for the player, none a trap. `PT.snags(i, trips)` and `PT.traps(i)` in `tools/playtest.js` repeat this. The slowest way out was 11.6 s, around the level 3 pier; the sea there now has a way out everywhere.
- Dying twice in the same spot now gives some armour and a longer grace period, so a bad doorway cannot turn into a death spiral.
- `docs/SUPERVISOR.md` describes the model that judges whether runs are fun.

### Checkpoints

1. **Everything works.** Bugs 1 to 13 are fixed and their tests pass, except that one spot in 111 round the level 3 sea still has no way out (89, -2.8). This checkpoint also caught four new faults: a crash when a climb was the last step of a path, a crash when drawing a searching enemy, a blocked way to the bar stage, and the player being forced to crouch at the sunrise.
2. **Level 1 feel.** Fights used to fizzle, with gaps of up to 34 s while the last two sulked. Now somebody comes looking. The bar's music hides the street from the bar, so the two fights stay separate. Hard swung between 0 and 8 bot deaths a run while tuning; it is now 0 to 2.
3. **Whole episode.** Damage and toughness now rise by level (`bite` and `tough` in each `LEVELS` entry). Removed since: see `DESIGN.md`, "Difficulty by design".

### What changed

- **Senses** (`js/brain.js`): enemies act on where they think you are. They hear, see, shout, find bodies, search and give up. Crouch up behind one who has not noticed you and F finishes him.
- **Reinforcements:** a reserve walks in through staff doors you are not looking at. More come when a room goes quiet, fewer when you are nearly dead.
- **Squads:** one pins you, one goes round, one gets closer. They dodge grenades, shoot each other by accident, and lose their nerve: they run for help, beg (it is usually a trick) or charge.
- **Barks** give the plan away: "HE IS BEHIND THE DUMPSTER!"
- **Level 1:** a raised terrace outside the sausage shop, a VIP balcony that loops to the stage, six staff rooms, two nest burrows, and a barred office window for sniping.
- **Level 2:** staff doors on the bath and gallery, and a sluice door from the bath to the boilers.
- **Level 3:** the pool court is sunk below the walkways, and the crew comes out of the boat.
- **Level 4:** the foreman's office is now a mezzanine over the packing floor, and the boss's help comes from back rooms.

### Still open

- Level 4 is still mostly one height.
- Enemies who can see you are attacking only about a third of the time. That may be right for fairness; people should judge.
- Friendly fire kills are rare (about one in two runs).

---

# The findings, before the work

Four levels, 19 complete bot runs (11 normal, 8 hard), about two hours of game time, plus a map sweep, screenshots and small lab tests. The bot is mortal, follows the objectives and fights at middling skill. It cannot judge fun, timing or sound, so treat the design section as informed opinion. Nothing in the game has been changed yet.

Re-run any of it with `tools/playtest.js` (see the end).

## The short version

The fights work, but they feel scripted for five measurable reasons:

| What the player feels | What the runs showed |
|---|---|
| "They appear because I killed three" | 133 of 278 enemies come from waves at fixed points, triggered by a kill count |
| "They popped in" | 36% of wave enemies (218 of 606) appeared in the player's view, 61 of them within 10 m |
| "They stand there" | Goons and enforcers are motionless for 75% and 72% of their waking life. Nobody is attacking for about 75% of the time |
| "They always know" | 10 of 13 enemy types walked straight to a player who had silently vanished into another building |
| "They ignore each other" | No reaction to a friend dropping dead in front of them, or firing 8 m away. 7% of enemy shots pass through a friend, harmlessly |

One thing already works and should be kept: goons do flank. Sit behind cover and somebody is at your side within 11 to 21 seconds.

## Bugs to fix first

| # | Where | Problem | Cause |
|---|---|---|---|
| 1 | Level 1, both bar windows | Shoot out the glass and stand at the sill: nothing can find a path to you. A bruiser stood still for 12 s in plain view | `Nav.nearest` picks the window sill, which is cut off from the street (`js/world.js:315`) |
| 2 | Level 2 bath | After the doors slam, enemies still think the one you came in by is open, and queue at it | `Door.seal` refreshes the nav map while the door is still closing (`js/level.js:77`). `Seal.close` does it correctly |
| 3 | Levels 2 and 3, bath and dock | Fight from the doorway and every wave comes to you. Walk in afterwards and the room seals behind you, empty | Waves count kills, not whether you are inside |
| 4 | Level 3 dock | Swim round the shut gate and you are out of the arena | The sea connects the dock to the pier |
| 5 | Level 3 sea | 17 of 111 spots tested have no way straight up, and the water kills. One bot run drowned 16 times | Bollards, lamps and barrels on the edge block the climb |
| 6 | Level 1 loft | The goon up there wakes, watches you and does nothing, keeping the fight "on" for as long as you are in the street | He is out of range, and cannot get down without the lift |
| 7 | Level 1 yard | The yard fight was over before the bot walked in, in every run, mostly fought from the office window. Once the bot jumped out of that window and skipped the blue door | The window overlooks the arena, and the yard wakes at once |
| 8 | Levels 2 and 3, bathhouse hall and boardwalk | Enemies behind a locked door hear you, wake, then stand frozen until you arrive (up to 101 s) | No path, and nothing else to do |
| 9 | Level 4 grill | Enemies walk onto lit hot plates: 6 out of 6 | Danger is only priced in when the level loads |
| 10 | Everywhere | Climb on a car and leeches, peepers, bellhops and masseurs cannot touch you | Melee checks height, and nothing climbs |
| 11 | Level 3 boardwalk | The pier gate's lintel hangs in the open sky with the city skyline painted on it | Upper wall takes the sea's texture |
| 12 | Level 3 sea | Two horizons: a painted skyline below the real one | `skyline` wall under an open sky. Level 4's sunrise has the same seam |
| 13 | Level 2 car park | The bathhouse sign is cut off at the corner | It is wider than the wall left for it |

## Design problems

**Everyone wakes by label.** Alerts pass through `group` names, so a whole room wakes together and the next room never notices. The 27 "ambush" enemies ignore both sight and gunfire until you cross a line: one stared at the player for four seconds in plain view.

**Few of them have a life.** 7 of 145 placed enemies patrol. The rest stand and sway.

**The levels are flat.** The share of floor on one level is 93%, 86%, 95% and 100%. Level 4 has no height at all, and its packing floor is dark and low on landmarks. Level 1's loft and level 2's gallery are the only overlooks.

**The difficulty runs backwards.** On hard, level 1 killed the bot 5 and 7 times. Levels 2 to 4 killed it 0 to 3 times each, not counting drowning. On normal, enemies killed it once in 11 runs.

**Most danger looks the same.** Bullets do 60% of all damage. The new trades are memorable but rarely hurt: bellhops, peepers and leeches manage about 1% each or less.

**There are slack stretches.** Every level has at least one gap of 25 s or more, usually on the walk to a key. The motel car park is a 12 m blank canyon.

## The plan

### 1. Clear the bugs
Items 1 to 13. Small, separate fixes. Arena waves should wait until you are inside, and the dock needs a net or a hull across the water.

### 2. Senses instead of labels (level 1 first)
- Each enemy keeps a *belief*: where he thinks you are and how sure he is. He gets it from seeing, hearing or being told. All the timed peeks at your real position go.
- New behaviour when unsure: investigate the noise, search nearby hiding places, then return to work, more nervous than before.
- Gunfire, breaking glass, doors, screams and bodies all make news. Shouting carries a set distance, so killing the shouter matters.
- Ambushers become enemies who *choose* to wait, and break early if they are shot at or seen.
- With no way to you, take a useful position covering the door you will come through.

### 3. Reinforcements that come from somewhere
- Replace kill-count waves with a reserve: people who are already in the building, in the back office, the van or the next room.
- A small director calls them based on pressure (your health, how many are left, time since you were last hurt). They walk in through real doors you are not looking at, and you can cut them off.
- Vary who comes and where from, within a budget for each fight. Boss waves stay staged, but enter through doors.

### 4. Squads and self-preservation
- Swap the global "two may shoot" limit for squad jobs: one pins you, one moves, one waits. More movement and pressure without more bullets.
- They run from grenades, lit plates and burning friends, and avoid each other's line of fire.
- Friendly fire at reduced damage, and full damage from kegs, flames, carts and grenades. Baiting them into each other should be a tactic, and is a good joke.
- Morale: the last one standing may run for help, surrender badly or do something stupid.
- Barks that give the plan away: "HE IS BEHIND THE DRYERS", "YOU FLANK HIM. NO, YOU".
- Melee types pull you off high ground or smash what you are standing on.

### 5. Rework the maps, worst first
- **Level 4:** a catwalk over the packing floor, a way through the belts, stronger lighting and landmarks.
- **Level 3:** motel balconies and roof, a lower car park wall with a street beyond, a way under the pier.
- **Level 2:** a route between the baths and the boilers, and use of the gallery in the fight.
- **Level 1:** shutter the office window or make it a deliberate sniping perch.
- Each main fight gets two ways in, a loop, and one height change of a metre or more.

### 6. Balance and proof
Re-tune in level order so each level is harder than the last, then have people play it.

## How we will know it worked

| Measure | Now | Target |
|---|---|---|
| Reinforcements appearing in view | 36% | 0, except bosses |
| Goons motionless | 75% | under 45% |
| Fight time with nobody attacking | 75% | 45 to 60% |
| Enemy types that know where you are without cause | 10 of 13 | 0 |
| Runs with enemies frozen for over 10 s | 11 of 19 | none, except posted snipers |
| Bot deaths on hard, levels 1 to 4 | 6, 1, 2, 2 | rising from level to level |
| Floor on a single height | 86 to 100% | under 75% |

## Suggested order

Do 1, then build 2 and 3 on level 1 only and play it. That is the test of whether the game stops feeling scripted, and it is cheap to change while it is one level. 4 follows on the same level. Maps come after, because good arenas depend on how the enemies move.

Leave out of this revision: new enemies, new weapons and a second episode.

## Running the tests

With the game served and open, load `tools/dbg.js` and then `tools/playtest.js` from the page console:

- `PT.job(() => PT.play(0))`, then read `PT.out`: one full run of level 1 (levels are 0 to 3; add `{ diff: 2 }` for hard)
- `PT.batch([[0, 1, 0.5], [0, 2, 0.5]])`, then `await PT.wait(30)` until it says FINISHED: several runs as `[level, difficulty, skill]`, one line each, with pace and pressure
- `PT.map(0)`: reachability, perches and cut-off floor
- `PT.lab.sill()`, `sealNav()`, `outside(...)`, `dockEscape()`, `seaExit()`, `plate()`, `perch()`, `psychic()`, `senses()`, `siege()`, `sneak()`, `nerve()`: the individual tests above

Known limits: the bot never swims on purpose, plays sniping and grenades poorly, and does not use the lift. Its raw "stuck" list counts healing masseurs and shellbacks holding their ground, so those were left out here.
