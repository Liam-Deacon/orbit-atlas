// Pure ranking, summary and day-length maths for the planet comparisons.
// No DOM and no atlas text, so Node can test every number.

import { RAD, TAU, clamp } from './orbits.js';

export const ROCKY = Object.freeze(['mercury', 'venus', 'earth', 'mars']);
export const GIANTS = Object.freeze(['jupiter', 'saturn', 'uranus', 'neptune']);
export const PLANET_IDS = Object.freeze([...ROCKY, ...GIANTS]); // Order from the Sun.
export const familyOf = (id) => (ROCKY.includes(id) ? 'rocky' : 'giant');

// ---- Ranking -------------------------------------------------------------------

/** Backward spin is stored as a negative number, but its length is what gets ranked. */
export const sizeOf = (metric, value) => (metric.signed ? Math.abs(value) : value);

/**
 * Ranks one comparable group. Rank 1 is the largest value. Equal printed values
 * share a rank, and planets without a value are listed apart, never as zero.
 */
export function rankGroup(metric, ids = PLANET_IDS) {
  const known = ids.filter((id) => Number.isFinite(metric.values[id]))
    .map((id) => ({ id, value: metric.values[id], size: sizeOf(metric, metric.values[id]) }));
  const rows = known.map((row) => ({
    ...row,
    rank: 1 + known.filter((other) => other.size > row.size).length,
    tied: known.some((other) => other.id !== row.id && other.size === row.size),
    of: known.length,
  }));
  const missing = ids.filter((id) => !Number.isFinite(metric.values[id]))
    .map((id) => ({ id, reason: metric.missing?.[id] ?? 'No value available' }));
  return { rows, missing };
}

/** Metrics with different reference levels declare groups; the rest are one group of eight. */
export function rankMetric(metric) {
  const groups = metric.groups ?? [{ id: 'all', name: 'All eight planets', ids: PLANET_IDS }];
  return groups.map((group) => ({ ...group, ...rankGroup(metric, group.ids) }));
}

/** Order: 'high' first, 'low' first, or 'sun' for distance from the Sun. Ranks do not change. */
export function sortRows(rows, order = 'high') {
  const bySun = (a, b) => PLANET_IDS.indexOf(a.id) - PLANET_IDS.indexOf(b.id);
  const direction = { high: -1, low: 1 }[order];
  return [...rows].sort((a, b) => (direction ? direction * (a.size - b.size) : 0) || bySun(a, b));
}

/** The ranked row for one planet, with the group it was compared in. */
export function standing(metric, id) {
  for (const group of rankMetric(metric)) {
    const row = group.rows.find((item) => item.id === id);
    if (row) return { ...row, group };
    const gap = group.missing.find((item) => item.id === id);
    if (gap) return { ...gap, group, value: null };
  }
  return null;
}

const ordinal = (n) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? 'th'}`;

/** "Longest of 8", "2nd shortest of 8", "Joint weakest of 8". Counts from the nearer end. */
export function rankPhrase(metric, id) {
  const row = standing(metric, id);
  if (!row || row.value === null) return row?.reason ?? '';
  const fromBottom = 1 + rankGroup(metric, row.group.ids).rows.filter((other) => other.size < row.size).length;
  const top = row.rank <= fromBottom;
  const place = top ? row.rank : fromBottom;
  const word = top ? metric.words[0] : metric.words[1];
  const text = `${row.tied ? 'joint ' : ''}${place === 1 ? '' : `${ordinal(place)} `}${word} of ${row.of}${row.group.short ? ` ${row.group.short}` : ''}`;
  return text[0].toUpperCase() + text.slice(1);
}

// ---- Summaries -----------------------------------------------------------------

export function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export const mean = (values) => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null);

/** Describes one group of ranked rows. Never mix rows from two groups here. */
export function summarise(rows) {
  const sizes = rows.map((row) => row.size);
  if (!sizes.length) return null;
  const end = (value) => ({ value, ids: rows.filter((row) => row.size === value).map((row) => row.id) });
  const min = end(Math.min(...sizes));
  const max = end(Math.max(...sizes));
  return { n: sizes.length, median: median(sizes), mean: mean(sizes), min, max, spread: min.value > 0 ? max.value / min.value : null };
}

/**
 * Comparison with Earth. Ratios suit quantities with a true zero. Angles and
 * Celsius temperatures use a difference, because "twice as hot in °C" means nothing.
 */
export function earthRelative(metric, id) {
  const value = metric.values[id];
  const earth = metric.values.earth;
  const comparable = !metric.groups || metric.groups.some((group) => group.ids.includes(id) && group.ids.includes('earth'));
  if (!metric.earth || !comparable || !Number.isFinite(value) || !Number.isFinite(earth)) return null;
  const [a, b] = [sizeOf(metric, value), sizeOf(metric, earth)];
  if (metric.earth === 'difference') return { kind: 'difference', amount: a - b };
  return b > 0 ? { kind: 'ratio', amount: a / b } : null;
}

/** Position along a metric's shared scale, 0 to 100, or null when it cannot be drawn. */
export function scalePosition({ scale }, size) {
  if (!Number.isFinite(size)) return null;
  const [low, high] = scale.domain;
  if (scale.type === 'log') {
    if (size <= 0) return null;
    return clamp((Math.log10(size / low) / Math.log10(high / low)) * 100, 0, 100);
  }
  return clamp(((size - low) / (high - low)) * 100, 0, 100);
}

// ---- Days and years ----------------------------------------------------------------

/**
 * Mean solar day from the spin against the stars (negative when backward) and
 * the year, in the same unit: 1/solar = 1/spin − 1/year. The sign gives the
 * direction the Sun crosses the sky. A planet locked to the Sun has no solar day.
 */
export function solarDay(spin, year) {
  const rate = 1 / spin - 1 / year;
  return rate === 0 ? Infinity : 1 / rate;
}

/** Where a planet and a flag on its equator are after some Earth days. */
export function dayLabState({ spin, year }, days) {
  const noonToNoon = solarDay(spin, year);
  const orbit = (days / year) * TAU;
  return {
    orbit, // Heading of the planet as seen from the Sun, anticlockwise from above.
    flag: Math.PI + (days / spin) * TAU, // Starts facing the Sun: noon.
    spins: days / Math.abs(spin),
    solarDays: days / Math.abs(noonToNoon),
    years: days / year,
    sunUp: Math.cos((days / noonToNoon) * TAU) > 0,
  };
}

/** The three clocks of one planet, in the order they finish. */
export function dayLabEvents({ spin, year }) {
  return [
    { id: 'spin', days: Math.abs(spin) },
    { id: 'solar', days: Math.abs(solarDay(spin, year)) },
    { id: 'year', days: year },
  ].sort((a, b) => a.days - b.days);
}

/** Kepler’s third law for something circling the Sun: distance in AU, answer in Earth years. */
export const keplerYears = (au) => au ** 1.5;

// ---- Seasons and orbit shape ---------------------------------------------------------

/** How far the axis is from upright, ignoring which way the planet spins. */
export const leanFromUpright = (tilt) => Math.min(tilt, 180 - tilt);

/** Latitude with the Sun overhead. Season 0 is an equinox and 0.25 a solstice. */
export function overheadLatitude(tilt, season) {
  return Math.asin(Math.sin(leanFromUpright(tilt) * RAD) * Math.sin(season * TAU)) / RAD;
}

/** How much stronger sunlight is at the nearest point of an orbit than at the farthest. */
export const sunlightSwing = (eccentricity) => ((1 + eccentricity) / (1 - eccentricity)) ** 2;

/** Angular speed around the Sun at the nearest point, compared with the average. */
export const nearestSweep = (eccentricity) => Math.sqrt(1 - eccentricity ** 2) / (1 - eccentricity) ** 2;

// ---- Water loss ------------------------------------------------------------------------

/**
 * How many times more hydrogen a planet needed at the start, if escape alone
 * enriched its deuterium. `share` is how easily deuterium escapes next to
 * ordinary hydrogen: 0 means never, 1 means equally well (no enrichment at all).
 */
export function startingHydrogen(enrichment, share = 0) {
  if (!(enrichment >= 1) || !(share >= 0 && share < 1)) throw new RangeError('enrichment must be at least 1 and share in [0, 1)');
  return enrichment ** (1 / (1 - share));
}
