// The sums behind the Dynamic Earth labs and diagrams. No DOM.
// Each one is a textbook approximation. The pages say where it stops working.

export const GRAVITY = 9.81; // m/s²
const EARTH_TURN = 7.2921e-5; // rad/s
const SUN_DISTANCE_KM = 149.6e6;

export const kmPerHour = (metresPerSecond) => metresPerSecond * 3.6;

// ---- Earthquakes ---------------------------------------------------------------

/** How many times larger the recorded ground motion is, for a step up in magnitude. */
export const amplitudeRatio = (step) => 10 ** step;
/** How many times more energy is radiated. One whole step is about 32 times. */
export const energyRatio = (step) => 10 ** (1.5 * step);
/** Seismic moment in newton metres, from the moment magnitude definition. */
export const seismicMoment = (magnitude) => 10 ** (1.5 * magnitude + 9.1);

/** Typical speeds in Earth's crust, in km/s. Real rock varies. */
export const CRUST_SPEEDS = Object.freeze({ p: 6, s: 3.5 });
/** Distance in km from the wait between the first P wave and the first S wave. */
export const quakeDistance = (seconds, { p, s } = CRUST_SPEEDS) => seconds / (1 / s - 1 / p);

// ---- Water waves ---------------------------------------------------------------

/** Speed in m/s of a wave much longer than the water is deep. */
export const longWaveSpeed = (depth) => Math.sqrt(GRAVITY * depth);
/** Green's law: height after moving from one depth to another, with no friction or breaking. */
export const shoaledHeight = (height, fromDepth, toDepth) => height * (fromDepth / toDepth) ** 0.25;

// ---- Air -----------------------------------------------------------------------

/** Conserved spin: the speed after a ring of air shrinks from one radius to another. */
export const spinUp = (speed, fromRadius, toRadius) => speed * (fromRadius / toRadius);
/** Coriolis parameter in 1/s. Zero at the equator, with opposite signs either side. */
export const coriolis = (latitude) => 2 * EARTH_TURN * Math.sin((latitude * Math.PI) / 180);
/** Distance in km to a lightning flash, from the wait before its thunder. */
export const thunderDistance = (seconds, soundSpeed = 340) => (seconds * soundSpeed) / 1000;
/** Days for the solar wind to reach Earth at a steady speed in km/s. */
export const solarWindDays = (speed) => SUN_DISTANCE_KM / speed / 86400;

// ---- Ground --------------------------------------------------------------------

/** Kilometres moved at a steady plate speed. 1 cm a year is 10 km in a million years. */
export const plateDistance = (cmPerYear, millionYears) => cmPerYear * 10 * millionYears;

/**
 * Factor of safety of a long, even slope of loose, sandy soil with no roots and no
 * stickiness. `wetness` runs from 0, dry, to 1, waterlogged to the surface.
 * Above 1 the slope holds. Below 1 it slides.
 */
export function slopeSafety(angle, wetness, { friction = 34, waterShare = 0.5 } = {}) {
  const tan = (degrees) => Math.tan((degrees * Math.PI) / 180);
  return (1 - waterShare * wetness) * (tan(friction) / tan(angle));
}
