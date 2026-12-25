// The Dynamic Earth pages by themselves: text for each age, the animation player, the sums
// and the flat map. dynamic-earth-app.test.js checks how they join the rest of the atlas.
// The stand-in page does no layout, so this checks behaviour, not looks.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, beforeEach, test } from 'node:test';
import { canLoadApp, installBrowser } from './support/browser.js';
import { EARTH_DIAGRAMS, lengthOf, stageAt, stillAt } from '../src/art/earth-diagrams.js';
import { LEVELS, readingTier } from '../src/data/catalog.js';
import { EARTH_ARTICLES, earthArticle } from '../src/data/earth-science/articles.js';
import { EARTH_LABS } from '../src/data/earth-science/labs.js';
import { EARTH_GROUPS, EARTH_SCIENCE, EARTH_TOPICS } from '../src/data/earth-science/manifest.js';
import { OVERVIEW } from '../src/data/earth-science/overview.js';
import { getPoint, pointsFor, themeOf } from '../src/data/points/index.js';

const skip = canLoadApp ? false : 'needs Node 22.15 or newer';
let page;
let renderDynamicEarth;
let parent;
let dialog;
let opened;
let shown;
const frames = new Map();
let requested = 0;
let clock = 0;

before(async () => {
  if (skip) return;
  page = installBrowser({ html: '<html><head></head><body></body></html>' });
  globalThis.requestAnimationFrame = (run) => { frames.set(requested += 1, run); return requested; };
  globalThis.cancelAnimationFrame = (id) => frames.delete(id);
  ({ renderDynamicEarth } = await import('../src/ui/dynamic-earth.js'));
});

beforeEach(() => {
  if (skip) return;
  frames.clear();
  requested = 0;
  opened = [];
  shown = [];
  delete page.document.body.dataset.calm;
  page.document.body.removeAttribute('data-calm');
  page.document.hidden = false;
  dialog = page.document.createElement('dialog');
  parent = page.document.createElement('section');
  dialog.append(parent);
  page.document.body.replaceChildren(dialog);
  dialog.open = true;
});

/** Draws frames for this many seconds, the way a 60 Hz screen would. */
function run(seconds) {
  for (let i = 0; i < seconds * 60; i += 1) {
    clock += 1000 / 60;
    const now = [...frames.values()];
    frames.clear();
    for (const draw of now) draw(clock);
  }
}
const draw = (id, level = 'junior', more = {}) => {
  parent.replaceChildren();
  renderDynamicEarth(parent, { id, level, open: (...to) => opened.push(to), showPoint: (to) => shown.push(to), ...more });
  return parent;
};
const all = (selector, root = parent) => root.querySelectorAll(selector);
const one = (selector, root = parent) => all(selector, root)[0];
const button = (label, root = parent) => all('button', root).find((node) => node.textContent === label || node.getAttribute('aria-label') === label);
const press = (label, root) => { const node = button(label, root); assert.ok(node, `no button “${label}”`); node.click(); return node; };
const slide = (node, value) => { node.value = String(value); page.fire(node, 'input'); };
const progress = () => Number(one('[aria-label="Animation progress"]').value);
const step = () => Number.parseInt(one('.earth-diagram__story h5').textContent, 10);
const picture = () => one('.earth-diagram__screen').querySelectorAll('*').map((node) => [...node.attributes].join()).join('|');

test('the overview lists every article by group, and leads to each', { skip }, () => {
  for (const { id: level } of LEVELS) {
    draw('', level);
    assert.equal(one('h3').textContent, 'Dynamic Earth');
    for (const paragraph of OVERVIEW.text[readingTier(level)]) assert.ok(parent.textContent.includes(paragraph));
    assert.deepEqual(all('.earth-card strong').map((node) => node.textContent), EARTH_GROUPS.flatMap(({ id }) => EARTH_TOPICS.filter(({ group }) => group === id)).map(({ name }) => name));
    assert.equal(parent.textContent.includes(OVERVIEW.science), level === 'science');
  }
  all('.earth-card').forEach((card) => card.click());
  assert.deepEqual(opened.map(([category, id]) => `${category}/${id}`).sort(), EARTH_TOPICS.map(({ id }) => `${EARTH_SCIENCE}/${id}`).sort());
  draw('no-such-article');
  assert.equal(one('h3').textContent, 'Dynamic Earth', 'an address nobody knows gets the overview');
  assert.equal(requested, 0, 'nothing moves by itself');
});

test('each article shows the text for the reading age, with its sources', { skip }, () => {
  for (const topic of EARTH_TOPICS) {
    const entry = earthArticle(topic.id);
    for (const { id: level } of LEVELS) {
      draw(topic.id, level);
      const name = `${topic.id} ${level}`;
      const text = parent.textContent;
      assert.equal(one('h3').textContent, topic.name, name);
      for (const tier of ['little', 'junior', 'teen']) {
        const present = entry.text[tier].every((paragraph) => text.includes(paragraph));
        assert.equal(present, readingTier(level) === tier, `${name}: the ${tier} text`);
      }
      assert.equal(text.includes(entry.science), level === 'science', `${name}: evidence`);
      assert.equal(all('.earth-formula').length, ['teen', 'science'].includes(level) ? entry.formulas.length : 0, `${name}: formulas`);
      assert.equal(all('.earth-steps li').length, entry.steps.length, name);
      assert.equal(text.includes(entry.steps[0][2]), level !== 'little', `${name}: the longer steps`);
      assert.equal(Boolean(one('.earth-safety')), Boolean(entry.safety), name);
      assert.ok(text.includes(entry.compare.title) && text.includes(entry.open), name);
      // The hardest parts are folded away for the youngest, for a grown-up to open.
      assert.equal(one('.earth-numbers').closest('details') !== null, level === 'little', name);
      const links = all('.sources a');
      assert.deepEqual(links.map((link) => link.getAttribute('href')), entry.sources.map(({ url }) => url), name);
      for (const link of links) assert.equal(link.getAttribute('rel'), 'noopener noreferrer');
      assert.equal(all('.earth-map__list button').length, entry.places.length, name);
    }
  }
  assert.equal(requested, 0, 'nothing moves by itself');
});

test('headings step down in order, and every control has a name', { skip }, () => {
  for (const id of ['', ...EARTH_TOPICS.map((topic) => topic.id)]) {
    draw(id, 'science');
    const levels = all('*').filter(({ localName }) => /^h[1-6]$/.test(localName)).map(({ localName }) => Number(localName[1]));
    assert.equal(levels[0], 3, id);
    levels.forEach((level, i) => assert.ok(i === 0 || level <= levels[i - 1] + 1, `${id}: h${levels[i - 1]} then h${level}`));
    for (const node of all('button')) {
      assert.equal(node.getAttribute('type'), 'button', id);
      assert.ok(node.getAttribute('aria-label') || node.textContent.trim(), id);
    }
    const labels = new Set(all('label').map((node) => node.getAttribute('for')));
    for (const node of all('input')) assert.ok(node.getAttribute('aria-label') || labels.has(node.id), `${id}: ${node.id}`);
    for (const node of all('svg')) assert.ok(node.closest('[aria-hidden="true"]') || (node.getAttribute('role') === 'img' && node.getAttribute('aria-label').length > 20), `${id}: a picture has no description`);
    const ids = all('[id]').map((node) => node.id);
    assert.equal(new Set(ids).size, ids.length, `${id}: an id is used twice`);
    for (const node of all('[role="group"]')) assert.ok(node.getAttribute('aria-label'), id);
  }
});

test('the articles form a chain, and their links go to real pages', { skip }, () => {
  EARTH_TOPICS.forEach((topic, i) => {
    draw(topic.id);
    opened = [];
    const [previous, next] = [EARTH_TOPICS[i - 1], EARTH_TOPICS[i + 1]];
    assert.equal(Boolean(button(`Previous: ${previous?.name}`)), Boolean(previous));
    assert.equal(Boolean(button(`Next: ${next?.name}`)), Boolean(next));
    if (next) { press(`Next: ${next.name}`); assert.deepEqual(opened.pop(), [EARTH_SCIENCE, next.id]); }
    press('Back to Dynamic Earth');
    assert.deepEqual(opened.pop(), [EARTH_SCIENCE]);
    for (const [label, category, id] of earthArticle(topic.id).related) { press(label); assert.deepEqual(opened.pop(), [category, id]); }
  });
});

// ---- The animation player ------------------------------------------------------------------

test('Play, Pause and Replay work, and the picture really moves', { skip }, () => {
  draw('tsunamis');
  assert.equal(progress(), 0);
  const first = picture();
  press('▶ Play');
  run(3);
  const paused = progress();
  assert.ok(paused > 50, `${paused} after three seconds`);
  assert.notEqual(picture(), first);
  press('⏸ Pause');
  assert.equal(frames.size, 0, 'a pause stops asking for frames');
  const still = picture();
  run(2);
  assert.equal(progress(), paused);
  assert.equal(picture(), still);
  press('▶ Play');
  run(1);
  assert.ok(progress() > paused, 'Play goes on from the same moment');
  press('↺ Replay');
  assert.equal(progress(), 0);
  run(1);
  assert.ok(progress() > 0 && progress() < paused, 'Replay starts from the beginning');
});

test('every animation plays through all its steps in the time it says, then stops', { skip }, () => {
  for (const { id } of EARTH_TOPICS) {
    draw(id);
    EARTH_DIAGRAMS[id].modes.forEach((mode, i) => {
      if (i) press(mode.label);
      const name = `${id}/${mode.id}`;
      assert.equal(button(mode.label).getAttribute('aria-pressed'), 'true', name);
      assert.equal(progress(), 0, name);
      const seen = new Set([step()]);
      press('▶ Play');
      let seconds = 0;
      while (frames.size && seconds < 90) { run(0.25); seconds += 0.25; seen.add(step()); }
      assert.ok(Math.abs(seconds - lengthOf(mode)) < 1.5, `${name} took ${seconds} s, not ${lengthOf(mode)}`);
      assert.equal(progress(), 1000, name);
      assert.equal(seen.size, mode.stages.length, `${name}: steps seen`);
      assert.ok(button('▶ Play'), `${name} can be played again`);
    });
  }
});

test('half speed takes twice as long', { skip }, () => {
  const after = (slow) => { draw('volcanoes'); if (slow) press('Half speed'); press('▶ Play'); run(4); return progress(); };
  const [normal, half] = [after(false), after(true)];
  assert.ok(Math.abs(half / normal - 0.5) < 0.06, `${half} and ${normal}`);
  assert.equal(button('Half speed').getAttribute('aria-pressed'), 'true');
});

test('steps, chips and the slider reach every moment without playing', { skip }, () => {
  draw('earthquakes');
  const [mode] = EARTH_DIAGRAMS.earthquakes.modes;
  assert.equal(button('Previous step').disabled, true);
  for (let i = 1; i < mode.stages.length; i += 1) {
    press('Next step');
    assert.equal(step(), i + 1);
    assert.equal(progress(), Math.round(stillAt(mode, i) * 1000));
  }
  assert.equal(button('Next step').disabled, true);
  press('Previous step');
  assert.equal(step(), mode.stages.length - 1);
  const chips = all('.earth-diagram__steps button');
  assert.equal(chips.length, mode.stages.length);
  chips[0].click();
  assert.equal(step(), 1);
  assert.deepEqual(chips.map((chip) => chip.getAttribute('aria-current')), ['step', ...mode.stages.slice(1).map(() => null)]);
  const slider = one('[aria-label="Animation progress"]');
  slide(slider, 900);
  assert.equal(step(), stageAt(mode, 0.9) + 1);
  assert.match(slider.getAttribute('aria-valuetext'), new RegExp(`^Step ${step()} of ${mode.stages.length}: `));
  assert.equal(requested, 0, 'none of this starts the animation');
  press('▶ Play');
  slide(slider, 100);
  assert.equal(frames.size, 0, 'taking the slider pauses it');
  press('▶ Play');
  press('Next step');
  assert.equal(frames.size, 0, 'and so does a step');
});

test('the whole story can be read instead, in the words for that age', { skip }, () => {
  for (const level of ['little', 'science']) {
    draw('volcanoes', level);
    for (const mode of EARTH_DIAGRAMS.volcanoes.modes) {
      press(mode.label);
      const script = all('details').find((node) => node.querySelector('summary').textContent === 'Read the animation as text');
      assert.ok(script.textContent.includes(mode.alt));
      for (const [, title, little, more] of mode.stages) {
        assert.ok(script.textContent.includes(title));
        assert.equal(script.textContent.includes(level === 'little' ? little : more), true, title);
      }
      assert.equal(one('.earth-diagram__screen svg').getAttribute('aria-label'), mode.alt);
    }
  }
});

test('leaving, hiding the tab, closing the window and calm motion all stop it', { skip }, () => {
  const ways = {
    'another page': () => parent.remove(),
    'closing the window': () => { dialog.open = false; },
    'another tab': () => { page.document.hidden = true; },
    'calm motion': () => { page.document.body.dataset.calm = 'true'; },
  };
  for (const [name, leave] of Object.entries(ways)) {
    page.document.hidden = false;
    page.document.body.removeAttribute('data-calm');
    dialog.append(parent);
    dialog.open = true;
    draw('cyclones');
    const slider = one('[aria-label="Animation progress"]');
    press('▶ Play');
    run(1);
    const at = slider.value;
    assert.ok(Number(at) > 0, name);
    leave();
    run(1);
    assert.equal(slider.value, at, name);
    assert.equal(frames.size, 0, `${name}: no frames are asked for`);
  }
});

test('with calm motion on, the pictures stay still and the steps still work', { skip }, () => {
  page.document.body.dataset.calm = 'true';
  for (const { id } of EARTH_TOPICS) {
    draw(id);
    const [mode] = EARTH_DIAGRAMS[id].modes;
    assert.equal(progress(), Math.round(stillAt(mode, 0) * 1000), `${id} opens on a clear moment`);
    press('Next step');
    assert.equal(step(), 2, id);
    press('↺ Replay');
    assert.equal(progress(), 0, id);
    assert.equal(frames.size, 0, `${id}: Replay does not move either`);
  }
  // The buttons that would start motion are hidden by the style sheet.
  const css = readFileSync(new URL('../src/ui/dynamic-earth.css', import.meta.url), 'utf8');
  assert.match(css, /\[data-calm="true"\] \.earth-diagram__play \{ display: none; \}/);
  assert.ok(button('▶ Play').classList.contains('earth-diagram__play') && button('Half speed').classList.contains('earth-diagram__play'));
  assert.doesNotMatch(css, /animation|transition|@keyframes/, 'and the style sheet moves nothing by itself');
});

test('a slow device slows the story down and skips nothing', { skip }, () => {
  draw('tornadoes');
  const [mode] = EARTH_DIAGRAMS.tornadoes.modes;
  const seen = [step()];
  press('▶ Play');
  for (let i = 0; frames.size && i < 5000; i += 1) {
    clock += 1500; // A frame only every second and a half.
    const now = [...frames.values()];
    frames.clear();
    for (const go of now) go(clock);
    if (seen.at(-1) !== step()) seen.push(step());
  }
  assert.deepEqual(seen, mode.stages.map((_, i) => i + 1));
});

// ---- Sums and places ---------------------------------------------------------------------------

test('each sum answers as its sliders move', { skip }, () => {
  for (const { id } of EARTH_TOPICS) {
    draw(id);
    const lab = EARTH_LABS[id];
    const box = one('.earth-lab');
    const values = Object.fromEntries(lab.inputs.map((input) => [input.id, input.value]));
    assert.equal(one('.earth-lab__headline').textContent, lab.result(values).headline, id);
    lab.inputs.forEach((input, i) => {
      values[input.id] = input.max;
      const slider = all('input', box)[i];
      slide(slider, input.max);
      assert.equal(one('.earth-lab__headline').textContent, lab.result(values).headline, `${id}/${input.id}`);
      assert.equal(all('output', box)[i].textContent, slider.getAttribute('aria-valuetext'), 'a screen reader hears what is shown');
    });
    assert.equal(all('.earth-lab__rows dd').length, lab.result(values).rows.length, id);
  }
  draw('earthquakes', 'little');
  assert.ok(one('.earth-lab').textContent.includes(EARTH_LABS.earthquakes.intro.little));
});

test('the map and its list pick the same place, and lead to the globe', { skip }, () => {
  draw('volcanoes');
  const ids = earthArticle('volcanoes').places;
  const pins = all('[data-pin]');
  assert.deepEqual(pins.map((pin) => pin.getAttribute('data-pin')), ids);
  const chosen = () => all('.earth-map__list button').findIndex((node) => node.getAttribute('aria-pressed') === 'true');
  assert.equal(chosen(), 0, 'one place is open from the start');
  all('.earth-map__list button')[2].click();
  assert.equal(chosen(), 2);
  assert.equal(one('.earth-map__card h5').textContent, getPoint('earth', ids[2]).title);

  // The sheet is drawn at half size here, so a tap has to be scaled.
  const sheet = one('.earth-map__sheet');
  const [, , width, height] = one('svg', sheet).getAttribute('viewBox').split(' ').map(Number);
  sheet.box = [10, 20, width / 2, height / 2];
  const pin = pins[4];
  page.fire(sheet, 'click', { clientX: 10 + Number(pin.getAttribute('cx')) / 2 + 3, clientY: 20 + Number(pin.getAttribute('cy')) / 2 - 3 });
  assert.equal(chosen(), 4, 'a tap close to a pin is enough');
  assert.deepEqual(pins.map((node) => node.getAttribute('data-on') === 'true'), ids.map((_, i) => i === 4));

  press('See it on the globe');
  assert.deepEqual(shown, [{ body: 'earth', chapter: 'today', point: ids[4] }]);
  draw('volcanoes', 'junior', { showPoint: null });
  assert.equal(button('See it on the globe'), undefined, 'there is no such button where there is no globe');
});

test('places can be filtered by theme, and lead to their articles', { skip }, () => {
  draw('');
  const names = () => all('.earth-map__list button').map((node) => node.textContent);
  const expected = (theme) => pointsFor('earth', { theme }).filter(themeOf).map(({ short }) => short);
  assert.deepEqual(names(), expected(''));
  assert.ok(names().length >= 12, `${names().length} places`);
  for (const { id, name } of EARTH_GROUPS) {
    press(name);
    assert.deepEqual(names(), expected(id), id);
    assert.equal(button(name).getAttribute('aria-pressed'), 'true');
  }
  press('Restless sky');
  opened = [];
  press('Tromsø');
  press('Read: Auroras and the magnetic shield');
  assert.deepEqual(opened, [[EARTH_SCIENCE, 'aurora']]);
});

test('each place gives the words for the reading age, and evidence only in Science', { skip }, () => {
  const point = getPoint('earth', 'krakatau');
  for (const [level, text] of [['little', point.summary], ['junior', point.detail], ['science', point.detail]]) {
    draw('volcanoes', level);
    press(point.short);
    const card = one('.earth-map__card').textContent;
    assert.ok(card.includes(text), level);
    assert.equal(card.includes(point.evidence), level === 'science', level);
    assert.match(card, /6\.1° south, 105\.4° east/);
  }
});

test('Listen reads the article in the words for that age', { skip }, () => {
  const asked = [];
  const voice = { button: (request) => { asked.push(request); return page.document.createElement('button'); } };
  for (const { id: level } of LEVELS) {
    draw('ice', level, { voice });
    const { key, getText } = asked.pop();
    assert.equal(key, `${EARTH_SCIENCE}/ice/${level}`);
    const text = getText();
    for (const paragraph of earthArticle('ice').text[readingTier(level)]) assert.ok(text.includes(paragraph), level);
    assert.ok(text.length <= 4000, level);
  }
  assert.equal(new Set(EARTH_ARTICLES.flatMap(({ text }) => Object.values(text).map((parts) => parts.join(' ')))).size, EARTH_TOPICS.length * 3);
});
