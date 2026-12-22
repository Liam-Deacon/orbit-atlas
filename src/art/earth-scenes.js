// One original landscape for each chapter of Earth's history. These are
// reconstructions drawn from published evidence, never photos. Animals come
// from creatures.js and carry a data attribute, so a test can prove that none
// of them appears before its kind existed.

import {
  H, W, bubbles, circle, cloud, conifer, cycad, fern, flower, group, horsetail, label, leafyTree, n, oval, path, rect, ridge, ripples, rock,
  scaleTree, seeded, smooth, starfield, stromatolite, stroke, sunbeams, times, volcano,
} from './kit.js';
import { creature } from './creatures.js';

const sky = (k, ...stops) => rect(0, 0, W, H, k.lin(stops));
const ground = (y, fill) => rect(-5, y, W + 10, H - y + 5, fill);

/** A round magnifier that shows something far too small to see in the scene. */
function lens(k, x, y, r, inside, caption, tint = '#0d3b46') {
  return stroke(`M${n(x + r * 0.72)} ${n(y + r * 0.72)}L${n(x + r * 1.32)} ${n(y + r * 1.32)}`, '#2a2430', 13) + circle(x, y, r + 5, '#e9dcc0') + circle(x, y, r, tint)
    + group(k.clip(circle(x, y, r, '#fff')), inside) + stroke(`M${n(x - r * 0.66)} ${n(y - r * 0.5)}Q${n(x - r * 0.3)} ${n(y - r * 0.9)} ${n(x + r * 0.2)} ${n(y - r * 0.86)}`, '#fff', 4, 'opacity="0.55"')
    + (caption ? rect(x - 64, y + r + 10, 128, 23, '#120d1a', 'rx="11" opacity="0.72"') + label(x, y + r + 26, caption, { size: 13.5 }) : '');
}

export const EARTH_SCENES = {
  formation(k) {
    const random = seeded(4540);
    const crust = (x, y, s) => path(smooth(Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 6.283; return [x + Math.cos(a) * s * random.range(0.75, 1.2), y + Math.sin(a) * s * 0.3 * random.range(0.75, 1.2), i % 2]; })), '#2a1516', 'stroke="#ff9a3d" stroke-width="2.4"');
    const meteor = (x, y, l) => stroke(`M${x} ${y}l${l} ${n(-l * 0.72)}`, k.lin([[0, '#fff2c0'], [1, '#ff7a2e', 0]], [0, 1, 1, 0]), 5) + k.glow(x, y, 17, '#ffd27a', 1) + circle(x, y, 4, '#fff8e0');
    return sky(k, [0, '#150611'], [0.42, '#5a1a19'], [0.62, '#d9562a']) + starfield(random, 60, { height: 170 })
      + k.glow(610, 116, 210, '#ff8a4a', 0.5) + circle(610, 116, 82, k.rad([[0, '#ffc38a'], [0.6, '#b8583c'], [1, '#4a1a1c']], [0.36, 0.34, 0.72])) + stroke('M566 82q24 20 18 48t30 38M640 58q-14 26 8 44t2 50M586 168q18 -14 46 -8', '#ffdd8a', 2.6, 'opacity="0.85"') + times(8, (i) => oval(560 + ((i * 37) % 96), 70 + ((i * 29) % 90), 7 + (i % 3) * 3, 5 + (i % 3) * 2, '#5d2622', 'opacity="0.65"'))
      + path(ridge(random, { y: 268, rise: 74, bumps: 13, sharp: true }), '#3b1416') + path(ridge(random, { y: 282, rise: 40, bumps: 17, sharp: true }), '#240b10')
      + ground(280, k.lin([[0, '#ffb23f'], [0.35, '#f2691f'], [1, '#7d1c12']])) + ripples(random, 46, { y: 288, height: 150, color: '#ffe59a', opacity: 0.55 })
      + [[90, 306, 48], [250, 300, 34], [410, 312, 52], [600, 304, 40], [735, 318, 54], [170, 352, 86], [390, 372, 104], [640, 366, 96], [70, 420, 112], [300, 438, 120], [540, 434, 122], [770, 426, 96]].map(([x, y, s]) => crust(x, y, s)).join('')
      + k.glow(212, 296, 130, '#fff0b0', 0.95) + stroke(times(13, (i) => { const a = -Math.PI * (0.06 + (i / 12) * 0.88); const l = 46 + (i % 3) * 26; return `M${n(212 + Math.cos(a) * 18)} ${n(296 + Math.sin(a) * 10)}Q${n(212 + Math.cos(a) * l * 0.8)} ${n(296 + Math.sin(a) * l * 1.35)} ${n(212 + Math.cos(a) * l * 1.35)} ${n(296 + Math.sin(a) * l)}`; }), '#ffcf6b', 4)
      + meteor(360, 158, 120) + meteor(120, 92, 92) + meteor(470, 60, 66) + meteor(742, 212, 74);
  },

  'first-oceans'(k) {
    const random = seeded(4400);
    return sky(k, [0, '#1a1720'], [0.35, '#4c3d3e'], [0.62, '#a3694a']) + k.glow(560, 176, 230, '#ffb877', 0.55) + circle(560, 176, 27, '#ffdcae', 'opacity="0.85"')
      + circle(196, 116, 74, k.rad([[0, '#d8c4a8'], [1, '#6b5b56']], [0.6, 0.4, 0.7]), 'opacity="0.5"') + oval(176, 104, 18, 13, '#4e4245', 'opacity="0.4"') + oval(216, 134, 24, 15, '#4e4245', 'opacity="0.4"')
      + times(18, () => cloud(random.range(-20, 820), random.range(10, 128), random.range(1, 2.3), random.pick(['#2b252d', '#3b3236', '#594746']), 0.72))
      + path(ridge(random, { y: 270, rise: 40, bumps: 11 }), '#3a2b2f') + volcano(k, 660, 286, 300, 168, { body: '#4a3634', side: '#1d1519', plume: '#5a4a4a' }) + volcano(k, 330, 284, 190, 92, { body: '#54403a', side: '#241a1d', plume: '#5a4a4a' })
      + ground(278, k.lin([[0, '#6d6248'], [0.3, '#36493f'], [1, '#101e22']])) + ripples(random, 60, { y: 284, height: 160, color: '#e3c79a', opacity: 0.4 }) + path('M530 280L596 280L640 450L470 450Z', '#ffc98a', 'opacity="0.13"')
      + group('stroke="#cfd8dd" stroke-width="1.3" opacity="0.34"', times(130, () => { const x = random.range(-40, 820); const y = random.range(96, 400); const l = random.range(16, 48); return `<path d="M${n(x)} ${n(y)}l${n(-l * 0.28)} ${n(l)}"/>`; }))
      + stroke('M454 88l-16 44l22 6l-28 62l18 4l-22 62', '#fff6d6', 4) + stroke('M438 132l-30 28M432 200l28 26', '#fff6d6', 2) + k.glow(446, 160, 120, '#dfe3ff', 0.35)
      + times(4, (i) => rock(random, 60 + i * 44, 446, 60 + (i % 2) * 24, '#2b2427', '#171216')) + rock(random, 770, 452, 92, '#2b2427', '#171216') + times(3, (i) => circle(700 + i * 16, 396 - i * 26, 13 + i * 9, '#cfc4b8', `opacity="${n(0.34 - i * 0.08)}"`));
  },

  'first-life'(k) {
    const random = seeded(3480);
    const rods = times(26, () => { const x = random.range(590, 750); const y = random.range(52, 210); return group(`transform="translate(${n(x)} ${n(y)}) rotate(${n(random.range(0, 180))})"`, rect(-11, -4, 22, 8, random.pick(['#8ee0a8', '#c9ef9a', '#5fbf9c']), 'rx="4"') + circle(-4, 0, 1.8, '#1d5a48')); });
    const strings = times(4, (i) => stroke(`M560 ${86 + i * 34}q50 ${i % 2 ? 26 : -26} 100 0t110 6`, '#4fae86', 11, 'opacity="0.55"') + stroke(`M560 ${86 + i * 34}q50 ${i % 2 ? 26 : -26} 100 0t110 6`, '#bff0b4', 7, 'stroke-dasharray="1 10" opacity="0.8"'));
    return sky(k, [0, '#b9683a'], [0.4, '#e79a55'], [0.66, '#f6cf8e']) + k.glow(196, 150, 190, '#fff1c8', 0.75) + circle(196, 150, 26, '#fff6da')
      + circle(396, 92, 46, '#f8dfb6', 'opacity="0.45"') + circle(410, 84, 9, '#c88c5a', 'opacity="0.35"') + circle(384, 106, 12, '#c88c5a', 'opacity="0.35"')
      + times(5, (i) => rect(-10, 62 + i * 34, 820, 7 + i * 2, '#fff0d0', 'opacity="0.13"')) + path(ridge(random, { y: 236, rise: 34, bumps: 9 }), '#a5663f') + volcano(k, 96, 252, 230, 92, { body: '#8a5238', side: '#5a3026', plume: '#c08a63' }) + volcano(k, 470, 250, 150, 52, { body: '#8a5238', side: '#5a3026', plume: '#c08a63' })
      + ground(244, k.lin([[0, '#c3c07a'], [0.28, '#6f9a68'], [1, '#1f4a44']])) + ripples(random, 54, { y: 250, height: 140, color: '#f3f2c0', opacity: 0.45 })
      + path(smooth([[-20, 386], [120, 366], [300, 384], [470, 368], [640, 392], [820, 372], [820, 470, 1], [-20, 470, 1]]), '#74573a') + path(smooth([[-20, 408], [140, 392], [320, 410], [520, 394], [820, 404], [820, 470, 1], [-20, 470, 1]]), '#5b4330')
      + [[70, 398, 40], [152, 390, 30], [226, 404, 48], [318, 396, 28], [392, 408, 54], [488, 398, 36], [562, 410, 50], [656, 402, 34], [738, 412, 52], [116, 436, 58], [300, 444, 62], [482, 444, 56], [650, 446, 60]].map(([x, y, s]) => stromatolite(x, y, s, '#d3c58a', '#6a5a3f')).join('')
      + lens(k, 664, 128, 84, rect(560, 30, 210, 210, '#12493f') + strings + rods, 'Microbes, magnified');
  },

  oxygen(k) {
    const random = seeded(2400);
    const bands = times(17, (i) => { const y = 142 + i * 15; return path(smooth([[-10, y, 1], [70, y + 5], [160, y - 3], [238 + i * 3.6, y + 4, 1], [246 + i * 3.6, y + 13, 1], [160, y + 7], [70, y + 14], [-10, y + 10, 1]]), ['#a83a26', '#5b5560', '#d2603a', '#7e2a20', '#8b8690'][i % 5]); });
    const cell = oval(664, 126, 62, 50, '#7fc7a0') + oval(664, 126, 62, 50, 'none', 'stroke="#d9f7d3" stroke-width="5"') + circle(650, 118, 21, '#4b5aa8') + circle(646, 114, 8, '#a9b6ff') + [[694, 110, 24], [688, 146, -18], [636, 156, 12]].map(([x, y, r]) => group(`transform="translate(${x} ${y}) rotate(${r})"`, oval(0, 0, 14, 7, '#e0815a') + stroke('M-9 0l4 -4l4 7l4 -7l5 5', '#ffd9b8', 1.8))).join('') + times(10, (i) => circle(620 + ((i * 31) % 92), 92 + ((i * 23) % 70), 2.4, '#e8ffe0', 'opacity="0.7"'));
    return sky(k, [0, '#4f8fc4'], [0.5, '#a9d3df'], [0.62, '#e9dcc0']) + k.glow(430, 92, 190, '#fff6d6', 0.8) + circle(430, 92, 25, '#fffdf0') + cloud(300, 70, 1, '#fff', 0.7) + cloud(520, 158, 0.8, '#fff', 0.55)
      + path(ridge(random, { y: 238, rise: 48, bumps: 10 }), '#b2684a') + ground(236, k.lin([[0, '#6fb3b0'], [0.4, '#2d8494'], [1, '#0d4257']]))
      + [[430, 282, 150, 11], [560, 306, 190, 14], [390, 336, 190, 15], [610, 366, 220, 18]].map(([x, y, w, h], i) => oval(x, y, w, h, ['#5cc48c', '#8fd67f', '#48b08a', '#7bcf8c'][i], 'opacity="0.55"') + stroke(`M${x - w * 0.8} ${y + 2}q${n(w * 0.4)} ${n(-h)} ${n(w * 0.8)} 0t${n(w * 0.8)} 0`, '#d8f7b8', 2, 'opacity="0.6"')).join('') + ripples(random, 40, { y: 244, height: 170, color: '#eafcff', opacity: 0.4 })
      + path(smooth([[-10, 128, 1], [54, 118], [120, 130], [190, 122], [238, 144, 1], [304, 404, 1], [250, 460, 1], [-10, 460, 1]]), '#8c3423') + group(k.clip(path(smooth([[-10, 128, 1], [54, 118], [120, 130], [190, 122], [238, 144, 1], [304, 404, 1], [250, 460, 1], [-10, 460, 1]]))), bands) + stroke('M94 128l14 88l-10 92l18 140M196 126l10 116l24 96', '#3c1512', 2.4, 'opacity="0.5"')
      + path(smooth([[-10, 420], [200, 404], [400, 424], [620, 410], [820, 422], [820, 470, 1], [-10, 470, 1]]), '#a24a2c') + [[356, 424, 26], [420, 432, 34], [520, 428, 28], [590, 438, 38], [716, 430, 30]].map(([x, y, s]) => stromatolite(x, y, s, '#e4c58a', '#7d3f2a')).join('')
      + group('fill="#f0fdff" opacity="0.75"', times(34, () => circle(random.range(330, 780), random.range(270, 404), random.range(1.6, 5), '#f0fdff'))) + label(470, 352, 'O₂', { size: 22, fill: '#eafff4' }) + label(566, 296, 'O₂', { size: 17, fill: '#eafff4' }) + label(676, 330, 'O₂', { size: 20, fill: '#eafff4' })
      + lens(k, 664, 126, 74, rect(570, 40, 190, 180, '#123f52') + cell, 'A complex cell');
  },

  snowball(k) {
    const random = seeded(717);
    return sky(k, [0, '#6f9fc6'], [0.35, '#c5dcea'], [0.5, '#f1f0ea']) + k.glow(170, 100, 170, '#fffdf0', 0.9) + circle(170, 100, 22, '#fffef6')
      + path(ridge(random, { y: 176, rise: 60, bumps: 12, sharp: true }), '#c7dcea') + path(ridge(random, { y: 190, rise: 34, bumps: 15, sharp: true }), '#e6f0f6') + volcano(k, 600, 206, 250, 138, { body: '#dfe8ee', side: '#7f97a9', plume: '#7d8792' }) + label(700, 40, 'CO₂', { size: 21, fill: '#39495a' })
      + rect(-5, 200, 810, 130, k.lin([[0, '#ffffff'], [0.3, '#d6eaf5'], [1, '#7fb6d6']])) + stroke(times(16, (i) => `M${20 + i * 52} ${204 + (i % 3) * 4}l${n(random.range(-14, 14))} ${n(random.range(30, 96))}`), '#8fbdd8', 2.4, 'opacity="0.7"') + stroke(times(12, () => `M${n(random.range(0, 760))} ${n(random.range(206, 226))}q22 -7 46 0`), '#a9c9dd', 2)
      + times(9, (i) => path(`M${30 + i * 92} 204l${n(random.range(10, 22))} ${n(-random.range(14, 40))}l${n(random.range(14, 26))} ${n(random.range(10, 24))}l8 18Z`, i % 2 ? '#f8fcff' : '#cfe4f1'))
      + path(smooth([[-10, 324, 1], [70, 336], [150, 322], [260, 340], [360, 326], [470, 342], [590, 326], [700, 338], [810, 324, 1], [810, 460, 1], [-10, 460, 1]]), k.lin([[0, '#1f5f86'], [1, '#071a30']]))
      + path(smooth([[-10, 430], [120, 418], [250, 432], [330, 404], [366, 380, 1], [392, 380, 1], [420, 412], [560, 430], [700, 418], [810, 430], [810, 470, 1], [-10, 470, 1]]), '#1a1a26') + k.glow(379, 384, 66, '#ff9a4a', 0.95) + times(9, (i) => circle(379 + Math.sin(i * 1.4) * (3 + i * 1.5), 372 - i * 7, 5 + i * 1.3, '#d6d8d0', `opacity="${n(0.6 - i * 0.05)}"`)) + times(22, () => circle(379 + random.range(-84, 84), random.range(376, 418), random.range(1.4, 3.2), random.pick(['#a7f0b4', '#f3e08a', '#8ae0d8']), 'opacity="0.9"')) + bubbles(random, 16, { x: 60, y: 344, width: 690, height: 70 })
      + rect(14, 306, 150, 24, '#0c2438', 'rx="12" opacity="0.72"') + label(89, 323, 'Ice, far thicker', { size: 14 }) + rect(556, 372, 178, 24, '#0c2438', 'rx="12" opacity="0.72"') + label(645, 389, 'Life hangs on down here', { size: 14 });
  },

  ediacaran(k) {
    const random = seeded(555);
    const c = (id, options) => creature(k, id, options);
    return sky(k, [0, '#7fd3cf'], [0.4, '#2c8a9c'], [1, '#0d3f5c']) + sunbeams('#e8fff4', 0.17) + path(ridge(random, { y: 300, rise: 46, bumps: 7 }), '#1f6478', 'opacity="0.7"')
      + path(smooth([[-20, 318], [160, 300], [360, 322], [560, 304], [820, 320], [820, 470, 1], [-20, 470, 1]]), k.lin([[0, '#b9a86a'], [1, '#5f5a35']])) + stroke(times(60, () => { const y = random.range(322, 446); return `M${n(random.range(-10, 780))} ${n(y)}q8 -5 16 0t16 0`; }), '#e2d69a', 1.6, 'opacity="0.42"') + stroke(times(30, () => `M${n(random.range(0, 790))} ${n(random.range(326, 446))}q12 6 26 1`), '#4d6a3c', 2.2, 'opacity="0.5"')
      + c('charnia', { x: 92, y: 330, scale: 0.72, turn: -9, opacity: 0.8 }) + c('charnia', { x: 700, y: 332, scale: 0.86, turn: 10, opacity: 0.85 }) + c('charnia', { x: 610, y: 322, scale: 0.5, turn: 6, opacity: 0.65 }) + c('charnia', { x: 176, y: 376, scale: 1.28, turn: 7 })
      + c('dickinsonia', { x: 356, y: 398, scale: 1.05, turn: -5 }) + c('dickinsonia', { x: 520, y: 350, scale: 0.52, turn: 12 }) + c('dickinsonia', { x: 640, y: 424, scale: 0.72, turn: -14 })
      + c('kimberella', { x: 508, y: 424, scale: 0.72 }) + c('kimberella', { x: 420, y: 340, scale: 0.36, flip: true }) + stroke('M456 428q-26 10 -52 4', '#6d6540', 4, 'opacity="0.6"') + c('spriggina', { x: 738, y: 374, scale: 0.55, flip: true, turn: 8 }) + c('spriggina', { x: 282, y: 344, scale: 0.4 }) + bubbles(random, 22, { height: 280 });
  },

  cambrian(k) {
    const random = seeded(508);
    const c = (id, options) => creature(k, id, options);
    const sponge = (x, y, s, color) => path(`M${n(x - s * 0.16)} ${y}C${n(x - s * 0.3)} ${n(y - s * 0.6)} ${n(x - s * 0.34)} ${n(y - s)} ${n(x - s * 0.2)} ${n(y - s * 1.3)}L${n(x + s * 0.2)} ${n(y - s * 1.3)}C${n(x + s * 0.34)} ${n(y - s)} ${n(x + s * 0.3)} ${n(y - s * 0.6)} ${n(x + s * 0.16)} ${y}Z`, color) + oval(x, y - s * 1.3, s * 0.2, s * 0.06, '#3a2030') + stroke(times(5, (i) => `M${n(x - s * 0.24)} ${n(y - s * (0.25 + i * 0.2))}L${n(x + s * 0.24)} ${n(y - s * (0.4 + i * 0.2))}M${n(x + s * 0.24)} ${n(y - s * (0.25 + i * 0.2))}L${n(x - s * 0.24)} ${n(y - s * (0.4 + i * 0.2))}`), '#fff', 1, 'opacity="0.35"');
    return sky(k, [0, '#56c2d8'], [0.45, '#1a7fa6'], [1, '#0a3560']) + sunbeams('#f0ffff', 0.18) + path(ridge(random, { y: 316, rise: 120, bumps: 6 }), '#155f82', 'opacity="0.75"') + path(smooth([[610, 460, 1], [622, 300], [660, 170], [716, 120], [820, 96], [820, 460, 1]]), '#124a68', 'opacity="0.85"')
      + path(smooth([[-20, 356], [170, 340], [380, 360], [600, 342], [820, 356], [820, 470, 1], [-20, 470, 1]]), k.lin([[0, '#a88f6a'], [1, '#4c4238']])) + times(40, () => oval(random.range(0, 800), random.range(366, 446), random.range(2, 9), random.range(1, 3), '#6b5a45', 'opacity="0.6"'))
      + sponge(62, 366, 66, '#d9708a') + sponge(108, 376, 46, '#e8a05a') + sponge(748, 372, 74, '#b98ae0') + sponge(696, 384, 48, '#e6c35c') + sponge(560, 360, 34, '#d9708a')
      + c('anomalocaris', { x: 340, y: 158, scale: 1.52, turn: 7 }) + c('anomalocaris', { x: 690, y: 84, scale: 0.46, flip: true, opacity: 0.6 }) + c('opabinia', { x: 596, y: 246, scale: 0.8 }) + c('pikaia', { x: 156, y: 262, scale: 0.66, turn: -10 }) + c('pikaia', { x: 232, y: 296, scale: 0.5, turn: 6 }) + c('pikaia', { x: 470, y: 296, scale: 0.42, flip: true, turn: -8 })
      + c('hallucigenia', { x: 300, y: 372, scale: 0.86 }) + c('trilobite', { x: 474, y: 398, scale: 0.92, turn: 10 }) + c('trilobite', { x: 196, y: 414, scale: 0.62, flip: true, turn: 8 }) + c('trilobite', { x: 636, y: 414, scale: 0.68, flip: true, turn: -12 }) + bubbles(random, 34, { height: 330 });
  },

  ashore(k) {
    const random = seeded(375);
    const c = (id, options) => creature(k, id, options);
    const tree = (x, y, h) => path(`M${n(x - h * 0.045)} ${y}Q${n(x - h * 0.02)} ${n(y - h * 0.4)} ${n(x - h * 0.012)} ${n(y - h)}L${n(x + h * 0.012)} ${n(y - h)}Q${n(x + h * 0.02)} ${n(y - h * 0.4)} ${n(x + h * 0.045)} ${y}Z`, '#5a4030') + times(9, (i) => { const py = y - h * (0.42 + i * 0.066); const l = h * (0.3 - i * 0.022); return stroke(`M${x} ${n(py)}q${n(l * 0.5)} ${n(-l * 0.32)} ${n(l)} ${n(-l * 0.02)}M${x} ${n(py)}q${n(-l * 0.5)} ${n(-l * 0.32)} ${n(-l)} ${n(-l * 0.02)}`, i % 2 ? '#4f8a48' : '#3a7040', h * 0.055); });
    const shore = smooth([[-20, 214, 1], [90, 210], [210, 220], [320, 236], [410, 262], [468, 322], [530, 392], [660, 426], [820, 430], [820, 470, 1], [-20, 470, 1]]);
    return sky(k, [0, '#5fb0d6'], [0.34, '#bfe3e4'], [0.52, '#f4e7c4']) + k.glow(520, 78, 170, '#fff4cf', 0.85) + circle(520, 78, 23, '#fffbe8') + cloud(650, 72, 1.2, '#fff', 0.7) + cloud(330, 48, 0.8, '#fff', 0.6) + path(ridge(random, { y: 214, rise: 50, bumps: 8 }), '#7fae9c') + path(ridge(random, { y: 218, rise: 22, bumps: 12 }), '#5b8f74')
      + rect(-5, 226, 810, 230, k.lin([[0, '#5fc0c4', 0.92], [0.3, '#1f8197'], [1, '#0a3550']])) + stroke('M330 228q30 -6 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0', '#eafcff', 3, 'opacity="0.8"') + path('M560 232L640 232L620 460L430 460Z', '#fff', 'opacity="0.08"')
      + tree(60, 222, 176) + tree(196, 226, 142) + tree(128, 218, 196) + tree(256, 228, 96) + path(shore, k.lin([[0, '#6a8a4c'], [0.12, '#8a6a44'], [1, '#3a2c26']])) + times(9, (i) => fern(random, 14 + i * 36, 222 + i * 2.2, 26 + (i % 3) * 9, i % 2 ? '#3f7a3f' : '#5b9a4c')) + times(5, (i) => horsetail(284 + i * 15, 236 + i * 3, 52 + (i % 2) * 18, '#4f8a56'))
      + times(12, (i) => stroke(`M${430 + i * 32} ${n(276 + i * 13)}q${i % 2 ? 8 : -8} -14 2 -30`, '#3f8a63', 3, 'opacity="0.7"')) + c('tiktaalik', { x: 366, y: 246, scale: 0.92, flip: true, turn: -15 }) + c('dunkleosteus', { x: 638, y: 330, scale: 0.94, flip: true, turn: -4 }) + stroke(times(8, (i) => { const x = 660 + (i % 4) * 30; const y = 254 + Math.floor(i / 4) * 15 + (i % 3) * 3; return `M${x} ${y}q7 -5 14 0l5 -4v8l-5 -4q-7 5 -14 0`; }), '#d9f2ee', 1.7, 'opacity="0.85"') + bubbles(random, 16, { x: 440, y: 246, width: 350, height: 150 });
  },

  'coal-forest'(k) {
    const random = seeded(302);
    const tree = (x, y, h, w, dim) => scaleTree(x, y, h, w, dim ? '#54705f' : '#5f4a36', dim ? '#3f5a4c' : '#2f241b', dim ? '#5f8a68' : '#4f8f4a');
    return sky(k, [0, '#cfe0a8'], [0.4, '#9cc79a'], [0.7, '#4f8a72']) + k.glow(520, 90, 280, '#fffbd0', 0.75) + group('opacity="0.42"', tree(70, 300, 268, 20, true), tree(210, 296, 230, 17, true), tree(356, 300, 280, 20, true), tree(486, 296, 238, 16, true), tree(628, 300, 276, 20, true), tree(752, 298, 240, 17, true))
      + rect(-5, 246, 810, 70, '#e4f0c8', 'opacity="0.35"') + ground(300, k.lin([[0, '#7fa67a'], [0.3, '#3a6a5c'], [1, '#12302f']])) + ripples(random, 36, { y: 306, height: 130, color: '#e6f7d0', opacity: 0.4 }) + tree(140, 330, 318, 36) + tree(706, 340, 330, 42) + tree(560, 322, 286, 26)
      + times(9, (i) => horsetail([30, 60, 250, 280, 430, 640, 774, 794, 8][i], 340 + (i % 3) * 8, 110 + (i % 4) * 20, i % 2 ? '#3f7a46' : '#5a9a52')) + path(smooth([[-20, 392], [90, 372], [220, 384], [330, 400], [430, 426], [560, 420], [820, 392], [820, 470, 1], [-20, 470, 1]]), '#2f2a1e')
      + path('M212 392L640 366L652 392L220 420Z', '#5a4330') + oval(646, 379, 9, 14, '#8a6a4a') + stroke('M240 404L620 380M250 412L600 392', '#36281c', 2.4) + creature(k, 'arthropleura', { x: 430, y: 379, scale: 1.18, turn: -3.6 }) + times(8, (i) => fern(random, [30, 90, 214, 300, 540, 660, 726, 782][i], 440, 58 + (i % 3) * 16, i % 2 ? '#3f8a44' : '#2f6b3c'))
      + creature(k, 'meganeura', { x: 330, y: 160, scale: 1.14, turn: -8 }) + creature(k, 'meganeura', { x: 632, y: 104, scale: 0.36, flip: true, opacity: 0.75 });
  },

  permian(k) {
    const random = seeded(280);
    return sky(k, [0, '#4f9bc4'], [0.36, '#cfe0d0'], [0.56, '#f3cd92']) + k.glow(640, 100, 190, '#fff3c4', 0.9) + circle(640, 100, 27, '#fffce8') + path(ridge(random, { y: 232, rise: 84, bumps: 9, sharp: true }), '#c98a62') + path(ridge(random, { y: 246, rise: 44, bumps: 11 }), '#a8623f')
      + ground(244, k.lin([[0, '#c97c4a'], [0.4, '#a8502f'], [1, '#5f2a1d']])) + path(smooth([[300, 268], [470, 256], [640, 264], [820, 256], [820, 300, 1], [600, 306], [420, 296], [320, 290]]), k.lin([[0, '#9fd0cf'], [1, '#4f94a0']])) + ripples(random, 14, { y: 264, height: 26, x0: 380, x1: 780, opacity: 0.6 })
      + conifer(90, 262, 176, '#3f5a3a', '#5a7a48') + conifer(168, 256, 116, '#3f5a3a', '#5a7a48') + conifer(752, 270, 150, '#3f5a3a', '#5a7a48') + times(6, (i) => fern(random, 26 + i * 34, 288 + (i % 2) * 10, 30, '#5a7a3f')) + creature(k, 'dimetrodon', { x: 640, y: 326, scale: 0.4, flip: true, opacity: 0.9 })
      + times(22, () => oval(random.range(0, 800), random.range(310, 440), random.range(6, 24), random.range(2, 5), '#6b2f1f', 'opacity="0.4"')) + rock(random, 730, 424, 58, '#8a4a30', '#5a2a1c') + creature(k, 'dimetrodon', { x: 350, y: 406, scale: 1.46 }) + times(5, (i) => fern(random, [40, 100, 600, 690, 770][i], 446, 54, i % 2 ? '#5f8a44' : '#4a6f38'));
  },

  'great-dying'(k) {
    const random = seeded(252);
    const dead = (x, y, h) => stroke(`M${x} ${y}q${n(h * 0.04)} ${n(-h * 0.5)} 0 ${n(-h)}M${x} ${n(y - h * 0.42)}l${n(h * 0.2)} ${n(-h * 0.16)}l${n(h * 0.05)} ${n(-h * 0.14)}M${x} ${n(y - h * 0.58)}l${n(-h * 0.2)} ${n(-h * 0.18)}M${x} ${n(y - h * 0.78)}l${n(h * 0.13)} ${n(-h * 0.12)}`, '#1f1213', h * 0.035);
    const fissure = (x, h) => k.glow(x, 236, h * 1.3, '#ff7a2e', 0.9) + times(7, (i) => path(`M${n(x - 26 + i * 8)} 238q${n((i - 3) * 5)} ${n(-h * (1 - Math.abs(i - 3) * 0.19))} ${n(4 + (i - 3) * 5)} ${n(-h * (1 - Math.abs(i - 3) * 0.2))}q${n((3 - i) * 2)} ${n(h * 0.4)} 6 ${n(h * (1 - Math.abs(i - 3) * 0.2))}Z`, i % 2 ? '#ffb347' : '#ff6a24'));
    return sky(k, [0, '#1d0f16'], [0.3, '#5a1f1e'], [0.54, '#c2502c']) + times(26, () => cloud(random.range(-40, 840), random.range(-10, 156), random.range(1.2, 3), random.pick(['#221319', '#3a1c20', '#5a2a28']), 0.7)) + circle(640, 116, 24, '#ff9a6a', 'opacity="0.8"') + k.glow(640, 116, 90, '#ff7a4a', 0.55)
      + fissure(150, 96) + fissure(292, 130) + fissure(452, 84) + fissure(560, 54) + path(ridge(random, { y: 244, rise: 20, bumps: 14, sharp: true }), '#2a1014') + ground(242, k.lin([[0, '#3c1a18'], [0.5, '#4d2a22'], [1, '#1d1112']]))
      + stroke('M150 244Q190 276 130 306T220 372T160 452M292 244Q330 290 300 326T392 440', '#ff8a35', 9) + stroke('M150 244Q190 276 130 306T220 372T160 452M292 244Q330 290 300 326T392 440', '#ffe08a', 3)
      + dead(60, 300, 130) + dead(732, 300, 168) + dead(672, 288, 96) + dead(508, 276, 74) + creature(k, 'inostrancevia', { x: 688, y: 344, scale: 0.6, flip: true, opacity: 0.95 }) + creature(k, 'lystrosaurus', { x: 470, y: 322, scale: 0.56, opacity: 0.95 }) + creature(k, 'lystrosaurus', { x: 532, y: 424, scale: 1.4 }) + creature(k, 'lystrosaurus', { x: 312, y: 420, scale: 0.92 })
      + times(80, () => circle(random.range(0, 800), random.range(30, 440), random.range(0.8, 2.6), random.pick(['#ffb56a', '#d9cfc8', '#9a8a86']), 'opacity="0.65"')) + dead(24, 446, 190);
  },

  jurassic(k) {
    const random = seeded(150);
    return sky(k, [0, '#5aa7d6'], [0.38, '#c9e9e4'], [0.56, '#f7edc6']) + k.glow(180, 86, 190, '#fff7d8', 0.9) + circle(180, 86, 26, '#fffdf0') + cloud(330, 62, 1, '#fff', 0.8) + cloud(560, 40, 1.3, '#fff', 0.7) + cloud(720, 108, 0.8, '#fff', 0.7)
      + path(ridge(random, { y: 238, rise: 76, bumps: 8 }), '#8fb9a6') + path(ridge(random, { y: 250, rise: 36, bumps: 10 }), '#6a9a78') + times(17, (i) => conifer(12 + i * 50, 262 + (i % 3) * 5, 74 + (i % 4) * 20, '#3f6a4a', '#558458')) + ground(256, k.lin([[0, '#8fae5a'], [0.35, '#5f8a42'], [1, '#2c4a2a']]))
      + path(smooth([[420, 296], [560, 284], [720, 292], [820, 284], [820, 330, 1], [640, 340], [500, 326]]), k.lin([[0, '#b5e2e4'], [1, '#5aa2ae']])) + ripples(random, 14, { y: 294, height: 30, x0: 480, x1: 780, opacity: 0.7 }) + creature(k, 'brachiosaurus', { x: 636, y: 306, scale: 0.42, flip: true, opacity: 0.85 }) + creature(k, 'allosaurus', { x: 470, y: 330, scale: 0.4, opacity: 0.95 })
      + conifer(40, 372, 340, '#2f5238', '#47744a') + creature(k, 'brachiosaurus', { x: 250, y: 372, scale: 1.24 }) + conifer(772, 380, 330, '#2f5238', '#47744a') + cycad(470, 400, 74, '#6a5238', '#4f8f45') + cycad(98, 420, 92, '#6a5238', '#5a9a4c') + creature(k, 'stegosaurus', { x: 610, y: 424, scale: 0.94, flip: true }) + times(11, (i) => fern(random, 10 + i * 78, 450, 40 + (i % 3) * 14, i % 2 ? '#3f7a3c' : '#5b9a48'));
  },

  cretaceous(k) {
    const random = seeded(67);
    return sky(k, [0, '#3f86c0'], [0.36, '#f0c9a0'], [0.56, '#fbe6bb']) + k.glow(470, 176, 230, '#fff0c0', 0.8) + circle(470, 176, 28, '#fffae0') + cloud(140, 60, 1.1, '#fff', 0.65) + cloud(700, 124, 1, '#fff', 0.5) + path(ridge(random, { y: 236, rise: 110, bumps: 9, sharp: true }), '#8f9ab0') + path(ridge(random, { y: 250, rise: 42, bumps: 10 }), '#6f8f78')
      + ground(250, k.lin([[0, '#a7b765'], [0.4, '#6f8f45'], [1, '#2f4a2a']])) + path(smooth([[520, 270], [640, 262], [820, 268], [820, 296, 1], [660, 298]]), '#8fcbd0') + times(8, (i) => leafyTree(random, 20 + i * 48, 270 + (i % 2) * 6, 74 + (i % 3) * 14, '#5a4632', '#4a7a42', '#74a452')) + creature(k, 'triceratops', { x: 420, y: 296, scale: 0.34, opacity: 0.85 }) + creature(k, 'triceratops', { x: 484, y: 302, scale: 0.4, opacity: 0.9 })
      + leafyTree(random, 748, 332, 236, '#4f3b2a', '#3f6f3d', '#699a4c', '#fff3f0') + creature(k, 'quetzalcoatlus', { x: 604, y: 104, scale: 0.74, turn: -6 }) + creature(k, 'tyrannosaurus', { x: 226, y: 398, scale: 1.3 }) + creature(k, 'triceratops', { x: 614, y: 426, scale: 1.06, flip: true }) + times(5, (i) => fern(random, 30 + i * 96, 450, 44, '#4f8a44'))
      + [[388, 448], [420, 440], [452, 450], [706, 450], [742, 444], [778, 450], [16, 440], [60, 450]].map(([x, y], i) => flower(x, y, 10 + (i % 3) * 2, i % 2 ? '#fff4f6' : '#ffd6e0', '#f0b93a')).join('');
  },

  impact(k) {
    const random = seeded(66);
    return sky(k, [0, '#1f2f58'], [0.3, '#a8553f'], [0.54, '#ffd08a']) + starfield(random, 40, { height: 120 }) + k.glow(520, 236, 420, '#fff2c0', 0.95) + k.glow(520, 236, 210, '#ffffff', 1)
      + path('M786 -20L812 40L542 226L520 214Z', k.lin([[0, '#ff8a3d', 0.05], [1, '#fff3c8']], [1, 0, 0, 1])) + times(24, (i) => { const a = -Math.PI * (0.04 + (i / 23) * 0.92); const l = random.range(150, 330); const [x, y] = [520 + Math.cos(a) * l * 1.2, 236 + Math.sin(a) * l * 0.72]; return stroke(`M${n(520 + Math.cos(a) * 60)} ${n(236 + Math.sin(a) * 40)}L${n(x)} ${n(y)}`, '#ffe7a8', random.range(1.6, 5), 'opacity="0.72"') + circle(x, y, random.range(2, 6), '#ffd27a'); })
      + path(smooth([[404, 250, 1], [424, 176], [470, 150], [520, 142], [572, 152], [618, 178], [638, 250, 1]]), '#ffe8b4', 'opacity="0.9"') + [170, 230, 300].map((r, i) => stroke(`M${520 - r} 246Q${520 - r * 0.9} ${n(246 - r * 0.62)} 520 ${n(246 - r * 0.7)}T${520 + r} 246`, '#fff6dd', 5 - i, `opacity="${n(0.6 - i * 0.15)}"`)).join('')
      + ground(246, k.lin([[0, '#ffce86'], [0.16, '#3f7a94'], [1, '#0b2540']])) + path(smooth([[-20, 300, 1], [60, 270], [180, 256], [320, 262], [430, 282], [520, 288], [620, 280], [740, 262], [820, 256], [820, 326, 1], [600, 330], [380, 326], [140, 340], [-20, 346, 1]]), k.lin([[0, '#eafcff'], [0.3, '#5fa4b8'], [1, '#174a68']])) + stroke('M-10 298Q90 262 190 256T430 282T620 280T810 256', '#ffffff', 5) + ripples(random, 40, { y: 330, height: 90, color: '#ffe2b0', opacity: 0.5 })
      + path(smooth([[-20, 420], [130, 398], [300, 420], [460, 434], [820, 428], [820, 470, 1], [-20, 470, 1]]), '#1a1418') + [[46, 412, 150], [112, 404, 116], [728, 432, 140], [772, 436, 170]].map(([x, y, h]) => conifer(x, y, h, '#120d12', '#1d151a')).join('') + rect(560, 24, 196, 27, '#1a1020', 'rx="13" opacity="0.78"') + label(658, 42, 'Asteroid, about 10 km wide', { size: 13.5 });
  },

  mammals(k) {
    const random = seeded(30);
    return sky(k, [0, '#6aaed0'], [0.4, '#d6e6d2'], [0.58, '#f8e3b0']) + k.glow(150, 120, 200, '#fff4cc', 0.85) + circle(150, 120, 25, '#fffbe6') + cloud(300, 66, 1.2, '#fff', 0.75) + cloud(610, 52, 1, '#fff', 0.7) + path(ridge(random, { y: 236, rise: 96, bumps: 10, sharp: true }), '#9fb3bd') + path(ridge(random, { y: 246, rise: 30, bumps: 9 }), '#a8a868')
      + ground(244, k.lin([[0, '#d6c274'], [0.4, '#b3984c'], [1, '#5f5230']])) + times(9, (i) => leafyTree(random, 40 + i * 92, 268 + (i % 3) * 5, 60 + (i % 3) * 16, '#6a5238', '#6a8a42', '#8fae58')) + path(smooth([[470, 286], [600, 276], [760, 284], [820, 280], [820, 316, 1], [640, 322], [520, 308]]), k.lin([[0, '#b8e0df'], [1, '#5f9fa8']])) + creature(k, 'paraceratherium', { x: 560, y: 306, scale: 0.32, flip: true, opacity: 0.85 }) + creature(k, 'paraceratherium', { x: 630, y: 312, scale: 0.38, opacity: 0.88 })
      + leafyTree(random, 452, 384, 330, '#54402c', '#4f7a3c', '#7ba04a') + creature(k, 'paraceratherium', { x: 258, y: 398, scale: 1.34 }) + creature(k, 'paraceratherium', { x: 116, y: 410, scale: 0.62 }) + creature(k, 'hyaenodon', { x: 668, y: 420, scale: 0.86, flip: true }) + creature(k, 'hyaenodon', { x: 758, y: 382, scale: 0.52, flip: true, opacity: 0.92 })
      + stroke(times(120, () => { const x = random.range(-10, 810); const y = random.range(410, 454); const l = random.range(12, 36); return `M${n(x)} ${n(y)}q${n(random.range(-4, 4))} ${n(-l * 0.6)} ${n(random.range(-9, 9))} ${n(-l)}`; }), '#8a7a3a', 2) + stroke(times(60, () => { const x = random.range(-10, 810); return `M${n(x)} 452q2 -14 ${n(random.range(-8, 8))} ${n(-random.range(14, 32))}`; }), '#e0cf86', 1.6);
  },

  'ice-age'(k) {
    const random = seeded(30000);
    const hut = (x, y, s) => k.glow(x, y - s * 0.2, s * 1.5, '#ffb35a', 0.55) + path(`M${n(x - s)} ${y}Q${n(x - s * 0.7)} ${n(y - s * 0.95)} ${x} ${n(y - s)}Q${n(x + s * 0.7)} ${n(y - s * 0.95)} ${n(x + s)} ${y}Z`, '#7a5538') + stroke(times(6, (i) => `M${n(x - s * 0.8 + i * s * 0.32)} ${y}Q${n(x - s * 0.5 + i * s * 0.2)} ${n(y - s * 0.7)} ${x} ${n(y - s)}`), '#e9dcc0', 3) + path(`M${n(x - s * 0.24)} ${y}Q${n(x - s * 0.2)} ${n(y - s * 0.5)} ${x} ${n(y - s * 0.52)}Q${n(x + s * 0.2)} ${n(y - s * 0.5)} ${n(x + s * 0.24)} ${y}Z`, '#ffc062');
    return sky(k, [0, '#24406e'], [0.32, '#7fa0c4'], [0.54, '#f3cfa8']) + starfield(random, 26, { height: 80 }) + k.glow(120, 210, 200, '#ffe3b0', 0.8) + circle(120, 206, 20, '#fff6dd') + path(ridge(random, { y: 214, rise: 100, bumps: 12, sharp: true }), '#a9bfd6') + path(ridge(random, { y: 226, rise: 34, bumps: 9 }), '#eaf3fa')
      + path(smooth([[430, 240, 1], [500, 196], [610, 172], [730, 160], [820, 156], [820, 250, 1]]), k.lin([[0, '#ffffff'], [1, '#8fc0de']])) + stroke('M520 198l10 44M580 182l6 60M650 170l12 72M724 162l4 80M780 158l10 84', '#6fa8cc', 2.4) + ground(238, k.lin([[0, '#d9d0a2'], [0.35, '#a89a66'], [1, '#4d4a38']])) + times(30, () => oval(random.range(-10, 810), random.range(250, 440), random.range(14, 60), random.range(2, 6), '#f4f8fb', 'opacity="0.75"'))
      + creature(k, 'mammoth', { x: 474, y: 292, scale: 0.36, flip: true, opacity: 0.88 }) + creature(k, 'mammoth', { x: 398, y: 296, scale: 0.42, flip: true, opacity: 0.92 }) + hut(676, 330, 48) + hut(752, 318, 34) + creature(k, 'mammoth', { x: 268, y: 412, scale: 1.52, flip: true }) + creature(k, 'mammoth', { x: 456, y: 402, scale: 0.68, flip: true }) + creature(k, 'human', { x: 626, y: 400, scale: 0.78, flip: true }) + creature(k, 'human', { x: 690, y: 412, scale: 0.84, flip: true }) + creature(k, 'human', { x: 744, y: 396, scale: 0.56, flip: true })
      + stroke(times(90, () => { const x = random.range(-10, 810); const y = random.range(418, 454); return `M${n(x)} ${n(y)}q1 -10 ${n(random.range(-7, 7))} ${n(-random.range(10, 26))}`; }), '#c9bb7a', 2) + times(70, () => circle(random.range(0, 800), random.range(0, 450), random.range(1, 2.8), '#fff', 'opacity="0.8"'));
  },

  today(k) {
    const random = seeded(2026);
    const turbine = (x, y, s, a) => stroke(`M${x} ${y}V${n(y - s)}`, '#f4f8fb', s * 0.04) + times(3, (i) => { const r = a + (i * 2 * Math.PI) / 3; return stroke(`M${x} ${n(y - s)}l${n(Math.cos(r) * s * 0.5)} ${n(Math.sin(r) * s * 0.5)}`, '#ffffff', s * 0.032); }) + circle(x, y - s, s * 0.035, '#dfe8ee');
    const tower = (x, w, h, color) => rect(x, 238 - h, w, h, color) + times(Math.floor(h / 13), (i) => times(Math.floor(w / 9), (j) => (random.next() > 0.35 ? rect(x + 3 + j * 9, 238 - h + 6 + i * 13, 4.5, 6, '#fff0b8', 'opacity="0.85"') : '')));
    return sky(k, [0, '#2f7fc4'], [0.4, '#a9dbee'], [0.54, '#eef6ea']) + k.glow(650, 78, 170, '#fff8dc', 0.9) + circle(650, 78, 24, '#fffef4') + cloud(130, 70, 1.2, '#fff', 0.9) + cloud(420, 52, 0.9, '#fff', 0.85) + circle(300, 80, 13, '#f4f8fb', 'opacity="0.55"') + stroke('M470 118l64 -20', '#fff', 3, 'opacity="0.7"')
      + path(ridge(random, { y: 226, rise: 60, bumps: 9 }), '#7fa9a0') + [[70, 30, 74], [104, 24, 116], [132, 34, 92], [170, 26, 142], [200, 36, 80], [240, 26, 108], [270, 34, 62], [308, 24, 88]].map(([x, w, h], i) => tower(x, w, h, ['#5a7490', '#7c93aa', '#48617c', '#6a86a0'][i % 4])).join('') + rect(-5, 236, 810, 20, '#6f9a58')
      + turbine(520, 238, 92, 0.4) + turbine(590, 242, 112, 1.2) + turbine(732, 240, 100, 2) + path(smooth([[-20, 250, 1], [180, 246], [400, 256], [560, 268], [820, 262], [820, 320, 1], [-20, 330, 1]]), '#8fbb5c') + [0, 1, 2, 3].map((i) => path(`M${430 + i * 90} ${258 + i}L${512 + i * 90} ${262 + i}L${530 + i * 96} 300L${430 + i * 96} 298Z`, ['#d9c25a', '#79a848', '#b9cf6a', '#c99f4a'][i])).join('') + times(6, (i) => leafyTree(random, 24 + i * 60, 282 + (i % 2) * 8, 54, '#6a5238', '#3f7a42', '#64a054'))
      + creature(k, 'elephant', { x: 372, y: 306, scale: 0.36 }) + creature(k, 'elephant', { x: 436, y: 308, scale: 0.24 })
      + path(smooth([[-20, 318], [160, 308], [330, 322], [520, 312], [820, 322], [820, 470, 1], [-20, 470, 1]]), k.lin([[0, '#6fd0d8'], [0.25, '#2490b4'], [1, '#0b3d66']])) + stroke('M-10 318Q80 306 160 310T330 322T520 314T810 322', '#fff', 4, 'opacity="0.85"') + creature(k, 'blue-whale', { x: 330, y: 398, scale: 1.36 }) + stroke(times(10, (i) => { const x = 640 + (i % 5) * 28; const y = 366 + Math.floor(i / 5) * 24 + (i % 3) * 5; return `M${x} ${y}q8 -6 16 0l6 -5v10l-6 -5q-8 6 -16 0`; }), '#ffe08a', 2) + bubbles(random, 22, { y: 336, height: 100 }) + stroke('M560 150q9 -9 17 0q8 -9 17 0M610 176q7 -7 13 0q6 -7 13 0M520 186q6 -6 11 0q5 -6 11 0', '#33475a', 2.6);
  },
};
