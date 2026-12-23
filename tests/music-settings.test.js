// The full music settings: they show true lengths, say what will happen next, and drive the
// same player as the Atlas menu, however often the dialog around them is rebuilt.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { beforeEach, test } from 'node:test';
import { SOUNDTRACK_SECONDS, TRACKS } from '../src/lib/ambient-score.js';
import { installAmbientMusic } from '../src/ui/ambient-music.js';
import { duration, musicSettings } from '../src/ui/music-settings.js';
import { el } from '../src/ui/dom.js';
import { parseRules } from './helpers/css.js';
import { installFakeDom } from './helpers/fake-dom.js';
import { LiveAudio } from './helpers/offline-audio.js';

const settle = async () => { for (let i = 0; i < 6; i += 1) await null; };

let make;
let music;
beforeEach((t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  LiveAudio.made.length = 0;
  LiveAudio.refuse = false;
  ({ make } = installFakeDom());
  music = installAmbientMusic(make('nav'), { AudioContext: LiveAudio });
});

/** What a dialog that rebuilds itself does each time it opens. */
const open = (dialog) => dialog.replaceChildren(el('h2', {}, 'About'), el('div', {}, musicSettings(music)));
const rows = (control) => control.querySelectorAll('.soundtrack__track');
const modeInput = (control, mode) => control.querySelectorAll('input').find((input) => input.value === mode);

test('every track is listed with its mood and true length, and nothing has started', () => {
  const control = musicSettings(music);
  assert.equal(rows(control).length, TRACKS.length);
  rows(control).forEach((row, i) => {
    const { name, mood, about, seconds } = TRACKS[i];
    for (const words of [name, mood, about, duration(seconds).short, duration(seconds).long]) assert.ok(row.textContent.includes(words), words);
    assert.equal(row.getAttribute('aria-current'), 'false');
  });
  assert.equal(LiveAudio.made.length, 0);
  assert.deepEqual(duration(274.4), { short: '4:34', long: '4 minutes 34 seconds' });
  assert.deepEqual(duration(239.6), { short: '4:00', long: '4 minutes 0 seconds' });
});

test('the playing order explains itself, with the real total', () => {
  const control = musicSettings(music);
  const hint = control.querySelector('.soundtrack__hint');
  const pick = (mode) => modeInput(control, mode).fire('change');
  assert.ok(modeInput(control, 'order').checked);
  assert.match(hint.textContent, new RegExp(`all 6 tracks from top to bottom, about ${Math.round(SOUNDTRACK_SECONDS / 60)} minutes, then starts again`));
  pick('shuffle');
  assert.equal(music.mode, 'shuffle');
  assert.match(hint.textContent, /all 6 tracks once in a mixed order/);
  pick('one');
  assert.match(hint.textContent, /Pick the one you like/);
  assert.deepEqual(['order', 'shuffle', 'one'].map((mode) => modeInput(control, mode).checked), [false, false, true]);
  assert.equal(LiveAudio.made.length, 0, 'choosing an order does not start anything');
  rows(control)[2].click();
  assert.match(hint.textContent, new RegExp(`Repeats ${TRACKS[2].name}`));
});

test('pressing a track plays it, marks it, and the Atlas menu agrees', async () => {
  const control = musicSettings(music);
  rows(control)[2].click();
  await settle();
  assert.equal(music.status, 'playing');
  assert.equal(music.track, TRACKS[2]);
  assert.deepEqual(rows(control).map((row) => row.getAttribute('aria-current')), ['false', 'false', 'true', 'false', 'false', 'false']);
  assert.match(rows(control)[2].textContent, /Playing/);
  const [menuSwitch, settingsSwitch] = ['#atlas-music', '#music-settings'].map((id) => document.querySelector(id) ?? control.querySelector(id));
  for (const toggle of [menuSwitch, settingsSwitch]) {
    assert.equal(toggle.getAttribute('aria-checked'), 'true');
    assert.ok(toggle.textContent.includes(TRACKS[2].name));
  }

  settingsSwitch.click();
  assert.equal(music.status, 'off');
  assert.equal(menuSwitch.getAttribute('aria-checked'), 'false');
  assert.ok(rows(control).every((row) => row.getAttribute('aria-current') === 'false'));
  menuSwitch.click();
  await settle();
  assert.equal(rows(control)[2].getAttribute('aria-current'), 'true');
});

test('the two volume sliders move together', () => {
  const [menuSlider] = document.querySelectorAll('input').filter((input) => input.getAttribute('type') === 'range');
  const slider = musicSettings(music).querySelectorAll('input').find((input) => input.getAttribute('type') === 'range');
  slider.value = '30';
  slider.fire('input');
  assert.equal(music.volume, 0.3);
  assert.equal(menuSlider.value, '30');
  assert.equal(menuSlider.getAttribute('aria-valuetext'), '30%');
});

test('reopening the dialog reuses one control, one set of watchers and one audio context', async (t) => {
  const dialog = make('dialog');
  open(dialog);
  const control = dialog.querySelector('.soundtrack');
  rows(control)[1].click();
  await settle();
  const watch = t.mock.method(music, 'watch');
  for (let i = 0; i < 50; i += 1) open(dialog);
  assert.equal(watch.mock.callCount(), 0);
  assert.equal(dialog.querySelectorAll('.soundtrack').length, 1);
  assert.equal(dialog.querySelector('.soundtrack'), control);
  assert.equal(music.track, TRACKS[1], 'and the music plays on');
  assert.equal(LiveAudio.made.length, 1);
});

test('without Web Audio there is nothing to show, and the dialog still opens', () => {
  music = installAmbientMusic(make('nav'), { AudioContext: null });
  assert.equal(musicSettings(music), null);
  const dialog = make('dialog');
  open(dialog);
  assert.equal(dialog.querySelectorAll('.soundtrack').length, 0);
});

test('controls are named, use native inputs and never share an id', () => {
  const dialog = make('dialog');
  open(dialog);
  const all = document.querySelectorAll('[id]').map(({ id }) => id);
  assert.equal(new Set(all).size, all.length);
  const control = dialog.querySelector('.soundtrack');
  for (const button of control.querySelectorAll('button')) {
    assert.equal(button.getAttribute('type'), 'button');
    for (const key of ['aria-labelledby', 'aria-describedby']) if (button.getAttribute(key)) assert.ok(document.getElementById(button.getAttribute(key)), key);
  }
  assert.ok(document.getElementById(control.querySelector('fieldset').getAttribute('aria-describedby')));
  assert.equal(control.querySelector('legend').textContent, 'Playing order');
});

test('every target is big enough for a thumb, and nothing moves', async () => {
  const css = await readFile(new URL('../src/ui/ambient-music.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /animation|transition|@keyframes|url\(/);
  const rules = parseRules(css);
  for (const selector of ['.music__volume', '.soundtrack .music__switch', '.soundtrack__mode', '.soundtrack__track']) {
    const heights = rules.filter(({ selectors }) => selectors.includes(selector)).flatMap(({ declarations }) => declarations).filter(([name]) => name === 'min-height');
    assert.ok(heights.length && heights.every(([, value]) => parseFloat(value) >= 44), selector);
  }
});
