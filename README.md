# Slug City: Last Call

A single-level browser FPS prototype with a Build-engine look: sectors and portals, 256 colours, sheared pitch and 8-way sprites, drawn with Three.js r128. Textures, sprites, sound and music are all generated in code. There is no build step.

## Run

Open `index.html`, or serve the folder:

    python -m http.server 8417

Three.js loads from cdnjs, falling back to `vendor/three.min.js`.

## Controls

| | |
|---|---|
| Move, sprint | WASD, Shift |
| Take or leave cover | Q |
| Fire, blind fire from cover | Left mouse |
| Aim, peek from cover | Right mouse |
| Jump, vault | Space |
| Crouch, slide while sprinting | C |
| Use, flip tables, talk | E |
| Kick, finish a dazed enemy | F |
| Salt Rush, when the meter is full | V |
| Reload, again on green | R |
| Grenade, hold to cook | G |
| Weapons | 1-4, wheel |
| Map, pause | Tab, Esc |

## Where things are

- `js/level.js`: map, props, enemies, regulars and their dialogue
- `js/player.js`: movement and cover
- `js/weapons.js`, `js/enemies.js`: weapon stats, enemy stats and AI
- `js/rush.js`: Salt Rush, kill chains, slow motion and staged encounters
- `js/grime.js`: stains, litter, rain, lightning and street props
- `js/audio.js`: sound effects and music
- `js/world.js`, `js/render.js`: sectors, ray casts, navigation, drawing
- `tools/dbg.js`: test helpers; load it in the page console, then try `T.start()`, `T.run()` (whole level), `T.fights()` (balance) or `T.soak(5000)`

## Enemies

Goons, enforcers, bruisers and drones, plus leech swarms (stomp them), marksmen (break line of sight when the laser locks), shellbacks (kick or flank the shield) and keggers (shoot them near friends, or punt them).
