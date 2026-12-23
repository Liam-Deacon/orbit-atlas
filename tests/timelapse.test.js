// The time-lapse journeys: their facts, their clock and their controls.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { kit } from '../src/art/kit.js';
import { LAPSE_SCENES } from '../src/art/timelapse-scenes.js';
import { getEntry, parseRoute, routeToHash } from '../src/data/catalog.js';
import { EARTH_STAGES, getEarthStage } from '../src/data/encyclopedia/earth.js';
import { getCreature } from '../src/data/encyclopedia/creatures.js';
import { MOON_MODELS } from '../src/data/encyclopedia/science-labs.js';
import { MISSION_PHOTOS } from '../src/data/mission-photos.js';
import { EVIDENCE, STORIES } from '../src/data/stories.js';
import { TIME_LAPSES, getTimelapse, stepForChapter, timelapseAbout } from '../src/data/timelapse.js';
import {
  HOLD, STAGE_SECONDS, ageLabel, crossesJump, lastMoment, momentAge, needsCut, roughAge, segmentAt, stepFrom, transitionLabel, trueScale,
} from '../src/lib/timelapse.js';
import { createPlayer } from '../src/lib/timelapse-player.js';
import { cascade, parseRules } from './helpers/css.js';
import { PageNode } from './support/page.js';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const [solar, earth, moon] = ['solar-system', 'earth', 'moon'].map(getTimelapse);
const stage = (lapse, id) => lapse.stages.find((item) => item.id === id);

// ---- Facts ---------------------------------------------------------------------

test('three journeys, each complete at every reading level', () => {
  assert.deepEqual(TIME_LAPSES.map((lapse) => lapse.id), ['solar-system', 'earth', 'moon']);
  for (const lapse of TIME_LAPSES) {
    assert.ok(getEntry(lapse.about), lapse.id);
    assert.equal(timelapseAbout(lapse.about), lapse);
    assert.equal(new Set(lapse.stages.map((item) => item.id)).size, lapse.stages.length);
    lapse.stages.forEach((item, i) => {
      const name = `${lapse.id}/${item.id}`;
      for (const key of ['title', 'when', 'little', 'junior', 'teen', 'basis']) assert.ok(item[key]?.length > 3, `${name} ${key}`);
      assert.ok(EVIDENCE[item.evidence.level] && item.evidence.text, name);
      assert.ok(item.scenes.length > 0 && item.sources.length > 0, name);
      assert.ok(item.ma === null || item.ma >= 0, name);
      assert.equal(item.enter.kind === 'start', i === 0, name);
      if (i > 0) assert.ok(['blend', 'jump', 'cut'].includes(item.enter.kind) && item.enter.note, name);
      for (const id of item.animals ?? []) assert.ok(getCreature(id), `${name} ${id}`);
      if (item.photo) assert.ok(MISSION_PHOTOS[item.photo], name);
    });
  }
});

test('words for the youngest readers stay short', () => {
  for (const lapse of TIME_LAPSES) {
    for (const item of lapse.stages) {
      for (const sentence of item.little.split(/[.!?]\s/)) assert.ok(sentence.split(/\s+/).length <= 20, `${lapse.id}/${item.id}: ${sentence}`);
    }
  }
});

test('stages run forward in time and end today', () => {
  for (const lapse of TIME_LAPSES) {
    const dated = lapse.stages.filter((item) => item.ma !== null).map((item) => item.ma);
    dated.forEach((ma, i) => assert.ok(i === 0 || ma <= dated[i - 1], `${lapse.id} ${ma}`));
    assert.equal(dated.at(-1), 0);
  }
});

test('Earth follows every Earth History chapter in order, with its own animals', () => {
  assert.deepEqual([...new Set(earth.stages.map((item) => item.chapter))], EARTH_STAGES.map((item) => item.id));
  for (const item of earth.stages) {
    const source = getEarthStage(item.chapter);
    for (const id of item.animals) assert.ok(source.animals.includes(id), `${item.id}: ${id}`);
  }
  assert.equal(earth.stages[stepForChapter('cretaceous')].id, 'cretaceous');
  assert.equal(stepForChapter('nowhere'), 0);
});

test('invented land and published maps are never confused', () => {
  for (const item of earth.stages) {
    if (item.map) assert.match(item.basis, new RegExp(`PALEOMAP reconstruction for ${item.map} million`), item.id);
    else if (item.map === undefined && !['formation', 'today'].includes(item.id)) assert.match(item.basis, /invented/, item.id);
  }
  assert.equal(stage(earth, 'permian').enter.kind, 'jump');
});

test('uncertain science is labelled as uncertain', () => {
  const shift = stage(solar, 'shift');
  assert.equal(shift.evidence.level, 'open');
  assert.equal(shift.ma, null);
  assert.equal(shift.variants.length, 3);
  const impact = stage(moon, 'impact');
  assert.deepEqual(impact.variants.map((item) => item.id), MOON_MODELS.map((item) => item.id));
  assert.match(impact.title, /leading idea/i);
  assert.match(impact.basis, /Nobody saw this happen/);
  for (const id of ['debris', 'gathering', 'magma']) assert.equal(stage(moon, id).ma, null, id);
  assert.match(stage(moon, 'tides').junior, /not always at the same speed/);
  assert.match(stage(moon, 'today').teen, /a snapshot, not a constant/);
  assert.equal(stage(earth, 'snowball').variants.length, 2);
  for (const lapse of TIME_LAPSES) for (const item of lapse.stages) for (const idea of item.variants ?? []) assert.ok(idea.name && idea.status && idea.simple && idea.detail, idea.id);
});

test('the requested NASA and USGS pages are linked from the stages', () => {
  const urls = new Set(TIME_LAPSES.flatMap((lapse) => lapse.stages.flatMap((item) => item.sources.map((source) => source.url))));
  for (const url of [
    'https://science.nasa.gov/astrobiology/learning-resources/alp/how-did-our-solar-system-form/',
    'https://science.nasa.gov/moon/formation/',
    'https://science.nasa.gov/moon/facts/',
    'https://science.nasa.gov/moon/lunar-craters/',
    'https://science.nasa.gov/astrobiology/learning-resources/alp/earth-right-after-it-formed/',
    'https://pubs.usgs.gov/gip/dynamic/historical.html',
  ]) assert.ok(urls.has(url), url);
  for (const url of urls) assert.equal(new URL(url).protocol, 'https:');
  for (const lapse of TIME_LAPSES) for (const item of lapse.stages) for (const source of item.sources) assert.ok(source.title, `${lapse.id}/${item.id}`);
});

test('every stage has a picture for the 2D view', async () => {
  const [{ EARTH_SCENES }, { STORY_SCENES }] = await Promise.all([import('../src/art/earth-scenes.js'), import('../src/art/story-scenes.js')]);
  const tables = { earth: EARTH_SCENES, story: STORY_SCENES, lapse: LAPSE_SCENES };
  const used = new Set();
  for (const lapse of TIME_LAPSES) {
    for (const item of lapse.stages) {
      for (const { art, id, alt } of item.scenes) {
        const k = kit(`test-${id}`);
        const picture = k.wrap(tables[art][id](k), { alt });
        assert.doesNotMatch(picture, /NaN|undefined|Infinity/, id);
        assert.ok(alt, id);
        if (art === 'lapse') used.add(id);
      }
    }
  }
  assert.deepEqual([...used].sort(), Object.keys(LAPSE_SCENES).sort());
});

// ---- Addresses -------------------------------------------------------------------

test('time-lapse addresses round trip and never point past the end', () => {
  for (const lapse of TIME_LAPSES) {
    lapse.stages.forEach((_, step) => {
      const route = { mode: 'timelapse', id: lapse.id, step };
      assert.deepEqual(parseRoute(routeToHash(route)), route);
    });
  }
  assert.deepEqual(parseRoute('#time-lapse/moon'), { mode: 'timelapse', id: 'moon', step: 0 });
  assert.equal(parseRoute('#time-lapse/moon/99').step, lastMoment(moon));
  assert.equal(parseRoute('#time-lapse/moon/-4').step, 0);
  assert.deepEqual(parseRoute('#time-lapse/pluto/2'), { mode: 'hero' });
  // The older story tours keep their own addresses.
  for (const story of STORIES) assert.deepEqual(parseRoute(`#story/${story.id}/2`), { mode: 'story', id: story.id, step: 1 });
});

// ---- Clock -----------------------------------------------------------------------

test('a moment rests on its marker, then blends or jumps', () => {
  const rest = segmentAt(solar, 1 + HOLD * 0.9);
  assert.deepEqual([rest.kind, rest.from, rest.to, rest.mix, rest.veil], ['still', 1, 1, 0, 0]);
  const blended = segmentAt(solar, 1 + HOLD + (1 - HOLD) / 2);
  assert.deepEqual([blended.kind, blended.from, blended.to, blended.veil], ['blend', 1, 2, 0]);
  assert.ok(Math.abs(blended.mix - 0.5) < 1e-9);

  const at = solar.stages.findIndex((item) => item.enter.kind === 'jump');
  let darkest = 0;
  for (let t = 0; t <= 1; t += 0.01) {
    const s = segmentAt(solar, at - 1 + t);
    darkest = Math.max(darkest, s.veil);
    // Two eras are never mixed across a jump.
    assert.equal(s.from, s.to);
    if (s.kind === 'jump' && s.active !== at) assert.equal(s.mix, 0);
  }
  assert.equal(darkest, 1);
  assert.equal(segmentAt(solar, Number.NaN).moment, 0);
  assert.equal(segmentAt(solar, 99).active, lastMoment(solar));
});

test('the picture never leaps except behind a dark veil', () => {
  for (const lapse of TIME_LAPSES) {
    let before = segmentAt(lapse, 0);
    for (let m = 0.002; m <= lastMoment(lapse); m += 0.002) {
      const now = segmentAt(lapse, m);
      const place = (s) => (s.arriving ? s.to : s.from + s.mix);
      if (Math.abs(place(now) - place(before)) > 0.02) assert.ok(before.veil > 0.98 && now.veil > 0.98, `${lapse.id} at ${m.toFixed(3)}`);
      before = now;
    }
  }
});

test('dates between stages are rounded, and missing where nobody knows', () => {
  assert.equal(roughAge(4537), 4500);
  assert.equal(roughAge(257), 260);
  assert.equal(roughAge(0.0234), 0.02);
  assert.equal(ageLabel(earth, segmentAt(earth, 0)), earth.stages[0].when);
  assert.match(ageLabel(earth, segmentAt(earth, 0.67)), /^Roughly 4\.5 billion years ago$/);
  const shift = solar.stages.findIndex((item) => item.id === 'shift');
  assert.equal(momentAge(solar, segmentAt(solar, shift - 0.3)), null);
  assert.match(ageLabel(solar, segmentAt(solar, shift - 0.3)), /uncertain/);
  assert.match(transitionLabel(solar, segmentAt(solar, 0)), /not to scale/);
  assert.match(transitionLabel(solar, segmentAt(solar, 0.7)), /^Drawn in between/);
  const magma = moon.stages.findIndex((item) => item.id === 'magma');
  assert.match(transitionLabel(moon, segmentAt(moon, magma - 0.3)), /^New view/);
  assert.equal(trueScale(earth, 4540), 0);
  assert.equal(trueScale(earth, 0), 1);
  assert.ok(trueScale(earth, 66) > 0.98);
  assert.equal(trueScale(earth, null), null);
});

test('previous and next land on markers', () => {
  assert.equal(stepFrom(earth, 3, 1), 4);
  assert.equal(stepFrom(earth, 3, -1), 2);
  assert.equal(stepFrom(earth, 3.2, -1), 2);
  assert.equal(stepFrom(earth, 3.7, -1), 3);
  assert.equal(stepFrom(earth, 3.95, 1), 5);
  assert.equal(stepFrom(earth, 0, -1), 0);
  assert.equal(stepFrom(earth, lastMoment(earth), 1), lastMoment(earth));
  assert.ok(needsCut(earth, 2, 9));
  assert.ok(crossesJump(earth, 1, 2));
  assert.equal(needsCut(earth, 0, 1), false);
});

// ---- Player ----------------------------------------------------------------------

const run = (player, seconds, fps = 60) => { for (let i = 0; i < seconds * fps; i += 1) player.advance(1 / fps); };

test('playing walks through every stage and stops at today', () => {
  const player = createPlayer();
  player.load(solar, 0, { autoplay: true });
  run(player, STAGE_SECONDS + 0.1);
  assert.equal(player.segment.active, 1);
  run(player, STAGE_SECONDS * solar.stages.length);
  assert.ok(player.ended);
  assert.equal(player.segment.active, lastMoment(solar));
  player.toggle();
  assert.equal(player.playing, false);
  player.toggle();
  run(player, 1);
  assert.ok(player.playing && player.segment.active === 0, 'Play starts again from the beginning');
});

test('neighbors glide, long hops dim, and pausing holds still', () => {
  const player = createPlayer();
  player.load(earth, 0);
  player.step(1);
  player.advance(0.5);
  assert.equal(player.dim, 0);
  assert.ok(player.segment.moment > 0 && player.segment.moment < 1);
  run(player, 2);
  assert.equal(player.segment.moment, 1);
  run(player, 5);
  assert.equal(player.segment.moment, 1);

  player.seek(12);
  let darkest = 0;
  for (let i = 0; i < 90; i += 1) {
    player.advance(1 / 60);
    darkest = Math.max(darkest, player.dim);
    assert.ok([1, 12].includes(player.segment.moment));
  }
  assert.equal(darkest, 1);
  assert.deepEqual([player.segment.moment, player.dim], [12, 0]);
});

test('letting go of the slider settles on a close marker and nowhere else', () => {
  const player = createPlayer();
  player.load(earth, 0, { autoplay: true });
  player.scrub(4.06);
  run(player, 3);
  assert.equal(player.segment.moment, 4.06, 'the clock waits while the slider is held');
  player.pause();
  player.release();
  run(player, 2);
  assert.equal(player.segment.moment, 4);
  player.scrub(4.5);
  player.release();
  run(player, 2);
  assert.equal(player.segment.moment, 4.5);
});

test('calm motion shows whole stages, without gliding, dimming or scene motion', () => {
  const player = createPlayer();
  player.setCalm(true);
  player.load(earth, 2);
  assert.deepEqual([player.playing, player.moving], [false, false]);
  player.step(1);
  assert.equal(player.segment.moment, 3);
  player.scrub(6.4);
  assert.equal(player.segment.moment, 6);
  player.release();
  player.toggle();
  for (let i = 0; i < 60 * STAGE_SECONDS * 2.5; i += 1) {
    player.advance(1 / 60);
    assert.ok(Number.isInteger(player.segment.moment) && player.dim === 0 && player.segment.veil === 0 && !player.moving);
  }
  assert.equal(player.segment.moment, 8);

  const switched = createPlayer();
  switched.load(earth, 0, { autoplay: true });
  run(switched, STAGE_SECONDS * 0.9);
  switched.setCalm(true);
  assert.ok(Number.isInteger(switched.segment.moment));
  assert.equal(switched.playing, false);
});

// ---- Controls, with a stand-in for the page ------------------------------------------

async function openPage({ calm = false } = {}) {
  globalThis.document = { createElement: (tag) => new PageNode(tag), querySelector: () => null };
  const { createTimelapse } = await import('../src/ui/timelapse.js');
  const log = { moments: [], stages: [], opened: [] };
  const settings = { calm, paused: false, level: 'junior' };
  const page = { controls: null, stage: new PageNode('main'), panel: new PageNode('aside') };
  const plain = (tag) => () => new PageNode(tag);
  const lapses = createTimelapse({
    mount: (node) => { page.controls = node; },
    stage: page.stage,
    panel: page.panel,
    view: () => ({ setMoment: (moment) => log.moments.push(moment) }),
    isCalm: () => settings.calm,
    level: () => settings.level,
    isPaused: () => settings.paused,
    setPaused: (paused) => { settings.paused = paused; },
    open: () => {},
    leave: () => {},
    onStage: (step) => log.stages.push(step),
    openArticle: (...route) => log.opened.push(route),
    parts: { panelHead: ({ kicker, title }) => { const node = new PageNode('div'); node.textContent = `${kicker} ${title}`; return node; }, sourceList: plain('ul'), listenButton: plain('button'), missionFigure: plain('figure') },
  });
  const label = (text) => page.controls.querySelector(`[aria-label="${text}"]`);
  let now = 1000;
  const wait = (seconds) => { for (let i = 0; i < seconds * 30; i += 1) lapses.tick(now += 1000 / 30); };
  return { lapses, log, settings, page, label, wait, slider: page.controls.querySelector('input') };
}

test('the controls drive the view, name every stage and link the sources', async () => {
  const { lapses, log, settings, page, label, wait, slider } = await openPage();
  assert.equal(page.controls.hidden, true);
  assert.deepEqual(lapses.sync({ mode: 'timelapse', id: 'earth', step: 0 }), { mode: 'timelapse', id: 'earth', step: 0 });
  assert.equal(page.controls.hidden, false);
  assert.deepEqual([log.moments.at(-1).stage, log.moments.at(-1).choices], ['lapseEarth', { 4: 'full' }]);
  assert.equal(slider.max, String(lastMoment(earth)));
  assert.match(slider.attributes['aria-valuetext'], /^Stage 1 of 16: .*billion years ago/);
  assert.ok(page.controls.querySelectorAll('a').some((link) => link.attributes.href.includes('earth-right-after-it-formed')));
  assert.equal(page.controls.querySelectorAll('option').length, earth.stages.length);

  wait(STAGE_SECONDS + 1);
  assert.deepEqual(log.stages, [1]);
  label('Next stage').fire('click');
  wait(2);
  assert.equal(log.stages.at(-1), 2);
  label('Pause').fire('click');
  assert.equal(settings.paused, true, 'one press stops all motion');
  const held = log.moments.length;
  wait(3);
  assert.equal(log.moments.length, held);

  slider.fire('keydown', { key: 'End' });
  wait(2);
  assert.equal(log.stages.at(-1), lastMoment(earth));
  assert.match(slider.attributes['aria-valuetext'], /^Stage 16 of 16/);
  slider.fire('keydown', { key: 'ArrowLeft' });
  assert.ok(log.moments.at(-1).segment.moment < lastMoment(earth), 'a small step is not pulled back to the marker');
});

test('reading the card stops the clock but not the scene', async () => {
  const { lapses, log, settings, page, label, wait } = await openPage();
  lapses.sync({ mode: 'timelapse', id: 'moon', step: 1 });
  const card = new PageNode('div');
  card.append(...lapses.card());
  assert.match(card.textContent, /Moon, stage 2 of 10/);
  assert.match(card.textContent, /Nobody saw this happen/);
  const ideas = card.querySelectorAll('[data-idea]');
  assert.equal(ideas.length, 5);
  ideas[2].fire('click');
  assert.equal(log.moments.at(-1).choices[1], MOON_MODELS[2].id);
  assert.equal(ideas[2].attributes['aria-pressed'], 'true');
  assert.ok(card.textContent.includes(MOON_MODELS[2].challenge));

  page.panel.fire('pointerdown');
  assert.ok(label('Play'));
  assert.equal(settings.paused, false);
  wait(STAGE_SECONDS * 2);
  assert.deepEqual(log.stages, []);
  assert.match(lapses.words(), /giant impact/i);

  card.querySelector('[data-key="article"]').fire('click');
  assert.deepEqual(log.opened, [['science', 'moon-formation']]);
});

test('an open point holds the scene, and letting go never restarts the clock', async () => {
  const { lapses, log, settings, label, wait } = await openPage();
  assert.equal(lapses.active, false);
  lapses.sync({ mode: 'timelapse', id: 'earth', step: 14 });
  assert.deepEqual([lapses.active, lapses.still], [true, false]);
  wait(STAGE_SECONDS * 0.8); // Part way through the blend, with the next stage's words on show.
  assert.deepEqual(log.stages, [15]);
  assert.ok(!Number.isInteger(log.moments.at(-1).segment.moment));

  lapses.hold(true);
  assert.deepEqual([lapses.still, settings.paused], [true, true]);
  wait(STAGE_SECONDS);
  assert.equal(log.moments.at(-1).segment.moment, 15, 'the picture settles on the stage the words describe');
  assert.equal(settings.paused, true, 'and the clock does not undo the hold');

  lapses.hold(false);
  assert.equal(settings.paused, false);
  assert.ok(label('Play again') ?? label('Play'));
  label('Previous stage').fire('click');
  wait(2);
  wait(STAGE_SECONDS * 2);
  assert.deepEqual(log.stages, [15, 14], 'the clock waits for Play');
});

test('in calm motion an open point still stops the clock', async () => {
  const { lapses, log, label, wait } = await openPage({ calm: true });
  lapses.sync({ mode: 'timelapse', id: 'earth', step: 14 });
  assert.equal(lapses.still, true);
  label('Play').fire('click');
  assert.equal(lapses.still, false, 'the clock is running, though the scene is still');
  lapses.hold(true);
  wait(STAGE_SECONDS * 2);
  assert.deepEqual([lapses.still, log.stages], [true, []]);
});

test('a phone on its side drops the stage list, but never the slider', async () => {
  const css = await read('src/ui/timelapse.css');
  const landscape = css.slice(css.indexOf('@media (max-height: 540px) and (orientation: landscape)'));
  assert.match(landscape, /\.lapse__jump \{ display: none; \}/);
  const hidden = [...css.matchAll(/([^{}]+)\{[^{}]*display: none/g)].map(([, selector]) => selector);
  assert.ok(hidden.length > 3);
  for (const selector of hidden) assert.doesNotMatch(selector, /lapse__(?:slider|track|bar|step|play)\b/);
  assert.match(await read('src/ui/timelapse.js'), /type: 'range'.*'aria-label': 'Timeline/);
});

test('phones keep the zoom buttons while the words are open, without giving up a row for them', async () => {
  const rules = parseRules((await Promise.all(['src/styles.css', 'src/ui/timelapse.css'].map(read))).join('\n'));
  const view = ['.cluster--view', '[data-mode="timelapse"][data-panel="open"] .cluster--view'];
  const button = ['.cluster .round', '[data-mode="timelapse"] .cluster--view .round'];
  for (const [width, height] of [[320, 568], [375, 667], [430, 932], [568, 320], [667, 375], [932, 430]]) {
    const screen = { width, height };
    const cluster = cascade(rules, screen, view);
    const where = `${width} × ${height}`;
    assert.notEqual(cluster.display, 'none', where);
    assert.deepEqual([cluster.position, cluster['grid-area'], cluster.bottom], ['absolute', 'auto', 'calc(100% + 2px)'], where);
    assert.deepEqual([cascade(rules, screen, button).width, cascade(rules, screen, button).height], ['44px', '44px'], where);
  }
  // Where there is room they stay in their usual row.
  for (const [width, height] of [[834, 1194], [1024, 768], [1440, 900]]) assert.equal(cascade(rules, { width, height }, view).position, undefined);
});

test('every card can be drawn at every reading level', async () => {
  const { lapses, settings, wait } = await openPage({ calm: true });
  for (const lapse of TIME_LAPSES) {
    lapse.stages.forEach((item, step) => {
      lapses.sync({ mode: 'timelapse', id: lapse.id, step });
      wait(0.1);
      for (const level of ['little', 'junior', 'teen', 'science']) {
        settings.level = level;
        const card = new PageNode('div');
        card.append(...lapses.card());
        assert.ok(card.textContent.includes(item.title), `${lapse.id}/${item.id}`);
        assert.doesNotMatch(card.textContent, /undefined|\[object/, `${lapse.id}/${item.id} ${level}`);
      }
    });
  }
});

test('leaving puts the scene back the way it was', async () => {
  const { lapses, settings, page } = await openPage();
  settings.paused = true;
  lapses.sync({ mode: 'timelapse', id: 'solar-system', step: 0 });
  assert.equal(settings.paused, false);
  const route = { mode: 'place', id: 'sun' };
  assert.equal(lapses.sync(route), route);
  assert.equal(settings.paused, true);
  assert.equal(page.controls.hidden, true);
});

test('calm motion opens on a still picture and keeps it still', async () => {
  const { lapses, log, settings, label, wait } = await openPage({ calm: true });
  lapses.sync({ mode: 'timelapse', id: 'solar-system', step: 0 });
  assert.equal(settings.paused, true);
  wait(STAGE_SECONDS * 2);
  assert.deepEqual(log.stages, []);
  label('Next stage').fire('click');
  assert.deepEqual(log.stages, [1]);
  label('Play').fire('click');
  wait(STAGE_SECONDS * 1.5);
  assert.deepEqual(log.stages, [1, 2]);
  assert.equal(settings.paused, true);
  assert.ok(log.moments.every(({ segment }) => Number.isInteger(segment.moment)));
});

// ---- Ways in ------------------------------------------------------------------------

test('time-lapses can be reached from the start, the menu, places, search and Earth History', async () => {
  const [html, main, shell, library, engine] = await Promise.all(['index.html', 'src/main.js', 'src/ui/atlas-shell.js', 'src/ui/encyclopedia-compact.js', 'src/scene/engine.js'].map(read));
  for (const id of ['hero-lapse', 'atlas-timelapse']) assert.ok(html.includes(`id="${id}"`), id);
  assert.match(shell, /'atlas-timelapse': timelapse/);
  assert.match(main, /on\('hero-lapse'/);
  assert.match(main, /timelapseAbout\(entry\.id\)/);
  assert.match(main, /searchExtras: \[\.\.\.LAPSE_FINDER/);
  assert.match(library, /visitLapse\(e\.id\)/);
  assert.match(engine, /\.\.\.TIMELAPSE_BUILDERS/);
  // The original story tours are still there.
  assert.deepEqual(STORIES.map((story) => story.stage).sort(), ['moonStory', 'sunStory']);
});
