// The Moon through time: leading impact idea, close-ups of the cooling Moon,
// then the slow outward drift. Sizes and distances are schematic throughout.

import * as THREE from 'three';
import { createPoser, poseLine } from '../../lib/timelapse.js';
import { createGlow, createRandom, facingAngle, sphereFor } from '../factory.js';
import { shellMaterial } from '../materials.js';
import { createDebris } from '../story-stages.js';
import { createGlobe, createRain, createRing, direction, facingTurn, fade, lapseBody, rgb, setNote, sideLight, softPulse } from './common.js';

const HEART = 'lapse-moon';
const EARTH_RADIUS = 4;
const THEIA_RADIUS = 2.1;

const lava = (seed, colors = ['#4a3530', '#8a5f4c', '#ff7a26']) => ({ surface: { kind: 'lava', colors, seed } });
const past = (params) => ({ surface: { kind: 'moonpast', size: 2048, colors: ['#6f6d6b', '#bdb9b2', '#e8e4dc', '#ff7a26'], params, seed: 1 } });
// params: lava fill, crater cover, basin depth, share still glowing
export const MOON_SKINS = [
  lava(8),
  past([0, 0.35, 0, 0.75]),
  past([0, 1, 1, 0]),
  past([1, 1, 0.6, 1]),
  past([1, 1, 0.3, 0]),
  { surface: { kind: 'moon', colors: ['#6f6d6b', '#bdb9b2', '#e8e4dc'], seed: 1 } },
];
const EARTH_SKINS = [
  lava(3),
  { surface: { kind: 'paleo', size: 1024, colors: ['#17457a', '#a8623c', '#3f8fae', '#8a4a30'], params: [-0.09, 0, 0.6, 0], seed: 107 } },
  { surface: { kind: 'earth', size: 2048, seed: 0, colors: ['#1d5fa8', '#3b7d46', '#ffffff'] } },
];

const BLUE = rgb('#58aaff');
const BASE = {
  distance: 42, earth: 1, earthSkin: 0, earthHeat: 1, air: rgb('#ff8a4a'), breath: 0.5, clouds: 0,
  theia: 0.001, tx: 4, ty: 1.2, tz: 1, flash: 0, debris: 0, spread: 1, heat: 1, vapor: 0, moonlets: 0,
  moon: 0.001, moonAt: 9.5, moonSkin: 0, moonHeat: 1, rain: 0, bursts: 0, bulge: 0, orbit: 0, laser: 0, lap: 0,
};
const CLOSE = { distance: 13.5, earth: 0, moon: 3.6, moonAt: 0 };
const SYSTEM = { earthHeat: 0, heat: 0, moon: 1.09, moonSkin: 5, moonHeat: 0, orbit: 1, lap: 1, clouds: 0.8 };

export const MOON_POSES = poseLine(BASE, [
  { distance: 44, theia: 1, tx: 14.5, ty: 3.2, tz: -5, earthHeat: 0.15, heat: 0.15, spread: 0 },
  {
    distance: 34, theia: 1, tx: 5, ty: 1.9, tz: 1.4, flash: 1, debris: 0.75, spread: 0.18, heat: 0.9,
    variants: {
      disk: {},
      mixed: { distance: 37, theia: 1.6, tx: 6.3, ty: 0.9, tz: 1.2, flash: 1.25, debris: 1, spread: 0.3 },
      synestia: { distance: 46, theia: 0.001, flash: 0.35, debris: 1, spread: 1, vapor: 1 },
      rapid: { distance: 38, theia: 0.001, flash: 0.4, debris: 0.7, spread: 0.45, moon: 0.95, moonAt: 9 },
      multiple: { distance: 40, theia: 0.42, tx: 6.6, ty: 2.4, tz: 2.2, flash: 0.35, debris: 0.4, spread: 0.85, moonlets: 1 },
    },
  },
  { debris: 1 },
  { distance: 38, earthHeat: 0.6, heat: 0.6, debris: 0.42, moon: 0.85, moonAt: 10.5, moonHeat: 0.85 },
  { ...CLOSE, rain: 0.5 },
  { ...CLOSE, moonSkin: 1, moonHeat: 0.8, rain: 0.3 },
  { ...CLOSE, moonSkin: 2, moonHeat: 0, rain: 1, bursts: 1 },
  { ...CLOSE, moonSkin: 4, moonHeat: 1, rain: 0.15 },
  { ...SYSTEM, distance: 40, earthSkin: 1, moonAt: 11.5, bulge: 1, air: rgb('#8fc4e8'), breath: 0.95 },
  { ...SYSTEM, distance: 50, earthSkin: 2, moonAt: 16, laser: 1, air: BLUE, breath: 1.15 },
]);

export function createMoonLapse(ctx) {
  const group = new THREE.Group();
  const light = sideLight();
  const sunlight = new THREE.DirectionalLight('#fff3df', 3);
  sunlight.position.copy(light.value);
  group.add(sunlight, new THREE.AmbientLight('#8fa8d8', 0.5));

  const earth = createGlobe(ctx, { radius: EARTH_RADIUS, light, skins: EARTH_SKINS, air: { size: 1.2, clouds: true }, ambient: [0.08, 0.1, 0.16], wrap: 0.3, priority: 7 });
  const theia = createGlobe(ctx, { radius: THEIA_RADIUS, light, skins: [lava(12, ['#54443c', '#9c7a62', '#ff9a40'])], priority: 7 });
  const moon = createGlobe(ctx, { radius: 1, light, skins: MOON_SKINS, bump: 0.06, priority: 6 });
  moon.mesh.geometry = sphereFor(3.6); // It fills the view in the close-ups.
  group.add(earth.anchor, theia.anchor, moon.anchor);

  const debris = createDebris(ctx);
  const flash = createGlow(ctx.sprites.glow, '#ffd79a', 17, 0);
  group.add(debris, flash);

  // A flattened, glowing cloud of rock vapor for the synestia idea.
  const vapor = [['#ff8a4a', 1, 2.2], ['#ffc07a', 0.72, 3.1]].map(([color, size, scale]) => {
    const shell = new THREE.Mesh(sphereFor(5), shellMaterial(ctx.shared, { color, scale }));
    shell.scale.set(12 * size, 3.9 * size, 12 * size);
    group.add(shell);
    return shell;
  });
  const vaporGlow = createGlow(ctx.sprites.glow, '#ff9a5a', 1, 0);
  vaporGlow.scale.set(30, 11, 1);
  group.add(vaporGlow);

  const moonlets = [[7.2, 0.34, 0.4], [9.4, 0.46, 2.6], [11.6, 0.4, 4.6]].map(([a, radius, start]) => {
    const world = createGlobe(ctx, { radius, light, skins: [lava(8)], priority: 5 });
    group.add(world.anchor);
    return { a, radius, start, ...world };
  });

  // Rocks and swells of light live on the turning Moon, so they stay on their spots.
  const rain = createRain(ctx.low ? 18 : 34, 1, 3900);
  moon.turn.add(rain.mesh);
  const bursts = createBursts(ctx);
  moon.turn.add(bursts.group);

  const bulge = new THREE.Mesh(sphereFor(EARTH_RADIUS), shellMaterial(ctx.shared, { color: '#5cc8ff', scale: 0.6 }));
  bulge.scale.set(EARTH_RADIUS * 1.42, EARTH_RADIUS * 1.03, EARTH_RADIUS * 1.03);
  const path = createRing('#cfd8ea');
  const oldPath = createRing('#ffb648', { dashed: true });
  oldPath.scale.setScalar(9);
  const laser = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(1, 0, 0)]), new THREE.LineBasicMaterial({ color: '#7dff9a', transparent: true, opacity: 0, depthWrite: false }));
  laser.frustumCulled = false;
  group.add(bulge, path, oldPath, laser);

  const body = lapseBody(HEART, { elevation: 17, radius: EARTH_RADIUS, distance: MOON_POSES[0].pose.distance });
  const note = (text, position) => ({ text, position, near: HEART, hidden: true });
  const earthNote = note('', new THREE.Vector3(0, -4.9, 0));
  const theiaNote = note('Theia, never observed', theia.anchor.position);
  const moonNote = note('', moon.anchor.position);
  const closeNote = note('', new THREE.Vector3(0, -4.3, 0));
  const driftNote = note('Closer in the past', new THREE.Vector3(-6.4, 0, 6.4));

  const poser = createPoser(MOON_POSES);
  let clock = null;
  let lap = 0;

  function describe({ active }, s) {
    const close = active >= 4 && active <= 7;
    setNote(earthNote, active < 8 ? 'Young Earth' : 'Earth', !close);
    setNote(theiaNote, theiaNote.text, active < 2 && s.theia > 0.7);
    setNote(moonNote, active < 8 ? 'Young Moon' : 'Moon, not to scale', !close && s.moon > 0.5);
    setNote(closeNote, 'Moon close-up, illustrated surface', close);
    setNote(driftNote, driftNote.text, active === 8);
  }

  return {
    group, bodies: new Map([[HEART, body]]), overview: body, maxDistance: 130,
    notes: [earthNote, theiaNote, moonNote, closeNote, driftNote],
    setMoment({ segment, choices, instant }) { poser.set(segment, choices, instant); },
    update({ dt, time }) {
      const s = poser.read(dt);
      const step = clock === null ? 0 : Math.max(0, time - clock);
      clock = time;
      body.focusDistance = s.distance;
      describe(poser.segment, s);

      earth.anchor.visible = s.earth > 0.5;
      earth.setSkin(s.earthSkin);
      earth.setAir(s.air, s.breath);
      earth.turn.rotation.y = time * 0.12;
      earth.material.uniforms.heat.value = s.earthHeat;
      earth.material.uniforms.clouds.value = s.earthSkin > 0 ? s.clouds : 0;
      earth.material.uniforms.skyShift.value = (time * 0.0025) % 1;
      earth.material.uniforms.lights.value = Math.max(0, s.earthSkin - 1);

      theia.anchor.visible = s.theia > 0.03;
      theia.setSkin(0);
      theia.material.uniforms.heat.value = 0.2 + s.earthHeat * 0.8;
      theia.anchor.position.set(s.tx + Math.sin(time * 0.4) * 0.3, s.ty, s.tz);
      theia.mesh.scale.setScalar(Math.max(0.001, THEIA_RADIUS * s.theia));
      theia.turn.rotation.y = time * 0.1;

      // Full laps only happen in the last two stages, which arrive after a jump.
      lap = s.lap > 0 ? lap + step * 0.16 : 0;
      const angle = s.lap > 0 ? 0.5 + lap : -0.75 + Math.sin(time * 0.12) * 0.35;
      const close = s.moonAt < 0.01;
      moon.anchor.visible = s.moon > 0.02;
      moon.anchor.position.set(Math.cos(angle) * s.moonAt, 0, -Math.sin(angle) * s.moonAt);
      moon.mesh.scale.setScalar(Math.max(0.001, s.moon));
      moon.setSkin(s.moonSkin);
      moon.material.uniforms.heat.value = s.moonHeat;
      // In close-ups the side we see from Earth is turned toward the viewer.
      if (close) moon.turn.rotation.y = facingTurn(0) + Math.sin(time * 0.09) * 0.6;
      else moon.turn.rotation.y = facingAngle(moon.anchor.position);
      rain.mesh.scale.setScalar(s.moon);
      rain.update(time, close ? s.rain : 0);
      bursts.group.scale.setScalar(s.moon);
      bursts.update(time, close ? s.bursts : 0);

      debris.visible = s.debris > 0.01;
      debris.material.uniforms.amount.value = s.debris;
      debris.material.uniforms.spread.value = s.spread;
      debris.material.uniforms.heat.value = s.heat;
      flash.visible = s.flash > 0.01;
      flash.position.set(3.8, 1.4, 1.2);
      flash.material.opacity = Math.min(1, s.flash * 0.72);
      flash.scale.setScalar(13 + s.flash * 4);

      for (const shell of vapor) {
        shell.visible = s.vapor > 0.01;
        shell.rotation.y = time * 0.1;
        shell.material.uniforms.opacity.value = s.vapor * 0.9;
      }
      vaporGlow.visible = s.vapor > 0.01;
      vaporGlow.material.opacity = s.vapor * 0.42;
      for (const world of moonlets) {
        const at = world.start + (time * 2.4) / world.a;
        world.anchor.visible = s.moonlets > 0.02;
        world.anchor.position.set(Math.cos(at) * world.a, 0, -Math.sin(at) * world.a);
        world.mesh.scale.setScalar(Math.max(0.001, world.radius * s.moonlets));
        world.setSkin(0);
        world.material.uniforms.heat.value = 1;
      }

      // Earth's bulge points a little ahead of the Moon. Its size is hugely exaggerated.
      bulge.visible = s.bulge > 0.01;
      bulge.rotation.y = angle + 0.3;
      bulge.material.uniforms.opacity.value = s.bulge;
      path.scale.setScalar(Math.max(0.001, s.moonAt));
      fade(path, s.orbit * 0.5);
      fade(oldPath, s.bulge * 0.6);
      laser.visible = s.laser > 0.01;
      laser.material.opacity = s.laser * (0.4 + 0.25 * Math.sin(time * 1.5));
      laser.rotation.y = angle;
      laser.position.set(Math.cos(angle) * EARTH_RADIUS, 0, -Math.sin(angle) * EARTH_RADIUS);
      laser.scale.setScalar(Math.max(0.001, s.moonAt - EARTH_RADIUS - s.moon));
    },
  };
}

/** Soft swells of light on the near side, where large rocks strike. Spots are random. */
function createBursts(ctx) {
  const random = createRandom(385);
  const group = new THREE.Group();
  const spots = Array.from({ length: 6 }, (_, i) => {
    const glow = createGlow(ctx.sprites.glow, '#ffb875', 1, 0);
    direction(random.range(-50, 50), random.range(-70, 70), glow.position).multiplyScalar(1.02);
    group.add(glow);
    return { glow, rate: random.range(0.07, 0.12), start: i / 6, size: random.range(0.5, 1.1) };
  });
  return {
    group,
    update(time, amount) {
      group.visible = amount > 0.01;
      if (!group.visible) return;
      for (const { glow, rate, start, size } of spots) {
        const pulse = softPulse((start + time * rate) % 1);
        glow.scale.setScalar(size * (0.4 + pulse));
        glow.material.opacity = pulse * amount * 0.9;
      }
    },
  };
}
