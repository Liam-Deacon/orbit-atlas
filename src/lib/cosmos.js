// Pure math for the Cosmic Origins journey and the planet-system viewer.
// No DOM and no drawing, so Node can check every number in the tests.

export const AGE_YEARS = 13.8e9;
const YEAR_SECONDS = 31_557_600;
const DAYS_PER_YEAR = 365;
const TAU = Math.PI * 2;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// ---- Time rulers -------------------------------------------------------------

export const RULERS = Object.freeze({
  even: {
    name: 'Even ruler',
    note: 'Every part of this ruler stands for the same number of years. The earliest chapters crowd into the left edge, because they were over so quickly.',
    ticks: [[0, 'Big Bang'], [4.6e9, '4.6 billion yr'], [9.2e9, '9.2 billion yr'], [AGE_YEARS, 'Today']],
  },
  tens: {
    name: 'Powers of ten',
    note: 'Here each equal step is ten times longer than the one before, so the early chapters spread out. Do not compare the lengths of the bars.',
    ticks: [[1 / YEAR_SECONDS, '1 sec'], [86_400 / YEAR_SECONDS, '1 day'], [1, '1 year'], [1e6, '1 million yr'], [AGE_YEARS, 'Today']],
  },
});

/** Where a cosmic age sits on a ruler, from 0 at the left to 1 today. */
export function rulerPosition(years, mode = 'even') {
  if (mode === 'even') return clamp(years / AGE_YEARS, 0, 1);
  const decades = (value) => Math.log10(Math.max(1, value * YEAR_SECONDS));
  return clamp(decades(years) / decades(AGE_YEARS), 0, 1);
}

const MONTHS = [['January', 31], ['February', 28], ['March', 31], ['April', 30], ['May', 31], ['June', 30], ['July', 31], ['August', 31], ['September', 30], ['October', 31], ['November', 30], ['December', 31]];

/** The same moment if all 13.8 billion years were squeezed into one calendar year. */
export function cosmicYearDate(years) {
  if (years >= AGE_YEARS) return 'midnight on 31 December';
  const days = (Math.max(0, years) / AGE_YEARS) * DAYS_PER_YEAR;
  const minutes = days * 24 * 60;
  if (minutes < 1) return 'the first instant of 1 January';
  if (minutes < 60) return `${Math.round(minutes)} minutes into 1 January`;
  let left = Math.floor(days);
  for (const [name, length] of MONTHS) {
    if (left < length) return `${left + 1} ${name}`;
    left -= length;
  }
  return '31 December';
}

/** `span` is [from, to] in years after the Big Bang, or null when no honest date exists. */
export function cosmicYearText(span) {
  if (!span) return 'Too early, and too uncertain, to place on the calendar';
  const [from, to] = span;
  if (from === 0 && to >= AGE_YEARS) return 'All year long';
  const [start, end] = [cosmicYearDate(from), cosmicYearDate(to)];
  return start === end ? `About ${start}` : `From about ${start} to ${end}`;
}

// ---- Stretching space ----------------------------------------------------------

// Made-up galaxies on a made-up map, in "steps". They keep their place on the
// map: only the distance that one step stands for grows.
export const LAB_GALAXIES = Object.freeze([
  { id: 'amber', name: 'Amber', color: '#ffc46a', at: [0, 0] },
  { id: 'blue', name: 'Blue', color: '#7fb8ff', at: [1.75, 0.6] },
  { id: 'coral', name: 'Coral', color: '#ff9a8a', at: [-1.5, 0.9] },
  { id: 'mint', name: 'Mint', color: '#8fe3b4', at: [-1.75, -0.7] },
  { id: 'violet', name: 'Violet', color: '#c9a6ff', at: [0.9, -0.8] },
]);

/** Every galaxy as seen from `homeId`, after space has stretched by `stretch`. */
export function expansionFrame(homeId, stretch = 1) {
  const home = LAB_GALAXIES.find((galaxy) => galaxy.id === homeId) ?? LAB_GALAXIES[0];
  return {
    home,
    stretch,
    galaxies: LAB_GALAXIES.map((galaxy) => {
      const before = [galaxy.at[0] - home.at[0], galaxy.at[1] - home.at[1]];
      return {
        ...galaxy,
        isHome: galaxy === home,
        before,
        now: before.map((value) => value * stretch),
        distanceBefore: Math.hypot(...before),
        distanceNow: Math.hypot(...before) * stretch,
      };
    }),
  };
}

// ---- Planet systems --------------------------------------------------------------

export const SYSTEM_VIEW = Object.freeze({ x: 400, y: 225, inner: 130, outer: 350, only: 270, tilt: 0.5 });
const GOLDEN = 2.399963;

/** Drawn size of a planet. A gentle curve, so giants fit beside small worlds. */
export const planetDot = (radius) => (radius ? 6 + 3.6 * Math.sqrt(radius) : 10);

/**
 * Positions for a schematic system diagram. The order of the planets and the
 * lengths of their years are real. Spacing, sizes and starting points are not.
 */
export function systemFrame(system, day = 0) {
  const { x, y, inner, outer, only, tilt } = SYSTEM_VIEW;
  const count = system.planets.length;
  const planets = system.planets.map((planet, i) => {
    const rx = count === 1 ? only : inner + ((outer - inner) * i) / (count - 1);
    const laps = day / planet.period;
    const angle = 0.6 + i * GOLDEN + (laps % 1) * TAU;
    return { ...planet, rx, ry: rx * tilt, laps, x: x + Math.cos(angle) * rx, y: y - Math.sin(angle) * rx * tilt, behind: Math.sin(angle) > 0, dot: planetDot(planet.radius) };
  });
  const pair = system.stars.length > 1 && system.starPeriod;
  const turn = pair ? ((day / system.starPeriod) % 1) * TAU : 0;
  const stars = system.stars.map((star, i) => {
    const angle = turn + i * Math.PI;
    const reach = pair ? star.reach : 0;
    return { ...star, x: x + Math.cos(angle) * reach, y: y - Math.sin(angle) * reach * tilt, behind: Math.sin(angle) > 0 };
  });
  return { day, planets, stars, starLaps: pair ? day / system.starPeriod : 0 };
}

const EARTH = Object.freeze({ name: 'Earth', radius: 1, color: '#5cb4f0' });

/**
 * Lays Earth and every planet with a measured width side by side at one true
 * scale. Returns null when no width in the system has been measured.
 */
export function sizeStrip(system, { width = 800, margin = 24, gap = 18, tallest = 128, letter = 13 } = {}) {
  const measured = system.planets.filter((planet) => planet.radius);
  if (!measured.length) return null;
  const items = [EARTH, ...measured];
  const slot = (item, scale) => Math.max(item.radius * 2 * scale, item.name.length * letter) + gap;
  const total = (scale) => items.reduce((sum, item) => sum + slot(item, scale), 0);
  let scale = Math.min(tallest / Math.max(...items.map((item) => item.radius)), 46);
  while (total(scale) > width - margin * 2 && scale > 0.5) scale *= 0.98;
  let cursor = (width - total(scale)) / 2;
  return {
    scale,
    items: items.map((item) => {
      const size = slot(item, scale);
      const placed = { ...item, x: cursor + size / 2, r: item.radius * scale };
      cursor += size;
      return placed;
    }),
  };
}
