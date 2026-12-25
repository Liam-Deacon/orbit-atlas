// Reads and paints the simple SVG that src/art/ makes, so tests can look at a picture.
//
// readSvg() is strict: tags must balance, attributes must be quoted and appear once.
// paint() covers only what those drawings use. Words become plain bars, because there is
// no font here. It is good enough to compare frames, and is not a browser.

import { crc32, deflateSync } from 'node:zlib';

const ENTITIES = /&(?:amp|lt|gt|quot);/g;

export function readSvg(source) {
  const root = { name: '#root', attrs: {}, children: [], text: '' };
  const stack = [root];
  let at = 0;
  for (const match of source.matchAll(/<(\/?)([a-zA-Z]+)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>/g)) {
    const [whole, closing, name, list, single] = match;
    const words = source.slice(at, match.index);
    if (/[<>]/.test(words)) throw new Error(`Broken tag near: ${words.slice(0, 120)}`);
    if (words.replace(ENTITIES, '').includes('&')) throw new Error(`Bad entity near: ${words.slice(0, 80)}`);
    stack.at(-1).text += words;
    at = match.index + whole.length;
    if (closing) {
      const open = stack.pop();
      if (open.name !== name) throw new Error(`</${name}> closes <${open.name}>`);
      continue;
    }
    const attrs = {};
    for (const [, key, value] of list.matchAll(/([\w:-]+)="([^"]*)"/g)) {
      if (key in attrs) throw new Error(`${name} has two ${key}`);
      attrs[key] = value;
    }
    const node = { name, attrs, children: [], text: '' };
    stack.at(-1).children.push(node);
    if (!single) stack.push(node);
  }
  if (stack.length !== 1) throw new Error(`<${stack.at(-1).name}> is never closed`);
  if (source.slice(at).trim()) throw new Error('Text after the end');
  return root.children[0];
}

export const walk = (node, visit, parents = []) => { visit(node, parents); node.children.forEach((child) => walk(child, visit, [...parents, node])); };

// ---- Shapes to lines -------------------------------------------------------------

const multiply = ([a, b, c, d, e, f], [g, h, i, j, k, l]) => [a * g + c * h, b * g + d * h, a * i + c * j, b * i + d * j, a * k + c * l + e, b * k + d * l + f];
const apply = ([a, b, c, d, e, f], [x, y]) => [a * x + c * y + e, b * x + d * y + f];
const numbers = (text) => (text.match(/-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? []).map(Number);

function matrixOf(text = '') {
  let matrix = [1, 0, 0, 1, 0, 0];
  for (const [, kind, inside] of text.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const [x, y] = numbers(inside);
    if (kind === 'translate') matrix = multiply(matrix, [1, 0, 0, 1, x, y ?? 0]);
    else if (kind === 'scale') matrix = multiply(matrix, [x, 0, 0, y ?? x, 0, 0]);
    else if (kind === 'rotate') { const r = (x * Math.PI) / 180; matrix = multiply(matrix, [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]); }
    else throw new Error(`Unknown transform ${kind}`);
  }
  return matrix;
}

const TAKES = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, T: 2, Z: 0 };
function linesOf(d) {
  const lines = [];
  let [x, y, sx, sy, qx, qy] = [0, 0, 0, 0, 0, 0];
  const bend = (points) => {
    const order = points.length - 1;
    for (let i = 1; i <= 10; i += 1) {
      const t = i / 10;
      let list = points;
      for (let k = 0; k < order; k += 1) list = list.slice(1).map(([px, py], j) => [list[j][0] + (px - list[j][0]) * t, list[j][1] + (py - list[j][1]) * t]);
      lines.at(-1).push(list[0]);
    }
  };
  for (const [, letter, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const kind = letter.toUpperCase();
    if (!(kind in TAKES)) throw new Error(`Path command ${letter}`);
    if (kind === 'Z') { lines.at(-1).push([sx, sy]); [x, y] = [sx, sy]; continue; }
    const values = numbers(rest);
    if (!values.length || values.length % TAKES[kind]) throw new Error(`${letter} with ${values.length} numbers`);
    for (let i = 0; i < values.length; i += TAKES[kind]) {
      const by = letter === kind ? [0, 0] : [x, y];
      const v = values.slice(i, i + TAKES[kind]);
      const p = (j) => [v[j] + by[0], v[j + 1] + by[1]];
      const from = [x, y];
      let curve = null;
      if (kind === 'H') x = v[0] + by[0];
      else if (kind === 'V') y = v[0] + by[1];
      else [x, y] = p(v.length - 2);
      if (kind === 'M' && i === 0) { lines.push([[x, y]]); [sx, sy] = [x, y]; } else if (kind === 'C') curve = [from, p(0), p(2), [x, y]];
      else if (kind === 'Q') { curve = [from, p(0), [x, y]]; [qx, qy] = p(0); } else if (kind === 'T') { [qx, qy] = [2 * from[0] - qx, 2 * from[1] - qy]; curve = [from, [qx, qy], [x, y]]; }
      if (curve) bend(curve);
      else if (kind !== 'M' || i > 0) lines.at(-1).push([x, y]);
      if (kind !== 'Q' && kind !== 'T') [qx, qy] = [x, y];
    }
  }
  return lines;
}

/** Rough size of some words, wide enough to be safe with the system fonts the page uses. */
export function wordBox({ attrs, text }) {
  const size = Number(attrs['font-size'] ?? 16);
  const words = text.replace(ENTITIES, 'x');
  const width = words.length * size * 0.55;
  const left = Number(attrs.x) - { start: 0, middle: width / 2, end: width }[attrs['text-anchor'] ?? 'start'];
  return { left, right: left + width, top: Number(attrs.y) - size * 0.75, bottom: Number(attrs.y) + size * 0.2 };
}

function shapeOf(node) {
  const v = (key) => Number(node.attrs[key] ?? 0);
  if (node.name === 'path') return linesOf(node.attrs.d);
  if (node.name === 'rect') return [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]].map(([a, b]) => [v('x') + a * v('width'), v('y') + b * v('height')])];
  if (node.name === 'circle' || node.name === 'ellipse') {
    const [rx, ry] = node.name === 'circle' ? [v('r'), v('r')] : [v('rx'), v('ry')];
    return [Array.from({ length: 29 }, (_, i) => [v('cx') + Math.cos((i / 28) * 2 * Math.PI) * rx, v('cy') + Math.sin((i / 28) * 2 * Math.PI) * ry])];
  }
  if (node.name === 'text') { const b = wordBox(node); return [[[b.left, b.top], [b.right, b.top], [b.right, b.bottom], [b.left, b.bottom], [b.left, b.top]]]; }
  return null;
}

// ---- Lines to pixels --------------------------------------------------------------

const color = (hex) => { const h = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join('') : hex.slice(1); if (!/^[0-9a-f]{6}$/i.test(h)) throw new Error(`Colour ${hex}`); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };

/** Paints a parsed picture. Returns { width, height, data }, with three bytes a pixel. */
export function paint(svg, scale = 0.25) {
  const [, , w, h] = numbers(svg.attrs.viewBox);
  const [width, height] = [Math.round(w * scale), Math.round(h * scale)];
  const data = new Float32Array(width * height * 3);
  const ids = {};
  walk(svg, (node) => { if (node.attrs.id) ids[node.attrs.id] = node; });

  const cover = (lines, mask) => {
    const rows = Array.from({ length: height }, () => null);
    for (const list of lines) {
      for (let i = 1; i < list.length; i += 1) {
        const [[x1, y1], [x2, y2]] = [list[i - 1], list[i]];
        const [low, high] = y1 < y2 ? [y1, y2] : [y2, y1];
        for (let y = Math.max(0, Math.ceil(low - 0.5)); y + 0.5 < high && y < height; y += 1) (rows[y] ??= []).push([x1 + ((y + 0.5 - y1) / (y2 - y1)) * (x2 - x1), y1 < y2 ? 1 : -1]);
      }
    }
    rows.forEach((cuts, y) => {
      if (!cuts) return;
      cuts.sort((a, b) => a[0] - b[0]);
      let turn = 0;
      for (let i = 0; i < cuts.length - 1; i += 1) {
        turn += cuts[i][1];
        if (turn) mask.fill(1, y * width + Math.min(width, Math.max(0, Math.ceil(cuts[i][0] - 0.5))), y * width + Math.min(width, Math.max(0, Math.ceil(cuts[i + 1][0] - 0.5))));
      }
    });
  };
  const outline = (lines, thick, mask) => {
    const r = Math.max(thick / 2, 0.5);
    for (const list of lines) {
      for (let i = 1; i < list.length; i += 1) {
        const [[x1, y1], [x2, y2]] = [list[i - 1], list[i]];
        const length = Math.hypot(x2 - x1, y2 - y1) || 1;
        const [nx, ny] = [(-(y2 - y1) / length) * r, ((x2 - x1) / length) * r];
        cover([[[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny]]], mask);
        if (r > 1) cover([Array.from({ length: 9 }, (_, a) => [x2 + Math.cos((a / 8) * 2 * Math.PI) * r, y2 + Math.sin((a / 8) * 2 * Math.PI) * r])], mask);
      }
    }
  };
  const shader = (value, lines, matrix) => {
    const link = /^url\(#(.+)\)$/.exec(value);
    if (!link) { const flat = color(value); return () => [flat, 1]; }
    const node = ids[link[1]];
    if (!node) throw new Error(`${value} does not exist`);
    const xs = lines.flat().map(([x]) => x);
    const ys = lines.flat().map(([, y]) => y);
    const [left, top, wide, high] = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs) || 1, Math.max(...ys) - Math.min(...ys) || 1];
    const [a, b, c, d, e, f] = matrix;
    const det = a * d - b * c;
    const stops = node.children.map(({ attrs }) => [Number(attrs.offset), color(attrs['stop-color']), Number(attrs['stop-opacity'] ?? 1)]);
    const g = Object.fromEntries(Object.entries(node.attrs).map(([key, v]) => [key, Number(v)]));
    return (px, py) => {
      const [x, y] = [(d * (px - e) - c * (py - f)) / det, (a * (py - f) - b * (px - e)) / det];
      const [u, v] = [(x - left) / wide, (y - top) / high];
      const share = node.name === 'linearGradient'
        ? ((u - g.x1) * (g.x2 - g.x1) + (v - g.y1) * (g.y2 - g.y1)) / ((g.x2 - g.x1) ** 2 + (g.y2 - g.y1) ** 2)
        : Math.hypot(u - g.cx, v - g.cy) / g.r;
      const next = stops.findIndex(([offset]) => offset >= share);
      if (next === 0) return [stops[0][1], stops[0][2]];
      if (next < 0) return [stops.at(-1)[1], stops.at(-1)[2]];
      const [[o1, c1, a1], [o2, c2, a2]] = [stops[next - 1], stops[next]];
      const t = (share - o1) / (o2 - o1);
      return [c1.map((value1, i) => value1 + (c2[i] - value1) * t), a1 + (a2 - a1) * t];
    };
  };
  const blend = (mask, shade, opacity, clips) => {
    for (let i = 0; i < mask.length; i += 1) {
      if (!mask[i] || clips.some((clip) => !clip[i])) continue;
      const [rgb, alpha] = shade((i % width) + 0.5, Math.floor(i / width) + 0.5);
      const share = opacity * alpha;
      for (let c = 0; c < 3; c += 1) data[i * 3 + c] += (rgb[c] - data[i * 3 + c]) * share;
    }
  };
  const draw = (node, parent) => {
    if (node.name === 'defs') return;
    const matrix = multiply(parent.matrix, matrixOf(node.attrs.transform));
    const state = { ...parent, matrix, opacity: parent.opacity * Number(node.attrs.opacity ?? 1) };
    for (const key of ['fill', 'stroke', 'stroke-width']) if (key in node.attrs) state[key] = node.attrs[key];
    if (node.attrs['clip-path']) {
      const mask = new Uint8Array(width * height);
      const target = ids[/#(.+)\)/.exec(node.attrs['clip-path'])[1]];
      target.children.forEach((child) => cover(shapeOf(child).map((list) => list.map((point) => apply(matrix, point))), mask));
      state.clips = [...state.clips, mask];
    }
    const shape = shapeOf(node);
    if (shape && state.opacity > 0) {
      const lines = shape.map((list) => list.map((point) => apply(matrix, point)));
      const size = Math.sqrt(Math.abs(matrix[0] * matrix[3] - matrix[1] * matrix[2]));
      const layer = (value, fillIn) => { if (!value || value === 'none') return; const mask = new Uint8Array(width * height); fillIn(mask); blend(mask, shader(value, shape, matrix), state.opacity, state.clips); };
      if (node.name !== 'text') { layer(state.fill, (mask) => cover(lines, mask)); layer(state.stroke, (mask) => outline(lines, Number(state['stroke-width'] ?? 1) * size, mask)); } else layer(state.fill, (mask) => cover(lines, mask));
    }
    node.children.forEach((child) => draw(child, state));
  };
  svg.children.forEach((child) => draw(child, { matrix: [scale, 0, 0, scale, 0, 0], opacity: 1, fill: '#000000', stroke: 'none', 'stroke-width': '1', clips: [] }));
  return { width, height, data };
}

/** Average brightness from 0 to 1, the way eyes weigh the colours. */
export const brightness = ({ data }) => { let sum = 0; for (let i = 0; i < data.length; i += 3) sum += data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722; return sum / (data.length / 3) / 255; };
/** Share of the picture that looks clearly different between two frames. */
export const changed = (a, b, limit = 24) => { let count = 0; for (let i = 0; i < a.data.length; i += 3) if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > limit) count += 1; return count / (a.data.length / 3); };

/** Several frames side by side as one PNG, for looking at. */
export function png(frames, columns = 2) {
  const { width, height } = frames[0];
  const rows = Math.ceil(frames.length / columns);
  const [wide, tall] = [width * columns, height * rows];
  const raw = Buffer.alloc((wide * 3 + 1) * tall);
  frames.forEach(({ data }, index) => {
    const [left, top] = [(index % columns) * width, Math.floor(index / columns) * height];
    for (let y = 0; y < height; y += 1) for (let x = 0; x < width * 3; x += 1) raw[(top + y) * (wide * 3 + 1) + 1 + left * 3 + x] = Math.max(0, Math.min(255, Math.round(data[y * width * 3 + x])));
  });
  const chunk = (name, body) => { const head = Buffer.alloc(8); head.writeUInt32BE(body.length); head.write(name, 4); const end = Buffer.alloc(4); end.writeUInt32BE(crc32(Buffer.concat([Buffer.from(name), body]))); return Buffer.concat([head, body, end]); };
  const size = Buffer.alloc(13);
  size.writeUInt32BE(wide, 0); size.writeUInt32BE(tall, 4); size.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', size), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
