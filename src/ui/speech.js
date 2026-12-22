// Read-aloud, using only voices the browser reports as running on this device.
// If there is no such voice the feature stays hidden. Android is left out because
// its `localService` flag does not reliably say where the speech is made.

export function createNarrator(onChange) {
  const synth = window.speechSynthesis;
  const supported = Boolean(synth) && typeof window.SpeechSynthesisUtterance === 'function' && !/android/i.test(navigator.userAgent);
  let voice = null;
  let current = null;

  const chooseVoice = () => {
    const local = synth.getVoices().filter((v) => v.localService === true && /^en([-_]|$)/i.test(v.lang));
    voice = local.find((v) => v.default) ?? local[0] ?? null;
    onChange();
  };

  const narrator = {
    get available() { return Boolean(voice); },
    get speaking() { return Boolean(current); },
    speak(text) {
      narrator.stop();
      if (!voice || voice.localService !== true) return;
      const utterance = new window.SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = 0.92;
      const finish = () => {
        if (current !== utterance) return;
        current = null;
        onChange();
      };
      utterance.addEventListener('end', finish);
      utterance.addEventListener('error', finish);
      current = utterance;
      synth.speak(utterance);
      onChange();
    },
    stop() {
      if (!current) return;
      current = null;
      synth.cancel();
      onChange();
    },
  };

  if (supported) {
    synth.addEventListener?.('voiceschanged', chooseVoice);
    window.addEventListener('pagehide', () => narrator.stop());
    // Voices can arrive late, and the caller needs `narrator` before onChange runs.
    queueMicrotask(chooseVoice);
  }
  return narrator;
}
