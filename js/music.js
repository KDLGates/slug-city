'use strict';
// ================================================================
// The soundtrack: five written songs and the band that plays them.
//
// A song is a set of parts and the order they are played in. A part has one
// chord per bar, a written tune (one string per bar) and the names of the
// bass, guitar and drum grooves under it. When a song ends it goes back to
// the part after the intro, so the intro is only heard once.
//
// Tune bars: notes as name+octave/length in sixteenths, "-" for a rest.
// Every bar adds up to 16.
// ================================================================

// Bass: one character per sixteenth. R root, O octave, 5 fifth, 4 fourth,
// 3 the chord's third, 7 flat seventh, 6 sixth, b flat second, . rest, = hold
const BASS = {
  pedal: 'R=..R.R.O.R.7.5.',
  drive: 'R.R.O.R.R.R.O.5.',
  gallop: 'R.RRR.RRR.RRO.75',
  stomp: 'R===..R.R===..5.',
  walk: 'R===3===5===6===',
  walk2: '7===6===5===3===',
  octave: 'R.O.R.O.R.O.R.O.',
  surf: 'R.R.5.5.O.O.5.3.',
  long: 'R===============',
  grind: 'RRR.RRR.b.R.RRR.',
  crawl: 'R=====..b=..R=..',
};
// Guitar: X open power chord (held by =), x palm-muted chug, . rest
const GTR = {
  chug: 'X=..x.x.X=..x.x.',
  riff: 'x.x.X=x.x.X=x.X=',
  hits: 'X=====..X=..X=..',
  ring: 'X===============',
  gallop: 'x.xxx.xxx.xxX=X=',
  shuffle: 'x..xx..xx..xx..x',
  offbeat: '..X...X...X...X.',
  trem: 'xxxxxxxxxxxxxxxx',
  grind: 'xxx.xxx.X=..xxx.',
};
// Drums: K kick, S snare, H closed hat, O open hat, R ride, T/M/F toms
const KIT = {
  rock: { k: 'K.......K.K.....', s: '....S.......S...', h: 'H.H.H.H.H.H.H.O.' },
  strut: { k: 'K..K......K..K..', s: '....S.......S..S', h: 'H.H.H.H.H.H.H.H.' },
  big: { k: 'K.....K.K.K...K.', s: '....S.......S...', h: 'O...O...O...O...' },
  drive: { k: 'K...K...K...K...', s: '....S.......S...', h: '..O...O...O...O.' },
  gallop: { k: 'K..KK..KK..KK.K.', s: '....S.......S...', h: 'R.R.R.R.R.R.R.R.' },
  shuffle: { k: 'K.....K.K.......', s: '....S.......S...', h: 'H..HH..HH..HH..H' },
  ride: { k: 'K..K....K..K....', s: '....S.......S..S', h: 'R..RR..RR..RR..R' },
  surf: { k: 'K...K.K.K...K...', s: '..S...S...S.S.SS', h: 'H.H.H.H.H.H.H.H.' },
  toms: { k: 'K.......K.......', s: '........S.......', h: 'F.F.M.F.T.T.M.F.' },
  half: { k: 'K.........K.....', s: '........S.......', h: 'H...H...H...H...' },
  grind: { k: 'KKK.K.K.KKK.K.KK', s: '....S.......S...', h: 'O...O...O...O...' },
  march: { k: 'K...K...K...K...', s: '....S..S.S..S.SS', h: '................' },
  hush: { k: 'K...............', s: '................', h: 'H...H...H...H...' },
};

const SONGS = [
  // ------------------------------------------------ 1. E minor, a barroom strut
  { name: 'BRINE AND PUNISHMENT', bpm: 108, lead: 'square', parts: {
    intro: { bass: 'pedal', gtr: null, kit: 'hush', chords: 'Em Em C D Em Em C B', tune: [
      '-/16', '-/16', '-/16', '-/16', 'b4/6 g4/2 e4/8', '-/16', 'c5/6 g4/2 e4/4 g4/4', 'f#4/8 d#4/8'] },
    verse: { bass: 'pedal', gtr: 'chug', kit: 'strut', chords: 'Em Em G A Em Em C B', tune: [
      'e4/2 -/2 g4/2 a4/2 b4/4 a4/2 g4/2', 'e4/6 -/2 d4/2 e4/6', 'g4/2 -/2 b4/2 d5/2 e5/4 d5/2 b4/2', 'c#5/6 a4/2 e4/8',
      'e4/2 -/2 g4/2 a4/2 b4/4 d5/2 e5/2', 'g5/4 f#5/2 e5/2 b4/8', 'c5/4 e5/4 g5/3 e5/3 c5/2', 'b4/6 a4/2 f#4/4 d#4/4'] },
    verse2: { bass: 'pedal', gtr: 'riff', kit: 'strut', chords: 'Em Em G A Em Em C B', tune: [
      'e5/2 -/2 g5/2 a5/2 b5/4 a5/2 g5/2', 'e5/3 d5/3 b4/2 d5/2 e5/6', 'g5/2 -/2 d5/2 g5/2 b5/4 a5/2 g5/2', 'a5/3 g5/3 e5/2 c#5/8',
      'b4/1 d5/1 e5/2 -/2 e5/2 g5/4 e5/2 d5/2', 'b4/4 d5/2 b4/2 a4/2 g4/2 e4/4', 'g4/2 c5/2 e5/2 g5/2 e5/2 c5/2 g4/4', 'b4/2 d#5/2 f#5/2 a5/2 b5/8'] },
    chorus: { bass: 'drive', gtr: 'hits', kit: 'big', harm: true, pad: true, chords: 'C D Em G C D B B', tune: [
      'e5/6 g5/2 g5/4 e5/4', 'f#5/6 a5/2 a5/4 f#5/4', 'g5/3 f#5/3 e5/2 b4/8', 'd5/2 e5/2 g5/4 b5/8',
      'c6/6 b5/2 g5/4 e5/4', 'a5/6 g5/2 f#5/4 d5/4', 'd#5/4 f#5/4 b5/4 a5/4', 'f#5/12 -/4'] },
    bridge: { bass: 'stomp', gtr: 'ring', kit: 'half', arp: true, pad: true, chords: 'Am Am Em Em F F B B', tune: [
      'a4/8 c5/8', 'e5/12 d5/2 c5/2', 'b4/16', 'g4/8 e4/8', 'a4/8 c5/8', 'f5/12 e5/2 c5/2', 'd#5/8 f#5/8', 'b5/16'] },
    solo: { bass: 'gallop', gtr: 'chug', kit: 'gallop', voice: 'solo', chords: 'Em C D Em Am C B B', tune: [
      'e5/1 g5/1 a5/1 b5/1 d6/2 b5/2 a5/1 b5/1 a5/1 g5/1 e5/4', 'c5/2 e5/2 g5/2 c6/2 b5/2 g5/2 e5/2 g5/2',
      'd5/1 e5/1 f#5/1 a5/1 d6/4 c#6/2 a5/2 f#5/4', 'b5/3 a5/3 g5/2 e5/1 g5/1 e5/1 d5/1 b4/4',
      'a4/1 c5/1 e5/1 a5/1 c5/1 e5/1 a5/1 c6/1 e6/4 c6/4', 'g5/2 e5/2 c6/2 g5/2 e6/2 c6/2 g5/2 e5/2',
      'f#5/1 g5/1 f#5/1 d#5/1 b4/2 d#5/2 f#5/2 a5/2 b5/4', 'd#6/8 b5/8'] },
  }, form: 'intro verse verse2 chorus verse2 chorus bridge solo chorus' },

  // ------------------------------------------------ 2. F minor, neon and chrome
  { name: 'SODIUM NIGHTS', bpm: 128, lead: 'sync', parts: {
    intro: { bass: 'octave', gtr: null, kit: 'hush', arp: true, pad: true, chords: 'Fm Fm Db Eb Fm Fm Db C', tune: [
      '-/16', '-/16', '-/16', '-/16', 'c5/12 -/4', '-/16', 'f5/12 -/4', 'e5/16'] },
    verse: { bass: 'octave', gtr: null, kit: 'drive', arp: true, chords: 'Fm Fm Ab Eb Fm Fm Db C', tune: [
      'c5/3 c5/3 ab4/2 f4/4 -/4', '-/4 ab4/2 bb4/2 c5/3 eb5/3 c5/2', 'eb5/3 c5/3 ab4/2 eb4/8', 'g4/2 bb4/2 eb5/4 d5/2 bb4/2 g4/4',
      'c5/3 c5/3 ab4/2 f5/4 -/4', '-/4 eb5/2 f5/2 ab5/3 g5/3 f5/2', 'f5/6 db5/2 ab4/4 db5/4', 'e5/6 c5/2 g4/8'] },
    lift: { bass: 'drive', gtr: 'chug', kit: 'drive', pad: true, chords: 'Bbm Bbm Fm Fm Db Eb C C', tune: [
      'f5/4 db5/4 bb4/4 db5/4', 'f5/6 g5/2 ab5/8', 'ab5/4 f5/4 c5/4 f5/4', 'g5/4 f5/4 c5/8',
      'ab5/4 f5/4 db5/4 f5/4', 'bb5/4 g5/4 eb5/4 g5/4', 'c6/8 bb5/4 g5/4', 'e5/4 g5/4 c6/8'] },
    chorus: { bass: 'drive', gtr: 'riff', kit: 'big', harm: true, pad: true, chords: 'Fm Db Ab Eb Fm Db Bbm C', tune: [
      'f5/2 ab5/2 c6/6 bb5/2 ab5/2 g5/2', 'ab5/6 f5/2 db5/8', 'eb5/2 ab5/2 c6/6 eb6/2 c6/4', 'bb5/6 g5/2 eb5/4 g5/4',
      'f5/2 ab5/2 c6/6 db6/2 c6/2 bb5/2', 'ab5/4 db6/4 f6/8', 'db6/3 c6/3 bb5/2 f5/4 bb5/4', 'c6/4 g5/4 e5/4 c5/4'] },
    solo: { bass: 'gallop', gtr: 'chug', kit: 'gallop', voice: 'solo', chords: 'Fm Eb Db C Fm Eb Db C', tune: [
      'f5/1 g5/1 ab5/1 c6/1 f6/4 eb6/2 c6/2 ab5/2 c6/2', 'eb6/3 bb5/3 g5/2 bb5/2 eb5/2 g5/2 bb5/2',
      'db6/2 ab5/2 f5/2 ab5/2 db6/1 eb6/1 f6/2 eb6/2 db6/2', 'c6/6 bb5/2 g5/2 e5/2 g5/2 bb5/2',
      'ab5/1 bb5/1 c6/2 ab5/1 bb5/1 c6/2 f6/4 c6/4', 'bb5/1 c6/1 eb6/2 bb5/1 c6/1 eb6/2 g6/4 eb6/4',
      'f6/2 eb6/2 db6/2 c6/2 ab5/2 f5/2 db5/2 f5/2', 'e5/2 g5/2 bb5/2 db6/2 c6/8'] },
    break: { bass: 'long', gtr: null, kit: 'toms', arp: true, pad: true, chords: 'Db Eb Fm Fm Db Eb C C', tune: [
      '-/16', '-/16', 'c5/8 f5/8', 'ab5/16', '-/16', '-/16', 'g5/8 e5/8', 'c5/16'] },
  }, form: 'intro verse lift chorus verse lift chorus break solo chorus chorus' },

  // ------------------------------------------------ 3. D minor, a slow dirty shuffle
  { name: 'SLOW DEATH BLUES', bpm: 92, lead: 'reed', swing: 0.3, parts: {
    intro: { bass: 'walk', gtr: null, kit: 'hush', organ: true, chords: 'Dm Dm Bb A', tune: ['-/16', '-/16', '-/8 f4/4 d4/4', 'c#4/8 e4/4 a4/4'] },
    head: { bass: 'walk', gtr: 'shuffle', kit: 'shuffle', chords: 'Dm Dm Dm Dm Gm Gm Dm Dm A Gm Dm A', tune: [
      '-/4 a4/2 c5/2 d5/6 c5/2', 'a4/3 g4/1 f4/4 d4/8', '-/4 a4/2 c5/2 d5/4 f5/2 d5/2', 'ab5/2 a5/6 -/8',
      'bb4/4 d5/4 g5/6 f5/2', 'd5/3 bb4/1 g4/4 -/8', '-/4 f5/2 d5/2 c5/4 a4/4', 'g4/2 ab4/2 a4/4 d4/8',
      'e5/4 c#5/4 a4/4 c#5/4', 'd5/4 bb4/4 g4/4 bb4/4', 'a4/3 f4/1 d4/4 f4/2 g4/2 ab4/2 a4/2', 'c#5/6 e5/2 a5/8'] },
    head2: { bass: 'walk2', gtr: 'shuffle', kit: 'ride', organ: true, chords: 'Dm Gm Dm Dm Gm Gm Dm Dm A Gm Dm A', tune: [
      'd5/1 f5/1 a5/6 g5/2 f5/2 d5/4', 'g5/6 f5/2 d5/4 bb4/4', 'a5/2 c6/2 d6/6 c6/2 a5/4', 'g5/2 ab5/1 a5/5 f5/4 d5/4',
      'bb5/6 a5/2 g5/4 d5/4', 'f5/4 g5/2 bb5/2 d6/8', 'c6/3 a5/1 f5/4 d5/4 f5/4', 'a5/4 g5/2 f5/2 d5/8',
      'e5/2 a5/2 c#6/4 e6/4 c#6/4', 'd6/4 bb5/4 g5/4 d5/4', 'f5/2 e5/2 d5/4 a4/4 c5/4', 'c#5/4 e5/4 g5/4 a5/4'] },
    bridge: { bass: 'stomp', gtr: 'ring', kit: 'half', organ: true, chords: 'Gm Gm Dm Dm Bb C A A', tune: [
      'g4/8 bb4/8', 'd5/12 c5/4', 'a4/16', '-/8 d5/4 e5/4', 'f5/8 d5/8', 'g5/8 e5/8', 'a5/12 g5/4', 'e5/8 c#5/8'] },
    solo: { bass: 'walk', gtr: 'offbeat', kit: 'ride', voice: 'solo', organ: true, chords: 'Dm Dm Dm Dm Gm Gm Dm Dm A Gm Dm A', tune: [
      'd5/2 f5/2 g5/1 ab5/1 a5/2 c6/2 a5/2 g5/2 f5/2', 'd5/6 c5/2 d5/8', 'f5/2 g5/2 a5/2 c6/2 d6/4 f6/4', 'd6/1 c6/1 a5/2 c6/1 a5/1 g5/2 a5/8',
      'bb5/2 d6/2 g6/6 f6/2 d6/4', 'bb5/3 a5/3 g5/2 f5/2 d5/2 bb4/4', 'a5/2 d6/2 a5/2 f5/2 a5/2 d6/2 f6/4', 'e6/2 d6/2 c6/2 a5/2 ab5/2 g5/2 f5/2 d5/2',
      'e5/2 g5/2 a5/2 c#6/2 e6/8', 'd6/2 bb5/2 g5/2 d5/2 bb5/8', 'a5/1 c6/1 d6/2 a5/1 c6/1 d6/2 f6/4 d6/4', 'e6/8 c#6/4 a5/4'] },
  }, form: 'intro head head2 bridge head solo head2 bridge solo' },

  // ------------------------------------------------ 4. E surf, sunburn and switchblades
  { name: 'SURF, TURF AND REGRET', bpm: 150, lead: 'twang', parts: {
    intro: { bass: 'surf', gtr: null, kit: 'toms', chords: 'E E F E E E F E', tune: [
      '-/16', '-/16', '-/16', '-/16', 'e4/2 f4/2 g#4/2 a4/2 b4/8', 'b4/1 b4/1 b4/1 b4/1 b4/1 b4/1 b4/1 b4/1 g#4/8', 'a4/2 c5/2 f5/4 e5/4 c5/4', 'b4/16'] },
    a: { bass: 'surf', gtr: 'offbeat', kit: 'surf', trem: true, chords: 'E E F E Am Am F E', tune: [
      'e5/4 f5/2 g#5/2 b5/8', 'c6/2 b5/2 a5/2 g#5/2 b5/8', 'a5/4 f5/4 c5/4 f5/2 a5/2', 'g#5/2 a5/2 g#5/2 f5/2 e5/8',
      'a5/4 b5/2 c6/2 e6/8', 'd6/2 c6/2 b5/2 a5/2 c6/8', 'f6/4 e6/2 c6/2 a5/4 c6/4', 'b5/2 c6/2 b5/2 a5/2 g#5/4 e5/4'] },
    b: { bass: 'drive', gtr: 'riff', kit: 'big', harm: true, chords: 'Am G F E Am G F E', tune: [
      'a5/6 c6/2 e6/4 c6/4', 'b5/6 d6/2 g6/4 d6/4', 'a5/4 c6/4 f6/4 e6/2 c6/2', 'b5/8 g#5/4 e5/4',
      'e6/3 e6/3 d6/2 c6/4 a5/4', 'd6/3 d6/3 c6/2 b5/4 g5/4', 'c6/3 c6/3 a5/2 f5/4 a5/4', 'g#5/2 a5/2 b5/2 c6/2 e6/8'] },
    c: { bass: 'octave', gtr: 'trem', kit: 'gallop', voice: 'solo', chords: 'Dm Dm Am Am F G E E', tune: [
      'd5/2 e5/2 f5/2 a5/2 d6/2 a5/2 f5/2 a5/2', 'd6/1 e6/1 f6/2 e6/2 d6/2 a5/8', 'c5/2 e5/2 a5/2 c6/2 e6/2 c6/2 a5/2 c6/2', 'e6/6 d6/2 c6/2 b5/2 a5/4',
      'f5/1 a5/1 c6/1 f6/1 a5/1 c6/1 f6/1 a6/1 g6/4 f6/4', 'g5/1 b5/1 d6/1 g6/1 b5/1 d6/1 g6/1 b6/1 a6/4 g6/4', 'g#6/2 f6/2 e6/2 d6/2 c6/2 b5/2 a5/2 g#5/2', 'e5/16'] },
    drop: { bass: 'surf', gtr: null, kit: 'toms', chords: 'E F E F E F G E', tune: [
      'e4/2 e4/2 -/2 e4/2 g#4/2 f4/2 e4/4', 'f4/2 f4/2 -/2 f4/2 a4/2 g#4/2 f4/4', 'b4/2 b4/2 -/2 b4/2 d5/2 c5/2 b4/4', 'c5/2 c5/2 -/2 c5/2 f5/2 e5/2 c5/4',
      'e5/2 e5/2 -/2 e5/2 g#5/2 f5/2 e5/4', 'f5/2 f5/2 -/2 f5/2 a5/2 g#5/2 f5/4', 'g5/2 b5/2 d6/4 b5/4 g5/4', 'e5/1 f5/1 g#5/1 a5/1 b5/1 c6/1 d6/1 e6/1 f6/1 e6/1 d6/1 c6/1 b5/4'] },
  }, form: 'intro a a b a c b drop a b c' },

  // ------------------------------------------------ 5. C sharp minor, the grinder
  { name: 'MEAT IS MURDER (EXTENDED)', bpm: 120, lead: 'sync', parts: {
    intro: { bass: 'crawl', gtr: 'ring', kit: 'toms', pad: true, chords: 'C#m C#m D C#m C#m C#m D G#', tune: [
      '-/16', '-/16', '-/16', '-/16', 'g#4/16', 'c#5/16', 'd5/8 a4/8', 'c5/8 g#4/8'] },
    riff: { bass: 'grind', gtr: 'grind', kit: 'grind', chords: 'C#m C#m D C#m C#m C#m E D', tune: [
      '-/8 c#5/2 d5/2 c#5/4', '-/8 e5/2 d5/2 c#5/4', 'd5/3 d5/3 a4/2 f#4/8', 'g#4/4 g4/4 g#4/8',
      '-/8 g#5/2 a5/2 g#5/4', '-/8 b5/2 a5/2 g#5/4', 'b5/3 b5/3 g#5/2 e5/8', 'f#5/4 d5/4 a4/8'] },
    march: { bass: 'drive', gtr: 'gallop', kit: 'march', pad: true, chords: 'F#m F#m C#m C#m A B G# G#', tune: [
      'f#4/4 a4/4 c#5/6 b4/2', 'a4/4 c#5/4 f#5/8', 'e5/6 d#5/2 c#5/4 g#4/4', 'c#5/12 -/4',
      'e5/4 a5/4 c#6/6 b5/2', 'f#5/4 b5/4 d#6/8', 'c6/8 d#6/8', 'g#5/16'] },
    chorus: { bass: 'gallop', gtr: 'riff', kit: 'big', harm: true, pad: true, chords: 'C#m A B G# C#m A D G#', tune: [
      'c#6/6 b5/2 g#5/4 e5/4', 'a5/6 c#6/2 e6/8', 'd#6/6 b5/2 f#5/4 b5/4', 'c6/4 d#6/4 g#5/8',
      'e6/6 d#6/2 c#6/4 g#5/4', 'a5/4 c#6/4 e6/4 a6/4', 'f#6/3 e6/3 d6/2 a5/8', 'g#6/8 d#6/4 c6/4'] },
    solo: { bass: 'grind', gtr: 'trem', kit: 'gallop', voice: 'solo', chords: 'C#m D C#m D A B G# G#', tune: [
      'c#5/1 d#5/1 e5/1 f#5/1 g#5/2 c#6/2 b5/2 g#5/2 e5/4', 'd5/2 f#5/2 a5/2 d6/2 c#6/1 d6/1 c#6/1 a5/1 f#5/4',
      'g#5/1 c#6/1 e6/1 g#6/1 e6/1 c#6/1 g#5/2 b5/4 g#5/4', 'a5/3 d6/3 f#6/2 e6/2 d6/2 a5/4',
      'a5/1 c#6/1 e6/2 a5/1 c#6/1 e6/2 a6/4 e6/4', 'b5/1 d#6/1 f#6/2 b5/1 d#6/1 f#6/2 b6/4 f#6/4',
      'g#6/2 f#6/2 d#6/2 c6/2 g#5/2 c6/2 d#6/2 f#6/2', 'g#6/16'] },
    void: { bass: 'long', gtr: null, kit: 'half', arp: true, pad: true, chords: 'C#m A F#m G# C#m A D G#', tune: [
      'g#4/8 c#5/8', 'e5/16', 'c#5/8 f#5/8', 'd#5/16', 'e5/8 g#5/8', 'a5/16', 'f#5/8 d5/8', 'c5/16'] },
  }, form: 'intro riff riff march chorus riff solo void march chorus' },
];

const NOTE_AT = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
// "c#5/4 -/2" -> [{ at, len, midi }]
const readBar = (text) => {
  const out = []; let at = 0;
  for (const tok of text.split(' ')) {
    const [n, l] = tok.split('/'), len = +l;
    if (n !== '-') { const m = /^([a-g])([#b]?)(\d)$/.exec(n); out.push({ at, len, midi: 12 * (+m[3] + 1) + NOTE_AT[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) }); }
    at += len;
  }
  out.total = at; return out;
};
const readChord = (name) => {
  const m = /^([A-G])([#b]?)(m?)$/.exec(name), pc = (NOTE_AT[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
  return { pc, third: m[3] ? 3 : 4, tones: [0, m[3] ? 3 : 4, 7].map((i) => (pc + i) % 12) };
};
// Every song flattened to a list of bars, once
for (const S of SONGS) {
  S.bars = []; S.loop = 0;
  S.form.split(' ').forEach((name, i) => {
    const P = S.parts[name], chords = P.chords.split(' ');
    chords.forEach((c, j) => S.bars.push({ part: name, P, j, n: chords.length, chord: readChord(c), tune: readBar(P.tune[j]) }));
    if (i === 0) S.loop = S.bars.length;
  });
}
const freq = (midi) => 440 * 2 ** ((midi - 69) / 12);

// ---------------------------------------------------------------- the band
const Band = {
  ctx: null, dest: null,
  // the amp, echo and cabinet are built once per audio context
  wire() {
    const c = Snd.ctx;
    if (this.ctx === c && this.dest === Snd.mus) return;
    this.ctx = c; this.dest = Snd.mus;
    const gain = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; };
    this.bus = gain(0.75, Snd.mus); // the whole band's level
    const filter = (type, f, to, q = 0.7) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };
    const amp = (drive, level, cut) => {
      const out = gain(level, this.bus), cab = filter('lowpass', cut, out, 0.8), tight = filter('highpass', 110, cab), w = c.createWaveShaper(), curve = new Float32Array(1024);
      for (let i = 0; i < 1024; i++) curve[i] = Math.tanh((i / 511.5 - 1) * drive);
      w.curve = curve; w.connect(tight); return gain(1, w);
    };
    this.rhythm = amp(7, 0.085, 2800); this.fuzz = amp(5, 0.085, 4200);
    this.echo = c.createDelay(1); const back = gain(0.32, this.echo), wet = gain(0.26, this.bus), dull = filter('lowpass', 2600, wet); this.echo.connect(dull); this.echo.connect(back);
  },
  osc(to, T, dur, type, f, vol, att = 0.004, hold = 0.6, detune = 0, vib = 0) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f; o.detune.value = detune;
    g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(vol, T + att);
    g.gain.linearRampToValueAtTime(vol * hold, T + Math.max(att + 0.001, dur * 0.8)); g.gain.linearRampToValueAtTime(0.0001, T + dur);
    if (vib) { const l = c.createOscillator(), a = c.createGain(); l.frequency.value = 5.6; a.gain.setValueAtTime(0, T); a.gain.linearRampToValueAtTime(vib, T + dur * 0.6); l.connect(a); a.connect(o.detune); l.start(T); l.stop(T + dur + 0.02); }
    o.connect(g); g.connect(to); o.start(T); o.stop(T + dur + 0.02);
  },
  hiss(T, dur, vol, type, f, q = 0.8) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), n = c.createBiquadFilter();
    s.buffer = Snd.noiseBuf; s.loop = true; n.type = type; n.frequency.value = f; n.Q.value = q;
    g.gain.setValueAtTime(vol, T); g.gain.exponentialRampToValueAtTime(0.0001, T + dur);
    s.connect(n); n.connect(g); g.connect(this.bus); s.start(T, Math.random() * 1.5); s.stop(T + dur + 0.02);
  },
  thump(T, f0, f1, dur, vol) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(f1, T + dur * 0.7);
    g.gain.setValueAtTime(vol, T); g.gain.exponentialRampToValueAtTime(0.0001, T + dur);
    o.connect(g); g.connect(this.bus); o.start(T); o.stop(T + dur + 0.02);
  },
  kick(T, v = 1) { this.thump(T, 150, 42, 0.16, 0.62 * v); },
  snare(T, v = 1) { this.hiss(T, 0.17, 0.3 * v, 'bandpass', 2100); this.thump(T, 230, 150, 0.09, 0.22 * v); },
  hat(T, open, v = 1) { this.hiss(T, open ? 0.2 : 0.04, (open ? 0.07 : 0.1) * v, 'highpass', 7800); },
  ride(T, v = 1) { this.hiss(T, 0.3, 0.045 * v, 'bandpass', 5600, 3); this.osc(this.bus, T, 0.25, 'square', 3150, 0.008 * v, 0.001, 0.2); },
  tom(T, f, v = 1) { this.thump(T, f * 1.5, f, 0.22, 0.4 * v); },
  crash(T) { this.hiss(T, 1.3, 0.13, 'highpass', 4600); },
  bass(T, dur, midi) {
    const f = freq(midi), c = this.ctx, lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 4;
    lp.frequency.setValueAtTime(1100, T); lp.frequency.exponentialRampToValueAtTime(240, T + Math.min(dur, 0.22)); lp.connect(this.bus);
    this.osc(lp, T, dur, 'sawtooth', f, 0.2, 0.005, 0.7); this.osc(this.bus, T, dur, 'sine', f, 0.26, 0.006, 0.75);
  },
  power(T, dur, pc, muted) {
    const root = 40 + ((pc - 4 + 12) % 12); // low E up to D#
    for (const [iv, d] of [[0, -5], [7, 5], [12, 2]]) this.osc(this.rhythm, T, dur, 'sawtooth', freq(root + iv), muted ? 0.16 : 0.2, 0.003, muted ? 0.15 : 0.7, d);
  },
  lead(T, dur, midi, voice, vol = 1) {
    const f = freq(midi), vib = dur > 0.3 ? 22 : 0, c = this.ctx, g = c.createGain(); g.gain.value = vol; g.connect(this.bus); g.connect(this.echo);
    if (voice === 'solo') { const s = c.createGain(); s.gain.value = vol; s.connect(this.fuzz); s.connect(this.echo); g.disconnect(); this.osc(s, T, dur, 'sawtooth', f, 0.34, 0.006, 0.75, 0, vib); this.osc(s, T, dur, 'square', f, 0.12, 0.006, 0.7, 7, vib); }
    else if (voice === 'square') { this.osc(g, T, dur, 'square', f, 0.075, 0.008, 0.65, -4, vib); this.osc(g, T, dur, 'sawtooth', f, 0.06, 0.008, 0.65, 6, vib); }
    else if (voice === 'sync') { this.osc(g, T, dur, 'sawtooth', f, 0.07, 0.012, 0.7, -11, vib); this.osc(g, T, dur, 'sawtooth', f, 0.07, 0.012, 0.7, 11, vib); this.osc(g, T, dur, 'square', f / 2, 0.03, 0.012, 0.6, 0, vib); }
    else if (voice === 'reed') { this.osc(g, T, dur, 'sawtooth', f, 0.085, 0.03, 0.8, -3, vib * 1.5); this.osc(g, T, dur, 'triangle', f, 0.13, 0.02, 0.8, 0, vib * 1.5); }
    else { this.osc(g, T, dur, 'triangle', f, 0.19, 0.002, 0.45, 0, vib * 0.6); this.osc(g, T, Math.min(dur, 0.12), 'sawtooth', f * 2.003, 0.045, 0.002, 0.2); } // twang
  },
};

// ---------------------------------------------------------------- music: lookahead sequencer
// Calm, the band lays back: lighter drums and guitar, so the tune carries.
// In a fight (heat) the whole kit and both amps come in.
const Music = {
  on: true, step: 0, next: 0, heat: 0, track: 0, tracks: SONGS, picked: false,
  // a map starts on its own track; a jukebox choice then holds until the next map
  level(i) { this.picked = false; this.queued = undefined; this.on = true; this.heat = 0; this.setTrack(i); },
  pick() { this.picked = true; this.queued = undefined; this.on = true; this.setTrack(this.track + 1); },
  setTrack(i) { this.track = i % this.tracks.length; this.step = 0; },
  // changes on the next bar line, so the tune never trips over itself
  // the map's scripts ask through here, so they never override the player
  cue(i) { if (!this.picked) this.queued = i === this.track ? undefined : i; },
  update() {
    const c = Snd.ctx;
    if (!c || !this.on || G.mode !== 'play') { this.next = 0; return; }
    if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.14) this.next += this.emit(this.next - c.currentTime);
  },
  // play one sixteenth, t seconds from now; returns its length
  emit(t) {
    if (this.queued !== undefined && this.step % 16 === 0) { this.setTrack(this.queued); this.queued = undefined; }
    Band.wire();
    const S = this.tracks[this.track], rush = Rush.on > 0, dt = 60 / (S.bpm * (rush ? 1.14 : 1)) / 4;
    const s = this.step % 16, count = (this.step / 16) | 0, len = S.bars.length, idx = count < len ? count : S.loop + ((count - len) % (len - S.loop));
    const bar = S.bars[idx], P = bar.P, ch = bar.chord, h = this.heat, hot = h > 0.5 || rush;
    // swing pushes the off eighths late
    const T = Band.ctx.currentTime + t + (S.swing && s % 4 >= 2 ? dt * S.swing * (s % 4 === 2 ? 2 : 1) : 0);
    if (s === 0 && count === 0) Band.echo.delayTime.setValueAtTime(dt * 3, T);
    const fill = bar.j === bar.n - 1 && s >= 12, first = bar.j === 0 && s === 0;
    const run = (pat) => { let n = 1; while (pat[s + n] === '=') n++; return n; };
    // drums
    const K = KIT[P.kit];
    if (first && count > 0 && P.kit !== 'hush') Band.crash(T);
    if (fill) { Band.tom(T, 190 - (s - 12) * 30, 0.7 + (s - 12) * 0.12); if (s === 12) Band.kick(T); if (hot && s % 2) Band.snare(T, 0.5); }
    else {
      if (K.k[s] === 'K' || (rush && s % 4 === 0) || (hot && s === 14)) Band.kick(T);
      if (K.s[s] === 'S') Band.snare(T, 0.8 + h * 0.4);
      const x = K.h[s], v = (0.8 + h * 0.4) * (s % 4 === 0 ? 1.15 : 0.85);
      if (x === 'H' || x === 'O') Band.hat(T, x === 'O', v); else if (x === 'R') Band.ride(T, v);
      else if (x === 'F' || x === 'M' || x === 'T') Band.tom(T, x === 'F' ? 85 : x === 'M' ? 120 : 165, 0.65 + h * 0.35);
      if (hot && s % 2 === 1 && P.kit !== 'march') Band.hat(T, false, 0.45);
    }
    // bass
    const bp = BASS[P.bass], b = bp[s];
    if (b !== '.' && b !== '=') {
      const iv = { R: 0, O: 12, 5: 7, 4: 5, 3: ch.third, 7: 10, 6: 9, b: 1 }[b];
      Band.bass(T, dt * run(bp) * 0.96, 28 + ((ch.pc - 4 + 12) % 12) + iv);
    }
    // rhythm guitar
    let gp = P.gtr && GTR[P.gtr];
    if (!gp && hot) gp = GTR.chug;
    if (gp && (gp[s] === 'X' || gp[s] === 'x')) { const muted = gp[s] === 'x'; Band.power(T, muted ? dt * 0.85 : dt * run(gp) * 0.95 * (hot ? 1 : 0.8), ch.pc, muted); }
    // the tune, with its harmony: the nearest chord tone at least a third under
    const voice = P.voice || S.lead;
    for (const n of bar.tune) if (n.at === s) {
      const dur = dt * n.len * (n.len > 2 ? 0.94 : 1.05);
      Band.lead(T, dur, n.midi, voice);
      if (P.harm) { let m = n.midi - 3; while (!ch.tones.includes(m % 12)) m--; Band.lead(T, dur, m, voice, 0.45); }
      if (P.trem && n.len >= 8) for (let i = 1; i < n.len; i++) Band.lead(T + i * dt, dt, n.midi, voice, 0.35);
    }
    // keys and colour
    const mid = 60 + ch.pc - (ch.pc > 6 ? 12 : 0);
    if (s === 0 && (P.pad || P.organ)) for (const iv of [0, ch.third, 7]) {
      if (P.organ) { Band.osc(Band.bus, T, dt * 16, 'sine', freq(mid + iv), 0.028, 0.02, 0.9, 0, 9); Band.osc(Band.bus, T, dt * 16, 'sine', freq(mid + iv + 12), 0.014, 0.02, 0.9, 0, 9); }
      else for (const d of [-9, 9]) Band.osc(Band.bus, T, dt * 16, 'sawtooth', freq(mid + iv), 0.011, dt * 4, 0.85, d);
    }
    if ((P.arp || rush) && s % 2 === 0) { const i = (s / 2) % 6, iv = [0, ch.third, 7, 12, 7, ch.third][i]; Band.lead(T, dt * 1.6, mid + 12 + iv, 'twang', 0.22); }
    this.step++; return dt;
  },
};
