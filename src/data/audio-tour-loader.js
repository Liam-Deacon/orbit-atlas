// Only load the large authored corpus when a listener opens a tour.
import { TOUR_LEVELS, authoredTour } from './audio-tour-utils.js';
import { EARTH_SCIENCE, earthTopic } from './earth-science/manifest.js';

/** Runs `load` once. Afterwards the result is there at once, so Play still counts as the listener's tap. */
function once(load) {
  let loaded, pending;
  return () => loaded ?? (pending ??= load().then(module => (loaded = module), error => {
    pending = undefined;
    throw error;
  }));
}
function deferred(load, resolve, isCurrent = () => true) {
  const module = load();
  const current = value => isCurrent() ? resolve(value) : null;
  return typeof module.then === 'function' ? module.then(current) : current(module);
}
const loadCorpus = once(() => import('./audio-tours.js'));
export function loadObjectTour(entry, level, isCurrent) {
  return deferred(loadCorpus, module => module.audioTour(entry, level), isCurrent);
}
export const TOPIC_TOUR_NAMES = Object.freeze({
  origins: 'The story of the universe', comets: 'Comets', 'star-types': 'Star Types',
});

/** Dynamic Earth: one file for each subject, holding its four scripts. */
const EARTH_TOURS = {
  plates: once(() => import('./earth-science/tours/plates.js')),
  volcanoes: once(() => import('./earth-science/tours/volcanoes.js')),
  earthquakes: once(() => import('./earth-science/tours/earthquakes.js')),
  tsunamis: once(() => import('./earth-science/tours/tsunamis.js')),
  tornadoes: once(() => import('./earth-science/tours/tornadoes.js')),
  cyclones: once(() => import('./earth-science/tours/cyclones.js')),
  lightning: once(() => import('./earth-science/tours/lightning.js')),
  aurora: once(() => import('./earth-science/tours/aurora.js')),
  water: once(() => import('./earth-science/tours/water.js')),
  ice: once(() => import('./earth-science/tours/ice.js')),
};
export const EARTH_TOUR_IDS = Object.freeze(Object.keys(EARTH_TOURS));

function describeEarthTour(topic, level) {
  const [section, key] = topic.split('/');
  if (section !== EARTH_SCIENCE || !Object.hasOwn(EARTH_TOURS, key)) return null;
  const id = `topic-${topic}:${level}`;
  const { name } = earthTopic(key);
  return { id, name, load: isCurrent => deferred(EARTH_TOURS[key], module => authoredTour({ id, name, level, chapters: module.default[level] }), isCurrent) };
}
export function describeTopicTour(topic, level) {
  if (!TOUR_LEVELS.includes(level)) return null;
  const name = TOPIC_TOUR_NAMES[topic];
  if (typeof name !== 'string') return describeEarthTour(topic, level);
  return {id: 'topic-' + topic + ':' + level, name, load: isCurrent => deferred(loadCorpus, module => module.topicAudioTour(topic, level), isCurrent)};
}
