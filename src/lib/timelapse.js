// Pure time-lapse timing. No DOM, no Three.js, so Node can test it directly.
//
// A "moment" is a position along a journey: 0 is the first stage marker, 1 the
// second, and so on. Markers are evenly spaced, so a moment is NOT a date.
// Between two markers the picture first holds still, then does one of two things:
//   blend  a drawn in-between, used where a gradual change is a fair picture
//   jump   the scene dims, the clock skips ahead, and the next scene appears
//   cut    the same dimming, but only the viewpoint changes

import { clamp } from './orbits.js';
import { yearsAgo } from '../data/encyclopedia/creatures.js';

/** Share of each interval spent resting on the marker just passed. */
export const HOLD = 0.34;
/** Seconds from one marker to the next at normal pace. */
export const STAGE_SECONDS = 12;
export const PACES = Object.freeze([
  Object.freeze({ id: 'normal', label: 'Normal', rate: 1 }),
  Object.freeze({ id: 'fast', label: 'Fast', rate: 2 }),
  Object.freeze({ id: 'slow', label: 'Slow', rate: 0.5 }),
]);

const FLIP = HOLD + (1 - HOLD) / 2;
const smooth = (t) => t * t * (3 - 2 * t);

export const lastMoment = (lapse) => lapse.stages.length - 1;

export function clampMoment(lapse, value) {
  return clamp(Number.isFinite(value) ? value : 0, 0, lastMoment(lapse));
}

/**
 * What to draw at a moment.
 * from, to   stage indexes to draw between, and `mix` how far along (0 to 1)
 * arriving   true just after a jump, while the new scene settles into place
 * veil       how dark the scene is while time jumps
 * active     the stage whose words are on show
 * target     the marker being approached
 */
export function segmentAt(lapse, value) {
  const moment = clampMoment(lapse, value);
  const from = Math.floor(moment);
  const target = Math.min(from + 1, lastMoment(lapse));
  const still = { moment, from, to: from, mix: 0, veil: 0, arriving: false, kind: 'still', active: from, target };
  const run = clamp((moment - from - HOLD) / (1 - HOLD), 0, 1);
  if (run === 0 || target === from) return still;
  if (lapse.stages[target].enter.kind === 'blend') {
    const mix = smooth(run);
    return { ...still, to: target, mix, kind: 'blend', active: mix >= 0.5 ? target : from };
  }
  const veil = smooth(clamp(1.6 * (1 - Math.abs(2 * run - 1)), 0, 1));
  if (run < 0.5) return { ...still, veil, kind: 'jump' };
  return { ...still, from: target, to: target, mix: smooth(2 * run - 1), veil, arriving: true, kind: 'jump', active: target };
}

/** True when moving between two moments passes a point where the clock skips. */
export function crossesJump(lapse, a, b) {
  const [low, high] = a < b ? [a, b] : [b, a];
  return lapse.stages.some((stage, i) => i > 0 && stage.enter.kind !== 'blend' && low < i - 1 + FLIP && high >= i - 1 + FLIP);
}

/** Large hops and jumps swap the scene. Only neighboring stages glide. */
export function needsCut(lapse, a, b) {
  return Math.abs(b - a) > 1.02 || crossesJump(lapse, a, b);
}

/** Rounds hard, so an in-between frame never looks like a measured date. */
export function roughAge(ma) {
  if (ma >= 1000) return Math.round(ma / 100) * 100;
  if (ma >= 100) return Math.round(ma / 10) * 10;
  return ma >= 1 ? Math.round(ma) : Number(ma.toPrecision(1));
}

/** Age in millions of years, or null where no fair date can be given. */
export function momentAge(lapse, segment) {
  if (segment.kind !== 'blend') return lapse.stages[segment.active].ma;
  const [a, b] = [lapse.stages[segment.from].ma, lapse.stages[segment.to].ma];
  return a === null || b === null ? null : a + (b - a) * segment.mix;
}

/** The date line: the stage's own wording at rest, a rough age in between. */
export function ageLabel(lapse, segment) {
  if (segment.kind !== 'blend') return lapse.stages[segment.active].when;
  const age = momentAge(lapse, segment);
  if (age === null) return 'Between two stages. The timing is uncertain';
  const rough = roughAge(age);
  return rough === 0 ? 'Close to today' : `Roughly ${yearsAgo(rough)}`;
}

/** Says how a stage follows from the one before it. */
export function arrivalLabel({ enter: { kind, note } }) {
  return `${{ jump: 'Jump in time', cut: 'New view' }[kind] ?? 'Drawn in between'}. ${note}`;
}

/** Says how the picture on screen was made. */
export function transitionLabel(lapse, segment) {
  return segment.kind === 'still' ? 'Illustration, not to scale' : arrivalLabel(lapse.stages[segment.target]);
}

/**
 * The marker reached by one press of Previous or Next. During the rest after a
 * marker the picture has not changed yet, so Previous goes to the one before.
 */
export function stepFrom(lapse, moment, direction) {
  const floor = Math.floor(moment + 0.02);
  const nearNext = moment - floor > 0.9;
  if (direction > 0) return clampMoment(lapse, floor + (nearNext ? 2 : 1));
  return clampMoment(lapse, moment - floor <= HOLD ? floor - 1 : floor);
}

/** Where a date falls on an honest, evenly spaced clock: 0 at the start, 1 today. */
export function trueScale(lapse, ma) {
  return ma === null ? null : clamp(1 - ma / lapse.stages[0].ma, 0, 1);
}

// ---- Poses: what each stage looks like, as plain numbers ---------------------------

/** Blends two poses. Values are numbers or same-length lists of numbers. */
export function mixPose(a, b, t) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const out = {};
  for (const [key, from] of Object.entries(a)) {
    const to = b[key];
    out[key] = Array.isArray(from) ? from.map((value, i) => value + (to[i] - value) * t) : from + (to - from) * t;
  }
  return out;
}

/** Fills every stage from one base pose, so all poses share the same keys. */
export function poseLine(base, steps) {
  return steps.map(({ variants = {}, ...step }) => {
    const pose = { ...base, ...step };
    return { pose, variants: Object.fromEntries(Object.entries(variants).map(([id, change]) => [id, { ...pose, ...change }])) };
  });
}

/** Turns moments into poses. Only a change of variant is eased over real time. */
export function createPoser(line, seconds = 1.1) {
  let segment = { moment: 0, from: 0, to: 0, mix: 0, veil: 0, arriving: false, kind: 'still', active: 0, target: 0 };
  let choices = {};
  let shown = null;
  let old = null;
  let settle = 0;
  const poseOf = (index) => line[index].variants[choices[index]] ?? line[index].pose;
  return {
    get segment() { return segment; },
    /** choices: { stageIndex: variantId } */
    set(next, picked = {}, instant = false) {
      const swapped = Object.keys({ ...picked, ...choices }).some((key) => picked[key] !== choices[key]);
      segment = next;
      choices = { ...picked };
      if (instant) settle = 0;
      else if (swapped && shown) {
        old = shown;
        settle = 1;
      }
    },
    read(dt) {
      // After a jump the new scene is shown whole, never as a mix of two eras.
      const target = segment.arriving ? poseOf(segment.to) : mixPose(poseOf(segment.from), poseOf(segment.to), segment.mix);
      settle = Math.max(0, settle - dt / seconds);
      shown = settle > 0 ? mixPose(target, old, smooth(settle)) : target;
      return shown;
    },
  };
}
