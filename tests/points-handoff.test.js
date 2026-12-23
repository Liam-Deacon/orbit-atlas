// The hooks other features use: a time slider, a voice player and the 2D view.
// docs/points-and-life.md describes the same contracts in words.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { before, test } from 'node:test';
import { chapterAt } from '../src/data/points/index.js';
import { canLoadApp, installBrowser } from './support/browser.js';

const skip = canLoadApp ? false : 'needs Node 22.15 or newer';
let page;
let installPoints;
let createVoiceHandoff;

before(async () => {
  if (skip) return;
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  page = installBrowser({ html, url: 'http://localhost/?age=little&view=2d#moon', voices: [] });
  ({ installPoints } = await import('../src/ui/points.js'));
  ({ createVoiceHandoff } = await import('../src/ui/voice-handoff.js'));
});

/** Any object with these four members can be the narrator. */
function fakeNarrator() {
  const log = [];
  return {
    log, available: true, speaking: false,
    speak(text) { this.stop(); this.speaking = true; log.push(text); },
    stop() { if (this.speaking) log.push('stop'); this.speaking = false; },
  };
}

function mount(options = {}) {
  const stage = page.document.createElement('main');
  const canvas = page.document.createElement('canvas');
  stage.append(canvas);
  const root = page.document.createElement('div');
  root.append(stage);
  page.document.body.append(root);
  const changes = [];
  const said = [];
  let paused = false;
  const points = installPoints({
    stage, canvas, nameOf: () => 'Earth', getLevel: () => 'teen', isCalm: () => false,
    time: { isPaused: () => paused, setPaused: (next) => { paused = next; } }, turnBy() {},
    voice: createVoiceHandoff(fakeNarrator()), announce: (text) => said.push(text), onChange: (point) => changes.push(point?.id ?? null), ...options,
  });
  return { points, root, changes, said, isPaused: () => paused };
}

test('a time slider can drive the points by age, and an older globe has no pins', { skip }, () => {
  const today = [];
  const { points, root, changes, said } = mount({ onToday: (target) => today.push(target) });
  points.setBody('earth', { slider: true });
  assert.equal(root.querySelector('.poi-tray__time').hidden, true, 'the slider replaces the built-in menu');

  const drag = (age) => points.setChapter(chapterAt(age), { globe: 'ancient' });
  assert.equal(drag(3400), true);
  assert.equal(points.chapter, 'first-life');
  assert.equal(drag(3300), false, 'moving inside a chapter costs nothing');
  assert.deepEqual(said, [], 'the time-lapse announces its own stage');

  assert.equal(root.querySelectorAll('.poi-pin').length, 0);
  assert.equal(root.querySelectorAll('.poi-tray__list button').length, points.points.length, 'the list keeps every point');
  assert.equal(root.querySelector('.poi-tray__show').hidden, true);
  assert.match(root.querySelector('.poi-tray__note').textContent, /picture of an older Earth, so it has no pins/);
  points.select('strelley-pool');
  const card = points.body();
  assert.match(card.querySelector('.poi-card__where').textContent, /Found in: Pilbara.*There is no pin on this globe/);
  page.document.body.append(card);
  card.querySelector('[data-key="poi-today"]').click();
  card.remove();
  assert.deepEqual(today, [{ body: 'earth', chapter: 'first-life', point: 'strelley-pool' }]);

  drag(2300);
  assert.equal(points.selected, null);
  assert.deepEqual(changes, ['strelley-pool', null], 'the panel is told once that its point has gone');
  assert.equal(points.setChapter('no-such-chapter'), false);
  assert.equal(points.open('hawaii'), false, 'only the slider changes the chapter');
  assert.equal(points.chapter, 'oxygen');
  points.setChapter('today');
  assert.equal(root.querySelector('.poi-pin[data-id="hawaii"]').classList.contains('is-approximate'), false);
  assert.equal(root.querySelector('.poi-tray__show').hidden, false);

  drag(3400);
  points.setBody('earth');
  assert.deepEqual([points.chapter, root.querySelector('.poi-tray__time').hidden], ['today', false], 'without the slider, today is back');
  assert.ok(root.querySelector('.poi-pin[data-id="hawaii"]'));
  points.setChapter('first-life');
  assert.equal(said.length, 1, 'the Time menu still announces its own changes');
});

test('leaving a world closes its point, restarts time and resets the chapter', { skip }, () => {
  const { points, isPaused, changes } = mount();
  points.setBody('earth');
  points.open('rhynie');
  assert.equal(points.chapter, 'ashore');
  assert.equal(isPaused(), true);
  points.setBody('mars');
  assert.equal(points.selected, null);
  assert.equal(isPaused(), false);
  assert.equal(points.open('rhynie'), false, 'a point from another world does not open');
  points.setBody('earth');
  assert.equal(points.chapter, 'today');
  points.setBody('wormhole');
  assert.equal(points.points.length, 0);
  assert.deepEqual(changes, ['rhynie']);
});

test('one narrator is shared: a new text stops the last, and foreign speech is left alone', { skip }, () => {
  const narrator = fakeNarrator();
  const voice = createVoiceHandoff(narrator);
  const [a, b] = ['a', 'b'].map((key) => voice.button({ key, title: key.toUpperCase(), getText: () => `text ${key}` }));
  page.document.body.append(a, b);
  a.click();
  b.click();
  assert.deepEqual(narrator.log, ['text a', 'stop', 'text b']);
  assert.deepEqual([a.textContent, b.textContent], ['Listen', 'Stop']);
  assert.equal(b.getAttribute('aria-label'), 'Stop reading B');
  voice.stop();
  assert.equal(narrator.speaking, false);

  narrator.speak('someone else');
  voice.sync();
  voice.stop();
  assert.equal(narrator.speaking, true, 'speech started elsewhere keeps going');
  narrator.available = false;
  voice.sync();
  assert.equal(a.hidden && b.hidden, true, 'no voice, no button');
});

test('no code asks for a microphone or records anything', async () => {
  // guide-listen.js is the only file that may use the microphone. guide-listen.test.js covers it.
  for (const file of ['ui/points.js', 'ui/life-timeline.js', 'ui/voice-handoff.js', 'ui/speech.js', 'ui/guide-object-voice.js', 'ui/guide-voice.js', 'ui/guide.js', 'main.js']) {
    assert.doesNotMatch(await readFile(new URL(`../src/${file}`, import.meta.url), 'utf8'), /getUserMedia|MediaRecorder|SpeechRecognition|new Audio\(/, file);
  }
});

test('the 2D view has no pins but keeps the list, the facts and the sources', { skip }, async () => {
  await import('../src/main.js');
  const { document } = page;
  for (let i = 0; i < 50 && document.body.dataset.view === 'loading'; i += 1) await new Promise((resolve) => { setTimeout(resolve); });
  assert.equal(document.body.dataset.view, 'flat');
  const row = document.querySelector('.stage').parentNode.querySelectorAll('.poi-tray__list button').find((node) => node.dataset.id === 'hadley');
  row.click();
  assert.equal(document.querySelector('#panel-title').textContent, 'Hadley Rille and the Genesis Rock');
  assert.match(document.querySelector('.poi-card .reading').textContent, /^Astronauts found/);
  assert.ok(document.querySelector('.poi-card .sources a'));
  assert.equal(document.querySelector('.poi-card .listen').hidden, true, 'this device has no voice');
});
