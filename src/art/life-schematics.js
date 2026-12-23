// Original explanatory drawings for the Life on Earth timeline. Diagrams, not
// reconstructions of a real place, and never to scale. Labels are large because
// these are often seen at phone width.

import { at, bubbles, circle, cloud, group, label, n, oval, path, rect, ripples, seeded, stroke, stromatolite, times, volcano } from './kit.js';

const LABEL = { size: 27, weight: 700 };
/** A label with a dark edge, so it reads on any part of the picture. */
const tag = (x, y, text, options = {}) => group('paint-order="stroke" stroke="#071022" stroke-width="6" stroke-linejoin="round"', label(x, y, text, { ...LABEL, ...options }));
const arrow = (x1, y1, x2, y2, color, width = 6) => {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const wing = (turn) => `L${n(x2 - Math.cos(angle + turn) * width * 3)} ${n(y2 - Math.sin(angle + turn) * width * 3)}`;
  return stroke(`M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}${wing(0.55)}M${n(x2)} ${n(y2)}${wing(-0.55)}`, color, width);
};

/** Pale mineral towers with warm water rising. */
const vent = (x, y) => group(at(x, y), path('M-46 0C-40 -40 -34 -84 -22 -112C-14 -84 -10 -50 -4 -24C2 -70 10 -110 20 -148C32 -100 40 -50 52 0Z', '#e9e2cf'),
  stroke('M-30 -10C-28 -44 -24 -66 -21 -84M22 -14C20 -56 20 -92 21 -118M38 -8C36 -34 33 -54 30 -72', '#b8ad92', 3),
  times(7, (i) => circle(20 + Math.sin(i * 1.9) * (4 + i * 2.4), -160 - i * 17, 8 + i * 1.8, '#dff3ee', `opacity="${n(0.6 - i * 0.07)}"`)));

function originPlaces(k) {
  const random = seeded(41);
  return rect(0, 0, 800, 450, k.lin([[0, '#51364a'], [0.55, '#c9744e'], [1, '#f0b478']]))
    + volcano(k, 118, 208, 210, 130, { body: '#4a3335', side: '#271a1e' })
    + rect(300, 176, 500, 274, k.lin([[0, '#3f8f93'], [0.35, '#1b5266'], [1, '#071a30']]))
    + path('M0 186C70 176 120 190 168 190C186 214 254 214 274 188C312 184 336 196 366 236C418 306 470 372 560 392C650 408 730 398 800 404V450H0Z', k.lin([[0, '#5b4038'], [1, '#231a22']]))
    + path('M168 191C186 214 254 214 274 189Z', '#7fd0c2')
    + times(3, (i) => stroke(`M${196 + i * 24} 176c-8 -12 8 -20 0 -34`, '#fff4e2', 3, 'opacity="0.6"'))
    + ripples(random, 24, { y: 182, height: 40, x0: 330, opacity: 0.4 })
    + vent(628, 398)
    + tag(222, 122, 'Warm pool?') + tag(520, 252, 'Deep vent?') + tag(700, 214, 'Sea', { size: 24, fill: '#cdeef2' });
}

function coastReasons(k) {
  const random = seeded(77);
  const beam = k.lin([[0, '#ffe9a8', 0.55], [1, '#ffe9a8', 0]]);
  return rect(0, 0, 800, 450, k.lin([[0, '#6d8fb0'], [0.5, '#f0c9a0']]))
    + k.glow(470, 52, 120, '#fff0b8') + circle(470, 52, 27, '#fff6d6')
    + cloud(112, 74, 1.35, '#e8edf4') + times(9, (i) => stroke(`M${58 + i * 14} 96l-7 24`, '#bcd8f2', 3))
    + rect(250, 200, 550, 250, k.lin([[0, '#58b7bd'], [0.4, '#226a86'], [1, '#06162c']]))
    + path('M356 200L560 200L640 340L420 340Z', beam)
    + path('M0 148C60 134 130 152 190 176C236 194 268 210 300 232C360 250 430 252 496 262C566 276 620 344 672 392C714 420 760 424 800 426V450H0Z', k.lin([[0, '#93694a'], [1, '#36241f']]))
    + stroke('M96 150C140 160 176 184 226 200', '#7fd0ee', 11) + arrow(170, 172, 268, 214, '#ffd28a', 5)
    + times(4, (i) => stromatolite(344 + i * 44, 252 + i * 3.4, 17 + (i % 2) * 5, '#d9cfa0', '#6b7a4a'))
    + ripples(random, 26, { y: 205, height: 30, x0: 300, opacity: 0.45 })
    + arrow(610, 184, 548, 184, '#ffffff', 5) + arrow(626, 184, 688, 184, '#ffffff', 5)
    + tag(470, 124, 'Light') + tag(132, 228, 'Minerals', { fill: '#ffe0ac' }) + tag(618, 166, 'Tides')
    + tag(410, 316, 'Microbe mats') + tag(716, 372, 'Dark', { fill: '#b7cdea' });
}

function matSection(k) {
  const random = seeded(19);
  const layer = (y, height, color, phase) => path(`M0 ${y}${times(8, (i) => `q25 ${(i + phase) % 2 ? 9 : -9} 50 0t50 0`)}V${y + height}H0Z`, color);
  const threads = (y, height, color) => times(30, () => {
    const [x, py] = [random.range(0, 780), random.range(y, y + height)];
    return stroke(`M${n(x)} ${n(py)}q${n(random.range(6, 16))} ${n(random.range(-9, 9))} ${n(random.range(20, 38))} ${n(random.range(-5, 5))}`, color, 4, 'opacity="0.75"');
  });
  return rect(0, 0, 800, 450, k.lin([[0, '#9fe0e4'], [0.45, '#3f98a8'], [1, '#1b3340']]))
    + times(5, (i) => path(`M${120 + i * 130} 0h44l-30 196h-70Z`, '#fff6c8', 'opacity="0.24"'))
    + layer(196, 254, '#3f9a4c', 0) + threads(210, 48, '#8fe07a')
    + layer(276, 174, '#8a4a78', 1) + threads(290, 44, '#d58fc0')
    + layer(350, 100, '#3a2f38', 0)
    + times(46, () => circle(random.range(0, 800), random.range(370, 446), random.range(3, 7), random.pick(['#c9a878', '#a98a62', '#e0c698'])))
    + bubbles(random, 36, { x: 60, y: 66, width: 680, height: 128, color: '#ffffff' })
    + tag(400, 44, 'Sunlight', { fill: '#fff3b8' }) + tag(400, 150, 'Oxygen bubbles')
    + tag(400, 246, 'Green: makes oxygen') + tag(400, 326, 'Purple: other microbes') + tag(400, 414, 'Sand, no light');
}

function cellPartnership(k) {
  const guest = (x, y, scale = 1, turn = 0) => group(`transform="translate(${n(x)} ${n(y)}) rotate(${turn}) scale(${scale})"`,
    oval(0, 0, 34, 18, '#ff9d5c', 'stroke="#ffd9b0" stroke-width="4"'), stroke('M-20 -6q7 12 13 0t13 0t13 0', '#a84a1c', 3.5));
  const cell = (x, y, r) => circle(x, y, r, k.rad([[0, '#4f86c9', 0.85], [0.8, '#2c5796', 0.9], [1, '#9fc8f5', 0.95]]), 'stroke="#bfe0ff" stroke-width="5"');
  const loop = (x, y) => stroke(`M${x - 24} ${y}q12 -26 24 0t24 0t-24 14t-24 -14`, '#dff0ff', 4);
  return rect(0, 0, 800, 450, k.rad([[0, '#173a50'], [1, '#081626']], [0.5, 0.45, 0.75]))
    + cell(110, 200, 70) + loop(98, 200) + guest(214, 160, 1, 24)
    + arrow(258, 206, 304, 206, '#ffffff')
    + cell(400, 200, 82) + loop(376, 176) + guest(424, 236, 1, -14)
    + arrow(498, 206, 544, 206, '#ffffff')
    + cell(674, 200, 104) + circle(650, 180, 38, '#7f6fd0', 'stroke="#d9d2ff" stroke-width="5"') + loop(650, 180)
    + guest(724, 146, 0.8, 38) + guest(734, 226, 0.8, -30) + guest(664, 266, 0.8, 8)
    + tag(130, 336, '1. Two cells') + tag(400, 336, '2. One moves in') + tag(674, 336, '3. A team')
    + tag(400, 410, 'Orange: once a free bacterium', { size: 25, fill: '#ffc79c' });
}

export const BIG_FIVE = Object.freeze([
  { age: 445, note: 'Cooling' }, { age: 372, note: 'Low oxygen' }, { age: 252, note: 'Eruptions' }, { age: 201, note: 'Eruptions' }, { age: 66, note: 'Asteroid' },
]);

function bigFive(k) {
  const x = (age) => 50 + ((500 - age) / 500) * 700;
  return rect(0, 0, 800, 450, k.lin([[0, '#14233f'], [1, '#0a1226']]))
    + rect(50, 216, 700, 18, k.lin([[0, '#2f6fa8'], [0.5, '#4f9a6a'], [1, '#8fc46a']], [0, 0, 1, 0]), 'rx="9"')
    + BIG_FIVE.map(({ age, note }, i) => {
      const up = i % 2 === 0;
      const px = x(age);
      return stroke(`M${n(px)} ${up ? 216 : 234}V${up ? 138 : 312}`, '#ffb87a', 4)
        + group(at(px, 225), path('M0 -24L8 -8L24 0L8 8L0 24L-8 8L-24 0L-8 -8Z', '#ff8a5c', 'stroke="#ffe0c8" stroke-width="3"'))
        + tag(px, up ? 92 : 342, String(age), { size: 34, fill: '#ffd9b0' }) + tag(px, up ? 124 : 374, note, { size: 24 });
    }).join('')
    + tag(50, 286, '500', { size: 24, anchor: 'start', fill: '#b9cdec' }) + tag(750, 286, 'Now', { size: 24, anchor: 'end', fill: '#b9cdec' })
    + tag(400, 428, 'Millions of years ago', { size: 24, fill: '#b9cdec' });
}

export const LIFE_DRAWINGS = Object.freeze({
  'origin-places': {
    draw: originPlaces,
    alt: 'A cut through an early coast. A steaming warm pool on land and a pale vent on the deep seafloor each carry a question mark.',
    caption: 'Two leading ideas for where life began. Both have a question mark because neither is proved.',
  },
  'coast-reasons': {
    draw: coastReasons,
    alt: 'A cut through a shoreline. Sunlight reaches mounds of microbes in shallow water, a river carries minerals from the land, tides move in and out, and the deep sea is dark.',
    caption: 'Why shallow water suited microbial mats. This shows where they lived well, not where life began.',
  },
  'mat-section': {
    draw: matSection,
    alt: 'A slice through a microbial mat. Sunlight falls on a green top layer that gives off bubbles. Below it are a purple layer and dark sand.',
    caption: 'Layers in a living mat, based on mats today. The first ones may have been arranged differently.',
  },
  'cell-partnership': {
    draw: cellPartnership,
    alt: 'Three steps. A large cell and a small orange bacterium are apart, then the bacterium lives inside, then a bigger cell has a nucleus and several orange parts.',
    caption: 'How mitochondria joined our cells. The order of the steps, and when the nucleus formed, are still debated.',
  },
  'big-five': {
    draw: bigFive,
    alt: 'A line from 500 million years ago to now with five marks: 445 cooling, 372 low oxygen, 252 eruptions, 201 eruptions and 66 asteroid.',
    caption: 'The five great extinctions and a leading cause of each. The first two causes are less certain.',
  },
});
