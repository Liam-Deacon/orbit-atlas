// Starts the real app and the real 3D engine on a stand-in page, then uses the pins
// the way a visitor would. Tests run in order and share one app.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { before, test } from 'node:test';
import { canLoadApp, installBrowser } from './support/browser.js';

const skip = canLoadApp ? false : 'needs Node 22.15 or newer';
const WIDTH = 1200;
const HEIGHT = 800;
let page;
let $;
let clock = 0;

const $$ = (selector) => page.document.querySelectorAll(selector);
/** Elements are compared here, not by assert.equal, which would try to diff two whole pages. */
const hasFocus = (node) => assert.ok(page.document.activeElement === node, `focus is on "${page.document.activeElement.textContent.slice(0, 40)}"`);
const absent = (selector) => assert.equal($$(selector).length, 0, selector);
const settle = () => new Promise((resolve) => { setTimeout(resolve); });
const title = () => $('#panel-title')?.textContent;
const buttonNamed = (text, root = page.document) => root.querySelectorAll('button').find((node) => node.textContent.includes(text) || node.getAttribute('aria-label')?.includes(text));
const shownPins = () => $$('.poi-pin.is-shown').filter((node) => !node.classList.contains('is-dot'));
const paused = () => $('#pause').getAttribute('aria-label') === 'Play';
const place = (node) => node.style.transform.match(/-?[\d.]+(?=px)/g).map(Number);
const middle = (node) => { const [x, y] = place(node); return { clientX: x, clientY: y }; };

/** Runs the engine's own loop. */
function run(seconds) {
  for (let i = 0; i < seconds * 30; i += 1) page.renderer().loop((clock += 1000 / 30));
}

function tap({ clientX, clientY }, pointerType = 'touch') {
  const init = { pointerId: 1, button: 0, pointerType, clientX, clientY };
  page.fire($('#scene'), 'pointerdown', init);
  page.fire($('#scene'), 'pointerup', init);
}

before(async () => {
  if (skip) return;
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  page = installBrowser({ html, url: 'http://localhost/?age=junior#earth' });
  $ = page.document.querySelector;
  $('.stage').box = [0, 0, WIDTH, HEIGHT];
  $('#scene').box = [0, 0, WIDTH, HEIGHT];
  await import('../src/main.js');
  for (let i = 0; i < 400 && $('body').dataset.view === 'loading'; i += 1) await settle();
}, { timeout: 60_000 });

test('the 3D view opens on Earth with pins and a matching list', { skip }, () => {
  assert.equal($('body').dataset.view, 'space');
  assert.equal(title(), 'Earth');
  run(5); // Let the opening flight finish.
  assert.ok(shownPins().length >= 3, `${shownPins().length} pins on show`);
  assert.ok(shownPins().length < $$('.poi-pin').length, 'the far side is hidden');
  assert.equal($$('.poi-tray__list button').length, $$('.poi-pin').length);
  assert.equal($('.poi-bar__toggle small').textContent, String($$('.poi-pin').length));
  assert.ok($$('.poi-pin').length >= 12);
});

test('pins turn with Earth and leave at the edge', { skip }, () => {
  const seen = new Set();
  const first = shownPins()[0];
  const start = place(first);
  run(0.5);
  assert.notDeepEqual(place(first), start);
  for (let i = 0; i < 20; i += 1) {
    run(1);
    for (const pin of shownPins()) seen.add(pin.dataset.id);
  }
  assert.ok(seen.size >= 10, `${seen.size} different pins came into view in one turn`);
});

test('dragging and tapping empty space never open a point', { skip }, () => {
  const spot = middle(shownPins()[0]);
  const init = { pointerId: 1, button: 0, pointerType: 'touch' };
  page.fire($('#scene'), 'pointerdown', { ...init, ...spot });
  page.fire($('#scene'), 'pointerup', { ...init, clientX: spot.clientX + 60, clientY: spot.clientY });
  assert.equal(title(), 'Earth');
  tap({ clientX: 8, clientY: HEIGHT - 8 });
  assert.equal(title(), 'Earth');
});

test('tapping a pin opens its fact and source, and holds the globe still', { skip }, () => {
  assert.equal(paused(), false);
  const pin = shownPins()[0];
  const name = pin.getAttribute('aria-label').split('. ')[1];
  tap(middle(pin));
  assert.equal(title(), name);
  hasFocus($('#panel-title'));
  assert.equal(pin.getAttribute('aria-current'), 'true');
  assert.ok($('.poi-card .reading').textContent.length > 40);
  assert.ok($('.poi-card .sources a').getAttribute('href').startsWith('https://'));
  assert.ok($('.poi-card__where').textContent.length > 40);
  assert.equal(paused(), true);
  assert.equal(globalThis.location.hash, '#earth', 'the page address is unchanged');
});

test('the camera turns the chosen point into view and then stops', { skip }, () => {
  for (const row of $$('.poi-tray__list button')) {
    row.click();
    run(4);
    const pin = $(`.poi-pin[data-id="${row.dataset.id}"]`);
    assert.ok(pin.classList.contains('is-shown') && !pin.classList.contains('is-dot'), row.dataset.id);
    assert.equal(pin.getAttribute('aria-current'), 'true');
  }
  const pin = $('.poi-pin[aria-current]');
  const rest = place(pin);
  run(1);
  assert.deepEqual(place(pin), rest);
});

test('arrows walk through the points, and Back returns to Earth and restarts time', { skip }, () => {
  $$('.poi-tray__list button')[0].click();
  assert.match($('.panel .kicker').textContent, /^1 of \d+ on Earth$/);
  buttonNamed('Next point').click();
  assert.match($('.panel .kicker').textContent, /^2 of/);
  assert.equal(title(), $$('.poi-tray__list button')[1].querySelector('span').childNodes[0].textContent);
  buttonNamed('Back to Earth', $('#panel')).click();
  assert.equal(title(), 'Earth');
  assert.equal(paused(), false);
  absent('.poi-pin[aria-current]');
});

test('the keyboard reaches pins with one Tab stop and arrow keys', { skip }, () => {
  run(0.2);
  const stops = $$('.poi-pin[tabindex="0"]');
  assert.equal(stops.length, 1);
  stops[0].focus();
  assert.equal(paused(), true, 'a focused pin does not turn away');
  page.fire(stops[0], 'keydown', { key: 'ArrowRight' });
  const next = page.document.activeElement;
  assert.ok(next.classList.contains('poi-pin') && next !== stops[0]);
  next.click();
  assert.equal(title(), next.getAttribute('aria-label').split('. ')[1]);
  page.fire($('#panel-title'), 'keydown', { key: 'Escape' });
  assert.equal($('#panel').hidden, true);
  assert.equal(paused(), false);
  $('#more').click();
  assert.equal(title(), 'Earth');
});

test('someone who paused time keeps it paused', { skip }, () => {
  $('#pause').click();
  assert.equal(paused(), true);
  $$('.poi-tray__list button')[2].click();
  buttonNamed('Back to Earth', $('#panel')).click();
  assert.equal(paused(), true);
  $('#pause').click();
});

test('pins hide while Earth spins too fast to follow, and opening one brings them back', { skip }, () => {
  const speedUp = (times) => { for (let i = 0; i < times; i += 1) $('#speed').click(); };
  run(0.2);
  assert.ok(shownPins().length);
  speedUp(2);
  assert.match($('#speed').textContent, /^Faster/);
  run(0.2);
  assert.equal($$('.poi-pin.is-shown').length, 0);
  assert.equal($('.poi-bar').hidden, false, 'the list stays');
  const row = $$('.poi-tray__list button')[0];
  row.click();
  run(4);
  assert.ok($(`.poi-pin[data-id="${row.dataset.id}"]`).classList.contains('is-shown'), 'time stops, so the pin can be seen');
  buttonNamed('Back to Earth', $('#panel')).click();
  run(0.2);
  assert.equal($$('.poi-pin.is-shown').length, 0);
  speedUp(2);
  assert.match($('#speed').textContent, /^Normal/);
  run(0.2);
  assert.ok(shownPins().length);
});

test('choosing a time changes the pins, and explains what they mean', { skip }, () => {
  const picker = $('.poi-tray__time select');
  const choose = (chapter) => { picker.value = chapter; page.fire(picker, 'change'); };
  choose('first-life');
  assert.ok($('.poi-pin[data-id="strelley-pool"]'));
  absent('.poi-pin[data-id="amazon"]');
  assert.match($('.poi-tray__note').textContent, /still shows today’s map/);
  assert.ok($('.poi-pin[data-id="warm-pools"]').classList.contains('is-approximate'));
  assert.equal($('.poi-pin[data-id="strelley-pool"]').classList.contains('is-approximate'), false);
  $$('.poi-tray__list button').find((row) => row.dataset.id === 'warm-pools').click();
  assert.match($('.poi-card__kind').textContent, /Idea, not proved/);
  assert.match($('.poi-card__where').textContent, /Nobody knows where this happened/);
  choose('jurassic');
  assert.equal(title(), 'Earth', 'a point that is not in the new chapter closes');
  choose('today');
});

test('Listen reads one point, turns into Stop, and stops when you move on', { skip }, () => {
  $$('.poi-tray__list button')[0].click();
  const button = () => $('.poi-card .listen');
  assert.equal(button().textContent, 'Listen');
  assert.match(button().getAttribute('aria-label'), /^Listen to /);
  button().click();
  assert.equal(button().textContent, 'Stop');
  assert.ok(page.speech.now.text.includes(title()));
  button().click();
  assert.equal(page.speech.now, null);
  assert.equal(button().textContent, 'Listen');
  button().click();
  buttonNamed('Next point').click();
  assert.equal(page.speech.now, null);
  button().click();
  page.speech.finish();
  assert.equal(button().textContent, 'Listen');
  buttonNamed('Back to Earth', $('#panel')).click();
  buttonNamed('Listen to Earth', $('#panel')).click();
  assert.match(page.speech.now.text, /^Earth\./, 'the planet has its own Listen button');
  $$('.poi-tray__list button')[0].click();
  assert.equal(page.speech.now, null, 'and gives way when a pin is opened');
  buttonNamed('Back to Earth', $('#panel')).click();
});

test('the panel list offers the same pins', { skip }, () => {
  buttonNamed('Points of interest', $('#panel')).click();
  const item = $$('#panel details').find((node) => node.textContent.includes('Where continents collide'));
  buttonNamed('Show this pin', item).click();
  assert.equal(title(), 'Where continents collide');
});

test('other worlds have their own pins, and stars far away have none', { skip }, () => {
  $('#dock').querySelector('[data-id="mars"]').click();
  assert.equal(title(), 'Mars');
  assert.ok($('.poi-pin[data-id="olympus-mons"]') && !$('.poi-pin[data-id="hawaii"]'));
  assert.equal($('.poi-tray__time').hidden, true);
  run(5);
  assert.ok(shownPins().length);
  $('#tab-deep').click();
  assert.equal($('.poi-bar').hidden, true);
  assert.equal($$('.poi-pin').length, 0);
});

test('the Life on Earth timeline can be browsed and read aloud, and leads to its pins', { skip }, async () => {
  buttonNamed('Earth History', $('#hero')).click();
  const dialog = $('.atlas-library');
  buttonNamed('Life on Earth', dialog.querySelector('nav')).click();
  assert.equal(globalThis.location.hash, '#encyclopedia/life');
  assert.equal(dialog.querySelectorAll('.life-list button').length, 13);
  assert.match(dialog.querySelector('.life-list button').textContent, /Still a mystery/);

  dialog.querySelector('.life-list button').click();
  assert.equal(dialog.querySelector('h3').textContent, 'Life begins, somewhere');
  hasFocus(dialog.querySelector('h3'));
  assert.ok(dialog.querySelector('figure svg'));
  dialog.querySelector('.listen').click();
  assert.match(page.speech.now.text, /^Life begins, somewhere\./);
  buttonNamed('Next', dialog).click();
  assert.equal(page.speech.now, null, 'reading stops on the next page');
  assert.equal(globalThis.location.hash, '#encyclopedia/life/microbes');

  for (let i = 0; i < 11; i += 1) buttonNamed('Next', dialog).click();
  assert.equal(dialog.querySelector('h3').textContent, 'Life today');
  assert.equal(buttonNamed('Next', dialog).disabled, true);
  assert.ok(dialog.querySelector('figure img'));

  buttonNamed('All steps', dialog).click();
  buttonNamed('at the coast', dialog).click();
  assert.match(dialog.querySelector('.life-caution').textContent, /does not show that life began at the coast/);
  dialog.querySelector('.life-pins button').click();
  await settle();
  assert.equal(dialog.open, false);
  assert.equal(title(), 'Ancient microbe mounds');
  assert.equal($('.poi-tray__time select').value, 'first-life');
  hasFocus($('#panel-title'));
  run(6);
  assert.ok($('.poi-pin[data-id="strelley-pool"]').classList.contains('is-shown'));
});

test('a chapter of Earth History leads to the timeline and to its pins', { skip }, async () => {
  buttonNamed('Read this chapter', $('#panel')).click();
  const dialog = $('.atlas-library');
  assert.equal(globalThis.location.hash, '#encyclopedia/earth-history/first-life');
  buttonNamed('Life on Earth timeline', dialog).click();
  assert.equal(dialog.querySelector('h3').textContent, 'The first life we can find');
  buttonNamed('Read this chapter', dialog).click();
  buttonNamed('pins on the globe', dialog).click();
  await settle();
  assert.equal(title(), 'Earth');
  assert.equal($('.poi-tray__time select').value, 'first-life');
});
