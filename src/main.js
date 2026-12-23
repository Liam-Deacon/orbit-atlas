// App controller: one state object, one route, one view (3D or 2D).

import {
  DOCK, LEVELS, REGIONS, childrenOf, contentFor, getEntry, getLevel, neighborOf, parseRoute, routeToHash, readingTier, resolveLevel,
} from './data/catalog.js';
import { EVIDENCE, STORIES, getStory } from './data/stories.js';
import { getBody } from './data/bodies.js';
import { SPEEDS, TAU, describeSpeed, lapProgress, rideStats, turnBlur } from './lib/orbits.js';
import { $, el, icon, orb } from './ui/dom.js';
import { createNarrator } from './ui/speech.js';
import { installAmbientMusic } from './ui/ambient-music.js';
import './ui/ambient-music.css';
import { FlatView } from './ui/flat-view.js';
import { missionFigure } from './ui/mission-photos.js';
import { installEncyclopedia, categoryFor, explorerFigure } from './ui/encyclopedia-compact.js';
import { STORY_SCENES } from './art/story-scenes.js';
import { kit } from './art/kit.js';
import { installAtlasMenu, renderPlaces, renderPlaceNavigation } from './ui/atlas-shell.js';
import { renderExplorerDetails, explorerStatFilter } from './ui/explorer-details.js';
import { TERRAIN } from './data/terrain.js';
import { keepPlainFact } from './data/planet-metrics.js';
import { renderMetricTiles, renderPuzzleLinks } from './ui/planet-compare.js';
import { createGuideResearch } from './lib/guide-research.js';
import { installGuide } from './ui/guide.js';
import { createGuideVoice } from './ui/guide-voice.js';
import './ui/guide.css';
import './ui/guide-extras.css';
import { RELEASE } from './data/release.js';

const calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const sheetQuery = window.matchMedia('(max-width: 820px) and (orientation: portrait)');

const ui = Object.fromEntries([
  'scene', 'flat', 'labels', 'top', 'level', 'hero', 'hero-ride', 'hero-meet', 'ride', 'panel', 'deck', 'more',
  'pause', 'speed', 'console', 'tab-solar', 'tab-deep', 'tab-ride', 'dock', 'zoom-out', 'zoom-in', 'reset', 'notice', 'live', 'loader', 'progress',
  'places-dialog', 'about-dialog',
].map((id) => [id, document.getElementById(id)]));

const levelFromLocation = () => resolveLevel(new URLSearchParams(location.search).get('age'));
const state = {
  level: levelFromLocation(),
  route: parseRoute(window.location.hash),
  region: 'solar',
  panelOpen: false,
  paused: calmQuery.matches,
  calm: calmQuery.matches,
  speed: 1,
  moon: true,
  days: 0,
  boarded: 0,
};

let view = null;
let rideParts = null;
let lastHud = 0;
let guide = null;

const music = installAmbientMusic(document.getElementById('atlas-menu'));
const guideVoice = createGuideVoice(); // The guide's own voice. It shares the browser's speech queue.
const duckMusic = () => music.setDucked(narrator.speaking || guideVoice.state.speaking);
const narrator = createNarrator(() => {
  updateListenButton();
  duckMusic();
  guide?.narratorChanged();
});
guideVoice.watch(duckMusic);

// ---- Routes ------------------------------------------------------------------

function engineRoute(route) {
  switch (route.mode) {
    case 'ride': return { stage: 'solar', view: 'ride', id: 'earth' };
    case 'overview': return { stage: route.region, view: 'overview' };
    case 'place': return { stage: getEntry(route.id).region, view: 'place', id: route.id };
    case 'story': return { stage: getStory(route.id).stage, view: 'story', id: route.id, step: route.step };
    default: return { stage: 'solar', view: 'hero', id: 'earth' };
  }
}

function regionOf(route) {
  if (route.mode === 'place') return getEntry(route.id).region;
  return route.mode === 'overview' ? route.region : 'solar';
}

function describeRoute(route) {
  if (route.mode === 'ride') return 'Riding on Earth';
  if (route.mode === 'overview') return REGIONS[route.region].name;
  if (route.mode === 'place') return getEntry(route.id).name;
  if (route.mode === 'story') {
    const story = getStory(route.id);
    return `${story.name}, step ${route.step + 1}: ${story.steps[route.step].title}`;
  }
  return 'Earth, our starting point';
}

function navigate(route, { push = true, focusPanel = false } = {}) {
  narrator.stop();
  guideVoice.stop();
  guide?.close(); // Also stops a summary or an outside search.
  const hash = routeToHash(route);
  if (push && hash !== routeToHash(state.route)) {
    window.history.pushState(null, '', `${window.location.pathname}${window.location.search}${hash}`);
  }
  applyRoute(route);
  render();
  view?.goTo(engineRoute(route));
  ui.live.textContent = describeRoute(route);
  if (focusPanel && state.panelOpen) $('#panel-title')?.focus({ preventScroll: true });
}

/** Updates state for a route without drawing anything. */
function applyRoute(route) {
  state.route = route;
  state.region = regionOf(route);
  state.panelOpen = route.mode === 'place' || route.mode === 'story';
  if (route.mode === 'ride') {
    state.boarded = state.days;
    if (!state.calm) setPaused(false);
  } else if (!state.moon) {
    setMoon(true);
  }
  view?.setSpeed(pace());
}

// ---- Settings ------------------------------------------------------------------

function setPaused(paused) {
  state.paused = paused;
  view?.setPaused(paused);
  renderTime();
}

function setMoon(shown) {
  state.moon = shown;
  view?.setMoon(shown);
  updateRide(true);
}

function setCalm(calm) {
  state.calm = calm;
  document.body.dataset.calm = String(calm);
  view?.setCalm(calm);
  setPaused(calm);
}

/** Days per second for this view. Close-ups and deep space use the gentler steps. */
function pace() {
  const journey = state.route.mode === 'ride' || (state.route.mode === 'overview' && state.region === 'solar');
  return SPEEDS[state.speed][journey ? 'daysPerSecond' : 'closeUp'];
}

function cycleSpeed() {
  state.speed = (state.speed + 1) % SPEEDS.length;
  view?.setSpeed(pace());
  renderTime();
  ui.live.textContent = `${SPEEDS[state.speed].label}. ${describeSpeed(pace())}`;
}

// ---- Rendering -------------------------------------------------------------------

function render() {
  const { route } = state;
  document.body.dataset.mode = route.mode;
  document.body.dataset.panel = state.panelOpen ? 'open' : 'closed';
  document.title = route.mode === 'hero' ? 'Orbit Atlas' : `${describeRoute(route)} | Orbit Atlas`;
  ui.hero.hidden = route.mode !== 'hero';
  ui['tab-solar'].setAttribute('aria-pressed', String(state.region === 'solar' && route.mode !== 'ride'));
  ui['tab-deep'].setAttribute('aria-pressed', String(state.region === 'deep'));
  ui['tab-ride'].setAttribute('aria-pressed', String(route.mode === 'ride'));
  renderPlaceNavigation(route.mode === 'place' ? getEntry(route.id) : null, id => visitObject(id, {focusPanel:false}));
  renderDock();
  renderRide();
  renderPanel();
  renderTime();
  syncInsets();
}

function renderTime() {
  const { label } = SPEEDS[state.speed];
  ui.pause.replaceChildren(icon(state.paused ? 'play' : 'pause'));
  ui.pause.setAttribute('aria-label', state.paused ? 'Play' : 'Pause');
  ui.pause.classList.toggle('is-paused', state.paused);
  ui.speed.replaceChildren(el('b', {}, label), el('small', {}, describeSpeed(pace())));
  ui.speed.setAttribute('aria-label', `Speed: ${label}. ${describeSpeed(pace())}. Press to change.`);
  updateRide(true);
}

function placeButton(entry, className, onclick) {
  return el('button', { type: 'button', class: `${className}${entry.hypothetical ? ' is-idea' : ''}`, dataset: { id: entry.id }, onclick }, orb(entry), el('span', {}, entry.name));
}

function renderDock() {
  if (ui.dock.dataset.region !== state.region) {
    ui.dock.dataset.region = state.region;
    ui.dock.replaceChildren(...DOCK[state.region].map((id) => placeButton(getEntry(id), 'dock__item', () => navigate({ mode: 'place', id }))));
    ui.dock.scrollLeft = 0;
  }
  const current = state.route.mode === 'place' ? state.route.id : null;
  for (const item of ui.dock.children) {
    if (item.dataset.id && item.dataset.id === current) item.setAttribute('aria-current', 'true');
    else item.removeAttribute('aria-current');
  }
  const active = current && ui.dock.querySelector('[aria-current]');
  if (active && ui.dock.clientWidth) {
    ui.dock.scrollTo({ left: active.offsetLeft - (ui.dock.clientWidth - active.offsetWidth) / 2, behavior: state.calm ? 'auto' : 'smooth' });
  }
}

function renderPanel() {
  const { route } = state;
  const key = ui.panel.contains(document.activeElement) ? document.activeElement.dataset.key : null;
  const relevant = route.mode === 'place' || route.mode === 'story';
  ui.more.hidden = !relevant || state.panelOpen;
  ui.panel.hidden = !state.panelOpen;
  if (!relevant) return;

  const name = route.mode === 'place' ? getEntry(route.id).name : getStory(route.id).name;
  ui.more.replaceChildren(el('span', {}, `About ${name}`));
  if (!state.panelOpen) return;
  ui.panel.replaceChildren(...(route.mode === 'place' ? placePanel(getEntry(route.id)) : storyPanel(getStory(route.id), route.step)));
  ui.panel.scrollTop = 0;
  updateListenButton();
  if (key) {
    const same = ui.panel.querySelector(`[data-key="${key}"]:not([disabled])`);
    (same ?? $('#panel-title')).focus({ preventScroll: true });
  }
}

function panelHead({ kicker, title, item, before, after }) {
  return el('div', { class: 'panel__head' },
    orb(item, 'orb--head'),
    el('div', { class: 'panel__title' }, el('p', { class: 'kicker' }, kicker), el('h2', { id: 'panel-title', tabindex: '-1' }, title)),
    el('div', { class: 'panel__nav' },
      before && el('button', { type: 'button', class: 'round round--small', 'aria-label': before.label, dataset: { key: 'before' }, onclick: before.go }, icon('back')),
      after && el('button', { type: 'button', class: 'round round--small', 'aria-label': after.label, dataset: { key: 'after' }, onclick: after.go }, icon('next')),
      el('button', { type: 'button', class: 'round round--small', 'aria-label': 'Close information', dataset: { key: 'close' }, onclick: closePanel }, icon('close'))));
}

function sourceList(sources) {
  return el('ul', { class: 'sources' }, sources.map((source) => el('li', {}, el('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer' }, source.title, el('span', { class: 'sr' }, ' (opens in a new tab)')))));
}

function listenButton() {
  return el('button', { type: 'button', class: 'button button--quiet listen', id: 'listen', hidden: true, dataset: { key: 'listen' }, onclick: toggleListen });
}

function placePanel(entry) {
  const content = contentFor(entry, state.level);
  const little = content.level === 'little';
  const family = [entry.parent && getEntry(entry.parent), ...childrenOf(entry.id)].filter(Boolean);
  const story = entry.story && getStory(entry.story);
  const history = el('p', { class: 'history' }, content.history);
  const exhibit = entry.image ? explorerFigure(entry) : missionFigure(entry.id === 'moon' ? 'lunar-far-side' : entry.id, { compact: true });
  const note = entry.visualNote && el('p', { class: 'fine' }, entry.visualNote);
  const open = (category, id) => encyclopedia.open(category, id);
  const facts = content.facts.filter((fact) => explorerStatFilter(entry, fact) && keepPlainFact(entry, fact.label, state.level));

  return [
    panelHead({ kicker: entry.kind, title: entry.name, item: entry }),
    el('div', { class: 'panel__body' },
      entry.hypothetical && el('p', { class: 'idea' }, el('b', {}, 'Just an idea.'), ' Not proven, and not a real place to visit.'),
      renderExplorerDetails(entry, content, { onPlace: visitObject, onEncyclopedia: open }),
      el('p', { class: 'reading' }, content.text),
      renderMetricTiles(entry.id, { level: state.level, open }),
      renderPuzzleLinks(entry.id, { open }),
      content.evidence && el('aside', { class: 'science-note' }, el('h3', {}, 'Evidence and interpretation'), el('p', {}, content.evidence)),
      el('div', { class: 'panel__actions' },
        listenButton(),
        el('button', { type: 'button', class: 'button button--quiet', dataset: { key: 'article' }, onclick: () => encyclopedia.open(categoryFor(entry),entry.id) }, 'Read the encyclopedia entry'),
        TERRAIN[entry.id] && el('button', { type: 'button', class: 'button', dataset: { key: 'terrain' }, onclick: () => encyclopedia.open('terrain',entry.id) }, 'Explore elevation maps'),
        entry.id === 'moon' && el('button', { type: 'button', class: 'button', onclick: () => encyclopedia.open('science','moon-formation') }, 'Compare Moon formation theories'),
        story && el('button', { type: 'button', class: 'button button--amber', dataset: { key: 'story' }, onclick: () => navigate({ mode: 'story', id: story.id, step: 0 }) }, icon('book'), el('span', {}, story.name)),
        entry.id === 'earth' && el('button', { type: 'button', class: 'button button--amber', dataset: { key: 'ride' }, onclick: () => navigate({ mode: 'ride' }) }, icon('orbit'), el('span', {}, 'Ride Earth'))),
      facts.length > 0 && el('dl', { class: 'facts' }, facts.map((fact) => el('div', {}, el('dt', {}, fact.label), el('dd', {}, fact.value)))),
      exhibit && el('details', { class: 'grownups' }, el('summary', {}, 'See an observation'), exhibit),
      family.length > 0 && el('div', { class: 'family' }, el('h3', {}, 'Nearby'), el('div', { class: 'chips' }, family.map((item) => placeButton(item, 'chip', () => visitObject(item.id))))),
      little
        ? el('details', { class: 'grownups' }, el('summary', {}, 'For grown-ups'), history, sourceList(entry.sources), note)
        : [el('h3', {}, 'The story so far'), history, el('h3', {}, 'Sources'), sourceList(entry.sources), note]),
  ];
}

function storyPicture(story, index) {
  const names = story.id === 'moon-origin' ? ['moon-two-worlds','moon-impact','moon-debris','moon-gathering','moon-today'] :
    ['sun-today','sun-brighter','sun-red-giant','sun-nebula','sun-white-dwarf'];
  const id = names[index], draw = STORY_SCENES[id];
  if (!draw) return null;
  const pane = el('div'), k = kit(id);
  pane.innerHTML = k.wrap(draw(k), { alt: 'Illustration: ' + story.steps[index].title });
  return el('figure', { class: 'mission-photo' }, pane, el('figcaption', {},
    el('span', { class: 'mission-photo__type' }, story.id === 'moon-origin' ? 'Illustration of the leading hypothesis' : 'Scientific illustration, not to scale')));
}
function storyPanel(story, index) {
  const step = story.steps[index];
  const go = (next) => navigate({ mode: 'story', id: story.id, step: next });
  const last = index === story.steps.length - 1;
  return [
    panelHead({ kicker: `${story.name}, ${index + 1} of ${story.steps.length}`, title: step.title, item: { swatch: step.swatch, shape: story.shape } }),
    el('div', { class: 'panel__body' },
      el('p', { class: 'when' }, step.when),
      el('p', { class: 'reading' }, step[readingTier(state.level)]),
      storyPicture(story, index),
      el('p', { class: `evidence evidence--${step.evidence.level}` }, el('b', {}, EVIDENCE[step.evidence.level]), state.level !== 'little' && el('span', {}, step.evidence.text)),
      el('div', { class: 'panel__actions' }, listenButton(),
        el('button', { type: 'button', class: 'button', onclick: () => encyclopedia.open('science', story.id === 'moon-origin' ? 'moon-formation' : 'stellar-physics') },
          story.id === 'moon-origin' ? 'Compare theories & evidence' : 'How we know: stellar physics')),
      el('div', { class: 'steps' },
        el('button', { type: 'button', class: 'button', disabled: index === 0, dataset: { key: 'step-back' }, onclick: () => go(index - 1) }, 'Back'),
        el('ol', { class: 'steps__dots' }, story.steps.map((item, i) => el('li', {}, el('button', {
          type: 'button', 'aria-label': `Step ${i + 1}: ${item.title}`, 'aria-current': i === index ? 'step' : null, dataset: { key: `step-${i}` }, onclick: () => go(i),
        }, el('i'))))),
        last
          ? el('button', { type: 'button', class: 'button button--amber', dataset: { key: 'step-next' }, onclick: () => navigate({ mode: 'place', id: story.about }) }, 'Finish')
          : el('button', { type: 'button', class: 'button button--amber', dataset: { key: 'step-next' }, onclick: () => go(index + 1) }, 'Next')),
      el('details', { class: 'grownups' }, el('summary', {}, 'Sources'), sourceList(story.sources), el('p', { class: 'fine' }, story.visualNote))),
  ];
}

function closePanel() {
  narrator.stop();
  if (state.route.mode === 'story') {
    navigate({ mode: 'place', id: getStory(state.route.id).about });
    return;
  }
  state.panelOpen = false;
  render();
  ui.more.focus({ preventScroll: true });
}

function openPanel() {
  state.panelOpen = true;
  render();
  $('#panel-title')?.focus({ preventScroll: true });
}

// ---- Read aloud --------------------------------------------------------------------

function toggleListen() {
  if (narrator.speaking) {
    narrator.stop();
    return;
  }
  guideVoice.stop();
  const { route } = state;
  if (route.mode === 'place') {
    const entry = getEntry(route.id);
    const content = contentFor(entry, state.level);
    narrator.speak([entry.name, content.text, content.wow].filter(Boolean).join('. '));
  } else if (route.mode === 'story') {
    const step = getStory(route.id).steps[route.step];
    narrator.speak(`${step.title}. ${step[readingTier(state.level)]}`);
  }
}

function updateListenButton() {
  const button = document.getElementById('listen');
  if (!button) return;
  button.hidden = !narrator.available;
  button.replaceChildren(icon(narrator.speaking ? 'stop' : 'speak'), el('span', {}, narrator.speaking ? 'Stop' : 'Listen'));
}

// ---- Ride Earth ----------------------------------------------------------------------

function renderRide() {
  const riding = state.route.mode === 'ride';
  ui.ride.hidden = !riding;
  if (!riding) {
    rideParts = null;
    return;
  }
  const boardedAngle = lapProgress(getBody('earth'), state.boarded) * 360;
  const holder = el('div', { class: 'ride__map', 'aria-hidden': 'true' });
  holder.innerHTML = `<svg viewBox="-50 -50 100 100">
    <circle r="34" fill="none" stroke="rgba(92,200,255,.28)" stroke-width="2.5"/>
    <circle r="34" fill="none" stroke="#5cc8ff" stroke-width="3.5" stroke-linecap="round" pathLength="1" stroke-dasharray="0 1" transform="scale(1 -1) rotate(${boardedAngle.toFixed(2)})" data-part="arc"/>
    <circle r="9" fill="#ffb648"/>
    <g data-part="earth"><circle r="10.5" fill="none" stroke="rgba(232,228,220,.35)" stroke-width=".8" data-part="moon-path"/><circle r="5.4" fill="#4aa8f0"/><circle r="2.1" fill="#f1ede4" data-part="moon"/></g>
  </svg>`;
  const part = (name) => holder.querySelector(`[data-part="${name}"]`);
  const day = el('b', { class: 'ride__day' });
  const detail = el('span', { class: 'ride__detail' });
  const moonButton = el('button', { type: 'button', class: 'button button--quiet', onclick: () => setMoon(!state.moon) });
  ui.ride.replaceChildren(
    holder,
    el('div', { class: 'ride__text' }, el('h2', {}, 'You are riding Earth'), day, detail),
    el('div', { class: 'ride__actions' }, moonButton, el('button', { type: 'button', class: 'button button--quiet', onclick: () => navigate({ mode: 'place', id: 'earth' }, { focusPanel: true }) }, 'About Earth')));
  rideParts = { arc: part('arc'), earth: part('earth'), moon: part('moon'), moonPath: part('moon-path'), day, detail, moonButton };
  updateRide(true);
}

function updateRide(force = false) {
  if (!rideParts) return;
  const now = performance.now();
  if (!force && now - lastHud < 60) return;
  lastHud = now;
  const stats = rideStats(state.days, state.boarded);
  const angle = lapProgress(getBody('earth'), state.days) * TAU;
  const moonAngle = lapProgress(getBody('moon'), state.days) * TAU;
  rideParts.arc.setAttribute('stroke-dasharray', `${stats.yearProgress.toFixed(4)} 1`);
  rideParts.earth.setAttribute('transform', `translate(${(Math.cos(angle) * 34).toFixed(2)} ${(-Math.sin(angle) * 34).toFixed(2)})`);
  rideParts.moon.setAttribute('cx', (Math.cos(moonAngle) * 10.5).toFixed(2));
  rideParts.moon.setAttribute('cy', (-Math.sin(moonAngle) * 10.5).toFixed(2));
  rideParts.moon.style.display = state.moon ? '' : 'none';
  rideParts.moonPath.style.display = state.moon ? '' : 'none';
  setText(rideParts.day, `Day ${stats.dayOfYear} of 365`);
  const trips = `${stats.moonLaps} Moon ${stats.moonLaps === 1 ? 'lap' : 'laps'}`;
  const blurred = turnBlur(pace() / getBody('earth').spin) > 0;
  setText(rideParts.detail, state.paused ? 'Paused. Press play to move.' : `${blurred ? 'Days pass in a blur.' : 'Earth turns once a day.'} ${trips} so far.`);
  setText(rideParts.moonButton, state.moon ? 'Hide Moon' : 'Show Moon');
}

function setText(node, text) {
  if (node.textContent !== text) node.textContent = text;
}

// ---- Dialogs ---------------------------------------------------------------------------

function visitObject(id, {focusPanel=true} = {}) {
  const entry = getEntry(id);
  if (!entry || entry.atlasOnly) return encyclopedia.openObject(id);
  navigate({mode:'place',id},{focusPanel});
}

function openPlaces() {
  return renderPlaces({
    dialog: ui['places-dialog'],
    searchExtras: encyclopedia.searchExtras,
    openArticle: (category,id) => encyclopedia.open(category,id),
    navigate: route => route.mode === 'place' ? visitObject(route.id) : navigate(route,{focusPanel:true}),
  });
}

function dialogHead(dialog, id, title) {
  return el('div', { class: 'dialog__head' }, el('h2', { id }, title), el('button', { type: 'button', class: 'round', 'aria-label': 'Close', onclick: () => dialog.close() }, icon('close')));
}

function openAbout() {
  const dialog = ui['about-dialog'];
  const calm = el('input', { type: 'checkbox', checked: state.calm, onchange: (event) => setCalm(event.target.checked) });
  const row = (keys, text) => el('div', {}, el('dt', {}, keys), el('dd', {}, text));
  dialog.replaceChildren(
    dialogHead(dialog, 'about-title', 'About Orbit Atlas'),
    el('div', { class: 'dialog__body prose' },
      el('h3', {}, 'Release information'),
      el('p', {}, `Orbit Atlas ${RELEASE.version} · ${RELEASE.name}`),
      el('p', { class: 'fine' }, `Edition date: ${RELEASE.date}`),
      el('details', {}, el('summary', {}, 'What’s new'), el('ul', {}, ...RELEASE.changes.map(change => el('li', {}, change)))),
      el('p', {}, el('a', { href: RELEASE.repository, target: '_blank', rel: 'noopener noreferrer' }, 'Source code and release history')),
      el('h3', {}, 'Explore your way'),
      el('p', {}, 'The atlas and sourced guide work without downloading a language model. Optional AI is off until you choose it. Model downloads can be large; use Wi-Fi and check your available storage.'),
      el('label', { class: 'switch' }, calm, el('span', {}, el('b', {}, 'Calm motion'), el('small', {}, 'Starts paused and skips the flying.'))),
      el('h3', {}, 'What is real, and what is drawn'),
      el('ul', {},
        el('li', {}, 'Sizes and distances are squeezed so everything fits. Nothing is to scale.'),
        el('li', {}, 'Planets start from a made-up lineup. This is not where they are today.'),
        el('li', {}, 'Trips, moons and spins all use real times on one clock. The speed button shows how fast it runs. A world spinning too fast to follow is drawn as a blur.'),
        el('li', {}, 'Worlds are drawn so big that Venus or Mercury could seem to block the Sun for weeks. Seen from another world, they fade into its glare instead. Real crossings are rare and last hours.'),
        el('li', {}, 'Paths are simple ellipses. Worlds do not pull on each other here.'),
        el('li', {}, 'The 3D scenes and reconstructions are original illustrations. The mission images are real observations or maps and have their own credits.')),
      el('h3', {}, 'Controls'),
      el('dl', { class: 'keys' },
        row('Drag, or arrow keys', 'Look around'),
        row('Pinch, scroll, or + and −', 'Zoom'),
        row('Tap a world', 'Fly there'),
        row('Space', 'Pause or play'),
        row('[ and ]', 'Previous or next place'),
        row('E, R, H', 'Ride Earth, reset the view, home')),
      el('p', { class: 'fine' }, 'Keys work when the 3D view is selected.'),
      el('h3', {}, 'Privacy and credits'),
      el('p', {}, 'No accounts, cookies, ads or tracking. Nothing you do here is saved, and nothing is sent unless you choose one of these in Ask the Atlas:'),
      el('ul', {},
        el('li', {}, 'Searching outside the atlas sends your search words to NASA’s image library and Wikipedia, and to Crossref in Science mode. It happens when you press Search, or by itself if you switch that on. Like any website, they can see your internet address.'),
        el('li', {}, 'An online reading voice may send the words it reads to a speech service. The atlas uses a voice on this device if there is one, and says so if there is not. Listen in other parts of the atlas uses only voices your browser says are on this device.'),
        el('li', {}, 'A model for AI summaries is downloaded by your browser from its maker. The summaries are written on this device.')),
      el('p', {}, 'Links to sources open other websites, which have their own rules.'),
      el('p', {}, 'Sources and image credits are linked throughout the atlas. Orbit Atlas is not made or endorsed by NASA. The 3D view uses Three.js.')));
  dialog.showModal();
}

// ---- Layout ------------------------------------------------------------------------------

/** Tells the view which parts of the screen are covered, so it can frame around them. */
function syncInsets() {
  const sheet = sheetQuery.matches && state.panelOpen;
  const root = document.documentElement.style;
  root.setProperty('--sheet-h', sheet ? `${ui.panel.offsetHeight}px` : '0px');
  root.setProperty('--deck-h', `${ui.deck.offsetHeight}px`);
  const tallHero = sheetQuery.matches && state.route.mode === 'hero';
  const tallRide = sheetQuery.matches && state.route.mode === 'ride';
  view?.setInsets({
    top: ui.top.offsetHeight + (tallRide ? ui.ride.offsetHeight : 0),
    right: state.panelOpen && !sheet ? ui.panel.offsetWidth + 16 : 0,
    bottom: ui.deck.offsetHeight + (sheet ? ui.panel.offsetHeight : 0) + (tallHero ? ui.hero.offsetHeight : 0),
    left: 0,
  });
}

// ---- Keyboard ------------------------------------------------------------------------------

function onKey(event) {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
  if (document.querySelector('dialog[open]')) return;
  if (event.key === 'Escape' && state.panelOpen) {
    closePanel();
    return;
  }
  // Single-key shortcuts only apply while the scene itself has focus.
  if (event.target !== document.body && event.target !== ui.scene) return;
  const hop = (step) => {
    const from = state.route.mode === 'place' ? state.route.id : state.region === 'deep' ? 'milky-way' : 'earth';
    const next = neighborOf(from, step);
    if (next) navigate({ mode: 'place', id: next.id });
  };
  const actions = {
    ArrowLeft: () => view?.nudge(-7, 0),
    ArrowRight: () => view?.nudge(7, 0),
    ArrowUp: () => view?.nudge(0, -5),
    ArrowDown: () => view?.nudge(0, 5),
    '+': () => view?.zoom(0.8),
    '=': () => view?.zoom(0.8),
    '-': () => view?.zoom(1.25),
    ' ': () => setPaused(!state.paused),
    '[': () => hop(-1),
    ']': () => hop(1),
    e: () => navigate({ mode: 'ride' }),
    r: () => view?.resetView(),
    h: () => navigate({ mode: 'hero' }),
  };
  const action = actions[event.key.length === 1 ? event.key.toLowerCase() : event.key];
  if (!action) return;
  event.preventDefault();
  action();
}

// ---- Views ---------------------------------------------------------------------------------

function onTick(days) {
  state.days = days;
  updateRide();
}

const openPlace = (id) => navigate({ mode: 'place', id });

function attach(next, kind, options) {
  view = next;
  document.body.dataset.view = kind;
  view.setCalm(state.calm);
  view.setPaused(state.paused);
  view.setSpeed(pace());
  syncInsets();
  view.goTo(engineRoute(state.route), options);
  view.setMoon(state.moon);
  view.start();
  ui.loader.hidden = true;
}

function useFlatView(message) {
  const flat = new FlatView({ root: ui.flat, onTick, onSelect: openPlace, calm: state.calm });
  flat.days = state.days;
  ui.labels.replaceChildren();
  attach(flat, 'flat');
  ui.notice.replaceChildren(
    el('span', {}, message),
    el('button', { type: 'button', class: 'button button--quiet', onclick: retry3D }, 'Try 3D'),
    el('button', { type: 'button', class: 'round round--small', 'aria-label': 'Hide this message', onclick: () => { ui.notice.hidden = true; } }, icon('close')));
  ui.notice.hidden = false;
}

function retry3D() {
  const url = new URL(window.location.href);
  if (url.searchParams.has('view')) {
    url.searchParams.delete('view');
    window.location.replace(url);
  } else {
    window.location.reload();
  }
}

function closeEngine(engine) {
  try {
    engine?.dispose();
  } catch {
    // Nothing useful can be done if a broken graphics context refuses to close.
  }
}

async function loadView() {
  if (new URLSearchParams(window.location.search).get('view') === '2d') {
    useFlatView('You are using the 2D view.');
    return;
  }
  let engine = null;
  let lost = false;
  try {
    const { SpaceEngine } = await import('./scene/engine.js');
    engine = new SpaceEngine({
      canvas: ui.scene,
      labelRoot: ui.labels,
      nameOf: (id) => getEntry(id)?.name ?? '',
      onSelect: openPlace,
      onTick,
      calm: state.calm,
      onLost: () => {
        lost = true;
        if (view !== engine) return;
        closeEngine(engine);
        useFlatView('The 3D view stopped, so here is the 2D view.');
      },
    });
    await engine.prepare((amount) => { ui.progress.value = amount; });
    if (lost) throw new Error('The graphics context was lost while loading.');
    attach(engine, 'space', { intro: state.route.mode === 'hero' });
  } catch (error) {
    console.warn('3D is not available, so the 2D view is used instead.', error);
    closeEngine(engine);
    useFlatView('3D is not available here, so this is the 2D view. Every place still works.');
  }
}

// ---- Start ---------------------------------------------------------------------------------

/** Full level names where there is room, just the ages on a phone. */
function labelLevels() {
  LEVELS.forEach((level, i) => {
    ui.level.options[i].textContent = !level.ages ? level.name : sheetQuery.matches ? `Ages ${level.ages}` : `${level.name}, ${level.ages}`;
  });
}

function start() {
  ui.level.append(...LEVELS.map((level) => el('option', { value: level.id })));
  ui.level.value = state.level;
  labelLevels();
  document.body.dataset.level = state.level;
  document.body.dataset.calm = String(state.calm);

  for (const [id, name] of [['zoom-in', 'plus'], ['zoom-out', 'minus'], ['reset', 'reset']]) ui[id].append(icon(name));
  ui['hero-ride'].append(icon('orbit'), el('span', {}, 'Ride Earth'));
  ui['tab-ride'].append(icon('orbit'), el('span', {}, 'Ride Earth'));

  const on = (id, action) => ui[id].addEventListener('click', action);
  installAtlasMenu({ home: () => navigate({mode:'hero'}), ask: () => guide.open(), encyclopedia: () => encyclopedia.open('planets'), compare: () => encyclopedia.open('compare'), places: openPlaces, about: openAbout });
  on('hero-ride', () => navigate({ mode: 'ride' }));
  on('hero-meet', () => navigate({ mode: 'place', id: 'earth' }));
  on('tab-solar', () => navigate({ mode: 'overview', region: 'solar' }));
  on('tab-deep', () => navigate({ mode: 'overview', region: 'deep' }));
  on('tab-ride', () => navigate({ mode: 'ride' }));
  on('more', openPanel);
  on('pause', () => setPaused(!state.paused));
  on('speed', cycleSpeed);
  on('zoom-in', () => view?.zoom(0.72));
  on('zoom-out', () => view?.zoom(1.39));
  on('reset', () => view?.resetView());

  ui.level.addEventListener('change', () => {
    narrator.stop();
    state.level = getLevel(ui.level.value).id;
    document.body.dataset.level = state.level;
    const url = new URL(location.href);
    url.searchParams.set('age', state.level);
    history.replaceState(history.state, '', url);
    const scroll = ui.panel.scrollTop;
    render();
    ui.panel.scrollTop = scroll;
    ui.live.textContent = getLevel(state.level).name + ' reading mode';
    guide.levelChanged();
  });
  for (const id of ['places-dialog', 'about-dialog']) {
    // A click on the dialog element itself is a click on the backdrop.
    ui[id].addEventListener('click', (event) => { if (event.target === ui[id]) ui[id].close(); });
  }
  document.addEventListener('keydown', onKey);
  window.addEventListener('popstate', () => {
    state.level = levelFromLocation();
    document.body.dataset.level = ui.level.value = state.level;
    navigate(parseRoute(window.location.hash), { push: false });
  });
  calmQuery.addEventListener('change', (event) => setCalm(event.matches));
  sheetQuery.addEventListener('change', () => {
    labelLevels();
    syncInsets();
  });
  // Handled here because a plain "#" link would be read as a destination route.
  $('.skip').addEventListener('click', (event) => {
    event.preventDefault();
    document.getElementById('atlas-toggle').focus();
  });
  const watcher = new ResizeObserver(syncInsets);
  for (const node of [ui.deck, ui.panel, ui.top, ui.hero, ui.ride]) watcher.observe(node);

  applyRoute(state.route);
  render();
  loadView();
}

const setLevel = (level) => {
  ui.level.value = level;
  ui.level.dispatchEvent(new Event('change'));
};
const encyclopedia = installEncyclopedia({
  getLevel: () => state.level,
  setLevel,
  visit: visitObject,
  visitStory: id => navigate({mode:'story',id,step:0},{focusPanel:true}),
  ask: page => guide.open(page),
});
// Each opener returns the element showing that page, so the guide can scroll to the exact section.
guide = installGuide({
  articles: encyclopedia.articles,
  categoryFor,
  voice: guideVoice,
  research: createGuideResearch({ fetch: window.fetch }), // Sends nothing until a person asks it to.
  getLevel: () => state.level,
  setLevel: (level) => { setLevel(level); encyclopedia.readLocation(); }, // An article may be open underneath.
  openArticle: (category, id) => { encyclopedia.open(category, id); return encyclopedia.body; },
  openPlace: (id) => { encyclopedia.close(); navigate({ mode: 'place', id }, { focusPanel: true }); return ui.panel; },
  openStory: (id, step) => { encyclopedia.close(); navigate({ mode: 'story', id, step }, { focusPanel: true }); return ui.panel; },
  suspendView: () => view?.stop(),
  resumeView: () => view?.start(),
});
for (const element of document.querySelectorAll('[data-encyclopedia]')) {
  element.addEventListener('click', () => encyclopedia.open(element.dataset.encyclopedia));
}
start();
encyclopedia.readLocation();
