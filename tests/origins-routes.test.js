// Drives the real encyclopedia, with every section it had before, through a
// small fake page. No layout is computed, so this checks routes, not looks.

import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installFakeDom, stubBundler } from './helpers/origins-fake-dom.js';
import { CATALOG } from '../src/data/catalog.js';
import { EARTH_STAGES } from '../src/data/encyclopedia/earth.js';
import { OTHER_LABS } from '../src/data/encyclopedia/science-labs.js';
import { CHAPTER_FOR, ORIGINS_CHAPTERS, NEW_ORIGINS_EVIDENCE } from '../src/data/origins.js';
import { KNOWN_WORLDS, NEBULA_TYPES, nebulaEntries, systemEntries } from '../src/data/exotic-catalog.js';

const ready = stubBundler();
const options = { skip: ready ? false : 'needs module hooks from Node 22.15 or later' };
const page = installFakeDom();
let [encyclopedia, categoryFor, level] = [null, null, 'junior'];

before(async () => {
  if (!ready) return;
  const module = await import('../src/ui/encyclopedia-compact.js');
  categoryFor = module.categoryFor;
  encyclopedia = module.installEncyclopedia({ getLevel: () => level, setLevel: (next) => { level = next; }, visit() {}, visitStory() {} });
});

const dialog = () => page.document.querySelector('dialog');
const body = () => dialog().querySelector('.dialog__body');
const text = () => body().textContent;
const heading = () => body().querySelector('h3')?.textContent;
const buttons = (selector = 'button') => body().querySelectorAll(selector);
const press = (label) => {
  const target = buttons().find((node) => node.textContent.trim() === label);
  assert.ok(target, `no button “${label}”`);
  target.click();
};
const show = (category, id = '', reading = 'junior') => { level = reading; encyclopedia.open(category, id); };
const slide = (label, value) => { const slider = body().querySelector(`[aria-label="${label}"]`); slider.value = value; slider.fire('input'); };
const markup = () => { const collect = (node) => node.innerHTML + node.children.map(collect).join(''); return collect(body()); };

test('the opening screen and the encyclopedia tabs both lead to the journey', options, () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const hero = html.slice(html.indexOf('hero__actions'), html.indexOf('id="ride"'));
  assert.match(hero, /data-encyclopedia="origins">Cosmic Origins</);
  assert.match(hero, /data-encyclopedia="earth-history">Earth History</, 'the earlier shortcut is still there');
  show('planets');
  const tabs = body().querySelector('nav').children.map((node) => node.textContent);
  assert.deepEqual(tabs, ['Planets', 'Compare Planets', 'Planet Puzzles', 'Cosmic Origins', 'Earth History', 'Life on Earth', 'Dynamic Earth', 'Stars', 'Star Types', 'Nebulae', 'Planet Systems', 'Galaxies', 'Dwarf Worlds', 'Asteroids & Comets', 'More Space', 'Science Lab', 'Terrain Maps', 'Spacecraft Journeys', 'Image Gallery']);
  press('Cosmic Origins');
  assert.equal(page.location.hash, '#encyclopedia/origins');
  assert.equal(heading(), 'How did we get here?');
  assert.equal(buttons('.origins-card').length, 10);
});

test('the journey can be walked from start to finish and back to the overview', options, () => {
  show('origins');
  press('Start at the beginning');
  ORIGINS_CHAPTERS.forEach((chapter, i) => {
    assert.equal(page.location.hash, `#encyclopedia/origins/${chapter.id}`);
    assert.equal(heading(), chapter.title);
    assert.match(text(), new RegExp(`COSMIC ORIGINS · ${i + 1} / 10`));
    assert.equal(page.document.activeElement, body().querySelector('#origins-title'), 'the new heading gets the focus');
    assert.equal(buttons('.origins-ruler__row').filter((row) => row.getAttribute('aria-current')).length, 1);
    press(ORIGINS_CHAPTERS[i + 1] ? `${ORIGINS_CHAPTERS[i + 1].title} ›` : 'Back to all chapters');
  });
  assert.equal(heading(), 'How did we get here?');
});

test('a chapter address opens directly, and an unknown one falls back to the overview', options, () => {
  page.location.hash = '#encyclopedia/origins/first-light';
  encyclopedia.readLocation();
  assert.equal(heading(), 'The fog clears');
  show('origins', 'no-such-chapter');
  assert.equal(heading(), 'How did we get here?');
  show('systems', 'no-such-system');
  assert.equal(heading(), 'Unusual planet systems');
  show('nebulae', 'no-such-nebula');
  assert.equal(heading(), 'Nebulae');
});

test('every reading mode shows its own text, and Science adds evidence with sources beside it', options, () => {
  for (const chapter of ORIGINS_CHAPTERS) {
    const seen = {};
    for (const mode of ['little', 'junior', 'teen', 'science']) { show('origins', chapter.id, mode); seen[mode] = text(); }
    for (const mode of ['little', 'junior', 'teen']) assert.ok(seen[mode].includes(chapter[mode]), `${chapter.id} ${mode}`);
    assert.ok(!seen.little.includes(chapter.teen) && !seen.little.includes(chapter.science), chapter.id);
    assert.ok(!seen.teen.includes(chapter.science) && seen.science.includes(chapter.teen) && seen.science.includes(chapter.science), chapter.id);
    const note = body().querySelector('.science-note');
    assert.deepEqual(note.querySelectorAll('a').map((link) => link.getAttribute('href')), chapter.sources.map(({ url }) => url), chapter.id);
    for (const mode of Object.keys(seen)) assert.ok(seen[mode].includes(chapter.observed) && seen[mode].includes(chapter.inferred), `${chapter.id} ${mode}`);
  }
});

test('every onward link in the journey reaches a real page', options, () => {
  for (const chapter of ORIGINS_CHAPTERS) {
    for (const [label, category, id] of chapter.related) {
      show('origins', chapter.id);
      press(label);
      assert.equal(page.location.hash, `#encyclopedia/${category}${id ? `/${id}` : ''}`);
      assert.ok(heading(), label);
      // The search box only appears on a section's own index, so it marks a dead link.
      if (id) assert.equal(body().querySelector('input[type="search"]'), null, `${label} fell back to an index`);
      // These two sections quietly show their first page when an id is wrong.
      if (category === 'science') assert.ok(id === 'moon-formation' || OTHER_LABS.some((lab) => lab.id === id), id);
      if (category === 'earth-history') assert.ok(EARTH_STAGES.some((stage) => stage.id === id), id);
    }
  }
});

test('articles that were here before point into the story', options, () => {
  for (const [id, chapterId] of Object.entries(CHAPTER_FOR)) {
    encyclopedia.openObject(id);
    const chapter = ORIGINS_CHAPTERS.find((item) => item.id === chapterId);
    assert.ok(chapter, id);
    press(`In the big story: ${chapter.title}`);
    assert.equal(page.location.hash, `#encyclopedia/origins/${chapterId}`);
  }
});

test('the ruler switches scale and never draws a bar for inflation', options, () => {
  show('origins');
  const starts = () => buttons('.origins-ruler__row').map((row) => row.querySelector('i')?.getAttribute('style') ?? null);
  press('Even ruler');
  const even = starts();
  press('Powers of ten');
  const tens = starts();
  assert.equal(even[1], null);
  assert.equal(tens[1], null);
  assert.match(text(), /No date to draw/);
  assert.equal(even[3], '--from:0;--to:0');
  assert.match(tens[3], /--from:0\.7/);
  assert.match(text(), /Do not compare the lengths/);
  press('Even ruler');
});

test('stretching space works from any home galaxy', options, () => {
  show('origins', 'expansion');
  assert.match(text(), /You live in the Amber galaxy/);
  slide('Stretch space', 150);
  assert.match(text(), /From Amber, every other galaxy is 1\.5 times as far away/);
  press('Coral');
  assert.match(text(), /From Coral, every other galaxy is 1\.5 times as far away/);
  assert.match(text(), /None of them is the centre/);
  show('origins', 'inflation');
  assert.equal(body().querySelector('[aria-label="Stretch space"]'), null);
});

test('all ten nebulae are listed by type and open with their own drawing', options, () => {
  const members = NEBULA_TYPES.flatMap((type) => type.members);
  show('nebulae');
  const names = buttons('.origins-card').map((card) => card.querySelector('strong').textContent);
  assert.equal(names.length, members.length);
  members.forEach((id, i) => {
    show('nebulae');
    buttons('.origins-card')[i].click();
    assert.equal(page.location.hash, `#encyclopedia/nebulae/${id}`);
    assert.equal(heading(), names[i]);
    assert.ok(markup().includes(`exhibit-${id}`), `${id} has a drawing`);
  });
  for (const entry of nebulaEntries) {
    show('nebulae', entry.id, 'science');
    assert.ok(text().includes(entry.evidence), entry.id);
    for (const { url } of entry.sources) assert.ok(body().querySelectorAll('a').some((link) => link.getAttribute('href') === url), url);
  }
});

test('systems can be filtered, opened and played', options, () => {
  show('systems');
  press('All');
  assert.equal(buttons('.origins-card').length, systemEntries.length);
  press('Super-Earths');
  assert.deepEqual(buttons('.origins-card').map((card) => card.querySelector('strong').textContent), systemEntries.filter((entry) => entry.themes.includes('super-earth')).map(({ name }) => name));
  press('All');
  for (const entry of systemEntries) {
    show('systems', entry.id);
    assert.equal(heading(), entry.name);
    assert.ok(markup().includes(`orbits-${entry.id}`), entry.id);
    slide(`Time in the ${entry.name} system`, 1000);
    assert.match(text(), new RegExp(`Day ${entry.system.span}`));
    assert.match(text(), entry.system.planets.some(({ radius }) => radius) ? /Widths are to scale with Earth/ : /nobody has measured the width of any planet/);
  }
  KNOWN_WORLDS.forEach(([category, id], i) => {
    show('systems');
    const link = body().querySelectorAll('.atlas-library__cards').at(-1).children[i];
    const name = link.textContent;
    link.click();
    assert.equal(page.location.hash, `#encyclopedia/${category}/${id}`);
    assert.equal(heading(), name);
  });
});

test('the orbit player stops when its page is left or calm motion is on', options, () => {
  const run = (time) => { const frame = page.frames.findLast(Boolean); page.frames.length = 0; frame?.(time); return page.frames.filter(Boolean).length; };
  show('systems', 'kepler-16');
  press('▶ Play');
  assert.equal(run(0), 1);
  assert.equal(run(50), 1);
  assert.match(text(), /Day 0\.8/);
  page.document.body.dataset.calm = 'true';
  assert.equal(run(100), 0, 'calm motion stops it');
  delete page.document.body.dataset.calm;
  press('▶ Play');
  assert.equal(run(200), 1);
  show('origins');
  assert.equal(run(250), 0, 'leaving the page stops it');
});

test('new entries reach the finder in the right section, and old ones keep theirs', options, () => {
  const found = (id, category) => encyclopedia.searchExtras.find((entry) => entry.id === id && entry.category === category);
  for (const id of [...nebulaEntries.map((entry) => entry.id), 'ring-nebula', 'crab-nebula']) assert.equal(found(id, 'stars')?.groupName, 'Nebulae', id);
  for (const { id } of systemEntries) assert.equal(found(id, 'systems')?.groupName, 'Planet systems', id);
  for (const { id } of ORIGINS_CHAPTERS) assert.ok(found(id, 'origins'), id);
  assert.equal(categoryFor(CATALOG.find(({ id }) => id === 'orion-nebula')), 'stars');
  assert.equal(categoryFor(CATALOG.find(({ id }) => id === 'proxima-b')), 'more');
});

test('every earlier article still opens in its own section', options, () => {
  const added = new Set([...nebulaEntries, ...systemEntries].map(({ id }) => id));
  for (const entry of CATALOG.filter(({ id }) => !added.has(id))) {
    encyclopedia.openObject(entry.id);
    assert.equal(page.location.hash, `#encyclopedia/${categoryFor(entry)}/${entry.id}`);
    assert.ok(heading(), entry.id);
  }
  for (const category of ['earth-history', 'stars', 'star-types', 'galaxies', 'dwarf-worlds', 'more', 'images']) {
    show(category);
    assert.ok(heading(), category);
  }
});

test('new early-star sources and sonification are optional external links', options, () => {
  for (const mode of ['little','junior','teen','science']) {
    show('origins','first-stars',mode);
    const card=body().querySelector('[aria-label="New evidence about early stars"]');
    const expected=[NEW_ORIGINS_EVIDENCE.hebe.url];
    if(mode!=='little')expected.push(NEW_ORIGINS_EVIDENCE.spectrum.url);
    if(mode==='teen'||mode==='science')expected.push(NEW_ORIGINS_EVIDENCE.paper.url);
    assert.deepEqual(card.querySelectorAll('a').map(a=>a.getAttribute('href')),expected);
    show('star-types','',mode);
    const sound=body().querySelector('[aria-label="Listen to a stellar nursery"]');
    assert.equal(sound.querySelector('a').getAttribute('href'),NEW_ORIGINS_EVIDENCE.orion.url);
    assert.equal(sound.querySelectorAll('audio').length,0);
  }
});
