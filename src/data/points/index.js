// The one place that knows every pin. No DOM and no Three.js.
//
//   pointsFor('earth', { chapter: 'first-life' })  points to show, in list order
//   chapterAt(2300)                                'oxygen', for a time slider
//   placementNote(point, { globe: 'ancient' })     what the pin's position means

import { PLACES_OF_INTEREST } from '../explorer-details.js';
import { EARTH_GROUPS, earthTopic } from '../earth-science/manifest.js';
import { EARTH_STAGES } from '../encyclopedia/earth.js';
import { EARTH_POINTS } from './earth.js';
import { EXISTING_PINS } from './worlds.js';

export const DEFAULT_CHAPTER = 'today';

/** How sure we are about what the point shows. Always shown as words, never only as a color. */
export const KINDS = Object.freeze({
  landmark: { name: 'Place to see', approximate: false },
  evidence: { name: 'Evidence found here', approximate: false },
  debated: { name: 'Debated evidence', approximate: true },
  idea: { name: 'Idea, not proved', approximate: true },
  setting: { name: 'Kind of place, no known spot', approximate: true },
});

const PLACEMENTS = Object.freeze({
  mapped: 'Real position. The map underneath is hand-drawn and simplified, so nearby outlines are approximate.',
  coordinates: 'Real position on an illustrated globe. The surface drawn here is not a map, so you will not see this feature under the pin.',
  drawn: 'The pin shows where this picture draws it, not a measured position.',
  example: 'One example. There are many places like this.',
  site: 'The pin shows where the evidence is today. The land has moved since then, and the pin does not show where it was at the time.',
  concept: 'Nobody knows where this happened. The pin is in open ocean only so that you can tap it.',
});
const UNPINNED = 'There is no pin on this globe. It shows an older Earth, the land has moved since, and this atlas does not know where this place was at the time.';
const UNPINNED_CONCEPT = 'Nobody knows where this happened, so there is no pin on this globe.';

/** globe is 'modern' for today's map, or 'ancient' for a time-lapse globe that pins do not fit. */
export function placementNote(point, { globe = 'modern' } = {}) {
  if (globe === 'ancient') return point.placement === 'concept' ? UNPINNED_CONCEPT : UNPINNED;
  return PLACEMENTS[point.placement];
}

/** True when the pin should be drawn as approximate (dashed). */
export const isApproximate = (point) => KINDS[point.kind].approximate || point.placement === 'example';

const existing = (body) => (PLACES_OF_INTEREST[body] ?? []).flatMap((item) => {
  if (item.anchor) return body === 'earth' ? [] : [item];
  const found = EXISTING_PINS[body]?.[item.title];
  return found ? [Object.freeze({ ...item, ...found })] : [];
});

const POINTS = Object.freeze(Object.fromEntries(
  Object.keys(PLACES_OF_INTEREST).map((body) => [body, Object.freeze([...existing(body), ...(body === 'earth' ? EARTH_POINTS : [])])]),
));

export const pinnedBodies = () => Object.keys(POINTS).filter((body) => POINTS[body].length);
export const allPoints = (body) => POINTS[body] ?? [];
export const getPoint = (body, id) => allPoints(body).find((point) => point.id === id) ?? null;
/** Finds the pin for an entry in the panel list. */
export const pointByTitle = (body, title) => allPoints(body).find((point) => point.title === title) ?? null;

export const CHAPTERS = Object.freeze(EARTH_STAGES.map(({ id, name, when, from, to }) => Object.freeze({ id, name, when, from, to })));
export const getChapter = (id) => CHAPTERS.find((chapter) => chapter.id === id) ?? null;
/** Worlds whose points change with time. Only Earth so far. */
export const hasChapters = (body) => allPoints(body).some((point) => point.chapters);

/** The Earth chapter for an age in millions of years. A boundary belongs to the younger chapter. */
export function chapterAt(millionYearsAgo) {
  const age = Number(millionYearsAgo);
  if (!Number.isFinite(age)) return DEFAULT_CHAPTER;
  return CHAPTERS.findLast((chapter) => chapter.from >= age)?.id ?? CHAPTERS[0].id;
}

/** 'ground', 'sky' or 'water' for a point that a Dynamic Earth article covers, or null. */
export const themeOf = (point) => earthTopic(point.topic)?.group ?? null;
export const THEMES = EARTH_GROUPS;

/** Points for one world, most useful first. `chapter` only matters where time does. */
export function pointsFor(body, { chapter = DEFAULT_CHAPTER, theme = '' } = {}) {
  return allPoints(body)
    .filter((point) => (!point.chapters || point.chapters.includes(chapter)) && (!theme || themeOf(point) === theme))
    .sort((a, b) => (a.priority ?? 2) - (b.priority ?? 2));
}

/** A chapter that shows this point, keeping the current one when it can. */
export const chapterFor = (point, preferred) =>
  (!point.chapters || point.chapters.includes(preferred) ? preferred : point.chapters[0]);

/** Text for one reading level: 'little', 'junior', 'teen' or 'science'. */
export function pointText(point, level) {
  return {
    text: level === 'little' ? point.summary : point.detail,
    evidence: level === 'science' ? point.evidence ?? null : null,
  };
}

/** What read-aloud says. Ideas are named as ideas, because a listener cannot see the badge. */
export function pointSpeech(point, level) {
  const { text, evidence } = pointText(point, level);
  const caution = { idea: 'This is an idea, not a known place.', setting: 'Nobody knows the exact place.', debated: 'Scientists disagree about this one.' }[point.kind];
  return [point.title, text, evidence, caution].filter(Boolean).map((part) => part.replace(/([^.!?…])$/, '$1.')).join(' ');
}
