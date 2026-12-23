// Where a point on a globe lands on the screen, and whether you can see it.
// Pure math on plain arrays: Node can test it, and the 2D view never has to
// download Three.js for it.
//
// Matrices are 16 numbers in column order, exactly what three.js keeps in
// `matrix.elements`. In a body's own space the globe is a unit sphere with +Y
// north and longitude 0 on +X, matching place() in src/scene/surfaces.js.

import { RAD, clamp, wrapAngle } from './orbits.js';

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** Latitude and longitude in degrees, east positive. Height 1 is the surface. */
export function surfaceVector(lat, lon, height = 1) {
  const flat = Math.cos(lat * RAD) * height;
  return [flat * Math.cos(lon * RAD), Math.sin(lat * RAD) * height, -flat * Math.sin(lon * RAD)];
}

/** An anchor is { lat, lon, height? } on the globe, or { ring, lon? } in the ring plane, in planet radii. */
export function anchorVector(anchor) {
  return anchor.ring ? surfaceVector(0, anchor.lon ?? 0, anchor.ring) : surfaceVector(anchor.lat, anchor.lon, anchor.height);
}

export function transformPoint(m, [x, y, z]) {
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
    m[3] * x + m[7] * y + m[11] * z + m[15],
  ];
}

/** The reverse of transformPoint for a matrix that only moves, turns and scales. */
export function toLocal(m, world) {
  const [x, y, z] = [world[0] - m[12], world[1] - m[13], world[2] - m[14]];
  const [a, b, c, d, e, f, g, h, i] = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]];
  const [A, B, C] = [e * i - f * h, f * g - d * i, d * h - e * g];
  const determinant = a * A + b * B + c * C;
  return [
    (A * x + (c * h - b * i) * y + (b * f - c * e) * z) / determinant,
    (B * x + (a * i - c * g) * y + (c * d - a * f) * z) / determinant,
    (C * x + (b * g - a * h) * y + (a * e - b * d) * z) / determinant,
  ];
}

/** True when a ball stands between the eye and the point. */
export function blockedBy(eye, point, center, radius) {
  const ray = minus(point, eye);
  const from = minus(eye, center);
  const a = dot(ray, ray);
  const b = dot(from, ray);
  const root = b * b - a * (dot(from, from) - radius * radius);
  if (root <= 0 || a === 0) return false;
  const near = (-b - Math.sqrt(root)) / a;
  return near > 0 && near < 1;
}

/**
 * How squarely a surface point faces the eye, both in the globe's own space:
 * 1 is head-on, 0 is the edge of the disk and below 0 is the far side.
 */
export function facing(local, eye) {
  const toEye = minus(eye, local);
  return (dot(local, eye) - dot(local, local)) / (Math.hypot(...toEye) * Math.hypot(...local) || 1);
}

// A pin hides a little before the true edge. The gap between the two values
// stops a pin that sits right on the edge from flickering.
const APPEAR = 0.12;
const STAY = 0.05;

/**
 * Screen spots for the points you can see. Everything on the far side, behind
 * another world or behind the camera is left out.
 * points: [{ id, anchor }], occluders: [{ center: [x, y, z], radius }]
 */
export function projectPoints({ points, matrix, view, projection, eye, width, height, occluders = [], shown = new Set() }) {
  const localEye = toLocal(matrix, eye);
  const spots = [];
  for (const point of points) {
    const local = anchorVector(point.anchor);
    const onSurface = Math.hypot(...local) <= 1.001;
    const front = onSurface ? facing(local, localEye) : 1;
    if (onSurface ? front < (shown.has(point.id) ? STAY : APPEAR) : blockedBy(localEye, local, [0, 0, 0], 1)) continue;
    const world = transformPoint(matrix, local);
    if (occluders.some(({ center, radius }) => blockedBy(eye, world, center, radius))) continue;
    const clip = transformPoint(projection, transformPoint(view, world));
    if (clip[3] <= 0) continue;
    spots.push({
      id: point.id,
      priority: point.priority ?? 2,
      facing: front,
      x: ((clip[0] / clip[3]) * 0.5 + 0.5) * width,
      y: ((-clip[1] / clip[3]) * 0.5 + 0.5) * height,
    });
  }
  return spots;
}

/** Radius of the drawn globe in screen pixels. */
export function diskRadius({ projection, height, radius, distance }) {
  return (radius * projection[5] * height) / (2 * Math.max(distance, 1e-6));
}

const overlaps = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const inside = (box, bounds) => box[0] >= bounds.left && box[2] <= bounds.right && box[1] >= bounds.top && box[3] <= bounds.bottom;
const around = ({ x, y }, half) => [x - half, y - half, x + half, y + half];

/**
 * Gives each pin a full-size tap target that never overlaps another one. Pins
 * that would collide shrink to a dot until you zoom in; the list still has them.
 * Returns Map(id -> { x, y, full }).
 */
export function layoutPins({ spots, bounds, blocked = [], size = 44, pinned = null, shown = new Set() }) {
  const rank = (spot) => (spot.id === pinned ? 0 : shown.has(spot.id) ? 1 : 2);
  const ordered = [...spots].sort((a, b) => rank(a) - rank(b) || a.priority - b.priority || b.facing - a.facing);
  const taken = [];
  const placed = new Map();
  for (const spot of ordered) {
    const box = around(spot, size / 2);
    if (!inside(box, bounds) || blocked.some((other) => overlaps(box, other))) continue;
    const full = !taken.some((other) => overlaps(box, other));
    if (full) taken.push(box);
    placed.set(spot.id, { x: spot.x, y: spot.y, priority: spot.priority, full });
  }
  return placed;
}

/** Picks the few names that fit beside their pins. Returns Map(id -> 'right' | 'left'). */
export function layoutNames({ placed, widths, bounds, blocked = [], limit = 3, wanted = [], shown = new Set(), size = 44 }) {
  const full = [...placed].filter(([, pin]) => pin.full);
  const boxes = full.map(([id, pin]) => [id, around(pin, size / 2 - 6)]);
  const rank = (id) => (wanted.includes(id) ? wanted.indexOf(id) : shown.has(id) ? wanted.length : wanted.length + 1);
  const ordered = full.sort(([a, p], [b, q]) => rank(a) - rank(b) || p.priority - q.priority);
  const names = new Map();
  const taken = [];
  for (const [id, pin] of ordered) {
    if (names.size >= limit && !wanted.includes(id)) continue;
    const width = widths.get(id) ?? 0;
    if (!width) continue;
    const start = size / 2 - 4;
    for (const side of ['right', 'left']) {
      const left = side === 'right' ? pin.x + start : pin.x - start - width;
      const box = [left, pin.y - 15, left + width, pin.y + 15];
      if (!inside(box, bounds) || [...blocked, ...taken].some((other) => overlaps(box, other))) continue;
      if (boxes.some(([other, area]) => other !== id && overlaps(box, area))) continue;
      taken.push(box);
      names.set(id, side);
      break;
    }
  }
  return names;
}

/** The full-size pin under a tap, or null so the globe can handle the tap itself. */
export function pickPin(placed, x, y, reach = 24) {
  let best = null;
  for (const [id, pin] of placed) {
    const distance = Math.hypot(pin.x - x, pin.y - y);
    if (pin.full && distance <= reach && (!best || distance < best.distance)) best = { id, distance };
  }
  return best?.id ?? null;
}

/**
 * Degrees the camera still has to turn and tilt to face a point. Both vectors
 * start at the globe's center. Poles are viewed at a slant, never straight down.
 */
export function turnToward(eye, point) {
  const angles = ([x, y, z]) => ({ theta: Math.atan2(x, z), phi: Math.acos(clamp(y / (Math.hypot(x, y, z) || 1), -1, 1)) });
  const from = angles(eye);
  const to = angles(point);
  return {
    turn: wrapAngle(to.theta - from.theta) / RAD,
    tilt: (clamp(to.phi, 35 * RAD, 145 * RAD) - from.phi) / RAD,
  };
}
