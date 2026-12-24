// Experimental, standalone browser worker. Every file is same-origin, pinned and
// served locally. No recording, storage, or external search.
import {WhisperFeatureExtractor,WhisperProcessor,WhisperTokenizer,AutoModelForSpeechSeq2Seq,AutomaticSpeechRecognitionPipeline,env} from '@huggingface/transformers';
env.allowRemoteModels=false;
env.allowLocalModels=true;
env.localModelPath=new URL('./models/',import.meta.url).href;
env.useBrowserCache=false;
env.backends.onnx.wasm.numThreads=1;
env.backends.onnx.wasm.wasmPaths=new URL('./runtime/',import.meta.url).href;
let asr,loading=false,busy=false;
self.onmessage=async ({data})=>{
  if (data?.type==='init' && !asr && !loading) {
    loading=true;
    try{
      const t=performance.now();
      const modelId='whisper-tiny.en';
      const options={device:'wasm',dtype:'q8',local_files_only:true,progress_callback: info=>{if(info.status==='progress')postMessage({type:'progress',progress:info.progress});}};
      const config=await(await fetch(new URL('./models/whisper-tiny.en/preprocessor_config.json',import.meta.url))).json();
      const tokenizerJson=await(await fetch(new URL('./models/whisper-tiny.en/tokenizer.json',import.meta.url))).json();
      const tokenizerConfig=await(await fetch(new URL('./models/whisper-tiny.en/tokenizer_config.json',import.meta.url))).json();
      const tokenizer=new WhisperTokenizer(tokenizerJson,tokenizerConfig);
      const processor=new WhisperProcessor({}, {feature_extractor:new WhisperFeatureExtractor(config),tokenizer});
      const model=await AutoModelForSpeechSeq2Seq.from_pretrained(modelId,options);
      asr=new AutomaticSpeechRecognitionPipeline({task:'automatic-speech-recognition',model,tokenizer,processor});
      postMessage({type:'ready',ms:performance.now()-t,isolated:self.crossOriginIsolated});
    }catch(err){postMessage({type:'error',message:String(err)});}
    finally{loading=false;}
    return;
  }
  if(data?.type==='transcribe')postMessage({type:'progress',status:'received',file:String(data.audio?.length)+' samples'});
  if(data?.type==='transcribe' && asr && !busy && data.audio instanceof Float32Array && data.audio.length>0 && data.audio.length<=320000){
    busy=true;
    try{
      const t=performance.now();
      const result=await asr(data.audio,{return_timestamps:false,max_new_tokens:64});
      postMessage({type:'answer',id:data.id,text:result.text,ms:performance.now()-t});
    }catch(err){postMessage({type:'error',message:String(err)});}
    finally{data.audio.fill(0);busy=false;}
  }
};
