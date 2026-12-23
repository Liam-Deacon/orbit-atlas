// Pure orbit helpers. No DOM, no Three.js, so Node can test them directly.
//
// Conventions: Y is up (north). Seen from above, planets travel anticlockwise,
// which in this right-handed space means heading 0 is +X and heading 90° is -Z.

export const TAU = Math.PI * 2;
export const RAD = Math.PI / 180;
export const EARTH_YEAR_DAYS = 365.256;
export const MOON_MONTH_DAYS = 27.3217;

// Every orbit and spin runs on one clock, so only the pace of the clock changes.
// A close-up runs slower than a journey: globes turn in hours, trips take months.
export const SPEEDS = Object.freeze([
  Object.freeze({ id: 'slow', label: 'Slow', daysPerSecond: 1 / 12, closeUp: 1 / 24 }),
  Object.freeze({ id: 'normal', label: 'Normal', daysPerSecond: 0.5, closeUp: 1 / 12 }),
  Object.freeze({ id: 'fast', label: 'Fast', daysPerSecond: 2, closeUp: 0.25 }),
  Object.freeze({ id: 'faster', label: 'Faster', daysPerSecond: 10, closeUp: 1 }),
]);

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/** Fractional part that is always in [0, 1), even for negative input. */
export function fraction(value) {
  return value - Math.floor(value);
}

/** Wraps an angle in radians to [-PI, PI). */
export function wrapAngle(angle) {
  return fraction((angle + Math.PI) / TAU) * TAU - Math.PI;
}

/** Solves Kepler's equation M = E - e sin E for the eccentric anomaly E. */
export function solveKepler(meanAnomaly, eccentricity, tolerance = 1e-10) {
  if (!(eccentricity >= 0 && eccentricity < 1)) {
    throw new RangeError('eccentricity must be in [0, 1)');
  }
  const M = wrapAngle(meanAnomaly);
  let E = eccentricity < 0.8 ? M : Math.PI * Math.sign(M || 1);
  for (let i = 0; i < 30; i += 1) {
    const step = (E - eccentricity * Math.sin(E) - M) / (1 - eccentricity * Math.cos(E));
    E -= step;
    if (Math.abs(step) < tolerance) break;
  }
  return E;
}

/** Orbital period used on screen. It is always the real one. */
export function displayPeriod({ period }) {
  if (!Number.isFinite(period) || period <= 0) throw new RangeError('orbital period must be positive and finite');
  return period;
}

/**
 * How far a world has turned about its own tilted axis, in radians.
 * `spin` is the sidereal period in days. A negative one turns clockwise about that
 * axis. A tilt past 90° already points the axis down, so its spin stays positive.
 */
export function spinAngle({ spin }, days) {
  if (!Number.isFinite(spin) || spin === 0) throw new RangeError('spin must be finite and not zero');
  return fraction(days / spin) * TAU;
}

/**
 * Share of a turn to blur across for a globe making this many turns a second.
 * It is crisp while a turn can be followed, and even bands by three turns a second.
 * Past that a screen would flicker, or seem to turn the globe at the wrong speed.
 */
export function turnBlur(turnsPerSecond) {
  return clamp((Math.abs(turnsPerSecond) - 0.75) / 2.25, 0, 1);
}

/**
 * How solidly to draw a world passing between the camera and the Sun, from 0 to 1.
 * Worlds are drawn far too large, so an ordinary near miss would look like an
 * eclipse lasting weeks. It is lost in the glare before the two discs can touch.
 * Radii are in scene units and the Sun is at the origin.
 */
export function glareFade(camera, body, bodyRadius, sunRadius) {
  const x = body.x - camera.x;
  const y = body.y - camera.y;
  const z = body.z - camera.z;
  const near = Math.hypot(x, y, z);
  const far = Math.hypot(camera.x, camera.y, camera.z);
  if (near >= far || near <= bodyRadius || far <= sunRadius) return 1;
  const cos = -(x * camera.x + y * camera.y + z * camera.z) / (near * far);
  const touching = Math.asin(bodyRadius / near) + Math.asin(sunRadius / far);
  return clamp((Math.acos(clamp(cos, -1, 1)) / touching - 1) / 0.35, 0, 1);
}

/** Share of the current lap that is complete, in [0, 1). */
export function lapProgress(orbit, days) {
  return fraction(days / displayPeriod(orbit) + (orbit.phase ?? 0));
}

/**
 * Position on a two-body Kepler ellipse, relative to the body being orbited.
 * orbit: { a, period, e?, phase? (turns), inclination?, node?, peri? (degrees) }
 */
export function orbitPosition(orbit, days, out = { x: 0, y: 0, z: 0 }) {
  const e = orbit.e ?? 0;
  const E = solveKepler(lapProgress(orbit, days) * TAU, e);
  const px = orbit.a * (Math.cos(E) - e);
  const pq = orbit.a * Math.sqrt(1 - e * e) * Math.sin(E);

  const w = (orbit.peri ?? 0) * RAD;
  const u = px * Math.cos(w) - pq * Math.sin(w);
  const v = px * Math.sin(w) + pq * Math.cos(w);

  // Tip the flat orbit about X by its inclination, then swing it about Y.
  const i = (orbit.inclination ?? 0) * RAD;
  const y = v * Math.sin(i);
  const z = -v * Math.cos(i);
  const n = (orbit.node ?? 0) * RAD;

  out.x = u * Math.cos(n) + z * Math.sin(n);
  out.y = y;
  out.z = -u * Math.sin(n) + z * Math.cos(n);
  return out;
}

/** Heading of a point around the vertical axis: +X is 0, -Z is +90°. */
export function headingAngle({ x, z }) {
  return Math.atan2(-z, x);
}

/** Rotates a vector about the vertical axis. A positive angle increases its heading. */
export function rotateY({ x, y, z }, angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { x: x * c + z * s, y, z: -x * s + z * c };
}

/**
 * Camera offset from a body, described relative to its light source.
 * Azimuth 0 is sunlit, 90 is side-on to the light and 180 is the night side.
 * This angle is relative to the light, not to instantaneous orbital velocity.
 */
export function viewOffset(position, light, azimuthDeg, elevationDeg, distance) {
  let sx = light.x - position.x;
  let sz = light.z - position.z;
  const length = Math.hypot(sx, sz);
  if (length < 1e-9) {
    sx = -1;
    sz = 0;
  } else {
    sx /= length;
    sz /= length;
  }
  // The other horizontal axis is perpendicular to the direction of the light.
  const bx = sz;
  const bz = -sx;
  const az = azimuthDeg * RAD;
  const el = elevationDeg * RAD;
  const flat = Math.cos(el) * distance;
  return {
    x: (sx * Math.cos(az) + bx * Math.sin(az)) * flat,
    y: Math.sin(el) * distance,
    z: (sz * Math.cos(az) + bz * Math.sin(az)) * flat,
  };
}

/** Numbers shown on the Ride Earth display. */
export function rideStats(days, boardedAtDays = 0) {
  const travelled = Math.max(0, days - boardedAtDays);
  const intoLap = travelled % EARTH_YEAR_DAYS;
  return {
    yearProgress: intoLap / EARTH_YEAR_DAYS,
    dayOfYear: Math.min(365, Math.floor(intoLap) + 1),
    daysTravelled: Math.floor(travelled),
    moonLaps: Math.floor(travelled / MOON_MONTH_DAYS),
    earthLaps: Math.floor(travelled / EARTH_YEAR_DAYS),
  };
}

export function describeSpeed(daysPerSecond) {
  const [count, unit] = daysPerSecond < 1 ? [Math.round(daysPerSecond * 24), 'hour'] : [daysPerSecond, 'day'];
  return `1 second = ${count} ${unit}${count === 1 ? '' : 's'}`;
}
