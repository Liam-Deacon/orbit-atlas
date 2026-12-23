// The 2D view for devices without WebGL 2. It has the same methods as
// SpaceEngine, so every button, page and story works the same way.

import { el, orb } from './dom.js';
import { SOLAR_BODIES } from '../data/bodies.js';
import { getEntry } from '../data/catalog.js';
import { getStory } from '../data/stories.js';
import { getTimelapse } from '../data/timelapse.js';
import { TAU, lapProgress } from '../lib/orbits.js';
import { drawScene } from './timelapse-picture.js';

const PLANETS = SOLAR_BODIES.filter((body) => !body.parent && !body.minor);
const SVG = 'http://www.w3.org/2000/svg';

function svg(tag, attributes) {
  const node = document.createElementNS(SVG, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

export class FlatView {
  constructor({ root, onTick, onSelect, calm = false }) {
    this.flat = true;
    this.route = null;
    this.moment = null;
    this.root = root;
    this.onTick = onTick;
    this.onSelect = onSelect;
    this.calm = calm;
    this.days = 0;
    this.speed = 2;
    this.paused = false;
    this.scale = 1;
    this.moonShown = true;
    this.handle = 0;
    this.last = 0;
    this.picture = el('div', { class: 'flat__picture' });
    root.replaceChildren(this.picture);
    root.hidden = false;
    this.map = this.createMap();
    this.tick = (now) => this.frame(now);
    this.onVisibility = () => { if (this.wanted) (document.hidden ? this.halt() : this.resume()); };
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  createMap() {
    const map = svg('svg', { viewBox: '-105 -105 210 210', class: 'flat__map', role: 'img', 'aria-label': 'Map of the planets going around the Sun, not to scale' });
    map.append(svg('circle', { r: 7, fill: '#ffb648' }));
    this.dots = PLANETS.map((body, i) => {
      const distance = 17 + i * 11.6;
      const isEarth = body.id === 'earth';
      map.append(svg('circle', { r: distance, fill: 'none', stroke: isEarth ? '#5cc8ff' : '#33507e', 'stroke-width': isEarth ? 0.9 : 0.4 }));
      const dot = svg('circle', { r: isEarth ? 4 : 1.6 + Math.min(3.4, body.radius * 0.75), fill: getEntry(body.id).swatch[1] });
      dot.style.cursor = 'pointer';
      dot.addEventListener('click', () => this.onSelect(body.id));
      map.append(dot);
      return { body, dot, distance };
    });
    this.moon = svg('circle', { r: 1.3, fill: '#e8e4dc' });
    map.append(this.moon);
    return map;
  }

  /** Time-lapses: one drawing per stage, swapped when the stage on show changes. */
  setMoment({ stage, segment }) {
    const changed = this.moment?.stage !== stage || this.moment.active !== segment.active;
    this.moment = { stage, active: segment.active };
    if (changed && this.route?.view === 'timelapse' && this.route.stage === stage) this.goTo(this.route);
  }

  goTo(route) {
    this.route = route;
    this.scale = 1;
    let picture;
    if (route.view === 'timelapse') {
      picture = drawScene(getTimelapse(route.id).stages[this.moment?.active ?? 0].scenes[0], 'flat');
    } else if (route.view === 'story') {
      const step = getStory(route.id).steps[route.step];
      picture = orb({ swatch: step.swatch, shape: route.stage === 'sunStory' ? 'star' : 'sphere' }, 'orb--huge');
      this.scale = step.scale;
    } else if (route.view === 'place') {
      picture = orb(getEntry(route.id), 'orb--huge');
    } else if (route.stage === 'deep') {
      picture = orb(getEntry('milky-way'), 'orb--huge');
    } else {
      picture = this.map;
    }
    this.base = this.scale;
    this.picture.replaceChildren(picture);
    this.applyScale();
    this.draw();
  }

  applyScale() {
    this.picture.style.transform = `scale(${this.scale})`;
  }

  start() {
    this.wanted = true;
    if (!document.hidden) this.resume();
  }

  stop() {
    this.wanted = false;
    this.halt();
  }

  resume() {
    if (this.handle) return;
    this.last = 0;
    this.handle = requestAnimationFrame(this.tick);
  }

  halt() {
    cancelAnimationFrame(this.handle);
    this.handle = 0;
  }

  frame(now) {
    const dt = this.last ? Math.min(0.1, (now - this.last) / 1000) : 0;
    this.last = now;
    if (!this.paused) {
      this.days += dt * this.speed;
      if (this.map.isConnected) this.draw();
    }
    this.onTick?.(this.days);
    this.handle = requestAnimationFrame(this.tick);
  }

  draw() {
    for (const { body, dot, distance } of this.dots) {
      const angle = lapProgress(body, this.days) * TAU;
      const x = Math.cos(angle) * distance;
      const y = -Math.sin(angle) * distance;
      dot.setAttribute('cx', x);
      dot.setAttribute('cy', y);
      if (body.id === 'earth') {
        const moon = lapProgress(SOLAR_BODIES.find((item) => item.id === 'moon'), this.days) * TAU;
        this.moon.setAttribute('cx', x + Math.cos(moon) * 6.4);
        this.moon.setAttribute('cy', y - Math.sin(moon) * 6.4);
      }
    }
    this.moon.style.display = this.moonShown ? '' : 'none';
  }

  zoom(factor) {
    this.scale = Math.min(this.base * 2.2, Math.max(this.base * 0.5, this.scale / factor));
    this.applyScale();
  }

  resetView() {
    this.scale = this.base;
    this.applyScale();
  }

  nudge() {}
  setPaused(paused) { this.paused = paused; }
  setSpeed(daysPerSecond) { this.speed = daysPerSecond; }
  setCalm(calm) { this.calm = calm; }
  setMoon(shown) {
    this.moonShown = shown;
    this.draw();
  }
  setInsets({ top = 0, right = 0, bottom = 0, left = 0 }) {
    this.root.style.padding = `${top}px ${right}px ${bottom}px ${left}px`;
  }

  dispose() {
    this.stop();
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.root.replaceChildren();
    this.root.hidden = true;
  }
}
