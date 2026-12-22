// Deep space: a gallery of very different objects. Places, sizes and distances
// are arranged for exploring and are nothing like the real layout.

import * as THREE from 'three';
import { TAU, orbitPosition } from '../lib/orbits.js';
import { createGlow, createOrbitPath, createPlanet, createPoints, createRandom, createStar, faceToward } from './factory.js';
import { accretionMaterial, haloMaterial, portalMaterial } from './materials.js';

const SLOW = 8; // Close-in planets race around, so the display slows them down.

export function createDeepStage(ctx) {
  const group = new THREE.Group();
  const bodies = new Map();
  const notes = [];
  const updates = [];
  const at = (x, y, z) => new THREE.Vector3(x, y, z);
  const add = (id, position, radius, focusDistance, extra = {}) => {
    const body = { id, position, radius, focusDistance, azimuth: -70, elevation: 12, labels: 'always', ...extra };
    bodies.set(id, body);
    return body;
  };
  const note = (text, position, near) => notes.push({ text, position, near });

  // Galaxies
  const milkyWay = createGalaxy(ctx, {
    seed: 7, count: 26000, radius: 26, arms: 4, twist: 3.1, bar: 7, core: '#ffdf9e', arm: ['#8fb6ff', '#cfe0ff', '#6f9dff'], knots: '#ff8fae',
  });
  milkyWay.rotation.set(0.12, 0, 0.1);
  group.add(milkyWay);
  add('milky-way', milkyWay.position, 26, 66, { elevation: 36 });
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.8, 40),
    new THREE.MeshBasicMaterial({ color: '#ffb648', transparent: true, side: THREE.DoubleSide, depthWrite: false }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(9.5, 0.25, 9);
  milkyWay.add(ring);
  const sunSpot = at(0, 0, 0);
  note('Our Sun is here', sunSpot, 'milky-way');
  updates.push(({ time }) => {
    milkyWay.userData.disk.rotation.y = time * 0.012;
    ring.getWorldPosition(sunSpot);
  });

  const andromeda = createGalaxy(ctx, {
    seed: 31, count: 24000, radius: 30, arms: 2, twist: 4.6, bar: 0, core: '#ffd0a0', arm: ['#c9a6ee', '#e6d5ff', '#8f9dff'], knots: '#ff9ac4', spread: 1.5,
  });
  andromeda.position.set(98, 30, -78);
  andromeda.rotation.set(0.75, 0.4, -0.35);
  andromeda.add(place(createGlow(ctx.sprites.glow, '#ffe0c0', 6, 0.8), 16, 5, 12), place(createGlow(ctx.sprites.glow, '#ffd9b8', 4, 0.8), -11, -3, -9));
  group.add(andromeda);
  add('andromeda', andromeda.position, 30, 80, { elevation: 10 });
  updates.push(({ time }) => { andromeda.userData.disk.rotation.y = time * 0.01; });

  const whirlpool = createGalaxy(ctx, {
    seed: 51, count: 15000, radius: 23, arms: 2, twist: 3.6, bar: 0, core: '#ffdcaa',
    arm: ['#91b7f9', '#c9d0f1', '#8489d9'], knots: '#ff9eaf', spread: 0.8,
  });
  whirlpool.position.set(-43, -28, 6);
  whirlpool.rotation.set(0.12, -0.55, -0.1);
  const companion = createGalaxy(ctx, {
    seed: 5195, count: 3300, radius: 6, arms: 1, twist: 1, bar: 0, core: '#ffe0b8',
    arm: ['#d7bf9d', '#e2cfa4', '#c3abba'], knots: '#ffc794', spread: 1.3,
  });
  companion.position.set(21, 3, -9);
  companion.rotation.z = 0.55;
  whirlpool.add(companion);
  group.add(whirlpool);
  add('whirlpool', whirlpool.position, 27, 95, { elevation: 58, portraitFit: 1.36 });
  updates.push(({ time }) => { whirlpool.userData.disk.rotation.y = time * 0.012; });

  // Star nursery
  const nebula = createNebula(ctx);
  nebula.position.set(26, 36, -128);
  group.add(nebula);
  add('orion-nebula', nebula.position, 17, 48, { elevation: 4 });

  // Stars
  const star = (id, options, position, extra) => {
    const item = createStar(ctx, options);
    item.anchor.position.copy(position);
    group.add(item.anchor);
    updates.push(({ time }) => item.update(time));
    if (id) add(id, item.anchor.position, options.radius, options.radius * 5.4, extra);
    return item;
  };
  star('sirius', { radius: 4, hot: '#ffffff', mid: '#c3dbff', cool: '#7fb0ff', halo: '#8fb9ff', scale: 4, boost: 1.4, contrast: 0.7 }, at(-62, 22, -80));
  const siriusB = star(null, { radius: 0.4, hot: '#ffffff', mid: '#e3efff', cool: '#b6d2ff', halo: '#b9d4ff', boost: 1.5 }, at(-54, 24, -74));
  note('Sirius B, a white dwarf', siriusB.anchor.position, 'sirius');
  star('betelgeuse', { radius: 10, hot: '#ffd58c', mid: '#ff6a2a', cool: '#a81d0c', halo: '#ff5a2a', scale: 1.7, boost: 1.15, contrast: 1.35, glow: 0.8 }, at(-126, -6, -42));
  star('polaris', { radius: 6.6, hot: '#fff4dd', mid: '#ffd486', cool: '#edaa58', halo: '#ffe098', scale: 2.9, boost: 1.2 }, at(-117, 40, -150));
  star('vega', { radius: 4.6, hot: '#ffffff', mid: '#ccdcff', cool: '#82a7e7', halo: '#b2c5ff', scale: 3.8, boost: 1.35 }, at(112, 65, 61), { elevation: 83 });
  const proxima = star('proxima-centauri', { radius: 2.4, hot: '#ffd08a', mid: '#ff6b35', cool: '#a32413', halo: '#ff6a3a', scale: 3, boost: 1.15 }, at(62, -10, 52));
  const trappist = star(null, { radius: 1.9, hot: '#ffc27a', mid: '#f4562a', cool: '#8c1a10', halo: '#ff5a30', scale: 3 }, at(112, -20, 18));
  const wasp = star(null, { radius: 4.4, hot: '#fffbe6', mid: '#ffd873', cool: '#ffa53d', halo: '#ffd07a', scale: 3.6, boost: 1.3 }, at(18, -34, 92));
  const pegasi = star(null, { radius: 4.6, hot: '#fff8dd', mid: '#ffcc5c', cool: '#ff9630', halo: '#ffc66a', scale: 3.6, boost: 1.3 }, at(-34, -26, 82));
  note('TRAPPIST-1, a red dwarf star', trappist.anchor.position, 'trappist-1e');
  note('WASP-96, a star like our Sun', wasp.anchor.position, 'wasp-96b');
  note('51 Pegasi, a star like our Sun', pegasi.anchor.position, '51-pegasi-b');

  // Planets of other stars. Their looks are imagined.
  const exoplanet = (id, host, orbit, look, listed = true) => {
    const light = { value: host.anchor.position };
    const planet = createPlanet(ctx, look, light);
    const path = createOrbitPath(orbit, { color: listed ? '#ffb648' : '#7f8fb5', base: listed ? 0.25 : 0.1, trail: 0.5 });
    path.object.position.copy(host.anchor.position);
    group.add(planet.anchor, path.object);
    const local = at(0, 0, 0);
    const update = ({ days }) => {
      orbitPosition(orbit, days, local);
      planet.anchor.position.copy(host.anchor.position).add(local);
      faceToward(planet.mesh, local);
      path.update(days);
    };
    update({ days: 0 });
    updates.push(update);
    if (listed) add(id, planet.anchor.position, look.radius, look.radius * 5.2, { light: host.anchor.position, azimuth: 96, elevation: 11 });
  };
  exoplanet('proxima-b', proxima, { a: 10, period: 11.19, periodScale: SLOW, phase: 0.05 }, {
    radius: 1.15, bump: 0.05,
    surface: { kind: 'exo', colors: ['#4a2a30', '#b8694a', '#5e6f86'], params: [0.05, -0.15, 0.55, 0], seed: 22 },
    atmosphere: { color: '#ff9a78', size: 1.12, strength: 0.5 },
  });
  const sisters = [['b', 3.6, 1.51, 0.42], ['c', 4.8, 2.42, 0.4], ['d', 6.1, 4.05, 0.32], ['f', 10, 9.21, 0.44], ['g', 12, 12.35, 0.47], ['h', 14.2, 18.77, 0.3]];
  sisters.forEach(([id, a, period, radius], i) => exoplanet(id, trappist, { a, period, periodScale: SLOW, phase: (i * 0.29) % 1 }, {
    radius,
    surface: { kind: 'rock', size: 512, colors: ['#5c4a45', '#a08474', '#c9b5a4'], params: [2, 6, 0.7, 0.1], seed: 40 },
  }, false));
  exoplanet('trappist-1e', trappist, { a: 7.8, period: 6.1, periodScale: SLOW, phase: 0.12 }, {
    radius: 0.85, bump: 0.04,
    surface: { kind: 'exo', colors: ['#1f6d92', '#6f8a63', '#dcecf4'], params: [-0.05, 0.05, 0.75, 0], seed: 26 },
    atmosphere: { color: '#8fd6ff', size: 1.14, strength: 0.7 },
  });
  exoplanet('wasp-96b', wasp, { a: 14, period: 3.43, periodScale: SLOW, phase: 0.4 }, {
    radius: 2.5,
    surface: { kind: 'gas', colors: ['#b7b1ea', '#6d68b4', '#f1eeff', '#4d4a82'], params: [0.6, 0.6, 0, 0.7], seed: 28 },
    atmosphere: { color: '#b7b4ff', size: 1.1, strength: 0.8 },
  });
  exoplanet('51-pegasi-b', pegasi, { a: 14, period: 4.23, periodScale: SLOW, phase: 0.62 }, {
    radius: 2.4,
    surface: { kind: 'gas', colors: ['#e9a765', '#8f3f1f', '#ffd9a0', '#5c2a18'], params: [0.9, 1.2, 0, 0.85], seed: 33 },
    atmosphere: { color: '#ff9d5c', size: 1.1, strength: 0.8 },
  });

  const hole = createBlackHole(ctx);
  hole.group.position.set(-88, 8, 28);
  group.add(hole.group);
  add('sagittarius-a', hole.group.position, 8, 30, { azimuth: -58, elevation: 7 });
  updates.push(hole.update);

  const wormhole = createWormhole(ctx);
  wormhole.group.position.set(-74, 34, 66);
  wormhole.group.visible = false; // Revealed only when this hypothetical exhibit is selected.
  group.add(wormhole.group);
  add('wormhole', wormhole.group.position, 5, 24, { azimuth: -64, elevation: 8, labels: 'selected', visibilityObject: wormhole.group });
  notes.push({ text: 'Pretend. Not a real place.', position: wormhole.caption, near: 'wormhole' });
  updates.push(wormhole.update);

  return {
    group, bodies, notes, maxDistance: 420,
    overview: { id: null, position: at(0, 0, 0), radius: 10, focusDistance: 205, azimuth: -84, elevation: 22 },
    update(frame) { for (const run of updates) run(frame); },
  };
}

function place(object, x, y, z) {
  object.position.set(x, y, z);
  return object;
}

function createGalaxy(ctx, { seed, count, radius, arms, twist, bar, core, arm, knots, spread = 1 }) {
  const random = createRandom(seed);
  const group = new THREE.Group();
  const total = ctx.low ? Math.round(count * 0.5) : count;
  const disk = createPoints(ctx, total, () => {
    const pick = random.next();
    if (pick < 0.2) {
      const r = radius * 0.17 * Math.abs(random.gauss()) * 1.5;
      const angle = random.next() * TAU;
      return [Math.cos(angle) * r, random.gauss() * radius * 0.055, Math.sin(angle) * r, random.range(0.12, 0.34), core];
    }
    if (bar && pick < 0.3) {
      return [random.range(-1, 1) * bar, random.gauss() * 0.7, random.gauss() * 1.5, random.range(0.12, 0.32), core];
    }
    const t = 0.16 + 0.84 * random.next() ** 0.8;
    const r = t * radius;
    const loose = pick > 0.85 ? 1.6 : 0.3 * spread;
    const angle = (Math.floor(random.next() * arms) / arms) * TAU + Math.log(t / 0.16) * twist * 0.62 + random.gauss() * loose;
    const color = random.next() > 0.965 ? knots : arm[Math.floor(random.next() * arm.length)];
    const size = random.next() > 0.985 ? random.range(0.4, 0.75) : random.range(0.08, 0.27);
    return [Math.cos(angle) * r, random.gauss() * radius * 0.018, Math.sin(angle) * r, size, color];
  }, { opacity: 0.72, maxSize: 26, minSize: 1.1 });
  group.add(disk);
  const bulge = createGlow(ctx.sprites.glow, core, radius * 0.95, 0.75);
  const haze = createGlow(ctx.sprites.glow, arm[0], radius * 2.3, 0.14);
  group.add(bulge, haze);
  group.userData.disk = disk;
  return group;
}

function createNebula(ctx) {
  const random = createRandom(1610);
  const group = new THREE.Group();
  const colors = ['#ff6f9f', '#d06ad8', '#5aa6d8', '#43c2b8', '#ff9d7a'];
  const count = ctx.low ? 24 : 40;
  for (let i = 0; i < count; i += 1) {
    const puff = createGlow(ctx.sprites.puff, colors[Math.floor(random.next() * colors.length)], random.range(13, 27), random.range(0.12, 0.27));
    puff.position.set(random.gauss() * 13, random.gauss() * 8, random.gauss() * 9);
    puff.material.rotation = random.next() * TAU;
    group.add(puff);
  }
  group.add(createGlow(ctx.sprites.glow, '#ffd7e6', 15, 0.6));
  group.add(createPoints(ctx, 420, () => [
    random.gauss() * 13, random.gauss() * 9, random.gauss() * 10, random.range(0.1, 0.42), random.next() > 0.6 ? '#ffe3cf' : '#cfe2ff',
  ], { maxSize: 14, opacity: 0.95 }));
  // The four bright Trapezium stars at the heart.
  for (const [x, y, z] of [[0.7, 0.5, 1], [-0.6, 0.7, 1.3], [-0.5, -0.6, 0.8], [0.8, -0.4, 1.4]]) {
    group.add(place(createGlow(ctx.sprites.glow, '#dfeaff', 2.6, 1), x, y, z));
  }
  return group;
}

function createBlackHole(ctx) {
  const group = new THREE.Group();
  const radius = 3;
  const shadow = new THREE.Mesh(new THREE.SphereGeometry(radius, 72, 48), new THREE.MeshBasicMaterial({ color: '#000000' }));
  const disk = new THREE.Mesh(new THREE.RingGeometry(3.7, 10.5, 220, 4), accretionMaterial(ctx.shared, { inner: 3.7, outer: 10.5 }));
  disk.rotation.x = -Math.PI / 2 + 0.06;
  const size = 8;
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(size * 2, size * 2), haloMaterial(ctx.shared, { radius, size }));
  halo.renderOrder = 1;
  disk.renderOrder = 2;
  group.add(shadow, halo, disk, createGlow(ctx.sprites.glow, '#ff7a26', 36, 0.28));
  return { group, update({ camera }) { halo.quaternion.copy(camera.quaternion); } };
}

function createWormhole(ctx) {
  const group = new THREE.Group();
  const material = portalMaterial(ctx.shared);
  const sphere = new THREE.SphereGeometry(1, 80, 52);
  const near = new THREE.Mesh(sphere, material);
  near.scale.setScalar(4.2);
  const far = new THREE.Mesh(sphere, material);
  far.scale.setScalar(1.5);
  far.position.set(-15, 5, -16);

  // Dashed outlines are the usual sign for something that is only an idea.
  const dashed = (points, color) => {
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineDashedMaterial({ color, dashSize: 0.7, gapSize: 0.5, transparent: true, opacity: 0.85 }),
    );
    line.computeLineDistances();
    return line;
  };
  const circle = (r) => Array.from({ length: 129 }, (_, i) => new THREE.Vector3(Math.cos((i / 128) * TAU) * r, Math.sin((i / 128) * TAU) * r, 0));
  const ring = dashed(circle(5.6), '#9db4ff');
  const farRing = dashed(circle(2.3), '#9db4ff');
  farRing.position.copy(far.position);
  const bridge = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-3.6, 1.6, -2.4), new THREE.Vector3(-8, 8, -8), new THREE.Vector3(-14, 5.6, -14.8));
  group.add(near, far, ring, farRing, dashed(bridge.getPoints(48), '#c8a8ff'), createGlow(ctx.sprites.glow, '#6f7dff', 17, 0.5));
  const caption = new THREE.Vector3();
  return {
    group,
    caption,
    update({ camera }) {
      ring.quaternion.copy(camera.quaternion);
      farRing.quaternion.copy(camera.quaternion);
      caption.copy(group.position);
      caption.y -= 6.4;
    },
  };
}
