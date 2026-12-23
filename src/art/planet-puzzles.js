// Original explanatory schematics for the planet puzzles and labs. Strings only,
// so Node can draw and check them. Labels are large because phones shrink the art.

import { dayLabState, leanFromUpright, overheadLatitude } from '../lib/planet-stats.js';
import { RAD, TAU, solveKepler } from '../lib/orbits.js';
import { circle, group, kit, label, n, oval, path, rect, seeded, starfield, stroke, times } from './kit.js';

const SKY = '#0a1226';
const SUN = '#ffc65c';
const FLAG = '#ff8f6b';
const text = (x, y, words, options = {}) => label(x, y, words, { size: 30, weight: 700, ...options });
const backdrop = (seed) => rect(0, 0, 800, 450, SKY) + starfield(seeded(seed), 60, { color: '#d4eaff' });

/** A line with a solid arrowhead at its end. */
function arrow(x1, y1, x2, y2, color, width = 7) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = width * 2.6;
  const point = (turn, reach) => `${n(x2 + Math.cos(angle + turn) * reach)} ${n(y2 + Math.sin(angle + turn) * reach)}`;
  return stroke(`M${n(x1)} ${n(y1)}L${n(x2 - Math.cos(angle) * head * 0.6)} ${n(y2 - Math.sin(angle) * head * 0.6)}`, color, width)
    + path(`M${n(x2)} ${n(y2)}L${point(Math.PI - 0.48, head)}L${point(Math.PI + 0.48, head)}Z`, color);
}

/** An arc drawn clockwise or anticlockwise on screen, with an arrowhead. Angles in degrees, 0 at the right. */
function arcArrow(cx, cy, r, from, to, color, width = 7) {
  const at = (deg) => [cx + Math.cos(deg * RAD) * r, cy + Math.sin(deg * RAD) * r];
  const [x1, y1] = at(from);
  const [x2, y2] = at(to);
  const sweep = to > from ? 1 : 0;
  const heading = to * RAD + (sweep ? Math.PI / 2 : -Math.PI / 2);
  const head = width * 2.6;
  const tip = [x2 + Math.cos(heading) * head * 0.7, y2 + Math.sin(heading) * head * 0.7];
  const back = (turn) => `${n(tip[0] + Math.cos(heading + turn) * head)} ${n(tip[1] + Math.sin(heading + turn) * head)}`;
  return stroke(`M${n(x1)} ${n(y1)}A${n(r)} ${n(r)} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${sweep} ${n(x2)} ${n(y2)}`, color, width)
    + path(`M${n(tip[0])} ${n(tip[1])}L${back(Math.PI - 0.48)}L${back(Math.PI + 0.48)}Z`, color);
}

const ball = (k, x, y, r, [light, mid, dark]) => circle(x, y, r, k.rad([[0, light], [0.5, mid], [1, dark]], [0.36, 0.34, 0.75]));
/** Night on the half that faces away from a Sun on the left. */
const night = (x, y, r) => path(`M${n(x)} ${n(y - r)}A${n(r)} ${n(r)} 0 0 1 ${n(x)} ${n(y + r)}Z`, '#030712', 'opacity=".66"');
const sunAtLeft = (k) => k.glow(-20, 225, 250, SUN, 0.8) + circle(-20, 225, 92, SUN);
const puff = (x, y, s, fill, opacity = 1) => group(`transform="translate(${n(x)} ${n(y)}) scale(${s})" fill="${fill}" opacity="${opacity}"`,
  '<ellipse cx="0" cy="6" rx="34" ry="15"/><circle cx="-14" cy="-3" r="15"/><circle cx="8" cy="-8" r="18"/>');
const axisLine = (x, y, r, deg, color = '#f4f7ff') => {
  const [dx, dy] = [Math.sin(deg * RAD), -Math.cos(deg * RAD)];
  return stroke(`M${n(x - dx * r)} ${n(y - dy * r)}L${n(x + dx * r)} ${n(y + dy * r)}`, color, 5);
};

const VENUS = ['#fff0c9', '#dfa35c', '#80471f'];
const URANUS = ['#e6ffff', '#8ed5dc', '#397f8c'];
const ROCK = ['#e2d3c2', '#93867a', '#453d38'];

/** Uranus with one ring, turned by an angle, so the tilt can be seen. */
function uranus(k, x, y, r, tilt) {
  const ring = (front) => path(`M${n(-r * 1.7)} 0A${n(r * 1.7)} ${n(r * 0.42)} 0 0 ${front ? 0 : 1} ${n(r * 1.7)} 0`, 'none', 'stroke="#cbe6ee" stroke-width="5"');
  return group(`transform="translate(${n(x)} ${n(y)}) rotate(${n(tilt)})"`, axisLine(0, 0, r * 1.5, 0), ring(false), ball(k, 0, 0, r, URANUS),
    stroke(`M${n(-r * 0.94)} ${n(-r * 0.3)}Q0 ${n(r * 0.02)} ${n(r * 0.94)} ${n(-r * 0.3)}M${n(-r * 0.94)} ${n(r * 0.3)}Q0 ${n(r * 0.62)} ${n(r * 0.94)} ${n(r * 0.3)}`, '#5fa9b4', 4, 'opacity=".7"'), ring(true));
}

export const PUZZLE_ART = {
  'venus-cool': (k) => backdrop(3) + sunAtLeft(k)
    + ball(k, 520, 235, 150, ['#c7f0ff', '#3f8fc4', '#123c64'])
    + path('M470 150q46 -26 92 6q20 38 -26 52q-62 8 -66 -58ZM500 270q58 -14 84 26q-14 50 -62 46q-44 -28 -22 -72Z', '#a98556')
    + night(520, 235, 150)
    + [[402, 160, 1.3], [382, 226, 1.5], [400, 296, 1.3], [446, 116, 1], [448, 344, 1]].map(([x, y, s]) => puff(x, y, s, '#ffffff')).join('')
    + [[120, 150, 318, 156, 208, 78], [96, 226, 306, 226, 176, 292], [120, 312, 318, 304, 214, 392]].map(([a, b, c, d, e, f]) => arrow(a, b, c, d, SUN) + arrow(c, d, e, f, '#fff1c4', 6)).join('')
    + text(590, 48, 'Sunny-side clouds') + text(590, 428, 'Sea stays cool'),

  'venus-steam': (k) => backdrop(5) + sunAtLeft(k)
    + circle(520, 235, 186, k.rad([[0.55, '#ffcf9a', 0.75], [1, '#ff9a5a', 0]]))
    + ball(k, 520, 235, 150, ['#ffdf9e', '#e07a36', '#5e2212'])
    + night(520, 235, 150)
    + [[640, 160, 1.3], [660, 230, 1.5], [640, 300, 1.3], [590, 112, 1], [590, 352, 1]].map(([x, y, s]) => puff(x, y, s, '#d9dfee')).join('')
    + arrow(110, 176, 352, 184, SUN) + arrow(96, 236, 346, 236, SUN) + arrow(110, 300, 352, 292, SUN)
    + stroke('M556 200Q604 196 612 218', '#ff6f52', 8) + arrow(612, 218, 566, 238, '#ff6f52', 8)
    + stroke('M556 268Q604 264 612 286', '#ff6f52', 8) + arrow(612, 286, 566, 306, '#ff6f52', 8)
    + text(560, 42, 'Night-side clouds') + text(560, 434, 'Heat stays in, no rain'),

  'venus-tides': (k) => backdrop(7) + sunAtLeft(k)
    + group('transform="translate(500 225) rotate(-24)"', oval(0, 0, 206, 150, '#ffd98f', 'opacity=".22"'), oval(0, 0, 206, 150, 'none', 'stroke="#ffd98f" stroke-width="4"'))
    + group('transform="translate(500 225) rotate(12)"', oval(0, 0, 122, 104, k.rad([[0, VENUS[0]], [0.5, VENUS[1]], [1, VENUS[2]]], [0.36, 0.34, 0.75])))
    + arcArrow(500, 225, 78, 210, 330, '#ffffff', 9) + arcArrow(500, 225, 176, 330, 210, '#7fd4ff', 9)
    + text(500, 236, 'Rock tide', { fill: '#2a1406', size: 28 }) + text(600, 40, 'Air tide', { fill: '#9fdcff' })
    + text(152, 420, 'Sun pulls and heats', { size: 28 }),

  'venus-impact': (k) => backdrop(9)
    + ball(k, 500, 235, 140, VENUS)
    + k.glow(392, 146, 110, '#ffb45a', 1) + ball(k, 300, 84, 46, ROCK)
    + stroke('M120 8L236 52M96 44L228 78M150 -14L250 34', '#ffc98c', 5, 'opacity=".6"')
    + arrow(334, 104, 392, 146, '#ffdf9e', 9)
    + arcArrow(500, 235, 176, 330, 262, '#ffffff', 9) + text(706, 90, 'Old spin')
    + arcArrow(500, 235, 176, 70, 128, '#ffb648', 9) + text(300, 428, 'Changed spin', { fill: '#ffd79b' }),

  'uranus-impact': (k) => backdrop(11)
    + uranus(k, 210, 250, 82, 8) + ball(k, 92, 92, 34, ROCK) + stroke('M14 34L54 62M30 14L68 46', '#ffc98c', 5, 'opacity=".6"')
    + k.glow(152, 188, 76, '#ffb45a', 1) + arrow(114, 118, 154, 172, '#ffdf9e', 8)
    + arrow(366, 240, 446, 240, '#9fdcff', 10)
    + uranus(k, 616, 240, 82, 98) + text(210, 428, 'Before') + text(616, 428, 'After'),

  'uranus-moon': (k) => backdrop(13)
    + [[132, 12, 62, 104], [386, 52, 62, 132], [654, 98, 62, 0]].map(([x, tilt, r, orbit], i) => uranus(k, x, 230, r * 0.86, tilt)
      + (orbit ? group(`transform="translate(${x} 230) rotate(${tilt})"`, oval(0, 0, orbit, orbit * 0.3, 'none', 'stroke="#ffc77b" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"'), circle(orbit * 0.94, orbit * 0.1, 15, '#ffc77b')) : '')
      + text(x, 428, ['Start', 'Tipping', 'Moon gone'][i])).join('')
    + arrow(234, 88, 288, 88, '#9fdcff', 8) + arrow(520, 88, 574, 88, '#9fdcff', 8)
    + circle(720, 142, 14, 'none', 'stroke="#ffc77b" stroke-width="4" stroke-dasharray="4 6"') + arrow(708, 160, 690, 186, '#ffc77b', 6),

  'mercury-dance': (k) => {
    // Real 3:2 timing on a real Kepler ellipse. The flag starts facing the Sun.
    const [e, a] = [0.206, 128];
    const b = a * Math.sqrt(1 - e * e);
    const lap = (offset, x0, name) => {
      const sun = [x0 + a * e, 210];
      const stops = [0, 0.25, 0.5, 0.75].map((share) => {
        const E = solveKepler(share * TAU, e);
        const [x, y] = [sun[0] + a * (Math.cos(E) - e), sun[1] - b * Math.sin(E)];
        const turn = Math.PI + (offset + share) * 1.5 * TAU;
        return { x, y, fx: Math.cos(turn), fy: -Math.sin(turn) };
      });
      return oval(x0, 210, a, b, 'none', 'stroke="#7f95b8" stroke-width="3"') + k.glow(...sun, 60, SUN, 0.8) + circle(...sun, 22, SUN)
        + stops.map(({ x, y, fx, fy }) => ball(k, x, y, 23, ROCK)
          + stroke(`M${n(x)} ${n(y)}L${n(x + fx * 40)} ${n(y + fy * 40)}`, FLAG, 6) + circle(x + fx * 42, y + fy * 42, 8, FLAG)).join('')
        + text(x0, 428, name);
    };
    return backdrop(15) + lap(0, 200, 'Year 1') + lap(1, 590, 'Year 2');
  },

  'seasons-lean': (k) => backdrop(17)
    + rect(0, 0, 26, 450, SUN) + k.glow(0, 225, 170, SUN, 0.5) + times(3, (i) => arrow(40, 110 + i * 105, 92, 110 + i * 105, SUN, 6))
    + [['Venus', 2.6, VENUS, 190], ['Earth', 23.4, ['#bfe9ff', '#2f86d6', '#0c2f63'], 416], ['Uranus', 82.2, URANUS, 656]].map(([name, lean, colors, x]) => {
      const r = 84;
      return axisLine(x, 210, r * 1.4, -lean) + ball(k, x, 210, r, colors)
        + group(`transform="translate(${x} 210) rotate(${-lean})"`, stroke(`M${-r} 0H${r}`, '#ffffff', 4, 'opacity=".75"'))
        + night(x, 210, r) + text(x, 392, name) + text(x, 430, `${lean}°`, { fill: '#ffd79b', size: 28 });
    }).join(''),

  'long-years': (k) => backdrop(19)
    + k.glow(40, 420, 190, SUN, 0.8) + circle(40, 420, 58, SUN)
    + [[190, -45, 29.8, 20, ['#bfe9ff', '#2f86d6', '#0c2f63'], 'Earth', '#bfe3ff'], [370, -35, 13.1, 40, ['#fff0d6', '#c98d5c', '#6e4327'], 'Jupiter', '#ffd9b0'], [620, -25, 5.4, 28, ['#bfe0ff', '#3f7fe0', '#12306f'], 'Neptune', '#a9c9ff']].map(([r, degrees, speed, size, colors, name, ink]) => {
      const angle = degrees * RAD;
      const [x, y] = [40 + Math.cos(angle) * r, 420 + Math.sin(angle) * r];
      const reach = size + speed * 3.6;
      return stroke(`M${40 + r} 420A${r} ${r} 0 0 0 40 ${420 - r}`, '#6f86ab', 3)
        + arrow(x, y, x + Math.sin(angle) * reach, y - Math.cos(angle) * reach, ink, 7) + ball(k, x, y, size, colors)
        + text(x + size + 14, y + 12, name, { anchor: 'start', fill: ink });
    }).join(''),

  'many-days': (k) => {
    const [x, y, r] = [250, 215, 160];
    const clip = k.clip(`<circle cx="${x}" cy="${y}" r="${r}"/>`);
    const bands = ['#e8c8a0', '#b87a50', '#f4e4c8', '#c98d5c', '#f4e4c8', '#b87a50', '#e8c8a0'];
    return backdrop(21) + group(clip, bands.map((color, i) => rect(x - r, y - r + (i * r * 2) / 7, r * 2, (r * 2) / 7 + 1, color)).join(''), rect(x - r, y - r, r * 2, r * 2, k.lin([[0, '#000', 0], [1, '#050814', 0.6]], [0, 0, 1, 0.3])))
      + [[-114, 52], [-46, 104], [0, 168], [46, 92], [114, 60]].map(([dy, reach]) => arrow(x - reach / 2, y + dy, x + reach / 2, y + dy, '#1c2f6b', 8)).join('')
      + ball(k, 600, y, 104, ROCK) + [[-62, 66], [0, 104], [62, 66]].map(([dy, reach]) => arrow(600 - reach / 2, y + dy, 600 + reach / 2, y + dy, '#fff1c4', 8)).join('')
      + text(250, 428, 'Stripes slide') + text(600, 428, 'Ground turns as one', { size: 28 });
  },

  'greenhouse-loop': (k) => backdrop(23)
    + k.glow(400, 235, 190, '#ff7b4a', 0.55)
    + arcArrow(400, 238, 148, -58, 12, '#ffd79b', 10) + arcArrow(400, 238, 148, 62, 112, '#ffd79b', 10) + arcArrow(400, 238, 148, 162, 222, '#ffd79b', 10)
    + [[400, 78, 'Gets warmer', '#7d2f24'], [600, 336, 'More steam', '#24507a'], [200, 336, 'Traps heat', '#6b4a1c']].map(([x, y, words, fill]) => rect(x - 122, y - 40, 244, 80, fill, 'rx="40" stroke="#ffffff" stroke-opacity=".45" stroke-width="3"') + text(x, y + 11, words)).join(''),

  'water-loss': (k) => {
    const atom = (x, y, r, fill, name, ink = '#0b1428') => circle(x, y, r, fill) + text(x, y + r * 0.36, name, { fill: ink, size: r * 1.05 });
    return rect(0, 0, 800, 450, k.lin([[0, '#050a18'], [0.55, '#1b2a4c'], [1, '#c98a4c']]))
      + starfield(seeded(25), 40, { height: 170, color: '#d4eaff' })
      + stroke('M120 0q-14 20 0 40t0 40t0 40t0 40t0 32', '#c9a2ff', 7) + text(150, 50, 'Ultraviolet', { anchor: 'start', fill: '#e0caff' })
      + stroke('M168 262L228 244M168 262L190 312', '#dfe9ff', 9) + atom(168, 262, 38, '#ff8f7a', 'O') + atom(236, 240, 24, '#e8f4ff', 'H') + atom(196, 324, 27, '#ffc65c', 'D')
      + arrow(300, 252, 372, 252, '#dfe9ff', 8)
      + atom(480, 196, 24, '#e8f4ff', 'H') + arrow(492, 162, 536, 46, '#8fe0ff', 8) + text(560, 74, 'Escapes', { anchor: 'start', fill: '#b9ecff' })
      + atom(480, 316, 27, '#ffc65c', 'D') + arrow(480, 352, 480, 404, '#ffd79b', 7) + text(522, 326, 'Mostly stays', { anchor: 'start', fill: '#ffe3b0' });
  },
};

export function drawPuzzle(id, alt) {
  const k = kit(`puzzle-${id}`);
  return k.wrap(PUZZLE_ART[id](k), { alt });
}

// ---- Labs: redrawn whenever a slider moves -----------------------------------------------

/** Looking down on the north side. A flag on the planet shows noon and midnight. */
export function drawDayLab(clocks, days, { colors = VENUS, alt = '' } = {}) {
  const k = kit('day-lab');
  const { orbit, flag, sunUp } = dayLabState(clocks, days);
  const [cx, cy, far, r] = [230, 190, 122, 34];
  const [x, y] = [cx + Math.cos(orbit) * far, cy - Math.sin(orbit) * far];
  const [fx, fy] = [Math.cos(flag), -Math.sin(flag)];
  const sunSide = Math.atan2(cy - y, cx - x) / RAD;
  const dark = path(`M0 ${-r}A${r} ${r} 0 0 0 0 ${r}Z`, '#030712', 'opacity=".72"');
  const body = rect(0, 0, 460, 380, SKY) + starfield(seeded(31), 45, { width: 460, height: 380, color: '#d4eaff' })
    + circle(cx, cy, far, 'none', 'stroke="#6f86ab" stroke-width="2"')
    + k.glow(cx, cy, 78, SUN, 0.8) + circle(cx, cy, 28, SUN)
    + stroke(`M${n(x - r - 10)} ${n(y)}H${n(x - r - 34)}`, '#9fdcff', 3) + path(starPoints(x - r - 48, y, 11), '#9fdcff')
    + ball(k, x, y, r, colors) + group(`transform="translate(${n(x)} ${n(y)}) rotate(${n(sunSide)})"`, dark)
    + stroke(`M${n(x)} ${n(y)}L${n(x + fx * 52)} ${n(y + fy * 52)}`, '#0a1226', 10) + stroke(`M${n(x)} ${n(y)}L${n(x + fx * 52)} ${n(y + fy * 52)}`, FLAG, 5)
    + circle(x + fx * 54, y + fy * 54, 9, sunUp ? '#fff1c4' : FLAG, `stroke="${FLAG}" stroke-width="4"`);
  return k.wrap(body, { width: 460, height: 380, alt });
}

function starPoints(x, y, r) {
  return `${times(10, (i) => {
    const a = (i / 10) * TAU - Math.PI / 2;
    const reach = i % 2 ? r * 0.42 : r;
    return `${i ? 'L' : 'M'}${n(x + Math.cos(a) * reach)} ${n(y + Math.sin(a) * reach)}`;
  })}Z`;
}

/** Side view with the Sun far to the left. The lean swings toward us, the Sun, away and back. */
export function drawSeasonLab(tilt, season, { colors = URANUS, alt = '' } = {}) {
  const k = kit('season-lab');
  const lean = leanFromUpright(tilt) * RAD;
  const [cx, cy, r] = [250, 180, 112];
  // Axis direction: x to the right, y up, z toward the reader. Sunlight arrives from −x.
  const [ax, ay, az] = [-Math.sin(lean) * Math.sin(season * TAU), Math.cos(lean), Math.sin(lean) * Math.cos(season * TAU)];
  const flat = Math.hypot(ax, ay);
  const turn = Math.atan2(ax, ay) / RAD;
  const ring = (latitude, color, width) => {
    const [half, centre] = [r * Math.cos(latitude * RAD), r * Math.sin(latitude * RAD) * flat];
    return oval(0, -centre, half, half * Math.abs(az), 'none', `stroke="${color}" stroke-width="${width}"`);
  };
  const overhead = overheadLatitude(tilt, season);
  const pole = (sign) => stroke(`M0 ${n(-sign * r * flat)}L0 ${n(-sign * r * 1.36 * flat)}`, '#f4f7ff', 5);
  const body = rect(0, 0, 460, 360, SKY) + starfield(seeded(37), 40, { width: 460, height: 360, color: '#d4eaff' })
    + rect(0, 0, 16, 360, SUN) + k.glow(0, 180, 120, SUN, 0.5) + times(3, (i) => arrow(26, 110 + i * 70, 86, 110 + i * 70, SUN, 5))
    + group(`transform="translate(${cx} ${cy}) rotate(${n(turn)})"`, pole(1), pole(-1))
    + ball(k, cx, cy, r, colors)
    + group(`transform="translate(${cx} ${cy}) rotate(${n(turn)})"`, ring(0, '#ffffff', 4), Math.abs(overhead) > 0.5 ? ring(overhead, FLAG, 4) : '')
    + night(cx, cy, r) + circle(cx - r, cy, 8, FLAG, 'stroke="#0a1226" stroke-width="3"');
  return k.wrap(body, { width: 460, height: 360, alt });
}
