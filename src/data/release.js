/** The short commit id of a published build, or 'local'. vite.config.js puts it here. */
export const BUILD = typeof __BUILD_ID__ === 'string' ? __BUILD_ID__ : 'local';

// Update these alongside package.json for each approved public release.
export const RELEASE = Object.freeze({
  version: '1.4.0', date: '2026-12-25', name: 'Dynamic Earth',
  changes: Object.freeze([
    'Explore ten new Earth science chapters, from volcanoes, earthquakes and tsunamis to storms, oceans and glaciers.',
    'Play 23 interactive illustrated animations and explore 22 new globe locations.',
    'Investigate the science with ten interactive calculators, source links and forty narrated tours across four reading modes.',
    'Open an audio tour beside a destination title. Pause, skip and replay chapters, with estimated progress and source links.',
    'Discover 38 extended destination narrations, including all four age settings for the giant planets and Little and Science tours of Io, Europa, Ganymede and Titan. Other combinations have sourced highlights.',
    'Listen to 12 extended Big Bang, comet and stellar evolution journeys across all four reading modes; narration downloads only when requested.',
    'Start or pause the soundtrack from the header. Music quietens while the guide speaks or listens.',
    'Try the experimental, optional English local microphone (approximately 71 MB, separately downloaded). Each tap records up to 15 seconds on device, with editable transcripts and optional read-back. Mobile microphone performance is not yet verified; typed questions are always available.',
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
