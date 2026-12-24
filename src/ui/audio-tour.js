import { el, icon } from './dom.js';
import { speechParts, GENTLE } from './guide-voice.js';
import { wordCount } from '../data/audio-tour-utils.js';

const clock = (seconds) => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');

export function createAudioTour(voice, { onNeedsChoice = () => {} } = {}) {
  let tour = null, position = 0, chapter = 0, offsets = [], total = 0, opened = false, elapsedWords = [0], shownSources = null, loading = false, loadError = '', generation = 0;
  const owner = () => tour ? 'tour:' + tour.id : null;
  const playing = () => Boolean(tour) && voice.state.owner === owner();
  const trigger = el('button', { type: 'button', class: 'round round--small audio-tour__trigger', 'aria-label': 'Audio tour', 'aria-expanded': 'false', dataset: { key: 'audio-tour' }, onclick: () => {
    if (loading) { cancelPending(); return; }
    if (!tour?.chapters) {
      if (!tour?.load) return;
      const id = tour.id;
      const ticket = ++generation;
      loadError = '';
      try {
        const result = tour.load(() => ticket === generation && id === tour?.id);
        if (typeof result?.then === 'function') {
          loading = true; opened = true; draw();
          const panel = trigger.closest?.('.panel');
          if (panel) panel.scrollTop = 0;
          // A network request may outlive a browser's user activation window.
          // Wait for a fresh, explicit Play tap rather than speaking late.
          result.then(nextTour => {
            if (ticket !== generation || id !== tour?.id) return;
            if (!nextTour?.chapters?.length) throw Error('Tour unavailable');
            loading = false; tour = nextTour; prepare(); draw();
          }).catch(() => {
            if (ticket !== generation || id !== tour?.id) return;
            loading = false; loadError = 'Could not load this tour. Tap the title button to retry; if it still fails, refresh the page.'; draw();
          });
          return;
        }
        if (!result?.chapters?.length) throw Error('Tour unavailable');
        tour = result; opened = false; prepare();
      } catch {
        opened = true; loadError = 'Could not load this tour. Tap the title button to retry; if it still fails, refresh the page.'; draw(); return;
      }
    }
    opened = !opened;
    if (opened && !playing()) play(position === total ? 0 : position);
    else if (!opened && playing()) voice.stop();
    draw();
    // The title is sticky when the rest of the panel has been scrolled. Return
    // to the top so the newly opened player is not hidden above the viewport.
    const panel = trigger.closest?.('.panel');
    if (opened && panel) panel.scrollTop = 0;
  }}, icon('speak'));
  const label = el('p', { class: 'audio-tour__label', role: 'status' });
  const progress = el('progress', { max: 1, value: 0, 'aria-label': 'Tour narration progress' });
  const time = el('p', { class: 'fine' });
  const select = el('select', { 'aria-label': 'Audio tour chapter', onchange: () => play(offsets[Number(select.value)]) });
  const prev = el('button', { type:'button', class:'button button--quiet', 'aria-label':'Previous chapter', onclick:() => play(offsets[Math.max(0,chapter-1)]) }, icon('back'));
  const replay = el('button', { type:'button', class:'button button--quiet', 'aria-label':'Replay chapter', onclick:() => play(offsets[chapter]) }, icon('reset'));
  const toggle = el('button', { type:'button', class:'button button--quiet', onclick:() => playing() ? voice.stop() : play(position === total ? offsets[0] : position) });
  const next = el('button', { type:'button', class:'button button--quiet', 'aria-label':'Next chapter', onclick:() => play(offsets[Math.min(offsets.length-1,chapter+1)]) }, icon('next'));
  const notice = el('p', { class: 'fine' });
  const sources = el('ul', {class:'sources'});
  const references = el('details', {}, el('summary',{},'Chapter sources'), sources);
  const controls = el('div', { class: 'audio-tour', hidden: true }, label, progress, time, select,
    el('div',{class:'audio-tour__controls'},prev,replay,toggle,next), references, notice);
  function play(part) {
    if (!tour?.chapters || loading || part == null) return;
    opened = true;
    if (voice.state.needsChoice) { onNeedsChoice(); return; }
    if (!voice.speakTour(tour.chapters, { owner: owner(), fromPart: part, profile: tour.profile })) return;
    position = part; chapter = offsets.findLastIndex(offset => offset <= position); draw();
  }
  function draw() {
    trigger.hidden = !tour || !voice.state.available;
    trigger.setAttribute('aria-expanded', String(opened));
    trigger.setAttribute('aria-label', tour ? 'Audio tour of ' + tour.name : 'Audio tour');
    trigger.setAttribute('aria-busy', String(loading));
    controls.hidden = !opened || !voice.state.available;
    const ready = Boolean(tour?.chapters);
    for (const node of [progress, time, select, prev, replay, toggle, next, references, notice]) node.hidden = !ready;
    if (!ready) {
      label.textContent = loading ? 'Loading audio tour…' : loadError;
      return;
    }
    const live = playing() && voice.state.progress;
    if (live) { position = live.completed; chapter = live.chapter; }
    const wordsTotal = elapsedWords.at(-1) || 1;
    const wordsDone = elapsedWords[position] || 0;
    const roughTotal = Math.round(tour.estimatedSeconds * GENTLE.rate / voice.state.settings.rate);
    progress.max = wordsTotal; progress.value = wordsDone;
    select.value = String(chapter);
    prev.disabled = chapter <= 0; next.disabled = chapter >= offsets.length-1;
    label.textContent = tour.chapters[chapter]?.title ?? '';
    time.textContent = 'Approx. ' + clock(Math.round(roughTotal * wordsDone / wordsTotal)) + ' / ' + clock(roughTotal) + ' · ' + (chapter+1) + ' of ' + offsets.length + ' chapters' + (tour.authored === false ? ' · Sourced highlights' : '');
    const sourceKey = tour.id + ':' + chapter;
    if (sourceKey !== shownSources) {
      shownSources = sourceKey;
      sources.replaceChildren(...(tour.chapters[chapter]?.sources ?? []).map(s => el('li',{},el('a',{href:s.url,target:'_blank',rel:'noopener noreferrer'},s.title))));
    }
    toggle.textContent = playing() ? 'Pause' : position === total ? 'Replay tour' : 'Play';
    notice.textContent = voice.state.problem || (voice.state.place !== 'device' ? voice.state.notice : '');
  }
  function prepare() {
    total = 0; elapsedWords = [0];
    offsets = (tour?.chapters ?? []).map(c => { const offset = total; for(const part of speechParts(c.text)){total++; elapsedWords.push(elapsedWords.at(-1) + wordCount(part));} return offset; });
    select.replaceChildren(...(tour?.chapters ?? []).map((c,i)=>el('option',{value:i},c.title)));
  }
  function cancelPending() {
    generation++;
    if (loading || loadError) { loading = false; loadError = ''; opened = false; draw(); }
  }
  voice.watch(draw);
  return { trigger, controls, cancelPending,
    show(nextTour) {
      if (nextTour?.id === tour?.id) return;
      cancelPending();
      if (playing()) voice.stop();
      tour = nextTour; position = 0; chapter = 0; total = 0; opened = false; elapsedWords = [0];
      prepare();
      draw();
    },
  };
}
