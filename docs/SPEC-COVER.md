# Cover

## Getting in

Not covered by an automated check.

- **Q** sticks to the cover being faced, and leaves it if already in cover. Pressed up to 0.35 s early it still counts; with nothing to take, the screen says NO COVER HERE.
- **Sliding** (sprint, then C) into cover sticks to it without pressing Q.
- A fresh sprint push leaves cover (see `SPEC-MOVEMENT.md`).

## What it stops

Rules for damage against the player, checked by `PT.lab.shield()` in `tools/playtest.js`.

1. **Walls stop everything.** No bullet, blast, flame, splash, shockwave or melee blow gets through a wall (0%).
2. **Hard cover stops everything** until it is destroyed: bookshelves, pianos, and any solid thing not listed as soft in rule 4 (barriers, sandbags, metal crates, cars, counters, pillars...).
3. **No poking through.** An attacker pressed against a wall or hard cover cannot put a muzzle or a throw on the far side of it.
4. **Soft cover weakens, it does not stop.** Wooden crates, tables, sofas, stall panels, towels, plants, hanging sausages and the like let **30 to 70%** of a bullet, blast or shockwave through. The marksman's rifle sits at the high end.
5. **You can see which you have.** The cover indicator says SOFT when what you are behind only weakens hits.
6. **Exposed is exposed.** A head peeking round a corner or a body showing over the top takes full damage.
7. **Arms reach over low things.** A melee blow or a charge lands over anything below chest height, hard or soft.

Glass and chain link are see-through and do not stop blasts. Puddles you stand in hurt only if no wall or hard cover lies between you and the middle of the puddle.

Hard cover is hard both ways: your shots no longer pass through bookshelves or pianos. Your blasts still hit enemies behind soft cover in full.
