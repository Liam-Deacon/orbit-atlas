// Moving from one track to another: no clicks, no holes, and nothing left behind.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SOUNDTRACK_SECONDS, TRACKS, createPlaylist } from '../src/lib/ambient-score.js';
import { CHANGE, KNEE, createSoundscape } from '../src/ui/ambient-music.js';
import { OfflineAudio } from './helpers/offline-audio.js';
import { excerpt, join, measure, named, plain, play } from './helpers/render-music.js';

test('each track gives way to the next without a click, a clash of levels or a hole', (t) => {
  TRACKS.forEach((track, i) => {
    const next = TRACKS[(i + 1) % TRACKS.length];
    const closing = track.id === 'quiet' ? 1 : 2;
    const ending = excerpt(track, track.passages - closing);
    const lead = Array.from({ length: closing }, (_, n) => ending.passage(n).seconds).reduce((a, b) => a + b, 0);
    const { context, sound, render } = play([plain(ending), plain(next)]);
    const before = render(lead);
    assert.equal(sound.now.track.id, track.id);
    const after = render(6);
    assert.equal(sound.now.track.id, next.id);
    const { sampleRate } = context;
    const { peak, jump } = measure(join(before, after));
    assert.ok(peak < KNEE);
    assert.ok(jump < 0.06, `${track.name} to ${next.name}: step ${jump}`); // A step of 0.02 would already reach 0.06.
    const last = measure(before, before[0].length - sampleRate / 2).rms;
    assert.ok(last < -38, `${track.name} has faded away by its end (${last.toFixed(1)} dBFS)`);
    const first = measure(after, 0, 3 * sampleRate).rms;
    assert.ok(first > -45, `${next.name} is heard within 3 seconds (${first.toFixed(1)} dBFS)`);
    t.diagnostic(`${track.name} → ${next.name}: ${last.toFixed(0)} dBFS at the join, then ${first.toFixed(0)}, biggest step ${jump.toFixed(3)}`);
  });
});

test('picking another track fades the old one out without a click, and clears it away', () => {
  const start = () => play([excerpt(named('quiet'), 1), named('giants')]);
  const { context, sound, render } = start();
  render(8);
  const before = render(1);
  const usual = measure(before).jump;
  sound.skip(CHANGE);
  assert.equal(sound.now.track.id, 'giants');
  const fading = measure(join(before, render(CHANGE + 0.2))).jump;
  assert.ok(fading < usual + 0.005, `no sudden step in the fade (${fading}, usually ${usual})`);
  render(1);
  const fresh = play([named('giants')]);
  fresh.render(2);
  assert.ok(context.nodes <= fresh.context.nodes * 1.2, `only the new track is left (${context.nodes})`);

  // The same measurement does notice a hard cut.
  const cut = start();
  cut.render(8);
  const playing = cut.render(1);
  cut.sound.skip(0);
  assert.ok(measure(join(playing, cut.render(0.3))).jump > usual + 0.02);
});

test('hours of music do not pile up', (t) => {
  const context = new OfflineAudio();
  const sound = createSoundscape(context, createPlaylist().next);
  const heard = [];
  let most = 0;
  const peaks = [0, 0, 0, 0, 0];
  const total = 5 * SOUNDTRACK_SECONDS;
  while (context.currentTime < total) {
    sound.scheduleUntil(context.currentTime + 8);
    const { track, take } = sound.now;
    if (heard.at(-1) !== `${track.id} ${take}`) heard.push(`${track.id} ${take}`);
    most = Math.max(most, context.oscillators.size);
    const round = Math.min(4, Math.floor(context.currentTime / SOUNDTRACK_SECONDS));
    peaks[round] = Math.max(peaks[round], context.nodes);
    context.pass(1);
  }
  assert.deepEqual(heard.slice(0, 30), [0, 1, 2, 3, 4].flatMap((take) => TRACKS.map(({ id }) => `${id} ${take}`)), 'in order, five times round, each a new take');
  assert.ok(most <= 400, `${most} notes held ready or sounding`);
  assert.ok(Math.max(...peaks) - Math.min(...peaks) < 0.1 * peaks[0], `the graph is no bigger on the fifth round (${peaks})`);
  t.diagnostic(`${(total / 3600).toFixed(1)} hours: at most ${most} notes ready or sounding; most nodes in each round ${peaks.join(', ')}`);
});

test('restless tapping does not pile up either', () => {
  const context = new OfflineAudio();
  let i = 0;
  const sound = createSoundscape(context, () => TRACKS[(i += 1) % TRACKS.length]);
  sound.scheduleUntil(8);
  context.pass(3);
  let most = 0;
  for (let tap = 0; tap < 200; tap += 1) {
    sound.skip(CHANGE);
    sound.scheduleUntil(context.currentTime + 8);
    context.pass(0.1);
    most = Math.max(most, context.nodes);
  }
  context.pass(2);
  sound.scheduleUntil(context.currentTime + 1);
  assert.ok(most < 2500, String(most));
  assert.ok(context.nodes < 700, String(context.nodes));
});
