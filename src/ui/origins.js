// Cosmic Origins, the guide to nebulae and the planet-system viewer.
// The page styles are imported by the encyclopedia, so Node can load this file.

import { el, icon } from './dom.js';
import { readingTier } from '../data/catalog.js';
import { EVIDENCE } from '../data/stories.js';
import { ORIGINS_CHAPTERS, ORIGINS_INTRO, CHAPTER_FOR, getChapter, NEW_ORIGINS_EVIDENCE } from '../data/origins.js';
import { EXOTIC_SOURCES, KNOWN_WORLDS, NEBULAE_INTRO, NEBULA_TYPES, SYSTEMS_INTRO, SYSTEM_NOTES, SYSTEM_THEMES, systemEntries } from '../data/exotic-catalog.js';
import { LAB_GALAXIES, RULERS, cosmicYearText, expansionFrame, rulerPosition, sizeStrip, systemFrame } from '../lib/cosmos.js';
import { ORIGINS_SCENES, EXOTIC_NEBULA_SCENES, SIZE_VIEW, expansionScene, sizeScene, systemScene } from '../art/origins-scenes.js';
import { NEBULA_SCENES } from '../art/sky-scenes.js';
import { kit } from '../art/kit.js';

const button = (title, onclick, attributes = {}) => el('button', { type: 'button', class: 'button', onclick, ...attributes }, title);
const links = (sources) => el('ul', { class: 'origins-sources' }, sources.map(({ title, url }) => el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, title))));
const pressed = (list, isOn) => list.forEach((node) => node.setAttribute('aria-pressed', String(isOn(node))));
const NEBULA_ART = { ...NEBULA_SCENES, ...EXOTIC_NEBULA_SCENES };

function figure(prefix, scene, alt, caption, type = 'Schematic · not to scale') {
  const k = kit(prefix);
  const pane = el('div');
  pane.innerHTML = k.wrap(scene(k), { alt });
  return el('figure', { class: 'mission-photo' }, pane, el('figcaption', {}, el('span', { class: 'mission-photo__type' }, type), el('p', {}, caption)));
}

/** A tappable picture card. The art is decoration, so its labels are hidden. */
function card({ prefix, scene, title, note, onclick, current }) {
  const k = kit(prefix);
  const art = el('span', { class: 'origins-card__art', 'aria-hidden': 'true' });
  art.innerHTML = k.wrap(scene(k));
  return el('button', { type: 'button', class: 'origins-card', onclick, 'aria-current': current ? 'step' : null }, art, el('strong', {}, title), note && el('span', { class: 'origins-card__note' }, note));
}

const evidencePill = ({ level, text }) => el('p', { class: `evidence evidence--${level}` }, el('b', {}, EVIDENCE[level]), ' ', text);

// ---- The two time rulers ----------------------------------------------------------------

let rulerMode = 'even';

function timeRuler(currentId, go) {
  const rows = ORIGINS_CHAPTERS.map((chapter, i) => {
    const bar = chapter.span
      ? el('i', { class: ['origins-ruler__bar', chapter.fuzzy && `origins-ruler__bar--${chapter.fuzzy}`].filter(Boolean).join(' ') })
      : el('em', {}, 'No date to draw');
    const row = el('button', { type: 'button', class: 'origins-ruler__row', onclick: () => go(chapter.id), 'aria-current': chapter.id === currentId ? 'step' : null },
      el('span', { class: 'origins-ruler__name' }, `${i + 1}. ${chapter.title}`), el('span', { class: 'sr' }, `. ${chapter.when}`),
      el('span', { class: 'origins-ruler__track', 'aria-hidden': 'true' }, bar));
    return { chapter, bar, row };
  });
  const axis = el('div', { class: 'origins-ruler__axis', 'aria-hidden': 'true' });
  const note = el('p', { class: 'observe-caption', role: 'status' });
  const modes = Object.entries(RULERS).map(([id, ruler]) => button(ruler.name, () => { rulerMode = id; draw(); }, { 'data-ruler': id }));
  const share = (years) => Number(rulerPosition(years, rulerMode).toFixed(4));
  function draw() {
    for (const { chapter, bar } of rows) if (chapter.span) bar.setAttribute('style', `--from:${share(chapter.span[0])};--to:${share(chapter.span[1])}`);
    axis.replaceChildren(...RULERS[rulerMode].ticks.map(([years, name]) => el('span', { style: `--at:${share(years)}` }, name)));
    note.textContent = RULERS[rulerMode].note;
    pressed(modes, (node) => node.getAttribute('data-ruler') === rulerMode);
  }
  draw();
  return el('section', { class: 'origins-ruler', 'aria-label': 'Timeline of the ten chapters' },
    el('h4', {}, 'Timeline: 13.8 billion years'), el('div', { class: 'observe-controls', role: 'group', 'aria-label': 'Choose a ruler' }, modes),
    note, el('div', { class: 'origins-ruler__rows' }, rows.map(({ row }) => row)), axis,
    el('p', { class: 'observe-caption' }, 'Soft ends mark dates that are uncertain. Tap a chapter to open it.'));
}

// ---- Stretch space yourself ---------------------------------------------------------------

function expansionLab(level) {
  let home = LAB_GALAXIES[0].id;
  const pane = el('div', { class: 'origins-stage' });
  const readout = el('p', { class: 'observe-readout', role: 'status' });
  const table = el('dl', { class: 'facts' });
  const slider = el('input', { type: 'range', min: 100, max: 200, step: 5, value: 100, 'aria-label': 'Stretch space' });
  const homes = LAB_GALAXIES.map((galaxy) => button(galaxy.name, () => { home = galaxy.id; draw(); }, { 'data-home': galaxy.id }));
  function draw() {
    const stretch = Number(slider.value) / 100;
    const frame = expansionFrame(home, stretch);
    const k = kit('stretch');
    pane.innerHTML = k.wrap(expansionScene(k, frame), { alt: `Five made-up galaxies on a grid, seen from ${frame.home.name}. Every distance is ${stretch} times what it was at the start.` });
    pressed(homes, (node) => node.getAttribute('data-home') === home);
    readout.textContent = stretch === 1
      ? `You live in the ${frame.home.name} galaxy. Now move the slider.`
      : `From ${frame.home.name}, every other galaxy is ${stretch} times as far away as before. Change your home and it still looks the same. None of them is the centre.`;
    table.replaceChildren(...frame.galaxies.filter((galaxy) => !galaxy.isHome).map(({ name, distanceBefore, distanceNow }) => (stretch === 1
      ? el('div', {}, el('dt', {}, name), el('dd', {}, `${distanceBefore.toFixed(1)} steps away`))
      : el('div', {}, el('dt', {}, `${name}: ${(distanceNow - distanceBefore).toFixed(1)} steps farther`), el('dd', {}, `${distanceBefore.toFixed(1)} → ${distanceNow.toFixed(1)} steps`)))));
  }
  slider.addEventListener('input', draw);
  draw();
  return el('section', { class: 'observe-card origins-lab', 'aria-label': 'Expansion experiment' },
    el('h4', {}, 'Try it: stretch space'), el('p', {}, 'Pick a home galaxy, then stretch space.'),
    el('div', { class: 'observe-controls', role: 'group', 'aria-label': 'Home galaxy' }, homes), pane,
    el('label', { class: 'origins-slider' }, 'Stretch', slider), readout,
    level !== 'little' && table,
    level !== 'little' && el('p', { class: 'observe-caption' }, 'The farther away a galaxy was to begin with, the more its distance grows. That is the pattern astronomers find in real redshifts.'),
    el('p', { class: 'observe-caption' }, 'A flat model with invented galaxies. Only the space between them grows. The galaxies do not, because gravity holds each one together.'));
}

// ---- The journey ---------------------------------------------------------------------------

let focusHeading = false;

export function renderOrigins(parent, { id = '', level, open }) {
  const go = (next) => { focusHeading = true; open('origins', next); };
  const chapter = getChapter(id);
  if (chapter) renderChapter(parent, chapter, level, go, open);
  else renderStart(parent, level, go, open);
  if (focusHeading) {
    focusHeading = false;
    parent.querySelector('#origins-title')?.focus({ preventScroll: true });
  }
}

function renderStart(parent, level, go, open) {
  const little = level === 'little';
  const limits = el('ul', {}, ORIGINS_INTRO.limits.map((text) => el('li', {}, text)));
  parent.append(
    el('p', { class: 'atlas-strapline' }, 'COSMIC ORIGINS · A JOURNEY IN 10 CHAPTERS'),
    el('h3', { id: 'origins-title', tabindex: '-1' }, ORIGINS_INTRO.title),
    el('p', {}, little ? ORIGINS_INTRO.little : ORIGINS_INTRO.more),
    el('p', {}, button(['Start at the beginning ', icon('next')], () => go(ORIGINS_CHAPTERS[0].id), { class: 'button button--amber origins-start' })),
    little
      ? el('details', { class: 'grownups' }, el('summary', {}, 'For grown-ups: what nobody knows'), limits)
      : el('aside', { class: 'science-note' }, el('h4', {}, 'What this story can and cannot tell you'), limits),
    el('h4', {}, 'The ten chapters, in order'),
    el('ol', { class: 'origins-cards' }, ORIGINS_CHAPTERS.map((chapter, i) => el('li', {}, card({
      prefix: `card-${chapter.id}`, scene: ORIGINS_SCENES[chapter.id], title: `${i + 1}. ${chapter.title}`, note: chapter.when, onclick: () => go(chapter.id),
    })))),
    timeRuler(null, go),
    el('h4', {}, 'Keep exploring'),
    el('div', { class: 'atlas-library__cards' },
      button('Nebulae: where stars begin and end', () => open('nebulae')), button('Unusual planet systems', () => open('systems')),
      button('Earth History', () => open('earth-history')), button('How the Moon formed', () => open('science', 'moon-formation'))),
  );
}

function renderChapter(parent, chapter, level, go, open) {
  const little = level === 'little';
  const i = ORIGINS_CHAPTERS.indexOf(chapter);
  const [previous, next] = [ORIGINS_CHAPTERS[i - 1], ORIGINS_CHAPTERS[i + 1]];
  const steps = () => el('div', { class: 'atlas-library__nav origins-steps' },
    button(['‹ ', previous ? previous.title : 'Previous'], () => previous && go(previous.id), { disabled: !previous }),
    next ? button([next.title, ' ›'], () => go(next.id)) : button('Back to all chapters', () => go('')));
  const jump = el('select', { 'aria-label': 'Choose a Cosmic Origins chapter', onchange: (event) => go(event.target.value) },
    ORIGINS_CHAPTERS.map((item, index) => el('option', { value: item.id, selected: item === chapter }, `${index + 1}. ${item.title}`)));
  const compare = el('div', { class: 'origins-compare' },
    el('section', {}, el('h4', {}, 'What we can measure'), el('p', {}, chapter.observed)),
    el('section', {}, el('h4', {}, 'What we infer from models'), el('p', {}, chapter.inferred)));
  const append = (...items) => parent.append(...items.filter(Boolean));
  append(
    button('All chapters', () => go('')),
    el('p', { class: 'atlas-strapline' }, `COSMIC ORIGINS · ${i + 1} / ${ORIGINS_CHAPTERS.length}`),
    el('h3', { id: 'origins-title', tabindex: '-1' }, chapter.title),
    el('p', { class: 'origins-when' }, chapter.when),
    figure(`chapter-${chapter.id}`, ORIGINS_SCENES[chapter.id], chapter.alt, chapter.caption),
    el('p', {}, chapter[readingTier(level)]),
    chapter.id === 'expansion' && expansionLab(level),
    evidencePill(chapter.evidence),
    chapter.id === 'first-stars' && el('aside', { class: 'observe-card', 'aria-label': 'New evidence about early stars' },
      el('h4', {}, 'Discovery: Webb looks back to the first stars'),
      el('p', { class: 'observe-caption' }, '18 December 2026'),
      el('p', {}, little
        ? 'Can a telescope look back in time? Webb caught very old light from a little galaxy called Hebe. Its light carries clues that some of the earliest kinds of stars may have been shining there.'
        : 'We see Hebe as it was roughly 440 million years after the Big Bang. Its spectrum contains hydrogen and helium emission, but no detected lines from heavier elements. This is strong evidence for Population III stars, not a resolved photograph of the very first individual star. The age refers to the light we observe, not the date the first star was born.'),
      links([
        NEW_ORIGINS_EVIDENCE.hebe,
        ...(!little ? [NEW_ORIGINS_EVIDENCE.spectrum] : []),
        ...(level === 'science' || level === 'teen' ? [NEW_ORIGINS_EVIDENCE.paper] : []),
      ])),
    little ? el('details', { class: 'grownups' }, el('summary', {}, 'How do scientists know?'), compare) : compare,
    level === 'science' && el('aside', { class: 'science-note' }, el('h4', {}, 'Evidence and interpretation'), el('p', {}, chapter.science), el('h4', {}, 'Sources'), links(chapter.sources)),
    steps(),
    el('p', { class: 'observe-caption origins-calendar' }, el('strong', {}, 'If 13.8 billion years were one calendar year: '), cosmicYearText(chapter.span), '.'),
    timeRuler(chapter.id, go),
    el('label', {}, 'Jump to a chapter: ', jump),
    el('h4', {}, 'Go deeper'),
    el('div', { class: 'atlas-library__cards' }, chapter.related.map(([title, category, target]) => button(title, () => open(category, target)))),
    level !== 'science' && el('h4', {}, 'Sources'),
    level !== 'science' && links(chapter.sources),
  );
}

/** A way back into the journey from articles that existed before it. */
export function chapterButton(id, open) {
  const chapter = getChapter(CHAPTER_FOR[id]);
  return chapter && button(`In the big story: ${chapter.title}`, () => open('origins', chapter.id));
}

// ---- Nebulae ---------------------------------------------------------------------------------

export function renderNebulae(parent, { level, open, find }) {
  parent.append(
    el('p', { class: 'atlas-strapline' }, 'CLOUDS OF GAS AND DUST'), el('h3', {}, NEBULAE_INTRO.title),
    el('p', {}, level === 'little' ? NEBULAE_INTRO.little : NEBULAE_INTRO.more),
    ...NEBULA_TYPES.map((type) => el('section', { class: 'origins-type' },
      el('h4', {}, type.name), el('p', {}, type.what),
      level !== 'little' && el('p', { class: 'observe-caption' }, el('strong', {}, 'The clue: '), type.clue),
      el('div', { class: 'origins-cards' }, type.members.map((id) => {
        const entry = find(id);
        return card({ prefix: `nebula-${id}`, scene: NEBULA_ART[id], title: entry.name, note: entry.kind, onclick: () => open('nebulae', id) });
      })))),
    el('p', { class: 'observe-caption' }, 'These cards are drawings. Many telescope pictures also use assigned colours, to show light our eyes cannot see or to separate one gas from another.'),
    el('h4', {}, 'Sources'), links([EXOTIC_SOURCES.decoding]),
  );
}

// ---- Planet systems ------------------------------------------------------------------------------

let theme = 'all';

export function renderSystems(parent, { level, open, find }) {
  const shown = el('div', { class: 'origins-cards' });
  const status = el('p', { class: 'observe-caption', role: 'status' });
  const filters = [{ id: 'all', name: 'All' }, ...SYSTEM_THEMES].map(({ id, name }) => button(name, () => { theme = id; draw(); }, { 'data-theme': id }));
  function draw() {
    const list = systemEntries.filter((entry) => theme === 'all' || entry.themes.includes(theme));
    shown.replaceChildren(...list.map((entry) => card({ prefix: `system-${entry.id}`, scene: (k) => systemScene(k, systemFrame(entry.system)), title: entry.name, note: entry.kind, onclick: () => open('systems', entry.id) })));
    status.textContent = `${list.length} of ${systemEntries.length} systems shown`;
    pressed(filters, (node) => node.getAttribute('data-theme') === theme);
  }
  draw();
  const notes = el('dl', { class: 'origins-notes' }, SYSTEM_NOTES.map(({ title, text }) => el('div', {}, el('dt', {}, title), el('dd', {}, text))));
  parent.append(
    el('p', { class: 'atlas-strapline' }, 'OTHER SUNS, OTHER PLANETS'), el('h3', {}, SYSTEMS_INTRO.title),
    el('p', {}, level === 'little' ? SYSTEMS_INTRO.little : SYSTEMS_INTRO.more),
    el('div', { class: 'observe-controls', role: 'group', 'aria-label': 'Choose a kind of system' }, filters), status, shown,
    level === 'little'
      ? el('details', { class: 'grownups' }, el('summary', {}, 'For grown-ups: three things to keep in mind'), notes)
      : el('aside', { class: 'science-note' }, el('h4', {}, 'Three things to keep in mind'), notes),
    el('h4', {}, 'More worlds in the atlas'),
    el('div', { class: 'atlas-library__cards' }, KNOWN_WORLDS.map(([category, id]) => button(find(id).name, () => open(category, id)))),
    el('h4', {}, 'Sources'), links([EXOTIC_SOURCES.superEarths, EXOTIC_SOURCES.exoplanets]),
  );
}

const lapText = (laps) => (laps < 10 ? laps.toFixed(1) : String(Math.floor(laps)));

/** The orbit player and the true-scale line-up for one system. */
export function systemExhibit(entry) {
  const { system } = entry;
  const single = system.planets.length === 1;
  const pane = el('div', { class: 'origins-stage' });
  const readout = el('p', { class: 'observe-readout' });
  const slider = el('input', { type: 'range', min: 0, max: 1000, step: 1, value: 0, 'aria-label': `Time in the ${entry.name} system` });
  const play = button('▶ Play', () => (raf === null ? begin() : stop()), { class: 'button origins-play' });
  const SECONDS = 30;
  let [current, raf, previous] = [0, null, null];

  function draw() {
    const frame = systemFrame(system, (current / 1000) * system.span);
    const k = kit(`orbits-${entry.id}`);
    pane.innerHTML = k.wrap(systemScene(k, frame), { alt: `Schematic orbits: ${system.stars.length > 1 ? 'two stars' : 'one star'} and ${system.planets.length} known planet${single ? '' : 's'}.` });
    readout.textContent = `Day ${frame.day.toFixed(frame.day < 100 ? 1 : 0)}. Laps so far: ${frame.planets.map((planet) => `${planet.name} ${lapText(planet.laps)}`).join(' · ')}${frame.starLaps ? `. The two stars: ${lapText(frame.starLaps)}` : ''}`;
    slider.setAttribute('aria-valuetext', `Day ${Math.round(frame.day)}`);
  }
  function stop() {
    if (raf !== null) cancelAnimationFrame(raf);
    [raf, previous] = [null, null];
    play.textContent = '▶ Play';
  }
  function tick(time) {
    if (!pane.isConnected || !pane.closest('dialog[open]') || document.hidden || document.body.dataset.calm === 'true') { stop(); return; }
    // About 30 pictures a second is smooth enough here, and kinder to phones.
    if (previous === null || time - previous >= 30) {
      if (previous !== null) current = Math.min(1000, current + (Math.min(time - previous, 80) * 1000) / (SECONDS * 1000));
      previous = time;
      slider.value = Math.round(current);
      draw();
      if (current >= 1000) { stop(); return; }
    }
    raf = requestAnimationFrame(tick);
  }
  function begin() {
    if (current >= 1000) current = 0;
    play.textContent = '⏸ Pause';
    raf = requestAnimationFrame(tick);
  }
  slider.addEventListener('input', () => { stop(); current = Number(slider.value); draw(); });
  draw();

  const strip = sizeStrip(system);
  const unmeasured = system.planets.filter((planet) => !planet.radius).map((planet) => planet.name);
  let sizes;
  if (strip) {
    const k = kit(`sizes-${entry.id}`);
    const line = el('div', { class: 'origins-stage' });
    line.innerHTML = k.wrap(sizeScene(k, strip), { alt: `Planet widths compared with Earth: ${strip.items.slice(1).map((item) => `${item.name}, ${item.radius} times`).join('; ')}.`, width: SIZE_VIEW.width, height: SIZE_VIEW.height });
    sizes = el('figure', { class: 'origins-sizes' }, line, el('figcaption', { class: 'observe-caption' },
      `Widths are to scale with Earth. Colours are invented.${unmeasured.length ? ` Not drawn, because nobody has measured their widths: ${unmeasured.join(', ')}.` : ''}`));
  } else {
    sizes = el('p', { class: 'observe-caption' }, 'No sizes to compare: nobody has measured the width of any planet here. The dots in the diagram are all the same size.');
  }
  return el('section', { class: 'origins-system' },
    el('h4', {}, single ? 'Watch the orbit' : 'Watch the orbits'),
    el('div', { class: 'observe-card' }, pane, el('div', { class: 'origins-transport' }, play, slider), readout,
      el('p', { class: 'observe-caption' }, `Schematic. ${single ? 'The length of the year is' : 'The order of the planets and the lengths of their years are'} from measurements. Spacing, sizes and starting points are not. ${entry.visualNote}`)),
    el('h4', {}, 'How big are they?'), sizes);
}
