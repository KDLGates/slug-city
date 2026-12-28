# Spec: designing a map

The aim of a map is exceptional fun and engagement: a player who keeps wanting to see the next room, is in real danger often enough to care, and walks out feeling unstoppable.

The rules below are checked by `tools/mapcheck.js`. If a rule turns out to be wrong, change it here and say why. Do not bend a map's numbers or a check to get a pass.

Two sizes of map:

- **level**: a full episode level.
- **section**: one small complete piece, built and played first.

## The shape: beats

A map is a list of beats, in the order the player meets them. Each beat is one room and one idea.

| Kind | What it is |
|---|---|
| `explore` | no fight: look around, stock up, find something, hear a line |
| `skirmish` | a few enemies already there |
| `arena` | a set piece: placed enemies, then squads sent in through doors |
| `exit` | the way out |

| Rule | | level | section |
|---|---|---|---|
| B1 | beats in all | 8–16 | 5–9 |
| F1 | arenas | 3–5 | 2–3 |
| P1 | arenas back to back | none | none |
| P2 | enemies in the first beat | none | none |
| P3 | each arena asks at least as much as the one before (threat) | yes | yes |
| P4 | quiet beats with nothing to find (no pickup, secret, toy or line) | none | none |
| K1 | locked doors with no key in the map (finishing shows the order works) | none | none |
| L1 | rooms that overlap | none | none |
| L2 | props, pickups or enemies outside the map | none | none |
| L3 | overlaps, gaps, or anything that spawns inside something | none | none |
| L4 | ground or pickups that cannot be reached, fittings off their wall | none | none |
| N1 | letters in the name, so it fits the screen | 1–18 | 1–18 |

Tension and release is the point of P1 to P4: a fight, a breather with something in it, a bigger fight.

## Fights

1. Every fight has at least two reinforcement doors (F2), so it cannot be held from one spot.
2. The first arena mixes at least two roles of enemy, later ones at least three (F3). Roles: shooter, sniper, tank, rusher, flanker, flyer, lobber.
3. An arena sends two to four squads of two to six (F4). The last squad is the hardest.
4. A new type is met first in a group worth no more than 4 threat (E3). Teach, then test.
5. Threat, a goon being 1: leech 0.25, drone 1, kegger 1.5, peeper 1.5, sudser 1.5, enforcer 2, marksman 2, masseur 2, bellhop 3, shellback 3.5, griller 3.5, bruiser 4.
6. A room that shuts behind the player holds all of its own enemies. The kit sees to this: they lie in wait, and any that strayed are put back as the door closes.

## Ground

1. Each arena has at least one chest-high thing to get behind for every 45 m² of floor (G1).
2. Each arena has something to shoot, kick or burn (G2).
3. At least one fight has a second height (G3).

## Enemies and supplies

| Rule | | level | section |
|---|---|---|---|
| E1 | types new to the player (first level 4–8) | 1–4 | 0–3 |
| E2 | enemies in all | 60–150 | 20–60 |
| S1 | placed ammunition against enemy health | at least 0.8 | at least 0.8 |
| S2 | threat per healing item | 5–30 | 5–30 |
| S3 | secrets | 2–5 | 1–3 |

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

Numbers cannot say whether it was fun. After the rules pass, look at the screen at each beat, and judge engagement and balance from the run's events (`SUPERVISOR.md`).

## What the rules cannot see

Ask these of every map, and answer them in its file:

1. What is the one thing a player will tell a friend about?
2. What can the player do here that he could not in the room before?
3. For each arena: what is the best spot, and what makes him leave it?
4. For each secret: what gives it away?
5. Is every joke in a quiet moment?

## The shipped levels

E1M1 to E1M4 are written by hand, so only the rules that can be read from a built level apply to them (F1–F3, G1–G3, E1, E2, S1–S3, R1). Where they fail today:

| Level | Fails |
|---|---|
| E1M1 | G1 (49 m²) |
| E1M2 | G1 (49), S3 (1 secret) |
| E1M3 | F1 (2 arenas), G1 (220: the pool court is mostly open floor), S3 (1) |
| E1M4 | F1 (1 arena and the boss), G1 (59), E1 (no new type), E2 (59 enemies), S3 (1) |

R1 holds: 1.06, 1.41, 1.73, 1.77.

The shipped levels against the outcome table, bot at middle skill, after the damage and health multipliers were removed and the squads retuned: all finished; on hard 1 to 5 deaths a run; on normal no deaths, with fewer close calls than O4 asks on some runs (0 to 2). Normal may be too gentle for this bot; a person has to judge.
