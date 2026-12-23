import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createGuideVoice, createListenButton, createVoiceControls, GENTLE, RANGES, speechParts } from '../src/ui/guide-voice.js';
import { buttonNamed, fakeView, fakeVoice, useFakeDocument } from './guide-fakes.js';

const calm = fakeVoice('Calm');
const cloud = fakeVoice('Cloud', { local: false, isDefault: true });

test('nothing is said until a person asks, and auto-read starts off', () => {
  const view = fakeView([calm]);
  const voice = createGuideVoice({ view });
  assert.equal(voice.state.autoRead, false);
  assert.equal(voice.readReply('Hello there.'), false);
  assert.equal(view.speechSynthesis.queue.length, 0);
  assert.equal(voice.speak('Hello there.'), true);
  assert.equal(view.speechSynthesis.queue.length, 1);
});

test('speech and auto-read both need a real tap or key press', () => {
  const view = fakeView([calm], { tapping: false });
  const voice = createGuideVoice({ view });
  assert.equal(voice.speak('Hello.'), false);
  assert.equal(voice.setAutoRead(true), false);
  const activation = view.navigator.userActivation;
  Object.assign(activation, { isActive: true, hasBeenActive: true });
  assert.equal(voice.setAutoRead('yes'), false, 'only true switches it on');
  assert.equal(voice.setAutoRead(true), true);
  activation.isActive = false; // The reply arrives some time after the tap.
  assert.equal(voice.readReply('A reply.'), true);
  voice.setAutoRead(false);
  assert.equal(voice.state.speaking, false, 'switching it off also stops it');
});

test('the default is slower, softer and quieter, and changes are kept in range', () => {
  const view = fakeView([calm]);
  const voice = createGuideVoice({ view });
  assert.ok(GENTLE.rate < 1 && GENTLE.pitch < 1 && GENTLE.volume < 1);
  voice.speak('Hello.');
  const [first] = view.speechSynthesis.queue;
  assert.deepEqual([first.rate, first.pitch, first.volume, first.voice, first.lang], [GENTLE.rate, GENTLE.pitch, GENTLE.volume, calm, 'en-GB']);
  voice.adjust({ rate: 99, pitch: '-4', volume: 'loud' });
  assert.deepEqual(voice.state.settings, { rate: RANGES.rate.max, pitch: RANGES.pitch.min, volume: GENTLE.volume });
  voice.adjust({ rate: '', other: 3 });
  assert.deepEqual(Object.keys(voice.state.settings), ['rate', 'pitch', 'volume']);
  assert.equal(voice.state.settings.rate, RANGES.rate.max);
});

test('a voice reported as on this device comes first, and online voices are disclosed', () => {
  const both = createGuideVoice({ view: fakeView([cloud, fakeVoice('Zarvox'), fakeVoice('Hans', { lang: 'de-DE' }), calm]) });
  const { voices, voiceId, notice } = both.state;
  assert.equal(voices.find(({ id }) => id === voiceId).name, 'Calm');
  assert.match(notice, /says this voice runs on this device/);
  assert.ok(!voices.some(({ name }) => name === 'Hans'));
  assert.equal(both.choose(voices.find(({ name }) => name === 'Cloud').id), true);
  assert.match(both.state.notice, /online speech service/);
  assert.equal(both.choose('made up'), false);

  const onlyOnline = createGuideVoice({ view: fakeView([cloud]) });
  assert.equal(onlyOnline.state.voices[0].place, 'remote');
  assert.match(onlyOnline.state.notice, /are sent there/);
  const android = createGuideVoice({ view: fakeView([calm], { userAgent: 'Android 16' }) });
  assert.match(android.state.notice, /cannot confirm/);
});

test('late voices are picked up without losing a person’s choice', () => {
  const view = fakeView([]);
  const synth = view.speechSynthesis;
  const voice = createGuideVoice({ view });
  assert.deepEqual([voice.state.supported, voice.state.available, voice.speak('Hello.')], [true, false, false]);
  synth.voices = [calm, cloud];
  synth.fire('voiceschanged');
  assert.equal(voice.state.available, true);
  const chosen = voice.state.voices.find(({ name }) => name === 'Cloud').id;
  voice.choose(chosen);
  synth.voices = [calm];
  synth.fire('voiceschanged');
  assert.notEqual(voice.state.voiceId, chosen);
  synth.voices = [calm, cloud];
  synth.fire('voiceschanged');
  assert.equal(voice.state.voiceId, chosen);
  voice.speak('Hello.');
  synth.voices = [calm];
  synth.fire('voiceschanged');
  assert.equal(voice.state.speaking, false, 'it stops rather than carrying on in a missing voice');
});

test('speech stops on cancel, on navigation and when torn down', () => {
  const view = fakeView([calm]);
  const synth = view.speechSynthesis;
  const voice = createGuideVoice({ view });
  for (const stop of [() => voice.stop(), () => view.fire('popstate'), () => view.fire('hashchange'), () => view.fire('pagehide'), () => voice.destroy()]) {
    assert.equal(voice.speak('One. Two. Three.'), true);
    stop();
    assert.deepEqual([voice.state.speaking, synth.queue.length], [false, 0]);
  }
  assert.equal(view.count() + synth.count(), 0, 'no listeners are left behind');
  const quiet = synth.cancels;
  voice.stop();
  assert.equal(synth.cancels, quiet, 'stopping while silent leaves other speech alone');
});

test('speaking ends after the last sentence, and a new request replaces the old one', () => {
  const view = fakeView([calm]);
  const synth = view.speechSynthesis;
  const voice = createGuideVoice({ view });
  voice.speak('One. Two.');
  synth.finishNext();
  assert.equal(voice.state.speaking, true);
  synth.finishNext();
  assert.equal(voice.state.speaking, false);
  voice.speak('Old one.');
  voice.speak('New one.');
  assert.deepEqual([synth.queue.map(({ text }) => text), voice.state.speaking], [['New one.'], true]);
});

test('errors are explained, and an interruption does not silence whoever interrupted', () => {
  const view = fakeView([calm]);
  const synth = view.speechSynthesis;
  const voice = createGuideVoice({ view });
  voice.speak('Hello. Again.');
  synth.queue[0].fire('error', { error: 'synthesis-failed' });
  assert.match(voice.state.problem, /Try another/);
  assert.equal(synth.queue.length, 0);
  voice.speak('Hello.');
  assert.equal(voice.state.problem, '');
  synth.queue[0].fire('error', { error: 'not-allowed' });
  assert.match(voice.state.problem, /needs a tap/);
  voice.speak('Hello.');
  const { cancels } = synth;
  synth.queue[0].fire('error', { error: 'interrupted' });
  assert.deepEqual([synth.cancels, voice.state.speaking, voice.state.problem], [cancels, false, '']);
});

test('text is split at sentences, and links and symbols are not read out', () => {
  assert.deepEqual(speechParts('It is 13.8 billion years old. Really? **Yes!**'), ['It is 13.8 billion years old.', 'Really?', 'Yes!']);
  assert.deepEqual(speechParts('See https://example.com/a?b now 🚀.'), ['See now .']);
  for (const nothing of ['', null, undefined, '***', '🚀', '...']) assert.deepEqual(speechParts(nothing), []);
  const long = speechParts(`${'word '.repeat(300)}end`);
  assert.ok(long.length > 1 && long.every((part) => part.length <= 220));
  assert.equal(long.join(' ').split(' ').length, 301);
  assert.ok(speechParts('a'.repeat(50_000)).join('').length <= 4000);
});

test('a browser without speech gets an explanation, not a crash', (t) => {
  useFakeDocument(t);
  for (const view of [undefined, {}, { speechSynthesis: {} }]) {
    const voice = createGuideVoice({ view });
    assert.deepEqual([voice.state.supported, voice.speak('Hi.')], [false, false]);
    voice.stop();
    const { element } = createVoiceControls(voice);
    assert.match(element.textContent, /no English reading voice/);
    assert.equal(createListenButton(voice, () => 'Hi.').element.hidden, true);
    voice.destroy();
  }
});

test('the controls are labelled, start gentle and drive the voice', (t) => {
  useFakeDocument(t);
  const view = fakeView([calm, cloud]);
  const voice = createGuideVoice({ view });
  const { element, destroy } = createVoiceControls(voice);
  const [picker] = element.all('select');
  const inputs = element.all('input');
  const [speed, , , auto] = inputs;
  assert.deepEqual(inputs.slice(0, 3).map(({ attributes }) => attributes['aria-label']), ['Speed', 'Pitch', 'Volume']);
  assert.equal(speed.attributes['aria-valuetext'], '85%');
  assert.deepEqual(picker.all('option').map(({ textContent }) => textContent), ['Calm (en-GB, on this device)', 'Cloud (en-GB, online)']);
  assert.equal(element.all(({ attributes }) => attributes.id === picker.attributes['aria-describedby'])[0].textContent, voice.state.notice);
  assert.equal(auto.checked, false);

  picker.value = voice.state.voices[1].id;
  picker.fire('change');
  assert.match(element.textContent, /are sent there/);
  speed.value = '0.6';
  speed.fire('input');
  assert.equal(voice.state.settings.rate, 0.6);
  buttonNamed(element, 'Gentle settings').fire('click');
  assert.deepEqual(voice.state.settings, { ...GENTLE });
  buttonNamed(element, 'Try this voice').fire('click');
  assert.equal(voice.state.speaking, true);
  buttonNamed(element, 'Stop').fire('click');
  assert.equal(voice.state.speaking, false);
  auto.checked = true;
  auto.fire('change');
  assert.equal(voice.state.autoRead, true);
  destroy();
});

test('each reply has its own Listen button', (t) => {
  useFakeDocument(t);
  const voice = createGuideVoice({ view: fakeView([calm]) });
  const first = createListenButton(voice, () => 'First.');
  const second = createListenButton(voice, () => 'Second.');
  first.element.fire('click');
  assert.deepEqual([first.element.textContent, second.element.textContent], ['Stop', 'Listen']);
  second.element.fire('click');
  assert.deepEqual([first.element.textContent, second.element.textContent], ['Listen', 'Stop']);
  first.destroy();
  assert.equal(voice.state.speaking, true);
  second.destroy();
  assert.equal(voice.state.speaking, false);
});
