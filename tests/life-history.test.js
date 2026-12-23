// The Life on Earth timeline: order, honesty, sources and drawings.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BIG_FIVE, LIFE_DRAWINGS } from '../src/art/life-schematics.js';
import { EARTH_SCENES } from '../src/art/earth-scenes.js';
import { kit } from '../src/art/kit.js';
import { EARTH_STAGES } from '../src/data/encyclopedia/earth.js';
import { MISSION_PHOTOS } from '../src/data/mission-photos.js';
import { EVIDENCE } from '../src/data/stories.js';
import { getPoint } from '../src/data/points/index.js';
import { COAST, EARTH_AGE, LIFE_STEPS, coastSpeech, getLifeStep, lifeSpan, lifeSpeech, lifeStepAt, lifeStepFor, lifeText } from '../src/data/life-history.js';

const LEVELS = ['little', 'junior', 'teen', 'science'];

test('the timeline runs from an unknown origin to today, in order', () => {
  assert.deepEqual(LIFE_STEPS.map(({ id }) => id), [
    'origin', 'microbes', 'photosynthesis', 'oxygen', 'complex-cells', 'many-cells', 'explosion', 'land', 'extinctions', 'dinosaurs', 'mammals', 'people', 'today',
  ]);
  for (const [i, step] of LIFE_STEPS.entries()) {
    assert.ok(step.from > step.to && step.from < EARTH_AGE, step.id);
    if (i) assert.ok(step.from <= LIFE_STEPS[i - 1].from, `${step.id} is out of order`);
  }
  assert.equal(LIFE_STEPS.at(-1).to, 0);
});

test('every step has words for each level, an evidence rating, a picture, pins and sources', () => {
  const stages = EARTH_STAGES.map(({ id }) => id);
  for (const step of [...LIFE_STEPS, COAST]) {
    for (const level of LEVELS) assert.ok(lifeText(step, level).text.length > 40, `${step.id} ${level}`);
    assert.ok(lifeText(step, 'science').evidence.length > 60, step.id);
    assert.equal(lifeText(step, 'teen').evidence, null);
    assert.ok(stages.includes(step.stage), step.id);
    assert.ok(step.points.length, step.id);
    for (const id of step.points) assert.ok(getPoint('earth', id), `${step.id}: ${id}`);
    assert.ok(step.sources.length >= 2, step.id);
    for (const { title, href } of step.sources) assert.ok(title && href.startsWith('https://'), step.id);
    const { scene, drawing, photo } = step.picture;
    assert.ok(EARTH_SCENES[scene] || LIFE_DRAWINGS[drawing] || MISSION_PHOTOS[photo], step.id);
  }
  for (const step of LIFE_STEPS) assert.ok(EVIDENCE[step.level] && step.when, step.id);
});

test('the origin stays an open question at every reading level', () => {
  const origin = getLifeStep('origin');
  assert.equal(origin.level, 'open');
  assert.match(origin.little, /Nobody knows/);
  assert.match(origin.junior, /Neither has been proved/);
  assert.match(origin.teen, /No rock records the first living thing/);
  assert.deepEqual(origin.points.slice(0, 2).map((id) => getPoint('earth', id).kind), ['idea', 'idea']);
});

test('the coast page explains why mats did well there, and says what that does not prove', () => {
  assert.ok(COAST.reasons.length >= 4);
  assert.match(COAST.caution.little, /does not tell us where life started/);
  assert.match(COAST.caution.more, /does not show that life began at the coast/);
  assert.match(COAST.reasons.map(({ more }) => more).join(' '), /left us almost nothing/, 'explains why coasts are over-represented');
  for (const level of LEVELS) assert.match(coastSpeech(level), /does not (tell us where life started|show that life began at the coast)/, 'read-aloud keeps the caution');
  const words = [...LIFE_STEPS, COAST].flatMap((step) => [step.little, step.junior, step.teen, step.evidence]).join(' ');
  assert.doesNotMatch(words, /life (?:definitely )?(?:began|started|arose) (?:at|on|in|along) (?:the )?(?:coast|shore|vents?|pools?)/i);
});

test('an age or a chapter opens the right step', () => {
  assert.equal(lifeStepAt(9000).id, 'origin');
  assert.equal(lifeStepAt(3400).id, 'microbes');
  assert.equal(lifeStepAt(535).id, 'explosion');
  assert.equal(lifeStepAt(0).id, 'today');
  const step = Object.fromEntries(EARTH_STAGES.map((stage) => [stage.id, lifeStepFor(stage).id]));
  assert.deepEqual([step.formation, step['first-life'], step.snowball, step['coal-forest'], step.permian, step.cretaceous, step.today],
    ['origin', 'microbes', 'many-cells', 'land', 'extinctions', 'dinosaurs', 'today']);
});

test('spans sit in the right place on a bar drawn to scale', () => {
  const half = lifeSpan({ from: EARTH_AGE / 2, to: 0 });
  assert.deepEqual([half.start, half.width], [50, 50]);
  for (const step of LIFE_STEPS) {
    const { start, width } = lifeSpan(step);
    assert.ok(start >= 0 && width > 0 && start + width <= 100 + 1e-9, step.id);
  }
});

test('read-aloud names the step, its date and its words', () => {
  const said = lifeSpeech(getLifeStep('people'), 'little');
  assert.match(said, /^The human family\. .*300,000\. People are very new/);
  assert.doesNotMatch(said, /undefined|null/);
});

test('each original drawing is complete, described and labelled as a drawing', () => {
  for (const [id, { draw, alt, caption }] of Object.entries(LIFE_DRAWINGS)) {
    const svg = kit('test').wrap(draw(kit('test')), { alt });
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/, id);
    assert.ok(alt.length > 40 && caption.length > 30, id);
    assert.ok(LIFE_STEPS.some((step) => step.picture.drawing === id) || COAST.picture.drawing === id, `${id} is used`);
  }
  assert.deepEqual(BIG_FIVE.map(({ age }) => age), getLifeStep('extinctions').when.match(/\d+/g).map(Number));
});
