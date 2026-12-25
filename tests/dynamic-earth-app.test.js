// Starts the real app and 3D engine on a stand-in page, and reaches Dynamic Earth the ways a
// visitor would: the Atlas menu, Earth's panel, the finder, Ask the Atlas, a pin and an address.
// Tests run in order and share one app.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as nodeModule from 'node:module';
import { before, test } from 'node:test';
import { canLoadApp, installBrowser } from './support/browser.js';
import { EARTH_ARTICLES } from '../src/data/earth-science/articles.js';
import { EARTH_TOPICS } from '../src/data/earth-science/manifest.js';
import { getPoint, pointsFor } from '../src/data/points/index.js';

const skip = canLoadApp ? false : 'needs Node 22.15 or newer';

// Stands in for the network: the page's download can be counted, and made to fail.
const downloads = { page: 0, broken: false, seen: [] };
if (canLoadApp) {
  nodeModule.registerHooks({
    resolve(specifier, context, next) {
      if (/earth-science\/(?:tours|articles|guide)|ui\/dynamic-earth\.js|^\.\/dynamic-earth\.js$/.test(specifier) && !context.parentURL?.includes('/tests/')) {
        downloads.seen.push(specifier);
        if (specifier.endsWith('dynamic-earth.js') && context.parentURL.includes('/ui/encyclopedia')) {
          downloads.page += 1;
          if (downloads.broken) throw new Error('The network is off');
        }
      }
      return next(specifier, context);
    },
  });
}

let page;
let $;
let clock = 0;
let frame = 0;
const frames = new Map();
const settle = () => new Promise((resolve) => { setTimeout(resolve); });
const $$ = (selector) => page.document.querySelectorAll(selector);
const library = () => $('.atlas-library');
const heading = () => library().querySelector('h3').textContent;
const find = (words, root = page.document) => root.querySelectorAll('button').find((node) => node.textContent.trim() === words || node.getAttribute('aria-label') === words);
const press = (words, root) => { const node = find(words, root); assert.ok(node, `no button “${words}”`); node.click(); };
const at = (hash) => assert.equal(globalThis.location.hash, hash);
const go = (hash) => { globalThis.history.pushState(null, '', hash); page.fire(globalThis, 'popstate'); };
const hasFocus = (node) => assert.ok(page.document.activeElement === node, `focus is on "${page.document.activeElement.textContent.slice(0, 40)}"`);

function run(seconds) {
  for (let i = 0; i < seconds * 30; i += 1) {
    clock += 1000 / 30;
    page.renderer().loop(clock);
    const now = [...frames.values()];
    frames.clear();
    for (const draw of now) draw(clock);
  }
}

before(async () => {
  if (skip) return;
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  page = installBrowser({ html, url: 'http://localhost/?age=junior#earth' });
  $ = page.document.querySelector;
  $('.stage').box = [0, 0, 1200, 800];
  $('#scene').box = [0, 0, 1200, 800];
  globalThis.requestAnimationFrame = (draw) => { frames.set(frame += 1, draw); return frame; };
  globalThis.cancelAnimationFrame = (id) => frames.delete(id);
  await import('../src/main.js');
  for (let i = 0; i < 400 && $('body').dataset.view === 'loading'; i += 1) await settle();
}, { timeout: 60_000 });

test('starting the atlas downloads none of it', { skip }, () => {
  assert.equal($('body').dataset.view, 'space');
  assert.deepEqual(downloads.seen, []);
});

test('if the download fails the page says so, and Try again works', { skip }, async () => {
  downloads.broken = true;
  $('#atlas-toggle').click();
  $('#atlas-earth').click();
  at('#encyclopedia/earth-science');
  assert.equal($('#atlas-menu').hidden, true);
  assert.equal(heading(), 'Dynamic Earth');
  assert.match(library().textContent, /Getting this page ready/);
  await settle();
  assert.match(library().textContent, /could not be downloaded/);
  assert.equal(library().querySelectorAll('.atlas-library__nav button').length, 19, 'the rest of the encyclopedia is still there');
  downloads.broken = false;
  press('Try again', library());
  await leaveWhileLoading();
});

/** Goes elsewhere before the page has arrived, then comes back for it. */
async function leaveWhileLoading() {
  assert.match(library().textContent, /Getting this page ready/);
  press('Stars', library().querySelector('nav'));
  for (let i = 0; i < 40; i += 1) await settle();
  assert.equal(heading(), 'Stars', 'a late download does not replace the page somebody moved on to');
  press('Dynamic Earth', library().querySelector('nav'));
  assert.equal(library().querySelectorAll('.earth-card').length, 10, 'after the download it opens at once');
  assert.equal(downloads.page, 2, 'one failure and one download');
}

test('the overview leads to an article and on through the section', { skip }, () => {
  library().querySelectorAll('.earth-card').find((card) => card.textContent.includes('Tsunamis')).click();
  at('#encyclopedia/earth-science/tsunamis');
  assert.equal(heading(), 'Tsunamis');
  hasFocus(library().querySelector('h3'));
  assert.equal(library().querySelector('.atlas-library__nav [aria-current="page"]').textContent, 'Dynamic Earth');
  press('Next: Tornadoes', library());
  at('#encyclopedia/earth-science/tornadoes');
  press('Back to Dynamic Earth', library());
  assert.equal(library().querySelectorAll('.earth-card').length, 10);
});

test('every link at the end of an article opens a real page', { skip }, () => {
  for (const { id, related } of EARTH_ARTICLES) {
    for (const [label, category, target] of related) {
      go(`#encyclopedia/earth-science/${id}`);
      press(label, library());
      at(`#encyclopedia/${category}${target ? `/${target}` : ''}`);
      // Some sections show their list or first page for an id they do not know.
      const expected = library().querySelector('h3').textContent;
      assert.ok(expected, label);
      if (target) assert.equal(library().querySelector('input[type="search"]'), null, `${id}: ${label} fell back to a list`);
      if (category === 'earth-history' && !['drift', 'weather'].includes(target)) assert.equal(library().querySelectorAll('select').find((node) => node.getAttribute('aria-label') === 'Choose an Earth chapter').value, target);
    }
  }
});

test('an address opens its article, and an unknown one opens the overview', { skip }, () => {
  go('#encyclopedia/earth-science/aurora');
  assert.equal(heading(), 'Auroras and the magnetic shield');
  go('#encyclopedia/earth-science/no-such-page');
  assert.equal(heading(), 'Dynamic Earth');
  go('#earth');
  assert.equal(library().open, false);
});

test('Earth’s panel has a button for it, and closing gives the focus back', { skip }, async () => {
  const button = $('#panel').querySelector('[data-key="dynamic-earth"]');
  button.click();
  assert.equal(heading(), 'Dynamic Earth');
  press('Close encyclopedia');
  await settle();
  at('#earth');
  hasFocus($('#panel').querySelector('[data-key="dynamic-earth"]'));
  go('#mars');
  assert.equal($('#panel').querySelector('[data-key="dynamic-earth"]'), null, 'only Earth has it');
  go('#earth');
});

test('the finder leads to the right article for everyday words', { skip }, async () => {
  const words = { volcano: 'volcanoes', lava: 'volcanoes', earthquake: 'earthquakes', tsunami: 'tsunamis', 'tidal wave': 'tsunamis', tornado: 'tornadoes', twister: 'tornadoes', hurricane: 'cyclones', typhoon: 'cyclones', thunder: 'lightning', 'northern lights': 'aurora', glacier: 'ice', landslide: 'ice', 'water cycle': 'water', 'plate tectonics': 'plates' };
  for (const [word, id] of Object.entries(words)) {
    $('#places-button').click();
    const finder = $('#places-search');
    finder.value = word;
    page.fire(finder, 'input');
    const names = $$('#places-results .finder__card').map((card) => card.querySelector('b').textContent);
    const { name } = EARTH_TOPICS.find((topic) => topic.id === id);
    assert.ok(names.indexOf(name) >= 0 && names.indexOf(name) < 4, `${word}: ${names.slice(0, 5)}`);
    $$('#places-results .finder__card')[names.indexOf(name)].click();
    await settle();
    at(`#encyclopedia/earth-science/${id}`);
    assert.equal(heading(), name);
    press('Close encyclopedia');
    await settle();
  }
});

test('Earth History, Pangaea, weather and the Earth article all point here', { skip }, () => {
  const from = { '#encyclopedia/earth-history/oxygen': 'How Earth works: Dynamic Earth', '#encyclopedia/earth-history/drift': 'Why plates move', '#encyclopedia/earth-history/weather': 'How storms work', '#encyclopedia/planets/earth': 'Dynamic Earth: volcanoes, storms, quakes and ice' };
  for (const [hash, label] of Object.entries(from)) {
    go(hash);
    press(label, library());
    assert.match(globalThis.location.hash, /^#encyclopedia\/earth-science/, label);
  }
});

test('changing the reading age redraws the article where it is', { skip }, () => {
  go('#encyclopedia/earth-science/volcanoes');
  const { text, science } = EARTH_ARTICLES.find(({ id }) => id === 'volcanoes');
  const age = () => library().querySelectorAll('select').find((node) => node.getAttribute('aria-label') === 'Encyclopedia reading age');
  for (const [level, words] of [['little', text.little[0]], ['science', science], ['junior', text.junior[0]]]) {
    const select = age();
    select.value = level;
    page.fire(select, 'change');
    at('#encyclopedia/earth-science/volcanoes');
    assert.ok(library().textContent.includes(words), level);
    hasFocus(age());
  }
});

test('an animation plays in the app, and stops when the page is left', { skip }, () => {
  go('#encyclopedia/earth-science/earthquakes');
  const slider = library().querySelectorAll('input').find((node) => node.getAttribute('aria-label') === 'Animation progress');
  press('▶ Play', library());
  run(3);
  const reached = Number(slider.value);
  assert.ok(reached > 50, String(reached));
  press('Stars', library().querySelector('nav'));
  run(1);
  assert.equal(Number(slider.value), reached);
  go('#earth');
});

test('a pin leads to its article, and the article leads back to the pin', { skip }, async () => {
  go('#earth');
  $$('.poi-tray__list button').find((row) => row.dataset.id === 'krakatau').click();
  assert.equal($('#panel-title').textContent, getPoint('earth', 'krakatau').title);
  press('Read: How volcanoes work', $('#panel'));
  at('#encyclopedia/earth-science/volcanoes');
  press('Pinatubo', library());
  press('See it on the globe', library());
  await settle();
  assert.equal(library().open, false);
  assert.equal($('#panel-title').textContent, getPoint('earth', 'pinatubo').title);
  hasFocus($('#panel-title'));
  run(6);
  assert.ok($('.poi-pin[data-id="pinatubo"]').classList.contains('is-shown'), 'and the globe turns to it');
});

test('the two pins that already had a link keep it, and gain one', { skip }, () => {
  $$('.poi-tray__list button').find((row) => row.dataset.id === 'himalaya').click();
  assert.ok(find('Read: Inside Earth and moving plates', $('#panel')));
  assert.ok($('#panel').querySelectorAll('.panel__actions button').length >= 3);
});

test('the Theme menu sorts the pins, and never blocks a link', { skip }, async () => {
  const theme = () => $$('.poi-tray__time').find((row) => row.textContent.startsWith('Theme'));
  const pins = () => $$('.poi-pin').map((node) => node.dataset.id).sort();
  const choose = (id) => { const select = theme().querySelector('select'); select.value = id; page.fire(select, 'change'); };
  const everything = pins();
  for (const id of ['ground', 'sky', 'water']) {
    choose(id);
    assert.deepEqual(pins(), pointsFor('earth', { theme: id }).map((point) => point.id).sort(), id);
  }
  go('#encyclopedia/earth-science/volcanoes');
  press('See it on the globe', library());
  await settle();
  assert.equal(theme().querySelector('select').value, '', 'a volcano was asked for, so the water filter is lifted');
  assert.deepEqual(pins(), everything);
  const time = $('.poi-tray__time select');
  time.value = 'jurassic';
  page.fire(time, 'change');
  assert.equal(theme().hidden, true, 'other times have no themes');
  time.value = 'today';
  page.fire(time, 'change');
  assert.equal(theme().hidden, false);
});

test('Ask the Atlas quotes an article and lands on the words', { skip }, async () => {
  go('#earth');
  $('#atlas-ask').click();
  for (let i = 0; i < 40; i += 1) await settle();
  const guide = $('.guide');
  $('#guide-question').value = 'What is storm surge?';
  page.fire(guide.querySelector('form'), 'submit');
  const link = guide.querySelectorAll('.guide__turn').at(-1).querySelector('.guide__where a');
  assert.match(link.getAttribute('href'), /^#encyclopedia\/earth-science\/cyclones$/);
  link.click();
  await settle();
  at('#encyclopedia/earth-science/cyclones');
  assert.ok(library().contains(page.document.activeElement));
  assert.ok(page.document.activeElement.classList.contains('guide-target'));
});

test('each article has its spoken tour, which stops when the page is left', { skip }, async () => {
  for (const { id, name } of EARTH_TOPICS) {
    go(`#encyclopedia/earth-science/${id}`);
    const box = library().querySelector('.topic-audio-tour');
    assert.ok(box.textContent.includes(`Listen: ${name}`), id);
  }
  assert.ok(!downloads.seen.some((name) => name.includes('/tours/')), 'browsing downloads no narration');
  go('#encyclopedia/earth-science/lightning');
  const tour = library().querySelector('.audio-tour__trigger');
  tour.click();
  for (let i = 0; i < 100 && tour.getAttribute('aria-busy') === 'true'; i += 1) await settle();
  assert.deepEqual(downloads.seen.filter((name) => name.includes('/tours/')), ['./earth-science/tours/lightning.js'], 'only the one asked for');
  const controls = library().querySelector('.audio-tour');
  assert.equal(controls.querySelectorAll('button').some((node) => node.textContent === 'Play' || node.textContent === 'Pause'), true);
  if (!page.speech.now) press('Play', controls);
  assert.ok(page.speech.now, 'it speaks');
  press('Pause', controls);
  assert.equal(page.speech.now, null);
  press('Play', controls);
  assert.ok(page.speech.now);
  press('Previous: Hurricanes, typhoons and cyclones', library());
  assert.equal(page.speech.now, null, 'moving on stops it');
  press('Close encyclopedia');
});

test('the overview has no tour of its own, and says nothing', { skip }, () => {
  go('#encyclopedia/earth-science');
  assert.equal(library().querySelector('.topic-audio-tour'), null);
  assert.equal(page.speech.now, null);
  go('#earth');
});
