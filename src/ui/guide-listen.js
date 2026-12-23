// Lets someone ask a question by voice, only when the browser can turn speech
// into words on this device. If it cannot, typing is the only way, and there is
// no online fallback.
//
// The microphone is used after a press and a fresh check, never before. Atlas
// gets words, not sound. The words go into the question box for the person to
// change and send by default. An explicit spoken-turn option can submit locally. Nothing is sent to an external service, searched or kept from here.

import { el } from './dom.js';

const HEARD_CHARS = 300;
const TYPE_INSTEAD = 'You can still type your question.';

const PHASES = Object.freeze({
  idle: '',
  checking: 'Checking that your browser can listen on this device…',
  starting: 'Waiting for the microphone. Your browser may ask you first.',
  listening: 'Listening. Press Finish when you are done.',
  finishing: 'Turning that into words…',
  installing: 'Your browser is getting the language pack. This may take a while.',
  unavailable: `This browser cannot turn speech into words on this device. ${TYPE_INSTEAD}`,
});

const NOTHING_HEARD = `Nothing was heard. Try again, or type your question.`;
const ERRORS = Object.freeze({
  'no-speech': NOTHING_HEARD,
  'audio-capture': `No microphone was found. ${TYPE_INSTEAD}`,
  'not-allowed': `The microphone is not allowed here. ${TYPE_INSTEAD}`,
  'service-not-allowed': `Your browser does not allow listening here. ${TYPE_INSTEAD}`,
  'language-not-supported': `Your browser cannot listen in this language on this device. ${TYPE_INSTEAD}`,
  network: `Your browser could not listen without the internet, so Atlas stopped. ${TYPE_INSTEAD}`,
});

// Older browsers accept any property on the object, so setting processLocally
// there looks fine and does nothing. Only a built-in one counts.
const staysLocal = (Recognition) => typeof Recognition === 'function'
  && typeof Recognition.available === 'function' && 'processLocally' in (Recognition.prototype ?? {});

const tidy = (text) => [...text.normalize('NFC').replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, HEARD_CHARS).join('');

function within(promise, limitMs, late) {
  let timer;
  const limit = new Promise((resolve) => { timer = setTimeout(resolve, limitMs, late); });
  return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
}

/**
 * const listening = createGuideListening({ voice });
 * listening.start(onWords);  // inside a click; onWords gets the finished text
 * listening.finish();        // keep the words so far
 * listening.cancel();        // drop them: on navigation, on close, before other speech
 *
 * `voice` is from createGuideVoice(). `hush` silences anything else that is talking.
 */
export function createGuideListening({
  view = globalThis.window, languages, voice = null, hush = () => {}, checkMs = 5000, listenMs = 20_000, settleMs = 5000,
} = {}) {
  const Recognition = [view?.SpeechRecognition, view?.webkitSpeechRecognition].find(staysLocal);
  const own = view?.navigator?.language;
  const wanted = languages ?? [...new Set([/^en(-|$)/i.test(own) ? own : 'en-US', 'en-US'])];
  const watchers = new Set();
  let phase = 'idle';
  let message = '';
  let offer = null; // The language whose pack could be downloaded, once a check has said so.
  let session = null;
  let ended = false;

  // Fails closed: without proof of a real press, nothing starts.
  const isTapping = () => view?.navigator?.userActivation?.isActive === true;

  function show(next, text = PHASES[next]) {
    phase = next;
    message = text;
    for (const watcher of [...watchers]) watcher(listening.state);
  }

  /** The best answer for the wanted languages. Only the exact word "available" means yes. */
  async function inspect() {
    const found = new Map();
    for (const language of wanted) {
      let answer;
      try { answer = await Recognition.available({ langs: [language], processLocally: true }); } catch { answer = 'unsure'; }
      if (answer === 'available') return { answer, language };
      if (!found.has(answer)) found.set(answer, language);
    }
    const answer = ['downloadable', 'downloading', 'unsure'].find((name) => found.has(name)) ?? 'unavailable';
    return { answer, language: found.get(answer) };
  }

  function release(recognition) {
    try { recognition?.abort(); } catch { /* It had already stopped. */ }
  }

  function settle(mine, text, words = '') {
    if (session !== mine) return;
    session = null;
    clearTimeout(mine.timer);
    show('idle', text);
    if (words) mine.onWords?.(words);
  }

  const deliver = (mine) => settle(mine, mine.heard ? 'Check the words and change anything that is wrong. Then send your question.' : NOTHING_HEARD, mine.heard);

  function listen(mine, language) {
    let recognition;
    try {
      recognition = new Recognition();
      recognition.lang = language;
      recognition.processLocally = true;
      if (recognition.processLocally !== true) throw new Error('Not on this device');
      Object.assign(recognition, { continuous: false, interimResults: true, maxAlternatives: 1 });
    } catch {
      session = null;
      show('unavailable');
      return false;
    }
    mine.recognition = recognition;
    recognition.addEventListener('start', () => {
      if (session !== mine) { release(recognition); return; } // It was cancelled while the browser was asking.
      mine.timer = setTimeout(() => listening.finish(), listenMs);
      show('listening');
    });
    recognition.addEventListener('result', ({ results }) => {
      if (session !== mine) return;
      mine.heard = tidy(Array.from(results ?? [], (result) => result?.[0]?.transcript ?? '').join(' '));
      show(phase);
    });
    recognition.addEventListener('error', ({ error }) => {
      if (session !== mine) return;
      settle(mine, error === 'aborted' ? '' : ERRORS[error] ?? `Listening stopped unexpectedly. ${TYPE_INSTEAD}`);
      release(recognition);
    });
    recognition.addEventListener('end', () => deliver(mine));
    show('starting');
    try {
      recognition.start();
    } catch {
      settle(mine, `Listening could not start. ${TYPE_INSTEAD}`);
      release(recognition);
      return false;
    }
    return true;
  }

  const listening = {
    get state() {
      // `active` covers the whole attempt, from the check to the last word. Nothing should speak then.
      return { supported: Boolean(Recognition), active: Boolean(session), phase, message, heard: session?.heard ?? '', offer };
    },
    /** Call from a click. Checks for on-device support every time, then listens. */
    async start(onWords) {
      if (!Recognition || ended || phase !== 'idle' || !isTapping()) return false;
      const mine = { onWords, heard: '', recognition: null, timer: undefined };
      session = mine;
      offer = null;
      voice?.stop(); // Otherwise the microphone hears Atlas.
      hush();
      show('checking');
      const { answer, language } = await within(inspect(), checkMs, { answer: 'unsure' });
      if (session !== mine) return false; // Cancelled while checking.
      if (answer === 'available' && !view.document?.hidden) return listen(mine, language);

      session = null;
      if (answer === 'downloadable' && typeof Recognition.install === 'function') {
        offer = language;
        show('idle', `Your browser needs a language pack before it can listen on this device. ${TYPE_INSTEAD}`);
      } else if (answer === 'downloading') show('idle', `Your browser is still getting its language pack. Try again soon. ${TYPE_INSTEAD}`);
      else if (answer === 'unsure') show('idle', `Atlas could not check whether your browser can listen on this device. ${TYPE_INSTEAD}`);
      else if (answer === 'available') show('idle');
      else show('unavailable');
      return false;
    },
    finish() {
      if (phase !== 'listening') { listening.cancel(); return; }
      const mine = session;
      clearTimeout(mine.timer);
      mine.timer = setTimeout(() => { deliver(mine); release(mine.recognition); }, settleMs);
      show('finishing');
      try { mine.recognition.stop(); } catch { deliver(mine); }
    },
    cancel() {
      if (!session) return;
      const { recognition, timer } = session;
      session = null;
      clearTimeout(timer);
      release(recognition);
      show('idle');
    },
    /** Call from its own click, after `state.offer` appears. Never starts the microphone. */
    async install() {
      if (!offer || ended || phase !== 'idle' || !isTapping()) return false;
      const language = offer;
      offer = null;
      show('installing');
      let done = false;
      try { done = await Recognition.install({ langs: [language], processLocally: true }) === true; } catch { /* Reported below. */ }
      if (!done) offer = language;
      show('idle', done ? 'The language pack is ready. Press “Ask by voice” when you want to talk.' : `The language pack could not be added. ${TYPE_INSTEAD}`);
      return done;
    },
    /** Calls back with the state on every change. Returns a function that stops that. */
    watch(watcher) {
      watchers.add(watcher);
      return () => watchers.delete(watcher);
    },
    destroy() {
      listening.cancel();
      ended = true;
      watchers.clear();
      unwatchVoice?.();
      for (const name of LEAVING) view?.removeEventListener?.(name, listening.cancel);
      view?.document?.removeEventListener?.('visibilitychange', whenHidden);
    },
  };

  // pushState fires none of these, so the page must also call cancel() when it navigates.
  const LEAVING = ['pagehide', 'popstate', 'hashchange'];
  const whenHidden = () => { if (view.document.hidden) listening.cancel(); };
  let unwatchVoice = null;
  if (Recognition) {
    for (const name of LEAVING) view.addEventListener?.(name, listening.cancel);
    view.document?.addEventListener?.('visibilitychange', whenHidden);
    unwatchVoice = voice?.watch(({ speaking }) => { if (speaking) listening.cancel(); });
  }
  return listening;
}

/**
 * The microphone button for a question box: { element, destroy }.
 * `field` is the box people already type in. Its form is never submitted from here.
 */
export function createTalkControls(listening, { field, onWords = () => {}, isAutomatic = () => false }) {
  const take = (words) => {
    const typed = field.value.trim();
    const text = typed ? `${typed} ${words}` : words;
    field.value = field.maxLength > 0 ? text.slice(0, field.maxLength) : text;
    // Speech can end by itself, so leave someone alone if they have moved on.
    const at = document.activeElement;
    if (!at || at === document.body || element.contains?.(at)) {
      field.focus();
      field.setSelectionRange?.(field.value.length, field.value.length);
    }
    onWords(isAutomatic() ? words : field.value);
  };

  const main = el('button', {
    type: 'button', class: 'button button--quiet',
    onclick: async () => {
      const { phase } = listening.state;
      if (phase === 'listening') listening.finish();
      else if (phase !== 'idle') listening.cancel();
      else {
        await listening.start(take);
        if (listening.state.phase === 'unavailable') field.focus(); // This button has just gone.
      }
    },
  });
  const cancel = el('button', { type: 'button', class: 'button button--quiet', onclick: () => { listening.cancel(); main.focus(); } }, 'Cancel');
  const heard = el('p', { class: 'guide-talk__heard', 'aria-hidden': 'true' }); // Not read out, or the microphone would hear it.
  const packText = el('p');
  const pack = el('div', { class: 'guide-talk__pack' }, packText,
    el('button', { type: 'button', class: 'button button--quiet', onclick: () => { listening.install(); field.focus(); } }, 'Download language pack')); // Typing works while it downloads.
  const privacy = el('p', { class: 'guide-talk__privacy' },
    'Your browser turns your voice into words on this device. Atlas does not keep the sound. Normally you review and send the words; optional voice conversation asks automatically. Leave out names and private details.');
  const status = el('p', { class: 'guide-talk__status', role: 'status' });
  const element = el('div', { class: 'guide-talk' }, el('div', { class: 'guide-talk__actions' }, main, cancel), status, heard, pack, privacy);

  const show = (state) => {
    element.hidden = !state.supported;
    element.dataset.phase = state.phase;
    main.hidden = state.phase === 'unavailable' || state.phase === 'installing';
    main.textContent = { idle: 'Ask by voice', listening: 'Finish' }[state.phase] ?? 'Stop';
    cancel.hidden = state.phase !== 'listening';
    heard.textContent = state.heard;
    heard.hidden = !state.heard;
    pack.hidden = !state.offer;
    packText.textContent = state.offer ? `The ${state.offer} pack is a separate download that your browser gets from its maker. It may be large.` : '';
    privacy.hidden = state.phase === 'unavailable';
    if (status.textContent !== state.message) status.textContent = state.message;
  };
  show(listening.state);
  const unwatch = listening.watch(show);
  return { element, destroy() { unwatch(); listening.cancel(); } };
}
