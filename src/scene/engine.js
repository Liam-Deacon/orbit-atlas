// The 3D view: renderer, camera flights, following and the one animation loop.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RAD, clamp, headingAngle, viewOffset, wrapAngle } from '../lib/orbits.js';
import { createPoints, createRandom, createSprites, disposeTree } from './factory.js';
import { OUTPUT } from './glsl.js';
import { LabelLayer } from './labels.js';
import { SurfaceBaker, solidTexture } from './surfaces.js';
import { createSolarStage } from './solar-stage.js';
import { createDeepStage } from './deep-stage.js';
import { createMoonStory, createSunStory } from './story-stages.js';
import { TIMELAPSE_BUILDERS } from './timelapse/index.js';

const UP = new THREE.Vector3(0, 1, 0);
const BUILDERS = { solar: createSolarStage, deep: createDeepStage, sunStory: createSunStory, moonStory: createMoonStory, ...TIMELAPSE_BUILDERS };

// Shots framed relative to the Sun, so the light always falls the same way.
export const SHOTS = {
  hero: {
    wide: { azimuth: 115, elevation: 13, distance: 13, shift: -0.11 },
    tall: { azimuth: 100, elevation: 17, distance: 16, shift: 0 },
  },
  ride: {
    wide: { azimuth: 128, elevation: 20, distance: 16, shift: -0.07 },
    tall: { azimuth: 164, elevation: 33, distance: 20, shift: 0 },
  },
};

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export class SpaceEngine {
  /** onFrame(state) runs after each drawn frame. onTap(x, y) may return true to claim a tap. */
  constructor({ canvas, labelRoot, nameOf, onSelect, onTick, onLost, onFrame, onTap, calm = false }) {
    this.canvas = canvas;
    this.onSelect = onSelect;
    this.onTick = onTick;
    this.onFrame = onFrame;
    this.onTap = onTap;
    this.calm = calm;
    this.low = window.matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency ?? 8) <= 4;

    // Throws when WebGL 2 is missing. The caller then shows the 2D view instead.
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.setClearColor('#03060f', 1);
    this.maxRatio = Math.min(window.devicePixelRatio || 1, this.low ? 1.75 : 2);
    this.ratio = this.maxRatio;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(46, 1, 0.08, 7000);
    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, {
      enablePan: false, enableDamping: true, dampingFactor: 0.07, rotateSpeed: 0.65, zoomSpeed: 0.8, minPolarAngle: 0.12, maxPolarAngle: Math.PI - 0.12,
    });

    this.shared = { time: { value: 0 }, pointScale: { value: 900 }, pixelRatio: { value: 1 } };
    this.baker = new SurfaceBaker(this.renderer, { maxSize: this.renderer.capabilities.maxTextureSize >= 4096 ? 2048 : 1024 });
    this.ctx = { shared: this.shared, sprites: createSprites(), baker: this.baker, low: this.low };
    this.labels = new LabelLayer(labelRoot, { onPick: onSelect, nameOf });

    this.stages = {};
    this.stage = null;
    this.stageName = null;
    this.route = null;
    this.focus = null;
    this.heading = null;
    this.flight = null;
    this.lookingAt = null;
    this.zoomGoal = null;
    this.warpTimer = 0;
    this.moment = null;
    this.framed = 0;

    this.days = 0;
    this.speed = 2;
    this.paused = false;
    this.running = false;
    this.last = 0;
    this.frames = 0;
    this.sampleTime = 0;
    this.sampleCount = 0;
    this.insets = { top: 0, right: 0, bottom: 0, left: 0 };
    this.shift = new THREE.Vector2();
    this.shotShift = 0;
    this.offset = new THREE.Vector3();
    this.size = { width: 1, height: 1 };

    this.scene.add(this.createSky());
    this.abort = new AbortController();
    this.bindInput(onLost);
    this.resizer = new ResizeObserver(() => this.resize());
    this.resizer.observe(canvas.parentElement);
    this.resize();
    this.tick = (now) => this.frame(now);
  }

  // ---- Setup -------------------------------------------------------------

  createSky() {
    const group = new THREE.Group();
    const material = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthTest: false,
      depthWrite: false,
      uniforms: { map: { value: solidTexture('#03060f') } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform sampler2D map; varying vec2 vUv; void main() { gl_FragColor = vec4(pow(texture2D(map, vUv).rgb, vec3(2.2)), 1.0);\n${OUTPUT}\n}`,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(5000, 48, 32), material);
    dome.renderOrder = -10;
    dome.frustumCulled = false;
    this.baker.request({ kind: 'sky', size: 2048 }, (texture) => { material.uniforms.map.value = texture; }, 6);

    const random = createRandom(88);
    const pole = new THREE.Vector3(0.35, 0.8, 0.48).normalize();
    const spot = new THREE.Vector3();
    const colors = ['#ffffff', '#cfe0ff', '#a9c6ff', '#ffe9cf', '#ffd0a6'];
    const stars = createPoints(this.ctx, this.low ? 3200 : 6000, () => {
      do {
        spot.set(random.range(-1, 1), random.range(-1, 1), random.range(-1, 1));
      } while (spot.lengthSq() > 1 || spot.lengthSq() < 0.01);
      spot.normalize();
      // Pull a share of the stars toward the band of the galaxy.
      if (random.next() < 0.5) spot.addScaledVector(pole, -spot.dot(pole) * random.range(0.55, 1)).normalize();
      const size = 1.5 + 3.6 * random.next() ** 9 + random.next() * 0.8;
      return [spot.x * 4000, spot.y * 4000, spot.z * 4000, size, colors[Math.floor(random.next() * colors.length)]];
    }, { fixedSize: true, maxSize: 7, opacity: 0.95 });
    stars.renderOrder = -9;
    group.add(dome, stars);
    this.sky = group;
    return group;
  }

  bindInput(onLost) {
    const { signal } = this.abort;
    const { canvas } = this;
    let tap = null;
    const active = new Set();
    const local = (event) => {
      const box = canvas.getBoundingClientRect();
      return [event.clientX - box.left, event.clientY - box.top];
    };
    canvas.addEventListener('pointerdown', (event) => {
      active.add(event.pointerId);
      tap = active.size === 1 && event.button === 0 ? { x: event.clientX, y: event.clientY, at: event.timeStamp } : null;
    }, { signal });
    canvas.addEventListener('pointerup', (event) => {
      active.delete(event.pointerId);
      if (tap && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) < 10 && event.timeStamp - tap.at < 500) {
        const id = this.onTap?.(...local(event)) ? null : this.labels.pick(...local(event));
        if (id) this.onSelect(id);
      }
      tap = null;
    }, { signal });
    canvas.addEventListener('pointercancel', (event) => {
      active.delete(event.pointerId);
      tap = null;
    }, { signal });
    canvas.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'mouse' && !event.buttons) canvas.style.cursor = this.labels.pick(...local(event)) ? 'pointer' : '';
    }, { signal });
    this.controls.addEventListener('start', () => { this.zoomGoal = null; });
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      this.stop();
      onLost?.();
    }, { signal });
    document.addEventListener('visibilitychange', () => {
      if (!this.wanted) return;
      if (document.hidden) this.halt();
      else this.resume();
    }, { signal });
  }

  /** Paints the surfaces needed for the first view, reporting progress from 0 to 1. */
  async prepare(onProgress) {
    this.build('solar');
    const needed = this.baker.queue.filter((job) => job.priority >= 4).length;
    for (let done = 0; done < needed; done += 1) {
      this.baker.step();
      onProgress?.((done + 1) / needed);
      await new Promise((resolve) => { setTimeout(resolve); });
    }
  }

  build(name) {
    if (!this.stages[name]) {
      const stage = BUILDERS[name](this.ctx);
      stage.group.visible = false;
      this.scene.add(stage.group);
      this.stages[name] = stage;
    }
    return this.stages[name];
  }

  resize() {
    const { clientWidth: width, clientHeight: height } = this.canvas.parentElement;
    if (!width || !height) return;
    this.size = { width, height };
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(width, height, false);
    this.camera.fov = width < height ? 58 : 46;
    this.shared.pixelRatio.value = this.ratio;
    this.shared.pointScale.value = (height * this.ratio) / (2 * Math.tan((this.camera.fov * RAD) / 2));
    this.applyShift(1);
  }

  // ---- One loop, started at most once -------------------------------------

  start() {
    this.wanted = true;
    if (!document.hidden) this.resume();
  }

  stop() {
    this.wanted = false;
    this.halt();
  }

  resume() {
    if (this.running) return;
    this.running = true;
    this.last = 0;
    this.renderer.setAnimationLoop(this.tick);
  }

  halt() {
    if (!this.running) return;
    this.running = false;
    this.renderer.setAnimationLoop(null);
  }

  frame(now) {
    const elapsed = this.last ? (now - this.last) / 1000 : 0;
    const dt = clamp(elapsed, 0, 0.1);
    this.last = now;
    this.frames += 1;
    if (!this.paused) {
      this.days += dt * this.speed;
      this.shared.time.value += dt;
    }
    const { stage, camera } = this;
    if (!stage) return;

    this.updateStage(dt);
    this.follow(dt);
    this.sky.position.copy(camera.position);
    this.applyShift(this.calm ? 1 : 1 - Math.exp(-4.5 * dt));
    if (this.baker.queue.length && this.frames % (this.flight ? 10 : 2) === 0) this.baker.step();

    this.renderer.render(this.scene, camera);
    this.labels.update({
      camera,
      ...this.size,
      focus: this.focus,
      wide: this.stageName === 'solar' && camera.position.length() > 125,
      top: this.insets.top,
      bottom: this.insets.bottom,
      right: this.insets.right,
    });
    this.onFrame?.({ camera, ...this.size, insets: this.insets, bodies: stage.bodies, flying: Boolean(this.flight), dt });
    this.onTick?.(this.days);
    this.watchSpeed(elapsed);
  }

  updateStage(dt) {
    this.stage.update({
      dt,
      days: this.days,
      time: this.shared.time.value,
      camera: this.camera,
      cameraDistance: this.camera.position.length(),
      focusId: this.focus?.id ?? null,
      rate: this.paused ? 0 : this.speed,
    });
  }

  /** Lowers resolution a little if the device cannot keep up. */
  watchSpeed(elapsed) {
    if (elapsed <= 0 || elapsed > 0.25 || this.flight || this.baker.queue.length) return;
    this.sampleTime += elapsed;
    this.sampleCount += 1;
    if (this.sampleCount < 90) return;
    const average = this.sampleTime / this.sampleCount;
    this.sampleTime = 0;
    this.sampleCount = 0;
    if (average > 0.03 && this.ratio > 0.8) {
      this.ratio = Math.max(0.75, this.ratio * 0.8);
      this.resize();
    }
  }

  // ---- Camera ---------------------------------------------------------------

  /** Moves the picture sideways or up so panels never cover the destination. */
  applyShift(amount) {
    const { width, height } = this.size;
    const x = (this.insets.right - this.insets.left) / 2 + this.shotShift * width;
    const y = (this.insets.bottom - this.insets.top) / 2;
    this.shift.x += (x - this.shift.x) * amount;
    this.shift.y += (y - this.shift.y) * amount;
    this.camera.setViewOffset(width, height, this.shift.x, this.shift.y, width, height);
  }

  viewFor(route) {
    const aspect = this.size.width / this.size.height;
    const shot = SHOTS[route.view];
    if (shot) return { body: this.stage.bodies.get('earth'), framed: true, ...(aspect < 1 ? shot.tall : shot.wide) };
    const body = route.view === 'overview' ? this.stage.overview : this.stage.bodies.get(route.id) ?? this.stage.overview;
    const fit = aspect < 1 ? clamp(0.62 / aspect, 1, 1.5) * (body.portraitFit ?? 1) : 1;
    return { body, azimuth: body.azimuth, elevation: body.elevation, distance: Math.min(body.focusDistance * fit, this.stage.maxDistance), shift: 0 };
  }

  offsetFor({ body, azimuth, elevation, distance, framed }) {
    const out = new THREE.Vector3();
    if (!body.light) {
      const flat = Math.cos(elevation * RAD) * distance;
      return out.set(Math.cos(azimuth * RAD) * flat, Math.sin(elevation * RAD) * distance, -Math.sin(azimuth * RAD) * flat);
    }
    if (body.frame && !framed) {
      // Moons: stand on the outer side, so the parent planet fills the background.
      const away = new THREE.Vector3().subVectors(body.position, body.frame.position).normalize();
      const sunward = new THREE.Vector3().subVectors(body.light, body.position).normalize();
      out.addScaledVector(away, 0.6).addScaledVector(sunward, 0.72);
      out.y += 0.26;
      return out.setLength(distance);
    }
    return out.copy(viewOffset(body.position, body.light, azimuth, elevation, distance));
  }

  /** route: { stage, view: 'hero' | 'ride' | 'overview' | 'place' | 'story', id?, step? } */
  goTo(route, { instant = false, intro = false } = {}) {
    clearTimeout(this.warpTimer);
    if (route.stage === this.stageName) {
      this.canvas.classList.remove('is-warping');
      this.focusOn(route, { instant });
    } else if (!this.stage || instant || this.calm) {
      this.canvas.classList.remove('is-warping');
      this.enterStage(route, { instant, intro });
    } else {
      this.canvas.classList.add('is-warping');
      this.warpTimer = setTimeout(() => {
        this.enterStage(route);
        this.canvas.classList.remove('is-warping');
      }, 340);
    }
  }

  enterStage(route, { instant = false, intro = false } = {}) {
    if (this.stage) this.stage.group.visible = false;
    this.stage = this.build(route.stage);
    this.stageName = route.stage;
    this.stage.group.visible = true;
    this.focus = null;
    this.flight = null;
    this.labels.setStage(this.stage);
    if (this.moment?.stage === route.stage) this.stage.setMoment({ ...this.moment, instant: true });
    this.updateStage(0);
    this.focusOn(route, { instant, intro, arriving: true });
  }

  focusOn(route, { instant = false, intro = false, arriving = false } = {}) {
    const jump = instant || this.calm;
    if (route.step !== undefined) this.stage.setStep(route.step, jump || arriving);
    const view = this.viewFor(route);
    const { body } = view;
    let offset = this.offsetFor(view);
    // Between story steps, keep whatever angle the visitor has chosen.
    if (route.view === 'story' && !arriving && this.focus === body && !this.flight) {
      offset = this.camera.position.clone().sub(this.controls.target).setLength(view.distance);
    }

    this.route = route;
    this.focus = body;
    this.heading = null;
    this.zoomGoal = null;
    this.framed = body.focusDistance;
    this.shotShift = view.shift;
    // Regions and stories contain things that move or grow, so stay well outside.
    if (route.view === 'story') this.controls.minDistance = view.distance * 0.25;
    else this.controls.minDistance = body.reach ? body.reach * 0.3 : Math.max(body.radius * 1.4, body.radius + 0.3);
    this.controls.maxDistance = this.stage.maxDistance;

    if (jump) {
      this.flight = null;
      this.lookingAt = null;
      this.controls.enabled = true;
      this.controls.target.copy(body.position);
      this.camera.position.copy(body.position).add(offset);
      this.camera.lookAt(this.controls.target);
      return;
    }
    if (arriving) {
      const start = offset.clone().multiplyScalar(intro ? 3.6 : 2.4);
      start.y += view.distance * (intro ? 1.1 : 0.5);
      this.camera.position.copy(body.position).add(start);
      this.controls.target.copy(body.position);
    }
    const from = this.camera.position.clone();
    const to = body.position.clone().add(offset);
    const travel = from.distanceTo(to);
    this.controls.enabled = false;
    this.flight = {
      t: 0,
      seconds: intro ? 4 : clamp(1.3 + Math.log1p(travel / 12) * 0.5, 1.4, 3.2),
      from,
      fromTarget: (this.lookingAt ?? this.controls.target).clone(),
      offset,
      lift: this.liftFor(from, to, travel, arriving),
    };
    if (arriving) this.flight.fromTarget.copy(body.position);
  }

  /** Extra height for a flight, so the path never dives through the Sun. */
  liftFor(from, to, travel, arriving) {
    if (arriving) return 0;
    const dx = to.x - from.x;
    const dz = to.z - from.z;
    const lengthSq = dx * dx + dz * dz;
    const t = lengthSq ? clamp(-(from.x * dx + from.z * dz) / lengthSq, 0, 1) : 0;
    const miss = Math.hypot(from.x + dx * t, from.z + dz * t);
    const gentle = Math.min(travel * 0.1, 18);
    return this.stageName === 'solar' && miss < 11 ? Math.max(gentle, 16) : gentle;
  }

  /** Keeps the camera with its moving destination, turning as it rounds its star. */
  follow(dt) {
    const { focus: body, controls, camera, offset } = this;
    if (body.dolly) this.dolly(body);
    let turn = 0;
    if (body.light) {
      const lead = body.frame ?? body;
      const heading = headingAngle({ x: lead.position.x - body.light.x, z: lead.position.z - body.light.z });
      turn = this.heading === null ? 0 : wrapAngle(heading - this.heading);
      this.heading = heading;
    }

    if (this.flight) {
      const f = this.flight;
      f.offset.applyAxisAngle(UP, turn);
      f.t = Math.min(1, f.t + dt / f.seconds);
      const k = ease(f.t);
      this.lookingAt ??= new THREE.Vector3();
      this.lookingAt.lerpVectors(f.fromTarget, body.position, ease(Math.min(1, f.t * 1.3)));
      camera.position.copy(body.position).add(f.offset);
      camera.position.lerpVectors(f.from, camera.position, k);
      camera.position.y += Math.sin(Math.PI * k) * f.lift;
      camera.lookAt(this.lookingAt);
      if (f.t >= 1) {
        this.flight = null;
        this.lookingAt = null;
        controls.target.copy(body.position);
        controls.enabled = true;
      }
      return;
    }

    offset.subVectors(camera.position, controls.target).applyAxisAngle(UP, turn);
    if (this.zoomGoal) {
      const length = offset.length();
      const next = this.calm ? this.zoomGoal : THREE.MathUtils.damp(length, this.zoomGoal, 8, dt);
      offset.setLength(next);
      if (Math.abs(next - this.zoomGoal) < this.zoomGoal * 0.003) this.zoomGoal = null;
    }
    controls.target.copy(body.position);
    camera.position.copy(body.position).add(offset);
    controls.update(dt);
  }

  /** Time-lapse scenes grow and shrink. Moving in or out by the same ratio keeps the visitor's own zoom and angle. */
  dolly(body) {
    const ratio = body.focusDistance / this.framed;
    this.framed = body.focusDistance;
    if (ratio === 1) return;
    this.controls.minDistance *= ratio;
    if (this.flight) {
      this.flight.offset.multiplyScalar(ratio);
      return;
    }
    if (this.zoomGoal) this.zoomGoal *= ratio;
    this.camera.position.sub(this.controls.target).multiplyScalar(ratio).add(this.controls.target);
  }

  /** moment: { stage, segment, choices, instant }. Kept, so a stage still being built starts in the right place. */
  setMoment(moment) {
    this.moment = moment;
    if (this.stageName === moment.stage) this.stage.setMoment(moment);
  }

  // ---- Controls used by buttons and keys ------------------------------------

  zoom(factor) {
    if (this.flight || !this.focus) return;
    const current = this.zoomGoal ?? this.camera.position.distanceTo(this.controls.target);
    this.zoomGoal = clamp(current * factor, this.controls.minDistance, this.controls.maxDistance);
  }

  nudge(turnDeg, tiltDeg) {
    if (this.flight || !this.focus) return;
    const offset = this.camera.position.clone().sub(this.controls.target);
    const s = new THREE.Spherical().setFromVector3(offset);
    s.theta += turnDeg * RAD;
    s.phi = clamp(s.phi + tiltDeg * RAD, this.controls.minPolarAngle, this.controls.maxPolarAngle);
    this.camera.position.copy(this.controls.target).add(offset.setFromSpherical(s));
  }

  resetView() {
    if (this.route && this.stage) this.focusOn(this.route);
  }

  setPaused(paused) { this.paused = paused; }
  setSpeed(daysPerSecond) { this.speed = daysPerSecond; }
  setCalm(calm) { this.calm = calm; }
  setInsets(insets) { this.insets = { ...this.insets, ...insets }; }
  setMoon(shown) { this.stages.solar?.setMoon(shown); }

  dispose() {
    this.stop();
    clearTimeout(this.warpTimer);
    this.abort.abort();
    this.resizer.disconnect();
    this.controls.dispose();
    disposeTree(this.scene);
    for (const texture of Object.values(this.ctx.sprites)) texture.dispose();
    this.baker.dispose();
    this.renderer.dispose();
  }
}
