// Asteroids, comets, interstellar visitors and the missions that studied them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { installPage } from './helpers/page.js';
import { kit } from '../src/art/kit.js';
import { MISSION_SCENES, SMALL_BODY_SCENES, VISITOR_PATHS, openPath } from '../src/art/small-body-scenes.js';
import { LEVELS, getEntry, neighborOf, parseRoute } from '../src/data/catalog.js';
import { JOURNEYS, missionDate } from '../src/data/journeys.js';
import { MISSION_PHOTOS } from '../src/data/mission-photos.js';
import { SMALL_BODY_JOURNEYS, missionsAbout } from '../src/data/small-body-missions.js';
import { SMALL_BODY_SETS, isSmallBody, smallBodyEntries } from '../src/data/small-bodies.js';

installPage();
const { installEncyclopedia } = await import('../src/ui/encyclopedia-compact.js');

const BODIES = ['didymos', 'dimorphos', 'bennu', 'ryugu', 'apophis', 'vesta', 'halley', 'hale-bopp', 'comet-67p', 'tempel-1', 'oumuamua', 'borisov', 'atlas-3i'];
const VISITORS = ['oumuamua', 'borisov', 'atlas-3i'];
const MISSIONS = ['dart', 'rosetta', 'deep-impact', 'osiris-rex', 'hayabusa2'];
const everyWord = (value) => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(everyWord) : []);

test('every requested body is in the catalogue as a reading page, with no made-up 3D stop', () => {
  assert.deepEqual(smallBodyEntries.map((entry) => entry.id).sort(), [...BODIES].sort());
  for (const id of BODIES) {
    const entry = getEntry(id);
    assert.ok(isSmallBody(entry), id);
    assert.equal(entry.atlasOnly, true, id);
    assert.notEqual(parseRoute(`#${id}`)?.mode, 'place', id);
    assert.equal(neighborOf(id, 1), null, id);
    assert.ok(SMALL_BODY_SETS.some((set) => set.id === entry.set), id);
  }
});

test('observation, interpretation and open question are separate for every body', () => {
  const seen = new Set();
  for (const entry of smallBodyEntries) {
    const parts = [entry.measured, entry.inferred, entry.unknown, entry.evidence, entry.little.saw, entry.little.wonder, entry.junior, entry.teen];
    for (const part of parts) {
      assert.ok(part?.length > 20, `${entry.id}: ${part}`);
      assert.ok(!seen.has(part), `repeated: ${part}`);
      seen.add(part);
    }
    assert.match(entry.little.wonder, /\?$/, entry.id);
    assert.ok(entry.history.length >= 3, entry.id);
    assert.match(entry.visualNote, /schematic.*not photographs/i);
  }
});

test('interstellar visitors pass once and never get an orbital period', () => {
  for (const id of VISITORS) {
    const entry = getEntry(id);
    const facts = Object.fromEntries(entry.facts);
    assert.match(facts.Path, /no repeating orbit/, id);
    assert.ok(!entry.facts.some(([label]) => /period|time around|next return|between visits/i.test(label)), id);
    assert.ok(VISITOR_PATHS[id].e > 1, `${id} is on an open path`);
  }
  assert.match(getEntry('atlas-3i').teen, /no orbital period/);
  assert.match(getEntry('borisov').junior, /will not return/);
});

test('ʻOumuamua’s type stays uncertain', () => {
  const entry = getEntry('oumuamua');
  assert.equal(entry.group, 'interstellar');
  assert.match(entry.kind, /uncertain/);
  assert.match(entry.unknown, /shape, what it was made of/);
  assert.match(entry.evidence, /Unusual does not mean artificial/);
});

test('DART is told as a safe test that changed one orbit around an asteroid', () => {
  const [body, mission] = [getEntry('dimorphos'), JOURNEYS.dart];
  for (const text of [body.safety, mission.safety]) assert.match(text, /safe target/);
  const facts = Object.fromEntries(body.facts);
  assert.equal(facts['Orbit before DART'], '11 h 55 min');
  assert.equal(facts['Orbit after DART'], 'About 11 h 22–23 min');
  assert.equal(facts['Danger to Earth'], 'None, before or after');
  assert.ok(mission.events.some((event) => event.date === '2022-09-26' && event.title === 'Impact'));
  assert.match(mission.findings.measured[0], /around Didymos/);
});

test('the five missions keep the shared chapter format and add separate findings', () => {
  assert.deepEqual(Object.keys(SMALL_BODY_JOURNEYS), MISSIONS);
  const landmarks = { rosetta: '2014-11-12', 'deep-impact': '2005-07-04', 'osiris-rex': '2023-09-24', hayabusa2: '2020-12' };
  for (const [id, date] of Object.entries(landmarks)) assert.ok(JOURNEYS[id].events.some((event) => event.date === date), id);
  for (const id of MISSIONS) {
    const mission = JOURNEYS[id];
    assert.equal(mission.events.length, mission.points.length, id);
    for (const event of mission.events) assert.ok(missionDate(event.date) && event.plain && event.science, `${id}: ${event.title}`);
    const { little, measured, inferred, unknown } = mission.findings;
    assert.ok(little && unknown && measured.length >= 2 && inferred.length >= 2, id);
    assert.equal(measured.some((line) => inferred.includes(line)), false, id);
    for (const about of mission.about) assert.ok(missionsAbout(about).some((other) => other.id === id), about);
  }
  assert.ok(['apollo-11', 'voyager-2'].every((id) => JOURNEYS[id]), 'the earlier journeys are still there');
});

test('nothing claims to know where an object is today, or explains how to hit one', () => {
  for (const text of [...everyWord(smallBodyEntries), ...everyWord(SMALL_BODY_JOURNEYS)]) {
    assert.doesNotMatch(text, /\b(currently|right now|tonight|at the moment)\b/i, text);
    assert.doesNotMatch(text, /\b(guidance|navigation|targeting|autonomous|explosives?|warhead|km\/s|kg)\b/i, text);
  }
});

test('no photograph is claimed for any of these pages', () => {
  for (const entry of smallBodyEntries) {
    assert.equal(entry.image, undefined, entry.id);
    assert.equal(MISSION_PHOTOS[entry.id], undefined, entry.id);
  }
});

// ---- Drawings ----------------------------------------------------------------------------

const scenes = [...Object.entries(SMALL_BODY_SCENES), ...Object.entries(MISSION_SCENES)];
const render = (scene, prefix = 'test') => { const k = kit(prefix); return k.wrap(scene.draw(k), { alt: scene.alt }); };

test('every body and mission has its own described, repeatable drawing', () => {
  assert.deepEqual(Object.keys(SMALL_BODY_SCENES).sort(), [...BODIES].sort());
  assert.deepEqual(Object.keys(MISSION_SCENES).sort(), [...MISSIONS].sort());
  const alts = new Set();
  for (const [id, scene] of scenes) {
    const drawing = render(scene);
    assert.doesNotMatch(drawing, /NaN|undefined|Infinity|<image|href/, id);
    assert.equal(drawing, render(scene), `${id} changes between visits`);
    const ids = [...drawing.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(ids).size, ids.length, id);
    for (const [, used] of drawing.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(used), `${id}: ${used}`);
    assert.ok(scene.alt.length > 40 && scene.caption.length > 40 && !alts.has(scene.alt), id);
    alts.add(scene.alt);
  }
});

test('labels stay inside each picture, are readable and do not cover each other', () => {
  for (const [id, scene] of scenes) {
    const drawing = render(scene);
    const pills = [...drawing.matchAll(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="#0a1328" rx="15" opacity="0.88"\/><text[^>]*>([^<]+)</g)]
      .map(([, x, y, w, h, text]) => ({ x: +x, y: +y, right: +x + +w, bottom: +y + +h, text }));
    assert.ok(pills.length >= 2, id);
    for (const pill of pills) assert.ok(pill.x >= 0 && pill.y >= 0 && pill.right <= 800 && pill.bottom <= 450, `${id}: ${pill.text}`);
    for (const [i, a] of pills.entries()) {
      for (const b of pills.slice(i + 1)) assert.ok(a.right <= b.x || b.right <= a.x || a.bottom <= b.y || b.bottom <= a.y, `${id}: “${a.text}” covers “${b.text}”`);
    }
    for (const [, size] of drawing.matchAll(/font-size="(\d+)"/g)) assert.ok(+size >= 18, id);
  }
});

test('visitor paths are open, and their nearest point is the published distance', () => {
  for (const [id, { e, q }] of Object.entries(VISITOR_PATHS)) {
    const points = openPath({ e, q, scale: 100, x: 0, y: 0 });
    const distances = points.map(([x, y]) => Math.hypot(x, y) / 100);
    assert.ok(Math.abs(Math.min(...distances) - q) < 1e-9, id);
    const [first, last] = [points[0], points.at(-1)];
    assert.ok(Math.hypot(first[0] - last[0], first[1] - last[1]) > 200, `${id} does not close`);
  }
});

// ---- Pages -------------------------------------------------------------------------------

test('every article and mission page renders at each reading level', () => {
  for (const { id: level } of LEVELS) {
    const { document } = installPage();
    const atlas = installEncyclopedia({ getLevel: () => level, setLevel() {}, visit() {}, visitStory() {} });
    const page = () => document.body.querySelector('.dialog__body');
    const drawings = () => page().querySelectorAll('.small-body__figure');

    for (const entry of smallBodyEntries) {
      atlas.openObject(entry.id);
      const text = page().textContent;
      const where = `${entry.id}, ${level}`;
      assert.ok(text.includes(entry[level === 'science' ? 'teen' : level]?.text ?? entry[level === 'science' ? 'teen' : level]), where);
      assert.equal(drawings().length, 1, where);
      assert.match(drawings()[0].textContent, /^Schematic drawing, not a photograph/, where);
      assert.ok(text.includes(entry.history[0][1]), `${where}: history`);
      assert.equal(text.includes(entry.evidence), level === 'science', `${where}: evidence`);
      assert.equal(text.includes(entry.inferred), level !== 'little', `${where}: interpretation`);
      assert.ok(text.includes(level === 'little' ? entry.little.saw : entry.measured), `${where}: observation`);
      if (entry.safety) assert.ok(text.includes(entry.safety), `${where}: safety`);
      assert.doesNotMatch(text, /Visit in the sky|undefined|\[object/, where);
      assert.deepEqual(page().querySelectorAll('a').map((link) => link.getAttribute('href')), entry.sources.map((source) => source.url), where);
    }
    for (const id of MISSIONS) {
      atlas.open('journeys', id);
      const text = page().textContent;
      const { findings, events, about } = JOURNEYS[id];
      for (const event of events) assert.ok(text.includes(event.plain), `${id}, ${level}: ${event.title}`);
      assert.ok(text.includes(level === 'little' ? findings.little : findings.inferred[0]), `${id}, ${level}`);
      assert.equal(drawings().length, 1, id);
      for (const body of about) assert.ok(text.includes(`Read about ${getEntry(body).name}`), `${id} links to ${body}`);
    }
    atlas.open('journeys', 'voyager-2');
    assert.equal(drawings().length, 0, 'earlier journeys are unchanged');
  }
});

test('the section index lists every set and body, and its search narrows them', () => {
  const { document } = installPage();
  const atlas = installEncyclopedia({ getLevel: () => 'junior', setLevel() {}, visit() {}, visitStory() {} });
  atlas.open('small-bodies');
  const page = document.body.querySelector('.dialog__body');
  for (const set of SMALL_BODY_SETS) assert.ok(page.textContent.includes(set.name), set.id);
  const names = () => page.querySelectorAll('button').map((button) => button.textContent);
  for (const entry of smallBodyEntries) assert.ok(names().includes(entry.name), entry.id);
  const search = page.querySelector('[type="search"]');
  search.value = '67P';
  search.dispatchEvent(new Event('input'));
  assert.ok(names().includes('Comet 67P'));
  assert.equal(names().includes('Bennu'), false);
});
