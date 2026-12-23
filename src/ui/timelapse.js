// The time-lapse controls: journey tabs, play button, slider and stage markers.
// It has no loop of its own. The view calls `tick` once for every frame it draws.

import { TIME_LAPSES, getTimelapse } from '../data/timelapse.js';
import { clamp } from '../lib/orbits.js';
import { ageLabel, lastMoment, momentAge, transitionLabel, trueScale } from '../lib/timelapse.js';
import { createPlayer } from '../lib/timelapse-player.js';
import { el, icon } from './dom.js';
import { lapseCard, stageWords } from './timelapse-card.js';

/** Short age for a marker on the timeline: "4.5 bn", "66 mn", "Now". */
export function markerAge(ma) {
  if (ma === null) return '?';
  if (ma === 0) return 'Now';
  if (ma >= 1000) return `${(ma / 1000).toFixed(1)} bn`;
  return ma >= 1 ? `${Math.round(ma)} mn` : `${Math.round(ma * 1e6).toLocaleString('en-US')}`;
}

const setText = (node, text) => { if (node.textContent !== text) node.textContent = text; };

/**
 * host:
 *   mount(node)            puts the controls on the page
 *   stage, panel           page elements: the picture area and the card
 *   view()                 the current 3D or 2D view, or null while loading
 *   isCalm(), level()      settings
 *   isPaused(), setPaused  the scene's own pause switch
 *   open(id, step)         go to a journey
 *   leave(lapse)           go back to the atlas
 *   onStage(step)          the stage on show changed
 *   openArticle, parts     see timelapse-card.js
 */
export function createTimelapse(host) {
  const player = createPlayer();
  const choices = Object.fromEntries(TIME_LAPSES.map((lapse) => [lapse.id,
    Object.fromEntries(lapse.stages.flatMap((stage, i) => (stage.variants ? [[i, stage.variants[0].id]] : [])))]));

  let lapse = null;
  let shown = -1; // Stage index the page is showing.
  let last = 0;
  let pausedBefore = false;
  let dirty = true;
  let drawn = '';

  // ---- Controls, built once ------------------------------------------------------

  const round = (name, label, onclick, className = '') => el('button', { type: 'button', class: `round ${className}`.trim(), 'aria-label': label, onclick }, icon(name));
  const tabs = TIME_LAPSES.map((item) => el('button', { type: 'button', class: 'tab', dataset: { lapse: item.id }, onclick: () => { if (item !== lapse) host.open(item.id, 0); } }, item.short));
  const when = el('b', { class: 'lapse__when' });
  const how = el('span', { class: 'lapse__how' });
  const before = round('back', 'Previous stage', () => step(-1), 'lapse__step');
  const play = round('play', 'Play', toggle, 'lapse__play');
  const after = round('next', 'Next stage', () => step(1), 'lapse__step');
  const pace = el('button', { type: 'button', class: 'lapse__pace', onclick: () => { player.cyclePace(); showPace(); } });
  const slider = el('input', { type: 'range', class: 'lapse__slider', min: '0', step: '0.01', 'aria-label': 'Timeline. Stages are evenly spaced.' });
  const ticks = el('div', { class: 'lapse__ticks', 'aria-hidden': 'true' });
  const jump = el('select', { class: 'lapse__jump', 'aria-label': 'Jump to a stage', onchange: () => { player.seek(Number(jump.value)); touch(); } });
  const sources = el('span', { class: 'lapse__sources' });
  const needle = el('i', { class: 'lapse__needle' });
  const dots = el('span', {});
  const root = el('section', { class: 'lapse', 'aria-label': 'Time-lapse', hidden: true },
    el('div', { class: 'lapse__top' },
      el('div', { class: 'lapse__tabs', role: 'group', 'aria-label': 'Choose a time-lapse' }, tabs),
      round('close', 'Close the time-lapse', () => host.leave(lapse), 'round--small lapse__exit')),
    el('p', { class: 'lapse__now' }, when, how),
    el('div', { class: 'lapse__bar' }, before, play, after, el('div', { class: 'lapse__track' }, ticks, slider), pace),
    el('div', { class: 'lapse__foot' }, jump, sources,
      el('div', { class: 'lapse__true', 'aria-hidden': 'true' }, el('span', {}, 'True spacing'), el('div', { class: 'lapse__scale' }, dots, needle))));
  const veil = el('div', { class: 'lapse-veil', 'aria-hidden': 'true', hidden: true });

  slider.addEventListener('input', () => { player.scrub(Number(slider.value)); touch(); });
  const release = () => {
    if (!player.scrubbing) return;
    player.release();
    touch();
    host.onStage(shown);
  };
  for (const type of ['change', 'pointerup', 'pointercancel', 'blur']) slider.addEventListener(type, release);
  slider.addEventListener('keydown', onSliderKey);

  // Reading, scrolling or choosing an idea stops the clock, so the words stay put.
  const onRead = (event) => { if (!event.target.closest?.('.panel__head')) rest(); };
  for (const type of ['pointerdown', 'wheel', 'keydown']) host.panel.addEventListener(type, onRead, { passive: true });

  host.mount(root);
  host.stage.append(veil);
  showPace();

  // ---- Actions -------------------------------------------------------------------

  /** Redraws at once, so a press is never left waiting for the next frame. */
  function touch() {
    dirty = true;
    paint();
  }

  function step(direction) {
    player.step(direction);
    touch();
  }

  function toggle() {
    player.toggle();
    touch();
  }

  function rest() {
    if (!lapse || !player.playing) return;
    player.rest();
    touch();
  }

  /** An open point holds the scene. Its words belong to one stage, so finish arriving there first. */
  function hold(on) {
    if (on && !Number.isInteger(player.goal)) player.seek(player.segment.active);
    player.hold(on);
    touch();
  }

  function onSliderKey(event) {
    const small = host.isCalm() ? 1 : 0.1;
    const nudge = (amount) => {
      player.scrub(player.goal + amount);
      // Small steps must not snap back to the marker they just left.
      player.release({ snap: false });
    };
    const moves = {
      ArrowLeft: () => nudge(-small),
      ArrowDown: () => nudge(-small),
      ArrowRight: () => nudge(small),
      ArrowUp: () => nudge(small),
      PageDown: () => player.step(-1),
      PageUp: () => player.step(1),
      Home: () => player.seek(0),
      End: () => player.seek(lastMoment(lapse)),
    };
    if (!Object.hasOwn(moves, event.key)) return;
    event.preventDefault();
    moves[event.key]();
    touch();
  }

  function showPace() {
    pace.replaceChildren(el('b', {}, player.pace.label), el('small', {}, 'pace'));
    pace.setAttribute('aria-label', `Pace: ${player.pace.label}. Press to change.`);
  }

  // ---- Opening and closing ---------------------------------------------------------

  function open(next, at) {
    if (!lapse) pausedBefore = host.isPaused();
    lapse = next;
    shown = at;
    last = 0;
    player.setCalm(host.isCalm());
    player.load(lapse, at, { autoplay: !host.isCalm() });
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.lapse === lapse.id));
    const end = lastMoment(lapse);
    slider.max = String(end);
    ticks.replaceChildren(...lapse.stages.map((stage, i) => {
      const tick = el('i', { class: stage.enter.kind === 'blend' || i === 0 ? '' : 'is-jump' }, el('span', {}, markerAge(stage.ma)));
      tick.style.left = `${(i / end) * 100}%`;
      return tick;
    }));
    jump.replaceChildren(...lapse.stages.map((stage, i) => el('option', { value: String(i) }, `${i + 1}. ${stage.title}`)));
    dots.replaceChildren(...lapse.stages.filter((stage) => stage.ma !== null).map((stage) => {
      const dot = el('i', {});
      dot.style.left = `${trueScale(lapse, stage.ma) * 100}%`;
      return dot;
    }));
    root.hidden = veil.hidden = false;
    drawn = '';
    showStage();
    touch();
  }

  function close() {
    lapse = null;
    root.hidden = veil.hidden = true;
    host.setPaused(pausedBefore || host.isCalm());
  }

  // ---- Drawing -----------------------------------------------------------------------

  function showStage() {
    const stage = lapse.stages[shown];
    jump.value = String(shown);
    ticks.childNodes.forEach((tick, i) => tick.classList.toggle('is-now', i === shown));
    sources.replaceChildren(el('span', {}, 'Sources: '), ...stage.sources.slice(0, 2).map((source) => el('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer' }, source.short ?? source.title, el('span', { class: 'sr' }, ' (opens in a new tab)'))));
  }

  function push(segment = player.segment) {
    host.view()?.setMoment({ stage: lapse.stage, segment, choices: choices[lapse.id], instant: host.isCalm() });
  }

  function paint() {
    const { segment } = player;
    const key = [segment.moment, player.dim, player.playing, player.moving, player.ended].join();
    if (!dirty && key === drawn) return;
    dirty = false;
    drawn = key;
    push(segment);
    veil.style.opacity = String(Math.max(segment.veil, player.dim) * 0.97);
    if (host.isPaused() === player.moving) host.setPaused(!player.moving);

    if (segment.active !== shown) {
      shown = segment.active;
      showStage();
      host.onStage(shown);
    }
    const stage = lapse.stages[shown];
    setText(when, ageLabel(lapse, segment));
    // The 2D view swaps pictures, so nothing there is drawn in between.
    setText(how, host.view()?.flat ? 'Illustration, not to scale' : transitionLabel(lapse, segment));
    if (!player.scrubbing || host.isCalm()) slider.value = String(segment.moment);
    const spoken = `Stage ${shown + 1} of ${lapse.stages.length}: ${stage.title}. ${when.textContent}`;
    if (slider.getAttribute('aria-valuetext') !== spoken) slider.setAttribute('aria-valuetext', spoken);
    before.disabled = player.goal <= 0;
    after.disabled = player.goal >= lastMoment(lapse);
    const age = momentAge(lapse, segment);
    needle.hidden = age === null;
    if (age !== null) needle.style.left = `${trueScale(lapse, age) * 100}%`;

    const state = player.playing ? 'pause' : player.ended ? 'again' : 'play';
    if (play.dataset.state !== state) {
      play.dataset.state = state;
      play.replaceChildren(icon({ pause: 'pause', again: 'reset', play: 'play' }[state]));
      play.setAttribute('aria-label', { pause: 'Pause', again: 'Play again', play: 'Play' }[state]);
    }
  }

  return {
    get scrubbing() { return player.scrubbing; },
    /** True while a time-lapse is open. */
    get active() { return Boolean(lapse); },
    /** True when nothing will change by itself. In calm motion the clock can run while the scene is still. */
    get still() { return !player.moving && !player.playing; },
    /**
     * Called for every route change, before the view moves. Returns the route with
     * the stage that is really on show, which may still be on its way to the new one.
     */
    sync(route) {
      const next = route.mode === 'timelapse' ? getTimelapse(route.id) : null;
      if (!next) {
        if (lapse) close();
        return route;
      }
      if (next !== lapse) {
        open(next, route.step);
      } else if (route.step !== player.segment.active) {
        player.seek(route.step);
        touch();
      }
      return { ...route, step: shown };
    },
    /** Called once per drawn frame. */
    tick(now = performance.now()) {
      const dt = last ? clamp((now - last) / 1000, 0, 0.1) : 0;
      last = now;
      if (!lapse || document.querySelector('dialog[open]')) return;
      player.advance(dt);
      paint();
    },
    /** Hands the current moment to a view that has just been created. */
    draw() {
      if (!lapse) return;
      push();
      touch();
    },
    /** Calm motion was switched on or off. */
    refresh() {
      player.setCalm(host.isCalm());
      if (lapse) touch();
    },
    toggle,
    step,
    rest,
    hold,
    card() {
      return lapseCard({
        lapse, index: shown, level: host.level(), choice: choices[lapse.id][shown], openArticle: host.openArticle, parts: host.parts,
        onChoose(id) {
          choices[lapse.id][shown] = id;
          touch();
        },
      });
    },
    words() {
      return stageWords(lapse.stages[shown], host.level());
    },
  };
}
