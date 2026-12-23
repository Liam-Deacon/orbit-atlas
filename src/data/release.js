/** The short commit id of a published build, or 'local'. vite.config.js puts it here. */
export const BUILD = typeof __BUILD_ID__ === 'string' ? __BUILD_ID__ : 'local';

// Update these alongside package.json for each approved public release.
export const RELEASE = Object.freeze({
  version: '1.1.0', date: '2026-12-23', name: 'Cosmic Origins',
  changes: Object.freeze([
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
