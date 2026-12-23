// Building blocks shared by every stage.

import * as THREE from 'three';
import { RAD, TAU, lapProgress, orbitPosition, turnBlur } from '../lib/orbits.js';
import {
  applySurface, atmosphereMaterial, orbitMaterial, planetMaterial, pointsMaterial, ringMaterial, starMaterial,
} from './materials.js';

const FINE_SPHERE = new THREE.SphereGeometry(1, 112, 72);
const SMALL_SPHERE = new THREE.SphereGeometry(1, 56, 36);
export const sphereFor = (radius) => (radius >= 1.4 ? FINE_SPHERE : SMALL_SPHERE);

/** Small seeded generator, so every visit draws the same sky. */
export function createRandom(seed) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const gauss = () => (next() + next() + next() + next() - 2) * 0.87;
  return { next, gauss, range: (min, max) => min + (max - min) * next() };
}

function canvasTexture(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Glow, sunbeam and cloud sprites, drawn once with the 2D canvas. */
export function createSprites() {
  const glow = canvasTexture(256, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    for (let i = 0; i <= 12; i += 1) {
      const t = i / 12;
      g.addColorStop(t, `rgba(255,255,255,${((1 - t) ** 3.2).toFixed(4)})`);
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
  const beams = canvasTexture(512, (ctx, s) => {
    const random = createRandom(41);
    ctx.translate(s / 2, s / 2);
    for (let i = 0; i < 90; i += 1) {
      const length = s * random.range(0.2, 0.49);
      const width = random.range(0.006, 0.03);
      const angle = random.next() * TAU;
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, length);
      g.addColorStop(0, `rgba(255,255,255,${random.range(0.05, 0.13).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, length, angle - width, angle + width);
      ctx.closePath();
      ctx.fill();
    }
  });
  const puff = canvasTexture(256, (ctx, s) => {
    const random = createRandom(97);
    for (let i = 0; i < 130; i += 1) {
      const reach = Math.abs(random.gauss()) * s * 0.3;
      const angle = random.next() * TAU;
      const x = s / 2 + Math.cos(angle) * reach;
      const y = s / 2 + Math.sin(angle) * reach;
      const r = Math.min(random.range(0.05, 0.2) * s, s / 2 - Math.hypot(x - s / 2, y - s / 2));
      if (r <= 2) continue;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,0.075)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
  return { glow, beams, puff };
}

export function createGlow(texture, color, size, opacity = 1) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texture, color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  }));
  sprite.scale.setScalar(size);
  return sprite;
}

/** A star: animated surface, inner glow, wide halo and soft beams. */
export function createStar(ctx, { radius, hot, mid, cool, halo, scale, boost, contrast, glow = 1 }) {
  const anchor = new THREE.Group();
  const material = starMaterial(ctx.shared, { hot, mid, cool, scale, boost, contrast });
  const mesh = new THREE.Mesh(sphereFor(radius), material);
  mesh.scale.setScalar(radius);
  const inner = createGlow(ctx.sprites.glow, halo, radius * 4.6, 0.95 * glow);
  const outer = createGlow(ctx.sprites.glow, halo, radius * 13, 0.34 * glow);
  const beams = createGlow(ctx.sprites.beams, halo, radius * 9, 0.6 * glow);
  anchor.add(mesh, inner, outer, beams);
  return {
    anchor, mesh, material, inner, outer, beams,
    update(time) {
      mesh.rotation.y = time * 0.03;
      beams.material.rotation = time * 0.008;
    },
  };
}

/** A lit, textured world with optional air and rings. `light` is { value: Vector3 }. */
export function createPlanet(ctx, spec, light, priority = 1) {
  const anchor = new THREE.Group();
  const tilt = new THREE.Group();
  tilt.rotation.x = (spec.tilt ?? 0) * RAD;
  anchor.add(tilt);
  const { radius } = spec;
  const isEarth = spec.surface.kind === 'earth';
  const fades = [];

  let ring = null;
  if (spec.ring) {
    ring = {
      center: anchor.position,
      normal: new THREE.Vector3(0, 1, 0).applyEuler(tilt.rotation),
      inner: spec.ring.inner * radius,
      outer: spec.ring.outer * radius,
    };
  }
  const material = planetMaterial({
    color: spec.surface.colors[0],
    light,
    bump: spec.bump,
    ambient: spec.ambient ?? (isEarth ? [0.1, 0.13, 0.2] : undefined),
    wrap: spec.wrap ?? (isEarth ? 0.34 : 0.18),
    rim: spec.atmosphere?.color,
    rimStrength: spec.atmosphere ? spec.atmosphere.strength * 0.7 : 0,
    earth: isEarth,
    ring,
    morph: spec.morph,
  });
  const mesh = new THREE.Mesh(sphereFor(radius), material);
  const [wide, tall, deep] = spec.stretch ?? [1, 1, 1];
  mesh.scale.set(wide, tall, deep).multiplyScalar(radius);
  tilt.add(mesh);
  fades.push((amount) => {
    material.uniforms.opacity.value = amount;
    material.transparent = amount < 1;
  });
  ctx.baker.request(spec.surface, (texture) => applySurface(material, texture), priority);
  if (isEarth) {
    ctx.baker.request({ kind: 'earthsky', size: 2048 }, (texture) => { material.uniforms.skyMap.value = texture; }, priority);
  }
  if (spec.morph) {
    ctx.baker.request(spec.morph, (texture) => { material.uniforms.mapB.value = texture; }, priority);
  }

  if (spec.atmosphere) {
    const outer = radius * spec.atmosphere.size;
    const air = new THREE.Mesh(sphereFor(radius), atmosphereMaterial({
      center: anchor.position, light, color: spec.atmosphere.color, inner: radius * 0.985, outer, strength: spec.atmosphere.strength,
    }));
    air.scale.setScalar(outer * 1.01);
    anchor.add(air);
    fades.push((amount) => { air.material.uniforms.strength.value = spec.atmosphere.strength * amount; });
  }
  if (ring) {
    const rings = new THREE.Mesh(new THREE.RingGeometry(ring.inner, ring.outer, 180, 1), ringMaterial({
      center: anchor.position, light, planetRadius: radius, inner: ring.inner, outer: ring.outer, colors: spec.ring.colors,
    }));
    rings.rotation.x = -Math.PI / 2;
    tilt.add(rings);
    fades.push((amount) => { rings.material.uniforms.opacity.value = amount; });
  }
  if (spec.thinRing) {
    const { inner, outer, color } = spec.thinRing;
    const rings = new THREE.Mesh(
      new THREE.RingGeometry(inner * radius, outer * radius, 140, 1),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }),
    );
    rings.rotation.x = -Math.PI / 2;
    tilt.add(rings);
    fades.push((amount) => { rings.material.opacity = 0.32 * amount; });
  }
  return {
    anchor, tilt, mesh, material,
    /** Points the globe. When it spins too fast to follow, it is drawn as a long exposure. */
    turn(angle, turnsPerSecond = 0) {
      const blur = turnBlur(turnsPerSecond);
      mesh.rotation.y = angle;
      material.uniforms.smear.value = blur;
      if (spec.stretch) { // The outline of an egg shape has to blur too.
        const round = (wide + deep) / 2;
        mesh.scale.set(wide + (round - wide) * blur, tall, deep + (round - deep) * blur).multiplyScalar(radius);
      }
    },
    /** Fades the whole world with its air and rings. 1 is solid and 0 is hidden. */
    fade(amount) {
      anchor.visible = amount > 0;
      for (const run of fades) run(amount);
    },
  };
}

/** A line or thin ribbon that follows the exact path used by orbitPosition(). */
export function createOrbitPath(orbit, { color = '#5f8fd0', base, trail, width = 0, steps = 300 } = {}) {
  const lapOrbit = { ...orbit, phase: 0, period: 1 };
  const positions = [];
  const laps = [];
  const index = [];
  const point = { x: 0, y: 0, z: 0 };
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    orbitPosition(lapOrbit, t, point);
    if (width) {
      const length = Math.hypot(point.x, point.z) || 1;
      const ox = (point.x / length) * width * 0.5;
      const oz = (point.z / length) * width * 0.5;
      positions.push(point.x - ox, point.y, point.z - oz, point.x + ox, point.y, point.z + oz);
      laps.push(t, t);
      if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    } else {
      positions.push(point.x, point.y, point.z);
      laps.push(t);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('lap', new THREE.Float32BufferAttribute(laps, 1));
  if (width) geometry.setIndex(index);
  const material = orbitMaterial({ color, base, trail });
  const object = width ? new THREE.Mesh(geometry, material) : new THREE.Line(geometry, material);
  object.frustumCulled = false;
  return { object, material, update(days) { material.uniforms.head.value = lapProgress(orbit, days); } };
}

/** Builds a point cloud. `make(i)` returns [x, y, z, size, color]. */
export function createPoints(ctx, count, make, options) {
  const position = new Float32Array(count * 3);
  const tint = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const color = new THREE.Color();
  for (let i = 0; i < count; i += 1) {
    const [x, y, z, s, c] = make(i);
    position.set([x, y, z], i * 3);
    size[i] = s;
    color.set(c);
    tint.set([color.r, color.g, color.b], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geometry.setAttribute('tint', new THREE.BufferAttribute(tint, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const points = new THREE.Points(geometry, pointsMaterial(ctx.shared, options));
  points.frustumCulled = false;
  return points;
}

const inward = new THREE.Vector3();
const untilt = new THREE.Quaternion();

/** The angle about an upright axis that points +X back at whatever `offset` is measured from. */
export const facingAngle = (offset) => Math.atan2(offset.z, -offset.x);

/** Turns a tidally locked world about its own axis so its +X side faces the thing it orbits. */
export function faceToward(planet, offset, turnsPerSecond) {
  inward.copy(offset).applyQuaternion(untilt.copy(planet.tilt.quaternion).invert());
  planet.turn(facingAngle(inward), turnsPerSecond);
}

/** Frees everything a stage created. Shared sphere geometry is left alone. */
export function disposeTree(root) {
  root.traverse((node) => {
    if (node.geometry && node.geometry !== FINE_SPHERE && node.geometry !== SMALL_SPHERE) node.geometry.dispose();
    if (node.material) for (const m of [].concat(node.material)) m.dispose();
  });
}
