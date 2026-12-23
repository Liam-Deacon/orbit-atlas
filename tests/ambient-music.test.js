// The space music: what is played, how loud it can get, and when it must be silent.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { afterEach, beforeEach, test } from 'node:test';
import { CYCLE_PHRASES, PHRASE_SECONDS, phraseAt } from '../src/lib/ambient-score.js';
import { CEILING, DUCKED, KNEE, createAmbientMusic, createSoundscape, guardCurve, installAmbientMusic, loudness } from '../src/ui/ambient-music.js';
import { LiveAudio, OfflineAudio } from './helpers/offline-audio.js';

const phrases = (count, seed) => Array.from({ length: count }, (_, i) => phraseAt(i, seed));
const settle = async () => { for (let i = 0; i < 6; i += 1) await null; };

// ---- The score -------------------------------------------------------------------

test('the score is repeatable, and a different seed gives a different piece', () => {
  assert.deepEqual(phrases(16, 5), phrases(16, 5));
  assert.notDeepEqual(phrases(16, 5), phrases(16, 6));
});

test('a second pass over the chords is a variation, not a copy', () => {
  for (let i = 0; i < CYCLE_PHRASES; i += 1) assert.notDeepEqual(phraseAt(i).voices, phraseAt(i + CYCLE_PHRASES).voices);
});

test('every note is slow, quiet and in a comfortable range, with all four layers present', () => {
  for (const { voices, warmth } of phrases(64)) {
    assert.deepEqual([...new Set(voices.map((voice) => voice.layer))].sort(), ['bass', 'lead', 'pad', 'shimmer']);
    assert.ok(warmth > 500 && warmth < 2000);
    for (const voice of voices) {
      assert.ok(voice.attack >= 1.4 && voice.release >= 5, 'nothing starts or stops sharply');
      assert.ok(voice.hold >= 0 && voice.start >= 0 && voice.start < PHRASE_SECONDS);
      assert.ok(voice.frequency > 50 && voice.frequency < 2500, String(voice.frequency));
      assert.ok(voice.gain > 0 && voice.gain <= 0.1);
      assert.ok(Math.abs(voice.pan) <= 1 && Math.abs(voice.cents) <= 6);
    }
  }
});

test('notes in a phrase never sit a semitone apart', () => {
  for (const { index, voices } of phrases(800)) {
    const notes = [...new Set(voices.map((voice) => voice.note))];
    for (const a of notes) for (const b of notes) assert.notEqual(a - b, 1, `phrase ${index}: ${a} and ${b}`);
  }
});

test('the tune has no steady beat', () => {
  const gaps = phrases(32).flatMap(({ voices }) => {
    const starts = voices.filter((voice) => voice.layer === 'lead').map((voice) => voice.start);
    return starts.slice(1).map((start, i) => start - starts[i]);
  });
  assert.ok(Math.min(...gaps) >= 3.4);
  assert.ok(new Set(gaps.map((gap) => gap.toFixed(1))).size > 8);
});

// ---- The sound -------------------------------------------------------------------

function renderMusic(seconds, volume = 1) {
  const context = new OfflineAudio();
  const sound = createSoundscape(context);
  sound.fade.value = 1;
  sound.volume.value = loudness(volume);
  const channels = context.render(seconds, (time) => sound.scheduleUntil(time + 1));
  return { context, channels };
}
const decibels = (level) => 20 * Math.log10(level);

/** The last four stages before the speakers: [fade, volume, duck, safety curve]. */
function outputChain(context) {
  const chain = [];
  for (let node = context.destination; chain.length < 4; chain.push(node)) [node] = node.sources;
  return chain;
}

test('a full cycle at top volume never clips, clicks, drifts or drops out', (t) => {
  const { context, channels } = renderMusic(CYCLE_PHRASES * PHRASE_SECONDS + 8);
  const { sampleRate } = context;
  assert.ok(context.loudest < KNEE, `the safety curve is never needed (${context.loudest})`);

  let total = 0;
  let biggest = 0;
  for (const channel of channels) {
    let sum = 0;
    let peak = 0;
    let jump = 0;
    for (let i = 0; i < channel.length; i += 1) {
      sum += channel[i];
      total += channel[i] ** 2;
      peak = Math.max(peak, Math.abs(channel[i]));
      // This sum cancels slow tones, so what is left over is sudden steps.
      if (i > 3) jump = Math.max(jump, Math.abs(channel[i] - 4 * channel[i - 1] + 6 * channel[i - 2] - 4 * channel[i - 3] + channel[i - 4]));
    }
    assert.ok(Number.isFinite(sum), 'no broken samples');
    assert.ok(peak < KNEE);
    assert.ok(Math.abs(sum / channel.length) < 0.001, 'no constant offset');
    assert.ok(jump < 0.06, `no clicks (${jump})`); // A step of 0.02 would already reach 0.06.
    biggest = Math.max(biggest, jump);
  }
  const average = decibels(Math.sqrt(total / (2 * channels[0].length)));
  assert.ok(average > -30 && average < -16, `background level at top volume (${average.toFixed(1)} dBFS)`);

  // Loudness second by second, once the first chord has arrived.
  const seconds = [];
  for (let at = 4 * sampleRate; at + sampleRate <= channels[0].length; at += sampleRate) {
    const energy = channels.reduce((sum, channel) => sum + channel.subarray(at, at + sampleRate).reduce((all, x) => all + x * x, 0), 0);
    seconds.push(decibels(Math.sqrt(energy / (2 * sampleRate))));
  }
  const spread = Math.max(...seconds) - Math.min(...seconds);
  assert.ok(spread < 14, `no sudden swells or holes (${spread.toFixed(1)} dB)`);

  // Finished voices are let go, so hours of music do not pile up.
  const perPhrase = Math.max(...phrases(CYCLE_PHRASES).map(({ voices }) => voices.length));
  assert.ok(context.oscillators.size <= perPhrase * 2, String(context.oscillators.size));
  t.diagnostic(`peak ${decibels(context.loudest).toFixed(1)} dBFS, average ${average.toFixed(1)} dBFS, 1-second levels vary by ${spread.toFixed(1)} dB, biggest step ${biggest.toFixed(3)}, voices ${context.oscillators.size}`);
});

test('the two sides differ, and rendering twice gives identical samples', () => {
  const first = renderMusic(6).channels;
  assert.deepEqual(first, renderMusic(6).channels);
  assert.notDeepEqual(first[0], first[1]);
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

  const context = new OfflineAudio();
  const sound = createSoundscape(context);
  sound.fade.value = 1;
  sound.volume.value = 1;
  const [, , , shaper] = outputChain(context);
  const loud = context.createOscillator();
  loud.setPeriodicWave(context.createPeriodicWave([0, 0], [0, 20]));
  loud.start(0);
  loud.stop(1);
  loud.connect(shaper);
  const [left] = context.render(0.5);
  assert.ok(context.loudest > 10);
  assert.ok(left.every((x) => Math.abs(x) <= CEILING));
});

// ---- Starting, stopping and interruptions --------------------------------------------

let page;
beforeEach(() => {
  LiveAudio.made.length = 0;
  LiveAudio.refuse = false;
  page = Object.assign(new EventTarget(), { hidden: false });
});
const setHidden = (hidden) => {
  page.hidden = hidden;
  page.dispatchEvent(new Event('visibilitychange'));
};
/** Every test here uses a fake clock. A real timer left by a failure would stop the run from ending. */
const clock = (t) => t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });

test('nothing is created and nothing sounds until it is asked for', (t) => {
  clock(t);
  const music = createAmbientMusic({ AudioContext: LiveAudio, page });
  assert.equal(music.status, 'off');
  setHidden(true);
  setHidden(false);
  music.setVolume(0.9);
  music.setDucked(true);
  assert.equal(LiveAudio.made.length, 0);
});

test('start plays, stop goes silent and suspends, and one context is reused', async (t) => {
  clock(t);
  const music = createAmbientMusic({ AudioContext: LiveAudio, page });
  music.toggle();
  await settle();
  const [context] = LiveAudio.made;
  assert.equal(music.status, 'playing');
  assert.ok(context.listen(4) > 0.01);

  music.toggle();
  assert.equal(music.status, 'off');
  context.listen(1);
  assert.ok(context.listen(0.5) < 1e-4, 'silent before the context is even suspended');
  t.mock.timers.tick(800);
  await settle();
  assert.equal(context.state, 'suspended');

  music.toggle();
  await settle();
  assert.equal(music.status, 'playing');
  assert.ok(context.listen(3) > 0.01);
  assert.equal(LiveAudio.made.length, 1);
});

test('quick presses always end in the state that was asked for last', async (t) => {
  clock(t);
  const music = createAmbientMusic({ AudioContext: LiveAudio, page });
  music.start();
  music.stop();
  t.mock.timers.tick(5000);
  await settle();
  assert.equal(music.status, 'off');
  assert.equal(LiveAudio.made[0].state, 'suspended');

  // Pressed again while the suspend is still on its way.
  music.start();
  await settle();
  music.stop();
  t.mock.timers.tick(800);
  music.start();
  t.mock.timers.tick(5000);
  await settle();
  assert.equal(music.status, 'playing');
  assert.equal(LiveAudio.made[0].state, 'running');
});

test('a hidden tab goes quiet and carries on when it returns', async (t) => {
  clock(t);
  const music = createAmbientMusic({ AudioContext: LiveAudio, page });
  music.start();
  await settle();
  const [context] = LiveAudio.made;
  context.listen(3);
  setHidden(true);
  assert.equal(music.status, 'paused');
  context.listen(0.3);
  assert.ok(context.listen(0.2) < 1e-3, 'quiet even if page timers never run');
  t.mock.timers.tick(200);
  await settle();
  assert.equal(context.state, 'suspended');

  setHidden(false);
  await settle();
  assert.equal(music.status, 'playing');
  assert.ok(context.listen(3) > 0.01);
});

test('music that was turned off stays off when the tab or the device comes back', async (t) => {
  clock(t);
  const music = createAmbientMusic({ AudioContext: LiveAudio, page });
  music.start();
  await settle();
  music.stop();
  t.mock.timers.tick(800);
  await settle();
  const [context] = LiveAudio.made;
  const resume = t.mock.method(context, 'resume');
  setHidden(true);
  setHidden(false);
  music.setDucked(true);
  music.setDucked(false);
  music.setVolume(1);
  t.mock.timers.tick(60000);
  await settle();
  assert.equal(resume.mock.callCount(), 0);
  assert.equal(music.status, 'off');

  // Even a device that restarts the context by itself gets silence.
  context.become('running');
  assert.equal(music.status, 'off');
  assert.ok(context.listen(3) < 1e-3);
});

test('a device that refuses to start is reported, and another press tries again', async (t) => {
  clock(t);
  LiveAudio.refuse = true;
  const music = createAmbientMusic({ AudioContext: LiveAudio, page });
  music.toggle();
  await settle();
  assert.equal(music.status, 'starting');
  t.mock.timers.tick(1500);
  assert.equal(music.status, 'blocked');
  LiveAudio.refuse = false;
  music.toggle();
  await settle();
  assert.equal(music.status, 'playing');
});

test('a phone call interrupts the music, and it recovers if it was left on', async (t) => {
  clock(t);
  const music = createAmbientMusic({ AudioContext: LiveAudio, page });
  music.start();
  await settle();
  const [context] = LiveAudio.made;
  t.mock.timers.tick(1500);
  context.become('interrupted');
  t.mock.timers.tick(1500);
  assert.equal(music.status, 'blocked');
  context.become('running');
  assert.equal(music.status, 'playing');
});

test('without Web Audio, or if it fails to open, the app carries on without music', (t) => {
  clock(t);
  assert.equal(createAmbientMusic({ AudioContext: null, page }).status, 'unsupported');
  class Broken { constructor() { throw new Error('No audio device'); } }
  const music = createAmbientMusic({ AudioContext: Broken, page });
  music.start();
  assert.equal(music.status, 'unsupported');
  music.toggle();
  music.stop();
  music.setDucked(true);
  setHidden(true);
});

test('reading aloud lowers the music, and the volume is limited to its range', async (t) => {
  clock(t);
  const music = createAmbientMusic({ AudioContext: LiveAudio, page });
  music.start();
  await settle();
  const [context] = LiveAudio.made;
  const [, volume, duck] = outputChain(context);
  music.setDucked(true);
  context.listen(1.5);
  assert.ok(Math.abs(duck.gain.value - DUCKED) < 0.01);
  music.setDucked(false);
  context.listen(6);
  assert.ok(duck.gain.value > 0.99);

  for (const [asked, got] of [[5, 1], [-1, 0], [Number.NaN, 0], [0.5, 0.5]]) {
    music.setVolume(asked);
    context.listen(0.5);
    assert.equal(music.volume, got);
    assert.ok(Math.abs(volume.gain.value - loudness(got)) < 1e-3);
  }
});

// ---- The menu switch ---------------------------------------------------------------

/** Just enough of an element for the helper in dom.js. */
class FakeElement extends EventTarget {
  attributes = {};
  children = [];
  dataset = {};
  setAttribute(name, value) { this.attributes[name] = String(value); if (name === 'hidden') this.hidden = true; if (name === 'value') this.value = value; }
  append(...nodes) { this.children.push(...nodes); }
  get textContent() { return this.children.map((child) => child.textContent ?? child).join(''); }
  set textContent(text) { this.children = [text]; }
  find(test) { return test(this) ? this : this.children.reduce((found, child) => found ?? child.find?.(test), undefined); }
}
const realDocument = globalThis.document;
afterEach(() => { globalThis.document = realDocument; });

test('the switch is off at first, says what the music is, and shows the volume only while on', async (t) => {
  clock(t);
  globalThis.document = { createElement: () => new FakeElement() };
  const menu = new FakeElement();
  installAmbientMusic(menu, { AudioContext: LiveAudio, page });
  const toggle = menu.find((node) => node.attributes.role === 'switch');
  const slider = menu.find((node) => node.attributes.type === 'range');
  const level = menu.find((node) => node.className === 'music__volume');
  const alert = menu.find((node) => node.attributes.role === 'status');
  const press = () => toggle.dispatchEvent(new Event('click'));

  assert.equal(toggle.attributes['aria-checked'], 'false');
  assert.match(toggle.textContent, /Space music.*Original synthesized soundscape.*Off/);
  assert.equal(level.hidden, true);
  assert.equal(LiveAudio.made.length, 0);

  press();
  await settle();
  assert.equal(toggle.attributes['aria-checked'], 'true');
  assert.equal(level.hidden, false);
  slider.value = '30';
  slider.dispatchEvent(new Event('input'));
  assert.equal(slider.attributes['aria-valuetext'], '30%');

  LiveAudio.made[0].become('interrupted');
  t.mock.timers.tick(1500);
  assert.equal(toggle.attributes['aria-checked'], 'false');
  assert.match(alert.textContent, /Press to resume/);
  assert.match(toggle.textContent, /Press to resume\.Paused$/);
  press();
  await settle();
  assert.equal(toggle.attributes['aria-checked'], 'true');
  assert.equal(alert.textContent, '');

  press();
  assert.equal(toggle.attributes['aria-checked'], 'false');
  assert.equal(level.hidden, true);
});

test('there is no switch where music cannot work', () => {
  const menu = new FakeElement();
  assert.equal(installAmbientMusic(menu, { AudioContext: null, page }).status, 'unsupported');
  assert.equal(menu.children.length, 0);
});

test('the app connects the music to the menu and to reading aloud, and nothing starts it', async () => {
  const main = await readFile(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /installAmbientMusic\(document\.getElementById\('atlas-menu'\)\)/);
  // Both voices quieten it: Listen in a panel, and the reading voice in Ask the Atlas.
  assert.match(main, /const duckMusic = \(\) => music\.setDucked\(narrator\.speaking \|\| guideVoice\.state\.speaking\);/);
  assert.match(main, /createNarrator\(\(\) => \{[^}]*duckMusic\(\);/);
  assert.match(main, /guideVoice\.watch\(duckMusic\)/);
  assert.doesNotMatch(main, /music\.(start|toggle)/);
});
