// How the Solar System formed: cloud, disc, clumps, giants, crashes, today.
// Everything is schematic. Radii keep the order from the Sun and nothing else.

import * as THREE from 'three';
import { getBody } from '../../data/bodies.js';
import { createPoser, poseLine } from '../../lib/timelapse.js';
import { TAU } from '../../lib/orbits.js';
import { createGlow, createPlanet, createPoints, createRandom, createStar, sphereFor } from '../factory.js';
import { createRing, fade, lapseBody, rgb, rockMesh, setNote, softPulse } from './common.js';
import { discMaterial } from './materials.js';

const HEART = 'lapse-solar';
const ROCKY = [
  { id: 'mercury', name: 'Mercury', a: 5, radius: 0.36, speed: 0.36, start: 0.6, color: '#a99c8d' },
  { id: 'venus', name: 'Venus', a: 7.5, radius: 0.66, speed: 0.25, start: 2.7, color: '#e0b978' },
  { id: 'earth', name: 'Earth', a: 10.5, radius: 0.7, speed: 0.18, start: 5.2, color: '#5cc8ff' },
  { id: 'mars', name: 'Mars', a: 13.5, radius: 0.48, speed: 0.14, start: 4.0, color: '#e07a4e' },
];
// `band` is a loose range of starting and turning points, for the "may have moved" stage.
const GIANTS = [
  { id: 'jupiter', name: 'Jupiter', radius: 2, speed: 0.075, start: 5.6, color: '#d9ad7c', band: [14.8, 23.5] },
  { id: 'saturn', name: 'Saturn', radius: 1.65, speed: 0.055, start: 3.9, color: '#e6cd92', band: [18, 28] },
  { id: 'uranus', name: 'Uranus', radius: 1.1, speed: 0.042, start: 4.7, color: '#8fd6dc', band: [27, 34] },
  { id: 'neptune', name: 'Neptune', radius: 1.05, speed: 0.034, start: 0.3, color: '#5a93ea', band: [30.5, 40] },
];
// Extra young worlds that did not survive. Their number and paths are invented.
const EMBRYOS = [[6.1, 0.24, 4.4], [8.6, 0.3, 0.9], [9.3, 0.21, 3.3], [11.7, 0.27, 1.8], [12.4, 0.2, 5.9], [14.4, 0.23, 2.6]];
const MOLTEN = { kind: 'lava', colors: ['#4a3530', '#8a5f4c', '#ff7a26'], seed: 3 };
const BELT = 16.6;
export const FROST_LINE = 17.5;

const YOUNG = { hot: rgb('#ffe3b0'), mid: rgb('#ff8a3a'), cool: rgb('#b8360f'), halo: rgb('#ff8a4a') };
const GROWN = { hot: rgb('#fff6d8'), mid: rgb('#ffb838'), cool: rgb('#f0641a'), halo: rgb('#ffb45a') };

const BASE = {
  distance: 80, ...YOUNG, sun: 2.3, shine: 1, haze: 0, hazeSize: 40, collapse: 1, gas: 1, grain: 1, gaps: 0,
  inner: 0, belt: 0, outer: 0, embryos: 0, crash: 0, rocky: 0, settled: 0, rings: 0, frost: 0, bands: 0, paths: 0, kuiper: 0,
  jupiter: 0, saturn: 0, uranus: 0, neptune: 0, jupiterAt: 22.5, saturnAt: 26.5, uranusAt: 29.6, neptuneAt: 32.8,
};
const ALL_GIANTS = { jupiter: 1, saturn: 1, uranus: 1, neptune: 1 };

export const SOLAR_POSES = poseLine(BASE, [
  { distance: 92, sun: 0.02, shine: 0.25, haze: 0.62, hazeSize: 58, collapse: 0, gas: 1 },
  { distance: 80, sun: 2.1, shine: 1.15, haze: 0.1, hazeSize: 44, grain: 0.95 },
  { distance: 56, sun: 2.3, grain: 0.85, gas: 0.86, inner: 1, belt: 1, outer: 1, frost: 0.6 },
  { distance: 82, grain: 0.85, gas: 0.72, gaps: 0.9, inner: 0.9, belt: 0.9, outer: 0.7, ...ALL_GIANTS, uranus: 0.85, neptune: 0.85, paths: 0.3 },
  {
    distance: 90, gas: 0.1, gaps: 0.9, inner: 0.7, belt: 0.7, outer: 0.8, ...ALL_GIANTS, paths: 0.4, bands: 1, kuiper: 0.4,
    jupiterAt: 21.2, saturnAt: 27, uranusAt: 33, neptuneAt: 38.6,
    variants: {
      spread: {},
      tack: { gas: 0.45, jupiterAt: 15.4, saturnAt: 18.9, uranusAt: 28.6, neptuneAt: 32.4 },
      stay: { jupiterAt: 21.8, saturnAt: 26.7, uranusAt: 30.8, neptuneAt: 35.4 },
    },
  },
  { distance: 41, gas: 0, inner: 0.55, belt: 0.8, outer: 0.2, embryos: 1, crash: 1, rocky: 0.82, ...ALL_GIANTS, paths: 0.35, kuiper: 0.6, jupiterAt: 21, saturnAt: 27, uranusAt: 33, neptuneAt: 39 },
  { distance: 98, ...GROWN, sun: 2.6, gas: 0, belt: 1, rocky: 1, settled: 1, ...ALL_GIANTS, rings: 1, paths: 0.55, kuiper: 1, jupiterAt: 21, saturnAt: 27, uranusAt: 33, neptuneAt: 39 },
]);

export function createSolarLapse(ctx) {
  const group = new THREE.Group();
  const origin = new THREE.Vector3();
  const light = { value: origin };
  // Only the lumps of rock use built-in lighting.
  group.add(new THREE.PointLight('#fff0dc', 5, 0, 0), new THREE.AmbientLight('#8fa8d8', 0.55));

  const star = createStar(ctx, { radius: 1, hot: '#fff6d8', mid: '#ffb838', cool: '#f0641a', halo: '#ffb45a', scale: 3, boost: 1.3 });
  star.mesh.geometry = sphereFor(2.4);
  group.add(star.anchor);

  const disc = createDisc(ctx);
  const haze = createHaze(ctx);
  group.add(disc, haze.group);

  const lumps = createLumps(ctx);
  group.add(lumps.mesh);
  const crashes = createCrashes(ctx);
  group.add(crashes.group);

  const frost = createRing('#9fdcff', { dashed: true });
  frost.scale.setScalar(FROST_LINE);
  group.add(frost);

  const rocky = ROCKY.map((spec) => {
    const { surface, bump = 0.03 } = getBody(spec.id);
    const planet = createPlanet(ctx, { radius: spec.radius, bump, surface: MOLTEN, morph: surface }, light, 4);
    const path = createRing(spec.color);
    path.scale.setScalar(spec.a);
    group.add(planet.anchor, path);
    return { ...spec, ...planet, path };
  });

  const embryos = EMBRYOS.map(([a, radius, start]) => {
    const world = createPlanet(ctx, { radius, bump: 0.03, surface: MOLTEN }, light, 4);
    world.material.uniforms.glow.value = 1;
    group.add(world.anchor);
    return { a, radius, start, ...world };
  });

  const giants = GIANTS.map((spec) => {
    const { surface, tilt, ring } = getBody(spec.id);
    const planet = createPlanet(ctx, { radius: spec.radius, tilt, surface, ring }, light, 5);
    const path = createRing(spec.color);
    const band = new THREE.Mesh(
      new THREE.RingGeometry(spec.band[0], spec.band[1], 96, 1),
      new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
    );
    band.rotation.x = -Math.PI / 2;
    group.add(planet.anchor, path, band);
    // Saturn's rings may be young, so they only appear in today's picture.
    const rings = ring ? planet.tilt.children.find((child) => child !== planet.mesh) : null;
    return { ...spec, ...planet, path, band, rings, span: ring && [ring.inner * spec.radius, ring.outer * spec.radius] };
  });

  const random = createRandom(1992);
  const kuiper = createPoints(ctx, ctx.low ? 900 : 2000, () => {
    const angle = random.next() * TAU;
    const r = 46 + random.gauss() * 5.5;
    return [Math.cos(angle) * r, random.gauss() * 2.6, Math.sin(angle) * r, random.range(0.12, 0.42), random.next() > 0.75 ? '#e0b49a' : '#a9d3ee'];
  }, { opacity: 0, maxSize: 6 });
  group.add(kuiper);

  const body = lapseBody(HEART, { elevation: 31, radius: 2.4, distance: SOLAR_POSES[0].pose.distance });
  const note = (position) => ({ text: '', position, near: HEART, hidden: true });
  const sunNote = note(new THREE.Vector3(0, -2.6, 0));
  const frostNote = note(new THREE.Vector3(-FROST_LINE * 0.75, 0, FROST_LINE * 0.66));
  const beltNote = note(new THREE.Vector3(-BELT * 0.72, 0, BELT * 0.7));
  const farNote = note(new THREE.Vector3(-34, 0, 32));
  for (const planet of [...rocky, ...giants]) planet.note = note(planet.anchor.position);

  const poser = createPoser(SOLAR_POSES);
  let clock = null;

  function describe(stage) {
    setNote(sunNote, stage === 6 ? 'Sun' : 'Young Sun', stage > 0);
    setNote(frostNote, 'Frost line, roughly placed', stage === 2);
    setNote(beltNote, 'Asteroid belt', stage === 6);
    setNote(farNote, stage === 4 ? 'Shaded: a loose range of ideas' : 'Kuiper Belt', stage === 4 || stage === 6);
    for (const giant of giants) setNote(giant.note, stage === 3 ? `Young ${giant.name}` : giant.name, stage === 3 || stage === 4 || stage === 6);
    for (const planet of rocky) setNote(planet.note, stage === 5 ? `Young ${planet.name}` : planet.name, stage >= 5);
  }

  return {
    group, bodies: new Map([[HEART, body]]), overview: body, maxDistance: 230,
    notes: [sunNote, frostNote, beltNote, farNote, ...rocky.map((p) => p.note), ...giants.map((p) => p.note)],
    setMoment({ segment, choices, instant }) { poser.set(segment, choices, instant); },
    update({ dt, time }) {
      const s = poser.read(dt);
      const step = clock === null ? 0 : Math.max(0, time - clock);
      clock = time;
      body.focusDistance = s.distance;
      describe(poser.segment.active);

      star.update(time);
      const u = star.material.uniforms;
      for (const key of ['hot', 'mid', 'cool']) u[key].value.fromArray(s[key]);
      for (const sprite of [star.inner, star.outer, star.beams]) sprite.material.color.fromArray(s.halo);
      star.mesh.scale.setScalar(s.sun);
      star.inner.scale.setScalar(s.sun * 4.4 + 2);
      star.outer.scale.setScalar(s.sun * 9 + 8);
      star.beams.scale.setScalar(s.sun * 7);
      star.inner.material.opacity = Math.min(1, 0.9 * s.shine);
      star.outer.material.opacity = 0.32 * s.shine;
      star.beams.material.opacity = 0.4 * s.shine;

      // The cloud turns slowly and the disc quickly. Adding up small steps keeps
      // the grains from leaping when the speed changes.
      const d = disc.material.uniforms;
      d.spin.value += step * (0.12 + 0.88 * s.collapse);
      d.collapse.value = s.collapse;
      d.amount.value = s.gas;
      d.grain.value = s.grain;
      d.gaps.value = s.gaps;
      d.giants.value.set(s.jupiterAt, s.saturnAt, s.uranusAt, s.neptuneAt);
      disc.visible = s.gas > 0.01;
      haze.update(time, s.haze, s.hazeSize);

      lumps.update(time, s);
      crashes.update(time, s.crash);
      fade(frost, s.frost);

      for (const planet of rocky) {
        const angle = planet.start + time * planet.speed;
        planet.anchor.position.set(Math.cos(angle) * planet.a, 0, -Math.sin(angle) * planet.a);
        planet.anchor.visible = s.rocky > 0.02;
        planet.mesh.scale.setScalar(Math.max(0.001, planet.radius * s.rocky));
        planet.mesh.rotation.y = time * 0.3;
        planet.material.uniforms.morph.value = s.settled;
        planet.material.uniforms.glow.value = 1 - s.settled;
        fade(planet.path, s.paths * Math.min(1, s.rocky));
      }
      for (const world of embryos) {
        const angle = world.start + time * (3 / (world.a + 2) ** 1.2);
        world.anchor.visible = s.embryos > 0.02;
        world.anchor.position.set(Math.cos(angle) * world.a, Math.sin(angle * 2) * 0.35, -Math.sin(angle) * world.a);
        world.mesh.scale.setScalar(Math.max(0.001, world.radius * s.embryos));
      }
      for (const giant of giants) {
        const angle = giant.start + time * giant.speed;
        const at = s[`${giant.id}At`];
        const size = s[giant.id];
        giant.anchor.position.set(Math.cos(angle) * at, 0, -Math.sin(angle) * at);
        giant.anchor.visible = size > 0.02;
        giant.mesh.scale.setScalar(Math.max(0.001, giant.radius * size));
        giant.mesh.rotation.y = time * 0.35;
        giant.path.scale.setScalar(at);
        fade(giant.path, s.paths * size);
        fade(giant.band, s.bands * 0.1);
        if (giant.rings) giant.rings.visible = s.rings > 0.5;
        // Far-away ring limits switch off the shadow while no rings are drawn.
        if (giant.span) giant.material.uniforms.ringSpan.value.set(...(s.rings > 0.5 ? giant.span : [1e5, 2e5]));
      }
      kuiper.visible = s.kuiper > 0.01;
      kuiper.material.uniforms.opacity.value = s.kuiper * 0.6;
      kuiper.rotation.y = time * 0.004;
    },
  };
}

/** Gas and dust: every grain knows its place in the cloud and in the disc. */
function createDisc(ctx) {
  const random = createRandom(4600);
  const count = ctx.low ? 4200 : 10000;
  const cloud = new Float32Array(count * 4);
  const disc = new Float32Array(count * 4);
  for (let i = 0; i < count; i += 1) {
    const angle = random.next() * TAU;
    const lift = random.gauss();
    cloud.set([angle, 4 + 34 * Math.sqrt(random.next()) * (1 + 0.25 * Math.sin(angle * 3 + lift)), lift * 24, random.next()], i * 4);
    const r = 3.4 + 39 * random.next() ** 1.25;
    const warmth = Math.min(1, Math.max(0, 1.15 - r / 26 + random.gauss() * 0.12));
    disc.set([r, random.gauss() * (0.25 + r * 0.035), random.range(0.18, 0.72) * (1 + r * 0.018), warmth], i * 4);
  }
  const geometry = new THREE.BufferGeometry();
  // Three.js counts points from `position`. The shader places them itself.
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute('cloud', new THREE.BufferAttribute(cloud, 4));
  geometry.setAttribute('disc', new THREE.BufferAttribute(disc, 4));
  const points = new THREE.Points(geometry, discMaterial(ctx.shared));
  points.frustumCulled = false;
  return points;
}

/** Big soft puffs that fill out the first cloud. */
function createHaze(ctx) {
  const random = createRandom(77);
  const group = new THREE.Group();
  const colors = ['#3d5fae', '#7a4a9c', '#a8506a', '#2f7f9c'];
  const puffs = Array.from({ length: 16 }, (_, i) => {
    const sprite = createGlow(ctx.sprites.puff, colors[i % colors.length], 1, 0);
    sprite.userData = { x: random.gauss() * 0.42, y: random.gauss() * 0.3, z: random.gauss() * 0.42, size: random.range(0.55, 1.05), turn: random.range(-0.02, 0.02) };
    group.add(sprite);
    return sprite;
  });
  return {
    group,
    update(time, amount, size) {
      group.visible = amount > 0.01;
      group.rotation.y = time * 0.02;
      for (const { position, scale, material, userData: p } of puffs) {
        position.set(p.x, p.y, p.z).multiplyScalar(size);
        scale.setScalar(p.size * size);
        material.opacity = amount * 0.5;
        material.rotation = time * p.turn;
      }
    },
  };
}

/** Planetesimals: an inner crowd, the asteroid belt, and icy ones farther out. */
function createLumps(ctx) {
  const random = createRandom(1801);
  const count = ctx.low ? 260 : 520;
  const mesh = rockMesh(count);
  const color = new THREE.Color();
  const rocks = Array.from({ length: count }, (_, i) => {
    const zone = i % 10 < 3 ? 'inner' : i % 10 < 7 ? 'belt' : 'outer';
    const r = { inner: random.range(4, 14.6), belt: BELT + random.gauss() * 1.1, outer: random.range(19, 41) }[zone];
    mesh.setColorAt(i, color.set(zone === 'outer' ? '#c4d9ea' : random.next() > 0.6 ? '#a08a72' : '#77706a'));
    return {
      zone, r, height: random.gauss() * (zone === 'outer' ? 1.1 : 0.45), start: random.next() * TAU, speed: 4 / (r + 2) ** 1.5,
      size: 0.05 + 0.2 * random.next() ** 3 + (zone === 'outer' ? 0.05 : 0), stretch: random.range(0.8, 1.5), pick: random.next(),
    };
  });
  const place = new THREE.Object3D();
  return {
    mesh,
    update(time, pose) {
      mesh.visible = pose.inner + pose.belt + pose.outer > 0.01;
      if (!mesh.visible) return;
      rocks.forEach((rock, i) => {
        const angle = rock.start + time * rock.speed;
        place.position.set(Math.cos(angle) * rock.r, rock.height, -Math.sin(angle) * rock.r);
        place.rotation.set(time * 0.2 + i, i * 2.4, 0);
        const grown = THREE.MathUtils.clamp((pose[rock.zone] * 1.2 - rock.pick) * 5, 0.0001, 1);
        place.scale.set(rock.size * rock.stretch, rock.size, rock.size).multiplyScalar(grown);
        place.updateMatrix();
        mesh.setMatrixAt(i, place.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Swells of light where young worlds collide. Places and times are random. */
function createCrashes(ctx) {
  const random = createRandom(310);
  const group = new THREE.Group();
  const spots = Array.from({ length: 5 }, (_, i) => {
    const glow = createGlow(ctx.sprites.glow, '#ffb066', 1, 0);
    group.add(glow);
    return { glow, rate: random.range(0.11, 0.17), start: i / 5, seed: random.next() * 100 };
  });
  return {
    group,
    update(time, amount) {
      group.visible = amount > 0.01;
      if (!group.visible) return;
      for (const { glow, rate, start, seed } of spots) {
        const run = start + time * rate;
        const lap = Math.floor(run);
        const angle = (seed + lap * 2.399) % TAU;
        const r = 5 + ((seed * 7 + lap * 3.7) % 9);
        const pulse = softPulse(run - lap);
        glow.position.set(Math.cos(angle) * r, 0, -Math.sin(angle) * r);
        glow.scale.setScalar(1.5 + pulse * 3);
        glow.material.opacity = pulse * amount * 0.85;
      }
    },
  };
}
