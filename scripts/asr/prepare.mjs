// Build-only preparation of optional, same-origin ASR. Nothing runs at app startup.
// Use an isolated pinned dependency lock, never client-side third-party scripts.
import { readFile, mkdir, writeFile, copyFile, rm, mkdtemp, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here=dirname(fileURLToPath(import.meta.url));
const root=join(here,'../..');
const target=join(root,'public/asr/v1');
const staging=await mkdtemp(join(root,'.asr-staging-'));
const output=staging;
const manifest=JSON.parse(await readFile(join(here,'model-manifest.json'),'utf8'));
const modelPath=join(output,'models/whisper-tiny.en');
await mkdir(join(output,'runtime'),{recursive:true});
for(const [name,expected] of Object.entries(manifest.files)){
 const url='https://huggingface.co/'+manifest.repo+'/resolve/'+manifest.revision+'/'+name;
 const p=join(modelPath,name);await mkdir(dirname(p),{recursive:true});
 // A build-time network failure must not publish a broken feature.
 const r=await fetch(url,{signal:AbortSignal.timeout(180_000)});
 if(!r.ok)throw Error('Model download failed: '+name+' '+r.status);
 const bytes=Buffer.from(await r.arrayBuffer());
 if(bytes.length!==expected.bytes||createHash('sha256').update(bytes).digest('hex')!==expected.sha256)throw Error('Model integrity check failed: '+name);
 await writeFile(p,bytes);console.log('Verified',name,bytes.length);
}
execFileSync(join(root,'node_modules/.bin/esbuild'),[join(here,'worker.mjs'),'--bundle','--platform=browser','--format=esm','--minify','--outfile='+join(output,'asr-worker.mjs')],{stdio:'inherit',cwd:here});
for(const name of ['ort-wasm-simd-threaded.asyncify.mjs','ort-wasm-simd-threaded.asyncify.wasm']){
 await copyFile(join(here,'node_modules/onnxruntime-web/dist',name),join(output,'runtime',name));
}
await copyFile(join(here,'node_modules/@huggingface/transformers/LICENSE'),join(output,'TRANSFORMERS-LICENSE.txt'));
await copyFile(join(here,'ONNXRUNTIME-LICENSE.txt'),join(output,'ONNXRUNTIME-LICENSE.txt'));
await copyFile(join(here,'ONNXRUNTIME-THIRD-PARTY-NOTICES.txt'),join(output,'ONNXRUNTIME-THIRD-PARTY-NOTICES.txt'));
await copyFile(join(here,'WHISPER-LICENSE.txt'),join(output,'WHISPER-LICENSE.txt'));
await copyFile(join(here,'model-manifest.json'),join(output,'model-manifest.json'));
await mkdir(dirname(target),{recursive:true});
await rm(target,{recursive:true,force:true});
await rename(staging,target);
console.log('Optional ASR assets ready (not preloaded).');
