// Dynamic Earth diagrams about the ground: plates, volcanoes, earthquakes, tsunamis.
//
// A diagram is { title, note, modes }. A mode is:
//   id, label   the button that chooses it
//   alt         what the picture shows, for people who do not see it
//   stages      [start, title, little, more], in time order, from 0
//   scene(k)    returns { back, move }: `back` is the still part and move(t) the rest
// Original drawings. Not to scale, and never a forecast.

import { longWaveSpeed } from '../lib/earth-physics.js';
import { circle, group, n, oval, path, rect, stroke, times } from './kit.js';
import { TURN, arrow, clamp, curve, flow, line, mix, phase, sway, tag, wrap } from './motion-kit.js';

const SKY = [[0, '#0b1a33'], [1, '#2a5a86']];
const DUSK = [[0, '#101a36'], [1, '#5b4b6d']];
const rock = (k) => k.lin([[0, '#6b5242'], [0.5, '#54392f'], [1, '#6e2f22']]);
const hot = (k) => k.lin([[0, '#ffd27a'], [1, '#f2622a']]);

// ---- Plates ----------------------------------------------------------------------

const LAYERS = [[0, 0.2, 0, 35, 15, 600], [0.2, 0.5, 35, 2890, 600, 3700], [0.5, 0.8, 2890, 5150, 4000, 5000], [0.8, 1, 5150, 6371, 5100, 5400]];
const RADIUS = 6371;

function inside(k) {
  const [cx, cy, size] = [235, 225, 200];
  const px = (km) => (km / RADIUS) * size;
  const back = rect(0, 0, 800, 450, k.lin(SKY))
    + circle(cx, cy, size, '#4aa36a') + circle(cx, cy, size - 4, k.rad([[0.55, '#e0662f'], [1, '#8d3423']]))
    + circle(cx, cy, px(3480), k.rad([[0.3, '#ffd76e'], [1, '#f59a35']])) + circle(cx, cy, px(1221), '#fff3c4')
    + tag(cx, cy - 145, 'Mantle') + tag(cx, cy - 68, 'Outer core', { size: 22 }) + tag(cx, cy + 9, 'Inner', { size: 20, fill: '#fff' });
  const loop = (side) => Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TURN; return [cx + side * (158 + Math.cos(a) * 24), cy + 20 + Math.sin(a) * 64]; });
  return {
    back,
    move(t) {
      const [from, to, top, bottom, cool, warm] = LAYERS.find(([, end]) => t <= end) ?? LAYERS.at(-1);
      const share = clamp((t - from) / (to - from));
      const [depth, heat] = [mix(top, bottom, share), mix(cool, warm, share)];
      const x = cx + size - px(depth);
      const say = (value, step) => (Math.round(value / step) * step).toLocaleString('en-GB');
      // The layer being crossed lights up all the way round.
      const [outer, inner] = [size - px(top), size - px(bottom)];
      const lit = Math.min(1, (t - from) * 12, to === 1 ? 1 : (to - t) * 12);
      return circle(cx, cy, (outer + inner) / 2, 'none', `stroke="#fff" stroke-width="${n(Math.max(8, outer - inner))}" opacity="${(clamp(lit) * 0.32).toFixed(2)}"`) + flow(loop(1), t, { count: 7, laps: 1, r: 4, color: '#ffc48f' }) + flow(loop(-1), t, { count: 7, laps: 1, r: 4, color: '#ffc48f' })
        + stroke(`M${cx + size} ${cy}H${n(x)}`, '#dff6ff', 5) + circle(x, cy, 11, '#fff', 'stroke="#06101f" stroke-width="4"')
        + rect(470, 130, 306, 190, '#081426', 'rx="18" opacity="0.88"')
        + tag(492, 172, 'How deep?', { anchor: 'start', size: 22, fill: '#a9d6f5' }) + tag(492, 208, `${say(depth, depth < 40 ? 1 : 50)} km`, { anchor: 'start', size: 32 })
        + tag(492, 258, 'How hot? About', { anchor: 'start', size: 22, fill: '#ffc9a0' }) + tag(492, 296, `${say(heat, 100)} °C`, { anchor: 'start', size: 32 });
    },
  };
}

function boundaries(k) {
  const [ridge, trench] = [250, 545];
  const slab = [[trench - 20, 232], [600, 262], [660, 330], [705, 440]];
  const seabed = (x) => 214 + Math.min(26, Math.abs(x - ridge) * 0.12);
  const stripe = k.clip(`<path d="${curve(0, trench, 30, seabed)}L${trench} 250${curve(trench, 0, 30, (x) => seabed(x) + 24).replace('M', 'L')}Z"/>`);
  const back = rect(0, 0, 800, 450, k.lin(SKY)) + rect(0, 235, 800, 215, k.lin([[0, '#b4472a'], [1, '#7c2520']]))
    + path(`M0 170H${trench + 20}L${trench} 250H0Z`, k.lin([[0, '#2f86bd', 0.85], [1, '#0f3f6b']]))
    + path(`${curve(0, trench, 30, (x) => seabed(x) + 22)}L${trench} 285H0Z`, '#59433a')
    + path('M560 258C575 200 590 172 640 160L668 108L700 160L800 152V285H605Z', '#7d6a4c') + path('M668 108l-14 27h28z', '#fff', 'opacity="0.8"')
    + tag(110, 150, 'Sea') + tag(742, 210, 'Land') + tag(130, 410, 'Hot, solid mantle', { size: 23 });
  return {
    back,
    move(t) {
      const travel = t * 1.1;
      const stripes = times(14, (i) => {
        const age = wrap(i / 14 + travel / 2);
        const fade = Math.min(1, age * 9, (1 - age) * 9).toFixed(2);
        return [-1, 1].map((side) => rect(ridge + side * age * 320 - 11, 205, 22, 70, i % 2 ? '#c9b48c' : '#4f6f86', `opacity="${fade}"`)).join('');
      });
      const melt = phase(t, 0.66, 0.85);
      return group(stripe, rect(0, 200, 560, 90, '#6d5a4c'), stripes)
        + stroke(line(slab), '#59433a', 34) + stroke(line(slab), '#8a7264', 12)
        + flow(slab, t, { count: 5, laps: 1.2, r: 5, color: '#e9d8b8' })
        + flow([[ridge, 440], [ridge, 330], [ridge, 236]], t, { count: 7, laps: 2, r: 8, color: '#ffb15c' })
        + arrow(ridge - 40, 300, ridge - 130, 300, '#ffe0b0', 8, 1 - phase(t, 0.55, 0.7) * 0.6) + arrow(ridge + 40, 300, ridge + 130, 300, '#ffe0b0', 8)
        + arrow(590, 300, 650, 385, '#ffe0b0', 8, phase(t, 0.55, 0.68))
        + flow([[668, 335], [672, 240], [668, 120]], t, { count: 6, laps: 2, r: 7, color: '#ff8a3c', show: melt })
        + (melt ? circle(668, 96 - 12 * melt, 16 * melt, '#cbbfc0', 'opacity="0.8"') + circle(690, 80 - 12 * melt, 20 * melt, '#cbbfc0', 'opacity="0.6"') : '')
        + tag(ridge, 198, 'Ridge') + tag(trench - 22, 332, 'Trench', { show: phase(t, 0.5, 0.65) });
    },
  };
}

// ---- Volcanoes ---------------------------------------------------------------------

function composite(k) {
  const magma = hot(k);
  const back = rect(0, 0, 800, 450, k.lin(DUSK)) + rect(0, 325, 800, 125, rock(k))
    + path('M170 330C270 300 340 250 378 178H422C460 250 530 300 630 330Z', k.lin([[0, '#8b7a72'], [1, '#4c3b38']]))
    + times(4, (i) => stroke(`M${n(215 + i * 38)} ${n(322 - i * 22)}Q400 ${n(262 - i * 34)} ${n(585 - i * 38)} ${n(322 - i * 22)}`, i % 2 ? '#c98d5b' : '#d8cfc8', 4, 'opacity="0.5"'));
  return {
    back,
    move(t) {
      const [swell, rise, burst, fall] = [phase(t, 0, 0.28), phase(t, 0.08, 0.48), phase(t, 0.5, 0.74), phase(t, 0.72, 1)];
      const top = mix(385, 178, rise);
      const puff = times(15, (i) => {
        const u = i / 14;
        const wide = u > 0.75 ? (u - 0.75) * 4 : 0;
        const side = i % 2 ? 1 : -1;
        return burst ? circle(400 + side * wide * 150 * burst + sway(t, 2, 6, i), 178 - Math.min(u, 0.8) * 165 * burst, (14 + u * 40) * burst, i % 3 ? '#8f8489' : '#6f656d', 'opacity="0.92"') : '';
      });
      const ash = fall ? times(34, (i) => { const u = wrap(i * 0.37 + t * 2); return circle(210 + ((i * 71) % 390) + sway(t, 1, 6, i), mix(70, 322, u), 3, '#d9d2d4', `opacity="${(fall * Math.min(1, u * 5, (1 - u) * 5) * 0.8).toFixed(2)}"`); }) : '';
      const ground = fall ? times(9, (i) => { const u = clamp(fall * 1.25 - i * 0.05); return circle(mix(425, 665, u), mix(195, 322, u ** 0.62), 14 + u * 14, i % 2 ? '#a0908c' : '#7d6f70', 'opacity="0.9"'); }) : '';
      return oval(400, 398, 78 + 26 * swell, 26 + 10 * swell, magma) + path(`M388 392L${n(393 - rise * 2)} ${n(top)}H${n(407 + rise * 2)}L412 392Z`, magma)
        + times(9, (i) => { const u = wrap(i / 9 + t * 3); return circle(400 + sway(t, 3, 4, i * 2), mix(385, top, u), 1.5 + u * 5.5, '#fff1cf', `opacity="${(phase(t, 0.2, 0.35) * Math.min(1, (1 - u) * 5) * 0.9).toFixed(2)}"`); })
        + puff + ash + (fall ? stroke('M170 330C270 300 340 250 378 178M422 178C460 250 530 300 630 330', '#cfc7c8', 6, `opacity="${(fall * 0.8).toFixed(2)}"`) : '') + ground
        + tag(545, 408, 'Magma chamber', { anchor: 'start', size: 24 }) + tag(330, 296, 'Bubbles', { anchor: 'end', size: 23, show: phase(t, 0.22, 0.32) * (1 - phase(t, 0.5, 0.6)) })
        + tag(120, 60, 'Ash', { show: burst }) + tag(690, 262, 'Hot ash flow', { size: 23, show: phase(t, 0.8, 0.9) });
    },
  };
}

function shield(k) {
  const magma = hot(k);
  const side = (x) => 330 - 86 * Math.cos(clamp((Math.abs(x - 400) / 365)) * Math.PI * 0.5) ** 1.1;
  const back = rect(0, 0, 800, 450, k.lin(DUSK)) + rect(0, 325, 800, 125, rock(k))
    + path(`${curve(35, 765, 40, side)}Z`, k.lin([[0, '#5d4b48'], [1, '#35292b']]))
    + times(3, (i) => stroke(curve(90 + i * 60, 710 - i * 60, 24, (x) => side(x) + 18 + i * 14), '#8d6f60', 3, 'opacity="0.55"'));
  return {
    back,
    move(t) {
      const [rise, spray, run] = [phase(t, 0, 0.26), phase(t, 0.26, 0.4) * (1 - phase(t, 0.7, 0.85) * 0.7), phase(t, 0.42, 0.92)];
      const cool = phase(t, 0.8, 1);
      const reach = 24 + run * 320;
      const lava = curve(400 - reach, 400 + reach * 0.86, 40, (x) => side(x) - 3);
      return oval(400, 402, 92, 28, magma) + path(`M391 396L395 ${n(mix(396, 246, rise))}H405L409 396Z`, magma)
        + (run ? stroke(lava, '#ff7a2e', 9) + stroke(lava, '#4a3a3a', 9, `opacity="${(cool * 0.85).toFixed(2)}"`) : '')
        + (spray > 0.02 ? times(26, (i) => {
          const u = wrap(i / 26 + t * 5);
          const x = 400 + ((i * 37) % 19 - 9) * 6 * u;
          return circle(x, 244 - spray * (4 * u * (1 - u)) * (70 + (i * 29) % 60), 5 - u * 2, i % 3 ? '#ff9a45' : '#ffd97a', `opacity="${Math.min(1, u * 8, (1 - u) * 8).toFixed(2)}"`);
        }) : '')
        + tag(520, 412, 'Runny magma', { anchor: 'start', size: 24 }) + tag(400, 96, 'Lava fountain', { show: phase(t, 0.3, 0.4) * (1 - phase(t, 0.6, 0.7)) })
        + tag(170, 222, 'Lava runs far', { show: phase(t, 0.55, 0.66) }) + tag(620, 222, 'One more layer', { show: cool });
    },
  };
}

function hotspot(k) {
  const plume = 570;
  const births = [-0.05, 0.3, 0.62];
  const back = rect(0, 0, 800, 450, k.lin(SKY)) + rect(0, 300, 800, 150, k.lin([[0, '#a43f28'], [1, '#6f221f']]))
    + path(`M${plume - 26} 450C${plume - 20} 380 ${plume - 40} 340 ${plume - 95} 304H${plume + 95}C${plume + 40} 340 ${plume + 20} 380 ${plume + 26} 450Z`, k.lin([[0, '#ffb45c'], [1, '#ff7434']]))
    + tag(plume + 42, 410, 'Hot rock rises', { anchor: 'start', size: 23 });
  return {
    back,
    move(t) {
      const moved = t * 470;
      const place = (i) => plume - (t - births[i]) * 470;
      const islands = births.map((born, i) => {
        const age = t - born;
        if (age <= 0) return '';
        const x = place(i);
        const tall = 108 * phase(age, 0, 0.2) - 62 * phase(age, 0.3, 0.95);
        const live = 1 - phase(age, 0.1, 0.2);
        return path(`M${n(x - 78)} 245Q${n(x - 22)} ${n(245 - tall * 0.55)} ${n(x - 9)} ${n(245 - tall)}H${n(x + 9)}Q${n(x + 22)} ${n(245 - tall * 0.55)} ${n(x + 78)} 245Z`, i % 2 ? '#5f7a52' : '#6b7f4e', 'stroke="#2e3a2a" stroke-width="3"')
          + (live > 0.02 ? stroke(`M${n(x)} 296V${n(247 - tall)}`, '#ff8a3c', 8, `opacity="${live.toFixed(2)}"`) : '') + tag(x, Math.min(160, 228 - tall), String(i + 1), { size: 24, show: phase(age, 0.12, 0.22) });
      });
      return group('', islands.join('')) + rect(0, 175, 800, 72, '#2f86bd', 'opacity="0.55"') + rect(0, 245, 800, 55, '#5d4a40')
        + times(12, (i) => { const x = 850 - wrap(i / 12 + moved / 900) * 900; return stroke(`M${n(x)} 252l-12 42`, '#8a7264', 4); })
        + stroke(`M${plume} 300V${n(mix(300, 246, 0.9))}`, '#ff8a3c', 10) + arrow(250, 273, 130, 273, '#ffe0b0', 8) + tag(330, 282, 'Plate moves', { size: 23 })
        + tag(place(0), 62, 'Oldest', { show: phase(t, 0.8, 0.9), size: 24 }) + tag(place(2), 62, 'Youngest', { show: phase(t, 0.8, 0.9), size: 24 });
    },
  };
}

// ---- Earthquakes -----------------------------------------------------------------------

const QUAKE = { focus: [215, 340], station: [640, 172], start: 0.06, p: 0.38 };
QUAKE.reach = Math.hypot(QUAKE.station[0] - QUAKE.focus[0], QUAKE.focus[1] - QUAKE.station[1]);
QUAKE.s = QUAKE.start + (QUAKE.p - QUAKE.start) * (6 / 3.5);
QUAKE.surface = QUAKE.start + (QUAKE.p - QUAKE.start) * (6 / 3);

/** The wiggle at one moment. Bigger and slower as each kind of wave arrives. */
function wiggle(t) {
  const after = (start, size, fade, cycles) => (t < start ? 0 : size * Math.exp(-(t - start) / fade) * Math.min(1, (t - start) * 60) * Math.sin((t - start) * cycles * TURN));
  return Math.sin(t * 400) * 0.8 + after(QUAKE.p, 11, 0.12, 60) + after(QUAKE.s, 22, 0.12, 42) + after(QUAKE.surface, 30, 0.2, 26);
}

function waves(k) {
  const [[fx, fy], [sx, sy]] = [QUAKE.focus, QUAKE.station];
  const under = k.clip('<rect x="0" y="172" width="800" height="278"/>');
  const back = rect(0, 0, 800, 450, k.lin(SKY)) + rect(0, 172, 800, 278, rock(k))
    + stroke('M0 240H800M0 320H800M0 396H800', '#ffffff', 2, 'opacity="0.12"') + stroke(`M${fx + 70} 172L${fx - 42} 450`, '#1c100c', 6)
    + rect(330, 16, 452, 108, '#f3ead6', 'rx="10"') + stroke('M342 70H770', '#b9a988', 1.5)
    + rect(sx - 16, sy - 24, 32, 26, '#d9e6f2', 'rx="4"') + tag(sx, sy + 34, 'Station', { size: 23 }) + tag(120, 160, 'Epicentre', { size: 23 }) + tag(fx + 20, fy + 52, 'Focus', { size: 23 });
  return {
    back,
    move(t) {
      const ring = (arrive) => Math.max(0, ((t - QUAKE.start) / (arrive - QUAKE.start)) * QUAKE.reach);
      const rings = (radius, color, width) => (radius > 4 ? times(3, (i) => (radius - i * 15 > 4 ? circle(fx, fy, radius - i * 15, 'none', `stroke="${color}" stroke-width="${width}" opacity="${(0.95 - i * 0.3).toFixed(2)}"`) : '')) : '');
      const end = mix(346, 768, t);
      const trace = curve(346, Math.max(347, end), Math.max(2, Math.round(t * 420)), (x) => 70 + wiggle((x - 346) / 422));
      const mark = (at, name) => (t > at ? stroke(`M${n(mix(346, 768, at))} 26V114`, '#7a3b2a', 2, 'stroke-dasharray="5 5"') + `<text x="${n(mix(346, 768, at) + 6)}" y="44" font-size="24" font-weight="800" fill="#7a2a1c">${name}</text>` : '');
      const push = t > QUAKE.p ? clamp(wiggle(t) / 6, -5, 5) : 0;
      return group(under, rings(ring(QUAKE.p), '#ffe08a', 5), rings(ring(QUAKE.s), '#ff8f7a', 7))
        + circle(fx, fy, 9 + 5 * phase(t, 0.02, 0.07), '#fff3c4') + circle(fx + 45, 172, 7, '#fff') + stroke(trace, '#26303f', 3) + mark(QUAKE.p, 'P') + mark(QUAKE.s, 'S')
        + rect(sx - 10 + push, sy - 50, 20, 26, '#ffcf6b', 'rx="3"');
    },
  };
}

const BANDS = ['#8a6a48', '#a9855a', '#6f5542', '#94705a', '#5b463c'];
const layers = (x, width, top) => times(8, (i) => rect(x, top + i * 58, width, 60, BANDS[i % BANDS.length]));

/** Aftershocks: dots that appear one by one along the fault, each with a small ripple. */
const AFTER = [[0.46, 8, 11], [0.22, -14, 8], [0.68, -10, 9], [0.36, 22, 7], [0.82, 14, 8], [0.12, 12, 6], [0.56, -26, 6]];
const aftershocks = (t, [x1, y1], [x2, y2]) => AFTER.map(([share, aside, size], i) => {
  const age = phase(t, 0.8 + i * 0.022, 0.86 + i * 0.022);
  if (!age) return '';
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [x, y] = [mix(x1, x2, share) - ((y2 - y1) / length) * aside, mix(y1, y2, share) + ((x2 - x1) / length) * aside];
  return circle(x, y, size * age, '#ffb36b', 'stroke="#3a1a10" stroke-width="2.5"') + circle(x, y, size + age * 26, 'none', `stroke="#ffd9a8" stroke-width="3" opacity="${((1 - age) * 0.8).toFixed(2)}"`);
}).join('');

/** A fault seen from the side. `lift` is how far the right-hand block moves up the slope. */
function dipFault({ from, to, lift, arrows, name }) {
  return (k) => {
    const [[x1, y1], [x2, y2]] = [from, to];
    const length = Math.hypot(x2 - x1, y2 - y1);
    const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
    // Both blocks reach well below the picture, so no gap shows when one of them climbs.
    const [ex, ey] = [x1 + ux * 900, y1 + uy * 900];
    const [bx, by] = [x1 - ux * 120, y1 - uy * 120];
    const left = k.clip(`<path d="M-50 ${y1}H${x1}L${n(ex)} ${n(ey)}V1200H-50Z"/>`);
    const right = k.clip(`<path d="M${n(bx)} ${n(by)}L${n(ex)} ${n(ey)}H1100V${n(by)}Z"/>`);
    const back = rect(0, 0, 800, 450, k.lin(SKY)) + group(left, layers(-50, 1000, 175));
    return {
      back,
      move(t) {
        const slip = phase(t, 0.44, 0.52) * 0.92 + phase(t, 0.8, 0.83) * 0.08;
        const strain = phase(t, 0.02, 0.42) * (1 - phase(t, 0.44, 0.5));
        const [dx, dy] = [-ux * lift * slip, -uy * lift * slip];
        const shake = t > 0.44 && t < 0.62 ? sway(t, 60, 3 * (1 - phase(t, 0.5, 0.62))) : 0;
        const ripple = phase(t, 0.46, 0.7);
        return `<g transform="translate(${n(dx + shake)} ${n(dy)})">${group(right, layers(-100, 1300, 175))}</g>`
          + stroke(`M${n(x1 - ux * 40)} ${n(y1 - uy * 40)}L${n(ex)} ${n(ey)}`, strain > 0.05 ? '#ffd27a' : '#1c100c', 5 + strain * 4)
          + (ripple > 0 && ripple < 1 ? times(3, (i) => circle(mix(x1, x2, 0.5), mix(y1, y2, 0.5), 30 + ripple * 260 + i * 22, 'none', `stroke="#ffe08a" stroke-width="5" opacity="${((1 - ripple) * 0.8).toFixed(2)}"`)) : '')
          + aftershocks(t, from, to) + arrows.map(([ax, bx2, ay]) => arrow(ax, ay, bx2, ay, '#fff2cf', 9, 0.45 + 0.55 * strain)).join('')
          + tag(150, 60, t > 0.84 ? 'Aftershocks' : strain > 0.3 ? 'Stuck, and bending' : slip > 0.5 ? name : 'Plates keep moving', { anchor: 'start' });
      },
    };
  };
}

function strikeSlip(k) {
  const back = rect(0, 0, 800, 225, k.lin([[0, '#6f8f55'], [1, '#88a464']])) + rect(0, 225, 800, 225, k.lin([[0, '#a89a5d'], [1, '#8d7f4c']]));
  const things = [[170, '#5a4632', 7], [400, '#454d58', 30], [630, '#4d9ad0', 20]];
  return {
    back,
    move(t) {
      const far = 62 * Math.min(1, t / 0.5);
      const slip = phase(t, 0.5, 0.58);
      const shift = (y) => {
        const away = Math.abs(y - 225) / 225;
        return (y < 225 ? 1 : -1) * far * mix(away ** 0.55, 1, slip);
      };
      const half = (x, top) => Array.from({ length: 15 }, (_, i) => { const y = (top ? 0 : 227) + (i / 14) * 223; return [x + shift(y), y]; });
      const ripple = phase(t, 0.52, 0.78);
      return things.map(([x, color, width]) => stroke(line(half(x, true)), color, width) + stroke(line(half(x, false)), color, width)).join('')
        + stroke('M0 225H800', slip > 0 && slip < 1 ? '#ffe08a' : '#2a1b12', 6)
        + (ripple > 0 && ripple < 1 ? times(3, (i) => circle(400, 225, 20 + ripple * 300 + i * 24, 'none', `stroke="#fff3c4" stroke-width="5" opacity="${((1 - ripple) * 0.8).toFixed(2)}"`)) : '')
        + aftershocks(t, [40, 225], [760, 225]) + arrow(60, 60, 150, 60, '#fff', 10) + arrow(740, 392, 650, 392, '#fff', 10)
        + tag(400, 42, 'Seen from above', { size: 23 }) + tag(170, 410, 'Fence', { size: 23 }) + tag(400, 410, 'Road', { size: 23 }) + tag(575, 330, 'Stream', { size: 23 }) + tag(290, 300, 'Aftershocks', { show: phase(t, 0.84, 0.92) });
    },
  };
}

// ---- Tsunamis -------------------------------------------------------------------------------

const SEA = 190;
const QUAKE_X = 215;
const floorAt = (x) => (x < 455 ? 400 : Math.max(150, 400 - (x - 455) * 0.82));
/** Real depth in metres for a place in the picture. */
export const depthAt = (x) => Math.max(0, ((floorAt(x) - SEA) / 210) * 4000);
const COAST = 455 + 210 / 0.82;
// Travel time from the earthquake, found by adding up small steps at the real speed for each depth.
const TRAVEL = (() => {
  const list = [0];
  for (let x = QUAKE_X + 1; x <= COAST; x += 1) list.push(list.at(-1) + 1 / longWaveSpeed(Math.max(8, depthAt(x))));
  return list.map((value) => (value / list.at(-1)) * 0.74);
})();
const travel = (x) => { const away = Math.abs(x - QUAKE_X); return x < QUAKE_X ? TRAVEL[1] * away : TRAVEL[Math.min(TRAVEL.length - 1, Math.round(away))]; };
const bump = (value, width) => Math.exp(-((value / width) ** 2));
const train = (time) => bump(time, 0.03) - 0.5 * bump(time - 0.065, 0.03) + 0.85 * bump(time - 0.13, 0.03) - 0.35 * bump(time - 0.19, 0.03);
/** Where the front of the wave is, in picture units. */
export function frontAt(t) {
  const at = TRAVEL.findIndex((value) => value >= t - 0.12);
  return QUAKE_X + (t < 0.12 ? 0 : at < 0 ? TRAVEL.length - 1 : at);
}

function journey(k) {
  const seabed = `${curve(0, 800, 80, floorAt)}V450H0Z`;
  const back = rect(0, 0, 800, 450, k.lin(SKY));
  const water = k.lin([[0, '#49a5d8'], [1, '#0c3358']]);
  const land = k.lin([[0, '#b9985f'], [1, '#54392f']]);
  return {
    back,
    move(t) {
      const lift = phase(t, 0.03, 0.1);
      const height = (x) => {
        const grown = 13 * Math.min(2.8, (210 / Math.max(3, floorAt(x) - SEA)) ** 0.25);
        return SEA - grown * (t < 0.12 ? lift * bump(x - QUAKE_X, 48) : train(t - 0.12 - travel(x)));
      };
      const flood = phase(t, 0.86, 0.97);
      const shore = COAST + flood * 42;
      const front = frontAt(t);
      const speed = longWaveSpeed(depthAt(Math.min(front, COAST - 6))) * 3.6;
      const boat = height(360);
      return path(`${curve(0, COAST, 130, height)}L${n(shore)} ${n(SEA - flood * 32)}L${n(COAST - 10)} 230V430H0Z`, water) + path(seabed, land)
        + path(`M${QUAKE_X - 62} 450V${n(400 - 20 * lift)}H${QUAKE_X + 62}V450Z`, '#7b5542') + arrow(QUAKE_X, 446, QUAKE_X, 446 - 40 * lift, '#ffe0b0', 9, lift * (1 - phase(t, 0.3, 0.4)))
        + `<g transform="translate(360 ${n(boat)})"><path d="M-20 -7H20L13 6H-13Z" fill="#f4efe4"/><path d="M0 -8V-34L15 -10Z" fill="#ffcf6b"/></g>`
        + rect(752, 118, 26, 30, '#f0e3c8') + path('M746 120L765 100L784 120Z', '#c2553a')
        + (t > 0.13 ? tag(Math.min(front, 690), 92, `${Math.round(speed / 10) * 10} km/h`, { size: 30, fill: '#ffe08a' }) + arrow(Math.min(front, 690), 104, Math.min(front, 690), 142, '#ffe08a', 5) : '')
        + tag(110, 300, 'Deep: 4,000 m', { size: 23 }) + tag(650, 420, 'Shallow', { size: 23 }) + tag(QUAKE_X, 372, 'Sea floor jumps', { size: 23, show: lift * (1 - phase(t, 0.3, 0.4)) })
        + tag(400, 50, 'More waves are on the way', { show: phase(t, 0.88, 0.95) });
    },
  };
}

function compareWaves(k) {
  const water = k.lin([[0, '#49a5d8'], [1, '#0a2b4c']]);
  const back = rect(0, 0, 800, 450, k.lin(SKY));
  return {
    back,
    move(t) {
      const wind = (x) => 130 + 15 * Math.sin((x / 92 - t * 9) * TURN);
      const long = 130 - 13 * Math.sin(t * 2 * TURN);
      const look = mix(150, 392, clamp(t * 1.02));
      const dots = times(5, (row) => times(4, (i) => {
        const y = 158 + row * 56;
        const reach = 17 * Math.exp(-row * 1.15);
        const a = ((60 + i * 92) / 92 - t * 9) * TURN;
        // Both waves travel to the right, so water moves right under a crest and left under a trough.
        return circle(60 + i * 92 - Math.cos(a) * reach, y + Math.sin(a) * reach, 7, '#ffe08a');
      }));
      const slide = -34 * Math.cos(t * 2 * TURN);
      const column = times(5, (row) => times(4, (i) => circle(470 + i * 92 + slide, 158 + row * 56, 7, '#ffe08a')));
      return path(`${curve(0, 394, 80, wind)}V420H0Z`, water) + path(`M406 ${n(long)}H800V420H406Z`, water) + rect(0, 420, 800, 30, '#6b4a35') + rect(394, 0, 12, 450, '#06101f')
        + stroke(`M0 ${n(look)}H394M406 ${n(look)}H800`, '#ffffff', 3, 'opacity="0.5" stroke-dasharray="10 9"') + dots + column
        + tag(197, 48, 'Wind wave') + tag(603, 48, 'Tsunami') + tag(197, 84, 'Only the top stirs', { size: 22, fill: '#cfe7fb' }) + tag(603, 84, 'All of it moves', { size: 22, fill: '#cfe7fb' });
    },
  };
}

// ---- All of them ----------------------------------------------------------------------------------

const stuck = (what) => [0, 'Strain builds', 'The plates keep moving, but the crack is stuck.', what];
const calm = [0.8, 'Smaller shakes follow', 'Little shakes, called aftershocks, can come later.', 'Aftershocks let the rocks nearby settle. They grow rarer with time, though now and then a larger one comes.'];

export const GROUND_DIAGRAMS = {
  plates: {
    title: 'Look inside, then look at the edges',
    note: 'Drawn to explain, not to scale. The crust is far thinner than it can be shown here.',
    modes: [
      {
        id: 'inside', label: 'To the centre', scene: inside,
        alt: 'A cut through Earth, with crust, mantle, outer core and inner core. A marker travels from the surface to the centre and shows depth and estimated temperature.',
        stages: [
          [0, 'Crust', 'First, a thin skin of cool rock.', 'About 35 km thick under most land and 7 km under the sea. It warms by roughly 25 to 30 °C for each kilometre you go down.'],
          [0.2, 'Mantle', 'Then lots and lots of hot rock. It is solid, but it flows very, very slowly.', 'Solid silicate rock down to 2,890 km, creeping by centimetres a year. It makes up most of Earth’s volume.'],
          [0.5, 'Outer core', 'Then a deep sea of melted metal.', 'Liquid iron and nickel, down to about 5,150 km. Its motion makes the magnetic field.'],
          [0.8, 'Inner core', 'Last, a hot metal ball. It is solid because everything squeezes it so hard.', 'Pressure over 3 million times that of the air keeps the iron solid. Temperatures are estimates, uncertain by hundreds of degrees.'],
        ],
      },
      {
        id: 'boundaries', label: 'Plate edges', scene: boundaries,
        alt: 'A side view of the sea floor. Plates move apart at a ridge, carrying matching stripes, and one sinks at a trench under land, where a volcano grows.',
        stages: [
          [0, 'New floor at the ridge', 'Plates move apart. Hot rock fills the gap and turns hard.', 'Rising mantle melts a little as pressure falls. The melt freezes into new crust on both sides.'],
          [0.3, 'Stripes record the time', 'Both sides get the same stripes, like a barcode.', 'Cooling lava records the direction of Earth’s magnetic field, which flips now and then. The stripes match on each side.'],
          [0.55, 'The old floor sinks', 'After a long trip, the old, cold floor slides down under the land.', 'Older ocean plate is colder and denser. It bends into a trench and pulls the rest behind it.'],
          [0.78, 'A volcano grows', 'Water in the sinking plate helps rock to melt. Up comes a volcano!', 'At around 100 km down, water leaves the slab and lowers the melting point of the mantle above.'],
        ],
      },
    ],
  },

  volcanoes: {
    title: 'Three ways to build a volcano',
    note: 'A teaching model, not a real eruption or a forecast. Sizes and times are squeezed: hotspot islands take millions of years.',
    modes: [
      {
        id: 'composite', label: 'Steep and explosive', scene: composite,
        alt: 'A cut through a steep volcano. Magma gathers in a chamber and rises, bubbles grow, a tall ash column bursts out, then ash falls and a hot flow runs down one side.',
        stages: [
          [0, 'Magma gathers', 'Sticky, melted rock fills a space underground.', 'The chamber swells. Instruments can feel small quakes and see the ground bulge.'],
          [0.24, 'Bubbles grow', 'Gas makes bubbles, but they get stuck.', 'As pressure falls, water vapour and carbon dioxide leave the magma. Sticky magma holds them in.'],
          [0.5, 'It bursts', 'Pop! The bubbles burst and throw ash up high.', 'The foam shatters into ash and pumice. The hot mixture draws in air and rises for kilometres.'],
          [0.76, 'Ash falls and flows', 'Ash drifts down like grey snow. Hot ash can rush down the side.', 'Where the column collapses, pyroclastic flows race downhill. Layers of ash and lava build the cone.'],
        ],
      },
      {
        id: 'shield', label: 'Wide and runny', scene: shield,
        alt: 'A cut through a wide, gentle volcano. Runny magma rises, a lava fountain plays at the top, and thin lava flows spread a long way down both sides and cool.',
        stages: [
          [0, 'Runny magma rises', 'This melted rock is runny, like warm honey.', 'Basalt has little silica, so it flows easily and lets gas escape.'],
          [0.28, 'A lava fountain', 'Gas throws glowing drops into the air.', 'Escaping gas can drive fountains tens to hundreds of metres high.'],
          [0.5, 'Lava runs far', 'The lava runs a long, long way.', 'Flows can travel tens of kilometres, often inside tubes with a hard roof that keep the lava hot.'],
          [0.8, 'One more thin layer', 'It cools and turns into rock. Layer after layer, the volcano grows wide.', 'Thousands of thin flows make slopes of only a few degrees. Mauna Loa was built like this.'],
        ],
      },
      {
        id: 'hotspot', label: 'A chain of islands', scene: hotspot,
        alt: 'A plate slides left over a rising column of hot rock. One island after another forms above it, moves away, stops erupting and wears down, leaving a line of islands.',
        stages: [
          [0, 'An island is born', 'Hot rock comes up in one spot and builds an island.', 'Melting above the hotspot feeds a volcano that grows from the sea floor.'],
          [0.25, 'The plate moves on', 'The sea floor slides along and carries the island away.', 'The volcano loses its supply and goes quiet. The Pacific Plate moves about 7 to 10 cm a year here.'],
          [0.45, 'Another one grows', 'Now there is room for a new island.', 'The hotspot stays nearly still, so the next volcano starts behind the last.'],
          [0.8, 'A line of islands', 'The oldest island is far away, and small again.', 'Rain, waves and the sinking, cooling plate lower the old islands. Their ages show the speed and direction of the plate.'],
        ],
      },
    ],
  },

  earthquakes: {
    title: 'Slip, then shake',
    note: 'Slowed down and simplified. It shows how quakes work. It cannot show when or where one will happen.',
    modes: [
      {
        id: 'waves', label: 'P and S waves', scene: waves,
        alt: 'A side view of the ground. Waves spread from a slip on a fault. The faster P waves reach a station first, then S waves, then slow surface waves. A drawn trace grows larger with each.',
        stages: [
          [0, 'The fault slips', 'Deep down, the rock slips. Wiggles rush out.', 'Slip starts at the focus. The epicentre is the point on the surface straight above it.'],
          [0.36, 'P waves arrive', 'The fast push-pull wiggles come first.', 'P waves squeeze and stretch the rock at about 6 km/s in the crust.'],
          [0.59, 'S waves arrive', 'Then come the side-to-side wiggles. They are bigger.', 'S waves shear the rock at about 3.5 km/s. The gap between P and S gives the distance.'],
          [0.72, 'Surface waves roll in', 'Last come slow, rolling waves along the top.', 'Surface waves are slower still, and often the largest on the trace from a shallow quake.'],
        ],
      },
      {
        id: 'normal', label: 'Pulled apart', scene: dipFault({ from: [360, 175], to: [470, 450], lift: -62, arrows: [[230, 120, 130], [590, 700, 130]], name: 'One side has dropped' }),
        alt: 'Two blocks of layered rock are pulled apart. The right-hand block suddenly slides down the sloping fault and leaves a step in the ground.',
        stages: [stuck('Stretching bends the rock while friction locks the fault.'),
          [0.42, 'Slip', 'Snap! One side drops down.', 'On a normal fault, the block above the sloping fault slides down. This is usual at divergent boundaries and rifts.'],
          [0.6, 'A step in the land', 'Now there is a step in the ground.', 'The step is a scarp. Many quakes in a row build valleys with straight sides, such as the East African Rift.'], calm],
      },
      {
        id: 'thrust', label: 'Pushed together', scene: dipFault({ from: [250, 175], to: [690, 450], lift: 74, arrows: [[70, 170, 120], [740, 640, 110]], name: 'One side has climbed' }),
        alt: 'Two blocks of layered rock are pushed together. The right-hand block suddenly slides up the gently sloping fault, over the other.',
        stages: [stuck('Squeezing bends the rock while friction locks the fault.'),
          [0.42, 'Slip', 'Snap! One side climbs over the other.', 'On a thrust fault, the block above slides up. The largest earthquakes happen this way, at convergent boundaries.'],
          [0.6, 'The ground is higher', 'Now one side stands higher.', 'Under the sea, this sudden lift is what starts most large tsunamis. On land it builds mountains.'], calm],
      },
      {
        id: 'strike', label: 'Sliding past', scene: strikeSlip,
        alt: 'A view from above of a fence, a road and a stream crossing a fault. They bend slowly while the fault is stuck, then snap into two straight pieces that no longer meet.',
        stages: [stuck('Land far from the fault moves, but the fault is locked, so straight lines bend.'),
          [0.48, 'Slip', 'Snap! The bent fence springs straight, in two pieces.', 'The rock rebounds and the strain is released. This is elastic rebound, usual at transform boundaries.'],
          [0.64, 'Nothing lines up', 'The road no longer joins up.', 'In 1906 fences near San Francisco were shifted by up to about 6 metres.'], calm],
      },
    ],
  },

  tsunamis: {
    title: 'From the sea floor to the shore',
    note: 'The speed shown is worked out from the depth. Heights are stretched so that you can see them. This is not a forecast for any place.',
    modes: [
      {
        id: 'journey', label: 'Follow the wave', scene: journey,
        alt: 'A side view of the ocean. The sea floor jumps up, low waves spread both ways, passing a boat that hardly moves, then slow down and grow taller in shallow water near the shore.',
        stages: [
          [0, 'The sea floor jumps', 'The bottom of the sea jumps up. The water on top jumps too.', 'A thrust earthquake lifts a wide strip of sea floor. The whole column of water above rises with it.'],
          [0.14, 'Fast and low', 'The waves race away, but they are low. The boat hardly notices.', 'In 4,000 m of water the speed is about 710 km/h. The height is often less than a metre.'],
          [0.5, 'Slower and taller', 'In shallow water the waves slow down and pile up.', 'Speed depends on the square root of depth. As the front slows, the back catches up, and the height grows. This is shoaling.'],
          [0.84, 'More than one wave', 'Water comes onto the land. More waves follow, so people wait up high.', 'Waves can keep coming for hours, and the first may not be the largest. Local shape matters a great deal.'],
        ],
      },
      {
        id: 'compare', label: 'Not like surf', scene: compareWaves,
        alt: 'Two tanks side by side. In the wind wave, dots near the top go round in circles while dots lower down keep still. In the tsunami, dots at every depth slide to and fro together.',
        stages: [
          [0, 'At the top', 'In both, the water on top moves.', 'In a wind wave, water near the surface goes round in circles and ends up about where it began.'],
          [0.35, 'Halfway down', 'Down here, a wind wave is already calm. The tsunami is not.', 'The motion of a wind wave fades by a depth of about half its length, often tens of metres.'],
          [0.7, 'On the sea floor', 'A tsunami moves the water all the way down.', 'A tsunami is so long that the whole ocean counts as shallow. So much moving water carries huge energy.'],
        ],
      },
    ],
  },
};
