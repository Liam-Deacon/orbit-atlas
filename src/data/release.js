/** The short commit id of a published build, or 'local'. vite.config.js puts it here. */
export const BUILD = typeof __BUILD_ID__ === 'string' ? __BUILD_ID__ : 'local';

// Update these alongside package.json for each approved public release.
export const RELEASE = Object.freeze({
  version: '1.2.0', date: '2026-12-23', name: 'Voices of the Cosmos',
  changes: Object.freeze([
    'Open an audio tour beside a destination title. Pause, skip and replay chapters, with estimated progress and source links.',
    'Discover fourteen extended narrations for seven worlds in the youngest and Science reading modes. Other destinations have shorter sourced highlights.',
    'Start or pause the soundtrack from the header. Music quietens while the guide speaks or listens.',
    'Try optional spoken questions and automatic read-aloud answers with supported on-device speech recognition. Tap for each question; typed questions are always available.',
    'Compare planetary days, years, sizes and temperatures, with explanations and ranked tables.',
    'Explore the early universe, star nurseries and unusual planetary systems through illustrated journeys.',
    'Play three 3D time-lapses: how the Solar System formed, and Earth and the Moon through time.',
    'Tap numbered pins on Earth, the Moon, Mars and other worlds. Each has a story and a source.',
    'Follow life on Earth in 13 steps, from its unknown origin to today.',
    'Discover asteroids, comets and spacecraft missions, including DART.',
    'Ride Earth using a shared simulated clock for days, rotations and orbits.',
    'Ask the Atlas a question and get its own words back, with sources.',
    'Choose to search NASA’s image library and Wikipedia when the atlas has no answer. Nothing is sent until you ask.',
    'Listen to places, stories, pins and answers in one voice, with your choice of speed and pitch. An online voice stays silent until you agree to it.',
    'Ask by voice, in browsers that can turn speech into words on your device. The microphone is off until you press its button.',
    'Play six original pieces of space music, about 27 minutes in all, in order, shuffled or on repeat.',
    'Find places from the top-left menu and explore on narrower touch screens.',
  ]),
  repository: 'https://github.com/Liam-Deacon/orbit-atlas',
});
