// Helpers for the Dynamic Earth diagrams: drawings that depend only on a time from 0 to 1.
// The same time always gives the same picture, so a diagram can be paused, dragged,
// stepped through without motion, or checked in Node. No DOM, no clock, no randomness.

import { circle, escapeText, group, n, stroke } from './kit.js';

export const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const mix = (from, to, share) => from + (to - from) * share;
/** 0 before `from`, 1 after `to`, and a smooth climb between them. */
export const phase = (t, from, to) => { const x = clamp((t - from) / (to - from)); return x * x * (3 - 2 * x); };
export const wrap = (value) => ((value % 1) + 1) % 1;
export const TURN = Math.PI * 2;

/** Large outlined words that stay readable over any part of a picture. */
export const tag = (x, y, text, { size = 25, fill = '#f5f9ff', anchor = 'middle', show = 1 } = {}) => (show <= 0.02 ? '' :
  `<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-weight="700" fill="${fill}" stroke="#06101f" stroke-width="5" paint-order="stroke" stroke-linejoin="round" text-anchor="${anchor}" opacity="${n(show * 10) / 10}">${escapeText(text)}</text>`);

export function arrow(x1, y1, x2, y2, color = '#fff', width = 6, show = 1) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (show <= 0.02 || length < 1) return '';
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const size = width * 2.1;
  const [bx, by] = [x2 - ux * size, y2 - uy * size];
  return group(`opacity="${show.toFixed(2)}"`, stroke(`M${n(x1)} ${n(y1)}L${n(bx)} ${n(by)}`, color, width),
    `<path d="M${n(x2)} ${n(y2)}L${n(bx - uy * size * 0.75)} ${n(by + ux * size * 0.75)}L${n(bx + uy * size * 0.75)} ${n(by - ux * size * 0.75)}Z" fill="${color}"/>`);
}

/** A line through many points. */
export const line = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join('');
/** Samples a function of x as a line. */
export const curve = (from, to, count, height) => line(Array.from({ length: count + 1 }, (_, i) => { const x = mix(from, to, i / count); return [x, height(x)]; }));

/** A point part of the way along a list of points, by distance. */
export function along(points, share) {
  const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
  let left = clamp(share) * lengths.reduce((sum, length) => sum + length, 0);
  for (let i = 0; i < lengths.length; i += 1) {
    if (left <= lengths[i] || i === lengths.length - 1) {
      const part = lengths[i] ? clamp(left / lengths[i]) : 0;
      return [mix(points[i][0], points[i + 1][0], part), mix(points[i][1], points[i + 1][1], part)];
    }
    left -= lengths[i];
  }
  return points[0];
}

/** Dots that drift along a path and fade at both ends, so nothing pops or blinks. */
export function flow(points, t, { count = 8, laps = 2, r = 6, color = '#fff', show = 1 } = {}) {
  if (show <= 0.02) return '';
  return Array.from({ length: count }, (_, i) => {
    const at = wrap(i / count + t * laps);
    const [x, y] = along(points, at);
    return circle(x, y, r, color, `opacity="${(show * Math.min(1, at * 6, (1 - at) * 6)).toFixed(2)}"`);
  }).join('');
}

/** Repeats a shape with a steady, unhurried wobble. */
export const sway = (t, cycles, size = 1, offset = 0) => Math.sin(t * cycles * TURN + offset) * size;
