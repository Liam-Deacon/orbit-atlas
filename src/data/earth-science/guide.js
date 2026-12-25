// Ask the Atlas: what it can quote from Dynamic Earth. guide-index.js explains sections.
// Downloaded when the Ask window first opens, because it needs the whole text of the articles.

import { article } from '../guide-collectors.js';
import { getPoint } from '../points/index.js';
import { EARTH_ARTICLES } from './articles.js';
import { EARTH_SCIENCE, EARTH_SCIENCE_NAME, earthTopic } from './manifest.js';
import { OVERVIEW } from './overview.js';

/**
 * Names that mean one of these articles wherever they turn up in a question. The first one
 * also marks other pages that mention the subject, so it is a single everyday word.
 * "Volcano" and "weather" are not here, because Mars has the tallest volcano and other
 * worlds have weather. WORDS finds those articles without claiming the word.
 */
const NAMES = {
  plates: ['tectonic plates', 'plate tectonics', 'subduction', 'subduction zone', 'seafloor spreading'],
  volcanoes: ['volcanic eruption', 'volcanoes erupt', 'volcano erupt', 'volcanoes work', 'volcano work', 'pyroclastic flow', 'supervolcano', 'stratovolcano', 'composite volcano'],
  earthquakes: ['earthquake', 'seismic wave', 'seismic waves', 'epicentre', 'epicenter', 'Richter scale', 'moment magnitude', 'P waves', 'S waves'],
  tsunamis: ['tsunami', 'tidal wave'],
  tornadoes: ['tornado', 'twister', 'supercell', 'waterspout', 'landspout', 'Enhanced Fujita scale', 'Fujita scale', 'EF scale'],
  cyclones: ['hurricane', 'typhoon', 'cyclone', 'tropical cyclone', 'storm surge', 'eye of the storm', 'eye of a hurricane'],
  lightning: ['lightning', 'thunder', 'thunderstorm', 'thundercloud'],
  aurora: ['aurora', 'northern lights', 'southern lights', 'aurora borealis', 'aurora australis', 'geomagnetic storm'],
  water: ['water cycle', 'ocean current', 'ocean currents', 'ocean conveyor belt', 'thermohaline circulation'],
  ice: ['glacier', 'landslide', 'avalanche', 'erosion'],
};
/** Ordinary ways to ask how something comes about. */
const CAUSE = 'cause causes form forms start starts work works';
/** Words that go with a subject on every one of its sections. */
const ALWAYS = { aurora: 'magnetic field' };
const WORDS = {
  plates: 'inside Earth core mantle crust continents move', volcanoes: 'volcano volcanoes erupt eruption explode magma lava', earthquakes: 'shake shaking ground fault',
  tsunamis: 'wave flood sea', tornadoes: 'wind storm funnel', cyclones: 'storm wind rain sea', lightning: 'electricity spark storm cloud clouds', aurora: 'lights sky glow magnetic shield magnetosphere',
  water: 'rain evaporation river ocean sea clouds', ice: 'ice valley canyon mountain worn',
};

/** Facts and steps say which page they belong to. Only the opening of each article is also "about Earth". */
export function collectDynamicEarth(add) {
  const start = { topic: EARTH_SCIENCE, route: article(EARTH_SCIENCE), sources: OVERVIEW.sources };
  add.topic({ id: start.topic, name: EARTH_SCIENCE_NAME, kind: 'Earth science', group: EARTH_SCIENCE, route: start.route, aliases: ['earth science', 'natural disaster', 'natural disasters', 'natural hazards'], concept: true });
  add.section({ ...start, field: 'overview', heading: EARTH_SCIENCE_NAME, reveal: [EARTH_SCIENCE_NAME], text: Object.fromEntries(Object.entries(OVERVIEW.text).map(([tier, text]) => [tier, text.join(' ')])) });
  add.section({ ...start, field: 'line', heading: OVERVIEW.compare.title, reveal: [OVERVIEW.compare.note], text: OVERVIEW.compare.note, words: 'predict prediction forecast' });
  add.section({ ...start, field: 'evidence', heading: 'Two engines, in numbers', reveal: ['Two engines, in numbers'], text: { science: OVERVIEW.science }, only: 'science' });

  for (const entry of EARTH_ARTICLES) {
    const { name } = earthTopic(entry.id);
    const base = { topic: `earth:${entry.id}`, route: article(EARTH_SCIENCE, entry.id), sources: entry.sources };
    const section = (field, heading, reveal, text, { words = '', ...more } = {}) => add.section({ ...base, field, heading, reveal: [reveal, heading], text, words: `${words} ${ALWAYS[entry.id] ?? ''}`.trim(), ...more });
    add.topic({ id: base.topic, name, kind: EARTH_SCIENCE_NAME, group: EARTH_SCIENCE, route: base.route, aliases: NAMES[entry.id], concept: true });

    section('overview', name, name, { little: entry.text.little.join(' '), junior: entry.text.junior.join(' '), teen: entry.text.teen.join(' ') }, { about: ['earth'], words: `${WORDS[entry.id]} ${CAUSE}` });
    // The steps say why it happens, so they answer "why" questions.
    for (const [title, little, more] of entry.steps) section('why','How it works, step by step', title, { little, junior: `${little} ${more}` }, { lead: title });
    for (const [label, value, caveat] of entry.numbers) section('fact', 'In numbers', label, value, { lead: label, note: caveat, mustSay: true });
    for (const [title, text] of entry.notSame) section('line', 'Easy to mix up', title, text, { lead: title, words: 'same difference confuse' });
    for (const [title, formula, meaning, example, fails] of entry.formulas) {
      section('model', title, title, { teen: `${formula}. ${meaning} Example. ${example}` }, { note: `Where it stops working. ${fails}`, words: 'formula equation calculate calculation' });
    }
    section('line', entry.compare.title, name, entry.compare.note, { words: 'kinds types compare rating category' });
    section('open', 'What nobody knows yet', 'What nobody knows yet', entry.open, { status: 'open', words: 'predict prediction forecast' });
    if (entry.safety) section('safety', 'Staying safe', 'Staying safe', entry.safety, { words: 'safe safety danger dangerous protect hide shelter' });
    section('evidence', 'Evidence and interpretation', 'Evidence and interpretation', { science: entry.science }, { only: 'science' });

    // A place is quoted once, from the article its pin links to.
    for (const point of entry.places.map((id) => getPoint('earth', id)).filter(({ topic }) => topic === entry.id)) {
      const spot = { lead: point.title, press: [point.short], sources: [point.source, ...(point.more ?? [])], words: `${point.short} ${point.found}` };
      section('landmark', 'Where on Earth?', point.title, { little: point.summary, junior: point.detail }, spot);
      if (point.evidence) section('evidence', 'Where on Earth?', point.title, { science: point.evidence }, { ...spot, only: 'science' });
    }
  }
}
