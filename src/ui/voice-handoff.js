// Shares the one narrator between several Listen buttons, so two texts never
// talk over each other. It only plays speech. It never listens or records.
//
// `narrator` is anything with { available, speaking, speak(text), stop() }.
// narratorFrom() makes one from the atlas's reading voice. Call sync() whenever
// that voice changes.

import { el, icon } from './dom.js';

/**
 * Lets these buttons speak with the voice from createGuideVoice(), so its settings and
 * its consent rule apply here too. `onNeedsChoice` runs instead of speaking while the only
 * voice is online, or may be, and nobody has agreed to it.
 */
export function narratorFrom(guideVoice, { onNeedsChoice = () => {} } = {}) {
  const owner = {};
  const narrator = {
    get available() { return guideVoice.state.available; },
    get speaking() { return guideVoice.state.owner === owner; },
    speak(text) {
      if (guideVoice.state.needsChoice) onNeedsChoice();
      else guideVoice.speak(text, { owner });
    },
    stop() { if (narrator.speaking) guideVoice.stop(); },
  };
  return narrator;
}

export function createVoiceHandoff(narrator) {
  let owner = null;
  const buttons = new Map();

  const draw = (button, { key, title }) => {
    const on = voice.isSpeaking(key);
    button.hidden = !narrator.available;
    button.dataset.speaking = String(on);
    button.setAttribute('aria-label', `${on ? 'Stop reading' : 'Listen to'} ${title}`);
    button.replaceChildren(icon(on ? 'stop' : 'speak'), el('span', {}, on ? 'Stop' : 'Listen'));
  };

  const voice = {
    isSpeaking: (key) => owner === key && narrator.speaking,
    /** Starts this text, or stops it if it is the one being read. Anything else stops first. */
    toggle({ key, text }) {
      if (voice.isSpeaking(key)) return voice.stop();
      narrator.speak(text);
      owner = narrator.speaking ? key : null;
      return voice.sync();
    },
    /** Stops only speech that was started here, so it cannot cut off another feature. */
    stop() {
      if (owner !== null && narrator.speaking) narrator.stop();
      owner = null;
      voice.sync();
    },
    sync() {
      if (!narrator.speaking) owner = null;
      for (const [button, item] of buttons) {
        if (button.isConnected || !item.seen) draw(button, item);
        else buttons.delete(button);
        item.seen ||= button.isConnected;
      }
    },
    /** A Listen / Stop button. getText runs on each press, so it reads the current level. */
    button({ key, title, getText }) {
      const button = el('button', { type: 'button', class: 'button button--quiet listen', dataset: { key: 'listen' }, onclick: () => voice.toggle({ key, text: getText() }) });
      buttons.set(button, { key, title, seen: false });
      draw(button, { key, title });
      return button;
    },
  };
  return voice;
}
