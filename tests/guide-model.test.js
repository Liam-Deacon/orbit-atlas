// The optional built-in browser model, simulated. No real model is run or downloaded here.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LIMITS, buildPrompt, createOnDeviceModel, validateGenerated } from '../src/lib/guide-model.js';

const passages = [
  { topicName: 'Saturn', heading: 'Moons', lead: 'Saturn', quote: '293 known moons' },
  { topicName: 'Saturn', heading: 'Saturn', lead: '', quote: 'Saturn’s rings are mostly water ice. They may be less than 400 million years old.' },
];
const reply = (...sentences) => JSON.stringify({ answerable: true, sentences });
const good = { text: 'Saturn has 293 known moons.', passages: [1] };

/** A stand-in for the browser's `LanguageModel`, which records what it was asked to do. */
function fakeApi({ state = 'available', answer = reply(good), steps = [0.25, 1], usage = 100, hang = null } = {}) {
  const log = { created: [], prompts: [], destroyed: 0, checked: 0 };
  const waiting = new Promise(() => {});
  return {
    log,
    set state(value) { state = value; },
    async availability(options) { log.checked += 1; log.options = options; return state; },
    async create(options) {
      log.created.push(options);
      if (options.monitor) {
        const listeners = [];
        options.monitor({ addEventListener: (type, listener) => { assert.equal(type, 'downloadprogress'); listeners.push(listener); } });
        for (const loaded of steps) listeners.forEach((listener) => listener({ loaded, total: 1 }));
      }
      if (hang === 'create') await waiting;
      state = 'available';
      return {
        contextWindow: 4096,
        contextUsage: 50,
        async measureContextUsage(text) { return typeof usage === 'function' ? usage(text) : usage; },
        async prompt(text, promptOptions) { log.prompts.push({ text, options: promptOptions }); if (hang === 'prompt') await waiting; return answer; },
        destroy() { log.destroyed += 1; },
      };
    },
  };
}
const code = (expected) => (error) => { assert.equal(error.code, expected); return true; };
const request = { question: 'How many moons does Saturn have?', passages, level: 'junior' };

test('a browser without the feature is reported, and nothing is attempted', async () => {
  const model = createOnDeviceModel({ api: undefined });
  assert.equal(model.present, false);
  assert.equal(await model.check(), 'unsupported');
  await assert.rejects(model.answer(request), code('unsupported'));
  await assert.rejects(model.prepare(), code('unsupported'));
  assert.equal(await createOnDeviceModel({ api: { availability: async () => 'unavailable', create() {} } }).check(), 'unavailable');
  assert.equal(await createOnDeviceModel({ api: { availability: async () => 'something new', create() {} } }).check(), 'unavailable');
  assert.equal(await createOnDeviceModel({ api: { availability: async () => { throw new Error('no'); }, create() {} } }).check(), 'unavailable');
});

test('checking and answering never start a download', async () => {
  for (const state of ['downloadable', 'downloading', 'unavailable']) {
    const api = fakeApi({ state });
    const model = createOnDeviceModel({ api });
    assert.equal(await model.check(), state);
    await assert.rejects(model.answer(request), code('not-ready'));
    assert.equal(api.log.created.length, 0);
  }
});

test('preparing reports progress and lets the session go', async () => {
  const api = fakeApi({ state: 'downloadable' });
  const model = createOnDeviceModel({ api });
  const seen = [];
  await model.prepare({ onProgress: (share) => seen.push(share) });
  assert.deepEqual(seen, [0.25, 1]);
  assert.equal(api.log.destroyed, 1);
  assert.equal(await model.check(), 'available');
  assert.equal(model.busy, false);
});

test('a download can be cancelled, even if the browser does not respond', async () => {
  const api = fakeApi({ state: 'downloadable', hang: 'create' });
  const model = createOnDeviceModel({ api });
  const stop = new AbortController();
  const work = model.prepare({ signal: stop.signal });
  assert.equal(model.busy, true);
  stop.abort();
  await assert.rejects(work, code('cancelled'));
  assert.equal(api.log.created[0].signal.aborted, true);
  assert.equal(model.busy, false);
});

test('an answer uses only the question and quotes, in a session of its own', async () => {
  const api = fakeApi();
  const model = createOnDeviceModel({ api });
  const result = await model.answer(request);
  assert.deepEqual(result, { answerable: true, sentences: [good], dropped: 0 });
  await model.answer(request);
  assert.equal(api.log.created.length, 2);
  assert.equal(api.log.destroyed, 2);
  const [{ text, options }] = api.log.prompts;
  assert.ok(text.includes('[1] Saturn, Moons, Saturn: 293 known moons'));
  assert.ok(text.includes(request.question));
  assert.equal(options.responseConstraint.required.includes('sentences'), true);
  assert.equal(api.log.created[0].initialPrompts[0].role, 'system');
  assert.deepEqual(api.log.options.expectedOutputs, [{ type: 'text', languages: ['en'] }]);
});

test('one job at a time, with cancel, timeout and failure all cleaned up', async () => {
  const slow = fakeApi({ hang: 'prompt' });
  const model = createOnDeviceModel({ api: slow, timeoutMs: 20 });
  const first = model.answer(request);
  await assert.rejects(model.answer(request), code('busy'));
  await assert.rejects(first, code('timeout'));
  assert.equal(slow.log.destroyed, 1);

  const stop = new AbortController();
  const second = model.answer({ ...request, signal: stop.signal });
  setTimeout(() => stop.abort(), 2);
  await assert.rejects(second, code('cancelled'));
  assert.equal(slow.log.destroyed, 2);
  await assert.rejects(model.answer({ ...request, signal: AbortSignal.abort() }), code('cancelled'));

  const broken = fakeApi();
  broken.create = async () => { throw new Error('graphics process crashed'); };
  await assert.rejects(createOnDeviceModel({ api: broken }).answer(request), code('failed'));
});

test('the prompt is bounded, and shrinks to fit a small context', async () => {
  const many = Array.from({ length: 12 }, (_, i) => ({ topicName: `Topic ${i}`, heading: 'Facts', lead: '', quote: 'word '.repeat(120) }));
  const { text, used } = buildPrompt({ question: 'q'.repeat(5000), passages: many, level: 'science' });
  assert.ok(text.length <= LIMITS.prompt && used > 0 && used < many.length);

  const api = fakeApi({ usage: (prompt) => (prompt.includes('[2]') ? 1e9 : 10), answer: reply(good, { text: 'The rings are mostly water ice.', passages: [2] }) });
  const result = await createOnDeviceModel({ api }).answer(request);
  assert.ok(!api.log.prompts[0].text.includes('[2]'));
  assert.deepEqual(result.sentences, [good], 'a passage the model was not given cannot be cited');
});

test('unsupported sentences are dropped', () => {
  const check = (text, cited = [1, 2]) => validateGenerated(reply({ text, passages: cited }), passages).sentences.length;
  assert.equal(check('Saturn has 293 known moons.', [1]), 1);
  assert.equal(check('Saturn’s rings are mostly water ice.', [2]), 1);
  assert.equal(check('Saturn’s rings may be less than 400 million years old.', [2]), 1);
  const bad = {
    'no citation': ['Saturn has 293 known moons.', []],
    'a citation that does not exist': ['Saturn has 293 known moons.', [3]],
    'one real and one invented citation': ['Saturn has 293 known moons.', [1, 9]],
    'the wrong citation': ['Saturn has 293 known moons.', [2]],
    'a changed number': ['Saturn has 146 known moons.', [1]],
    'a changed scale': ['The rings may be less than 400 billion years old.', [2]],
    'a number word': ['Saturn has seven known moons.', [1]],
    'an added name': ['Saturn has 293 known moons, says Galileo.', [1]],
    'an opening name': ['Titan, 293 known moons.', [1]],
    'an added denial': ['Saturn’s rings are not mostly water ice.', [2]],
    'other subject matter': ['Saturn moons taste of delicious creamy cheese.', [1]],
    'a link': ['Saturn has 293 known moons, see https://example.com', [1]],
    'markup': ['<b>Saturn</b> has 293 known moons.', [1]],
  };
  for (const [why, [text, cited]] of Object.entries(bad)) assert.equal(check(text, cited), 0, why);
});

test('unreadable or unwilling replies give nothing to show', () => {
  for (const raw of ['not json', '', 'null', '[]', '{"sentences":"x"}', '{"sentences":[null,{"text":5}]}']) {
    assert.deepEqual(validateGenerated(raw, passages).sentences, [], raw);
    assert.equal(validateGenerated(raw, passages).answerable, false);
  }
  assert.deepEqual(validateGenerated(JSON.stringify({ answerable: false, sentences: [good] }), passages).sentences, []);
  assert.equal(validateGenerated(reply(good, { text: 'Saturn has 12 moons.', passages: [1] }), passages).dropped, 1);
});
