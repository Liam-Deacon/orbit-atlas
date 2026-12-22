// Galaxies, nebulae, black holes and the big ideas. Drawn from what telescopes
// show, simplified by hand. These are diagrams and paintings, not photos.

import { H, W, circle, group, label, n, oval, path, rect, seeded, smooth, starfield, stroke, times } from './kit.js';

const space = (k, random, count = 90, inner = '#0f1a3c', outer = '#03060f') => rect(0, 0, W, H, k.rad([[0, inner], [1, outer]], [0.5, 0.5, 0.75])) + starfield(random, count);
const dust = (random, count, make) => times(count, () => { const [x, y, r, color, opacity] = make(); return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${color}" opacity="${n(opacity)}"/>`; });
const tag = (x, y, text, options = {}) => { const width = text.length * 7.7 + 24; const left = options.anchor === 'start' ? x : x - width / 2; return rect(left, y - 17, width, 25, '#0a1328', 'rx="12.500" opacity="0.8"') + label(left + width / 2, y, text, { size: 14, ...options, anchor: 'middle' }); };
const pointer = (x1, y1, x2, y2) => stroke(`M${x1} ${y1}L${x2} ${y2}`, '#ffb648', 2) + circle(x2, y2, 4, '#ffb648');

/** A spiral seen at an angle: soft arms, dust lanes, stars and pink nurseries. */
function spiral(k, random, { arms = 2, turns = 1.15, size = 190, tilt = 0.5, roll = -18, bar = 0, core = '#ffe2a8', arm = '#8fb4ff', knots = '#ff8fb4', spread = 13, grain = 230, start = 0.16, wind = 1 }) {
  const point = (index, t, off = 0) => {
    const r = (start + (1 - start) * t) * size + off;
    const a = wind * (Math.log((start + (1 - start) * t) / start) / Math.log(1 / start)) * turns * Math.PI * 2 + (index / arms) * Math.PI * 2;
    return [Math.cos(a) * r, Math.sin(a) * r];
  };
  const line = (index, off = 0) => smooth(Array.from({ length: 26 }, (_, i) => point(index, i / 25, off)), false);
  const soft = k.blur(9);
  const wide = times(arms, (i) => stroke(line(i), arm, spread * 2.6, `opacity="0.34" ${soft}`));
  const bright = times(arms, (i) => stroke(line(i), '#e8f0ff', spread * 0.7, `opacity="0.3" ${soft}`));
  const lanes = times(arms, (i) => stroke(line(i, -spread * 0.8), '#1a1024', spread * 0.32, 'opacity="0.5"'));
  const stars = dust(random, grain, () => { const t = random.next() ** 0.8; const [x, y] = point(Math.floor(random.next() * arms), t, random.range(-spread, spread) * 1.2); const knot = random.next() > 0.86; return [x, y, knot ? random.range(1.8, 3.8) : random.range(0.5, 1.7), knot ? knots : random.pick(['#ffffff', '#dfe9ff', arm]), random.range(0.5, 1)]; });
  const barShape = bar ? oval(0, 0, bar, bar * 0.24, core, `opacity="0.85" ${k.blur(5)}`) : '';
  return group(`transform="rotate(${roll}) scale(1 ${tilt})"`, circle(0, 0, size * 1.12, k.rad([[0, arm, 0.36], [1, arm, 0]])), wide, bright, lanes, stars, barShape) + k.glow(0, 0, size * 0.42, core, 0.95) + oval(0, 0, size * 0.13, size * 0.1, '#fffaf0', `opacity="0.92" ${k.blur(3)}`);
}
const put = (x, y, body, scale = 1) => group(`transform="translate(${x} ${y}) scale(${scale})"`, body);
const blob = (k, random, x, y, r, color, count = 60) => k.glow(x, y, r, color, 0.7) + dust(random, count, () => { const a = random.next() * 6.283; const d = random.next() ** 1.4 * r * 0.9; return [x + Math.cos(a) * d, y + Math.sin(a) * d, random.range(0.5, 1.7), random.pick(['#fff', color, '#ffe9cf']), random.range(0.4, 1)]; });

export const GALAXY_SCENES = {
  'milky-way'(k) {
    const random = seeded(7);
    return space(k, random) + put(390, 225, spiral(k, random, { arms: 4, turns: 0.82, size: 212, tilt: 0.62, roll: -8, bar: 62, spread: 10, grain: 300 })) + pointer(600, 396, 476, 302) + tag(640, 412, 'You are here') + tag(390, 40, 'About 100,000 light-years across');
  },
  'large-magellanic-cloud'(k) {
    const random = seeded(987);
    return space(k, random, 130) + group('transform="translate(390 225) rotate(-22)"', oval(0, 0, 210, 96, k.rad([[0, '#c9dcff', 0.5], [1, '#5f86d8', 0]])), oval(-8, 4, 116, 20, '#fff0d0', `opacity="0.6" ${k.blur(8)}`), dust(random, 330, () => { const a = random.next() * 6.283; const d = random.next() ** 0.75; return [Math.cos(a) * d * 205 + d * 20, Math.sin(a) * d * 96, random.range(0.6, 2), random.pick(['#fff', '#cfe0ff', '#ffe6bd', '#9fbfff']), random.range(0.4, 1)]; }))
      + [[566, 118, 34], [500, 300, 15], [306, 180, 14], [246, 300, 18], [430, 140, 11]].map(([x, y, r]) => k.glow(x, y, r * 1.7, '#ff7fae', 0.95) + circle(x, y, r * 0.22, '#fff')).join('') + pointer(664, 60, 578, 108) + tag(676, 46, 'Tarantula Nebula') + pointer(690, 210, 594, 144) + tag(690, 228, 'Supernova 1987A');
  },
  'small-magellanic-cloud'(k) {
    const random = seeded(1912);
    return space(k, random, 130) + group('transform="translate(360 235) rotate(34)"', oval(0, 0, 170, 62, k.rad([[0, '#d6e4ff', 0.55], [1, '#6f8fe0', 0]])), dust(random, 260, () => { const d = random.next() ** 0.7; const a = random.next() * 6.283; return [Math.cos(a) * d * 165, Math.sin(a) * d * 58 + d * d * 22, random.range(0.6, 1.9), random.pick(['#fff', '#cfe0ff', '#a9c4ff']), random.range(0.4, 1)]; })) + k.glow(420, 290, 42, '#ff86b0', 0.9)
      + dust(random, 90, () => { const t = random.next(); return [470 + t * 330, 300 + t * 90 + random.range(-24, 24) * (1 + t), random.range(0.5, 1.3), '#8fb0ff', 0.55]; }) + tag(664, 414, 'A trail of gas pulled out by gravity')
      + group('transform="translate(520 54)"', rect(0, 0, 250, 124, '#0a1328', 'rx="14" opacity="0.85" stroke="#5cc8ff" stroke-opacity="0.4"'), stroke('M20 92C34 92 36 34 48 34S82 92 96 92S112 34 124 34S158 92 172 92S188 34 200 34S224 88 234 90', '#ffd877', 3), label(125, 114, 'A Cepheid star’s steady beat', { size: 13.5 }));
  },
  'sagittarius-dwarf'(k) {
    const random = seeded(1994);
    const loop = (from, to, offset) => dust(random, 210, () => { const a = from + random.next() * (to - from); const f = random.range(0.9, 1.1); return [400 + Math.cos(a) * 250 * f, 225 + Math.sin(a) * 178 * f * offset, random.range(0.6, 1.8), random.pick(['#ffb48a', '#ffd6b0', '#fff']), random.range(0.4, 0.95)]; });
    return space(k, random) + group('transform="rotate(-14 400 225)"', loop(3.3, 6.1, 1)) + put(400, 225, spiral(k, random, { arms: 4, turns: 0.8, size: 128, tilt: 0.2, roll: 6, bar: 36, spread: 7, grain: 150 })) + group('transform="rotate(-14 400 225)"', loop(0.1, 3, 1)) + blob(k, random, 566, 330, 46, '#ffb07a', 80) + pointer(690, 390, 596, 342) + tag(676, 410, 'What is left of the dwarf') + tag(180, 56, 'Its lost stars make a long ribbon');
  },
  andromeda(k) {
    const random = seeded(31);
    return space(k, random, 120) + put(400, 222, spiral(k, random, { arms: 2, turns: 1.5, size: 292, tilt: 0.27, roll: -24, core: '#ffd9a8', arm: '#b7a4ee', knots: '#ff9ac4', spread: 17, grain: 330 })) + blob(k, random, 318, 306, 19, '#ffe2c0', 24) + blob(k, random, 520, 330, 26, '#ffd9b0', 34) + pointer(604, 402, 536, 342) + tag(628, 416, 'M110, a small companion') + pointer(196, 384, 306, 314) + tag(186, 404, 'M32, another one');
  },
  triangulum(k) {
    const random = seeded(33);
    return space(k, random, 110) + put(400, 225, spiral(k, random, { arms: 3, turns: 0.78, size: 205, tilt: 0.7, roll: 24, core: '#e9e4ff', arm: '#7fb0ff', knots: '#ff7fae', spread: 25, grain: 380 })) + k.glow(556, 122, 36, '#ff7fae', 1) + pointer(670, 70, 566, 114) + tag(666, 56, 'NGC 604, a giant star nursery');
  },
  whirlpool(k) {
    const random = seeded(51);
    return space(k, random) + put(330, 246, spiral(k, random, { arms: 2, turns: 1.2, size: 186, tilt: 0.9, roll: 40, core: '#ffe0a8', arm: '#86adff', knots: '#ff7aa8', spread: 15, grain: 360 })) + stroke('M432 118Q506 80 578 92', '#9fb6ff', 22, `opacity="0.4" ${k.blur(8)}`) + blob(k, random, 596, 102, 62, '#ffc98a', 120) + pointer(700, 200, 622, 130) + tag(694, 220, 'NGC 5195') + tag(330, 426, 'NGC 5194, the big spiral');
  },
  'bodes-galaxy'(k) {
    const random = seeded(81);
    return space(k, random, 120) + put(330, 246, spiral(k, random, { arms: 2, turns: 1.05, size: 208, tilt: 0.55, roll: -34, core: '#ffdc9c', arm: '#8fb8ff', knots: '#ff9ac0', spread: 12, grain: 320 })) + group('transform="translate(666 104) rotate(-24) scale(0.4)"', cigar(k, random)) + tag(330, 426, 'M81, a tidy grand spiral') + tag(664, 186, 'M82, its neighbor');
  },
  'cigar-galaxy'(k) {
    const random = seeded(82);
    return space(k, random, 120) + group('transform="translate(400 225) rotate(-18)"', cigar(k, random)) + pointer(196, 72, 330, 116) + tag(180, 58, 'Hydrogen blown out by newborn stars');
  },
  'centaurus-a'(k) {
    const random = seeded(5128);
    const jet = (s) => path(`M400 225L${400 + s * 112} ${225 - s * 196}Q${400 + s * 168} ${225 - s * 236} ${400 + s * 186} ${225 - s * 176}Z`, k.lin([[0, '#7fb6ff', 0.75], [1, '#b79aff', 0.1]], s > 0 ? [0, 1, 1, 0] : [1, 0, 0, 1]), k.blur(5));
    return space(k, random, 120) + jet(1) + jet(-1) + circle(400, 225, 176, k.rad([[0, '#fff2d6'], [0.3, '#ffd9a0', 0.9], [1, '#c98a5a', 0]])) + dust(random, 150, () => { const a = random.next() * 6.283; const d = random.next() ** 0.6 * 165; return [400 + Math.cos(a) * d, 225 + Math.sin(a) * d, random.range(0.5, 1.5), '#fff3dd', random.range(0.3, 0.9)]; })
      + path(smooth([[246, 268, 1], [310, 236], [360, 246], [410, 214], [470, 212], [556, 164, 1], [566, 192, 1], [490, 238], [430, 242], [372, 274], [318, 266], [256, 300, 1]]), '#2c1614', 'opacity="0.9"') + stroke('M262 280Q330 250 378 256T480 220T556 180', '#a8492c', 5, 'opacity="0.7"') + [[330, 254], [448, 226], [510, 206]].map(([x, y]) => k.glow(x, y, 15, '#ff7fae', 0.9)).join('') + pointer(664, 82, 540, 62) + tag(676, 104, 'Jet from a black hole') + pointer(176, 372, 296, 270) + tag(176, 394, 'Dust from a swallowed spiral');
  },
  sombrero(k) {
    const random = seeded(104);
    return space(k, random, 120) + group('transform="translate(400 225) rotate(-6)"', oval(0, -8, 226, 116, k.rad([[0, '#fff6df'], [0.28, '#ffe0a8', 0.85], [1, '#c99a6a', 0]])), oval(0, 6, 300, 38, k.rad([[0, '#fff1cc', 0.95], [0.7, '#e0b27a', 0.75], [1, '#c08a5a', 0]])), stroke('M-296 8Q0 60 296 8', '#1c0f12', 16, 'opacity="0.92"'), stroke('M-292 5Q0 52 292 5', '#7a4630', 3, 'opacity="0.8"'), oval(0, -4, 40, 25, '#fffdf4', k.blur(6)), dust(random, 90, () => { const a = random.next() * 6.283; const d = 60 + random.next() * 190; return [Math.cos(a) * d, Math.sin(a) * d * 0.62 - 10, random.range(0.8, 1.8), '#fff2d0', 0.7]; })) + tag(400, 414, 'Dust makes the dark brim of the hat');
  },
  m87(k) {
    const random = seeded(87);
    return space(k, random, 120) + circle(330, 236, 214, k.rad([[0, '#fff6e0'], [0.18, '#ffe2ae', 0.9], [0.5, '#d8a874', 0.42], [1, '#8a6a5a', 0]])) + dust(random, 190, () => { const a = random.next() * 6.283; const d = 30 + random.next() ** 0.7 * 190; return [330 + Math.cos(a) * d, 236 + Math.sin(a) * d * 0.92, random.range(0.7, 1.9), '#fff0d2', random.range(0.4, 0.9)]; })
      + path('M336 232L540 156L546 170Z', k.lin([[0, '#eaf4ff'], [1, '#5f9fff', 0.2]], [0, 1, 1, 0]), k.blur(2.4)) + [[392, 211], [430, 197], [470, 182], [508, 168]].map(([x, y], i) => circle(x, y, 5 - i * 0.6, '#e4f1ff')).join('') + pointer(560, 262, 500, 180) + tag(588, 282, 'A jet thousands of light-years long', { anchor: 'middle' })
      + stroke('M340 240L604 340', '#afbedb', 1.4, 'stroke-dasharray="4 5"') + circle(672, 366, 66, '#050308', 'stroke="#afbedb" stroke-width="1.6"') + circle(672, 366, 38, 'none', `stroke="#ff9a3d" stroke-width="16" opacity="0.8" ${k.blur(4)}`) + stroke('M638 382A38 38 0 0 0 706 382', '#ffe6a8', 13, k.blur(3)) + circle(672, 366, 24, '#050308') + label(556, 432, 'Its black hole’s shadow', { size: 14 });
  },
  antennae(k) {
    const random = seeded(4038);
    const tail = (d, color) => stroke(d, color, 16, `opacity="0.42" ${k.blur(6)}`) + stroke(d, '#e8f0ff', 3, `opacity="0.5" ${k.blur(1.5)}`);
    return space(k, random, 120) + tail('M420 210C520 150 640 130 720 34', '#8fa9ff') + tail('M380 262C280 330 180 330 84 416', '#8fa9ff') + blob(k, random, 446, 196, 86, '#ffcf96', 150) + blob(k, random, 356, 262, 86, '#ffd9a8', 150) + stroke('M352 206Q410 240 392 300M438 254Q400 220 470 152', '#2a1420', 11, 'opacity="0.6"') + dust(random, 70, () => { const t = random.next(); return [340 + t * 130 + random.range(-22, 22), 292 - t * 120 + random.range(-22, 22), random.range(2, 4.6), random.pick(['#ff7aa8', '#ffa6c4', '#9fd0ff']), 0.95]; }) + tag(176, 372, 'Stars flung out in a long tail') + tag(600, 316, 'New stars light up where gas piles together');
  },
  cartwheel(k) {
    const random = seeded(1941);
    return space(k, random, 120) + group('transform="translate(330 232) rotate(-14) scale(1 0.8)"', circle(0, 0, 176, 'none', `stroke="#7fb0ff" stroke-width="30" opacity="0.5" ${k.blur(8)}`), times(13, (i) => { const a = (i / 13) * 6.283; return stroke(`M${n(Math.cos(a) * 44)} ${n(Math.sin(a) * 44)}Q${n(Math.cos(a + 0.24) * 108)} ${n(Math.sin(a + 0.24) * 108)} ${n(Math.cos(a + 0.3) * 160)} ${n(Math.sin(a + 0.3) * 160)}`, '#e8b0a0', 6, `opacity="0.4" ${k.blur(2)}`); }), dust(random, 170, () => { const a = random.next() * 6.283; const d = random.range(162, 192); return [Math.cos(a) * d, Math.sin(a) * d, random.range(1, 3.8), random.pick(['#ff8fb4', '#cfe0ff', '#9fc0ff', '#fff']), 0.95]; }), circle(0, 0, 44, 'none', `stroke="#ffc98a" stroke-width="13" opacity="0.8" ${k.blur(3)}`), k.glow(0, 0, 46, '#fff0cc', 1)) + blob(k, random, 624, 128, 30, '#ffd9a8', 50) + blob(k, random, 668, 232, 34, '#9fc0ff', 60) + tag(654, 300, 'Two neighbors') + tag(330, 432, 'A ring of new stars, spreading outward');
  },
  'stephans-quintet'(k) {
    const random = seeded(1877);
    return space(k, random, 130) + put(420, 170, spiral(k, random, { arms: 2, turns: 0.9, size: 86, tilt: 0.7, roll: 30, core: '#ffd9a0', spread: 8, grain: 90 })) + put(500, 244, spiral(k, random, { arms: 2, turns: 0.8, size: 80, tilt: 0.6, roll: -40, core: '#ffd9a0', spread: 8, grain: 90 })) + blob(k, random, 398, 304, 60, '#ffd2a0', 90) + put(618, 128, spiral(k, random, { arms: 2, turns: 1, size: 78, tilt: 0.56, roll: 12, core: '#ffe0ae', bar: 22, spread: 7, grain: 90 })) + stroke('M452 210Q486 180 520 208T560 262', '#ff8a8a', 14, `opacity="0.5" ${k.blur(6)}`)
      + put(190, 248, spiral(k, random, { arms: 3, turns: 0.9, size: 116, tilt: 0.55, roll: -30, core: '#e9e4ff', arm: '#7fb0ff', spread: 14, grain: 170 })) + tag(186, 384, 'The odd one out: about 7 times closer') + tag(560, 384, 'Four real neighbors, colliding');
  },
  'ngc-1300'(k) {
    const random = seeded(1300);
    return space(k, random, 110) + group('transform="translate(400 225) rotate(-12) scale(1 0.66)"', circle(0, 0, 250, k.rad([[0, '#8fb0ff', 0.26], [1, '#8fb0ff', 0]])), [1, -1].map((s) => group(`transform="scale(${s} ${s})"`, stroke('M150 0C190 -130 40 -214 -120 -176C-216 -150 -250 -60 -226 10', '#8fb4ff', 36, `opacity="0.42" ${k.blur(9)}`), stroke('M150 0C190 -130 40 -214 -120 -176C-216 -150 -250 -60 -226 10', '#e4edff', 7, `opacity="0.45" ${k.blur(3)}`), stroke('M0 -7L146 -9C176 -110 60 -186 -80 -166', '#24121c', 6, 'opacity="0.65"'), dust(random, 110, () => { const t = random.next(); const a = -0.1 - t * 2.9; const r = 172 + t * 46; return [Math.cos(a) * r + random.range(-16, 16), Math.sin(a) * r * 0.9 + random.range(-16, 16), random.range(0.8, 3.2), random.pick(['#fff', '#cfe0ff', '#ff8fb4']), 0.9]; }))), oval(0, 0, 158, 25, '#ffdca4', `opacity="0.9" ${k.blur(7)}`)) + k.glow(400, 225, 66, '#fff0cc', 1) + pointer(400, 382, 440, 244) + tag(400, 404, 'A straight bar of older stars');
  },
  'jades-gs-z14-0'(k) {
    const random = seeded(14);
    const field = times(58, () => { const x = random.range(10, 790); const y = random.range(10, 440); const s = random.range(3, 13); const color = random.pick(['#ffd9a8', '#a9c6ff', '#ffb48a', '#fff', '#ff8a6a']); return group(`transform="translate(${n(x)} ${n(y)}) rotate(${n(random.range(0, 180))})"`, oval(0, 0, s, s * random.range(0.25, 0.8), color, 'opacity="0.45"') + oval(0, 0, s * 0.4, s * 0.24, '#fff', 'opacity="0.8"')); });
    return space(k, random, 24) + field + circle(214, 262, 9, '#ff5a3a', k.blur(1.5)) + circle(214, 262, 15, 'none', 'stroke="#ffb648" stroke-width="2"') + stroke('M224 251L452 112M226 272L470 322', '#ffb648', 1.6, 'opacity="0.7"') + circle(560, 218, 134, '#0a0a14', 'stroke="#ffb648" stroke-width="3"') + group(k.clip(circle(560, 218, 132, '#fff')), oval(560, 218, 92, 74, '#ff4a2e', `opacity="0.62" ${k.blur(16)}`), oval(552, 212, 46, 38, '#ff8a5a', `opacity="0.9" ${k.blur(9)}`), circle(548, 208, 15, '#ffe0c0', k.blur(5))) + tag(560, 390, 'Light that set out over 13 billion years ago');
  },
};

function cigar(k, random) {
  const plume = (s) => times(9, (i) => stroke(`M${-40 + i * 10} 0q${n((i - 4) * 9)} ${s * 70} ${n((i - 4) * 19)} ${s * (120 + (i % 3) * 26)}`, i % 2 ? '#ff5a5a' : '#ff8f6a', 11, `opacity="0.4" ${k.blur(5)}`));
  return plume(1) + plume(-1) + oval(0, 0, 250, 46, k.rad([[0, '#fff6e6'], [0.3, '#cfe0ff', 0.85], [1, '#7f9fe0', 0]])) + stroke('M-120 -18Q-70 14 -30 -8T40 12T120 -10M-60 22Q-10 -6 30 22T100 14', '#2c1418', 9, 'opacity="0.65"') + k.glow(0, 0, 60, '#fff0d0', 0.95) + dust(random, 170, () => { const x = random.range(-230, 230); return [x, random.range(-34, 34) * (1 - Math.abs(x) / 280), random.range(0.6, 2.2), random.pick(['#fff', '#cfe0ff', '#ff9ac0']), 0.9]; });
}

export const NEBULA_SCENES = {
  'orion-nebula'(k) {
    const random = seeded(42);
    const puffs = [[300, 210, 210, '#d265a1'], [470, 190, 190, '#ff8f9a'], [390, 300, 180, '#7a4fb0'], [560, 270, 170, '#4f7fd0'], [230, 300, 150, '#5a3f90'], [420, 130, 140, '#ffb0b8']];
    return space(k, random, 120, '#2a1438') + puffs.map(([x, y, r, color]) => k.glow(x, y, r, color, 0.6)).join('') + path(smooth([[150, 96], [260, 130], [330, 92], [420, 126], [380, 182], [300, 180], [216, 206], [150, 170]]), '#180b1e', `opacity="0.72" ${k.blur(10)}`) + stroke('M210 330Q330 250 420 268T640 330', '#ffe0ec', 5, `opacity="0.6" ${k.blur(3)}`)
      + [[414, 214], [428, 226], [416, 236], [402, 226]].map(([x, y]) => k.glow(x, y, 26, '#eaf2ff', 1) + circle(x, y, 3.6, '#fff')).join('') + pointer(556, 92, 432, 212) + tag(610, 80, 'The Trapezium stars') + [[250, 262], [326, 318], [520, 316], [574, 226]].map(([x, y], i) => group(`transform="translate(${x} ${y}) rotate(${i * 38 - 40})"`, oval(0, 0, 15, 5, '#2a1012', 'stroke="#ffb07a" stroke-width="1.6"') + circle(0, 0, 2.6, '#ffe8c8'))).join('') + pointer(140, 396, 312, 324) + tag(168, 416, 'Dusty disks that may make planets');
  },
  'eagle-nebula'(k) {
    const random = seeded(16);
    const pillar = (points) => path(smooth(points), k.lin([[0, '#e0a868'], [0.3, '#8a5238'], [1, '#26131c']])) + stroke(smooth(points.slice(0, Math.ceil(points.length / 2)), false), '#ffd99a', 3.4, `opacity="0.75" ${k.blur(1.5)}`);
    return rect(0, 0, W, H, k.lin([[0, '#1f5a72'], [0.55, '#2f7f8a'], [1, '#123048']])) + k.glow(620, 60, 340, '#9ff0e0', 0.5) + starfield(random, 90, { height: 300 }) + [[120, 60], [560, 90], [706, 210], [640, 330], [470, 50]].map(([x, y]) => k.glow(x, y, 22, '#fff', 1) + stroke(`M${x - 17} ${y}h34M${x} ${y - 17}v34`, '#fff', 1.3)).join('')
      + pillar([[150, 470, 1], [176, 340], [168, 230], [196, 130], [236, 66], [274, 70], [282, 120], [264, 180], [290, 250], [300, 340], [340, 470, 1]]) + pillar([[330, 470, 1], [352, 370], [346, 286], [372, 214], [410, 184], [440, 212], [428, 270], [446, 350], [480, 470, 1]]) + pillar([[480, 470, 1], [506, 400], [500, 350], [530, 300], [562, 290], [576, 330], [566, 390], [610, 470, 1]]) + [[262, 80], [424, 198], [560, 300]].map(([x, y]) => k.glow(x, y, 22, '#ff9a5a', 1) + circle(x, y, 2.6, '#fff')).join('') + pointer(400, 90, 276, 82) + tag(470, 82, 'Stars hatching at the tip') + tag(664, 422, 'Pillars about 4 to 5 light-years tall');
  },
  'crab-nebula'(k) {
    const random = seeded(1054);
    return space(k, random, 120) + oval(400, 225, 230, 160, k.rad([[0, '#a9d8ff', 0.75], [0.55, '#4f7fc0', 0.4], [1, '#4f7fc0', 0]])) + group(`fill="none" stroke-linecap="round"`, times(64, (i) => { const a = (i / 64) * 6.283 + random.range(-0.08, 0.08); const r1 = random.range(0.42, 0.7); const r2 = random.range(0.8, 1.06); const b = a + random.range(-0.3, 0.3); return `<path d="M${n(400 + Math.cos(a) * 205 * r1)} ${n(225 + Math.sin(a) * 142 * r1)}Q${n(400 + Math.cos(b) * 205)} ${n(225 + Math.sin(b) * 142 * 0.9)} ${n(400 + Math.cos(b) * 205 * r2)} ${n(225 + Math.sin(b) * 142 * r2)}" stroke="${random.pick(['#ff8a4a', '#ffb86a', '#ff5f5a', '#c9ef9a'])}" stroke-width="${n(random.range(1.6, 5))}" opacity="0.8"/>`; }))
      + stroke('M356 240A48 20 -22 1 1 446 208A48 20 -22 1 1 356 240', '#eaf6ff', 2.6, 'opacity="0.8"') + stroke('M400 224L352 128M402 228L452 322', '#eaf6ff', 5, `opacity="0.7" ${k.blur(2)}`) + k.glow(401, 225, 30, '#fff', 1) + circle(401, 225, 4, '#fff') + pointer(620, 76, 410, 218) + tag(640, 62, 'A pulsar spinning 30 times a second') + tag(400, 426, 'Blown out by the supernova of 1054');
  },
  'ring-nebula'(k) {
    const random = seeded(57);
    return space(k, random, 130) + group('transform="translate(400 222) rotate(-24)"', oval(0, 0, 190, 142, k.rad([[0, '#5f7fe0', 0.6], [0.5, '#4fc7c0', 0.55], [0.72, '#ffd36a', 0.75], [0.88, '#ff6a4a', 0.6], [1, '#ff4a4a', 0]])), oval(0, 0, 122, 88, 'none', `stroke="#d8ffe8" stroke-width="9" opacity="0.6" ${k.blur(4)}`), oval(0, 0, 146, 106, 'none', `stroke="#ffb05a" stroke-width="13" opacity="0.6" ${k.blur(5)}`), times(22, (i) => { const a = (i / 22) * 6.283; return stroke(`M${n(Math.cos(a) * 150)} ${n(Math.sin(a) * 110)}l${n(Math.cos(a) * 30)} ${n(Math.sin(a) * 24)}`, '#ff8a6a', 2, 'opacity="0.55"'); })) + k.glow(400, 222, 17, '#fff', 1) + circle(400, 222, 3.4, '#fff') + pointer(604, 96, 410, 214) + tag(642, 84, 'The star’s bare, hot core') + tag(400, 424, 'Gas thrown off by a dying star like the Sun');
  },
  'horsehead-nebula'(k) {
    const random = seeded(1888);
    return rect(0, 0, W, H, k.lin([[0, '#6a1f3a'], [0.6, '#c94a5a'], [1, '#3a1020']])) + times(26, (i) => stroke(`M${i * 34 - 20} 0q${random.range(-14, 14).toFixed(0)} 200 ${random.range(-20, 20).toFixed(0)} 330`, '#ffb0a8', random.range(1, 7), `opacity="0.12" ${i % 5 ? '' : k.blur(3)}`)) + starfield(random, 80, { height: 330 }) + k.glow(664, 86, 90, '#dfeaff', 0.9)
      + path(smooth([[-20, 356], [130, 330], [260, 340], [330, 326], [352, 270], [338, 220], [306, 214], [282, 196], [292, 168], [330, 142], [364, 104], [402, 92], [424, 112], [446, 150], [462, 210], [466, 280], [500, 326], [620, 322], [820, 344], [820, 470, 1], [-20, 470, 1]]), k.lin([[0, '#3a1a22'], [0.5, '#160a12'], [1, '#07040a']])) + stroke('M364 104Q402 82 424 112T462 210T500 326', '#ff9a8a', 3, `opacity="0.6" ${k.blur(1.5)}`) + tag(400, 424, 'Cold, dark dust in front of glowing hydrogen');
  },
  'carina-nebula'(k) {
    const random = seeded(1752);
    return rect(0, 0, W, H, k.lin([[0, '#122f5a'], [0.5, '#3f7fb0'], [1, '#7a4a3a']])) + starfield(random, 130, { height: 260 }) + [[120, 80], [330, 46], [520, 110], [690, 60], [610, 160]].map(([x, y]) => k.glow(x, y, 26, '#fff', 1) + stroke(`M${x - 22} ${y}h44M${x} ${y - 22}v44M${x - 11} ${y - 11}l22 22M${x + 11} ${y - 11}l-22 22`, '#fff', 1.2)).join('') + k.glow(400, 260, 300, '#bfe6ff', 0.3)
      + path(smooth([[-20, 300], [50, 262], [110, 286], [170, 232], [230, 262], [300, 214], [350, 256], [430, 236], [490, 282], [560, 250], [640, 292], [720, 262], [820, 300], [820, 470, 1], [-20, 470, 1]]), k.lin([[0, '#ffc98a'], [0.3, '#c9683f'], [1, '#4a1f24']])) + path(smooth([[-20, 360], [90, 326], [180, 356], [270, 312], [360, 352], [470, 330], [580, 366], [690, 336], [820, 370], [820, 470, 1], [-20, 470, 1]]), '#7a3428', 'opacity="0.85"') + stroke(smooth([[-20, 300], [50, 262], [110, 286], [170, 232], [230, 262], [300, 214], [350, 256], [430, 236], [490, 282], [560, 250], [640, 292], [720, 262], [820, 300]], false), '#ffe9c4', 3, `opacity="0.75" ${k.blur(1.5)}`) + tag(400, 424, 'The “Cosmic Cliffs”, a wall of gas and dust');
  },
};

const hole = (k, x, y, r) => oval(x, y, r * 3.6, r * 0.8, k.rad([[0.2, '#fff3cc'], [0.5, '#ff9a3d', 0.9], [1, '#b83a1a', 0]])) + circle(x, y, r * 1.5, 'none', `stroke="#ffb45a" stroke-width="${n(r * 0.3)}" opacity="0.9" ${k.blur(3)}`) + circle(x, y, r * 1.2, '#000') + path(`M${n(x - r * 3.4)} ${y}Q${x} ${n(y + r * 1.3)} ${n(x + r * 3.4)} ${y}Q${x} ${n(y + r * 0.62)} ${n(x - r * 3.4)} ${y}Z`, k.lin([[0, '#ff8a3d', 0.4], [0.5, '#fff0c4'], [1, '#ff8a3d', 0.4]], [0, 0, 1, 0]));

export const HOLE_SCENES = {
  'black-hole-basics'(k) {
    const random = seeded(1916);
    return space(k, random) + hole(k, 400, 226, 58) + pointer(168, 96, 360, 200) + tag(160, 82, 'Event horizon: no way back') + pointer(632, 92, 470, 178) + tag(650, 78, 'Bent light makes a bright ring') + pointer(662, 356, 560, 240) + tag(650, 378, 'Hot gas, swirling in') + pointer(150, 356, 386, 250) + tag(160, 378, 'Shadow, where no light escapes');
  },
  'sagittarius-a'(k) {
    const random = seeded(1974);
    const orbit = (rx, ry, rot, color, at) => group(`transform="translate(400 225) rotate(${rot}) translate(${rx * 0.62} 0)"`, oval(0, 0, rx, ry, 'none', `stroke="${color}" stroke-width="2" stroke-dasharray="6 6" opacity="0.75"`) + k.glow(Math.cos(at) * rx, Math.sin(at) * ry, 17, color, 1) + circle(Math.cos(at) * rx, Math.sin(at) * ry, 4, '#fff'));
    return space(k, random, 260, '#3a2430') + orbit(150, 62, -34, '#9fd0ff', 0.7) + orbit(190, 90, 70, '#ffd98a', 2.1) + orbit(120, 74, 160, '#ff9ab0', 5) + orbit(210, 70, 214, '#b7ffd6', 1.1) + k.glow(400, 225, 60, '#ff9a3d', 0.8) + circle(400, 225, 9, '#000', 'stroke="#ffc98a" stroke-width="2.4"') + tag(400, 416, 'Stars racing around something dark and heavy');
  },
  'm87-black-hole'(k) {
    const random = seeded(2019);
    // The shadow is about 670 AU wide and Pluto's average orbit about 79 AU, so 126 px against 15 px.
    return rect(0, 0, W, H, '#050205') + starfield(random, 20) + circle(300, 220, 108, 'none', `stroke="#ff7a24" stroke-width="58" opacity="0.7" ${k.blur(13)}`) + stroke('M200 261A108 108 0 0 0 402 257', '#ffe9a8', 42, `opacity="0.9" ${k.blur(11)}`) + circle(300, 220, 68, '#050205', k.blur(6)) + circle(300, 220, 7.5, 'none', 'stroke="#5cc8ff" stroke-width="1.6"') + circle(300, 220, 1.6, '#ffd877') + pointer(560, 120, 309, 217) + tag(630, 106, 'Pluto’s orbit, to the same scale') + tag(300, 412, 'The dark shadow of M87’s black hole');
  },
  'cygnus-x-1'(k) {
    const random = seeded(1964);
    return space(k, random) + circle(214, 216, 146, k.rad([[0, '#ffffff'], [0.55, '#a9c6ff'], [1, '#4a6fd8']])) + k.glow(214, 216, 230, '#8fb4ff', 0.4) + path('M344 176Q440 190 520 232Q440 246 346 252Z', k.lin([[0, '#a9c6ff', 0.95], [1, '#ffb45a', 0.8]], [0, 0, 1, 0]), k.blur(4)) + group('transform="rotate(-9 582 236)"', hole(k, 582, 236, 26)) + stroke('M582 206L566 84M584 268L600 390', '#cfe4ff', 7, `opacity="0.75" ${k.blur(3)}`) + tag(214, 398, 'A blue supergiant star') + tag(604, 410, 'Black hole, about 21 Suns heavy') + tag(664, 88, 'X-rays from hot gas');
  },
  gw150914(k) {
    const random = seeded(2015);
    return space(k, random) + times(8, (i) => circle(400, 176, 60 + i * 42, 'none', `stroke="#7fb6ff" stroke-width="${n(5 - i * 0.5)}" opacity="${n(0.6 - i * 0.065)}"`)) + circle(368, 162, 21, '#000', 'stroke="#ffd98a" stroke-width="3"') + circle(436, 194, 18, '#000', 'stroke="#ffd98a" stroke-width="3"') + stroke('M348 196A54 54 0 0 0 402 222M456 162A54 54 0 0 0 402 130', '#ffb648', 3) + rect(110, 326, 580, 96, '#0a1328', 'rx="16" opacity="0.86"') + stroke(`M130 374${times(180, (i) => { const t = i / 180; const amp = t < 0.78 ? 7 + 26 * (t / 0.78) ** 5 : 33 * Math.exp(-(t - 0.78) * 34); const phase = 42 * (1 - (1 - Math.min(t, 0.86) / 0.9) ** 0.45); return `L${n(130 + t * 540)} ${n(374 + Math.sin(phase) * amp)}`; })}`, '#ffd877', 2.6) + tag(400, 300, 'Closer, faster, then one: a “chirp” in space itself');
  },
  'gaia-bh1'(k) {
    const random = seeded(2022);
    return space(k, random, 140) + oval(400, 220, 200, 82, 'none', 'stroke="#ffd877" stroke-width="2.4" stroke-dasharray="7 7"') + k.glow(236, 174, 74, '#ffd877', 0.9) + circle(236, 174, 25, k.rad([[0, '#fffbe8'], [0.6, '#ffd877'], [1, '#e0962f']])) + circle(420, 226, 16, '#000', 'stroke="#5f7fb0" stroke-width="1.6"') + stroke('M404 212q16 -12 32 0', '#cfe0ff', 1.6) + pointer(560, 340, 432, 238) + tag(580, 354, 'A sleeping black hole: no glow at all') + tag(224, 112, 'A star like the Sun') + tag(400, 410, 'Only the star’s looping path gives it away');
  },
};

export const IDEA_SCENES = {
  'big-bang'(k) {
    const random = seeded(138);
    const glowFill = k.lin([[0, '#ffffff'], [0.05, '#ffd27a'], [0.12, '#c94a2e'], [0.2, '#1a1024'], [0.42, '#14204a'], [1, '#0a1430']], [0, 0, 1, 0]);
    return rect(0, 0, W, H, '#03050d') + path('M30 225C70 190 110 118 210 92C400 52 620 58 780 30V420C620 392 400 398 210 358C110 332 70 260 30 225Z', glowFill) + times(8, (i) => oval(210 + i * 78, 225, 10 + i * 2.4, 134 + i * 8, 'none', 'stroke="#7fa6e0" stroke-opacity="0.22" stroke-width="1.3"')) + starfield(random, 26, { x: 210, y: 130, width: 90, height: 190, color: '#a9c6ff' })
      + dust(random, 100, () => [300 + random.next() * 470, 225 + random.range(-150, 150), random.range(0.6, 1.8), '#fff', 0.7]) + [[360, 170, 22], [430, 280, 26], [520, 180, 32], [600, 290, 34], [690, 150, 40], [720, 330, 36]].map(([x, y, s], i) => group(`transform="translate(${x} ${y}) rotate(${i * 34}) scale(${s / 40})"`, oval(0, 0, 40, 15, ['#a9c6ff', '#ffd9a8'][i % 2], 'opacity="0.6"') + circle(0, 0, 8, '#fff'))).join('') + k.glow(34, 225, 50, '#fff', 1)
      + [[126, 436, '380,000 years'], [292, 436, 'First stars'], [500, 436, 'Galaxies grow'], [704, 436, 'Now: 13.8 billion years']].map(([x, y, text]) => tag(x, y, text)).join('');
  },
  'light-years'(k) {
    const random = seeded(299);
    const stops = [['Moon', '1.3 seconds', '#e8e4dc'], ['Sun', '8.3 minutes', '#ffd877'], ['Neptune', '4 hours', '#5f8fe0'], ['Nearest star', '4.2 years', '#ff7a4a'], ['Galaxy center', '26,000 years', '#ffe2a8'], ['Andromeda', '2.5 million years', '#b7a4ee']];
    return space(k, random, 110) + stroke('M60 230H716', '#5cc8ff', 3, 'stroke-dasharray="2 9"') + circle(62, 230, 27, k.rad([[0, '#bfe9ff'], [0.5, '#2f86d6'], [1, '#0c2f63']], [0.35, 0.3, 0.8])) + label(62, 284, 'Earth') + stops.map(([name, time, color], i) => { const x = 164 + i * 108; return k.glow(x, 230, 42, color, 0.8) + circle(x, 230, 11 + (i % 3) * 3, color) + stroke(`M${x} ${i % 2 ? 260 : 200}V${i % 2 ? 292 : 168}`, '#afbedb', 1.3) + label(x, i % 2 ? 312 : 142, name, { size: 16 }) + label(x, i % 2 ? 332 : 162, time, { size: 14, fill: '#ffd79b' }); }).join('') + tag(400, 52, 'How long light takes to get here') + tag(400, 408, 'Steps are not to scale: real gaps grow enormously');
  },
  'cosmic-web'(k) {
    const random = seeded(1986);
    const nodes = Array.from({ length: 24 }, (_, i) => [70 + (i % 6) * 132 + random.range(-48, 48), 58 + Math.floor(i / 6) * 108 + random.range(-38, 38)]);
    const threads = nodes.flatMap(([x, y], i) => nodes.map((other, j) => [i, j, Math.hypot(other[0] - x, other[1] - y)]).filter(([, j, d]) => j > i && d < 158));
    return rect(0, 0, W, H, '#05050f') + threads.map(([i, j]) => { const [a, b] = [nodes[i], nodes[j]]; const d = `M${n(a[0])} ${n(a[1])}Q${n((a[0] + b[0]) / 2 + random.range(-24, 24))} ${n((a[1] + b[1]) / 2 + random.range(-24, 24))} ${n(b[0])} ${n(b[1])}`; return stroke(d, '#8a5fd0', 11, `opacity="0.22"`) + stroke(d, '#c9a6ff', 2.4, 'opacity="0.5"'); }).join('') + dust(random, 330, () => { const [i, j] = random.pick(threads); const t = random.next(); return [nodes[i][0] + (nodes[j][0] - nodes[i][0]) * t + random.range(-9, 9), nodes[i][1] + (nodes[j][1] - nodes[i][1]) * t + random.range(-9, 9), random.range(0.7, 2), random.pick(['#fff', '#ffe2b8', '#d8c0ff']), 0.9]; }) + nodes.map(([x, y]) => k.glow(x, y, 34, '#ffd9a0', 0.9)).join('') + tag(400, 422, 'Each speck stands for many galaxies');
  },
  'dark-matter'(k) {
    const random = seeded(1970);
    return space(k, random) + circle(250, 214, 178, k.rad([[0, '#7a5fd0', 0.55], [0.6, '#5a4aa8', 0.3], [1, '#5a4aa8', 0]])) + put(250, 214, spiral(k, random, { arms: 2, turns: 1, size: 98, tilt: 0.5, roll: -14, spread: 8, grain: 130 })) + tag(250, 414, 'An unseen halo around a galaxy') + rect(486, 92, 280, 226, '#0a1328', 'rx="16" opacity="0.9" stroke="#5cc8ff" stroke-opacity="0.35"') + stroke('M520 280V120M520 280H744', '#afbedb', 2) + stroke('M522 278C534 180 556 160 584 172S690 230 742 244', '#ff9d7a', 3, 'stroke-dasharray="7 6"') + stroke('M522 278C534 180 552 158 584 158S690 154 742 152', '#8fe3b4', 3.6) + label(686, 142, 'Measured', { size: 14, fill: '#8fe3b4' }) + label(670, 262, 'Visible matter only', { size: 13, fill: '#ff9d7a' }) + label(632, 306, 'Distance from the center', { size: 13, fill: '#afbedb' }) + `<text transform="translate(508 200) rotate(-90)" text-anchor="middle" font-size="13" fill="#afbedb">Star speed</text>`;
  },
  'dark-energy'(k) {
    const random = seeded(1998);
    const cube = (x, s, gap, title) => group(`transform="translate(${x} 214)"`, rect(-s / 2, -s / 2, s, s, '#101f48', 'rx="12" stroke="#5cc8ff" stroke-width="2" opacity="0.9"'), [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]].map(([a, b], i) => group(`transform="translate(${a * gap} ${b * gap}) rotate(${i * 40})"`, oval(0, 0, 13, 5, ['#a9c6ff', '#ffd9a8'][i % 2]) + circle(0, 0, 3, '#fff'))).join('')) + label(x, 214 + s / 2 + 27, title, { size: 15 });
    return space(k, random) + cube(120, 74, 21, 'Long ago') + cube(306, 140, 46, 'Later') + cube(592, 262, 96, 'Now') + stroke('M170 214h52m-9 -8l9 8l-9 8M388 214h58m-9 -8l9 8l-9 8', '#ffb648', 3) + tag(400, 422, 'Galaxies stay the same size. The gaps grow, faster and faster');
  },
  'first-stars'(k) {
    const random = seeded(200);
    return rect(0, 0, W, H, k.lin([[0, '#0a0610'], [1, '#1a1030']])) + times(16, () => k.glow(random.range(0, 800), random.range(0, 450), random.range(70, 170), random.pick(['#3a1f4a', '#2a2050', '#4a2030']), 0.6)) + [[230, 170, 32], [520, 240, 44], [650, 120, 24], [360, 330, 22], [110, 330, 18]].map(([x, y, r]) => k.glow(x, y, r * 4.4, '#6fa0ff', 0.55) + k.glow(x, y, r * 1.9, '#dfeaff', 1) + circle(x, y, r * 0.6, '#fff') + stroke(times(8, (i) => { const a = (i / 8) * 6.283; return `M${n(x + Math.cos(a) * r)} ${n(y + Math.sin(a) * r)}l${n(Math.cos(a) * r * 1.4)} ${n(Math.sin(a) * r * 1.4)}`; }), '#cfe0ff', 1.6, 'opacity="0.6"')).join('') + tag(400, 420, 'Nobody has seen them for certain yet');
  },
  'finding-exoplanets'(k) {
    const random = seeded(1995);
    return space(k, random) + k.glow(210, 150, 160, '#ffd877', 0.6) + circle(210, 150, 74, k.rad([[0, '#fffbe8'], [0.6, '#ffd877'], [1, '#e0962f']])) + [70, 158, 210, 262, 350].map((x, i) => circle(x, 166, 13, '#1a1024', i === 2 ? '' : 'opacity="0.5"')).join('') + rect(50, 268, 320, 118, '#0a1328', 'rx="14" opacity="0.88"') + stroke('M70 300H150Q160 300 164 338H256Q260 300 270 300H350', '#ffd877', 3.4) + label(210, 372, 'The star dims as a planet crosses', { size: 14 }) + tag(210, 38, 'Transit method') + tag(598, 38, 'Wobble method')
      + oval(598, 150, 132, 48, 'none', 'stroke="#7f8fb5" stroke-width="1.6" stroke-dasharray="5 6"') + k.glow(574, 146, 66, '#ff9a5a', 0.8) + circle(574, 146, 27, '#ffb45a') + circle(728, 158, 9, '#8fb0d8') + stroke('M532 146h-24m7 -6l-7 6l7 6M616 146h20m-7 -6l7 6l-7 6', '#ffb648', 3) + rect(438, 268, 320, 118, '#0a1328', 'rx="14" opacity="0.88"') + rect(462, 292, 272, 30, k.lin([[0, '#6a4fff'], [0.3, '#4fb0ff'], [0.55, '#7fe08a'], [0.78, '#ffd84a'], [1, '#ff4a3a']], [0, 0, 1, 0]), 'rx="6"') + stroke('M520 288v38M590 288v38M670 288v38', '#0a1328', 4) + stroke('M528 334h-15m5 -4l-5 4l5 4M598 334h15m-5 -4l5 4l-5 4', '#ffb648', 2.4) + label(598, 372, 'Its light shifts back and forth', { size: 14 });
  },
  'solar-system-birth'(k) {
    const random = seeded(4567);
    return space(k, random, 80, '#2a1828') + times(7, (i) => oval(400, 230, 110 + i * 46, 26 + i * 15, 'none', `stroke="${['#ffb06a', '#e8935a', '#b87058', '#8a6a78', '#6a78a0', '#5a86b8', '#4a7aa8'][i]}" stroke-width="${24 - i}" opacity="0.4"`)) + dust(random, 300, () => { const a = random.next() * 6.283; const d = random.range(0.3, 1); return [400 + Math.cos(a) * 390 * d, 230 + Math.sin(a) * 118 * d, random.range(0.6, 2.4), random.pick(['#ffd9a8', '#fff', '#a9c6e0']), 0.75]; }) + k.glow(400, 226, 130, '#ffe2a0', 1) + circle(400, 226, 27, '#fffbe8') + [[262, 262, 6, '#c98a62'], [520, 268, 8, '#7fb0d8'], [610, 200, 17, '#d8a878'], [140, 226, 14, '#e0c08a'], [716, 262, 10, '#8fd0dc']].map(([x, y, r, color]) => circle(x, y, r, color, 'stroke="#fff" stroke-opacity="0.3"')).join('') + tag(196, 92, 'Hot and rocky near the Sun') + tag(612, 92, 'Cold, with ice, farther out');
  },
};
