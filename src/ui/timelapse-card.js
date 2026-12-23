// The words beside a time-lapse stage: story, competing ideas, evidence, sources.

import { readingTier } from '../data/catalog.js';
import { EVIDENCE } from '../data/stories.js';
import { getCreature, livedText } from '../data/encyclopedia/creatures.js';
import { arrivalLabel } from '../lib/timelapse.js';
import { drawScene } from './timelapse-picture.js';
import { el } from './dom.js';

/** The part that is read aloud. */
export function stageWords(stage, level) {
  return `${stage.title}. ${stage[readingTier(level)]}`;
}

/** Swapping an idea updates this block in place, so the card never jumps. */
function variantPicker({ stage, choice, little, onChoose }) {
  const status = el('b', {});
  const simple = el('span', {});
  const detail = el('span', { class: 'lapse-ideas__detail' });
  const show = (id) => {
    const variant = stage.variants.find((item) => item.id === id);
    status.textContent = variant.status;
    simple.textContent = variant.simple;
    detail.textContent = little ? '' : variant.detail;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.idea === id));
  };
  const buttons = stage.variants.map((variant) => el('button', {
    type: 'button', class: 'chip lapse-ideas__pick', dataset: { idea: variant.id, key: `idea-${variant.id}` },
    onclick: () => { onChoose(variant.id); show(variant.id); },
  }, variant.name));
  const block = el('div', { class: 'lapse-ideas' },
    el('h3', { id: 'lapse-ideas-title' }, stage.variantTitle),
    el('div', { class: 'chips', role: 'group', 'aria-labelledby': 'lapse-ideas-title' }, buttons),
    el('p', { class: 'lapse-ideas__text', role: 'status' }, status, simple, detail));
  show(choice);
  return block;
}

function sceneFigure(scene) {
  return el('figure', { class: 'mission-photo' }, drawScene(scene, 'card'),
    el('figcaption', {}, el('span', { class: 'mission-photo__type' }, 'Illustration, not to scale'), el('p', {}, scene.caption)));
}

/** A route into the longer article about this stage, where the atlas has one. */
function furtherReading(lapse, stage) {
  if (lapse.id === 'earth') return { label: 'Read this Earth History chapter', route: ['earth-history', stage.chapter] };
  if (lapse.id !== 'moon') return null;
  if (['two-worlds', 'impact', 'debris', 'gathering'].includes(stage.id)) return { label: 'Compare theories and evidence', route: ['science', 'moon-formation'] };
  return ['basins', 'maria', 'crust', 'today'].includes(stage.id) ? { label: 'See measured Moon heights', route: ['terrain', 'moon'] } : null;
}

/**
 * parts: { panelHead, sourceList, listenButton, missionFigure }, shared with the other panels,
 *        and optionally stagePoints(), the points of interest for this stage
 * openArticle(category, id) opens the encyclopedia
 */
export function lapseCard({ lapse, index, level, choice, onChoose, openArticle, parts }) {
  const stage = lapse.stages[index];
  const little = level === 'little';
  const more = furtherReading(lapse, stage);
  const drawings = stage.scenes.filter((scene) => scene.art !== 'lapse');
  const animals = (stage.animals ?? []).map(getCreature).filter(Boolean);
  const photo = stage.photo && parts.missionFigure(stage.photo, { compact: true });

  return [
    parts.panelHead({ kicker: `${lapse.short}, stage ${index + 1} of ${lapse.stages.length}`, title: stage.title, item: lapse }),
    el('div', { class: 'panel__body' },
      el('p', { class: 'when' }, stage.when),
      el('p', { class: 'reading' }, stage[readingTier(level)]),
      stage.variants && variantPicker({ stage, choice, little, onChoose }),
      el('p', { class: `evidence evidence--${stage.evidence.level}` }, el('b', {}, EVIDENCE[stage.evidence.level]), !little && el('span', {}, stage.evidence.text)),
      el('div', { class: 'panel__actions' }, parts.listenButton(),
        more && el('button', { type: 'button', class: 'button button--quiet', dataset: { key: 'article' }, onclick: () => openArticle(...more.route) }, more.label)),
      parts.stagePoints?.(),
      el('aside', { class: 'science-note' }, el('h3', {}, 'About this picture'),
        el('p', {}, stage.basis), stage.enter.kind !== 'start' && el('p', {}, arrivalLabel(stage))),
      drawings.map(sceneFigure),
      photo && el('details', { class: 'grownups' }, el('summary', {}, 'See an observation'), photo),
      animals.length > 0 && el('details', { class: 'grownups' }, el('summary', {}, 'Who lived then?'),
        animals.map((animal) => el('div', { class: 'lapse-animal' }, el('b', {}, animal.name), el('small', {}, `${animal.kind}. ${animal.size}.`),
          el('p', {}, animal.fact), !little && el('small', {}, livedText(animal))))),
      el('details', { class: 'grownups', open: !little }, el('summary', {}, 'Sources'),
        parts.sourceList(stage.sources), el('p', { class: 'fine' }, lapse.visualNote))),
  ];
}
