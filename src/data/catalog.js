// Pure catalog helpers: lookups, grouping, reading levels and shareable routes.

import { solarEntries } from './solar.js';
import { deepEntries } from './deep.js';
import { observatoryEntries } from './observatory.js';
import { EVIDENCE, STORIES, getStory } from './stories.js';
import { getTimelapse } from './timelapse.js';
import { clamp } from '../lib/orbits.js';
import { explorerEntries } from './explorer-catalog.js';
import { exoticEntries } from './exotic-catalog.js';
import { objectScience } from './science-reading.js';
import { smallBodyEntries } from './small-bodies.js';

const extensionFor = (id) => observatoryEntries.find((entry) => entry.id === id);
const deepTour = deepEntries.flatMap((entry) => {
  if (entry.id === 'andromeda') return [entry, extensionFor('whirlpool')];
  if (entry.id === 'proxima-centauri') return [entry, extensionFor('polaris'), extensionFor('vega')];
  return [entry];
});

export const CATALOG = [...solarEntries, ...deepTour, ...explorerEntries, ...smallBodyEntries, ...exoticEntries];
const byId = new Map(CATALOG.map((entry) => [entry.id, entry]));

export const REGIONS = Object.freeze({
  solar: { id: 'solar', name: 'Solar System', route: 'solar-system' },
  deep: { id: 'deep', name: 'Deep Space', route: 'deep-space' },
});

export const LEVELS = Object.freeze([
  { id: 'little', ages: '5–7', name: 'Little Explorer', facts: 2 },
  { id: 'junior', ages: '8–12', name: 'Star Scout', facts: 4 },
  { id: 'teen', ages: '13+', name: 'Navigator', facts: Infinity },
  { id: 'science', ages: null, name: 'Science', facts: Infinity },
]);
export const DEFAULT_LEVEL = 'little';
// Most earlier exhibits have a 13+ baseline. Science adds evidence rather than hiding it.
export const readingTier = id => id === 'science' ? 'teen' : id;
export function resolveLevel(value) {
  return getLevel(value).id;
}


export const GROUPS = Object.freeze({
  solar: [
    ['star', 'Our star'],
    ['planet', 'Planets'],
    ['moon', 'Moons'],
    ['dwarf', 'Dwarf planets'],
    ['candidate', 'Dwarf planet candidates'],
    ['region', 'Belts and clouds'],
    ['asteroid', 'Asteroids'],
    ['comet', 'Comets'],
    ['interstellar', 'Interstellar visitors'],
  ],
  deep: [
    ['galaxy', 'Galaxies'],
    ['nebula', 'Nebulae'],
    ['star', 'Stars'],
    ['exoplanet', 'Planets around other stars'],
    ['blackhole', 'Black hole'],
    ['idea', 'Just an idea, not a real place'],
  ],
});

// The short list shown along the bottom of the screen.
export const DOCK = Object.freeze({
  solar: ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'sedna', 'asteroid-belt', 'kuiper-belt', 'oort-cloud'],
  deep: deepTour.filter((entry) => !entry.hypothetical).map((entry) => entry.id),
});

export function getEntry(id) {
  return byId.get(id) ?? null;
}

export function getLevel(id) {
  return LEVELS.find((level) => level.id === id) ?? LEVELS[0];
}

export function entriesIn(region, { includeHypothetical = true } = {}) {
  return CATALOG.filter((entry) => entry.region === region && (includeHypothetical || !entry.hypothetical));
}

export function groupsIn(region) {
  return (GROUPS[region] ?? []).map(([id, name]) => ({
    id,
    name,
    entries: CATALOG.filter((entry) => entry.region === region && entry.group === id),
  }));
}

export function childrenOf(id) {
  return CATALOG.filter((entry) => entry.parent === id);
}

/** Previous or next real destination in the same region. Ideas are never in the tour. */
export function neighborOf(id, step) {
  const entry = getEntry(id);
  if (!entry || entry.hypothetical || entry.atlasOnly) return null;
  const tour = entriesIn(entry.region, { includeHypothetical: false }).filter((item) => !item.atlasOnly);
  const index = tour.indexOf(entry);
  return tour[(index + step + tour.length) % tour.length];
}

/** Text and facts for one entry at one reading level. */
export function contentFor(entry, levelId) {
  const level = getLevel(levelId);
  const little = level.id === 'little';
  const profile = objectScience(entry);
  return {
    level: level.id,
    text: little ? entry.little.text : entry[readingTier(level.id)],
    wow: little ? entry.little.wow : profile.fact,
    evidence: level.id === 'science' ? profile.evidence : null,
    facts: entry.facts.slice(0, level.facts).map(([label, value]) => ({ label, value })),
    history: entry.history,
  };
}

export function routeToHash(route) {
  switch (route.mode) {
    case 'ride': return '#ride-earth';
    case 'overview': return `#${REGIONS[route.region].route}`;
    case 'place': return `#${route.id}`;
    case 'story': return `#story/${route.id}/${route.step + 1}`;
    case 'timelapse': return `#time-lapse/${route.id}/${route.step + 1}`;
    default: return '';
  }
}

export function parseRoute(hash) {
  const value = String(hash ?? '').replace(/^#\/?/, '').toLowerCase();
  if (value === 'ride-earth') return { mode: 'ride' };
  const region = Object.values(REGIONS).find((item) => item.route === value);
  if (region) return { mode: 'overview', region: region.id };
  if (value.startsWith('story/')) {
    const [, id, stepText] = value.split('/');
    const story = getStory(id);
    if (story) {
      const step = clamp((Number.parseInt(stepText, 10) || 1) - 1, 0, story.steps.length - 1);
      return { mode: 'story', id, step };
    }
  }
  if (value.startsWith('time-lapse/')) {
    const [, id, stepText] = value.split('/');
    const lapse = getTimelapse(id);
    if (lapse) return { mode: 'timelapse', id, step: clamp((Number.parseInt(stepText, 10) || 1) - 1, 0, lapse.stages.length - 1) };
  }
  if (byId.has(value) && !byId.get(value).atlasOnly) return { mode: 'place', id: value };
  return { mode: 'hero' };
}

/** Returns a list of problems. An empty list means the catalog is complete. */
export function validateCatalog(entries = CATALOG, stories = STORIES) {
  const problems = [];
  const ids = new Set();
  const official = (source) => {
    try {
      const url = new URL(source.url);
      return Boolean(source.title) && url.protocol === 'https:' && (url.hostname === 'nasa.gov' || url.hostname.endsWith('.nasa.gov') || /(^|\.)(esa\.int|jaxa\.jp|esahubble\.org|stsci\.edu|eso\.org|noirlab\.edu|caltech\.edu|iau\.org|si\.edu|nature\.com|iop\.org|sciencedirect\.com|arxiv\.org|hawaii\.edu|doi\.org)$/.test(url.hostname));
    } catch {
      return false;
    }
  };
  for (const entry of entries) {
    const need = (ok, message) => { if (!ok) problems.push(`${entry.id}: ${message}`); };
    need(!ids.has(entry.id), 'duplicate id');
    ids.add(entry.id);
    need(entry.name && entry.kind && entry.shape, 'missing name, kind or shape');
    need(GROUPS[entry.region]?.some(([id]) => id === entry.group), 'unknown region or group');
    need(entry.little?.text && entry.little?.wow, 'missing 5–7 text');
    need(entry.junior && entry.teen && entry.history, 'missing older text or history');
    need(entry.facts?.length >= 5 && entry.facts.every((fact) => fact.length === 2), 'needs at least 5 facts');
    need(entry.swatch?.length === 3, 'needs 3 swatch colors');
    need(entry.sources?.length > 0 && entry.sources.every(official), 'needs institutional primary sources');
    need(!entry.parent || entries.some((other) => other.id === entry.parent), 'unknown parent');
    need(!entry.story || stories.some((story) => story.id === entry.story), 'unknown story');
  }
  for (const story of stories) {
    if (!story.sources.every(official)) problems.push(`${story.id}: needs institutional primary sources`);
    for (const step of story.steps) {
      if (!(step.little && step.junior && step.teen && step.when)) problems.push(`${story.id}/${step.id}: missing text`);
      if (!EVIDENCE[step.evidence?.level] || !step.evidence.text) problems.push(`${story.id}/${step.id}: missing evidence`);
    }
  }
  return problems;
}
