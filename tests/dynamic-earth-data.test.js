// The words, numbers, places and links of Dynamic Earth.

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { LEVELS, readingTier } from '../src/data/catalog.js';
import { EARTH_ARTICLES, earthArticle } from '../src/data/earth-science/articles.js';
import { EARTH_LABS } from '../src/data/earth-science/labs.js';
import { EARTH_GROUPS, EARTH_SCIENCE, EARTH_SCIENCE_SEARCH, EARTH_TOPICS } from '../src/data/earth-science/manifest.js';
import { OVERVIEW } from '../src/data/earth-science/overview.js';
import { EARTH_SOURCES, SUPPLIED, cite } from '../src/data/earth-science/sources.js';
import { THEMES, allPoints, getPoint, pointsFor, themeOf } from '../src/data/points/index.js';
import * as physics from '../src/lib/earth-physics.js';

const TIERS = ['little', 'junior', 'teen'];
const words = (value) => [value].flat().join(' ').split(/\s+/).filter(Boolean).length;
const near = (actual, expected, tolerance, message) => assert.ok(Math.abs(actual - expected) <= tolerance, `${message}: ${actual}, expected about ${expected}`);
const unique = (list, message) => assert.equal(new Set(list).size, list.length, message);

test('every subject has one article, one lab and a group, with no id used twice', () => {
  unique(EARTH_TOPICS.map(({ id }) => id), 'topic ids');
  unique(EARTH_TOPICS.map(({ name }) => name), 'topic names');
  assert.equal(EARTH_TOPICS.length, 10);
  assert.deepEqual(EARTH_ARTICLES.map(({ id }) => id), EARTH_TOPICS.map(({ id }) => id));
  assert.deepEqual(Object.keys(EARTH_LABS).sort(), EARTH_TOPICS.map(({ id }) => id).sort());
  for (const { id, group } of EARTH_TOPICS) assert.ok(EARTH_GROUPS.some((item) => item.id === group), id);
  assert.equal(earthArticle('no-such-article'), null);
  assert.deepEqual(THEMES.map(({ id }) => id).filter(Boolean), EARTH_GROUPS.map(({ id }) => id), 'the globe filters by the same groups');
});

test('each reading age gets its own text, and older readers get more', () => {
  assert.deepEqual(LEVELS.map(({ id }) => readingTier(id)), [...TIERS, 'teen']);
  for (const { id, text, science } of EARTH_ARTICLES) {
    const all = TIERS.map((tier) => text[tier]);
    all.forEach((parts, i) => assert.ok(parts.length > 0 && parts.every((part) => part.length > 40), `${id} ${TIERS[i]}`));
    unique(all.flat(), `${id}: a paragraph is used at two ages`);
    assert.ok(words(text.little) < words(text.junior) && words(text.junior) < words(text.teen), `${id}: ${all.map(words)}`);
    assert.ok(words(science) >= 60, `${id}: the science note is ${words(science)} words`);
    assert.ok(![...all.flat()].includes(science), id);
  }
});

test('each article explains, measures, compares, separates and admits what is unknown', () => {
  for (const entry of EARTH_ARTICLES) {
    const { id } = entry;
    assert.ok(entry.steps.length >= 4 && entry.steps.every((step) => step.length === 3 && step.every((part) => part.length > 5)), `${id} steps`);
    unique(entry.steps.map(([title]) => title), `${id} step titles`);
    assert.ok(entry.numbers.length >= 4, `${id} numbers`);
    for (const [label, value, caveat] of entry.numbers) {
      assert.match(value, /\d|[Tt]ens|[Hh]undred|[Zz]ero|[Nn]one|[Hh]alf/, `${id}: ${label}`);
      assert.ok(caveat.length > 15, `${id}: ${label} needs a caveat`);
    }
    const { title, columns, rows, note } = entry.compare;
    assert.ok(title && note.length > 20 && rows.length >= 2, `${id} table`);
    for (const row of rows) assert.equal(row.length, columns.length, `${id}: ${row[0]}`);
    assert.ok(entry.notSame.length >= 2, `${id} mix-ups`);
    assert.ok(entry.formulas.length >= 1, `${id} formulas`);
    for (const formula of entry.formulas) assert.ok(formula.length === 5 && formula.every((part) => part.length > 3), `${id}: ${formula[0]}`);
    assert.ok(entry.open.length > 60, `${id} open question`);
    if (!['plates', 'water'].includes(id)) assert.ok(entry.safety.length > 60, `${id} safety`);
  }
});

test('the ideas the section was asked to cover are explained', () => {
  const says = {
    plates: [/inner core/i, /mantle/i, /diverge|divergent/i, /transform/i, /subduct/i],
    volcanoes: [/magma/i, /lava/i, /shield/i, /composite|stratovolcano/i, /hot ?spot/i, /subduct/i, /monitor|tiltmeter|watch/i],
    earthquakes: [/P wave/, /S wave/, /strike-slip|transform/i, /normal/i, /reverse|thrust/i, /intensity/i, /32/],
    tsunamis: [/√|square root/i, /shoal/i, /tidal wave/i, /a set of very long waves/i, /the first is often not the largest/i, /surf/i],
    tornadoes: [/supercell/i, /shear/i, /stretch/i, /Enhanced Fujita/i, /damage/i, /landspout|non-supercell/i],
    cyclones: [/26\.5|26|27/, /shear/i, /Coriolis/i, /eyewall/i, /surge/i],
    lightning: [/graupel|hail/i, /charge/i, /leader/i, /340|343/],
    water: [/evaporat/i, /condens/i, /thermohaline|density/i, /Gulf Stream/i],
    aurora: [/magnetosphere/i, /reconnect/i, /oxygen/i, /nitrogen/i],
    ice: [/abrasion|pluck|scrap/i, /landslide/i, /friction/i, /pore|water pressure|water in/i],
  };
  for (const [id, patterns] of Object.entries(says)) {
    const text = JSON.stringify(earthArticle(id));
    for (const pattern of patterns) assert.match(text, pattern, id);
  }
});

test('diagrams and labs are described as explanations, never as forecasts', () => {
  assert.match(EARTH_LABS.cyclones.result({ sea: 30, latitude: 15, shear: 4, damp: 80 }).note, /not a forecast/);
  assert.match(EARTH_LABS.tsunamis.result({ depth: 10 }).note, /not a prediction/);
  assert.match(EARTH_LABS.ice.result({ angle: 30, wet: 50 }).note, /not a check for any real hill/);
  assert.match(EARTH_LABS.volcanoes.result({ sticky: 50, gas: 50 }).note, /not a model of a real volcano/);
  // Nothing says that a disaster is due.
  const everything = JSON.stringify([EARTH_ARTICLES, OVERVIEW, EARTH_TOPICS, allPoints('earth')]);
  assert.doesNotMatch(everything, /\bis (?:over)?due\b(?! to)|will (?:definitely|certainly|soon) (?:erupt|strike|happen)/i);
});

test('every page cites pages that can be checked, and nothing is cited under two addresses', () => {
  const all = Object.values(EARTH_SOURCES);
  unique(all.map(({ url }) => url), 'one address, one name');
  unique(all.map(({ title }) => title), 'one title, one address');
  for (const { title, url } of all) {
    assert.match(url, /^https:\/\/[^\s]+$/, title);
    assert.match(new URL(url).hostname, /(?:\.gov|\.si\.edu|(?:^|\.)wmo\.int|nsidc\.org|doi\.org)$/, `${title} is an official page or a paper`);
  }
  assert.throws(() => cite('no-such-source'), /Unknown/);
  for (const { id, sources } of [...EARTH_ARTICLES, { id: 'overview', sources: OVERVIEW.sources }]) {
    assert.ok(sources.length >= 3, id);
    unique(sources.map(({ url }) => url), id);
    for (const source of sources) assert.ok(all.includes(source), `${id}: ${source?.title}`);
  }
  // Every page that came checked is used, and so is every other entry in the list.
  const files = readdirSync(new URL('../src/data/earth-science/', import.meta.url), { recursive: true }).filter((name) => name.endsWith('.js') && name !== 'sources.js');
  const cited = files.map((name) => readFileSync(new URL(`../src/data/earth-science/${name}`, import.meta.url), 'utf8')).join('\n');
  assert.deepEqual(Object.keys(EARTH_SOURCES).filter((key) => !new RegExp(`['"]${key}['"]`).test(cited)), [], 'never cited');
  assert.equal(Object.keys(SUPPLIED).length, 10);
});

test('every cited address is listed once, under what happened when it was tried', () => {
  const notes = readFileSync(new URL('../docs/dynamic-earth.md', import.meta.url), 'utf8');
  const lists = Object.fromEntries(notes.split(/^#### /m).slice(1).map((part) => [part.split('\n')[0], [...part.split(/^#{1,3} /m)[0].matchAll(/^- (https:\S+)$/gm)].map(([, url]) => url)]));
  assert.deepEqual(Object.keys(lists), ['Loaded', 'Loaded, but the content was not seen', 'Refused (403)', 'Not in the check']);
  const listed = Object.values(lists).flat();
  unique(listed, 'an address is listed twice');
  assert.deepEqual([...listed].sort(), Object.values(EARTH_SOURCES).map(({ url }) => url).sort());
});

test('the four addresses that no longer exist are not cited', () => {
  const urls = Object.values(EARTH_SOURCES).map(({ url }) => url);
  for (const gone of ['https://www.nssl.noaa.gov/education/svrwx101/tornadoes/', 'https://www.nssl.noaa.gov/education/svrwx101/lightning/', 'https://oceanservice.noaa.gov/facts/coriolis.html', 'https://www.nasa.gov/topics/earth/features/sun_darkness.html']) assert.ok(!urls.includes(gone), gone);
});

test('safety advice never promises that somewhere or something is without risk', () => {
  const advice = EARTH_ARTICLES.filter(({ safety }) => safety).map(({ id, safety }) => [id, safety]);
  assert.ok(advice.length >= 8);
  for (const [id, text] of advice) assert.doesNotMatch(text, /cannot hurt|can(?:no|’)t harm|no (?:risk|danger)|completely safe|\b(?:car|house|building|roof|place)[^.]{0,30} (?:is|are) safe\b/i, id);
  assert.match(earthArticle('tsunamis').safety, /Do not wait for a siren/);
  assert.match(earthArticle('lightning').safety, /away from windows/);
  assert.match(earthArticle('volcanoes').safety, /leave as soon as officials say/);
});

test('what was measured is kept apart from what was worked out', () => {
  const about = (id, title) => earthArticle(id).notSame.find(([heading]) => heading === title)[1];
  assert.match(about('tsunamis', 'A measurement and a forecast'), /records a wave that has really passed.*computer model.*can still be wrong/);
  assert.match(about('tornadoes', 'A radar wind and an EF rating'), /Radar measures.*judgement made afterwards from damage/);
  assert.match(about('volcanoes', 'Photographs and this drawing'), /evidence of what happened.*simple model/);
  // Energy belongs to moment magnitude. The tenfold step belongs to a trace, and has a limit.
  const quakes = earthArticle('earthquakes');
  assert.match(quakes.science, /not read from the height of a wiggle.*saturate/);
  const [, value, caveat] = quakes.numbers.find(([label]) => label === 'One step up the scale');
  assert.match(value, /32 times the energy/);
  assert.match(caveat, /same kind of wave, at the same distance.*breaks down for the largest/);
  assert.match(EARTH_LABS.earthquakes.result({ a: 5, b: 6 }).note, /breaks down for the largest quakes/);
});

// ---- Places ----------------------------------------------------------------------------------

test('places are real pins, and each pin with a subject is on the page it links to', () => {
  const pinned = allPoints('earth').filter(({ topic }) => topic);
  assert.ok(pinned.length >= 12, `${pinned.length} places`);
  unique(allPoints('earth').map(({ id }) => id), 'point ids');
  for (const { id, places } of EARTH_ARTICLES) {
    assert.ok(places.length >= 2, `${id} has ${places.length} places`);
    unique(places, id);
    for (const place of places) assert.ok(getPoint('earth', place), `${id}: ${place}`);
  }
  for (const point of pinned) {
    assert.ok(earthArticle(point.topic).places.includes(point.id), `${point.id} is missing from ${point.topic}`);
    // Two older points keep the link they had before. src/ui/points.js gives them a second one.
    assert.ok(EARTH_GROUPS.some(({ id }) => id === themeOf(point)), point.id);
    if (['himalaya', 'cyclone'].includes(point.id)) continue;
    assert.deepEqual(point.route, [EARTH_SCIENCE, point.topic], point.id);
    assert.ok(point.evidence && point.source.href.startsWith('https://'), point.id);
  }
});

test('the theme filter splits the places without losing or repeating any', () => {
  const today = pointsFor('earth', {});
  const split = EARTH_GROUPS.flatMap(({ id }) => pointsFor('earth', { theme: id }));
  unique(split.map(({ id }) => id), 'a place is in two themes');
  assert.deepEqual(split.map(({ id }) => id).sort(), today.filter(themeOf).map(({ id }) => id).sort());
  for (const { id } of EARTH_GROUPS) assert.ok(pointsFor('earth', { theme: id }).length >= 3, id);
});

test('pins sit where the places are', () => {
  const where = { 'san-andreas': [36, -120], valdivia: [-38, -73], tohoku: [38, 142], 'lituya-bay': [58.6, -137.5], yellowstone: [44.4, -110.6], 'mariana-trench': [11, 142], himalaya: [28, 87] };
  for (const [id, [lat, lon]] of Object.entries(where)) {
    const point = getPoint('earth', id);
    assert.ok(point, id);
    near(point.anchor.lat, lat, 2.5, `${id} latitude`);
    near(point.anchor.lon, lon, 2.5, `${id} longitude`);
  }
});

// ---- Sums ------------------------------------------------------------------------------------

test('the sums match values worked out by hand', () => {
  near(physics.kmPerHour(physics.longWaveSpeed(4000)), 713, 1, 'a tsunami in 4,000 m of water, km/h');
  near(physics.kmPerHour(physics.longWaveSpeed(10)), 35.7, 0.1, 'and in 10 m');
  near(physics.shoaledHeight(1, 4000, 10), 4.47, 0.01, 'Green’s law');
  near(physics.energyRatio(1), 31.6, 0.1, 'one magnitude step in energy');
  near(physics.energyRatio(2), 1000, 1e-6, 'two steps');
  assert.equal(physics.amplitudeRatio(2), 100);
  near(physics.seismicMoment(9.5) / 2.24e23, 1, 0.01, 'the moment of a magnitude 9.5');
  near(physics.quakeDistance(10), 84, 1, 'a 10 second wait between P and S');
  assert.equal(physics.spinUp(8, 1000, 200), 40);
  assert.equal(physics.coriolis(0), 0);
  near(physics.coriolis(30), 7.29e-5, 1e-7, 'Coriolis at 30°');
  assert.equal(physics.coriolis(-20), -physics.coriolis(20));
  near(physics.thunderDistance(3), 1.02, 1e-9, 'three seconds is about a kilometre');
  near(physics.solarWindDays(400), 4.33, 0.01, 'the Sun to Earth at 400 km/s');
  assert.equal(physics.plateDistance(3, 50), 1500);
  near(physics.slopeSafety(34, 0), 1, 1e-9, 'dry sand at its angle of rest is on the edge');
  assert.ok(physics.slopeSafety(25, 1) < 1 && physics.slopeSafety(25, 0) > 1, 'water can set a steady slope moving');
});

test('every lab gives a sensible answer everywhere on its sliders', () => {
  for (const [id, lab] of Object.entries(EARTH_LABS)) {
    assert.ok(lab.title && lab.intro.little !== lab.intro.more, id);
    unique(lab.inputs.map((input) => input.id), id);
    const start = Object.fromEntries(lab.inputs.map((input) => [input.id, input.value]));
    for (const input of lab.inputs) {
      assert.ok(input.min <= input.value && input.value <= input.max && input.step > 0, `${id}/${input.id}`);
      for (const value of [input.min, (input.min + input.max) / 2, input.max]) {
        const { headline, rows, bar, note } = lab.result({ ...start, [input.id]: value });
        assert.doesNotMatch(JSON.stringify([headline, rows, note]), /NaN|Infinity|undefined|null/, `${id}/${input.id}=${value}`);
        assert.ok(bar >= 0 && bar <= 1 && rows.length >= 1 && note.length > 20, `${id}/${input.id}=${value}`);
      }
    }
  }
  const tsunami = (depth) => Number(EARTH_LABS.tsunamis.result({ depth }).headline.replace(/[^\d.]/g, ''));
  assert.ok(tsunami(4000) > tsunami(200) && tsunami(200) > tsunami(10), 'deeper is faster');
  assert.match(EARTH_LABS.earthquakes.result({ a: 5, b: 7 }).headline, /second gives out about 1,000 times/);
  assert.equal(EARTH_LABS.cyclones.result({ sea: 24, latitude: 2, shear: 18, damp: 40 }).headline, '0 of 4 helpers in place');
  assert.equal(EARTH_LABS.cyclones.result({ sea: 28, latitude: 15, shear: 5, damp: 70 }).headline, 'All four helpers are in place');
  // The tank adds up to all the water in it.
  const tank = EARTH_LABS.water.result({ litres: 100 });
  const litres = (text) => Number(text.match(/[\d.,]+/)[0].replace(',', '')) / (text.includes('millilitres') ? 1000 : 1);
  near([tank.headline, ...tank.rows.map(([, value]) => value)].reduce((sum, text) => sum + litres(text), 0), 100, 0.2, 'litres in the tank');
});

// ---- Search ----------------------------------------------------------------------------------

test('each search row opens a page, and no two pages share a search word', () => {
  assert.deepEqual(EARTH_SCIENCE_SEARCH.map(({ id }) => id), ['', ...EARTH_TOPICS.map(({ id }) => id)]);
  for (const row of EARTH_SCIENCE_SEARCH) assert.equal(row.category, EARTH_SCIENCE);
  unique(EARTH_SCIENCE_SEARCH.flatMap(({ aliases }) => aliases.map((alias) => alias.toLowerCase())), 'an alias is on two rows');
});
