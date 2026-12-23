// Earth through time: one globe that changes its surface, ice, air and neighbors.
// Before 240 million years ago the land is invented. After that it is a published
// PALEOMAP reconstruction, except for today's hand-simplified coasts.

import * as THREE from 'three';
import { createPoser, poseLine } from '../../lib/timelapse.js';
import { createGlow, createPlanet, faceToward } from '../factory.js';
import { createGlobe, createRain, direction, facingTurn, lapseBody, rgb, rockMesh, setNote, sideLight } from './common.js';

const HEART = 'lapse-earth';
const RADIUS = 4;
// Read off the 66-million-year map, where the crater site lies east of today's longitude.
export const STRIKE = Object.freeze({ lat: 23.5, lon: -71.5 });

const paleo = (colors, params, seed) => ({ surface: { kind: 'paleo', size: 2048, colors, params: [...params, 0], seed } });
const map = (ma) => ({ map: ma });
// The last four invented worlds share one seed, so the land stays put as it changes.
export const EARTH_SKINS = [
  { surface: { kind: 'lava', size: 1024, colors: ['#4a3530', '#8a5f4c', '#ff7a26'], seed: 3 } },
  paleo(['#173f4a', '#4a4440', '#3f7f80', '#2f2c2b'], [-0.155, 0, 0.5], 103),
  paleo(['#1c4a48', '#8a5a3c', '#5a9a78', '#6a4a38'], [-0.125, 0, 0.6], 105),
  paleo(['#17457a', '#a8623c', '#3f8fae', '#8a4a30'], [-0.09, 0, 0.6], 107),
  paleo(['#12406f', '#9a6a46', '#3f93b0', '#7a5236'], [-0.05, 0, 0.6], 111),
  paleo(['#124a80', '#a4744c', '#56b4c4', '#84583a'], [-0.082, 0, 0.9], 111),
  paleo(['#12487c', '#97815a', '#46a0ba', '#7c6440'], [-0.052, 0.55, 0.7], 111),
  paleo(['#12487c', '#7f8a50', '#46a0ba', '#6a6a3c'], [-0.045, 1.15, 0.7], 111),
  ...[240, 200, 145, 100, 66, 45, 15, 0].map(map),
  { surface: { kind: 'earth', size: 2048, seed: 0, colors: ['#1d5fa8', '#3b7d46', '#ffffff'] } },
];
const skinOf = (ma) => EARTH_SKINS.findIndex((skin) => skin.map === ma);
/** From this surface on the globe wears a map of today, so today's coordinates fit it. */
const FIRST_MODERN = skinOf(0);

const CLEAR = rgb('#58aaff');
const BASE = {
  distance: 14.5, skin: 0, face: 0, heat: 0, rain: 0, air: CLEAR, breath: 1.1, clouds: 0.8, tint: rgb('#ffffff'),
  iceNorth: 120, iceSouth: 120, sheets: 0, dust: 0, rock: 0, moon: 1, moonAt: 23, lights: 0,
};
const AFTER = { rock: 2 }; // The strike is over, and must not run backward.

// The Moon stays outside the camera's distance, so it never slides across the view.
export const EARTH_POSES = poseLine(BASE, [
  { distance: 16, heat: 1, rain: 1, air: rgb('#ff8a4a'), breath: 0.6, clouds: 0, moon: 0.001, moonAt: 18.5 },
  { skin: 1, rain: 0.25, air: rgb('#d8c8a8'), breath: 0.8, clouds: 1.15, tint: rgb('#d9cfc0'), moonAt: 18.5 },
  { skin: 2, air: rgb('#ffa860'), breath: 0.95, clouds: 0.6, tint: rgb('#ffe2c4'), moonAt: 19.5 },
  { skin: 3, air: rgb('#8fc4e8'), breath: 0.95, moonAt: 20.5 },
  {
    skin: 4, iceNorth: -30, iceSouth: -30, air: rgb('#c4e4ff'), breath: 1.1, clouds: 0.3, moonAt: 21.4,
    variants: { full: {}, belt: { iceNorth: 14, iceSouth: 14 } },
  },
  { skin: 4, moonAt: 21.6 },
  { skin: 5, moonAt: 21.8 },
  { skin: 6, moonAt: 22 },
  { skin: 7, iceSouth: 58, moonAt: 22.2 },
  { skin: skinOf(240), face: 12, clouds: 0.42, moonAt: 22.4 },
  { skin: skinOf(200), face: 0, clouds: 0.42, moonAt: 22.5 },
  { skin: skinOf(100), face: -18, clouds: 0.42, moonAt: 22.7 },
  { ...AFTER, rock: 1, skin: skinOf(66), face: STRIKE.lon - 6, clouds: 0.3, dust: 0.62, moonAt: 22.8 },
  { ...AFTER, skin: skinOf(45), face: 30, clouds: 0.42, moonAt: 22.9 },
  { ...AFTER, skin: skinOf(0), face: -38, iceNorth: 74, sheets: 1, clouds: 0.35 },
  { ...AFTER, skin: EARTH_SKINS.length - 1, face: -30, clouds: 1, lights: 1 },
]);

export function createEarthLapse(ctx) {
  const group = new THREE.Group();
  const light = sideLight();
  const sunlight = new THREE.DirectionalLight('#fff3df', 3);
  sunlight.position.copy(light.value);
  group.add(sunlight, new THREE.AmbientLight('#8fa8d8', 0.6));

  const globe = createGlobe(ctx, { radius: RADIUS, light, skins: EARTH_SKINS, air: { size: 1.2, clouds: true }, ambient: [0.1, 0.13, 0.2], wrap: 0.34, priority: 7 });
  group.add(globe.anchor);
  const moon = createPlanet(ctx, { radius: 0.75, bump: 0.06, surface: { kind: 'moon', colors: ['#6f6d6b', '#bdb9b2', '#e8e4dc'], seed: 1 } }, light, 3);
  group.add(moon.anchor);
  const rain = createRain(ctx.low ? 22 : 40, RADIUS, 4540);
  group.add(rain.mesh);

  // The asteroid belongs to the turning globe, so it always meets the same spot.
  const site = direction(STRIKE.lat, STRIKE.lon).multiplyScalar(RADIUS * 1.01);
  const start = direction(STRIKE.lat + 26, STRIKE.lon + 24).multiplyScalar(RADIUS * 3.4);
  const rock = rockMesh(1, { emissive: '#7a2a08' });
  const trail = createGlow(ctx.sprites.glow, '#ffb066', 1.2, 0);
  const flash = createGlow(ctx.sprites.glow, '#ffd9a0', 5, 0);
  flash.position.copy(site).multiplyScalar(1.02);
  globe.turn.add(rock, trail, flash);
  const place = new THREE.Object3D();

  const body = lapseBody(HEART, { elevation: 15, radius: RADIUS, distance: EARTH_POSES[0].pose.distance });
  // For points of interest: whose pins fit here, and what can pass in front of them.
  body.world = 'earth';
  body.passing = [{ position: moon.anchor.position, radius: 0.75 }];
  /** Pins need a mesh, so older and half-blended globes, or a map that did not load, offer none. */
  const pinMesh = (skin) => (skin >= FIRST_MODERN && ![Math.floor(skin), Math.ceil(skin)].some((i) => globe.slots[i].failed) ? globe.mesh : null);
  const landNote = { text: '', position: new THREE.Vector3(0, -4.9, 0), near: HEART, hidden: true };
  const moonNote = { text: 'Moon, not to scale', position: moon.anchor.position, near: HEART, hidden: true };
  const poser = createPoser(EARTH_POSES);

  function describe(stage) {
    const skin = globe.slots[Math.round(EARTH_POSES[stage].pose.skin)];
    let text = 'Land shapes are invented';
    if (stage === 0) text = 'Young Earth, imagined';
    else if (skin.failed) text = 'The map for this time did not load';
    else if (stage === EARTH_POSES.length - 1) text = 'Today, simplified coasts';
    else if (skin.map === 0) text = 'Today’s map, with ice drawn on';
    else if (skin.map) text = `Published map: ${skin.map} million years ago`;
    setNote(landNote, text, true);
    setNote(moonNote, moonNote.text, stage > 0);
  }

  return {
    group, bodies: new Map([[HEART, body]]), overview: body, notes: [landNote, moonNote], maxDistance: 70,
    setMoment({ segment, choices, instant }) { poser.set(segment, choices, instant); },
    update({ dt, time }) {
      const s = poser.read(dt);
      body.focusDistance = s.distance;
      describe(poser.segment.active);

      globe.setSkin(s.skin);
      body.mesh = pinMesh(s.skin);
      globe.setAir(s.air, s.breath);
      // A slow sway, not a full spin, so the land being described stays in view.
      globe.turn.rotation.y = facingTurn(s.face) + Math.sin(time * 0.1) * 0.5;
      const u = globe.material.uniforms;
      u.heat.value = s.heat;
      u.clouds.value = s.clouds;
      u.cloudTint.value.fromArray(s.tint);
      u.skyShift.value = (time * 0.0025) % 1;
      u.lights.value = s.lights;
      u.ice.value.set(s.iceNorth, s.iceSouth);
      u.sheets.value = s.sheets;
      u.dust.value = s.dust;
      rain.update(time, s.rain);

      const angle = 0.4 + time * 0.06;
      moon.anchor.visible = s.moon > 0.02;
      moon.anchor.position.set(Math.cos(angle) * s.moonAt, Math.sin(angle) * 0.6, -Math.sin(angle) * s.moonAt);
      moon.mesh.scale.setScalar(Math.max(0.001, 0.75 * s.moon));
      faceToward(moon, moon.anchor.position);

      // rock: 0 far away, 0.9 touches down, 1 just after, 2 long over.
      const fall = THREE.MathUtils.clamp(s.rock / 0.9, 0, 1);
      const falling = fall > 0.02 && fall < 1;
      rock.visible = falling;
      place.position.lerpVectors(start, site, fall);
      place.rotation.set(fall * 9, fall * 5, 0);
      place.scale.setScalar(0.11);
      place.updateMatrix();
      rock.setMatrixAt(0, place.matrix);
      rock.instanceMatrix.needsUpdate = true;
      trail.visible = falling;
      trail.position.copy(place.position);
      trail.material.opacity = 0.75 * fall;
      const burst = THREE.MathUtils.smoothstep(s.rock, 0.86, 0.96) * (1 - THREE.MathUtils.smoothstep(s.rock, 1, 1.5));
      flash.visible = burst > 0.01;
      flash.material.opacity = burst * 0.85;
      flash.scale.setScalar(2.5 + burst * 3.5);
    },
  };
}
