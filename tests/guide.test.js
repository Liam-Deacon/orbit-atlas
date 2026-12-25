// Ask the Atlas: retrieval, follow-ups, quotes and citations. No model, no page.

import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { test } from 'node:test';
import { LEVELS } from '../src/data/catalog.js';
import { moonDirectory } from '../src/data/explorer-details.js';
import { buildGuideContent, collectTimeline, defaultArticles, labFor, toSources } from '../src/data/guide-index.js';
import { MAX_QUESTION, answerQuestion, contextFor, createGuide, keyWords, nextQuestions, quoteFrom, sourceKind, textAt, topicOnPage } from '../src/lib/guide-search.js';

const content = buildGuideContent();
const guide = createGuide(content);
const ask = (question, options = {}) => answerQuestion(guide, question, { level: 'junior', ...options });
const sections = new Map(content.sections.map((section) => [section.id, section]));
const lead = (answer) => {
  assert.equal(answer.kind, 'answer', `${answer.question} → ${answer.kind}`);
  return answer.passages[0];
};

const QUESTIONS = [
  'Tell me about Mars', 'What is a black hole?', 'How did the Moon form?', 'What killed the dinosaurs?', 'Compare Venus and Mars', 'What is redshift?',
  'How old is the universe?', 'What will happen to the Sun?', 'What did Huygens find on Titan?', 'What is Pangaea?', 'What is dark matter?', 'volcanoes on Io',
  'Who discovered Neptune?', 'What is a red dwarf?', 'When did Apollo 11 land on the Moon?', 'What are Saturn’s rings made of?', 'What evidence is there for the synestia model?',
];

test('every section has a home, words and a source the atlas already cites', async () => {
  // Every address reachable from the atlas's own data modules, without going through the guide.
  const known = new Set();
  const seen = new Set();
  const collect = (value) => {
    if (typeof value === 'string') known.add(value);
    if (!value || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    Object.values(value).forEach(collect);
  };
  for (const folder of ['../src/data/', '../src/data/encyclopedia/']) {
    for (const name of await readdir(new URL(folder, import.meta.url))) {
      if (name.endsWith('.js') && name !== 'guide-index.js') collect({ ...(await import(folder + name)) });
    }
  }
  for (const id of content.topics.keys()) collect(moonDirectory(id));
  assert.ok(content.sections.length > 1500);
  assert.deepEqual(content.skipped, []);
  assert.equal(new Set(content.sections.map(({ id }) => id)).size, content.sections.length);
  const urls = new Set();
  for (const section of content.sections) {
    assert.ok(content.topics.has(section.topic), section.id);
    assert.ok(section.sources.length > 0 && section.sources.every(({ title, url }) => title && url.startsWith('https://')), section.id);
    assert.ok(['article', 'place', 'story'].includes(section.route.view), section.id);
    for (const { id } of LEVELS) assert.ok(textAt(section, id).text.length > 0, `${section.id} ${id}`);
    section.sources.forEach(({ url }) => urls.add(url));
  }
  assert.deepEqual([...urls].filter((url) => !known.has(url)), []);
});

test('measurements are answered with the matching fact, and nothing else', () => {
  const cases = [
    ['How far is Mars from the Sun?', 'mars', 'Distance from the Sun', /^228 million km \(1\.52 AU\)$/],
    ['how hot is venus', 'venus', 'Mean temperature', /^464 °C$/],
    ['How many moons does Saturn have?', 'saturn', 'Saturn', /^\d+ known moons$/],
    // Both ways to time Neptune's year are given, each with its definition.
    ['How long is a year on Neptune?', 'neptune', 'Year', /^164 Earth years \(59,800 Earth days; 163\.7 Earth years; 164\.8 Earth years if timed against the stars\)$/],
    ['How big was T. rex?', 'creature:tyrannosaurus', 'Size', /m long/],
    ['How far is the Moon from Earth?', 'moon', 'Distance from Earth', /384,400 km/],
    ['how heavy is saturn', 'saturn', 'Mass', /^95\.1 Earths \(568 × 10²⁴ kg\)$/],
  ];
  for (const [question, topic, label, value] of cases) {
    const passage = lead(ask(question, { level: 'little' }));
    assert.equal(passage.topic, topic, question);
    assert.equal(passage.lead, label, question);
    assert.match(passage.quote, value, question);
  }
});

test('ideas, history and stories lead to the right page', () => {
  const cases = [
    ['What is a black hole?', 'black-hole-basics'], ['What killed the dinosaurs?', 'era:cretaceous'], ['Who discovered Neptune?', 'neptune'], ['Tell me about Titan', 'titan'],
    ['What will happen to the Sun?', 'story:sun-future'], ['How did the Moon form?', 'lab:moon-formation'], ['What is dark matter?', 'dark-matter'], ['What is Pangaea?', 'guide:drift'],
    ['Which planet is the biggest?', 'jupiter'], ['What is the tallest volcano?', 'mars'], ['Is the Sun a star?', 'sun'], ['What is a red dwarf?', 'type:m'],
  ];
  for (const [question, topic] of cases) assert.equal(lead(ask(question)).topic, topic, question);
  assert.match(lead(ask('Who discovered Neptune?')).quote, /Galle/);
  assert.deepEqual(new Set(ask('Compare Venus and Mars').passages.slice(0, 2).map(({ topic }) => topic)), new Set(['venus', 'mars']));
});

test('every quote is the atlas’s own words, and every citation belongs to its section', () => {
  for (const { id: level } of LEVELS) {
    for (const question of QUESTIONS) {
      const answer = ask(question, { level });
      assert.ok(answer.passages.length > 0, `${level}: ${question}`);
      for (const passage of answer.passages) {
        const section = sections.get(passage.id);
        assert.ok(Object.values(section.text).some((text) => text.includes(passage.quote)), `${level}: ${passage.id}`);
        assert.deepEqual(passage.sources, section.sources);
        assert.ok(passage.quote.length <= 620);
      }
      const cited = new Set(answer.passages.flatMap((passage) => passage.sources.map(({ url }) => url)));
      assert.deepEqual(new Set(answer.sources.map(({ url }) => url)), cited);
      for (const source of answer.sources) {
        assert.ok(source.passages.length > 0);
        for (const n of source.passages) assert.ok(answer.passages[n - 1].sources.some(({ url }) => url === source.url));
      }
    }
  }
});

test('the reading mode changes the words, and harder words are labelled', () => {
  const little = lead(ask('Tell me about Mars', { level: 'little' }));
  const teen = lead(ask('Tell me about Mars', { level: 'teen' }));
  assert.notEqual(little.quote, teen.quote);
  assert.equal(little.writtenFor, null);
  // The simplest text leaves the figure out, so an older one is used and says so.
  const age = lead(ask('How old is the universe?', { level: 'little' }));
  assert.match(age.quote, /13\.8 billion years ago/);
  assert.equal(age.writtenFor, 'older');
  const evidence = lead(ask('How do we know about Venus?', { level: 'junior' }));
  assert.ok(evidence.field === 'evidence');
});

test('Science mode adds evidence and lists research papers first', () => {
  const answer = ask('How did the Moon form?', { level: 'science' });
  assert.equal(answer.sources[0].kind.id, 'paper');
  const ranks = answer.sources.map(({ kind }) => ['paper', 'data', 'observatory', 'agency', 'museum', 'other'].indexOf(kind.id));
  assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b));
  assert.ok(ask('Is Pluto a planet?', { level: 'science' }).passages.some(({ field }) => field === 'evidence'));
  for (const { url } of content.sections.flatMap((section) => section.sources)) assert.notEqual(sourceKind(url).label, undefined);
  assert.equal(sourceKind('https://doi.org/10.1000/x').label, 'Research paper');
  for (const url of ['https://science.nasa.gov/mars/', 'https://www.weather.gov/safety/lightning', 'https://public.wmo.int/media/news']) assert.equal(sourceKind(url).label, 'Science agency');
  const lab = labFor(content.topics.get('sun'));
  assert.ok(content.topics.has(lab.topic) && lab.sources.length > 0);
});

test('uncertainty comes through with the quote', () => {
  const mystery = lead(ask('What is dark matter?'));
  assert.deepEqual(mystery.status.id, 'open');
  assert.equal(mystery.status.label, 'Still a mystery');
  assert.ok(lead(ask('What killed the dinosaurs?')).status.text.length > 0);
  assert.equal(ask('What is a wormhole?').hypothetical, true);
});

test('follow-ups use the last subject, and only when they need one', () => {
  let { context } = ask('Tell me about Mars');
  const next = (question) => { const answer = ask(question, { context }); context = answer.context; return answer; };
  const cold = next('How cold is it?');
  assert.equal(cold.followsFrom, 'Mars');
  assert.match(lead(cold).quote, /−65 °C/);
  assert.equal(lead(next('does it have moons')).quote, '2 known moons');
  const venus = next('what about Venus?');
  assert.equal(venus.followsFrom, null);
  assert.match(lead(venus).quote, /no known natural satellites/);
  assert.equal(lead(next('How do we know?')).field, 'evidence');
  const more = next('tell me more');
  assert.equal(lead(more).topic, 'venus');
  assert.equal(ask('What is a black hole?', { context }).followsFrom, null, 'a new subject is never overridden');
  assert.equal(ask('How cold is it?', { context, wide: true }).kind, 'clarify');
});

test('"tell me more" never repeats itself, and ends honestly', () => {
  let answer = ask('Tell me about Io');
  const seen = new Set();
  for (let turn = 0; turn < 30 && answer.kind === 'answer'; turn += 1) {
    for (const { id } of answer.passages) {
      assert.ok(!seen.has(id), id);
      seen.add(id);
    }
    answer = ask('tell me more', { context: answer.context });
  }
  assert.equal(answer.kind, 'none');
  assert.match(answer.message, /everything the atlas has about Io/);
});

test('it says when it does not know, and never cites anything for that', () => {
  for (const question of ['What is the best pizza topping?', 'who is the president of France', 'What is the population of Mars?', 'my name is Sam and I live in Leeds', 'zxqv blorp']) {
    const answer = ask(question);
    assert.equal(answer.kind, 'none', question);
    assert.match(answer.message, /could not find/);
    assert.deepEqual([answer.passages, answer.sources], [[], []]);
    assert.ok(answer.related.length > 0 && answer.related.every(({ id }) => content.topics.has(id)));
  }
  assert.ok(ask('What is the population of Mars?').related.some(({ id }) => id === 'mars'));
  assert.equal(ask('who is the president of France').relatedIsMatch, false);
});

test('near misses are called near misses', () => {
  const far = ask('How far is Mars from Earth?');
  assert.equal(far.kind, 'partial');
  assert.match(far.message, /could not find an exact answer about Mars/);
  assert.equal(ask('how many planets are there').kind, 'partial');
  assert.equal(ask('how far away is it?').kind, 'clarify');
  assert.equal(ask('').kind, 'help');
  assert.equal(ask('hello').kind, 'help');
});

test('typing slips are fixed in the open', () => {
  const answer = ask('Jupitor size');
  assert.deepEqual(answer.corrected, [{ from: 'jupitor', to: 'jupiter' }]);
  assert.equal(lead(answer).topic, 'jupiter');
  assert.deepEqual(ask('Tell me about Mars').corrected, []);
});

test('memory and input are bounded', () => {
  let { context } = ask('Tell me about Jupiter', { level: 'science' });
  for (let i = 0; i < 60; i += 1) ({ context } = ask(['tell me more', 'how big is it?', 'what is it made of?', 'how do we know?'][i % 4], { level: 'science', context }));
  assert.ok(context.shown.length <= 40 && context.topics.length <= 4 && context.terms.length <= 8);
  assert.ok(ask('Mars '.repeat(5000)).question.length <= MAX_QUESTION);
  assert.deepEqual(ask('Tell me about Mars'), ask('Tell me about Mars'), 'the same question gets the same answer');
});

test('markup in a question stays plain text', () => {
  const answer = ask('<img src=x onerror=alert(1)> [Mars](javascript:alert(1))');
  assert.doesNotMatch(JSON.stringify([answer.message, answer.passages, answer.sources, answer.related]), /onerror|javascript:/);
});

test('quotes are whole sentences cut from the text', () => {
  const text = 'One is here. Two has rings. Three is far away. Four ends it.';
  assert.deepEqual(quoteFrom(text, [], 200), { quote: text, before: false, after: false });
  assert.deepEqual(quoteFrom(text, ['rings'], 20), { quote: 'Two has rings.', before: true, after: true });
  assert.deepEqual(keyWords('The orbits of planets'), keyWords('orbiting a planet'), 'word endings meet');
});

test('suggested questions can always be answered', () => {
  for (const id of ['mars', 'saturn', 'dark-matter', 'betelgeuse', 'titan', 'lab:moon-formation']) {
    const context = contextFor(guide, id);
    const questions = nextQuestions(guide, id);
    assert.ok(questions.length > 0, id);
    for (const question of questions) assert.equal(ask(question, { context }).kind, 'answer', `${id}: ${question}`);
  }
  assert.equal(contextFor(guide, 'nowhere'), null);
  assert.equal(topicOnPage(guide, 'planets', 'mars').id, 'mars');
  assert.equal(topicOnPage(guide, 'earth-history', 'cretaceous').id, 'era:cretaceous');
  assert.equal(topicOnPage(guide, 'planets', ''), null);
});

test('new articles and timelines are found without editing the guide', () => {
  const sources = [{ title: 'NASA: Test world', url: 'https://science.nasa.gov/test-world/' }];
  const articles = {
    ...defaultArticles(),
    zorblax: { id: 'zorblax', name: 'Zorblax', kind: 'Dwarf world', group: 'dwarf', little: 'Zorblax is a tiny purple world.', junior: 'Zorblax is a tiny purple world with frosty caves.', teen: 'Zorblax has caves of nitrogen frost.', facts: [['Width', '12 km']], sources },
    uncited: { id: 'uncited', name: 'Quibble', group: 'dwarf', little: 'Quibble has no source.', junior: 'Quibble has no source.', teen: 'Quibble has no source.', facts: [], sources: [{ title: 'Not a page', url: 'javascript:alert(1)' }] },
  };
  const timeline = (add) => collectTimeline(add, { id: 'glimmer', name: 'Glimmer probe', category: 'journeys', tagline: 'A made-up probe for this test.', sources, events: [{ date: '2031-05-01', title: 'Glimmer lands', plain: 'Glimmer lands beside a frosty cave.' }] });
  const more = createGuide(buildGuideContent({ articles, collectors: [timeline] }));
  const zorblax = answerQuestion(more, 'How big is Zorblax?', { level: 'junior' });
  assert.equal(zorblax.kind, 'answer');
  assert.equal(zorblax.passages[0].quote, '12 km');
  assert.deepEqual(zorblax.passages[0].route, { view: 'article', category: 'dwarf-worlds', id: 'zorblax' });
  assert.equal(zorblax.sources[0].url, sources[0].url);
  assert.equal(answerQuestion(more, 'Where did Glimmer land?', { level: 'junior' }).passages[0].topic, 'timeline:glimmer');
  assert.notEqual(answerQuestion(more, 'What is Quibble?', { level: 'junior' }).kind, 'answer', 'an entry without a real source is never quoted');
  assert.deepEqual(toSources([['A', 'http://x.example'], ['B', 'nonsense'], { label: 'C', href: 'https://c.example/' }, null]), [{ title: 'C', url: 'https://c.example/' }]);
});

test('a lunar maria question and follow-up return grounded non-water answers', () => {
  for (const {id:level} of LEVELS) {
    const initial=ask('Why are there dark patches on the Moon?', {level,context:contextFor(guide,'moon')});
    const following=ask('Are they wet?', {level,context:initial.context});
    assert.equal(initial.kind,'answer',level);
    assert.match(initial.passages[0].quote,/lava/);
    assert.equal(following.kind,'answer',level);
    assert.equal(following.followsFrom,'Moon');
    assert.match(following.passages[0].quote,/not wet seas/);
    assert.ok(following.sources.length,level);
  }
});
