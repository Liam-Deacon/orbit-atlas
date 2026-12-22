import { el } from './dom.js';
import './earth-clock.css';

export const EARTH_AGE_MA = 4540;

export function earthClockTime(millionYearsAgo) {
  const seconds = Math.round(86400 * (1 - Math.min(EARTH_AGE_MA, Math.max(0, millionYearsAgo)) / EARTH_AGE_MA));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((number) => String(number).padStart(2, '0')).join(':');
}

// A true linear scale: the illustrated chapters deliberately use unequal spans.
export function earthClock(millionYearsAgo) {
  const time = earthClockTime(millionYearsAgo);
  const percent = 100 * (1 - Math.min(EARTH_AGE_MA, Math.max(0, millionYearsAgo)) / EARTH_AGE_MA);
  const marker = el('i');
  marker.style.left = percent + '%';
  return el('aside', {class: 'earth-clock', 'aria-label': 'Earth’s history on a 24-hour clock'},
    el('div', {class: 'earth-clock__title'}, el('strong', {}, 'Earth’s history in one day'),
      el('span', {}, 'This chapter starts around ' + time.slice(0, 5))),
    el('div', {class: 'earth-clock__bar', 'aria-hidden': 'true'}, marker),
    el('div', {class: 'earth-clock__ends', 'aria-hidden': 'true'}, el('span', {}, 'Earth forms'), el('span', {}, 'Today')),
    el('p', {}, 'On this clock, our species appears in the last six seconds. The illustrated chapters are different lengths.'),
  );
}
