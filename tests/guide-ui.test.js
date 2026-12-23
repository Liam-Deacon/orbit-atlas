// The Ask the Atlas window, driven through a small stand-in page (see helpers/mini-dom.js).
// This checks behaviour, not looks. Layout and real browsers still need a person.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as nodeModule from 'node:module';
import { test } from 'node:test';
import { buildGuideContent } from '../src/data/guide-index.js';
import { createOnDeviceModel } from '../src/lib/guide-model.js';
import { textAt } from '../src/lib/guide-search.js';
import { MAX_TURNS, installGuide, revealSection } from '../src/ui/guide.js';
import { button, installPage, link, settle, text } from './helpers/mini-dom.js';

function setUp({ level = 'junior', touch = false, api, narrator = null } = {}) {
  const page = installPage({ touch });
  const calls = [];
  const state = { level };
  const guide = installGuide({
    getLevel: () => state.level,
    setLevel: (value) => { state.level = value; guide.levelChanged(); },
    openArticle: (category, id) => { calls.push(['article', category, id]); return null; },
    openPlace: (id) => { calls.push(['place', id]); return null; },
    openStory: (id, step) => { calls.push(['story', id, step]); return null; },
    suspendView: () => calls.push(['rest']),
    resumeView: () => calls.push(['resume']),
    narrator,
    model: createOnDeviceModel({ api, timeoutMs: 1000 }),
  });
  const dialog = page.querySelector('.guide');
  const turns = () => dialog.querySelectorAll('.guide__turn');
  const ask = (question) => {
    dialog.querySelector('#guide-question').value = question;
    button(dialog, 'Ask').click();
    return turns().at(-1);
  };
  return { page, guide, dialog, calls, state, turns, ask };
}

const reply = JSON.stringify({ answerable: true, sentences: [{ text: 'Mars is cold and dry today.', passages: [1] }, { text: 'Mars has 900 moons.', passages: [1] }] });
function fakeApi({ state = 'available', hold = false } = {}) {
  const log = { created: 0, prompts: 0 };
  let release = () => {};
  const wait = hold ? new Promise((resolve) => { release = resolve; }) : null;
  return {
    log,
    release: () => release(),
    availability: async () => state,
    async create({ monitor }) {
      log.created += 1;
      monitor?.({ addEventListener: (_, listener) => listener({ loaded: 0.5, total: 1 }) });
      await wait;
      state = 'available';
      return { prompt: async () => { log.prompts += 1; return reply; }, destroy() {} };
    },
  };
}

test('a question shows quotes, exact links and the sources each quote cites', () => {
  const { guide, dialog, calls, ask } = setUp();
  guide.open();
  assert.equal(dialog.open, true);
  const turn = ask('How far is Mars from the Sun?');
  assert.equal(text(turn.querySelector('blockquote')), '1.52 AU');
  assert.match(text(turn.querySelector('.guide__where')), /^\[1\] Mars › Fast facts/);
  const sources = turn.querySelector('.guide__sources');
  assert.match(text(sources), /atlas’s own words/);
  for (const source of sources.querySelectorAll('li')) {
    const anchor = source.querySelector('a');
    assert.match(anchor.getAttribute('href'), /^https:/);
    assert.equal(anchor.getAttribute('rel'), 'noopener noreferrer');
    assert.match(text(source.querySelector('small')), /cited for \[1\]/);
  }
  const page = link(turn, 'Mars › Fast facts');
  assert.equal(page.getAttribute('href'), '#encyclopedia/planets/mars');
  assert.equal(page.click({ metaKey: true }).defaultPrevented, false, 'open in a new tab still works');
  assert.deepEqual(calls, []);
  assert.equal(page.click().defaultPrevented, true);
  assert.deepEqual(calls, [['article', 'planets', 'mars']]);
  assert.equal(dialog.open, false);
});

test('follow-ups, corrections and changing the subject are all visible', () => {
  const { guide, dialog, ask } = setUp();
  guide.open();
  ask('Tell me about Mars');
  assert.match(text(dialog.querySelector('.guide__subject')), /“It” means Mars/);
  const cold = ask('How cold is it?');
  assert.match(text(cold), /Still talking about Mars/);
  button(cold, 'Search everything instead').click();
  assert.match(text(dialog.querySelectorAll('.guide__message').at(-1)), /Which place or thing do you mean/);
  assert.match(text(ask('Jupitor size')), /I read “jupitor” as “jupiter”/);
  button(dialog, 'Forget this').click();
  assert.equal(dialog.querySelector('.guide__subject').hidden, true);
  assert.match(text(ask('how big is it?')), /Which place or thing/);
});

test('a miss is plain, uncited, and offers real pages', () => {
  const { guide, ask, calls } = setUp();
  guide.open();
  const turn = ask('What is the best pizza topping?');
  assert.match(text(turn), /I could not find that in this atlas, so I will not guess/);
  assert.equal(turn.querySelector('blockquote'), null);
  assert.equal(turn.querySelector('.guide__sources'), null);
  assert.equal(turn.querySelectorAll('a').some((node) => /^https?:/.test(node.getAttribute('href'))), false);
  link(turn, 'Moon').click();
  assert.equal(calls[0][0], 'article');
});

test('questions are shown as text, and no code path builds markup or keeps a record', async () => {
  const { guide, dialog, ask } = setUp();
  guide.open();
  const turn = ask('<img src=x onerror=alert(1)> **Mars**');
  assert.equal(turn.querySelector('img'), null);
  assert.match(text(turn.querySelector('.guide__question')), /<img src=x onerror=alert\(1\)> \*\*Mars\*\*/);
  const input = dialog.querySelector('#guide-question');
  assert.deepEqual(['autocomplete', 'spellcheck', 'maxlength'].map((name) => input.getAttribute(name)), ['off', 'false', '300']);
  for (const file of ['src/ui/guide.js', 'src/lib/guide-model.js', 'src/lib/guide-search.js', 'src/data/guide-index.js']) {
    assert.doesNotMatch(await readFile(file, 'utf8'), /innerHTML|insertAdjacent|outerHTML|localStorage|sessionStorage|indexedDB|\bfetch\(|SpeechRecognition|getUserMedia|WebSocket|sendBeacon/, file);
  }
});

test('only the last few turns are kept, and Clear empties everything', () => {
  const { guide, dialog, ask, turns } = setUp();
  guide.open();
  for (let i = 0; i < MAX_TURNS + 5; i += 1) ask(i % 2 ? 'Tell me about Mars' : 'Tell me about Venus');
  assert.equal(turns().length, MAX_TURNS);
  button(dialog, 'Clear').click();
  assert.equal(turns().length, 0);
  assert.equal(dialog.querySelector('.guide__subject').hidden, true);
});

test('changing the reading mode rewrites the last answer', () => {
  const { guide, dialog, ask, turns } = setUp({ level: 'little' });
  guide.open();
  ask('Tell me about Mars');
  const before = text(turns()[0].querySelector('blockquote'));
  const mode = dialog.querySelector('select');
  mode.value = 'science';
  mode.dispatchEvent(new Event('change'));
  assert.equal(turns().length, 1);
  assert.notEqual(text(turns()[0].querySelector('blockquote')), before);
  assert.equal(turns()[0].querySelector('.guide__sources').open, true);
});

test('opened from an article, "it" means that article', () => {
  const { guide, dialog, turns } = setUp();
  guide.open({ category: 'planets', id: 'saturn' });
  assert.match(text(dialog.querySelector('.guide__subject')), /“It” means Saturn/);
  button(dialog.querySelector('.guide__subject'), 'How big is it?').click();
  assert.match(text(turns()[0]), /km/);
});

test('on touch, the keyboard is not raised and the answer takes focus', () => {
  const { page, guide, ask } = setUp({ touch: true });
  guide.open();
  assert.equal(page.activeElement.id, 'guide-title');
  const turn = ask('Tell me about Mars');
  assert.equal(page.activeElement, turn.querySelector('.guide__question'));
});

test('read aloud waits to be asked, and stops with the window', async () => {
  const spoken = [];
  const narrator = { available: true, speaking: false, speak(words) { spoken.push(words); this.speaking = true; }, stop() { this.speaking = false; } };
  const { guide, ask } = setUp({ narrator });
  guide.open();
  const turn = ask('Tell me about Mars');
  assert.deepEqual(spoken, []);
  button(turn, 'Listen').click();
  assert.equal(spoken.length, 1);
  assert.match(spoken[0], /Mars/);
  guide.close();
  await settle();
  assert.equal(narrator.speaking, false);
});

test('without a built-in model the window says so and quotes still work', async () => {
  const { guide, dialog, ask } = setUp();
  guide.open();
  await settle();
  assert.match(text(dialog.querySelector('.guide__model')), /no built-in language model/);
  assert.equal(button(ask('Tell me about Mars'), 'Summarize with on-device AI'), undefined);
});

test('a download starts only from its own button, shows progress and can be cancelled', async () => {
  const api = fakeApi({ state: 'downloadable', hold: true });
  const { guide, dialog, ask } = setUp({ api });
  guide.open();
  await settle();
  ask('Tell me about Mars');
  assert.equal(api.log.created, 0);
  button(dialog, 'Download the browser’s model').click();
  assert.equal(api.log.created, 1);
  assert.match(text(dialog.querySelector('.guide__model')), /50% downloaded/);
  assert.equal(dialog.querySelector('progress').value, '0.5');
  button(dialog.querySelector('.guide__model'), 'Cancel').click();
  await settle();
  assert.match(text(dialog.querySelector('.guide__model')), /Stopped/);
  assert.ok(button(dialog, 'Download the browser’s model'));
});

test('a summary is labelled, checked, tied to quotes, and rests the 3D view', async () => {
  const api = fakeApi();
  const { guide, ask, calls } = setUp({ api });
  guide.open();
  await settle();
  const turn = ask('Tell me about Mars');
  assert.equal(api.log.prompts, 0, 'nothing is generated until asked');
  const quotes = turn.querySelectorAll('blockquote').map(text);
  button(turn, 'Summarize with on-device AI').click();
  assert.deepEqual(calls, [['rest']]);
  await settle();
  assert.deepEqual(calls, [['rest'], ['resume']]);
  const made = turn.querySelector('.guide__generated');
  assert.match(text(made), /^AI-generated\. It can be wrong/);
  assert.match(text(made), /Mars is cold and dry today/);
  assert.doesNotMatch(text(made), /900/);
  assert.match(text(made), /1 sentence was left out/);
  assert.equal(made.querySelector('a'), null, 'the model never supplies a link');
  button(made, 'See quote 1').click();
  assert.equal(document.activeElement, turn.querySelector('.guide__passage'));
  assert.deepEqual(turn.querySelectorAll('blockquote').map(text), quotes);
});

test('closing the window stops a summary and wakes the view', async () => {
  const api = fakeApi({ hold: true });
  const { guide, ask, calls } = setUp({ api });
  guide.open();
  await settle();
  const turn = ask('Tell me about Mars');
  button(turn, 'Summarize with on-device AI').click();
  await settle();
  guide.close();
  await settle();
  assert.deepEqual(calls, [['rest'], ['resume']]);
  assert.match(text(turn.querySelector('.guide__summary')), /Stopped/);
  api.release();
  await settle();
  assert.equal(api.log.prompts, 0);
});

test('the youngest mode never offers AI summaries', async () => {
  const { guide, dialog, ask } = setUp({ level: 'little', api: fakeApi() });
  guide.open();
  await settle();
  assert.equal(button(ask('Tell me about Mars'), 'Summarize with on-device AI'), undefined);
  assert.match(text(dialog.querySelector('.guide__model')), /off in the ages 5–7 mode/);
});

test('the page has the menu entry the controller expects', async () => {
  const [html, main, shell] = await Promise.all(['index.html', 'src/main.js', 'src/ui/atlas-shell.js'].map((file) => readFile(file, 'utf8')));
  assert.match(html, /id="atlas-ask"/);
  assert.match(shell, /'atlas-ask': ask/);
  assert.match(main, /ask: \(\) => guide\.open\(\)/);
  assert.match(main, /import '\.\/ui\/guide\.css'/);
});

// The pages import CSS and one Vite value, so Node needs a small hook to load them.
const canLoadPages = typeof nodeModule.registerHooks === 'function';
const realPages = { skip: !canLoadPages && 'needs module.registerHooks' };
if (canLoadPages) {
  nodeModule.registerHooks({
    load(url, context, next) {
      if (url.endsWith('.css')) return { format: 'module', source: '', shortCircuit: true };
      const loaded = next(url, context);
      if (!url.includes('/src/ui/')) return loaded;
      return { ...loaded, source: String(loaded.source).replaceAll('import.meta.env.BASE_URL', '"./"') };
    },
  });
}

test('the real controller connects the menu, answers, articles and places', realPages, async () => {
  const page = installPage();
  const html = await readFile('index.html', 'utf8');
  page.body.innerHTML = html.slice(html.indexOf('<body'), html.indexOf('</body>')).replace(/^<body[^>]*>/, '');
  location.search = '?view=2d&age=junior';
  await import('../src/main.js');
  await settle();
  const dialog = page.querySelector('.guide');
  const library = page.querySelector('.atlas-library');
  const ask = (question) => {
    dialog.querySelector('#guide-question').value = question;
    button(dialog, 'Ask').click();
    return dialog.querySelectorAll('.guide__turn').at(-1);
  };

  page.getElementById('atlas-toggle').click();
  page.getElementById('atlas-ask').click();
  assert.equal(dialog.open, true);
  assert.equal(page.getElementById('atlas-menu').hidden, true);

  link(ask('How long is a year on Mars?'), 'Mars › Fast facts').click();
  await settle();
  assert.deepEqual([dialog.open, library.open, location.hash], [false, true, '#encyclopedia/planets/mars']);
  assert.equal(text(page.activeElement), 'Year');

  button(library, 'Ask the Atlas').click();
  assert.equal(dialog.open, true);
  assert.match(text(dialog.querySelector('.guide__subject')), /“It” means Mars/);
  const mode = dialog.querySelector('select');
  mode.value = 'science';
  mode.dispatchEvent(new Event('change'));
  assert.equal(page.body.dataset.level, 'science');
  assert.ok(library.querySelector('.science-note'), 'the article underneath follows the new mode');

  button(ask('Tell me about Mars'), 'Fly to Mars').click();
  await settle();
  assert.deepEqual([dialog.open, library.open, location.hash, page.body.dataset.mode], [false, false, '#mars', 'place']);
  assert.equal(page.activeElement.id, 'panel-title');

  page.getElementById('atlas-ask').click();
  link(ask('What will happen to the Sun?'), 'The Sun’s Future').click();
  await settle();
  assert.equal(page.body.dataset.mode, 'story');
  assert.match(location.hash, /^#story\/sun-future\/\d$/);
  assert.equal(dialog.open, false);
});

test('every "exact section" link lands on that section of the real encyclopedia page', realPages, async () => {
  const { installEncyclopedia, categoryFor } = await import('../src/ui/encyclopedia-compact.js');
  installPage();
  let level = 'science';
  const encyclopedia = installEncyclopedia({ getLevel: () => level, setLevel() {}, visit() {}, visitStory() {}, ask() {} });
  const { sections } = buildGuideContent({ articles: encyclopedia.articles, categoryFor });
  const missed = [];
  const unseen = [];
  let checked = 0;
  for (level of ['little', 'science']) {
    for (const section of sections) {
      if (section.route.view !== 'article' || section.route.category === 'terrain' || !section.reveal.length || (section.only === 'science' && level !== 'science')) continue;
      encyclopedia.open(section.route.category, section.route.id);
      const target = revealSection(encyclopedia.body, section);
      checked += 1;
      if (!target) missed.push(`${level} ${section.id} ${JSON.stringify(section.reveal)}`);
      else assert.ok(encyclopedia.body.contains(target));
      // The quoted words must be on that page, unless the window tells the reader otherwise:
      // planet data that is not printed, or words written for an older reading mode.
      const quote = textAt(section, level);
      if (section.unprinted || (level === 'little' && quote.tier !== 'little')) continue;
      // Spaces are ignored because a quote can run across two paragraphs of the page.
      const printed = [text(encyclopedia.body), ...encyclopedia.body.querySelectorAll('img').map((image) => image.getAttribute('alt'))].join(' ').replace(/\s/g, '');
      if (!printed.includes(quote.text.replace(/\s/g, ''))) unseen.push(`${level} ${section.id} ${section.heading} (${quote.tier}): ${quote.text.slice(0, 60)}`);
    }
  }
  assert.ok(checked > 3000, String(checked));
  assert.deepEqual(missed, []);
  assert.deepEqual(unseen.slice(0, 40), [], `${unseen.length} quotes are not on their page`);
});
