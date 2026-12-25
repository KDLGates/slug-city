# The supervisor: a second opinion on whether a run was fun

The bots in `tools/playtest.js` can count deaths, lulls and kills a minute. They cannot say whether a fight was exciting or whether anybody would want another. The supervisor is a language model that reads what happened in a run and judges that part, always with evidence.

It is an adviser, not a gate. It has never held a mouse, so nothing it says outranks a person playing the level.

## How it works

1. **Tape.** While a bot plays, `tools/supervisor/tape.js` writes down every six seconds: place, health, armour, gun, how many enemies could see the player and how many were firing, damage taken, kills and how, and what was said. It also takes up to 14 pictures: when a fight starts, when a crowd forms, when the player nearly dies, when they do, and when the goal changes.
2. **Judge.** `tools/supervisor/judge.mjs` gives the tape, the pictures and `rubric.md` to Claude and gets back scores from 1 to 7 for tension, pacing, variety, power, fairness, clarity and character, plus how likely a player is to start the next level. Each score must name the seconds on the tape that support it.
3. **Compare.** For two versions of a level, `versus` asks which run was more fun, and asks again with the order swapped. Only a win both ways counts. This is steadier than comparing two scores.
4. **Next runs.** `report` lists each level's weakest quality and the changes proposed for it, each with a number that should move if the change works. Make one change, run the bots again, compare.

## Why its scores can be checked

| Risk | What is done about it |
|---|---|
| It likes everything | Three runs are spoiled on purpose: `toothless` (nothing can hurt you), `grinder` (triple damage) and `monotone` (every enemy is a goon). It must mark them at least a point lower on tension, fairness and variety. If not, `report` says not to trust that score |
| It makes things up | Seconds that are not on the tape are flagged, and so are scores without evidence |
| It changes its mind | Three separate votes per tape, with the largest disagreement shown |
| It prefers whichever run came first | Both orders are asked |
| It is told what to think | It never learns which build a tape is from, or that a run was spoiled |
| It judges the bot instead of the game | The rubric says what the bot cannot do: explore, take cover, get bored |
| A cut-off or refused answer counts as a low score | It is reported as failed and not counted |

## First trial

Seven hard runs: four honest (two each of levels 1 and 2) and three spoiled runs of level 1. **No Claude API call has been made yet**: the votes came from the assistant that built the game, reading the tapes in its session. It knew which runs were spoiled, so this tests the method, not the judge.

- The spoiled runs scored lowest where they should: tension 1 against 6, fairness 1 against 4.5, variety 2 against 5.
- Reading the tapes led to these fixes: the laundry could hear the car park, so level 2 opened as one endless fight; the same jokes came round three times a run; the press room door never opened from one side; and dying in the bath put you back into a crowd with no armour.
- It was also wrong once. It called level 1's walk to the exit too long, but the exit is a few steps from the boss: the bot was chasing supplies through walls. The bot and the rubric are fixed, and it shows why every proposal needs checking in the game first.

## Still missing

Scores from people. Have two or three people play a level and fill in the same seven scores, then check that the supervisor ranks the levels the same way. Until then, trust it to spot differences between runs, not to say how good the game is.

## Using it

In the browser, with the game open and `tools/dbg.js`, `tools/playtest.js` and `tools/supervisor/tape.js` loaded:

```js
PT.tapes([[0, 2, 0.5, 'l1-new'], [0, 2, 0.5, 'l1-dull', 'toothless']]); // level, difficulty, skill, name, spoiler
await PT.wait(25); // again, until it says FINISHED
```

In a terminal:

```
node tools/supervisor/judge.mjs serve               receives the tapes, saves them in playtests/
node tools/supervisor/judge.mjs pack l1-new         a readable page: open it, or paste it into any chat
node tools/supervisor/judge.mjs score l1-new --dry  what it would cost
node tools/supervisor/judge.mjs score l1-new        three votes
node tools/supervisor/judge.mjs versus l1-old l1-new
node tools/supervisor/judge.mjs report
```

`score` and `versus` call the Claude API and cost money. They need `npm install` in `tools/supervisor` and a sign-in (`ant auth login`, or `ANTHROPIC_API_KEY`). The other commands need neither. If Claude declines a tape, the request is retried on another model automatically.

`playtests/` is not kept in git.
