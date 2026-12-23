import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  EARTH_YEAR_DAYS, MOON_MONTH_DAYS, SPEEDS, TAU, describeSpeed, displayPeriod, fraction, headingAngle, lapProgress, orbitPosition,
  rideStats, rotateY, solveKepler, viewOffset, wrapAngle,
} from '../src/lib/orbits.js';
import { REGIONS_3D, SOLAR_BODIES, SUN, getBody } from '../src/data/bodies.js';

const near = (actual, expected, tolerance = 1e-6, message) => assert.ok(Math.abs(actual - expected) <= tolerance, message ?? `${actual} is not close to ${expected}`);
const length = (v) => Math.hypot(v.x, v.y, v.z);

test('fraction and wrapAngle handle negative values', () => {
  near(fraction(-0.25), 0.75);
  near(wrapAngle(TAU + 0.5), 0.5);
  near(wrapAngle(-TAU - 0.5), -0.5);
});

test('solveKepler satisfies the Kepler equation', () => {
  for (const e of [0, 0.017, 0.25, 0.6, 0.9]) {
    for (let M = -3; M <= 3; M += 0.37) {
      const E = solveKepler(M, e);
      near(E - e * Math.sin(E), M, 1e-8);
    }
  }
  assert.throws(() => solveKepler(1, 1), RangeError);
  assert.throws(() => solveKepler(1, -0.1), RangeError);
});

test('an orbit stays between its nearest and farthest distance', () => {
  const orbit = { a: 10, e: 0.3, period: 100, inclination: 25, node: 40, peri: 70 };
  near(length(orbitPosition(orbit, 0)), 7, 1e-9);
  near(length(orbitPosition(orbit, 50)), 13, 1e-9);
  for (let day = 0; day < 100; day += 3) {
    const r = length(orbitPosition(orbit, day));
    assert.ok(r >= 7 - 1e-9 && r <= 13 + 1e-9);
  }
});

test('an orbit repeats after one period and moves anticlockwise from above', () => {
  const earth = getBody('earth');
  const start = orbitPosition(earth, 0);
  const lap = orbitPosition(earth, EARTH_YEAR_DAYS);
  near(start.x, lap.x, 1e-6);
  near(start.z, lap.z, 1e-6);
  const later = orbitPosition(earth, 10);
  assert.ok(wrapAngle(headingAngle(later) - headingAngle(start)) > 0);
});

test('Triton travels backward', () => {
  const triton = getBody('triton');
  const step = displayPeriod(triton) / 40;
  const turn = wrapAngle(headingAngle(orbitPosition(triton, step)) - headingAngle(orbitPosition(triton, 0)));
  assert.ok(turn < 0);
});

test('Earth keeps moving, and the Moon keeps circling the moving Earth', () => {
  const earth = getBody('earth');
  const moon = getBody('moon');
  let travelled = 0;
  let previous = orbitPosition(earth, 0);
  for (let day = 1; day <= 120; day += 1) {
    const now = orbitPosition(earth, day);
    const step = Math.hypot(now.x - previous.x, now.z - previous.z);
    assert.ok(step > 0 && step < 1, 'Earth moves smoothly, without jumps');
    travelled += step;
    previous = now;
    const gap = length(orbitPosition(moon, day));
    assert.ok(gap > earth.radius + moon.radius && gap < moon.a * 1.1);
  }
  assert.ok(travelled > earth.a);
});

test('viewOffset keeps its distance and turns with the planet', () => {
  const sun = { x: 0, y: 0, z: 0 };
  const a = viewOffset({ x: 23, y: 0, z: 0 }, sun, 115, 13, 13);
  near(length(a), 13, 1e-9);
  // Azimuth 0 stands on the sunny side; 180 stands on the night side.
  assert.ok(viewOffset({ x: 23, y: 0, z: 0 }, sun, 0, 0, 5).x < 0);
  assert.ok(viewOffset({ x: 23, y: 0, z: 0 }, sun, 180, 0, 5).x > 0);
  // Turning the planet and turning the camera offset give the same picture.
  const moved = rotateY({ x: 23, y: 0, z: 0 }, 0.8);
  const b = viewOffset(moved, sun, 115, 13, 13);
  const turned = rotateY(a, 0.8);
  for (const axis of ['x', 'y', 'z']) near(b[axis], turned[axis], 1e-9);
});

test('rideStats counts days, Moon laps and years since boarding', () => {
  assert.deepEqual(rideStats(100, 100).daysTravelled, 0);
  assert.equal(rideStats(100 + MOON_MONTH_DAYS * 2 + 0.1, 100).moonLaps, 2);
  assert.equal(rideStats(100 + EARTH_YEAR_DAYS + 0.1, 100).earthLaps, 1);
  assert.equal(rideStats(0).dayOfYear, 1);
});

test('speeds are described in plain words', () => {
  assert.deepEqual(SPEEDS.map((speed) => describeSpeed(speed.daysPerSecond)), ['1 second = 2 hours', '1 second = 12 hours', '1 second = 2 days', '1 second = 10 days']);
  assert.deepEqual(SPEEDS.map((speed) => describeSpeed(speed.closeUp)), ['1 second = 1 hour', '1 second = 2 hours', '1 second = 6 hours', '1 second = 1 day']);
});

test('display periods keep the 4:2:1 rhythm of Io, Europa and Ganymede', () => {
  const [io, europa, ganymede] = ['io', 'europa', 'ganymede'].map((id) => displayPeriod(getBody(id)));
  near(europa / io, 2, 0.02);
  near(ganymede / io, 4, 0.06);
});

test('planets are drawn in the right order, with room for their moons', () => {
  const planets = SOLAR_BODIES.filter((body) => !body.parent && !body.minor);
  assert.deepEqual(planets.map((body) => body.id), ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']);
  const reach = (planet) => Math.max(
    planet.radius * (planet.ring?.outer ?? 1),
    ...SOLAR_BODIES.filter((body) => body.parent === planet.id).map((moon) => moon.a * (1 + (moon.e ?? 0)) + moon.radius),
  );
  let edge = SUN.radius;
  for (const planet of planets) {
    const inner = planet.a * (1 - planet.e) - reach(planet);
    assert.ok(inner > edge, `${planet.id} would touch its inner neighbor`);
    edge = planet.a * (1 + planet.e) + reach(planet);
  }
  assert.ok(REGIONS_3D.asteroidBelt.inner > getBody('mars').a && REGIONS_3D.asteroidBelt.outer < getBody('jupiter').a);
  assert.ok(REGIONS_3D.kuiperBelt.inner > getBody('neptune').a);
  assert.ok(REGIONS_3D.oortCloud.inner > getBody('eris').a);
});

test('every lap progress value is a valid share', () => {
  for (const body of SOLAR_BODIES) {
    for (const days of [0, 1, 999.5, 1e6]) {
      const share = lapProgress(body, days);
      assert.ok(share >= 0 && share < 1, body.id);
    }
  }
});
