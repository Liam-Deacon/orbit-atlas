// The Life on Earth timeline, an encyclopedia section at #encyclopedia/life.
// With no id it is a list to browse. With a step id, or 'coast', it is one page.

import { el, icon } from './dom.js';
import { missionFigure } from './mission-photos.js';
import { sceneDrawing } from './points.js';
import { kit } from '../art/kit.js';
import { LIFE_DRAWINGS } from '../art/life-schematics.js';
import { EVIDENCE } from '../data/stories.js';
import { COAST, LIFE_STEPS, coastSpeech, getLifeStep, lifeSpan, lifeSpeech, lifeText } from '../data/life-history.js';
import { KINDS, chapterFor, getPoint } from '../data/points/index.js';
import './life-timeline.css';

let drawings = 0;
function schematic(id) {
  const { draw, alt, caption } = LIFE_DRAWINGS[id];
  const k = kit(`life-${id}-${(drawings += 1)}`);
  const pane = el('div');
  pane.innerHTML = k.wrap(draw(k), { alt });
  return el('figure', { class: 'mission-photo' }, pane,
    el('figcaption', {}, el('span', { class: 'mission-photo__type' }, 'Original diagram, not to scale'), el('p', {}, caption)));
}

function pictureFor({ drawing, scene, photo }) {
  if (drawing) return schematic(drawing);
  return scene ? sceneDrawing(scene) : missionFigure(photo, { compact: true });
}

/** All of Earth's history on one straight scale, with the current span marked. */
function scaleBar(current) {
  const percent = (value) => `${value.toFixed(2)}%`;
  return el('figure', { class: 'life-scale' },
    el('div', { class: 'life-scale__bar', 'aria-hidden': 'true' }, LIFE_STEPS.map((step) => {
      const { start, width } = lifeSpan(step);
      return el('i', { class: step.id === current?.id ? 'is-current' : null, style: `left:${percent(start)};width:${percent(width)}` });
    })),
    el('div', { class: 'life-scale__ends', 'aria-hidden': 'true' }, el('span', {}, 'Earth forms'), el('span', {}, 'Today')),
    el('figcaption', {}, current
      ? 'The bright part shows when this happened, on a scale of Earth’s whole history. For early steps it is the range of possible dates.'
      : 'All 4.54 billion years to scale. Animals only appear in about the last eighth of it.'));
}

/**
 * open(category, id)  moves inside the encyclopedia
 * showPoint({ body, chapter, point })  closes it and shows a pin on the globe
 * voice               from createVoiceHandoff(), or nothing for no Listen button
 */
export function renderLife(parent, { id = '', level, open, showPoint, voice = null }) {
  const go = (next) => open('life', next);
  const button = (text, onclick, props = {}) => el('button', { type: 'button', class: 'button', onclick, ...props }, text);
  const step = getLifeStep(id);
  const coast = id === COAST.id;
  const title = coast ? COAST.title : step ? step.title : 'Life on Earth';
  const heading = el('h3', { tabindex: '-1' }, title);

  const sources = (list) => [el('h4', {}, 'Sources'), el('ul', { class: 'sources' }, list.map((source) => el('li', {},
    el('a', { href: source.href, target: '_blank', rel: 'noopener noreferrer' }, source.title, el('span', { class: 'sr' }, ' (opens in a new tab)')))))];
  const note = (text) => text && el('aside', { class: 'science-note' }, el('h4', {}, 'Evidence and interpretation'), el('p', {}, text));
  const listen = (key, getText) => voice?.button({ key: `life:${key}`, title, getText });
  const pins = (item) => showPoint && [
    el('h4', {}, 'See it on the globe'),
    el('p', {}, 'Each button closes this page and opens a pin. Evidence is pinned where it was found, on today’s map.'),
    el('div', { class: 'life-pins' }, item.points.map((pointId) => {
      const point = getPoint('earth', pointId);
      return button([el('b', {}, point.title), el('small', {}, KINDS[point.kind].name)], () => showPoint({ body: 'earth', chapter: chapterFor(point, item.stage), point: pointId }));
    })),
  ];

  const parts = coast ? coastPage() : step ? stepPage() : listPage();
  parent.append(...parts.flat().filter(Boolean));
  // Moving between pages removes the button that was pressed, so put focus somewhere useful.
  if (document.activeElement === document.body || document.activeElement?.tagName === 'DIALOG') heading.focus({ preventScroll: true });

  function listPage() {
    return [
      heading,
      el('p', {}, level === 'little'
        ? 'Follow life from a tiny, mysterious start all the way to you. Pick a step!'
        : `From an unknown beginning to today, in ${LIFE_STEPS.length} steps. Each one says how sure scientists are. Dates for the early steps are ranges, because very little rock survives.`),
      scaleBar(null),
      button([el('b', {}, COAST.title), el('small', {}, 'And why that does not tell us where life began')], () => go(COAST.id), { class: 'button button--amber life-coast' }),
      el('ol', { class: 'life-list' }, LIFE_STEPS.map((item, i) => el('li', {}, el('button', { type: 'button', onclick: () => go(item.id) },
        el('i', { 'aria-hidden': 'true' }, String(i + 1)),
        el('span', {}, el('b', {}, item.title), el('small', {}, item.when)),
        el('em', { class: `evidence evidence--${item.level}` }, el('b', {}, EVIDENCE[item.level])))))),
      button('Earth History, chapter by chapter', () => open('earth-history')),
    ];
  }

  function stepPage() {
    const at = LIFE_STEPS.indexOf(step);
    const { text, evidence } = lifeText(step, level);
    const jump = el('select', { 'aria-label': 'Choose a step', onchange: () => go(jump.value) },
      LIFE_STEPS.map((item, i) => el('option', { value: item.id, selected: item === step }, `${i + 1}. ${item.title}`)));
    return [
      el('p', { class: 'atlas-strapline' }, `LIFE ON EARTH · ${at + 1} / ${LIFE_STEPS.length}`),
      heading,
      el('p', { class: 'when life-when' }, step.when),
      el('p', { class: `evidence evidence--${step.level}` }, el('b', {}, EVIDENCE[step.level])),
      pictureFor(step.picture),
      el('p', { class: 'reading' }, text),
      note(evidence),
      listen(step.id, () => lifeSpeech(step, level)),
      el('div', { class: 'atlas-library__nav' },
        button([icon('back'), 'Previous'], () => go(LIFE_STEPS[at - 1].id), { disabled: at === 0 }),
        button(['Next', icon('next')], () => go(LIFE_STEPS[at + 1].id), { disabled: at === LIFE_STEPS.length - 1 }),
        button('All steps', () => go(''))),
      el('label', { class: 'life-jump' }, 'Jump to: ', jump),
      scaleBar(step),
      (step.id === 'origin' || step.id === 'microbes') && button(COAST.title, () => go(COAST.id)),
      pins(step),
      button('Read this chapter of Earth History', () => open('earth-history', step.stage)),
      ...sources(step.sources),
    ];
  }

  function coastPage() {
    const { text, evidence } = lifeText(COAST, level);
    const little = level === 'little';
    return [
      el('p', { class: 'atlas-strapline' }, 'LIFE ON EARTH · A CLOSER LOOK'),
      heading,
      pictureFor(COAST.picture),
      el('p', { class: 'reading' }, text),
      el('dl', { class: 'life-reasons' }, COAST.reasons.map((reason) => el('div', {}, el('dt', {}, reason.title), el('dd', {}, little ? reason.little : reason.more)))),
      el('aside', { class: 'life-caution' }, el('h4', {}, 'What this does not show'), el('p', {}, little ? COAST.caution.little : COAST.caution.more)),
      note(evidence),
      listen(COAST.id, () => coastSpeech(level)),
      el('div', { class: 'atlas-library__nav' }, button('Where did life begin?', () => go('origin')), button('The first life we can find', () => go('microbes')), button('All steps', () => go(''))),
      pins(COAST),
      ...sources(COAST.sources),
    ];
  }
}
