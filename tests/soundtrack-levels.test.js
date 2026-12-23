// How loud each track gets, measured from rendered excerpts. It cannot judge how it sounds.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TRACKS } from '../src/lib/ambient-score.js';
import { CEILING, KNEE, guardCurve } from '../src/ui/ambient-music.js';
import { decibels, excerpt, measure, named, play } from './helpers/render-music.js';

// The fullest few seconds of each track, by passage.
const FULLEST = { quiet: [8, 2], moons: [92, 6], groove: [88, 5], box: [56, 5], comet: [96, 6], giants: [64, 4] };

test('the fullest part of every track is soft, steady and never needs the safety curve', (t) => {
  const levels = TRACKS.map((track) => {
    const [from, count] = FULLEST[track.id];
    const { context, render } = play([excerpt(track, from, count)]);
    const channels = render(12);
    const { rms, peak, offset } = measure(channels);
    assert.ok(context.loudest < KNEE, `${track.name} reaches ${context.loudest}`);
    assert.ok(peak < KNEE && offset < 0.001, track.name);
    assert.ok(rms > -28 && rms < -16, `${track.name}: ${rms.toFixed(1)} dBFS`);
    assert.notDeepEqual(channels[0], channels[1], 'the two sides differ');
    t.diagnostic(`${track.name}: peak ${decibels(context.loudest).toFixed(1)} dBFS, average ${rms.toFixed(1)} dBFS`);
    return rms;
  });
  assert.ok(Math.max(...levels) - Math.min(...levels) < 5, 'no track jumps out');
});

test('Giants Rising really rises', (t) => {
  const level = (from) => measure(play([excerpt(named('giants'), from, 4)]).render(10), 16000 * 2).rms;
  const [whisper, climax] = [level(0), level(68)];
  assert.ok(climax - whisper > 3, `${whisper.toFixed(1)} then ${climax.toFixed(1)} dBFS`);
  t.diagnostic(`${whisper.toFixed(1)} dBFS at the start, ${climax.toFixed(1)} at its height`);
});

test('rendering twice gives identical samples', () => {
  const once = () => play([excerpt(named('groove'), 40)]).render(3);
  assert.deepEqual(once(), once());
});

test('the safety curve is exact at normal levels and caps anything louder', () => {
  const curve = guardCurve();
  const middle = (curve.length - 1) / 2;
  assert.equal(curve[middle], 0);
  curve.forEach((y, i) => {
    const x = (i - middle) / middle;
    if (Math.abs(x) <= KNEE) assert.ok(Math.abs(y - x) < 1e-6);
    assert.ok(Math.abs(y) < CEILING);
    if (i) assert.ok(y > curve[i - 1]);
  });

  const { context } = play([named('quiet')]);
  // From the speakers back: fade, volume, duck, safety curve.
  let shaper = context.destination;
  for (let step = 0; step < 4; step += 1) [shaper] = shaper.sources;
  const loud = context.createOscillator();
  loud.setPeriodicWave(context.createPeriodicWave([0, 0], [0, 20]));
  loud.start(0);
  loud.stop(1);
  loud.connect(shaper);
  const [left] = context.render(0.5);
  assert.ok(context.loudest > 10);
  assert.ok(left.every((x) => Math.abs(x) <= CEILING));
});
