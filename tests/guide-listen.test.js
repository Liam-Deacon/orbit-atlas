// A pretend microphone only. Nothing here can reach a real one.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { createGuideListening, createTalkControls } from '../src/ui/guide-listen.js';
import { createGuideVoice } from '../src/ui/guide-voice.js';
import { buttonNamed, fakeView, fakeVoice, useFakeDocument } from './guide-fakes.js';

const tick = () => new Promise((resolve) => { setImmediate(resolve); });

/** A window whose recogniser records every call. `answer` is a word, or a function of the language. */
function setup({ answer = 'available', install = async () => true, language = 'en-US', tapping = true, name = 'SpeechRecognition', local = true, ...options } = {}) {
  const log = { checks: [], installs: [], made: [] };
  class Recognition extends EventTarget {
    constructor() { super(); this.calls = []; log.made.push(this); }
    start() { this.calls.push(`start ${this.lang} local=${this.processLocally}`); }
    stop() { this.calls.push('stop'); }
    abort() { this.calls.push('abort'); }
    emit(event, detail) { this.dispatchEvent(Object.assign(new Event(event), detail)); }
    hear(...parts) { this.emit('result', { results: parts.map((transcript) => [{ transcript }]) }); }
  }
  if (local) Object.defineProperty(Recognition.prototype, 'processLocally', { value: false, writable: true, configurable: true });
  Recognition.available = async (request) => {
    log.checks.push(request);
    return typeof answer === 'function' ? answer(request.langs[0]) : answer;
  };
  Recognition.install = async (request) => { log.installs.push(request); return install(); };

  const view = fakeView([fakeVoice('Calm')], { tapping });
  view.navigator.language = language;
  view.document = Object.assign(new EventTarget(), { hidden: false });
  view[name] = Recognition;
  const voice = createGuideVoice({ view });
  const listening = createGuideListening({ view, voice, ...options });
  return { log, view, voice, listening, Recognition, mic: () => log.made.at(-1) };
}

async function setupListening(options) {
  const all = setup(options);
  const words = [];
  assert.equal(await all.listening.start((text) => words.push(text)), true);
  all.mic().emit('start');
  assert.equal(all.listening.state.phase, 'listening');
  return { ...all, words };
}

test('drawing the controls does not check, download or listen', async (t) => {
  useFakeDocument(t);
  const { log, listening } = setup();
  const { element } = createTalkControls(listening, { field: document.createElement('input') });
  await tick();
  assert.deepEqual(log, { checks: [], installs: [], made: [] });
  assert.equal(element.hidden, false);
  assert.match(element.textContent, /on this device\. Atlas does not keep the sound/);
});

test('nothing starts without proof of a real press', async () => {
  const { log, listening, view } = setup({ tapping: false });
  assert.equal(await listening.start(), false);
  delete view.navigator.userActivation;
  assert.equal(await listening.start(), false, 'a browser that cannot confirm a press is refused');
  assert.deepEqual([log.checks.length, log.made.length], [0, 0]);
});

test('browsers without built-in on-device support keep typing only', async (t) => {
  useFakeDocument(t);
  const cloudOnly = setup({ local: false, name: 'webkitSpeechRecognition' });
  const noCheck = setup();
  delete noCheck.Recognition.available;
  const listeners = [cloudOnly.listening, createGuideListening({ view: noCheck.view }), createGuideListening({ view: undefined }), createGuideListening({ view: {} })];
  for (const listening of listeners) {
    assert.equal(listening.state.supported, false);
    assert.equal(await listening.start(), false);
    assert.equal(createTalkControls(listening, { field: document.createElement('input') }).element.hidden, true);
    listening.cancel();
    listening.destroy();
  }
  assert.deepEqual([cloudOnly.log.made.length, noCheck.log.made.length], [0, 0]);
});

test('only an exact "available" for on-device use starts the microphone', async () => {
  const refusals = {
    unavailable: 'unavailable', downloadable: 'downloadable', downloading: 'downloading', wrongCase: 'Available', yes: true, nothing: () => undefined,
    broken: () => { throw new Error('no'); },
  };
  for (const [name, answer] of Object.entries(refusals)) {
    const { log, listening } = setup({ answer });
    assert.equal(await listening.start(), false, name);
    assert.deepEqual(log.checks, [{ langs: ['en-US'], processLocally: true }], name);
    assert.deepEqual([log.made.length, log.installs.length], [0, 0], name);
    assert.match(listening.state.message, /type your question/, name);
  }
  const { log, listening, mic } = setup({ name: 'webkitSpeechRecognition' });
  assert.equal(await listening.start(), true);
  assert.deepEqual([log.checks.length, mic().calls], [1, ['start en-US local=true']]);
});

test('the language that was checked is the one used, starting with the person’s own English', async () => {
  const british = setup({ language: 'en-GB' });
  await british.listening.start();
  assert.deepEqual(british.mic().calls, ['start en-GB local=true']);
  const american = setup({ language: 'en-GB', answer: (language) => (language === 'en-US' ? 'available' : 'unavailable') });
  await american.listening.start();
  assert.deepEqual(american.log.checks.map(({ langs }) => langs), [['en-GB'], ['en-US']]);
  assert.deepEqual(american.mic().calls, ['start en-US local=true']);
  const french = setup({ language: 'fr-FR' });
  await french.listening.start();
  assert.deepEqual(french.mic().calls, ['start en-US local=true']);
});

test('a recogniser that will not stay on this device is never started', async () => {
  const { listening, Recognition, mic } = setup();
  Object.defineProperty(Recognition.prototype, 'processLocally', { get: () => false, set() {} });
  assert.equal(await listening.start(), false);
  assert.deepEqual([mic().calls, listening.state.phase], [[], 'unavailable']);
});

test('support is checked again on every press', async () => {
  let answer = 'available';
  const { listening, log, mic } = setup({ answer: () => answer });
  await listening.start();
  listening.cancel();
  answer = 'unavailable';
  assert.equal(await listening.start(), false);
  assert.deepEqual([log.checks.length, log.made.length, mic().calls.at(-1)], [2, 1, 'abort']);
});

test('leaving or cancelling during the check means the microphone never starts', async () => {
  for (const leave of ['cancel', 'finish', 'destroy', 'popstate', 'hashchange', 'pagehide', 'hidden']) {
    let allow;
    const { listening, log, view } = setup({ answer: () => new Promise((resolve) => { allow = resolve; }) });
    const started = listening.start();
    await tick();
    if (leave === 'hidden') {
      view.document.hidden = true;
      view.document.dispatchEvent(new Event('visibilitychange'));
    } else if (listening[leave]) listening[leave]();
    else view.fire(leave);
    allow('available');
    assert.equal(await started, false, leave);
    assert.equal(log.made.length, 0, leave);
  }
});

test('a check that takes too long is dropped, even if it later says yes', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let allow;
  const { listening, log } = setup({ answer: () => new Promise((resolve) => { allow = resolve; }) });
  const started = listening.start();
  await tick();
  t.mock.timers.tick(5000);
  assert.equal(await started, false);
  allow('available');
  await tick();
  assert.deepEqual([log.made.length, listening.state.phase], [0, 'idle']);
  assert.match(listening.state.message, /could not check/);
});

test('cancelling or leaving turns the microphone off and drops the words', async () => {
  for (const leave of ['cancel', 'destroy', 'popstate', 'hashchange', 'pagehide', 'hidden']) {
    const { listening, mic, view, words } = await setupListening();
    mic().hear('my secret');
    if (leave === 'hidden') {
      view.document.hidden = true;
      view.document.dispatchEvent(new Event('visibilitychange'));
    } else if (listening[leave]) listening[leave]();
    else view.fire(leave);
    assert.equal(mic().calls.at(-1), 'abort', leave);
    mic().hear('late words');
    mic().emit('end');
    assert.deepEqual([words, listening.state.heard, listening.state.phase], [[], '', 'idle'], leave);
  }
});

test('saying yes to the browser after cancelling does not leave the microphone on', async () => {
  const { listening, mic } = setup();
  await listening.start();
  assert.equal(listening.state.phase, 'starting', 'it does not claim to listen before the browser does');
  listening.cancel();
  mic().emit('start');
  assert.deepEqual(mic().calls, ['start en-US local=true', 'abort', 'abort']);
  assert.equal(listening.state.phase, 'idle');
});

test('Finish keeps the words, and the words are tidied and limited', async () => {
  const { listening, mic, words } = await setupListening();
  mic().hear('why is');
  assert.equal(listening.state.heard, 'why is');
  mic().hear('why is', ' Neptune\n\u0000 windy');
  listening.finish();
  assert.deepEqual([mic().calls.at(-1), listening.state.phase, words], ['stop', 'finishing', []]);
  mic().emit('end');
  mic().emit('end');
  assert.deepEqual([words, listening.state.phase, listening.state.heard], [['why is Neptune windy'], 'idle', '']);
  assert.match(listening.state.message, /Check the words/);

  const long = await setupListening();
  long.mic().hear('wind '.repeat(500));
  long.mic().emit('end');
  assert.equal(long.words[0].length, 300);
  const silent = await setupListening();
  silent.mic().emit('end');
  assert.deepEqual(silent.words, []);
  assert.match(silent.listening.state.message, /Nothing was heard/);
});

test('listening has a time limit, and a browser that never ends is let go', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { mic, words, listening } = await setupListening();
  mic().hear('how big is Jupiter');
  t.mock.timers.tick(20_000);
  assert.equal(mic().calls.at(-1), 'stop');
  t.mock.timers.tick(5000);
  assert.deepEqual([mic().calls.at(-1), words, listening.state.phase], ['abort', ['how big is Jupiter'], 'idle']);
});

test('errors are explained, release the microphone and are never retried', async () => {
  const expected = {
    'no-speech': /Nothing was heard/, 'audio-capture': /No microphone/, 'not-allowed': /not allowed/, 'service-not-allowed': /does not allow/,
    'language-not-supported': /this language/, network: /without the internet/, surprise: /unexpectedly/, aborted: /^$/,
  };
  for (const [error, message] of Object.entries(expected)) {
    const { listening, log, mic, words } = await setupListening();
    mic().emit('error', { error });
    mic().emit('end');
    assert.match(listening.state.message, message, error);
    assert.deepEqual([listening.state.phase, mic().calls.at(-1), log.made.length, words], ['idle', 'abort', 1, []], error);
  }
  const { listening, Recognition } = setup();
  Recognition.prototype.start = () => { throw new Error('busy'); };
  assert.equal(await listening.start(), false);
  assert.match(listening.state.message, /could not start/);
});

test('a language pack is only downloaded by its own press, which never starts the microphone', async () => {
  const { listening, log, view } = setup({ answer: 'downloadable' });
  assert.equal(await listening.install(), false, 'nothing is offered before a check');
  await listening.start();
  assert.deepEqual([listening.state.offer, log.installs.length], ['en-US', 0]);
  view.navigator.userActivation.isActive = false;
  assert.equal(await listening.install(), false);
  assert.equal(log.installs.length, 0);
  view.navigator.userActivation.isActive = true;
  const installing = listening.install();
  assert.equal(listening.state.phase, 'installing');
  assert.equal(await listening.start(), false);
  assert.equal(await installing, true);
  assert.deepEqual(log.installs, [{ langs: ['en-US'], processLocally: true }]);
  assert.deepEqual([log.made.length, listening.state.offer, log.checks.length], [0, null, 1]);
  assert.match(listening.state.message, /pack is ready/);
});

test('a failed or unfinished language pack leaves typing as the way to ask', async () => {
  for (const install of [async () => false, async () => { throw new Error('offline'); }]) {
    const { listening, log } = setup({ answer: 'downloadable', install });
    await listening.start();
    assert.equal(await listening.install(), false);
    assert.deepEqual([listening.state.offer, listening.state.phase, log.made.length], ['en-US', 'idle', 0]);
    assert.match(listening.state.message, /could not be added.*type your question/);
  }
  const waiting = setup({ answer: 'downloading' });
  await waiting.listening.start();
  assert.deepEqual([waiting.listening.state.offer, waiting.log.installs.length], [null, 0]);
});

test('Atlas does not listen to itself', async () => {
  let hushed = 0;
  const { listening, voice, mic } = setup({ hush: () => { hushed += 1; } });
  voice.speak('Neptune is windy.');
  await listening.start();
  assert.deepEqual([voice.state.speaking, hushed], [false, 1]);
  mic().emit('start');
  voice.speak('A reply.');
  assert.deepEqual([listening.state.phase, mic().calls.at(-1), voice.state.speaking], ['idle', 'abort', true]);
});

test('heard words join the typed question, ready to edit, and are not sent', async (t) => {
  useFakeDocument(t);
  const { listening, mic } = setup();
  const field = document.createElement('input');
  const events = [];
  field.focus = () => events.push('focus');
  for (const name of ['submit', 'input', 'change']) field.addEventListener(name, () => events.push(name));
  field.value = 'On Neptune,';
  const changed = [];
  const { element, destroy } = createTalkControls(listening, { field, onWords: (text) => changed.push(text) });
  assert.ok(element.all('button').every(({ attributes }) => attributes.type === 'button'), 'no button can submit the chat form');

  buttonNamed(element, 'Ask by voice').fire('click');
  await tick();
  assert.ok(buttonNamed(element, 'Stop'), 'it can be stopped while the browser asks');
  mic().emit('start');
  mic().hear('why is it windy');
  assert.match(element.textContent, /Listening.*why is it windy/s);
  assert.equal(field.value, 'On Neptune,', 'half-heard words stay out of the box');
  buttonNamed(element, 'Finish').fire('click');
  mic().emit('end');
  assert.deepEqual([field.value, changed, events], ['On Neptune, why is it windy', ['On Neptune, why is it windy'], ['focus']]);

  buttonNamed(element, 'Ask by voice').fire('click');
  await tick();
  mic().emit('start');
  mic().hear('forget this');
  buttonNamed(element, 'Cancel').fire('click');
  mic().emit('end');
  assert.equal(field.value, 'On Neptune, why is it windy');
  destroy();
});

test('the controls offer the download separately, and step aside when listening is impossible', async (t) => {
  useFakeDocument(t);
  const field = document.createElement('input');
  let focused = 0;
  field.focus = () => { focused += 1; };
  const offered = setup({ answer: 'downloadable' });
  const { element } = createTalkControls(offered.listening, { field });
  const download = buttonNamed(element, 'Download language pack');
  const [pack] = element.all(({ className }) => className === 'guide-talk__pack');
  assert.equal(pack.hidden, true);
  buttonNamed(element, 'Ask by voice').fire('click');
  await tick();
  assert.deepEqual([pack.hidden, offered.log.installs.length], [false, 0]);
  download.fire('click');
  await tick();
  assert.deepEqual([pack.hidden, offered.log.installs.length, offered.log.made.length], [true, 1, 0]);
  assert.equal(focused, 1, 'focus moves to the question box, because the pressed button has gone');

  focused = 0;
  const none = createTalkControls(setup({ answer: 'unavailable' }).listening, { field });
  const [main] = none.element.all('button');
  main.fire('click');
  await tick();
  assert.deepEqual([main.hidden, focused], [true, 1]);
  assert.match(none.element.textContent, /cannot turn speech into words on this device/);
});

test('nothing is left behind, and the module cannot record, store or send', async () => {
  const { listening, view, voice, log } = await setupListening();
  listening.destroy();
  assert.equal(await listening.start(), false);
  assert.equal(log.made.length, 1);
  voice.destroy();
  assert.equal(view.count(), 0);
  const text = await readFile(new URL('../src/ui/guide-listen.js', import.meta.url), 'utf8');
  assert.doesNotMatch(text, /getUserMedia|mediaDevices|MediaRecorder|AudioContext|\bfetch\b|Storage|indexedDB|innerHTML|processLocally\s*[:=]\s*false|console\./);
});
