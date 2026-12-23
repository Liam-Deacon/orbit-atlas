// Name tags that float over the 3D view. They are a tap shortcut only: the same
// destinations are always available as ordinary buttons, so this layer is hidden
// from assistive technology.

import * as THREE from 'three';

export class LabelLayer {
  constructor(root, { onPick, nameOf }) {
    this.root = root;
    this.onPick = onPick;
    this.nameOf = nameOf;
    this.items = [];
    this.spots = [];
    this.point = new THREE.Vector3();
  }

  setStage(stage) {
    this.root.replaceChildren();
    this.items = [];
    this.spots = [];
    for (const body of stage.bodies.values()) {
      if (body.labels === 'never') continue;
      const node = document.createElement('button');
      node.type = 'button';
      node.tabIndex = -1;
      node.className = 'tag';
      node.textContent = this.nameOf(body.id);
      node.addEventListener('click', () => this.onPick(body.id));
      this.items.push({ node, body, note: null });
    }
    for (const note of stage.notes) {
      const node = document.createElement('span');
      node.className = 'tag tag--note';
      node.textContent = note.text;
      this.items.push({ node, body: null, note });
    }
    this.root.append(...this.items.map((item) => item.node));
    for (const item of this.items) {
      item.width = item.node.offsetWidth;
      item.shown = false;
    }
  }

  /** True when this label belongs in the current view, before overlap checks. */
  belongs(item, focus, wide) {
    if (item.note) return !item.note.hidden && item.note.near === focus?.id;
    const { body } = item;
    if (body.hidden) return false;
    if (body.id === focus?.id) return true;
    if (body.labels === 'always') return true;
    if (body.labels === 'far') return wide;
    if (body.labels === 'family') return focus?.id === body.parent || (Boolean(focus?.parent) && focus.parent === body.parent);
    return false;
  }

  update({ camera, width, height, focus, wide, top, bottom, right }) {
    const pixels = height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    const candidates = [];
    this.spots = [];
    for (const item of this.items) {
      if (item.body?.visibilityObject) {
        item.body.visibilityObject.visible = item.body.id === focus?.id;
      }
      const inGlare = Boolean(item.body?.inGlare);
      if (inGlare !== Boolean(item.inGlare)) {
        item.inGlare = inGlare;
        item.node.textContent = `${this.nameOf(item.body.id)}${inGlare ? ', in the Sun’s glare' : ''}`;
        item.width = item.node.offsetWidth;
      }
      const belongs = this.belongs(item, focus, wide);
      // A world that has faded into the glare must not catch taps meant for the Sun.
      const canPick = item.body && !item.body.hidden && !inGlare && (!item.body.visibilityObject || item.body.visibilityObject.visible);
      if (!belongs && !canPick) continue;
      const source = item.body ?? item.note;
      const position = item.body?.labelPosition ?? source.position;
      const depth = camera.position.distanceTo(position);
      this.point.copy(position).project(camera);
      if (this.point.z > 1 || this.point.z < -1) continue;
      const x = (this.point.x * 0.5 + 0.5) * width;
      const y = (-this.point.y * 0.5 + 0.5) * height;
      const r = item.body && !item.body.labelPosition ? (item.body.radius / depth) * pixels : 0;
      if (canPick) this.spots.push({ id: item.body.id, x, y, r, depth });
      if (!belongs) continue;
      const rank = item.note ? 1 : item.body.id === focus?.id ? 0 : item.body.labels === 'always' ? 2 : 3;
      candidates.push({ item, x, y, r, depth, rank });
    }

    candidates.sort((a, b) => a.rank - b.rank || a.depth - b.depth);
    const taken = [];
    const visible = new Set();
    for (const c of candidates) {
      const { item } = c;
      if (item.note?.changed) {
        item.node.textContent = item.note.text;
        item.width = item.node.offsetWidth;
        item.note.changed = false;
      }
      const hiddenBehind = this.spots.some((s) => s.r > 14 && s.depth < c.depth - 0.01 && Math.hypot(s.x - c.x, s.y - c.y) < s.r * 0.95);
      if (hiddenBehind) continue;
      const half = item.width / 2;
      const labelY = c.y + Math.min(c.r, height) + 8;
      const box = [c.x - half - 4, labelY - 2, c.x + half + 4, labelY + 32];
      if (box[0] < 4 || box[2] > width - right - 4 || box[1] < top || box[3] > height - bottom) continue;
      if (taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) continue;
      taken.push(box);
      visible.add(item);
      item.node.style.transform = `translate3d(${(c.x - half).toFixed(1)}px, ${labelY.toFixed(1)}px, 0)`;
    }
    for (const item of this.items) {
      const show = visible.has(item);
      if (show === item.shown) continue;
      item.shown = show;
      item.node.classList.toggle('is-shown', show);
    }
  }

  /** Finds the destination under a tap, with a generous margin for small fingers. */
  pick(x, y) {
    let best = null;
    for (const spot of this.spots) {
      const distance = Math.hypot(spot.x - x, spot.y - y);
      if (distance > Math.max(spot.r, 26)) continue;
      const inside = distance <= spot.r;
      const score = (inside ? 0 : 1e6) + (inside ? spot.depth : distance);
      if (!best || score < best.score) best = { id: spot.id, score };
    }
    return best?.id ?? null;
  }
}
