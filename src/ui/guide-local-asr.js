// Experimental user-initiated on-device speech recognition. No audio storage,
// remote inference, automatic recording, or automatic cloud fallback.
import { el } from './dom.js';
const MAX_MS=15_000, MAX_BYTES=4*1024*1024, SAMPLE_RATE=16_000;
const fallback='You can still type or use your device keyboard dictation.';
const tidy=s=>[...String(s??'').normalize('NFC').replace(/[\p{C}\s]+/gu,' ').trim()].slice(0,300).join('');

export function createLocalAsr({view=globalThis.window,voice=null,onStart=()=>{}}={}) {
  const supported=Boolean(view?.isSecureContext && view?.Worker && view?.MediaRecorder && view?.AudioContext && view?.OfflineAudioContext && view?.navigator?.mediaDevices?.getUserMedia && view?.navigator?.userActivation);
  const watchers=new Set();
  let worker=null, session=null, phase='unloaded', message='', generation=0, turnId=0, loadTimer;
  const notify=(next,text)=>{phase=next;message=text;for(const fn of watchers)fn(api.state);};
  const tapped=()=>view.navigator.userActivation?.isActive===true && !view.document.hidden;
  const release=mine=>{
    clearTimeout(mine?.timer);
    mine?.stream?.getTracks().forEach(t=>t.stop());
    if(mine) mine.stream=null;
  };
  const clearTurn=()=>{
    const mine=session;session=null;
    if(mine){
      mine.chunks=[];
      try{if(mine.recorder?.state==='recording')mine.recorder.stop()}catch{}
      release(mine);try{void mine.context?.close().catch(()=>{})}catch{}
    }
  };
  function unload(text='Local model unloaded. Recording cleared.'){
    generation++;clearTimeout(loadTimer);clearTurn();
    worker?.terminate();worker=null;notify('unloaded',text);
  }
  function fail(text){unload(text+' '+fallback);}
  function failTurn(text){
    if(session?.posted){fail(text);return;}
    clearTurn();notify('ready',text+' '+fallback);
  }
  function finish(){
    const mine=session;
    if(!mine || mine.recorder?.state!=='recording')return;
    clearTimeout(mine.timer);notify('processing','Preparing your recording locally…');
    // Stop recording before processing; the onstop event collects the final Blob.
    try{mine.recorder.stop();release(mine);mine.timer=setTimeout(()=>failTurn('Recording processing timed out.'),30_000)}
    catch{failTurn('Could not finish recording.')}
  }
  async function transcribe(blob,mine){
    let raw,mono,result,context;
    try{
      if(session!==mine || view.document.hidden)return;
      if(!blob.size||blob.size>MAX_BYTES)throw Error('Empty or oversized recording');
      context=mine.context;
      raw=await context.decodeAudioData(await blob.arrayBuffer());
      if(session!==mine || view.document.hidden)return;
      const n=Math.min(raw.length,Math.floor(raw.sampleRate*MAX_MS/1000));
      mono=context.createBuffer(1,n,raw.sampleRate);
      const channel=mono.getChannelData(0);
      for(let k=0;k<raw.numberOfChannels;k++){
        const data=raw.getChannelData(k);
        for(let i=0;i<n;i++)channel[i]+=data[i]/raw.numberOfChannels;
      }
      const off=new view.OfflineAudioContext(1,Math.max(1,Math.floor(n*SAMPLE_RATE/raw.sampleRate)),SAMPLE_RATE);
      const source=off.createBufferSource();source.buffer=mono;source.connect(off.destination);source.start();
      result=await off.startRendering();
      if(session!==mine || view.document.hidden)return;
      const audio=new Float32Array(result.getChannelData(0));
      let voiced=0; const frame=320;
      for(let i=0;i+frame<=audio.length;i+=frame){let energy=0;for(let j=i;j<i+frame;j++)energy+=audio[j]*audio[j];if(Math.sqrt(energy/frame)>0.006)voiced+=frame;}
      if(voiced<0.12*SAMPLE_RATE){
        audio.fill(0);clearTurn();notify('ready','No speech detected. Try again.');return;
      }
      notify('processing','Transcribing on this device…');
      mine.posted=true;worker.postMessage({type:'transcribe',id:mine.id,audio},[audio.buffer]);
    }catch{if(session===mine)failTurn('Could not read the recording.')}
    finally{
      for(const buffer of [raw,mono,result])if(buffer)for(let i=0;i<buffer.numberOfChannels;i++)buffer.getChannelData(i).fill(0);
      try{if(context?.state!=='closed')await context?.close()}catch{}
    }
  }
  const api={
    get state(){return {supported,phase,message,active:Boolean(session)}},
    watch(fn){watchers.add(fn);return ()=>watchers.delete(fn)},
    load(){
      if(!supported||!tapped()||worker)return false;
      const ticket=++generation;
      notify('loading','Downloading and loading the optional local model (about 71 MB)…');
      try{
        const url=new URL('./asr/v1/asr-worker.mjs',view.document.baseURI);
        if(url.origin!==view.location.origin)throw Error('Unexpected origin');
        const w=new view.Worker(url,{type:'module'});worker=w;
        loadTimer=setTimeout(()=>{if(ticket===generation)fail('Local model download timed out.')},600_000);
        w.onmessage=({data})=>{
          if(ticket!==generation||worker!==w)return;
          if(data?.type==='ready'){clearTimeout(loadTimer);notify('ready','Ready. Press Record when you want to talk.')}
          else if(data?.type==='progress'&&phase==='loading'){
            const pct=Number(data.progress);if(Number.isFinite(pct))notify('loading','Loading optional speech model… '+Math.round(Math.max(0,Math.min(100,pct)))+'% of current file');
          }
          else if(data?.type==='answer'&&session&&data.id===session.id&&phase==='processing'){
            const mine=session;const words=tidy(data.text);clearTurn();
            notify('ready',words?'Review your words or ask another question.':'No speech recognised. Try again.');
            if(words&&!view.document.hidden)mine.onWords(words);
          }else if(data?.type==='error')fail('Local model could not finish.');
        };
        w.onerror=()=>{if(ticket===generation)fail('Local model unavailable on this build or device.')};
        w.postMessage({type:'init'});
      }catch{fail('Local model could not start.');return false}
      return true;
    },
    async record(onWords){
      if(!tapped()||phase!=='ready'||session||!worker)return false;
      // The AudioContext is created within the real gesture for mobile Safari.
      onStart();voice?.stop();
      const mine={id:++turnId,posted:false,onWords,stream:null,recorder:null,chunks:[],bytes:0,context:null,timer:null};
      session=mine;notify('starting','Waiting for microphone permission…');
      try{
        mine.timer=setTimeout(()=>{if(session===mine)failTurn('Microphone permission timed out.')},30_000);
        mine.context=new view.AudioContext();
        void mine.context.resume().catch(()=>{});
        const stream=await view.navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true},video:false});
        if(session!==mine||view.document.hidden){stream.getTracks().forEach(t=>t.stop());return false}
        clearTimeout(mine.timer);mine.stream=stream;
        const r=new view.MediaRecorder(stream);mine.recorder=r;
        r.ondataavailable=({data})=>{
          if(session!==mine||!data.size)return;
          mine.bytes+=data.size;
          if(mine.bytes>MAX_BYTES){failTurn('Recording exceeded 4 MB; cleared.');return}
          mine.chunks.push(data);
        };
        r.onerror=()=>{if(session===mine)failTurn('Microphone error; cleared.')};
        r.onstop=()=>{
          if(session!==mine)return;
          release(mine);
          mine.timer=setTimeout(()=>{if(session===mine)failTurn('Local transcription timed out.')},30_000);
          const blob=new Blob(mine.chunks,{type:r.mimeType});mine.chunks=[];notify('processing','Preparing your recording locally…');
          void transcribe(blob,mine);
        };
        for(const t of stream.getTracks())t.addEventListener('ended',()=>{if(session===mine&&phase==='recording')failTurn('Microphone disconnected; cleared.')},{once:true});
        r.start(250);notify('recording','Recording locally. Maximum 15 seconds.');mine.timer=setTimeout(finish,MAX_MS);
        return true;
      }catch{if(session===mine)failTurn('Microphone unavailable or permission denied.');return false}
    },
    finish,
    cancelTurn(){if(session)failTurn('Recording cancelled and cleared.');},
    unload,
  };
  if(supported){
    view.document.addEventListener('visibilitychange',()=>{if(view.document.hidden&&session)api.cancelTurn()});
    for(const event of ['pagehide','popstate','hashchange'])view.addEventListener(event,()=>{if(worker)unload()});
    voice?.watch(()=>{if(voice.state.speaking&&session)api.cancelTurn()});
  }
  return api;
}

export function createLocalAsrControls(asr,{field,onWords=()=>{},automatic=()=>false}){
  const status=el('p',{role:'status',class:'guide-talk__status'});
  const download=el('button',{type:'button',class:'button button--quiet',onclick:()=>asr.load()},'Download local model (~71 MB)');
  const record=el('button',{type:'button',class:'button button--quiet',onclick:()=>{
    asr.record(words=>{
      field.value=(field.value.trim()?field.value.trim()+' '+words:words).slice(0,field.maxLength>0?field.maxLength:300);
      if(automatic()&&!/^(?:\[.*\]|\(.*\)|thank you[.!]?|thanks[.!]?)$/i.test(words.trim()))onWords(field.value);else{field.focus();field.setSelectionRange?.(field.value.length,field.value.length)}
    });
  }},'Record question');
  const finish=el('button',{type:'button',class:'button button--quiet',onclick:()=>asr.finish()},'Finish recording');
  const cancel=el('button',{type:'button',class:'button button--quiet',onclick:()=>asr.unload()},'Cancel and unload');
  const wrap=el('div',{class:'guide-talk'},el('p',{class:'guide-talk__privacy'},'Experimental English speech recognition. Download approximately 71 MB, ideally on Wi-Fi. Requires a capable device. The recording stays in memory on this device; no audio is uploaded or saved. Each recording needs a separate tap; max 15 seconds. This is not a general-purpose AI model. Ask a grown-up before enabling.'),el('div',{class:'guide-talk__actions'},download,record,finish,cancel),status);
  const draw=st=>{
    const focused=globalThis.document?.activeElement;
    download.hidden=st.phase!=='unloaded';
    record.hidden=st.phase!=='ready';
    finish.hidden=st.phase!=='recording';
    cancel.hidden=st.phase==='unloaded';
    status.textContent=st.message;
    if(focused===download&&download.hidden)cancel.focus();
    if(focused===record&&record.hidden)cancel.focus();
    if(focused===cancel&&st.phase==='recording')finish.focus();
    if(focused===finish&&finish.hidden)cancel.focus();
    if(focused===cancel&&cancel.hidden)download.focus();
  };
  draw(asr.state);asr.watch(draw);
  return wrap;
}
