// One long listen to the calmest track, where a bump, a click or a gap would show most.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KNEE } from '../src/ui/ambient-music.js';
import { measure, named, play } from './helpers/render-music.js';

test('Quiet Orbit holds a steady level through all eight chords', (t) => {
  const { context, render } = play([named('quiet')]);
  const channels = render(128);
  const { sampleRate } = context;
  const { jump, offset } = measure(channels);
  assert.ok(context.loudest < KNEE && jump < 0.06 && offset < 0.001);
  const seconds = [];
  for (let at = 4 * sampleRate; at + sampleRate <= channels[0].length; at += sampleRate) seconds.push(measure(channels, at, at + sampleRate).rms);
  const spread = Math.max(...seconds) - Math.min(...seconds);
  assert.ok(spread < 14, `no sudden swells or holes (${spread.toFixed(1)} dB)`);
  t.diagnostic(`1-second levels vary by ${spread.toFixed(1)} dB, biggest step ${jump.toFixed(3)}`);
});
