// Draws every Dynamic Earth diagram at many moments. No browser, so this checks the
// drawings themselves and not how a real page lays them out.
//
// To look at them: ORBIT_SAVE_DIAGRAMS=<folder> node --test tests/dynamic-earth-diagrams.test.js

import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { EARTH_DIAGRAMS, drawing, lengthOf, mapPoint, stageAt, stillAt } from '../src/art/earth-diagrams.js';
import { depthAt, frontAt } from '../src/art/earth-diagrams-ground.js';
import { EARTH_TOPICS } from '../src/data/earth-science/manifest.js';
import { longWaveSpeed } from '../src/lib/earth-physics.js';
import { brightness, changed, paint, png, readSvg, walk, wordBox } from './helpers/draw-svg.js';

const modes = Object.entries(EARTH_DIAGRAMS).flatMap(([topic, { modes: list }]) => list.map((mode) => ({ name: `${topic}/${mode.id}`, topic, mode })));
const moments = (count) => Array.from({ length: count + 1 }, (_, i) => i / count);

test('every subject has a diagram, with a title, a caution and its own modes', () => {
  assert.deepEqual(Object.keys(EARTH_DIAGRAMS).sort(), EARTH_TOPICS.map(({ id }) => id).sort());
  for (const [topic, { title, note, modes: list }] of Object.entries(EARTH_DIAGRAMS)) {
    assert.ok(title.length > 10 && note.length > 30, topic);
    assert.ok(list.length >= 2, `${topic} has something to choose`);
    assert.equal(new Set(list.map(({ id }) => id)).size, list.length, topic);
  }
});

test('every mode is described in words, for people who cannot see it or want no motion', () => {
  for (const { name, mode } of modes) {
    assert.ok(mode.alt.length > 80, `${name} alt`);
    assert.ok(mode.stages.length >= 3, name);
    assert.equal(mode.stages[0][0], 0, `${name} starts at the beginning`);
    mode.stages.forEach(([start, title, little, more], i) => {
      assert.ok(i === 0 || start > mode.stages[i - 1][0], `${name} is in order`);
      assert.ok(start < 0.95 && title && little.length > 10 && more.length > 20, `${name}: ${title}`);
      assert.ok(little.length < 110, `${name}: "${little}" is long for a small child`);
      assert.equal(stageAt(mode, stillAt(mode, i)), i, `${name}: the still for step ${i + 1} belongs to it`);
    });
    assert.ok(lengthOf(mode) >= 15 && lengthOf(mode) <= 40, `${name} lasts ${lengthOf(mode)} s`);
  }
});

test('every frame is sound SVG with real numbers and its own ids', () => {
  for (const { name, mode } of modes) {
    const picture = drawing(mode, `check-${name.replace('/', '-')}`);
    for (const t of moments(60)) {
      const source = picture.svg(t);
      assert.doesNotMatch(source, /NaN|undefined|Infinity|null|\[object/, `${name} at ${t}`);
      const svg = readSvg(source);
      const ids = new Set();
      walk(svg, ({ attrs }) => { if (attrs.id) { assert.ok(!ids.has(attrs.id), attrs.id); ids.add(attrs.id); } });
      for (const [, id] of source.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.has(id), `${name}: ${id}`);
      walk(svg, ({ name: tag, attrs }) => {
        for (const key of ['r', 'rx', 'ry', 'width', 'height']) if (key in attrs) assert.ok(Number(attrs[key]) >= 0, `${name} at ${t}: ${tag} ${key}=${attrs[key]}`);
        if ('opacity' in attrs) assert.ok(Number(attrs.opacity) >= 0 && Number(attrs.opacity) <= 1, `${name} at ${t}: opacity ${attrs.opacity}`);
      });
      assert.ok(source.length < 60000, `${name} at ${t} is ${source.length} characters`);
    }
    // The same moment always gives the same picture, so dragging and stepping are honest.
    assert.equal(picture.frame(0.4), picture.frame(0.4), name);
    assert.equal(picture.frame(-1), picture.frame(0), name);
    assert.equal(picture.frame(2), picture.frame(1), name);
  }
});

test('labels stay inside the picture and do not cover each other', () => {
  const problems = [];
  for (const { name, mode } of modes) {
    const picture = drawing(mode, 'labels');
    mode.stages.forEach((_, i) => {
      const boxes = [];
      walk(readSvg(picture.svg(stillAt(mode, i))), (node, parents) => {
        if (node.name !== 'text' || node.text.length < 3 || Number(node.attrs.opacity ?? 1) < 0.35 || parents.some(({ attrs }) => attrs.transform)) return;
        boxes.push({ ...wordBox(node), words: node.text });
      });
      for (const box of boxes) if (box.left < 2 || box.right > 798 || box.top < 0 || box.bottom > 450) problems.push(`${name} step ${i + 1}: "${box.words}" runs off the edge`);
      boxes.forEach((a, j) => boxes.slice(j + 1).forEach((b) => {
        if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) problems.push(`${name} step ${i + 1}: "${a.words}" covers "${b.words}"`);
      }));
    });
  }
  assert.deepEqual(problems, []);
});

test('each step looks different, and nothing flashes on the way', { timeout: 240000 }, async () => {
  const folder = process.env.ORBIT_SAVE_DIAGRAMS;
  if (folder) await mkdir(folder, { recursive: true });
  const problems = [];
  for (const { name, mode } of modes) {
    const picture = drawing(mode, 'paint');
    const look = (t, scale = 0.12) => paint(readSvg(picture.svg(t)), scale);
    const stills = mode.stages.map((_, i) => look(stillAt(mode, i)));
    for (let i = 1; i < stills.length; i += 1) if (changed(stills[i - 1], stills[i]) < 0.01) problems.push(`${name}: step ${i + 1} looks the same as the step before`);

    // Two looks a second at normal speed. A flash is a large, sudden change of brightness.
    const steps = Math.round(lengthOf(mode) * 2);
    const light = moments(steps).map((t) => brightness(look(t)));
    for (let i = 1; i < light.length; i += 1) if (Math.abs(light[i] - light[i - 1]) > 0.04) problems.push(`${name} jumps in brightness at ${(i / 2).toFixed(1)} s`);

    if (folder) await writeFile(path.join(folder, `${name.replace('/', '-')}.png`), png(mode.stages.map((_, i) => look(stillAt(mode, i), 0.6))));
  }
  assert.deepEqual(problems, []);
});

test('the test painter paints what it is told', () => {
  const svg = readSvg('<svg viewBox="0 0 40 20"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000000"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs><rect x="0" y="0" width="40" height="20" fill="url(#g)"/><g transform="translate(10 0)" opacity="0.5"><circle cx="0" cy="10" r="4" fill="#ff0000"/></g></svg>');
  const frame = paint(svg, 1);
  const at = (x, y) => [...frame.data.slice((y * 40 + x) * 3, (y * 40 + x) * 3 + 3)].map(Math.round);
  assert.ok(at(1, 1)[0] < 12 && at(38, 1)[0] > 240, 'the gradient runs from left to right');
  const [red, green] = at(10, 10);
  assert.ok(Math.abs(red - (66 + 255) / 2) < 5 && Math.abs(green - 33) < 5, 'the circle is moved and half see-through');
  const file = png([frame, frame]);
  assert.equal(file.toString('latin1', 1, 4), 'PNG');
  assert.equal(file.readUInt32BE(16), 80, 'two frames side by side');
  assert.throws(() => readSvg('<svg viewBox="0 0 1 1"><g></svg>'), /closes/);
  assert.throws(() => readSvg('<svg viewBox="0 0 1 1"><g a=1></g></svg>'));
});

test('the lightning stroke brightens once and then only fades', () => {
  const strike = EARTH_DIAGRAMS.lightning.modes.find(({ id }) => id === 'strike');
  const picture = drawing(strike, 'strike');
  const seen = moments(400).map((t) => Number(/stroke="#fffbe6"[^>]*opacity="([\d.]+)"/.exec(picture.frame(t))?.[1] ?? 0));
  const top = seen.indexOf(Math.max(...seen));
  for (let i = 1; i < seen.length; i += 1) assert.ok(i <= top ? seen[i] >= seen[i - 1] : seen[i] <= seen[i - 1], `moment ${i}`);
  const start = seen.findIndex((value) => value > 0);
  assert.ok(((top - start) / 400) * lengthOf(strike) > 1.5, 'it takes more than a second and a half to brighten');
});

test('the tsunami travels at the speed its depth allows', () => {
  assert.ok(Math.abs(depthAt(300) - 4000) < 1);
  const gap = (t) => frontAt(t + 0.01) - frontAt(t);
  const deep = gap(0.2);
  const late = moments(100).filter((t) => t > 0.12 && depthAt(frontAt(t)) > 0 && depthAt(frontAt(t)) < 400).map(gap);
  assert.ok(late.length > 3 && late.every((step) => step < deep * 0.45), 'the front slows in shallow water');
  const words = drawing(EARTH_DIAGRAMS.tsunamis.modes[0], 'speed').frame(0.2);
  assert.match(words, new RegExp(`>${Math.round((longWaveSpeed(4000) * 3.6) / 10) * 10} km/h<`));
});

// ---- Things that must move the right way -----------------------------------------------------------

/** Every shape of one kind in one frame, as [attributes, words]. */
function shapes(topic, id, t, name, wanted = {}) {
  const found = [];
  const mode = EARTH_DIAGRAMS[topic].modes.find((item) => item.id === id);
  walk(readSvg(drawing(mode, 'ways').svg(t)), (node) => {
    if (node.name === name && Object.entries(wanted).every(([key, value]) => node.attrs[key] === value)) found.push([node.attrs, node.text]);
  });
  return found;
}
const spots = (list) => list.map(([{ cx, cy }]) => [Number(cx), Number(cy)]);
const pathPoints = ([{ d }]) => [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)]);
/** Straight arrows of one colour, as [from, tip]. The shaft and the head are drawn next to each other. */
const arrowsOf = (topic, id, t, color) => {
  const shafts = shapes(topic, id, t, 'path', { stroke: color }).map(pathPoints).filter((points) => points.length === 2);
  const heads = shapes(topic, id, t, 'path', { fill: color }).map(pathPoints);
  return shafts.map(([from], i) => [from, heads[i][0]]);
};

test('water under a wave crest moves the way the wave travels', () => {
  const crest = (t) => { const [top] = shapes('tsunamis', 'compare', t, 'path').map(pathPoints).filter((points) => points.length > 60); return top.filter(([x]) => x > 100 && x < 192).reduce((best, point) => (point[1] < best[1] ? point : best))[0]; };
  const dot = (t) => spots(shapes('tsunamis', 'compare', t, 'circle', { fill: '#ffe08a' }))[0];
  // One whole wave passes in 1/9 of the time. Look at the moment the first dot is highest.
  const times = moments(400).map((i) => 0.2 + i / 9);
  const top = times.reduce((best, t) => (dot(t)[1] < dot(best)[1] ? t : best));
  assert.ok(dot(top + 0.004)[0] > dot(top - 0.004)[0], 'forward under the crest');
  const moves = moments(20).map((i) => crest(0.3 + i / 9 + 0.002) - crest(0.3 + i / 9)).filter((step) => Math.abs(step) < 20);
  assert.ok(moves.reduce((sum, step) => sum + step, 0) > 0, 'and the wave goes to the right');
});

test('the winds of a landspout blow the way its swirl turns', () => {
  const t = 0.5;
  const winds = ['#ffe08a', '#9fe0ff'].flatMap((color) => arrowsOf('tornadoes', 'landspout', t, color)).sort(([a], [b]) => a[1] - b[1]);
  assert.equal(winds.length, 2);
  const [far, near] = winds.map(([from, tip]) => Math.sign(tip[0] - from[0]));
  assert.equal(far, -near, 'opposite winds');
  const [now, next] = [t, t + 0.001].map((at) => spots(shapes('tornadoes', 'landspout', at, 'circle', { fill: '#fff6dd' })));
  const middle = (Math.min(...now.map(([, y]) => y)) + Math.max(...now.map(([, y]) => y))) / 2;
  now.forEach(([x, y], i) => { if (Math.abs(y - middle) > 8) assert.equal(Math.sign(next[i][0] - x), y < middle ? far : near, `dot ${i + 1}`); });
});

test('the wind that rolls the air blows across the roll, fastest at the top', () => {
  const t = 0.05;
  const length = ([[x1, y1], [x2, y2]]) => Math.hypot(x2 - x1, y2 - y1);
  const [fast, slow] = arrowsOf('tornadoes', 'supercell', t, '#ffe08a').sort((a, b) => length(b) - length(a));
  assert.ok(length(fast) > length(slow) * 1.4 && fast[0][1] < slow[0][1], 'the faster wind is higher up');
  // The roll lies from left to right, so a wind that crosses it is drawn at a slant.
  for (const [[x1, y1], [x2, y2]] of [fast, slow]) assert.ok(Math.abs(y2 - y1) > Math.abs(x2 - x1) * 0.4, 'not along the roll');
  const [now, next] = [t, t + 0.002].map((at) => spots(shapes('tornadoes', 'supercell', at, 'circle', { fill: '#fff', r: '5' })));
  const top = now.map((spot, i) => [...spot, i]).filter(([, y]) => y < 300);
  assert.ok(top.length > 0);
  for (const [x, , i] of top) assert.equal(Math.sign(next[i][0] - x), Math.sign(fast[1][0] - fast[0][0]), 'the top of the roll goes with the faster wind');
});

test('the oldest and youngest labels stay with their islands', () => {
  for (const t of [0.88, 0.95, 1]) {
    const at = Object.fromEntries(shapes('volcanoes', 'hotspot', t, 'text').map(([{ x }, words]) => [words, Number(x)]));
    assert.ok(Math.abs(at.Oldest - at['1']) < 6, `Oldest at ${at.Oldest}, island 1 at ${at['1']}`);
    assert.ok(Math.abs(at.Youngest - at['3']) < 6, `Youngest at ${at.Youngest}, island 3 at ${at['3']}`);
  }
});

test('the deep current reaches the Pacific before it comes back up', () => {
  const routes = shapes('water', 'conveyor', 0.7, 'path', { stroke: '#8fb8ff' }).map(pathPoints);
  const [x, y] = mapPoint(179, -15);
  assert.ok(routes.flat().some(([px, py]) => Math.abs(px - x) < 4 && Math.abs(py - 25 - y) < 4), 'no route ends in the South Pacific');
});

test('diagram files draw only: no clock, chance, page or network', async () => {
  for (const file of ['motion-kit', 'earth-diagrams', 'earth-diagrams-ground', 'earth-diagrams-sky', 'earth-diagrams-water']) {
    const source = await readFile(new URL(`../src/art/${file}.js`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /Math\.random|Date\.|performance\.|document\.|window\.|requestAnimationFrame|setTimeout|setInterval|<image|<animate/, file);
  }
});
