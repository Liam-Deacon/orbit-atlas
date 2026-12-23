// Ask the Atlas: turns the atlas's own modules into sections that can be quoted.
// No DOM and no network. Every section keeps the page it is shown on and the
// sources that page already cites. A section without a source is never indexed.
//
// ADDING CONTENT
// - A new entry inside a collection below is indexed with no change here.
// - A new collection of encyclopedia articles is indexed with no change here once
//   installEncyclopedia() can open it: the guide reads that live article table.
// - A new kind of page (a timeline, a lab) needs one collector in COLLECTORS.
//   collectTimeline() already fits anything shaped like JOURNEYS.
//
// A section is:
//   topic     id of the object or guide it belongs to (see add.topic)
//   about     other topic ids it also covers
//   heading   the heading readers see on that page
//   lead      a short label shown before the quote, such as a date or fact name
//   text      a string for every reader, or { little, junior, teen, science }
//   field     what sort of section it is: overview, fact, history, evidence, open...
//   route     { view: 'article', category, id } | { view: 'place', id } | { view: 'story', id, step }
//   press     buttons to press on that page before looking for the section
//   pick      { label, value } for a menu on that page to set first
//   reveal    headings to scroll to, best first
//   sources   { title, url }, copied from the page's own citations
//   status    'strong' | 'leading' | 'open', with statusText, where the atlas says so
//   note      a caution shown with the quote. mustSay shows it to the youngest readers too
//   words     other words people may ask with. They help the search and are never shown
//   unprinted true when the page does not print the words, so the window has to say so
//
// guide-collectors.js holds the collectors for planet numbers, rankings, puzzles,
// Cosmic Origins, nebulae, planet systems and small bodies.

import { CATALOG, getEntry } from './catalog.js';
import { COLLECTED_ALIASES, PAGE_COLLECTORS, article, collectFindings, collectNumbers, collectSmallBody } from './guide-collectors.js';
import { isMetricFact } from './planet-metrics.js';
import { isSmallBody } from './small-bodies.js';
import { STORIES } from './stories.js';
import { starTypes } from './explorer-catalog.js';
import { COMPOSITION, PLACES_OF_INTEREST, moonCount, moonDirectory } from './explorer-details.js';
import { JOURNEYS, missionDate } from './journeys.js';
import { MISSION_PHOTOS } from './mission-photos.js';
import { PLANET_DETECTIVES } from './planet-detectives.js';
import { objectScience } from './science-reading.js';
import { TERRAIN } from './terrain.js';
import { getCreature, livedText } from './encyclopedia/creatures.js';
import { EARTH_MOTION_SOURCES, PLATE_STOPS, WEATHER_LABS } from './encyclopedia/earth-motion.js';
import { EARTH_STAGES, LIFE } from './encyclopedia/earth.js';
import { GALAXIES } from './encyclopedia/galaxies.js';
import { PLANETS } from './encyclopedia/planets.js';
import { MOON_EVIDENCE, MOON_HISTORICAL, MOON_MODELS, OTHER_LABS, REFERENCES } from './encyclopedia/science-labs.js';
import { SKY_TOURS } from './encyclopedia/sky-tours.js';
import { STARS } from './encyclopedia/stars.js';
import { BLACK_HOLES, IDEAS, NEBULAE } from './encyclopedia/wonders.js';

/** Everyday names and phrases people type that the entries do not list, by topic id. */
const ALIASES = {
  'era:cretaceous': ['killed the dinosaurs', 'dinosaur extinction', 'dinosaurs die', 'dinosaurs died', 'dinosaurs go extinct', 'dinosaurs disappear', 'end of the dinosaurs'],
  'era:first-life': ['life begin', 'life began', 'life start', 'origin of life'],
  'story:sun-future': ['happen to the Sun', 'Sun die', 'end of the Sun', 'future of the Sun', 'Sun explode', 'Sun run out', 'Sun’s future'],
  'story:moon-origin': ['Moon form', 'Moon made', 'Moon come from', 'Moon formation', 'origin of the Moon'],
  'lab:moon-formation': ['Moon form', 'Moon come from', 'Moon formation', 'origin of the Moon'],
  'type:m': ['red dwarf'], 'type:giants': ['red giant', 'supergiant', 'red supergiant'],
  sun: ['Sol', 'our star'], moon: ['Luna', 'our moon', 'Earth’s moon'], mars: ['red planet'],
  'milky-way': ['Milky Way Galaxy', 'our galaxy'], andromeda: ['Andromeda Galaxy', 'M31', 'NGC 224'], whirlpool: ['Whirlpool', 'M51', 'NGC 5194'],
  'orion-nebula': ['M42', 'NGC 1976'], polaris: ['North Star', 'Pole Star'], betelgeuse: ['Beetlejuice'],
  'proxima-centauri': ['Alpha Centauri C'], 'sagittarius-a': ['Sgr A*', 'Sagittarius A*'],
  'solar-system-birth': ['how the Solar System formed'], 'black-hole-basics': ['black hole'],
  'big-bang': ['Big Bang', 'old is the universe', 'age of the universe', 'universe begin', 'universe began', 'universe start', 'origin of the universe'],
  'light-years': ['light year'], 'finding-exoplanets': ['exoplanet'], wormhole: ['wormhole'],
  'creature:tyrannosaurus': ['T. rex'],
  ...COLLECTED_ALIASES,
};

const PLANET_BY_ID = new Map(PLANETS.map((planet) => [planet.id, planet]));
const MOON_FACT = /^(?:known )?moons$/i;
const COMPOSITION_FACT = /^(?:made of|air|interior|likely layers|color from|lakes of)$/i;

const unique = (items) => [...new Set(items.filter(Boolean))];
const words = (id) => id.replaceAll('-', ' ');

/** One shape for the citation styles used across the atlas. Anything but https is dropped. */
export function toSource(value) {
  const [title, url] = Array.isArray(value) ? value : [value?.title ?? value?.label, value?.url ?? value?.href];
  try {
    return title && new URL(url).protocol === 'https:' ? { title: String(title), url: String(url) } : null;
  } catch {
    return null;
  }
}

export function toSources(values = []) {
  const byUrl = new Map();
  for (const source of values.map(toSource)) if (source && !byUrl.has(source.url)) byUrl.set(source.url, source);
  return [...byUrl.values()];
}

/** The same table the encyclopedia builds, for use without a page (tests, tools). */
export function defaultArticles() {
  const table = Object.fromEntries(CATALOG.map((entry) => [entry.id, entry]));
  for (const [group, collection] of [['star', STARS], ['galaxy', GALAXIES], ['nebula', NEBULAE], ['blackhole', BLACK_HOLES], ['idea', IDEAS]]) {
    for (const extra of collection) table[extra.id] = { ...table[extra.id], ...extra, group };
  }
  return table;
}

const CATEGORIES = {
  star: 'stars', nebula: 'stars', galaxy: 'galaxies', planet: 'planets', dwarf: 'dwarf-worlds', candidate: 'dwarf-worlds',
  asteroid: 'small-bodies', comet: 'small-bodies', interstellar: 'small-bodies',
};
/** The same rule as the encyclopedia's categoryFor(), for use without a page. */
export const defaultCategory = ({ section, group }) => section ?? CATEGORIES[group] ?? 'more';

// ---- Objects and ideas -----------------------------------------------------------

const measure = (number, unit) => `${number.toLocaleString('en-GB', { maximumSignificantDigits: 5 })} ${unit}`;
const MEASURES = [
  ['Distance', 'distance', 'light-years'], ['Width', 'width', 'light-years'], ['Radius', 'radius', 'Sun radii'],
  ['Surface temperature', 'temp', 'K'], ['Brightness', 'light', 'Suns'],
];

function collectArticles(add, { articles, categoryFor }) {
  for (const item of Object.values(articles)) {
    const entry = getEntry(item.id);
    const planet = PLANET_BY_ID.get(item.id);
    const visitable = Boolean(entry && !entry.atlasOnly);
    const route = article(categoryFor(item), item.id);
    // Some objects have a scene entry and a longer article, each with its own
    // citations. A section cites the one its words came from, or both if unclear.
    const extra = planet?.sources ?? item.sources ?? [];
    const own = entry?.sources ?? extra;
    const name = entry?.name ?? item.name;
    const base = { topic: item.id, route, sources: [...own, ...extra] };
    const section = (rest) => add.section({ ...base, ...rest });

    add.topic({
      id: item.id, name, kind: item.kind ?? 'Encyclopedia topic', group: item.group, route,
      aliases: [item.name, words(item.id), ...(entry?.aliases ?? []), ...(item.aliases ?? [])],
      place: visitable ? item.id : null, parent: item.parent ?? null, hypothetical: Boolean(item.hypothetical),
      concept: item.group === 'idea' || item.id === 'black-hole-basics',
    });

    const status = ['strong', 'leading', 'open'].includes(item.evidence) ? { status: item.evidence } : {};
    const little = typeof item.little === 'string' ? item.little : item.little?.text;
    section({ field: 'overview', heading: item.name, reveal: [item.name], text: { little, junior: item.junior, teen: item.teen }, sources: item.teen === entry?.teen ? own : extra, ...status });
    if (item.line) section({ field: 'line', heading: item.name, reveal: [item.name], text: item.line, sources: extra });

    const { fact, evidence } = objectScience(item);
    const wow = typeof item.little === 'object' ? item.little?.wow : null;
    section({ field: 'wow', heading: 'Did you know?', press: ['Interesting facts'], reveal: ['Did you know?'], text: fact });
    if (visitable && wow && wow !== fact) {
      section({ field: 'wow', heading: 'Did you know?', route: { view: 'place', id: item.id }, press: ['Interesting facts'], reveal: ['Did you know?'], text: wow });
    }
    // Printed on the page in Science mode only, so other readers are told where it is from.
    if (evidence && !['strong', 'leading', 'open'].includes(evidence)) {
      section({ field: 'evidence', heading: 'Evidence and interpretation', reveal: ['Evidence and interpretation'], text: { science: evidence }, only: 'science' });
    }

    collectNumbers(section, item.id, name);
    const shown = (item.facts ?? []).filter(([label]) => !isMetricFact(item.id, label) && !(moonCount(item.id) !== null && MOON_FACT.test(label)) && !(COMPOSITION[item.id] && COMPOSITION_FACT.test(label)));
    const stated = (label, value, sources) => section({ field: 'fact', heading: 'Fast facts', lead: label, reveal: [label, 'Fast facts'], text: String(value), sources });
    for (const [label, value] of shown) stated(label, value, own);
    for (const [label, key, unit] of MEASURES) {
      if (typeof item[key] === 'number' && !shown.some(([known]) => known === label)) stated(label, measure(item[key], unit), extra);
    }
    if (item.sky) stated('Where to look', item.sky, extra);

    if (Array.isArray(item.history)) {
      for (const [when, text] of item.history) section({ field: 'history', heading: 'Discovery and exploration', lead: when, reveal: [`${when}:`, 'Discovery and exploration'], text: { junior: text }, sources: extra });
    } else if (item.history) {
      section({ field: 'history', heading: 'Discovery and exploration', reveal: ['Discovery and exploration'], text: { junior: item.history }, sources: own });
    }
    if (visitable && entry.history && entry.history !== item.history) {
      section({ field: 'history', heading: 'The story so far', route: { view: 'place', id: item.id }, reveal: ['The story so far', 'For grown-ups'], text: { junior: entry.history }, sources: own });
    }
    if (item.open) section({ field: 'open', heading: 'What we still don’t know', reveal: ['What we still don’t know'], text: item.open, status: 'open', sources: extra });

    if (isSmallBody(item)) collectSmallBody((rest) => section({ sources: extra, ...rest }), item);
    if (planet) collectPlanet((rest) => section({ sources: extra, ...rest }), planet, name);
    collectDetails(section, item, name);
  }
}

// Planet data that repeats a ranked number, sometimes with another definition.
const RANKED_DATA = new Set([
  'Mass', 'Average density', 'Gravity', 'Gravity at the cloud tops', 'Turns once in', 'Tilt', 'Orbit shape', 'Sunrise to sunrise', 'Air pressure', 'Day',
  'Average surface temperature', 'Temperature', 'Moons',
]);

function collectPlanet(section, planet, name) {
  planet.history.forEach((chapter, i) => section({
    field: 'chapter', heading: chapter.title, lead: chapter.when, press: [`${i + 1}. ${chapter.title}`], reveal: [chapter.title],
    text: { little: chapter.little, junior: chapter.more }, status: chapter.evidence.level, statusText: chapter.evidence.text,
  }));
  const inside = `What is inside ${name}?`;
  for (const layer of planet.inside.layers) section({ field: 'composition', heading: inside, lead: layer.name, reveal: [`${layer.name}:`, inside], text: layer.text });
  for (const [when, text] of planet.discovery) section({ field: 'history', heading: 'Discoveries and open questions', lead: when, reveal: [`${when}:`, 'Discoveries and open questions'], text: { junior: text } });
  for (const question of planet.open) section({ field: 'open', heading: 'Still to find out', reveal: ['Still to find out'], text: question, status: 'open' });
  for (const [label, value] of planet.data ?? []) {
    if (RANKED_DATA.has(label)) continue;
    section({ field: 'fact', heading: 'Planet data', lead: label, text: value, unprinted: true, note: `From the atlas’s planet data. The ${name} page does not print this figure.` });
  }
}

function collectDetails(section, item, name) {
  const profile = COMPOSITION[item.id];
  for (const [label, text, method] of profile?.items ?? []) {
    section({ field: 'composition', heading: 'Composition', lead: label, press: ['Composition'], reveal: [label], text: { junior: text }, method, sources: [['NASA · Composition and structure', profile.source]] });
  }
  for (const spot of PLACES_OF_INTEREST[item.id] ?? []) {
    const cited = spot.source ?? (spot.image && { title: spot.image.credit, href: spot.image.href });
    section({
      field: 'landmark', heading: 'Points of interest', lead: spot.title, press: ['Points of interest'], reveal: [spot.title],
      text: { little: spot.summary, junior: spot.detail }, ...(cited ? { sources: [cited] } : {}),
    });
  }
  const moons = moonDirectory(item.id);
  if (moons) {
    const count = moons.rows.length;
    const cited = { sources: [[moons.sourceLabel, moons.source]], press: ['Moons'] };
    const label = count === 1 ? '1 known moon' : `${count} known moons`;
    section({ field: 'moons', heading: 'Moons', lead: name, reveal: ['Moons'], text: count ? label : `${name} has no known natural satellites.`, counted: true, note: count ? moons.note : undefined, ...cited });
    for (const row of moons.rows) {
      if (row.description) section({ field: 'moon', heading: 'Moons', lead: row.name, reveal: [row.name, 'Moons'], text: row.description, ...cited });
    }
  }
  const clue = PLANET_DETECTIVES[item.id];
  if (clue) section({ field: 'evidence', heading: clue.clue, reveal: [clue.clue], text: { little: clue.little, junior: clue.junior, teen: clue.teen }, sources: [[`Source for “${clue.clue}”`, clue.source]] });
  const land = TERRAIN[item.id];
  if (land) section({ field: 'map', heading: 'Terrain Maps', route: article('terrain', item.id), text: { junior: land.description }, sources: [[land.credit, land.source]] });
  const photo = MISSION_PHOTOS[{ moon: 'lunar-far-side', 'carina-nebula': 'cosmic-cliffs' }[item.id] ?? item.id];
  if (photo) section({ field: 'photo', heading: 'Mission image', lead: photo.type, reveal: [photo.alt], text: photo.caption, sources: [[photo.credit, photo.source]] });
  if (item.image) section({ field: 'photo', heading: 'Mission image', lead: item.image.type ?? 'Observation', reveal: [item.image.alt], text: item.image.alt, note: 'This is the written description of the picture on that page.', sources: [item.image.source] });
}

// ---- Guides, tours and stories ------------------------------------------------------

function collectStarTypes(add) {
  for (const type of starTypes) {
    const topic = `type:${type.id}`;
    const route = article('star-types', type.id);
    const letter = type.id.length === 1 ? type.id : null;
    const short = type.name.split(' · ')[0];
    add.topic({
      id: topic, name: type.name, kind: 'Star types guide', group: 'type', route, concept: true,
      aliases: letter ? [`${letter} type`, `type ${letter}`, `class ${letter}`, `${letter} star`] : [short, words(type.id), ...short.split(' and ')],
    });
    const sources = Array.isArray(type.source) ? type.source : [type.source];
    add.section({ topic, field: 'overview', heading: type.name, route, reveal: [type.name], text: { little: type.summary, junior: `${type.summary} ${type.detail}` }, sources });
  }
}

function collectTours(add) {
  for (const [category, tour] of Object.entries(SKY_TOURS)) {
    const topic = `tour:${tour.id}`;
    add.topic({ id: topic, name: tour.title, kind: 'Illustrated tour', group: 'tour', route: article(category, tour.pages[0][0]), concept: true });
    for (const [id, title, little, more] of tour.pages) {
      add.section({ topic, field: 'chapter', heading: title, route: article(category, id), reveal: [title], text: { little, junior: `${little} ${more}` }, sources: tour.sources });
    }
  }
}

function collectEarthHistory(add) {
  const met = new Set();
  for (const stage of EARTH_STAGES) {
    const topic = `era:${stage.id}`;
    const route = article('earth-history', stage.id);
    const periods = stage.era.replace(/^the /i, '').split(/, | and (?:the )?/).map((name) => name.replace(/ (?:Eon|Period|Periods|Epoch)$/, ''));
    add.topic({ id: topic, name: stage.name, kind: `Earth History · ${stage.when}`, group: 'era', route, aliases: [stage.era, ...periods], concept: true });
    const base = { topic, about: ['earth'], route, sources: stage.sources };
    const sure = { status: stage.evidence.level, statusText: stage.evidence.text };
    add.section({ ...base, ...sure, field: 'overview', heading: stage.name, lead: stage.when, reveal: [stage.name], text: { little: stage.little, junior: stage.junior, teen: stage.teen } });
    add.section({ ...base, ...sure, field: 'why', heading: 'Why did Earth change?', lead: stage.when, reveal: ['Why did Earth change?'], text: { little: stage.why.little, junior: stage.why.more } });
    add.section({ ...base, field: 'life', heading: LIFE[stage.life.level].name, lead: stage.when, reveal: [LIFE[stage.life.level].name], text: stage.life.text });
    add.section({ ...base, status: stage.evidence.level, field: 'evidence', heading: 'How do we know?', lead: stage.when, reveal: ['How do we know?'], text: { junior: stage.evidence.text } });
    for (const [label, value] of stage.world) {
      add.section({ ...base, field: 'world', heading: 'How did the planet itself look?', lead: `${label}, ${stage.when.toLowerCase()}`, reveal: [label], text: value });
    }
    for (const id of stage.animals) {
      if (met.has(id)) continue;
      met.add(id);
      const animal = getCreature(id);
      const creature = `creature:${id}`;
      add.topic({ id: creature, name: animal.name, kind: animal.kind, group: 'creature', route, aliases: [words(id)] });
      const shown = { topic: creature, route, reveal: [animal.name], heading: animal.name, sources: stage.sources };
      add.section({ ...shown, field: 'overview', text: animal.fact });
      add.section({ ...shown, field: 'fact', lead: 'What it was', text: animal.kind });
      add.section({ ...shown, field: 'fact', lead: 'Size', text: animal.size });
      add.section({ ...shown, field: 'fact', lead: 'When it lived', text: { junior: livedText(animal) } });
    }
  }
}

function collectEarthMotion(add) {
  add.topic({ id: 'guide:drift', name: 'Pangaea to today', kind: 'Earth in motion', group: 'guide', route: article('earth-history', 'drift'), aliases: ['Pangaea', 'continental drift', 'plate tectonics', 'moving continents'], concept: true });
  for (const stop of PLATE_STOPS) {
    add.section({
      topic: 'guide:drift', about: ['earth'], field: 'chapter', heading: stop.title, lead: stop.ma ? `About ${stop.ma} million years ago` : 'Today', route: article('earth-history', 'drift'), press: [stop.ma ? `${stop.ma} Ma` : 'Today'], reveal: [stop.title],
      text: { little: stop.little, junior: `${stop.little} ${stop.detail}` }, sources: [EARTH_MOTION_SOURCES.plates, EARTH_MOTION_SOURCES.evidence],
    });
  }
  add.topic({ id: 'guide:weather', name: 'Weather in motion', kind: 'Earth in motion', group: 'guide', route: article('earth-history', 'weather'), aliases: ['hurricane', 'cyclone', 'tropical cyclone', 'cold front', 'weather'], concept: true });
  for (const lab of Object.values(WEATHER_LABS)) {
    add.section({
      topic: 'guide:weather', about: ['earth'], field: 'chapter', heading: lab.label, route: article('earth-history', 'weather'), press: [lab.label], reveal: [lab.phases[0]],
      text: { little: lab.little[0], junior: lab.detail }, sources: [EARTH_MOTION_SOURCES[lab.source]],
    });
  }
}

const cited = (ids) => ids.map((id) => REFERENCES[id]);

function collectLabs(add) {
  const moon = { topic: 'lab:moon-formation', about: ['moon'], route: article('science', 'moon-formation') };
  add.topic({ id: moon.topic, name: 'How did the Moon form?', kind: 'Science Lab', group: 'lab', route: moon.route, concept: true });
  // "Mechanism." and "Measurement." are the page's own labels, kept so quotes match it exactly.
  for (const model of MOON_MODELS) {
    const base = { ...moon, lead: model.title, reveal: [model.title, 'Compare models'], pick: { label: 'First Moon formation model', value: model.id }, sources: cited(model.sources), status: 'leading', statusText: model.status };
    add.section({ ...base, field: 'model', heading: 'Compare models', text: { little: model.simple, junior: model.simple, teen: `${model.simple} Mechanism. ${model.mechanism}` } });
    add.section({ ...base, field: 'evidence', heading: 'What it explains', text: { teen: model.fits } });
    add.section({ ...base, field: 'open', heading: 'What is unresolved', text: { teen: model.challenge }, status: 'open' });
  }
  for (const item of MOON_EVIDENCE) {
    const base = { ...moon, reveal: [item.title], sources: cited(item.sources) };
    add.section({ ...base, field: 'evidence', heading: item.title, text: { little: item.plain, teen: `${item.plain} Measurement. ${item.detail}` } });
    add.section({ ...base, field: 'evidence', heading: item.title, lead: 'What it can tell us', text: { teen: item.inference } });
  }
  for (const item of MOON_HISTORICAL) {
    add.section({ ...moon, field: 'model', heading: item.name, lead: 'Older alternative', reveal: [item.name], text: { little: item.summary, teen: `${item.summary} ${item.problem}` }, sources: cited(['nasa']) });
  }
  for (const lab of OTHER_LABS) {
    const base = { topic: `lab:${lab.id}`, route: article('science', lab.id), sources: cited(lab.sources) };
    add.topic({ id: base.topic, name: lab.title, kind: 'Science Lab', group: 'lab', route: base.route, aliases: [words(lab.id)], concept: true });
    add.section({ ...base, field: 'overview', heading: lab.title, reveal: [lab.title], text: lab.plain });
    add.section({ ...base, field: 'evidence', heading: 'What we measure', reveal: ['What we measure'], text: { teen: lab.evidence } });
    add.section({ ...base, field: 'model', heading: 'Try the calculation', reveal: ['Try the calculation'], text: { teen: lab.calculation } });
    add.section({ ...base, field: 'open', heading: 'Where the inference can fail', reveal: ['Where the inference can fail'], text: { teen: lab.caveat } });
  }
}

function collectStories(add) {
  for (const story of STORIES) {
    const topic = `story:${story.id}`;
    add.topic({ id: topic, name: story.name, kind: 'Interactive story', group: 'story', route: { view: 'story', id: story.id, step: 0 }, aliases: [words(story.id)], concept: true });
    story.steps.forEach((step, i) => add.section({
      topic, about: [story.about], field: 'story', heading: step.title, lead: step.when, route: { view: 'story', id: story.id, step: i }, reveal: [step.title],
      text: { little: step.little, junior: step.junior, teen: step.teen }, sources: story.sources, status: step.evidence.level, statusText: step.evidence.text,
    }));
  }
}

/**
 * Indexes one dated sequence of events. A new timeline page can reuse this:
 * events are { date, title, plain, science? } and sources are [title, url] or { title, url }.
 */
export function collectTimeline(add, { id, name, kind = 'Timeline', category, page, tagline, about = [], aliases = [], events, sources, dateText = (date) => date }) {
  const topic = `timeline:${id}`;
  const route = article(category, page ?? id);
  add.topic({ id: topic, name, kind, group: 'timeline', route, aliases: [words(id), ...name.split('–'), ...aliases] });
  if (tagline) add.section({ topic, about, field: 'overview', heading: name, route, reveal: [tagline], text: tagline, sources });
  for (const event of events) {
    const when = dateText(event.date);
    add.section({
      topic, about, field: 'event', heading: event.title, lead: when, route, press: [`${when} · ${event.title}`], reveal: [event.title],
      text: { little: event.plain, teen: [event.plain, event.science].filter(Boolean).join(' ') }, sources,
    });
  }
}

function collectJourneys(add) {
  for (const [id, mission] of Object.entries(JOURNEYS)) {
    collectTimeline(add, { ...mission, id, kind: 'Spacecraft journey', category: 'journeys', dateText: missionDate, aliases: { 'voyager-2': ['Voyager'], rosetta: ['Philae'] }[id] ?? [] });
    collectFindings(add, id, mission);
  }
}

/** Everything the guide can quote. Add a collector here for a new kind of page. */
export const COLLECTORS = [collectArticles, ...PAGE_COLLECTORS, collectStarTypes, collectTours, collectEarthHistory, collectEarthMotion, collectLabs, collectStories, collectJourneys];

/** Science Lab pages that go with an object, matching the buttons on its article. */
export function labFor(topic) {
  const id = { moon: 'moon-formation', earth: 'planet-interiors', jupiter: 'planet-interiors', saturn: 'planet-interiors', sun: 'stellar-physics' }[topic.id]
    ?? { star: 'stellar-physics', galaxy: 'galaxy-redshift', exoplanet: 'exoplanet-evidence' }[topic.group];
  if (!id) return null;
  const ids = id === 'moon-formation' ? [...MOON_MODELS, ...MOON_EVIDENCE].flatMap((item) => item.sources) : OTHER_LABS.find((lab) => lab.id === id).sources;
  return { topic: `lab:${id}`, route: article('science', id), sources: toSources(cited(unique(ids))) };
}

/**
 * Collects every topic and section.
 * Pass the encyclopedia's live `articles` and `categoryFor` so links always match
 * what it can open. `collectors` lets a caller add pages without editing this file.
 */
export function buildGuideContent({ articles = defaultArticles(), categoryFor = defaultCategory, collectors = [] } = {}) {
  const topics = new Map();
  const sections = [];
  const skipped = [];
  const add = {
    topic({ aliases = [], ...topic }) {
      const known = topics.get(topic.id);
      topics.set(topic.id, { ...known, ...topic, aliases: unique([topic.name, ...(known?.aliases ?? []), ...aliases, ...(ALIASES[topic.id] ?? [])]) });
    },
    section({ sources = [], text, ...section }) {
      const tiers = typeof text === 'string' ? { all: text } : Object.fromEntries(Object.entries(text ?? {}).filter(([, value]) => value));
      const list = toSources(sources);
      const id = `${section.topic}/${section.field}/${sections.length}`;
      if (!Object.values(tiers).some(Boolean) || !list.length || !topics.has(section.topic)) {
        skipped.push(id);
        return;
      }
      sections.push({ about: [], press: [], reveal: [], lead: '', ...section, id, text: tiers, sources: list });
    },
  };
  for (const collect of [...COLLECTORS, ...collectors]) collect(add, { articles, categoryFor });
  return { topics, sections, skipped };
}
