// Drawings for the 2D view, for the time-lapse stages that no other picture
// covers. The 3D view shows these moments itself, so it never uses them.

import { H, W, circle, group, label, n, oval, rect, seeded, starfield, stroke, times } from './kit.js';

const TAU = Math.PI * 2;
const [CX, CY] = [400, 215];
const SQUASH = 0.42;

const space = (k, random, inner = '#101d42') => rect(0, 0, W, H, k.rad([[0, inner], [1, '#03060f']], [0.5, 0.48, 0.75])) + starfield(random, 80);
const tag = (x, y, text) => {
  const width = text.length * 7.7 + 24;
  return rect(x - width / 2, y - 17, width, 25, '#0a1328', 'rx="12.5" opacity="0.82"') + label(x, y, text, { size: 14 });
};
const ring = (r, color, extra = '') => oval(CX, CY, r, r * SQUASH, 'none', `stroke="${color}" ${extra}`);
const at = (r, angle) => [CX + Math.cos(angle) * r, CY + Math.sin(angle) * r * SQUASH];
const star = (k, r, halo = '#ffb45a') => k.glow(CX, CY, r * 5, halo, 0.8) + circle(CX, CY, r, k.rad([[0, '#fff6d8'], [0.6, '#ffb838'], [1, '#f0641a']]));

const grains = (random, count, inner, outer, colors, size = 2) => times(count, () => {
  const [x, y] = at(inner + (outer - inner) * random.next(), random.next() * TAU);
  return circle(x, y + random.range(-3, 3), random.range(0.6, size), random.pick(colors), 'opacity="0.8"');
});

const world = (k, r, angle, size, light, dark) => {
  const [x, y] = at(r, angle);
  return circle(x, y, size, k.rad([[0, light], [1, dark]], [0.36, 0.32, 0.8]));
};
const giants = (k, [j, s, u, v] = [170, 220, 270, 320]) => world(k, j, 0.5, 21, '#f0dfc2', '#8a5228') + world(k, s, 2.6, 17, '#ecd9a8', '#8d7038')
  + world(k, u, 4.0, 11, '#c3f0f0', '#4f9aa2') + world(k, v, 5.5, 11, '#4f97ea', '#1d3f86');
const rocky = (k, hot) => (hot
  ? [[56, 0.7], [78, 2.9], [102, 5.2], [126, 4.1]].map(([r, a]) => { const [x, y] = at(r, a); return k.glow(x, y, 22, '#ff7a2e', 0.8) + world(k, r, a, 8, '#ffd08a', '#8a2f14'); })
  : [[56, 0.7, 5, '#cdbfae', '#5d544d'], [78, 2.9, 8, '#f0d6a0', '#8f5f2c'], [102, 5.2, 9, '#8fd0ff', '#0c2f63'], [126, 4.1, 6, '#e0996a', '#7a2f18']].map((args) => world(k, ...args))).join('');

// The dark plains, roughly where they lie on the near side.
const PLAINS = [[-52, -62, 46, 38], [34, -58, 26, 22], [58, -12, 34, 26], [-84, -10, 38, 58], [-40, 48, 30, 24], [96, 20, 20, 18]];
const craters = (random, count) => times(count, () => {
  const [a, d, r] = [random.next() * TAU, Math.sqrt(random.next()) * 142, random.range(3, 13)];
  return circle(Math.cos(a) * d, Math.sin(a) * d, r, '#8d8984', 'opacity="0.55"') + stroke(`M${n(Math.cos(a) * d - r)} ${n(Math.sin(a) * d)}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(-r)}`, '#fff', 1.2, 'opacity="0.6"');
});
const moon = (k, stops, ...marks) => group(`transform="translate(${CX} ${CY})"`, circle(0, 0, 160, k.rad(stops, [0.36, 0.32, 0.82])), group(k.clip(circle(0, 0, 160, '#fff')), ...marks));
const PALE = [[0, '#f7f3ea'], [0.6, '#b8b3aa'], [1, '#6a6765']];

export const LAPSE_SCENES = {
  'solar-cloud'(k) {
    const random = seeded(4600);
    return space(k, random) + times(26, () => oval(CX + random.range(-250, 250), CY + random.range(-120, 120), random.range(40, 120), random.range(28, 74), random.pick(['#3d5fae', '#7a4a9c', '#a8506a', '#2f7f9c']), `opacity="0.24" ${k.blur(18)}`))
      + k.glow(CX, CY, 90, '#ff9a5a', 0.7) + stroke('M196 300A230 96 0 0 0 604 300m-6 -16l6 16l-17 2', '#5cc8ff', 3, 'opacity="0.8"') + tag(CX, 424, 'A cold cloud falls inward and spins faster');
  },
  'solar-disc'(k) {
    const random = seeded(4567);
    return space(k, random, '#2a1a24') + ring(300, '#ff9a5a', `stroke-width="70" opacity="0.16" ${k.blur(14)}`) + grains(random, 520, 60, 350, ['#ffb06a', '#d9784a', '#8fa8d8']) + star(k, 34, '#ff8a4a') + tag(CX, 424, 'A young Sun with a flat, spinning disc');
  },
  'solar-dust'(k) {
    const random = seeded(4565);
    return space(k, random, '#241a24') + grains(random, 240, 60, 350, ['#d9a06a', '#a88a78']) + grains(random, 60, 60, 180, ['#a08a72', '#8a6a55'], 7) + ring(200, '#9fdcff', 'stroke-width="2" stroke-dasharray="8 8"') + grains(random, 50, 210, 350, ['#c4d9ea', '#9fc4e0'], 7) + star(k, 28) + tag(620, 90, 'Icy lumps beyond the frost line') + tag(CX, 424, 'Dust sticks together and grows');
  },
  'solar-giants'(k) {
    const random = seeded(4560);
    return space(k, random) + grains(random, 200, 60, 350, ['#d9a06a', '#8fa8d8']) + [185, 225, 262, 300].map((r) => ring(r, '#0a1020', 'stroke-width="16" opacity="0.8"')).join('') + star(k, 28) + giants(k, [185, 225, 262, 300]) + tag(CX, 424, 'Giant planets clear gaps in the disc');
  },
  'solar-shift'(k) {
    const random = seeded(4500);
    return space(k, random) + [[165, '#d9ad7c'], [218, '#e6cd92'], [272, '#8fd6dc'], [318, '#5a93ea']].map(([r, color]) => ring(r, color, 'stroke-width="34" opacity="0.16"')).join('') + star(k, 28) + giants(k) + stroke('M590 150l44 -18m-14 -4l14 4l-7 13M300 160l24 14m-15 1l15 -1l-6 -14', '#ffb648', 4) + tag(CX, 424, 'Shaded bands: a loose range of ideas, not known routes');
  },
  'solar-rocky'(k) {
    const random = seeded(4400);
    return space(k, random, '#2a1a1a') + grains(random, 110, 50, 140, ['#a08a72', '#77706a'], 5) + star(k, 28) + rocky(k, true) + giants(k) + k.glow(...at(92, 1.7), 40, '#fff0c4', 1) + tag(CX, 424, 'Rocky lumps crash, melt and join');
  },
  'solar-today'(k) {
    const random = seeded(2026);
    return space(k, random) + [56, 78, 102, 126, 170, 220, 270, 320].map((r) => ring(r, '#5f8fd0', 'stroke-width="1.4" opacity="0.5"')).join('') + grains(random, 90, 142, 154, ['#a08a72', '#77706a']) + star(k, 28) + rocky(k, false) + giants(k) + tag(CX, 424, 'Eight planets today, with distances squeezed');
  },
  'moon-magma'(k) {
    const random = seeded(4490);
    return space(k, random, '#2a1420') + k.glow(CX, CY, 270, '#ff7a2e', 0.6) + moon(k, [[0, '#ffd08a'], [0.5, '#e2622a'], [1, '#4a1414']], times(34, () => oval(random.range(-150, 150), random.range(-150, 150), random.range(12, 40), random.range(6, 18), '#3a1414', 'opacity="0.6"'))) + tag(CX, 424, 'A magma ocean. Its depth is not known');
  },
  'moon-crust'(k) {
    const random = seeded(4400);
    return space(k, random) + moon(k, PALE, times(12, () => stroke(`M${n(random.range(-150, 130))} ${n(random.range(-130, 130))}q${n(random.range(10, 40))} ${n(random.range(-26, 26))} ${n(random.range(40, 80))} ${n(random.range(-20, 20))}`, '#ff7a26', 3, 'opacity="0.75"')), craters(random, 12)) + tag(CX, 424, 'Pale crystals float up and make a crust');
  },
  'moon-basins'(k) {
    const random = seeded(3900);
    return space(k, random) + moon(k, PALE, craters(random, 40), PLAINS.map(([x, y, a, b]) => oval(x, y, a + 5, b + 5, '#eeeae2', 'opacity="0.7"') + oval(x, y, a, b, '#918d87'))) + stroke('M700 40L586 118m4 -17l-4 17l17 1', '#ffb648', 5) + circle(712, 32, 11, '#8a7a6c') + tag(CX, 424, 'Giant impacts leave wide basins');
  },
  'moon-maria'(k) {
    const random = seeded(3500);
    return space(k, random) + moon(k, PALE, craters(random, 34), PLAINS.map(([x, y, a, b]) => oval(x, y, a, b, '#5f5c5a')), stroke('M-90 -20q14 22 4 44M54 -20q10 10 20 6', '#ff7a26', 4)) + tag(CX, 424, 'Lava fills the low places and sets dark');
  },
  'moon-tides'(k) {
    const random = seeded(2000);
    return space(k, random) + oval(260, CY, 118, 76, '#5cc8ff', 'opacity="0.35" transform="rotate(-14 260 215)"') + circle(260, CY, 74, k.rad([[0, '#bfe9ff'], [0.5, '#2f86d6'], [1, '#0c2f63']], [0.35, 0.3, 0.8])) + circle(600, 190, 24, k.rad(PALE)) + stroke('M640 188h56m-13 -9l13 9l-13 9', '#ffb648', 4) + tag(260, 336, 'Tidal bulge, hugely exaggerated') + tag(620, 250, 'The Moon drifts outward') + tag(CX, 424, 'Tides move the Moon away, not always at one speed');
  },
};
