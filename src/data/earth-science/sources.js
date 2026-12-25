// Pages the Dynamic Earth section cites: government science agencies, the World
// Meteorological Organization, park and ice services, and a few research papers.
// Links are only followed on a click.
//
// SUPPLIED were given with the request for this section. The groups say where an address
// came from, not whether it works. docs/dynamic-earth.md lists every address by what
// happened when it was last tried: loaded, refused to answer a script, or not tried.

const page = (title, url) => Object.freeze({ title, url });
const usgs = (title, path) => page(`USGS: ${title}`, `https://www.usgs.gov/${path}`);
const pubs = (title, path) => page(`USGS: ${title}`, `https://pubs.usgs.gov/${path}`);
const ocean = (title, id) => page(`NOAA: ${title}`, `https://oceanservice.noaa.gov/facts/${id}.html`);
const nasa = (title, path) => page(`NASA: ${title}`, `https://science.nasa.gov/${path}`);
const paper = (title, doi) => page(title, `https://doi.org/${doi}`);

export const SUPPLIED = Object.freeze({
  earthFacts: nasa('Earth Facts', 'earth/facts/'),
  waterCycle: nasa('The Water Cycle', 'earth/earth-observatory/the-water-cycle/'),
  aboutVolcanoes: usgs('About Volcanoes', 'programs/VHP/about-volcanoes'),
  eruptHow: usgs('How do volcanoes erupt?', 'faqs/how-do-volcanoes-erupt'),
  volcanoTectonics: pubs('Volcanoes and plate tectonics', 'gip/volc/tectonics.html'),
  magnitude: usgs('Earthquake magnitude, energy release and shaking intensity', 'programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity'),
  subduction: usgs('Introduction to subduction zones', 'special-topics/subduction-zone-science/science/introduction-subduction-zones-amazing-events'),
  slideTsunami: usgs('How do landslides cause tsunamis?', 'faqs/how-do-landslides-cause-tsunamis'),
  hurricaneForm: ocean('How do hurricanes form?', 'how-hurricanes-form'),
  hurricaneHazards: page('NOAA: Understanding hurricane hazards', 'https://www.noaa.gov/explainers/explainer-understanding-hurricane-hazards'),
});

/** Already cited elsewhere in the atlas. */
const REUSED = Object.freeze({
  plateMotion: pubs('Understanding plate motions', 'gip/dynamic/understanding.html'),
  plateHistory: pubs('Developing the theory of plate tectonics', 'gip/dynamic/developing.html'),
  hotspots: pubs('Hotspots', 'gip/dynamic/hotspots.html'),
  ringOfFire: pubs('The Ring of Fire', 'gip/dynamic/fire.html'),
  eastAfrica: pubs('East Africa', 'gip/dynamic/East_Africa.html'),
});

const ADDED = Object.freeze({
  insideEarth: pubs('Inside the Earth', 'gip/dynamic/inside.html'),
  volcanoCount: usgs('How many active volcanoes are there on Earth?', 'faqs/how-many-active-volcanoes-are-there-earth'),
  stHelens: usgs('Mount St. Helens', 'volcanoes/mount-st.-helens'),
  stHelens1980: usgs('Mount St. Helens, the 1980 cataclysmic eruption', 'volcanoes/mount-st.-helens/science/1980-cataclysmic-eruption'),
  stHelensPhotos: usgs('Photo sequence of the Mount St. Helens landslide and eruption', 'media/images/sequence-mount-st-helens-photos-colossal-landslide-and-e'),
  pinatubo: pubs('The cataclysmic 1991 eruption of Mount Pinatubo', 'fs/1997/fs113-97/'),
  kilauea: usgs('Kīlauea', 'volcanoes/kilauea'),
  kilauea2018: usgs('Kīlauea, the 2018 lower East Rift Zone eruption and summit collapse', 'volcanoes/kilauea/science/2018-lower-east-rift-zone-eruption-and-summit-collapse'),
  maunaLoa: usgs('Mauna Loa', 'volcanoes/mauna-loa'),
  yellowstone: usgs('Yellowstone', 'volcanoes/yellowstone'),
  krakatau: page('Smithsonian Global Volcanism Program: Krakatau', 'https://volcano.si.edu/volcano.cfm?vn=262000'),
  quakeScience: usgs('The science of earthquakes', 'programs/earthquake-hazards/science-earthquakes'),
  quakePredict: usgs('Can you predict earthquakes?', 'faqs/can-you-predict-earthquakes'),
  faults: usgs('What is a fault and what are the different types?', 'faqs/what-a-fault-and-what-are-different-types'),
  quake1906: page('USGS: The great 1906 San Francisco earthquake', 'https://earthquake.usgs.gov/earthquakes/events/1906calif/'),
  valdivia: page('USGS: The 1960 magnitude 9.5 Chile earthquake', 'https://earthquake.usgs.gov/earthquakes/eventpage/official19600522191120_30/executive'),
  tohoku: page('USGS: The 2011 magnitude 9.1 Tōhoku earthquake', 'https://earthquake.usgs.gov/earthquakes/eventpage/official20110311054624120_30/executive'),
  sumatra: page('USGS: The 2004 magnitude 9.1 Sumatra earthquake', 'https://earthquake.usgs.gov/earthquakes/eventpage/official20041226005853450_30/executive'),
  momentScale: paper('Hanks and Kanamori 1979: A moment magnitude scale', '10.1029/JB084iB05p02348'),
  tsunami: ocean('What is a tsunami?', 'tsunami'),
  tsunamiGuide: page('NOAA JetStream: Tsunamis', 'https://www.noaa.gov/jetstream/tsunamis'),
  tsunamiCentre: page('NOAA: US Tsunami Warning System', 'https://www.tsunami.gov/'),
  dart: page('NOAA NCEI: What deep-sea sensors recorded in the March 2011 Japan tsunami', 'https://www.ncei.noaa.gov/products/natural-hazards/tsunamis-earthquakes-volcanoes/tsunamis/recent-significant-events/japan-march-2011-earthquake-dart-summary'),
  lituya: pubs('Giant waves in Lituya Bay, Alaska', 'publication/pp354C'),
  tornadoes: page('NOAA JetStream: Thunderstorm hazards, tornadoes', 'https://www.noaa.gov/jetstream/thunderstorms/thunderstorm-hazards-tornadoes'),
  tornadoBasics: page('NOAA: Tornadoes, resources for teachers and students', 'https://www.noaa.gov/education/resource-collections/weather-atmosphere/tornadoes'),
  tornadoFaq: page('NOAA SPC: The online tornado FAQ', 'https://www.spc.noaa.gov/faq/tornado/'),
  efScale: page('NOAA SPC: The Enhanced Fujita scale', 'https://www.spc.noaa.gov/efscale/'),
  efDamage: page('US National Weather Service: How damage is turned into an EF rating', 'https://www.weather.gov/oun/efscale'),
  weatherRecords: page('World Meteorological Organization: Table of weather and climate records', 'https://wmo.int/sites/default/files/2023-11/Table_Records_6Nov2023.pdf'),
  elReno: page('US National Weather Service: 31 May 2013 tornadoes', 'https://www.weather.gov/oun/events-20130531'),
  moore1999: page('US National Weather Service: 3 May 1999 tornadoes', 'https://www.weather.gov/oun/events-19990503'),
  windScale: page('NOAA NHC: Saffir-Simpson hurricane wind scale', 'https://www.nhc.noaa.gov/aboutsshws.php'),
  surge: page('NOAA NHC: Storm surge overview', 'https://www.nhc.noaa.gov/surge/'),
  coriolis: page('NOAA: Surface ocean currents and the Coriolis effect', 'https://oceanservice.noaa.gov/education/tutorial_currents/04currents1.html'),
  katrina: page('US National Weather Service: Hurricane Katrina', 'https://www.weather.gov/mob/katrina'),
  bhola: page('World Meteorological Organization: The world’s deadliest tropical cyclone was 50 years ago', 'https://public.wmo.int/media/news/worlds-deadliest-tropical-cyclone-was-50-years-ago'),
  hurricaneFaq: page('NOAA AOML: Hurricane questions and answers', 'https://www.aoml.noaa.gov/hrd-faq/'),
  lightning: page('NOAA JetStream: How lightning is created', 'https://www.noaa.gov/jetstream/lightning/how-lightning-is-created'),
  lightningSafety: page('US National Weather Service: Lightning safety', 'https://www.weather.gov/safety/lightning'),
  lightningCount: paper('Christian et al. 2003: Global frequency of lightning seen from space', '10.1029/2002JD002347'),
  lightningSpots: paper('Albrecht et al. 2016: Where are the lightning hotspots on Earth?', '10.1175/BAMS-D-14-00193.1'),
  lightningCapital: page('NASA: Earth’s new lightning capital revealed', 'https://www.nasa.gov/missions/trmm/earths-new-lightning-capital-revealed/'),
  cloudTypes: page('NOAA JetStream: Clouds', 'https://www.noaa.gov/jetstream/clouds'),
  whereWater: usgs('Where is Earth’s water?', 'special-topics/water-science-school/science/where-earths-water'),
  conveyor: ocean('What is the global ocean conveyor belt?', 'conveyor'),
  gulfStream: ocean('How fast is the Gulf Stream?', 'gulfstreamspeed'),
  underwaterFall: ocean('Where is Earth’s largest waterfall?', 'largest-waterfall'),
  auroras: nasa('Auroras', 'sun/auroras/'),
  auroraNoaa: page('NOAA SWPC: Aurora', 'https://www.swpc.noaa.gov/phenomena/aurora'),
  geomagnetic: page('NOAA SWPC: Geomagnetic storms', 'https://www.swpc.noaa.gov/phenomena/geomagnetic-storms'),
  substorms: paper('Angelopoulos et al. 2008: Tail reconnection triggering substorm onset', '10.1126/science.1160495'),
  quebec: page('NASA SDO: Space weather and radiation', 'https://sdo.gsfc.nasa.gov/mission/spaceweather/radiation.php'),
  glaciers: page('NSIDC: Glaciers', 'https://nsidc.org/learn/parts-cryosphere/glaciers'),
  jakobshavn: paper('Joughin et al. 2014: Further summer speedup of Jakobshavn Isbræ', '10.5194/tc-8-209-2014'),
  vaiont: paper('Kilburn and Petley 2003: Lessons from Vajont, northern Italy', '10.1016/S0169-555X(03)00052-7'),
  landslides: usgs('What is a landslide and what causes one?', 'faqs/what-a-landslide-and-what-causes-one'),
  landslideHazards: usgs('Landslide Hazards Program', 'programs/landslide-hazards'),
  grandCanyon: page('US National Park Service: Grand Canyon geology', 'https://www.nps.gov/grca/learn/nature/grca-geology.htm'),
  yosemite: page('US National Park Service: Yosemite geology', 'https://www.nps.gov/yose/learn/nature/geology.htm'),
});

export const EARTH_SOURCES = Object.freeze({ ...SUPPLIED, ...REUSED, ...ADDED });

export const cite = (...keys) => keys.map((key) => {
  if (!EARTH_SOURCES[key]) throw new Error(`Unknown Dynamic Earth source: ${key}`);
  return EARTH_SOURCES[key];
});
