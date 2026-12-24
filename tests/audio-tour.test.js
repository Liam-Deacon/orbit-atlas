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

test('all four giants have four distinct authored tours', () => {
  for(const id of ['jupiter','saturn','uranus','neptune']){
    const tours=LEVELS.map(({id:level})=>audioTour(getEntry(id),level));
    assert.ok(tours.every(tour=>tour.authored&&tour.estimatedSeconds>=300&&tour.estimatedSeconds<=600));
    assert.equal(new Set(tours.map(tour=>tour.chapters.map(ch=>ch.text).join(' '))).size,4);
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

test('cosmic story has a separate authored, cited tour for each supported age tier', async () => {
  const { topicAudioTour } = await import('../src/data/audio-tours.js');
  const little = topicAudioTour('origins','little');
  const science = topicAudioTour('origins','science');
  for(const tour of [little,science]){
    assert.ok(tour.estimatedSeconds >= 300 && tour.estimatedSeconds <= 600);
    assert.ok(tour.chapters.length >= 5);
    assert.ok(tour.chapters.every(c=>c.sources.length&&c.text.length&&c.words>0));
  }
  assert.notEqual(little.chapters[0].text,science.chapters[0].text);
  assert.equal(topicAudioTour('unknown','science'),null);
});

test('comet and stellar-life topics are distinct cited extended journeys', async () => {
  const {topicAudioTour}=await import('../src/data/audio-tours.js');
  for(const key of ['comets','star-types']) {
    const a=topicAudioTour(key,'little'), b=topicAudioTour(key,'science');
    for(const tour of [a,b]){
      assert.equal(tour.chapters.length,6);
      assert.ok(tour.estimatedSeconds>=300&&tour.estimatedSeconds<=600);
      assert.ok(tour.chapters.every(c=>c.sources.length&&c.sources.every(s=>s.title&&s.url.startsWith('https://'))));
    }
    assert.notEqual(a.chapters[0].text,b.chapters[0].text);
  }
});

test('all twelve topic tours have separate age-level scripts, citations and 5–10 minute estimates', async () => {
  const {topicAudioTour}=await import('../src/data/audio-tours.js');
  for (const key of ['origins','comets','star-types']) {
    const tours=['little','junior','teen','science'].map(level=>topicAudioTour(key,level));
    for (const tour of tours) {
      assert.equal(tour.chapters.length,6);
      assert.ok(tour.estimatedSeconds>=300 && tour.estimatedSeconds<=600,tour.id);
      assert.ok(tour.chapters.every(c=>c.text && c.words>0 && c.sources.length && c.sources.every(s=>s.title && /^https:\/\//.test(s.url))),tour.id);
    }
    assert.equal(new Set(tours.map(t=>t.chapters.map(c=>c.text).join(' '))).size,4);
  }
});

test('lazy narration opens on demand, ignores stale results, and requires a fresh play gesture after loading', async t => {
  useFakeDocument(t);
  const view=fakeView([fakeVoice('Calm')]);
  const player=createAudioTour(createGuideVoice({view}));
  let resolve, attempts=0;
  const ready={id:'earth:science',name:'Earth',estimatedSeconds:20,profile:{pace:1,pitch:1},chapters:[{title:'Discover',text:'There is a new world to explore.'}]};
  const descriptor={id:ready.id,name:ready.name,load(){ attempts++;return new Promise(r=>{resolve=r;}); }};
  player.show(descriptor);
  assert.equal(attempts,0);
  player.trigger.fire('click');
  assert.equal(attempts,1);
  assert.equal(player.trigger.attributes['aria-busy'],'true');
  player.cancelPending();
  resolve(ready); await Promise.resolve(); await Promise.resolve();
  assert.equal(player.controls.hidden,true); assert.equal(view.speechSynthesis.queue.length,0);
  player.trigger.fire('click');
  resolve(ready); await Promise.resolve(); await Promise.resolve();
  assert.equal(player.trigger.attributes['aria-busy'],'false');
  assert.equal(view.speechSynthesis.queue.length,0);
  player.controls.all('button').find(b=>b.textContent==='Play').fire('click');
  assert.ok(view.speechSynthesis.queue.length);
  player.show(null); assert.equal(view.speechSynthesis.queue.length,0);
});
test('lazy tour failure is visible, safe and retryable', async t => {
  useFakeDocument(t);
  const view=fakeView([fakeVoice('Calm')]);
  const player=createAudioTour(createGuideVoice({view}));
  const ready={id:'earth:science',name:'Earth',estimatedSeconds:20,profile:{pace:1,pitch:1},chapters:[{title:'Discover',text:'There is a new world to explore.'}]};
  let attempt=0;
  player.show({...ready,chapters:undefined,load:()=>++attempt===1?Promise.reject(Error('offline')):Promise.resolve(ready)});
  player.trigger.fire('click'); await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
  assert.match(player.controls.textContent,/retry/);
  player.trigger.fire('click'); await Promise.resolve(); await Promise.resolve();
  assert.equal(view.speechSynthesis.queue.length,0);
  player.controls.all('button').find(b=>b.textContent==='Play').fire('click');
  assert.ok(view.speechSynthesis.queue.length);
});
test('lightweight topic descriptors agree with all authored topic names and levels', async () => {
  const {describeTopicTour,TOPIC_TOUR_NAMES}=await import('../src/data/audio-tour-loader.js');
  const {TOPIC_TOURS}=await import('../src/data/audio-tour-topics.js');
  assert.deepEqual(Object.keys(TOPIC_TOUR_NAMES).sort(),Object.keys(TOPIC_TOURS).sort());
  for (const key of Object.keys(TOPIC_TOURS)) for (const {id:level} of LEVELS) {
    const descriptor=describeTopicTour(key,level);
    assert.equal(descriptor.name,TOPIC_TOURS[key].name);
    assert.equal((await descriptor.load()).id,descriptor.id);
  }
});


test('the four large moons have independent authored Little and Science tours', () => {
  const coverage=tourCoverage();
  for(const id of ['io','europa','ganymede','titan']) for(const level of ['little','science']){
    const row=coverage.find(c=>c.id===id+':'+level);
    assert.ok(row?.authored&&row.estimatedSeconds>=300&&row.estimatedSeconds<=600,id+':'+level);
  }
});
