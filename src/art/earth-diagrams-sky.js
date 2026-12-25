// Dynamic Earth diagrams about the air and sky: tornadoes, cyclones, lightning, auroras.
// earth-diagrams-ground.js describes the shape of a diagram.
//
// The lightning brightens once and then fades slowly. Nothing here blinks or flashes.

import { circle, group, n, oval, path, rect, stroke, times } from './kit.js';
import { TURN, arrow, clamp, curve, flow, line, mix, phase, sway, tag, wrap } from './motion-kit.js';

const STORM = [[0, '#16233c'], [0.7, '#40587a'], [1, '#8a9bb0']];
const FIELD = [[0, '#5d7a4a'], [1, '#33482f']];
const GROUND = 372;

/** Puffs that together make a solid cloud. Each is [x, y, radius]. */
const puffs = (list, fill, extra = '') => group(`fill="${fill}" ${extra}`, list.map(([x, y, r]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/>`));

/** Dots going round a flat ring. The far half is dimmer, so it reads as turning. */
function ring(x, y, rx, ry, turn, { count = 8, r = 5, color = '#fff', show = 1, way = 1 } = {}) {
  if (show <= 0.02) return '';
  return oval(x, y, rx, ry, 'none', `stroke="${color}" stroke-width="2.5" opacity="${(show * 0.45).toFixed(2)}"`) + times(count, (i) => {
    const a = way * (i / count + turn) * TURN;
    return circle(x + Math.cos(a) * rx, y - Math.sin(a) * ry, r * (Math.sin(a) > 0 ? 0.7 : 1), color, `opacity="${(show * (Math.sin(a) > 0 ? 0.5 : 1)).toFixed(2)}"`);
  });
}

// ---- Tornadoes -------------------------------------------------------------------

function supercell(k) {
  const cloud = k.lin([[0, '#dfe7f0'], [0.6, '#8695ab'], [1, '#4a586f']]);
  const back = rect(0, 0, 800, 450, k.lin(STORM)) + rect(0, GROUND, 800, 78, k.lin(FIELD))
    + puffs([[330, 72, 34], [400, 62, 40], [480, 58, 42], [565, 60, 38], [640, 68, 30], [420, 110, 58], [490, 112, 62], [400, 165, 56], [470, 170, 70], [540, 160, 54], [410, 205, 40], [480, 212, 44], [545, 200, 38]], cloud)
    + rect(385, 232, 170, 18, '#4a586f', 'rx="9"');
  return {
    back,
    move(t) {
      const tip = phase(t, 0.24, 0.46);
      const spin = phase(t, 0.42, 0.56);
      const low = phase(t, 0.52, 0.72);
      const reach = phase(t, 0.72, 0.86);
      // The roll of air: flat at first, then lifted in the middle by the updraft.
      const roll = times(9, (i) => {
        const u = i / 8;
        const x = mix(60, 440, u);
        const lifted = Math.exp(-(((x - 400) / 95) ** 2)) * 150 * tip;
        return oval(mix(x, mix(x, 470, 0.35), tip), 322 - lifted, 12, 30, 'none', `stroke="#bfe4ff" stroke-width="3.5" opacity="${((1 - spin) * 0.8).toFixed(2)}"`)
          + circle(mix(x, mix(x, 470, 0.35), tip) + Math.cos((t * 7 + u) * TURN) * 12, 322 - lifted - Math.sin((t * 7 + u) * TURN) * 30, 5, '#fff', `opacity="${(1 - spin).toFixed(2)}"`);
      });
      const shear = 1 - phase(t, 0.24, 0.34);
      const width = (y) => mix(15, 66, clamp((GROUND - y) / 125) ** 1.7);
      const bottom = mix(250, GROUND, reach);
      const edge = Array.from({ length: 13 }, (_, i) => mix(248, bottom, i / 12));
      const lean = (y) => 470 + sway(t, 2, 5, y / 40);
      const funnel = reach > 0.02
        ? path(`${line(edge.map((y) => [lean(y) - width(y), y]))}${line([...edge].reverse().map((y) => [lean(y) + width(y), y])).replace('M', 'L')}Z`, '#5a6780', `opacity="${Math.min(1, reach * 1.6).toFixed(2)}"`)
          + times(5, (i) => { const y = mix(262, bottom - 6, i / 4); return ring(lean(y), y, width(y) + 3, 5, t * (8 - i * 0.2) + i / 5, { count: 3, r: 3.5, color: '#e9eff7', show: reach }); })
          + (reach > 0.9 ? times(16, (i) => { const a = (i / 16 + t * 5) * TURN; return circle(470 + Math.cos(a) * (24 + (i % 4) * 9), GROUND - 4 - Math.abs(Math.sin(a * 0.5 + i)) * 24, 4, '#6b5a45', `opacity="${((reach - 0.9) * 8).toFixed(2)}"`); }) : '')
        : '';
      const rain = phase(t, 0.42, 0.58);
      return (rain > 0.02 ? group(`stroke="#cfe0f2" stroke-width="2" opacity="${(rain * 0.5).toFixed(2)}"`, times(18, (i) => { const u = wrap(i * 0.37 + t * 9); return `<path d="M${n(585 + (i * 31) % 110)} ${n(mix(225, 345, u))}l-7 24"/>`; })) : '')
        // The wind blows across the roll, towards the viewer, and turns its top the same way. Tipped
        // up by the updraft, a roll that turns this way becomes the anticlockwise storm drawn below.
        + roll + arrow(140, 362, 78, 398, '#ffe08a', 7, shear) + arrow(225, 215, 95, 290, '#ffe08a', 9, shear) + tag(236, 212, 'Fast', { anchor: 'start', size: 23, show: shear }) + tag(84, 426, 'Slow', { anchor: 'start', size: 23, show: shear })
        + flow([[250, 352], [380, 335], [440, 270], [470, 190], [490, 110], [560, 66]], t, { count: 9, laps: 4, r: 6, color: '#ffb48a', show: phase(t, 0.14, 0.26) })
        + [205, 170, 135].map((y, i) => ring(470, y, 74 - i * 8, 15, t * 4 + i * 0.2, { color: '#fff2b0', show: spin })).join('')
        + ring(470, GROUND - 8, mix(120, 42, reach), mix(20, 9, reach), t * mix(3, 6, reach), { color: '#bfe4ff', count: 7, show: low })
        + arrow(640, 250, 600, 350, '#8fc4ff', 8, low * (1 - reach * 0.5)) + funnel
        + tag(250, 392, 'Warm air rises', { size: 23, fill: '#ffd2b8', show: phase(t, 0.16, 0.26) * (1 - phase(t, 0.42, 0.5)) })
        + tag(300, 170, 'Storm turns', { anchor: 'end', show: spin * (1 - phase(t, 0.72, 0.8)) }) + tag(655, 392, 'Cool air sinks', { size: 23, fill: '#cfe7ff', show: low * (1 - phase(t, 0.72, 0.8)) })
        + tag(560, 412, 'Touches the ground', { anchor: 'start', size: 23, show: phase(t, 0.86, 0.94) });
    },
  };
}

function landspout(k) {
  const cloud = k.lin([[0, '#f4f7fb'], [1, '#8fa0b6']]);
  const back = rect(0, 0, 800, 450, k.lin([[0, '#2f5f92'], [1, '#a9c6dc']])) + rect(0, GROUND, 800, 78, k.lin([[0, '#a58c5b'], [1, '#6f5b3a']]));
  return {
    back,
    move(t) {
      const grow = phase(t, 0.3, 0.72);
      const spin = phase(t, 0.24, 0.4);
      const pull = phase(t, 0.6, 0.82);
      const size = mix(0.45, 1, grow);
      const tower = [[-70, 0, 38], [-25, -10, 46], [30, -8, 46], [75, 0, 36], [-40, -55, 46], [15, -65, 54], [55, -50, 42], [-10, -115, 46], [30, -120, 40], [10, -160, 32]].slice(0, 4 + Math.round(grow * 6));
      const top = mix(GROUND - 14, 206, pull);
      const thin = mix(46, 13, pull);
      return `<g transform="translate(400 200) scale(${size.toFixed(3)})">${puffs(tower, cloud)}</g>`
        // The near wind blows right and the far one left, which turns the swirl anticlockwise.
        + arrow(70, 392, 250, 392, '#ffe08a', 9) + arrow(730, 352, 550, 352, '#9fe0ff', 9)
        + tag(150, 430, 'Wind', { size: 23 }) + tag(650, 335, 'Wind the other way', { size: 23 })
        + flow([[330, 345], [390, 300], [400, 200], [405, 110]], t, { count: 6, laps: 3, r: 6, color: '#ffb48a', show: grow })
        + (pull > 0.02 ? path(`M${n(400 - thin * 0.8)} ${GROUND}L${n(400 - thin - 6)} ${n(top)}H${n(400 + thin + 6)}L${n(400 + thin * 0.8)} ${GROUND}Z`, '#b99f6c', `opacity="${(pull * 0.85).toFixed(2)}"`) : '')
        + times(6, (i) => { const y = mix(GROUND - 6, top, i / 5); return ring(400, y, mix(74, thin + 8, pull), mix(16, 6, pull), t * mix(3, 8, pull) + i * 0.15, { count: 5, r: 4.5, color: '#fff6dd', show: spin * (i === 0 ? 1 : pull) }); })
        + tag(400, 300, 'Swirl near the ground', { size: 23, show: spin * (1 - phase(t, 0.56, 0.64)) }) + tag(520, 270, 'Stretched thin', { anchor: 'start', show: phase(t, 0.78, 0.88) });
    },
  };
}

// ---- Tropical cyclones ---------------------------------------------------------------

function engine(k) {
  const wall = k.lin([[0, '#f1f5fa'], [1, '#6d7f99']]);
  const back = rect(0, 0, 800, 450, k.lin([[0, '#0a1732'], [1, '#4d7aa3']])) + rect(0, 350, 800, 100, k.lin([[0, '#e0714a'], [0.35, '#2f86bd'], [1, '#0c3358']]))
    + tag(400, 432, 'Warm sea, 26.5 °C or more', { size: 23 });
  const side = (way) => (list) => list.map(([x, y]) => [400 + way * x, y]);
  return {
    back,
    move(t) {
      const build = phase(t, 0.02, 0.42);
      const swirl = phase(t, 0.42, 0.58);
      const eye = phase(t, 0.58, 0.8);
      const gap = mix(0, 46, eye);
      const towers = [-1, 1].map((way) => {
        const at = side(way);
        const list = [[52, 300, 30], [56, 255, 36], [60, 205, 40], [64, 150, 42], [78, 100, 40], [130, 78, 28], [180, 70, 24], [235, 66, 20], [290, 64, 16]].map(([x, y, r]) => {
          const [px] = at([[x - 46 + gap, y]])[0];
          return [px, mix(330, y, build), r * mix(0.55, 1, build)];
        });
        const band = [[215, 300, 20], [222, 262, 24], [228, 222, 22], [320, 305, 16], [326, 275, 19]].map(([x, y, r]) => [400 + way * x, mix(335, y, build), r * build]);
        return puffs(list, wall) + (build > 0.05 ? puffs(band, wall, 'opacity="0.85"') : '');
      }).join('');
      const move = [-1, 1].map((way) => {
        const at = side(way);
        return flow(at([[385, 338], [200, 338], [70, 330]]), t, { count: 7, laps: 3, r: 6, color: '#ffd27a', show: phase(t, 0.06, 0.16) })
          + flow(at([[62, 320], [64, 210], [76, 110], [150, 68], [350, 52]]), t, { count: 9, laps: 3, r: 6, color: '#ff9d7a', show: phase(t, 0.2, 0.34) })
          + flow(at([[14, 90], [16, 200], [18, 315]]), t, { count: 4, laps: 1, r: 5, color: '#bfe4ff', show: eye });
      }).join('');
      const vapour = times(14, (i) => { const u = wrap(i / 14 + t * 2); return circle(120 + i * 43 + sway(t, 2, 4, i), mix(348, 300, u), 4, '#ffe9c9', `opacity="${(Math.min(1, u * 5, (1 - u) * 5) * 0.75 * (1 - eye * 0.5)).toFixed(2)}"`); });
      return vapour + towers + move + ring(400, 326, 150, 17, t * 3, { count: 11, color: '#fff2b0', show: swirl }) + ring(400, 250, 128, 13, t * 2.5, { count: 9, color: '#fff2b0', show: swirl * 0.8 })
        + tag(120, 300, 'Damp air in', { size: 23, fill: '#ffe6b8', show: phase(t, 0.08, 0.18) * (1 - phase(t, 0.42, 0.5)) }) + tag(660, 150, 'Heat let out', { size: 23, fill: '#ffd0bd', show: phase(t, 0.26, 0.36) * (1 - phase(t, 0.56, 0.62)) })
        + tag(400, 382, 'Wind circles', { size: 23, show: swirl * (1 - phase(t, 0.62, 0.7)) }) + tag(400, 44, 'Calm eye', { show: phase(t, 0.74, 0.84) }) + tag(570, 210, 'Eyewall', { anchor: 'start', show: phase(t, 0.78, 0.88) });
    },
  };
}

function turning(k) {
  const sea = k.lin([[0, '#1c5d8f'], [1, '#0b2f55']]);
  const back = rect(0, 0, 800, 450, sea) + rect(394, 0, 12, 450, '#06101f')
    + tag(197, 44, 'North of the equator') + tag(603, 44, 'South of the equator');
  // Inflow that is turned aside: a spiral towards the centre, one way for each half of Earth.
  const arm = (cx, way, start) => Array.from({ length: 30 }, (_, i) => {
    const u = i / 29;
    const r = mix(172, 26, u ** 0.8);
    const a = start * TURN + way * u * 1.15 * TURN * 0.8;
    return [cx + Math.cos(a) * r, 248 - Math.sin(a) * r * 0.95];
  });
  return {
    back,
    move(t) {
      const bend = phase(t, 0.3, 0.55);
      const cloudy = phase(t, 0.5, 0.75);
      return [[197, 1], [603, -1]].map(([cx, way]) => {
        const lanes = times(5, (lane) => {
          const curved = arm(cx, way, lane / 5);
          const [sx, sy] = curved[0];
          const straight = curved.map((_, i) => [mix(sx, cx, (i / 29) * 0.85), mix(sy, 248, (i / 29) * 0.85)]);
          const points = curved.map(([x, y], i) => [mix(straight[i][0], x, bend), mix(straight[i][1], y, bend)]);
          return stroke(line(points), '#eef5fd', mix(2, 24, cloudy), `opacity="${mix(0.25, 0.5, cloudy).toFixed(2)}"`) + flow(points, t, { count: 4, laps: 3, r: 6, color: '#ffe08a' });
        });
        return lanes + circle(cx, 248, 24, '#123f69', `opacity="${cloudy.toFixed(2)}"`) + tag(cx, 257, cloudy > 0.6 ? 'Eye' : 'Low', { size: 22 })
          + tag(cx, 436, way > 0 ? 'Anticlockwise' : 'Clockwise', { size: 24, show: bend });
      }).join('');
    },
  };
}

function surge(k) {
  const water = k.lin([[0, '#4fa8d6'], [1, '#0d3760']]);
  const land = k.lin([[0, '#c7a86c'], [1, '#5b4230']]);
  const bed = (x) => (x < 250 ? 396 : 396 - (x - 250) * 0.3);
  const back = rect(0, 0, 800, 450, k.lin(STORM));
  return {
    back,
    move(t) {
      const wind = phase(t, 0.12, 0.3);
      const pile = phase(t, 0.24, 0.66);
      const flood = phase(t, 0.6, 0.82);
      const level = (x) => 292 - pile * 62 * clamp((x - 120) / 480) ** 1.5 + Math.sin((x / 70 - t * 9) * TURN) * mix(2, 6, wind) * clamp((bed(x) - 250) / 60, 0.25, 1);
      const shore = mix(597, 760, pile * 0.55 + flood * 0.45);
      return times(7, (i) => { const u = wrap(i / 7 + t * 4); const x = mix(-40, 620, u); return stroke(`M${n(x)} ${120 + (i % 4) * 34}q30 -10 60 0t60 0`, '#e6eef8', 4, `opacity="${(wind * Math.min(1, u * 5, (1 - u) * 5) * 0.8).toFixed(2)}"`); })
        + path(`${curve(0, shore, 80, level)}L${n(shore)} 450H0Z`, water) + path(`${curve(0, 800, 60, bed)}V450H0Z`, land)
        + stroke('M40 292H760', '#ffe08a', 3, 'stroke-dasharray="12 10"')
        + group('', path('M690 262V228H740V262Z', '#f0e3c8') + path('M682 230L715 204L748 230Z', '#c2553a') + stroke('M646 276V236M640 276H652', '#7a5b3c', 7) + circle(646, 226, 20, '#4f7d46'))
        + arrow(250, 240, 380, 222, '#fff', 9, pile * (1 - phase(t, 0.7, 0.8))) + tag(130, 326, 'Usual sea level', { size: 22, fill: '#ffe9a8' })
        + tag(230, 84, 'Strong wind pushes', { show: wind }) + tag(470, 180, 'Water piles up', { show: phase(t, 0.42, 0.54) }) + tag(150, 432, 'Shallow, sloping sea floor', { anchor: 'start', size: 22 });
    },
  };
}

// ---- Lightning -------------------------------------------------------------------------

const LEADER = [[392, 232], [372, 256], [396, 276], [380, 300], [404, 318], [396, 338]];
const BRANCHES = [[[372, 256], [340, 272], [326, 296]], [[396, 276], [432, 290], [440, 316]], [[380, 300], [352, 316], [346, 334]]];

const partOf = (points, share) => {
  const cut = clamp(share) * (points.length - 1);
  const whole = Math.floor(cut);
  const list = points.slice(0, whole + 1);
  if (whole < points.length - 1) list.push([mix(points[whole][0], points[whole + 1][0], cut - whole), mix(points[whole][1], points[whole + 1][1], cut - whole)]);
  return list;
};

function strike(k) {
  const cloud = k.lin([[0, '#c9d3e1'], [1, '#475369']]);
  const glow = k.glow(394, 300, 150, '#cfe0ff', 0.75);
  const back = rect(0, 0, 800, 450, k.lin([[0, '#0f1930'], [1, '#33486a']])) + rect(0, GROUND, 800, 78, k.lin(FIELD))
    + puffs([[300, 90, 44], [365, 66, 52], [440, 62, 54], [510, 88, 44], [290, 150, 48], [360, 150, 62], [440, 152, 64], [515, 150, 48], [320, 200, 36], [390, 206, 40], [465, 204, 38]], cloud)
    + path('M388 372V346H404V372Z', '#6a4d33') + circle(396, 344, 18, '#3f6b3c')
    + `<g fill="#f3e6d2"><circle cx="705" cy="338" r="9"/><path d="M694 372V350H716V372Z"/></g>${path('M660 372V330L705 304L750 330V372H738V338L705 318L672 338V372Z', '#b98d62')}`;
  return {
    back,
    move(t) {
      const apart = phase(t, 0.02, 0.28);
      const leader = clamp((t - 0.3) / 0.22);
      const up = phase(t, 0.44, 0.53);
      const bright = phase(t, 0.53, 0.64);
      const fade = 1 - phase(t, 0.72, 0.95) * 0.75;
      const signs = times(9, (i) => {
        const x = 292 + i * 28;
        return `<g font-size="30" font-weight="800" text-anchor="middle"><text x="${x}" y="${n(mix(150, 82 + (i % 2) * 18, apart))}" fill="#ffb199">+</text><text x="${x + 6}" y="${n(mix(150, 208 + (i % 2) * 14, apart))}" fill="#a8d4ff">−</text></g>`;
      });
      const ice = times(12, (i) => { const u = wrap(i / 12 + t * 2.5); const rise = i % 2; return circle(300 + ((i * 53) % 200), rise ? mix(200, 90, u) : mix(90, 200, u), rise ? 3.5 : 7, rise ? '#fff' : '#d3e4f5', `opacity="${(Math.min(1, u * 5, (1 - u) * 5) * (1 - leader)).toFixed(2)}"`); });
      const sound = clamp((t - 0.66) / 0.34);
      const jumps = Math.floor(leader * 5 + 0.001) / 5;
      return signs + ice + times(6, (i) => `<text x="${330 + i * 28}" y="396" font-size="28" font-weight="800" text-anchor="middle" fill="#ffb199" opacity="${phase(t, 0.2, 0.34).toFixed(2)}">+</text>`)
        + (bright > 0.02 ? group(`opacity="${(bright * fade).toFixed(2)}"`, glow) : '')
        + (jumps ? stroke(line(partOf(LEADER, jumps)), '#b9c8ff', 4) + BRANCHES.map((branch, i) => stroke(line(partOf(branch, clamp(leader * 2 - 0.4 - i * 0.25))), '#93a5e6', 3)).join('') : '')
        + (up > 0.02 ? stroke(`M396 344L${n(mix(396, 392, up))} ${n(mix(344, 330, up))}`, '#ffd9b0', 4) : '')
        + (bright > 0.02 ? stroke(line([...LEADER, [396, 372]]), '#fffbe6', 9, `opacity="${(bright * fade).toFixed(2)}"`) : '')
        + (sound > 0 && sound < 1 ? times(3, (i) => (sound * 330 - i * 26 > 0 ? circle(396, 310, sound * 330 - i * 26, 'none', `stroke="#ffe08a" stroke-width="5" opacity="${(0.8 - i * 0.22).toFixed(2)}"`) : '')) : '')
        + tag(160, 110, 'Plus on top', { size: 23, fill: '#ffd0c0', show: apart }) + tag(160, 216, 'Minus below', { size: 23, fill: '#cfe5ff', show: apart })
        + tag(250, 290, 'Path steps down', { anchor: 'end', size: 23, show: phase(t, 0.34, 0.42) * (1 - phase(t, 0.6, 0.68)) }) + tag(530, 262, 'Bright return stroke', { anchor: 'start', size: 23, show: bright * (1 - phase(t, 0.74, 0.82)) }) + tag(610, 276, 'Thunder', { fill: '#ffe9a8', show: phase(t, 0.76, 0.86) });
    },
  };
}

function cloud(k) {
  const white = k.lin([[0, '#ffffff'], [1, '#8d9db4']]);
  const back = rect(0, 0, 800, 450, k.lin([[0, '#17386a'], [1, '#a5c9e3']])) + rect(0, GROUND, 800, 78, k.lin(FIELD))
    + stroke('M0 292H800', '#ffffff', 3, 'opacity="0.6" stroke-dasharray="12 10"') + stroke('M0 188H800', '#bfe4ff', 3, 'opacity="0.7" stroke-dasharray="4 9"')
    + tag(16, 284, 'Drops form here', { anchor: 'start', size: 22 }) + tag(16, 180, 'Freezing, 0 °C', { anchor: 'start', size: 22, fill: '#d5efff' });
  const shape = [[395, 278, 30], [440, 274, 34], [485, 280, 28], [415, 240, 36], [462, 234, 38], [430, 196, 40], [474, 186, 38], [440, 145, 42], [480, 132, 40], [455, 92, 44], [400, 70, 26], [510, 72, 28], [350, 64, 20], [560, 66, 22], [610, 64, 17]];
  return {
    back,
    move(t) {
      const grown = phase(t, 0.16, 0.7);
      const fall = phase(t, 0.72, 0.86);
      const rise = 1 - phase(t, 0.78, 0.95) * 0.7;
      const body = shape.map(([x, y, r], i) => [x, y, r * clamp(grown * (shape.length + 3) / 3 - i / 3, 0, 1)]).filter(([, , r]) => r > 1);
      return flow([[330, 362], [420, 340], [445, 290], [450, 200], [460, 95]], t, { count: 9, laps: 4, r: 6, color: '#ffb48a', show: rise * phase(t, 0.02, 0.1) })
        + (body.length ? puffs(body, white) : '')
        + (grown > 0.6 ? times(10, (i) => { const u = wrap(i / 10 + t * 2); return circle(425 + ((i * 29) % 70), mix(175, 85, i % 2 ? u : 1 - u), i % 2 ? 3 : 6, i % 2 ? '#3d6fb0' : '#5b7694', `opacity="${(phase(grown, 0.6, 0.8) * Math.min(1, u * 5, (1 - u) * 5)).toFixed(2)}"`); }) : '')
        + flow([[450, 200], [452, 120], [470, 70], [600, 62]], t, { count: 6, laps: 3, r: 5, color: '#ff9d7a', show: phase(t, 0.42, 0.55) * rise })
        + (fall > 0.02 ? group(`stroke="#3f6fa8" stroke-width="3" opacity="${fall.toFixed(2)}"`, times(20, (i) => { const u = wrap(i * 0.37 + t * 8); return `<path d="M${n(395 + (i * 23) % 110)} ${n(mix(300, 352, u))}l-4 18"/>`; })) + arrow(520, 300, 545, 362, '#2f5fa0', 9, fall) + arrow(560, 366, 660, 366, '#2f5fa0', 8, fall) : '')
        + tag(250, 350, 'Warm, damp air', { size: 23, fill: '#ffe0cf', show: phase(t, 0.04, 0.12) * (1 - phase(t, 0.6, 0.7)) }) + tag(600, 140, 'Ice and hail', { size: 23, show: phase(t, 0.5, 0.62) }) + tag(690, 344, 'Cool air sinks', { size: 22, show: fall })
        + tag(630, 36, 'Flat top', { size: 23, show: phase(t, 0.68, 0.78) });
    },
  };
}

// ---- Aurora ------------------------------------------------------------------------------

function storm(k) {
  const back = rect(0, 0, 800, 450, k.lin([[0, '#050a1c'], [1, '#0d1730']])) + k.glow(-10, 225, 190, '#ffb347', 0.9) + circle(-20, 225, 84, k.rad([[0, '#fff3bf'], [1, '#ff9a2e']]))
    + times(40, (i) => circle((i * 197) % 800, (i * 113) % 450, 1 + (i % 3) * 0.4, '#dfe8ff', 'opacity="0.55"'));
  const [ex, ey] = [380, 225];
  const loop = (way, squash, size, tail) => {
    const night = Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI; return [ex + Math.sin(a) * size * tail + 8, ey - way * (18 + (1 - Math.cos(a)) * 0.5 * size * 0.62)]; });
    const day = Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI; return [ex - Math.sin(a) * size * squash - 6, ey - way * Math.cos(a) * 22 * (1 + size / 90)]; });
    return { night, day };
  };
  return {
    back,
    move(t) {
      const hit = phase(t, 0.24, 0.4);
      const stretch = phase(t, 0.36, 0.62);
      const snap = phase(t, 0.64, 0.72);
      const shine = phase(t, 0.74, 0.88);
      const squash = mix(0.95, 0.68, hit);
      const wind = times(26, (i) => {
        const u = wrap(i * 0.381 + t * 3);
        const lane = (i % 13) - 6;
        const x = mix(70, 820, u);
        const near = Math.exp(-(((x - 420) / 190) ** 2));
        const y = 225 + lane * 26 + Math.sign(lane || 1) * near * Math.max(0, 128 - Math.abs(lane) * 15);
        return circle(x, y, 4, '#ffd27a', `opacity="${(Math.min(1, u * 7, (1 - u) * 7) * mix(0.55, 1, hit)).toFixed(2)}"`);
      });
      const field = [60, 95, 130].map((size) => {
        const { day } = loop(1, squash, size, 1);
        return stroke(line(day), '#7fd0ff', 3, 'opacity="0.8"');
      }).join('') + [70, 120, 170].map((size, i) => {
        const long = (260 + i * 45) * mix(0.75, 1.15, stretch) * mix(1, 0.62, snap);
        const high = 34 + i * 26 * mix(1, 0.7, stretch);
        return stroke(`M${ex + 8} ${ey - 22}C${n(ex + 60 + i * 12)} ${n(ey - high * 1.5)} ${n(ex + long * 0.6)} ${n(ey - high)} ${n(ex + long)} ${ey}C${n(ex + long * 0.6)} ${n(ey + high)} ${n(ex + 60 + i * 12)} ${n(ey + high * 1.5)} ${ex + 8} ${ey + 22}`, snap > 0.3 && i === 0 ? '#ffe9a8' : '#7fd0ff', i === 0 ? 4 : 3, 'opacity="0.8"');
      }).join('');
      const home = (way) => flow([[ex + 240, ey - way * 3], [ex + 130, ey - way * 34], [ex + 55, ey - way * 44], [ex + 12, ey - way * 27]], t, { count: 6, laps: 5, r: 5, color: '#b6ffcf', show: phase(t, 0.68, 0.76) });
      return wind + field + home(1) + home(-1)
        + circle(ex, ey, 26, '#2c78c4') + path(`M${ex - 14} ${ey - 10}q8 -8 18 -4t10 10q-6 8 -14 6t-14 -12Z`, '#5fae6a') + oval(ex, ey - 23, 14, 4, 'none', `stroke="#7dffb0" stroke-width="${n(2 + shine * 4)}" opacity="${mix(0.35, 1, shine).toFixed(2)}"`) + oval(ex, ey + 23, 14, 4, 'none', `stroke="#7dffb0" stroke-width="${n(2 + shine * 4)}" opacity="${mix(0.35, 1, shine).toFixed(2)}"`)
        + tag(120, 60, 'Solar wind', { fill: '#ffe2ad' }) + tag(ex - 20, 392, 'Earth’s magnetic shield', { size: 24, show: phase(t, 0.24, 0.34) * (1 - phase(t, 0.62, 0.7)) })
        + tag(660, 120, 'Tail stretches', { size: 24, show: phase(t, 0.44, 0.54) * (1 - phase(t, 0.64, 0.7)) }) + tag(660, 120, 'It snaps back', { size: 24, show: snap * (1 - phase(t, 0.86, 0.94)) }) + tag(ex, 175, 'Glow', { size: 24, fill: '#b6ffcf', show: shine });
    },
  };
}

function colours(k) {
  const y = (km) => 400 - km;
  const curtain = k.lin([[0, '#ff5a6e', 0], [0.25, '#ff5a6e', 0.75], [0.52, '#7dffa0', 0.55], [0.82, '#4dff9a', 0.95], [0.94, '#9a7bff', 0.8], [1, '#9a7bff', 0]]);
  const back = rect(0, 0, 800, 450, k.lin([[0, '#040817'], [1, '#12264a']])) + times(46, (i) => circle((i * 173) % 800, (i * 67) % 330, 1 + (i % 3) * 0.4, '#e8efff', 'opacity="0.6"'))
    + path('M0 420Q120 384 260 412T560 404T800 414V450H0Z', '#0a1526') + stroke('M92 60V392', '#cfe0f5', 3) + [100, 200, 300].map((km) => stroke(`M84 ${y(km)}H100`, '#cfe0f5', 3) + tag(108, y(km) + 8, `${km} km`, { anchor: 'start', size: 22 })).join('')
    + stroke(`M86 ${y(11)}H98`, '#cfe0f5', 3) + tag(108, y(11) + 2, 'Aeroplanes, 11 km', { anchor: 'start', size: 20 });
  return {
    back,
    move(t) {
      const glow = phase(t, 0.18, 0.42);
      const red = phase(t, 0.4, 0.62);
      const low = phase(t, 0.64, 0.82);
      const folds = times(22, (i) => {
        const x = 300 + i * 20 + sway(t, 1.2, 13, i * 0.55);
        const top = mix(y(170), y(335) + sway(t, 1, 10, i), red);
        const bottom = mix(y(108), y(92), low);
        return rect(x, top, 23, bottom - top, curtain, `opacity="${(glow * (0.5 + 0.3 * Math.sin(i * 0.9 + t * 4))).toFixed(2)}"`);
      });
      const rain = times(12, (i) => { const u = wrap(i / 12 + t * 3); return circle(310 + i * 37, mix(10, i % 3 ? y(120) : y(230), u), 4, '#ffe9a8', `opacity="${Math.min(1, u * 6, (1 - u) * 6).toFixed(2)}"`); });
      return folds + rain + tag(540, 34, 'Fast electrons', { size: 23, fill: '#ffe9a8', show: 1 - phase(t, 0.36, 0.46) })
        + tag(765, y(125), 'Green: oxygen', { anchor: 'end', size: 24, fill: '#c9ffd9', show: glow }) + tag(765, y(255), 'Red: thin oxygen', { anchor: 'end', size: 24, fill: '#ffd0d6', show: red }) + tag(765, y(72), 'Purple: nitrogen', { anchor: 'end', size: 24, fill: '#ddd2ff', show: low });
    },
  };
}

// ---- All of them ----------------------------------------------------------------------------

export const SKY_DIAGRAMS = {
  tornadoes: {
    title: 'How air is spun into a tornado',
    note: 'A teaching model, not a real storm or a forecast. Most storms, even turning ones, never make a tornado.',
    modes: [
      {
        id: 'supercell', label: 'From a supercell', scene: supercell,
        alt: 'A side view of a tall storm. Air rolls near the ground, a rising current tips the roll upright, the storm turns, and a thin funnel reaches down to the ground.',
        stages: [
          [0, 'The air starts to roll', 'Fast wind above and slow wind below make the air roll.', 'Wind shear gives the air horizontal spin, like a pencil rolled between two palms.'],
          [0.24, 'The storm tips it up', 'Warm air rises and lifts the roll until it stands up.', 'The updraft tilts the spin to vertical, making a mesocyclone 2 to 10 km wide.'],
          [0.52, 'Spin gathers down low', 'Cool air sinks behind the rain and swirls near the ground.', 'Downdrafts create spin close to the ground. If that air is too cold and heavy, the story ends here, as it usually does.'],
          [0.74, 'Stretched tall and thin', 'The swirl is pulled thin, and it whirls faster.', 'As the column narrows it speeds up, much as a skater does. It is a tornado only when it touches the ground.'],
        ],
      },
      {
        id: 'landspout', label: 'Without a supercell', scene: landspout,
        alt: 'Two winds blow past each other along the ground and make a small swirl. A growing cloud above pulls the swirl up into a thin, dusty tube.',
        stages: [
          [0, 'Two winds meet', 'One wind blows this way, and one blows that way.', 'Along a line where winds meet, there is already vertical spin at the surface.'],
          [0.3, 'A swirl on the ground', 'The air between them starts to twirl.', 'Small swirls appear along the line. No turning storm is needed.'],
          [0.62, 'A growing cloud pulls it up', 'A cloud grows on top and stretches the swirl tall.', 'The updraft stretches the swirl upward into a landspout. Over water it would be a waterspout. Most are weaker than supercell tornadoes, but still dangerous.'],
        ],
      },
    ],
  },

  cyclones: {
    title: 'An engine that runs on warm sea',
    note: 'A simplified cut through a storm. Real ones are uneven and far wider than they are tall. This does not show where any storm will go.',
    modes: [
      {
        id: 'engine', label: 'Inside the storm', scene: engine,
        alt: 'A cut through a tropical cyclone. Damp air flows in over a warm sea, rises in tall clouds, spreads out at the top, and an open eye forms in the middle.',
        stages: [
          [0, 'Warm sea feeds the air', 'Warm water turns into damp air and floats up.', 'Evaporation carries heat from the sea into the air as water vapour.'],
          [0.22, 'Clouds let out heat', 'Up high it turns to rain and gives out warmth. More air rushes in below.', 'Condensation warms the core. Surface pressure falls, so more air flows in, and the cycle feeds itself.'],
          [0.44, 'It begins to turn', 'Our spinning Earth makes the wind swirl.', 'The Coriolis effect turns the inflow aside. The nearer the centre, the faster the wind.'],
          [0.68, 'An eye opens', 'The middle goes calm. The strongest wind is in the wall around it.', 'Some air sinks in the eye, which warms and dries it. The eyewall has the strongest wind and rain.'],
        ],
      },
      {
        id: 'turning', label: 'Which way it turns', scene: turning,
        alt: 'Two storms seen from above. Air heading for the centre curves to the right in the north and to the left in the south, so one storm turns anticlockwise and the other clockwise.',
        stages: [
          [0, 'Air heads for the middle', 'Air rushes to the middle, where less air is pushing back.', 'Pressure is lowest in the centre, so air starts to move towards it.'],
          [0.32, 'It is turned aside', 'Earth is spinning, so the wind curves.', 'Moving air is turned to the right in the north and to the left in the south.'],
          [0.62, 'Two ways to turn', 'Storms in the north and the south turn opposite ways!', 'Anticlockwise in the north and clockwise in the south. On the equator the effect is zero, so these storms hardly ever form there.'],
        ],
      },
      {
        id: 'surge', label: 'Storm surge', scene: surge,
        alt: 'A side view of a gently sloping coast. Strong wind pushes the sea towards land until the water stands well above its usual level and reaches a house and a tree.',
        stages: [
          [0, 'The usual sea', 'The sea is where it normally is.', 'The dashed line marks the normal level for that time of the tide.'],
          [0.2, 'Wind pushes the water', 'Strong wind shoves the sea towards the land.', 'Wind drags the surface along. Over deep water the flow can escape below, but in shallow water it cannot.'],
          [0.46, 'Water piles up', 'The water has nowhere to go, so it climbs.', 'A wide storm and a gentle slope make the pile higher. The low pressure adds a little.'],
          [0.72, 'The land floods', 'The sea comes onto the land. People have already moved to safe places.', 'Surge arrives over hours, with waves on top. It has caused many of the deaths in tropical cyclones, which is why low coasts are cleared first.'],
        ],
      },
    ],
  },

  lightning: {
    title: 'From a puff of cloud to a giant spark',
    note: 'Slowed down enormously. The bright stroke takes far less than a thousandth of a second. Here it glows gently and never flashes.',
    modes: [
      {
        id: 'cloud', label: 'How the cloud grows', scene: cloud,
        alt: 'Warm air rises from the ground. A cloud appears at one height, grows into a tall tower with ice near the top, spreads into a flat top, and then rain falls and cool air sinks.',
        stages: [
          [0, 'Warm air rises', 'Warm, damp air floats up.', 'Air warmed by the ground is lighter than its surroundings. As it rises it expands and cools.'],
          [0.18, 'A cloud appears', 'Up here it is cool, so tiny drops appear. A cloud!', 'At the condensation level, vapour settles on specks of dust and salt. This is why cumulus clouds have flat bases.'],
          [0.46, 'It grows tall and icy', 'It grows and grows, until the top is icy.', 'Condensing vapour gives out heat and keeps the air rising. Above the freezing level there is ice, soft hail and very cold water.'],
          [0.74, 'Rain and cool air fall', 'Down come the rain and cool wind.', 'Rain drags air down and cools it. When this cuts off the warm air, an ordinary storm fades within about an hour.'],
        ],
      },
      {
        id: 'strike', label: 'How the spark jumps', scene: strike,
        alt: 'Charges separate inside a storm cloud, plus at the top and minus lower down. A path steps down, meets a spark from a tree, glows brightly, and rings of sound spread to a person in a house.',
        stages: [
          [0, 'Ice bumps, charge builds', 'Bits of ice bump and make electricity.', 'Light ice crystals carry positive charge up. Heavier soft hail carries negative charge down.'],
          [0.3, 'A path steps down', 'A faint spark feels its way down.', 'The stepped leader jumps about 50 m at a time and branches. A streamer reaches up from something tall.'],
          [0.53, 'The bright stroke', 'They touch! Now it glows bright.', 'The return stroke runs up the finished path and heats it to about 30,000 °C.'],
          [0.74, 'Thunder spreads out', 'The hot air goes bang, and the sound rolls out to you.', 'Sound takes about 3 seconds for each kilometre. The person is indoors, which is the right place to be.'],
        ],
      },
    ],
  },

  aurora: {
    title: 'From the Sun to a glowing sky',
    note: 'Not to scale: the Sun is really about 11,700 Earths away. This explains auroras. It does not say when you will see one.',
    modes: [
      {
        id: 'storm', label: 'Shield and tail', scene: storm,
        alt: 'Particles stream from the Sun on the left and bend around Earth’s magnetic field. The field is squashed on the Sun’s side and stretched on the other, then snaps back, and rings near both poles glow.',
        stages: [
          [0, 'The Sun blows', 'Tiny bits stream away from the Sun.', 'The solar wind moves at about 300 to 800 km/s and takes days to arrive.'],
          [0.24, 'The shield turns it', 'Earth’s magnetic shield steers most of it round us.', 'The field is squashed to about 10 Earth radii on the day side.'],
          [0.44, 'The tail stretches', 'On the far side, the shield is pulled out long.', 'When the wind’s own field points south, it links with Earth’s, and energy builds up in the tail.'],
          [0.66, 'It snaps, and the sky glows', 'It pings back like elastic, and the sky glows near the poles.', 'Reconnection throws electrons back along the field lines, to a ring around each magnetic pole.'],
        ],
      },
      {
        id: 'colours', label: 'Why the colours', scene: colours,
        alt: 'A curtain of light beside a height scale. Green appears between 100 and 150 kilometres, red above 200 kilometres, and purple along the lower edge. Aeroplanes fly far below, at 11 kilometres.',
        stages: [
          [0, 'Electrons rush down', 'Tiny, fast bits rush down into the air.', 'Electrons strike atoms and molecules of the thin upper air and give them energy.'],
          [0.22, 'Green', 'Oxygen glows green.', 'Oxygen atoms at about 100 to 150 km give out green light at 557.7 nanometres.'],
          [0.44, 'Red above', 'Higher up, oxygen glows red.', 'The red glow takes almost two minutes to be given out. Only above about 200 km is an atom left alone for that long.'],
          [0.68, 'Purple below', 'At the bottom, nitrogen glows purple.', 'The fastest electrons reach lowest, where nitrogen adds blue and purple.'],
        ],
      },
    ],
  },
};
