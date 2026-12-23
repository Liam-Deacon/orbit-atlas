// Pin math: positions on the globe, what is hidden, and pins that never overlap.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { createSolarStage } from '../src/scene/solar-stage.js';
import {
  anchorVector, blockedBy, diskRadius, facing, layoutNames, layoutPins, pickPin, projectPoints, surfaceVector, toLocal, transformPoint, turnToward,
} from '../src/lib/globe-points.js';

const near = (actual, expected, slack = 1e-6) => actual.forEach((value, i) => assert.ok(Math.abs(value - expected[i]) <= slack, `${actual} is not ${expected}`));
const size = { width: 1000, height: 800 };

/** A camera looking at a globe that is turned, tilted and moved like the real ones. */
function setup({ spin = 0, tilt = 0, at = [0, 0, 0], radius = 2, eye = [0, 0, 10], stretch = [1, 1, 1] } = {}) {
  const anchor = new THREE.Group();
  const lean = new THREE.Group();
  const mesh = new THREE.Mesh();
  anchor.position.set(...at);
  lean.rotation.x = tilt;
  mesh.rotation.y = spin;
  mesh.scale.set(...stretch).multiplyScalar(radius);
  anchor.add(lean);
  lean.add(mesh);
  anchor.updateMatrixWorld();
  const camera = new THREE.PerspectiveCamera(46, size.width / size.height, 0.1, 1000);
  camera.position.set(at[0] + eye[0], at[1] + eye[1], at[2] + eye[2]);
  camera.lookAt(...at);
  camera.updateMatrixWorld();
  const project = (points, extra = {}) => projectPoints({
    points, ...size, matrix: mesh.matrixWorld.elements, view: camera.matrixWorldInverse.elements, projection: camera.projectionMatrix.elements,
    eye: camera.position.toArray(), ...extra,
  });
  return { mesh, camera, project };
}
const point = (lat, lon, rest = {}) => ({ id: `${lat},${lon}`, anchor: { lat, lon }, ...rest });

test('latitude and longitude match the way three.js wraps a map around a sphere', () => {
  const { position, uv } = new THREE.SphereGeometry(1, 36, 18).attributes;
  for (let i = 0; i < position.count; i += 1) {
    const lat = uv.getY(i) * 180 - 90;
    if (Math.abs(lat) > 85) continue; // Pole corners of the mesh have shifted map coordinates.
    near(surfaceVector(lat, uv.getX(i) * 360 - 180), [position.getX(i), position.getY(i), position.getZ(i)], 1e-5);
  }
  near(surfaceVector(0, 0), [1, 0, 0]);
  near(surfaceVector(90, 0), [0, 1, 0]);
  near(anchorVector({ ring: 2, lon: 0 }), [2, 0, 0]);
  near(anchorVector({ lat: 0, lon: 0, height: 1.2 }), [1.2, 0, 0]);
});

test('toLocal undoes transformPoint for a turned, tilted and stretched globe', () => {
  const { mesh } = setup({ spin: 1.1, tilt: 0.4, at: [30, 2, -7], stretch: [1.6, 0.8, 1] });
  const local = surfaceVector(23, 71);
  near(toLocal(mesh.matrixWorld.elements, transformPoint(mesh.matrixWorld.elements, local)), local);
});

test('a pin lands exactly where three.js would draw that spot', () => {
  const { mesh, camera, project } = setup({ spin: 0.7, tilt: 0.41, at: [40, 3, -12], eye: [3, 2, 9] });
  let compared = 0;
  for (let lat = -80; lat <= 80; lat += 20) {
    for (let lon = -180; lon < 180; lon += 20) {
      const [spot] = project([point(lat, lon)]);
      if (!spot) continue;
      const drawn = new THREE.Vector3(...surfaceVector(lat, lon)).applyMatrix4(mesh.matrixWorld).project(camera);
      near([spot.x, spot.y], [(drawn.x * 0.5 + 0.5) * size.width, (-drawn.y * 0.5 + 0.5) * size.height], 1e-3);
      compared += 1;
    }
  }
  assert.ok(compared > 40);
});

test('the far side is hidden, and spinning brings it into view', () => {
  const front = point(0, -90); // Faces +Z, toward the camera.
  const back = point(0, 90);
  assert.deepEqual(setup().project([front, back]).map(({ id }) => id), [front.id]);
  assert.deepEqual(setup({ spin: Math.PI }).project([front, back]).map(({ id }) => id), [back.id]);
});

test('no visible pin is ever behind the globe, for any turn, tilt or stretch', () => {
  const points = Array.from({ length: 150 }, (_, i) => point(Math.asin(1 - (2 * i + 1) / 150) * 180 / Math.PI, (i * 137.5) % 360 - 180));
  for (const options of [{}, { spin: 2.3, tilt: 0.41 }, { spin: 4, tilt: 1.7, eye: [2, 3, 4] }, { stretch: [1.7, 0.7, 1], spin: 0.8 }]) {
    const { mesh, camera, project } = setup(options);
    const shown = project(points);
    assert.ok(shown.length > 20 && shown.length < 80);
    const ray = new THREE.Raycaster();
    mesh.geometry = new THREE.SphereGeometry(0.995, 64, 48);
    for (const { id } of shown) {
      const world = new THREE.Vector3(...anchorVector(points.find((item) => item.id === id).anchor)).applyMatrix4(mesh.matrixWorld);
      ray.set(camera.position, world.clone().sub(camera.position).normalize());
      ray.far = camera.position.distanceTo(world) - 0.03;
      assert.equal(ray.intersectObject(mesh).length, 0, id);
    }
  }
});

test('a pin on the edge does not flicker', () => {
  const { project } = setup();
  const lons = Array.from({ length: 90 }, (_, i) => -90 + i);
  const edge = lons.map((lon) => point(0, lon)).find((item) => !project([item]).length && project([item], { shown: new Set([item.id]) }).length);
  assert.ok(edge, 'some spot stays visible if it already was, but does not appear anew');
});

test('rings and high pins hide only when the globe covers them', () => {
  const ring = (lon) => ({ id: `ring${lon}`, anchor: { ring: 2, lon } });
  const { project } = setup({ eye: [0, 1, 10] });
  assert.deepEqual(project([ring(-90), ring(90), ring(0)]).map(({ id }) => id), ['ring-90', 'ring0']);
});

test('another world in front hides a pin, and one behind does not', () => {
  const { project } = setup();
  const front = point(0, -90);
  assert.equal(project([front], { occluders: [{ center: [0, 0, 6], radius: 1 }] }).length, 0);
  assert.equal(project([front], { occluders: [{ center: [0, 0, -6], radius: 1 }] }).length, 1);
  assert.equal(project([front], { occluders: [{ center: [4, 0, 6], radius: 1 }] }).length, 1);
  assert.equal(blockedBy([0, 0, 10], [0, 0, 2], [0, 0, 6], 1), true);
});

test('nothing is placed behind the camera', () => {
  const { camera, project } = setup();
  camera.rotation.y = Math.PI;
  camera.updateMatrixWorld();
  assert.equal(project([point(0, -90)], { view: camera.matrixWorldInverse.elements }).length, 0);
});

test('facing and diskRadius describe the globe on screen', () => {
  assert.ok(Math.abs(facing([0, 0, 1], [0, 0, 5]) - 1) < 1e-9);
  assert.ok(facing([0, 0, -1], [0, 0, 5]) < 0);
  const { camera } = setup();
  const radius = diskRadius({ projection: camera.projectionMatrix.elements, height: size.height, radius: 2, distance: 10 });
  const top = new THREE.Vector3(0, 2, 0).project(camera);
  assert.ok(Math.abs(radius - (top.y * size.height) / 2) < 1);
});

const bounds = { left: 0, top: 0, right: 400, bottom: 400 };
const spot = (id, x, y, rest = {}) => ({ id, x, y, priority: 2, facing: 0.5, ...rest });

test('full-size pins never overlap each other, the toolbar or the edges', () => {
  const spots = Array.from({ length: 60 }, (_, i) => spot(`p${i}`, (i * 71) % 420, (i * 113) % 420));
  const blocked = [[0, 0, 160, 50]];
  const placed = layoutPins({ spots, bounds, blocked });
  const full = [...placed.values()].filter((pin) => pin.full);
  assert.ok(full.length > 10);
  for (const [i, a] of full.entries()) {
    assert.ok(a.x >= 22 && a.x <= 378 && a.y >= 22 && a.y <= 378);
    assert.ok(a.x - 22 >= 160 || a.y - 22 >= 50);
    for (const b of full.slice(i + 1)) assert.ok(Math.abs(a.x - b.x) >= 44 || Math.abs(a.y - b.y) >= 44);
  }
});

test('the chosen pin wins a crowded spot, then important ones', () => {
  const spots = [spot('minor', 100, 100, { priority: 3 }), spot('major', 110, 100, { priority: 1 })];
  assert.equal(layoutPins({ spots, bounds }).get('major').full, true);
  assert.equal(layoutPins({ spots, bounds }).get('minor').full, false);
  const chosen = layoutPins({ spots, bounds, pinned: 'minor' });
  assert.equal(chosen.get('minor').full, true);
  assert.equal(chosen.get('major').full, false);
});

test('names stay few, and never cover a pin or another name', () => {
  const placed = layoutPins({ spots: [spot('a', 60, 100), spot('b', 130, 100), spot('c', 60, 200), spot('d', 380, 300), spot('e', 200, 300)].map((s) => ({ ...s, x: Math.min(s.x, 378) })), bounds });
  const widths = new Map([...placed.keys()].map((id) => [id, 90]));
  const names = layoutNames({ placed, widths, bounds, limit: 3 });
  assert.ok(names.size <= 3);
  assert.equal(names.has('a'), false, 'a has a pin on its right and the edge on its left');
  assert.equal(layoutNames({ placed, widths, bounds, limit: 9 }).get('d'), 'left');
  assert.equal(layoutNames({ placed, widths, bounds, limit: 0, wanted: ['e'] }).has('e'), true);
});

test('a tap picks the nearest full pin, and empty space picks nothing', () => {
  const placed = new Map([['a', { x: 100, y: 100, full: true }], ['b', { x: 130, y: 100, full: true }], ['dot', { x: 200, y: 200, full: false }]]);
  assert.equal(pickPin(placed, 112, 100), 'a');
  assert.equal(pickPin(placed, 119, 100), 'b');
  assert.equal(pickPin(placed, 200, 200), null);
  assert.equal(pickPin(placed, 300, 300), null);
});

test('turnToward gives the shortest way round and never looks straight down on a pole', () => {
  const { turn, tilt } = turnToward([0, 0, 5], [1, 0, 0]);
  near([turn, tilt], [90, 0]);
  assert.ok(Math.abs(turnToward(surfaceVector(0, 170), surfaceVector(0, -170)).turn) < 21);
  near([turnToward([0, 0, 5], surfaceVector(90, 0)).tilt], [-55]);
});

test('every solar body hands the pins a mesh that turns with it', () => {
  const ctx = {
    shared: { time: { value: 0 }, pointScale: { value: 1 }, pixelRatio: { value: 1 } }, sprites: { glow: new THREE.Texture(), beams: new THREE.Texture(), puff: new THREE.Texture() }, baker: { request() {} }, low: true,
  };
  const stage = createSolarStage(ctx);
  const update = (days) => {
    stage.update({ days, time: 0, focusId: 'earth', cameraDistance: 50 });
    stage.group.updateMatrixWorld();
  };
  update(0);
  for (const body of stage.bodies.values()) {
    if (!body.radius) continue; // Belts and the Oort Cloud have no surface.
    assert.ok(body.mesh?.isMesh, body.id);
    near(new THREE.Vector3().setFromMatrixPosition(body.mesh.matrixWorld).toArray(), body.position.toArray(), 1e-6);
  }
  const { mesh, position } = stage.bodies.get('earth');
  const offset = () => new THREE.Vector3(...transformPoint(mesh.matrixWorld.elements, surfaceVector(0, 0))).sub(position);
  const before = offset();
  update(8.5);
  assert.ok(before.angleTo(offset()) > 1, 'the pin turns with Earth');
  assert.ok(Math.abs(offset().length() - stage.bodies.get('earth').radius) < 1e-6);
});
