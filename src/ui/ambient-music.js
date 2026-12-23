// Optional background music, made on the device with Web Audio. There are no
// recordings or samples. It starts only when someone presses the switch.

import { PHRASE_SECONDS, phraseAt } from '../lib/ambient-score.js';
import { el } from './dom.js';

export const CEILING = 0.7; // No sample can leave the synth louder than this.
export const KNEE = 0.5; // Below this the safety curve changes nothing.
export const DUCKED = 0.22; // Music level while text is read aloud.
export const DEFAULT_VOLUME = 0.7;

const SEED = 2031;
const MIX_LEVEL = 1.4; // Measured: the loudest moment in 40 minutes is 0.47, just under KNEE.
const LOOKAHEAD = 8; // Seconds of music kept ready, so a busy page cannot cause gaps.
const START_GRACE = 1500; // How long a device may take to start before we say it is paused.

// Overtone strengths. Each list is scaled to add up to 1, so a wave never exceeds 1.
const TIMBRES = {
  bass: [1, 0.3, 0.1],
  pad: [1, 0.42, 0.2, 0.1, 0.05, 0.025],
  lead: [1, 0.18, 0.05],
  shimmer: [1],
};
const SPACE_SEND = { bass: 0, pad: 0.3, lead: 0.6, shimmer: 0.9 };
const SPACE_LINES = [0.197, 0.263, 0.337, 0.419];
const SPACE_FEEDBACK = 0.74;

/** Straight through at normal levels, then a smooth bend that never passes CEILING. */
export function guardCurve(points = 2049) {
  const room = CEILING - KNEE;
  return Float32Array.from({ length: points }, (_, i) => {
    const x = (2 * i) / (points - 1) - 1;
    const size = Math.abs(x);
    return size <= KNEE ? x : Math.sign(x) * (KNEE + room * Math.tanh((size - KNEE) / room));
  });
}

/**
 * Builds the instrument on any audio context, including an offline one.
 * `scheduleUntil(time)` adds whole phrases until the music reaches that time.
 */
export function createSoundscape(context, seed = SEED) {
  const gain = (value) => {
    const node = context.createGain();
    node.gain.value = value;
    return node;
  };
  const lowpass = (hertz) => {
    const node = context.createBiquadFilter();
    node.type = 'lowpass';
    node.frequency.value = hertz;
    node.Q.value = -4; // In decibels. Low enough that no pitch is boosted.
    return node;
  };

  const mix = gain(MIX_LEVEL);
  const guard = context.createWaveShaper();
  guard.curve = guardCurve();
  const duck = gain(1);
  const volume = gain(0);
  const fade = gain(0);
  mix.connect(guard).connect(duck).connect(volume).connect(fade).connect(context.destination);

  // A wide, soft echo: four delays that feed each other and lose a little each time.
  const space = gain(1);
  space.channelCount = 1;
  space.channelCountMode = 'explicit';
  const shared = gain(-SPACE_FEEDBACK / 2);
  SPACE_LINES.forEach((seconds, i) => {
    const delay = context.createDelay(1);
    delay.delayTime.value = seconds;
    const damp = lowpass(3000);
    const side = context.createStereoPanner();
    side.pan.value = i % 2 ? 0.8 : -0.8;
    space.connect(delay).connect(damp);
    damp.connect(gain(SPACE_FEEDBACK)).connect(delay);
    damp.connect(shared).connect(delay);
    damp.connect(side).connect(mix);
  });

  const warmth = lowpass(1100);
  warmth.connect(mix);
  const buses = {};
  const waves = {};
  for (const [layer, overtones] of Object.entries(TIMBRES)) {
    const total = overtones.reduce((sum, value) => sum + value, 0);
    waves[layer] = context.createPeriodicWave(
      new Float32Array(overtones.length + 1),
      Float32Array.from([0, ...overtones.map((value) => value / total)]),
      { disableNormalization: true },
    );
    buses[layer] = gain(1);
    buses[layer].connect(layer === 'pad' ? warmth : mix);
    if (SPACE_SEND[layer]) (layer === 'pad' ? warmth : buses[layer]).connect(gain(SPACE_SEND[layer])).connect(space);
  }

  const playVoice = (voice, phraseStart) => {
    const start = phraseStart + voice.start;
    const release = start + voice.attack + voice.hold;
    const end = release + voice.release;
    const source = context.createOscillator();
    source.setPeriodicWave(waves[voice.layer]);
    source.frequency.value = voice.frequency;
    source.detune.value = voice.cents;
    const envelope = gain(0);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(voice.gain, start + voice.attack);
    envelope.gain.setValueAtTime(voice.gain, release);
    envelope.gain.linearRampToValueAtTime(0, end);
    const pan = context.createStereoPanner();
    pan.pan.value = voice.pan;
    source.connect(envelope).connect(pan).connect(buses[voice.layer]);
    source.onended = () => pan.disconnect();
    source.start(start);
    source.stop(end + 0.05);
  };

  let index = 0;
  let nextStart = context.currentTime + 0.05;
  return {
    duck: duck.gain,
    volume: volume.gain,
    fade: fade.gain,
    scheduleUntil(time) {
      // If the page stalled past the plan, carry on from now instead of rushing to catch up.
      if (nextStart < context.currentTime) nextStart = context.currentTime + 0.05;
      while (nextStart < time) {
        const phrase = phraseAt(index, seed);
        for (const voice of phrase.voices) playVoice(voice, nextStart);
        warmth.frequency.linearRampToValueAtTime(phrase.warmth, nextStart + PHRASE_SECONDS);
        index += 1;
        nextStart += PHRASE_SECONDS;
      }
    },
  };
}

/** Hearing is not linear, so the slider is squared to feel even. */
export const loudness = (volume) => volume ** 2;

/** Moves a level smoothly from wherever it is now. */
function glide(context, param, target, seconds) {
  const now = context.currentTime;
  param.cancelScheduledValues(now);
  param.setTargetAtTime(target, now, seconds);
}

/**
 * Playback and its rules. `wanted` is only ever changed by start() and stop(), so
 * a returning tab or a finished phone call can never turn on music that is off.
 *
 * status: 'off' | 'starting' | 'playing' | 'paused' (tab hidden)
 *   | 'blocked' (the device stopped it) | 'unsupported'
 */
export function createAmbientMusic({ AudioContext = globalThis.AudioContext, page = document, onChange = () => {} } = {}) {
  let context = null;
  let sound = null;
  let wanted = false;
  let failed = typeof AudioContext !== 'function';
  let stalled = false;
  let ducked = false;
  let volume = DEFAULT_VOLUME;
  let planTimer = 0;
  let graceTimer = 0;
  let suspendTimer = 0;

  const audible = () => wanted && !page.hidden;
  const quietly = (promise) => promise?.catch(() => {}); // The result is read from context.state.

  const status = () => {
    if (failed) return 'unsupported';
    if (!wanted) return 'off';
    if (page.hidden) return 'paused';
    if (context.state === 'running') return 'playing';
    return stalled ? 'blocked' : 'starting';
  };

  const allowTimeToStart = () => {
    clearTimeout(graceTimer);
    graceTimer = setTimeout(() => {
      stalled = context.state !== 'running';
      onChange();
    }, START_GRACE);
  };

  const plan = () => sound.scheduleUntil(context.currentTime + LOOKAHEAD);

  /** Makes the sound match what was asked for. Safe to call at any time. */
  const sync = () => {
    clearTimeout(graceTimer);
    clearTimeout(suspendTimer);
    clearInterval(planTimer);
    stalled = false;
    if (audible()) {
      // Always ask, even if it looks like it is running: a suspend may be on its way.
      quietly(context.resume());
      plan();
      planTimer = setInterval(plan, 1000);
      glide(context, sound.fade, 1, 0.5);
      allowTimeToStart();
    } else {
      // The fade runs in the audio system, so it goes quiet even if page timers are frozen.
      glide(context, sound.fade, 0, wanted ? 0.03 : 0.12);
      suspendTimer = setTimeout(() => quietly(context.suspend()), wanted ? 200 : 800);
    }
    onChange();
  };

  const open = () => {
    context = new AudioContext({ latencyHint: 'playback' });
    sound = createSoundscape(context);
    sound.volume.value = loudness(volume);
    sound.duck.value = ducked ? DUCKED : 1;
    context.addEventListener('statechange', () => {
      if (audible() && context.state !== 'running') allowTimeToStart();
      onChange();
    });
  };

  const music = {
    get status() { return status(); },
    get volume() { return volume; },
    /** Call this from a press. Phones refuse to start sound any other way. */
    start() {
      if (failed) return;
      if (!sound) {
        try {
          open();
        } catch {
          quietly(context?.close());
          context = null;
          failed = true;
          onChange();
          return;
        }
      }
      wanted = true;
      sync();
    },
    stop() {
      if (!wanted) return;
      wanted = false;
      sync();
    },
    toggle() {
      if (wanted && status() !== 'blocked') music.stop();
      else music.start();
    },
    setVolume(value) {
      volume = Math.min(1, Math.max(0, Number(value) || 0));
      if (sound) glide(context, sound.volume, loudness(volume), 0.05);
    },
    /** Lowers the music while something is being read aloud. */
    setDucked(speaking) {
      if (speaking === ducked) return;
      ducked = speaking;
      if (!sound) return;
      glide(context, sound.duck, ducked ? DUCKED : 1, ducked ? 0.15 : 0.8);
      // On some phones speech interrupts other sound, so ask for it back afterwards.
      if (!ducked && audible() && context.state !== 'running') sync();
    },
  };

  if (!failed) page.addEventListener('visibilitychange', () => { if (wanted) sync(); });
  return music;
}

const LABEL = 'Original synthesized soundscape';
const NOTES = { starting: 'Starting', blocked: 'Paused by this device. Press to resume.', unsupported: 'Music is not available in this browser' };

/** Adds the switch and volume slider to the end of the Atlas menu. */
export function installAmbientMusic(menu, options = {}) {
  const music = createAmbientMusic({ ...options, onChange: () => render() });
  if (music.status === 'unsupported') return music; // Nothing to offer, like Listen without a voice.

  const note = el('span', { id: 'atlas-music-note' }, LABEL);
  const lamp = el('i', { class: 'music__lamp', 'aria-hidden': 'true' }, 'Off');
  const toggle = el('button', {
    type: 'button', id: 'atlas-music', class: 'music__switch', role: 'switch', 'aria-checked': 'false',
    'aria-labelledby': 'atlas-music-name', 'aria-describedby': 'atlas-music-note', onclick: () => music.toggle(),
  }, el('b', { id: 'atlas-music-name' }, 'Space music'), note, lamp);

  const percent = Math.round(music.volume * 100);
  const slider = el('input', {
    type: 'range', min: '0', max: '100', step: '5', value: String(percent), 'aria-valuetext': `${percent}%`,
    oninput: () => {
      music.setVolume(slider.value / 100);
      slider.setAttribute('aria-valuetext', `${slider.value}%`);
    },
  });
  const level = el('label', { class: 'music__volume', hidden: true }, el('span', {}, 'Volume'), slider);
  const alert = el('p', { class: 'sr', role: 'status' });

  function render() {
    const { status } = music;
    const on = status === 'starting' || status === 'playing' || status === 'paused';
    toggle.setAttribute('aria-checked', String(on));
    toggle.disabled = status === 'unsupported';
    // "Paused", not "Off": it may carry on by itself when the device gives sound back.
    lamp.textContent = on ? 'On' : status === 'blocked' ? 'Paused' : 'Off';
    note.textContent = NOTES[status] ?? LABEL;
    level.hidden = !on;
    const problem = status === 'blocked' || status === 'unsupported' ? NOTES[status] : '';
    if (alert.textContent !== problem) alert.textContent = problem;
  }

  menu.append(el('div', { class: 'music', role: 'group', 'aria-label': 'Sound' }, toggle, level, alert));
  return music;
}
