// All the Dynamic Earth diagrams, and how to turn one into a picture.
// No DOM here, so every frame can be drawn and checked in Node.

import { GROUND_DIAGRAMS } from './earth-diagrams-ground.js';
import { SKY_DIAGRAMS } from './earth-diagrams-sky.js';
import { WATER_DIAGRAMS } from './earth-diagrams-water.js';
import { H, W, escapeText, kit } from './kit.js';
import { clamp } from './motion-kit.js';

export { MAP, mapLand, mapPoint } from './earth-diagrams-water.js';

export const EARTH_DIAGRAMS = Object.freeze({ ...GROUND_DIAGRAMS, ...SKY_DIAGRAMS, ...WATER_DIAGRAMS });

/** Seconds that one step takes at normal speed: long enough to read a line of text. */
const STEP_SECONDS = 6;
export const lengthOf = (mode) => mode.stages.length * STEP_SECONDS;

/** Which step a time belongs to. */
export const stageAt = (mode, t) => Math.max(0, mode.stages.findLastIndex(([start]) => t >= start - 1e-9));

/** The moment that shows a step best: near its end, once things have moved into place. */
export function stillAt(mode, index) {
  const start = mode.stages[index][0];
  const next = mode.stages[index + 1]?.[0];
  return next === undefined ? 1 : start + (next - start) * 0.75;
}

/**
 * Draws a mode once. `frame(t)` is the moving layer for a time from 0 to 1, and
 * `svg(t)` is the whole picture. Gradients are made once, so playing only swaps the layer.
 */
export function drawing(mode, prefix) {
  const k = kit(prefix);
  const scene = mode.scene(k);
  const frame = (t) => scene.move(clamp(t));
  return {
    frame,
    svg: (t = 0) => `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${escapeText(mode.alt)}" xmlns="http://www.w3.org/2000/svg"><defs>${k.defs.join('')}</defs>${scene.back}<g data-moving="">${frame(t)}</g></svg>`,
  };
}
