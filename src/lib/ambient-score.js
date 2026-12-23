// The space music as plain data: which soft notes sound, when and how loudly.
// Original to Orbit Atlas. Pure and seeded, so phrase 12 is always phrase 12.

export const PHRASE_SECONDS = 16;

// MIDI note numbers. `tones` are the high notes that sit well over each chord.
const CHORDS = [
  { bass: 37, pad: [56, 63, 65, 72], tones: [75, 77, 80, 82, 84] },
  { bass: 34, pad: [53, 61, 63, 68], tones: [73, 75, 77, 80, 82] },
  { bass: 42, pad: [61, 65, 68, 72], tones: [75, 77, 80, 82, 84] },
  { bass: 44, pad: [58, 61, 63, 68], tones: [73, 75, 77, 80, 82] },
  { bass: 41, pad: [60, 63, 68, 70], tones: [72, 75, 80, 82, 84] },
  { bass: 42, pad: [58, 61, 68, 75], tones: [73, 75, 80, 82, 85] },
  { bass: 39, pad: [58, 61, 66, 70], tones: [73, 75, 77, 80, 82] },
  { bass: 44, pad: [58, 61, 63, 66], tones: [73, 75, 78, 80, 82] },
];
export const CYCLE_PHRASES = CHORDS.length;

export const noteToHertz = (note) => 440 * 2 ** ((note - 69) / 12);

/** Mulberry32: small, repeatable and good enough for choosing notes. */
function randomFrom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * One 16-second phrase. Voice times are seconds from the start of the phrase,
 * and voices ring on into the next one, so chords melt together.
 */
export function phraseAt(index, seed = 1) {
  const chord = CHORDS[index % CYCLE_PHRASES];
  const random = randomFrom(Math.imul(index + 1, 0x9e3779b1) ^ Math.imul(seed, 0x85ebca6b));
  const between = (low, high) => low + (high - low) * random();
  const voices = [];
  const add = (layer, note, voice) => voices.push({ layer, note, frequency: noteToHertz(note), pan: 0, cents: 0, ...voice });
  // The very first chord arrives sooner, so pressing the switch gets an answer.
  const attack = index === 0 ? 1.8 : 5;

  add('bass', chord.bass, { start: 0, attack, hold: PHRASE_SECONDS - attack - 1, release: 6, gain: 0.1 });

  // Sometimes one low chord note floats up an octave, so a cycle is not a copy of the last.
  // It only goes where it has room: right beside another note it would grate.
  const free = chord.pad.filter((note) => note < 66 && chord.pad.every((other) => Math.abs(note + 12 - other) > 1));
  const lifted = random() < 0.4 ? free[Math.floor(random() * free.length)] : null;
  chord.pad.forEach((note) => {
    const pitch = note === lifted ? note + 12 : note;
    const drift = between(3, 6);
    for (const side of [-1, 1]) {
      add('pad', pitch, { cents: side * drift, pan: side * between(0.25, 0.75), start: 0, attack, hold: PHRASE_SECONDS - attack - 1, release: 6, gain: 0.05 });
    }
  });

  // A slow tune: two or three notes, each a small step from the last.
  let step = Math.floor(random() * chord.tones.length);
  let start = between(2, 4.5);
  for (let count = random() < 0.5 ? 2 : 3; count > 0; count -= 1) {
    add('lead', chord.tones[step], { start, attack: 1.4, hold: between(0.4, 1.2), release: 5, gain: 0.05, pan: between(-0.35, 0.35) });
    start += between(3.4, 5.2);
    step += random() < 0.5 ? -1 : 1;
    if (step < 0 || step >= chord.tones.length) step = step < 0 ? 1 : chord.tones.length - 2;
  }

  // Shimmer: nearly matching pairs an octave higher that slowly beat together.
  for (let i = 0; i < 3; i += 1) {
    const note = chord.tones[Math.floor(random() * chord.tones.length)] + 12;
    const place = between(0.4, 0.9) * (i % 2 ? -1 : 1);
    const begin = between(0.5, 3) + i * 3.8;
    for (const side of [-1, 1]) {
      add('shimmer', note, { cents: side * between(1, 2.4), pan: place, start: begin, attack: 3, hold: 0.8, release: 5, gain: 0.011 });
    }
  }

  return { index, start: index * PHRASE_SECONDS, warmth: between(850, 1700), voices };
}
