import assert from 'node:assert/strict';
import test from 'node:test';

import { PUZZLE_ART, drawDayLab, drawPuzzle, drawSeasonLab } from '../src/art/planet-puzzles.js';
import { DAY_LAB, METRICS, PLANET_SOURCES, getMetric } from '../src/data/planet-metrics.js';
import { CLAIM_TYPES, PUZZLES, getPuzzle, puzzlesFor } from '../src/data/planet-puzzles.js';
import { EVIDENCE } from '../src/data/stories.js';
import { PLANET_IDS } from '../src/lib/planet-stats.js';

const ASKED = {
  steam: 'https://www.nature.com/articles/s41586-021-03873-w',
  climate: 'https://science.nasa.gov/earth/climate-change/nasa-climate-modeling-suggests-venus-may-have-been-habitable/',
  venusTides: 'https://www.nature.com/articles/35081000',
  uranusImpact: 'https://iopscience.iop.org/article/10.3847/1538-4357/aac725',
  uranusMoon: 'https://arxiv.org/abs/2209.10590',
  seasons: 'https://science.nasa.gov/helio-and-you-seasons-on-earth-mars-and-beyond/',
  table: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/',
  notes: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/planetfact_notes.html',
  venusSheet: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html',
};

test('each puzzle separates measurements from ideas and cites both', () => {
  assert.equal(new Set(PUZZLES.map((puzzle) => puzzle.id)).size, PUZZLES.length);
  for (const [key, url] of Object.entries(ASKED)) assert.equal(PLANET_SOURCES[key].url, url);
  for (const puzzle of PUZZLES) {
    assert.ok(EVIDENCE[puzzle.status], `${puzzle.id} has no status label`);
    for (const field of ['little', 'junior', 'teen', 'cannotSay']) assert.ok(puzzle[field].length > 40, `${puzzle.id} needs ${field}`);
    assert.ok(puzzle.evidence.length >= 2 && puzzle.ideas.length >= 1, puzzle.id);
    for (const item of puzzle.evidence) assert.ok(['measured', 'calculated'].includes(item.type), `${puzzle.id}: evidence must be measured or worked out`);
    for (const idea of puzzle.ideas) {
      assert.ok(['explained', 'leading', 'rival'].includes(idea.type), `${puzzle.id}/${idea.id}`);
      for (const field of ['little', 'more', 'fits', 'challenge', 'test']) assert.ok(idea[field]?.length > 15, `${puzzle.id}/${idea.id} needs ${field}`);
    }
    for (const claim of [...puzzle.evidence, ...puzzle.ideas]) {
      assert.ok(claim.sources.length > 0 && CLAIM_TYPES[claim.type]);
      for (const key of claim.sources) assert.match(PLANET_SOURCES[key]?.url ?? '', /^https:\/\//, `${puzzle.id} cites ${key}`);
    }
    if (puzzle.status === 'open') assert.ok(puzzle.ideas.length >= 2 && puzzle.ideas.every((idea) => idea.type !== 'explained'), `${puzzle.id} is open but gives a settled answer`);
  }
  for (const type of ['leading', 'rival']) assert.match(CLAIM_TYPES[type], /not proven/);
});

test('the three headline questions keep their limits in plain sight', () => {
  const [ocean, spin, tilt] = ['venus-ocean', 'venus-spin', 'uranus-tilt'].map(getPuzzle);
  assert.match(ocean.cannotSay, /not the same as losing an ocean/);
  assert.match(ocean.ideas.find((idea) => idea.id === 'steam-start').more, /night side/);
  assert.ok(ocean.ideas.every((idea) => idea.type === 'rival'), 'neither history of Venus is treated as the winner');
  assert.match(spin.ideas[0].more, /does not have to flip/);
  assert.match(spin.teen, /Only the spin against the stars is longer than the year/);
  assert.match(tilt.ideas.find((idea) => idea.id === 'lost-moon').challenge, /hypothetical/);
  assert.match(tilt.cannotSay, /No one has observed the crash or the lost moon/);
});

test('puzzles, rankings and planets link to each other', () => {
  for (const puzzle of PUZZLES) {
    for (const id of puzzle.planets) assert.ok(PLANET_IDS.includes(id));
    for (const id of puzzle.metrics) assert.ok(getMetric(id), `${puzzle.id} links to metric ${id}`);
    for (const id of puzzle.related) assert.ok(getPuzzle(id) && id !== puzzle.id, `${puzzle.id} links to puzzle ${id}`);
    assert.ok(METRICS.some((metric) => metric.puzzles.includes(puzzle.id)), `${puzzle.id} cannot be reached from a ranking`);
  }
  for (const id of PLANET_IDS) assert.ok(puzzlesFor(id).length > 0, `${id} has no question`);
});

test('text for the youngest readers uses short sentences', () => {
  const texts = [
    ...METRICS.flatMap((metric) => [[metric.id, metric.little], [metric.id, metric.norm[0]]]),
    ...PUZZLES.flatMap((puzzle) => [[puzzle.id, puzzle.little], ...puzzle.ideas.map((idea) => [`${puzzle.id}/${idea.id}`, idea.little])]),
  ];
  for (const [id, text] of texts) for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    assert.ok(sentence.split(/\s+/).length <= 21, `${id} has a long sentence: ${sentence}`);
  }
});

test('every drawing is complete, described and labelled as an illustration', () => {
  const used = PUZZLES.flatMap((puzzle) => [puzzle, ...puzzle.ideas]).filter((item) => item.art);
  assert.deepEqual(used.map((item) => item.art).toSorted(), Object.keys(PUZZLE_ART).toSorted());
  for (const puzzle of PUZZLES) assert.ok(puzzle.art || puzzle.ideas[0].art, `${puzzle.id} has no picture for its card`);
  const clean = (svg, name) => {
    assert.match(svg, /^<svg[\s\S]+<\/svg>$/, name);
    assert.doesNotMatch(svg, /NaN|undefined|null|Infinity|\[object/, name);
    assert.equal(svg.split('<g').length, svg.split('</g>').length, `${name} leaves a group open`);
    // Shared ids would make one drawing borrow another's colours.
    const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
    assert.equal(new Set(ids).size, ids.length, `${name} repeats an id`);
    for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(id), `${name} points at a missing ${id}`);
  };
  for (const item of used) {
    assert.ok(item.artAlt.length > 40 && item.caption.length > 20, `${item.art} needs a description and caption`);
    const svg = drawPuzzle(item.art, item.artAlt);
    clean(svg, item.art);
    assert.ok(svg.includes('role="img"'), item.art);
  }
  for (const [id, clocks] of Object.entries(DAY_LAB)) for (const days of [0, 1, 58.65, 243]) clean(drawDayLab(clocks, days, { alt: id }), `day lab ${id} ${days}`);
  for (const id of PLANET_IDS) for (const season of [0, 0.25, 0.5, 0.75, 1]) clean(drawSeasonLab(getMetric('tilt').values[id], season, { alt: id }), `season lab ${id} ${season}`);
});
