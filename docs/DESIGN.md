# Slug City: design

The current design of the game, as rules. Each system with its own rules and checks has a spec beside this file. `REVISION-2.md` is the history of how enemies and maps got this way.

Change the rule here or in its spec first, then the game. Numbers below are what the game uses now.

## Intended experience

1. Adrenaline, then a power trip: fights that could go wrong, won by a player who feels unstoppable.
2. Every threat has a warning and an answer. Anything that can hurt the player, or protect him, can be seen.
3. Cover, movement and aggression all pay. No one of them should make the others pointless.
4. Enemies act on what they see, hear and are told, not on where the player really is.
5. Break it and see: doors, fences, glass, furniture and scenery react.
6. A softcore-tier adult shooter in the line of the Build-engine classics, Duke Nukem 3D above all: loud, rude and comic, with raunchy innuendo, suggestive scenes, scantily clad adults, and cartoon gore and gibbing. Suggestive, not explicit. Everyone in it is an adult.

## Shape of the episode

Four levels, played in order or started from the menu with a suitable loadout. Weapons and ammo carry over.

| Level | Name | Par |
|---|---|---|
| E1M1 | Last Call | 10:00 |
| E1M2 | The Wet Spot | 10:00 |
| E1M3 | Snug Harbor | 11:00 |
| E1M4 | Big Richard's | 12:00 |

## Difficulty by design

1. A bullet hurts the same, and a type of enemy has the same health, on every level. No level has its own damage or health multiplier.
2. A level is harder because of what is in it: which enemies, how many, from where, on what ground, with what hazards and supplies. The player can see all of it and learn it.
3. Each level should be at least as hard as the one before and a little more complex.
4. The only multipliers are the ones the player chooses, below.

## Difficulty

| | Pinch of Salt | Well Seasoned | Hypertension |
|---|---|---|---|
| Damage taken | ×0.42 | ×0.70 | ×1.15 |
| Enemy health | ×0.80 | ×1.00 | ×1.25 |
| Enemy spread (higher misses more) | ×1.45 | ×1.00 | ×0.75 |
| Seconds between enemy grenades | 13 | 9 | 6 |
| Seconds before the last-chance save returns | 30 | 45 | 80 |
| Enemies allowed to attack at once, to start from | 1 | 2 | 3 |

The limit on attackers is 1 for the first few seconds of a fight, goes up by one in a crowd (and, above easy, against a healthy player nobody has hurt lately), and down by one when the player is nearly dead.

## Mercy

1. A killing blow leaves the player on 15 health with a full Salt Rush instead. Falls and slime are exempt. It then has to recharge.
2. Dying again at the same checkpoint gives armour (25 a time, up to 75) and a longer grace period.

## Teaching the player

Hints appear when they can be used, one at a time, most of them once.

1. A fresh start shows both ways into cover (`SPEC-MOVEMENT.md`, rule 10).
2. The first time in cover shows how to peek, blind fire and vault.
3. Prompts on screen name the key for whatever is in reach: take cover, open, kick.
4. Cover that only weakens hits says SOFT (`SPEC-COVER.md`).

## Enemy chatter

1. Barks tell the player what the enemy is about to do.
2. Only an enemy within earshot is shown: 9 to 18 m depending on the line, and in line of sight unless closer than 4 m.
3. No more than two on screen, with a pause before the next (shorter after urgent ones), so it never becomes a wall of text.

## Specs

| File | Covers |
|---|---|
| `SPEC-COVER.md` | getting into cover, and what cover stops |
| `SPEC-MOVEMENT.md` | sprint, crouch, fire, and the opening hint |
| `SPEC-WEAPONS.md` | how a shot feels: kick, recoil, hits, and each gun's identity |
| `SPEC-DOORS.md` | hinged and other doors |
| `SPEC-FENCES.md` | chain link and vent grates |
| `SPEC-SOUND.md` | ambient sound |
| `SPEC-FULLSCREEN.md` | the browser full screen controls |
| `SPEC-MAPS.md` | designing a new map: beats, fights, ground, supplies, outcomes |
| `MAP-FORMAT.md` | writing a map as data for the map kit, and the tools that check it |
| `SUPERVISOR.md` | judging whether bot runs were fun |

## Not yet proven

1. No person's scores have been collected to check the bot or the supervisor against.
2. The four levels were rebuilt in December 2026 and only bots have played them. On hard the bot dies more often on each level than on the one before; on normal it seldom dies.
3. Enemies who can see the player attack only about a third of the time.
