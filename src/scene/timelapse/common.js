// Shared parts of the three time-lapse stages.

import * as THREE from 'three';
import { RAD, TAU } from '../../lib/orbits.js';
import { applyMap, createSkins } from './skins.js';
import { createRandom, sphereFor } from '../factory.js';
import { atmosphereMaterial } from '../materials.js';
import { globeMaterial } from './materials.js';

export const VIEW_AZIMUTH = -72;
/** Light for scenes without a star in view: front left, slightly above. */
export const sideLight = () => ({ value: new THREE.Vector3(-60, 26, 70) });
export const rgb = (hex) => new THREE.Color(hex).toArray();
/** Turns a globe so that this longitude faces the opening camera. */
export const facingTurn = (lon) => (VIEW_AZIMUTH - lon) * RAD;

/** Unit direction for a latitude and longitude, matching the painted surfaces. */
export function direction(lat, lon, out = new THREE.Vector3()) {
  const flat = Math.cos(lat * RAD);
  return out.set(flat * Math.cos(lon * RAD), Math.sin(lat * RAD), -flat * Math.sin(lon * RAD));
}

/**
 * The one thing the camera looks at. Its distance follows the current pose, and
 * `dolly` asks the engine to move in or out with it. Hidden from the tap layer,
 * because a time-lapse has nowhere to fly to.
 */
export function lapseBody(id, { elevation, radius, distance }) {
  return {
    id, position: new THREE.Vector3(), radius, azimuth: VIEW_AZIMUTH, elevation, labels: 'never', hidden: true, dolly: true,
    focusDistance: distance,
    get reach() { return this.focusDistance * 1.25; },
  };
}

export function setNote(note, text, shown) {
  note.hidden = !shown;
  if (!shown || note.text === text) return;
  note.text = text;
  note.changed = true;
}

/** A globe with a list of surfaces. `setSkin(2.5)` shows an even mix of two of them. */
export function createGlobe(ctx, { radius, light, skins, air = null, bump, ambient, wrap, priority = 6 }) {
  const anchor = new THREE.Group();
  const turn = new THREE.Group();
  const material = globeMaterial({ light, bump, ambient, wrap, air: Boolean(air) });
  const mesh = new THREE.Mesh(sphereFor(radius), material);
  mesh.scale.setScalar(radius);
  turn.add(mesh);
  anchor.add(turn);
  const slots = createSkins(ctx, skins, priority);

  let sky = null;
  if (air) {
    sky = new THREE.Mesh(sphereFor(radius), atmosphereMaterial({ center: anchor.position, light, color: '#ffffff', inner: radius * 0.985, outer: radius * air.size, strength: 0 }));
    sky.scale.setScalar(radius * air.size * 1.01);
    anchor.add(sky);
    if (air.clouds) ctx.baker.request({ kind: 'earthsky', size: 2048 }, (texture) => { material.uniforms.skyMap.value = texture; }, priority - 1);
  }

  return {
    anchor, turn, mesh, material, slots,
    setSkin(value) {
      const from = Math.min(Math.floor(value), slots.length - 1);
      const to = Math.min(from + 1, slots.length - 1);
      applyMap(material, slots[from], slots[to], value - from);
    },
    setAir(color, strength) {
      sky.visible = strength > 0.01;
      sky.material.uniforms.color.value.fromArray(color);
      sky.material.uniforms.strength.value = strength;
      material.uniforms.rimColor.value.fromArray(color);
      material.uniforms.rimStrength.value = strength * 0.6;
    },
  };
}

/** Lumpy little rock. Dents depend only on position, so shared corners stay joined. */
export function rockGeometry() {
  const rock = new THREE.IcosahedronGeometry(1, 1);
  const corner = rock.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < corner.count; i += 1) {
    v.fromBufferAttribute(corner, i);
    v.multiplyScalar(0.82 + 0.3 * Math.abs(Math.sin(v.x * 5.1 + v.y * 3.7) * Math.cos(v.z * 4.3 - v.y * 2.1)));
    corner.setXYZ(i, v.x, v.y, v.z);
  }
  rock.computeVertexNormals();
  return rock;
}

export function rockMesh(count, { emissive = '#000000' } = {}) {
  const mesh = new THREE.InstancedMesh(rockGeometry(), new THREE.MeshStandardMaterial({ color: '#8d8178', emissive, roughness: 1, flatShading: true }), count);
  mesh.frustumCulled = false;
  return mesh;
}

/** Rocks that fall onto a globe again and again. Paths are random, not a record. */
export function createRain(count, radius, seed) {
  const random = createRandom(seed);
  const mesh = rockMesh(count, { emissive: '#5a1f08' });
  const drops = Array.from({ length: count }, () => ({
    from: new THREE.Vector3(random.gauss(), random.gauss(), random.gauss() + 0.4).normalize(),
    lean: new THREE.Vector3(random.gauss(), random.gauss(), random.gauss()).multiplyScalar(0.55),
    rate: random.range(0.09, 0.2),
    start: random.next(),
    size: radius * random.range(0.018, 0.06),
    pick: random.next(),
  }));
  const place = new THREE.Object3D();
  return {
    mesh,
    /** amount 0 to 1 sets how many of the rocks are falling. */
    update(time, amount) {
      mesh.visible = amount > 0.01;
      if (!mesh.visible) return;
      drops.forEach((drop, i) => {
        const fall = (drop.start + time * drop.rate) % 1;
        const height = radius * (1 + 3.2 * (1 - fall));
        place.position.copy(drop.from).addScaledVector(drop.lean, 1 - fall).normalize().multiplyScalar(height);
        place.rotation.set(time * drop.rate * 6, i, 0);
        place.scale.setScalar(drop.pick < amount ? drop.size : 0.0001);
        place.updateMatrix();
        mesh.setMatrixAt(i, place.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/** A swell of light that rises and fades gently, never a hard flash. */
export const softPulse = (cycle) => (cycle < 0.4 ? Math.sin((cycle / 0.4) * Math.PI) ** 2 : 0);

/** A flat circle in the orbit plane. Scale it to set the radius. */
export function createRing(color, { dashed = false, opacity = 0.3 } = {}) {
  const points = Array.from({ length: 181 }, (_, i) => new THREE.Vector3(Math.cos((i / 180) * TAU), 0, Math.sin((i / 180) * TAU)));
  const options = { color, transparent: true, opacity, depthWrite: false };
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), dashed ? new THREE.LineDashedMaterial({ ...options, dashSize: 0.03, gapSize: 0.022 }) : new THREE.LineBasicMaterial(options));
  if (dashed) line.computeLineDistances();
  line.frustumCulled = false;
  return line;
}

export function fade(object, opacity) {
  object.visible = opacity > 0.01;
  object.material.opacity = opacity;
}
