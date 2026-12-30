# Slug City

A four-level browser FPS episode with a Build-engine look: sectors and portals, 256 colours, sheared pitch and 8-way sprites, drawn with Three.js r128. Textures, sprites, sound and music are all generated in code. There is no build step.

## Run

Open `index.html`, or serve the folder:

    python -m http.server 8417

Three.js loads from cdnjs, falling back to `vendor/three.min.js`.

## Publish

There are two releases, both built from these same files: a full-screen Windows game and a play-in-browser zip.

    npm install        (once: fetches the desktop runtime)
    npm start          (try the full-screen app without packaging)
    npm run package    (writes dist/slug-city-windows.zip and dist/slug-city-web.zip)

On itch.io, upload `slug-city-web.zip` with "This file will be played in the browser" ticked (the project kind is HTML), and `slug-city-windows.zip` as a Windows download. A published copy does not update itself: run `npm run package` again and upload the new zips. F11 or Alt+Enter leaves full screen in the Windows game; the browser version has a Full screen button on the main menu and a setting in the pause menu.

To sign the game, you need a code-signing certificate issued to you and installed in Windows. Set its thumbprint before building:

    $env:SIGN_THUMBPRINT = '<40 hex digits>'
    npm run package

A self-signed certificate does not stop the Windows warning, and a new real one may still show it until the download has a reputation. Cloud signing services need their own signing command, which the script does not call yet.

The itch.io cover image is `press/cover-630x500.png`; `npm run cover` draws it again from the game.

## Episode

1. **Last Call**: the bar on 9th, and the Don
2. **The Wet Spot**: laundromat, bathhouse, boiler room
3. **Snug Harbor**: motel, pool court, Woody Pier
4. **Big Richard's**: sausage factory, and the man himself

Weapons and ammo carry over. Any level can be started from the menu with a suitable loadout.

## Controls

| | |
|---|---|
| Move, sprint (also gets you out of cover or a crouch; shooting stops it) | WASD, Shift |
| Take or leave cover (or slide into it) | Q |
| Fire, blind fire from cover | Left mouse |
| Aim, peek from cover | Right mouse |
| Jump, vault | Space |
| Crouch, slide while sprinting | C |
| Use, flip tables, talk | E |
| Kick (enemies, fences, vents), finish a dazed or unaware enemy | F |
| Salt Rush, when the meter is full | V |
| Reload, again on green | R |
| Grenade, hold to cook | G |
| Weapons | 1-5, wheel |
| Map, pause | Tab, Esc |

## Design

`docs/DESIGN.md` sets out the intended experience, difficulty and mercy rules, and lists the spec for each system.

## Where things are

- `maps/`: the levels, as data: `lastcall.js`, `wetspot.js`, `snugharbor.js`, `bigrichards.js`, and two test maps the page does not load
- `js/mapkit.js`: turns that data into a level; `docs/MAP-FORMAT.md` describes it
- `js/level.js`: doors, seals, lifts, and the regulars with their dialogue
- `js/player.js`: movement and cover
- `js/weapons.js`, `js/enemies.js`: weapon stats, enemy stats and AI
- `js/brain.js`: what enemies know, hear and shout, squads and morale, and the director that sends reinforcements (`G.fight`)
- `js/enemies2.js`: the later enemies, Big Richard, puddles and shockwaves, and gore (`Gore`)
- `js/props2.js`, `js/props3.js`, `js/textures2.js`, `js/textures3.js`: later props and art, the big set pieces in the last of each
- `js/rush.js`: Salt Rush, kill chains, and slow motion
- `js/grime.js`: stains, litter, rain, lightning and street props
- `js/audio.js`: sound effects
- `js/music.js`: the five songs and the synth band that plays them
- `js/world.js`, `js/render.js`: sectors, ray casts, navigation, drawing
- `tools/dbg.js`: test helpers; load it in the page console, then try `T.start()`, `T.level(1)`, `T.audit(i)` (map checks), `T.range()` (a flat test yard) or `T.soak(5000, i)`
- `tools/playtest.js`: a bot that plays whole levels and reports what every enemy did; `docs/REVISION-2.md` has the findings, the plan and the results

- `tools/supervisor/`: records bot runs and has Claude judge how much fun they were; `docs/SUPERVISOR.md` explains how

## Enemies

They only know what they see, hear or are told. Break line of sight and they search, then give up. Kill the one shouting before he finishes and the news stops there. Reinforcements come through the STAFF ONLY doors.

Goons, enforcers, bruisers and drones, plus leech swarms (stomp them), marksmen (break line of sight when the laser locks), shellbacks (kick or flank the shield) and keggers (shoot them near friends, or punt them).

From level 2: sudsers (soap bombs over cover, and slippery puddles), masseurs (heal the others, so kill them first), peepers (invisible until close or shot), bellhops (luggage-cart charge; sidestep and they daze themselves on the wall) and grillers (flamethrowers; shoot the tank on their back). Kick slugs into the grinders or off the pier.

Big Richard charges in a straight line. Put a column between you and he stuns himself. Jump the shockwaves.
