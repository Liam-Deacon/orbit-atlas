// Builds the three time-lapse stages without a browser and steps through them.
// This checks the scene logic. It cannot compile shaders, which needs WebGL.

import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import * as THREE from 'three';
import { TIME_LAPSES } from '../src/data/timelapse.js';
import { lastMoment, segmentAt } from '../src/lib/timelapse.js';
import { EARTH_POSES, EARTH_SKINS } from '../src/scene/timelapse/earth.js';
import { MOON_POSES, MOON_SKINS } from '../src/scene/timelapse/moon.js';
import { SOLAR_POSES } from '../src/scene/timelapse/solar.js';
import { TIMELAPSE_BUILDERS } from '../src/scene/timelapse/index.js';
import { TIMELAPSE_SURFACES } from '../src/scene/timelapse/surfaces.js';

const POSES = { lapseSolar: SOLAR_POSES, lapseEarth: EARTH_POSES, lapseMoon: MOON_POSES };

function build(name, { low = false, mapsLoad = true } = {}) {
  const log = { surfaces: [], maps: [] };
  const painted = () => new THREE.Texture({ width: 1024, height: 512 });
  const sprite = painted();
  const ctx = {
    low,
    shared: { time: { value: 0 }, pointScale: { value: 900 }, pixelRatio: { value: 1 } },
    sprites: new Proxy({}, { get: () => sprite }),
    baker: { request(spec, done) { log.surfaces.push(spec); done(painted()); } },
    loadMap(ma, done) { log.maps.push(ma); done(mapsLoad ? painted() : null); },
  };
  return { stage: TIMELAPSE_BUILDERS[name](ctx), log };
}

const camera = new THREE.PerspectiveCamera();
const frame = (stage, time, dt = 1 / 60) => stage.update({ dt, time, days: 0, camera, cameraDistance: 40, focusId: null });

function assertFinite(stage, where) {
  stage.group.updateMatrixWorld(true);
  stage.group.traverse((node) => {
    assert.ok(node.matrixWorld.elements.every(Number.isFinite), `${where}: ${node.type} is misplaced`);
    for (const [key, { value }] of Object.entries(node.material?.uniforms ?? {})) {
      const numbers = typeof value === 'number' ? [value] : value?.isColor || value?.isVector2 || value?.isVector3 || value?.isVector4 ? value.toArray() : [];
      assert.ok(numbers.every(Number.isFinite), `${where}: uniform ${key}`);
    }
    if (node.material?.opacity !== undefined) assert.ok(Number.isFinite(node.material.opacity), `${where}: opacity`);
  });
}

test('every stage has one complete pose, and every competing idea has its own', () => {
  for (const lapse of TIME_LAPSES) {
    const poses = POSES[lapse.stage];
    assert.equal(poses.length, lapse.stages.length, lapse.id);
    const keys = Object.keys(poses[0].pose).sort();
    poses.forEach(({ pose, variants }, i) => {
      const name = `${lapse.id}/${lapse.stages[i].id}`;
      for (const shape of [pose, ...Object.values(variants)]) {
        assert.deepEqual(Object.keys(shape).sort(), keys, name);
        assert.ok(Object.values(shape).flat().every(Number.isFinite), name);
      }
      assert.deepEqual(Object.keys(variants), (lapse.stages[i].variants ?? []).map((item) => item.id), name);
      // The first idea is the one shown before anybody chooses.
      if (lapse.stages[i].variants) assert.deepEqual(Object.values(variants)[0], pose, name);
    });
  }
});

test('stages can be scrubbed from end to end, forward and back', () => {
  for (const lapse of TIME_LAPSES) {
    for (const low of [false, true]) {
      const { stage } = build(lapse.stage, { low });
      assert.equal(stage.overview.hidden, true, 'a time-lapse has nowhere to tap to');
      let time = 0;
      const visit = (moment) => {
        stage.setMoment({ segment: segmentAt(lapse, moment), choices: {}, instant: false });
        frame(stage, time += 1 / 60);
        assertFinite(stage, `${lapse.id} at ${moment.toFixed(2)}`);
        const { focusDistance } = stage.overview;
        assert.ok(focusDistance > 5 && focusDistance < stage.maxDistance, `${lapse.id} camera at ${moment.toFixed(2)}`);
      };
      const end = lastMoment(lapse);
      for (let m = 0; m <= end; m += low ? 0.5 : 0.1) visit(m);
      for (let m = end; m >= 0; m -= 0.5) visit(m);
    }
  }
});

test('the scene really changes from each stage to the next', () => {
  for (const lapse of TIME_LAPSES) {
    const poses = POSES[lapse.stage];
    for (let i = 1; i < poses.length; i += 1) assert.notDeepEqual(poses[i].pose, poses[i - 1].pose, `${lapse.id} ${i}`);
  }
});

test('competing ideas change the picture gradually, or at once in calm motion', () => {
  const lapse = TIME_LAPSES.find((item) => item.id === 'moon');
  const { stage } = build(lapse.stage);
  const segment = segmentAt(lapse, 1);
  const show = (id, instant) => stage.setMoment({ segment, choices: { 1: id }, instant });
  show('disk', true);
  frame(stage, 0);
  const before = stage.overview.focusDistance;
  show('synestia', false);
  frame(stage, 0.016, 0.1);
  const during = stage.overview.focusDistance;
  for (let i = 0; i < 100; i += 1) frame(stage, 0.02, 0.05);
  const after = stage.overview.focusDistance;
  assert.ok(before < during && during < after);
  show('disk', true);
  frame(stage, 0.02);
  assert.equal(stage.overview.focusDistance, before);
});

test('surfaces and maps all exist, and a missing map is admitted on screen', async () => {
  const painter = await readFile(new URL('../src/scene/surfaces.js', import.meta.url), 'utf8');
  const shared = [...painter.matchAll(/^ {2}(\w+): \/\* glsl \*\//gm)].map((match) => match[1]);
  const kinds = new Set([...shared, ...Object.keys(TIMELAPSE_SURFACES)]);
  assert.match(painter, /\.\.\.TIMELAPSE_SURFACES/);
  for (const lapse of TIME_LAPSES) {
    const { log } = build(lapse.stage);
    for (const { kind } of log.surfaces) assert.ok(kinds.has(kind), `${lapse.id}: ${kind}`);
    for (const ma of log.maps) await access(new URL(`../public/earth-maps/${String(ma).padStart(3, '0')}.webp`, import.meta.url));
  }
  assert.ok(MOON_POSES.every(({ pose }) => pose.moonSkin < MOON_SKINS.length));
  assert.ok(EARTH_POSES.every(({ pose }) => pose.skin >= 0 && pose.skin < EARTH_SKINS.length));

  const lapse = TIME_LAPSES.find((item) => item.id === 'earth');
  const note = (options) => {
    const { stage } = build(lapse.stage, options);
    stage.setMoment({ segment: segmentAt(lapse, 10), choices: {}, instant: true });
    frame(stage, 1);
    return stage.notes[0].text;
  };
  assert.equal(note(), 'Published map: 200 million years ago');
  assert.equal(note({ mapsLoad: false }), 'The map for this time did not load');
});

test('the published map on screen matches the date in the words', () => {
  const lapse = TIME_LAPSES.find((item) => item.id === 'earth');
  lapse.stages.forEach((item, i) => {
    assert.equal(EARTH_SKINS[EARTH_POSES[i].pose.skin].map, item.map, item.id);
  });
});

test('the globe takes pins only while it wears a map of today', () => {
  const lapse = TIME_LAPSES.find((item) => item.id === 'earth');
  const modern = (skin) => EARTH_SKINS[skin].map === 0 || EARTH_SKINS[skin].surface?.kind === 'earth';
  const { stage } = build(lapse.stage);
  const meshAt = (scene, moment) => {
    scene.setMoment({ segment: segmentAt(lapse, moment), choices: {}, instant: true });
    frame(scene, 1);
    return scene.overview.mesh;
  };
  lapse.stages.forEach((item, i) => {
    assert.equal(Boolean(meshAt(stage, i)), item.globe === 'modern', `${item.id}: words and scene agree`);
    assert.equal(modern(EARTH_POSES[i].pose.skin), item.globe === 'modern', item.id);
  });
  assert.deepEqual(lapse.stages.filter((item) => item.globe === 'modern').map((item) => item.id), ['ice-age', 'today']);

  // In between, an older map must have faded away completely before the first pin.
  const iceAge = lapse.stages.findIndex((item) => item.id === 'ice-age');
  for (let m = 0; m < iceAge; m += 0.05) assert.equal(meshAt(stage, m), null, m.toFixed(2));
  for (let m = iceAge; m <= lastMoment(lapse); m += 0.05) assert.ok(meshAt(stage, m)?.isMesh, m.toFixed(2));

  // The pins expect a unit sphere, scaled by the radius that the body reports.
  const { mesh, radius, world } = stage.overview;
  stage.group.updateMatrixWorld(true);
  assert.equal(world, 'earth');
  assert.ok(Math.abs(new THREE.Vector3(1, 0, 0).applyMatrix4(mesh.matrixWorld).length() - radius) < 1e-9);

  const broken = build(lapse.stage, { mapsLoad: false }).stage;
  assert.equal(meshAt(broken, iceAge), null, 'no pins on a map that did not load');
  assert.ok(meshAt(broken, lastMoment(lapse)), 'the painted globe of today still has them');
});

test('new shaders declare what they use and are given every value', () => {
  const reserved = new Set(['active', 'cast', 'common', 'filter', 'goto', 'half', 'input', 'output', 'partition', 'patch', 'sample', 'smooth', 'flat', 'using', 'volatile', 'shared', 'resource', 'noise1', 'template', 'this', 'union']);
  for (const lapse of TIME_LAPSES) {
    const seen = new Set();
    build(lapse.stage).stage.group.traverse(({ material }) => {
      if (!material?.isShaderMaterial || seen.has(material.fragmentShader)) return;
      seen.add(material.fragmentShader);
      const { vertexShader, fragmentShader, uniforms, defines = {} } = material;
      const varyings = [...vertexShader.matchAll(/varying\s+\w+\s+(\w+)/g)].map((match) => match[1]);
      for (const source of [vertexShader, fragmentShader]) {
        const count = (character) => source.split(character).length;
        assert.equal(count('{'), count('}'));
        assert.equal(count('('), count(')'));
        assert.equal(source.match(/#ifdef/g)?.length, source.match(/#endif/g)?.length);
        const used = source.replace(/#ifdef (\w+)([\s\S]*?)(?:#else([\s\S]*?))?#endif/g, (_, name, yes, no = '') => (name in defines ? yes : no));
        for (const [, name] of used.matchAll(/uniform\s+\w+\s+(\w+)/g)) assert.ok(uniforms[name], `${lapse.id}: ${name} has no value`);
        for (const [, name] of source.matchAll(/\b(?:float|vec[234]|int)\s+(\w+)/g)) assert.ok(!reserved.has(name), `${name} is a reserved word`);
      }
      for (const [, name] of fragmentShader.matchAll(/varying\s+\w+\s+(\w+)/g)) assert.ok(varyings.includes(name), `${lapse.id}: ${name}`);
    });
    assert.ok(seen.size > 0);
  }
});

test('time-lapse code adds no loop or timer of its own', async () => {
  for (const file of ['src/ui/timelapse.js', 'src/ui/timelapse-card.js', 'src/lib/timelapse-player.js', 'src/scene/timelapse/earth.js', 'src/scene/timelapse/moon.js', 'src/scene/timelapse/solar.js']) {
    assert.doesNotMatch(await readFile(new URL(`../${file}`, import.meta.url), 'utf8'), /requestAnimationFrame|setInterval|setTimeout/, file);
  }
});
