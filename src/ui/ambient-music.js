// Optional background music, made on the device with Web Audio. There are no
// recordings or samples. It starts only when someone presses a switch or a track.

import { INSTRUMENTS } from '../data/soundtrack.js';
import { TRACKS, createPlaylist } from '../lib/ambient-score.js';
import { el } from './dom.js';

export const CEILING = 0.7; // No sample can leave the synth louder than this.
export const KNEE = 0.5; // Below this the safety curve changes nothing.
export const DUCKED = 0.22; // Music level while text is read aloud.
export const DEFAULT_VOLUME = 0.7;
export const CHANGE = 1.2; // Seconds for a track to fade away when another is picked.

const MIX_LEVEL = 1.4;
const LOOKAHEAD = 8; // Seconds of music kept ready, so a busy page cannot cause gaps.
const START_GRACE = 1500; // How long a device may take to start before we say it is paused.
const SOON = 0.05;

const SPACE_LINES = [0.197, 0.263, 0.337, 0.419];
const SPACE_FEEDBACK = 0.74;
const FALL = [[0.2, 0.45], [0.5, 0.14], [1, 0]]; // Straight lines that follow a plucked note as it fades.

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
 * Builds the instruments on any audio context, including an offline one.
 * `next(last)` names the track to play after `last`, or the opening track.
 * `scheduleUntil(time)` adds whole passages until the music reaches that time.
 */
export function createSoundscape(context, next = createPlaylist().next) {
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

  const waves = new Map();
  /** Overtones are scaled to add up to 1, so a wave never exceeds 1. */
  const waveFor = (name) => {
    if (!waves.has(name)) {
      const { overtones } = INSTRUMENTS[name];
      const total = overtones.reduce((sum, value) => sum + Math.abs(value), 0);
      waves.set(name, context.createPeriodicWave(
        new Float32Array(overtones.length + 1),
        Float32Array.from([0, ...overtones.map((value) => value / total)]),
        { disableNormalization: true },
      ));
    }
    return waves.get(name);
  };

  /** One playing of one track. It has its own faders, so it can leave without disturbing the next. */
  const perform = (track, take, start) => {
    const dry = gain(1);
    const wet = gain(1);
    dry.connect(mix);
    wet.connect(space);
    const buses = {};
    const filters = [];
    for (const name of track.instruments) {
      const { tone, space: send } = INSTRUMENTS[name];
      const bus = gain(track.level);
      let out = bus;
      if (tone) {
        out = lowpass(tone);
        out.frequency.setValueAtTime(tone, start);
        filters.push({ frequency: out.frequency, tone });
        bus.connect(out);
      }
      out.connect(dry);
      if (send) out.connect(gain(send)).connect(wet);
      buses[name] = bus;
    }

    const sources = new Set();
    const playVoice = (voice, from) => {
      const begin = from + voice.start;
      const peak = begin + voice.attack;
      const release = peak + voice.hold;
      const end = release + voice.release;
      const source = context.createOscillator();
      source.setPeriodicWave(waveFor(voice.layer));
      source.frequency.value = voice.frequency;
      source.detune.value = voice.cents;
      if (voice.bend) { // A soft thump: the pitch drops as it lands.
        source.frequency.setValueAtTime(voice.frequency * voice.bend, begin);
        source.frequency.linearRampToValueAtTime(voice.frequency, begin + 0.07);
      }
      const envelope = gain(0);
      envelope.gain.setValueAtTime(0, begin);
      envelope.gain.linearRampToValueAtTime(voice.gain, peak);
      if (voice.pluck) {
        for (const [part, level] of FALL) envelope.gain.linearRampToValueAtTime(voice.gain * level, release + voice.release * part);
      } else {
        envelope.gain.setValueAtTime(voice.gain, release);
        envelope.gain.linearRampToValueAtTime(0, end);
      }
      const pan = context.createStereoPanner();
      pan.pan.value = voice.pan;
      source.connect(envelope).connect(pan).connect(buses[voice.layer]);
      sources.add(source);
      source.onended = () => {
        pan.disconnect();
        sources.delete(source);
      };
      source.start(begin);
      source.stop(end + 0.05);
    };

    let index = 0;
    const act = {
      track, take, start,
      clock: start, // When the next passage begins.
      gone: Infinity, // When nothing of this can be heard any more.
      leaving: false,
      get finished() { return index === track.passages; },
      playUntil(time) {
        // If the page stalled past the plan, carry on from now instead of rushing to catch up.
        if (act.clock < context.currentTime) act.clock = context.currentTime + SOON;
        while (!act.finished && act.clock < time) {
          const { voices, glow, seconds } = track.passage(index, take);
          for (const voice of voices) playVoice(voice, act.clock);
          index += 1;
          act.clock += seconds;
          for (const { frequency, tone } of filters) frequency.linearRampToValueAtTime(tone * glow, act.clock);
        }
        if (act.finished) act.gone = act.clock + SOON;
      },
      /** Fades out, and cancels every note that was still to come. */
      leave(seconds) {
        if (act.leaving) return;
        const now = context.currentTime;
        act.leaving = true;
        act.gone = now + seconds;
        for (const { gain: level } of [dry, wet]) {
          level.setValueAtTime(seconds ? 1 : 0, now);
          if (seconds) level.linearRampToValueAtTime(0, act.gone);
        }
        for (const source of sources) source.stop(act.gone + SOON);
      },
      close() {
        dry.disconnect();
        wet.disconnect();
      },
    };
    return act;
  };

  let acts = []; // Everything that is playing, fading out or lined up, oldest first.
  const takes = new Map();
  const staying = () => acts.filter((act) => !act.leaving);
  /** What can be heard now. Just after a change, that is the track on its way in. */
  const current = () => staying().filter((act) => act.start <= context.currentTime).at(-1) ?? staying()[0] ?? null;

  const begin = (start, last) => {
    const track = next(last?.track ?? null);
    const take = takes.get(track.id) ?? 0;
    takes.set(track.id, take + 1);
    const act = perform(track, take, start);
    acts.push(act);
    return act;
  };
  /** A track that nobody has heard yet goes at once, and its take is kept for next time. */
  const dismiss = (act, seconds) => {
    const unheard = act.start > context.currentTime;
    act.leave(unheard ? 0 : seconds);
    if (unheard) takes.set(act.track.id, act.take);
  };

  return {
    duck: duck.gain,
    volume: volume.gain,
    fade: fade.gain,
    get now() { return current(); },
    scheduleUntil(time) {
      const { currentTime } = context;
      acts = acts.filter((act) => {
        if (act.gone <= currentTime) act.close();
        return act.gone > currentTime;
      });
      let act = staying().at(-1) ?? begin(currentTime + SOON);
      act.playUntil(time);
      while (act.finished && act.clock < time) {
        act = begin(Math.max(act.clock, currentTime), act);
        act.playUntil(time);
      }
    },
    /** Forgets a track that was lined up but has not begun, so a new playing order counts at once. */
    replan() {
      const playing = current();
      for (const act of staying()) if (act !== playing) dismiss(act, 0);
    },
    /** Fades out whatever is playing and moves to the next track. 0 seconds is for when it is already silent. */
    skip(seconds) {
      const last = current();
      for (const act of staying()) dismiss(act, seconds);
      begin(context.currentTime + Math.max(SOON, seconds / 2), last);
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
 * Playback and its rules. `wanted` is only ever changed by start(), play() and stop(), so
 * a returning tab or a finished phone call can never turn on music that is off.
 *
 * status: 'off' | 'starting' | 'playing' | 'paused' (tab hidden)
 *   | 'blocked' (the device stopped it) | 'unsupported'
 */
export function createAmbientMusic({ AudioContext = globalThis.AudioContext, page = document, onChange = () => {}, random = Math.random } = {}) {
  const playlist = createPlaylist(TRACKS, random);
  const watchers = new Set([onChange]);
  let context = null;
  let sound = null;
  let wanted = false;
  let failed = typeof AudioContext !== 'function';
  let stalled = false;
  let ducked = false;
  let volume = DEFAULT_VOLUME;
  let announced = null;
  let planTimer = 0;
  let graceTimer = 0;
  let suspendTimer = 0;

  const audible = () => wanted && !page.hidden;
  const quietly = (promise) => promise?.catch(() => {}); // The result is read from context.state.
  const track = () => sound?.now?.track ?? null;
  const changed = () => {
    announced = track();
    for (const watcher of [...watchers]) watcher();
  };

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
      changed();
    }, START_GRACE);
  };

  const plan = () => {
    sound.scheduleUntil(context.currentTime + LOOKAHEAD);
    if (track() !== announced) changed(); // One track has given way to the next.
  };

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
    changed();
  };

  const open = () => {
    context = new AudioContext({ latencyHint: 'playback' });
    sound = createSoundscape(context, playlist.next);
    sound.volume.value = loudness(volume);
    sound.duck.value = ducked ? DUCKED : 1;
    context.addEventListener('statechange', () => {
      if (audible() && context.state !== 'running') allowTimeToStart();
      changed();
    });
  };

  const music = {
    tracks: TRACKS,
    get status() { return status(); },
    get volume() { return volume; },
    get mode() { return playlist.mode; },
    /** The track that is playing, or that would carry on. null before the first start. */
    get track() { return track(); },
    /** Runs `watcher` now and after every change. Returns a function that stops it. */
    watch(watcher) {
      watchers.add(watcher);
      watcher();
      return () => watchers.delete(watcher);
    },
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
          changed();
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
    /** Plays one track from its beginning, turning the music on if needed. Also only from a press. */
    play(id) {
      if (failed || !playlist.choose(id)) return;
      sound?.skip(context.state === 'running' ? CHANGE : 0);
      music.start();
    },
    /** 'order', 'shuffle' or 'one'. What is playing carries on; this decides what follows. */
    setMode(mode) {
      playlist.setMode(mode);
      sound?.replan();
      if (sound && audible()) plan();
      changed();
    },
    setVolume(value) {
      volume = Math.min(1, Math.max(0, Number(value) || 0));
      if (sound) glide(context, sound.volume, loudness(volume), 0.05);
      changed();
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

// ---- Controls ---------------------------------------------------------------------------

const LABEL = 'Original synthesized soundscape';
const NOTES = { starting: 'Starting', blocked: 'Paused by this device. Press to resume.', unsupported: 'Music is not available in this browser' };

export const isOn = ({ status }) => status === 'starting' || status === 'playing' || status === 'paused';

/** The on/off switch, with a line that says what is playing. `id` keeps two switches apart. */
export function musicSwitch(music, id) {
  const note = el('span', { id: `${id}-note` }, LABEL);
  const lamp = el('i', { class: 'music__lamp', 'aria-hidden': 'true' }, 'Off');
  const toggle = el('button', {
    type: 'button', id, class: 'music__switch', role: 'switch', 'aria-checked': 'false',
    'aria-labelledby': `${id}-name`, 'aria-describedby': `${id}-note`, onclick: () => music.toggle(),
  }, el('b', { id: `${id}-name` }, 'Space music'), note, lamp);
  const alert = el('p', { class: 'sr', role: 'status' });

  music.watch(() => {
    const { status, track } = music;
    const on = isOn(music);
    toggle.setAttribute('aria-checked', String(on));
    toggle.disabled = status === 'unsupported';
    // "Paused", not "Off": it may carry on by itself when the device gives sound back.
    lamp.textContent = on ? 'On' : status === 'blocked' ? 'Paused' : 'Off';
    note.textContent = NOTES[status] ?? (on && track ? `${track.name} · ${track.mood}` : LABEL);
    const problem = status === 'blocked' || status === 'unsupported' ? NOTES[status] : '';
    if (alert.textContent !== problem) alert.textContent = problem;
  });
  return [toggle, alert];
}

/** A volume slider. Any number of them stay in step. */
export function volumeSlider(music) {
  const slider = el('input', { type: 'range', min: '0', max: '100', step: '5', oninput: () => music.setVolume(slider.value / 100) });
  music.watch(() => {
    const percent = String(Math.round(music.volume * 100));
    if (slider.value !== percent) slider.value = percent;
    slider.setAttribute('aria-valuetext', `${percent}%`);
  });
  return el('label', { class: 'music__volume' }, el('span', {}, 'Volume'), slider);
}

/** Adds the switch and volume slider to the end of the Atlas menu. */
export function installAmbientMusic(menu, options = {}) {
  const music = createAmbientMusic(options);
  if (music.status === 'unsupported') return music; // Nothing to offer, like Listen without a voice.
  const [toggle, alert] = musicSwitch(music, 'atlas-music');
  const level = volumeSlider(music);
  music.watch(() => { level.hidden = !isOn(music); });
  menu.append(el('div', { class: 'music', role: 'group', 'aria-label': 'Sound' }, toggle, level, alert));
  return music;
}

/** Always-visible, opt-in sound button; it reflects the same engine as the settings. */
export function installMusicQuickToggle(music, button) {
  if (!button) return;
  button.addEventListener('click', () => music.toggle());
  music.watch(() => {
    const on = isOn(music);
    button.hidden = music.status === 'unsupported';
    button.setAttribute('aria-pressed', String(on));
    const label = music.status === 'blocked' ? 'Resume space music' : on ? 'Turn off space music' : 'Play space music';
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
    button.textContent = on ? '♫' : '♪';
  });
}
