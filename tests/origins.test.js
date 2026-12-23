import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG, contentFor, getEntry, neighborOf, parseRoute, validateCatalog } from '../src/data/catalog.js';
import { EVIDENCE } from '../src/data/stories.js';
import { ORIGINS_CHAPTERS, ORIGINS_INTRO, ORIGINS_SEARCH } from '../src/data/origins.js';
import { EXOTIC_SOURCES, NEBULA_TYPES, SYSTEM_NOTES, SYSTEM_THEMES, nebulaEntries, systemEntries } from '../src/data/exotic-catalog.js';
import { AGE_YEARS, LAB_GALAXIES, RULERS, cosmicYearText, expansionFrame, rulerPosition, sizeStrip, systemFrame } from '../src/lib/cosmos.js';
import { EXOTIC_NEBULA_SCENES, ORIGINS_SCENES, SIZE_VIEW, TAG, expansionLayout, expansionScene, sizeScene, systemScene } from '../src/art/origins-scenes.js';
import { kit, W, H } from '../src/art/kit.js';
import { rankEntries } from '../src/lib/place-search.js';

const chapter = (id) => ORIGINS_CHAPTERS.find((item) => item.id === id);
const planetsOf = (id) => getEntry(id).system;
const near = (actual, expected, tolerance, message) => assert.ok(Math.abs(actual - expected) <= tolerance, `${message ?? 'value'}: ${actual} is not within ${tolerance} of ${expected}`);
const sentences = (text) => text.split(/(?<=[.!?])\s+/).filter(Boolean);
const words = (text) => text.split(/\s+/).filter(Boolean).length;

// ---- The journey ---------------------------------------------------------------------

test('ten chapters run in order, and each keeps measurements apart from models', () => {
  assert.deepEqual(ORIGINS_CHAPTERS.map(({ id }) => id), ['expansion', 'inflation', 'first-nuclei', 'first-light', 'first-stars', 'first-galaxies', 'reionization', 'milky-way', 'solar-nebula', 'planets']);
  const dated = ORIGINS_CHAPTERS.filter(({ span }) => span);
  dated.slice(1).forEach(({ id, span }, i) => {
    assert.ok(span[0] <= span[1] && span[1] <= AGE_YEARS, id);
    // Reionization overlaps the first galaxies, so allow neighbours to start together.
    assert.ok(span[0] >= dated[i].span[0] * 0.99, `${id} starts out of order`);
  });
  for (const item of ORIGINS_CHAPTERS) {
    assert.ok(EVIDENCE[item.evidence.level] && item.evidence.text, item.id);
    for (const field of ['title', 'when', 'alt', 'caption', 'little', 'junior', 'teen', 'science', 'observed', 'inferred']) assert.ok(item[field]?.length > 5, `${item.id}.${field}`);
    assert.notEqual(item.observed, item.inferred, item.id);
  }
});

test('chapter text grows with the reader and stays short for the youngest', () => {
  for (const item of ORIGINS_CHAPTERS) {
    assert.equal(new Set([item.little, item.junior, item.teen, item.science]).size, 4, item.id);
    assert.ok(item.little.length < item.junior.length && item.junior.length < item.teen.length + 60, item.id);
    for (const sentence of sentences(item.little)) assert.ok(words(sentence) <= 20, `${item.id}: ${sentence}`);
  }
});

test('the story does not overclaim', () => {
  const expansion = chapter('expansion');
  assert.match(expansion.junior, /not a bomb/);
  assert.match(expansion.junior, /no middle/);
  assert.match(expansion.teen, /observable universe/);
  assert.match(expansion.science, /makes no claim about what came before/);
  assert.match(ORIGINS_INTRO.limits.join(' '), /does not say what happened before/);

  const inflation = chapter('inflation');
  assert.equal(inflation.span, null, 'inflation has no honest date');
  assert.notEqual(inflation.evidence.level, 'strong');
  assert.match(inflation.teen, /hypothesis/);
  assert.match(inflation.junior, /not been proven/);
  assert.match(inflation.little, /Maybe/);

  assert.match(chapter('first-stars').when, /uncertain/);
  assert.match(chapter('first-stars').inferred, /No example has been confirmed/);
  assert.match(chapter('reionization').when, /uncertain/);
  assert.equal(chapter('first-stars').fuzzy, 'end');
  assert.equal(chapter('reionization').fuzzy, 'both');
  assert.match(chapter('first-galaxies').teen, /does not overturn the Big Bang/);
  assert.match(chapter('planets').junior, /probably made the Moon/);
});

test('dates match the text and the rulers', () => {
  assert.deepEqual(chapter('first-light').span, [380_000, 380_000]);
  near(AGE_YEARS - chapter('solar-nebula').span[0], 4.57e9, 1, 'solar nebula');
  assert.match(chapter('solar-nebula').when, /4\.57 billion/);
  assert.match(chapter('first-nuclei').when, /first few minutes/);

  assert.equal(cosmicYearText(chapter('expansion').span), 'All year long');
  assert.match(cosmicYearText(chapter('inflation').span), /too uncertain/);
  assert.equal(cosmicYearText(chapter('first-light').span), 'About 14 minutes into 1 January');
  assert.equal(cosmicYearText(chapter('solar-nebula').span), 'About 2 September');
  assert.equal(cosmicYearText(chapter('planets').span), 'From about 2 September to 5 September');
});

test('both rulers run from left to right, and only the even one is to scale', () => {
  for (const mode of Object.keys(RULERS)) {
    const ticks = RULERS[mode].ticks.map(([years]) => rulerPosition(years, mode));
    assert.equal(ticks[0], 0);
    assert.equal(ticks.at(-1), 1);
    ticks.slice(1).forEach((value, i) => assert.ok(value > ticks[i], mode));
  }
  assert.equal(rulerPosition(AGE_YEARS / 4, 'even'), 0.25);
  assert.equal(rulerPosition(0, 'tens'), 0);
  const step = (years) => rulerPosition(years * 10, 'tens') - rulerPosition(years, 'tens');
  near(step(1), step(1e6), 1e-9, 'every factor of ten is the same step');
  assert.match(RULERS.tens.note, /Do not compare/);
});

test('space stretches the same way from every home, so no galaxy is the centre', () => {
  for (const { id } of LAB_GALAXIES) {
    const frame = expansionFrame(id, 1.7);
    assert.equal(frame.galaxies.filter(({ isHome }) => isHome).length, 1);
    for (const galaxy of frame.galaxies) near(galaxy.distanceNow, galaxy.distanceBefore * 1.7, 1e-9, `${id} to ${galaxy.id}`);
  }
});

// ---- New nebulae and systems -------------------------------------------------------------

test('new entries follow the catalogue rules and are not 3D destinations', () => {
  assert.deepEqual(validateCatalog(), []);
  assert.deepEqual(nebulaEntries.map(({ id }) => id), ['helix-nebula', 'cats-eye-nebula', 'tarantula-nebula', 'lagoon-nebula']);
  assert.equal(systemEntries.length, 10);
  for (const entry of [...nebulaEntries, ...systemEntries]) {
    assert.equal(getEntry(entry.id), entry);
    assert.equal(neighborOf(entry.id, 1), null, entry.id);
    assert.equal(parseRoute(`#${entry.id}`).mode, 'hero', entry.id);
    const texts = ['little', 'junior', 'teen'].map((level) => contentFor(entry, level).text);
    assert.equal(new Set(texts).size, 3, entry.id);
    for (const line of [entry.little.text, entry.little.wow]) for (const sentence of sentences(line)) assert.ok(words(sentence) <= 20, `${entry.id}: ${sentence}`);
  }
  const names = CATALOG.map(({ name }) => name);
  assert.equal(new Set(names).size, names.length, 'no object is listed twice');
});

test('careful claims about exotic worlds stay in place', () => {
  const text = (id) => { const entry = getEntry(id); return [entry.little.text, entry.junior, entry.teen, entry.evidence].join(' '); };
  assert.match(text('55-cancri'), /no telescope has seen a sea of lava/);
  assert.match(text('55-cancri'), /not something seen in a picture/);
  assert.match(text('55-cancri'), /The name is only about size/);
  assert.match(text('proxima-system'), /not a sign of life/);
  assert.match(text('proxima-system'), /only a range of distances/);
  assert.match(text('k2-18'), /have not found life/);
  assert.match(text('hd-189733'), /Nobody has seen such rain/);
  assert.match(text('kepler-16'), /goes around the pair/);
  assert.match(SYSTEM_NOTES[0].text, /does not mean that it is rocky/);
  assert.match(SYSTEM_NOTES[1].text, /not evidence of life/);
  for (const entry of systemEntries) assert.match(entry.visualNote, /No telescope has shown the surface/);
});

test('each nebula sits under one type, and every theme has a system', () => {
  const members = NEBULA_TYPES.flatMap((type) => type.members);
  assert.equal(new Set(members).size, members.length);
  for (const { id } of nebulaEntries) assert.ok(members.includes(id), id);
  const typeOf = (id) => NEBULA_TYPES.find((type) => type.members.includes(id)).id;
  assert.deepEqual(['helix-nebula', 'cats-eye-nebula', 'tarantula-nebula', 'lagoon-nebula'].map(typeOf), ['planetary', 'planetary', 'nursery', 'nursery']);
  const themes = SYSTEM_THEMES.map(({ id }) => id);
  for (const entry of systemEntries) assert.ok(entry.themes.length && entry.themes.every((theme) => themes.includes(theme)), entry.id);
  for (const theme of themes) assert.ok(systemEntries.some((entry) => entry.themes.includes(theme)), theme);
});

test('the source pages checked for this feature are linked beside the content', () => {
  const urls = new Set([...ORIGINS_CHAPTERS, ...nebulaEntries, ...systemEntries].flatMap(({ sources }) => sources.map(({ url }) => url)).concat(Object.values(EXOTIC_SOURCES).map(({ url }) => url)));
  for (const path of ['/universe/the-big-bang/', '/universe/overview/', '/mission/webb/big-bang-q-and-a/', '/mission/webb/science-overview/science-explainers/what-were-the-first-stars-like/', '/astrophysics/programs/cosmic-origins/about/', '/astrobiology/learning-resources/alp/how-did-our-solar-system-form/', '/universe/stories/quick-reads/decoding-nebulae/', '/mission/hubble/science/explore-the-night-sky/hubble-caldwell-catalog/caldwell-63/', '/asset/hubble/cats-eye-nebula/', '/missions/hubble/hubbles-new-view-of-the-tarantula-nebula/', '/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-8/', '/exoplanets/super-earth/', '/exoplanets/other-stars-other-worlds/kepler-16-b-almost-a-real-life-tatooine/', '/exoplanet-catalog/55-cancri-e/', '/exoplanet-catalog/proxima-centauri-b/']) {
    assert.ok(urls.has(`https://science.nasa.gov${path}`), path);
  }
});

test('planets in each system are listed from the inside out', () => {
  for (const { id, system } of systemEntries) {
    system.planets.slice(1).forEach((planet, i) => assert.ok(planet.period > system.planets[i].period, `${id} ${planet.name}`));
    assert.equal(new Set(system.planets.map(({ name }) => name)).size, system.planets.length, id);
    assert.ok(system.span >= Math.min(...system.planets.map(({ period }) => period)) * 2, `${id}: the player should show at least two laps`);
  }
  assert.equal(planetsOf('55-cancri').planets.length, 5);
  assert.equal(planetsOf('toi-270').planets.length, 3);
  assert.equal(planetsOf('kepler-90').planets.length, 8);
  assert.equal(planetsOf('kepler-16').stars.length, 2);
});

test('resonant years keep the rhythm that the text describes', () => {
  const periods = planetsOf('hd-110067').planets.map(({ period }) => period);
  [3 / 2, 3 / 2, 3 / 2, 4 / 3, 4 / 3].forEach((ratio, i) => near(periods[i + 1] / periods[i], ratio, 0.002, `pair ${i + 1}`));
  near(periods[5] / periods[0], 6, 0.02, 'outer to inner');
  const [b, c, d] = planetsOf('toi-270').planets.map(({ period }) => period);
  near(c / b, 5 / 3, 0.03);
  near(d / c, 2, 0.03);
});

test('the orbit player returns each planet to its start after one year', () => {
  for (const { id, system } of systemEntries) {
    const start = systemFrame(system, 0);
    system.planets.forEach(({ period }, i) => {
      const [lap, half] = [systemFrame(system, period).planets[i], systemFrame(system, period / 2).planets[i]];
      near(lap.x, start.planets[i].x, 1e-6, id);
      near(lap.y, start.planets[i].y, 1e-6, id);
      assert.equal(lap.laps, 1);
      assert.ok(Math.hypot(half.x - start.planets[i].x, half.y - start.planets[i].y) > 100, id);
    });
  }
  const pair = systemFrame(planetsOf('kepler-16'), 41.08 / 2);
  assert.equal(pair.starLaps, 0.5);
  near(pair.stars[0].x, 400 - 14, 1e-6);
  near(pair.stars[1].x, 400 + 48, 1e-6);
});

test('size line-ups are to scale, and unmeasured widths are never guessed', () => {
  for (const { id, system } of systemEntries) {
    const strip = sizeStrip(system, { width: SIZE_VIEW.width });
    const measured = system.planets.filter(({ radius }) => radius);
    if (!measured.length) { assert.equal(strip, null, id); continue; }
    assert.deepEqual(strip.items.map(({ name }) => name), ['Earth', ...measured.map(({ name }) => name)]);
    strip.items.forEach((item, i) => {
      near(item.r / strip.items[0].r, item.radius, 1e-9, id);
      assert.ok(item.x - item.r >= 0 && item.x + item.r <= SIZE_VIEW.width, `${id} ${item.name} fits`);
      assert.ok(SIZE_VIEW.middle - item.r >= 0 && SIZE_VIEW.middle + item.r < SIZE_VIEW.names - 26, `${id} ${item.name} clears its name`);
      if (i) assert.ok(item.x - item.r > strip.items[i - 1].x + strip.items[i - 1].r, `${id} ${item.name} does not overlap`);
    });
  }
  assert.deepEqual(['proxima-system', 'psr-b1257-12'].map((id) => sizeStrip(planetsOf(id))), [null, null]);
  assert.deepEqual(planetsOf('55-cancri').planets.filter(({ radius }) => radius).map(({ name }) => name), ['e']);
});

// ---- Drawings ----------------------------------------------------------------------------

const draw = (id, scene) => { const k = kit(id); return k.wrap(scene(k), { alt: id }); };
const drawings = () => [
  ...Object.entries({ ...ORIGINS_SCENES, ...EXOTIC_NEBULA_SCENES }).map(([id, scene]) => [id, draw(id, scene)]),
  ...LAB_GALAXIES.map(({ id }) => [`stretch-${id}`, draw(id, (k) => expansionScene(k, expansionFrame(id, 2)))]),
  ...systemEntries.flatMap(({ id, system }) => [
    [`orbits-${id}`, draw(id, (k) => systemScene(k, systemFrame(system, system.span / 3)))],
    ...(sizeStrip(system) ? [[`sizes-${id}`, draw(id, (k) => sizeScene(k, sizeStrip(system)))]] : []),
  ]),
];

test('every chapter and new nebula has its own drawing, and the markup is sound', () => {
  assert.deepEqual(Object.keys(ORIGINS_SCENES), ORIGINS_CHAPTERS.map(({ id }) => id));
  assert.deepEqual(Object.keys(EXOTIC_NEBULA_SCENES), nebulaEntries.map(({ id }) => id));
  for (const [id, svg] of drawings()) {
    assert.doesNotMatch(svg, /NaN|undefined|null|Infinity|\[object/, id);
    const open = [];
    for (const [, closing, name, , self] of svg.matchAll(/<(\/?)([a-zA-Z]+)((?:"[^"]*"|[^">])*?)(\/?)>/g)) {
      if (closing) assert.equal(open.pop(), name, id); else if (!self) open.push(name);
    }
    assert.deepEqual(open, [], id);
    const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(ids).size, ids.length, id);
    for (const [, target] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(target), `${id}: ${target}`);
  }
});

test('labels are large, stay inside the picture and never cover each other', () => {
  for (const [id, scene] of Object.entries({ ...ORIGINS_SCENES, ...EXOTIC_NEBULA_SCENES })) {
    const svg = draw(id, scene);
    const tags = [...svg.matchAll(new RegExp(`<rect x="([-\\d.]+)" y="([-\\d.]+)" width="([\\d.]+)" height="([\\d.]+)"[^>]*rx="${TAG.corner}"`, 'g'))].map((match) => match.slice(1, 5).map(Number));
    assert.ok(tags.length >= 2, `${id} has labels`);
    tags.forEach(([x, y, w, h], i) => {
      assert.ok(x >= 8 && y >= 8 && x + w <= W - 8 && y + h <= H - 8, `${id}: label ${i + 1} is cut off`);
      for (const [x2, y2, w2, h2] of tags.slice(i + 1)) assert.ok(x + w <= x2 || x2 + w2 <= x || y + h <= y2 || y2 + h2 <= y, `${id}: labels overlap`);
    });
    for (const [, size] of svg.matchAll(/<text[^>]*font-size="([\d.]+)"/g)) assert.ok(Number(size) >= 22, `${id}: text too small for a phone`);
  }
});

test('the stretching-space lab keeps galaxies and names in view for every choice', () => {
  for (const { id } of LAB_GALAXIES) {
    for (const stretch of [1, 1.25, 1.5, 1.75, 2]) {
      const placed = expansionLayout(expansionFrame(id, stretch));
      const name = (item) => [item.x - item.half, item.labelY - 20, item.x + item.half, item.labelY + 6];
      const dot = (item) => { const [rx, ry] = item.isHome ? [25, 25] : [17, 9]; return [item.x - rx, item.y - ry, item.x + rx, item.y + ry]; };
      const apart = (a, b) => a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1];
      for (const item of placed) {
        const where = `${id} ×${stretch}: ${item.text}`;
        const [left, top, right, bottom] = name(item);
        assert.ok(left >= 0 && right <= W && top >= 0 && bottom <= H, `${where} is out of view`);
        for (const other of placed.filter((entry) => entry !== item)) assert.ok(apart(name(item), dot(other)) && apart(name(item), name(other)), `${where} covers ${other.text}`);
      }
    }
  }
});

test('the big-bang fusion drawing keeps the mass shares it labels', () => {
  const bars = [...ORIGINS_SCENES['first-nuclei'](kit('bars')).matchAll(/<rect x="[\d.]+" y="360" width="([\d.]+)" height="52"/g)].map((match) => Number(match[1]));
  assert.equal(bars[0] / (bars[0] + bars[1]), 0.75);
});

test('scenes from before the first stars have no stars in the background', () => {
  // The starfield is the only thing that paints pure white specks.
  for (const id of ['expansion', 'inflation', 'first-nuclei', 'first-light']) assert.doesNotMatch(draw(id, ORIGINS_SCENES[id]), /<circle[^>]*fill="#fff"/, id);
  assert.match(draw('first-galaxies', ORIGINS_SCENES['first-galaxies']), /<circle[^>]*fill="#fff"/);
});

test('the place finder reaches the journey, the nebulae and the systems', () => {
  const entries = [...ORIGINS_SEARCH, ...CATALOG];
  const first = (query) => rankEntries(entries, query)[0]?.name;
  assert.equal(first('big bang'), 'Cosmic Origins');
  assert.equal(first('CMB'), 'The fog clears');
  assert.equal(first('M8'), 'Lagoon Nebula');
  assert.equal(first('30 Doradus'), 'Tarantula Nebula');
  assert.equal(first('cats eye'), 'Cat’s Eye Nebula');
  assert.equal(first('two suns'), 'Kepler-16');
  assert.equal(first('55 Cancri e'), '55 Cancri');
});
