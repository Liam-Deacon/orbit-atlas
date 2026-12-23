// Asteroids, comets and the missions that visited them. Every picture is an
// original schematic made from described shapes and measured numbers. None is a
// photograph, and none is traced from one.

import { H, W, circle, group, label, n, oval, path, rect, seeded, smooth, starfield, stroke, times } from './kit.js';

const TAU = Math.PI * 2;
const INK = '#dbe7ff';
const AMBER = '#ffb648';
const BLUE = '#5cc8ff';
const STONY = ['#e3cfb4', '#94806c', '#3b3029'];
const DARK = ['#a7a3a0', '#5d5a5c', '#232125'];
const ICE = ['#e8f4fb', '#7f93a8', '#2a3345'];

const space = (k, random, count = 80) => rect(0, 0, W, H, k.rad([[0, '#101d3f'], [1, '#03060f']], [0.5, 0.5, 0.75])) + starfield(random, count);

/** Label on a dark pill. It is kept inside the picture, and large enough to read on a phone. */
function tag(x, y, text, { size = 20, fill = '#f0f5ff' } = {}) {
  const width = text.length * size * 0.545 + 26;
  const left = Math.max(6, Math.min(W - 6 - width, x - width / 2));
  return rect(left, y - size - 2, width, size + 13, '#0a1328', 'rx="15" opacity="0.88"') + label(left + width / 2, y, text, { size, fill });
}
const pointer = (x1, y1, x2, y2) => stroke(`M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`, AMBER, 2.4) + circle(x2, y2, 4.5, AMBER);

function arrow(x1, y1, x2, y2, color = AMBER, width = 4) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const wing = (turn) => `M${n(x2 + Math.cos(a + turn) * 15)} ${n(y2 + Math.sin(a + turn) * 15)}L${n(x2)} ${n(y2)}`;
  return stroke(`M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}${wing(2.55)}${wing(-2.55)}`, color, width);
}

const scaleBar = (x, y, width, text) => stroke(`M${x} ${y - 8}v16M${x} ${y}h${width}M${x + width} ${y - 8}v16`, INK, 2.6) + tag(x + width / 2, y + 36, text);

const shade = (k, [light, mid, deep]) => k.rad([[0, light], [0.55, mid], [1, deep]], [0.34, 0.28, 0.86]);

/** An uneven stone outline. */
const lumpy = (random, x, y, rx, ry, rough = 0.09, count = 15) => Array.from({ length: count }, (_, i) => {
  const a = (i / count) * TAU;
  const f = 1 + random.range(-rough, rough);
  return [x + Math.cos(a) * rx * f, y + Math.sin(a) * ry * f];
});

const boulders = (k, random, count, x, y, rx, ry, colors, max = 13) => times(count, () => {
  const a = random.next() * TAU;
  const d = random.next() ** 0.6 * 0.86;
  const size = 2.5 + random.next() ** 2.6 * max;
  return path(smooth(lumpy(random, x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, size, size * 0.76, 0.2, 7)), random.pick(colors), `opacity="${n(random.range(0.5, 0.95))}" stroke="#15131a" stroke-opacity="0.5"`);
});

/** A soft tail that leaves a comet in one direction. */
function tail(k, x, y, angle, length, spread, color, strength = 0.7, bend = 0) {
  const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
  const spot = (along, across) => `${n(x + dx * along - dy * (across + bend * (along / length) ** 2))} ${n(y + dy * along + dx * (across + bend * (along / length) ** 2))}`;
  const fill = k.lin([[0, color, strength], [1, color, 0]], [0.5 - dx / 2, 0.5 - dy / 2, 0.5 + dx / 2, 0.5 + dy / 2]);
  return path(`M${spot(0, 7)}Q${spot(length / 2, spread * 0.5)} ${spot(length, spread)}L${spot(length, -spread)}Q${spot(length / 2, -spread * 0.5)} ${spot(0, -7)}Z`, fill, k.blur(3));
}
const head = (k, x, y, size, color = '#bfeaff') => k.glow(x, y, size * 3.4, color, 0.85) + circle(x, y, size * 0.6, '#ffffff');
const sun = (k, x, y, r) => k.glow(x, y, r * 4, '#ffd877', 0.75) + circle(x, y, r, '#fff3c4');

/**
 * Points along an open path with the Sun at one focus. The openness (e) and the
 * nearest distance (q, in Earth–Sun distances) are the published values. The
 * direction on the page is arbitrary, so this is not a position in the sky.
 */
export function openPath({ e, q, scale, x, y, reach = 620, count = 49 }) {
  const limit = Math.acos(((q * scale * (1 + e)) / reach - 1) / e);
  return Array.from({ length: count }, (_, i) => {
    const a = -limit + (2 * limit * i) / (count - 1);
    const r = (q * scale * (1 + e)) / (1 + e * Math.cos(a));
    return [x + r * Math.sin(a), y + r * Math.cos(a)];
  });
}
export const VISITOR_PATHS = Object.freeze({ oumuamua: { e: 1.2, q: 0.26 }, borisov: { e: 3.4, q: 2 }, 'atlas-3i': { e: 6.1, q: 1.36 } });
const orbitRing = (x, y, r, color) => circle(x, y, r, 'none', `stroke="${color}" stroke-width="2" stroke-dasharray="4 7" opacity="0.8"`);

const panel = (i, title, content) => group(`transform="translate(${16 + i * 260} 66)"`, rect(0, 0, 248, 270, '#0a1328', `rx="18" opacity="0.92" stroke="${BLUE}" stroke-opacity="0.35"`), content, label(124, 254, title, { size: 19 }));

const ejecta = (random, x, y, count, reach, [from, to], color = '#f0dfc6') => times(count, () => {
  const a = random.range(from, to);
  const d = 24 + random.next() ** 0.8 * reach;
  return circle(x + Math.cos(a) * d, y + Math.sin(a) * d, random.range(0.8, 3.8) * (1.2 - d / (reach * 1.6)), color, `opacity="${n(1.05 - d / (reach * 1.15))}"`);
});

export const SMALL_BODY_SCENES = {
  halley: {
    alt: 'A long, narrow oval orbit with the Sun near one end. The comet’s tail points away from the Sun.',
    caption: 'One lap, squeezed to fit. Halley rushes past the Sun, then spends most of its time far away. Its tails always point away from the Sun.',
    draw(k) {
      const random = seeded(1986);
      return space(k, random) + oval(430, 225, 330, 130, 'none', `stroke="${INK}" stroke-width="2.6" stroke-dasharray="7 8" opacity="0.85"`)
        + stroke('M643 60A542 542 0 0 1 643 390', '#5f8fe0', 2.4, 'opacity="0.75"') + sun(k, 127, 225, 17)
        + tail(k, 214, 128, -0.82, 150, 24, '#e9f6ff', 0.85) + head(k, 214, 128, 14)
        + tail(k, 700, 299, 0.13, 40, 5, '#cfe6ff', 0.35) + circle(700, 299, 5, ICE[1])
        + arrow(470, 355, 420, 355) + tag(112, 60, 'Fast near the Sun') + tag(650, 380, 'Slow far away') + tag(600, 44, 'Neptune’s orbit') + tag(400, 424, 'About 76 years for one lap');
    },
  },
  'hale-bopp': {
    alt: 'A bright comet with a straight blue gas tail, a curved white dust tail and a faint thin sodium tail.',
    caption: 'Three tails from one comet. Dust drifts into a curve, while charged gas is swept straight back by the solar wind. The faint sodium tail needed special filters to see.',
    draw(k) {
      const random = seeded(1997);
      return space(k, random, 130) + tail(k, 250, 320, -0.42, 520, 88, '#fff3da', 0.8, 120) + tail(k, 250, 320, -0.78, 430, 34, '#62a8ff', 0.95) + tail(k, 250, 320, -0.62, 470, 6, '#ffb45a', 0.9)
        + head(k, 250, 320, 26, '#fff3da') + arrow(196, 352, 96, 412) + tag(150, 340, 'To the Sun') + tag(290, 60, 'Blue tail: charged gas') + tag(640, 330, 'White tail: dust')
        + pointer(690, 58, 566, 94) + tag(690, 44, 'Faint sodium tail');
    },
  },
  'comet-67p': {
    alt: 'A comet nucleus with a small lump and a large lump joined by a narrow neck, with jets of gas and dust.',
    caption: 'A simplified outline of the nucleus. The two-lump shape was measured by Rosetta. The gentle collision that may have made it is an interpretation.',
    draw(k) {
      const random = seeded(67);
      const outline = [[196, 196], [226, 142], [290, 122], [346, 146], [372, 188], [410, 204], [448, 176], [510, 150], [580, 164], [628, 214], [630, 276], [586, 326], [512, 342], [446, 320], [410, 274], [372, 262], [326, 286], [262, 284], [212, 250]];
      const jets = [[388, 198, -1.7, 150], [404, 196, -1.35, 170], [420, 200, -1.05, 140]].map(([x, y, a, l]) => tail(k, x, y, a, l, 22, '#dff2ff', 0.75)).join('');
      return space(k, random) + jets + path(smooth(outline), shade(k, ['#b7b0a8', '#676168', '#25232b']))
        + boulders(k, random, 26, 284, 206, 74, 66, ['#8d8686', '#4c474e', '#a49d96'], 9) + boulders(k, random, 40, 530, 246, 88, 78, ['#8d8686', '#4c474e', '#a49d96'], 11)
        + stroke('M378 196Q398 230 384 262', '#17151c', 8, 'opacity="0.55"')
        + tag(240, 92, 'Small lump') + tag(610, 124, 'Large lump') + tag(420, 32, 'Jets of gas and dust') + pointer(330, 356, 388, 256) + tag(300, 376, 'Neck') + scaleBar(470, 390, 200, 'About 2 km');
    },
  },
  'tempel-1': {
    alt: 'A cutaway of a comet surface. A cloud of fine powder rises from a small crater, exposing ice and dust underneath.',
    caption: 'A cutaway idea of what Deep Impact tested. The cloud and its ingredients were observed. The inside layers are drawn from what the cloud suggested.',
    draw(k) {
      const random = seeded(2005);
      const ground = 'M-10 262Q120 232 262 246L322 262Q356 318 400 320Q444 318 478 262L540 246Q680 232 810 262V460H-10Z';
      return space(k, random) + tail(k, 400, 312, -1.95, 300, 74, '#fff0d8', 0.65) + tail(k, 400, 312, -1.2, 300, 74, '#fff0d8', 0.65) + tail(k, 400, 312, -1.57, 300, 66, '#ffffff', 0.7) + ejecta(random, 400, 300, 170, 270, [-2.4, -0.75])
        + path(ground, k.lin([[0, '#6f665f'], [0.18, '#57525c'], [0.5, '#4a5a72'], [1, '#2b3850']])) + stroke('M-10 262Q120 232 262 246L322 262Q356 318 400 320Q444 318 478 262L540 246Q680 232 810 262', '#2b2526', 9)
        + times(90, () => circle(random.range(0, 800), random.range(300, 440), random.range(1, 4), random.pick(['#cfe8fa', '#8fb2cc', '#e8dcc6']), 'opacity="0.6"'))
        + tag(400, 36, 'Cloud of very fine powder') + pointer(140, 190, 170, 236) + tag(150, 178, 'Dark, sunbaked surface') + tag(400, 416, 'Dust and ice, with lots of empty space');
    },
  },
  borisov: {
    alt: 'An open path that bends past the Sun once, outside the orbits of Earth and Mars, and does not close.',
    caption: 'The curve uses the measured openness of Borisov’s path. Its direction on the page is arbitrary. It never closes, so there is no lap time.',
    draw(k) {
      const random = seeded(2019);
      const [x, y, scale] = [400, 140, 76];
      const line = openPath({ ...VISITOR_PATHS.borisov, scale, x, y });
      return space(k, random) + orbitRing(x, y, scale, BLUE) + orbitRing(x, y, scale * 1.52, '#ff9a7a') + sun(k, x, y, 13)
        + stroke(smooth(line, false), INK, 3.4) + tail(k, 400, y + 2 * scale, 1.57, 92, 24, '#dff2ff', 0.85) + head(k, 400, y + 2 * scale, 13)
        + arrow(100, 243, 142, 254) + arrow(658, 254, 700, 243) + tag(120, 300, 'Arrives once') + tag(680, 300, 'Leaves for good') + tag(640, 52, 'Dashed rings: Earth and Mars') + tag(400, 432, 'An open path, not a loop');
    },
  },
  'atlas-3i': {
    alt: 'Three open paths past the Sun. ʻOumuamua turns sharply, Borisov bends gently, and 3I/ATLAS is almost straight.',
    caption: 'Three known visitors, three open paths. The faster the visitor, the less the Sun can bend its path. Directions on the page are arbitrary, so this is not a map of where they are.',
    draw(k) {
      const random = seeded(2025);
      const [x, y, scale] = [400, 150, 74];
      const line = (id, color, width, extra = '') => stroke(smooth(openPath({ ...VISITOR_PATHS[id], scale, x, y }), false), color, width, extra);
      return space(k, random) + orbitRing(x, y, scale, BLUE) + orbitRing(x, y, scale * 1.52, '#ff9a7a') + sun(k, x, y, 9)
        + line('oumuamua', '#f0a58a', 2.6, 'stroke-dasharray="9 7"') + line('borisov', '#9fd8ff', 2.6, 'stroke-dasharray="9 7"') + line('atlas-3i', AMBER, 5)
        + head(k, 400, y + 1.36 * scale, 10, '#ffe2ae') + tag(666, 44, '1I/ʻOumuamua', { fill: '#ffc9b4' }) + pointer(588, 40, 528, 46) + tag(400, 338, '2I/Borisov', { fill: '#bfe6ff' }) + tag(120, 158, '3I/ATLAS', { fill: '#ffd798' }) + tag(400, 416, 'Dashed rings: orbits of Earth and Mars');
    },
  },
  oumuamua: {
    alt: 'A point of light whose brightness rises and falls, beside two possible shapes: one long and one flat.',
    caption: 'Telescopes saw only a changing point of light. A long shape and a flat shape could both explain it, so both are drawn with a question mark. The curve is schematic.',
    draw(k) {
      const random = seeded(2017);
      const curve = Array.from({ length: 81 }, (_, i) => [66 + i * 3.6, 268 - 74 * Math.abs(Math.sin((i / 80) * TAU * 1.25 + 0.4)) ** 0.6]);
      return space(k, random) + rect(36, 92, 340, 236, '#0a1328', `rx="18" opacity="0.92" stroke="${BLUE}" stroke-opacity="0.35"`) + stroke('M60 116V288H356', '#afbedb', 2.4)
        + stroke(`M${curve.map(([a, b]) => `${n(a)} ${n(b)}`).join('L')}`, '#ffd877', 4) + label(208, 316, 'Time', { size: 18, fill: '#afbedb' }) + label(100, 136, 'Bright', { size: 18, fill: '#afbedb' })
        + group('transform="rotate(-18 594 148)"', path(smooth(lumpy(random, 594, 148, 152, 19, 0.12, 17)), shade(k, ['#f0c0a0', '#a3604a', '#43241f'])))
        + group('transform="rotate(12 594 318)"', path(smooth(lumpy(random, 594, 318, 122, 34, 0.05, 17)), shade(k, ['#f0c0a0', '#a3604a', '#43241f'])), oval(588, 310, 92, 17, '#f0c0a0', 'opacity="0.25"'))
        + tag(206, 66, 'What was measured') + tag(594, 48, 'Two shapes that would fit') + tag(594, 232, 'Long?') + tag(594, 402, 'Flat?') + tag(206, 378, 'Light rises and falls');
    },
  },
  bennu: {
    alt: 'A dark, diamond-shaped asteroid covered in loose boulders.',
    caption: 'Bennu’s spinning-top outline and boulder-covered surface were mapped by OSIRIS-REx. The individual rocks here are invented.',
    draw(k) {
      const random = seeded(101955);
      const outline = [[400, 52], [462, 82], [528, 138], [566, 194], [560, 226], [514, 284], [452, 334], [400, 352], [344, 332], [282, 280], [238, 222], [240, 190], [280, 136], [342, 80]];
      return space(k, random) + path(smooth(outline), shade(k, DARK)) + boulders(k, random, 150, 400, 202, 138, 130, ['#8a8684', '#4b484c', '#a5a09c', '#39363c'], 15)
        + pointer(664, 104, 520, 170) + tag(670, 92, 'Loose boulders') + pointer(138, 124, 288, 184) + tag(130, 112, 'Dark with carbon') + scaleBar(236, 386, 330, 'About 500 m');
    },
  },
  ryugu: {
    alt: 'A dark asteroid shaped like a spinning top, with a ridge around its middle and two marked sampling places.',
    caption: 'Hayabusa2 mapped the ridge and the boulders. The two dots stand for two sampling places and are not a landing map.',
    draw(k) {
      const random = seeded(162173);
      const outline = [[400, 44], [470, 84], [548, 150], [598, 196], [548, 246], [470, 314], [400, 350], [330, 314], [252, 246], [202, 196], [252, 150], [330, 84]];
      return space(k, random) + path(smooth(outline), shade(k, ['#93979f', '#4c4f59', '#1d1e26'])) + boulders(k, random, 100, 400, 198, 150, 118, ['#7d818b', '#3f424c', '#979ba3', '#2f313a'], 13)
        + stroke('M206 197Q400 252 594 197', '#c3c8d2', 7, 'opacity="0.55"') + [[446, 172], [370, 246]].map(([x, y]) => circle(x, y, 9, AMBER, 'stroke="#1d1202" stroke-width="2.5"')).join('')
        + pointer(140, 96, 232, 190) + tag(130, 84, 'Ridge') + pointer(660, 88, 460, 166) + tag(664, 76, 'Two sampling places') + scaleBar(202, 386, 396, 'About 900 m');
    },
  },
  didymos: {
    alt: 'A larger asteroid with a small moon on a round orbit, above a line of light that dips each time the moon passes.',
    caption: 'Astronomers timed the moon from dips in the light of the pair. They did not need to see two separate dots. The curve is schematic.',
    draw(k) {
      const random = seeded(65803);
      return space(k, random) + oval(400, 142, 238, 54, 'none', `stroke="${INK}" stroke-width="2.6" stroke-dasharray="7 8" opacity="0.8"`) + path(smooth(lumpy(random, 400, 142, 82, 72, 0.05)), shade(k, STONY)) + boulders(k, random, 34, 400, 142, 66, 58, ['#b9a58e', '#6f5f52'], 7)
        + path(smooth(lumpy(random, 612, 164, 17, 14, 0.1)), shade(k, STONY)) + tag(400, 44, 'Didymos') + tag(660, 126, 'Dimorphos')
        + rect(60, 262, 680, 116, '#0a1328', `rx="18" opacity="0.92" stroke="${BLUE}" stroke-opacity="0.35"`) + stroke('M88 298H196L210 336H238L252 298H378L392 318H420L434 298H560L574 336H602L616 298H712', '#ffd877', 4)
        + tag(400, 420, 'The light dips when the moon passes');
    },
  },
  dimorphos: {
    alt: 'A small rubble-pile moon with a fan of dust and rock flying off one side and an arrow showing the push the other way.',
    caption: 'The result, not the machinery: rock flew one way and Dimorphos was pushed the other. The cloud was seen by telescopes and by LICIACube.',
    draw(k) {
      const random = seeded(2022);
      return space(k, random) + ejecta(random, 380, 220, 300, 330, [2.35, 3.95]) + tail(k, 388, 220, 2.6, 300, 62, '#f7e6cc', 0.45) + tail(k, 388, 220, 3.7, 300, 62, '#f7e6cc', 0.45) + tail(k, 388, 220, 3.14, 300, 62, '#ffffff', 0.45)
        + path(smooth(lumpy(random, 478, 220, 116, 92, 0.05)), shade(k, STONY)) + boulders(k, random, 80, 478, 220, 96, 76, ['#b9a58e', '#6f5f52', '#cbb89e'], 13)
        + arrow(606, 220, 700, 220, AMBER, 7) + tag(170, 60, 'Dust and rock fly off') + tag(664, 178, 'Push') + tag(478, 92, 'Dimorphos') + scaleBar(362, 364, 232, 'About 160 m');
    },
  },
  vesta: {
    alt: 'A cutaway of Vesta showing a crust, a rocky mantle and an iron-rich core, with a giant basin at the bottom.',
    caption: 'The basin was mapped by Dawn. The inside is a model based on gravity and meteorites, not a view of the layers.',
    draw(k) {
      const random = seeded(1807);
      const whole = 'M400 40C496 40 566 104 566 200C566 256 540 304 500 332Q470 296 436 292Q414 294 400 322Q386 294 364 292Q330 296 300 332C260 304 234 256 234 200C234 104 304 40 400 40Z';
      const right = k.clip(rect(400, 0, 400, H, '#fff'));
      const left = k.clip(rect(0, 0, 400, H, '#fff'));
      const craters = [[300, 130, 25], [346, 84, 14], [270, 212, 19], [340, 196, 31], [316, 280, 15], [374, 136, 11]].map(([x, y, r]) => oval(x, y, r, r * 0.8, '#6d6157', 'opacity="0.75"') + stroke(`M${x - r} ${y}A${r} ${n(r * 0.8)} 0 0 0 ${x + r} ${y}`, '#e3d8c6', 2, 'opacity="0.6"')).join('');
      return space(k, random) + group(left, path(whole, shade(k, STONY)), craters)
        + group(right, path(whole, '#8f7b67'), group('transform="translate(52 24.7) scale(0.87)"', path(whole, '#a5603c')), circle(400, 190, 69, k.rad([[0, '#ffe3a8'], [1, '#d08a3a']]))) + stroke('M400 40V322', '#1a1410', 3)
        + pointer(668, 96, 541, 146) + tag(678, 84, 'Crust') + pointer(676, 206, 508, 214) + tag(684, 214, 'Mantle') + pointer(664, 312, 432, 214) + tag(656, 330, 'Iron-rich core') + pointer(196, 382, 390, 318) + tag(190, 400, 'Giant basin and its mountain');
    },
  },
  apophis: {
    alt: 'Earth with a ring showing high satellites. The predicted path of Apophis passes just inside the ring and misses Earth.',
    caption: 'Distances from Earth are drawn to scale, but the path is flattened onto the page. Apophis itself is far too small to show. This is the predicted pass on 13 April 2029.',
    draw(k) {
      const random = seeded(2029);
      // 4 px per 1,000 km: Earth 6,371 km, high satellites 42,164 km and Apophis about 38,000 km from Earth’s centre.
      return space(k, random) + circle(300, 216, 168.7, 'none', `stroke="${BLUE}" stroke-width="2.6" stroke-dasharray="5 8"`) + k.glow(300, 216, 62, '#7fc4ff', 0.5) + circle(300, 216, 25.5, k.rad([[0, '#bfe9ff'], [0.5, '#2f86d6'], [1, '#0c2f63']], [0.35, 0.3, 0.8]))
        + stroke('M560 -10Q356 210 536 460', AMBER, 3.4, 'stroke-dasharray="11 8"') + circle(452, 216, 6, STONY[0]) + arrow(479, 361, 491, 386) + tag(300, 276, 'Earth') + pointer(190, 50, 220, 68) + tag(150, 38, 'High satellites') + pointer(640, 190, 462, 214) + tag(650, 178, 'Closest point in 2029') + tag(300, 428, 'A close pass, and a safe miss');
    },
  },
};

export const MISSION_SCENES = {
  dart: {
    alt: 'Before the test one orbit took 11 hours 55 minutes. After it, a slightly smaller orbit took about 11 hours 23 minutes.',
    caption: 'The two bars are drawn to scale. The change in the size of the orbit is exaggerated so that you can see it.',
    draw(k) {
      const random = seeded(926);
      const full = 372;
      return space(k, random) + circle(202, 206, 150, 'none', `stroke="${INK}" stroke-width="3" stroke-dasharray="8 9" opacity="0.75"`) + circle(202, 206, 118, 'none', `stroke="${AMBER}" stroke-width="4"`)
        + path(smooth(lumpy(random, 202, 206, 46, 41, 0.05)), shade(k, STONY)) + circle(320, 206, 9, STONY[0]) + tag(202, 40, 'Before') + tag(202, 116, 'After', { fill: '#ffd798' }) + tag(202, 400, 'Around Didymos')
        + label(404, 120, 'Before', { size: 21, anchor: 'start' }) + rect(404, 132, full, 40, INK, 'rx="8"') + label(418, 159, '11 h 55 min', { size: 21, anchor: 'start', fill: '#0a1328' })
        + label(404, 222, 'After', { size: 21, anchor: 'start' }) + rect(404, 234, (full * 683) / 715, 40, AMBER, 'rx="8"') + label(418, 261, 'About 11 h 23 min', { size: 21, anchor: 'start', fill: '#0a1328' })
        + tag(590, 330, 'About half an hour shorter');
    },
  },
  rosetta: {
    alt: 'Rosetta watches from above while Philae touches the comet, bounces, and comes to rest beside a shady cliff.',
    caption: 'Philae’s landing in three steps, with the bounce simplified. It worked in the shade for more than two days.',
    draw(k) {
      const random = seeded(1112);
      const lander = (x, y, turn = 0) => group(`transform="translate(${x} ${y}) rotate(${turn})"`, stroke('M-13 13L-6 0M13 13L6 0M0 15V0', INK, 3), rect(-13, -15, 26, 17, '#cfd8e6', 'rx="4"'));
      return space(k, random) + path('M-10 330Q120 292 262 312T470 306Q560 300 596 316L610 178Q664 150 720 172L810 150V460H-10Z', k.lin([[0, '#8d8686'], [0.4, '#57525a'], [1, '#26232b']])) + path('M596 316L610 178Q560 260 508 306Z', '#0b0a10', 'opacity="0.55"')
        + stroke('M196 116Q216 210 232 284', AMBER, 3, 'stroke-dasharray="8 8"') + stroke('M232 288Q380 70 552 290', AMBER, 3, 'stroke-dasharray="8 8"') + lander(232, 296) + lander(552, 292, 28)
        + rect(166, 74, 34, 26, '#cfd8e6', 'rx="4"') + rect(72, 80, 84, 14, '#3f6fae') + rect(210, 80, 84, 14, '#3f6fae') + tag(182, 52, 'Rosetta')
        + tag(210, 360, '1. First touch') + tag(392, 146, '2. Bounce') + tag(560, 372, '3. Rest in shadow');
    },
  },
  'deep-impact': {
    alt: 'Three views of one patch of comet: a flat surface, a bright cloud of powder in 2005, and a softened crater in 2011.',
    caption: 'One place, three times. The powder cloud hid the new crater in 2005. A second spacecraft finally saw it in 2011.',
    draw(k) {
      const random = seeded(74);
      const ground = (top) => path(`M4 170${top}L244 170V222H4Z`, k.lin([[0, '#7a7068'], [1, '#3a4358']]));
      return space(k, random, 50)
        + panel(0, 'Before', ground('Q124 162 244 170') + times(16, () => circle(random.range(16, 232), random.range(182, 214), random.range(1.5, 4), '#a59a8e', 'opacity="0.7"')))
        + panel(1, 'July 2005', ejecta(random, 124, 172, 150, 120, [-2.6, -0.55]) + tail(k, 124, 172, -1.57, 140, 58, '#fff3dd', 0.7) + ground('L90 170Q124 212 158 170'))
        + panel(2, 'February 2011', ground('L74 170Q124 196 174 170') + stroke('M74 168Q124 194 174 168', '#d8cab6', 3.4, 'opacity="0.7"'))
        + tag(400, 46, 'What was under the surface?') + tag(400, 402, 'Fine powder and ice, loosely packed');
    },
  },
  'osiris-rex': {
    alt: 'Loose rubble on Bennu, then a sealed capsule, then grains in a laboratory holding clay, salts and carbon.',
    caption: 'From rubble pile to laboratory. A sealed capsule kept the grains away from Earth’s air and water.',
    draw(k) {
      const random = seeded(1216);
      const chip = (y, text, color) => rect(36, y, 176, 40, color, 'rx="20"') + label(124, y + 27, text, { size: 20, fill: '#0a1328' });
      return space(k, random, 50)
        + panel(0, 'Loose rubble', path(smooth(lumpy(random, 124, 118, 92, 84, 0.06)), shade(k, DARK)) + boulders(k, random, 60, 124, 118, 76, 68, ['#8a8684', '#4b484c', '#a5a09c'], 12))
        + panel(1, 'Sealed capsule', path('M52 128Q124 34 196 128L168 176H80Z', k.lin([[0, '#f0e6d8'], [1, '#8a7868']])) + stroke('M52 128H196', '#4b4038', 4) + times(16, () => circle(124 + random.range(-34, 34), 154 + random.range(-10, 12), random.range(2, 5), '#2c2a2e')))
        + panel(2, 'In the laboratory', chip(34, 'Clay', '#9fd0c0') + chip(90, 'Salts', '#f0ead8') + chip(146, 'Carbon', '#b9b4e8'))
        + arrow(258, 200, 280, 200) + arrow(518, 200, 540, 200) + tag(400, 46, 'Bennu, brought home') + tag(400, 402, 'Ingredients, not signs of life');
    },
  },
  hayabusa2: {
    alt: 'A proposed history: ice and rock together, then melted ice changing the minerals, then broken pieces gathering as Ryugu.',
    caption: 'This sequence is an interpretation of the returned grains. Nobody saw it happen. The water-altered minerals are the measured clue.',
    draw(k) {
      const random = seeded(1206);
      const parent = (inside) => circle(124, 116, 88, shade(k, ['#93979f', '#4c4f59', '#1d1e26'])) + inside;
      return space(k, random, 50)
        + panel(0, 'Ice and rock', parent(times(34, () => { const a = random.next() * TAU; const d = random.next() ** 0.6 * 74; return circle(124 + Math.cos(a) * d, 116 + Math.sin(a) * d, random.range(3, 8), '#cfe8fa', 'opacity="0.85"'); })))
        + panel(1, 'Ice melts', parent(circle(124, 116, 60, k.rad([[0, '#6fc0f0'], [1, '#2f6f9f']]), 'opacity="0.85"') + times(20, () => { const a = random.next() * TAU; const d = random.next() ** 0.6 * 50; return circle(124 + Math.cos(a) * d, 116 + Math.sin(a) * d, random.range(2.5, 6), '#7fc9a8'); })))
        + panel(2, 'Rubble gathers', times(16, () => path(smooth(lumpy(random, random.range(26, 222), random.range(24, 212), random.range(4, 12), random.range(4, 10), 0.2, 7)), '#6b6f7a')) + path(smooth([[124, 48], [164, 80], [198, 118], [164, 156], [124, 188], [84, 156], [50, 118], [84, 80]]), shade(k, ['#93979f', '#4c4f59', '#1d1e26'])))
        + arrow(258, 200, 280, 200) + arrow(518, 200, 540, 200) + tag(400, 46, 'How Ryugu may have formed') + tag(400, 402, 'Interpretation, not observed');
    },
  },
};
