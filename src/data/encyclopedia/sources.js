// Every page the encyclopedia cites. Links are only ever followed on a click.

const nasa = (title, path) => ({ title: `NASA: ${title}`, url: `https://science.nasa.gov${path}` });
const hubble = (title, number) => nasa(`Hubble’s Messier Catalog, ${title}`, `/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-${number}/`);

export const SOURCES = Object.freeze({
  mercury: nasa('Mercury Facts', '/mercury/facts/'),
  messenger: nasa('MESSENGER mission', '/mission/messenger/'),
  venus: nasa('Venus Facts', '/venus/venus-facts/'),
  magellan: nasa('Magellan mission', '/mission/magellan/'),
  venusVolcano: { title: 'NASA JPL: Volcanic activity on Venus', url: 'https://www.jpl.nasa.gov/news/nasas-magellan-data-reveals-volcanic-activity-on-venus/' },
  earth: nasa('Earth Facts', '/earth/facts/'),
  moon: nasa('How the Moon Formed', '/moon/formation/'),
  climate: nasa('Climate Change', '/climate-change/'),
  mars: nasa('Mars Facts', '/mars/facts/'),
  maven: nasa('MAVEN mission', '/mission/maven/'),
  curiosity: nasa('Curiosity rover', '/mission/msl-curiosity/'),
  perseverance: nasa('Perseverance rover', '/mission/mars-2020-perseverance/'),
  jupiter: nasa('Jupiter Facts', '/jupiter/jupiter-facts/'),
  juno: nasa('Juno mission', '/mission/juno/'),
  saturn: nasa('Saturn Facts', '/saturn/facts/'),
  cassini: nasa('Cassini mission', '/mission/cassini/'),
  cassiniRings: nasa('Cassini and the rings', '/mission/cassini/science/rings/'),
  uranus: nasa('Uranus Facts', '/uranus/facts/'),
  neptune: nasa('Neptune Facts', '/neptune/neptune-facts/'),
  voyager: nasa('Voyager mission', '/mission/voyager/'),
  solarSystem: nasa('Solar System Facts', '/solar-system/solar-system-facts/'),
  sun: nasa('Sun Facts', '/sun/facts/'),
  stars: nasa('Stars', '/universe/stars/'),
  starTypes: nasa('Star Types', '/universe/stars/types/'),
  galaxies: nasa('Galaxies', '/universe/galaxies/'),
  galaxyTypes: nasa('Galaxy Types', '/universe/galaxies/types/'),
  blackHoles: nasa('Black Holes', '/universe/black-holes/'),
  blackHoleTypes: nasa('Black Hole Types', '/universe/black-holes/types/'),
  exoplanets: nasa('Exoplanets', '/exoplanets/'),
  darkMatter: nasa('Dark Matter', '/dark-matter/'),
  darkEnergy: nasa('Dark Energy', '/dark-energy/'),
  universe: nasa('Universe Overview', '/universe/overview/'),
  webb: nasa('Webb telescope', '/mission/webb/'),
  hubble: nasa('Hubble telescope', '/mission/hubble/'),
  chandra: nasa('Chandra X-ray Observatory', '/mission/chandra/'),
  m1: hubble('Crab Nebula', 1),
  m16: hubble('Eagle Nebula', 16),
  m31: hubble('Andromeda', 31),
  m33: hubble('Triangulum', 33),
  m42: hubble('Orion Nebula', 42),
  m51: hubble('Whirlpool', 51),
  m57: hubble('Ring Nebula', 57),
  m81: hubble('Bode’s Galaxy', 81),
  m82: hubble('Cigar Galaxy', 82),
  m87: hubble('Messier 87', 87),
  m104: hubble('Sombrero', 104),
  polaris: nasa('What is the North Star?', '/solar-system/what-is-the-north-star-and-how-do-you-find-it/'),
  vega: nasa('Webb and Hubble look at Vega’s dust', '/missions/webb/nasas-hubble-webb-probe-surprisingly-smooth-disk-around-vega/'),
  astrobiology: { title: 'NASA Astrobiology', url: 'https://astrobiology.nasa.gov/' },
  gaia: { title: 'ESA: Gaia mission', url: 'https://www.esa.int/missions/about-us/directorates/science/gaia' },
  eso: { title: 'European Southern Observatory', url: 'https://www.eso.org/public/' },
  eht: { title: 'Event Horizon Telescope', url: 'https://eventhorizontelescope.org/' },
  ligo: { title: 'LIGO Laboratory', url: 'https://www.ligo.caltech.edu/' },
  ics: { title: 'ICS: International Chronostratigraphic Chart', url: 'https://stratigraphy.org/chart' },
  usgsTime: { title: 'USGS: Geologic Time', url: 'https://pubs.usgs.gov/gip/geotime/' },
  usgsPlates: { title: 'USGS: This Dynamic Earth', url: 'https://pubs.usgs.gov/gip/dynamic/dynamic.html' },
  usgsFossils: { title: 'USGS: Fossils, Rocks, and Time', url: 'https://pubs.usgs.gov/gip/fossils/' },
  siDeepTime: { title: 'Smithsonian: Hall of Fossils, Deep Time', url: 'https://naturalhistory.si.edu/exhibits/david-h-koch-hall-fossils-deep-time' },
  siEarlyLife: { title: 'Smithsonian: Early Life on Earth', url: 'https://naturalhistory.si.edu/education/teaching-resources/life-science/early-life-earth-animal-origins' },
  siExtinction: { title: 'Smithsonian: Extinction Over Time', url: 'https://naturalhistory.si.edu/education/teaching-resources/paleontology/extinction-over-time' },
  siHumans: { title: 'Smithsonian: Human Origins', url: 'https://humanorigins.si.edu/' },
  siOcean: { title: 'Smithsonian: Ocean Through Time', url: 'https://ocean.si.edu/through-time' },
});

/** Hosts we are willing to cite: space agencies, observatories, museums and geological bodies. */
export const TRUSTED_HOSTS = Object.freeze([
  'science.nasa.gov', 'astrobiology.nasa.gov', 'www.jpl.nasa.gov', 'www.esa.int', 'www.eso.org', 'eventhorizontelescope.org', 'www.ligo.caltech.edu',
  'stratigraphy.org', 'pubs.usgs.gov', 'naturalhistory.si.edu', 'humanorigins.si.edu', 'ocean.si.edu',
]);

export const cite = (...keys) => keys.map((key) => {
  if (!SOURCES[key]) throw new Error(`Unknown source: ${key}`);
  return SOURCES[key];
});
