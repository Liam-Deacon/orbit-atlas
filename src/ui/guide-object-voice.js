// "Listen to Neptune" and "Stop", for whichever planet, moon, star or article is
// open. It uses the guide's voice, so the person's voice, speed, pitch and volume
// settings apply here too.

import { contentFor } from '../data/catalog.js';
import { el, icon } from './dom.js';

const sentence = (text) => (/[.!?…]["'”’)]*$/.test(text) ? text : `${text}.`);

/** What to say about a catalog entry at one reading level, matching what the panel shows. */
export function describeObject(entry, level) {
  const { text, wow, evidence } = contentFor(entry, level);
  const idea = entry.hypothetical && 'This is just an idea. It is not proven, and not a real place to visit';
  return { id: entry.id, name: entry.name, text: [entry.name, idea, text, wow, evidence].filter(Boolean).map(sentence).join(' ') };
}

/**
 * const objectVoice = createObjectVoice(voice);                          // once
 * actions.append(objectVoice.show(describeObject(entry, state.level)));  // on every render
 *
 * `show` takes any { id, name, text }, so articles and story steps work as well.
 * Drawing the same thing again does not interrupt it. Showing something else does.
 * `onNeedsChoice` runs instead of speaking when a person has to agree to an online voice first.
 */
export function createObjectVoice(voice, { onNeedsChoice = () => {} } = {}) {
  let item = null;
  const owner = () => item && `object:${item.id}`;
  const isPlaying = () => Boolean(item) && voice.state.owner === owner();

  const button = el('button', {
    type: 'button', class: 'button button--quiet', dataset: { key: 'object-voice' }, // The panel uses this key to put focus back.
    onclick: () => {
      if (isPlaying()) voice.stop();
      else if (voice.state.needsChoice) onNeedsChoice();
      else if (item) voice.speak(item.text, { owner: owner() });
    },
  });
  const notice = el('p', { class: 'guide-object-voice__notice' });
  const status = el('p', { class: 'guide-object-voice__status', role: 'status' });
  const element = el('div', { class: 'guide-object-voice' }, button, notice, status);
  let drawn = null;

  const draw = (state) => {
    element.hidden = !item || !state.available;
    if (!item) return;
    const playing = isPlaying();
    const label = playing ? 'Stop' : `Listen to ${item.name}`;
    if (label !== drawn) button.replaceChildren(icon(playing ? 'stop' : 'speak'), el('span', {}, label));
    drawn = label;
    // The voice settings may be out of sight here, so say so if words could leave the device.
    const place = state.voices.find(({ id }) => id === state.voiceId)?.place;
    notice.textContent = place === 'device' ? '' : state.notice;
    if (status.textContent !== state.problem) status.textContent = state.problem;
  };

  const unwatch = voice.watch(draw);
  draw(voice.state);
  return {
    element,
    show(next) {
      const changed = next?.id !== item?.id || next?.text !== item?.text;
      if (changed && isPlaying()) voice.stop();
      item = next ?? null;
      draw(voice.state);
      return element;
    },
    destroy() {
      if (isPlaying()) voice.stop();
      unwatch();
    },
  };
}
