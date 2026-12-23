// The full music settings: switch, playing order, track list and volume. It drives the
// player that the Atlas menu already uses, so there is still only one audio context.

import { SOUNDTRACK_SECONDS } from '../lib/ambient-score.js';
import { isOn, musicSwitch, volumeSlider } from './ambient-music.js';
import { el } from './dom.js';

const MODE_NAMES = { order: 'In order', shuffle: 'Shuffle', one: 'Repeat one' };

/** 274 → { short: '4:34', long: '4 minutes 34 seconds' } */
export function duration(seconds) {
  const whole = Math.round(seconds);
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return { short: `${minutes}:${String(rest).padStart(2, '0')}`, long: `${minutes} minutes ${rest} seconds` };
}

/** Says in one line what will happen when this track ends. */
export function describeMode({ mode, track, tracks }) {
  const total = `${Math.round(SOUNDTRACK_SECONDS / 60)} minutes`;
  if (mode === 'one') return track ? `Repeats ${track.name} until you pick another.` : 'Repeats one track. Pick the one you like.';
  if (mode === 'shuffle') return `Plays all ${tracks.length} tracks once in a mixed order, about ${total}, then mixes them again.`;
  return `Plays all ${tracks.length} tracks from top to bottom, about ${total}, then starts again.`;
}

const made = new WeakMap();

/**
 * The settings for a player from installAmbientMusic(), as one element to put anywhere.
 * Each player has one control. Asking again returns the same element, so a dialog that
 * rebuilds its contents every time it opens can simply include it. Returns null, which
 * el() leaves out, in browsers without Web Audio.
 */
export function musicSettings(music) {
  if (music.status === 'unsupported' && !made.has(music)) return null;
  if (!made.has(music)) made.set(music, build(music));
  return made.get(music);
}

function build(music) {
  const [toggle, alert] = musicSwitch(music, 'music-settings');

  const modes = Object.entries(MODE_NAMES).map(([mode, name]) => {
    const input = el('input', { type: 'radio', name: 'music-mode', value: mode, onchange: () => music.setMode(mode) });
    return { mode, input, label: el('label', { class: 'soundtrack__mode' }, input, el('span', {}, name)) };
  });
  const hint = el('p', { id: 'music-settings-hint', class: 'soundtrack__hint' });

  const rows = music.tracks.map((track) => {
    const time = duration(track.seconds);
    const state = el('span', { class: 'soundtrack__state' });
    const button = el('button', { type: 'button', class: 'soundtrack__track', dataset: { track: track.id }, onclick: () => music.play(track.id) },
      el('b', {}, track.name), state,
      el('span', { class: 'soundtrack__about' }, `${track.mood}. ${track.about}`),
      el('span', { class: 'soundtrack__time' }, el('span', { 'aria-hidden': 'true' }, time.short), el('span', { class: 'sr' }, time.long)));
    return { track, state, button };
  });

  music.watch(() => {
    const on = isOn(music);
    for (const { mode, input } of modes) input.checked = mode === music.mode;
    hint.textContent = describeMode(music);
    for (const { track, state, button } of rows) {
      const playing = on && track === music.track;
      button.setAttribute('aria-current', String(playing));
      button.disabled = music.status === 'unsupported';
      state.textContent = playing ? 'Playing' : '';
    }
  });

  return el('div', { class: 'soundtrack', role: 'group', 'aria-label': 'Space music settings' },
    toggle, alert, volumeSlider(music),
    el('fieldset', { class: 'soundtrack__modes', 'aria-describedby': 'music-settings-hint' }, el('legend', {}, 'Playing order'), modes.map(({ label }) => label)),
    hint,
    el('ol', { class: 'soundtrack__list', 'aria-label': 'Tracks. Press one to play it.' }, rows.map(({ button }) => el('li', {}, button))));
}
