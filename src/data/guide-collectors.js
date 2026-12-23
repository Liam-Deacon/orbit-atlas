// Ask the Atlas: collectors for planet numbers, rankings, puzzles, Cosmic Origins,
// nebulae, planet systems, small bodies and mission findings.
// guide-index.js explains what a section is, and runs these with its own.
//
// PLANET NUMBERS
// A planet's distance, year, day, size and so on come from METRICS and nowhere else.
// Each links to the comparison page that prints it. The older plain facts are rounded,
// or use another definition, so they are left out rather than quoted beside it.

import { PLANET_IDS, standing } from '../lib/planet-stats.js';
import { EXOTIC_SOURCES, NEBULAE_INTRO, NEBULA_TYPES, SYSTEMS_INTRO, SYSTEM_NOTES } from './exotic-catalog.js';
import { ORIGINS_CHAPTERS, ORIGINS_INTRO } from './origins.js';
import { COAST, LIFE_STEPS } from './life-history.js';
import { METRICS, PLANET_SOURCES, focusTitle, sourcesForValue, valueStatement } from './planet-metrics.js';
import { CLAIM_TYPES, PUZZLES } from './planet-puzzles.js';

export const article = (category, id = '') => ({ view: 'article', category, id });

const lines = (text) => [text ?? []].flat().join(' ');
const planetSources = (keys) => [...new Set(keys)].map((key) => PLANET_SOURCES[key]);

/** Other names for these topics, by topic id. */
export const COLLECTED_ALIASES = {
  'puzzle:runaway-greenhouse': ['runaway greenhouse', 'greenhouse effect', 'Venus so hot', 'Venus the hottest planet'],
  'puzzle:mercury-dance': ['spin-orbit resonance', '3:2 resonance'],
  'puzzle:water-loss': ['deuterium', 'heavy hydrogen', 'atmospheric escape'],
  'puzzle:many-days': ['differential rotation'],
  'puzzle:long-years': ['Kepler’s third law', 'Kepler’s law'],
  'puzzle:venus-spin': ['retrograde rotation', 'Venus spin backward', 'Venus spin backwards', 'Venus spin so slowly'],
  'puzzle:uranus-tilt': ['Uranus tilted', 'Uranus sideways', 'Uranus on its side', 'Uranus tipped over'],
  'puzzle:seasons': ['seasons', 'solstice'],
  origins: ['early universe', 'cosmic timeline', 'cosmic calendar'],
  'origins:expansion': ['expanding universe', 'expansion of the universe', 'expansion of space', 'universe expanding', 'universe is expanding', 'space is expanding'],
  'origins:inflation': ['inflation', 'cosmic inflation'],
  'origins:first-nuclei': ['nucleosynthesis', 'Big Bang nucleosynthesis', 'first elements'],
  'origins:first-light': ['cosmic microwave background', 'CMB', 'recombination', 'first light'],
  'origins:first-stars': ['cosmic dawn', 'Population III', 'dark ages', 'first stars form', 'first stars formed', 'first stars shine'],
  'origins:first-galaxies': ['first galaxies', 'galaxy formation'],
  'origins:reionization': ['reionization', 'reionisation', 'epoch of reionization'],
  'origins:milky-way': ['chemical elements'],
  'origins:solar-nebula': ['solar nebula'],
  'origins:planets': ['planet formation', 'planets form', 'planets formed', 'planets made','accretion', 'differentiation'],
};

// ---- One planet's numbers ------------------------------------------------------------

/** Other words people use to ask for each number. */
const METRIC_WORDS = {
  year: 'orbit lap trip around the Sun', 'solar-day': 'noon to noon', spin: 'rotation rotate turn sidereal', tilt: 'lean leaning axis obliquity', distance: 'far away',
  'orbit-shape': 'eccentricity oval ellipse circle', speed: 'fast moving travel velocity', diameter: 'big size', mass: 'heavy weigh', density: 'dense', gravity: 'pull',
  escape: 'velocity leave', temperature: 'hot cold', pressure: 'atmosphere atmospheric bar',
};

const caution = (metric) => (metric.caveat ? { note: metric.caveat, mustSay: true } : {});

/** Every ranked number of one planet, worded and linked exactly as its comparison page prints it. */
export function collectNumbers(section, id, name) {
  if (!PLANET_IDS.includes(id)) return;
  for (const metric of METRICS) {
    // The Moons tab lists every moon with its own sources, so it answers those questions.
    if (metric.id === 'moons') continue;
    section({
      field: 'fact', heading: metric.name, lead: metric.tile, route: article('compare', `${metric.id}.${id}`), reveal: [focusTitle(name, metric, id), metric.name],
      text: valueStatement(metric, id), words: METRIC_WORDS[metric.id], sources: sourcesForValue(metric, id), ...caution(metric),
    });
  }
}

// ---- Asteroids, comets, visitors and what missions found ---------------------------------

const SAFETY = 'Is it a danger to Earth?';
const safetyNote = (text) => ({ field: 'safety', heading: SAFETY, reveal: [`${SAFETY} ${text}`], text, words: 'dangerous hit crash threat safe' });

export function collectSmallBody(section, item) {
  const { saw, wonder } = item.little;
  if (saw || item.measured) section({ field: 'evidence', heading: 'Measured', reveal: ['Measured', 'What we saw'], text: { little: saw, junior: lines(item.measured) } });
  if (item.inferred) section({ field: 'model', heading: 'Interpretation', reveal: ['Interpretation', item.name], text: { junior: lines(item.inferred) } });
  if (wonder || item.unknown) section({ field: 'open', heading: 'Not known yet', reveal: ['Not known yet', 'What we wonder'], text: { little: wonder, junior: lines(item.unknown) }, status: 'open' });
  if (item.safety) section(safetyNote(item.safety));
}

export function collectFindings(add, id, { findings, safety, about, sources }) {
  if (!findings) return;
  const heading = 'What did it find?';
  const base = { topic: `timeline:${id}`, about, route: article('journeys', id), heading, sources };
  add.section({ ...base, field: 'finding', reveal: ['Measured', heading], text: { little: findings.little, junior: lines(findings.measured) } });
  add.section({ ...base, field: 'model', lead: 'Interpretation', reveal: ['Interpretation', heading], text: { junior: lines(findings.inferred) } });
  add.section({ ...base, field: 'open', lead: 'Not known yet', reveal: ['Not known yet', heading], text: { junior: lines(findings.unknown) }, status: 'open' });
  if (safety) add.section({ ...base, ...safetyNote(safety) });
}

// ---- Comparing planets, and the puzzles behind the numbers ---------------------------------

/** How people ask for the largest and the smallest value of each number. */
const ENDS = {
  year: ['planet longest year', 'planet shortest year'], 'solar-day': ['planet longest day', 'planet shortest day'], spin: ['planet spins slowest', 'planet spins fastest'],
  tilt: ['planet most tilted', 'planet least tilted'], distance: ['farthest planet furthest', 'closest planet nearest'], 'orbit-shape': ['planet stretched orbit', 'planet roundest orbit'],
  speed: ['planet moves fastest', 'planet moves slowest'], diameter: ['largest planet widest', 'smallest planet narrowest'], mass: ['heaviest planet massive', 'lightest planet'],
  density: ['densest planet', 'least dense planet'], gravity: ['planet strongest gravity', 'planet weakest gravity'], escape: ['hardest planet to leave', 'easiest planet to leave'],
  temperature: ['hottest planet', 'coldest planet'], pressure: ['planet thickest air highest pressure', 'planet thinnest air lowest pressure'], moons: ['planet most moons', 'planet fewest moons'],
};

function collectRankings(add) {
  for (const metric of METRICS) {
    const topic = `compare:${metric.id}`;
    // Distance is measured from the Sun, so questions that name the Sun have to find it.
    const about = metric.id === 'distance' ? ['sun'] : [];
    const base = { topic, route: article('compare', metric.id), sources: planetSources(metric.sources), ...caution(metric) };
    // A topic called just "Mass" or "Gravity" would capture questions about those ideas.
    add.topic({ id: topic, name: `Planet ranking: ${metric.name}`, kind: 'Compare planets', group: 'compare', route: base.route, concept: true });
    add.section({ ...base, about, field: 'ranking', heading: metric.name, reveal: [metric.name], text: { little: metric.little, junior: metric.junior, teen: metric.teen } });
    add.section({ ...base, field: 'normal', heading: 'What is normal?', lead: metric.name, reveal: ['What is normal?'], text: { little: metric.norm[0], junior: metric.norm.join(' ') }, words: 'usual average typical median' });
    for (const [planet, text] of metric.outliers) {
      const { rank, of } = standing(metric, planet);
      add.section({
        ...base, topic: planet, about: [topic, ...about], field: 'outlier', heading: 'The odd ones out', lead: metric.name, reveal: ['The odd ones out'], text,
        words: (rank === 1 ? ENDS[metric.id]?.[0] : rank === of ? ENDS[metric.id]?.[1] : '') ?? '',
      });
    }
    const checked = { ...base, field: 'evidence', heading: 'How do we know, and how sure are we?', reveal: ['How do we know, and how sure are we?'] };
    add.section({ ...checked, lead: `${metric.name}: how it is measured`, text: metric.measure });
    add.section({ ...checked, lead: `${metric.name}: take care`, text: metric.uncertainty });
  }
}

// A competing idea gets no badge. Its lead already says that it is not proven.
const CLAIM_STATUS = { explained: { status: 'strong' }, leading: { status: 'leading' } };

function collectPuzzles(add) {
  for (const puzzle of PUZZLES) {
    const base = { topic: `puzzle:${puzzle.id}`, about: puzzle.planets, route: article('puzzles', puzzle.id) };
    const all = planetSources([...puzzle.evidence, ...puzzle.ideas].flatMap((item) => item.sources));
    add.topic({ id: base.topic, name: puzzle.name, kind: 'Planet puzzle', group: 'puzzle', route: base.route, concept: true });
    add.section({ ...base, field: 'puzzle', heading: puzzle.name, reveal: [puzzle.name], text: { little: puzzle.little, junior: puzzle.junior, teen: puzzle.teen }, sources: all, status: puzzle.status });
    for (const item of puzzle.evidence) {
      add.section({ ...base, field: 'evidence', heading: 'What we have measured', lead: CLAIM_TYPES[item.type], reveal: [item.text, 'What we have measured'], text: item.text, sources: planetSources(item.sources) });
    }
    for (const idea of puzzle.ideas) {
      const claim = { ...base, field: 'model', heading: idea.name, sources: planetSources(idea.sources) };
      const settled = idea.type === 'explained';
      add.section({ ...claim, ...CLAIM_STATUS[idea.type], lead: CLAIM_TYPES[idea.type], reveal: [idea.name], text: { little: idea.little, junior: idea.more } });
      // Each of these paragraphs opens with the page's own label, which becomes the lead here.
      const details = [[settled ? 'What it explains' : 'In its favour', idea.fits, 'model'], [settled ? 'What is less simple' : 'What is not solved', idea.challenge, 'open'], ['How to test it', idea.test, 'model']];
      for (const [label, text, field] of details) add.section({ ...claim, field, lead: label, reveal: [`${label}. ${text}`, idea.name], text: { junior: text } });
    }
    const limit = 'What this does not tell us';
    add.section({ ...base, field: 'open', heading: limit, reveal: [`${limit}. ${puzzle.cannotSay}`, puzzle.name], text: puzzle.cannotSay, sources: all });
  }
}

// ---- Origins, nebulae and planet systems ----------------------------------------------------

// Articles about the same event as a chapter. "The Big Bang" is left out, because
// questions about the age of the universe belong to that article.
const CHAPTER_ABOUT = { 'first-stars': ['first-stars'], 'milky-way': ['milky-way'], 'solar-nebula': ['solar-system-birth'], planets: ['solar-system-birth'] };

function collectOrigins(add) {
  const start = {
    topic: 'origins', route: article('origins'), sources: ORIGINS_CHAPTERS.slice(0, 4).flatMap((chapter) => chapter.sources),
    note: 'The opening page lists no sources of its own. These are the ones its first four chapters cite.',
  };
  add.topic({ id: 'origins', name: 'Cosmic Origins', kind: 'Journey in 10 chapters', group: 'origins', route: start.route, concept: true });
  add.section({ ...start, field: 'overview', heading: ORIGINS_INTRO.title, reveal: [ORIGINS_INTRO.title], text: { little: ORIGINS_INTRO.little, junior: ORIGINS_INTRO.more } });
  const limits = 'What this story can and cannot tell you';
  for (const text of ORIGINS_INTRO.limits) add.section({ ...start, field: 'open', heading: limits, reveal: [limits, 'For grown-ups: what nobody knows'], text });

  for (const chapter of ORIGINS_CHAPTERS) {
    // Two chapters share an id with an article, so chapter topics carry a prefix.
    const base = { topic: `origins:${chapter.id}`, about: CHAPTER_ABOUT[chapter.id] ?? [], route: article('origins', chapter.id), sources: chapter.sources };
    const sure = { status: chapter.evidence.level, statusText: chapter.evidence.text };
    add.topic({ id: base.topic, name: chapter.title, kind: 'Cosmic Origins chapter', group: 'origins', route: base.route, concept: true });
    add.section({ ...base, ...sure, field: 'overview', heading: chapter.title, lead: chapter.when, reveal: [chapter.title], text: { little: chapter.little, junior: chapter.junior, teen: chapter.teen } });
    add.section({ ...base, field: 'evidence', heading: 'What we can measure', reveal: ['What we can measure'], text: { junior: chapter.observed } });
    add.section({ ...base, ...sure, field: 'model', heading: 'What we infer from models', reveal: ['What we infer from models'], text: { junior: chapter.inferred } });
    add.section({ ...base, ...sure, field: 'evidence', heading: 'Evidence and interpretation', reveal: ['Evidence and interpretation'], text: { science: chapter.science }, only: 'science' });
  }
}

const NEBULA_ALIASES = { nursery: ['star nursery', 'stellar nursery'], dark: ['dark cloud', 'dark nebula'], planetary: ['planetary nebula'], remnant: ['supernova remnant'] };

function collectNebulae(add) {
  const base = { topic: 'guide:nebulae', route: article('nebulae'), sources: [EXOTIC_SOURCES.decoding] };
  add.topic({ id: base.topic, name: NEBULAE_INTRO.title, kind: 'Guide to nebulae', group: 'guide', route: base.route, aliases: ['nebula'], concept: true });
  add.section({ ...base, field: 'overview', heading: NEBULAE_INTRO.title, reveal: [NEBULAE_INTRO.title], text: { little: NEBULAE_INTRO.little, junior: NEBULAE_INTRO.more } });
  for (const type of NEBULA_TYPES) {
    const topic = `nebula:${type.id}`;
    add.topic({ id: topic, name: type.name, kind: 'Kind of nebula', group: 'guide', route: base.route, aliases: NEBULA_ALIASES[type.id], concept: true });
    // "The clue:" is the page's own label, kept so the quote matches it exactly.
    add.section({ ...base, topic, about: [base.topic], field: 'overview', heading: type.name, reveal: [type.name], text: { little: type.what, junior: `${type.what} The clue: ${type.clue}` } });
  }
}

const NOTE_TOPICS = { 'super-earth': { name: 'Super-Earths', aliases: ['super-Earth'] }, 'habitable-zone': { name: 'Habitable zone', aliases: ['Goldilocks zone'] } };

function collectSystems(add) {
  const base = { topic: 'guide:systems', route: article('systems'), sources: [EXOTIC_SOURCES.superEarths, EXOTIC_SOURCES.exoplanets] };
  add.topic({ id: base.topic, name: SYSTEMS_INTRO.title, kind: 'Guide to planet systems', group: 'guide', route: base.route, aliases: ['planet systems', 'planetary systems', 'other solar systems', 'exoplanet systems'], concept: true });
  add.section({ ...base, field: 'overview', heading: SYSTEMS_INTRO.title, reveal: [SYSTEMS_INTRO.title], text: { little: SYSTEMS_INTRO.little, junior: SYSTEMS_INTRO.more } });
  for (const { id, title, text } of SYSTEM_NOTES) {
    const own = NOTE_TOPICS[id];
    const topic = own ? `systems:${id}` : base.topic;
    if (own) add.topic({ id: topic, ...own, kind: 'Planet systems guide', group: 'guide', route: base.route, concept: true });
    add.section({ ...base, topic, about: own ? [base.topic] : [], field: own ? 'overview' : 'line', heading: title, reveal: [title], text });
  }
}

function collectLife(add) {
  for (const item of [...LIFE_STEPS, COAST]) {
    const topic = `life:${item.id}`;
    const route = article('life', item.id);
    const base = { topic, route, sources: item.sources };
    const aliases = item.id === 'coast' ? ['early life on coastlines', 'microbes on the shore', 'shallow water life', 'why life flourished on coastlines'] : [];
    add.topic({ id: topic, name: item.title, group: 'life', kind: 'Life on Earth', route, aliases, concept: true });
    add.section({ ...base, field: 'overview', heading: item.title, lead: item.when ?? '', reveal: [item.title],
      text: { little: item.little, junior: item.junior, teen: item.teen, science: item.teen },
      status: item.level, ...(item === COAST ? { note: COAST.caution.more, mustSay: true } : {}) });
    if (item.evidence) add.section({ ...base, field: 'evidence', heading: 'Evidence and interpretation',
      reveal: ['Evidence and interpretation'], text: { science: item.evidence }, only: 'science' });
  }
  const base = { topic: 'life:coast', route: article('life', COAST.id), sources: COAST.sources };
  for (const reason of COAST.reasons) add.section({ ...base, field: 'evidence', heading: reason.title, reveal: [reason.title],
    text: { little: reason.little, junior: reason.more }, note: COAST.caution.more, mustSay: true });
  add.section({ ...base, field: 'open', heading: 'What this does not show', reveal: ['What this does not show'],
    text: { little: COAST.caution.little, junior: COAST.caution.more }, status: 'open' });
}

export const PAGE_COLLECTORS = [collectRankings, collectPuzzles, collectOrigins, collectNebulae, collectSystems, collectLife];
