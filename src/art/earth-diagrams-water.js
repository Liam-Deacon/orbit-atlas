// Dynamic Earth diagrams about water, ice and slopes, and the flat world map.
// earth-diagrams-ground.js describes the shape of a diagram.

import { LAND } from '../data/earth-outline.js';
import { circle, cloud, group, n, path, rect, stroke, times } from './kit.js';
import { TURN, arrow, clamp, curve, flow, line, mix, phase, sway, tag, wrap } from './motion-kit.js';

const SKY = [[0, '#2a5f9a'], [1, '#bcd9ea']];
const SEA = [[0, '#49a5d8'], [1, '#0c3358']];

// ---- The flat map -------------------------------------------------------------------------

export const MAP = { width: 800, height: 400 };
/** Where a longitude and latitude sit on the flat map. Both step evenly, as on a plain grid. */
export const mapPoint = (lon, lat) => [((lon + 180) / 360) * MAP.width, ((90 - lat) / 180) * MAP.height];
export const mapLand = (fill) => path(LAND.map((shape) => `${line(shape.map(([lon, lat]) => mapPoint(lon, lat)))}Z`).join(''), fill);

// ---- The water cycle --------------------------------------------------------------------------

function cycle(k) {
  const back = rect(0, 0, 800, 450, k.lin(SKY)) + circle(70, 64, 34, '#ffe08a')
    + path('M0 300H330C400 300 430 318 470 318L470 450H0Z', k.lin(SEA))
    + path('M320 312C400 300 450 270 510 214L560 150L604 196L640 128L700 214L800 262V450H320Z', k.lin([[0, '#8a7a63'], [0.3, '#6f7d4c'], [1, '#5b4a35']]))
    + path('M640 128L616 164L632 158L642 172L656 160L668 168Z', '#fff') + path('M560 150L544 170L560 166L572 172Z', '#fff')
    + path('M330 372C450 350 600 330 800 322V372C620 380 460 396 330 410Z', '#3b78a5', 'opacity="0.55"')
    + stroke('M650 200C620 236 560 250 520 270Q440 306 336 306', '#6cc0ee', 8)
    + times(5, (i) => stroke(`M${470 + i * 13} ${270 - i * 6}v-16`, '#5a4630', 4) + circle(470 + i * 13, 246 - i * 6, 10, '#4f8a45'));
  return {
    back,
    move(t) {
      const [up, over, down, home] = [phase(t, 0, 0.08), phase(t, 0.2, 0.34), phase(t, 0.42, 0.54), phase(t, 0.66, 0.78)];
      const drift = mix(150, 560, phase(t, 0.2, 0.52));
      const rise = times(12, (i) => { const u = wrap(i / 12 + t * 4); return circle(60 + i * 21 + sway(t, 3, 6, i), mix(296, 130, u), 5, '#fff', `opacity="${(up * Math.min(1, u * 5, (1 - u) * 5) * 0.8).toFixed(2)}"`); });
      const breath = times(5, (i) => { const u = wrap(i / 5 + t * 3); return circle(470 + i * 13, mix(232, 150, u), 4, '#dfffe0', `opacity="${(up * Math.min(1, u * 5, (1 - u) * 5) * 0.8).toFixed(2)}"`); });
      const fall = down * (1 - phase(t, 0.9, 1) * 0.5);
      return rise + breath + cloud(drift, 104, 1.25, mix(0, 1, down) > 0.5 ? '#aebccd' : '#fff', over) + cloud(drift + 74, 92, 0.95, '#f2f6fa', over)
        + (fall > 0.02 ? group(`stroke="#2f6fb0" stroke-width="3" opacity="${fall.toFixed(2)}"`, times(16, (i) => { const u = wrap(i * 0.37 + t * 9); return `<path d="M${n(520 + (i * 23) % 150)} ${n(mix(126, 186, u))}l-4 14"/>`; })) : '')
        + flow([[648, 206], [610, 240], [540, 262], [440, 300], [336, 306]], t, { count: 8, laps: 5, r: 5, color: '#fff', show: home })
        + flow([[700, 344], [560, 352], [420, 374], [340, 392]], t, { count: 6, laps: 1, r: 5, color: '#cfefff', show: home })
        + arrow(100, 280, 100, 190, '#ffe08a', 8, up * (1 - over * 0.6))
        + tag(168, 340, 'Sea', { size: 24 }) + tag(190, 230, 'Evaporates', { size: 24, show: up * (1 - phase(t, 0.5, 0.6)) }) + tag(330, 56, 'Condenses', { size: 24, show: over * (1 - phase(t, 0.6, 0.7)) })
        + tag(735, 120, 'Falls', { size: 24, show: down }) + tag(420, 336, 'Rivers', { size: 23, show: home }) + tag(690, 412, 'Groundwater', { size: 23, show: home });
    },
  };
}

// ---- Ocean currents on the map ---------------------------------------------------------------------

// Rough routes that follow the main measured flows. Longitude and latitude.
const WARM = [
  [[-45, -5], [-55, 9], [-78, 17], [-86, 23], [-80, 27], [-72, 36], [-50, 42], [-28, 51], [-12, 60], [2, 67]],
  [[178, 4], [150, 3], [128, 1], [116, -9], [90, -12], [60, -16], [42, -27], [30, -35], [17, -37], [2, -26], [-18, -12], [-36, -3]],
];
const DEEP = [
  [[-2, 70], [-26, 66], [-40, 57], [-50, 47], [-62, 34], [-68, 22], [-44, 6], [-32, -14], [-36, -34], [-25, -50]],
  [[-25, -50], [10, -53], [50, -53], [90, -55], [130, -58], [168, -56], [178, -40], [179, -15]],
];
const onMap = (route) => route.map(([lon, lat]) => { const [x, y] = mapPoint(lon, lat); return [x, y + 25]; });
/** Splits a route where it leaves one side of the map and comes back on the other. */
const pieces = (route) => {
  const list = [[]];
  route.forEach((spot, i) => { if (i && Math.abs(spot[0] - route[i - 1][0]) > 180) list.push([]); list.at(-1).push(spot); });
  return list.filter((part) => part.length > 1).map(onMap);
};

function conveyor(k) {
  const back = rect(0, 0, 800, 450, '#0d2f57') + rect(0, 25, 800, 400, k.lin([[0, '#154a7d'], [0.5, '#1f6aa5'], [1, '#133f6d']])) + `<g transform="translate(0 25)">${mapLand('#5f7d55')}</g>`;
  const warm = WARM.flatMap(pieces);
  const deep = DEEP.flatMap(pieces);
  return {
    back,
    move(t) {
      const cold = phase(t, 0.24, 0.42);
      const far = phase(t, 0.48, 0.64);
      const back2 = phase(t, 0.72, 0.86);
      return deep.map((route, i) => { const show = i ? far : cold; return show > 0.02 ? stroke(line(route), '#8fb8ff', 9, `opacity="${(show * 0.45).toFixed(2)}"`) + flow(route, t, { count: 9, laps: 2, r: 5, color: '#dce8ff', show }) : ''; }).join('')
        + warm.map((route, i) => { const show = i ? mix(0.25, 1, back2) : 1; return stroke(line(route), '#ff8a5c', 9, `opacity="${(show * 0.5).toFixed(2)}"`) + flow(route, t, { count: 10, laps: 4, r: 5, color: '#ffe3cf', show }); }).join('')
        + (cold > 0.02 ? circle(...onMap([[-26, 66]])[0], 15, 'none', `stroke="#fff" stroke-width="4" opacity="${cold.toFixed(2)}"`) : '')
        + tag(250, 128, 'Gulf Stream', { size: 23, fill: '#ffd9c4', anchor: 'end', show: 1 - far * 0.7 }) + tag(420, 62, 'Sinks', { size: 24, anchor: 'start', show: cold }) + tag(470, 392, 'Slow, cold and deep', { size: 24, fill: '#dce8ff', show: far })
        + tag(650, 268, 'Warm, near the top', { size: 23, fill: '#ffd9c4', show: back2 });
    },
  };
}

// ---- Glacier -------------------------------------------------------------------------------------------

function glacier(k) {
  const ground = (x) => 150 + 215 * clamp((x - 90) / 560) ** 0.8 + Math.sin(x / 38) * 5;
  const ice = k.lin([[0, '#f7fcff'], [1, '#8cc3e6']]);
  const back = rect(0, 0, 800, 450, k.lin(SKY)) + path('M0 210L60 92L112 150L150 104L236 220L800 380V450H0Z', '#7d8594');
  const land = `${curve(0, 800, 80, ground)}V450H0Z`;
  return {
    back,
    move(t) {
      const age = phase(t, 0, 0.24);
      const melt = phase(t, 0.72, 1);
      const front = mix(mix(330, 640, phase(t, 0.06, 0.42)), 520, melt);
      const thick = (x) => (x < 60 || x > front ? 0 : 74 * age * clamp((front - x) / 120) ** 0.5 * clamp((x - 60) / 70) ** 0.6);
      const top = (x) => ground(x) - thick(x);
      const layer = (share, count, speed) => times(count, (i) => {
        const u = wrap(i / count + t * speed);
        const x = mix(90, front - 12, u);
        return thick(x) > 14 ? circle(x, ground(x) - thick(x) * share, 4.5, share > 0.5 ? '#3f86b8' : '#5a4a3c', `opacity="${Math.min(1, u * 7, (1 - u) * 7).toFixed(2)}"`) : '';
      });
      const snow = times(18, (i) => { const u = wrap(i * 0.41 + t * 4); return circle(40 + (i * 29) % 210 + sway(t, 2, 5, i), mix(10, 130, u), 3.5, '#fff', `opacity="${(Math.min(1, u * 6, (1 - u) * 6) * 0.95).toFixed(2)}"`); });
      const scrape = phase(t, 0.42, 0.56);
      const heap = 24 * phase(t, 0.5, 0.72);
      return path(land, '#5f4d3f') + path(`${curve(60, front, 70, top)}${curve(front, 60, 70, ground).replace('M', 'L')}Z`, ice) + snow + layer(0.8, 9, 1.5) + layer(0.45, 8, 1) + (scrape > 0.02 ? layer(0.06, 12, 0.6) : '')
        + (heap > 1 ? path(`M606 ${n(ground(606))}Q640 ${n(ground(640) - heap * 1.6)} 690 ${n(ground(690))}Z`, '#8a7055') + times(6, (i) => circle(622 + i * 11, ground(640) - heap * 0.35 + (i % 2) * 5, 4, '#5d4938')) : '')
        + (melt > 0.02 ? stroke(`M${n(front)} ${n(ground(front) - 4)}Q${n(front + 70)} ${n(ground(front + 70) - 5)} 800 ${n(ground(800) - 6)}`, '#7fd0ff', 9, `opacity="${melt.toFixed(2)}"`) : '')
        + tag(250, 60, 'Snow adds ice', { anchor: 'start', size: 24, show: 1 - phase(t, 0.6, 0.7) }) + tag(400, 190, 'Ice creeps downhill', { anchor: 'start', size: 24, show: phase(t, 0.24, 0.34) * (1 - phase(t, 0.72, 0.8)) }) + tag(300, 400, 'Stones scrape the rock', { size: 24, show: scrape * (1 - melt) })
        + tag(705, 300, 'Heap of rubble', { size: 22, show: phase(t, 0.62, 0.72) }) + tag(430, 200, 'Front melts back', { anchor: 'start', size: 24, show: phase(t, 0.8, 0.88) });
    },
  };
}

// ---- Landslide ----------------------------------------------------------------------------------------------

function landslide(k) {
  const slope = (x) => 128 + 250 * clamp((x - 170) / 430);
  const back = rect(0, 0, 800, 450, k.lin([[0, '#44587a'], [1, '#a9bccb']])) + path(`${curve(0, 800, 60, slope)}V450H0Z`, '#5b4a3c') + stroke(curve(0, 800, 60, (x) => slope(x) + 40), '#46382d', 4);
  // The loose soil that lies on the firm surface, thickest in the middle.
  const loose = [[210, 42], [255, 52], [300, 56], [345, 56], [390, 52], [435, 42]];
  return {
    back,
    move(t) {
      const rain = phase(t, 0.16, 0.3) * (1 - phase(t, 0.86, 1));
      const wet = phase(t, 0.2, 0.56);
      const go = phase(t, 0.6, 0.86);
      const creep = phase(t, 0.44, 0.6) * 7;
      const slide = (x, share) => { const u = x + creep + go * (190 + (x - 210) * 0.45); return [u, share]; };
      const topOf = loose.map(([x, deep]) => { const [u] = slide(x); return [u, slope(u) - deep * mix(1, 0.52, go) - 4]; });
      const start = slide(178)[0];
      const end = slide(478)[0];
      const under = Array.from({ length: 24 }, (_, i) => { const x = mix(end, start, i / 23); return [x, slope(x) + 3]; });
      const soil = path(`${line([[start, slope(start) + 2], ...topOf, [end, slope(end) + 2]])}${line(under).replace('M', 'L')}Z`, wet > 0.5 ? '#7a5a3a' : '#9b7a4e');
      const trees = [240, 300, 360, 420].map((x, i) => {
        const [u] = slide(x);
        const deep = [50, 56, 55, 46][i] * mix(1, 0.52, go);
        return `<g transform="translate(${n(u)} ${n(slope(u) - deep)}) rotate(${n(creep * 0.9 + go * (38 + i * 13))})"><path d="M0 6V-22" stroke="#4a3626" stroke-width="6"/><circle cx="0" cy="-32" r="15" fill="#4f7d46"/></g>`;
      }).join('');
      const drops = times(16, (i) => { const [u] = slide(220 + (i * 47) % 220); const deep = 12 + (i * 13) % 26; return circle(u, slope(u) - deep * mix(1, 0.5, go), 4.5, '#6fc0f0', `opacity="${wet.toFixed(2)}"`); });
      return (rain > 0.02 ? group(`stroke="#e1eefb" stroke-width="3" opacity="${(rain * 0.7).toFixed(2)}"`, times(26, (i) => { const u = wrap(i * 0.37 + t * 9); return `<path d="M${n(30 + (i * 67) % 640)} ${n(mix(0, 130 + (i * 67) % 640 * 0.28, u))}l-5 18"/>`; })) : '')
        + (go > 0.05 ? stroke(curve(190, 430, 20, (x) => slope(x) + 2), '#c9a878', 6, `opacity="${go.toFixed(2)}"`) : '') + soil + drops + trees
        + arrow(330, 90, 330, 160, '#ffe08a', 8, 1 - phase(t, 0.5, 0.6)) + tag(346, 116, 'Gravity pulls', { anchor: 'start', size: 24, fill: '#ffe9a8', show: 1 - phase(t, 0.16, 0.26) })
        + tag(480, 170, 'Water fills the gaps', { anchor: 'start', size: 24, show: phase(t, 0.24, 0.34) * (1 - phase(t, 0.52, 0.6)) }) + tag(480, 170, 'Grip fails', { anchor: 'start', show: phase(t, 0.6, 0.66) * (1 - phase(t, 0.84, 0.9)) })
        + tag(150, 90, 'Bare scar', { size: 24, show: phase(t, 0.88, 0.96) }) + tag(630, 300, 'New ground', { size: 24, show: phase(t, 0.88, 0.96) }) + tag(150, 420, 'Firm rock', { size: 23 });
    },
  };
}

// ---- All of them ------------------------------------------------------------------------------------------------

export const WATER_DIAGRAMS = {
  water: {
    title: 'Round and round goes the water',
    note: 'Simplified. Real currents twist into thousands of eddies, and the deep flow takes about a thousand years to go round.',
    modes: [
      {
        id: 'cycle', label: 'The water cycle', scene: cycle,
        alt: 'Water rises from a sunny sea and from trees, gathers into clouds, falls on mountains as rain and snow, and runs back to the sea in a river and slowly underground.',
        stages: [
          [0, 'Up into the air', 'The Sun warms the sea. Water floats up, and you cannot see it.', 'Evaporation, mostly from the ocean, plus transpiration from plants. The salt stays behind.'],
          [0.2, 'Into clouds', 'High up it is cool, so tiny drops make a cloud.', 'Vapour condenses on specks and gives out the heat it took from the sea.'],
          [0.44, 'Down as rain and snow', 'The drops join up and fall.', 'Air pushed up over mountains cools, so windward slopes are often wet.'],
          [0.68, 'Back to the sea', 'Rivers carry it home. Some creeps along underground.', 'A river may take weeks. Groundwater can take days or many thousands of years.'],
        ],
      },
      {
        id: 'conveyor', label: 'Ocean currents', scene: conveyor,
        alt: 'A flat world map. Warm surface water flows from the tropics across the Atlantic past Europe, sinks near Greenland, spreads south and east in the deep ocean, and returns near the surface.',
        stages: [
          [0, 'Warm water flows north', 'A warm river in the sea flows past America to Europe.', 'The Gulf Stream and its extensions carry heat north. Wind and Earth’s spin drive most of it.'],
          [0.26, 'Cold water sinks', 'Near icy Greenland it gets cold and heavy. Down it goes!', 'Cooling and salt make the water dense. It spills through the Denmark Strait in the tallest known waterfall, about 3.5 km, under the sea.'],
          [0.5, 'Along the bottom', 'It creeps along the dark sea floor, all the way south.', 'Deep water moves at around a centimetre a second and mixes around Antarctica.'],
          [0.74, 'Up, and round again', 'Slowly it comes back up, and round it goes again.', 'Winds around Antarctica and mixing bring it up. There are many routes. This map shows only the main idea.'],
        ],
      },
    ],
  },

  ice: {
    title: 'How mountains come down',
    note: 'Speeds are changed so that you can see both. A glacier may creep a metre a day, while a landslide can be over in a minute.',
    modes: [
      {
        id: 'glacier', label: 'Ice, slowly', scene: glacier,
        alt: 'Snow falls on a mountain and builds a glacier that creeps downhill. Stones in its base scrape the rock, rubble heaps up at its front, and then the front melts back.',
        stages: [
          [0, 'Snow turns to ice', 'Snow piles up and gets squashed into ice.', 'Years of snow press out the air. At about 30 to 50 m thick, ice starts to flow.'],
          [0.24, 'It creeps downhill', 'The ice slides down, too slowly to see.', 'The middle and top move fastest. The base sticks, or slides on a film of meltwater.'],
          [0.46, 'It scrapes the rock', 'Stones stuck in the ice scratch the ground like sandpaper.', 'Grinding and plucking deepen the valley. Rubble is dropped in heaps called moraines.'],
          [0.74, 'The front melts back', 'When it is warmer, the front melts and gets shorter.', 'If more melts than falls as snow, the front retreats, though the ice still flows forward. The old moraine marks where it was.'],
        ],
      },
      {
        id: 'landslide', label: 'Ground, suddenly', scene: landslide,
        alt: 'A slope of loose soil with trees on firm rock. Rain soaks in, the trees tilt, and then the wet soil slides to the bottom and leaves a bare scar.',
        stages: [
          [0, 'A slope holds on', 'The ground on this hill is holding on tight.', 'Friction and cohesion balance the pull of gravity along the slope.'],
          [0.2, 'Rain soaks in', 'Lots of rain fills the gaps between the grains.', 'Water pressure in the pores pushes grains apart and reduces friction. The soil also gets heavier.'],
          [0.46, 'Small clues', 'The trees start to lean.', 'Cracks, tilting trees and new springs can show that a slope has begun to creep.'],
          [0.64, 'It lets go', 'Whoosh! The wet ground slides down.', 'Strength falls below the pull of gravity. Shaking, or digging at the foot of a slope, can do the same.'],
          [0.88, 'A new shape', 'Now the hill has a new shape. Plants will grow back.', 'The scar and the heap below it are clues that geologists use to map where slides have happened.'],
        ],
      },
    ],
  },
};
