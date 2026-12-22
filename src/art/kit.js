// A small toolkit for drawing SVG pictures as strings. It never touches the
// DOM, so Node can draw and check every picture in the tests.

export const W = 800;
export const H = 450;

/** Seeded generator, so a picture looks the same on every visit. */
export function seeded(seed) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { next, range: (min, max) => min + (max - min) * next(), pick: (list) => list[Math.floor(next() * list.length)] };
}

export const n = (value) => String(Math.round(value * 10) / 10);
export const times = (count, make) => Array.from({ length: count }, (_, i) => make(i)).join('');
export const escapeText = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const path = (d, fill = 'none', extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
export const stroke = (d, color, width = 2, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
export const circle = (x, y, r, fill, extra = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${extra}/>`;
export const oval = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`;
export const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
export const group = (attributes, ...children) => `<g ${attributes}>${children.flat().join('')}</g>`;
export const at = (x, y, scale = 1, flip = false) => `transform="translate(${n(x)} ${n(y)}) scale(${(flip ? -scale : scale).toFixed(3)} ${scale.toFixed(3)})"`;
export const label = (x, y, text, { size = 17, fill = '#f0f5ff', anchor = 'middle', weight = 650 } = {}) => `<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${escapeText(text)}</text>`;

/**
 * A smooth outline through a list of points. A third value of 1 marks a sharp
 * corner, which is how claws, beaks and tail tips stay pointed.
 */
export function smooth(points, closed = true) {
  const count = points.length;
  const get = (i) => (closed ? points[(i + count) % count] : points[Math.min(count - 1, Math.max(0, i))]);
  let d = `M${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 0; i < (closed ? count : count - 1); i += 1) {
    const [p0, p1, p2, p3] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    const c1 = p1[2] ? p1 : [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = p2[2] ? p2 : [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(p2[0])} ${n(p2[1])}`;
  }
  return closed ? `${d}Z` : d;
}

/** Holds the gradients, blurs and clips for one picture, with ids nobody else uses. */
export function kit(prefix) {
  const defs = [];
  let made = 0;
  const id = (name) => `${prefix}-${name ?? 'x'}${(made += 1)}`;
  const stopTags = (stops) => stops.map(([offset, color, opacity]) => `<stop offset="${offset}" stop-color="${color}"${opacity === undefined ? '' : ` stop-opacity="${opacity}"`}/>`).join('');
  return {
    defs,
    lin(stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) {
      const key = id('l');
      defs.push(`<linearGradient id="${key}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stopTags(stops)}</linearGradient>`);
      return `url(#${key})`;
    },
    rad(stops, [cx, cy, r, fx = cx, fy = cy] = [0.5, 0.5, 0.5]) {
      const key = id('r');
      defs.push(`<radialGradient id="${key}" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}">${stopTags(stops)}</radialGradient>`);
      return `url(#${key})`;
    },
    blur(amount) {
      const key = id('b');
      defs.push(`<filter id="${key}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${amount}"/></filter>`);
      return `filter="url(#${key})"`;
    },
    clip(shape) {
      const key = id('c');
      defs.push(`<clipPath id="${key}">${shape}</clipPath>`);
      return `clip-path="url(#${key})"`;
    },
    /** A soft round light, brightest in the middle. */
    glow(x, y, r, color, strength = 0.9) {
      const fill = this.rad([[0, color, strength], [0.35, color, strength * 0.42], [1, color, 0]]);
      return circle(x, y, r, fill);
    },
    wrap(body, { width = W, height = H, alt = '' } = {}) {
      return `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${escapeText(alt)}" xmlns="http://www.w3.org/2000/svg"><defs>${defs.join('')}</defs>${body}</svg>`;
    },
  };
}

// ---- Scenery ---------------------------------------------------------------------

/** A closed hill or mountain layer from edge to edge. */
export function ridge(random, { y, rise, bumps = 9, base = H, x0 = -20, x1 = W + 20, sharp = false }) {
  const points = Array.from({ length: bumps + 1 }, (_, i) => {
    const edge = i === 0 || i === bumps ? 0 : random.range(-0.35, 0.35) / bumps;
    return [x0 + (i / bumps + edge) * (x1 - x0), y - random.next() * rise * (i % 2 ? 1 : 0.35), sharp ? 1 : 0];
  });
  return `${smooth(points, false)}L${n(x1)} ${base}L${n(x0)} ${base}Z`;
}

export function starfield(random, count, { x = 0, y = 0, width = W, height = H, color = '#fff' } = {}) {
  return times(count, () => {
    const size = 0.5 + random.next() ** 4 * 2;
    return circle(x + random.next() * width, y + random.next() * height, size, color, `opacity="${n(random.range(0.35, 1))}"`);
  });
}

export function cloud(x, y, scale, fill, opacity = 1) {
  return group(`${at(x, y, scale)} fill="${fill}" opacity="${opacity}"`,
    '<ellipse cx="0" cy="0" rx="62" ry="15"/><circle cx="-24" cy="-11" r="17"/><circle cx="3" cy="-19" r="23"/><circle cx="30" cy="-9" r="15"/>');
}

/** Rows of short, light strokes that read as ripples on open water. */
export function ripples(random, count, { y, height, color = '#fff', opacity = 0.35, x0 = 0, x1 = W }) {
  return group(`stroke="${color}" stroke-linecap="round" fill="none" opacity="${opacity}"`, times(count, () => {
    const t = random.next();
    const width = 12 + t * 58;
    const px = random.range(x0, x1);
    const py = y + t * height;
    return `<path d="M${n(px)} ${n(py)}q${n(width / 4)} ${n(-1.5 - t * 2)} ${n(width / 2)} 0t${n(width / 2)} 0" stroke-width="${n(0.8 + t * 1.6)}"/>`;
  }));
}

export function volcano(k, x, y, width, height, { body = '#3a2a2b', side = '#1f1719', lava = '#ff7a2e', plume = '#6b5a5c', smoke = true } = {}) {
  const top = width * 0.11;
  const fill = k.lin([[0, body], [1, side]], [0, 0, 1, 0.4]);
  const outline = `M${n(x - width / 2)} ${y}C${n(x - width * 0.24)} ${n(y - height * 0.32)} ${n(x - width * 0.15)} ${n(y - height * 0.8)} ${n(x - top)} ${n(y - height)}L${n(x + top)} ${n(y - height)}C${n(x + width * 0.16)} ${n(y - height * 0.76)} ${n(x + width * 0.27)} ${n(y - height * 0.3)} ${n(x + width / 2)} ${y}Z`;
  const puffs = smoke ? times(9, (i) => circle(x + Math.sin(i * 1.7) * width * 0.05 + i * i * width * 0.007, y - height - 8 - i * height * 0.13, width * (0.055 + i * 0.016), plume, `opacity="${n(0.9 - i * 0.075)}"`)) : '';
  return k.glow(x, y - height, width * 0.42, lava, 0.75) + puffs + path(outline, fill)
    + stroke(`M${n(x)} ${n(y - height + 2)}c${n(width * 0.03)} ${n(height * 0.25)} ${n(-width * 0.06)} ${n(height * 0.42)} ${n(-width * 0.02)} ${n(height * 0.72)}`, lava, Math.max(1.6, width * 0.022))
    + oval(x, y - height, top, top * 0.28, lava);
}

// ---- Plants, each only used after its kind had appeared ------------------------------

export function fern(random, x, y, size, color) {
  return group(`stroke="${color}" fill="none" stroke-linecap="round"`, times(7, (i) => {
    const lean = (i - 3) * 0.3 + random.range(-0.08, 0.08);
    const tipX = x + Math.sin(lean) * size;
    const tipY = y - Math.cos(lean) * size * 0.85;
    const midX = x + Math.sin(lean) * size * 0.45;
    const midY = y - size * 0.72;
    const leaves = times(7, (j) => {
      const t = 0.25 + j * 0.11;
      const px = (1 - t) ** 2 * x + 2 * t * (1 - t) * midX + t * t * tipX;
      const py = (1 - t) ** 2 * y + 2 * t * (1 - t) * midY + t * t * tipY;
      const l = size * 0.17 * (1.15 - t);
      return `M${n(px - l)} ${n(py + l * 0.5)}L${n(px)} ${n(py)}L${n(px + l)} ${n(py + l * 0.5)}`;
    });
    return `<path d="M${n(x)} ${n(y)}Q${n(midX)} ${n(midY)} ${n(tipX)} ${n(tipY)}${leaves}" stroke-width="${n(Math.max(1, size * 0.035))}"/>`;
  }));
}

/** Umbrella-shaped conifer, like living araucarias. */
export function conifer(x, y, height, dark, light) {
  const trunk = path(`M${n(x - height * 0.022)} ${n(y)}L${n(x - height * 0.012)} ${n(y - height)}L${n(x + height * 0.012)} ${n(y - height)}L${n(x + height * 0.022)} ${n(y)}Z`, dark);
  return trunk + times(7, (i) => {
    const t = i / 6;
    const w = height * (0.23 - t * 0.17);
    const py = y - height * (0.42 + t * 0.56);
    return path(`M${n(x - w)} ${n(py + w * 0.24)}Q${n(x - w * 0.4)} ${n(py - w * 0.2)} ${n(x)} ${n(py - w * 0.45)}Q${n(x + w * 0.4)} ${n(py - w * 0.2)} ${n(x + w)} ${n(py + w * 0.24)}Q${n(x)} ${n(py + w * 0.05)} ${n(x - w)} ${n(py + w * 0.24)}Z`, i % 2 ? light : dark);
  });
}

/** Tall scale tree of the coal swamps: a patterned pole with a tuft on top. */
export function scaleTree(x, y, height, width, trunk, mark, leaf) {
  const rows = Math.floor(height / 13);
  const scales = times(rows, (i) => {
    const py = y - 8 - i * 13;
    const w = width * (0.5 - (i / rows) * 0.16);
    return `M${n(x - w)} ${n(py)}L${n(x)} ${n(py - 7)}L${n(x + w)} ${n(py)}L${n(x)} ${n(py + 7)}Z`;
  });
  const top = y - height;
  return path(`M${n(x - width * 0.85)} ${n(y)}Q${n(x - width * 0.5)} ${n(y - height * 0.16)} ${n(x - width * 0.36)} ${n(top)}L${n(x + width * 0.36)} ${n(top)}Q${n(x + width * 0.5)} ${n(y - height * 0.16)} ${n(x + width * 0.85)} ${n(y)}Z`, trunk)
    + stroke(scales, mark, Math.max(0.7, width * 0.045), 'opacity="0.7"')
    + times(11, (i) => {
      const a = -Math.PI * (0.02 + (i / 10) * 0.96);
      const reach = width * 2.6;
      return stroke(`M${n(x)} ${n(top + 4)}Q${n(x + Math.cos(a) * reach * 0.55)} ${n(top + Math.sin(a) * reach * 0.95)} ${n(x + Math.cos(a) * reach)} ${n(top + Math.sin(a) * reach * 0.5)}`, leaf, width * 0.24);
    });
}

export function horsetail(x, y, height, color) {
  const joints = Math.max(4, Math.round(height / 20));
  return stroke(`M${n(x)} ${n(y)}V${n(y - height)}`, color, Math.max(2, height * 0.035)) + times(joints, (i) => {
    const py = y - ((i + 1) / joints) * height;
    const reach = height * 0.13 * (1.25 - i / joints);
    return stroke(`M${n(x - reach)} ${n(py - reach * 0.55)}L${n(x)} ${n(py + 2)}L${n(x + reach)} ${n(py - reach * 0.55)}M${n(x - reach * 0.6)} ${n(py - reach * 0.9)}L${n(x)} ${n(py + 2)}L${n(x + reach * 0.6)} ${n(py - reach * 0.9)}`, color, Math.max(1, height * 0.014));
  });
}

export function cycad(x, y, size, trunk, leaf) {
  return path(`M${n(x - size * 0.13)} ${n(y)}Q${n(x - size * 0.17)} ${n(y - size * 0.3)} ${n(x - size * 0.09)} ${n(y - size * 0.55)}L${n(x + size * 0.09)} ${n(y - size * 0.55)}Q${n(x + size * 0.17)} ${n(y - size * 0.3)} ${n(x + size * 0.13)} ${n(y)}Z`, trunk)
    + times(9, (i) => {
      const a = -Math.PI * (0.04 + (i / 8) * 0.92);
      const [tx, ty] = [x + Math.cos(a) * size * 0.78, y - size * 0.55 + Math.sin(a) * size * 0.42 + Math.abs(Math.cos(a)) * size * 0.16];
      return stroke(`M${n(x)} ${n(y - size * 0.54)}Q${n(x + Math.cos(a) * size * 0.4)} ${n(y - size * 0.62 + Math.sin(a) * size * 0.5)} ${n(tx)} ${n(ty)}`, leaf, size * 0.075);
    });
}

/** Leafy tree with a rounded crown. Used only once flowering trees existed. */
export function leafyTree(random, x, y, size, trunk, dark, light, bloom = null) {
  const crown = Array.from({ length: 9 }, () => [x + random.range(-0.36, 0.36) * size, y - size * random.range(0.62, 1.02), size * random.range(0.14, 0.24)]);
  return path(`M${n(x - size * 0.045)} ${n(y)}Q${n(x - size * 0.02)} ${n(y - size * 0.4)} ${n(x - size * 0.16)} ${n(y - size * 0.7)}L${n(x)} ${n(y - size * 0.54)}L${n(x + size * 0.17)} ${n(y - size * 0.72)}Q${n(x + size * 0.03)} ${n(y - size * 0.4)} ${n(x + size * 0.05)} ${n(y)}Z`, trunk)
    + crown.map(([cx, cy, r]) => circle(cx, cy, r, dark)).join('')
    + crown.map(([cx, cy, r]) => circle(cx - r * 0.2, cy - r * 0.26, r * 0.7, light, 'opacity="0.75"')).join('')
    + (bloom ? times(16, () => { const [cx, cy, r] = random.pick(crown); return circle(cx + random.range(-r, r) * 0.8, cy + random.range(-r, r) * 0.8, size * 0.02, bloom); }) : '');
}

export function flower(x, y, size, petal, heart, stem = '#3f7a3a') {
  return stroke(`M${n(x)} ${n(y)}q${n(size * 0.3)} ${n(-size)} 0 ${n(-size * 2)}`, stem, size * 0.18)
    + times(6, (i) => { const a = (i / 6) * Math.PI * 2; return oval(x + Math.cos(a) * size * 0.42, y - size * 2 + Math.sin(a) * size * 0.42, size * 0.34, size * 0.34, petal); })
    + circle(x, y - size * 2, size * 0.27, heart);
}

/** Layered mound built by mats of microbes. */
export function stromatolite(x, y, size, light, dark) {
  return path(`M${n(x - size)} ${n(y)}C${n(x - size * 1.12)} ${n(y - size * 0.95)} ${n(x - size * 0.5)} ${n(y - size * 1.2)} ${n(x)} ${n(y - size * 1.18)}C${n(x + size * 0.55)} ${n(y - size * 1.2)} ${n(x + size * 1.1)} ${n(y - size * 0.9)} ${n(x + size)} ${n(y)}Z`, dark)
    + times(4, (i) => { const r = 1 - i * 0.19; return stroke(`M${n(x - size * r)} ${n(y - size * 0.12)}C${n(x - size * 1.05 * r)} ${n(y - size * 1.0 * r)} ${n(x + size * 1.05 * r)} ${n(y - size * 1.0 * r)} ${n(x + size * r)} ${n(y - size * 0.12)}`, light, Math.max(1, size * 0.07), 'opacity="0.65"'); })
    + oval(x - size * 0.2, y - size * 1.05, size * 0.46, size * 0.12, light, 'opacity="0.7"');
}

export const rock = (random, x, y, size, fill, shade) => {
  const points = Array.from({ length: 7 }, (_, i) => { const a = Math.PI + (i / 6) * Math.PI; return [x + Math.cos(a) * size * random.range(0.85, 1.15), y + Math.sin(a) * size * random.range(0.5, 0.78), 1]; });
  return path(`M${points.map(([px, py]) => `${n(px)} ${n(py)}`).join('L')}Z`, fill) + path(`M${n(x)} ${n(y - size * 0.55)}L${n(points[5][0])} ${n(points[5][1])}L${n(points[6][0])} ${n(points[6][1])}L${n(x + size * 0.1)} ${n(y)}Z`, shade);
};

/** Slanting beams of light, for scenes under water. */
export const sunbeams = (color, opacity = 0.16) => group(`fill="${color}" opacity="${opacity}"`, times(6, (i) => { const x = 40 + i * 142; return `<path d="M${x} -10L${x + 46} -10L${x - 40 + i * 6} 460L${x - 150 + i * 6} 460Z"/>`; }));

export const bubbles = (random, count, { x = 0, y = 0, width = W, height = H, color = '#dff6ff' } = {}) => group(`fill="none" stroke="${color}" opacity="0.7"`, times(count, () => `<circle cx="${n(x + random.next() * width)}" cy="${n(y + random.next() * height)}" r="${n(random.range(1, 4.4))}"/>`));
