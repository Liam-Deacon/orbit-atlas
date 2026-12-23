// Points of interest inside the Earth time-lapse, in the real app and 3D engine on
// a stand-in page. Tests run in order and share one app.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { before, test } from 'node:test';
import * as THREE from 'three';
import { getTimelapse } from '../src/data/timelapse.js';
import { LIFE_STEPS, lifeSpeech } from '../src/data/life-history.js';
import { getPoint, pointSpeech, pointsFor } from '../src/data/points/index.js';
import { STAGE_SECONDS } from '../src/lib/timelapse.js';
import { surfaceVector } from '../src/lib/globe-points.js';
import { speechParts } from '../src/ui/guide-voice.js';
import { canLoadApp, installBrowser } from './support/browser.js';

const skip = canLoadApp ? false : 'needs Node 22.15 or newer';
const WIDTH = 1200;
const HEIGHT = 800;
const { stages } = getTimelapse('earth');
const at = (id) => stages.findIndex((stage) => stage.id === id);
let page;
let $;
let drawn; // The scene and camera of the last frame.
let clock = 1000;

const $$ = (selector) => page.document.querySelectorAll(selector);
const settle = () => new Promise((resolve) => { setTimeout(resolve); });
const title = () => $('#panel-title')?.textContent;
const hash = () => globalThis.location.hash;
const buttonNamed = (text, root = $('#panel')) => root.querySelectorAll('button').find((node) => node.textContent.includes(text) || node.getAttribute('aria-label')?.includes(text));
const shownPins = () => $$('.poi-pin.is-shown').filter((node) => !node.classList.contains('is-dot'));
const place = (node) => node.style.transform.match(/-?[\d.]+(?=px)/g).map(Number);
const cardRows = () => $$('#panel .poi-stage .poi-list button');
const ids = (nodes) => nodes.map((node) => node.dataset.id);
const chapterIds = (chapter) => pointsFor('earth', { chapter }).map(({ id }) => id);
const scenePaused = () => $('#pause').getAttribute('aria-label') === 'Play';
const clockRests = () => Boolean(buttonNamed('Play', $('.lapse')));

function run(seconds) {
  for (let i = 0; i < seconds * 30; i += 1) page.renderer().loop((clock += 1000 / 30));
}

/** A change of scene fades out on a real timer before the engine flies on. */
async function travel() {
  await new Promise((resolve) => { setTimeout(resolve, 400); });
  run(6);
}

/** The clock starts by itself, and rests once somebody has been reading. */
function play() {
  if (clockRests()) buttonNamed('Play', $('.lapse')).click();
  assert.equal(clockRests(), false);
}

function jumpTo(id) {
  const jump = $('.lapse__jump');
  jump.value = String(at(id));
  page.fire(jump, 'change');
  run(4); // The dimming, the hop and any flight.
  assert.equal(hash(), `#time-lapse/earth/${at(id) + 1}`);
}

before(async () => {
  if (skip) return;
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  page = installBrowser({ html, url: 'http://localhost/?age=junior#time-lapse/earth/1' });
  $ = page.document.querySelector;
  $('.stage').box = [0, 0, WIDTH, HEIGHT];
  $('#scene').box = [0, 0, WIDTH, HEIGHT];
  performance.now = () => clock;
  await import('../src/main.js');
  for (let i = 0; i < 400 && $('body').dataset.view === 'loading'; i += 1) await settle();
  const renderer = page.renderer();
  const { render } = renderer;
  renderer.render = (scene, camera) => { drawn = { scene, camera }; render.call(renderer, scene, camera); };
}, { timeout: 60_000 });

test('an invented globe has no pins, and its card lists the points instead', { skip }, () => {
  assert.equal($('body').dataset.view, 'space');
  run(3);
  assert.equal(title(), stages[0].title);
  assert.equal($$('.poi-pin').length, 0);
  assert.deepEqual(ids(cardRows()), chapterIds('formation'));
  assert.match($('.poi-stage').textContent, /picture of an older Earth, so it has no pins/);
  assert.match($('.lapse__how').textContent, /not to scale|Drawn in between/);
  assert.equal($('.poi-tray__time').hidden, true, 'the slider is the only time control');
  assert.equal($('.poi-bar__toggle small').textContent, String(chapterIds('formation').length));
});

test('the points follow the stage, whether the clock or the reader changes it', { skip }, () => {
  run(STAGE_SECONDS);
  assert.equal(hash(), '#time-lapse/earth/2');
  assert.deepEqual(ids(cardRows()), chapterIds('first-oceans'));
  assert.match($('#live').textContent, /^Earth Through Time, stage 2/, 'one announcement, about the stage');
  for (const stage of stages) {
    jumpTo(stage.id);
    assert.equal(title(), stage.title);
    assert.deepEqual(ids(cardRows()), chapterIds(stage.chapter), stage.id);
    assert.deepEqual(ids($$('.poi-tray__list button')), chapterIds(stage.chapter), stage.id);
    assert.equal($$('.poi-pin').length, stage.globe === 'modern' ? chapterIds(stage.chapter).length : 0, stage.id);
    assert.equal(shownPins().length > 0, stage.globe === 'modern', `${stage.id} pins on show`);
  }
});

test('pins on the time-lapse globe sit exactly on today’s coordinates', { skip }, () => {
  for (const id of ['ice-age', 'today']) {
    jumpTo(id);
    let globe = null;
    drawn.scene.traverseVisible((node) => { if (node.material?.uniforms?.mapA) globe = node; });
    assert.ok(globe, 'the globe being drawn');
    for (const pin of shownPins()) {
      const { lat, lon } = getPoint('earth', pin.dataset.id).anchor;
      const spot = new THREE.Vector3(...surfaceVector(lat, lon)).applyMatrix4(globe.matrixWorld).project(drawn.camera);
      const [x, y] = place(pin);
      assert.ok(Math.abs(x - (spot.x * 0.5 + 0.5) * WIDTH) < 0.2 && Math.abs(y - (-spot.y * 0.5 + 0.5) * HEIGHT) < 0.2, `${id}: ${pin.dataset.id}`);
    }
  }
});

test('no pin appears until the older map has faded away', { skip }, () => {
  jumpTo('mammals');
  buttonNamed('Next stage', $('.lapse')).click();
  let words = 0;
  for (let i = 0; i < 60; i += 1) {
    run(1 / 30);
    const moment = Number($('.lapse__slider').value);
    if (title() === stages[at('ice-age')].title && moment < at('ice-age')) {
      words += 1;
      assert.equal(shownPins().length, 0, `at ${moment.toFixed(2)}`);
    }
  }
  assert.ok(words > 3, 'the words arrive before the map does');
  assert.ok(shownPins().length > 0);
});

test('a point opens from an older stage, holds the clock, and leads back to that stage', { skip }, () => {
  jumpTo('first-life');
  play();
  cardRows().find((row) => row.dataset.id === 'strelley-pool').click();
  assert.equal(title(), 'Ancient microbe mounds');
  assert.match($('.poi-card__where').textContent, /There is no pin on this globe/);
  assert.deepEqual([clockRests(), scenePaused()], [true, true]);
  run(STAGE_SECONDS * 3);
  assert.deepEqual([title(), hash()], ['Ancient microbe mounds', `#time-lapse/earth/${at('first-life') + 1}`]);
  assert.equal(scenePaused(), true, 'the time-lapse does not undo the hold');

  buttonNamed('Next point').click();
  assert.match($('.panel .kicker').textContent, /^\d+ of \d+ on Earth$/);
  buttonNamed('Back to this stage').click();
  assert.equal(title(), stages[at('first-life')].title);
  assert.deepEqual([clockRests(), scenePaused()], [true, false], 'the scene drifts again, and the clock waits');
});

test('reading aloud never overlaps, and stops when the stage or the point changes', { skip }, () => {
  const { speech } = page;
  const listen = () => buttonNamed('Listen to this stage').click();
  listen();
  assert.match(speech.now.text, /^The first life/);
  const [row] = cardRows();
  const point = getPoint('earth', row.dataset.id);
  row.click();
  assert.equal(speech.now, null, 'opening a point stops the stage');
  $('.poi-card .listen').click();
  assert.ok(speech.now.text.includes(title()));
  assert.equal(speech.words, speechParts(pointSpeech(point, 'junior')).join(' '), 'the point is read once, and nothing else is');
  buttonNamed('Next stage', $('.lapse')).click();
  run(4);
  assert.equal(speech.now, null, 'a new stage stops the point');
  assert.equal(title(), stages[at('oxygen')].title, 'and shows its own words');
  assert.equal(scenePaused(), false);
  listen();
  assert.ok(speech.now);
  buttonNamed('Read this Earth History chapter').click();
  assert.equal(speech.now, null, 'opening the encyclopedia stops the stage');
  const dialog = $('.atlas-library');
  buttonNamed('Life on Earth timeline', dialog).click();
  dialog.querySelector('.listen').click();
  const step = LIFE_STEPS.find((item) => item.title === dialog.querySelector('h3').textContent);
  assert.equal(speech.words, speechParts(lifeSpeech(step, 'junior')).join(' '), 'only the page is being read');
  buttonNamed('Close encyclopedia', dialog).click();
});

test('opening the list stops the clock, so it cannot change under a finger', { skip }, async () => {
  await settle();
  play();
  $('.poi-bar__toggle').click();
  assert.equal(clockRests(), true);
  const before = ids($$('.poi-tray__list button'));
  run(STAGE_SECONDS * 2);
  assert.deepEqual(ids($$('.poi-tray__list button')), before);
  $('.poi-bar__toggle').click();
});

test('a point from an older stage leads to its real pin on today’s globe', { skip }, async () => {
  jumpTo('jurassic');
  cardRows().find((row) => row.dataset.id === 'solnhofen').click();
  buttonNamed('See its pin on today’s globe').click();
  assert.deepEqual([hash(), $('body').dataset.mode, $('.lapse').hidden], ['#earth', 'place', true]);
  assert.equal(title(), 'Feathers in fine limestone');
  assert.equal($('.poi-tray__time select').value, 'jurassic');
  assert.match($('.poi-card__where').textContent, /where the evidence is today/);
  await travel();
  assert.ok($('.poi-pin[data-id="solnhofen"]').classList.contains('is-shown'));
});

test('the Time menu picks the first stage, and closing the time-lapse brings today’s pins back', { skip }, async () => {
  buttonNamed('Back to Earth').click();
  assert.equal($('.poi-tray__time select').value, 'jurassic');
  buttonNamed('Watch Earth change in 3D').click();
  assert.equal(hash(), `#time-lapse/earth/${at('jurassic') + 1}`);
  await travel();
  assert.equal($$('.poi-pin').length, 0);
  buttonNamed('Close the time-lapse', $('.lapse')).click();
  await travel();
  assert.deepEqual([title(), $('.poi-tray__time').hidden, $('.poi-tray__time select').value], ['Earth', false, 'today']);
  assert.deepEqual(ids($$('.poi-pin')), chapterIds('today'));
  assert.ok(shownPins().length >= 3);
  assert.equal(scenePaused(), false);
});

test('a pin on today’s stage can be tapped, and holds the scene', { skip }, async () => {
  buttonNamed('Watch Earth change in 3D').click();
  await travel();
  jumpTo('today');
  const pin = shownPins()[0];
  const [clientX, clientY] = place(pin);
  const init = { pointerId: 1, button: 0, pointerType: 'touch', clientX, clientY };
  page.fire($('#scene'), 'pointerdown', init);
  page.fire($('#scene'), 'pointerup', init);
  assert.equal(title(), getPoint('earth', pin.dataset.id).title);
  assert.match($('.poi-card__where').textContent, /^About this pin/);
  assert.equal(buttonNamed('See its pin on today’s globe'), undefined);
  assert.equal(scenePaused(), true);
  run(4);
  const rest = place($('.poi-pin[aria-current]'));
  run(1);
  assert.deepEqual(place($('.poi-pin[aria-current]')), rest);
  page.fire($('#panel-title'), 'keydown', { key: 'Escape' });
  assert.deepEqual([$('#panel').hidden, scenePaused(), $('body').dataset.mode], [true, false, 'timelapse']);
  $('#more').click();
  assert.equal(title(), stages[at('today')].title);
});

test('the time-lapse Moon hides the pins it passes in front of', { skip }, () => {
  let covered = 0;
  for (let i = 0; i < 12; i += 1) {
    run(4);
    let moon = null;
    let globe = null;
    drawn.scene.traverseVisible((node) => {
      if (node.material?.uniforms?.mapA) globe = node;
      else if (node.isMesh && Math.abs(node.getWorldScale(new THREE.Vector3()).x - 0.75) < 1e-6) moon = node;
    });
    const center = moon.getWorldPosition(new THREE.Vector3());
    drawn.camera.position.copy(center).setLength(40); // Look at Earth from beyond the Moon.
    run(1 / 30);
    const eye = drawn.camera.position.clone();
    const ball = new THREE.Sphere(moon.getWorldPosition(center), 0.74);
    const shown = new Set(ids($$('.poi-pin.is-shown')));
    for (const id of chapterIds('today')) {
      const { lat, lon } = getPoint('earth', id).anchor;
      const spot = new THREE.Vector3(...surfaceVector(lat, lon)).applyMatrix4(globe.matrixWorld);
      if (spot.dot(eye) <= 0 || !new THREE.Ray(eye, spot.clone().sub(eye).normalize()).intersectsSphere(ball)) continue;
      covered += 1;
      assert.equal(shown.has(id), false, id);
    }
  }
  assert.ok(covered > 0, 'the Moon covered some pins');
});

test('other time-lapses have no points yet, and the Moon keeps its pins', { skip }, async () => {
  $('.lapse').querySelector('[data-lapse="moon"]').click();
  await travel();
  assert.deepEqual([$('.poi-bar').hidden, $$('.poi-pin').length, $$('.poi-stage').length], [true, 0, 0]);
  buttonNamed('Close the time-lapse', $('.lapse')).click();
  await travel();
  assert.equal(title(), 'Moon');
  assert.deepEqual(ids($$('.poi-pin')), pointsFor('moon').map(({ id }) => id));
  // The view stays on one side of the Moon while it turns once a lap, so which pins
  // face the reader depends on the date. Follow one lap, at one day a second.
  while (!/1 second = 1 day/.test($('#speed').textContent)) $('#speed').click();
  const seen = { tranquility: new Set(), any: 0 };
  for (let day = 0; day < 28; day += 1) {
    run(1);
    seen.tranquility.add($('.poi-pin[data-id="tranquility"]').classList.contains('is-shown'));
    seen.any += shownPins().length;
  }
  assert.deepEqual([...seen.tranquility].sort(), [false, true], 'the near side comes and goes');
  assert.ok(seen.any > 0);
  $$('.poi-tray__list button').find((row) => row.dataset.id === 'tranquility').click();
  run(4);
  assert.ok($('.poi-pin[data-id="tranquility"]').classList.contains('is-shown'), 'the list turns the Moon to a pin at any date');
  buttonNamed('Back to Moon').click();
});

test('Earth History opens the matching stage, and the card keeps the focus', { skip }, async () => {
  $('#atlas-toggle').focus(); // Still on the page afterwards, so it could take the focus back.
  $('#atlas-encyclopedia').click();
  const dialog = $('.atlas-library');
  buttonNamed('Earth History', dialog.querySelector('nav')).click();
  buttonNamed('Next ›', dialog).click();
  buttonNamed('3D time-lapse', dialog).click();
  await settle();
  run(3);
  assert.equal(hash(), `#time-lapse/earth/${at('first-oceans') + 1}`);
  assert.deepEqual(ids(cardRows()), chapterIds('first-oceans'));
  assert.ok(page.document.activeElement === $('#panel-title'), `focus is on "${page.document.activeElement.textContent.slice(0, 40)}"`);
});
