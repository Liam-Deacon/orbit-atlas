import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATALOG, LEVELS, getEntry } from '../src/data/catalog.js';
import { audioTour, tourCoverage } from '../src/data/audio-tours.js';
import { createAudioTour } from '../src/ui/audio-tour.js';
import { createGuideVoice, speechParts } from '../src/ui/guide-voice.js';
import { installMusicQuickToggle } from '../src/ui/ambient-music.js';
import { fakeView, fakeVoice, useFakeDocument } from './guide-fakes.js';

test('every destination has cited chapters at every mode with honest durations', () => {
  for (const entry of CATALOG) for (const {id} of LEVELS) {
    const tour = audioTour(entry, id);
    assert.ok(tour.chapters.length > 0 && tour.estimatedSeconds > 0, tour.id);
    assert.ok(tour.chapters.every(ch => ch.sources.length && ch.text && ch.words > 0), tour.id);
  }
  assert.equal(tourCoverage().length, CATALOG.length * LEVELS.length);
  assert.notEqual(audioTour(getEntry('earth'),'little').chapters[0].text,audioTour(getEntry('earth'),'science').chapters[0].text);
});
test('tour controls require tap, advance, pause, resume, jump and stop on changed destination', t => {
  useFakeDocument(t);
  const view = fakeView([fakeVoice('Calm')]);
  const synth = view.speechSynthesis;
  const voice = createGuideVoice({view});
  const player = createAudioTour(voice);
  const tour = {id:'earth:little',name:'Earth',estimatedSeconds:10,profile:{pace:.88,pitch:1.08},
    chapters:[{title:'One',text:'The first sentence. The second sentence.'},{title:'Two',text:'The last sentence.'}]};
  player.show(tour);
  assert.equal(synth.queue.length,0);
  player.trigger.fire('click');
  assert.equal(synth.queue.length,3);
  synth.finishNext();
  assert.equal(voice.state.progress.completed,1);
  assert.equal(synth.queue[0].pitch,1.026);
  const pause = player.controls.all('button').find(b => b.textContent === 'Pause');
  pause.fire('click'); assert.equal(synth.queue.length,0);
  player.controls.all('button').find(b=>b.textContent === 'Play').fire('click');
  assert.equal(synth.queue.length,2);
  synth.finishNext();
  assert.equal(voice.state.progress.chapter,1);
  player.controls.all('button').find(b=>b.attributes['aria-label']==='Replay chapter').fire('click');
  assert.equal(synth.queue.length,1);
  player.show({...tour,id:'mars:little',name:'Mars'});
  assert.equal(synth.queue.length,0);
  assert.equal(player.controls.hidden,true);
});
test('music quick button reflects shared engine and is opt-in', t => {
  useFakeDocument(t);
  const button = document.createElement('button');
  let listener;
  const music={status:'off',watch(cb){listener=cb;cb()},toggle(){this.status=this.status==='off'?'playing':'off';listener()}};
  installMusicQuickToggle(music,button);
  assert.equal(button.attributes['aria-label'],'Play space music');
  button.fire('click');
  assert.equal(button.attributes['aria-pressed'],'true');
  music.status='blocked'; listener();
  assert.equal(button.attributes['aria-label'],'Resume space music');
});

test('authored tours meet the duration target without duplicate chapters, with sources', () => {
  const coverage = tourCoverage();
  for (const row of coverage.filter(c=>c.authored)) {
    const [id,level] = row.id.split(':');
    const tour = audioTour(getEntry(id),level);
    assert.ok(row.estimatedSeconds >= 300 && row.estimatedSeconds <= 600,row.id);
    assert.ok(tour.chapters.length >= 5,row.id);
    assert.equal(new Set(tour.chapters.map(c=>c.text)).size,tour.chapters.length,row.id);
    assert.ok(tour.chapters.every(c=>c.sources.every(s=>s.title && /^https:\/\//.test(s.url))),row.id);
    assert.ok(tour.chapters.every(c=>c.text.length <= 4000),row.id);
  }
  for (const id of ['sun','mercury','earth','venus','moon','mars','triton']) for (const level of ['little','science']) {
    assert.equal(coverage.find(c=>c.id===id+':'+level).authored,true,id+':'+level);
  }
});

test('browse without building any narration or guide index until the title button is pressed', t => {
  useFakeDocument(t);
  const view=fakeView([fakeVoice('Calm')]);
  const player=createAudioTour(createGuideVoice({view}));
  let loaded=0;
  const deferred=(id)=>({id,name:id,load(){
    loaded++;
    return {id,name:id,estimatedSeconds:20,profile:{pace:1,pitch:1},chapters:[{title:'Discover',text:'There is a new world to explore.'}]};
  }});
  player.show(deferred('moon:little'));
  player.show(deferred('earth:little'));
  assert.equal(loaded,0);
  player.trigger.fire('click');
  assert.equal(loaded,1);
  assert.ok(view.speechSynthesis.queue.length);
  player.show(deferred('earth:little'));
  assert.equal(loaded,1);
  player.trigger.fire('click');
  assert.equal(view.speechSynthesis.queue.length,0);
  player.trigger.fire('click');
  assert.equal(loaded,1);
  player.show(deferred('saturn:science'));
  assert.equal(view.speechSynthesis.queue.length,0);
  assert.equal(loaded,1);
});
