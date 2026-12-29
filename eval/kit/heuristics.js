// The judgements inside the kit. Each is a rule of thumb: a starting value that has been useful, and can be wrong for a game. None of them
// is a promise, so no test says a value is right. A game sets its own in its framework: `heuristics: { low: .4 }`.
'use strict';
const HEURISTICS = {
  low: { value: .25, means: 'safety at or below this is a scare', wrong: 'where danger is constant, everything is a scare' },
  back: { value: .3, means: 'safety must rise by this much for a scare to count as a close call', wrong: 'a slow recovery never counts, however tense' },
  swing: { value: .3, means: 'standing must move this much within two beats to be a swing', wrong: 'a long slide is missed' },
  calm: { value: .2, means: 'pressure below this is quiet', wrong: 'dread and anticipation look quiet too' },
  idle: { value: .34, means: 'choice below this is nothing to decide', wrong: 'a player may enjoy watching, or be planning' },
  news: { value: 1, means: 'an event of this weight breaks a quiet stretch', wrong: 'it is only as good as the weights the game gives' },
  moment: { value: 2, means: 'an event of this weight is worth a look', wrong: 'the same, and small things can matter most' },
  warned: { value: .5, means: 'safety below this counts as danger the player could have seen', wrong: 'a signal is not the screen: what it knows, the player may not' },
  sure: { value: 3, means: 'standard errors before a difference between builds is reported', wrong: 'small real changes stay hidden' },
  pairs: { value: 8, means: 'pairs of runs needed before a difference is reported', wrong: 'rare events need far more' },
};
const value = (fw, k) => fw.heuristics && k in fw.heuristics ? fw.heuristics[k] : HEURISTICS[k].value;
const unknown = fw => Object.keys(fw.heuristics || {}).filter(k => !HEURISTICS[k] || !Number.isFinite(fw.heuristics[k]));
module.exports = { HEURISTICS, value, unknown };
