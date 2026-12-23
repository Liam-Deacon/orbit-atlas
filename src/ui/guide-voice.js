// A calm reading voice for the guide, made by the browser's own speech engine.
// It never listens, records or copies a voice. Some browsers make speech on a
// server, so each voice says where the browser reports that it runs. A voice that is
// online, or may be, says nothing until a person chooses it.
//
// Speech starts from a tap or key press. Replies are read automatically only
// after a person switches that on, and the choice lasts until the page closes.

import { el, icon } from './dom.js';

/** Softer, slower and quieter than a browser's own settings (which are all 1). */
export const GENTLE = Object.freeze({ rate: 0.85, pitch: 0.95, volume: 0.7 });
export const RANGES = Object.freeze({
  rate: Object.freeze({ min: 0.5, max: 1.2, step: 0.05 }),
  pitch: Object.freeze({ min: 0.5, max: 1.5, step: 0.05 }),
  volume: Object.freeze({ min: 0.1, max: 1, step: 0.05 }),
});

const PLACES = Object.freeze({
  device: { label: 'on this device', notice: 'Your browser says this voice runs on this device.' },
  unknown: { label: 'may be online', notice: 'Your browser cannot confirm where this voice runs. The words it reads may be sent to an online speech service.' },
  remote: { label: 'online', notice: 'This voice uses an online speech service. The words it reads are sent there.' },
});
const PLACE_ORDER = Object.keys(PLACES);

// Joke voices that ship with macOS. They stay in the list but are never picked for someone.
const NOVELTY = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox)\b/i;

const PART_CHARS = 220;
const TOTAL_CHARS = 4000;

/** Short sentences, because some engines cut off long passages, and pauses sound calmer. */
export function speechParts(value) {
  const text = String(value ?? '').slice(0, TOTAL_CHARS * 2)
    .replace(/\b(?:https?:|www\.)\S+/gi, ' ').replace(/[*_`#|]+/g, ' ').replace(/\p{Extended_Pictographic}/gu, ' ')
    .replace(/[\p{C}\s]+/gu, ' ').trim().slice(0, TOTAL_CHARS);
  const sentences = text.match(/.+?(?:[.!?…]+["'”’)]*(?=\s|$)|$)/gu) ?? [];
  const parts = [];
  for (const sentence of sentences) {
    let rest = sentence.trim();
    while (rest.length > PART_CHARS) {
      const head = rest.slice(0, PART_CHARS);
      const pause = Math.max(head.lastIndexOf(', '), head.lastIndexOf('; '), head.lastIndexOf(': '));
      const at = pause > PART_CHARS / 3 ? pause + 1 : head.lastIndexOf(' ') > 0 ? head.lastIndexOf(' ') : PART_CHARS;
      parts.push(rest.slice(0, at).trim());
      rest = rest.slice(at).trim();
    }
    if (/[\p{L}\p{N}]/u.test(rest)) parts.push(rest);
  }
  return parts;
}

const clamp = (value, { min, max }, fallback) => {
  const number = typeof value === 'string' && !value.trim() ? NaN : Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
};

/**
 * const voice = createGuideVoice();
 * listen.onclick = () => voice.speak(text);   // inside a tap or key press
 * voice.readReply(text);                      // does nothing unless auto-read is on
 * voice.stop();                               // on every navigation
 */
export function createGuideVoice({ view = globalThis.window, language = 'en' } = {}) {
  const synth = view?.speechSynthesis;
  const supported = Boolean(synth) && typeof view.SpeechSynthesisUtterance === 'function';
  // Android's flag does not reliably say where the speech is made.
  const flagIsVague = /android/i.test(view?.navigator?.userAgent ?? '');
  const matches = new RegExp(`^${language}([-_]|$)`, 'i');
  const watchers = new Set();
  let voices = [];
  let wanted = null; // Only set when a person picks a voice.
  let chosen = null;
  let settings = { ...GENTLE };
  let autoRead = false;
  let session = null;
  let problem = '';

  const tell = () => { for (const watcher of [...watchers]) watcher(voice.state); };
  const placeOf = (raw) => (raw.localService !== true ? 'remote' : flagIsVague ? 'unknown' : 'device');

  function pickForSomeone() {
    const sensible = voices.filter((item) => !NOVELTY.test(item.name));
    for (const place of PLACE_ORDER) {
      const group = sensible.filter((item) => item.place === place);
      if (group.length) return group.find((item) => item.raw.default) ?? group[0];
    }
    return voices[0] ?? null;
  }

  function refresh() {
    voices = synth.getVoices().filter((raw) => matches.test(raw.lang)).map((raw) => {
      const place = placeOf(raw);
      return { id: [raw.voiceURI, raw.name, raw.lang].join('|'), name: raw.name, lang: raw.lang, place, label: `${raw.name} (${raw.lang}, ${PLACES[place].label})`, raw };
    }).sort((a, b) => PLACE_ORDER.indexOf(a.place) - PLACE_ORDER.indexOf(b.place));
    chosen = voices.find((item) => item.id === wanted) ?? pickForSomeone();
    if (session && !voices.some((item) => item.id === session.voiceId)) voice.stop();
    tell();
  }

  /** True while the only voice to use could send words away and nobody has agreed to that. */
  const needsChoice = () => Boolean(chosen) && chosen.place !== 'device' && chosen.id !== wanted;

  function start(text, owner, { chapters, fromPart = 0, profile } = {}) {
    const parts = chosen && !needsChoice() ? (chapters ? chapters.flatMap((chapter, chapterIndex) => speechParts(chapter.text).map(part => ({ part, chapterIndex }))) : speechParts(text).map(part => ({ part, chapterIndex: 0 }))) : [];
    if (!parts.length || fromPart < 0 || fromPart >= parts.length) return false;
    voice.stop();
    if (synth.speaking || synth.pending) synth.cancel(); // The page's Listen button shares this queue.
    problem = '';
    const mine = { voiceId: chosen.id, owner, utterances: [], progress: chapters ? { total: parts.length, completed: fromPart, chapter: parts[fromPart].chapterIndex } : null };
    const finish = (message = '') => {
      if (session !== mine) return;
      session = null;
      problem = message;
      tell();
    };
    mine.utterances = parts.slice(fromPart).map(({ part }, index) => {
      const utterance = new view.SpeechSynthesisUtterance(part);
      utterance.voice = chosen.raw;
      utterance.lang = chosen.lang;
      Object.assign(utterance, settings);
      if (profile) {
        utterance.rate = clamp(settings.rate * profile.pace, RANGES.rate, settings.rate);
        utterance.pitch = clamp(settings.pitch * profile.pitch, RANGES.pitch, settings.pitch);
      }
      utterance.addEventListener('end', () => {
        if (session !== mine) return;
        const completed = fromPart + index + 1;
        if (mine.progress) {
          mine.progress = { total: parts.length, completed, chapter: parts[Math.min(completed, parts.length - 1)].chapterIndex };
          tell();
        }
        if (completed === parts.length) finish();
      });
      utterance.addEventListener('error', ({ error }) => {
        if (session !== mine) return;
        const stopped = error === 'canceled' || error === 'interrupted';
        // If something else cleared the queue, clearing it again could silence its speech.
        finish(stopped ? '' : error === 'not-allowed' ? 'Your browser needs a tap before it can speak. Press Listen.' : 'That voice stopped working. Try another one.');
        if (!stopped) synth.cancel();
      });
      return utterance;
    });
    session = mine; // Holding the utterances also stops some browsers discarding them mid-sentence.
    mine.utterances.forEach((utterance) => synth.speak(utterance));
    tell();
    return true;
  }

  // Browsers without userActivation still block unprompted speech themselves.
  const activation = () => view?.navigator?.userActivation;
  const isTapping = () => activation()?.isActive !== false;
  const hasTapped = () => activation()?.hasBeenActive !== false;

  const voice = {
    get state() {
      return {
        supported,
        available: Boolean(chosen),
        speaking: Boolean(session),
        owner: session?.owner ?? null,
        progress: session?.progress ?? null,
        voices: voices.map(({ id, name, lang, place, label }) => ({ id, name, lang, place, label })),
        voiceId: chosen?.id ?? null,
        place: chosen?.place ?? null, // 'device', 'unknown' or 'remote'
        notice: chosen ? PLACES[chosen.place].notice : '',
        needsChoice: needsChoice(),
        settings: { ...settings },
        autoRead,
        problem,
      };
    },
    /** Call from a click or key handler. Returns whether speech began. */
    speak(text, { owner = null } = {}) {
      return isTapping() && start(text, owner);
    },
    /** A user-started chapter queue is continuous; no new permission is needed between chapters. */
    speakTour(chapters, { owner = null, fromPart = 0, profile } = {}) {
      return isTapping() && start('', owner, { chapters, fromPart, profile });
    },
    /** A turn from the explicit auto-ask voice mode; same chosen-voice consent rule. */
    readConversation(text, { owner = null } = {}) {
      return hasTapped() && start(text, owner);
    },
    /** Call for each finished reply. Silent unless a person switched on auto-read. */
    readReply(text, { owner = null } = {}) {
      return autoRead && hasTapped() && start(text, owner);
    },
    stop() {
      if (!session) return;
      session = null;
      synth.cancel();
      tell();
    },
    choose(id) {
      const found = voices.find((item) => item.id === id);
      if (!found) return false;
      voice.stop();
      wanted = id;
      chosen = found;
      problem = '';
      tell();
      return true;
    },
    /** Takes any of rate, pitch and volume. Used from the next thing that is read. */
    adjust(changes) {
      settings = Object.fromEntries(Object.keys(GENTLE).map((name) => [name, clamp(changes?.[name] ?? settings[name], RANGES[name], settings[name])]));
      tell();
    },
    setAutoRead(on) {
      autoRead = on === true && isTapping();
      if (!autoRead) voice.stop();
      tell();
      return autoRead;
    },
    /** Calls back with the state on every change. Returns a function that stops that. */
    watch(watcher) {
      watchers.add(watcher);
      return () => watchers.delete(watcher);
    },
    destroy() {
      voice.stop();
      watchers.clear();
      synth?.removeEventListener?.('voiceschanged', refresh);
      for (const name of LEAVING) view?.removeEventListener?.(name, voice.stop);
    },
  };

  // pushState fires none of these, so the page must also call stop() when it navigates.
  const LEAVING = ['pagehide', 'popstate', 'hashchange'];
  if (supported) {
    refresh();
    synth.addEventListener?.('voiceschanged', refresh); // Voices often arrive late.
    for (const name of LEAVING) view.addEventListener(name, voice.stop);
  }
  return voice;
}

let controls = 0;
const SLIDERS = [['rate', 'Speed'], ['pitch', 'Pitch'], ['volume', 'Volume']];
const percent = (value) => `${Math.round(value * 100)}%`;

/** Settings for the voice: { element, destroy }. Put it anywhere in the page. */
export function createVoiceControls(voice, { sample = 'Hello. Let’s drift past the Moon together, slowly and quietly.' } = {}) {
  const noticeId = `guide-voice-notice-${(controls += 1)}`;
  const owner = {};
  let listed = null;

  const picker = el('select', { 'aria-describedby': noticeId, onchange: () => voice.choose(picker.value) });
  const sliders = SLIDERS.map(([name, label]) => {
    const input = el('input', { type: 'range', ...RANGES[name], 'aria-label': label, oninput: () => voice.adjust({ [name]: input.value }) });
    const output = el('output', { 'aria-hidden': 'true' });
    return { name, input, output, row: el('label', { class: 'guide-voice__row' }, el('span', {}, label), input, output) };
  });
  const auto = el('input', { type: 'checkbox', autocomplete: 'off', onchange: () => { auto.checked = voice.setAutoRead(auto.checked); } });
  const tryLabel = el('span');
  const tryIcon = el('span', { class: 'guide-voice__icon' });
  const tryButton = el('button', {
    type: 'button', class: 'button button--quiet',
    onclick: () => (voice.state.owner === owner ? voice.stop() : voice.speak(sample, { owner })),
  }, tryIcon, tryLabel);
  const gentle = el('button', { type: 'button', class: 'button button--quiet', onclick: () => voice.adjust(GENTLE) }, 'Gentle settings');
  const notice = el('p', { id: noticeId, class: 'guide-voice__notice' });
  const agree = el('button', { type: 'button', class: 'button button--quiet guide-voice__agree', 'aria-describedby': noticeId, onclick: () => { voice.choose(voice.state.voiceId); picker.focus(); } }, 'Use this voice anyway');
  const status = el('p', { class: 'guide-voice__status', role: 'status' });
  const settings = el('div', { class: 'guide-voice__settings' },
    el('label', { class: 'guide-voice__row' }, el('span', {}, 'Voice'), picker), notice, agree,
    sliders.map(({ row }) => row),
    el('label', { class: 'guide-voice__check' }, auto, el('span', {}, 'Read replies aloud')),
    el('div', { class: 'guide-voice__actions' }, tryButton, gentle));
  const element = el('fieldset', { class: 'guide-voice' }, el('legend', {}, 'Reading voice'), settings, status);

  const show = (state) => {
    settings.hidden = !state.available;
    const ids = state.voices.map(({ id }) => id).join('\n');
    if (ids !== listed) {
      listed = ids;
      picker.replaceChildren(...state.voices.map(({ id, label }) => el('option', { value: id }, label)));
    }
    picker.value = state.voiceId ?? '';
    notice.textContent = state.notice;
    agree.hidden = !state.needsChoice;
    tryButton.disabled = state.needsChoice;
    for (const { name, input, output } of sliders) {
      input.value = String(state.settings[name]);
      input.setAttribute('aria-valuetext', percent(state.settings[name]));
      output.textContent = percent(state.settings[name]);
    }
    auto.checked = state.autoRead;
    const playing = state.owner === owner;
    tryIcon.replaceChildren(icon(playing ? 'stop' : 'speak'));
    tryLabel.textContent = playing ? 'Stop' : 'Try this voice';
    status.textContent = state.available ? state.problem : 'This browser has no English reading voice.';
  };
  show(voice.state);
  const unwatch = voice.watch(show);
  return {
    element,
    /** Moves to the control that needs a decision. */
    focus() { (voice.state.needsChoice ? agree : picker).focus(); },
    destroy() { unwatch(); if (voice.state.owner === owner) voice.stop(); },
  };
}

/**
 * A Listen / Stop button for one reply: { element, owner, destroy }. `getText` runs on each press.
 * `onNeedsChoice` runs instead of speaking when a person has to agree to an online voice first.
 * Pass `owner` to `readReply()` so this button becomes Stop while its reply is read automatically.
 */
export function createListenButton(voice, getText, { onNeedsChoice = () => {} } = {}) {
  const owner = {};
  const element = el('button', {
    type: 'button', class: 'button button--quiet guide-voice__listen',
    onclick: () => {
      if (voice.state.owner === owner) voice.stop();
      else if (voice.state.needsChoice) onNeedsChoice();
      else voice.speak(getText(), { owner });
    },
  });
  let shown = null;
  const show = ({ available, owner: current }) => {
    element.hidden = !available;
    const playing = current === owner;
    if (playing === shown) return;
    shown = playing;
    element.replaceChildren(icon(playing ? 'stop' : 'speak'), el('span', {}, playing ? 'Stop' : 'Listen'));
  };
  show(voice.state);
  const unwatch = voice.watch(show);
  return { element, owner, destroy() { unwatch(); if (voice.state.owner === owner) voice.stop(); } };
}
