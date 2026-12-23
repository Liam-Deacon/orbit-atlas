// Runs the real solar stage without a GPU, then measures what it would draw.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { SOLAR_BODIES, SUN, getBody } from '../src/data/bodies.js';
import { solarEntries } from '../src/data/solar.js';
import { EARTH_YEAR_DAYS, SPEEDS, TAU, glareFade, orbitPosition, rideStats, spinAngle, turnBlur, viewOffset, wrapAngle } from '../src/lib/orbits.js';
import { SHOTS, SpaceEngine } from '../src/scene/engine.js';
import { LabelLayer } from '../src/scene/labels.js';
import { createSolarStage } from '../src/scene/solar-stage.js';

const near = (actual, expected, tolerance, message = '') => assert.ok(Math.abs(actual - expected) <= tolerance, `${message} ${actual} is not close to ${expected}`);
const DEGREES = 360 / TAU;
const ORIGIN = new Vector3();

const stage = createSolarStage({
  shared: { time: { value: 0 }, pointScale: { value: 900 }, pixelRatio: { value: 1 } },
  sprites: { glow: null, beams: null, puff: null },
  baker: { request() {} },
  low: true,
});

/** The drawn globe: the lit sphere inside the world's tilted group. */
const globes = new Map(SOLAR_BODIES.map((spec) => {
  const anchor = stage.group.children.find((node) => node.position === stage.bodies.get(spec.id).position);
  return [spec.id, anchor.children[0].children[0]];
}));

function draw(days, extra = {}) {
  stage.update({ days, time: 0, focusId: 'earth', cameraDistance: 40, ...extra });
}

function facing(id, days, extra) {
  draw(days, extra);
  const globe = globes.get(id);
  globe.updateWorldMatrix(true, false);
  return globe.getWorldQuaternion(new Quaternion());
}

/** Signed turning between two moments: a vector along the real spin axis, in turns. */
function turning(id, from, to) {
  const change = facing(id, from).invert().premultiply(facing(id, to));
  if (change.w < 0) change.set(-change.x, -change.y, -change.z, -change.w);
  const axis = new Vector3(change.x, change.y, change.z);
  const turns = (2 * Math.atan2(axis.length(), change.w)) / TAU;
  return axis.normalize().multiplyScalar(turns);
}

test('every planet turns in its real sidereal time, about the right axis, in the right direction', () => {
  // Hours per turn, and the angle from north of the axis it turns anticlockwise about.
  const measured = {
    mercury: [1407.6, 0], venus: [5832.5, 177], earth: [23.9345, 23.4], mars: [24.6229, 25.2], jupiter: [9.925, 3.1],
    saturn: [10.656, 26.7], uranus: [17.24, 97.8], neptune: [16.11, 28.3], pluto: [153.29, 123], ceres: [9.074, 4], haumea: [3.9155, 20],
  };
  for (const [id, [hours, obliquity]] of Object.entries(measured)) {
    for (const start of [0, 1234.5]) {
      const eighth = turning(id, start, start + hours / 24 / 8);
      near(eighth.length(), 1 / 8, 0.0005, id);
      near(eighth.angleTo(new Vector3(0, 1, 0)) * DEGREES, obliquity, 0.1, id);
    }
  }
  // Venus, Uranus and Pluto spin backward. Nothing else among the planets does.
  const backward = Object.keys(measured).filter((id) => turning(id, 0, measured[id][0] / 192).y < 0);
  assert.deepEqual(backward, ['venus', 'uranus', 'pluto']);
  assert.throws(() => spinAngle({ spin: 0 }, 1), RangeError);
  assert.throws(() => spinAngle({}, 1), RangeError);
});

test('spins match the day lengths given on the pages', () => {
  let checked = 0;
  for (const entry of solarEntries) {
    const spin = getBody(entry.id)?.spin;
    const fact = entry.facts.map(([label, value]) => (/^(Day|One turn)$/.test(label) ? value.match(/([\d.]+) (hours|Earth days)/) : null)).find(Boolean);
    if (!spin || !fact) continue;
    const digits = fact[1].split('.')[1]?.length ?? 0;
    const drawn = Math.abs(spin) * (fact[2] === 'hours' ? 24 : 1);
    near(drawn, Number(fact[1]), 0.51 / 10 ** digits, entry.id);
    checked += 1;
  }
  assert.ok(checked >= 8);
});

test('the ride counts exactly the days that Earth is seen to turn', () => {
  // Longitude under the Sun, read from the drawn globe. It moves west once a day.
  const noon = (days) => {
    const back = facing('earth', days).invert();
    const sunward = stage.bodies.get('earth').position.clone().negate().applyQuaternion(back);
    return Math.atan2(-sunward.z, sunward.x);
  };
  const boarded = 40.25;
  const step = 0.05;
  let turns = 0;
  let last = noon(boarded);
  for (let i = 1; i <= Math.round(EARTH_YEAR_DAYS / step); i += 1) {
    const now = noon(boarded + i * step);
    turns += -wrapAngle(now - last) / TAU;
    last = now;
    // Real solar days drift from clock days by a few minutes through the year.
    near(turns, i * step, 0.025);
    if (i % 20 === 10) assert.equal(rideStats(boarded + i * step, boarded).dayOfYear, Math.floor(turns) + 1);
  }
  near(turns, 365.25, 0.03);
});

test('moons keep one face inward and take their real time to go around', () => {
  const real = { moon: 27.3217, io: 1.769, europa: 3.551, ganymede: 7.155, callisto: 16.69, enceladus: 1.37, titan: 15.945, triton: 5.877 };
  assert.deepEqual(SOLAR_BODIES.filter((body) => body.locked).map((body) => body.id).sort(), Object.keys(real).sort());
  for (const [id, period] of Object.entries(real)) {
    const parent = stage.bodies.get(getBody(id).parent);
    const start = (draw(0), stage.bodies.get(id).position.clone().sub(parent.position));
    for (let i = 0; i <= 24; i += 1) {
      const front = new Vector3(1, 0, 0).applyQuaternion(facing(id, (i / 24) * period));
      const inward = parent.position.clone().sub(stage.bodies.get(id).position).normalize();
      assert.ok(front.dot(inward) > 0.99999, `${id} should face its planet`);
    }
    near(stage.bodies.get(id).position.clone().sub(parent.position).distanceTo(start), 0, 1e-6, id);
  }
  assert.ok(turning('triton', 0, 0.5).y < 0, 'Triton turns the way it travels');
});

test('Moon phases repeat every 29.5 days, not every 27.3', () => {
  const phase = (days) => {
    draw(days);
    const earth = stage.bodies.get('earth').position;
    const moon = stage.bodies.get('moon').position.clone().sub(earth);
    return Math.atan2(-moon.z, moon.x) - Math.atan2(earth.z, -earth.x);
  };
  let angle = 0;
  let last = phase(0);
  let days = 0;
  while (angle < TAU * 12) {
    days += 0.25;
    const now = phase(days);
    angle += wrapAngle(now - last);
    last = now;
  }
  near(days / 12, 29.53, 0.1);
});

test('slow, fast and paused all show the same world at the same moment', () => {
  const clock = (daysPerSecond, { paused = false, frames }) => {
    const engine = {
      last: 0, frames: 0, paused, days: 0, speed: daysPerSecond, calm: true, shared: { time: { value: 0 } }, stage, stageName: 'solar',
      camera: { position: new Vector3(40, 8, 0) }, focus: stage.bodies.get('earth'), baker: { queue: [] }, sky: { position: new Vector3() },
      insets: {}, size: {}, renderer: { render() {} }, labels: { update() {} }, follow() {}, applyShift() {}, watchSpeed() {},
      updateStage: SpaceEngine.prototype.updateStage,
    };
    for (let i = 0; i <= frames; i += 1) SpaceEngine.prototype.frame.call(engine, 1000 + i * (1000 / 60));
    return { days: engine.days, earth: globes.get('earth').getWorldQuaternion(new Quaternion()), smear: globes.get('earth').material.uniforms.smear.value };
  };
  const target = 5;
  const expected = facing('earth', target);
  for (const speed of SPEEDS) {
    for (const daysPerSecond of [speed.daysPerSecond, speed.closeUp]) {
      const shown = clock(daysPerSecond, { frames: Math.round((target / daysPerSecond) * 60) });
      near(shown.days, target, 1e-6, speed.id);
      globes.get('earth').updateWorldMatrix(true, false);
      near(globes.get('earth').getWorldQuaternion(new Quaternion()).angleTo(expected), 0, 1e-4, speed.id);
      assert.equal(shown.smear, turnBlur(daysPerSecond / getBody('earth').spin));
    }
  }
  const still = clock(10, { paused: true, frames: 120 });
  assert.equal(still.days, 0);
  assert.equal(still.smear, 0, 'a paused globe is always sharp');
});

test('a spin is either easy to follow or an even blur, never a false slow turn', () => {
  for (const spec of SOLAR_BODIES) {
    for (const speed of SPEEDS) {
      for (const rate of [speed.daysPerSecond, speed.closeUp]) {
        draw(3, { rate });
        const globe = globes.get(spec.id);
        const smear = globe.material.uniforms.smear.value;
        const perFrame = rate / Math.abs(spec.spin ?? spec.period) / 30;
        assert.ok(smear === 1 || perFrame < 0.1, `${spec.id} at ${speed.id} could look like it turns the wrong way`);
        assert.equal(stage.bodies.get(spec.id).blurred, smear > 0, `${spec.id} at ${speed.id}: pins are told when they cannot be followed`);
        if (spec.stretch && smear === 1) near(globe.scale.x, globe.scale.z, 1e-9, spec.id);
      }
    }
  }
  // The usual ride shows two seconds per day, and the usual close-up twelve, both sharp.
  const [, normal] = SPEEDS;
  assert.equal(turnBlur(normal.daysPerSecond / getBody('earth').spin), 0);
  assert.equal(turnBlur(normal.closeUp / getBody('jupiter').spin), 0);
  draw(3);
  const [wide, , deep] = getBody('haumea').stretch;
  near(globes.get('haumea').scale.x / globes.get('haumea').scale.z, wide / deep, 1e-9);
});

test('no planet crosses the drawn Sun from the ride, so no pass looks like a long eclipse', () => {
  const sizes = Object.entries({ ...SHOTS.ride, heroWide: SHOTS.hero.wide, heroTall: SHOTS.hero.tall });
  for (const [name, shot] of sizes) {
    const passes = { mercury: 0, venus: 0 };
    const solidDays = { mercury: 0, venus: 0 };
    const total = 1200;
    for (let days = 0; days < total; days += 0.25) {
      const earth = new Vector3().copy(orbitPosition(getBody('earth'), days));
      const camera = { position: new Vector3().copy(viewOffset(earth, ORIGIN, shot.azimuth, shot.elevation, shot.distance)).add(earth) };
      draw(days, { camera });
      for (const spec of SOLAR_BODIES.filter((body) => body.id !== 'earth')) {
        const body = stage.bodies.get(spec.id);
        const toBody = body.position.clone().sub(camera.position);
        const toSun = camera.position.clone().negate();
        const crossing = toBody.length() < toSun.length()
          && toBody.angleTo(toSun) < Math.asin(body.radius / toBody.length()) + Math.asin(SUN.radius / toSun.length());
        if (crossing) {
          assert.equal(body.solid, 0, `${spec.id} is drawn across the Sun on day ${days} (${name})`);
          assert.equal(body.inGlare, true, spec.id);
          if (spec.id in passes) passes[spec.id] += 0.25;
        }
        if (spec.id in solidDays && body.solid === 1) solidDays[spec.id] += 0.25;
      }
    }
    // Without this, the enlarged discs really would overlap for weeks.
    assert.ok(passes.venus > 30, name);
    assert.ok(passes.mercury > 30, name);
    assert.ok(solidDays.venus > total * 0.8, `Venus stays in view for most of the ride (${name})`);
    assert.ok(solidDays.mercury > total * 0.6, `Mercury stays in view for most of the ride (${name})`);
  }
});

test('seen from outside, planets may pass in front of the Sun', () => {
  const venus = stage.bodies.get('venus');
  draw(0);
  const camera = { position: venus.position.clone().setLength(165) };
  draw(0, { camera, focusId: null });
  assert.equal(venus.solid, 1);
  draw(0, { camera, focusId: 'earth' });
  assert.equal(venus.solid, 1, 'zoomed far out from Earth, this is a model again');
  assert.equal(glareFade({ x: 30, y: 0, z: 0 }, { x: -15, y: 0, z: 0 }, 1.5, 5), 1, 'behind the Sun is not in front of it');
});

test('a planet lost in the glare says so, and does not catch taps on the Sun', () => {
  const node = () => ({ style: {}, classList: { toggle() {} }, offsetWidth: 90, textContent: '' });
  const layer = new LabelLayer(null, { nameOf: (id) => id });
  const sun = { id: 'sun', position: new Vector3(), radius: 5, labels: 'always' };
  const venus = { id: 'venus', position: new Vector3(0, 0, 15), radius: 1.5, labels: 'always', inGlare: true };
  layer.items = [sun, venus].map((body) => ({ body, note: null, node: node(), width: 50, shown: false }));
  const camera = new PerspectiveCamera(46, 900 / 700, 0.1, 500);
  camera.position.set(0, 0, 40); // Straight ahead, so both land in the middle of the screen.
  camera.updateMatrixWorld();
  const update = () => layer.update({ camera, width: 900, height: 700, focus: null, wide: false, top: 0, bottom: 0, right: 0 });
  update();
  assert.equal(layer.items[1].node.textContent, 'venus, in the Sun’s glare');
  assert.equal(layer.pick(450, 350), 'sun');
  venus.inGlare = false;
  update();
  assert.equal(layer.items[1].node.textContent, 'venus');
  assert.equal(layer.pick(450, 350), 'venus');
});
