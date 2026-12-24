// Runs the real app with a pretend voice, microphone and speaker, and checks the promises
// that only hold if the parts are joined up: one voice, a microphone that is off unless its
// button was pressed, quieter music meanwhile, and nothing sent anywhere.
// The steps share one app, in order.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { canLoadApp, installBrowser } from './support/browser.js';
import { LiveAudio } from './helpers/offline-audio.js';
import { CATALOG, LEVELS, readingTier } from '../src/data/catalog.js';
import { COAST, LIFE_STEPS, coastSpeech, lifeSpeech } from '../src/data/life-history.js';
import { allPoints, pinnedBodies, pointSpeech } from '../src/data/points/index.js';
import { RELEASE } from '../src/data/release.js';
import { STORIES } from '../src/data/stories.js';
import { TIME_LAPSES } from '../src/data/timelapse.js';
import { describeObject } from '../src/ui/guide-object-voice.js';

const skip = canLoadApp ? false : 'needs Node 22.15 or newer';
const LOCAL = { name: 'Calm', voiceURI: 'calm', lang: 'en-GB', localService: true, default: true };
const ONLINE = { name: 'Cloud', voiceURI: 'cloud', lang: 'en-GB', localService: false, default: true };

const checks = [];
const mics = [];
const requests = [];
const activation = { isActive: false, hasBeenActive: false };

/** Follows the on-device rules that the app looks for, and records every call. */
class Microphone {
  listeners = {};
  calls = [];
  constructor() { mics.push(this); }
  addEventListener(name, run) { (this.listeners[name] ??= []).push(run); }
  emit(name, detail = {}) { for (const run of this.listeners[name] ?? []) run(detail); }
  start() { this.calls.push(`start local=${this.processLocally}`); }
  stop() { this.calls.push('stop'); }
  abort() { this.calls.push('abort'); }
  static async available(request) { checks.push(request); return 'available'; }
  static async install() { throw new Error('No language pack may be fetched here'); }
}
Object.defineProperty(Microphone.prototype, 'processLocally', { value: false, writable: true, configurable: true });

let page;
let $;
const $$ = (selector) => page.document.querySelectorAll(selector);
const settle = () => new Promise((resolve) => { setTimeout(resolve); });
const mic = () => mics.at(-1);
const guide = () => $('.guide');
const library = () => $('.atlas-library');
const fold = () => guide().querySelector('.guide__talk');
const question = () => $('#guide-question');
const turns = () => guide().querySelectorAll('.guide__turn').length;
const buttonNamed = (text, root = page.document) => root.querySelectorAll('button').find((node) => node.textContent.includes(text) || node.getAttribute('aria-label')?.includes(text));

/** A real press: the browser says so for as long as the click handlers run. */
function press(node) {
  assert.ok(node, 'there is something to press');
  Object.assign(activation, { isActive: true, hasBeenActive: true });
  node.click();
  activation.isActive = false;
}

let frame = null;
let clock = 1000;
/** Draws frames for this many seconds. Time-lapses only move while frames are drawn. */
function wait(seconds) {
  for (let i = 0; i < seconds * 30; i += 1) {
    clock += 1000 / 30;
    const draw = frame;
    frame = null;
    draw?.(clock);
  }
}

/** How loud the music is allowed to be now, once any glide has finished. 1 is normal. */
function musicLevel() {
  const [context] = LiveAudio.made;
  context.pass(8);
  let node = context.destination;
  for (let i = 0; i < 3; i += 1) [node] = node.sources; // fade, volume, duck
  return Math.round(node.gain.value * 100) / 100;
}

function openGuide() {
  press($('#atlas-ask'));
  assert.equal(guide().open, true);
}

function ask(words) {
  question().value = words;
  page.fire(guide().querySelector('form'), 'submit');
}

/** Opens the guide if needed, unfolds the voice part and starts the microphone. */
async function startListening() {
  if (!guide().open) openGuide();
  fold().open = true;
  press(buttonNamed('Ask by voice', fold()));
  await settle();
  mic().emit('start');
  assert.match(fold().textContent, /Listening\. Press Finish/);
}

before(async () => {
  if (skip) return;
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  page = installBrowser({ html, url: 'http://localhost/?view=2d&age=junior#earth', voices: [LOCAL] });
  $ = page.document.querySelector;
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { userAgent: 'Test', language: 'en-GB', userActivation: activation } });
  Object.assign(globalThis, {
    SpeechRecognition: Microphone,
    AudioContext: LiveAudio,
    fetch: async (...request) => { requests.push(request); throw new Error('The network is off'); },
    requestAnimationFrame: (draw) => { frame = draw; return 1; },
    cancelAnimationFrame: () => { frame = null; },
  });
  performance.now = () => clock;
  await import('../src/main.js');
  for (let i = 0; i < 200 && page.document.body.dataset.view === 'loading'; i += 1) await settle();
}, { timeout: 60_000 });

after(() => {
  const music = !skip && $('#atlas-music');
  if (music && music.getAttribute('aria-checked') === 'true') music.click(); // Its timer would keep the run open.
});

test('opening the app and the guide checks nothing, listens to nothing and plays nothing', { skip }, async () => {
  assert.equal(page.document.body.dataset.view, 'flat');
  openGuide();
  await settle();
  assert.equal(fold().open, false, 'asking by voice stays folded away');
  assert.ok(buttonNamed('Ask by voice', fold()));
  assert.deepEqual([checks.length, mics.length, page.speech.spoken.length, LiveAudio.made.length, requests.length], [0, 0, 0, 0, 0]);
});

test('spoken words wait in the question box, and the music drops while the microphone is in use', { skip }, async () => {
  press($('#atlas-music'));
  await settle();
  assert.equal(musicLevel(), 1);

  await startListening();
  assert.deepEqual(checks, [{ langs: ['en-GB'], processLocally: true }]);
  assert.deepEqual(mic().calls, ['start local=true']);
  assert.equal(musicLevel(), 0.22);

  mic().emit('result', { results: [[{ transcript: 'why is Mars red' }]] });
  press(buttonNamed('Finish', fold()));
  assert.equal(mic().calls.at(-1), 'stop');
  mic().emit('end');
  assert.equal(question().value, 'why is Mars red');
  assert.equal(turns(), 0, 'nothing is asked until the person sends it');
  assert.equal(musicLevel(), 1);

  page.fire(guide().querySelector('form'), 'submit');
  assert.equal(turns(), 1);
  assert.ok(guide().querySelector('.guide__passages'), 'the answer is there to read');
  assert.equal(page.speech.spoken.length, 0, 'and is not read out by itself');
});

test('leaving in any way turns the microphone off, and it does not come back', { skip }, async () => {
  const ways = {
    'the Close button': () => press(buttonNamed('Close Ask the Atlas')),
    'folding it away': () => { fold().open = false; page.fire(fold(), 'toggle'); },
    'asking a question': () => ask('How big is Jupiter?'),
    'pressing Clear': () => press(buttonNamed('Clear', guide())),
    'another reading mode': () => {
      const mode = guide().querySelector('select');
      mode.value = mode.value === 'junior' ? 'teen' : 'junior';
      page.fire(mode, 'change');
    },
    'a link in an answer': () => {
      ask('Why is Mars red?');
      return startListening().then(() => press(guide().querySelector('.guide__where a')));
    },
    'the Back button': () => page.fire(globalThis, 'popstate'),
    'another tab': () => {
      page.document.hidden = true;
      page.fire(page.document, 'visibilitychange');
      page.document.hidden = false;
      page.fire(page.document, 'visibilitychange');
    },
  };
  for (const [name, leave] of Object.entries(ways)) {
    await startListening();
    await leave();
    await settle();
    assert.equal(mic().calls.at(-1), 'abort', name);
    const made = mics.length;
    mic().emit('result', { results: [[{ transcript: 'late words' }]] });
    mic().emit('end');
    await settle();
    assert.equal(mics.length, made, `${name}: it is not started again`);
    assert.doesNotMatch(question().value, /late words/, `${name}: late words are dropped`);
    assert.equal(page.speech.now, null, name);
    assert.equal(musicLevel(), 1, name);
  }
});

test('the microphone and the voice are never on together', { skip }, async () => {
  if (!guide().open) openGuide();
  ask('Why is Mars red?');
  const listen = () => guide().querySelectorAll('.guide-voice__listen').at(-1);
  press(listen());
  assert.ok(page.speech.now);
  assert.equal(musicLevel(), 0.22);
  await startListening();
  assert.equal(page.speech.now, null, 'or the microphone would hear the atlas');
  press(listen());
  assert.equal(mic().calls.at(-1), 'abort');
  assert.ok(page.speech.now);
  press(listen());
  press(buttonNamed('Close Ask the Atlas'));
  await settle();
  assert.equal(musicLevel(), 1);
});

test('every Listen button uses the one voice and its settings, and moving on stops it', { skip }, async () => {
  openGuide();
  const speed = guide().querySelectorAll('.guide__voice input').find((node) => node.getAttribute('aria-label') === 'Speed');
  speed.value = '0.6';
  page.fire(speed, 'input');
  press(buttonNamed('Close Ask the Atlas'));
  await settle();

  const reads = (button, expected, name) => {
    press(button);
    assert.match(page.speech.words, expected, name);
    assert.equal(page.speech.now.rate, 0.6, `${name} follows the settings`);
  };
  const silent = (name) => assert.equal(page.speech.now, null, name);

  globalThis.location.hash = '#earth';
  page.fire(globalThis, 'popstate');
  reads(buttonNamed('Listen to Earth', $('#panel')), /^Earth\./, 'a place');
  press($$('.poi-tray__list button')[0]);
  silent('opening a pin stops the place');
  reads($('.poi-card .listen'), /\w/, 'a pin');
  press(buttonNamed('Close information'));
  silent('closing the panel');

  press($('#hero').querySelector('[data-encyclopedia="earth-history"]'));
  press(buttonNamed('Life on Earth', library().querySelector('nav')));
  press(library().querySelector('.life-list button'));
  reads(library().querySelector('.listen'), /^Life begins, somewhere\./, 'a Life page');
  press(buttonNamed('Next', library()));
  silent('the next page');
  press(library().querySelector('.listen'));
  press(buttonNamed('Ask the Atlas', library()));
  silent('opening the guide over the page');
  press(buttonNamed('Close Ask the Atlas'));
  press(library().querySelector('.listen'));
  press(buttonNamed('Close encyclopedia'));
  await settle();
  silent('closing the encyclopedia');

  const [first, second] = TIME_LAPSES[0].stages;
  press($('#hero-lapse'));
  wait(1);
  page.fire(buttonNamed('Listen to this stage', $('#panel')), 'pointerdown'); // How a real press starts.
  reads(buttonNamed('Listen to this stage', $('#panel')), new RegExp(`^${first.title}`), 'a time-lapse stage');
  wait(60);
  assert.equal($('#panel-title').textContent, first.title, 'the time-lapse waits while its words are read');
  assert.ok(page.speech.now);
  press(buttonNamed('Next stage', $('.lapse')));
  wait(2);
  assert.equal($('#panel-title').textContent, second.title);
  silent('the next stage');

  globalThis.location.hash = '#story/moon-origin/1';
  page.fire(globalThis, 'popstate');
  reads(buttonNamed('Listen to this step', $('#panel')), new RegExp(`^${STORIES.find(({ id }) => id === 'moon-origin').steps[0].title}`), 'a story step');
  press($('#panel').querySelector('[data-key="step-next"]'));
  silent('the next step');
});

test('a question the atlas cannot answer still sends nothing until Search is pressed', { skip }, async () => {
  openGuide();
  ask('What is the capital of France?');
  await settle();
  assert.equal(guide().querySelector('.guide__outside').open, true, 'the search is offered');
  assert.equal(requests.length, 0);
  press(buttonNamed('Close Ask the Atlas'));
  await settle();
  assert.equal(requests.length, 0);
});

test('About shows the real version and build, and settings for the same music', { skip }, () => {
  const about = $('#about-dialog');
  const contexts = LiveAudio.made.length;
  press($('#atlas-about'));
  assert.match(about.textContent, new RegExp(`Orbit Atlas ${RELEASE.version.replaceAll('.', '\\.')} · ${RELEASE.name}`));
  assert.match(about.textContent, /Build: local/, 'a build made outside CI does not pretend to be a release');
  const tracks = () => about.querySelectorAll('.soundtrack__track');
  assert.equal(tracks().length, 6);
  press(tracks()[4]);
  assert.match($('#atlas-music').textContent, /Comet Trail/, 'the menu shows the track that was picked in About');
  about.close();
  press($('#atlas-about'));
  assert.equal(about.querySelectorAll('.soundtrack').length, 1, 'opening it again adds nothing');
  assert.equal(LiveAudio.made.length, contexts, 'there is one player');
  about.close();
});

test('with only an online voice, every Listen button asks first, and says nothing', { skip }, async () => {
  page.speech.voices = [ONLINE];
  page.fire(page.speech, 'voiceschanged');
  const said = page.speech.spoken.length;
  const agree = () => buttonNamed('Use this voice anyway', guide());
  const asksFirst = async (button, name) => {
    press(button);
    assert.equal(page.speech.spoken.length, said, `${name} stays silent`);
    assert.equal(guide().open, true, `${name} opens the choice`);
    assert.equal(guide().querySelector('.guide__voice').open, true);
    assert.ok(page.document.activeElement === agree(), `${name} leads to the button that decides`);
    assert.match(guide().querySelector('.guide__voice').textContent, /The words it reads are sent there/);
    press(buttonNamed('Close Ask the Atlas'));
    await settle();
  };

  globalThis.location.hash = '#earth';
  page.fire(globalThis, 'popstate');
  await asksFirst(buttonNamed('Listen to Earth', $('#panel')), 'a place');
  press($$('.poi-tray__list button')[0]);
  await asksFirst($('.poi-card .listen'), 'a pin');
  press($('#hero').querySelector('[data-encyclopedia="earth-history"]'));
  press(buttonNamed('Life on Earth', library().querySelector('nav')));
  press(library().querySelector('.life-list button'));
  await asksFirst(library().querySelector('.listen'), 'a Life page');
  press(buttonNamed('Close encyclopedia'));
  openGuide();
  ask('Why is Mars red?');
  await asksFirst(guide().querySelectorAll('.guide-voice__listen').at(-1), 'an answer');

  // Agreeing once is enough for all of them.
  openGuide();
  press(agree());
  assert.equal(page.speech.spoken.length, said, 'agreeing does not speak by itself');
  press(buttonNamed('Close Ask the Atlas'));
  await settle();
  press($('.poi-card .listen'));
  assert.ok(page.speech.now);
  press($('.poi-card .listen'));
  assert.equal(page.speech.now, null);
});

test('no text is too long to be read to its end', () => {
  const LIMIT = 4000; // guide-voice.js stops there, which would cut off a source note or a caution.
  const texts = [];
  for (const { id: level } of LEVELS) {
    for (const entry of CATALOG) texts.push([entry.id, describeObject(entry, level).text]);
    for (const { id, stages } of TIME_LAPSES) for (const stage of stages) texts.push([`${id}/${stage.id}`, `${stage.title}. ${stage[readingTier(level)]}`]);
    for (const body of pinnedBodies()) for (const point of allPoints(body)) texts.push([`${body}/${point.id}`, pointSpeech(point, level)]);
    for (const step of LIFE_STEPS) texts.push([`life/${step.id}`, lifeSpeech(step, level)]);
    texts.push([`life/${COAST.id}`, coastSpeech(level)]);
    for (const story of STORIES) for (const step of story.steps) texts.push([`story/${story.id}`, `${step.title}. ${step[readingTier(level)]}`]);
  }
  for (const [name, text] of texts) assert.ok(text.length > 20 && text.length <= LIMIT, `${name}: ${text.length} characters`);
});

test('the top music button and chaptered object audio share the existing engines', { skip }, async () => {
  globalThis.location.hash = '#earth';
  page.fire(globalThis, 'popstate');
  // Existing consent tests set a specific voice; selecting a new one is not necessary.
  const quick = $('#music-quick');
  assert.ok(quick);
  assert.equal(quick.getAttribute('aria-pressed'), 'true');
  const tour = $('#panel').querySelector('.panel__head .audio-tour__trigger');
  assert.ok(tour);
  press(tour);
  assert.equal($('#panel').querySelector('.audio-tour').hidden,false);
  for(let attempt=0; tour.getAttribute('aria-busy')==='true' && attempt<100; attempt++) await settle();
  assert.equal(tour.getAttribute('aria-busy'),'false');
  if(!page.speech.now) {
    assert.equal(musicLevel(),1,'loading does not start speech');
    press(buttonNamed('Play', $('#panel').querySelector('.audio-tour')));
  }
  assert.ok(page.speech.now);
  assert.equal(musicLevel(),0.22);
  press(buttonNamed('Pause', $('#panel').querySelector('.audio-tour')));
  assert.equal(page.speech.now,null);
  press(buttonNamed('Play', $('#panel').querySelector('.audio-tour')));
  assert.ok(page.speech.now);
  globalThis.location.hash = '#moon';
  page.fire(globalThis, 'popstate');
  assert.equal(page.speech.now,null);
  assert.equal(musicLevel(),1);
  assert.equal($('#music-quick').getAttribute('aria-pressed'),'true');
});

test('opt-in spoken turns answer aloud without auto-restarting or making a web request', { skip }, async () => {
  openGuide();
  fold().open = true;
  const option = fold().querySelector('input[type="checkbox"]');
  assert.ok(option);
  option.checked = true;
  const before = turns();
  const sent = requests.length;
  await startListening();
  const count = mics.length;
  mic().emit('result', { results:[[{transcript:'Why is Mars red?'}]] });
  press(buttonNamed('Finish', fold()));
  mic().emit('end');
  await settle();
  assert.equal(turns(), before+1);
  assert.ok(page.speech.now);
  assert.equal(mics.length,count);
  assert.equal(requests.length,sent);
  press(buttonNamed('Close Ask the Atlas'));
  await settle();
  assert.equal(page.speech.now,null);
  assert.equal(option.checked,false);
});

test('spoken lunar follow-up is grounded and a new destination resets the topic', { skip }, async () => {
  globalThis.location.hash = '#moon';
  page.fire(globalThis, 'popstate');
  openGuide();
  fold().open = true;
  fold().querySelector('input[type="checkbox"]').checked = true;
  const count = requests.length;
  async function say(question) {
    await startListening();
    const micCount = mics.length;
    mic().emit('result', {results:[[{transcript:question}]]});
    press(buttonNamed('Finish',fold()));
    mic().emit('end');
    await settle();
    assert.equal(mics.length,micCount,'no feedback restart');
    assert.ok(page.speech.now,'answer is spoken');
    return guide().querySelectorAll('.guide__turn').at(-1).textContent;
  }
  assert.match(await say('Why are there dark patches on the Moon?'), /lava/i);
  assert.match(await say('Are they wet?'), /not wet seas/i);
  assert.equal(requests.length,count);
  press(buttonNamed('Close Ask the Atlas'));
  await settle();
  globalThis.location.hash = '#saturn';
  page.fire(globalThis,'popstate');
  openGuide();
  ask('What is it made of?');
  const result=guide().querySelectorAll('.guide__turn').at(-1).textContent;
  assert.match(result,/Saturn/i);
  assert.doesNotMatch(result,/“It” means Moon|Following on from Moon/i);
  press(buttonNamed('Close Ask the Atlas'));
});
