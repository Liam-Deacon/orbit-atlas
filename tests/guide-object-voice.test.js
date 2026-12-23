import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CATALOG, LEVELS, getEntry } from '../src/data/catalog.js';
import { createObjectVoice, describeObject } from '../src/ui/guide-object-voice.js';
import { createGuideVoice, GENTLE, speechParts } from '../src/ui/guide-voice.js';
import { fakeView, fakeVoice, useFakeDocument } from './guide-fakes.js';

function setup(t, voices = [fakeVoice('Calm')], options) {
  useFakeDocument(t);
  const view = fakeView(voices, options);
  const voice = createGuideVoice({ view });
  const objectVoice = createObjectVoice(voice);
  const [button] = objectVoice.element.all('button');
  return { voice, objectVoice, button, synth: view.speechSynthesis };
}

test('every place can be read at every level, in the words for that level', () => {
  for (const entry of CATALOG) {
    for (const { id: level } of LEVELS) {
      const { id, name, text } = describeObject(entry, level);
      assert.deepEqual([id, name], [entry.id, entry.name]);
      assert.ok(text.startsWith(entry.name) && !/undefined|null|\.\s\./.test(text), `${id} ${level}`);
      assert.ok(speechParts(text).length > 1);
    }
  }
  const neptune = getEntry('neptune');
  assert.ok(describeObject(neptune, 'little').text.includes(neptune.little.text));
  assert.notEqual(describeObject(neptune, 'teen').text, describeObject(neptune, 'science').text);
  assert.match(describeObject(getEntry('wormhole'), 'little').text, /just an idea/);
});

test('it names the place, speaks only when pressed, and uses the person’s settings', (t) => {
  const { voice, objectVoice, button, synth } = setup(t);
  assert.equal(objectVoice.element.hidden, true, 'nothing to read yet');
  assert.equal(objectVoice.show(describeObject(getEntry('neptune'), 'little')), objectVoice.element);
  assert.deepEqual([objectVoice.element.hidden, button.textContent, synth.queue.length], [false, 'Listen to Neptune', 0]);
  voice.adjust({ rate: 0.7 });
  button.fire('click');
  assert.equal(button.textContent, 'Stop');
  assert.deepEqual([synth.queue[0].rate, synth.queue[0].volume], [0.7, GENTLE.volume]);
  button.fire('click');
  assert.deepEqual([button.textContent, synth.queue.length], ['Listen to Neptune', 0]);
});

test('drawing the same place again keeps talking; another place or level stops it', (t) => {
  const { voice, objectVoice, button } = setup(t);
  const show = (id, level = 'little') => objectVoice.show(describeObject(getEntry(id), level));
  show('neptune');
  button.fire('click');
  show('neptune');
  assert.deepEqual([voice.state.speaking, button.textContent], [true, 'Stop']);
  show('triton');
  assert.deepEqual([voice.state.speaking, button.textContent], [false, 'Listen to Triton']);
  button.fire('click');
  show('triton', 'teen');
  assert.equal(voice.state.speaking, false);
  button.fire('click');
  objectVoice.show(null);
  assert.deepEqual([voice.state.speaking, objectVoice.element.hidden], [false, true]);
});

test('it leaves other speech alone, and works for articles and stories', (t) => {
  const { voice, objectVoice, button, synth } = setup(t);
  objectVoice.show({ id: 'story/sun/2', name: 'The Sun’s future', text: 'The Sun slowly brightens.' });
  voice.speak('A chat reply.', { owner: 'chat' });
  assert.equal(button.textContent, 'Listen to The Sun’s future');
  objectVoice.show({ id: 'story/sun/3', name: 'Red giant', text: 'It swells.' });
  objectVoice.destroy();
  assert.equal(voice.state.owner, 'chat');
  voice.stop();
  assert.equal(synth.queue.length, 0);
});

test('an online voice is disclosed next to the button, and problems are explained', (t) => {
  const online = setup(t, [fakeVoice('Cloud', { local: false })]);
  online.objectVoice.show(describeObject(getEntry('moon'), 'little'));
  assert.match(online.objectVoice.element.textContent, /are sent there/);
  const local = setup(t);
  local.objectVoice.show(describeObject(getEntry('moon'), 'little'));
  assert.doesNotMatch(local.objectVoice.element.textContent, /online/);
  local.button.fire('click');
  local.synth.queue[0].fire('error', { error: 'synthesis-failed' });
  assert.match(local.objectVoice.element.textContent, /Try another one/);
  const silent = setup(t, []);
  silent.objectVoice.show(describeObject(getEntry('moon'), 'little'));
  assert.equal(silent.objectVoice.element.hidden, true);
});
