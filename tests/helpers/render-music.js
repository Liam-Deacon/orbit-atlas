// Plays tracks, or excerpts of them, through the graph the app really builds, and measures
// the result. Used by the soundtrack-*.test.js files, which run side by side.

import assert from 'node:assert/strict';
import { TRACKS } from '../../src/lib/ambient-score.js';
import { createSoundscape } from '../../src/ui/ambient-music.js';
import { OfflineAudio } from './offline-audio.js';

export const named = (id) => TRACKS.find((track) => track.id === id);

/** Part of a track, played as if it were a whole one. */
export const excerpt = (track, from, count = track.passages - from) => ({ ...track, passages: count, passage: (i, take) => track.passage(from + i, take) });

/** Without the shaker sounds: noise is all sudden steps, and would hide a click. */
export const plain = (track) => ({
  ...track,
  passage: (i, take) => {
    const passage = track.passage(i, take);
    return { ...passage, voices: passage.voices.filter(({ layer }) => layer !== 'tick' && layer !== 'brush') };
  },
});

/** Plays these tracks one after another at top volume. */
export function play(tracks) {
  const context = new OfflineAudio();
  const queue = [...tracks];
  const sound = createSoundscape(context, () => queue.shift() ?? tracks.at(-1));
  sound.fade.value = 1;
  sound.volume.value = 1;
  return { context, sound, render: (seconds) => context.render(seconds, (time) => sound.scheduleUntil(time + 1)) };
}

/** Two renders as one, so that a step exactly where they meet is measured too. */
export const join = (first, second) => first.map((side, i) => Float32Array.from([...side, ...second[i]]));

export const decibels =(level) => 20 * Math.log10(level);

/** Average (dBFS) and largest level, constant offset, and the biggest sudden step. */
export function measure(channels, from = 0, to = channels[0].length) {
  let total = 0;
  let sum = 0;
  let peak = 0;
  let jump = 0;
  for (const channel of channels) {
    for (let i = from; i < to; i += 1) {
      sum += channel[i];
      total += channel[i] ** 2;
      peak = Math.max(peak, Math.abs(channel[i]));
      // This sum cancels slow tones, so what is left over is sudden steps.
      if (i > from + 3) jump = Math.max(jump, Math.abs(channel[i] - 4 * channel[i - 1] + 6 * channel[i - 2] - 4 * channel[i - 3] + channel[i - 4]));
    }
  }
  const count = channels.length * (to - from);
  assert.ok(Number.isFinite(sum), 'no broken samples');
  return { rms: decibels(Math.sqrt(total / count)), peak, offset: Math.abs(sum / count), jump };
}
