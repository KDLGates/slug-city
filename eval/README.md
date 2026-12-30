# Slug City's playtesting framework

The game runs headless in Node, bots play it, and a batch of runs is checked against `docs/SPEC-MAPS.md`. It needs Node only: no browser, no network, no install.

```sh
node eval/run.js check --warps X1,E1M1        # runs repeat, going back works, signals move
node eval/run.js play mybatch --bots regular,veteran --warps E1M1,X2 --seeds 5
node eval/run.js report mybatch               # table, design rules, the runs worth a look
node eval/run.js compare before after         # only differences bigger than luck
```

## For one map

`node eval/map.js <level id or map file> [--views]` is the designer's command: static rules, three bots, a table per beat and a picture from above.

## Testing the tests

`node eval/faults.js` makes the game worse seven ways and `node eval/mapfaults.js` makes a map worse six ways. Run them after changing a rule or a bot. On 2026-12-29 the game rules and run comparison noticed 7 of 7, and the static map rules 6 of 6. The bots' own results hardly moved for layout faults, so the static rules carry that part. A single stalled run in 30 happens now and then from the bot, so one stall alone proves little.

A warp is a level id, with `-easy` or `-hard` for the other difficulties. Maps that are not in `maps/` load through `SLUG_MAPS=path.js`. `judge` and `live` in the kit call a model and cost money, so ask first.

## Headless play, time warp and state warp

`node eval/play.js` runs the game as fast as the CPU can: no vsync, no real-time waits, no audio, no drawing. Complete player runs still start from the level. Time warp skips game time by simulating ticks. State warp is for anything that is not a complete run from the start.

```sh
node eval/play.js E1M1 --bot regular --seconds 900     # one level, full run
node eval/play.js episode --bot regular                 # E1M1 to E1M4, kit carried over
node eval/play.js E1M1 --seconds 20 --save eval/runs/moment.json
node eval/play.js load eval/runs/moment.json --bot veteran --seconds 10
node eval/play.js E1M1 --beat street --kit shotgun --seconds 15
node eval/play.js E1M1 --at 3.6,11.5 --room street --seconds 12
node eval/play.js compare --levels E1M1,X1 --kits pistol,shotgun --diffs 1 --seconds 10
```

`--beat`, `--at`, `--room`, `--kit`, `load` and `compare` jump to a state. They do not pretend to be a full run from the start. `compare` puts the same setup (kit, optional foes as offsets from the player) on each level, kit and difficulty, then prints health, kills and time.

In the page console, after `tools/dbg.js`:

- `T.warp(seconds)` skips that much game time
- `T.save()` / `T.load(snap)` / `T.state({level, at, kit, beat, foes})` save, restore or apply a setup
- `T.bot('regular', {seconds: 10})` attaches an eval bot to the current game (`eval/bot.js`, `routes.js`, `state.js`, `telemetry.js` must be loaded)
- `PT.here()`, `PT.warp(seconds)`, `PT.save()`, `PT.load(snap)` do the same for the older playtest bot

Kits: `pistol`, `shotgun`, `smg`, `full`. A save holds level, difficulty, player, weapons, enemies, doors, pickups, flags, keys and the random seed. It is enough to replay a moment or compare a setup; it is not a pixel-perfect recording of every particle.

## Parts

| File | What it does |
|---|---|
| `headless.js` | loads the game's own scripts into a Node context with stand-ins for the page and the renderer, and seeded randomness |
| `bot.js` | the players: rookie, regular, veteran, careful, rusher, camper, and nosy, who leaves the plan to climb and press things. They see only what is in view, heard or hurting them |
| `routes.js` | the way through each level. It comes from the map's beats |
| `telemetry.js` | plays a run and records health, pressure, choice, events and per-beat numbers |
| `state.js` | save, load and apply a game state for replays and setup tests |
| `play.js` | headless full runs, time warp, state warp and setup comparison |
| `framework.js` | ties these to the kit |
| `rules.js` | what a batch must show. Rules marked proposed have not been agreed by the owner |
| `rubric.md` | what a model judge is asked |
| `map.js`, `faults.js`, `mapfaults.js` | the designer's command, and the trials of both |
| `kit/` | Fun Lab's kit (KDLGates/fun-lab), copied unchanged |

A map's route is its beats, so nothing here needs changing when a map does.

## What it cannot tell you

A bot knows the way and is never bored, and only nosy explores. It cannot say whether a room is readable, funny or worth looking at. A stuck run may be the bot's fault and not the map's, so read the bot's state before changing the map. A person has to play it.

## Traps already met

- Every enemy has `ghost()`, so a bot that skips "invisible" enemies never fires.
- The old dodge helper would not cross a conveyor, which looked like a stuck room.
- A pickup the bot cannot take will hold it on the spot.
- A button on a wall needs the bot standing off the wall, facing it.
