# Spec: designing a map (revision 2)

The aim of a map is exceptional fun and engagement: a player who keeps wanting to see the next room, is in real danger often enough to care, and walks out feeling unstoppable.

The rules below are checked by `tools/mapcheck.js`. If a rule turns out to be wrong, change it here and say why. Do not bend a map's numbers or a check to get a pass.

Revision 2: the kit must be able to say anything the shipped levels say (heights, hazards, moving parts, puzzles, holdouts, bosses, people), and the checks must see what a designer would see on a plan: who can see whom, where the shelter is, and what the player is carrying when a fight starts.

Two sizes of map:

- **level**: a full episode level.
- **section**: one small complete piece, built and played first.

## What a map can be made of

A map is data. `js/mapkit.js` builds it; a map file never calls the engine itself.

| Group | Parts |
|---|---|
| Ground | rectangular and polygon rooms, raised areas inside a room, stairs, slopes, lifts |
| Hazards | conveyor, grinder, hot plate, water, floor jets |
| Openings | open, shutter (seals a fight), swing, metal, staff, hidden, locked, window sill, breakable wall, big breakable wall |
| Fixtures | props, pickups, switches, buttons, valves, safes, keys, lamps, security cameras |
| People | enemies, regulars with something to give, talk between characters |
| Pacing | beats, triggers, reinforcement waves, counted tasks, holdouts, bosses |

A **trigger** is one thing the player does (enter a room or area, kill a group, take a key, use a fixture) and a list of **actions** (say, talk, set the objective, send a wave, wake a group, open, close, blow a wall, checkpoint, reward, count towards a task).

## The shape: beats

A map is a list of beats, in the order the player meets them. Each beat is one room and one idea.

| Kind | What it is |
|---|---|
| `explore` | no fight: look around, stock up, find something, hear a line |
| `skirmish` | a few enemies already there |
| `task` | do a counted thing (turn taps, pull switches) while the world answers |
| `arena` | a set piece: placed enemies, then squads sent in through doors |
| `holdout` | stay alive for a set time while waves arrive |
| `boss` | one big enemy, sealed in, with waves of help |
| `exit` | the way out |

Arenas, holdouts and bosses are **fights**.

| Rule | | level | section |
|---|---|---|---|
| B1 | beats in all | 8–16 | 5–9 |
| F1 | fights | 3–5 | 2–3 |
| P1 | fights back to back | none | none |
| P2 | enemies in the first beat | none | none |
| P3 | each fight asks at least as much as the one before (threat) | yes | yes |
| P4 | quiet beats with nothing to find (no pickup, secret, toy or line) | none | none |
| K1 | locked doors whose key cannot be had before them | none | none |
| K2 | fights that can be walked or climbed round | none | none |
| L1 | rooms that overlap | none | none |
| L2 | props, pickups or enemies outside the map | none | none |
| L3 | overlaps, gaps, or anything that spawns inside something | none | none |
| L4 | ground or pickups that cannot be reached, fittings off their wall | none | none |
| L5 | low outdoor walls with the back of another room showing over them | none | none |
| L6 | taps, switches and signs with no wall behind them | none | none |
| N1 | letters in the name, so it fits the screen | 1–18 | 1–18 |
| V1 | parts the kit does not know, or names that point at nothing | none | none |

Tension and release is the point of P1 to P4: a fight, a breather with something in it, a bigger fight.

## Fights

1. Every fight has at least two reinforcement doors (F2), so it cannot be held from one spot.
2. The first arena mixes at least two roles of enemy, later ones at least three (F3). Roles: shooter, sniper, tank, rusher, flanker, flyer, lobber.
3. An arena sends two to four squads of two to six (F4). The last squad is the hardest.
4. A new type is met first in a group worth no more than 4 threat (E3). Teach, then test. A boss is exempt: it is a set piece met alone by design and cannot come in a smaller dose.
5. Threat, a goon being 1: leech 0.25, drone 1, kegger 1.5, peeper 1.5, sudser 1.5, enforcer 2, marksman 2, masseur 2, bellhop 3, shellback 3.5, griller 3.5, bruiser 4, boss 12.
6. A room that shuts behind the player holds all of its own enemies. The kit sees to this: they lie in wait, and any that strayed are put back as the door closes.
7. A holdout lasts 20 to 60 seconds and sends at least two waves (H1).
8. A fight cannot be walked out of onward: while an arena, holdout or boss fight runs, every way on is shut (F5). Ways back and into secrets may stay open. A window with its sill 1.8 m or more above the floor is a view, not a way (the player cannot jump it), and a `scripted` breakable wall counts as shut because only the story opens it. (Found by a bot that took a key mid-holdout and left.)
9. A boss room has at least four things to get behind (boss charges and fire need answers) and at least three supplies (H2).

## Warning and answer

1. Every wave that arrives is announced: a line, a sound cue or the player's own act (W1).
2. Every hazard floor can be walked around: the map is still passable without stepping on one (W2).
3. Every secret has a tell, written in the map (W3): a sound, a light, a crack, something out of place.

## Ground and sight

1. Each fight has at least one chest-high thing to get behind for every 45 m² of floor (G1).
2. Each fight has something to shoot, kick or burn (G2).
3. At least one fight has a second height (G3).
4. No floor in a fight is more than 8 m from something to get behind (G4). Density is not enough if it is all in one corner.
5. From the average spot in a fight, no more than 75% of its floor is in view (G5). A room with nothing out of sight is a shooting gallery. (The worst single spot was tried first: some spot sees nearly everything in any four-walled room, shipped fights the player liked included, so it said nothing.)

6. The way through turns (G6): going beat to beat, the heading changes by 60° or more at least twice in a section and four times in a level. Moves under 6 m do not count. Added after four trial maps, built by designers with and without the map skill, all came out as straight chains of rooms.

## Enemies and supplies

| Rule | | level | section |
|---|---|---|---|
| E1 | types new to the player (first level 4–8) | 1–4 | 0–3 |
| E2 | enemies in all | 60–150 | 20–60 |
| S1 | placed ammunition against enemy health | at least 0.8 | at least 0.8 |
| S2 | threat per healing item | 5–30 | 5–30 |
| S3 | secrets | 2–5 | 1–3 |
| S4 | at each fight, ammunition found on the way so far against enemy health so far | at least 0.6 | at least 0.6 |

## The episode ramp

Difficulty comes from design (`DESIGN.md`). The measure is **threat per enemy**: how dangerous the average thing in the map is. It does not fall from one level to the next (R1). Total threat is a measure of length, and may go either way.

## Outcomes

Measured with the bot at middle skill, several runs.

| | level: Pinch of Salt | Well Seasoned | Hypertension | section: Pinch of Salt | Well Seasoned | Hypertension |
|---|---|---|---|---|---|---|
| O1 finished | all | all | all | all | all | all |
| O2 minutes | 4–9 | 4.5–10 | 5–12 | 1–5 | 1–5 | 1.5–6 |
| O3 deaths | 0–1 | 0–2.5 | 1–5 | 0–0.5 | 0–1.5 | 0–3 |
| O4 close calls | 0–4 | 1–6 | 3–12 | 0–3 | 0–5 | 1–9 |

Numbers cannot say whether it was fun. After the rules pass, look at the plan (`MapCheck.plan`), look at the screen at each beat, and judge engagement and balance from the run's events (`SUPERVISOR.md`).

## What the rules cannot see

Ask these of every map, and answer them in its file:

1. What is the one thing a player will tell a friend about?
2. What can the player do here that they could not in the room before?
3. For each fight: what is the best spot, and what makes the player leave it?
4. For each secret: what gives it away?
5. Is every joke in a quiet moment?

## The shipped levels

E1M1 to E1M4 are kit maps in `maps/`, rebuilt in December 2026 to meet every rule here. `MapCheck.report()` passes them all.
Threat per enemy (R1) climbs through the episode. Bot runs on normal:

| Level | Regular (8 runs) | Rookie (8 runs) | Veteran (8 runs) |
|---|---|---|---|
| E1M1 Last Call | 5.1 min, 0 deaths, 1.3 close | 7.1 min, 0.6 deaths, 7.3 close | 4.9 min, 0 deaths, 0.8 close |
| E1M2 The Wet Spot | 4.3 min, 0 deaths, 1.3 close | 6.0 min, 2.6 deaths, 7.5 close | 4.0 min, 0 deaths, 0.4 close |
| E1M3 Snug Harbor | 4.5 min, 0.1 deaths, 1.6 close | 6.6 min, 2.9 deaths, 10.1 close | 4.5 min, 0 deaths, 0.9 close |
| E1M4 Big Richard's | 5.4 min, 0.5 deaths, 2.5 close | 7.5 min, 3.5 deaths, 9.4 close | 5.2 min, 1.1 deaths, 2.9 close |

The regular bot on the other difficulties (5 runs each):

| Level | Easy | Hard |
|---|---|---|
| E1M1 | 5.1 min, 0 deaths, 0 close | 5.8 min, 2.2 deaths, 5.8 close |
| E1M2 | 4.6 min, 0 deaths, 0 close | 4.6 min, 1.8 deaths, 6.8 close |
| E1M3 | 4.4 min, 0 deaths, 0.2 close | 4.6 min, 1.8 deaths, 6.4 close |
| E1M4 | 5.3 min, 0 deaths, 0.6 close | 6.2 min, 5.8 deaths, 10.2 close |

Every run finished. Three figures miss the length targets: The Wet Spot on normal (4.3 min against 4.5), and The Wet Spot and Snug Harbor on
hard (4.6 against 5). Bots do not explore, so people should take longer.
