// The two story stages. Each has one target pose per step and eases toward it.

import * as THREE from 'three';
import { TAU } from '../lib/orbits.js';
import { createGlow, createPlanet, createRandom, createStar, sphereFor } from './factory.js';
import { shellMaterial } from './materials.js';
import { OUTPUT } from './glsl.js';

const EARTH_LOOK = { kind: 'earth', size: 2048, seed: 0, colors: ['#1d5fa8', '#3b7d46', '#ffffff'] };
const MOON_LOOK = { kind: 'moon', colors: ['#6f6d6b', '#bdb9b2', '#e8e4dc'], seed: 1 };

function createEaser(first) {
  const now = { ...first };
  return {
    now,
    ease(target, dt, instant) {
      for (const key of Object.keys(target)) {
        if (typeof target[key] !== 'number') continue;
        now[key] = instant ? target[key] : THREE.MathUtils.damp(now[key], target[key], 1.7, dt);
      }
    },
  };
}

export function createSunStory(ctx) {
  const poses = [
    { radius: 3.2, glow: 1, shell: 0, shellSize: 5, inner: 1, earth: 1, distance: 52, hot: '#fff6d8', mid: '#ffb838', cool: '#f0641a', halo: '#ffb45a' },
    { radius: 3.8, glow: 1.4, shell: 0, shellSize: 5, inner: 1, earth: 1, distance: 52, hot: '#ffffff', mid: '#ffd060', cool: '#ff8a24', halo: '#ffd07a' },
    { radius: 14.2, glow: 0.62, shell: 0, shellSize: 15, inner: 0, earth: 1, distance: 78, hot: '#ffc27a', mid: '#f4562a', cool: '#941a0c', halo: '#ff5a2c' },
    { radius: 1.5, glow: 1.2, shell: 1, shellSize: 21, inner: 0, earth: 0, distance: 76, hot: '#ffffff', mid: '#ffe6c0', cool: '#ffb27a', halo: '#ffd9b0' },
    { radius: 0.42, glow: 1.5, shell: 0.22, shellSize: 33, inner: 0, earth: 0, distance: 34, hot: '#ffffff', mid: '#e6f1ff', cool: '#b4d2ff', halo: '#a9cbff' },
  ];
  const group = new THREE.Group();
  const origin = new THREE.Vector3();
  const light = { value: origin };
  const star = createStar(ctx, { radius: 1, hot: poses[0].hot, mid: poses[0].mid, cool: poses[0].cool, halo: poses[0].halo, scale: 2.8, boost: 1.3 });
  star.mesh.geometry = sphereFor(14); // It grows a lot, so give it a smooth edge.
  group.add(star.anchor);

  const shells = [['#4fd6c4', 1, 2.4], ['#e0679f', 0.8, 3], ['#7f8dff', 1.24, 1.8]].map(([color, size, scale]) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 80, 52), shellMaterial(ctx.shared, { color, scale }));
    mesh.userData.size = size;
    mesh.rotation.set(size, size * 2, 0);
    group.add(mesh);
    return mesh;
  });

  const worlds = [
    { name: 'Mercury', a: 7, radius: 0.42, speed: 0.34, start: 0.7, key: 'inner', surface: { kind: 'rock', size: 512, colors: ['#5d544d', '#a99c8d', '#cdbfae'], params: [2.2, 5.5, 1, 0.22], seed: 3 } },
    { name: 'Venus', a: 11, radius: 0.85, speed: 0.2, start: 2.9, key: 'inner', surface: { kind: 'venus', colors: ['#b9803c', '#f0d6a0', '#fff1cf'], seed: 5 } },
    { name: 'Earth', a: 17.6, radius: 1, speed: 0.12, start: 5.3, key: 'earth', surface: EARTH_LOOK },
  ].map((world) => {
    const planet = createPlanet(ctx, world, light, 3);
    const curve = Array.from({ length: 161 }, (_, i) => new THREE.Vector3(Math.cos((i / 160) * TAU) * world.a, 0, Math.sin((i / 160) * TAU) * world.a));
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(curve),
      new THREE.LineDashedMaterial({ color: '#6f9fd8', transparent: true, opacity: 0.4, dashSize: 0.7, gapSize: 0.45, depthWrite: false }),
    );
    line.computeLineDistances();
    group.add(planet.anchor, line);
    return { ...world, ...planet, line };
  });

  const earthNote = { text: 'Earth', position: worlds[2].anchor.position, near: 'sun-future' };
  const notes = [
    { text: 'Mercury', position: worlds[0].anchor.position, near: 'sun-future' },
    { text: 'Venus', position: worlds[1].anchor.position, near: 'sun-future' },
    earthNote,
  ];

  let step = 0;
  let snap = true;
  const eased = createEaser(poses[0]);
  const tint = new THREE.Color();
  const body = { id: 'sun-future', position: origin, radius: 3, focusDistance: poses[0].distance, azimuth: -64, elevation: 21, labels: 'never' };

  return {
    group, notes, bodies: new Map([['sun-future', body]]), overview: body, maxDistance: 160,
    setStep(index, instant) {
      step = index;
      snap ||= instant;
      body.focusDistance = poses[index].distance;
      earthNote.text = index === 2 ? 'Earth: nobody is sure what happens' : index > 2 ? 'Did Earth survive? Nobody knows' : 'Earth';
      earthNote.changed = true;
      notes[0].hidden = index > 1;
      notes[1].hidden = index > 1;
    },
    update({ dt, time }) {
      const pose = poses[step];
      eased.ease(pose, dt, snap);
      const mix = snap ? 1 : 1 - Math.exp(-1.7 * dt);
      const u = star.material.uniforms;
      u.hot.value.lerp(tint.set(pose.hot), mix);
      u.mid.value.lerp(tint.set(pose.mid), mix);
      u.cool.value.lerp(tint.set(pose.cool), mix);
      tint.set(pose.halo);
      for (const sprite of [star.inner, star.outer, star.beams]) sprite.material.color.lerp(tint, mix);
      snap = false;

      const s = eased.now;
      star.update(time);
      star.mesh.scale.setScalar(s.radius);
      star.inner.scale.setScalar(s.radius * 4.4);
      star.outer.scale.setScalar(s.radius * 7 + 12);
      star.beams.scale.setScalar(s.radius * 7 + 4);
      star.inner.material.opacity = Math.min(1, 0.9 * s.glow);
      star.outer.material.opacity = 0.3 * s.glow;
      star.beams.material.opacity = 0.45 * s.glow;
      body.radius = s.radius;
      for (const mesh of shells) {
        mesh.visible = s.shell > 0.01;
        mesh.scale.setScalar(s.shellSize * mesh.userData.size);
        mesh.material.uniforms.opacity.value = s.shell * 0.85;
      }
      for (const world of worlds) {
        const angle = world.start + time * world.speed;
        world.anchor.position.set(Math.cos(angle) * world.a, 0, -Math.sin(angle) * world.a);
        world.mesh.rotation.y = time * 0.25;
        const alive = s[world.key];
        world.mesh.visible = alive > 0.03;
        world.mesh.scale.setScalar(Math.max(0.001, world.radius * alive));
        world.line.material.opacity = 0.12 + alive * 0.3;
      }
    },
  };
}

export function createMoonStory(ctx) {
  const poses = [
    { theia: 1, tx: 14.5, ty: 3.2, tz: -5, heat: 0.12, flash: 0, debris: 0, spread: 0, moon: 0.001, moonAt: 9.5, moonHeat: 1, age: 0, distance: 44 },
    { theia: 1, tx: 5, ty: 1.9, tz: 1.4, heat: 0.85, flash: 1, debris: 0.75, spread: 0.18, moon: 0.001, moonAt: 9.5, moonHeat: 1, age: 0, distance: 33 },
    { theia: 0.001, tx: 4, ty: 1.2, tz: 1, heat: 1, flash: 0, debris: 1, spread: 1, moon: 0.001, moonAt: 9.5, moonHeat: 1, age: 0, distance: 42 },
    { theia: 0.001, tx: 4, ty: 1.2, tz: 1, heat: 0.6, flash: 0, debris: 0.42, spread: 1, moon: 0.85, moonAt: 10.5, moonHeat: 0.85, age: 0, distance: 38 },
    { theia: 0.001, tx: 4, ty: 1.2, tz: 1, heat: 0, flash: 0, debris: 0, spread: 1, moon: 1.15, moonAt: 16, moonHeat: 0, age: 1, distance: 46 },
  ];
  const group = new THREE.Group();
  const light = { value: new THREE.Vector3(-60, 26, 70) };
  const hotRock = (seed) => ({ kind: 'lava', colors: ['#4a3530', '#8a5f4c', '#ff7a26'], seed });

  // Two globes share one place: the molten world shrinks away as today's Earth arrives.
  const young = createPlanet(ctx, { radius: 4, bump: 0.05, surface: hotRock(3), atmosphere: { color: '#ff8a4a', size: 1.14, strength: 0.5 } }, light, 7);
  const today = createPlanet(ctx, { radius: 4, tilt: 23.4, bump: 0.05, surface: EARTH_LOOK, atmosphere: { color: '#58aaff', size: 1.2, strength: 1.2 } }, light, 5);
  const theia = createPlanet(ctx, { radius: 2.1, bump: 0.05, surface: { kind: 'lava', colors: ['#54443c', '#9c7a62', '#ff9a40'], seed: 12 } }, light, 7);
  const moon = createPlanet(ctx, { radius: 1, bump: 0.05, surface: hotRock(8), morph: MOON_LOOK }, light, 6);
  const flash = createGlow(ctx.sprites.glow, '#ffd79a', 17, 0);
  const debris = createDebris(ctx);
  group.add(young.anchor, today.anchor, theia.anchor, moon.anchor, flash, debris);

  const earthNote = { text: 'Young Earth', position: new THREE.Vector3(0, -4.8, 0), near: 'moon-origin' };
  const theiaNote = { text: 'Theia', position: theia.anchor.position, near: 'moon-origin' };
  const moonNote = { text: 'Moon', position: moon.anchor.position, near: 'moon-origin', hidden: true };

  let step = 0;
  let snap = true;
  const eased = createEaser(poses[0]);
  const body = { id: 'moon-origin', position: new THREE.Vector3(), radius: 4, focusDistance: poses[0].distance, azimuth: -72, elevation: 17, labels: 'never' };

  return {
    group, notes: [earthNote, theiaNote, moonNote], bodies: new Map([['moon-origin', body]]), overview: body, maxDistance: 130,
    setStep(index, instant) {
      step = index;
      snap ||= instant;
      body.focusDistance = poses[index].distance;
      earthNote.text = index === 4 ? 'Earth' : 'Young Earth';
      earthNote.changed = true;
      theiaNote.hidden = index > 1;
      moonNote.hidden = index < 3;
    },
    update({ dt, time }) {
      eased.ease(poses[step], dt, snap);
      snap = false;
      const s = eased.now;
      // Swap globes at the halfway point, hidden by the glow of cooling rock.
      young.anchor.visible = s.age < 0.5;
      today.anchor.visible = !young.anchor.visible;
      young.mesh.rotation.y = time * 0.12;
      today.mesh.rotation.y = time * 0.12;
      young.material.uniforms.glow.value = s.heat;
      theia.material.uniforms.glow.value = 0.2 + s.heat * 0.8;
      theia.anchor.visible = s.theia > 0.03;
      theia.mesh.scale.setScalar(2.1 * s.theia);
      theia.mesh.rotation.y = time * 0.1;
      const sway = Math.sin(time * 0.4) * 0.35;
      theia.anchor.position.set(s.tx + sway, s.ty, s.tz);

      const angle = 0.5 + time * 0.16;
      moon.anchor.visible = s.moon > 0.02;
      moon.anchor.position.set(Math.cos(angle) * s.moonAt, 0, -Math.sin(angle) * s.moonAt);
      moon.mesh.scale.setScalar(s.moon);
      moon.mesh.rotation.y = angle + Math.PI;
      moon.material.uniforms.glow.value = s.moonHeat;
      moon.material.uniforms.morph.value = THREE.MathUtils.clamp(1 - s.moonHeat * 1.15, 0, 1);

      flash.position.set(3.8, 1.4, 1.2);
      flash.material.opacity = s.flash * 0.75;
      debris.visible = s.debris > 0.01;
      debris.material.uniforms.amount.value = s.debris;
      debris.material.uniforms.spread.value = s.spread;
      debris.material.uniforms.heat.value = s.heat;
    },
  };
}

export function createDebris(ctx) {
  const random = createRandom(4500);
  const count = ctx.low ? 2200 : 5200;
  const orbit = new Float32Array(count * 4);
  const burst = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    orbit.set([random.next() * TAU, 5.4 + 7.6 * random.next() ** 1.4, random.gauss(), random.next()], i * 4);
    burst.set([3 + random.next() * 9, random.gauss() * 4 + 1.6, random.gauss() * 5 + 1], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(burst, 3));
  geometry.setAttribute('orbit', new THREE.BufferAttribute(orbit, 4));
  const points = new THREE.Points(geometry, new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      time: ctx.shared.time, pointScale: ctx.shared.pointScale, pixelRatio: ctx.shared.pixelRatio,
      amount: { value: 0 }, spread: { value: 0 }, heat: { value: 1 },
    },
    vertexShader: /* glsl */ `
attribute vec4 orbit;
uniform float time;
uniform float pointScale;
uniform float pixelRatio;
uniform float spread;
varying float vPick;
void main() {
  float angle = orbit.x + time * 5.0 / pow(orbit.y, 1.5);
  vec3 ring = vec3(cos(angle) * orbit.y, orbit.z * 0.35, -sin(angle) * orbit.y);
  vec3 place = mix(position, ring, smoothstep(0.0, 1.0, spread));
  vec4 view = modelViewMatrix * vec4(place, 1.0);
  gl_Position = projectionMatrix * view;
  float size = mix(0.07, 0.34, orbit.w * orbit.w * orbit.w);
  gl_PointSize = clamp(size * pointScale / max(-view.z, 0.01), pixelRatio, 16.0 * pixelRatio);
  vPick = orbit.w;
}`,
    fragmentShader: /* glsl */ `
uniform float amount;
uniform float heat;
varying float vPick;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = (1.0 - smoothstep(0.25, 1.0, d)) * smoothstep(0.0, 0.12, amount - vPick * 0.75);
  if (a < 0.01) discard;
  vec3 cool = vec3(0.34, 0.27, 0.23);
  vec3 warm = mix(vec3(1.0, 0.30, 0.07), vec3(1.0, 0.72, 0.32), vPick);
  gl_FragColor = vec4(mix(cool, warm, heat), a * 0.85);
  ${OUTPUT}
}`,
  }));
  points.frustumCulled = false;
  return points;
}
