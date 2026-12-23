import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import { CATALOG } from '../src/data/catalog.js';
import { DAY_LAB, METRICS, getMetric, tileMetrics } from '../src/data/planet-metrics.js';
import { PUZZLES, puzzlesFor } from '../src/data/planet-puzzles.js';
import { rankEntries } from '../src/lib/place-search.js';
import { PLANET_IDS } from '../src/lib/planet-stats.js';
import { COMPARE_SEARCH, dayLab, renderCompare, renderMetricTiles, renderPuzzleLinks, renderPuzzles, seasonLab } from '../src/ui/planet-compare.js';
import { installFakeDom } from './helpers/fake-dom.js';

const LEVELS = ['little', 'junior', 'teen', 'science'];
const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const clean = (node, name) => assert.doesNotMatch(node.textContent, /undefined|NaN|\[object|null|Infinity/, name);
const nameOf = (node) => node.getAttribute('aria-label') ?? node.textContent;
const find = (root, words) => {
  const button = root.querySelectorAll('button').find((node) => nameOf(node).startsWith(words));
  assert.ok(button, `no button named ${words}`);
  return button;
};

/** Renders a page the way the encyclopedia does: open() replaces the page in the same dialog. */
function reader(level = 'little', options) {
  const dom = installFakeDom(options);
  const dialog = dom.make('dialog');
  dialog.setAttribute('open', '');
  const page = { ...dom, visits: [], level, content: null };
  page.open = (category, id = '') => {
    page.visits.push([category, id]);
    dialog.replaceChildren();
    page.content = dom.document.createElement('section');
    dialog.append(page.content);
    if (category === 'compare') renderCompare(page.content, { id, level: page.level, open: page.open });
    if (category === 'puzzles') renderPuzzles(page.content, { id, level: page.level, open: page.open });
    return page.content;
  };
  page.show = (node) => { dialog.replaceChildren(node); return node; };
  return page;
}

test('every ranking renders at every reading level, with its sources and its warning', () => {
  for (const level of LEVELS) for (const metric of METRICS) {
    const content = reader(level).open('compare', `${metric.id}.venus`);
    clean(content, `${metric.id} ${level}`);
    const tables = content.querySelectorAll('table').filter((node) => node.has('pc-table'));
    assert.equal(tables.length, metric.groups?.length ?? 1);
    assert.equal(tables.flatMap((table) => table.querySelectorAll('button')).length, PLANET_IDS.length, `${metric.id} must list all eight`);
    assert.equal(content.all((node) => node.has('is-focus')).length, 1, `${metric.id} marks the planet you came from`);
    if (metric.caveat) assert.ok(content.querySelector('.pc-caveat').textContent.includes(metric.caveat));
    assert.ok(content.textContent.includes(metric.measure) && content.textContent.includes('not a random sample'));
    assert.equal(content.querySelector('details').getAttribute('open') !== null, level === 'teen' || level === 'science');
    for (const link of content.querySelectorAll('a')) assert.match(link.getAttribute('href'), /^https:/);
    if (metric.noMedian) assert.ok(!content.textContent.includes('Middle value'));
  }
});

test('sorting changes the order and the announced state, but not the ranks', () => {
  const content = reader().open('compare', 'spin');
  const rows = () => content.querySelector('tbody').children.map((row) => [row.children[0].textContent, row.querySelector('button').textContent]);
  const heads = content.querySelector('thead').querySelectorAll('th');
  find(content, 'Slowest first').click();
  assert.deepEqual(rows()[0], ['1', 'Venus']);
  assert.equal(heads[2].getAttribute('aria-sort'), 'descending');
  find(content, 'Fastest first').click();
  assert.deepEqual([rows()[0], rows().at(-1)], [['8', 'Jupiter'], ['1', 'Venus']]);
  assert.equal(heads[2].getAttribute('aria-sort'), 'ascending');
  find(content, 'From the Sun').click();
  assert.deepEqual(rows().map(([, name]) => name.toLowerCase()), PLANET_IDS);
  assert.equal(find(content, 'From the Sun').getAttribute('aria-pressed'), 'true');
  assert.equal(find(content, 'Slowest first').getAttribute('aria-pressed'), 'false');
  assert.match(content.querySelectorAll('p').find((node) => node.getAttribute('role') === 'status').textContent, /from the sun/);
  find(content, 'Slowest first').click();
});

test('planets without a value are listed last with a reason and no dot', () => {
  const content = reader().open('compare', 'pressure.jupiter');
  const missing = content.all((node) => node.has('is-missing'));
  assert.equal(missing.length, 4);
  for (const row of missing) {
    assert.match(row.textContent, /Not ranked\. No solid ground/);
    assert.equal(row.children[0].textContent, '–');
    assert.equal(row.all((node) => node.className.includes('pc-track__dot')).length, 0);
  }
  assert.match(content.querySelector('.pc-focus').textContent, /Jupiter: No ground/);
});

test('moving between numbers keeps the planet and the keyboard position', () => {
  const page = reader();
  let content = page.open('compare', 'year.venus');
  assert.equal(page.document.activeElement.tagName, 'h3', 'a new page starts at its heading');
  find(content, 'Next number').click();
  assert.deepEqual(page.visits.at(-1), ['compare', 'solar-day.venus']);
  assert.equal(page.document.activeElement.dataset.key, 'metric-next');
  const picker = page.content.querySelector('select');
  picker.value = 'tilt';
  picker.fire('change');
  assert.deepEqual(page.visits.at(-1), ['compare', 'tilt.venus']);
  assert.equal(page.document.activeElement.dataset.key, 'metric-picker');
  content = page.content;
  find(content, 'Uranus, open its page').click();
  assert.deepEqual(page.visits.at(-1), ['planets', 'uranus']);
  content = page.open('compare', 'not-a-metric');
  assert.match(content.textContent, /How do the planets compare\?/);
  assert.equal(content.querySelectorAll('.pc-card').length, METRICS.length);
});

test('all eight planets have tiles and questions that open the matching page', () => {
  for (const level of LEVELS) for (const id of PLANET_IDS) {
    const page = reader(level);
    const tiles = page.show(renderMetricTiles(id, { level, open: page.open }));
    clean(tiles, `${id} ${level}`);
    const buttons = tiles.querySelectorAll('button');
    assert.equal(buttons.length, tileMetrics(level).length);
    for (const [i, metric] of tileMetrics(level).entries()) {
      assert.match(nameOf(buttons[i]), /Compare the planets\.$/);
      buttons[i].click();
      assert.deepEqual(page.visits.at(-1), ['compare', `${metric.id}.${id}`]);
    }
    const links = renderPuzzleLinks(id, { open: page.open });
    assert.equal(links.querySelectorAll('button').length, puzzlesFor(id).length);
    links.querySelector('button').click();
    assert.deepEqual(page.visits.at(-1), ['puzzles', puzzlesFor(id)[0].id]);
  }
  assert.equal(renderMetricTiles('moon', { level: 'little', open() {} }), null);
  assert.equal(renderPuzzleLinks('pluto', { open() {} }), null);
});

test('every puzzle page shows its label, ideas, limits, pictures and sources at every level', () => {
  for (const level of LEVELS) for (const puzzle of PUZZLES) {
    const page = reader(level);
    const content = page.open('puzzles', puzzle.id);
    clean(content, `${puzzle.id} ${level}`);
    assert.ok(content.textContent.includes(puzzle.cannotSay));
    assert.ok(content.textContent.includes(level === 'science' ? puzzle.teen : puzzle[level]));
    for (const idea of puzzle.ideas) assert.ok(content.textContent.includes(level === 'little' ? idea.little : idea.more), `${puzzle.id}/${idea.id}`);
    const pictures = content.querySelectorAll('figure');
    assert.equal(pictures.length, [puzzle, ...puzzle.ideas].filter((item) => item.art).length);
    for (const picture of pictures) assert.match(picture.textContent, /^Illustration • not to scale/);
    const tags = content.all((node) => node.has('pc-tag')).map((node) => node.textContent);
    assert.equal(tags.length, 1 + puzzle.evidence.length + puzzle.ideas.length, `${puzzle.id} leaves a claim unlabelled`);
    find(content, getMetric(puzzle.metrics[0]).name).click();
    assert.deepEqual(page.visits.at(-1), ['compare', `${puzzle.metrics[0]}.${puzzle.planets[0]}`]);
  }
  const index = reader().open('puzzles');
  assert.equal(index.querySelectorAll('.pc-puzzle').length, PUZZLES.length);
});

test('the Day Lab jumps to each clock, follows the slider and plays only when motion is allowed', () => {
  const page = reader();
  const lab = page.show(dayLab('venus'));
  const slider = lab.querySelector('input');
  const reading = () => slider.getAttribute('aria-valuetext');
  assert.match(reading(), /^Earth days: 0\./);
  find(lab, 'One spin').click();
  assert.match(reading(), /Spins, by the stars: 1\. Noon to noon: 2\.08\. Trips around the Sun: 1\.08/);
  find(lab, 'Noon to noon').click();
  assert.match(reading(), /Noon to noon: 1\. Trips around the Sun: 0\.52/);
  find(lab, 'Mercury').click();
  find(lab, 'Noon to noon').click();
  assert.match(reading(), /Spins, by the stars: 3\. Noon to noon: 1\. Trips around the Sun: 2/);
  find(lab, 'Earth').click();
  find(lab, 'One year').click();
  assert.match(reading(), /Spins, by the stars: 366\.\d+\. Noon to noon: 365\.\d+\. Trips around the Sun: 1/);
  slider.value = '0';
  slider.fire('input');
  assert.match(reading(), /^Earth days: 0\./);

  const play = find(lab, '▶ Play');
  play.click();
  assert.equal(play.textContent, '⏸ Pause');
  let now = 0;
  while (page.frames.length && now < 60000) page.frames.shift()(now += 60);
  assert.equal(play.textContent, '▶ Play', 'it stops by itself at the end');
  assert.match(reading(), /Trips around the Sun: 1$/);
  play.click();
  page.frames.shift()(0);
  lab.remove();
  page.frames.shift()(60);
  assert.equal(page.frames.length, 0, 'it stops when the page is replaced');

  const still = reader('little', { calm: true }).show(dayLab('mercury'));
  assert.notEqual(find(still, '▶ Play').getAttribute('hidden'), null, 'calm motion hides Play');
  find(still, 'One spin').click();
  assert.match(still.querySelector('input').getAttribute('aria-valuetext'), /Spins, by the stars: 1\./, 'the still version works in full');
  assert.deepEqual(Object.keys(DAY_LAB), ['venus', 'mercury', 'earth']);
});

test('the Season Lab reports where the Sun is overhead', () => {
  const lab = reader().show(seasonLab('uranus'));
  assert.match(lab.textContent, /82\.2° up from the equator/);
  assert.match(lab.textContent, /A quarter of the year20\.9 Earth years/);
  find(lab, 'Spring').click();
  assert.match(lab.textContent, /Sun overhead atThe equator/);
  find(lab, 'Venus').click();
  find(lab, 'Midwinter').click();
  assert.match(lab.textContent, /2\.6° down from the equator/);
});

test('search finds the questions people ask, without hiding any place', () => {
  assert.equal(new Set(COMPARE_SEARCH.map((item) => `${item.category}/${item.id}`)).size, COMPARE_SEARCH.length);
  const places = new Set(CATALOG.map((entry) => entry.id));
  for (const item of COMPARE_SEARCH) assert.ok(!places.has(item.id), `${item.id} is also a place`);
  const first = (words) => rankEntries([...CATALOG, ...COMPARE_SEARCH], words)[0]?.id;
  assert.equal(first('venus'), 'venus');
  assert.equal(first('water on venus'), 'venus-ocean');
  assert.equal(first('uranus tilt'), 'uranus-tilt');
  assert.equal(first('venus day'), 'venus-spin');
  assert.equal(first('hottest planet'), 'temperature');
});

test('the home screen, menu, tabs, planet pages and search all lead here', async () => {
  const [html, main, shell, encyclopedia] = await Promise.all(['index.html', 'src/main.js', 'src/ui/atlas-shell.js', 'src/ui/encyclopedia-compact.js'].map(read));
  assert.match(html, /class="hero__actions">[\s\S]*data-encyclopedia="compare"[\s\S]*<\/section>/);
  assert.match(html, /id="atlas-compare"/);
  assert.match(shell, /'atlas-compare': compare/);
  assert.match(main, /compare: \(\) => encyclopedia\.open\('compare'\)/);
  for (const source of [main, encyclopedia]) for (const name of ['renderMetricTiles(', 'renderPuzzleLinks(', 'keepPlainFact(']) assert.ok(source.includes(name), name);
  for (const part of ["['compare','Compare Planets']", "['puzzles','Planet Puzzles']", '...COMPARE_SEARCH', "import './planet-compare.css'"]) assert.ok(encyclopedia.includes(part), part);
});

test('text and marks stay readable on their backgrounds, and no local file is fetched', async () => {
  const css = await read('src/ui/planet-compare.css');
  assert.doesNotMatch(css, /@import|url\(/);
  assert.doesNotMatch(css, /svg \{[^}]*max-height/, 'the drawings crop to fill, so a height limit would cut them off');
  assert.deepEqual(css.match(/^\.(?!pc-|panel |atlas-library |facts\.pc-)[^{]*/gm) ?? [], [], 'these styles must not change other pages');
  const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => { const [low, high] = [light(a), light(b)].sort((x, y) => x - y); return (high + 0.05) / (low + 0.05); };
  const [muted, amber, blue, dialog] = ['#afbedb', '#ffb648', '#5cc8ff', '#091227'];
  const words = [['#c3d3ec', '#172a49'], ['#ffd79b', '#172a49'], [muted, '#14233e'], [muted, '#23406a'], [muted, dialog], [muted, '#26231f'], ['#f6e6cb', '#2a2416'], ['#ffd79b', '#241f22'], ['#8fe3b4', '#111e34'], [amber, '#14233e'], [blue, '#111e34']];
  for (const [ink, paper] of words) assert.ok(contrast(ink, paper) >= 4.5, `${ink} on ${paper} is ${contrast(ink, paper).toFixed(2)}`);
  for (const mark of [amber, blue]) for (const paper of [dialog, '#26231f', '#16294a']) assert.ok(contrast(mark, paper) >= 3, `${mark} dot on ${paper}`);
  for (const colour of new Set(words.flat().filter((hex) => ![muted, amber, blue, dialog, '#111e34'].includes(hex)))) assert.ok(css.includes(colour), `${colour} is no longer used, so this check is out of date`);
});
