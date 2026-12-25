// Points of interest: numbered pins on the 3D globe, a matching list, and the
// contents of the information panel for one point. See docs/points-and-life.md
// for how the engine, the panel and a time slider plug in.
//
// Pins never take the pointer. The canvas keeps every drag, pinch and scroll, and
// asks tap() whether a tap landed on a pin. Keyboards and screen readers use the
// pins, or the list, as ordinary buttons.

import { el, icon } from './dom.js';
import { missionFigure } from './mission-photos.js';
import { kit } from '../art/kit.js';
import { EARTH_SCENES } from '../art/earth-scenes.js';
import { EARTH_STAGES } from '../data/encyclopedia/earth.js';
import { EARTH_SCIENCE, earthTopic } from '../data/earth-science/manifest.js';
import {
  CHAPTERS, DEFAULT_CHAPTER, KINDS, THEMES, chapterFor, getChapter, getPoint, hasChapters, isApproximate, placementNote, pointSpeech, pointText, pointsFor, themeOf,
} from '../data/points/index.js';
import { anchorVector, diskRadius, layoutNames, layoutPins, pickPin, projectPoints, transformPoint, turnToward } from '../lib/globe-points.js';
import './points.css';

const SMALL = '(max-width: 820px), (max-height: 540px)';
const SMALLEST_GLOBE = 56; // Pixels. Below this, pins would hide the world itself.
const DONE = 0.4; // Degrees.
const LONGEST_TURN = 3; // Seconds. The camera cannot look straight down on a pole.
const NO_PINS = 'This time-lapse globe is a picture of an older Earth, so it has no pins. The land has moved, and this atlas does not know where these places were at the time. Open one to read about it, or to see its pin on today’s globe.';

const outside = (title, href) => el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, title, el('span', { class: 'sr' }, ' (opens in a new tab)'));

let drawings = 0;
/** An original scene from the Earth History chapters, always captioned as a drawing. */
export function sceneDrawing(id) {
  const scene = EARTH_STAGES.flatMap((stage) => stage.scenes).find((item) => item.id === id);
  if (!scene) return null;
  const k = kit(`point-${id}-${(drawings += 1)}`);
  const pane = el('div');
  pane.innerHTML = k.wrap(EARTH_SCENES[id](k), { alt: scene.alt });
  return el('figure', { class: 'mission-photo' }, pane,
    el('figcaption', {}, el('span', { class: 'mission-photo__type' }, 'Original illustration, not a photo'), el('p', {}, scene.caption)));
}

/**
 * stage          element that holds the canvas; the pins go inside it
 * canvas         the 3D canvas
 * nameOf(id)     display name of a world
 * getLevel()     reading level id
 * isCalm()       true when motion should be avoided
 * time           { isPaused(), setPaused(bool) }: the globe holds still while a point is open
 * turnBy(a, b)   turns and tilts the camera by degrees, such as SpaceEngine.nudge
 * voice          from createVoiceHandoff()
 * announce(text) polite live region
 * onEncyclopedia(category, id)
 * onChange(point | null)  redraw the panel: show body() when `selected` is set
 * onBrowse()     the list was opened, so nothing should change under the reader
 * onToday({ body, chapter, point })  show a point's pin on today's globe instead
 */
export function installPoints({
  stage, canvas, nameOf, getLevel, isCalm, time, turnBy, voice, announce = () => {}, onEncyclopedia = () => {}, onChange = () => {}, onBrowse = () => {}, onToday = () => {},
}) {
  let body = null;
  let slider = false; // True while a time-lapse picks the chapter.
  let chapter = DEFAULT_CHAPTER;
  let theme = ''; // A Dynamic Earth group, or '' for every point.
  let globe = 'modern'; // On an 'ancient' globe there are no pins, only the list.
  let points = [];
  let selected = null;
  let visible = true;
  let hovered = null;
  let goal = null;
  let placed = new Map();
  let names = new Map();
  let turnTime = 0;
  let barBoxes = [];
  let resumeLater = false;
  let cardOpen = false; // Stays as the reader left it while the stages go by.
  const holds = new Set();
  const nodes = new Map();
  const widths = new Map();

  // ---- Pins ------------------------------------------------------------------

  const layer = el('div', { class: 'poi-pins', role: 'group', hidden: true });
  stage.append(layer);

  const numberOf = (id) => points.findIndex((point) => point.id === id) + 1;

  function createPin(point, index) {
    const node = el('button', {
      type: 'button', class: 'poi-pin', tabindex: '-1', dataset: { id: point.id, kind: point.kind },
      'aria-label': `${index + 1}. ${point.title}. ${KINDS[point.kind].name}`,
      onclick: () => select(point.id),
    }, el('i', {}, String(index + 1)), el('span', { class: 'poi-pin__name' }, point.short));
    node.classList.toggle('is-approximate', isApproximate(point));
    return node;
  }

  const pinned = () => globe === 'modern';

  function reachable() {
    return points.filter((point) => placed.get(point.id)?.full).map((point) => nodes.get(point.id));
  }

  /** One Tab stop for all pins. Arrow keys move between the ones on show. */
  function updateTabStop() {
    const list = reachable();
    const current = list.find((node) => node === document.activeElement) ?? list.find((node) => node.dataset.id === selected) ?? list[0];
    for (const node of nodes.values()) node.setAttribute('tabindex', node === current ? '0' : '-1');
  }

  layer.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const list = reachable();
    const at = list.indexOf(document.activeElement);
    const next = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: list.length - 1 }[event.key];
    if (next === undefined || at < 0) return;
    event.preventDefault();
    list[(next + list.length) % list.length].focus({ preventScroll: true });
    updateTabStop();
  });
  // A pin that has keyboard focus should not turn away while someone is reading it.
  layer.addEventListener('focusin', () => hold('focus'));
  layer.addEventListener('focusout', (event) => { if (!layer.contains(event.relatedTarget)) release('focus'); });

  function hidePins() {
    if (layer.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    placed = new Map();
    names = new Map();
    for (const node of nodes.values()) node.classList.remove('is-shown', 'is-dot', 'has-name');
  }

  // ---- Holding time still -----------------------------------------------------

  function hold(reason) {
    if (!holds.size && !time.isPaused()) {
      resumeLater = true;
      time.setPaused(true);
    }
    holds.add(reason);
  }

  /** Starts time again only if this feature stopped it and nobody changed it since. */
  function release(reason) {
    if (!holds.delete(reason) || holds.size) return;
    if (resumeLater && time.isPaused() && !isCalm()) time.setPaused(false);
    resumeLater = false;
  }

  // ---- The list ---------------------------------------------------------------

  const count = el('small');
  const toggle = el('button', { type: 'button', class: 'poi-bar__toggle', 'aria-expanded': 'false', 'aria-controls': 'poi-tray', onclick: () => openTray(tray.hidden) },
    el('span', { class: 'poi-bar__mark', 'aria-hidden': 'true' }), el('b', {}, 'Points of interest'), count);
  const list = el('ol', { class: 'poi-list poi-tray__list' });
  const about = el('p', { class: 'poi-tray__note' });
  const show = el('input', { type: 'checkbox', checked: true, onchange: () => { visible = show.checked; if (!visible) hidePins(); layer.hidden = !visible || !points.length; } });
  const picker = el('select', { onchange: () => api.setChapter(picker.value) }, CHAPTERS.map(({ id, name }) => el('option', { value: id }, id === DEFAULT_CHAPTER ? 'Today' : name)));
  const pickerRow = el('label', { class: 'poi-tray__time' }, el('span', {}, 'Time'), picker);
  const themePicker = el('select', { onchange: () => api.setTheme(themePicker.value) }, el('option', { value: '' }, 'All places'), THEMES.map(({ id, name }) => el('option', { value: id }, name)));
  const themeRow = el('label', { class: 'poi-tray__time' }, el('span', {}, 'Theme'), themePicker);
  const lifeLink = el('button', { type: 'button', class: 'button button--quiet', onclick: () => onEncyclopedia('life') }, 'Life on Earth timeline');
  const scienceLink = el('button', { type: 'button', class: 'button button--quiet', onclick: () => onEncyclopedia(EARTH_SCIENCE) }, 'Dynamic Earth: how it all works');
  const showRow = el('label', { class: 'poi-tray__show' }, show, el('span', {}, 'Show pins on the globe'));
  const tray = el('div', { class: 'poi-tray', id: 'poi-tray', hidden: true }, pickerRow, themeRow, about, list, showRow, scienceLink, lifeLink);
  const bar = el('section', { class: 'poi-bar', 'aria-label': 'Points of interest', hidden: true }, toggle, tray);
  stage.after(bar);

  const small = () => window.matchMedia(SMALL).matches;

  function openTray(open) {
    tray.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    measureBar();
    if (open) onBrowse();
  }
  bar.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || tray.hidden) return;
    event.preventDefault();
    openTray(false);
    toggle.focus({ preventScroll: true });
  });

  function measureBar() {
    if (bar.hidden) { barBoxes = []; return; }
    const area = canvas.getBoundingClientRect();
    const boxes = [toggle, ...(tray.hidden ? [] : [tray])].map((node) => node.getBoundingClientRect());
    barBoxes = boxes.map((box) => [box.left - area.left, box.top - area.top, box.right - area.left, box.bottom - area.top]);
  }
  new ResizeObserver(measureBar).observe(bar);
  new ResizeObserver(measureBar).observe(stage);

  /** One entry, for the list beside the globe and the one on a time-lapse card. */
  const row = (point, index, { note = '', props = {}, onclick }) => el('li', {}, el('button', {
    type: 'button', dataset: { id: point.id, kind: point.kind }, onclick, ...props,
  }, el('i', { class: isApproximate(point) ? 'is-approximate' : null }, String(index + 1)), el('span', {}, point.title, el('small', {}, KINDS[point.kind].name, note))));

  function rebuild() {
    points = body ? pointsFor(body, { chapter, theme }) : [];
    if (layer.contains(document.activeElement) || list.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    nodes.clear();
    widths.clear();
    placed = new Map();
    names = new Map();
    hovered = null;
    canvas.classList.remove('is-over-pin');
    if (pinned()) points.forEach((point, index) => nodes.set(point.id, createPin(point, index)));
    layer.replaceChildren(...nodes.values());
    layer.hidden = !visible || !points.length;
    bar.hidden = !points.length;
    if (!points.length) {
      openTray(false);
      return;
    }
    const timed = hasChapters(body);
    layer.setAttribute('aria-label', `Points of interest on ${nameOf(body)}. Arrow keys move between pins.`);
    count.textContent = String(points.length);
    pickerRow.hidden = !timed || slider;
    showRow.hidden = !pinned();
    lifeLink.hidden = !timed;
    // Only today's Earth has points for the Dynamic Earth articles.
    themeRow.hidden = scienceLink.hidden = !timed || slider || chapter !== DEFAULT_CHAPTER;
    picker.value = chapter;
    themePicker.value = theme;
    about.hidden = !timed || chapter === DEFAULT_CHAPTER;
    about.textContent = `${getChapter(chapter)?.when ?? ''}. ${pinned()
      ? 'The globe still shows today’s map. Solid pins mark where evidence is found now. Dashed pins are ideas, debated finds or approximate places.'
      : NO_PINS}`;
    list.replaceChildren(...points.map((point, index) => row(point, index, {
      props: { 'aria-current': point.id === selected ? 'true' : null },
      onclick: () => { if (small()) openTray(false); select(point.id); },
    })));
    measureBar();
  }

  function markSelected() {
    for (const node of [...nodes.values(), ...list.querySelectorAll('button')]) {
      if (node.dataset.id === selected) node.setAttribute('aria-current', 'true');
      else node.removeAttribute('aria-current');
    }
  }

  // ---- Choosing a point --------------------------------------------------------

  function select(id, { turn = true } = {}) {
    if (!points.some((point) => point.id === id)) return false;
    voice.stop();
    selected = id;
    goal = turn ? id : null;
    turnTime = 0;
    hold('selected');
    markSelected();
    onChange(api.selected);
    return true;
  }

  function clear({ silent = false } = {}) {
    if (!selected) return;
    voice.stop();
    selected = null;
    goal = null;
    release('selected');
    markSelected();
    if (!silent) onChange(null);
  }

  /** Eases the camera round until the chosen point faces it. Any drag or key cancels. */
  function steer({ eye, matrix, center, flying, dt }) {
    const point = goal && points.find((item) => item.id === goal);
    if (!point || flying) return;
    const from = (v) => [v[0] - center[0], v[1] - center[1], v[2] - center[2]];
    const { turn, tilt } = turnToward(from(eye), from(transformPoint(matrix, anchorVector(point.anchor))));
    turnTime += dt || 0;
    if (turnTime > LONGEST_TURN || (Math.abs(turn) < DONE && Math.abs(tilt) < DONE)) {
      goal = null;
      return;
    }
    const share = isCalm() ? 1 : 1 - Math.exp(-6 * Math.min(dt || 0.016, 0.1));
    turnBy(turn * share, tilt * share);
  }
  const cancelTurn = () => { goal = null; };
  canvas.addEventListener('pointerdown', cancelTurn, { passive: true });
  canvas.addEventListener('wheel', cancelTurn, { passive: true });
  canvas.addEventListener('keydown', cancelTurn);

  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const box = canvas.getBoundingClientRect();
    hovered = event.buttons || layer.hidden ? null : pickPin(placed, event.clientX - box.left, event.clientY - box.top);
    canvas.classList.toggle('is-over-pin', Boolean(hovered));
  }, { passive: true });
  canvas.addEventListener('pointerleave', () => {
    hovered = null;
    canvas.classList.remove('is-over-pin');
  });

  // ---- Public -------------------------------------------------------------------

  const api = {
    get selected() { return selected ? getPoint(body, selected) : null; },
    get world() { return body; },
    get chapter() { return chapter; },
    get theme() { return theme; },
    get points() { return points; },
    select,
    clear,

    /**
     * The world on show, or null for none. Call it on every render; repeats are free.
     * slider: a time-lapse calls setChapter(), so the Time menu goes away. Entering or
     * leaving one starts again from today, so today's pins are always there to return to.
     */
    setBody(id, options = {}) {
      const next = id && pointsFor(id, { chapter: DEFAULT_CHAPTER }).length ? id : null;
      const driven = Boolean(next && options.slider);
      if (next === body && driven === slider) return;
      clear({ silent: true });
      body = next;
      slider = driven;
      chapter = DEFAULT_CHAPTER;
      theme = '';
      globe = 'modern';
      rebuild();
    },

    /** Lists only one Dynamic Earth group: 'ground', 'sky' or 'water'. '' lists everything. */
    setTheme(id) {
      if (id === theme || !body || slider || chapter !== DEFAULT_CHAPTER) return false;
      if (id && !pointsFor(body, { chapter, theme: id }).length) return false;
      const gone = Boolean(id && selected) && themeOf(getPoint(body, selected)) !== id;
      theme = id;
      if (gone) clear({ silent: true });
      rebuild();
      markSelected();
      announce(`${points.length} points of interest: ${THEMES.find((item) => item.id === id)?.name ?? 'all places'}`);
      if (gone) onChange(null);
      return true;
    },

    /**
     * Shows the points for one EARTH_STAGES id. A time slider calls this as it moves;
     * repeats are free. Pass globe: 'ancient' while the globe is not a map of today:
     * the list stays, and the pins go.
     */
    setChapter(id, options = {}) {
      const nextGlobe = options.globe ?? 'modern';
      if (!getChapter(id) || !body || !hasChapters(body) || (id === chapter && nextGlobe === globe)) return false;
      const stays = selected && pointsFor(body, { chapter: id }).some((point) => point.id === selected);
      const changed = id !== chapter;
      chapter = id;
      if (changed) theme = '';
      globe = nextGlobe;
      const gone = Boolean(selected) && !stays;
      if (gone) clear({ silent: true });
      rebuild();
      markSelected();
      // A time-lapse announces its own stage. Two messages at once would talk over each other.
      if (changed && !slider) announce(`${points.length} ${points.length === 1 ? 'point' : 'points'} of interest for ${getChapter(id).name}`);
      if (gone) onChange(null);
      return true;
    },

    /** Opens a point from anywhere, moving to a chapter that has it unless a slider is in charge. */
    open(id, preferred = chapter) {
      const point = getPoint(body, id);
      if (!point) return false;
      if (!slider) api.setChapter(chapterFor(point, preferred));
      if (theme && themeOf(point) !== theme) api.setTheme(''); // Never refuse a link because of a filter.
      return select(id);
    },

    /** Engine hook: true when the tap was on a pin, so the globe should ignore it. */
    tap(x, y) {
      const id = layer.hidden ? null : pickPin(placed, x, y);
      return id ? select(id) : false;
    },

    /**
     * Engine hook, once per drawn frame. A stage may name its globe something else and
     * set `world`. No `mesh` means today's coordinates do not fit it, so no pins.
     * `blurred` means the globe spins too fast to follow. Opening a point stops time,
     * which brings the pins back.
     */
    frame({ camera, width, height, insets, bodies, flying, dt }) {
      const target = body && (bodies.get(body) ?? [...bodies.values()].find((item) => item.world === body));
      if (!target?.mesh || target.blurred || !nodes.size) {
        if (placed.size) hidePins();
        return;
      }
      const matrix = target.mesh.matrixWorld.elements;
      const center = target.position.toArray();
      // Read before steering, so the pins match the picture that was just drawn.
      const eye = camera.position.toArray();
      const distance = camera.position.distanceTo(target.position);
      steer({ eye, matrix, center, flying, dt });
      if (!visible) return;

      const projection = camera.projectionMatrix.elements;
      if (diskRadius({ projection, height, radius: target.radius, distance }) < SMALLEST_GLOBE) {
        if (placed.size) hidePins();
        return;
      }
      const shown = new Set(placed.keys());
      const spots = projectPoints({
        points, matrix, projection, eye, width, height, shown,
        view: camera.matrixWorldInverse.elements,
        occluders: [...bodies.values(), ...(target.passing ?? [])].filter((other) => other !== target && other.radius > 0 && !other.hidden)
          .map((other) => ({ center: other.position.toArray(), radius: other.radius })),
      });
      const focused = document.activeElement?.parentElement === layer ? document.activeElement.dataset.id : null;
      const bounds = { left: 2, top: insets.top, right: width - insets.right - 2, bottom: height - insets.bottom };
      const blocked = barBoxes;
      const wasReachable = reachable().length;
      placed = layoutPins({ spots, bounds, blocked, pinned: selected ?? focused, shown: new Set([...placed].filter(([, pin]) => pin.full).map(([id]) => id)) });
      if (!widths.size) for (const [id, node] of nodes) widths.set(id, node.lastElementChild.offsetWidth);
      names = layoutNames({ placed, widths, bounds, blocked, limit: small() ? 2 : 4, wanted: [hovered, focused, selected].filter(Boolean), shown: new Set(names.keys()) });

      for (const [id, node] of nodes) {
        const pin = placed.get(id);
        const side = names.get(id);
        if (!pin?.full && node === document.activeElement) toggle.focus({ preventScroll: true });
        node.classList.toggle('is-shown', Boolean(pin));
        node.classList.toggle('is-dot', Boolean(pin) && !pin.full);
        node.classList.toggle('is-hovered', id === hovered);
        node.classList.toggle('has-name', Boolean(side));
        if (!pin) continue;
        node.dataset.side = side ?? 'right';
        node.style.transform = `translate3d(${pin.x.toFixed(1)}px, ${pin.y.toFixed(1)}px, 0)`;
      }
      if (reachable().length !== wasReachable || !layer.querySelector('.is-shown[tabindex="0"]')) updateTabStop();
    },

    /** Previous and next point, for the arrows in the panel heading. */
    neighbor(step) {
      const at = points.findIndex((point) => point.id === selected);
      return at < 0 ? null : points[at + step] ?? null;
    },

    /** Short line above the panel title. */
    kicker() {
      return `${numberOf(selected)} of ${points.length} on ${nameOf(body)}`;
    },

    /** The points for one time-lapse stage, for its card. Null when the stage has none. */
    card() {
      if (!slider || !points.length) return null;
      const { id, name, when } = getChapter(chapter);
      return el('details', { class: 'grownups poi-stage', open: cardOpen, ontoggle: (event) => { cardOpen = event.currentTarget.open; } },
        el('summary', {}, `Points of interest (${points.length})`),
        el('p', { class: 'fine' }, pinned() ? 'In 3D these are pinned on the globe, which shows today’s map. Evidence is pinned where it was found.' : NO_PINS),
        id !== DEFAULT_CHAPTER && el('p', { class: 'fine' }, `From the Earth History chapter “${name}”. ${when}.`),
        el('ol', { class: 'poi-list' }, points.map((point, index) => row(point, index, { note: point.age ? `. ${point.age}` : '', onclick: () => select(point.id) }))));
    },

    /** Panel contents for the selected point. */
    body() {
      const point = api.selected;
      if (!point) return null;
      const level = getLevel();
      const { text, evidence } = pointText(point, level);
      const figure = point.image
        ? el('figure', { class: 'mission-photo' }, el('img', { src: './' + point.image.file, alt: point.image.alt, loading: 'lazy', decoding: 'async' }),
          el('figcaption', {}, el('span', { class: 'mission-photo__type' }, point.image.type), outside(point.image.credit, point.image.href)))
        : point.usePhoto ? missionFigure(point.usePhoto, { compact: true }) : point.scene ? sceneDrawing(point.scene) : null;
      const chapterStage = point.chapters && chapter !== DEFAULT_CHAPTER ? getChapter(chapter) : null;
      return el('div', { class: 'panel__body poi-card' },
        el('p', { class: 'poi-card__kind', dataset: { kind: point.kind } }, KINDS[point.kind].name, point.age && el('span', {}, point.age)),
        el('p', { class: 'reading' }, text),
        evidence && el('aside', { class: 'science-note' }, el('h3', {}, 'Evidence and interpretation'), el('p', {}, evidence)),
        el('div', { class: 'panel__actions' },
          voice.button({ key: `point:${body}:${point.id}`, title: point.title, getText: () => pointSpeech(point, getLevel()) }),
          point.route && el('button', { type: 'button', class: 'button', onclick: () => onEncyclopedia(...point.route) }, point.routeLabel),
          // Two older points keep the link they always had, so the article gets its own.
          point.topic && point.route?.[0] !== EARTH_SCIENCE && el('button', { type: 'button', class: 'button', onclick: () => onEncyclopedia(EARTH_SCIENCE, point.topic) }, `Read: ${earthTopic(point.topic).name}`),
          chapterStage && el('button', { type: 'button', class: 'button', onclick: () => onEncyclopedia('earth-history', chapterStage.id) }, 'Read this chapter of Earth History'),
          chapterStage && el('button', { type: 'button', class: 'button button--quiet', onclick: () => onEncyclopedia('life') }, 'Life on Earth timeline')),
        figure,
        el('div', { class: 'poi-card__where' }, el('h3', {}, pinned() ? 'About this pin' : 'Where is it?'),
          point.found && el('p', {}, point.kind === 'landmark' ? point.found : `Found in: ${point.found}`),
          el('p', { class: 'fine' }, placementNote(point, { globe })),
          !pinned() && el('button', { type: 'button', class: 'button button--quiet', dataset: { key: 'poi-today' }, onclick: () => onToday({ body, chapter, point: point.id }) }, 'See its pin on today’s globe')),
        el('div', {}, el('h3', {}, 'Sources'), el('ul', { class: 'sources' }, [point.source, ...(point.more ?? [])].filter(Boolean).map(({ title, href }) => el('li', {}, outside(title, href))),
          !point.source && point.image && el('li', {}, outside(point.image.credit, point.image.href)))),
        el('button', { type: 'button', class: 'button button--quiet', dataset: { key: 'poi-back' }, onclick: () => clear() }, icon('back'), el('span', {}, `Back to ${slider ? 'this stage' : nameOf(body)}`)));
    },
  };
  return api;
}
