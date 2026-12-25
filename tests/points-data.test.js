// Points of interest: complete, sourced, and honest about what a pin position means.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PLACES_OF_INTEREST } from '../src/data/explorer-details.js';
import { EARTH_STAGES } from '../src/data/encyclopedia/earth.js';
import { EARTH_SCENES } from '../src/art/earth-scenes.js';
import { MISSION_PHOTOS } from '../src/data/mission-photos.js';
import { SOLAR_BODIES } from '../src/data/bodies.js';
import { EARTH_POINTS } from '../src/data/points/earth.js';
import { LINKS } from '../src/data/points/links.js';
import { EXISTING_PINS, NO_PIN, WORLD_POINTS } from '../src/data/points/worlds.js';
import {
  CHAPTERS, KINDS, allPoints, chapterAt, chapterFor, getPoint, hasChapters, isApproximate, pinnedBodies, placementNote, pointByTitle, pointSpeech, pointText, pointsFor,
} from '../src/data/points/index.js';

const stageIds = EARTH_STAGES.map(({ id }) => id);
const everyPoint = pinnedBodies().flatMap((body) => allPoints(body).map((point) => ({ body, point })));
const titles = (body) => (PLACES_OF_INTEREST[body] ?? []).map(({ title }) => title);

test('the places the atlas already had are all still there, first and unchanged', () => {
  const before = {
    sun: ['Sunspots', 'The corona'], mercury: ['Caloris Basin', 'Ice at the poles'], venus: ['Maat Mons', 'Ishtar Terra'],
    earth: ['Where continents collide', 'Inside a tropical cyclone'], moon: ['Mare Imbrium', 'Tranquility Base'], mars: ['Olympus Mons', 'Valles Marineris'],
    jupiter: ['The Great Red Spot', 'Polar cyclone clusters'], saturn: ['The north-polar hexagon', 'The Cassini Division'],
  };
  for (const [body, list] of Object.entries(before)) {
    assert.deepEqual(titles(body).slice(0, 2), list);
    for (const item of PLACES_OF_INTEREST[body].slice(0, 2)) assert.equal(item.anchor, undefined);
  }
});

test('every older entry has a pin, or a written reason why it cannot', () => {
  for (const [body, list] of Object.entries(PLACES_OF_INTEREST)) {
    for (const { title, anchor } of list) {
      if (anchor) continue;
      assert.notEqual(Boolean(EXISTING_PINS[body]?.[title]), Boolean(NO_PIN[body]?.[title]), `${body}: ${title}`);
    }
  }
  for (const table of [EXISTING_PINS, NO_PIN]) {
    for (const [body, pins] of Object.entries(table)) for (const title of Object.keys(pins)) assert.ok(titles(body).includes(title), `${body}: ${title}`);
  }
});

test('Earth today has at least ten new points, of several kinds', () => {
  const added = PLACES_OF_INTEREST.earth.filter(({ anchor }) => anchor);
  assert.ok(added.length >= 10, String(added.length));
  assert.equal(new Set(added.map(({ title }) => title)).size, added.length);
  for (const id of ['mid-atlantic-ridge', 'mariana-trench', 'pacific', 'great-barrier-reef', 'shark-bay', 'chicxulub', 'lost-city']) assert.ok(added.some((item) => item.id === id), id);
});

test('the Moon, Mars and many other modelled worlds have pins', () => {
  const modelled = new Set(['sun', ...SOLAR_BODIES.map(({ id }) => id)]);
  for (const body of pinnedBodies()) assert.ok(modelled.has(body), body);
  assert.ok(allPoints('moon').length >= 6);
  assert.ok(allPoints('mars').length >= 6);
  assert.ok(pinnedBodies().length >= 15);
  for (const body of Object.keys(WORLD_POINTS)) assert.ok(allPoints(body).length, body);
});

test('every point has a valid position, words for each level and a trusted source', () => {
  // weather.gov is NOAA's National Weather Service, and wmo.int is the World Meteorological Organization.
  const hosts = /(^|\.)(nasa\.gov|usgs\.gov|noaa\.gov|weather\.gov|wmo\.int|nps\.gov|nih\.gov|unesco\.org|esa\.int|nature\.com|doi\.org|si\.edu|berkeley\.edu|tarpits\.org|stratigraphy\.org|wustl\.edu)$/;
  for (const { body, point } of everyPoint) {
    const name = `${body}/${point.id}`;
    const { lat, lon, ring, height } = point.anchor;
    if (ring) assert.ok(ring > 1 && ring < 4, name);
    else assert.ok(Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && (height === undefined || height > 1), name);
    assert.ok(KINDS[point.kind], name);
    assert.ok(placementNote(point), name);
    assert.ok(point.short.length <= 20, `${name}: short name`);
    for (const level of ['little', 'junior', 'teen', 'science']) assert.ok(pointText(point, level).text.length > 20, `${name} ${level}`);
    const source = point.source ?? point.image ?? null;
    const link = source ?? MISSION_PHOTOS[point.usePhoto];
    assert.ok(link, `${name} has no source`);
    for (const { href } of [point.source, ...(point.more ?? [])].filter(Boolean)) {
      const { protocol, hostname } = new URL(href);
      assert.equal(protocol, 'https:', name);
      assert.match(hostname, hosts, name);
    }
    if (point.scene) assert.ok(EARTH_SCENES[point.scene], name);
    if (point.usePhoto) assert.ok(MISSION_PHOTOS[point.usePhoto], name);
  }
  for (const [key, { title, href }] of Object.entries(LINKS)) assert.ok(title && href, key);
});

test('ids are unique on each world', () => {
  for (const body of pinnedBodies()) {
    const ids = allPoints(body).map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length, body);
  }
});

test('ancient points never claim an ancient position', () => {
  for (const point of EARTH_POINTS) {
    if (point.placement === 'site') {
      assert.ok(point.found, `${point.id} says where it was found`);
      assert.match(placementNote(point), /where the evidence is today/);
    }
    if (point.placement === 'concept') {
      assert.equal(point.found, undefined, `${point.id} must not name a site`);
      assert.ok(isApproximate(point), point.id);
      assert.match(placementNote(point), /Nobody knows/);
      const { lat, lon } = point.anchor;
      assert.ok(lat > -35 && lat < 15 && (lon < -115 || lon > 170), `${point.id} belongs in open Pacific`);
    }
    // An older globe has no pins, and every point says so.
    assert.match(placementNote(point, { globe: 'ancient' }), /no pin on this globe/, point.id);
    assert.equal('paleo' in point || 'paleoAnchor' in point, false);
  }
  assert.match(placementNote(getPoint('earth', 'strelley-pool'), { globe: 'ancient' }), /does not know where this place was/);
  assert.match(placementNote(getPoint('earth', 'warm-pools'), { globe: 'ancient' }), /Nobody knows where this happened/);
});

test('origins of life are ideas, and microbial mats are evidence', () => {
  for (const id of ['warm-pools', 'vent-origin']) {
    const idea = getPoint('earth', id);
    assert.equal(idea.kind, 'idea');
    assert.match(idea.title, /^Idea/);
    assert.match(idea.summary, /Maybe.*Nobody knows/);
    assert.match(idea.detail, /not been proved/);
    assert.match(pointSpeech(idea, 'little'), /This is an idea/);
  }
  for (const id of ['strelley-pool', 'moodies', 'tumbiana']) assert.equal(getPoint('earth', id).kind, 'evidence');
  assert.match(getPoint('earth', 'strelley-pool').detail, /not that life began here/);
  assert.equal(getPoint('earth', 'isua').kind, 'debated');
  const words = EARTH_POINTS.map(({ summary, detail, evidence }) => `${summary} ${detail} ${evidence}`).join(' ');
  assert.doesNotMatch(words, /life (?:began|started|arose|originated) (?:at|on|in|along) the (?:coast|shore|sea|vents?|pools?)/i);
});

test('each chapter shows its own points', () => {
  for (const point of EARTH_POINTS) {
    assert.ok(point.chapters.length, point.id);
    for (const id of point.chapters) assert.ok(stageIds.includes(id), `${point.id}: ${id}`);
  }
  const ids = (chapter) => pointsFor('earth', { chapter }).map(({ id }) => id);
  for (const chapter of stageIds) assert.ok(ids(chapter).length >= 2, chapter);
  assert.ok(['warm-pools', 'vent-origin', 'strelley-pool', 'moodies', 'tumbiana', 'shark-bay'].every((id) => ids('first-life').includes(id)));
  assert.ok(ids('oxygen').includes('huronian') && !ids('oxygen').includes('strelley-pool'));
  assert.ok(ids('ashore').includes('tiktaalik') && ids('jurassic').includes('solnhofen'));
  assert.ok(ids('permian').includes('meishan') && ids('cretaceous').includes('chicxulub'));
  assert.ok(!ids('first-life').includes('amazon') && ids('today').includes('amazon') && ids('today').includes('himalaya'));
  assert.deepEqual(pointsFor('earth').map(({ id }) => id), ids('today'));
  assert.equal(pointsFor('mars', { chapter: 'permian' }).length, allPoints('mars').length, 'other worlds ignore the chapter');
  assert.deepEqual([hasChapters('earth'), hasChapters('mars')], [true, false]);
  assert.deepEqual(pointsFor('wormhole'), []);
});

test('chapterAt finds the chapter for any age', () => {
  assert.equal(chapterAt(4600), 'formation');
  assert.equal(chapterAt(3400), 'first-life');
  assert.equal(chapterAt(2300), 'oxygen');
  assert.equal(chapterAt(252), 'permian');
  assert.equal(chapterAt(66), 'mammals');
  assert.equal(chapterAt(66.1), 'cretaceous');
  assert.equal(chapterAt(0), 'today');
  assert.equal(chapterAt('nonsense'), 'today');
  for (const { id, from, to } of CHAPTERS) assert.equal(chapterAt((from + to) / 2), id);
});

test('opening a point keeps the current chapter when it can', () => {
  const crater = getPoint('earth', 'chicxulub');
  assert.equal(chapterFor(crater, 'cretaceous'), 'cretaceous');
  assert.equal(chapterFor(crater, 'oxygen'), 'today');
  assert.equal(chapterFor(getPoint('moon', 'tycho'), 'today'), 'today');
  assert.equal(pointByTitle('moon', 'Tranquility Base').id, 'tranquility');
  assert.equal(getPoint('moon', 'missing'), null);
});

test('only Science mode adds the evidence note', () => {
  const point = getPoint('earth', 'burgess-shale');
  assert.equal(pointText(point, 'little').text, point.summary);
  assert.equal(pointText(point, 'junior').text, point.detail);
  assert.equal(pointText(point, 'teen').evidence, null);
  assert.equal(pointText(point, 'science').evidence, point.evidence);
});
