import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CATALOG, DEFAULT_LEVEL, DOCK, LEVELS, childrenOf, contentFor, entriesIn, getEntry, groupsIn, neighborOf, parseRoute, routeToHash, validateCatalog,
} from '../src/data/catalog.js';
import { STORIES, getStory } from '../src/data/stories.js';
import { SOLAR_BODIES } from '../src/data/bodies.js';

test('the catalog is complete and every source is from an approved scientific publisher', () => {
  assert.deepEqual(validateCatalog(), []);
});

test('validateCatalog notices problems', () => {
  const broken = { ...getEntry('mars'), sources: [{ title: 'Elsewhere', url: 'https://example.com/' }], history: '' };
  const problems = validateCatalog([broken], []);
  assert.ok(problems.some((problem) => problem.includes('primary sources')));
  assert.ok(problems.some((problem) => problem.includes('history')));
});

test('all required destinations are present', () => {
  const required = [
    'sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune',
    'moon', 'io', 'europa', 'ganymede', 'titan', 'enceladus', 'ceres', 'pluto', 'eris', 'haumea', 'makemake',
    'sedna', 'asteroid-belt', 'kuiper-belt', 'oort-cloud', 'milky-way', 'andromeda', 'proxima-centauri', 'sirius', 'betelgeuse',
    'proxima-b', 'trappist-1e', 'wasp-96b', 'sagittarius-a', 'wormhole',
  ];
  for (const id of required) assert.ok(getEntry(id), id);
});

test('every drawn solar body has an entry, and every solar entry can be drawn', () => {
  const drawn = new Set([...SOLAR_BODIES.map((body) => body.id), 'sun', 'asteroid-belt', 'kuiper-belt', 'oort-cloud']);
  assert.deepEqual([...drawn].sort(), entriesIn('solar').filter(entry => !entry.atlasOnly).map((entry) => entry.id).sort());
});

test('groups cover each region exactly once', () => {
  for (const region of ['solar', 'deep']) {
    const grouped = groupsIn(region).flatMap((group) => group.entries.map((entry) => entry.id));
    assert.deepEqual(grouped.sort(), entriesIn(region).map((entry) => entry.id).sort());
  }
});

test('age tiers and Science mode remain distinct', () => {
  assert.equal(DEFAULT_LEVEL, 'little');
  assert.deepEqual(LEVELS.map((level) => level.ages), ['5–7', '8–12', '13+', null]);
  for (const entry of CATALOG) {
    const [little, junior, teen, science] = LEVELS.map((level) => contentFor(entry, level.id));
    assert.equal(new Set([little.text, junior.text, teen.text]).size, 3, entry.id);
    assert.ok(little.text.length < teen.text.length, entry.id);
    assert.equal(little.facts.length, 2);
    assert.ok(science.evidence && science.wow, entry.id);
    assert.ok(junior.facts.length > little.facts.length && teen.facts.length > junior.facts.length, entry.id);
    assert.ok(little.text.split(/[.!?]\s/).every((sentence) => sentence.split(/\s+/).length <= 20), `${entry.id} has a long sentence for ages 5–7`);
  }
});

test('histories are written individually', () => {
  assert.equal(new Set(CATALOG.map((entry) => entry.history)).size, CATALOG.length);
});

test('the wormhole is always marked as an idea, never a real stop', () => {
  const wormhole = getEntry('wormhole');
  assert.equal(wormhole.hypothetical, true);
  assert.equal(wormhole.group, 'idea');
  assert.ok(!DOCK.deep.includes('wormhole'));
  assert.equal(neighborOf('wormhole', 1), null);
  for (const entry of entriesIn('deep', { includeHypothetical: false }).filter(entry => !entry.atlasOnly)) {
    assert.notEqual(neighborOf(entry.id, 1).id, 'wormhole');
    assert.notEqual(neighborOf(entry.id, -1).id, 'wormhole');
  }
  assert.deepEqual(CATALOG.filter((entry) => entry.hypothetical).map((entry) => entry.id), ['wormhole']);
});

test('dock shortcuts exist and belong to their region', () => {
  for (const [region, ids] of Object.entries(DOCK)) {
    for (const id of ids) assert.equal(getEntry(id)?.region, region, id);
  }
});

test('neighbors walk the whole region and come back', () => {
  const total = entriesIn('solar').filter(entry => !entry.atlasOnly).length;
  let id = 'sun';
  for (let i = 0; i < total; i += 1) id = neighborOf(id, 1).id;
  assert.equal(id, 'sun');
  assert.equal(neighborOf(neighborOf('earth', 1).id, -1).id, 'earth');
  assert.ok(childrenOf('jupiter').some((entry) => entry.id === 'europa'));
});

test('routes survive a round trip through the address bar', () => {
  const routes = [
    { mode: 'hero' }, { mode: 'ride' }, { mode: 'overview', region: 'solar' }, { mode: 'overview', region: 'deep' },
    { mode: 'place', id: 'mars' }, { mode: 'story', id: 'sun-future', step: 2 },
  ];
  for (const route of routes) assert.deepEqual(parseRoute(routeToHash(route)), route);
  assert.deepEqual(parseRoute('#nowhere'), { mode: 'hero' });
  assert.deepEqual(parseRoute('#story/moon-origin/99'), { mode: 'story', id: 'moon-origin', step: 4 });
  assert.deepEqual(parseRoute('#story/moon-origin/-3'), { mode: 'story', id: 'moon-origin', step: 0 });
});

test('the Sun story follows the right order and never becomes a supernova', () => {
  const story = getStory('sun-future');
  assert.deepEqual(story.steps.map((step) => step.id), ['today', 'brighter', 'red-giant', 'nebula', 'white-dwarf']);
  const giant = story.steps[2];
  assert.match(giant.junior, /nobody is sure/i);
  assert.match(giant.teen, /uncertain/i);
  assert.match(story.steps[3].junior, /not a supernova/i);
});

test('the Moon story labels its evidence, including open questions', () => {
  const levels = getStory('moon-origin').steps.map((step) => step.evidence.level);
  assert.ok(levels.includes('open') && levels.includes('leading') && levels.includes('strong'));
  for (const story of STORIES) assert.ok(getEntry(story.about)?.story === story.id);
});

test('dwarf candidates do not appear in the formally classified list', () => {
  const solar = groupsIn('solar');
  assert.equal(solar.find(x => x.id === 'dwarf').entries.length, 5);
  assert.ok(solar.find(x => x.id === 'candidate').entries.some(x => x.id === 'sedna'));
  assert.deepEqual(parseRoute('#sedna'), {mode:'place',id:'sedna'});
  const sedna=SOLAR_BODIES.find(body=>body.id==='sedna');
  const neptune=SOLAR_BODIES.find(body=>body.id==='neptune');
  assert.ok(sedna.a*(1-sedna.e)>neptune.a*(1+neptune.e),'Sedna remains outside Neptune even in the compressed scene');
  for (const entry of CATALOG.filter(x => x.atlasOnly)) {
    assert.equal(neighborOf(entry.id, 1), null);
    assert.notEqual(parseRoute('#'+entry.id).mode, 'place');
  }
});
