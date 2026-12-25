// Dynamic Earth: names, groups and search words only.
//
// This loads with the page, and so do the pins on the globe with the links they show
// (../points/dynamic-earth.js and sources.js). The articles, the diagrams and the
// narration are separate downloads, made when somebody opens them:
//   src/ui/dynamic-earth.js        the pages, articles, labs and diagrams
//   src/data/earth-science/tours/  one narration file for each subject

export const EARTH_SCIENCE = 'earth-science';
export const EARTH_SCIENCE_NAME = 'Dynamic Earth';

/** Groups, in the order they are listed. Points on the globe use the same ids. */
export const EARTH_GROUPS = Object.freeze([
  { id: 'ground', name: 'Restless ground', line: 'Powered mostly by heat from inside Earth.' },
  { id: 'sky', name: 'Restless sky', line: 'Powered mostly by sunlight, warm water and moving air.' },
  { id: 'water', name: 'Water, ice and slopes', line: 'Powered by sunlight and gravity.' },
].map(Object.freeze));

const topic = (id, group, name, line, aliases) => Object.freeze({ id, group, name, line, aliases: Object.freeze(aliases) });

export const EARTH_TOPICS = Object.freeze([
  topic('plates', 'ground', 'Inside Earth and moving plates', 'The slow engine under your feet',
    ['plate tectonics', 'Earth’s interior', 'inner core', 'outer core', 'mantle', 'crust', 'lithosphere', 'subduction', 'seafloor spreading', 'Inge Lehmann']),
  topic('volcanoes', 'ground', 'How volcanoes work', 'Why some ooze and others explode',
    ['volcano eruption', 'magma', 'lava', 'shield volcano', 'composite volcano', 'stratovolcano', 'hotspot', 'pyroclastic flow', 'volcanic ash', 'supervolcano']),
  topic('earthquakes', 'ground', 'Earthquakes', 'What shakes, and how it is measured',
    ['earthquake', 'seismic waves', 'P waves', 'S waves', 'fault', 'epicentre', 'epicenter', 'moment magnitude', 'Richter scale', 'Mercalli intensity', 'seismograph']),
  topic('tsunamis', 'ground', 'Tsunamis', 'When the whole ocean depth moves',
    ['tsunami', 'tidal wave', 'shoaling', 'seafloor displacement', 'run-up', 'DART buoy']),
  topic('tornadoes', 'sky', 'Tornadoes', 'Spinning air, pulled tall and thin',
    ['tornado', 'twister', 'supercell', 'mesocyclone', 'wind shear', 'Enhanced Fujita scale', 'EF scale', 'waterspout', 'landspout']),
  topic('cyclones', 'sky', 'Hurricanes, typhoons and cyclones', 'Giant engines that run on warm sea',
    ['hurricane', 'typhoon', 'tropical storm', 'eye of the storm', 'eyewall', 'storm surge', 'Coriolis effect', 'Saffir-Simpson']),
  topic('lightning', 'sky', 'Clouds, lightning and thunder', 'How bumping ice makes a giant spark',
    ['thunderstorm', 'lightning', 'thunder', 'cloud', 'cumulonimbus', 'electric charge', 'raindrop', 'hail']),
  topic('aurora', 'sky', 'Auroras and the magnetic shield', 'Space weather you can see',
    ['northern lights', 'southern lights', 'aurora borealis', 'magnetosphere', 'magnetic field', 'solar wind', 'geomagnetic storm', 'Kp index']),
  topic('water', 'water', 'The water cycle and ocean currents', 'The same water, going round again',
    ['water cycle', 'evaporation', 'condensation', 'ocean currents', 'Gulf Stream', 'thermohaline circulation', 'ocean conveyor belt', 'groundwater', 'river']),
  topic('ice', 'water', 'Glaciers, erosion and landslides', 'How mountains are worn down',
    ['glacier', 'erosion', 'landslide', 'avalanche', 'ice sheet', 'valley', 'canyon', 'debris flow', 'weathering']),
]);

export const earthTopic = (id) => EARTH_TOPICS.find((item) => item.id === id) ?? null;
export const earthGroup = (id) => EARTH_GROUPS.find((item) => item.id === id) ?? null;

/** Rows for the place finder. */
export const EARTH_SCIENCE_SEARCH = Object.freeze([
  { id: '', name: 'Dynamic Earth', aliases: ['earth science', 'geology', 'weather', 'natural disasters', 'natural hazards', 'geography'] },
  ...EARTH_TOPICS,
].map(({ id, name, aliases }) => Object.freeze({
  id, name, aliases, kind: id ? 'Dynamic Earth' : 'Volcanoes, storms, quakes and ice', region: 'learn', category: EARTH_SCIENCE, groupName: EARTH_SCIENCE_NAME,
})));
