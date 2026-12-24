// Only load the large authored corpus when a listener opens a tour.
let loaded, pending;
function loadCorpus() {
  if (loaded) return loaded;
  pending ??= import('./audio-tours.js').then(module => (loaded = module), error => {
    pending = undefined;
    throw error;
  });
  return pending;
}
function deferred(resolve, isCurrent = () => true) {
  const module = loadCorpus();
  const current = value => isCurrent() ? resolve(value) : null;
  return typeof module.then === 'function' ? module.then(current) : current(module);
}
export function loadObjectTour(entry, level, isCurrent) {
  return deferred(module => module.audioTour(entry, level), isCurrent);
}
export const TOPIC_TOUR_NAMES = Object.freeze({
  origins: 'The story of the universe', comets: 'Comets', 'star-types': 'Star Types',
});
export function describeTopicTour(topic, level) {
  const name = TOPIC_TOUR_NAMES[topic];
  if (typeof name !== 'string' || !['little', 'junior', 'teen', 'science'].includes(level)) return null;
  return {id: 'topic-' + topic + ':' + level, name, load: isCurrent => deferred(module => module.topicAudioTour(topic, level), isCurrent)};
}
