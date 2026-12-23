// Encyclopedia pieces for asteroids, comets, interstellar visitors and the
// missions that studied them. The article and index layouts stay shared.
import { el } from './dom.js';
import { kit } from '../art/kit.js';
import { MISSION_SCENES, SMALL_BODY_SCENES } from '../art/small-body-scenes.js';
import { SMALL_BODY_JOURNEYS, missionsAbout } from '../data/small-body-missions.js';
import './small-bodies.css';

const button = (text, onclick) => el('button', { type: 'button', class: 'button', onclick }, text);

let drawn = 0;
function schematic(scene) {
  if (!scene) return null;
  const k = kit(`small-body-${(drawn += 1)}`);
  const pane = el('div');
  pane.innerHTML = k.wrap(scene.draw(k), { alt: `Schematic. ${scene.alt}` });
  return el('figure', { class: 'mission-photo small-body__figure' }, pane, el('figcaption', {},
    el('span', { class: 'mission-photo__type' }, 'Schematic drawing, not a photograph'), el('p', {}, scene.caption)));
}

/** Observations first, then what people make of them, so the two are never blended. */
function ledger(rows) {
  return el('dl', { class: 'ledger' }, rows.filter(([, , text]) => text?.length).map(([kind, term, text]) =>
    el('div', { class: `ledger__row ledger__row--${kind}` }, el('dt', {}, term), [text].flat().map((line) => el('dd', {}, line)))));
}

const safetyNote = (text) => text && el('p', { class: 'small-body__safety' }, el('b', {}, 'Is it a danger to Earth? '), text);

export function smallBodyNotes(entry, { level, open }) {
  const missions = missionsAbout(entry.id);
  return [
    schematic(SMALL_BODY_SCENES[entry.id]),
    safetyNote(entry.safety),
    ledger(level === 'little'
      ? [['measured', 'What we saw', entry.little.saw], ['unknown', 'What we wonder', entry.little.wonder]]
      : [['measured', 'Measured', entry.measured], ['inferred', 'Interpretation', entry.inferred], ['unknown', 'Not known yet', entry.unknown]]),
    missions.length > 0 && el('div', { class: 'atlas-library__cards' }, missions.map(({ id, name }) => button(`Follow the ${name} mission`, () => open('journeys', id)))),
  ].filter(Boolean);
}

export function missionFindings(id, { level, open, nameOf }) {
  const mission = SMALL_BODY_JOURNEYS[id];
  if (!mission) return [];
  const { findings } = mission;
  return [
    safetyNote(mission.safety),
    el('h4', {}, 'What did it find?'),
    schematic(MISSION_SCENES[id]),
    level === 'little'
      ? el('p', {}, findings.little)
      : ledger([['measured', 'Measured', findings.measured], ['inferred', 'Interpretation', findings.inferred], ['unknown', 'Not known yet', findings.unknown]]),
    el('div', { class: 'atlas-library__cards' }, mission.about.map((about) => button(`Read about ${nameOf(about)}`, () => open('small-bodies', about)))),
  ].filter(Boolean);
}

export function smallBodiesIntro({ open }) {
  return el('div', { class: 'small-body__intro' },
    el('p', {}, 'Leftovers from the birth of the planets, and three visitors from much farther away. Asteroids are mostly rock or metal. Comets hold more ice, which turns to gas near a star and makes a glow.'),
    el('p', { class: 'observe-caption' }, 'The pictures are original schematics, not photographs, and the pages do not show where anything is today.'),
    el('h4', {}, 'Missions that touched them'),
    el('div', { class: 'type-cards' }, Object.entries(SMALL_BODY_JOURNEYS).map(([id, mission]) =>
      el('button', { type: 'button', onclick: () => open('journeys', id) }, el('strong', {}, mission.name), el('span', {}, mission.tagline)))),
    el('h4', {}, 'Where they live'),
    el('div', { class: 'atlas-library__cards' },
      button('Asteroid Belt', () => open('more', 'asteroid-belt')), button('Ceres', () => open('dwarf-worlds', 'ceres')),
      button('Kuiper Belt', () => open('more', 'kuiper-belt')), button('Oort Cloud', () => open('more', 'oort-cloud'))),
    el('h4', {}, 'Find an asteroid or comet'));
}
