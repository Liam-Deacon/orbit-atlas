// Ask the Atlas: the conversation window.
// Questions are answered by guide-search.js from the atlas's own pages. The
// conversation lives in this module's memory, is capped, and is gone on reload.
// Every piece of text is added as a text node, so nothing in it can become markup.

import { LEVELS, routeToHash } from '../data/catalog.js';
import { buildGuideContent, labFor } from '../data/guide-index.js';
import { MAX_QUESTION, answerQuestion, contextFor, createGuide, nextQuestions, sourceKind, topicOnPage } from '../lib/guide-search.js';
import { describeResearch } from '../lib/guide-research.js';
import { el, icon } from './dom.js';
import { createTalkControls } from './guide-listen.js';
import { createLocalAsrControls } from './guide-local-asr.js';
import { createResearchPanel } from './guide-research-panel.js';
import { createListenButton, createVoiceControls } from './guide-voice.js';

export const MAX_TURNS = 12;
const EXAMPLES = {
  little: ['What is a black hole?', 'How big was T. rex?', 'How many moons does Saturn have?'],
  junior: ['Why is Mars red?', 'What killed the dinosaurs?', 'What will happen to the Sun?'],
  teen: ['How do we find exoplanets?', 'What is Jupiter made of?', 'Compare Venus and Mars'],
  science: ['How did the Moon form?', 'What is redshift?', 'How do we know the Big Bang happened?'],
};
const OLDER = {
  older: ['Written for older readers', 'The page may show this only in an older reading mode.'],
  science: ['From the Science notes', 'The page shows this in Science mode.'],
};
const FAILED = {
  cancelled: 'Stopped.',
  timeout: 'That took too long, so it was stopped.',
  busy: 'Another summary is still being written.',
  'not-ready': 'The browser’s model is not ready.',
};

// ---- Showing the exact section -------------------------------------------------------

const clean = (text) => (text ?? '').replace(/\s+/g, ' ').trim();

/** Opens the right part of a page that is already on screen, then moves focus to it. */
export function revealSection(root, { pick = null, press = [], reveal = [] } = {}) {
  if (!root) return null;
  const menu = pick && [...root.querySelectorAll('select')].find((node) => node.getAttribute('aria-label') === pick.label);
  if (menu) {
    menu.value = pick.value;
    menu.dispatchEvent(new Event('change'));
  }
  for (const label of press.map(clean)) {
    const button = [...root.querySelectorAll('button')].find((node) => clean(node.getAttribute('aria-label')) === label || clean(node.textContent) === label);
    if (button && button.getAttribute('aria-expanded') !== 'true' && button.getAttribute('aria-pressed') !== 'true') button.click();
  }
  const nodes = [...root.querySelectorAll('h2, h3, h4, h5, summary, dt, strong, p, img, svg')];
  for (const text of reveal.map(clean)) {
    const target = nodes.find((node) => clean(node.textContent) === text || clean(node.getAttribute('aria-label') ?? node.getAttribute('alt')) === text);
    if (!target) continue;
    for (let node = target; node && node !== root; node = node.parentElement) if (node.tagName === 'DETAILS') node.open = true;
    if (target.tagName !== 'SUMMARY') target.setAttribute('tabindex', '-1');
    target.classList.add('guide-target');
    target.addEventListener('blur', () => target.classList.remove('guide-target'), { once: true });
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'center' });
    return target;
  }
  return null;
}

const hashFor = (route) => (route.view === 'article'
  ? `#encyclopedia/${route.category}${route.id ? `/${route.id}` : ''}`
  : routeToHash({ mode: route.view, id: route.id, step: route.step ?? 0 }));

const chip = (label, onclick) => el('button', { type: 'button', class: 'button button--quiet guide__chip', onclick }, label);
const chips = (title, items) => items.length > 0 && el('div', { class: 'guide__chips', role: 'group', 'aria-label': title }, el('p', { class: 'guide__small' }, title), items);
const external = ({ title, url }) => el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, title, el('span', { class: 'sr' }, ' (opens another website in a new tab)'));

/**
 * `openArticle(category, id)`, `openPlace(id)` and `openStory(id, step)` go to a page
 * and return the element that shows it. `articles` is the encyclopedia's live table.
 *
 * Four extras are optional, and the guide works in full without them:
 * `voice`      from createGuideVoice(). Reads a reply when asked. Replaces `narrator` here.
 * `listening`  from createGuideListening(). Adds a microphone button, only in browsers that can
 *              turn speech into words on the device. It stays off until that button is pressed.
 * `research`  from createGuideResearch(). Adds a search outside the atlas, off until used.
 * `loadModel`  loads the code for on-device summaries. It runs when the window first opens
 *              in a mode that offers them, never at startup, and downloads no model.
 *
 * `loadCollectors` brings the words of pages that are not downloaded with the atlas. It runs
 * when the window first opens. `openArticle` may return a promise for such a page.
 */
export function installGuide({
  getLevel, setLevel, openArticle, openPlace, openStory, articles, categoryFor, collectors = [], loadCollectors = null,
  narrator = null, voice = null, listening = null, localAsr = null, research = null, suspendView = () => {}, resumeView = () => {}, model = null,
  loadModel = async () => (await import('../lib/guide-model.js')).createOnDeviceModel(),
}) {
  let guide = null;
  let turns = [];
  let context = null;
  let suggestFor = null;
  let modelState = null;
  let modelCheck = null;
  let download = null;
  let job = null;
  let speaking = null;
  let turnCount = 0;

  let openedFrom = null;
  let pages = { state: loadCollectors ? 'waiting' : 'done', collectors: [] };

  /** The index is built the first time the window opens, not while the app starts. */
  const ready = () => { guide ??= createGuide(buildGuideContent({ articles, categoryFor, collectors: [...collectors, ...pages.collectors] })); return guide; };

  /** Adds the pages that are downloaded separately. Until then, and if that fails, the rest still works. */
  async function addPages() {
    if (pages.state !== 'waiting') return;
    pages.state = 'loading';
    try {
      pages = { state: 'done', collectors: await loadCollectors() };
      guide = null;
      ready();
    } catch {
      pages.state = 'waiting'; // The next opening tries again.
    }
    const turn = turns.at(-1);
    if (!turn) {
      if (!context && dialog.open) { startFrom(openedFrom); drawSubject(); }
      return;
    }
    // Somebody was quick to ask. Look again, and only now decide whether the atlas has no answer.
    const { searchLater } = turn;
    turn.searchLater = false;
    if (turn.answer.kind !== 'answer' && pages.state === 'done') {
      answerAgain(turn, { search: searchLater });
      drawSubject();
    } else if (searchLater && dialog.open) offerOutside(turn.answer);
  }
  const topicName = (id) => guide?.content.topics.get(id)?.name ?? '';
  const touch = () => window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const quotesOnly = () => getLevel() === 'little';

  // ---- Fixed parts of the window

  const title = el('h2', { id: 'guide-title', tabindex: '-1' }, 'Ask the Atlas');
  const mode = el('select', { 'aria-label': 'Reading mode for answers', onchange: () => setLevel(mode.value) },
    LEVELS.map((level) => el('option', { value: level.id }, level.ages ?? level.name)));
  const clear = el('button', { type: 'button', class: 'button button--quiet guide__clear', onclick: reset }, 'Clear');
  const head = el('div', { class: 'dialog__head' }, title,
    el('div', { class: 'guide__tools' }, mode, clear,
      el('button', { type: 'button', class: 'round round--small', 'aria-label': 'Close Ask the Atlas', onclick: () => close() }, icon('close'))));
  const intro = el('div', { class: 'guide__intro' });
  const answers = el('div', { class: 'guide__answers' });
  const status = el('p', { class: 'sr', role: 'status' });
  const privacy = el('p', { class: 'guide__small', id: 'guide-privacy' });

  // Outside search and the reading voice stay folded away until someone wants them.
  // A search can finish late, so its result is not read out over someone who is speaking.
  const readResult = (result) => { if (!listening?.state.active && !localAsr?.state.active) voice?.readReply(describeResearch(result)); };
  const panel = research && createResearchPanel({ research, getLevel, onAutomatic: drawPrivacy, onResult: readResult });
  const outside = panel && el('details', { class: 'grownups guide__outside' }, el('summary', {}, 'Search outside the atlas (optional)'), panel.element);
  const voiceControls = voice && createVoiceControls(voice);
  const voiceFold = voice && el('details', { class: 'grownups guide__voice' }, el('summary', {}, 'Reading voice'), voiceControls.element);
  const input = el('input', {
    id: 'guide-question', type: 'text', maxlength: MAX_QUESTION, autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'send',
    placeholder: 'Ask about space, Earth or dinosaurs', 'aria-describedby': 'guide-privacy',
  });
  // Optional turn-taking voice mode. Each turn still requires an intentional mic press.
  // No automatic outside search is performed with recognized speech.
  const spokenTurn = listening?.state.supported && voice && el('input', {type:'checkbox', autocomplete:'off'});
  const spokenTurnLabel = spokenTurn && el('label', { class:'guide-talk__privacy' }, spokenTurn, ' Ask and read the answer automatically (one microphone press per turn)');
  const receiveWords = (words) => {
    if (!spokenTurn?.checked || !dialog.open || !clean(words)) return;
    if (!voice.state.available || voice.state.needsChoice) { chooseVoice(); return; }
    const question=input.value.trim()||words;
    input.value = '';
    ask(question, { voiceTurn:true });
  };
  // Folding this away turns the microphone off, so it is never on without its sign and Stop button.
  const talkFold = listening?.state.supported && el('details', { class: 'grownups guide__talk', ontoggle: () => { if (!talkFold.open) listening.cancel(); } },
    el('summary', {}, 'Ask by voice (optional)'), spokenTurnLabel, createTalkControls(listening, { field: input, onWords: receiveWords, isAutomatic: () => Boolean(spokenTurn?.checked) }).element);
  // Many phone/tablet browsers cannot certify that Web Speech recognition is local.
  // Do not fall back silently to a network recognition service. Device keyboard
  // dictation is controlled by the OS, not Atlas; explain that distinction.
  const talkUnavailable = listening && !listening.state.supported && !localAsr?.state.supported && el('details', {class:'grownups guide__talk'},
    el('summary',{},'Ask by voice (optional)'),
    el('p',{class:'guide-talk__privacy'},'Private in-app listening is unavailable on this browser. You can still type a question and hear the answer. Your keyboard may offer dictation, subject to your device’s privacy settings.'));
  const busyViews=new Set();
  function setViewBusy(owner,on){
    const before=busyViews.size;
    if(on)busyViews.add(owner);else busyViews.delete(owner);
    if(!before&&busyViews.size)suspendView();
    else if(before&&!busyViews.size)resumeView();
  }
  localAsr?.watch(st=>setViewBusy('mic',st.phase==='loading'||st.phase==='processing'));
  const localAutomatic = localAsr?.state.supported && voice && el('input',{type:'checkbox',autocomplete:'off'});
  const localFold = localAsr?.state.supported && el('details',{class:'grownups guide__talk guide__local-asr',ontoggle:()=>{if(!localFold.open&&localAsr.state.phase!=='unloaded')localAsr.unload();}},
    el('summary',{},'Experimental local microphone (optional)'),
    localAutomatic && el('label',{class:'guide-talk__privacy'},localAutomatic,' Ask and read an answer automatically (one recording per turn)'),
    createLocalAsrControls(localAsr,{field:input,automatic:()=>Boolean(localAutomatic?.checked),onWords:words=>{
      if(!dialog.open||!clean(words))return;
      if(!voice.state.available||voice.state.needsChoice){chooseVoice();return}
      input.value='';ask(words,{voiceTurn:true});
    }}));
  const log = el('div', { class: 'dialog__body guide__log', role: 'region', 'aria-label': 'Conversation', tabindex: '0' }, intro, answers, outside, voiceFold, talkFold, talkUnavailable, localFold);

  /** Says what leaves the device, and changes as soon as that does. */
  function drawPrivacy() {
    const reader = voice?.state;
    const online = Boolean(reader?.available) && !reader.needsChoice && reader.place !== 'device';
    privacy.classList.toggle('guide__sends', Boolean(panel?.automatic || online)); // Then small screens keep it in view.
    privacy.textContent = [
      panel?.automatic
        ? `Looked up on this device first. Automatic search is on, so if the atlas has no answer, words from your question go to ${panel.destinations}.`
        : 'Looked up on this device.',
      online && `The voice you chose ${reader.place === 'remote' ? 'sends' : 'may send'} the words it reads to an online speech service.`,
      panel?.automatic || online ? 'Your questions are not saved.' : `Your questions are not saved${panel ? ', and nothing is sent unless you search outside the atlas' : ' or sent'}.`,
    ].filter(Boolean).join(' ');
  }
  drawPrivacy();
  voice?.watch(drawPrivacy);

  const subject = el('div', { class: 'guide__subject', hidden: true });
  const form = el('form', { class: 'guide__form', onsubmit: submit }, subject,
    el('div', { class: 'guide__row' }, el('label', { class: 'sr', for: input.id }, 'Your question'), input, el('button', { type: 'submit', class: 'button button--amber' }, 'Ask')),
    privacy);
  const dialog = el('dialog', { class: 'dialog guide', 'aria-labelledby': title.id }, head, log, form, status);
  document.body.append(dialog);

  const say = (text) => { status.textContent = text; };

  // ---- Moving to a page

  function go(route, section) {
    close();
    const root = route.view === 'article' ? openArticle(route.category, route.id) : route.view === 'story' ? openStory(route.id, route.step ?? 0) : openPlace(route.id);
    if (typeof root?.then === 'function') root.then((page) => revealSection(page, section));
    else revealSection(root, section);
  }

  /** A real link, so it can be copied or opened in a new tab. A plain click stays in the app. */
  const pageLink = (route, label, section) => el('a', {
    href: hashFor(route),
    onclick: (event) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      go(route, section);
    },
  }, label);

  // ---- One answer

  function passageNode(answer, passage, number) {
    const [older, where] = OLDER[passage.writtenFor] ?? [];
    const place = [passage.topicName, passage.heading === passage.topicName ? '' : passage.heading].filter(Boolean).join(' › ');
    const plain = answer.level === 'little';
    return el('li', { class: 'guide__passage', tabindex: '-1' },
      passage.added && el('p', { class: 'guide__small' }, 'Also in the Science notes'),
      passage.lead && el('p', { class: 'guide__lead' }, passage.lead),
      el('blockquote', {}, passage.before && '… ', passage.quote, passage.after && ' …'),
      el('p', { class: 'guide__where' }, el('span', { class: 'guide__number' }, `[${number}]`), ' ', pageLink(passage.route, place, passage), older && el('span', { class: 'guide__tag' }, older)),
      where && el('p', { class: 'guide__small' }, where),
      passage.status && el('p', { class: `evidence evidence--${passage.status.id}` }, el('b', {}, passage.status.label), !plain && passage.status.text && el('span', {}, passage.status.text)),
      !plain && passage.method && el('p', { class: 'guide__small' }, `How this is known: ${passage.method}`),
      (!plain || passage.mustSay) && passage.note && el('p', { class: 'guide__small guide__note' }, passage.note));
  }

  /** Citations are copied from the pages quoted, and say which quote each one belongs to. */
  function sourcesNode(answer) {
    const science = answer.level === 'science';
    const numbers = (list) => `cited for ${list.map((n) => `[${n}]`).join(' ')}`;
    const lab = science && labFor(guide.content.topics.get(answer.passages[0].topic));
    const more = lab && !answer.passages.some((passage) => passage.topic === lab.topic) ? lab.sources.filter((source) => !answer.sources.some(({ url }) => url === source.url)) : [];
    return el('details', { class: 'grownups guide__sources', open: science },
      el('summary', {}, `Sources (${answer.sources.length})`),
      el('p', { class: 'guide__small' }, 'The quotes are the atlas’s own words. These are the pages its entries cite. The links leave the atlas.'),
      el('ul', {}, answer.sources.map((source) => el('li', {}, external(source), el('small', {}, `${source.kind.label} · ${numbers(source.passages)}`)))),
      more.length > 0 && [
        el('p', { class: 'guide__small' }, 'Further reading, not used in the quotes above: ', pageLink(lab.route, `Science Lab, ${topicName(lab.topic)}`)),
        el('ul', {}, more.map((source) => el('li', {}, external(source), el('small', {}, sourceKind(source.url).label)))),
      ]);
  }

  function drawTurn(turn) {
    const { answer } = turn;
    turn.heading = el('h3', { class: 'guide__question', tabindex: '-1' }, el('span', { class: 'sr' }, 'You asked: '), answer.question);
    turn.passages = answer.passages.map((passage, i) => passageNode(answer, passage, i + 1));
    turn.voice?.destroy();
    turn.voice = voice && answer.passages.length > 0 ? createListenButton(voice, () => spoken(answer), { onNeedsChoice: chooseVoice }) : null;
    turn.listen = !voice && narrator && answer.passages.length > 0 && el('button', { type: 'button', class: 'button button--quiet', onclick: () => listen(turn) });
    turn.summary = el('div', { class: 'guide__summary' });
    const followUps = answer.followUps.map((question) => chip(question, () => ask(question, { from: answer.context })));
    const related = answer.related.map((item) => el('li', {}, pageLink(item.route, item.name), el('small', {}, item.kind)));
    const node = el('article', { class: `guide__turn guide__turn--${answer.kind}` },
      turn.heading,
      answer.corrected.length > 0 && el('p', { class: 'guide__small' }, `I read ${answer.corrected.map(({ from, to }) => `“${from}” as “${to}”`).join(' and ')}.`),
      answer.followsFrom && el('p', { class: 'guide__small' }, `Still talking about ${answer.followsFrom}. `,
        el('button', { type: 'button', class: 'guide__link', onclick: () => ask(answer.question, { from: turn.from, wide: true }) }, 'Search everything instead')),
      el('p', { class: 'guide__message' }, answer.message),
      answer.hypothetical && el('p', { class: 'idea' }, el('b', {}, 'Just an idea.'), ' Not proven, and not a real place to visit.'),
      turn.passages.length > 0 && el('ol', { class: 'guide__passages' }, turn.passages),
      answer.sources.length > 0 && sourcesNode(answer),
      el('div', { class: 'guide__actions' }, turn.voice?.element, turn.listen, answer.objects.map(({ id, name }) => chip(`Fly to ${name}`, () => go({ view: 'place', id })))),
      turn.summary,
      chips(`Ask more about ${answer.subject?.name}`, followUps),
      related.length > 0 && el('details', { class: 'grownups', open: answer.kind !== 'answer' },
        el('summary', {}, answer.relatedIsMatch ? 'Related pages' : 'Places to start'), el('ul', { class: 'guide__related' }, related)));
    if (turn.node) turn.node.replaceWith(node);
    else answers.append(node);
    turn.node = node;
    drawSummary(turn);
    narratorChanged();
  }

  // ---- Asking

  function submit(event) {
    event.preventDefault();
    ask(input.value, { typed: true });
  }

  function ask(question, { from = context, wide = false, typed = false, voiceTurn = false } = {}) {
    if (!clean(question)) {
      input.focus();
      return;
    }
    stopWork();
    const answer = answerQuestion(ready(), question, { level: getLevel(), context: from, wide });
    const waiting = pages.state === 'loading';
    const turn = { id: turnCount += 1, from, wide, answer, node: null, ai: null, voice: null, searchLater: waiting && !voiceTurn };
    turns.push(turn);
    while (turns.length > MAX_TURNS) drop(turns.shift());
    context = answer.context;
    suggestFor = null;
    drawTurn(turn);
    drawSubject();
    if (typed) input.value = '';
    // A keyboard stays ready for the next question. On touch it would cover the answer.
    if (typed && !touch()) input.focus();
    else turn.heading.focus({ preventScroll: true });
    turn.node.scrollIntoView({ block: 'start' });
    announce(answer);
    offerOutside(answer, { search: !voiceTurn && !waiting });
    if (voiceTurn) voice?.readConversation(spoken(answer), { owner: turn.voice?.owner });
    else voice?.readReply(spoken(answer), { owner: turn.voice?.owner }); // Silent unless "Read replies aloud" is on.
  }

  function drop(turn) {
    turn.voice?.destroy();
    turn.node.remove();
  }

  /**
   * Only a plain "not in the atlas" may search by itself, and only if a person switched that
   * on, because that is what the switch says. After an answer the words are just filled in.
   */
  function offerOutside(answer, { search = true } = {}) {
    if (!panel) return;
    const missing = answer.kind === 'none';
    if (missing && search) panel.offer(answer.question);
    else panel.suggest(['help', 'clarify'].includes(answer.kind) ? '' : answer.question);
    // The youngest readers are not steered towards other websites, unless a search was switched on.
    if (missing && (!quotesOnly() || panel.automatic)) outside.open = true;
  }

  const announce = (answer) => say([answer.message, answer.passages[0] && [answer.passages[0].lead, answer.passages[0].quote].filter(Boolean).join(': ')].filter(Boolean).join(' '));

  function refreshLast() {
    const turn = turns.at(-1);
    // Changing the reading mode is not a new question, so it never starts an outside search.
    if (turn && turn.answer.level !== getLevel()) answerAgain(turn);
  }

  function answerAgain(turn, { search = false } = {}) {
    stopWork();
    turn.answer = answerQuestion(ready(), turn.answer.question, { level: getLevel(), context: turn.from, wide: turn.wide });
    turn.ai = null;
    context = turn.answer.context;
    drawTurn(turn);
    announce(turn.answer);
    offerOutside(turn.answer, { search: search && dialog.open });
  }

  function drawSubject() {
    const names = (context?.topics ?? []).slice(0, 2).map(topicName).filter(Boolean);
    subject.hidden = !names.length;
    if (!names.length) {
      subject.replaceChildren();
      return;
    }
    const questions = suggestFor ? nextQuestions(guide, suggestFor).slice(0, 3) : [];
    subject.replaceChildren(
      el('p', { class: 'guide__small' }, `“It” means ${names.join(' and ')}. `, el('button', { type: 'button', class: 'guide__link', onclick: () => { context = null; suggestFor = null; drawSubject(); input.focus(); } }, 'Forget this')),
      ...questions.map((question) => chip(question, () => ask(question))));
  }

  function drawIntro() {
    const level = getLevel();
    mode.value = level;
    intro.replaceChildren(...[
      el('p', {}, 'Ask a question. I look it up in this atlas and show its exact words, where they are from, and the sources behind them. If it is not here, I say so.'),
      chips('Try one of these', EXAMPLES[level].map((question) => chip(question, () => ask(question, { from: null })))),
      modelPanel(),
    ].filter(Boolean));
  }

  function reset() {
    stopWork();
    if(localAsr?.state.phase && localAsr.state.phase!=='unloaded') localAsr.unload();
    turns.forEach(drop);
    turns = [];
    context = null;
    suggestFor = null;
    answers.replaceChildren();
    panel?.suggest('');
    if (outside) outside.open = false;
    input.value = '';
    drawIntro();
    drawSubject();
    log.scrollTop = 0;
    say('Conversation cleared.');
    if (touch()) title.focus();
    else input.focus();
  }

  // ---- Read aloud, only when asked. An online voice also has to be chosen first.

  /** What is read out: the atlas's own words, never an AI summary. */
  const spoken = (answer) => [answer.message, ...answer.passages.map((passage) => [passage.lead, passage.quote].filter(Boolean).join('. '))].join(' ');

  /** Also called by Listen buttons elsewhere in the atlas, which use this same voice. */
  function chooseVoice() {
    if (!dialog.open) open();
    voiceFold.open = true;
    voiceControls.focus();
    say(`${voice.state.notice} Choose the voice first if that is all right.`);
  }

  function listen(turn) {
    if (speaking === turn) {
      narrator.stop();
      return;
    }
    narrator.speak(spoken(turn.answer));
    speaking = turn;
    narratorChanged();
  }

  function narratorChanged() {
    if (!narrator?.speaking) speaking = null;
    for (const turn of turns) {
      if (!turn.listen) continue;
      turn.listen.hidden = !narrator.available;
      turn.listen.replaceChildren(icon(speaking === turn ? 'stop' : 'speak'), el('span', {}, speaking === turn ? 'Stop' : 'Listen'));
    }
  }

  // ---- Optional summaries from the browser's own model

  function setModel(state) {
    modelState = state;
    drawIntro();
    turns.forEach(drawSummary);
  }

  /** Loads the summary code and asks the browser what it has. Downloads nothing. */
  function checkModel() {
    if (modelState !== null || modelCheck || quotesOnly()) return;
    modelCheck = (async () => {
      try {
        model ??= await loadModel();
        setModel(await model.check());
      } catch {
        setModel('unsupported'); // Quotes and sources do not depend on it.
      }
    })();
  }

  function modelPanel() {
    if (!modelState && !quotesOnly()) return null;
    const about = {
      unsupported: 'This browser has no built-in language model for the atlas to use. Answers are quotes from the atlas, which is the most reliable part anyway.',
      downloadable: 'Your browser can add its own language model to write short summaries of the quotes. It runs on this device. The browser downloads it from its maker, not from the atlas. It can be several gigabytes, and other sites may use it too.',
      available: 'Your browser’s own language model is ready. Press “Summarize with on-device AI” under an answer to use it. Summaries can be wrong, so the quotes always stay in view.',
    };
    about.unavailable = about.unsupported;
    about.downloading = about.downloadable;
    const text = quotesOnly() ? 'AI summaries are off in the ages 5–7 mode. Answers are quotes from the atlas.' : about[modelState];
    const offer = !quotesOnly() && ['downloadable', 'downloading'].includes(modelState);
    return el('details', { class: 'grownups guide__model', open: Boolean(download) },
      el('summary', {}, 'Optional AI summaries'), el('p', { class: 'guide__small' }, text),
      offer && !download?.active && el('button', { type: 'button', class: 'button button--quiet', onclick: getModel }, modelState === 'downloading' ? 'Continue the browser’s download' : 'Download the browser’s model'),
      download?.active && [download.bar, download.label, el('button', { type: 'button', class: 'button button--quiet', onclick: () => download?.controller.abort() }, 'Cancel')],
      download?.message && el('p', { class: 'guide__small', role: 'status' }, download.message));
  }

  /**
   * Runs only from the button above. Opening the window never starts a download.
   * It carries on if this window is closed, until it is cancelled or the page goes.
   */
  async function getModel() {
    if (download?.active) return;
    const mark = download = {
      active: true, message: '', controller: new AbortController(),
      bar: el('progress', { max: '1', 'aria-label': 'Model download' }),
      label: el('p', { class: 'guide__small' }, 'Starting. This can take a long time.'),
    };
    const work = model.prepare({
      signal: mark.controller.signal,
      onProgress: (share) => {
        mark.bar.value = share;
        mark.label.textContent = share < 1 ? `${Math.floor(share * 100)}% downloaded` : 'Downloaded. Getting it ready.';
      },
    });
    drawIntro();
    let message = 'The model is ready.';
    try {
      await work;
    } catch (error) {
      message = error.code === 'cancelled' ? 'Stopped. The browser may keep what it already downloaded.' : 'The browser could not get its model ready. Quotes still work as usual.';
    }
    const state = await model.check();
    download = { active: false, message };
    setModel(state);
    say(message);
  }

  function drawSummary(turn) {
    const { ai, answer } = turn;
    const start = (label) => el('button', { type: 'button', class: 'button button--quiet', onclick: () => summarise(turn) }, label);
    const offered = modelState === 'available' && answer.level !== 'little' && answer.passages.length > 0;
    let parts = [];
    if (ai?.state === 'working') {
      parts = [el('p', { class: 'guide__small' }, 'Writing a summary on this device. The 3D view is resting.'), el('button', { type: 'button', class: 'button button--quiet', onclick: () => job?.abort() }, 'Cancel')];
    } else if (ai?.state === 'done') {
      parts = [el('aside', { class: 'guide__generated', 'aria-label': 'AI-generated summary' },
        el('p', { class: 'guide__label' }, el('b', {}, 'AI-generated.'), ' It can be wrong. Check it against the quotes above.'),
        el('p', {}, ai.sentences.flatMap(({ text, passages }) => [`${text} `, ...passages.flatMap((n) => [el('button', { type: 'button', class: 'guide__cite', 'aria-label': `See quote ${n}`, onclick: () => showQuote(turn, n) }, `[${n}]`), ' '])])),
        ai.dropped > 0 && el('p', { class: 'guide__small' }, `${ai.dropped === 1 ? '1 sentence was' : `${ai.dropped} sentences were`} left out because the quotes did not clearly support ${ai.dropped === 1 ? 'it' : 'them'}.`))];
    } else if (ai) {
      parts = [el('p', { class: 'guide__small' }, ai.message), offered && start('Try again')];
    } else if (offered) {
      parts = [start('Summarize with on-device AI')];
    }
    turn.summary.replaceChildren(...parts.filter(Boolean));
  }

  function showQuote(turn, number) {
    const node = turn.passages[number - 1];
    node?.focus({ preventScroll: true });
    node?.scrollIntoView({ block: 'center' });
  }

  async function summarise(turn) {
    if (job) return;
    const mine = job = new AbortController();
    const { answer } = turn;
    turn.ai = { state: 'working' };
    drawSummary(turn);
    say('Writing a summary on this device.');
    let ai;
    // The model and the 3D scene would compete for the same chip and memory.
    setViewBusy('summary',true);
    try {
      const result = await model.answer({
        question: answer.followsFrom ? `${answer.question} (about ${answer.followsFrom})` : answer.question,
        passages: answer.passages, level: answer.level, signal: mine.signal,
      });
      ai = result.sentences.length ? { state: 'done', ...result } : { state: 'none', message: 'The model’s reply was not clearly supported by the quotes, so it is not shown. The quotes above are the answer.' };
    } catch (error) {
      ai = { state: 'failed', message: `${FAILED[error.code] ?? 'The browser’s model could not do that.'} The quotes above are the answer.` };
      if (error.code === 'not-ready') model.check().then(setModel);
    } finally {
      setViewBusy('summary',false);
      if (job === mine) job = null;
    }
    // The answer may have been cleared or redrawn for another reading mode meanwhile.
    if (!turns.includes(turn) || turn.answer !== answer) return;
    turn.ai = ai;
    drawSummary(turn);
    say(ai.state === 'done' ? `AI-generated summary. It can be wrong. ${ai.sentences.map(({ text }) => text).join(' ')}` : ai.message);
  }

  /** Stops a summary, an outside search, the microphone and any reading aloud. */
  function stopWork() {
    job?.abort();
    panel?.cancel();
    listening?.cancel();
    localAsr?.cancelTurn();
    voice?.stop();
    if (speaking) narrator.stop();
  }

  // ---- Opening and closing

  const viewport = window.visualViewport;
  /** Keeps the question box above an on-screen keyboard. */
  function fit() {
    const keyboard = viewport && viewport.scale < 1.05 && viewport.height < window.innerHeight - 100;
    dialog.toggleAttribute('data-keyboard', Boolean(keyboard));
    if (!keyboard) return;
    dialog.style.setProperty('--guide-height', `${Math.max(0, Math.floor(viewport.height - 12))}px`);
    dialog.style.setProperty('--guide-top', `${Math.floor(viewport.offsetTop + 6)}px`);
  }

  function startFrom(page) {
    const topic = page?.topicId ? guide.content.topics.get(page.topicId) : page && topicOnPage(guide, page.category, page.id);
    if (!topic) return;
    context = contextFor(guide, topic.id);
    suggestFor = topic.id;
  }

  /** `page` is the encyclopedia page it was opened from, so "it" can mean that page. */
  function open(page = null) {
    ready();
    openedFrom = page;
    startFrom(page);
    drawIntro();
    drawSubject();
    refreshLast();
    if (!dialog.open) {
      voice?.stop(); // Its Stop button is about to be covered up.
      dialog.showModal();
      viewport?.addEventListener('resize', fit);
      viewport?.addEventListener('scroll', fit);
      fit();
    }
    if (touch()) title.focus();
    else input.focus();
    checkModel();
    addPages();
  }

  function close() {
    if (!dialog.open) return;
    stopWork();
    if (localAsr?.state.phase && localAsr.state.phase!=='unloaded') localAsr.unload();
    if (spokenTurn) spokenTurn.checked = false;
    if (localAutomatic) localAutomatic.checked = false;
    dialog.close();
  }

  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('close', () => {
    if(dialog.open)return;
    viewport?.removeEventListener('resize', fit);
    viewport?.removeEventListener('scroll', fit);
    dialog.removeAttribute('data-keyboard');
  });
  dialog.addEventListener('click', (event) => { if (event.target === dialog) close(); });

  return {
    open,
    close,
    chooseVoice,
    clearSubject() { context = null; suggestFor = null; },
    narratorChanged,
    levelChanged() {
      mode.value = getLevel();
      panel?.levelChanged();
      drawPrivacy();
      if (!dialog.open) return;
      drawIntro();
      refreshLast();
      checkModel();
    },
  };
}
