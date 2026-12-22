// Picture panels for the guided tours. The Sun and Moon tours already move in
// 3D, so these show what the 3D view cannot: insides, comparisons and causes.

import { H, W, circle, group, label, n, oval, path, rect, ridge, ripples, seeded, smooth, starfield, stroke, times } from './kit.js';
import { GALAXY_SCENES, NEBULA_SCENES } from './sky-scenes.js';

const space = (k, random, count = 80, inner = '#101d42') => rect(0, 0, W, H, k.rad([[0, inner], [1, '#03060f']], [0.5, 0.5, 0.75])) + starfield(random, count);
const tag = (x, y, text) => { const width = text.length * 7.7 + 24; return rect(x - width / 2, y - 17, width, 25, '#0a1328', 'rx="12.500" opacity="0.82"') + label(x, y, text, { size: 14 }); };
const pointer = (x1, y1, x2, y2) => stroke(`M${x1} ${y1}L${x2} ${y2}`, '#ffb648', 2) + circle(x2, y2, 4, '#ffb648');
const earth = (k, x, y, r) => circle(x, y, r, k.rad([[0, '#bfe9ff'], [0.5, '#2f86d6'], [1, '#0c2f63']], [0.35, 0.3, 0.8])) + group(k.clip(circle(x, y, r, '#fff')), group(`transform="translate(${x} ${y}) scale(${(r / 50).toFixed(3)})"`, path(smooth([[-14, -10], [4, -14], [20, -10], [28, 2], [18, 12], [16, 28], [6, 36], [0, 22], [-2, 8], [-14, 4]]), '#5a9a56') + path(smooth([[-10, -24], [0, -38], [22, -42], [42, -24], [36, -12], [16, -18]]), '#7aa860') + stroke('M-44 -16q24 -8 44 2M-34 18q24 8 52 -2', '#fff', 5, 'opacity="0.75"')));
const molten = (k, x, y, r, random, light = '#ffd08a') => k.glow(x, y, r * 1.6, '#ff7a2e', 0.6) + circle(x, y, r, k.rad([[0, light], [0.45, '#e2622a'], [1, '#4a1414']], [0.36, 0.32, 0.82])) + group(k.clip(circle(x, y, r, '#fff')), times(13, () => { const a = random.next() * 6.283; const d = random.next() * r * 0.9; return oval(x + Math.cos(a) * d, y + Math.sin(a) * d, r * random.range(0.1, 0.28), r * random.range(0.05, 0.14), '#3a1414', 'opacity="0.62"'); }));

export const STORY_SCENES = {
  // ---- The Sun's future --------------------------------------------------------------
  'sun-today'(k) {
    const random = seeded(46);
    const half = (r, fill) => path(`M300 ${225 - r}A${r} ${r} 0 0 1 300 ${225 + r}Z`, fill);
    return space(k, random) + k.glow(300, 225, 290, '#ffb52e', 0.5) + circle(300, 225, 178, k.rad([[0, '#fff3c4'], [0.6, '#ffb52e'], [1, '#e8590c']], [0.36, 0.34, 0.8])) + [[210, 180, 15], [240, 270, 10], [180, 250, 8]].map(([x, y, r]) => oval(x, y, r, r * 0.6, '#8d3a10', 'opacity="0.7"')).join('') + half(178, '#f0862a') + times(9, (i) => { const a = -1.45 + i * 0.36; return stroke(`M${n(300 + Math.cos(a) * 142)} ${n(225 + Math.sin(a) * 142)}q${n(Math.cos(a + 0.8) * 26)} ${n(Math.sin(a + 0.8) * 26)} ${n(Math.cos(a) * 28)} ${n(Math.sin(a) * 28)}`, '#ffe0a0', 3, 'opacity="0.8"'); }) + half(126, '#ffb846') + stroke('M344 210l16 10l-10 12l20 8l-6 14l24 2l4 14', '#fff6dc', 2.6) + half(46, '#fffbe6')
      + pointer(560, 86, 334, 214) + tag(604, 74, 'Core: hydrogen becomes helium') + pointer(602, 156, 408, 204) + tag(626, 146, 'Light bounces out slowly') + pointer(618, 246, 452, 262) + tag(638, 250, 'Hot gas churns') + stroke('M500 360H700', '#ffe9a8', 4, 'stroke-dasharray="3 10"') + earth(k, 726, 360, 15) + tag(612, 396, 'Then 8 minutes to Earth');
  },
  'sun-brighter'(k) {
    const random = seeded(47);
    return rect(0, 0, W, H, k.lin([[0, '#f0a050'], [0.5, '#ffdc9a'], [0.6, '#fff0c8']])) + k.glow(560, 116, 330, '#fffdf0', 1) + circle(560, 116, 58, '#ffffff') + path(ridge(random, { y: 250, rise: 60, bumps: 9, sharp: true }), '#c98a5a') + rect(-5, 246, 810, 210, k.lin([[0, '#e0b07a'], [1, '#8a5232']])) + path(smooth([[250, 268, 1], [400, 256], [590, 262], [650, 280], [540, 296], [360, 292]]), k.lin([[0, '#bfe6e6'], [1, '#5fa8b0']])) + path(smooth([[190, 270], [400, 250], [640, 256], [710, 282], [560, 306], [330, 304]]), 'none', 'stroke="#fff6e0" stroke-width="5" opacity="0.7"')
      + stroke(times(26, () => { const x = random.range(-10, 790); const y = random.range(312, 440); return `M${n(x)} ${n(y)}l${n(random.range(14, 34))} ${n(random.range(-10, 12))}l${n(random.range(10, 30))} ${n(random.range(-8, 14))}M${n(x + 18)} ${n(y)}l${n(random.range(-8, 12))} ${n(random.range(12, 26))}`; }), '#5f3520', 2.4, 'opacity="0.6"') + times(6, (i) => stroke(`M${300 + i * 62} 250q-10 -16 0 -30t0 -30`, '#fff', 5, 'opacity="0.45"')) + stroke('M88 330q26 -30 58 -26q34 4 44 30M96 330q8 -12 14 -20M120 330q2 -16 6 -24M146 330q0 -14 0 -26M170 332q-4 -14 -10 -22', '#fff6e0', 5) + tag(560, 34, 'A slightly brighter Sun') + tag(460, 330, 'Seas shrinking into the sky') + tag(140, 366, 'Dry seabed');
  },
  'sun-red-giant'(k) {
    const random = seeded(48);
    return rect(0, 0, W, H, k.lin([[0, '#2a0a10'], [0.6, '#8a2418'], [1, '#e2622a']])) + starfield(random, 30, { height: 120 }) + k.glow(470, 330, 460, '#ff7a3a', 0.8) + circle(470, 330, 262, k.rad([[0, '#ffd08a'], [0.45, '#f4562a'], [1, '#a01f10']], [0.45, 0.35, 0.72])) + times(16, () => oval(random.range(270, 670), random.range(110, 300), random.range(18, 54), random.range(8, 20), random.pick(['#ffb06a', '#c9341a']), `opacity="0.3" ${k.blur(6)}`)) + circle(92, 82, 13, '#ffd877') + tag(112, 126, 'The Sun today, same sky')
      + path(ridge(random, { y: 340, rise: 60, bumps: 12, sharp: true }), '#2a0f10') + rect(-5, 340, 810, 116, k.lin([[0, '#4a1a14'], [1, '#160808']])) + stroke('M80 360q60 14 110 4t130 24t150 -14t180 26', '#ff8a3d', 7) + stroke('M80 360q60 14 110 4t130 24t150 -14t180 26', '#ffe08a', 2.4) + tag(470, 420, 'If Earth survives, it will be bare, melted rock');
  },
  'sun-nebula'(k) {
    const random = seeded(49);
    return space(k, random, 120) + [[250, 170, '#e0679f', 0.42, 14], [210, 140, '#7f8dff', 0.4, 10], [168, 112, '#4fd6c4', 0.55, 12], [120, 82, '#c9f7e0', 0.5, 8]].map(([rx, ry, color, opacity, blur], i) => group(`transform="translate(400 215) rotate(${i * 21 - 24})"`, oval(0, 0, rx, ry, 'none', `stroke="${color}" stroke-width="${34 - i * 5}" opacity="${opacity}" ${k.blur(blur)}`), oval(0, 0, rx, ry, 'none', `stroke="${color}" stroke-width="1.6" opacity="0.7"`))).join('') + times(30, (i) => { const a = (i / 30) * 6.283; return stroke(`M${n(400 + Math.cos(a) * 70)} ${n(215 + Math.sin(a) * 52)}L${n(400 + Math.cos(a) * 220)} ${n(215 + Math.sin(a) * 150)}`, '#d8fff4', 1.2, 'opacity="0.2"'); }) + k.glow(400, 215, 50, '#fff', 1) + circle(400, 215, 6, '#fff') + pointer(620, 66, 410, 208) + tag(646, 54, 'The hot core lights the gas') + tag(400, 426, 'A glowing shell that fades in tens of thousands of years');
  },
  'sun-white-dwarf'(k) {
    const random = seeded(50);
    return space(k, random, 120) + k.glow(250, 206, 190, '#b9dcff', 0.75) + circle(250, 206, 84, k.rad([[0, '#ffffff'], [0.6, '#dcecff'], [1, '#8fb4e8']])) + earth(k, 550, 206, 84) + tag(250, 334, 'The Sun, as a white dwarf') + tag(550, 334, 'Earth today') + tag(400, 410, 'About the same width, but with half the Sun’s mass packed in');
  },
  // ---- How the Moon formed ---------------------------------------------------------------
  'moon-two-worlds'(k) {
    const random = seeded(51);
    return space(k, random, 90, '#2a1a2a') + k.glow(60, 420, 190, '#ffd877', 0.8) + circle(50, 430, 44, '#fff0c4') + stroke('M96 360A470 400 0 0 1 700 30', '#5cc8ff', 2.4, 'stroke-dasharray="8 8" opacity="0.7"') + stroke('M160 408A600 470 0 0 1 730 96', '#ffb648', 2.4, 'stroke-dasharray="8 8" opacity="0.7"') + molten(k, 430, 170, 86, random) + molten(k, 650, 300, 46, random, '#ffb68a') + stroke('M620 262q-26 -34 -66 -42m14 -9l-14 9l10 13', '#ffb648', 4) + dustRing(random, 40, 400, 230, 380) + tag(430, 282, 'Young Earth') + tag(650, 372, 'Theia, perhaps as big as Mars');
  },
  'moon-impact'(k) {
    const random = seeded(52);
    return space(k, random, 60, '#3a1a1a') + molten(k, 330, 260, 150, random) + molten(k, 500, 150, 74, random, '#ffe0b0') + k.glow(432, 196, 220, '#fff3c8', 1) + times(44, () => { const a = random.range(-1.9, 0.75); const d = random.range(70, 330); const [x, y] = [440 + Math.cos(a) * d, 190 + Math.sin(a) * d]; return stroke(`M${n(440 + Math.cos(a) * d * 0.55)} ${n(190 + Math.sin(a) * d * 0.55)}L${n(x)} ${n(y)}`, random.pick(['#ffd27a', '#ff8a3d', '#fff0c4']), random.range(1, 4), 'opacity="0.75"') + circle(x, y, random.range(1.6, 7), random.pick(['#ffb04a', '#a8452a', '#ffd98a'])); }) + stroke('M640 36q-40 18 -66 52m2 -17l-2 17l16 -5', '#ffb648', 4) + tag(676, 28, 'A slanted hit') + tag(400, 430, 'Rock melts, and some of it turns to vapor');
  },
  'moon-debris'(k) {
    const random = seeded(53);
    const ring = (front) => times(260, () => { const a = random.next() * Math.PI + (front ? 0 : Math.PI); const d = random.range(0.62, 1); const hot = d < 0.78; return circle(400 + Math.cos(a) * 340 * d, 220 + Math.sin(a) * 108 * d, random.range(0.9, 4.4), hot ? random.pick(['#ffd98a', '#ff9a4a']) : random.pick(['#c9704a', '#8a5a4a', '#ffb06a']), 'opacity="0.9"'); });
    return space(k, random, 70, '#2a1622') + ring(false) + molten(k, 400, 220, 122, random) + ring(true) + pointer(650, 70, 600, 176) + tag(660, 58, 'Pieces here can start to gather') + pointer(150, 74, 214, 218) + tag(150, 62, 'Pieces here fall back or get torn') + tag(400, 420, 'A disk of melted rock and vapor');
  },
  'moon-gathering'(k) {
    const random = seeded(54);
    return space(k, random, 80, '#241a30') + molten(k, 90, 380, 190, random) + molten(k, 500, 190, 82, random, '#fff0c4') + [[640, 110, 20], [660, 230, 14], [600, 300, 24], [380, 90, 16], [720, 170, 9], [420, 320, 11]].map(([x, y, r]) => molten(k, x, y, r, random) + stroke(`M${n(x + (500 - x) * 0.18)} ${n(y + (190 - y) * 0.18)}L${n(x + (500 - x) * 0.34)} ${n(y + (190 - y) * 0.34)}`, '#ffb648', 3)).join('') + stroke('M240 230A330 330 0 0 1 470 420', '#5cc8ff', 2, 'stroke-dasharray="7 7" opacity="0.6"') + tag(500, 306, 'The newborn Moon, still glowing') + tag(170, 424, 'Earth, very close') + tag(640, 40, 'Hours, or years? Models disagree');
  },
  'moon-today'(k) {
    const random = seeded(55);
    return space(k, random, 110) + earth(k, 116, 316, 88) + circle(560, 176, 122, k.rad([[0, '#f7f3ea'], [0.6, '#b8b3aa'], [1, '#6a6765']], [0.36, 0.32, 0.8])) + [[520, 130, 32, 24], [576, 118, 26, 20], [500, 186, 24, 30], [560, 176, 20, 14]].map(([x, y, a, b]) => oval(x, y, a, b, '#7d7a78', 'opacity="0.7"')).join('') + [[610, 226, 17], [540, 254, 12], [632, 160, 9], [586, 260, 7], [474, 232, 8]].map(([x, y, r]) => circle(x, y, r, '#8d8984') + stroke(`M${x - r} ${y}A${r} ${r} 0 0 1 ${x} ${y - r}`, '#fff', 1.6)).join('') + stroke('M184 262L498 160', '#8fff9a', 3.4) + stroke('M184 262L498 160', '#f0fff2', 1.2) + rect(490, 150, 17, 13, '#dfe8ee', 'stroke="#5f6f7f" stroke-width="1.6" transform="rotate(-14 498 156)"') + pointer(330, 90, 492, 150) + tag(286, 78, 'Mirror left by astronauts') + tag(300, 262, 'Laser beam') + stroke('M700 176h52m-11 -8l11 8l-11 8', '#ffb648', 4) + tag(690, 326, '3.8 cm farther each year') + tag(140, 432, 'Earth');
  },
  // ---- Lives of the stars -------------------------------------------------------------------
  'star-birth'(k) { return NEBULA_SCENES['eagle-nebula'](k); },
  'star-red-dwarf'(k) {
    const random = seeded(424);
    return space(k, random, 110, '#2a1420') + k.glow(250, 226, 300, '#ff5a2e', 0.55) + circle(250, 226, 128, k.rad([[0, '#ffd8a8'], [0.5, '#f0562f'], [1, '#7a1710']], [0.42, 0.38, 0.72])) + [[210, 190, 15], [292, 262, 11], [244, 286, 8]].map(([x, y, r]) => oval(x, y, r, r * 0.66, '#5a120c', 'opacity="0.6"')).join('') + stroke('M340 134C392 60 452 84 420 148C404 178 380 176 366 170', '#ffb06a', 13, `opacity="0.85" ${k.blur(3)}`) + stroke('M340 134C392 60 452 84 420 148C404 178 380 176 366 170', '#fff0d0', 3.6) + times(9, (i) => stroke(`M${430 + i * 9} ${150 + i * 7}l${64} ${n(24 + i * 3)}`, '#ff9a6a', 1.8, 'opacity="0.5"')) + circle(604, 232, 23, k.rad([[0, '#ffc9a0'], [0.6, '#a9563c'], [1, '#3d1a1a']], [0.24, 0.42, 0.8])) + stroke('M580 200q-24 32 0 64', '#ffd0a0', 2.4, 'opacity="0.7"') + tag(604, 292, 'A close-in planet takes the blast') + tag(480, 44, 'A flare') + tag(250, 414, 'Small and dim, but it lasts for trillions of years');
  },
  'star-sirius'(k) {
    const random = seeded(86);
    return space(k, random, 100) + k.glow(230, 196, 260, '#a9ccff', 0.7) + circle(230, 196, 120, k.rad([[0, '#ffffff'], [0.6, '#cfe0ff'], [1, '#7f9fe0']])) + k.glow(520, 196, 42, '#fff', 0.9) + circle(520, 196, 1.3, '#fff') + pointer(600, 96, 524, 190) + tag(624, 84, 'Sirius B, drawn to scale: a speck') + circle(662, 262, 76, '#0a1328', 'stroke="#5cc8ff" stroke-width="2"') + stroke('M528 202L600 236', '#5cc8ff', 1.6, 'stroke-dasharray="4 5"') + circle(640, 262, 23, '#eaf2ff') + earth(k, 692, 262, 25) + label(662, 316, 'Up close: Earth-sized', { size: 13 }) + tag(230, 354, 'Sirius A, about 1.7 Suns wide') + tag(400, 426, 'The speck holds as much mass as our whole Sun');
  },
  'star-supergiant'(k) {
    const random = seeded(764);
    const cx = 60;
    const unit = 0.262; // Pixels per Sun radius, so every distance below is to scale.
    return space(k, random, 80, '#2a1218') + k.glow(cx, 220, 330, '#ff6a2a', 0.6) + circle(cx, 220, 750 * unit, k.rad([[0, '#ffd49a'], [0.45, '#ff6a32'], [1, '#8a1a0c']])) + times(18, () => { const a = random.next() * 6.283; const d = random.next() * 170; return oval(cx + Math.cos(a) * d, 220 + Math.sin(a) * d, random.range(18, 44), random.range(12, 30), random.pick(['#ffd08a', '#c9341a']), `opacity="0.32" ${k.blur(7)}`); }) + [[215, '#5cc8ff'], [327, '#ff9d7a'], [1119, '#ffe0a8'], [2054, '#fff0c4']].map(([r, color]) => circle(cx, 220, r * unit, 'none', `stroke="${color}" stroke-width="2.2" stroke-dasharray="7 6"`)).join('') + circle(cx, 220, 1.2, '#fff')
      + tag(cx + 90, 40, 'Earth’s and Mars’s orbits fit inside') + stroke(`M${cx + 60} 52L${cx + 30} 166`, '#ffb648', 2) + tag(cx + 1119 * unit, 404, 'Jupiter’s orbit') + tag(cx + 2054 * unit, 110, 'Saturn’s orbit') + tag(cx + 330, 226, 'Edge of Betelgeuse, very roughly');
  },
  'star-supernova'(k) {
    const random = seeded(1987);
    return space(k, random, 110, '#1f1a44') + times(46, (i) => { const a = (i / 46) * 6.283 + random.range(-0.05, 0.05); const l = random.range(120, 260); return stroke(`M${n(400 + Math.cos(a) * 40)} ${n(212 + Math.sin(a) * 34)}L${n(400 + Math.cos(a) * l * 1.15)} ${n(212 + Math.sin(a) * l * 0.78)}`, random.pick(['#ffd27a', '#ff8a5a', '#9fd0ff', '#ff9ac0']), random.range(1.4, 5), 'opacity="0.65"'); }) + oval(400, 212, 236, 160, 'none', `stroke="#ff8a5a" stroke-width="17" opacity="0.5" ${k.blur(7)}`) + oval(400, 212, 172, 116, 'none', `stroke="#9fd0ff" stroke-width="13" opacity="0.55" ${k.blur(6)}`) + k.glow(400, 212, 170, '#fff', 1) + circle(400, 212, 30, '#fff')
      + [['O', 150, 96, 'oxygen'], ['Ca', 660, 104, 'calcium'], ['Si', 142, 310, 'silicon'], ['Fe', 654, 316, 'iron']].map(([symbol, x, y, name]) => circle(x, y, 27, '#0a1328', 'stroke="#ffb648" stroke-width="2.4"') + label(x, y + 7, symbol, { size: 20, fill: '#ffd79b' }) + label(x, y + 46, name, { size: 14 })).join('') + tag(400, 426, 'Atoms in your bones and blood were made in stars');
  },
  'star-remnant'(k) {
    const random = seeded(30);
    const beam = (s) => path(`M250 206L${250 + s * 210} ${206 - s * 170}L${250 + s * 250} ${206 - s * 110}Z`, k.lin([[0, '#bfe0ff', 0.95], [1, '#bfe0ff', 0]], s > 0 ? [0, 1, 1, 0] : [1, 0, 0, 1]));
    return space(k, random, 110) + beam(1) + beam(-1) + k.glow(250, 206, 90, '#a9ccff', 0.9) + circle(250, 206, 26, k.rad([[0, '#fff'], [1, '#8fb4ff']])) + stroke('M222 232A40 14 -20 0 0 282 216m-8 -7l8 7l-9 7', '#ffb648', 3) + oval(590, 206, 134, 30, k.rad([[0.2, '#fff3cc'], [0.5, '#ff9a3d', 0.9], [1, '#b83a1a', 0]])) + circle(590, 206, 50, 'none', `stroke="#ffb45a" stroke-width="9" ${k.blur(3)}`) + circle(590, 206, 42, '#000') + path('M464 206Q590 252 716 206Q590 230 464 206Z', '#ffe6b0') + tag(250, 346, 'Neutron star: a city-sized ball') + tag(590, 346, 'Black hole: for the heaviest stars') + tag(400, 420, 'Two very different leftovers');
  },
  // ---- Out to the galaxies ----------------------------------------------------------------------
  'galaxy-home'(k) { return GALAXY_SCENES['milky-way'](k); },
  'galaxy-clouds'(k) {
    const random = seeded(1519);
    const cloudOf = (x, y, rx, ry, turn, count) => group(`transform="translate(${x} ${y}) rotate(${turn})"`, oval(0, 0, rx, ry, k.rad([[0, '#dfeaff', 0.6], [1, '#8fb0ff', 0]])), times(count, () => { const a = random.next() * 6.283; const d = random.next(); return circle(Math.cos(a) * d * rx * 0.85, Math.sin(a) * d * ry * 0.85, random.range(0.6, 1.8), random.pick(['#fff', '#cfe0ff', '#ffb6cc']), 'opacity="0.85"'); }));
    return rect(0, 0, W, H, k.lin([[0, '#040818'], [0.7, '#12264a'], [1, '#2a4a5a']])) + starfield(random, 190, { height: 370 }) + path('M-20 40Q180 130 300 30L380 -20H-20Z', '#cfe0ff', `opacity="0.12" ${k.blur(18)}`) + cloudOf(300, 150, 96, 52, -20, 100) + cloudOf(530, 96, 52, 26, 30, 50) + k.glow(352, 120, 18, '#ff8fb4', 1) + tag(300, 232, 'Large Magellanic Cloud') + tag(560, 154, 'Small Magellanic Cloud') + path(ridge(random, { y: 356, rise: 40, bumps: 8 }), '#0c1a2a') + rect(-5, 354, 810, 100, k.lin([[0, '#12304a'], [1, '#050d18']])) + ripples(random, 26, { y: 360, height: 76, color: '#bcd8ff', opacity: 0.3 }) + path('M560 392Q640 418 736 386L720 412Q640 430 580 412Z', '#1a1210') + stroke('M646 402V300', '#1a1210', 5) + path('M650 304Q706 340 700 384L650 384Z', '#4a3a30') + tag(180, 418, 'Seen with your own eyes, from the south');
  },
  'galaxy-andromeda'(k) {
    const random = seeded(110);
    const swirl = (x, y, size, turn, color, core) => group(`transform="translate(${x} ${y}) rotate(${turn}) scale(1 0.36)"`, circle(0, 0, size, k.rad([[0, core], [0.25, color, 0.7], [1, color, 0]])), times(2, (i) => stroke(smooth(Array.from({ length: 18 }, (_, j) => { const t = j / 17; const a = i * Math.PI + t * 5.4; const r = size * (0.15 + 0.8 * t); return [Math.cos(a) * r, Math.sin(a) * r]; }), false), '#eef3ff', size * 0.07, `opacity="0.4" ${k.blur(4)}`))) + k.glow(x, y, size * 0.3, core, 1);
    return space(k, random, 120) + swirl(190, 280, 168, -20, '#8fb4ff', '#ffe2a8') + swirl(590, 160, 210, 24, '#b79aee', '#ffd9a8') + stroke('M444 208L330 238m16 -12l-16 12l18 6', '#ffb648', 4) + tag(396, 182, '110 km every second') + tag(190, 378, 'Milky Way') + tag(600, 268, 'Andromeda') + tag(400, 430, 'Will they merge? A 2025 study says about 50:50');
  },
  'galaxy-whirlpool'(k) { return GALAXY_SCENES.whirlpool(k); },
  'galaxy-giants'(k) { return GALAXY_SCENES.m87(k); },
  'galaxy-dawn'(k) { return GALAXY_SCENES['jades-gs-z14-0'](k); },
};

function dustRing(random, count, cx, cy, reach) {
  return times(count, () => { const a = random.next() * 6.283; const d = reach * random.range(0.5, 1); return circle(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.55, random.range(1, 4), random.pick(['#c98a62', '#8a6a5a', '#ffd0a0']), 'opacity="0.7"'); });
}
