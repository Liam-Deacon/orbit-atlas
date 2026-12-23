// The solar system: Sun, planets, moons, dwarf planets, belts and Oort Cloud.
// Motion is simple Kepler ellipses from a fixed, invented start. Not an ephemeris.
// Orbits and spins all use real periods on the same clock.

import * as THREE from 'three';
import { REGIONS_3D, SOLAR_BODIES, SUN } from '../data/bodies.js';
import { TAU, glareFade, orbitPosition, spinAngle, turnBlur } from '../lib/orbits.js';
import { createOrbitPath, createPlanet, createPoints, createRandom, createStar, faceToward } from './factory.js';

const PATH_COLORS = {
  mercury: '#a99c8d', venus: '#e0b978', earth: '#5cc8ff', mars: '#e07a4e', jupiter: '#d9ad7c', saturn: '#e6cd92', uranus: '#8fd6dc', neptune: '#5a93ea',
};

export function createSolarStage(ctx) {
  const group = new THREE.Group();
  const bodies = new Map();
  const origin = new THREE.Vector3();
  const light = { value: origin };
  const moving = [];
  let moonShown = true;

  // Only the asteroids use built-in lighting.
  group.add(new THREE.PointLight('#fff3df', 5, 0, 0), new THREE.AmbientLight('#8fa8d8', 0.5));

  const sun = createStar(ctx, { radius: SUN.radius, hot: '#fff6d8', mid: '#ffb838', cool: '#f0641a', halo: '#ffb45a', scale: 3.4, boost: 1.35 });
  group.add(sun.anchor);
  bodies.set('sun', { id: 'sun', mesh: sun.mesh, position: sun.anchor.position, radius: SUN.radius, focusDistance: 25, azimuth: -60, elevation: 14, labels: 'always' });

  for (const spec of SOLAR_BODIES) {
    const parent = spec.parent ? bodies.get(spec.parent) : null;
    // A locked moon turns about the axis of its orbit, so one face stays inward all the way round.
    const look = spec.locked ? { ...spec, tilt: spec.inclination } : spec;
    const planet = createPlanet(ctx, look, light, spec.id === 'earth' ? 9 : spec.id === 'moon' ? 8 : parent || spec.minor ? 1 : 4);
    group.add(planet.anchor);
    const family = Boolean(parent);
    const path = createOrbitPath(spec, {
      color: PATH_COLORS[spec.id] ?? '#8aa4cc',
      base: spec.id === 'earth' ? 0.3 : family ? 0.2 : spec.minor ? 0.05 : 0.14,
      trail: spec.id === 'earth' ? 0.7 : 0.5,
      width: spec.id === 'earth' ? 0.09 : 0,
    });
    group.add(path.object);
    const body = {
      id: spec.id,
      mesh: planet.mesh, // Points of interest turn with this. See docs/points-and-life.md.
      position: planet.anchor.position,
      radius: spec.radius * Math.max(...(spec.stretch ?? [1])),
      focusDistance: spec.radius * (spec.ring ? 7.6 : 4.9),
      azimuth: spec.ring ? 48 : 62,
      elevation: spec.ring ? 17 : 13,
      light: origin,
      frame: parent,
      parent: spec.parent ?? null,
      labels: family ? 'family' : spec.minor ? 'far' : 'always',
    };
    bodies.set(spec.id, body);
    moving.push({ spec, planet, path, parent, body, local: new THREE.Vector3() });
  }

  const belt = createAsteroidBelt(ctx);
  group.add(belt);
  const kuiper = createKuiperBelt(ctx);
  group.add(kuiper);
  const oort = createOortCloud(ctx);
  group.add(oort);

  const region = (id, distance, elevation, labelPosition, labels) => bodies.set(id, {
    id, position: origin, radius: 0, reach: distance, focusDistance: distance, azimuth: -72, elevation, labelPosition, labels,
  });
  region('asteroid-belt', 92, 30, new THREE.Vector3(-27, 1.6, 27), 'far');
  region('kuiper-belt', 340, 24, new THREE.Vector3(-110, 5, 112), 'far');
  region('oort-cloud', 860, 14, new THREE.Vector3(0, 312, 0), 'far');

  const overview = { id: null, position: origin, radius: SUN.radius, focusDistance: 165, azimuth: -68, elevation: 33 };

  /**
   * Near a world, the scene reads as that world's sky. Planets that pass in front of
   * the Sun there fade into its glare. From farther out it is a model, so they stay.
   */
  function glareFor(body, camera, home) {
    if (!home?.light || body === home) return 1;
    const away = camera.position.distanceTo(home.position) / home.position.length();
    const outside = THREE.MathUtils.smoothstep(away, 1.3, 1.8);
    return Math.max(outside, glareFade(camera.position, body.position, body.radius, SUN.radius));
  }

  /** `rate` is days per second on screen, or 0 while paused. */
  function update({ days, time, focusId, cameraDistance, camera, rate = 0 }) {
    const visiting = bodies.get(focusId);
    const home = visiting?.frame ?? visiting;
    sun.update(time);
    sun.mesh.rotation.y = spinAngle(SUN, days);
    for (const item of moving) {
      const { spec, planet, path, parent, body } = item;
      orbitPosition(spec, days, item.local);
      planet.anchor.position.copy(item.local);
      if (parent) {
        planet.anchor.position.add(parent.position);
        path.object.position.copy(parent.position);
        const near = focusId === spec.parent || focusId === spec.id || (visiting?.parent && visiting.parent === spec.parent);
        path.object.visible = Boolean(near) && (spec.id !== 'moon' || moonShown);
      }
      const turns = rate / (spec.locked ? spec.period : spec.spin);
      if (spec.locked) faceToward(planet, item.local, turns);
      else planet.turn(spinAngle(spec, days), turns);
      body.blurred = turnBlur(turns) > 0; // Pins hide, because no place on it can be followed.
      path.update(days);
      // Moons come after their planet, and fade with it.
      const solid = parent ? parent.solid : camera ? glareFor(body, camera, home) : 1;
      body.solid = solid;
      planet.fade(solid);
      // Only inner planets get lost in the glare. Others were just between us and the view.
      const lost = solid < 0.5;
      body.inGlare = lost && !parent && body.position.length() < home.position.length();
      body.hidden = lost && !body.inGlare;
      if (spec.id === 'earth') planet.material.uniforms.skyShift.value = -(days / 420) % 1;
      if (spec.id === 'moon') {
        planet.anchor.visible &&= moonShown;
        body.hidden ||= !moonShown;
      }
    }
    belt.rotation.y = TAU * (days / 1700);
    kuiper.rotation.y = TAU * (days / 105000);
    // The Oort Cloud only appears once you are far enough out to see its shape.
    const seen = THREE.MathUtils.smoothstep(cameraDistance, 210, 520);
    oort.visible = seen > 0.01;
    for (const part of oort.children) part.material.uniforms.opacity.value = seen * part.userData.opacity;
  }

  return {
    group, bodies, overview, notes: [], maxDistance: 1250, update,
    setMoon(shown) { moonShown = shown; },
  };
}

function createAsteroidBelt(ctx) {
  const random = createRandom(1801);
  const { inner, outer, thickness } = REGIONS_3D.asteroidBelt;
  const rock = new THREE.IcosahedronGeometry(1, 1);
  const p = rock.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 1) {
    v.fromBufferAttribute(p, i);
    // Depends only on position, so shared corners stay joined.
    const dent = 0.82 + 0.3 * Math.abs(Math.sin(v.x * 5.1 + v.y * 3.7) * Math.cos(v.z * 4.3 - v.y * 2.1));
    v.multiplyScalar(dent);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  rock.computeVertexNormals();
  const count = ctx.low ? 420 : 850;
  const mesh = new THREE.InstancedMesh(rock, new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), count);
  const place = new THREE.Object3D();
  const color = new THREE.Color();
  for (let i = 0; i < count; i += 1) {
    const angle = random.next() * TAU;
    const r = (inner + outer) / 2 + random.gauss() * (outer - inner) * 0.36;
    place.position.set(Math.cos(angle) * r, random.gauss() * thickness, Math.sin(angle) * r);
    place.rotation.set(random.next() * TAU, random.next() * TAU, 0);
    const size = 0.05 + 0.17 * random.next() ** 3;
    place.scale.set(size * random.range(0.8, 1.5), size, size * random.range(0.8, 1.2));
    place.updateMatrix();
    mesh.setMatrixAt(i, place.matrix);
    mesh.setColorAt(i, color.set(random.next() > 0.6 ? '#a08a72' : '#77706a').multiplyScalar(random.range(0.7, 1.15)));
  }
  mesh.frustumCulled = false;
  const group = new THREE.Group();
  group.add(mesh, createPoints(ctx, ctx.low ? 500 : 1100, () => {
    const angle = random.next() * TAU;
    const r = (inner + outer) / 2 + random.gauss() * (outer - inner) * 0.4;
    return [Math.cos(angle) * r, random.gauss() * thickness, Math.sin(angle) * r, 0.16, '#b09a80'];
  }, { opacity: 0.55, maxSize: 4 }));
  return group;
}

function createKuiperBelt(ctx) {
  const random = createRandom(1992);
  const { inner, outer, thickness } = REGIONS_3D.kuiperBelt;
  return createPoints(ctx, ctx.low ? 1400 : 3000, () => {
    const angle = random.next() * TAU;
    const r = (inner + outer) / 2 + random.gauss() * (outer - inner) * 0.42;
    const color = random.next() > 0.75 ? '#e0b49a' : '#a9d3ee';
    return [Math.cos(angle) * r, random.gauss() * thickness, Math.sin(angle) * r, random.range(0.35, 1.1), color];
  }, { opacity: 0.62, maxSize: 7 });
}

function createOortCloud(ctx) {
  const random = createRandom(1950);
  const { inner, outer } = REGIONS_3D.oortCloud;
  const group = new THREE.Group();
  const points = createPoints(ctx, ctx.low ? 3200 : 7500, () => {
    const y = random.range(-1, 1);
    const angle = random.next() * TAU;
    const flat = Math.sqrt(1 - y * y);
    const r = random.range(inner, outer);
    return [Math.cos(angle) * flat * r, y * r, Math.sin(angle) * flat * r, random.range(1.2, 3.4), random.next() > 0.5 ? '#8fc6f5' : '#d9ecff'];
  }, { maxSize: 7 });
  points.userData.opacity = 0.62;
  group.add(points);
  return group;
}
