// The time-lapse clock: playing, scrubbing, stepping and dimming. It knows
// nothing about the page or the 3D view, so Node can test it directly.

import { clamp } from './orbits.js';
import { PACES, STAGE_SECONDS, clampMoment, lastMoment, needsCut, segmentAt, stepFrom } from './timelapse.js';

const GLIDE_SECONDS = 1.3;
const DIM_SECONDS = 0.22;
const CLEAR_SECONDS = 0.36;
/** Letting go of the slider this close to a marker settles on the marker. */
const SNAP = 0.12;

const smooth = (t) => t * t * (3 - 2 * t);

export function createPlayer() {
  let lapse = null;
  let moment = 0;
  let calm = false;
  let playing = false;
  let moving = false; // Gentle motion in the scene. It can go on while the clock rests.
  let scrubbing = false;
  let pace = 0;
  let dwell = 0;
  let dim = 0;
  let job = null; // { kind: 'glide' | 'cut', from, to, t }

  const ended = () => !job && moment >= lastMoment(lapse);

  function seek(value) {
    const to = clampMoment(lapse, value);
    dwell = 0;
    if (calm) {
      job = null;
      moment = Math.round(to);
    } else if (needsCut(lapse, moment, to)) {
      job = { kind: 'cut', to };
    } else {
      job = { kind: 'glide', from: moment, to, t: 0 };
    }
  }

  function play() {
    if (ended()) seek(0);
    dwell = 0;
    playing = moving = true;
  }

  return {
    get lapse() { return lapse; },
    get segment() { return segmentAt(lapse, moment); },
    get goal() { return job?.to ?? moment; },
    get playing() { return playing; },
    /** True when the scene itself should be moving. Calm motion keeps it still. */
    get moving() { return moving && !calm; },
    get scrubbing() { return scrubbing; },
    get ended() { return ended(); },
    get dim() { return dim; },
    get pace() { return PACES[pace]; },

    load(next, step, { autoplay = false } = {}) {
      lapse = next;
      moment = clampMoment(lapse, step);
      job = null;
      dim = dwell = 0;
      scrubbing = false;
      playing = autoplay;
      moving = true;
    },
    /** Calm motion shows whole stages only, with no gliding or dimming. */
    setCalm(value) {
      if (value === calm) return;
      calm = value;
      if (!lapse || !calm) return;
      moment = job ? Math.round(job.to) : segmentAt(lapse, moment).active;
      job = null;
      dim = dwell = 0;
      playing = false;
    },
    play,
    pause() { playing = moving = false; },
    toggle() {
      if (playing) this.pause();
      else play();
    },
    /** Stops the clock so nobody loses their place while reading. */
    rest() { playing = false; },
    /** Holds the scene still, or lets it drift again. Letting go never restarts the clock. */
    hold(on) {
      if (on) playing = false;
      moving = !on;
    },
    cyclePace() { pace = (pace + 1) % PACES.length; },
    seek,
    step(direction) { seek(stepFrom(lapse, job?.to ?? moment, direction)); },
    scrub(value) {
      job = null;
      dwell = 0;
      scrubbing = true;
      moment = clampMoment(lapse, value);
      if (calm) moment = Math.round(moment);
    },
    release({ snap = true } = {}) {
      if (!scrubbing) return;
      scrubbing = false;
      const nearest = Math.round(moment);
      if (snap && moment !== nearest && Math.abs(moment - nearest) <= SNAP) seek(nearest);
    },

    /** Moves the clock on by `dt` seconds of real time. */
    advance(dt) {
      if (job?.kind === 'cut') {
        dim = Math.min(1, dim + dt / DIM_SECONDS);
        if (dim < 1) return;
        moment = job.to;
        job = null;
        return;
      }
      dim = Math.max(0, dim - dt / CLEAR_SECONDS);
      if (scrubbing) return;
      if (job) {
        job.t = clamp(job.t + dt / GLIDE_SECONDS, 0, 1);
        moment = job.t >= 1 ? job.to : job.from + (job.to - job.from) * smooth(job.t);
        if (job.t >= 1) job = null;
        return;
      }
      if (!playing) return;
      const seconds = dt * PACES[pace].rate;
      if (!calm) {
        moment = clampMoment(lapse, moment + seconds / STAGE_SECONDS);
        return;
      }
      dwell += seconds;
      if (dwell < STAGE_SECONDS) return;
      dwell = 0;
      moment = clampMoment(lapse, moment + 1);
    },
  };
}
