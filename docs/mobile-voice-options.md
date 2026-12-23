# Voice on phones and tablets: options and release gates

Research checked 23 December 2026. Web compatibility varies by browser, OS, device, language pack, available storage and actual runtime performance. No physical mobile audio test claimed. Do not turn device detection into a hard-coded model/brand allowlist.

## Recommended rollout

| Capability | Default | Optional upgrade |
|---|---|---|
| 5–10 minute planet stories | Device text-to-speech, source-grounded scripts, chapter controls | Pre-render original narration into chapter audio, with exact time and improved voice |
| Questions | Typed questions and device speech output; existing verified local Web Speech recognition when available | An explicit download of local ASR on browsers without verified local recognition |
| Conversation | Local retrieval from the cited encyclopedia, optional press-to-ask/read-back; no generative model necessary | Validated local model to phrase supported answers; never replace the source or invent references |
| Web research | Explicit separate action with disclosure, not automatic for children or spoken turns | No unbounded browsing or hidden third-party calls |
| Background music | Procedural score, explicit tap, shared ducking/stop | User-chosen track; stop or quieten before voice input |

### Why this order

1. **Narration:** no extra Atlas model download for a device voice that's already available. If the local voice is missing, use text and optionally a pre-rendered chapter, not a forced network synth. Current progress is an estimate because browser TTS exposes no reliable seekable audio clock. Pre-rendered chapter audio gives genuine seek, pause, exact duration and consistent pronunciation across browsers. At 32 kb/s mono speech, a 7-minute tour is about 1.68 MB; 344 tours average about 578 MB (not measured). Individual chapters are much smaller and can be requested only on play; don't preload the whole pack. Current dist is approximately 6.4 MiB. GitHub Pages has a 1 GB published site limit and soft 100 GB/month bandwidth. Leave room for images, future content and alternate voice packs. Avoid committing all generated variants to ordinary Git history; measure total and test accessibility. Use a licensed synthetic voice and original scripts.
2. **Microphone:** default Web Speech recognition may transmit audio. Only use the existing browser path when processLocally is explicitly required and availability confirms the language pack. Phones without that feature can type or use keyboard dictation (controlled by the OS and its own privacy settings); do not represent keyboard dictation as known-local. Show a clear unavailable message. A separate on-device Whisper option can work around inconsistent browser speech services without needing an LLM.
3. **Experimental local ASR:** Xenova/whisper-tiny.en q8 encoder 10.1 MB + merged decoder 30.7 MB + tokenizer 2.13 MB. About 43 MB weights/tokenizer; budget **70–75 MB** including runtime and config (actual browser transferred bytes and chosen graph must be measured). Pin model and runtime versions; verify licence and integrity; do not download other graph variants. A single-thread WASM worker must be tested on static GitHub Pages without assuming COOP/COEP headers or shared-memory support. WebGPU may be faster on supported devices but request an adapter and run a small check; it is optional, not an entitlement. Browser WebGPU is in Safari 26 on iOS/iPadOS, but support alone does not establish that a particular ONNX model runs or stays within memory. Resample short audio to 16 kHz mono in memory, release all tracks after each deliberately initiated turn, never write or transmit the recording, no automatic cloud fallback. Worker must be abortable/disposable; stop upon page hiding, navigation, denial, timeout or error, and leave editable typed transcript fallback. Pause music/3D while processing on low-power devices. Test silence and background noise as well as adult speech; avoid storing children's voices.
4. **Richer voices for dynamic answers:** Kokoro-82M ONNX q8 weights 92.4 MB (mixed q8f16 86 MB, not guaranteed compatible with all WebGPU adapters). Budget ~100 MB+ if direct local generation is opted into. For fixed stories prefer synthesising once on Mac with licence checked and distributing small per-chapter audio, for mobile efficiency and real scrub controls. OS voice is the efficient dynamic answer default. Consider a small downloadable voice only after timing first audio, chapter generation, battery and pronunciation on actual phones.
5. **Local LLM:** desktop Chrome foundation model availability is not a phone/tablet strategy (official docs say desktop/laptop, not Android/iOS). Existing compact models failed source/abstention/format checks, including the fine-tuned Gemma E2B. Do not make a model download compulsory to use voice dialogue. Retrieval and short source passages are already useful; a browser model is optional only if measured accuracy, latency, memory and citation fidelity justify the cost. A model must select supported sections or quote them and abstain when no evidence exists. Age-appropriate content and privacy are required.
6. **Downloads:** model assets are fetched only on an adult's explicit download action, with size, source and progress, cancel, remove/clear controls and Wi-Fi suggestion. Before download check browser storage estimate (which can be approximate); handle cache eviction, quota failures and private browsing without breaking normal app. No persistent audio or transcript. Do not request persistent storage without explaining it.

## Test matrix and stop criteria

| Case | Expected outcome |
|---|---|
| Small phone 320/390 px, older Android Chrome or iOS Safari without verified local recognition | Title narration button, music, typed Q&A and fallback explanation work. No automatic model or audio download. |
| iPad portrait/landscape (Safari 26 and older supported device) | Player/chapter/stop fit, keyboard never hides critical controls, app degrades to 2D if necessary. |
| Eligible Chrome Android and desktop / Safari iOS/iPadOS, WebGPU and WASM independently | Model download opt-in only. Verify one actual download and no outbound mic data. Each selected graph works; no unconditional GPU claim. |
| Synthetic/adult recordings: “Why are there dark patches on the Moon?”, “Are they wet?”, “Tell me more about Enceladus”, “What was Theia?”, “Why is Venus's day longer than its year?” | Editable accurate enough recognition; correct context/specification; cited answer; unknown asks abstain. No permanent recording. |
| Audio interruptions, lock screen/tab switch, navigation, close, denial, reload, slow network/storage pressure | Mic off visibly, no self-transcription or automatic re-arm, release stream/memory, music restores or stays explicitly off, typed fallback works, no stale answer. |
| 20 successive turns in a 3D session | Record first-response latency, P50/P95 latency from finish to answer, real-time factor for STT (inference time / spoken duration), failures, battery/thermal warnings, memory growth, navigation and device-specific differences. Initial target: p95 ≤ 4s for a short warm local STT answer; if not, maintain editable transcript and decline to call it live conversation. |
| Pre-rendered audio pilot | Confirm licence, pronunciation, duration, actual download and bitrate, seek/replay exact chapter, background behavior, mute & offline fallback. Use one track on owned devices before scaling. |

References (primary project docs and official specifications):
- Web Speech local processing: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/processLocally
- Chrome built-in AI device support: https://developer.chrome.com/docs/ai/get-started
- Safari WebGPU support: https://webkit.org/blog/17333/webkit-features-in-safari-26-0/
- Transformers.js WASM/WebGPU: https://huggingface.co/docs/transformers.js/en/index
- ASR exact model file sizes: https://huggingface.co/Xenova/whisper-tiny.en/tree/main/onnx and https://huggingface.co/Xenova/whisper-tiny.en/tree/main
- Kokoro weight variants: https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/README.md
- Media capture API: https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
- Storage and eviction: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- Pages quotas: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

Changes implemented now: build narration only when first asked, avoid building the whole guide index for authored narration, and explain unavailable private speech input instead of silently falling back to a network service. Model and pre-rendered audio options are proposals, not shipped or physically tested.

## Initial isolated ASR benchmark (not a phone test)

Pinned Transformers.js 4.3.2 and Xenova/whisper-tiny.en revision 79fb389fc764e7c395bd330e9531d9d32ada7049, q8, native ONNX Runtime CPU in a cloud x86-64 process. Public JFK sample (11 seconds; no user recordings), decoded into 16 kHz mono samples. Exact downloaded encoder + merged decoder + tokenizer and small configuration files: approximately 42.99 MB decimal. The installed ONNX Runtime Web package contains a 14.26 MB standard SIMD WASM binary (other variants are larger); a mobile download must use only the selected graph/runtime variant. No Atlas dependency, model weight or audio fixture added to the website.

| Native CPU variation | Cold pipeline load | 3 inference times | Process RSS sampled after final inference |
|---|---:|---:|---:|
| Default | 10.25 s including downloads | 1.70 / 1.17 / 1.04 s | 900 MB |
| Single-thread, CPU arena disabled | 8.35 s with warm disk cache | 3.87 / 2.59 / 2.34 s | 370 MB |

All six returned the expected sentence correctly apart from punctuation. Native process RSS is not browser tab memory, and sampled RSS is not a peak measurement. Session parameters are specifically native and may not transfer to WASM or WebGPU. The difference is a promising tuning lead, not evidence of reliable iPad/phone performance. Browser WASM cannot assume the same CPU memory allocator. Do not bundle or market this as mobile speech until a constrained Web Worker and real-device tests pass. Space-specific vocabulary, silence, long pauses and repeat session resource use remain acceptance cases. A download of about 43 MB alone is not sufficient to judge memory suitability.

## Browser lab milestone

An isolated same-origin static lab used pinned Transformers.js 4.3.2 and the same q8 Whisper encoder/decoder in a dedicated Web Worker. No remote models, Cache API, microphone, or external service allowed. The browser actually selected the 26.86 MB asyncify WASM binary, not the smaller standard runtime; the exact selected files therefore total about 70.4 MB including the ~0.54 MB bundled worker. Only a user-induced load fetched the files. The first real headless Chromium run at a 390×844 touch viewport loaded the model in ~4.1 seconds from local server and transcribed the 11-second public adult speech sample correctly in 4.5 seconds. crossOriginIsolated=false, single thread. This verifies actual WebAssembly inference on x86, not on Android/iPad ARM, no physical microphone proof. The automatically inferred processor/tokenizer was missing under local-only HTTP because metadata detection only checked non-HTTP local paths or remote Hub access; explicitly constructing WhisperTokenizer and WhisperProcessor from pinned same-origin JSON resolved the failure without enabling external requests. Neither the experimental runtime nor model weights are included in Atlas. Next: bound worker lifetime, opt-in download/cache removal, synthetic mic input proof, space vocabulary and physical mobile testing.

The Atlas UI was exercised in actual headless Chromium at 390×844, 844×390, 768×1024 and 1280×850 with a deterministic mock speech service (headless speaker/voice is not a physical audio test). This uncovered the sticky header concealing the player when the panel was scrolled, fixed by resetting the panel scroll to top on opening the player. All four sizes then showed the full player and accessible title control; chapter progress, skip, pause/resume and changing destination stopped stale speech. No startup model downloads and no page errors. Real device playback remains an acceptance gate.

Repeat browser lab run (same 390px viewport and non-cross-origin-isolated single-thread worker): model load 2.714s from the local server; actual inference 4.282s, 3.379s, 3.419s (11-second input, three correct transcripts). The Unload button stopped the worker and disabled transcribe. Every browser request was same-origin, with no model request before the load button. This is the stronger browser proof, but not a measured Android/iPad result. The next acceptance step is a finite in-memory microphone capture experiment, no recordings saved or uploaded, testing only synthetic/adult material.
