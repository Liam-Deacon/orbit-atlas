// Dynamic Earth pages for the encyclopedia: an overview, ten articles, their animated
// diagrams, a sum to try in each, and a flat map of places. Downloaded on first use.
//
// Nothing here moves until somebody presses Play. With calm motion on there is no Play
// button, and the step buttons show the same story as still pictures.

import { readingTier } from '../data/catalog.js';
import { earthArticle } from '../data/earth-science/articles.js';
import { EARTH_LABS } from '../data/earth-science/labs.js';
import { EARTH_GROUPS, EARTH_SCIENCE, EARTH_SCIENCE_NAME, EARTH_TOPICS, earthGroup, earthTopic } from '../data/earth-science/manifest.js';
import { OVERVIEW } from '../data/earth-science/overview.js';
import { DEFAULT_CHAPTER, getPoint, pointText, pointsFor, themeOf } from '../data/points/index.js';
import { EARTH_DIAGRAMS, MAP, drawing, lengthOf, mapLand, mapPoint, stageAt, stillAt } from '../art/earth-diagrams.js';
import { n } from '../art/kit.js';
import { el } from './dom.js';
import './dynamic-earth.css';

const TICKS = 1000; // Slider positions along one animation.
const FRAME = 30; // Milliseconds between redraws. Smooth enough, and easy on a phone.
let serial = 0;

const isCalm = () => document.body.dataset.calm === 'true';
const button = (text, onclick, attrs = {}) => el('button', { type: 'button', class: 'button', onclick, ...attrs }, text);
const paragraphs = (list) => list.map((text) => el('p', { class: 'reading' }, text));
const sourceLinks = (sources) => el('ul', { class: 'sources' }, sources.map(({ title, url }) => el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, title, el('span', { class: 'sr' }, ' (opens in a new tab)')))));

function table({ title, columns, rows, note }) {
  // The box scrolls sideways on a phone, so it needs a name and a place in the tab order.
  return el('div', { class: 'earth-table' },
    el('div', { class: 'earth-table__scroll', role: 'region', tabindex: '0', 'aria-label': title },
      el('table', {}, el('caption', {}, title),
        el('thead', {}, el('tr', {}, columns.map((name) => el('th', { scope: 'col' }, name)))),
        el('tbody', {}, rows.map(([first, ...rest]) => el('tr', {}, el('th', { scope: 'row' }, first), rest.map((cell) => el('td', {}, cell))))))),
    note && el('p', { class: 'fine' }, note));
}

// ---- The animated diagram -----------------------------------------------------------------

function diagramView(diagram, { level, parent }) {
  const words = ([, title, little, more]) => ({ title, text: level === 'little' ? little : more });
  let [mode] = diagram.modes;
  let picture = null;
  let layer = null;
  let time = 0;
  let shown = -1;
  let raf = null;
  let drawnAt = null;
  let slow = false;

  const screen = el('div', { class: 'earth-diagram__screen' });
  const title = el('h5', {});
  const text = el('p', {});
  const story = el('div', { class: 'earth-diagram__story', role: 'status' }, title, text);
  const chips = el('ol', { class: 'earth-diagram__steps', 'aria-label': 'Steps' });
  const script = el('ol', {});
  const describe = el('p', {});
  const slider = el('input', { type: 'range', min: 0, max: TICKS, step: 10, value: 0, 'aria-label': 'Animation progress', oninput: () => { stop(); show(Number(slider.value) / TICKS); } });
  const play = button('▶ Play', () => (raf === null ? start() : stop()), { class: 'button button--amber earth-diagram__play' });
  const replay = button('↺ Replay', () => { stop(); show(0); if (!isCalm()) start(); });
  const pace = button('Half speed', () => { slow = !slow; pace.setAttribute('aria-pressed', String(slow)); }, { 'aria-pressed': 'false', class: 'button button--quiet earth-diagram__play' });
  const back = button('‹ Step', () => jump(shown - 1), { 'aria-label': 'Previous step' });
  const next = button('Step ›', () => jump(shown + 1), { 'aria-label': 'Next step' });
  const modes = diagram.modes.map((item) => button(item.label, () => choose(item), { 'aria-pressed': 'false' }));

  function show(t) {
    time = t;
    layer.innerHTML = picture.frame(t);
    const step = stageAt(mode, t);
    slider.value = String(Math.round(t * TICKS));
    if (step === shown) return;
    shown = step;
    const now = words(mode.stages[step]);
    title.textContent = `${step + 1}. ${now.title}`;
    text.textContent = now.text;
    slider.setAttribute('aria-valuetext', `Step ${step + 1} of ${mode.stages.length}: ${now.title}`);
    [...chips.children].forEach((item, i) => { if (i === step) item.firstElementChild.setAttribute('aria-current', 'step'); else item.firstElementChild.removeAttribute('aria-current'); });
    // Avoid losing keyboard focus when stepping to an endpoint.
    if ((step === 0 && document.activeElement === back) ||
      (step === mode.stages.length - 1 && document.activeElement === next)) slider.focus();
    back.disabled = step === 0;
    next.disabled = step === mode.stages.length - 1;
  }

  function stop() {
    if (raf !== null) cancelAnimationFrame(raf);
    raf = drawnAt = null;
    play.textContent = '▶ Play';
  }

  function start() {
    if (time >= 1) show(0);
    play.textContent = '⏸ Pause';
    raf = requestAnimationFrame(tick);
  }

  function tick(now) {
    // Leaving the page, closing the window or switching to calm motion all stop it.
    if (!parent.isConnected || !parent.closest('dialog[open]') || document.hidden || isCalm()) { stop(); return; }
    raf = requestAnimationFrame(tick);
    drawnAt ??= now;
    const passed = now - drawnAt;
    if (passed < FRAME) return;
    drawnAt = now;
    // A long gap, such as a busy phone, slows the story down instead of skipping part of it.
    show(Math.min(1, time + Math.min(passed, 100) / (lengthOf(mode) * 1000 * (slow ? 2 : 1))));
    if (time >= 1) stop();
  }

  /** Shows a step at its clearest moment, without moving. */
  function jump(step) {
    stop();
    show(stillAt(mode, Math.max(0, Math.min(mode.stages.length - 1, step))));
  }

  function choose(item) {
    stop();
    mode = item;
    shown = -1;
    picture = drawing(mode, `earth-diagram-${serial += 1}`);
    screen.innerHTML = picture.svg(0);
    layer = screen.querySelector('[data-moving]');
    modes.forEach((node, i) => node.setAttribute('aria-pressed', String(diagram.modes[i] === mode)));
    chips.replaceChildren(...mode.stages.map((stage, i) => el('li', {}, el('button', { type: 'button', onclick: () => jump(i) }, el('span', { 'aria-hidden': 'true' }, String(i + 1)), stage[1]))));
    describe.textContent = mode.alt;
    script.replaceChildren(...mode.stages.map((stage) => { const line = words(stage); return el('li', {}, el('strong', {}, `${line.title}. `), line.text); }));
    // Still pictures open on a clear moment. A player starts at the beginning.
    show(isCalm() ? stillAt(mode, 0) : 0);
  }

  const node = el('figure', { class: 'earth-diagram' },
    el('div', { class: 'earth-buttons', role: 'group', 'aria-label': 'Choose a picture' }, modes),
    screen, story,
    el('div', { class: 'earth-diagram__transport', role: 'group', 'aria-label': 'Animation controls' }, play, replay, back, next, pace, slider),
    chips,
    el('figcaption', {}, diagram.note),
    el('details', { class: 'grownups' }, el('summary', {}, 'Read the animation as text'), describe, script));
  choose(mode);
  return node;
}

// ---- A sum to try ----------------------------------------------------------------------------

function labView(lab, { level }) {
  const values = Object.fromEntries(lab.inputs.map(({ id, value }) => [id, value]));
  const headline = el('p', { class: 'earth-lab__headline' });
  const rows = el('dl', { class: 'earth-lab__rows' });
  const fill = el('span', {});
  const bar = el('div', { class: 'earth-lab__bar', 'aria-hidden': 'true' }, fill);
  const note = el('p', { class: 'fine' });
  const inputs = lab.inputs.map((input) => {
    const id = `earth-lab-${serial += 1}`;
    const spoken = (value) => (input.words ? input.words(value) : [value.toLocaleString('en-GB'), input.unit].filter(Boolean).join(' '));
    const shown = el('output', { for: id }, spoken(input.value));
    const range = el('input', { id, type: 'range', min: input.min, max: input.max, step: input.step, value: input.value, 'aria-valuetext': spoken(input.value), oninput: () => {
      values[input.id] = Number(range.value);
      shown.textContent = spoken(values[input.id]);
      range.setAttribute('aria-valuetext', shown.textContent);
      draw();
    } });
    return el('div', { class: 'earth-lab__input' }, el('label', { for: id }, input.label), shown, range);
  });
  function draw() {
    const result = lab.result(values);
    headline.textContent = result.headline;
    rows.replaceChildren(...result.rows.map(([label, value]) => el('div', {}, el('dt', {}, label), el('dd', {}, value))));
    fill.setAttribute('style', `width:${Math.round((result.bar ?? 0) * 100)}%`);
    note.textContent = result.note;
  }
  draw();
  return el('div', { class: 'earth-lab' }, el('p', {}, level === 'little' ? lab.intro.little : lab.intro.more), inputs,
    el('div', { role: 'status' }, headline), bar, rows, note);
}

// ---- Places on a flat map ------------------------------------------------------------------------

const degrees = ({ lat, lon }) => `${Math.abs(lat)}° ${lat < 0 ? 'south' : 'north'}, ${Math.abs(lon)}° ${lon < 0 ? 'west' : 'east'}`;

function placesView(points, { level, open, showPoint, topic = null }) {
  const spots = points.map((point) => ({ point, at: mapPoint(point.anchor.lon, point.anchor.lat) }));
  const map = el('div', { class: 'earth-map__sheet' });
  const card = el('div', { class: 'earth-map__card', role: 'status' });
  const list = el('ul', { class: 'earth-map__list' });
  map.innerHTML = `<svg viewBox="0 0 ${MAP.width} ${MAP.height}" role="img" aria-label="Flat world map with ${points.length} places marked. The same places are listed as buttons below." xmlns="http://www.w3.org/2000/svg"><rect width="${MAP.width}" height="${MAP.height}" fill="#12406b"/>${mapLand('#5d7f56')}<path d="M0 ${MAP.height / 2}H${MAP.width}" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="6 8" opacity="0.5"/>${spots.map(({ point, at: [x, y] }) => `<circle data-pin="${point.id}" class="earth-pin earth-pin--${themeOf(point)}" cx="${n(x)}" cy="${n(y)}" r="9"/>`).join('')}</svg>`;
  const pins = [...map.querySelectorAll('[data-pin]')];

  function select(point) {
    pins.forEach((pin) => { const on = pin.getAttribute('data-pin') === point.id; pin.setAttribute('r', on ? '17' : '9'); pin.setAttribute('data-on', String(on)); });
    [...list.children].forEach((item, i) => item.firstElementChild.setAttribute('aria-pressed', String(points[i] === point)));
    const { text, evidence } = pointText(point, level);
    card.replaceChildren(el('h5', {}, point.title), el('p', { class: 'fine' }, `${point.found.replace(/\.$/, '')}. About ${degrees(point.anchor)}.`),
      el('p', {}, text), ...(evidence ? [el('p', { class: 'fine' }, evidence)] : []),
      el('div', { class: 'earth-buttons' },
        showPoint && button('See it on the globe', () => showPoint({ body: 'earth', chapter: DEFAULT_CHAPTER, point: point.id }), { class: 'button button--amber' }),
        point.topic && point.topic !== topic && button(`Read: ${earthTopic(point.topic).name}`, () => open(EARTH_SCIENCE, point.topic))));
  }

  // A tap on the map picks the closest pin. The buttons do the same with a keyboard.
  map.addEventListener('click', (event) => {
    const box = map.getBoundingClientRect();
    if (!box.width) return;
    const [x, y] = [((event.clientX - box.left) / box.width) * MAP.width, ((event.clientY - box.top) / box.height) * MAP.height];
    const away = ({ at }) => Math.hypot(at[0] - x, at[1] - y);
    select(spots.reduce((best, spot) => (away(spot) < away(best) ? spot : best)).point);
  });
  list.append(...points.map((point) => el('li', {}, button(point.short, () => select(point), { 'aria-pressed': 'false' }))));
  select(points[0]);
  return el('div', { class: 'earth-map' }, map, list, card, el('p', { class: 'fine' }, 'A hand-drawn, simplified outline. Pins are at real positions, to about a tenth of a degree.'));
}

// ---- Pages -------------------------------------------------------------------------------------------

const cardPicture = (id) => {
  const [mode] = EARTH_DIAGRAMS[id].modes;
  const art = el('span', { class: 'earth-card__art', 'aria-hidden': 'true' });
  art.innerHTML = drawing(mode, `earth-card-${serial += 1}`).svg(stillAt(mode, mode.stages.length - 2));
  return art;
};

function overview(parent, { level, open, showPoint }) {
  const spot = el('div', {});
  const filters = [{ id: '', name: 'All places' }, ...EARTH_GROUPS].map((group) => button(group.name, () => filter(group.id), { 'aria-pressed': 'false', dataset: { theme: group.id } }));
  function filter(theme) {
    filters.forEach((node) => node.setAttribute('aria-pressed', String(node.dataset.theme === theme)));
    spot.replaceChildren(placesView(pointsFor('earth', { theme }).filter(themeOf), { level, open, showPoint }));
  }
  const more = [table(OVERVIEW.compare)];
  parent.append(
    el('p', { class: 'atlas-strapline' }, 'EARTH TODAY'), el('h3', {}, EARTH_SCIENCE_NAME), ...paragraphs(OVERVIEW.text[readingTier(level)]),
    ...EARTH_GROUPS.map((group) => el('section', {}, el('h4', {}, group.name), el('p', {}, group.line),
      el('ul', { class: 'earth-cards' }, EARTH_TOPICS.filter((topic) => topic.group === group.id).map((topic) => el('li', {},
        el('button', { type: 'button', class: 'earth-card', onclick: () => open(EARTH_SCIENCE, topic.id) }, cardPicture(topic.id), el('strong', {}, topic.name), el('span', {}, topic.line))))))),
    el('h4', {}, 'Where on Earth?'), el('div', { class: 'earth-buttons', role: 'group', 'aria-label': 'Choose which places to show' }, filters), spot,
    ...(level === 'little' ? [el('details', { class: 'grownups' }, el('summary', {}, 'For grown-ups'), more)] : more),
    ...(level === 'science' ? [el('aside', { class: 'science-note' }, el('h4', {}, 'Two engines, in numbers'), el('p', {}, OVERVIEW.science))] : []),
    el('h4', {}, 'Earth through time'),
    el('div', { class: 'earth-buttons' }, button('Earth History', () => open('earth-history')), button('Pangaea to today', () => open('earth-history', 'drift')), button('Weather in motion', () => open('earth-history', 'weather'))),
    el('h4', {}, 'Sources'), sourceLinks(OVERVIEW.sources));
  filter('');
}

function article(parent, topic, { level, open, showPoint, voice }) {
  const entry = earthArticle(topic.id);
  const little = level === 'little';
  const at = EARTH_TOPICS.indexOf(topic);
  const words = entry.text[readingTier(level)];
  const places = entry.places.map((id) => getPoint('earth', id));
  const section = (title, ...content) => el('section', {}, el('h4', {}, title), ...content.filter(Boolean));
  const pairs = (list) => el('dl', { class: 'earth-notes' }, list.map(([title, text]) => el('div', {}, el('dt', {}, title), el('dd', {}, text))));

  const numbers = section('In numbers', el('dl', { class: 'facts earth-numbers' }, entry.numbers.map(([label, value, caveat]) => el('div', {}, el('dt', {}, label), el('dd', {}, value), el('dd', { class: 'fine' }, caveat)))));
  const deeper = [numbers, table(entry.compare), section('Easy to mix up', pairs(entry.notSame)), section('What nobody knows yet', el('p', {}, entry.open))];
  const sums = section('The formula', ...entry.formulas.map(([name, formula, meaning, example, fails]) => el('div', { class: 'earth-formula' },
    el('h5', {}, name), el('p', { class: 'earth-formula__line' }, formula), el('p', {}, meaning), el('p', {}, el('b', {}, 'Example. '), example), el('p', {}, el('b', {}, 'Where it stops working. '), fails))));
  const step = (index, label) => EARTH_TOPICS[index] && button(label, () => open(EARTH_SCIENCE, EARTH_TOPICS[index].id), { 'aria-label': `${index < at ? 'Previous' : 'Next'}: ${EARTH_TOPICS[index].name}` });

  parent.append(...[
    button(`Back to ${EARTH_SCIENCE_NAME}`, () => open(EARTH_SCIENCE)),
    el('p', { class: 'atlas-strapline' }, `${EARTH_SCIENCE_NAME} · ${earthGroup(topic.group).name}`.toUpperCase()),
    el('h3', {}, topic.name), el('p', {}, topic.line), ...paragraphs(words),
    voice?.button({ key: `${EARTH_SCIENCE}/${topic.id}/${level}`, title: topic.name, getText: () => `${topic.name}. ${words.join(' ')}` }),
    section(EARTH_DIAGRAMS[topic.id].title, diagramView(EARTH_DIAGRAMS[topic.id], { level, parent })),
    section('How it works, step by step', el('ol', { class: 'earth-steps' }, entry.steps.map(([title, simple, more]) => el('li', {}, el('strong', {}, title), el('p', {}, simple), !little && el('p', {}, more))))),
    section(`Try it: ${EARTH_LABS[topic.id].title}`, labView(EARTH_LABS[topic.id], { level })),
    entry.safety && el('aside', { class: 'earth-safety' }, el('h4', {}, 'Staying safe'), el('p', {}, entry.safety)),
    ...(little ? [el('details', { class: 'grownups' }, el('summary', {}, 'For grown-ups: numbers and open questions'), deeper)] : deeper),
    ['teen', 'science'].includes(level) && sums,
    level === 'science' && el('aside', { class: 'science-note' }, el('h4', {}, 'Evidence and interpretation'), el('p', {}, entry.science)),
    places.length > 0 && section('Where on Earth?', placesView(places, { level, open, showPoint, topic: topic.id })),
    section('Read next', el('div', { class: 'earth-buttons' }, entry.related.map(([label, category, id]) => button(label, () => open(category, id))))),
    section('Sources', sourceLinks(entry.sources)),
    el('div', { class: 'earth-buttons earth-buttons--ends' }, step(at - 1, '‹ Previous'), step(at + 1, 'Next ›')),
  ].filter(Boolean));
}

/** Draws the overview, or one article. An id nobody knows gets the overview. */
export function renderDynamicEarth(parent, { id = '', ...options }) {
  const topic = earthTopic(id);
  if (topic) article(parent, topic, options);
  else overview(parent, options);
}
