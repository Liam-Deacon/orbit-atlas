// Starts the real index.html and src/main.js in Node, in the 2D view, and uses the
// planet comparisons the way a reader would. Layout and paint need a real browser.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as nodeModule from 'node:module';
import test from 'node:test';

import { PLANET_IDS } from '../src/lib/planet-stats.js';
import { installFakeDom } from './helpers/fake-dom.js';

const nameOf = (node) => node.getAttribute('aria-label') ?? node.textContent;

test('a reader can reach, use and leave the comparisons from every entrance', { skip: nodeModule.registerHooks ? false : 'needs a Node version with registerHooks' }, async () => {
  // Vite handles style imports and import.meta.env. Plain Node needs these two stand-ins.
  nodeModule.registerHooks({
    load(url, context, next) {
      if (url.endsWith('.css')) return { format: 'module', source: '', shortCircuit: true };
      const result = next(url, context);
      if (!url.includes('/src/') || !result.source) return result;
      return { ...result, source: Buffer.from(result.source).toString().replaceAll('import.meta.env.BASE_URL', '"./"') };
    },
  });
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const { document, window, queries } = installFakeDom({ html, url: 'http://atlas.test/?view=2d' });
  await import('../src/main.js');

  const $ = (selector) => { const node = document.querySelector(selector); assert.ok(node, `${selector} is missing`); return node; };
  const library = $('.atlas-library');
  const button = (root, words) => {
    const node = root.querySelectorAll('button').find((item) => nameOf(item).startsWith(words));
    assert.ok(node, `no button named ${words}`);
    return node;
  };
  const clean = (node, name) => assert.doesNotMatch(node.textContent, /undefined|NaN|\[object/, name);
  const setAge = (level) => { const age = library.querySelector('[aria-label="Encyclopedia reading age"]'); age.value = level; age.fire('change'); };
  const settle = () => new Promise((done) => { setImmediate(done); });
  const close = () => { button(library, 'Close encyclopedia').click(); return settle(); };
  assert.equal(document.body.dataset.view, 'flat');

  // The home screen.
  const hero = $('[data-encyclopedia="compare"]');
  hero.click();
  assert.ok(library.open);
  assert.equal(location.hash, '#encyclopedia/compare');
  assert.equal(document.activeElement.textContent, 'How do the planets compare?');
  button(library, 'Length of a year').click();
  assert.equal(location.hash, '#encyclopedia/compare/year');
  assert.equal(library.querySelector('tbody').children.length, 8);
  setAge('teen');
  assert.match(location.search, /age=teen/);
  assert.equal(location.hash, '#encyclopedia/compare/year', 'changing age keeps the page');
  assert.equal(nameOf(document.activeElement), 'Encyclopedia reading age');
  assert.match(library.textContent, /P² is proportional to a³/);
  await close();
  assert.equal(document.activeElement, hero,'closing returns to the button that opened it');
  assert.equal(location.hash, '');

  // A planet's own panel, including a change of age while the ranking is open.
  $('.dock [data-id="venus"]').click();
  const panel = $('#panel');
  assert.ok(!panel.hidden && panel.querySelector('.pc-tiles'));
  assert.ok(panel.querySelectorAll('.x-details__tile').length >= 3, 'the explorer tiles are still there');
  assert.ok(panel.querySelector('.mission-photo'), 'the mission photo is still there');
  panel.querySelector('[data-key="metric-spin"]').click();
  assert.equal(location.hash, '#encyclopedia/compare/spin.venus');
  assert.match(library.querySelector('.pc-focus').textContent, /Venus: 243 Earth days, backwardSlowest of 8/);
  setAge('little');
  await close();
  assert.equal(document.activeElement.dataset.key, 'metric-spin', 'the redrawn tile gets the focus back');
  assert.ok(panel.contains(document.activeElement));
  assert.equal(location.hash, '#venus');

  // Stepping to the last ranking, whose own Next button is then disabled.
  panel.querySelector('[data-key="metric-year"]').click();
  let steps = 0;
  while (!button(library, 'Next number').disabled) { button(library, 'Next number').click(); steps += 1; }
  assert.equal(steps, 14);
  assert.equal(document.activeElement.tagName, 'h3', 'focus moves to the heading instead of being lost');
  button(library, 'Saturn, open its page').click();
  assert.equal(location.hash, '#encyclopedia/planets/saturn');
  assert.equal(document.activeElement.textContent, 'Saturn');
  button(library, 'Visit in the sky').click();
  await settle();
  assert.equal(location.hash, '#saturn');
  assert.equal(document.activeElement.id, 'panel-title', 'closing late does not pull focus back to a tile');

  // The Atlas menu, a shared link and search.
  $('#atlas-toggle').click();
  $('#atlas-compare').click();
  assert.equal(location.hash, '#encyclopedia/compare');
  assert.ok($('#atlas-menu').hidden);
  await close();
  location.hash = '#encyclopedia/puzzles/uranus-tilt';
  window.fire('hashchange');
  assert.match(library.querySelector('h3').textContent, /What tipped Uranus over/);
  assert.equal(library.querySelectorAll('.pc-idea').length, 2);
  button(library, 'Read about Uranus').click();
  assert.ok(library.querySelector('.pc-tiles'), 'the encyclopedia entry has tiles too');
  button(library, 'Visit in the sky').click();
  await settle();
  assert.ok(!library.open);
  assert.equal(location.hash, '#uranus');
  $('#places-button').click();
  const search = $('#places-search');
  search.value = 'water on venus';
  search.fire('input');
  $('#places-results button').click();
  assert.equal(location.hash, '#encyclopedia/puzzles/venus-ocean');
  await close();

  // Every planet, in both places, at every age.
  for (const level of ['little', 'junior', 'teen', 'science']) {
    $('#level').value = level;
    $('#level').fire('change');
    for (const id of PLANET_IDS) {
      $(`.dock [data-id="${id}"]`).click();
      clean(panel, `${id} panel ${level}`);
      assert.ok(panel.querySelectorAll('.pc-tile').length >= 6);
      const labels = panel.querySelectorAll('dt').map((node) => node.textContent);
      assert.ok(!labels.includes('Year'), `${id} repeats its year below the tiles at ${level}`);
      panel.querySelector('[data-key="article"]').click();
      clean(library, `${id} entry ${level}`);
      assert.ok(library.querySelectorAll('.pc-tile').length >= 6);
      await close();
    }
  }

  // Reduced motion, switched on while the atlas is open.
  queries['(prefers-reduced-motion: reduce)'].fire('change', { matches: true });
  assert.equal(document.body.dataset.calm, 'true');
  location.hash = '#encyclopedia/puzzles/mercury-dance';
  window.fire('hashchange');
  assert.ok(button(library, '▶ Play').hidden);
  assert.ok(library.querySelector('.pc-transport input'));
});
