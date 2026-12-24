import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createLocalAsr} from '../src/ui/guide-local-asr.js';

function viewFixture(){
  const document=Object.assign(new EventTarget(),{hidden:false,baseURI:'https://example.com/orbit-atlas/index.html'});
  const workers=[];let requested=0,resolveMic,rejectMic;
  class Worker{
    constructor(url){this.url=url.href;this.messages=[];workers.push(this)}
    postMessage(message){this.messages.push(message)}
    terminate(){this.terminated=true}
    reply(data){this.onmessage?.({data})}
  }
  class AudioContext{state='running';resume(){return Promise.resolve()}close(){this.state='closed';return Promise.resolve()}}
  class MediaRecorder{}
  const view=Object.assign(new EventTarget(),{isSecureContext:true,document,Worker,AudioContext,MediaRecorder,OfflineAudioContext:class{},location:{origin:'https://example.com'},
    navigator:{userActivation:{isActive:false},mediaDevices:{getUserMedia(){requested++;return new Promise((r,j)=>{resolveMic=r;rejectMic=j})}}}
  });
  return {view,workers,get requested(){return requested},grant(stream){resolveMic(stream)},deny(){rejectMic(new Error("denied"))}};
}
test('model loading requires a fresh click, same-origin URL and creates no microphone request',()=>{
  const f=viewFixture(),asr=createLocalAsr({view:f.view});
  assert.equal(asr.state.supported,true);assert.equal(f.workers.length,0);
  assert.equal(asr.load(),false);assert.equal(f.workers.length,0);
  f.view.navigator.userActivation.isActive=true;
  assert.equal(asr.load(),true);assert.equal(asr.state.phase,'loading');
  assert.equal(f.workers[0].url,'https://example.com/orbit-atlas/asr/v1/asr-worker.mjs');
  assert.equal(f.requested,0);assert.deepEqual(f.workers[0].messages,[{type:'init'}]);
  asr.unload();f.workers[0].reply({type:'ready'});
  assert.equal(f.workers[0].terminated,true);assert.equal(asr.state.phase,'unloaded');
});
test('late mic permission is released after cancellation without returning words',async()=>{
  const f=viewFixture(),asr=createLocalAsr({view:f.view});
  f.view.navigator.userActivation.isActive=true;asr.load();f.workers[0].reply({type:'ready'});
  let received=0;const record=asr.record(()=>received++);
  assert.equal(f.requested,1);asr.unload();
  let stopped=0;f.grant({getTracks:()=>[{stop(){stopped++}}]});
  assert.equal(await record,false);assert.equal(stopped,1);assert.equal(received,0);
  assert.equal(asr.state.active,false);assert.equal(asr.state.phase,'unloaded');
});
test('visibility change cancels a turn but keeps an explicitly loaded idle model; pagehide unloads',async()=>{
  const f=viewFixture(),asr=createLocalAsr({view:f.view});
  f.view.navigator.userActivation.isActive=true;asr.load();
  f.view.document.hidden=true;f.view.document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(f.workers[0].terminated,undefined);
  f.workers[0].reply({type:'ready'});assert.equal(asr.state.phase,'ready');
  let heard=0;assert.equal(await asr.record(()=>heard++),false);assert.equal(f.requested,0);
  f.view.document.hidden=false;
  const pending=asr.record(()=>heard++);assert.equal(f.requested,1);
  f.view.document.hidden=true;f.view.document.dispatchEvent(new Event('visibilitychange'));
  let stopped=0;f.grant({getTracks:()=>[{stop(){stopped++}}]});
  assert.equal(await pending,false);assert.equal(stopped,1);assert.equal(heard,0);
  assert.equal(asr.state.phase,'ready');assert.equal(f.workers[0].terminated,undefined);
  f.view.dispatchEvent(new Event('pagehide'));assert.equal(f.workers[0].terminated,true);assert.equal(asr.state.phase,'unloaded');
});
test('permission denial and cancelling before inference keep model available without re-download',async()=>{
  const f=viewFixture(),asr=createLocalAsr({view:f.view});
  f.view.navigator.userActivation.isActive=true;asr.load();f.workers[0].reply({type:'ready'});
  const first=asr.record(()=>assert.fail('unexpected words'));f.deny();assert.equal(await first,false);
  assert.equal(asr.state.phase,'ready');assert.equal(f.workers.length,1);assert.equal(f.workers[0].terminated,undefined);
  const second=asr.record(()=>assert.fail('unexpected words'));asr.cancelTurn();
  let stopped=0;f.grant({getTracks:()=>[{stop(){stopped++}}]});
  assert.equal(await second,false);assert.equal(stopped,1);assert.equal(asr.state.phase,'ready');assert.equal(f.workers.length,1);
  asr.unload();
});
test('unsupported or insecure browsers do not start the worker',()=>{
  const f=viewFixture();f.view.isSecureContext=false;f.view.navigator.userActivation.isActive=true;
  const asr=createLocalAsr({view:f.view});assert.equal(asr.state.supported,false);assert.equal(asr.load(),false);assert.equal(f.workers.length,0);
});
