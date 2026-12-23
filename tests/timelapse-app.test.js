// Runs the real controller and 2D view on a stand-in page and walks through the
// time-lapses the way a visitor would. The steps share one page, in order.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { installPage } from './support/page.js';
import { getTimelapse } from '../src/data/timelapse.js';
import { STAGE_SECONDS } from '../src/lib/timelapse.js';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const page = installPage(html, { url: 'http://atlas.test/?view=2d&age=junior#time-lapse/moon/3' });
const { document, entries } = page;
await import('../src/main.js');

const $ = (selector) => document.querySelector(selector);
const lapse = $('.lapse');
const named = (label, root = document) => root.querySelector(`[aria-label="${label}"]`);
const worded = (text, root = document) => root.all((node) => node.tag === 'button' && node.textContent.includes(text))[0];
const mode = () => document.body.dataset.mode;
const heading = () => $('#panel-title').textContent;

test('a shared link opens the right stage, with words, picture and sources', () => {
  assert.equal(mode(), 'timelapse');
  assert.equal(document.body.dataset.view, 'flat');
  assert.equal(document.body.dataset.panel, 'open');
  assert.equal(heading(), getTimelapse('moon').stages[2].title);
  assert.match($('#panel').textContent, /Moon, stage 3 of 10/);
  assert.match(document.title, /^The Moon Through Time, stage 3: /);
  assert.ok($('#flat').querySelector('svg'), 'the 2D view shows a drawing');
  assert.equal(lapse.hidden, false);
  assert.ok(lapse.querySelector('.lapse__sources').querySelector('a'));
  assert.equal($('#pause').attributes['aria-label'], 'Pause', 'the scene is moving');
});

test('the clock moves the words, the picture and the address, but not the back button', () => {
  const [words, picture, depth] = [heading(), $('#flat').querySelector('svg').attributes['aria-label'], entries.length];
  page.wait(STAGE_SECONDS + 1);
  assert.notEqual(heading(), words);
  assert.notEqual($('#flat').querySelector('svg').attributes['aria-label'], picture);
  assert.match(location.hash, /^#time-lapse\/moon\/4$/);
  assert.equal(entries.length, depth);
});

test('Space pauses, and the bracket keys step', () => {
  document.body.fire('keydown', { key: ' ' });
  page.wait(STAGE_SECONDS * 2);
  assert.equal(location.hash, '#time-lapse/moon/4');
  assert.ok(named('Play', lapse));
  document.body.fire('keydown', { key: ']' });
  page.wait(1);
  assert.equal(location.hash, '#time-lapse/moon/5');
  document.body.fire('keydown', { key: '[' });
  page.wait(1);
  assert.equal(location.hash, '#time-lapse/moon/4');
});

test('closing the words keeps the time-lapse, even when changing journey', () => {
  named('Close information').click();
  assert.deepEqual([mode(), document.body.dataset.panel, $('#more').hidden], ['timelapse', 'closed', false]);
  const depth = entries.length;
  lapse.querySelector('[data-lapse="earth"]').click();
  assert.equal(location.hash, '#time-lapse/earth/1');
  assert.equal(entries.length, depth + 1);
  assert.equal(document.body.dataset.panel, 'closed');
  $('#more').click();
  assert.match($('#panel').textContent, /Earth, stage 1 of 16/);
});

test('jumping, reading levels and Earth History all stay in step', () => {
  const jump = lapse.querySelector('.lapse__jump');
  jump.value = '10';
  jump.fire('change');
  page.wait(1);
  assert.equal(location.hash, '#time-lapse/earth/11');
  assert.equal(heading(), 'Pangaea splits as dinosaurs spread');

  const level = $('#level');
  level.value = 'little';
  level.dispatchEvent(new Event('change'));
  assert.deepEqual([mode(), heading()], ['timelapse', 'Pangaea splits as dinosaurs spread']);

  worded('Read this Earth History chapter', $('#panel')).click();
  assert.equal(location.hash, '#encyclopedia/earth-history/jurassic');
  page.wait(STAGE_SECONDS * 3);
  assert.equal(location.hash, '#encyclopedia/earth-history/jurassic', 'the clock waits behind an open dialog');
  worded('Next ›').click();
  worded('3D time-lapse', $('.atlas-library')).click();
  page.wait(1);
  assert.equal(location.hash, '#time-lapse/earth/12');
  assert.equal(heading(), 'A warm world with flowers');
});

test('the 2D card lists the points for its stage, and a point leads back to the stage', () => {
  const panel = $('#panel');
  const rows = () => panel.querySelector('.poi-stage').querySelector('ol').querySelectorAll('button');
  assert.match(panel.querySelector('.poi-stage').textContent, /Flowers, T\. rex and an asteroid.*145 to 66 million/);
  rows().find((row) => row.dataset.id === 'chicxulub').click();
  assert.equal(heading(), 'Where the asteroid hit');
  assert.match(panel.textContent, /There is no pin on this globe/);
  worded('Back to this stage', panel).click();
  assert.deepEqual([heading(), location.hash], ['A warm world with flowers', '#time-lapse/earth/12']);
});

test('closing the time-lapse returns to the place it is about, and back again', () => {
  named('Close the time-lapse', lapse).click();
  assert.deepEqual([mode(), location.hash, lapse.hidden], ['place', '#earth', true]);
  assert.equal(heading(), 'Earth');
  worded('Watch Earth change in 3D', $('#panel')).click();
  assert.deepEqual([mode(), lapse.hidden], ['timelapse', false]);
  page.back();
  assert.deepEqual([mode(), lapse.hidden], ['place', true]);
});

test('the older story tours, ride and start screen still work', () => {
  for (const [id, story] of [['moon', 'moon-origin'], ['sun', 'sun-future']]) {
    worded('All places').click();
    const finder = $('#places-dialog');
    const search = finder.querySelector('#places-search');
    search.value = id === 'moon' ? 'Luna' : 'Sol';
    search.fire('input');
    finder.querySelector('.finder__card').click();
    assert.equal(location.hash, `#${id}`);
    $('#panel').querySelector('[data-key="story"]').click();
    assert.equal(location.hash, `#story/${story}/1`);
    $('#panel').querySelector('[data-key="step-next"]').click();
    assert.equal(location.hash, `#story/${story}/2`);
    assert.equal(lapse.hidden, true);
  }
  $('#home').click();
  assert.equal(mode(), 'hero');
  $('#hero-ride').click();
  assert.equal(mode(), 'ride');
  page.wait(1);
  $('#home').click();
});

test('the start screen, menu and search all lead to a time-lapse', () => {
  $('#hero-lapse').click();
  assert.equal(location.hash, '#time-lapse/solar-system/1');
  $('#home').click();
  $('#atlas-timelapse').click();
  assert.equal(location.hash, '#time-lapse/solar-system/1');
  $('#atlas-places').click();
  const finder = $('#places-dialog');
  const search = finder.querySelector('#places-search');
  search.value = 'giant impact';
  search.fire('input');
  const card = finder.querySelectorAll('.finder__card').find((node) => node.textContent.includes('The Moon Through Time'));
  assert.ok(card, 'search finds the Moon time-lapse');
  card.click();
  assert.equal(location.hash, '#time-lapse/moon/1');
});

test('calm motion stops everything, and stages still change on request', () => {
  $('#atlas-about').click();
  const about = $('#about-dialog');
  const calm = about.all((node) => node.tag === 'input')[0];
  calm.checked = true;
  calm.fire('change');
  about.close();
  assert.equal(document.body.dataset.calm, 'true');
  const at = location.hash;
  page.wait(STAGE_SECONDS * 2);
  assert.equal(location.hash, at);
  named('Next stage', lapse).click();
  assert.equal(location.hash, '#time-lapse/moon/2');
  assert.match($('#panel').textContent, /Compare competing ideas/);
});
