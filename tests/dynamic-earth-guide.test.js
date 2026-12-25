// Ask the Atlas and Dynamic Earth: questions reach the right article, older answers stay as
// they were, and the window works before, during and after the extra download.

import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { LEVELS } from '../src/data/catalog.js';
import { earthArticle } from '../src/data/earth-science/articles.js';
import { collectDynamicEarth } from '../src/data/earth-science/guide.js';
import { EARTH_SCIENCE, EARTH_TOPICS } from '../src/data/earth-science/manifest.js';
import { EARTH_SOURCES } from '../src/data/earth-science/sources.js';
import { allPoints, getPoint } from '../src/data/points/index.js';
import { buildGuideContent } from '../src/data/guide-index.js';
import { answerQuestion, createGuide, nextQuestions, contextFor, textAt, topicOnPage } from '../src/lib/guide-search.js';
import { installGuide, revealSection } from '../src/ui/guide.js';
import { canLoadApp, installBrowser } from './support/browser.js';

const plain = createGuide(buildGuideContent());
const content = buildGuideContent({ collectors: [collectDynamicEarth] });
const guide = createGuide(content);
const ask = (question, level = 'junior', from = guide) => answerQuestion(from, question, { level });
const own = content.sections.filter(({ topic }) => topic === EARTH_SCIENCE || topic.startsWith('earth:'));

test('every article is in the index, and each section has words and sources for every age', () => {
  assert.deepEqual(content.skipped, []);
  assert.equal(new Set(content.sections.map(({ id }) => id)).size, content.sections.length);
  const known = new Set([...Object.values(EARTH_SOURCES).map(({ url }) => url), ...allPoints('earth').flatMap(({ source, more = [] }) => [source, ...more].filter(Boolean).map(({ href }) => href))]);
  for (const { id } of EARTH_TOPICS) {
    const mine = own.filter(({ topic }) => topic === `earth:${id}`);
    for (const field of ['overview', 'why', 'fact', 'line', 'model', 'open', 'evidence', 'landmark']) assert.ok(mine.some((section) => section.field === field), `${id}: ${field}`);
    assert.equal(topicOnPage(guide, EARTH_SCIENCE, id).id, `earth:${id}`, `“it” on the ${id} page`);
  }
  for (const section of own) {
    for (const { id: level } of LEVELS) assert.ok(section.only || textAt(section, level).text.length > 0, `${section.id} ${level}`);
    assert.ok(section.sources.length > 0 && section.sources.every(({ url }) => known.has(url)), section.id);
    assert.equal(section.route.category, EARTH_SCIENCE);
  }
});

test('questions about Earth at work are answered from the right article, at every age', () => {
  const cases = [
    ['How do volcanoes erupt?', 'volcanoes'], ['What is a stratovolcano?', 'volcanoes'], ['What is a pyroclastic flow?', 'volcanoes'],
    ['What causes earthquakes?', 'earthquakes'], ['What is an earthquake?', 'earthquakes'], ['How do we measure earthquakes?', 'earthquakes'],
    ['What is a tsunami?', 'tsunamis'], ['How fast is a tsunami?', 'tsunamis'],
    ['How do tornadoes form?', 'tornadoes'], ['What is a supercell?', 'tornadoes'],
    ['What is storm surge?', 'cyclones'], ['How do typhoons form?', 'cyclones'],
    ['What causes lightning?', 'lightning'], ['Why does thunder happen?', 'lightning'],
    ['What are the northern lights?', 'aurora'], ['What is a geomagnetic storm?', 'aurora'],
    ['What is the water cycle?', 'water'], ['How do glaciers move?', 'ice'], ['What is a landslide?', 'ice'],
    ['What is subduction?', 'plates'],
  ];
  const missed = [];
  for (const [question, id] of cases) {
    for (const { id: level } of LEVELS) {
      const answer = ask(question, level);
      const topic = answer.passages[0]?.topic;
      if (answer.kind !== 'answer' || topic !== `earth:${id}`) missed.push(`${level}: ${question} → ${answer.kind} ${topic}`);
    }
  }
  assert.deepEqual(missed, []);
});

test('numbers are quoted with their caveats, and safety and open questions can be asked for', () => {
  const lead = (question, level) => { const answer = ask(question, level); assert.equal(answer.kind, 'answer', question); return answer.passages; };
  const width = lead('How wide is a tornado?', 'teen').find(({ lead: label }) => label === 'Typical width');
  assert.ok(width, 'the number itself');
  const fact = own.find(({ lead: label, topic }) => label === 'Typical width' && topic === 'earth:tornadoes');
  assert.deepEqual([fact.mustSay, fact.note], [true, earthArticle('tornadoes').numbers.find(([label]) => label === 'Typical width')[2]]);
  assert.ok(lead('How do I stay safe in a tornado?').some(({ field }) => field === 'safety'));
  assert.ok(lead('Can you predict earthquakes?').some(({ topic }) => topic === 'earth:earthquakes'));
  for (const section of own.filter(({ field }) => field === 'open')) assert.equal(section.status, 'open');
});

test('named places can be asked about', () => {
  const cases = [['What happened at Pinatubo?', 'pinatubo'], ['Tell me about Krakatau', 'krakatau'], ['What happened at Vaiont?', 'vaiont'], ['What is at Lake Maracaibo?', 'maracaibo'], ['Tell me about Lituya Bay', 'lituya-bay']];
  for (const [question, id] of cases) {
    const point = getPoint('earth', id);
    const answer = ask(question);
    assert.ok(answer.passages.some(({ quote }) => point.detail.includes(quote) || point.summary.includes(quote)),`${question} → ${answer.kind} ${answer.passages.map(({ lead }) => lead)}`);
  }
});

test('questions the atlas could already answer get the same answer as before', () => {
  const questions = [
    'What is the tallest volcano?', 'volcanoes on Io', 'What is Pangaea?', 'What is Earth made of?', 'How big is Earth?', 'How old is Earth?', 'How hot is Earth?', 'Tell me about Earth',
    'What is the Great Red Spot?', 'Does Mars have a magnetic field?', 'What is the solar wind?', 'How did the Moon form?', 'What killed the dinosaurs?', 'Tell me about Mars', 'Is there water on Mars?',
    'What is a black hole?', 'Which planet is the biggest?', 'How far is Mars from the Sun?', 'What is the weather like on Jupiter?', 'Why is Venus so hot?', 'Did Venus ever have an ocean?', 'What is redshift?',
    'What is the best pizza topping?', 'Is there life on Europa?', 'How many moons does Saturn have?', 'What is dark matter?', 'What did Huygens find on Titan?',
  ];
  // Two answers moved on purpose. The solar wind now has an article, where it was only named in a
  // note about Mercury. The water question is led by the page on Mars, not by a puzzle about it.
  const moved = { 'What is the solar wind?': 'earth:aurora', 'Is there water on Mars?': 'mars' };
  const changed = [];
  for (const question of questions) {
    for (const { id: level } of LEVELS) {
      const [old, now] = [ask(question, level, plain), ask(question, level)];
      const [before, after] = [old, now].map(({ passages }) => passages[0]?.topic);
      if (old.kind !== now.kind || (before !== after && after !== moved[question])) changed.push(`${level}: ${question}: ${old.kind} ${before} → ${now.kind} ${after}`);
    }
  }
  assert.deepEqual(changed, []);
});

test('every subject the atlas had still answers to its own name', () => {
  const changed = [];
  for (const { id, name } of plain.content.topics.values()) {
    const question = `Tell me about ${name}`;
    const [old, now] = [ask(question, 'junior', plain), ask(question)];
    if (old.kind !== now.kind || old.passages[0]?.topic !== now.passages[0]?.topic) changed.push(`${id}: ${old.kind} ${old.passages[0]?.topic} → ${now.kind} ${now.passages[0]?.topic}`);
  }
  assert.deepEqual(changed, []);
});

test('the suggested questions have answers', () => {
  const failed = [];
  for (const { id } of EARTH_TOPICS) {
    const context = contextFor(guide, `earth:${id}`);
    const questions = nextQuestions(guide, `earth:${id}`);
    assert.ok(questions.length > 0, id);
    for (const question of questions) {
      const { kind } = answerQuestion(guide, question, { level: 'junior', context });
      if (kind !== 'answer') failed.push(`${id}: ${question} → ${kind}`);
    }
  }
  assert.deepEqual(failed, []);
});

// ---- Links land on the words they promise ---------------------------------------------------------

const skip = canLoadApp ? false : 'needs Node 22.15 or newer';
let page;
let renderDynamicEarth;
before(async () => {
  if (skip) return;
  page = installBrowser({ html: '<html><head></head><body></body></html>' });
  ({ renderDynamicEarth } = await import('../src/ui/dynamic-earth.js'));
});

test('every link from an answer finds its words on the page', { skip }, () => {
  const lost = [];
  for (const { id: level } of LEVELS) {
    const pages = new Map();
    for (const section of own.filter(({ only }) => !only || only === level)) {
      const id = section.route.id ?? '';
      if (!pages.has(id)) {
        const node = page.document.createElement('section');
        page.document.body.append(node);
        renderDynamicEarth(node, { id, level, open() {}, showPoint() {} });
        pages.set(id, node);
      }
      page.document.focused = null;
      revealSection(pages.get(id), section);
      const here = page.document.activeElement;
      // Formulas are only printed for teen and Science readers; for the rest the link opens the page.
      if (section.field === 'model' && ['little', 'junior'].includes(level)) continue;
      if (!pages.get(id).contains(here) || !section.reveal.some((words) => here.textContent.startsWith(words) || here.textContent.includes(words))) lost.push(`${level}: ${section.id} → ${here.textContent.slice(0, 40)}`);
    }
    page.document.body.replaceChildren();
  }
  assert.deepEqual(lost, []);
});

// ---- The window --------------------------------------------------------------------------------------

/** A download that waits to be told how it went. */
function delivery() {
  const calls = [];
  return { calls, load: () => new Promise((resolve, reject) => { calls.push({ arrive: () => resolve([collectDynamicEarth]), fail: () => reject(new Error('offline')) }); }) };
}
const settle = () => new Promise((resolve) => { setTimeout(resolve); });

function openGuide(extras) {
  page.document.body.replaceChildren();
  const window = installGuide({
    getLevel: () => 'junior', setLevel() {}, openPlace: () => null, openStory: () => null, openArticle: () => null, loadModel: async () => null, ...extras,
  });
  const dialog = page.document.querySelector('.guide');
  return {
    guide: window, dialog,
    ask(words) { dialog.querySelector('#guide-question').value = words; page.fire(dialog.querySelector('form'), 'submit'); },
    turns: () => dialog.querySelectorAll('.guide__turn'),
  };
}

test('the extra pages are fetched when the window first opens, once', { skip }, async () => {
  const parcel = delivery();
  const { guide: window, ask: say, turns } = openGuide({ loadCollectors: parcel.load });
  assert.equal(parcel.calls.length, 0, 'nothing is fetched before somebody opens it');
  window.open();
  assert.equal(parcel.calls.length, 1);
  parcel.calls[0].arrive();
  await settle();
  say('What is a supercell?');
  assert.match(turns().at(-1).textContent, /supercell/i);
  assert.match(turns().at(-1).querySelector('.guide__where').textContent, /Tornadoes/);
  window.close();
  window.open();
  await settle();
  assert.equal(parcel.calls.length, 1);
});

test('a question asked too early is answered again when the pages arrive', { skip }, async () => {
  const parcel = delivery();
  const { guide: window, ask: say, turns } = openGuide({ loadCollectors: parcel.load });
  window.open();
  say('What is a landspout?');
  assert.equal(turns().length, 1);
  assert.equal(turns()[0].querySelector('.guide__where'), null, 'no answer yet');
  parcel.calls[0].arrive();
  await settle();
  assert.equal(turns().length, 1, 'the same question, not a second one');
  assert.match(turns()[0].textContent, /[Ll]andspout/);
  assert.ok(turns()[0].querySelector('.guide__where'));
});

test('a full answer that is already there is left alone', { skip }, async () => {
  const parcel = delivery();
  const { guide: window, ask: say, turns } = openGuide({ loadCollectors: parcel.load });
  window.open();
  say('How far is Mars from the Sun?');
  const [turn] = turns();
  const words = turn.textContent;
  parcel.calls[0].arrive();
  await settle();
  assert.ok(turns()[0] === turn && turn.textContent === words);
});

test('if the pages cannot be fetched, the guide still works and tries again next time', { skip }, async () => {
  const parcel = delivery();
  const { guide: window, ask: say, turns } = openGuide({ loadCollectors: parcel.load });
  window.open();
  parcel.calls[0].fail();
  await settle();
  say('How far is Mars from the Sun?');
  assert.match(turns().at(-1).textContent, /228 million km/);
  window.close();
  window.open();
  assert.equal(parcel.calls.length, 2);
  parcel.calls[1].arrive();
  await settle();
  say('What is a landspout?');
  assert.ok(turns().at(-1).querySelector('.guide__where'));
});

test('opened from an article, “it” means that article, even before the download', { skip }, async () => {
  const parcel = delivery();
  const { guide: window, ask: say, turns, dialog } = openGuide({ loadCollectors: parcel.load });
  window.open({ category: EARTH_SCIENCE, id: 'tsunamis' });
  parcel.calls[0].arrive();
  await settle();
  assert.match(dialog.textContent, /Tsunamis/);
  say('How fast is it?');
  assert.match(turns().at(-1).querySelector('.guide__where').textContent, /Tsunamis/);
});

test('a link to a page that is still downloading waits for it', { skip }, async () => {
  const node = page.document.createElement('section');
  const went = [];
  let arrive;
  const { guide: window, ask: say, turns } = openGuide({
    loadCollectors: async () => [collectDynamicEarth],
    openArticle: (category, id) => { went.push([category, id]); return new Promise((resolve) => { arrive = () => { renderDynamicEarth(node, { id, level: 'junior', open() {} }); resolve(node); }; }); },
  });
  window.open();
  await settle();
  say('What is a tsunami?');
  page.document.body.append(node);
  turns().at(-1).querySelector('.guide__where a').click();
  assert.deepEqual(went, [[EARTH_SCIENCE, 'tsunamis']]);
  arrive();
  await settle();
  assert.ok(node.contains(page.document.activeElement), 'and then moves to the words');
});

test('an outside search that somebody switched on waits until the atlas has really been searched', { skip }, async () => {
  const { createGuideResearch } = await import('../src/lib/guide-research.js');
  const open = async () => {
    const parcel = delivery();
    const sent = [];
    const parts = openGuide({ loadCollectors: parcel.load, research: createGuideResearch({ fetch: async (...request) => { sent.push(request); throw new Error('The network is off'); } }) });
    parts.guide.open();
    const automatic = parts.dialog.querySelector('.guide__outside').querySelectorAll('input[type="checkbox"]').at(-1);
    automatic.checked = true;
    page.fire(automatic, 'change');
    return { ...parts, parcel, sent };
  };

  const known = await open();
  known.ask('What is a landspout?');
  await settle();
  assert.equal(known.sent.length, 0, 'not while the pages are still coming');
  known.parcel.calls[0].arrive();
  await settle();
  assert.equal(known.sent.length, 0, 'and not at all when they hold the answer');

  const unknown = await open();
  unknown.ask('What is the capital of France?');
  await settle();
  assert.equal(unknown.sent.length, 0);
  unknown.parcel.calls[0].arrive();
  await settle();
  assert.ok(unknown.sent.length > 0, 'then the search they asked for does run');
});