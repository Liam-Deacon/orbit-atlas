// The space music, written out: six original pieces, and the instruments that play them.
// Everything here is plain data. `src/lib/ambient-score.js` turns it into notes.
//
// Pitches are MIDI note numbers (60 is middle C) and times are in beats.
//
// chords  bass: one low note. pad: the held notes. tones: higher notes that suit the chord.
// parts   on: the instrument. bars: how long the pattern is before it repeats.
//         from: what a step's pitch means. 'bass' is steps above the chord's bass note,
//         'pad' moves the whole chord, 'tones' picks from the list, and without it the
//         pitch is a note number, which is how the tunes are written.
//         steps: [beat, length, pitch, weight = 1, chance = 1]. A chance below 1 is an
//         ornament: it comes and goes, so a repeat is a variation. Tunes never use it.
// form    the piece from start to end. hold: bars per chord. play: which parts, how loud.
//         level: loudness across the section. glow: how open the filters are.

/**
 * overtones: strength of each harmonic. attack, release: seconds. twin: plays each note
 * twice, this many cents either side, for width. pluck: fades from the moment it starts,
 * and `release` is then the longest it may ring. bend: starts this many times higher.
 * space: how much goes to the echo. tone: lowpass filter in hertz.
 */
export const INSTRUMENTS = {
  bass: { overtones: [1, 0.3, 0.1], gain: 0.1, attack: 0.12, release: 0.5, spread: 0, space: 0 },
  pad: { overtones: [1, 0.42, 0.2, 0.1, 0.05, 0.025], gain: 0.03, attack: 1.1, release: 1.8, twin: 4.5, spread: 0.6, space: 0.3, tone: 1100 },
  lead: { overtones: [1, 0.18, 0.05], gain: 0.03, attack: 0.09, release: 0.5, twin: 2.5, spread: 0.15, space: 0.6 },
  shimmer: { overtones: [1], gain: 0.012, attack: 1.6, release: 2.6, twin: 2, spread: 0.8, space: 0.9 },
  round: { overtones: [1, 0.55, 0.3, 0.14, 0.06], gain: 0.16, attack: 0.008, release: 0.08, spread: 0, space: 0.03, tone: 900 },
  keys: { overtones: [1, 0.24, 0.08, 0.14, 0.03], gain: 0.062, attack: 0.007, release: 1.3, twin: 3, spread: 0.5, space: 0.18, tone: 2600, pluck: true },
  spark: { overtones: [1, 0.1, 0.28, 0.04, 0.12, 0.02, 0.05], gain: 0.12, attack: 0.006, release: 0.9, spread: 0.7, space: 0.35, tone: 2400, pluck: true },
  glass: { overtones: [1, 0, 0.08, 0.16, 0, 0.05], gain: 0.11, attack: 0.005, release: 2.6, spread: 0.45, space: 0.5, pluck: true },
  strings: { overtones: [1, 0.55, 0.36, 0.26, 0.19, 0.14, 0.1, 0.07, 0.05, 0.03], gain: 0.035, attack: 0.9, release: 1.5, twin: 6, spread: 0.7, space: 0.35, tone: 1300 },
  bow: { overtones: [1, 0.5, 0.34, 0.22, 0.15, 0.1, 0.06, 0.03], gain: 0.15, attack: 0.03, release: 0.55, spread: 0.55, space: 0.3, tone: 1600, pluck: true },
  horn: { overtones: [1, 0.7, 0.5, 0.32, 0.2, 0.11, 0.06, 0.03], gain: 0.07, attack: 0.2, release: 0.7, twin: 3, spread: 0.3, space: 0.45, tone: 1200 },
  kick: { overtones: [1, 0.12], gain: 0.19, attack: 0.004, release: 0.24, spread: 0, space: 0, pluck: true, bend: 2.3 },
  drum: { overtones: [1, 0.35, 0.2, 0.08], gain: 0.17, attack: 0.009, release: 1.5, spread: 0.1, space: 0.4, pluck: true, bend: 1.3 },
  tick: { overtones: hiss(70, 180), gain: 0.3, attack: 0.004, release: 0.06, spread: 0.35, space: 0.05, pluck: true },
  brush: { overtones: hiss(28, 110), gain: 0.4, attack: 0.006, release: 0.16, spread: 0.12, space: 0.15, pluck: true },
};

/** Many high overtones of a very low note, some upside down: a soft shaker, without a recording. */
function hiss(low, high) {
  return Array.from({ length: high }, (_, i) => (i + 1 < low ? 0 : (i * i * 7 + i * 3) % 11 < 5 ? -1 : 1));
}
const HISS = 28; // The very low note.

/** Evenly spaced steps with a repeating pattern of weights. A weight of 0 is a rest. */
function pulse(beats, gap, length, pitches, weights = [1], chance = 1) {
  return Array.from({ length: Math.round(beats / gap) }, (_, i) => [i * gap, length, pitches[i % pitches.length], weights[i % weights.length], chance])
    .filter(([, , , weight]) => weight > 0);
}

/** The same tune, higher or lower. */
const shifted = (steps, pitch) => steps.map(([beat, length, note, ...rest]) => [beat, length, note + pitch, ...rest]);

// ---- Quiet Orbit: no beat. One 16-second breath per chord --------------------------------

const quiet = {
  id: 'quiet',
  name: 'Quiet Orbit',
  mood: 'Relaxing',
  about: 'Slow, warm chords and a sleepy tune. No beat at all.',
  seed: 2031,
  level: 0.88,
  breath: 16,
  tail: 6,
  // `tune` is the theme: a falling call, a rising answer, and a long way home.
  chords: [
    { bass: 37, pad: [56, 63, 65, 72], tones: [75, 77, 80, 82, 84], tune: [80, 77, 75] },
    { bass: 34, pad: [53, 61, 63, 68], tones: [73, 75, 77, 80, 82], tune: [77, 80, 82] },
    { bass: 42, pad: [61, 65, 68, 72], tones: [75, 77, 80, 82, 84], tune: [84, 82, 77] },
    { bass: 44, pad: [58, 61, 63, 68], tones: [73, 75, 77, 80, 82], tune: [80, 75] },
    { bass: 41, pad: [60, 63, 68, 70], tones: [72, 75, 80, 82, 84], tune: [75, 80, 82] },
    { bass: 42, pad: [58, 61, 68, 75], tones: [73, 75, 80, 82, 85], tune: [85, 82, 80] },
    { bass: 39, pad: [58, 61, 66, 70], tones: [73, 75, 77, 80, 82], tune: [82, 75, 73] },
    { bass: 44, pad: [58, 61, 63, 66], tones: [73, 75, 78, 80, 82], tune: [78, 75] },
  ],
  // One entry per breath. rest: no tune. sing: the tune. echo: the tune, answered an octave down.
  form: ['rest', 'sing', 'sing', 'sing', 'sing', 'sing', 'sing', 'sing', 'rest', 'echo', 'echo', 'echo', 'echo', 'echo', 'echo', 'echo', 'home'],
};

// ---- Uncharted Moons: seven quick beats to a bar, and chords from far-apart keys ------------

// The signal: up a little, up again, then a long look around. Each new world repeats it.
const SIGNAL = [[0, 3, 0], [3, 2, 3], [5, 7, 7], [14, 3, 5], [17, 2, 3], [19, 7, 0]];
const signal = (start, pitches) => SIGNAL.map(([beat, length], i) => [start + beat, length, pitches[i]]);

const moons = {
  id: 'moons',
  name: 'Uncharted Moons',
  mood: 'Exploring',
  about: 'Curious plucked notes in groups of seven, and a signal from each new world.',
  seed: 77,
  level: 1.05,
  beat: 0.3,
  meter: 7,
  tail: 6,
  chords: {
    F: { bass: 41, pad: [57, 60, 64, 67], tones: [69, 71, 76, 79, 83] },
    Ab: { bass: 44, pad: [60, 63, 67, 70], tones: [72, 74, 79, 82, 86] },
    Db: { bass: 37, pad: [56, 60, 63, 65], tones: [72, 75, 77, 84, 87] },
    Em: { bass: 40, pad: [59, 62, 66, 71], tones: [71, 74, 76, 78, 83] },
    Dm: { bass: 38, pad: [53, 57, 60, 67], tones: [69, 72, 74, 79, 81] },
    Bb: { bass: 34, pad: [57, 60, 62, 65], tones: [69, 72, 74, 77, 81] },
    Gm: { bass: 43, pad: [55, 58, 62, 65], tones: [70, 74, 77, 79, 86] },
    C: { bass: 36, pad: [58, 62, 65, 67], tones: [67, 70, 72, 74, 79] },
  },
  parts: {
    path: { on: 'spark', from: 'tones', bars: 2, steps: [
      [0, 3, 0], [1, 3, 2, 0.7], [2, 3, 1, 0.9], [3, 3, 3, 0.7], [4, 3, 2, 0.95], [5, 3, 4, 0.75], [6, 3, 1, 0.65],
      [7, 3, 0], [8, 3, 3, 0.7], [9, 3, 1, 0.9], [10, 3, 4, 0.75], [11, 3, 3, 0.95], [12, 3, 2, 0.7], [13, 3, 1, 0.65],
    ] },
    steps: { on: 'spark', from: 'tones', bars: 1, steps: [[0, 3, 0], [2, 3, 2, 0.8], [4, 3, 1, 0.9], [5, 3, 3, 0.6, 0.55]] },
    ground: { on: 'bass', from: 'bass', bars: 2, steps: [[0, 3.6, 0], [4, 2.4, 7, 0.7], [7, 3.6, 0, 0.9], [11, 1.3, 12, 0.5, 0.6], [12.5, 1.2, 7, 0.55]] },
    sky: { on: 'pad', from: 'pad', bars: 2, steps: [[0, 13.5, 0]] },
    signal: { on: 'lead', bars: 16, steps: [
      ...signal(0, [76, 79, 83, 81, 79, 76]), ...signal(28, [79, 82, 86, 84, 82, 79]),
      ...signal(56, [80, 84, 87, 84, 80, 75]), ...signal(84, [78, 83, 86, 81, 78, 71]),
    ] },
    wander: { on: 'lead', bars: 8, steps: [
      [0, 5, 77], [5, 2, 76], [7, 6.5, 72], [14, 5, 74], [19, 2, 72], [21, 6.5, 69],
      [28, 5, 70], [33, 2, 74], [35, 6.5, 77], [42, 5, 79], [47, 2, 77], [49, 6.5, 74],
    ] },
    // A ping every five beats never lines up with the sevens for long.
    ping: { on: 'glass', from: 'tones', bars: 5, steps: pulse(35, 5, 5, [4, 2, 3], [0.85, 0.6, 0.7], 0.75) },
    dust: { on: 'tick', bars: 1, steps: [[0, 0.3, HISS, 0.9], [2, 0.3, HISS, 0.55], [4, 0.3, HISS, 0.75], [5, 0.3, HISS, 0.35, 0.6], [6, 0.3, HISS, 0.45]] },
    tap: { on: 'drum', from: 'bass', bars: 2, steps: [[0, 3, 0, 0.5], [11, 2, 0, 0.3]] },
    glow: { on: 'shimmer', from: 'tones', bars: 4, steps: [[2, 9, 3], [16, 9, 4, 0.8]] },
  },
  form: [
    { bars: 8, chords: ['F', 'Ab'], hold: 4, play: { path: 0.8, glow: 1 }, level: [0.6, 0.85] },
    { bars: 16, chords: ['F', 'Ab', 'Db', 'Em'], hold: 4, play: { path: 0.85, ground: 0.9, sky: 0.7, ping: 0.8 }, level: 0.9 },
    { bars: 16, chords: ['F', 'Ab', 'Db', 'Em'], hold: 4, play: { path: 0.7, ground: 1, sky: 0.8, signal: 1, dust: 0.7 } },
    { bars: 16, chords: ['Dm', 'Bb', 'Gm', 'C'], hold: 2, play: { steps: 0.9, ground: 1, sky: 1, wander: 1, dust: 0.6, ping: 0.6 }, glow: [1, 1.5] },
    { bars: 16, chords: ['F', 'Ab', 'Db', 'Em'], hold: 4, play: { path: 0.75, ground: 1, sky: 0.8, signal: 1, dust: 0.8, tap: 1, ping: 0.7 }, glow: 1.3 },
    { bars: 12, chords: ['Db', 'F', 'Ab'], hold: 4, play: { sky: 1.3, ping: 1.2, glow: 1.3 }, level: [0.95, 0.8], glow: [0.9, 0.7] },
    { bars: 8, chords: ['Dm', 'Bb', 'Gm', 'C'], hold: 2, play: { steps: 0.9, ground: 0.9, sky: 1, wander: 0.9, tap: 0.8 }, level: [0.8, 1], glow: [0.8, 1.5] },
    { bars: 16, chords: ['F', 'Ab', 'Db', 'Em'], hold: 4, play: { path: 0.8, ground: 1, sky: 0.9, signal: 1.05, dust: 0.9, tap: 1.1, glow: 0.8 }, glow: 1.5 },
    { bars: 12, chords: ['F', 'Ab', 'Em'], hold: 4, play: { path: 0.75, sky: 0.8, ping: 0.8 }, level: [0.9, 0.7], glow: [1.2, 0.8] },
    { bars: 4, chords: ['F'], hold: 4, play: { steps: 0.8, sky: 0.9, glow: 1 }, level: [0.7, 0.4], glow: 0.8 },
  ],
};

// ---- Zero-G Groove: a soft funk bass line, with every other quick beat leaning late -----------

const GROOVE_BACKBEAT = [[1, 0.3, HISS], [3, 0.3, HISS]];
const groove = {
  id: 'groove',
  name: 'Zero-G Groove',
  mood: 'Funky',
  about: 'A bouncy bass line, bubbly keys and a cheeky tune that floats on top.',
  seed: 408,
  level: 1.07,
  beat: 0.6,
  meter: 4,
  swing: 0.22,
  tail: 5,
  chords: {
    Em: { bass: 40, pad: [55, 59, 62, 66], tones: [71, 74, 76, 79, 83] },
    A: { bass: 33, pad: [55, 59, 61, 66], tones: [71, 73, 76, 78, 83] },
    C: { bass: 36, pad: [55, 59, 62, 64], tones: [71, 74, 76, 79, 83] },
    Bm: { bass: 35, pad: [54, 57, 62, 64], tones: [69, 74, 76, 78, 81] },
    Am: { bass: 33, pad: [55, 60, 64, 69], tones: [69, 72, 76, 79, 81] },
    Bs: { bass: 35, pad: [57, 59, 64, 66], tones: [69, 71, 76, 78, 83] },
  },
  parts: {
    line: { on: 'round', from: 'bass', bars: 2, steps: [
      [0, 0.5, 0], [0.75, 0.2, 0, 0.6], [1.5, 0.22, 12, 0.75], [2.25, 0.2, 7, 0.7], [2.5, 0.42, 10, 0.85], [3.25, 0.2, 7, 0.5, 0.6], [3.5, 0.3, 9, 0.65],
      [4, 0.5, 0], [4.75, 0.2, 0, 0.6], [5.25, 0.2, 7, 0.55, 0.7], [5.5, 0.3, 10, 0.8], [6.5, 0.3, 12, 0.8], [6.75, 0.2, 10, 0.6], [7.25, 0.2, 7, 0.6], [7.5, 0.35, -2, 0.75],
    ] },
    stroll: { on: 'round', from: 'bass', bars: 1, steps: [[0, 0.7, 0], [1.5, 0.35, 0, 0.7], [2.5, 0.5, 7, 0.85], [3.5, 0.3, 12, 0.6, 0.8]] },
    float: { on: 'bass', from: 'bass', bars: 1, steps: [[0, 3.6, 0]] },
    stabs: { on: 'keys', from: 'pad', bars: 2, steps: [[0.75, 0.55, 0, 0.9], [2, 0.35, 0, 0.55, 0.7], [2.75, 0.8, 0], [4.75, 0.55, 0, 0.9], [6.5, 1.6, 0, 0.8]] },
    chords: { on: 'keys', from: 'pad', bars: 1, steps: [[0, 2.2, 0, 0.8], [2.5, 1.2, 0, 0.6]] },
    cloud: { on: 'pad', from: 'pad', bars: 1, steps: [[0, 3.8, 0]] },
    // The tune: a two-bar question with a skip in it, and an answer that settles.
    riff: { on: 'lead', bars: 8, steps: [
      [0.5, 0.35, 76], [1, 0.35, 79], [1.75, 0.8, 83], [3, 0.35, 81], [3.5, 0.9, 78], [5.5, 0.3, 76], [6, 1.5, 74],
      [8.5, 0.35, 73], [9, 0.35, 76], [9.75, 0.8, 79], [11, 0.35, 78], [11.5, 0.9, 76], [13.5, 0.3, 73], [14, 1.5, 71],
      [16.5, 0.35, 76], [17, 0.35, 79], [17.75, 0.8, 83], [19, 0.35, 81], [19.5, 0.9, 78], [21.5, 0.3, 81], [22, 1.5, 83],
      [24.5, 0.35, 85], [25, 0.35, 83], [25.75, 0.8, 81], [27, 0.35, 78], [27.5, 0.9, 76], [29.5, 0.3, 74], [30, 1.6, 76],
    ] },
    bridge: { on: 'lead', bars: 4, steps: [[0, 1.5, 79], [2, 1.5, 76], [4, 1.5, 78], [6, 1.5, 74], [8, 1.5, 76], [10, 1.5, 72], [12, 3, 78]] },
    bubbles: { on: 'spark', from: 'tones', bars: 2, steps: [
      [0.25, 0.8, 1, 0.7, 0.7], [1.25, 0.8, 3, 0.8, 0.8], [1.75, 0.8, 2, 0.6, 0.6], [2.25, 0.8, 4, 0.8, 0.8], [3.75, 0.8, 2, 0.6, 0.6],
      [4.25, 0.8, 3, 0.7, 0.7], [5, 0.8, 4, 0.8, 0.8], [5.75, 0.8, 1, 0.6, 0.6], [6.25, 0.8, 2, 0.7, 0.7], [7, 0.8, 3, 0.8, 0.8], [7.75, 0.8, 0, 0.6, 0.6],
    ] },
    drift: { on: 'glass', from: 'tones', bars: 3, steps: [[0.5, 3, 2, 0.6], [2, 3, 3, 0.5], [3.5, 3, 4, 0.6], [6, 3, 1, 0.5, 0.7], [7.5, 3, 3, 0.55, 0.8], [9, 3, 2, 0.5, 0.7]] },
    kick: { on: 'kick', bars: 2, steps: [[0, 0.5, 36], [1.75, 0.4, 36, 0.5, 0.7], [2.5, 0.5, 36, 0.8], [4, 0.5, 36], [6.5, 0.5, 36, 0.8], [7.25, 0.4, 36, 0.45, 0.5]] },
    backbeat: { on: 'brush', bars: 1, steps: GROOVE_BACKBEAT },
    shaker: { on: 'tick', bars: 1, steps: pulse(4, 0.25, 0.1, [HISS], [0.5, 0.2, 0.9, 0.3]) },
  },
  form: [
    { bars: 4, chords: ['Em', 'A'], hold: 2, play: { stabs: 0.9, shaker: 0.7 }, level: [0.8, 0.95], glow: [0.7, 1] },
    { bars: 4, chords: ['Em', 'A'], hold: 2, play: { stabs: 1, shaker: 0.8, line: 1, kick: 0.8 } },
    { bars: 16, chords: ['Em', 'A'], hold: 2, play: { stabs: 0.9, shaker: 0.9, line: 1, kick: 1, backbeat: 0.9, riff: 1 } },
    { bars: 8, chords: ['C', 'Bm', 'Am', 'Bs'], hold: 1, play: { chords: 0.9, stroll: 1, shaker: 0.8, kick: 0.8, backbeat: 0.8, bridge: 1, cloud: 0.5 } },
    { bars: 16, chords: ['Em', 'A'], hold: 2, play: { stabs: 0.9, shaker: 1, line: 1, kick: 1, backbeat: 1, riff: 0.95, bubbles: 0.8 }, glow: 1.2 },
    { bars: 12, chords: ['C', 'Em', 'Am', 'Bs'], hold: 3, play: { cloud: 1.2, float: 0.8, drift: 1 }, level: [0.95, 0.9], glow: [1.2, 0.8] },
    { bars: 8, chords: ['Em', 'A'], hold: 2, play: { line: 1.05, shaker: 0.9, bubbles: 1, kick: 0.9 }, level: [0.9, 1] },
    { bars: 8, chords: ['C', 'Bm', 'Am', 'Bs'], hold: 1, play: { chords: 0.9, stroll: 1, shaker: 0.9, kick: 0.9, backbeat: 0.9, bridge: 1, cloud: 0.6 }, glow: 1.2 },
    { bars: 16, chords: ['Em', 'A'], hold: 2, play: { stabs: 0.95, shaker: 1, line: 1, kick: 1, backbeat: 1, riff: 1, bubbles: 0.6 }, glow: 1.3 },
    { bars: 12, chords: ['Em', 'A'], hold: 2, play: { stabs: 0.9, line: 0.9, shaker: 0.7, bubbles: 0.8, cloud: 0.6 }, level: [0.95, 0.7], glow: [1.1, 0.7] },
    { bars: 4, chords: ['Em'], hold: 4, play: { chords: 0.8, cloud: 0.9, drift: 0.7 }, level: [0.7, 0.4], glow: 0.8 },
  ],
};

// ---- Music Box Moon: a slow lullaby in threes ---------------------------------------------------

const LULLABY = [
  [0, 2, 74], [2, 1, 71], [3, 2, 78], [5, 1, 74], [6, 1, 76], [7, 1, 79], [8, 1, 76], [9, 3, 75],
  [12, 2, 74], [14, 1, 79], [15, 2, 83], [17, 1, 79], [18, 1, 76], [19, 1, 72], [20, 1, 76], [21, 3, 69],
  [24, 2, 74], [26, 1, 71], [27, 2, 78], [29, 1, 81], [30, 1, 83], [31, 1, 79], [32, 1, 76], [33, 2, 75], [35, 1, 72],
  [36, 2, 71], [38, 1, 74], [39, 2, 76], [41, 1, 79], [42, 2, 76], [44, 1, 72], [45, 3, 74],
];
const LULLABY_CHORDS = ['G', 'Bm', 'C', 'Cm', 'Gd', 'Em', 'Am', 'Ds', 'G', 'Bm', 'C', 'Cm', 'Gd', 'Em', 'Am', 'D'];
const box = {
  id: 'box',
  name: 'Music Box Moon',
  mood: 'Dreamy',
  about: 'A slow lullaby on tiny bells that turns round and round in threes.',
  seed: 63,
  level: 1.08,
  beat: 0.9,
  meter: 3,
  tail: 6,
  chords: {
    G: { bass: 43, pad: [59, 62, 67], tones: [67, 71, 74, 79] },
    Bm: { bass: 47, pad: [57, 62, 66], tones: [66, 69, 74, 78] },
    C: { bass: 36, pad: [55, 59, 64], tones: [67, 71, 76, 79] },
    Cm: { bass: 36, pad: [57, 60, 63], tones: [67, 72, 75, 81] },
    Gd: { bass: 38, pad: [59, 62, 67], tones: [67, 71, 74, 79] },
    Em: { bass: 40, pad: [55, 59, 62], tones: [67, 71, 74, 76] },
    Am: { bass: 45, pad: [55, 60, 64], tones: [67, 69, 72, 76] },
    Ds: { bass: 38, pad: [55, 57, 62], tones: [67, 69, 74, 79] },
    D: { bass: 38, pad: [54, 57, 60], tones: [66, 69, 72, 74] },
    Eb: { bass: 39, pad: [55, 58, 62], tones: [67, 70, 74, 79] },
    Bb: { bass: 38, pad: [58, 62, 65], tones: [70, 74, 77, 82] },
    Cs: { bass: 36, pad: [55, 58, 63], tones: [67, 70, 75, 79] },
  },
  parts: {
    rock: { on: 'glass', from: 'tones', bars: 2, steps: [[1, 2.4, 1, 0.5], [2, 2, 2, 0.42], [4, 2.4, 2, 0.5], [5, 2, 0, 0.42], [2.5, 1.5, 3, 0.25, 0.3]] },
    low: { on: 'bass', from: 'bass', bars: 1, steps: [[0, 2.5, 0]] },
    blanket: { on: 'pad', from: 'pad', bars: 1, steps: [[0, 2.8, 0]] },
    long: { on: 'pad', from: 'pad', bars: 2, steps: [[0, 5.7, 0]] },
    bells: { on: 'glass', bars: 16, steps: LULLABY.map(([beat, length, note, ...rest]) => [beat, length + 1.5, note, ...rest]) },
    hum: { on: 'lead', bars: 16, steps: LULLABY.map(([beat, length, note]) => [beat, length * 0.92, note]) },
    over: { on: 'lead', bars: 8, steps: [
      [0, 2.9, 79], [3, 1.9, 77], [5, 0.95, 74], [6, 2.9, 77], [9, 1.9, 74], [11, 0.95, 70],
      [12, 2.9, 75], [15, 1.9, 72], [17, 0.95, 75], [18, 2.9, 74], [21, 2.8, 69],
    ] },
    twinkle: { on: 'glass', from: 'tones', bars: 4, steps: [[1.5, 3, 7, 0.45, 0.6], [4.5, 3, 6, 0.4, 0.6], [7.5, 3, 5, 0.45, 0.6], [10.5, 3, 7, 0.4, 0.6]] },
    glow: { on: 'shimmer', from: 'tones', bars: 2, steps: [[0.5, 3, 3, 0.9]] },
  },
  form: [
    { bars: 8, chords: LULLABY_CHORDS, hold: 1, play: { rock: 1, low: 0.7 }, level: [0.7, 0.95] },
    { bars: 16, chords: LULLABY_CHORDS, hold: 1, play: { rock: 0.9, low: 0.8, bells: 1, blanket: 0.5 } },
    { bars: 16, chords: LULLABY_CHORDS, hold: 1, play: { rock: 0.9, low: 0.9, hum: 0.9, blanket: 0.8, twinkle: 1 }, glow: 1.1 },
    { bars: 8, chords: ['Eb', 'Bb', 'Cs', 'Ds'], hold: 2, play: { rock: 0.8, low: 0.9, over: 0.9, long: 1.1, glow: 1 }, glow: [0.9, 1.3] },
    { bars: 16, chords: LULLABY_CHORDS, hold: 1, play: { rock: 0.8, low: 0.9, bells: 1, hum: 0.45, blanket: 0.8 }, glow: 1.2 },
    { bars: 8, chords: ['Eb', 'Bb', 'Cs', 'Ds'], hold: 2, play: { low: 0.8, long: 1.2, twinkle: 1.3, glow: 1.2 }, level: [0.95, 0.85], glow: [1.2, 0.8] },
    { bars: 16, chords: LULLABY_CHORDS, hold: 1, play: { rock: 0.8, low: 0.8, bells: 0.9, blanket: 0.6, twinkle: 0.8 }, level: [0.95, 0.85] },
    { bars: 6, chords: ['G', 'Cm'], hold: 1, play: { rock: 0.9, low: 0.7, blanket: 0.5 }, level: [0.8, 0.55], glow: 0.8 },
    { bars: 2, chords: ['G'], hold: 2, play: { rock: 0.8, low: 0.6, long: 0.8, glow: 1 }, level: [0.55, 0.4], glow: 0.7 },
  ],
};

// ---- Comet Trail: straight, fast and gentle, over chords that last four bars ------------------------

const comet = {
  id: 'comet',
  name: 'Comet Trail',
  mood: 'Uplifting',
  about: 'A steady, sparkling ride with a long tune that keeps climbing.',
  seed: 112,
  level: 1,
  beat: 0.536,
  meter: 4,
  tail: 6,
  chords: {
    D: { bass: 38, pad: [54, 57, 61, 64], tones: [66, 69, 73, 76, 81] },
    Fs: { bass: 42, pad: [57, 61, 64, 68], tones: [68, 73, 76, 80, 85] },
    E: { bass: 40, pad: [57, 59, 64, 66], tones: [66, 69, 71, 76, 78] },
    A: { bass: 37, pad: [57, 59, 64, 69], tones: [69, 71, 76, 81, 83] },
    Bm: { bass: 35, pad: [54, 57, 62, 66], tones: [66, 69, 74, 78, 81] },
    Cs: { bass: 37, pad: [56, 59, 64, 68], tones: [68, 71, 76, 80, 83] },
  },
  parts: {
    trail: { on: 'spark', from: 'tones', bars: 2, steps: pulse(8, 0.25, 0.9, [
      0, 2, 4, 2, 1, 3, 4, 3, 0, 2, 4, 2, 1, 3, 2, 3, 0, 2, 3, 2, 1, 4, 3, 4, 0, 3, 4, 2, 1, 3, 2, 1,
    ], [0.95, 0.5, 0.7, 0.5]) },
    engine: { on: 'round', from: 'bass', bars: 1, steps: pulse(4, 0.5, 0.42, [0], [0.45, 0.7, 0.55, 0.7]) },
    sail: { on: 'pad', from: 'pad', bars: 2, steps: [[0, 7.6, 0]] },
    // Four bars per chord. Each line starts a little higher than the one before.
    climb: { on: 'lead', bars: 16, steps: [
      [0, 2.9, 76], [3, 0.9, 78], [4, 3.8, 73], [8, 2.9, 71], [11, 0.9, 73], [12, 3.5, 69],
      [16, 2.9, 80], [19, 0.9, 83], [20, 3.8, 76], [24, 2.9, 73], [27, 0.9, 76], [28, 3.5, 73],
      [32, 2.9, 78], [35, 0.9, 76], [36, 3.8, 71], [40, 1.9, 73], [42, 1.9, 76], [44, 3.8, 78],
      [48, 2.9, 81], [51, 0.9, 83], [52, 5.5, 85], [60, 3.5, 76],
    ] },
    lift: { on: 'lead', bars: 8, steps: [[0, 5.8, 74], [6, 1.8, 78], [8, 5.8, 76], [14, 1.8, 80], [16, 5.8, 78], [22, 1.8, 81], [24, 7, 83]] },
    stars: { on: 'glass', from: 'tones', bars: 4, steps: [[0, 4, 4, 0.95], [3.5, 4, 3, 0.8], [6, 4, 2, 0.8, 0.7], [9.5, 4, 3, 0.8], [12, 4, 4, 0.9], [14.5, 4, 1, 0.7, 0.6]] },
    pulse: { on: 'kick', bars: 1, steps: [[0, 0.5, 36], [2, 0.5, 36, 0.85]] },
    clap: { on: 'brush', bars: 2, steps: [[2, 0.3, HISS, 0.8], [6, 0.3, HISS, 0.8], [7.5, 0.2, HISS, 0.35, 0.5]] },
    wind: { on: 'tick', bars: 1, steps: pulse(4, 0.5, 0.12, [HISS], [0.35, 0.9]) },
    haze: { on: 'shimmer', from: 'tones', bars: 4, steps: [[0, 6, 3], [8, 6, 4, 0.8]] },
  },
  form: [
    { bars: 8, chords: ['D', 'Fs'], hold: 4, play: { trail: 1, haze: 1 }, level: [0.7, 1], glow: [0.6, 1] },
    { bars: 16, chords: ['D', 'Fs', 'E', 'A'], hold: 4, play: { trail: 0.9, sail: 0.8, engine: 0.9, wind: 0.6 }, glow: [0.8, 1] },
    { bars: 16, chords: ['D', 'Fs', 'E', 'A'], hold: 4, play: { trail: 0.75, sail: 0.9, engine: 1, wind: 0.8, pulse: 0.9, climb: 1 } },
    { bars: 8, chords: ['Bm', 'Cs', 'D', 'E'], hold: 2, play: { trail: 0.8, sail: 1.1, engine: 1, wind: 0.8, pulse: 0.8, lift: 1 }, glow: [1, 1.5] },
    { bars: 16, chords: ['D', 'Fs', 'E', 'A'], hold: 4, play: { trail: 0.8, sail: 0.9, engine: 1, wind: 1, pulse: 1, clap: 0.9, climb: 1 }, glow: 1.3 },
    { bars: 16, chords: ['Bm', 'D', 'Fs', 'E'], hold: 4, play: { sail: 1.3, stars: 1, haze: 1.2 }, level: [0.95, 0.85], glow: [1.1, 0.7] },
    { bars: 8, chords: ['Bm', 'Cs', 'D', 'E'], hold: 2, play: { trail: 0.8, sail: 1, engine: 0.9, wind: 0.7, lift: 0.9 }, level: [0.7, 1], glow: [0.7, 1.5] },
    { bars: 16, chords: ['D', 'Fs', 'E', 'A'], hold: 4, play: { trail: 0.85, sail: 1, engine: 1, wind: 1, pulse: 1, clap: 1, climb: 1, haze: 0.8 }, glow: 1.5 },
    { bars: 12, chords: ['D', 'Fs', 'E'], hold: 4, play: { trail: 0.85, sail: 0.9, engine: 0.8, stars: 0.7 }, level: [0.9, 0.65], glow: [1.2, 0.7] },
    { bars: 4, chords: ['D'], hold: 4, play: { sail: 1, stars: 0.8, haze: 1 }, level: [0.7, 0.4], glow: 0.7 },
  ],
};

// ---- Giants Rising: a whisper that grows into the biggest sound in the set ----------------------------

const RISE = [
  [0, 2.9, 69], [3, 0.9, 72], [4, 1.9, 74], [6, 1.9, 69], [8, 2.9, 70], [11, 0.9, 72], [12, 3.7, 65],
  [16, 2.9, 72], [19, 0.9, 74], [20, 1.9, 77], [22, 1.9, 72], [24, 1.9, 76], [26, 1.9, 74], [28, 3.7, 67],
  [32, 2.9, 70], [35, 0.9, 74], [36, 1.9, 79], [38, 1.9, 74], [40, 2.9, 77], [43, 0.9, 76], [44, 3.7, 69],
  [48, 2.9, 74], [51, 0.9, 77], [52, 3.7, 82], [56, 3.8, 81], [60, 3.6, 76],
];
const RISE_CHORDS = ['Dm', 'Dm', 'Bb', 'Bb', 'F', 'F', 'C', 'C', 'Gm', 'Gm', 'Df', 'Df', 'Bb', 'Bb', 'As', 'A'];
const giants = {
  id: 'giants',
  name: 'Giants Rising',
  mood: 'Epic',
  about: 'Low horns and strings that start as a whisper and grow to a big, bright finish.',
  seed: 1610,
  level: 1,
  beat: 0.79,
  meter: 4,
  tail: 8,
  chords: {
    Dm: { bass: 38, pad: [57, 62, 65, 69], tones: [62, 65, 69, 74] },
    Bb: { bass: 34, pad: [58, 62, 65, 70], tones: [62, 65, 70, 74] },
    F: { bass: 41, pad: [57, 60, 65, 72], tones: [60, 65, 69, 72] },
    C: { bass: 40, pad: [55, 60, 64, 67], tones: [60, 64, 67, 72] },
    Gm: { bass: 43, pad: [55, 58, 62, 70], tones: [62, 67, 70, 74] },
    Df: { bass: 41, pad: [57, 62, 65, 69], tones: [62, 65, 69, 74] },
    As: { bass: 33, pad: [57, 62, 64, 69], tones: [62, 64, 69, 74] },
    A: { bass: 33, pad: [57, 61, 64, 69], tones: [61, 64, 69, 73] },
    Cu: { bass: 36, pad: [60, 64, 67, 72], tones: [64, 67, 72, 76] },
    D: { bass: 38, pad: [62, 66, 69, 74], tones: [66, 69, 74, 78] },
  },
  parts: {
    deep: { on: 'bass', from: 'bass', bars: 1, steps: [[0, 3.8, 0]] },
    choir: { on: 'strings', from: 'pad', bars: 1, steps: [[0, 3.7, 0]] },
    drone: { on: 'pad', from: 'pad', bars: 2, steps: [[0, 7.5, 0]] },
    // Quick bowed notes, pressing forward in eights.
    march: { on: 'bow', from: 'tones', bars: 1, steps: pulse(4, 0.5, 0.75, [0, 1, 2, 1, 3, 1, 2, 1], [1, 0.6, 0.75, 0.6, 0.9, 0.6, 0.75, 0.6]) },
    rise: { on: 'horn', bars: 16, steps: RISE },
    crown: { on: 'lead', bars: 16, steps: shifted(RISE, 12) },
    thunder: { on: 'drum', from: 'bass', bars: 2, steps: [[0, 2.5, 0], [3.5, 1, 0, 0.45], [4, 2, 0, 0.8], [6.5, 1, 0, 0.4, 0.7], [7, 1, 0, 0.5], [7.5, 1, 0, 0.6]] },
    knock: { on: 'drum', from: 'bass', bars: 2, steps: [[0, 2.5, 0, 0.8], [4, 2, 0, 0.45, 0.6]] },
    dust: { on: 'shimmer', from: 'tones', bars: 2, steps: [[0, 5, 6, 0.55], [4, 4, 7, 0.45]] },
    lone: { on: 'glass', bars: 8, steps: [[0, 4, 81], [3, 3, 84], [4, 4, 86], [8, 4, 81], [16, 4, 84], [19, 3, 86], [20, 4, 88], [24, 4, 86]] },
  },
  form: [
    { bars: 8, chords: ['Dm', 'Bb', 'F', 'C'], hold: 2, play: { drone: 1.2, march: 0.6, deep: 0.5, dust: 1 }, level: [0.75, 0.8], glow: [0.6, 0.8] },
    { bars: 16, chords: RISE_CHORDS, hold: 1, play: { drone: 1, march: 0.65, rise: 0.85, deep: 0.8 }, level: [0.8, 0.85], glow: [0.7, 0.9] },
    { bars: 16, chords: RISE_CHORDS, hold: 1, play: { choir: 0.8, march: 0.75, rise: 0.95, deep: 0.9, knock: 0.8 }, level: [0.85, 0.95], glow: [0.9, 1.2] },
    { bars: 8, chords: ['Dm', 'F', 'C', 'Dm'], hold: 2, play: { drone: 1.2, lone: 1, dust: 1, deep: 0.5 }, level: [0.85, 0.75], glow: [0.9, 0.6] },
    { bars: 8, chords: ['Bb', 'C', 'Dm', 'F'], hold: 1, play: { choir: 0.85, march: 0.85, deep: 1, thunder: 0.7 }, level: [0.7, 0.95], glow: [0.6, 1.5] },
    { bars: 16, chords: RISE_CHORDS, hold: 1, play: { choir: 0.9, march: 0.85, rise: 1, crown: 0.5, deep: 1, thunder: 0.9 }, level: [0.95, 1.05], glow: [1.4, 1.7] },
    { bars: 8, chords: ['Bb', 'Cu', 'D', 'D'], hold: 1, play: { choir: 1, march: 0.8, deep: 1, thunder: 0.9, dust: 1 }, level: [1, 1.05], glow: 1.8 },
    { bars: 4, chords: ['D'], hold: 4, play: { choir: 0.9, deep: 0.9, knock: 0.7, dust: 1 }, level: [0.9, 0.45], glow: [1.5, 0.8] },
  ],
};

/** In playing order: a calm start, then a different mood each time. */
export const SCORES = [quiet, moons, groove, box, comet, giants];
