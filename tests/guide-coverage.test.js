// Ask the Atlas: planet numbers come from one table and link to the page that prints them,
// and the comparison, puzzle, origins, nebula, system and small-body pages can all be asked about.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEVELS } from '../src/data/catalog.js';
import { NEBULA_TYPES, exoticEntries } from '../src/data/exotic-catalog.js';
import { buildGuideContent, defaultArticles } from '../src/data/guide-index.js';
import { ORIGINS_CHAPTERS } from '../src/data/origins.js';
import { METRICS, focusTitle, getMetric, isMetricFact, valueStatement } from '../src/data/planet-metrics.js';
import { PUZZLES } from '../src/data/planet-puzzles.js';
import { SMALL_BODY_JOURNEYS } from '../src/data/small-body-missions.js';
import { smallBodyEntries } from '../src/data/small-bodies.js';
import { answerQuestion, createGuide, textAt, topicOnPage } from '../src/lib/guide-search.js';
import { PLANET_IDS } from '../src/lib/planet-stats.js';

const content = buildGuideContent();
const guide = createGuide(content);
const articles = defaultArticles();
const ask = (question, level = 'junior') => answerQuestion(guide, question, { level });
const at = (category, id) => content.sections.filter(({ route }) => route.view === 'article' && route.category === category && route.id === id);
const first = (question, level) => {
  const answer = ask(question, level);
  assert.equal(answer.kind, 'answer', `${question} → ${answer.kind}`);
  return answer.passages[0];
};

// ---- Planet numbers

test('each planet number is quoted once, in full, and links to the page that prints it', () => {
  for (const metric of METRICS.filter(({ id }) => id !== 'moons')) {
    for (const planet of PLANET_IDS) {
      const where = `${metric.id}.${planet}`;
      const found = at('compare', where);
      assert.equal(found.length, 1, where);
      const [section] = found;
      assert.deepEqual([section.topic, section.field, section.lead, section.heading], [planet, 'fact', metric.tile, metric.name], where);
      for (const { id } of LEVELS) assert.equal(textAt(section, id).text, valueStatement(metric, planet), where);
      assert.equal(section.reveal[0], focusTitle(articles[planet].name, metric, planet), 'the link lands on the number itself');
      assert.ok(!section.unprinted, 'the page prints it, so it is a real quote');
    }
  }
});

test('the older rounded facts are never quoted, at any level, beside the table', () => {
  let left = 0;
  for (const planet of PLANET_IDS) {
    const own = content.sections.filter((section) => section.topic === planet && section.field === 'fact');
    for (const [label, value] of articles[planet].facts) {
      if (!isMetricFact(planet, label)) continue;
      left += 1;
      assert.ok(!own.some((section) => section.heading === 'Fast facts' && section.lead === label), `${planet}: ${label}, ${value}`);
    }
  }
  assert.ok(left >= 16, 'this checks something: the plain facts are still in the data');
  // Anything the page does not print has to say so.
  for (const section of content.sections.filter(({ unprinted }) => unprinted)) assert.match(section.note, /does not print this figure/, section.id);
});

test('a day and a spin stay two different measurements', () => {
  for (const { id: level } of LEVELS) {
    const day = ask('How long is a day on Venus?', level);
    assert.deepEqual(day.passages.slice(0, 2).map(({ lead, quote }) => [lead, quote]), [
      [getMetric('solar-day').tile, '116.8 Earth days (2,802 hours)'],
      [getMetric('spin').tile, '243 Earth days, backward (5,832.5 hours)'],
    ], level);
    const spin = ask('How long does Venus take to spin once?', level);
    assert.equal(spin.passages[0].lead, getMetric('spin').tile, level);
    assert.ok(!spin.passages.some(({ lead }) => lead === getMetric('solar-day').tile), 'sunrise to sunrise is not a spin');
  }
  assert.match(first('How long is a day on Mercury?').quote, /^175\.9 Earth days/);
  assert.match(first('How fast does Mercury spin?').quote, /^58\.7 Earth days \(1,407\.6 hours\)$/);
});

test('units and definitions travel with the number', () => {
  assert.match(first('What is the gravity on Mars?').quote, /m\/s²/);
  assert.match(first('How big is Jupiter?').quote, /^[\d,]+ km$/);
  assert.match(first('What is the tilt of Uranus?').quote, /^97\.8° \(82\.2° from upright, spinning backward\)$/);
  // Rocky ground and a giant's 1-bar level are different places, so the warning always comes too.
  for (const id of ['temperature', 'gravity', 'pressure']) {
    const { caveat } = getMetric(id);
    if (!caveat) continue;
    for (const planet of PLANET_IDS) {
      const [section] = at('compare', `${id}.${planet}`);
      assert.deepEqual([section.note, section.mustSay], [caveat, true], `${id}.${planet}`);
    }
  }
  assert.equal(first('How hot is Venus?', 'little').mustSay, true);
  const missing = at('compare', 'pressure.jupiter')[0];
  assert.match(textAt(missing, 'junior').text, /^Not ranked\./, 'a missing value is said to be missing, not zero');
});

// ---- Pages that are not single objects

test('questions about the most and the least find the right planet', () => {
  const cases = [
    ['What is the hottest planet?', 'venus'], ['Which planet is the biggest?', 'jupiter'], ['What is the smallest planet?', 'mercury'],
    ['Which planet is farthest from the Sun?', 'neptune'], ['Which planet is closest to the Sun?', 'mercury'], ['Which planet has the longest day?', 'mercury'],
    ['Which planet has the longest year?', 'neptune'], ['Which planet spins the fastest?', 'jupiter'], ['Which planet has the most moons?', 'saturn'], ['What is the heaviest planet?', 'jupiter'],
  ];
  for (const [question, planet] of cases) for (const level of ['little', 'junior', 'science']) assert.equal(first(question, level).topic, planet, `${level}: ${question}`);
});

test('every comparison, puzzle, chapter, nebula and system page is in the index', () => {
  const pages = [
    ...METRICS.map(({ id }) => ['compare', id, `compare:${id}`]), ...PUZZLES.map(({ id }) => ['puzzles', id, `puzzle:${id}`]),
    ['origins', '', 'origins'], ...ORIGINS_CHAPTERS.map(({ id }) => ['origins', id, `origins:${id}`]),
    ['nebulae', '', 'guide:nebulae'], ['systems', '', 'guide:systems'],
  ];
  for (const [category, id, topic] of pages) {
    const found = at(category, id);
    assert.ok(found.some((section) => section.topic === topic), `${category}/${id}`);
    assert.equal(topicOnPage(guide, category, id)?.id, topic, `“it” on ${category}/${id}`);
  }
  assert.equal(topicOnPage(guide, 'compare', 'year.mars').id, 'mars', 'a ranking opened at one planet is about that planet');
  for (const { id } of NEBULA_TYPES) assert.ok(content.topics.has(`nebula:${id}`), id);
  for (const entry of [...exoticEntries, ...smallBodyEntries]) {
    assert.ok(content.sections.some((section) => section.topic === entry.id && section.field === 'overview'), entry.id);
    assert.equal(first(`Tell me about ${entry.name}`).topic, entry.id, entry.name);
  }
});

test('questions about those pages are answered from them', () => {
  const cases = [
    ['Why is Venus so hot?', 'puzzle:runaway-greenhouse'], ['Why is Uranus tilted?', 'puzzle:uranus-tilt'], ['Did Venus ever have an ocean?', 'puzzle:venus-ocean'],
    ['Why does Venus spin backwards?', 'puzzle:venus-spin'], ['When did the first stars form?', 'origins:first-stars'], ['How did the planets form?', 'origins:planets'],
    ['What is a planetary nebula?', 'nebula:planetary'], ['What is a super-Earth?', 'systems:super-earth'], ['What is the habitable zone?', 'systems:habitable-zone'],
    ['Tell me about the Helix Nebula', 'helix-nebula'], ['Tell me about Kepler-16', 'kepler-16'],
  ];
  for (const [question, topic] of cases) for (const level of ['little', 'junior', 'science']) assert.equal(first(question, level).topic, topic, `${level}: ${question}`);
});

test('what a mission measured is kept apart from what is inferred and what is unknown', () => {
  for (const [id, mission] of Object.entries(SMALL_BODY_JOURNEYS)) {
    const own = content.sections.filter((section) => section.topic === `timeline:${id}`);
    const measured = own.find(({ field }) => field === 'finding');
    assert.equal(textAt(measured, 'junior').text, [mission.findings.measured].flat().join(' '), id);
    assert.ok(own.some(({ field, lead }) => field === 'model' && lead === 'Interpretation'), id);
    assert.ok(own.some(({ field, status }) => field === 'open' && status === 'open'), id);
  }
  assert.match(first('What did DART find?').topic, /^timeline:/);
  for (const { id, inferred } of smallBodyEntries) {
    const section = content.sections.find((item) => item.topic === id && item.field === 'model');
    assert.equal(section.heading, 'Interpretation', id);
    assert.equal(textAt(section, 'junior').text, [inferred].flat().join(' '), id);
  }
});

test('an open question or a leading idea is never presented as settled', () => {
  for (const puzzle of PUZZLES) {
    const main = at('puzzles', puzzle.id).find(({ field }) => field === 'puzzle');
    assert.equal(main.status, puzzle.status, puzzle.id);
    for (const idea of puzzle.ideas.filter(({ type }) => type !== 'explained')) {
      const claims = at('puzzles', puzzle.id).filter(({ heading, field }) => heading === idea.name && field === 'model');
      assert.ok(claims.length > 0 && claims.every(({ status }) => status !== 'strong'),`${puzzle.id}: ${idea.name}`);
      assert.ok(claims.every(({ lead }) => lead), 'the label that says what kind of claim it is comes with the quote');
    }
  }
  assert.equal(first('What tipped Uranus over?').status.id, 'open');
});

test('life history and the coast explainer link to the actual sourced pages', () => {
  const pages = content.sections.filter(({ route }) => route.view === 'article' && route.category === 'life');
  assert.equal(new Set(pages.map(({ route }) => route.id)).size, 14);
  const coast = pages.filter(({ route }) => route.id === 'coast');
  assert.ok(coast.some((section) => section.heading === 'What this does not show'));
  assert.ok(coast.some((section) => section.mustSay && typeof section.note === "string" && section.note.length > 10));
});
