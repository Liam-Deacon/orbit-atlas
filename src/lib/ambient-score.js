// Turns the pieces written in src/data/soundtrack.js into notes: what sounds, when and
// how loudly. Original to Orbit Atlas. Pure and seeded, so bar 12 is always bar 12.
//
// A piece is played as passages (one bar, or one breath of Quiet Orbit). The tune, chords
// and form never change. `take` counts how often a piece has come round: each take varies
// the ornaments, touch and timing a little, and take 3 is always the same take 3.

import { INSTRUMENTS, SCORES } from '../data/soundtrack.js';

const LOOSE = 0.008; // Seconds a player may be late, so nothing sounds like a machine.
const STRUM = 0.007;

export const noteToHertz = (note) => 440 * 2 ** ((note - 69) / 12);

/** Mulberry32: small, repeatable and good enough for choosing notes. */
export function randomFrom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const diceFor = (seed, index, take) => randomFrom(Math.imul(index + 1, 0x9e3779b1) ^ Math.imul(seed, 0x85ebca6b) ^ Math.imul(take, 0xc2b2ae35));

const along = (range, progress) => (Array.isArray(range) ? range[0] + (range[1] - range[0]) * progress : range);

// ---- Quiet Orbit -------------------------------------------------------------------

/** One slow chord. Voices ring on into the next breath, so chords melt together. */
function breathe(score, index, random) {
  const between = (low, high) => low + (high - low) * random();
  const chord = score.chords[index % score.chords.length];
  const does = score.form[index];
  const voices = [];
  const add = (layer, note, voice) => voices.push({ layer, note, frequency: noteToHertz(note), pan: 0, cents: 0, ...voice });
  // The very first chord arrives sooner, so pressing the switch gets an answer.
  const attack = index === 0 ? 1.8 : 5;
  const hold = score.breath - attack - 1;

  add('bass', chord.bass, { start: 0, attack, hold, release: 6, gain: 0.1 });

  // Sometimes one low chord note floats up an octave, so a repeat is not a copy.
  // It only goes where it has room: right beside another note it would grate.
  const free = chord.pad.filter((note) => note < 66 && chord.pad.every((other) => Math.abs(note + 12 - other) > 1));
  const lifted = random() < 0.4 ? free[Math.floor(random() * free.length)] : null;
  for (const note of chord.pad) {
    const drift = between(3, 6);
    for (const side of [-1, 1]) {
      add('pad', note === lifted ? note + 12 : note, { cents: side * drift, pan: side * between(0.25, 0.75), start: 0, attack, hold, release: 6, gain: 0.05 });
    }
  }

  if (does === 'sing' || does === 'echo') {
    let start = between(2, 4);
    for (const note of chord.tune) {
      const voice = { start, attack: 1.4, hold: between(0.4, 1.2), release: 5, gain: 0.05, pan: between(-0.35, 0.35) };
      add('lead', note, voice);
      if (does === 'echo') add('lead', note - 12, { ...voice, start: start + 1.9, gain: 0.03, pan: -voice.pan });
      start += between(3.4, 4.6);
    }
  }

  // Shimmer: nearly matching pairs an octave higher that slowly beat together.
  for (let i = 0; i < 3; i += 1) {
    const note = chord.tones[Math.floor(random() * chord.tones.length)] + 12;
    const place = between(0.4, 0.9) * (i % 2 ? -1 : 1);
    const start = between(0.5, 3) + i * 3.8;
    for (const side of [-1, 1]) {
      add('shimmer', note, { cents: side * between(1, 2.4), pan: place, start, attack: 3, hold: 0.8, release: 5, gain: 0.011 });
    }
  }
  return { voices, glow: between(0.77, 1.55) };
}

// ---- The pieces written in bars ----------------------------------------------------------

function pitches({ from }, chord, pitch) {
  switch (from) {
    case 'bass': return [chord.bass + pitch];
    case 'pad': return chord.pad.map((note) => note + pitch);
    case 'tones': return [chord.tones[pitch % chord.tones.length] + 12 * Math.floor(pitch / chord.tones.length)];
    default: return [pitch];
  }
}

function playBar(score, { section, bar }, random) {
  const chord = score.chords[section.chords[Math.floor(bar / section.hold) % section.chords.length]];
  const voices = [];
  for (const [name, loudness] of Object.entries(section.play)) {
    const part = score.parts[name];
    const instrument = INSTRUMENTS[part.on];
    const first = (bar % part.bars) * score.meter;
    for (const [beat, length, pitch, weight = 1, chance = 1] of part.steps) {
      const place = beat - first;
      if (place < 0 || place >= score.meter) continue;
      // Every die is rolled for every step, so leaving one out never changes its neighbours.
      const plays = random() < chance;
      const touch = 0.94 + 0.12 * random();
      const late = LOOSE * random();
      const lean = random() * 2 - 1;
      if (!plays) continue;

      const swing = Math.round(beat * 4) % 2 ? (score.swing ?? 0) / 4 : 0;
      const start = (place + swing) * score.beat + late;
      const seconds = length * score.beat;
      const attack = Math.min(instrument.attack, seconds * 0.6);
      const gain = instrument.gain * weight * loudness * touch * along(section.level ?? 1, (bar + place / score.meter) / section.bars);
      const shape = instrument.pluck
        ? { attack, hold: 0, release: Math.min(instrument.release, seconds), pluck: true, bend: instrument.bend }
        : { attack, hold: seconds - attack, release: instrument.release };
      pitches(part, chord, pitch).forEach((note, i, all) => {
        const pan = instrument.spread * (all.length > 1 ? (2 * i) / (all.length - 1) - 1 : lean);
        // Plucked chords are strummed a little. All at once, their waves line up and thump.
        const strum = instrument.pluck ? i * STRUM : 0;
        const voice = { layer: part.on, part: name, note, frequency: noteToHertz(note), start: start + strum, gain, ...shape };
        if (!instrument.twin) voices.push({ ...voice, pan, cents: 0 });
        else for (const side of [-1, 1]) voices.push({ ...voice, pan: pan * 0.7 + side * instrument.spread * 0.3, cents: side * instrument.twin });
      });
    }
  }
  return { voices, glow: along(section.glow ?? 1, bar / section.bars) };
}

/**
 * Makes a written piece playable.
 * `passage(index, take)` gives { seconds, voices, glow }. Voice times count from the start
 * of the passage. `glow` says how open the filters should be by its end. The last passage
 * includes the tail, so every note of the piece is over within `seconds`.
 */
export function compose(score) {
  const plan = score.breath ? score.form : score.form.flatMap((section) => Array.from({ length: section.bars }, (_, bar) => ({ section, bar })));
  const length = score.breath ?? score.beat * score.meter;
  const { id, name, mood, about, level, seed, tail } = score;
  return {
    id, name, mood, about, level,
    passages: plan.length,
    seconds: plan.length * length + tail,
    instruments: score.breath ? ['bass', 'pad', 'lead', 'shimmer'] : [...new Set(Object.values(score.parts).map((part) => part.on))],
    passage(index, take = 0) {
      const random = diceFor(seed, index, take);
      const played = score.breath ? breathe(score, index, random) : playBar(score, plan[index], random);
      return { ...played, seconds: length + (index === plan.length - 1 ? tail : 0) };
    },
  };
}

export const TRACKS = SCORES.map(compose);
export const SOUNDTRACK_SECONDS = TRACKS.reduce((sum, track) => sum + track.seconds, 0);

// ---- What plays next -----------------------------------------------------------------------

/** order: top to bottom, then round again. shuffle: a new mix each round. one: repeat it. */
export const MODES = ['order', 'shuffle', 'one'];

export function createPlaylist(tracks = TRACKS, random = Math.random) {
  let mode = MODES[0];
  let chosen = null;
  let bag = null; // Shuffled tracks still to come. null: start a new mix.

  const mix = (list) => {
    const mixed = [...list];
    for (let i = mixed.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }
    return mixed;
  };

  return {
    get mode() { return mode; },
    setMode(next) {
      if (!MODES.includes(next)) return;
      mode = next;
      bag = null;
    },
    /** The next track will be this one, whatever the mode. Returns false if there is no such track. */
    choose(id) {
      chosen = tracks.find((track) => track.id === id) ?? null;
      bag = null;
      return Boolean(chosen);
    },
    /** What follows `last`, or what to open with if nothing has played yet. */
    next(last = null) {
      if (chosen) {
        const track = chosen;
        chosen = null;
        return track;
      }
      if (mode === 'one') return last ?? tracks[0];
      if (mode === 'order') return tracks[(tracks.indexOf(last) + 1) % tracks.length];
      // A mix that starts mid-way leaves out what has just played. Later mixes hold every
      // track, and never open with the one that closed the last mix.
      if (!bag) bag = mix(tracks.filter((track) => track !== last));
      if (!bag.length) {
        bag = mix(tracks);
        if (bag[0] === last) bag.push(bag.shift());
      }
      return bag.shift();
    },
  };
}
