// The player and its menu switch: when music plays, when it must be silent, and what comes
// next. The written pieces and their sound are tested in the soundtrack*.test.js files.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { afterEach, beforeEach, test } from 'node:test';
import { TRACKS, randomFrom } from '../src/lib/ambient-score.js';
import { DUCKED, createAmbientMusic, installAmbientMusic, loudness } from '../src/ui/ambient-music.js';
import { LiveAudio } from './helpers/offline-audio.js';

const settle = async () => { for (let i = 0; i < 6; i += 1) await null; };

/** The last four stages before the speakers: [fade, volume, duck, safety curve]. */
function outputChain(context) {
  const chain = [];
  for (let node = context.destination; chain.length < 4; chain.push(node)) [node] = node.sources;
  return chain;
}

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

// ---- Choosing tracks -----------------------------------------------------------------

/** Lets the page and the audio clock run together, without working out the sound. */
const listenOn = (t, context, seconds) => {
  const until = context.currentTime + seconds;
  // The audio clock moves in whole blocks, so it is the one to go by. A suspended one stands still.
  for (let i = 0; i < seconds && context.currentTime < until; i += 1) {
    context.pass(Math.min(1, until - context.currentTime));
    t.mock.timers.tick(1000);
  }
};
const ids = TRACKS.map(({ id }) => id);

test('left alone, the music plays all six tracks in order and starts again, in one context', async (t) => {
  clock(t);
  const heard = [];
  const music = createAmbientMusic({ AudioContext: LiveAudio, page, onChange: () => { if (music?.track && heard.at(-1) !== music.track.id) heard.push(music.track.id); } });
  assert.equal(music.track, null);
  music.start();
  await settle();
  const [context] = LiveAudio.made;
  listenOn(t, context, Math.ceil(TRACKS.reduce((sum, { seconds }) => sum + seconds, 0)) + 30);
  assert.deepEqual(heard, [...ids, ids[0]], 'and the page is told each time');
  assert.equal(music.status, 'playing');
  assert.equal(LiveAudio.made.length, 1);
});

test('pressing a track plays it at once, even when the music was off', async (t) => {
  clock(t);
  const music = createAmbientMusic({ AudioContext: LiveAudio, page });
  music.play('groove');
  await settle();
  const [context] = LiveAudio.made;
  assert.equal(music.status, 'playing');
  assert.equal(music.track.id, 'groove');
  assert.ok(context.listen(3) > 0.01);

  music.play('giants');
  assert.equal(music.track.id, 'giants', 'a new press wins straight away');
  assert.ok(context.listen(4) > 0.01);

  // Off, then a track: it starts from its beginning, with nothing left of the old one.
  music.stop();
  t.mock.timers.tick(800);
  await settle();
  assert.equal(context.state, 'suspended');
  const nodes = context.nodes;
  for (const id of ids) music.play(id);
  music.play('box');
  await settle();
  listenOn(t, context, 2);
  assert.equal(music.track.id, 'box');
  assert.ok(context.nodes < nodes * 2, `passed-over tracks are cleared away (${context.nodes})`);
  assert.equal(LiveAudio.made.length, 1);

  music.play('no such track');
  assert.equal(music.track.id, 'box');
});

test('stopping keeps the place, and starting again carries on with the same track', async (t) => {
  clock(t);
  const music = createAmbientMusic({ AudioContext: LiveAudio, page });
  music.play('comet');
  await settle();
  const [context] = LiveAudio.made;
  listenOn(t, context, 100);
  music.stop();
  t.mock.timers.tick(800);
  await settle();
  t.mock.timers.tick(600000);
  music.start();
  await settle();
  listenOn(t, context, 100);
  assert.equal(music.track.id, 'comet');
  listenOn(t, context, 70);
  assert.equal(music.track.id, 'giants', 'the time spent off did not count');
});

test('repeat one stays with a favourite, and a change of mind counts even near the end', async (t) => {
  clock(t);
  const music = createAmbientMusic({ AudioContext: LiveAudio, page });
  music.setMode('one');
  assert.equal(LiveAudio.made.length, 0, 'choosing an order is not a request to play');
  music.play('groove');
  await settle();
  const [context] = LiveAudio.made;
  const { seconds } = music.track;
  listenOn(t, context, seconds * 2.5);
  assert.equal(music.track.id, 'groove');

  // Three seconds from the end the repeat is already lined up. Changing the order replaces it.
  listenOn(t, context, seconds * 3 - 3 - context.currentTime);
  assert.equal(music.track.id, 'groove');
  music.setMode('order');
  assert.equal(music.track.id, 'groove', 'what is playing is left alone');
  listenOn(t, context, 8);
  assert.equal(music.track.id, ids[ids.indexOf('groove') + 1]);
});

test('shuffle plays all six before any returns', async (t) => {
  clock(t);
  const heard = [];
  const music = createAmbientMusic({ AudioContext: LiveAudio, page, random: randomFrom(12) });
  music.watch(() => { if (music.track && heard.at(-1) !== music.track.id) heard.push(music.track.id); });
  music.setMode('shuffle');
  music.start();
  await settle();
  listenOn(t, LiveAudio.made[0], 1580);
  assert.equal(new Set(heard).size, 6);
  assert.equal(heard.length, 6);
  assert.notDeepEqual(heard, ids);
});

test('a hidden tab stops the clock, so no track is missed', async (t) => {
  clock(t);
  const music = createAmbientMusic({ AudioContext: LiveAudio, page });
  music.play('moons');
  await settle();
  const [context] = LiveAudio.made;
  listenOn(t, context, 200);
  setHidden(true);
  t.mock.timers.tick(200);
  await settle();
  assert.equal(context.state, 'suspended');
  const waiting = context.oscillators.size;
  listenOn(t, context, 3600);
  assert.equal(context.oscillators.size, waiting, 'nothing is prepared while hidden');
  setHidden(false);
  await settle();
  listenOn(t, context, 30);
  assert.equal(music.track.id, 'moons');
});

test('reading aloud and volume carry over from one track to the next', async (t) => {
  clock(t);
  const music = createAmbientMusic({ AudioContext: LiveAudio, page });
  music.setVolume(0.4);
  music.setDucked(true);
  music.play('groove');
  await settle();
  const [context] = LiveAudio.made;
  const [, volume, duck] = outputChain(context);
  music.play('box');
  context.listen(1.5);
  listenOn(t, context, Math.ceil(music.track.seconds));
  assert.notEqual(music.track.id, 'box');
  assert.ok(Math.abs(duck.gain.value - DUCKED) < 0.01);
  assert.ok(Math.abs(volume.gain.value - loudness(0.4)) < 1e-3);
});

test('a watcher hears about every change until it stops watching', (t) => {
  clock(t);
  const music = createAmbientMusic({ AudioContext: LiveAudio, page });
  let calls = 0;
  const stop = music.watch(() => { calls += 1; });
  assert.equal(calls, 1, 'once straight away');
  music.setMode('shuffle');
  music.setVolume(0.2);
  assert.equal(calls, 3);
  stop();
  music.setMode('order');
  music.play('quiet');
  assert.equal(calls, 3);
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
  assert.match(toggle.textContent, /Space music.*Quiet Orbit.*On/);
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
  // Every Listen button shares one voice. The music also drops while the microphone is on.
  assert.match(main, /const duckMusic = \(\) => music\.setDucked\(guideVoice\.state\.speaking \|\| listening\.state\.active \|\| localAsr\.state\.active\);/);
  assert.match(main, /guideVoice\.watch\(\(\) => \{[^}]*duckMusic\(\);/);
  assert.match(main, /listening\.watch\(state => \{[^}]*duckMusic\(\);/);
  assert.match(main, /localAsr\.watch\(duckMusic\)/);
  assert.doesNotMatch(main, /createNarrator/, 'a second voice would not be ducked');
  assert.doesNotMatch(main, /music\.(start|toggle|play)/);
});
