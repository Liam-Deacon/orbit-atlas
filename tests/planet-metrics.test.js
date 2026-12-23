import assert from 'node:assert/strict';
import test from 'node:test';

import { getEntry } from '../src/data/catalog.js';
import { DAY_LAB, FARTHEST, METRICS, METRIC_GROUPS, NEAREST, PLANET_SOURCES, earthText, formatSummary, formatValue, getMetric, keepPlainFact, tileMetrics, tileValue } from '../src/data/planet-metrics.js';
import { getPuzzle } from '../src/data/planet-puzzles.js';
import { TAU } from '../src/lib/orbits.js';
import {
  GIANTS, PLANET_IDS, ROCKY, dayLabEvents, dayLabState, earthRelative, keplerYears, leanFromUpright, median, nearestSweep, overheadLatitude,
  rankGroup, rankMetric, rankPhrase, scalePosition, solarDay, sortRows, standing, startingHydrogen, summarise, sunlightSwing,
} from '../src/lib/planet-stats.js';

const values = (id) => getMetric(id).values;
const near = (actual, expected, share, message) => assert.ok(Math.abs(actual / expected - 1) <= share, `${message}: ${actual} against ${expected}`);
const order = (id, sort) => sortRows(rankMetric(getMetric(id))[0].rows, sort).map((row) => row.id);

test('every metric covers all eight planets, or says why a value is missing', () => {
  assert.deepEqual(PLANET_IDS, ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']);
  assert.equal(new Set(METRICS.map((metric) => metric.id)).size, METRICS.length);
  for (const metric of METRICS) {
    const groups = rankMetric(metric);
    assert.deepEqual(groups.flatMap((group) => group.ids).toSorted(), PLANET_IDS.toSorted(), `${metric.id} loses or repeats a planet`);
    for (const id of PLANET_IDS) {
      const row = standing(metric, id);
      if (row.value === null) assert.ok(metric.missing[id].length > 10, `${metric.id}/${id} has no reason`);
      else assert.ok(row.size >= metric.scale.domain[0] && row.size <= metric.scale.domain[1], `${metric.id}/${id} is off its scale`);
    }
    assert.ok(METRIC_GROUPS.some(([id]) => id === metric.group), metric.id);
    for (const field of ['name', 'tile', 'little', 'junior', 'teen', 'measure', 'uncertainty']) assert.ok(metric[field]?.length > 3, `${metric.id} needs ${field}`);
    assert.ok(metric.norm.length === 2 && metric.sources.length > 0 && metric.words.length === 2, metric.id);
    for (const key of metric.sources) assert.match(PLANET_SOURCES[key].url, /^https:\/\/([\w-]+\.)*nasa\.gov\//, `${metric.id}: ${key}`);
    for (const id of metric.puzzles) assert.ok(getPuzzle(id), `${metric.id} links to a missing puzzle ${id}`);
  }
});

test('the table agrees with itself: distance, year, speed, mass, width, density, gravity and escape speed', () => {
  const G = 6.6743e-11;
  for (const id of PLANET_IDS) {
    const metres = values('distance')[id] * 1e9;
    const seconds = values('year')[id] * 86400;
    const [kilograms, radius] = [values('mass')[id] * 1e24, values('diameter')[id] * 500];
    const turn = TAU / (values('spin')[id] * 3600);
    near(keplerYears(values('distance')[id] / values('distance').earth), values('year')[id] / values('year').earth, 0.015, `${id} follows Kepler`);
    near((TAU * metres) / seconds / 1000, values('speed')[id], 0.02, `${id} speed`);
    near((NEAREST[id] + FARTHEST[id]) / 2, values('distance')[id], 0.005, `${id} mean distance`);
    assert.ok(Math.abs((FARTHEST[id] - NEAREST[id]) / (FARTHEST[id] + NEAREST[id]) - values('orbit-shape')[id]) < 0.002, `${id} orbit shape`);
    near((G * kilograms) / radius ** 2 - turn ** 2 * radius, values('gravity')[id], 0.04, `${id} gravity with spin`);
    near(Math.sqrt((2 * G * kilograms) / radius) / 1000, values('escape')[id], 0.03, `${id} escape speed`);
    // Flattened giants have less volume than a ball of their equatorial width.
    near(kilograms / ((4 / 3) * Math.PI * radius ** 3), values('density')[id], 0.12, `${id} density`);
  }
});

test('the solar day follows from the star-timed spin and the year, including backward spin', () => {
  for (const id of PLANET_IDS) {
    const expected = Math.abs(solarDay(values('spin')[id], values('year')[id] * 24));
    near(expected, values('solar-day')[id], 0.006, `${id} solar day`);
  }
  assert.ok(solarDay(-5832.5, 5392.8) < 0, 'on Venus the Sun crosses the sky the other way');
  assert.equal(solarDay(10, 10), Infinity, 'a planet locked to the Sun has no sunrise');
});

test('Venus and Mercury each beat their year with a different kind of day', () => {
  const longer = (id) => PLANET_IDS.filter((planet) => Math.abs(values(id)[planet]) > values('year')[planet] * 24);
  assert.deepEqual(longer('spin'), ['venus']);
  assert.deepEqual(longer('solar-day'), ['mercury']);
  near(values('solar-day').mercury / 24, 176, 0.001, 'Mercury’s solar day in Earth days');
  near(values('solar-day').mercury / 24, 2 * values('year').mercury, 0.001, 'two Mercury years');
  near(values('solar-day').venus / 24, 116.75, 0.001, 'Venus’s solar day in Earth days');
  near(values('year').mercury * 24 / values('spin').mercury, 1.5, 0.001, 'the 3:2 rhythm');
});

test('ranks run from the largest value, share ties and do not move when the order changes', () => {
  assert.deepEqual(order('year', 'high').slice(0, 2), ['neptune', 'uranus']);
  assert.deepEqual(order('year', 'low').slice(0, 2), ['mercury', 'venus']);
  assert.deepEqual(order('mass', 'sun'), PLANET_IDS);
  assert.deepEqual(order('spin', 'high').slice(0, 2), ['venus', 'mercury'], 'a minus sign is a direction, not a small number');
  const gravity = rankGroup(getMetric('gravity'));
  for (const id of ['mercury', 'mars']) {
    const row = gravity.rows.find((item) => item.id === id);
    assert.deepEqual([row.rank, row.tied, row.of], [7, true, 8]);
    assert.equal(rankPhrase(getMetric('gravity'), id), 'Joint weakest of 8');
  }
  assert.equal(rankPhrase(getMetric('year'), 'neptune'), 'Longest of 8');
  assert.equal(rankPhrase(getMetric('year'), 'venus'), '2nd shortest of 8');
  assert.equal(rankPhrase(getMetric('spin'), 'venus'), 'Slowest of 8');
  for (const sort of ['high', 'low', 'sun']) assert.equal(sortRows(gravity.rows, sort).find((row) => row.id === 'jupiter').rank, 1);
});

test('missing values and different reference levels never enter one ranking', () => {
  const pressure = getMetric('pressure');
  const { rows, missing } = rankGroup(pressure);
  assert.deepEqual(rows.map((row) => row.id), ROCKY);
  assert.deepEqual(missing.map((row) => row.id), GIANTS);
  assert.equal(summarise(rows).n, 4);
  assert.ok(pressure.noMedian);
  assert.equal(tileValue(pressure, 'jupiter'), 'No ground');
  assert.equal(earthRelative(pressure, 'jupiter'), null);

  const temperature = getMetric('temperature');
  assert.deepEqual(rankMetric(temperature).map((group) => group.ids), [ROCKY, GIANTS]);
  assert.equal(rankPhrase(temperature, 'venus'), 'Hottest of 4 rocky planets');
  assert.equal(rankPhrase(temperature, 'neptune'), 'Coldest of 4 giants');
  assert.equal(earthRelative(temperature, 'neptune'), null, '1-bar air is not compared with Earth’s ground');
  assert.deepEqual(earthRelative(temperature, 'venus'), { kind: 'difference', amount: 449 });
  assert.equal(earthText(earthRelative(temperature, 'venus'), temperature), '+449 °C against Earth');
  assert.match(temperature.caveat, /1 bar/);
});

test('summaries are correct and described with sensible rounding', () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 2, 3]), 2.5);
  assert.equal(median([]), null);
  const year = summarise(rankGroup(getMetric('year')).rows);
  assert.deepEqual([year.n, year.median, year.min.ids, year.max.ids], [8, (687 + 4331) / 2, ['mercury'], ['neptune']]);
  assert.deepEqual(formatSummary(getMetric('year'), year.median), ['2,510 Earth days', '6.9 Earth years']);
  assert.deepEqual(summarise(rankGroup(getMetric('gravity')).rows).min.ids, ['mercury', 'mars']);
  assert.equal(earthText(earthRelative(getMetric('year'), 'mercury'), getMetric('year')), '0.24 × Earth');
  assert.equal(formatValue(getMetric('temperature'), -65)[0], '−65 °C');
  assert.deepEqual([scalePosition(getMetric('year'), 10), scalePosition(getMetric('year'), 1000), scalePosition(getMetric('year'), 0)], [0, 50, null]);
});

test('numbers quoted in the explanations match the values', () => {
  const total = (id, skip) => PLANET_IDS.filter((planet) => planet !== skip).reduce((sum, planet) => sum + values(id)[planet], 0);
  for (const metric of METRICS) {
    const group = rankMetric(metric).find((item) => item.ids.includes(metric.outliers[0][0]));
    const { min, max } = summarise(group.rows);
    assert.ok([...min.ids, ...max.ids].includes(metric.outliers[0][0]), `${metric.id} leads with an odd one out that is not extreme`);
  }
  near(values('year').neptune / values('year').mercury, 680, 0.01, 'Neptune years in Mercury years');
  near(values('mass').jupiter / total('mass'), 0.71, 0.01, 'Jupiter’s share of the mass');
  assert.ok(values('mass').jupiter > 2 * total('mass', 'jupiter'));
  assert.ok(values('moons').saturn > total('moons', 'saturn'));
  assert.equal(PLANET_IDS.filter((id) => values('mass')[id] < total('mass') / 8).length, 6);
  assert.deepEqual(PLANET_IDS.filter((id) => values('density')[id] < 1000), ['saturn']);
  near(sunlightSwing(values('orbit-shape').earth), 1.07, 0.005, 'sunlight on Earth');
  near(sunlightSwing(values('orbit-shape').mars), 1.45, 0.01, 'sunlight on Mars');
  assert.ok(sunlightSwing(values('orbit-shape').mercury) > 2);
  near(nearestSweep(values('orbit-shape').mercury), 1.55, 0.005, 'Mercury’s fastest sweep');
  near(leanFromUpright(values('tilt').venus), 2.6, 0.001, 'Venus’s lean');
  near(leanFromUpright(values('tilt').uranus), 82.2, 0.001, 'Uranus’s lean');
});

test('the Day Lab brings the flag back to the star, the Sun and the start on time', () => {
  const order = (id) => dayLabEvents(DAY_LAB[id]).map((event) => event.id).join(' ');
  assert.equal(order('venus'), 'solar year spin');
  assert.equal(order('mercury'), 'spin year solar');
  assert.equal(order('earth'), 'spin solar year');
  for (const [id, clocks] of Object.entries(DAY_LAB)) {
    const time = Object.fromEntries(dayLabEvents(clocks).map((event) => [event.id, event.days]));
    const start = dayLabState(clocks, 0);
    near(Math.cos(dayLabState(clocks, time.spin).flag), Math.cos(start.flag), 1e-9, `${id} star`);
    const noon = dayLabState(clocks, time.solar);
    near(Math.cos(noon.flag - noon.orbit), Math.cos(start.flag - start.orbit), 1e-9, `${id} next noon`);
    near(dayLabState(clocks, time.year).years, 1, 1e-9, `${id} year`);
    assert.equal(dayLabState(clocks, time.solar / 2).sunUp, false, `${id} midnight`);
    near(clocks.year, values('year')[id], 0.002, `${id} lab year`);
    near(clocks.spin * 24, values('spin')[id], 0.002, `${id} lab spin`);
  }
  near(dayLabState(DAY_LAB.earth, DAY_LAB.earth.year).spins, 366.25, 0.001, 'Earth spins in a year');
});

test('season and water-loss sums behave at their limits', () => {
  assert.equal(overheadLatitude(23.4, 0), 0);
  near(overheadLatitude(23.4, 0.25), 23.4, 1e-9, 'northern midsummer');
  near(overheadLatitude(97.8, 0.75), -82.2, 1e-9, 'southern midsummer on Uranus');
  assert.equal(startingHydrogen(100, 0), 100);
  near(startingHydrogen(100, 0.5), 10000, 1e-9, 'deuterium escapes half as easily');
  assert.throws(() => startingHydrogen(100, 1), RangeError);
});

test('tiles appear on all eight planets at every age and replace only duplicate facts', () => {
  for (const level of ['little', 'junior', 'teen', 'science']) {
    const ids = tileMetrics(level).map((metric) => metric.id);
    for (const id of ['year', 'solar-day', 'spin', 'tilt']) assert.ok(ids.includes(id), `${level} lacks ${id}`);
    for (const planet of PLANET_IDS) for (const metric of tileMetrics(level)) {
      assert.ok(tileValue(metric, planet).length > 1 && rankPhrase(metric, planet).length > 5, `${planet} ${metric.id}`);
      assert.doesNotMatch(tileValue(metric, planet), /undefined|NaN/);
    }
  }
  assert.equal(tileValue(getMetric('tilt'), 'venus'), '177.4°');
  assert.equal(tileValue(getMetric('spin'), 'earth'), '23.9 hours');
  assert.equal(tileValue(getMetric('spin'), 'venus'), '243 Earth days, backward');
  assert.equal(tileValue(getMetric('solar-day'), 'earth'), '24 hours');
  const facts = (id) => (getEntry(id).facts ?? []).map(([label]) => label);
  assert.ok(facts('mars').some((label) => /Sol/.test(label) && keepPlainFact(getEntry('mars'), label, 'science')), 'Mars keeps its precise sol');
  assert.ok(keepPlainFact(getEntry('mercury'), 'Temperature', 'science'), 'Mercury keeps its temperature range');
  assert.equal(keepPlainFact(getEntry('earth'), 'Year', 'little'), false);
  assert.equal(keepPlainFact(getEntry('mars'), 'Gravity', 'little'), true, 'a fact stays when its tile is not shown');
  assert.equal(keepPlainFact(getEntry('moon'), 'Year', 'science'), true, 'only planets have tiles');
});
