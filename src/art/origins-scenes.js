// Original schematic drawings for Cosmic Origins, four nebulae and the planet
// systems. Labels stay short and large because phones shrink the whole picture.
// Scenes set before the first stars never have stars in the background.

import { W, H, seeded, n, times, path, stroke, circle, oval, rect, group, label, smooth, starfield } from './kit.js';
import { SYSTEM_VIEW } from '../lib/cosmos.js';

const TAU = Math.PI * 2;
export const TAG = Object.freeze({ size: 26, height: 40, letter: 13.8, pad: 28, corner: 20 });
const tag = (x, y, text) => {
  const width = text.length * TAG.letter + TAG.pad;
  return rect(x - width / 2, y - 28, width, TAG.height, '#0a1328', `rx="${TAG.corner}" opacity="0.88"`) + label(x, y, text, { size: TAG.size });
};
const pointer = (x1, y1, x2, y2) => stroke(`M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`, '#ffb648', 3) + circle(x2, y2, 5, '#ffb648');
const arrow = (x1, y1, x2, y2, color = '#ffd28e', width = 5, extra = '') => {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const wing = (turn) => `${n(x2 - Math.cos(angle + turn) * width * 3.2)} ${n(y2 - Math.sin(angle + turn) * width * 3.2)}`;
  return stroke(`M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}M${wing(0.6)}L${n(x2)} ${n(y2)}L${wing(-0.6)}`, color, width, extra);
};
const dots = (random, count, make) => times(count, () => { const [x, y, r, color, opacity] = make(); return circle(x, y, r, color, `opacity="${n(opacity)}"`); });
const space = (k, random, count = 90, inner = '#14204a', outer = '#040814') => rect(0, 0, W, H, k.rad([[0, inner], [1, outer]], [0.5, 0.5, 0.75])) + starfield(random, count);
const dark = (k, inner = '#0e1430', outer = '#03050e') => rect(0, 0, W, H, k.rad([[0, inner], [1, outer]], [0.5, 0.5, 0.8]));
const spikes = (x, y, r, color = '#ffffff', width = 2) => stroke(`M${n(x - r)} ${n(y)}h${n(r * 2)}M${n(x)} ${n(y - r)}v${n(r * 2)}`, color, width, 'opacity="0.8"');
const star = (k, x, y, r, color, reach = 5) => k.glow(x, y, r * reach, color, 0.85) + circle(x, y, r, '#ffffff');

/** A small galaxy: a warm middle, two arms of dots and a soft disk. */
function swirl(k, random, x, y, size, { tilt = 0.6, roll = -18, arm = '#a9c6ff', core = '#ffe2a8', grain = 120 } = {}) {
  return group(`transform="translate(${n(x)} ${n(y)}) rotate(${roll}) scale(1 ${tilt})"`,
    circle(0, 0, size * 1.1, k.rad([[0, arm, 0.5], [1, arm, 0]])),
    dots(random, grain, () => {
      const t = random.next() ** 0.8;
      const angle = t * 5.2 + (random.next() > 0.5 ? Math.PI : 0);
      const r = size * (0.14 + 0.86 * t);
      const drift = size * 0.09;
      return [Math.cos(angle) * r + random.range(-drift, drift), Math.sin(angle) * r + random.range(-drift, drift), random.range(size * 0.008, size * 0.024) + 0.4, random.pick(['#ffffff', arm, '#ffd0dc']), random.range(0.5, 1)];
    })) + k.glow(x, y, size * 0.45, core, 0.95);
}

const puff = (k, random, x, y, size, color, count = 40) => times(5, (i) => {
  const angle = (i / 5) * TAU + 0.4;
  return k.glow(x + Math.cos(angle) * size * 0.42, y + Math.sin(angle) * size * 0.3, size * 0.8, color, 0.5);
}) + dots(random, count, () => { const angle = random.next() * TAU; const r = random.next() ** 0.7 * size; return [x + Math.cos(angle) * r, y + Math.sin(angle) * r * 0.75, random.range(0.8, 2.4), '#ffe9cf', random.range(0.3, 0.9)]; });

// ---- One drawing per chapter --------------------------------------------------------

const PATCH = Object.freeze([[-2, -1, '#ffd36e'], [1, 1, '#8fe3b4'], [2, -1.5, '#c9a6ff'], [-1.5, 1.5, '#8fc4ff'], [0.4, -0.3, '#ff9a8a']]);

function patch(k, x, width, step, { sky, line, plain, dot }) {
  const [top, height] = [72, 300];
  const [cx, cy] = [x + width / 2, top + height / 2];
  const count = Math.ceil(width / step / 2) + 1;
  const lines = times(count * 2 + 1, (i) => {
    const off = (i - count + 0.5) * step;
    return `M${n(cx + off)} ${top}v${height}M${x} ${n(cy + off)}h${width}`;
  });
  const random = seeded(11);
  const spots = times((count * 2 + 1) ** 2, (i) => {
    const px = cx + ((i % (count * 2 + 1)) - count + random.range(-0.3, 0.3)) * step;
    const py = cy + (Math.floor(i / (count * 2 + 1)) - count + random.range(-0.3, 0.3)) * step;
    return px > x - 8 && px < x + width + 8 && py > top - 8 && py < top + height + 8 ? circle(px, py, dot * 0.55, plain, 'opacity="0.75"') : '';
  });
  return group(k.clip(rect(x, top, width, height, '#fff', 'rx="22"')), rect(x, top, width, height, sky), stroke(lines, line, 1.5, 'opacity="0.5"'), spots,
    PATCH.map(([dx, dy, color]) => circle(cx + dx * step, cy + dy * step, dot, color)));
}

export const ORIGINS_SCENES = {
  expansion(k) {
    return dark(k)
      + patch(k, 24, 364, 24, { sky: k.rad([[0, '#ffdf9a'], [0.6, '#f08a4a'], [1, '#a83a3a']], [0.5, 0.5, 0.8]), line: '#fff0c8', plain: '#fff6df', dot: 7 })
      + patch(k, 412, 364, 62, { sky: '#0a1230', line: '#5f7fc0', plain: '#c4d4f4', dot: 7 })
      + tag(400, 48, 'No edge and no centre') + tag(206, 420, 'Long ago: hot, dense') + tag(594, 420, 'Today: cool, spread out');
  },
  inflation(k) {
    const random = seeded(35);
    const big = oval(620, 208, 118, 160, '#fff');
    return dark(k, '#241a4a', '#07051a')
      + path('M130 212C310 204 350 54 620 48V368C350 362 310 252 130 240Z', '#8f7ae0', 'opacity="0.16"')
      + stroke('M130 212C310 204 350 54 620 48M130 240C310 252 350 362 620 368', '#c9b8ff', 4, 'stroke-dasharray="4 14"')
      + oval(620, 208, 118, 160, k.rad([[0, '#ffd9a8'], [0.7, '#e08a6a'], [1, '#8a4a7a']]))
      + group(`${k.clip(big)} opacity="0.35"`, times(46, () => oval(random.range(510, 730), random.range(56, 360), random.range(8, 26), random.range(5, 12), random.pick(['#fff2d8', '#a84a6a']))))
      + k.glow(130, 226, 46, '#ffd9a8', 0.9) + oval(130, 226, 9, 14, '#fff2d8')
      + tag(214, 62, 'An idea, not proven') + tag(130, 318, 'Tiny patch') + tag(606, 424, 'Huge and almost smooth');
  },
  'first-nuclei'(k) {
    // 14 protons and 2 neutrons end as 12 hydrogen nuclei and 1 helium nucleus: 12 to 4 by mass.
    const [red, blue] = [k.rad([[0, '#ffc2b0'], [1, '#e0533f']], [0.35, 0.3, 0.8]), k.rad([[0, '#d0e4ff'], [1, '#4a7fe0']], [0.35, 0.3, 0.8])];
    const random = seeded(75);
    const spot = (left, i) => [left + (i % 4) * 78 + random.range(-13, 13), 62 + Math.floor(i / 4) * 52 + random.range(-9, 9)];
    const loose = times(16, (i) => circle(...spot(78, i), 17, i === 5 || i === 10 ? blue : red));
    const ring = [0, 1, 2, 3, 4, 7, 8, 11, 12, 13, 14, 15];
    const after = ring.map((i) => circle(...spot(488, i), 17, red)).join('');
    const helium = k.glow(605, 140, 88, '#ffe08a', 0.75) + circle(590, 125, 21, red) + circle(620, 155, 21, red) + circle(620, 125, 21, blue) + circle(590, 155, 21, blue);
    return dark(k, '#5a2a1c', '#180a10') + loose + after + helium + arrow(368, 140, 436, 140)
      + tag(195, 292, 'Protons and neutrons') + tag(605, 292, 'Hydrogen and helium')
      + label(60, 344, 'Shares by mass', { size: 24, anchor: 'start' })
      + rect(60, 360, 510, 52, '#e0634a') + rect(570, 360, 170, 52, '#f2c14e')
      + label(315, 395, 'Hydrogen 75%', { size: 26 }) + label(655, 395, 'Helium 25%', { size: 26, fill: '#1c1408' });
  },
  'first-light'(k) {
    const random = seeded(380);
    const zigzag = (y) => { let [x, py] = [18, y]; const points = [[x, py, 1]]; while (x < 330) { x += random.range(22, 44); py = y + random.range(-34, 34); points.push([x, py, 1]); } return stroke(smooth(points, false), '#fff3c4', 4); };
    const atom = (x, y) => circle(x, y, 21, 'none', 'stroke="#8fc4ff" stroke-width="2" opacity="0.8"') + circle(x, y, 7, '#ff8a6a') + circle(x + 21, y, 4.500, '#bfe0ff');
    const map = oval(600, 146, 132, 66, '#fff');
    return rect(0, 0, W, H, k.lin([[0, '#f0a04a'], [0.38, '#c0603a'], [0.52, '#3a1c34'], [0.62, '#0c1230'], [1, '#060a1c']], [0, 0, 1, 0]))
      + dots(random, 90, () => [random.next() ** 1.2 * 380, random.next() * H, random.range(3, 6), '#cfe6ff', random.range(0.4, 0.9)])
      + zigzag(120) + zigzag(210) + zigzag(300)
      + [250, 300, 350].map((y) => arrow(430, y, 772, y, '#fff3c4', 4)).join('')
      + [[476, 275], [566, 325], [650, 275], [728, 325]].map(([x, y]) => atom(x, y)).join('')
      + group(k.clip(map), rect(460, 78, 280, 136, '#4f7fb8'), times(170, () => oval(random.range(466, 734), random.range(80, 212), random.range(4, 15), random.range(3, 8), random.pick(['#f0a85a', '#ffe0a0', '#2f5a9a', '#8fb8d8', '#d86a4a']), 'opacity="0.6"')))
      + tag(600, 50, 'All-sky map of old light') + tag(182, 420, 'Fog: light is stuck') + tag(600, 420, 'Clear: light is free');
  },
  'first-stars'(k) {
    const random = seeded(3);
    return dark(k, '#141a3c', '#02040c')
      + [[90, 110, 70], [230, 210, 86], [110, 300, 66], [330, 110, 60]].map(([x, y, r]) => k.glow(x, y, r, '#5a6aa8', 0.5)).join('')
      + dots(random, 120, () => [random.range(10, 420), random.range(20, 370), random.range(0.8, 2), '#7f8fc8', random.range(0.2, 0.5)])
      + [[560, 170, 200, '#7fa8ff'], [690, 260, 150, '#9fb8ff'], [480, 300, 130, '#8f9fff']].map(([x, y, r, color]) => k.glow(x, y, r, color, 0.6)).join('')
      + [[560, 170, 15], [690, 262, 11], [486, 300, 9], [650, 104, 7]].map(([x, y, r]) => star(k, x, y, r, '#cfe0ff', 6) + spikes(x, y, r * 4.500, '#eaf2ff', 3)).join('')
      + tag(180, 420, 'Dark gas gathers') + tag(600, 420, 'First stars light up');
  },
  'first-galaxies'(k) {
    const random = seeded(14);
    const small = [[110, 60], [150, 118], [96, 178], [160, 236], [104, 294], [152, 350]];
    const middle = [[372, 92], [398, 208], [372, 322]];
    const branch = (from, to) => stroke(`M${from[0] + 26} ${from[1]}C${from[0] + 130} ${from[1]} ${to[0] - 130} ${to[1]} ${to[0] - 38} ${to[1]}`, '#7f9ae0', 4, 'opacity="0.55"');
    return space(k, random, 70)
      + small.map((from, i) => branch(from, middle[Math.floor(i / 2)])).join('') + middle.map((from) => branch([from[0] + 14, from[1]], [566, 206])).join('')
      + small.map(([x, y], i) => puff(k, random, x, y, 24, i % 2 ? '#a9c6ff' : '#ffc8a8', 16)).join('')
      + middle.map(([x, y], i) => swirl(k, random, x, y, 42, { roll: i * 40 - 30, grain: 50 })).join('')
      + swirl(k, random, 648, 206, 122, { grain: 240 })
      + tag(130, 424, 'Small galaxies') + tag(388, 424, 'They merge') + tag(648, 424, 'Bigger galaxy');
  },
  reionization(k) {
    const random = seeded(61);
    const bubbles = [[90, 120, 26], [170, 250, 34], [70, 330, 22], [260, 110, 48], [300, 300, 62], [420, 180, 84], [450, 340, 78], [560, 90, 96], [590, 270, 124], [720, 180, 140], [730, 350, 124], [690, 40, 90]];
    return rect(0, 0, W, H, k.lin([[0, '#7a5a78'], [0.5, '#5a4a78'], [0.85, '#0a1026'], [1, '#0a1026']], [0, 0, 1, 0]))
      + bubbles.map(([x, y, r]) => circle(x, y, r + 5, '#c9a6ff', 'opacity="0.35"')).join('')
      + bubbles.map(([x, y, r]) => circle(x, y, r, '#0a1026')).join('')
      + bubbles.map(([x, y, r]) => k.glow(x, y, r * 0.8, '#8fb4ff', 0.5) + dots(random, 9, () => [x + random.range(-9, 9), y + random.range(-6, 6), random.range(1, 2.6), '#fff4da', 1])).join('')
      + tag(166, 420, 'Hazy hydrogen gas') + tag(622, 420, 'Bubbles join up');
  },
  'milky-way'(k) {
    const random = seeded(92);
    const chip = (x, symbol, color) => rect(x - 27, 330, 54, 50, color, 'rx="12"') + label(x, 364, symbol, { size: 28, fill: '#10131f' });
    const source = (x, text, chips, color) => chips.map((symbol, i) => chip(x + (i - (chips.length - 1) / 2) * 62, symbol, color)).join('') + label(x, 418, text, { size: 22 });
    const rays = times(14, (i) => { const angle = (i / 14) * TAU; const r = i % 2 ? 78 : 56; return `M${n(650 + Math.cos(angle) * 20)} ${n(110 + Math.sin(angle) * 20)}L${n(650 + Math.cos(angle) * r)} ${n(110 + Math.sin(angle) * r)}`; });
    return space(k, random, 80)
      + puff(k, random, 150, 110, 58, '#d88ac0') + star(k, 400, 104, 24, '#ffd27a', 4)
      + k.glow(650, 110, 110, '#ff8a5a', 0.7) + stroke(rays, '#ffd9a8', 4) + circle(650, 110, 18, '#fffaf0')
      + arrow(234, 104, 310, 104) + arrow(490, 104, 560, 104)
      + stroke('M596 218C540 286 270 288 210 226', '#ffd28e', 5) + arrow(216, 234, 196, 210)
      + tag(98, 212, 'Gas cloud') + tag(400, 196, 'Star') + tag(690, 212, 'Explosion')
      + source(100, 'Big Bang', ['H', 'He'], '#9fd0ff') + source(300, 'Sun-like stars', ['C'], '#ffd27a') + source(500, 'Exploding stars', ['O', 'Fe'], '#ffa27a') + source(700, 'Neutron stars', ['Au'], '#d8b8ff');
  },
  'solar-nebula'(k) {
    const random = seeded(4567);
    const disk = (x, y, rx, ry, count) => oval(x, y, rx, ry, k.rad([[0, '#ffe2a8', 0.95], [0.4, '#d8905a', 0.7], [1, '#6a4a7a', 0.05]]))
      + dots(random, count, () => { const angle = random.next() * TAU; const r = random.range(0.25, 0.97); return [x + Math.cos(angle) * rx * r, y + Math.sin(angle) * ry * r, random.range(0.9, 2.400), '#ffe9cf', random.range(0.4, 1)]; });
    return space(k, random, 80)
      + puff(k, random, 134, 200, 92, '#9a7ad0', 110)
      + arrow(236, 200, 282, 200) + disk(392, 200, 98, 56, 110) + k.glow(392, 200, 46, '#ffd9a0', 0.8)
      + stroke('M322 122A104 40 0 0 1 456 118', '#8fc4ff', 5) + arrow(448, 114, 468, 126, '#8fc4ff') + stroke('M462 280A104 40 0 0 1 328 284', '#8fc4ff', 5) + arrow(336, 288, 316, 276, '#8fc4ff')
      + arrow(502, 200, 548, 200) + disk(670, 200, 118, 28, 150) + star(k, 670, 200, 17, '#ffd27a', 4)
      + tag(134, 420, 'Gas cloud') + tag(392, 420, 'Spins and flattens') + tag(670, 420, 'Sun and disk');
  },
  planets(k) {
    const random = seeded(108);
    const stripes = k.clip(circle(556, 206, 72, '#fff'));
    return space(k, random, 60) + k.glow(0, 206, 230, '#ffcf7a', 0.95) + circle(-20, 206, 66, '#fff2c8')
      + oval(-20, 206, 400, 126, 'none', 'stroke="#c08a5a" stroke-width="20" opacity="0.18"') + oval(-20, 206, 720, 190, 'none', 'stroke="#7fa8d8" stroke-width="26" opacity="0.14"')
      + dots(random, 60, () => [random.range(84, 380), random.range(76, 370), random.range(1.500, 5), random.pick(['#b07a5a', '#8a6a5a', '#d0a07a']), 0.9])
      + dots(random, 90, () => [random.range(420, 790), random.range(76, 370), random.range(1.500, 4.500), random.pick(['#dff4ff', '#a9d4f0', '#ffffff']), 0.85])
      + stroke('M400 70V380', '#bfe8ff', 4, 'stroke-dasharray="3 14"')
      + circle(238, 236, 66, '#6a4a3a') + circle(238, 236, 58, k.rad([[0, '#ffb04a'], [1, '#b8482f']])) + circle(238, 236, 28, k.rad([[0, '#fff6d0'], [1, '#e8c86a']]))
      + group(stripes, rect(480, 130, 160, 160, '#e0bd90'), times(6, (i) => rect(480, 140 + i * 26, 160, 11, i % 2 ? '#b8825a' : '#f4e2c4')), oval(584, 236, 18, 9, '#c0604a'))
      + oval(718, 268, 62, 16, 'none', 'stroke="#e8d8b0" stroke-width="8" opacity="0.75"') + circle(718, 268, 34, k.lin([[0, '#f0dca8'], [1, '#b89058']])) + stroke('M656 268A62 16 0 0 0 780 268', '#e8d8b0', 8, 'opacity="0.9"')
      + pointer(238, 128, 238, 232) + tag(238, 116, 'Metal core') + tag(400, 46, 'Snow line') + tag(190, 424, 'Rock and metal') + tag(600, 424, 'Rock, ice and gas');
  },
};

// ---- Four nebulae -------------------------------------------------------------------

export const EXOTIC_NEBULA_SCENES = {
  'helix-nebula'(k) {
    const random = seeded(7293);
    const ringFill = k.rad([[0, '#1f8f9a', 0.25], [0.42, '#5fd8d0', 0.5], [0.62, '#ffb27a', 0.75], [0.82, '#e0503f', 0.7], [1, '#a82a30', 0]]);
    const knots = times(84, (i) => {
      const angle = (i / 84) * TAU + random.range(-0.03, 0.03);
      const r = random.range(92, 128);
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const [x, y] = [400 + cos * r * 1.1, 218 + sin * r];
      const length = random.range(16, 34);
      return path(`M${n(x - sin * 3)} ${n(y + cos * 3)}L${n(x + cos * length)} ${n(y + sin * length)}L${n(x + sin * 3)} ${n(y - cos * 3)}Z`, '#ffd9a8', 'opacity="0.6"') + circle(x, y, 3, '#fff3dc');
    });
    return space(k, random, 130)
      + group('transform="translate(400 218) rotate(-24)"', oval(0, 0, 226, 164, ringFill)) + group('transform="translate(400 218) rotate(48)"', oval(0, 0, 212, 150, ringFill, 'opacity="0.75"'))
      + knots + k.glow(400, 218, 30, '#dff6ff', 0.9) + circle(400, 218, 5, '#fff')
      + pointer(196, 384, 394, 224) + tag(150, 412, 'Hot, tiny core') + pointer(610, 76, 502, 152) + tag(632, 62, 'Knots point outward');
  },
  'cats-eye-nebula'(k) {
    const random = seeded(6543);
    const loop = (roll, rx, ry, color, width) => group(`transform="translate(400 222) rotate(${roll})"`, oval(0, 0, rx, ry, color, 'fill-opacity="0.2"') + oval(0, 0, rx, ry, 'none', `stroke="${color}" stroke-width="${width}" opacity="0.85"`));
    return space(k, random, 110) + k.glow(400, 222, 230, '#2f7f8a', 0.5)
      + times(11, (i) => circle(400, 222, 92 + i * 11.500, 'none', `stroke="#9fe8e0" stroke-width="2" opacity="${n(0.62 - i * 0.03)}"`))
      + loop(28, 82, 38, '#e0604a', 7) + loop(-34, 78, 34, '#58d8c8', 7) + loop(72, 50, 36, '#bff6ea', 5)
      + k.glow(400, 222, 44, '#ffffff', 0.95) + circle(400, 222, 6, '#fff')
      + pointer(256, 74, 348, 196) + tag(172, 60, 'Bright inner loops') + pointer(560, 392, 520, 330) + tag(600, 418, 'At least 11 faint shells');
  },
  'tarantula-nebula'(k) {
    const random = seeded(2070);
    const legs = times(30, (i) => {
      const angle = (i / 30) * TAU + random.range(-0.12, 0.12);
      const reach = random.range(130, 250);
      const bend = random.range(-0.5, 0.5);
      const [mx, my] = [400 + Math.cos(angle + bend) * reach * 0.55, 220 + Math.sin(angle + bend) * reach * 0.45];
      return stroke(`M${n(400 + Math.cos(angle) * 46)} ${n(220 + Math.sin(angle) * 38)}Q${n(mx)} ${n(my)} ${n(400 + Math.cos(angle) * reach * 1.15)} ${n(220 + Math.sin(angle) * reach * 0.8)}`, random.pick(['#ff7a5a', '#ffb07a', '#ff5a6a', '#ffd0a0']), random.range(2, 8), `opacity="${n(random.range(0.4, 0.8))}"`);
    });
    return space(k, random, 150, '#2a1a40', '#060614')
      + [[330, 190, 200, '#e0504a'], [490, 240, 210, '#d8706a'], [400, 310, 170, '#8a4a9a'], [270, 290, 150, '#5a4a9a']].map(([x, y, r, color]) => k.glow(x, y, r, color, 0.6)).join('')
      + legs + oval(400, 220, 62, 48, '#1c1026', 'opacity="0.75"')
      + dots(random, 90, () => { const angle = random.next() * TAU; const r = random.next() ** 1.500 * 44; return [400 + Math.cos(angle) * r, 220 + Math.sin(angle) * r * 0.8, random.range(1, 3.600), random.pick(['#ffffff', '#cfe0ff', '#9fc0ff']), random.range(0.7, 1)]; }) + k.glow(400, 220, 46, '#cfe0ff', 0.7)
      + pointer(600, 76, 414, 208) + tag(628, 62, 'Star cluster R136') + tag(170, 418, 'Glowing gas threads');
  },
  'lagoon-nebula'(k) {
    const random = seeded(6523);
    return space(k, random, 170, '#3a1838', '#0a0614')
      + [[300, 200, 210, '#e85a94'], [500, 240, 220, '#d84a7a'], [390, 140, 170, '#ffa0b8'], [420, 320, 190, '#7a3a8a'], [620, 180, 150, '#a84a8a']].map(([x, y, r, color]) => k.glow(x, y, r, color, 0.62)).join('')
      + path(smooth([[262, 20], [330, 90], [352, 170], [420, 232], [452, 312], [540, 382], [500, 398], [404, 330], [376, 256], [306, 196], [284, 110], [228, 36]]), '#1c0a1c', 'opacity="0.86"')
      + times(9, (i) => circle(190 + i * 58 + random.range(-16, 16), random.range(110, 340), random.range(3, 7), '#1c0a1c', 'opacity="0.85"'))
      + k.glow(270, 220, 54, '#fff0f4', 0.95) + path('M258 196L284 196L274 220L286 246L256 246L268 220Z', '#ffffff', 'opacity="0.75"')
      + dots(random, 34, () => { const angle = random.next() * TAU; const r = random.next() * 62; return [560 + Math.cos(angle) * r, 216 + Math.sin(angle) * r * 0.8, random.range(1.500, 4), random.pick(['#ffffff', '#cfe0ff', '#a9c6ff']), 1]; }) + k.glow(560, 216, 84, '#a9c6ff', 0.4)
      + pointer(182, 384, 372, 226) + tag(160, 412, 'Dark dust lane') + pointer(640, 82, 574, 196) + tag(660, 62, 'Young stars');
  },
};

// ---- Diagrams that move or depend on data -------------------------------------------------

const outlined = (x, y, text, size = 24) => `<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-weight="700" fill="#f0f5ff" stroke="#050a18" stroke-width="5" paint-order="stroke" stroke-linejoin="round" text-anchor="middle">${text}</text>`;

export const EXPANSION_STEP = 52;

/**
 * Where each galaxy and its name go in the expansion lab. A name sits above or
 * below its galaxy. The side is chosen once per home, so it never jumps while
 * the slider moves: it must be clear at the start and in view at full stretch.
 */
export function expansionLayout(frame) {
  const place = (steps) => [W / 2 + steps[0] * EXPANSION_STEP, H / 2 + steps[1] * EXPANSION_STEP];
  const names = [];
  const drops = new Map();
  for (const galaxy of [...frame.galaxies].sort((a, b) => b.isHome - a.isHome)) {
    const [x, y] = place(galaxy.before);
    const [, farthest] = place(galaxy.before.map((value) => value * 2));
    const text = galaxy.isHome ? 'Home' : galaxy.name;
    const half = text.length * 7;
    const clear = (drop) => {
      const top = y + drop - 20;
      const others = frame.galaxies.filter((other) => other !== galaxy).map((other) => { const [ox, oy] = place(other.before); const [rx, ry] = other.isHome ? [25, 25] : [17, 9]; return [ox - rx, oy - ry, ox + rx, oy + ry]; });
      return farthest + drop - 20 >= 4 && farthest + drop + 6 <= H - 4
        && [...others, ...names].every(([left, high, right, low]) => x + half <= left || x - half >= right || top + 26 <= high || top >= low);
    };
    const sides = galaxy.isHome ? [50, -34] : galaxy.before[1] < 0 ? [-24, 38] : [38, -24];
    const drop = sides.find(clear) ?? sides[0];
    names.push([x - half, y + drop - 20, x + half, y + drop + 6]);
    drops.set(galaxy.id, { text, half, drop });
  }
  return frame.galaxies.map((galaxy) => {
    const [x, y] = place(galaxy.now);
    const [fromX, fromY] = place(galaxy.before);
    const { text, half, drop } = drops.get(galaxy.id);
    return { ...galaxy, x, y, fromX, fromY, text, half, labelY: y + drop };
  });
}

/** Galaxies keep their size and their place on the grid. Only the grid stretches. */
export function expansionScene(k, frame) {
  const step = EXPANSION_STEP * frame.stretch;
  const reach = Math.ceil(W / 2 / step) + 1;
  const grid = times(reach * 2 + 1, (i) => `M${n(W / 2 + (i - reach) * step)} 0V${H}M0 ${n(H / 2 + (i - reach) * step)}H${W}`);
  const placed = expansionLayout(frame);
  return dark(k, '#101a3e', '#060a1a') + stroke(grid, '#5f7fc0', 1.500, 'opacity="0.4"')
    + placed.filter((galaxy) => !galaxy.isHome && frame.stretch > 1.05).map((galaxy) => stroke(`M${n(galaxy.fromX)} ${n(galaxy.fromY)}L${n(galaxy.x)} ${n(galaxy.y)}`, galaxy.color, 4, 'stroke-dasharray="2 10" opacity="0.85"') + circle(galaxy.fromX, galaxy.fromY, 6, 'none', `stroke="${galaxy.color}" stroke-width="2" opacity="0.7"`)).join('')
    + placed.map((galaxy) => k.glow(galaxy.x, galaxy.y, 30, galaxy.color, 0.6) + oval(galaxy.x, galaxy.y, 17, 9, galaxy.color) + circle(galaxy.x, galaxy.y, 6, '#fffaf0')
      + (galaxy.isHome ? circle(galaxy.x, galaxy.y, 24, 'none', 'stroke="#ffffff" stroke-width="3"') : '') + outlined(galaxy.x, galaxy.labelY, galaxy.text)).join('');
}

/** Order and year lengths are real; spacing, sizes and starting points are not. */
export function systemScene(k, frame) {
  const { x, y } = SYSTEM_VIEW;
  const random = seeded(16);
  const ball = (item) => circle(item.x, item.y, item.dot, item.color, 'stroke="#050a18" stroke-width="2"') + circle(item.x - item.dot * 0.3, item.y - item.dot * 0.3, item.dot * 0.35, '#ffffff', 'opacity="0.35"');
  const sun = (item) => (item.beams ? path(`M${n(item.x)} ${n(item.y)}L${n(item.x + 58)} ${n(item.y - 118)}L${n(item.x + 88)} ${n(item.y - 100)}ZM${n(item.x)} ${n(item.y)}L${n(item.x - 58)} ${n(item.y + 118)}L${n(item.x - 88)} ${n(item.y + 100)}Z`, '#8fb4ff', 'opacity="0.55"') : '')
    + k.glow(item.x, item.y, item.r * 2.400, item.color, 0.7) + circle(item.x, item.y, item.r, k.rad([[0, '#fffdf2'], [0.55, item.color], [1, item.color]]));
  const back = (item) => item.behind;
  const front = (item) => !item.behind;
  return space(k, random, 70, '#0e1838', '#03060f')
    + frame.planets.map((planet) => oval(x, y, planet.rx, planet.ry, 'none', `stroke="${planet.color}" stroke-width="2" opacity="0.45"`)).join('')
    + frame.planets.filter(back).map(ball).join('') + frame.stars.filter(back).map(sun).join('') + frame.stars.filter(front).map(sun).join('') + frame.planets.filter(front).map(ball).join('')
    + frame.planets.map((planet) => outlined(planet.x, planet.y - planet.dot - 7, planet.name)).join('');
}

export const SIZE_VIEW = Object.freeze({ width: 800, height: 320, middle: 142, names: 308 });

/** Earth and the measured planets side by side, all at one true scale. */
export function sizeScene(k, strip) {
  return rect(0, 0, SIZE_VIEW.width, SIZE_VIEW.height, '#070f22') + strip.items.map((item) => circle(item.x, SIZE_VIEW.middle, item.r, k.rad([[0, '#ffffff'], [0.3, item.color], [1, item.color]], [0.35, 0.3, 0.9]))
    + label(item.x, SIZE_VIEW.names, item.name, { size: 26 })).join('');
}
