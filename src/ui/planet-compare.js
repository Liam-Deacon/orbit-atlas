// Planet rankings and planet puzzles, plus the tiles that lead to them.
// Styles load with the encyclopedia, so Node can run this file in the tests.

import { getEntry } from '../data/catalog.js';
import { EVIDENCE } from '../data/stories.js';
import {
  DAY_LAB, FARTHEST, METRICS, METRIC_GROUPS, NEAREST, PLANET_SOURCES, directionOf, earthText, focusTitle, formatSummary, formatValue, getMetric, number, tileMetrics,
  tileValue, valueStatement,
} from '../data/planet-metrics.js';
import { CLAIM_TYPES, PUZZLES, getPuzzle, puzzlesFor } from '../data/planet-puzzles.js';
import {
  GIANTS, PLANET_IDS, ROCKY, dayLabEvents, dayLabState, earthRelative, familyOf, keplerYears, leanFromUpright, overheadLatitude, rankMetric, rankPhrase,
  scalePosition, sortRows, standing, startingHydrogen, summarise, sunlightSwing,
} from '../lib/planet-stats.js';
import { drawDayLab, drawPuzzle, drawSeasonLab } from '../art/planet-puzzles.js';
import { el, icon, orb } from './dom.js';

const nameOf = (id) => getEntry(id).name;
const names = (ids) => ids.map(nameOf).join(' and ');
const capital = (text) => text[0].toUpperCase() + text.slice(1);
const isFull = (level) => level === 'teen' || level === 'science';
const button = (title, onclick, props = {}) => el('button', { type: 'button', class: 'button', onclick, ...props }, title);
const sourceLinks = (keys) => el('ul', { class: 'lab-sources pc-sources' }, keys.map((key) => el('li', {},
  el('a', { href: PLANET_SOURCES[key].url, target: '_blank', rel: 'noopener noreferrer' }, PLANET_SOURCES[key].title, el('span', { class: 'sr' }, ' (opens in a new tab)')))));
/** Open at 13+ and Science, folded away for younger readers. */
const folded = (level, title, ...content) => el('details', { class: 'grownups', open: isFull(level) }, el('summary', {}, title), ...content);

let order = 'high'; // The sort choice stays while the reader moves between numbers.
let returnTo = null; // Set when a control redraws the page and should keep focus.

function settleFocus(parent, heading) {
  // The last step disables its own button, and a disabled button cannot hold focus.
  const target = returnTo && parent.querySelector(`[data-key="${returnTo}"]:not([disabled])`);
  returnTo = null;
  (target || heading).focus({ preventScroll: true });
}

// ---- Tiles on a planet's own page --------------------------------------------------

export function renderMetricTiles(planetId, { level, open }) {
  if (!PLANET_IDS.includes(planetId)) return null;
  return el('section', { class: 'pc-tiles', 'aria-label': `${nameOf(planetId)} in numbers` },
    el('h3', {}, `${nameOf(planetId)} in numbers`),
    el('p', { class: 'pc-hint' }, 'Tap a number to see how all the planets compare.'),
    el('div', { class: 'pc-tiles__grid' }, tileMetrics(level).map((metric) => {
      const [value, rank] = [tileValue(metric, planetId), rankPhrase(metric, planetId)];
      return el('button', {
        type: 'button', class: 'pc-tile', dataset: { key: `metric-${metric.id}` }, 'aria-label': `${metric.tile}: ${value}. ${rank}. Compare the planets.`,
        onclick: () => open('compare', `${metric.id}.${planetId}`),
      }, el('span', { class: 'pc-tile__name' }, metric.tile), el('b', {}, value), el('small', {}, rank), icon('next'));
    })));
}

export function renderPuzzleLinks(planetId, { open }) {
  const puzzles = puzzlesFor(planetId);
  if (!puzzles.length) return null;
  return el('section', { class: 'pc-links', 'aria-label': `Big questions about ${nameOf(planetId)}` },
    el('h3', {}, 'Big questions'),
    el('div', { class: 'pc-links__list' }, puzzles.map((puzzle) => el('button', {
      type: 'button', class: 'pc-link', dataset: { key: `puzzle-${puzzle.id}` }, onclick: () => open('puzzles', puzzle.id),
    }, el('span', {}, puzzle.name), icon('next')))));
}

// ---- Rankings -------------------------------------------------------------------------

function extremes(metric) {
  return rankMetric(metric).map((group) => {
    const { min, max } = summarise(group.rows);
    const where = group.short ? ` (${group.short})` : '';
    return `${capital(metric.words[0])}: ${names(max.ids)}${where}${metric.groups ? '' : ` · ${metric.words[1]}: ${names(min.ids)}`}`;
  }).join(' · ');
}

function compareIndex(parent, { level, open }) {
  const heading = el('h3', { tabindex: '-1' }, 'How do the planets compare?');
  parent.append(el('p', { class: 'atlas-strapline' }, 'COMPARE PLANETS'), heading,
    el('p', {}, 'Pick a number to rank the planets, find the odd ones out and see what is normal.'),
    ...METRIC_GROUPS.map(([id, title]) => el('section', {}, el('h4', {}, title),
      el('div', { class: 'pc-cards' }, METRICS.filter((metric) => metric.group === id).map((metric) => el('button', {
        type: 'button', class: 'pc-card', onclick: () => open('compare', metric.id),
      }, el('b', {}, metric.name), el('span', {}, extremes(metric))))))),
    el('section', {}, el('h4', {}, 'Now ask why'),
      el('p', {}, 'The odd ones out lead to some of the best questions in planet science.'),
      button('Open the Planet Puzzles', () => open('puzzles'), { class: 'button button--amber' })),
    !isFull(level) && el('p', { class: 'pc-hint' }, 'Choose 13+ or Science above for more numbers and how they are measured.') || '');
  settleFocus(parent, heading);
}

function valueDetails(metric, row, level) {
  const details = [formatValue(metric, row.value)[1], directionOf(metric, row.value) && 'Spins backward'];
  if (metric.id === 'tilt') details.push(`Leans ${number(leanFromUpright(row.value), 3)}° from upright`);
  if (metric.id === 'distance' && isFull(level)) details.push(`Ranges from ${number(NEAREST[row.id], 1)} to ${number(FARTHEST[row.id], 1)} million km`);
  details.push(metric.rowNotes?.[row.id], row.id !== 'earth' && earthText(earthRelative(metric, row.id), metric));
  return details.filter(Boolean);
}

/** One scale per metric: hairlines, a line at the median, and one dot per planet. */
function track(metric, row, middle) {
  const { type, domain: [low, high] } = metric.scale;
  const steps = type === 'log' ? Math.round(Math.log10(high / low)) : 4;
  const spot = (className, x) => el('i', { class: className, style: `--x:${x.toFixed(2)}%` });
  const x = row && scalePosition(metric, row.size);
  return el('span', { class: 'pc-track', 'aria-hidden': 'true' },
    Array.from({ length: steps + 1 }, (_, i) => spot('pc-track__grid', (i / steps) * 100)),
    middle !== null && spot('pc-track__median', scalePosition(metric, middle)),
    x !== null && x !== undefined && spot(`pc-track__dot pc-track__dot--${familyOf(row.id)}`, x));
}

function rankingTable(metric, group, { focus, level, open }) {
  const summary = summarise(group.rows);
  const middle = metric.noMedian ? null : summary.median;
  const [low, high] = metric.scale.domain;
  const ends = [low, high].map((value) => formatValue(metric, value)[0]);
  const headings = ['Rank', 'Planet', metric.name, 'On one scale'].map((title, i) => el('th', { role: 'columnheader', scope: 'col', class: ['pc-rank', 'pc-planet', 'pc-value', 'pc-scale'][i] },
    i === 3 ? [el('span', { class: 'sr' }, title), el('span', { class: 'pc-ends', 'aria-hidden': 'true' }, el('span', {}, ends[0]), el('span', {}, ends[1]))] : title));
  const body = el('tbody', { role: 'rowgroup' });
  const planetCell = (id) => el('th', { role: 'rowheader', scope: 'row', class: 'pc-planet' },
    el('button', { type: 'button', onclick: () => open('planets', id), 'aria-label': `${nameOf(id)}, open its page` }, orb(getEntry(id)), el('span', {}, nameOf(id))));
  const cell = (className, ...content) => el('td', { role: 'cell', class: className }, ...content);
  const draw = () => {
    headings[2].setAttribute('aria-sort', { high: 'descending', low: 'ascending', sun: 'none' }[order]);
    headings[1].setAttribute('aria-sort', order === 'sun' ? 'other' : 'none');
    body.replaceChildren(
      ...sortRows(group.rows, order).map((row) => el('tr', { role: 'row', class: row.id === focus ? 'is-focus' : null },
        cell('pc-rank', `${row.tied ? '=' : ''}${row.rank}`), planetCell(row.id),
        cell('pc-value', el('b', {}, formatValue(metric, row.value)[0]), valueDetails(metric, row, level).map((text) => el('small', {}, text))),
        cell('pc-scale', middle !== null && el('span', { class: 'sr' }, row.size > middle ? 'Above the median' : row.size < middle ? 'Below the median' : 'At the median'), track(metric, row, middle)))),
      ...group.missing.map((gap) => el('tr', { role: 'row', class: gap.id === focus ? 'is-missing is-focus' : 'is-missing' },
        cell('pc-rank', '–'), planetCell(gap.id), cell('pc-value', el('small', {}, `Not ranked. ${gap.reason}.`)), cell('pc-scale'))));
  };
  draw();
  return {
    draw,
    node: el('div', { class: 'pc-group' }, metric.groups && el('h4', {}, group.name),
      el('table', { role: 'table', class: 'pc-table', 'aria-label': `${metric.name}: ${group.name}. Rank 1 is the ${metric.words[0]}.` },
        el('thead', { role: 'rowgroup' }, el('tr', { role: 'row' }, headings)), body)),
  };
}

function statistics(metric, group, level) {
  const { n, median, mean, min, max, spread } = summarise(group.rows);
  const about = (value) => `About ${formatSummary(metric, value).filter(Boolean).join(', or ')}`;
  const familyMedian = (ids) => summarise(group.rows.filter((row) => ids.includes(row.id)))?.median;
  const split = !metric.groups && !metric.noMedian && !group.missing.length;
  const items = [
    ['Planets compared', `${n} of ${metric.groups ? `the ${PLANET_IDS.length}, ranked in their own group` : PLANET_IDS.length}`],
    !metric.noMedian && ['Middle value (median)', about(median)],
    ['Range', `${formatValue(metric, min.value)[0]} (${names(min.ids)}) to ${formatValue(metric, max.value)[0]} (${names(max.ids)})`],
    split && level !== 'little' && ['Median of the rocky four', about(familyMedian(ROCKY))],
    split && level !== 'little' && ['Median of the giant four', about(familyMedian(GIANTS))],
    spread && metric.earth === 'ratio' && level !== 'little' && ['Largest ÷ smallest', `${number(spread, spread < 10 ? 1 : 0)} times`],
    !metric.noMedian && isFull(level) && ['Mean (add up, then share)', about(mean)],
  ].filter(Boolean);
  return el('dl', { class: 'facts pc-stats' }, items.map(([term, value]) => el('div', {}, el('dt', {}, term), el('dd', {}, value))));
}

function dayYearTable() {
  const [spin, day, year] = ['spin', 'solar-day', 'year'].map(getMetric);
  const heads = ['Planet', 'One spin', 'Sunrise to sunrise', 'Year', 'Sunrises in a year'];
  return el('div', { class: 'pc-scroll', tabindex: '0', role: 'region', 'aria-label': 'Days and years side by side' },
    el('table', { class: 'pc-small' },
      el('thead', {}, el('tr', {}, heads.map((head) => el('th', { scope: 'col' }, head)))),
      el('tbody', {}, PLANET_IDS.map((id) => {
        const hours = year.values[id] * 24;
        const time = (metric) => {
          const long = Math.abs(metric.values[id]) > hours;
          return el('td', { class: long ? 'is-long' : null }, formatValue(metric, metric.values[id])[0], long && el('span', { class: 'sr' }, ', longer than its year'));
        };
        return el('tr', {}, el('th', { scope: 'row' }, nameOf(id)), time(spin), time(day),
          el('td', {}, formatValue(year, year.values[id])[0]),
          el('td', {}, number(hours / day.values[id], hours / day.values[id] < 10 ? 1 : 0)));
      }))));
}

/** The asked-for planet's number. Ask the Atlas quotes this note word for word and links to its title. */
function focusNote(metric, planetId) {
  const full = valueStatement(metric, planetId);
  const ranked = standing(metric, planetId).value !== null;
  return el('p', { class: 'pc-focus' }, orb(getEntry(planetId)),
    el('span', {}, el('strong', {}, focusTitle(nameOf(planetId), metric, planetId)),
      ranked && el('small', {}, rankPhrase(metric, planetId)), full !== tileValue(metric, planetId) && el('small', {}, full)));
}

export function renderCompare(parent, { id, level, open }) {
  const [metricId, asked] = String(id ?? '').split('.');
  const metric = getMetric(metricId);
  if (!metric) { compareIndex(parent, { level, open }); return; }
  const focus = PLANET_IDS.includes(asked) ? asked : null;
  const heading = el('h3', { tabindex: '-1' }, metric.name);
  const go = (key, next) => { returnTo = key; open('compare', focus ? `${next}.${focus}` : next); };
  const index = METRICS.indexOf(metric);
  const picker = el('select', { 'aria-label': 'Choose what to compare', dataset: { key: 'metric-picker' }, onchange: (event) => go('metric-picker', event.target.value) },
    METRIC_GROUPS.map(([groupId, title]) => el('optgroup', { label: title }, METRICS.filter((item) => item.group === groupId).map((item) => el('option', { value: item.id, selected: item === metric }, item.name)))));

  const groups = rankMetric(metric);
  const tables = groups.map((group) => rankingTable(metric, group, { focus, level, open }));
  const status = el('p', { class: 'sr', role: 'status' });
  const sorts = [['high', `${capital(metric.words[0])} first`], ['low', `${capital(metric.words[1])} first`], ['sun', 'From the Sun']].map(([key, title]) => button(title, () => {
    order = key;
    tables.forEach((table) => table.draw());
    mark();
    status.textContent = `Order: ${title.toLowerCase()}`;
  }, { dataset: { sort: key } }));
  const mark = () => sorts.forEach((item) => item.setAttribute('aria-pressed', String(item.dataset.sort === order)));
  mark();

  const age = isFull(level) ? 'teen' : level;
  const facts = [
    el('p', { class: 'atlas-strapline' }, 'COMPARE PLANETS'), heading,
    el('div', { class: 'pc-picker' }, el('label', {}, el('span', {}, 'Compare'), picker),
      el('div', { class: 'pc-picker__steps' },
        button('‹ Previous', () => go('metric-previous', METRICS[index - 1].id), { disabled: index === 0, 'aria-label': 'Previous number', dataset: { key: 'metric-previous' } }),
        button('Next ›', () => go('metric-next', METRICS[index + 1].id), { disabled: index === METRICS.length - 1, 'aria-label': 'Next number', dataset: { key: 'metric-next' } }),
        button('All numbers', () => open('compare')))),
    el('p', { class: 'pc-lead' }, metric[age]),
    focus && focusNote(metric, focus),
    metric.caveat && el('p', { class: 'pc-caveat' }, el('b', {}, 'Compare with care. '), metric.caveat),
    el('h4', {}, 'The ranking'),
    el('div', { class: 'pc-sort', role: 'group', 'aria-label': 'Sort the planets' }, sorts), status,
    el('p', { class: 'pc-legend', 'aria-hidden': 'true' },
      el('span', {}, el('i', { class: 'pc-key pc-key--rocky' }), 'Rocky'), el('span', {}, el('i', { class: 'pc-key pc-key--giant' }), 'Giant'), !metric.noMedian && el('span', {}, el('i', { class: 'pc-key pc-key--median' }), 'Median')),
    ...tables.map((table) => table.node),
    el('p', { class: 'pc-hint' }, metric.scale.type === 'log' ? 'Rank 1 is the ' + metric.words[0] + '. Each line on the scale is ten times the one before it, so small and huge values both fit.' : 'Rank 1 is the ' + metric.words[0] + '. The scale has even steps.'),
    el('h4', {}, 'What is normal?'),
    el('p', {}, metric.norm[0]), level !== 'little' && el('p', {}, metric.norm[1]),
    ...groups.map((group) => el('div', {}, metric.groups && el('h5', {}, group.name), statistics(metric, group, level))),
    !metric.noMedian && el('p', { class: 'pc-hint' }, 'To find the median, line the planets up in order and take the point halfway between the two in the middle. One giant cannot drag it around the way it drags the mean.'),
    el('h4', {}, 'The odd ones out'),
    el('ul', { class: 'pc-outliers' }, metric.outliers.map(([planet, text]) => el('li', {}, orb(getEntry(planet)), el('p', {}, el('b', {}, `${nameOf(planet)}. `), text)))),
    metric.lab === 'day' && dayLab(focus && DAY_LAB[focus] ? focus : 'venus'),
    metric.lab === 'day' && el('section', {}, el('h4', {}, 'Is the day longer than the year?'),
      el('p', {}, 'Only two planets say yes, and each does it with a different kind of day. The highlighted times are longer than that planet’s year.'), dayYearTable()),
    metric.lab === 'season' && seasonLab(focus ?? 'earth'),
    metric.puzzles.length > 0 && el('section', {}, el('h4', {}, 'Now ask why'), el('div', { class: 'pc-links__list' }, metric.puzzles.map((puzzleId) => puzzleButton(getPuzzle(puzzleId), open)))),
    folded(level, 'How do we know, and how sure are we?',
      el('p', {}, el('strong', {}, 'How it is measured. '), metric.measure), el('p', {}, el('strong', {}, 'Take care. '), metric.uncertainty),
      el('p', {}, el('strong', {}, 'The sample. '), `This compares the planets of one Solar System${groups.some((group) => group.missing.length) ? ', leaving out those with no value' : ''}. It is a complete list of our own planets, not a random sample of all planets, so it cannot tell us what is normal around other stars. Numbers are rounded as the source prints them.`),
      sourceLinks(metric.sources)),
  ];
  parent.append(...facts.filter(Boolean));
  settleFocus(parent, heading);
}

// ---- Labs ----------------------------------------------------------------------------------

function planetChoice(ids, selected, choose, label) {
  const buttons = ids.map((id) => button(nameOf(id), () => { mark(id); choose(id); }, { dataset: { planet: id } }));
  const mark = (id) => buttons.forEach((item) => item.setAttribute('aria-pressed', String(item.dataset.planet === id)));
  mark(selected);
  return el('div', { class: 'pc-sort', role: 'group', 'aria-label': label }, buttons);
}

const readout = (items) => items.map(([term, value]) => el('div', {}, el('dt', {}, term), el('dd', {}, value)));
const calm = () => document.body.dataset.calm === 'true';
const CLOCKS = { spin: 'One spin, by the stars', solar: 'Noon to noon', year: 'One year' };

export function dayLab(start) {
  let planet = start;
  let days = 0;
  let frame = 0;
  const stage = el('div', { class: 'pc-lab__stage' });
  const counts = el('dl', { class: 'facts pc-stats' });
  const jumps = el('div', { class: 'pc-jumps' });
  const note = el('p', { class: 'pc-lab__note', role: 'status' });
  const slider = el('input', { type: 'range', min: 0, step: 1, value: 0, 'aria-label': 'Earth days since noon' });
  const length = () => Math.max(...dayLabEvents(DAY_LAB[planet]).map((event) => event.days));
  // One Earth step is one day, so the flag does not appear to jump about at random.
  const steps = () => (planet === 'earth' ? 365 : 480);

  function paint() {
    const { spins, solarDays, years } = dayLabState(DAY_LAB[planet], days);
    const times = [['Earth days', number(days, 1)], ['Spins, by the stars', number(spins, 2)], ['Noon to noon', number(solarDays, 2)], ['Trips around the Sun', number(years, 2)]];
    stage.innerHTML = drawDayLab(DAY_LAB[planet], days, { colors: getEntry(planet).swatch, alt: `${nameOf(planet)} after ${number(days, 1)} Earth days, seen from above, with a flag on its equator.` });
    counts.replaceChildren(...readout(times));
    slider.value = String(Math.round((days / length()) * steps()));
    slider.setAttribute('aria-valuetext', times.map(([term, value]) => `${term}: ${value}`).join('. '));
  }
  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    play.textContent = '▶ Play';
  }
  function moveTo(next) { stop(); days = next; paint(); }
  function run() {
    let last = null;
    let progress = days >= length() ? 0 : days / length();
    const tick = (now) => {
      if (!stage.isConnected || document.hidden || calm() || !stage.closest('dialog[open]')) { stop(); return; }
      if (last !== null) progress = Math.min(1, progress + Math.min(now - last, 80) / 14000);
      last = now;
      days = (Math.round(progress * steps()) / steps()) * length();
      paint();
      if (progress === 1) stop(); else frame = requestAnimationFrame(tick);
    };
    play.textContent = '⏸ Pause';
    frame = requestAnimationFrame(tick);
  }
  // Calm motion and reduced motion keep the slider and jump buttons, but never play.
  const play = button('▶ Play', () => (frame ? stop() : run()), { hidden: calm() });
  function choose(id) {
    planet = id;
    slider.setAttribute('max', String(steps()));
    note.textContent = DAY_LAB[id].note;
    jumps.replaceChildren(...dayLabEvents(DAY_LAB[id]).map((event) => el('button', { type: 'button', class: 'pc-jump', onclick: () => moveTo(event.days) },
      el('b', {}, CLOCKS[event.id]), el('span', {}, event.days < 2 ? `${number(event.days * 24, 2)} hours` : `${number(event.days, 1)} Earth days`))));
    moveTo(0);
  }
  slider.addEventListener('input', () => moveTo((Number(slider.value) / steps()) * length()));
  choose(planet);
  return el('section', { class: 'pc-lab', 'aria-label': 'Day Lab' }, el('h4', {}, 'Day Lab: race the three clocks'),
    el('p', {}, 'The flag starts at noon, facing the Sun. Jump to the moment each clock finishes.'),
    planetChoice(Object.keys(DAY_LAB), planet, choose, 'Choose a planet for the Day Lab'),
    stage, el('p', { class: 'pc-hint' }, 'Seen from above. When the flag points at the blue star again, one spin is done. When it faces the Sun again, it is the next noon. Sizes and distances are not to scale, and the path is drawn as a circle.'),
    jumps, el('div', { class: 'pc-transport' }, play, el('label', {}, el('span', {}, 'Move through time'), slider)), counts, note, sourceLinks(['venusSheet', 'notes']));
}

export function seasonLab(start) {
  const [tilt, year, shape] = ['tilt', 'year', 'orbit-shape'].map(getMetric);
  let planet = start;
  const stage = el('div', { class: 'pc-lab__stage' });
  const counts = el('dl', { class: 'facts pc-stats' });
  const slider = el('input', { type: 'range', min: 0, max: 100, step: 1, value: 25, 'aria-label': 'Time of year' });
  const moments = [['Spring', 0], ['Midsummer', 25], ['Autumn', 50], ['Midwinter', 75]].map(([title, value]) => button(title, () => { slider.value = String(value); paint(); }));
  function paint() {
    const season = Number(slider.value) / 100;
    const overhead = overheadLatitude(tilt.values[planet], season);
    const place = Math.abs(overhead) < 0.05 ? 'The equator' : `${number(Math.abs(overhead), 1)}° ${overhead > 0 ? 'up' : 'down'} from the equator`;
    const quarter = year.values[planet] / 4;
    stage.innerHTML = drawSeasonLab(tilt.values[planet], season, { colors: getEntry(planet).swatch, alt: `${nameOf(planet)} lit from the left. The Sun is overhead at ${place.toLowerCase()}.` });
    counts.replaceChildren(...readout([
      ['Leans from upright', `${number(leanFromUpright(tilt.values[planet]), 3)}°`], ['Sun overhead at', place],
      ['A quarter of the year', quarter > 500 ? `${number(quarter / year.values.earth, 1)} Earth years` : `${number(quarter)} Earth days`],
      ['Nearest against farthest', `${number((sunlightSwing(shape.values[planet]) - 1) * 100)}% more sunlight`]]));
    slider.setAttribute('aria-valuetext', `${slider.value}% of the year after spring. Sun overhead at ${place.toLowerCase()}`);
  }
  slider.addEventListener('input', paint);
  paint();
  return el('section', { class: 'pc-lab', 'aria-label': 'Season Lab' }, el('h4', {}, 'Season Lab: tip a planet'),
    el('p', {}, 'Choose a planet, then move through its year. The orange line follows the latitude where the Sun is overhead.'),
    planetChoice(PLANET_IDS, planet, (id) => { planet = id; paint(); }, 'Choose a planet for the Season Lab'),
    stage, el('p', { class: 'pc-hint' }, 'Seasons are named for the top half. Sunlight comes from the left. The white line is the equator. This drawing assumes a steady trip around the Sun.'),
    el('div', { class: 'pc-sort', role: 'group', 'aria-label': 'Jump to a season' }, moments),
    el('div', { class: 'pc-transport' }, el('label', {}, el('span', {}, 'Move through the year'), slider)), counts, sourceLinks(['table', 'notes', 'seasons']));
}

function keplerLab() {
  const [distance, year] = ['distance', 'year'].map(getMetric);
  return el('section', { class: 'pc-lab' }, el('h4', {}, 'Test the rule yourself'),
    el('p', { class: 'lab-equation' }, 'Year in Earth years = √(distance × distance × distance), with distance in AU. Earth’s distance is 1 AU.'),
    el('div', { class: 'pc-scroll', tabindex: '0', role: 'region', 'aria-label': 'Kepler’s rule against measured years' }, el('table', { class: 'pc-small' },
      el('thead', {}, el('tr', {}, ['Planet', 'Distance', 'Rule says', 'Measured', 'Difference'].map((head) => el('th', { scope: 'col' }, head)))),
      el('tbody', {}, PLANET_IDS.map((id) => {
        const au = distance.values[id] / distance.values.earth;
        const [rule, real] = [keplerYears(au), year.values[id] / year.values.earth];
        return el('tr', {}, el('th', { scope: 'row' }, nameOf(id)), el('td', {}, `${number(au, 2)} AU`), el('td', {}, `${number(rule, 2)} years`), el('td', {}, `${number(real, 2)} years`), el('td', {}, `${number(Math.abs(rule / real - 1) * 100, 1)}%`));
      })))),
    el('p', { class: 'pc-hint' }, 'The small differences come from rounding, from the way NASA’s table defines a year, and from the planets tugging on each other.'), sourceLinks(['table', 'notes']));
}

function deuteriumLab(level) {
  const cases = [['Never', 0], ['A tenth as easily', 0.1], ['Half as easily', 0.5]];
  return folded(level, 'Try the calculation: how much water was lost?',
    el('p', {}, 'Imagine a planet whose deuterium share has risen 100 times. How much more hydrogen must it have started with? That depends on how easily deuterium escaped too.'),
    el('table', { class: 'pc-small' }, el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Deuterium escapes'), el('th', { scope: 'col' }, 'Hydrogen at the start'))),
      el('tbody', {}, cases.map(([title, share]) => el('tr', {}, el('th', { scope: 'row' }, title), el('td', {}, `About ${number(Number(startingHydrogen(100, share).toPrecision(2)))} times today’s`))))),
    el('p', { class: 'pc-hint' }, 'This is a simplified example, not a measurement. It assumes one steady escape process and no new water from volcanoes or comets. The wide range of answers is the point.'));
}

const LABS = { day: ({ planet }) => dayLab(planet), season: ({ planet }) => seasonLab(planet), kepler: keplerLab, deuterium: (_, level) => deuteriumLab(level) };

// ---- Puzzles ---------------------------------------------------------------------------------

const puzzleButton = (puzzle, open) => el('button', { type: 'button', class: 'pc-link', onclick: () => open('puzzles', puzzle.id) }, el('span', {}, puzzle.name), icon('next'));
const claimTag = (type) => el('span', { class: `pc-tag pc-tag--${type}` }, CLAIM_TYPES[type]);
const statusTag = (status) => el('span', { class: `pc-tag pc-tag--${status}` }, EVIDENCE[status]);

function picture(id, alt, caption) {
  const pane = el('div');
  pane.innerHTML = drawPuzzle(id, alt);
  return el('figure', { class: 'mission-photo pc-picture' }, pane,
    el('figcaption', {}, el('span', { class: 'mission-photo__type' }, 'Illustration • not to scale'), el('p', {}, caption)));
}

function ideaCard(idea, level) {
  const explained = idea.type === 'explained';
  const line = (title, text) => el('p', {}, el('strong', {}, `${title} `), text);
  return el('section', { class: 'lab-copy pc-idea' }, claimTag(idea.type), el('h5', {}, idea.name),
    idea.art && picture(idea.art, idea.artAlt, idea.caption),
    el('p', {}, level === 'little' ? idea.little : idea.more),
    folded(level, 'Clues, problems and sources', el('div', { class: 'lab-results' },
      level === 'little' && el('p', {}, idea.more),
      line(explained ? 'What it explains.' : 'In its favour.', idea.fits), line(explained ? 'What is less simple.' : 'What is not solved.', idea.challenge),
      line('How to test it.', idea.test), sourceLinks(idea.sources))));
}

export function renderPuzzles(parent, { id, level, open }) {
  const puzzle = getPuzzle(id);
  if (!puzzle) {
    const heading = el('h3', { tabindex: '-1' }, 'Planet Puzzles');
    parent.append(el('p', { class: 'atlas-strapline' }, 'PLANET PUZZLES'), heading,
      el('p', {}, 'Strange numbers lead to good questions. See what has been measured, which ideas compete and what nobody knows yet.'),
      el('div', { class: 'pc-puzzles' }, PUZZLES.map((item) => {
        const art = el('span', { class: 'pc-puzzle__art', 'aria-hidden': 'true' });
        art.innerHTML = drawPuzzle(item.art ?? item.ideas[0].art, '');
        return el('button', { type: 'button', class: 'pc-puzzle', onclick: () => open('puzzles', item.id) }, art, el('span', { class: 'pc-puzzle__text' }, el('b', {}, item.name), statusTag(item.status)));
      })),
      button('Compare the planets by number', () => open('compare')));
    settleFocus(parent, heading);
    return;
  }
  const age = isFull(level) ? 'teen' : level;
  const heading = el('h3', { tabindex: '-1' }, puzzle.name);
  const rivals = puzzle.ideas.some((idea) => idea.type === 'rival');
  const next = PUZZLES[(PUZZLES.indexOf(puzzle) + 1) % PUZZLES.length];
  parent.append(...[
    el('p', { class: 'atlas-strapline' }, 'PLANET PUZZLES'), heading, el('p', {}, statusTag(puzzle.status)),
    el('p', { class: 'pc-lead' }, puzzle[age]),
    puzzle.art && picture(puzzle.art, puzzle.artAlt, puzzle.caption),
    folded(level === 'junior' ? 'teen' : level, 'What we have measured', el('ul', { class: 'pc-evidence' }, puzzle.evidence.map((item) => el('li', {}, claimTag(item.type), el('p', {}, item.text), sourceLinks(item.sources))))),
    el('h4', {}, rivals ? 'The ideas, side by side' : 'How it works'),
    el('div', { class: puzzle.ideas.length > 1 ? 'lab-columns' : null }, puzzle.ideas.map((idea) => ideaCard(idea, level))),
    el('p', { class: 'pc-caveat' }, el('b', {}, 'What this does not tell us. '), puzzle.cannotSay),
    puzzle.lab && LABS[puzzle.lab.type](puzzle.lab, level),
    el('h4', {}, 'See the numbers'),
    el('div', { class: 'atlas-library__cards' }, puzzle.metrics.map((metricId) => button(getMetric(metricId).name, () => open('compare', `${metricId}.${puzzle.planets[0]}`)))),
    el('h4', {}, 'Keep wondering'),
    el('div', { class: 'pc-links__list' }, puzzle.related.map((relatedId) => puzzleButton(getPuzzle(relatedId), open))),
    el('div', { class: 'atlas-library__cards' }, puzzle.planets.map((planet) => button(`Read about ${nameOf(planet)}`, () => open('planets', planet)))),
    el('div', { class: 'pc-picker__steps' }, button('All puzzles', () => open('puzzles')), button('Next puzzle ›', () => open('puzzles', next.id))),
  ].filter(Boolean));
  settleFocus(parent, heading);
}

// ---- Search -------------------------------------------------------------------------------------

export const COMPARE_SEARCH = [
  { id: '', name: 'Compare the planets', kind: 'Planet rankings', aliases: ['rankings', 'planet statistics', 'biggest planet', 'table of planets'], category: 'compare' },
  ...METRICS.map((metric) => ({ id: metric.id, name: metric.name, kind: 'Planet ranking', aliases: [metric.tile, ...metric.words.map((word) => `${word} planet`)], category: 'compare' })),
  { id: '', name: 'Planet Puzzles', kind: 'Ideas and evidence', aliases: ['planet mysteries', 'theories', 'hypotheses'], category: 'puzzles' },
  ...PUZZLES.map((puzzle) => ({ id: puzzle.id, name: puzzle.name, kind: 'Planet puzzle', aliases: puzzle.aliases, category: 'puzzles' })),
].map((item) => ({ ...item, region: 'learn', groupName: item.category === 'compare' ? 'Compare planets' : 'Planet puzzles' }));
