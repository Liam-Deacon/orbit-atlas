// Globes, cutaways and charts. Everything here is drawn from numbers or named
// features, so a new planet stage or star needs data rather than new code.

import { circle, group, label, n, oval, path, rect, seeded, smooth, stroke, times } from './kit.js';

// Very simplified outlines of land facing the viewer, on a globe of radius 50.
// Continents before about 600 million years ago are close to guesswork.
const LAND = {
  scraps: [[[-30, -12], [-18, -18], [-10, -8], [-22, 0]], [[12, 14], [26, 8], [30, 20], [16, 26]], [[-8, 28], [4, 26], [2, 36], [-8, 36]]],
  rodinia: [[[-32, -10], [-10, -26], [16, -20], [30, -2], [18, 18], [-6, 22], [-28, 10]]],
  gondwana: [[[-20, 8], [6, 0], [30, 10], [34, 30], [6, 48], [-24, 38]], [[-38, -14], [-24, -20], [-20, -8], [-32, 0]], [[8, -26], [20, -30], [24, -20], [12, -16]]],
  devonian: [[[-26, 14], [8, 8], [32, 18], [22, 42], [-8, 48], [-28, 34]], [[-34, -22], [-10, -28], [2, -14], [-16, -4], [-34, -8]], [[16, -30], [32, -26], [34, -12], [20, -14]]],
  pangaea: [[[-18, -40], [10, -42], [26, -26], [20, -10], [4, -4], [18, 6], [32, 14], [28, 32], [6, 44], [-16, 34], [-22, 10], [-28, -14]]],
  jurassic: [[[-26, -38], [8, -44], [32, -28], [24, -14], [-2, -12], [-24, -14]], [[-24, -4], [2, -4], [24, 6], [30, 22], [10, 42], [-10, 38], [-24, 16]]],
  cretaceous: [[[-44, -26], [-28, -38], [-18, -24], [-30, -8], [-42, -10]], [[-34, 2], [-18, 0], [-14, 16], [-26, 36], [-34, 20]], [[-4, -8], [18, -10], [28, 6], [16, 32], [6, 34], [0, 12]], [[0, -36], [28, -36], [40, -20], [16, -18], [2, -22]], [[30, 18], [38, 14], [38, 26]]],
  paleogene: [[[-10, -6], [14, -10], [28, 4], [18, 32], [8, 34], [0, 10]], [[-8, -36], [22, -42], [42, -24], [24, -16], [0, -20]], [[34, -4], [40, -6], [40, 6]], [[-46, 4], [-36, 0], [-34, 18], [-42, 26]]],
  today: [[[-14, -10], [4, -14], [20, -10], [28, 2], [18, 12], [16, 28], [6, 36], [0, 22], [-2, 8], [-14, 4]], [[-10, -24], [0, -38], [22, -42], [42, -24], [36, -12], [22, -12], [16, -18], [-2, -18]], [[26, 18], [30, 14], [29, 26]]],
  noachis: [[[-44, 8], [-12, -2], [20, 4], [46, 0], [40, 32], [0, 48], [-36, 36]]],
};

const FEATURES = {
  bands: (k, random, colors, { count = 9, wave = 3 } = {}) => times(count, (i) => { const y = -50 + (i / count) * 100; const h = 100 / count + 1; const w = random.range(-wave, wave); return path(`M-52 ${n(y)}Q-20 ${n(y + w)} 0 ${n(y)}T52 ${n(y)}V${n(y + h)}Q20 ${n(y + h - w)} 0 ${n(y + h)}T-52 ${n(y + h)}Z`, colors[i % colors.length]); }),
  craters: (k, random, color, { count = 16, max = 8 } = {}) => times(count, () => { const x = random.range(-44, 44); const y = random.range(-44, 44); const r = 1.4 + random.next() ** 2 * max; return circle(x, y, r, color, 'opacity="0.55"') + stroke(`M${n(x - r)} ${n(y)}A${n(r)} ${n(r)} 0 0 1 ${n(x)} ${n(y - r)}`, '#fff', 0.8, 'opacity="0.4"'); }),
  lava: (k, random, color, { count = 9 } = {}) => times(count, () => { const x = random.range(-44, 34); const y = random.range(-42, 40); return stroke(`M${n(x)} ${n(y)}q${n(random.range(4, 14))} ${n(random.range(-9, 9))} ${n(random.range(10, 24))} ${n(random.range(-7, 12))}`, color, random.range(1.2, 3.4), 'opacity="0.95"'); }) + times(5, () => oval(random.range(-36, 36), random.range(-36, 36), random.range(4, 11), random.range(2, 6), color, 'opacity="0.6"')),
  land: (k, random, name, { color = '#8a7a4e', edge = '#5f5636' } = {}) => LAND[name].map((points) => path(smooth(points), color, `stroke="${edge}" stroke-width="1"`)).join(''),
  clouds: (k, random, color, { count = 8, opacity = 0.7 } = {}) => times(count, () => { const y = random.range(-42, 42); return stroke(`M${n(random.range(-46, 20))} ${n(y)}q${n(random.range(6, 16))} ${n(random.range(-7, 7))} ${n(random.range(18, 34))} ${n(random.range(-4, 4))}`, color, random.range(2.4, 5.4), `opacity="${opacity}"`); }),
  caps: (k, random, color, { north = 10, south = 10 } = {}) => (north ? oval(0, -50, north * 2.7, north, color) : '') + (south ? oval(0, 50, south * 2.7, south, color) : ''),
  spot: (k, random, color, { x, y, rx, ry, ring = null }) => oval(x, y, rx, ry, color, ring ? `stroke="${ring}" stroke-width="1.8"` : ''),
  patch: (k, random, color, { points, opacity = 1 }) => path(smooth(points), color, `opacity="${opacity}"`),
  lines: (k, random, color, { d, width = 1.4, opacity = 0.8 }) => stroke(d, color, width, `opacity="${opacity}"`),
  dots: (k, random, color, { count = 20, size = 1 } = {}) => times(count, () => circle(random.range(-42, 42), random.range(-42, 42), size, color)),
  haze: (k, random, color, { opacity = 0.35 } = {}) => circle(0, 0, 50, color, `opacity="${opacity}"`),
};

/** A small picture of a world at one moment. look: { base, features, ring, glow, disk, extra, seed } */
export function drawGlobe(k, { base, features = [], ring = null, glow = null, disk = null, tip = 0, extra = null, seed = 1 }) {
  const random = seeded(seed * 97 + 13);
  const surface = circle(0, 0, 50, k.rad([[0, base[0]], [0.6, base[1]], [1, base[2]]], [0.36, 0.32, 0.78]));
  const drawn = features.map(([kind, color, options]) => FEATURES[kind](k, random, color, options)).join('');
  const shade = circle(0, 0, 50.5, k.rad([[0, '#000', 0], [0.58, '#000', 0.04], [0.86, '#01030a', 0.5], [1, '#01030a', 0.82]], [0.33, 0.3, 0.86]));
  const halo = glow ? circle(0, 0, 64, k.rad([[0.7, glow, 0.75], [1, glow, 0]])) : '';
  const ringHalf = (front) => (ring ? group(`transform="scale(1 0.3)" ${k.clip(rect(-110, front ? 0 : -110, 220, 110, '#fff'))}`, ring.map(([r, width, color]) => circle(0, 0, r, 'none', `stroke="${color}" stroke-width="${width}"`)).join('')) : '');
  const discs = disk ? times(5, (i) => oval(0, 0, 58 + i * 8, 15 + i * 3, 'none', `stroke="${disk}" stroke-width="${n(5 - i * 0.7)}" opacity="${n(0.5 - i * 0.08)}"`)) : '';
  const world = group(k.clip(circle(0, 0, 50, '#fff')), surface, drawn, shade);
  const extras = extra === 'impact' ? k.glow(-30, -26, 34, '#fff3c4', 1) + times(11, (i) => { const a = 2.2 + i * 0.27; return stroke(`M${n(-30 + Math.cos(a) * 8)} ${n(-26 + Math.sin(a) * 8)}l${n(Math.cos(a) * 24)} ${n(Math.sin(a) * 24)}`, '#ffd98a', 1.6); })
    : extra === 'tail' ? times(7, (i) => stroke(`M${46 + (i % 2) * 3} ${-27 + i * 9}q12 ${n((i - 3) * 1.4)} 24 ${n((i - 3) * 2.6)}`, '#a9d6ff', 1.8, 'opacity="0.6"'))
      : extra === 'moonlet' ? circle(-60, -30, 8, k.rad([[0, '#fff0e4'], [1, '#8d7468']], [0.35, 0.3, 0.8])) + stroke('M-74 -46Q-68 -44 -64 -38', '#ffb648', 1.8)
        : extra === 'outward' ? stroke('M54 24q12 -2 20 -12m-1 9l1 -9l-9 1', '#ffb648', 2.6)
          : extra === 'inward' ? stroke('M74 12q-6 11 -18 14m8 3l-8 -3l4 -8', '#ffb648', 2.6) : '';
  return group('transform="translate(80 70)"', halo, discs, group(`transform="rotate(${tip})"`, ringHalf(false), world, ringHalf(true)), extras);
}

/** Left half shows the outside, right half shows numbered layers cut open. */
export function drawCutaway(k, { layers, outside, seed = 5 }) {
  const cx = 150;
  const cy = 130;
  const R = 116;
  const random = seeded(seed);
  const skin = circle(cx, cy, R, k.rad([[0, outside[0]], [0.65, outside[1]], [1, outside[2]]], [0.34, 0.3, 0.8]));
  const cut = layers.map(({ color, radius }) => path(`M${cx} ${n(cy - R * radius)}A${n(R * radius)} ${n(R * radius)} 0 0 1 ${cx} ${n(cy + R * radius)}Z`, k.rad([[0, color], [1, color, 0.82]], [0, 0.5, 1]), 'stroke="#0a1328" stroke-width="1.4"')).join('');
  const marks = layers.map(({ radius }, i) => {
    const inner = layers[i + 1]?.radius ?? 0;
    const middle = ((radius + inner) / 2) * R;
    const thin = (radius - inner) * R < 15;
    const angle = (-52 + i * 25) * (Math.PI / 180);
    const [x, y] = [cx + Math.cos(angle) * middle, cy + Math.sin(angle) * middle];
    const [tx, ty] = thin ? [cx + Math.cos(angle) * (R + 20), cy + Math.sin(angle) * (R + 20)] : [x, y];
    return (thin ? stroke(`M${n(x)} ${n(y)}L${n(tx)} ${n(ty)}`, '#f0f5ff', 1.4) : '') + circle(tx, ty, 10.5, '#0a1328', 'stroke="#f0f5ff" stroke-width="1.5"') + label(tx, ty + 4.6, String(i + 1), { size: 13 });
  }).join('');
  return skin + group(k.clip(`<path d="M${cx} ${cy - R}A${R} ${R} 0 0 0 ${cx} ${cy + R}Z"/>`), times(12, () => oval(cx - random.next() * R, cy + random.range(-R, R), random.range(8, 26), random.range(2, 5), outside[2], 'opacity="0.35"'))) + cut + marks;
}

/** The color a hot, glowing surface looks. A rough guide, not a filter for photos. */
export function starColor(kelvin) {
  if (kelvin < 3000) return ['#ffd0a0', '#ff6a3a', '#8c1f12'];
  if (kelvin < 3800) return ['#ffdcae', '#ff8448', '#a83218'];
  if (kelvin < 5000) return ['#ffeccb', '#ffae5c', '#c9682a'];
  if (kelvin < 6100) return ['#fffbe8', '#ffd877', '#e0962f'];
  if (kelvin < 7600) return ['#ffffff', '#fff0cf', '#d8b987'];
  if (kelvin < 11000) return ['#ffffff', '#cfe0ff', '#7f9fe0'];
  return ['#ffffff', '#a9c6ff', '#5474d8'];
}

const SUN_COLORS = starColor(5772);
const disc = (k, x, y, r, colors, glow = true) => (glow ? k.glow(x, y, r * 1.5 + 14, colors[1], 0.5) : '') + circle(x, y, r, k.rad([[0, colors[0]], [0.6, colors[1]], [1, colors[2]]]));
const EARTH_ORBIT = 215; // In Sun radii.

/** The star beside the Sun, or beside planet orbits, always to true scale. */
export function drawStarSize(k, { name, radius, temp }) {
  const colors = starColor(temp);
  const base = rect(0, 0, 640, 280, k.lin([[0, '#060b1a'], [1, '#0d1836']]));
  if (radius < 0.03) {
    const scale = 62 / Math.max(radius, 0.00917);
    return base + disc(k, 190, 128, radius * scale, colors) + circle(430, 128, 0.00917 * scale, k.rad([[0, '#bfe9ff'], [0.5, '#2f86d6'], [1, '#0c2f63']], [0.35, 0.3, 0.8])) + label(190, 236, name) + label(430, 236, 'Earth, to the same scale');
  }
  if (radius <= 9) {
    const scale = 96 / Math.max(radius, 1);
    const [a, b] = [radius * scale, scale];
    const gap = 80 + Math.max(0, 50 - Math.min(a, b));
    const x1 = 320 - gap / 2 - a;
    const x2 = 320 + gap / 2 + b;
    const shift = 320 - (x1 - a + x2 + b) / 2;
    return base + disc(k, x1 + shift, 122, Math.max(2, a), colors) + disc(k, x2 + shift, 122, Math.max(2, b), SUN_COLORS) + label(x1 + shift, 252, name) + label(x2 + shift, 252, 'The Sun');
  }
  if (radius <= 150) {
    const r = 178;
    const sun = Math.max(1.1, r / radius);
    return base + disc(k, 172, 140, r, colors) + disc(k, 500, 122, sun, SUN_COLORS, false) + stroke(`M500 ${n(136 + sun)}v26`, '#afbedb', 1.6) + label(500, 192 + sun, 'The Sun, to scale') + label(196, 146, name, { fill: '#1d1202', size: 20 });
  }
  const span = Math.max(radius, 1119) * 1.12;
  const scale = 300 / span;
  const orbit = (distance, text, color) => stroke(`M40 ${n(140 - 0)}m${n(distance * scale)} 0`, color, 1) + circle(40, 140, distance * scale, 'none', `stroke="${color}" stroke-width="1.8" stroke-dasharray="5 5"`) + label(44 + distance * scale, 262, text, { size: 14, anchor: 'start', fill: color });
  return base + group(k.clip(rect(0, 0, 640, 280, '#fff')), disc(k, 40, 140, radius * scale, colors), orbit(EARTH_ORBIT, '', '#5cc8ff'), orbit(1119, '', '#ffd9a0')) + label(48 + EARTH_ORBIT * scale, 24, 'Earth’s orbit', { size: 14, anchor: 'start', fill: '#0b1c33' }) + stroke(`M${n(40 + EARTH_ORBIT * scale * 0.98)} 128V32`, '#0b1c33', 1.2, 'opacity="0.6"')
    + label(Math.min(500, 58 + 1119 * scale), 250, 'Jupiter’s orbit', { size: 14, anchor: 'start', fill: '#ffd9a0' }) + label(Math.min(470, 60 + radius * scale), 140, `Edge of ${name}`, { size: 16, anchor: 'start' }) + circle(40, 140, 1.4, '#fffbe8') ;
}

const HR = { width: 720, height: 480, left: 74, right: 24, top: 26, bottom: 62, hot: 32000, cool: 2200, bright: 1e6, dim: 1e-4 };
export function hrPoint({ temp, light }) {
  const tx = (Math.log10(HR.hot) - Math.log10(temp)) / (Math.log10(HR.hot) - Math.log10(HR.cool));
  const ty = (Math.log10(HR.bright) - Math.log10(light)) / (Math.log10(HR.bright) - Math.log10(HR.dim));
  return [HR.left + tx * (HR.width - HR.left - HR.right), HR.top + ty * (HR.height - HR.top - HR.bottom)];
}

/** Temperature against true brightness, astronomy's most useful chart. stars: [{ id, name, temp, light, dx?, dy?, anchor? }] */
export function drawStarChart(k, stars) {
  const area = (points, color) => path(smooth(points.map(([temp, light]) => hrPoint({ temp, light }))), color, 'opacity="0.22"');
  const bottom = HR.height - HR.bottom;
  const grid = [1e6, 1e4, 100, 1, 0.01, 1e-4].map((light, i) => { const [, y] = hrPoint({ temp: 5000, light }); return `<path d="M${HR.left} ${n(y)}H${HR.width - HR.right}" stroke="#7fa6e0" stroke-opacity="${light === 1 ? 0.5 : 0.18}"/>` + label(HR.left - 10, y + 5, ['1,000,000', '10,000', '100', '1', '0.01', '0.0001'][i], { size: 13, anchor: 'end', fill: '#afbedb', weight: 500 }); }).join('')
    + [30000, 10000, 6000, 4000, 2500].map((temp) => { const [x] = hrPoint({ temp, light: 1 }); return `<path d="M${n(x)} ${HR.top}V${bottom}" stroke="#7fa6e0" stroke-opacity="0.14"/>` + label(x, bottom + 20, `${temp.toLocaleString('en-US')} K`, { size: 13, fill: '#afbedb', weight: 500 }); }).join('');
  const [x1, y1] = hrPoint({ temp: 27000, light: 2e4 });
  return rect(0, 0, HR.width, HR.height, '#070d1e') + rect(HR.left, bottom + 32, HR.width - HR.left - HR.right, 7, k.lin([[0, '#7f9cff'], [0.34, '#dfe8ff'], [0.55, '#ffe39a'], [0.75, '#ffa257'], [1, '#e0452c']], [0, 0, 1, 0]), 'rx="3.5"') + label(HR.left, bottom + 55, 'Hotter, bluer', { size: 13, anchor: 'start', fill: '#a9c6ff' }) + label(HR.width - HR.right, bottom + 55, 'Cooler, redder', { size: 13, anchor: 'end', fill: '#ff9d7a' })
    + area([[31000, 9e4], [20000, 9000], [10000, 90], [7000, 7], [5400, 0.9], [3800, 0.09], [2900, 0.003], [2400, 0.0002], [2700, 0.00012], [3500, 0.007], [4900, 0.12], [6300, 1.4], [9000, 16], [18000, 1000], [30000, 1.4e4]], '#9fc0ff') + area([[5200, 40], [4600, 700], [3300, 2000], [2700, 14000], [2900, 900], [3900, 90], [4800, 22]], '#ffb06a') + area([[24000, 6e5], [9000, 5e5], [3000, 6e5], [2900, 3e4], [6000, 1.2e4], [14000, 4e4]], '#ff8fa0') + area([[31000, 0.09], [18000, 0.012], [8000, 0.0006], [9500, 0.0002], [22000, 0.003], [31000, 0.02]], '#d8ecff')
    + grid + label(x1 + 26, y1 + 104, 'Main sequence', { size: 15, fill: '#c9dcff', anchor: 'start' }) + label(...hrPoint({ temp: 3050, light: 130 }), 'Giants', { size: 15, fill: '#ffd0a0' }) + label(...hrPoint({ temp: 7000, light: 3.2e5 }), 'Supergiants', { size: 15, fill: '#ffc2cc' }) + label(...hrPoint({ temp: 11500, light: 0.0004 }), 'White dwarfs', { size: 15, fill: '#e3f0ff' })
    + `<text transform="translate(16 ${n((HR.top + bottom) / 2)}) rotate(-90)" text-anchor="middle" font-size="13" fill="#afbedb">Light given off, in Suns</text>`
    + stars.map((star) => { const [x, y] = hrPoint(star); const colors = starColor(star.temp); return `<a href="#encyclopedia/${star.id}" aria-label="${star.name}">${circle(x, y, 15, 'transparent')}${circle(x, y, 6, colors[1], 'stroke="#070d1e" stroke-width="2"')}${label(x + (star.dx ?? 11), y + (star.dy ?? 5), star.name, { size: 13.5, anchor: star.anchor ?? 'start' })}</a>`; }).join('');
}

/** A line of worlds at true relative widths, for the Solar System page. */
export function drawPlanetSizes(k, planets) {
  const scale = 0.00072;
  let x = 26;
  const parts = planets.map(({ name, width, swatch, ring }) => {
    const r = (width * scale) / 2;
    const step = ring ? r * 2.3 : r;
    x += step;
    const drawn = (ring ? oval(x, 100, r * 2.2, r * 0.62, 'none', `stroke="${swatch[0]}" stroke-width="${n(r * 0.3)}" opacity="0.7"`) : '') + circle(x, 100, Math.max(r, 1.4), k.rad([[0, swatch[0]], [0.55, swatch[1]], [1, swatch[2]]], [0.34, 0.3, 0.8]));
    const text = label(x, 186, name, { size: 12.5, weight: 600 });
    x += step + 18 + Math.max(0, 23 - r);
    return drawn + text;
  });
  const total = x + 8;
  return { width: Math.ceil(total), body: rect(0, 0, total, 205, '#070d1e') + parts.join('') };
}
