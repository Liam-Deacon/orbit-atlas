// The spoken tours of Dynamic Earth: ten subjects, each written four times.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EARTH_TOUR_IDS, TOPIC_TOUR_NAMES, describeTopicTour } from '../src/data/audio-tour-loader.js';
import { TOUR_LEVELS, TOUR_PROFILES } from '../src/data/audio-tour-utils.js';
import { EARTH_SCIENCE, EARTH_TOPICS } from '../src/data/earth-science/manifest.js';

const describe = (id, level) => describeTopicTour(`${EARTH_SCIENCE}/${id}`, level);
const tours = await Promise.all(EARTH_TOPICS.flatMap(({ id }) => TOUR_LEVELS.map(async (level) => ({ topic: id, tour: await describe(id, level).load() }))));
const plain = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);

test('every subject has a tour at every age, and other addresses have none', () => {
  assert.deepEqual([...EARTH_TOUR_IDS], EARTH_TOPICS.map(({ id }) => id));
  assert.equal(tours.length, 40);
  assert.equal(new Set(tours.map(({ tour }) => tour.id)).size, 40);
  for (const { topic, tour } of tours) {
    assert.equal(tour.id, `topic-${EARTH_SCIENCE}/${topic}:${tour.level}`);
    assert.equal(tour.name, EARTH_TOPICS.find(({ id }) => id === topic).name);
    assert.equal(tour.profile, TOUR_PROFILES[tour.level]);
  }
  for (const address of [EARTH_SCIENCE, `${EARTH_SCIENCE}/`, `${EARTH_SCIENCE}/no-such`, `${EARTH_SCIENCE}/toString`, 'planets/plates', 'nowhere']) {
    assert.equal(describeTopicTour(address, 'junior'), null, address);
  }
  assert.equal(describe('plates', 'adult'), null);
  assert.ok(Object.keys(TOPIC_TOUR_NAMES).every((name) => describeTopicTour(name, 'teen')), 'the earlier topic tours are still there');
});

test('each tour lasts five to ten minutes at the speed it is read', () => {
  const lengths = tours.map(({ topic, tour }) => [`${topic} ${tour.level}`, tour.words, Math.round(tour.words * 60 / tour.profile.wordsPerMinute)]);
  const wrong = lengths.filter(([, , seconds]) => seconds < 300 || seconds > 600);
  assert.deepEqual(wrong, [], 'tours outside 300 to 600 seconds: [name, words, seconds]');
});

test('each tour is six titled chapters with sources, none too long for the voice', () => {
  for (const { topic, tour } of tours) {
    const name = `${topic} ${tour.level}`;
    assert.equal(tour.chapters.length, 6, name);
    assert.equal(new Set(tour.chapters.map(({ title }) => title)).size, 6, `${name}: titles`);
    for (const { title, text, sources, words } of tour.chapters) {
      assert.ok(text.length <= 4000 && words >= 50, `${name}: ${title} is ${words} words`);
      assert.ok(sources.length > 0 && sources.every((source) => source.title && source.url.startsWith('https://')), `${name}: ${title}`);
      assert.doesNotMatch(text, /[<>*_#]|https?:|undefined|\s{2,}|\s[,.;]/, `${name}: ${title} has something a voice cannot read`);
    }
  }
});

test('no chapter or long phrase is shared between two scripts', () => {
  const chapters = tours.flatMap(({ topic, tour }) => tour.chapters.map(({ title, text }) => ({ name: `${topic} ${tour.level}: ${title}`, text })));
  assert.equal(new Set(chapters.map(({ text }) => text)).size, chapters.length);
  // Ten words in a row turning up twice would mean a sentence was reused.
  const seen = new Map();
  const repeats = [];
  for (const { name, text } of chapters) {
    const list = plain(text);
    for (let i = 0; i + 10 <= list.length; i += 1) {
      const run = list.slice(i, i + 10).join(' ');
      if (seen.has(run) && seen.get(run) !== name) { repeats.push([seen.get(run), name, run]); break; }
      seen.set(run, name);
    }
  }
  assert.deepEqual(repeats, []);
});

test('sentences get longer with age, and formulas are kept for older listeners', () => {
  for (const { id } of EARTH_TOPICS) {
    const script = (level) => tours.find(({ topic, tour }) => topic === id && tour.level === level).tour.chapters.map(({ text }) => text).join(' ');
    const length = (level) => { const text = script(level); return plain(text).length / text.split(/[.!?]+(?:\s|$)/).filter(Boolean).length; };
    assert.ok(length('little') < length('teen') && length('little') < length('science'), `${id}: ${TOUR_LEVELS.map(length).map((n) => n.toFixed(1))}`);
    assert.ok(length('little') <= 13, `${id}: ${length('little').toFixed(1)} words in a sentence for the youngest`);
    assert.doesNotMatch(script('little'), /square root|per square metre|logarithm|parameter|coefficient/i, id);
  }
});

test('nothing is told as a forecast, and young listeners are told how to be safe', () => {
  const advice = {
    volcanoes: /safe place|had been warned/i, earthquakes: /hold on/i, tsunamis: /high(?:er)? ground|uphill|up the hill/i, tornadoes: /shelter|basement|cellar|lowest floor/i,
    cyclones: /stay indoors|people listened/i, lightning: /inside|indoors/i, ice: /stay off|warn|safe|keep away|stay away/i,
  };
  for (const { topic, tour } of tours) {
    const text = tour.chapters.map((chapter) => chapter.text).join(' ');
    // “… is overdue. It is not.” is the one allowed use: it corrects the idea.
    assert.doesNotMatch(text, /\bis (?:over)?due\b(?! to|\. It is not\.)|will (?:definitely|certainly|soon) (?:erupt|strike|happen)/i, `${topic} ${tour.level}`);
    if (advice[topic] && ['little', 'junior'].includes(tour.level)) assert.match(text, advice[topic], `${topic} ${tour.level}`);
    // Better places to be, not promises. Nobody is told to watch a thunderstorm from the window.
    assert.doesNotMatch(text, /\b(?:house|car|building|roof)[^.]{0,20} is safe\b|you are safe where|hurt us\? No\b|by the window/i, `${topic} ${tour.level}`);
  }
});

test('a tour is only fetched once, and an answer that comes too late is dropped', async () => {
  const again = describe('volcanoes', 'junior').load();
  assert.equal(typeof again.then, 'undefined', 'after the first download it is there at once, so one tap is enough');
  assert.equal(describe('volcanoes', 'junior').load(() => false), null);
});
