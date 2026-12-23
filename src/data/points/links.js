// Every page that a point of interest or the Life on Earth timeline cites.
// Links are only followed on a click. Shape matches PLACES_OF_INTEREST: { title, href }.

import { SOURCES } from '../encyclopedia/sources.js';

const link = (title, href) => Object.freeze({ title, href });
const nasa = (title, path) => link('NASA · ' + title, 'https://science.nasa.gov' + path);
const usgs = (title, page) => link('USGS · ' + title, 'https://pubs.usgs.gov/gip/' + page);
const noaa = (title, page) => link('NOAA · ' + title, 'https://oceanservice.noaa.gov/facts/' + page + '.html');
const unesco = (title, number) => link('UNESCO · ' + title, 'https://whc.unesco.org/en/list/' + number + '/');
const nature = (title, id) => link(title, 'https://www.nature.com/articles/' + id);
const paper = (title, doi) => link(title, 'https://doi.org/' + doi);
const atlas = (key) => link(SOURCES[key].title, SOURCES[key].url);

export const LINKS = Object.freeze({
  // Origin of life and early life
  emerge: nasa('How did life first emerge on Earth?', '/astrobiology/learning-resources/alp/how-did-life-first-emerge-on-earth/'),
  whereLife: nasa('Where life got started', '/astrobiology/learning-resources/alp/where-life-got-started/'),
  manyPlaces: nasa('Life in many environments', '/astrobiology/learning-resources/alp/life-many-environments/'),
  strelley: nasa('Strelley Pool Chert and early life', '/earth/earth-observatory/strelley-pool-chert-and-early-life-6664/'),
  tumbiana: nasa('Tumbiana stromatolite', '/photojournal/tumbiana-stromatolite/'),
  reefPaper: nature('Allwood et al. 2006 · Stromatolite reef in the Strelley Pool rocks', 'nature04764'),
  tidalMats: paper('Noffke et al. 2006 · Microbial mats in 3.2-billion-year-old tidal deposits', '10.1130/G22246.1'),
  hotSpring: nature('Djokic et al. 2017 · Signs of life in 3.5-billion-year-old hot spring deposits', 'ncomms15263'),
  isuaFor: nature('Nutman et al. 2016 · Proposed 3.7-billion-year-old stromatolites', 'nature19355'),
  isuaAgainst: nature('Allwood et al. 2018 · Reassessing the Greenland structures', 's41586-018-0610-4'),
  zircon: nature('Wilde et al. 2001 · Jack Hills zircon evidence', '35051550'),
  // Oxygen and complex cells
  oxygenReview: nature('Lyons et al. 2014 · The rise of oxygen', 'nature13068'),
  sulfur: link('Farquhar et al. 2000 · Sulfur isotope evidence', 'https://pubmed.ncbi.nlm.nih.gov/10926533/'),
  gunflint: paper('Barghoorn and Tyler 1965 · Microorganisms from the Gunflint Chert', '10.1126/science.147.3658.563'),
  roper: nature('Javaux et al. 2001 · Early eukaryotic ecosystems', '35083562'),
  redAlga: paper('Gibson et al. 2018 · Age of the red alga Bangiomorpha', '10.1130/G39829.1'),
  firstOxygen: paper('Fournier et al. 2021 · The Archean origin of oxygenic photosynthesis', '10.1098/rspb.2021.0675'),
  mitochondria: paper('Roger et al. 2017 · The origin and diversification of mitochondria', '10.1016/j.cub.2017.09.015'),
  joinedCells: paper('Miao et al. 2024 · 1.63-billion-year-old multicellular eukaryotes', '10.1126/sciadv.adk3208'),
  landPlants: paper('Morris et al. 2018 · The timescale of early land plant evolution', '10.1073/pnas.1719588115'),
  // Ice and first animals
  snowball: paper('Hoffman et al. 1998 · A Neoproterozoic Snowball Earth', '10.1126/science.281.5381.1342'),
  snowballReview: paper('Hoffman et al. 2017 · Snowball Earth climate and geology', '10.1126/sciadv.1600983'),
  dickinsonia: link('Bobrovskiy et al. 2018 · Molecular evidence from Dickinsonia', 'https://pubmed.ncbi.nlm.nih.gov/30237355/'),
  mistakenPoint: unesco('Mistaken Point', 1497),
  burgess: unesco('Canadian Rocky Mountain Parks, including the Burgess Shale', 304),
  chengjiang: unesco('Chengjiang Fossil Site', 1388),
  // Life on land
  rhynie: paper('Edwards et al. 2018 · The Rhynie cherts', '10.1098/rstb.2016.0489'),
  tiktaalik: nature('Daeschler et al. 2006 · A Devonian tetrapod-like fish', 'nature04639'),
  tracks: nature('Niedźwiedzki et al. 2010 · Tetrapod trackways from Poland', 'nature08623'),
  cairo: paper('Stein et al. 2020 · The Cairo fossil forest', '10.1016/j.cub.2019.11.067'),
  joggins: unesco('Joggins Fossil Cliffs', 1285),
  // Extinctions, dinosaurs and mammals
  permianDates: paper('Burgess et al. 2014 · Timeline of the end-Permian extinction', '10.1073/pnas.1317692111'),
  triassicDates: paper('Blackburn et al. 2013 · Dating the end-Triassic eruptions', '10.1126/science.1234204'),
  ischigualasto: unesco('Ischigualasto and Talampaya', 966),
  dinosaurPark: link('US National Park Service · Dinosaur National Monument', 'https://www.nps.gov/dino/index.htm'),
  archaeopteryx: link('UC Museum of Paleontology · Archaeopteryx', 'https://ucmp.berkeley.edu/diapsids/birds/archaeopteryx.html'),
  sinosauropteryx: nature('Chen et al. 1998 · A theropod dinosaur with feather-like structures', '34356'),
  stevns: unesco('Stevns Klint', 1416),
  messel: unesco('Messel Pit Fossil Site', 720),
  whales: unesco('Wadi Al-Hitan, Whale Valley', 1186),
  lucy: link('Smithsonian · Lucy, AL 288-1', 'https://humanorigins.si.edu/evidence/human-fossils/fossils/al-288-1'),
  irhoud: nature('Hublin et al. 2017 · Early Homo sapiens at Jebel Irhoud', 'nature22336'),
  labrea: link('La Brea Tar Pits and Museum', 'https://tarpits.org/'),
  // Plates, oceans and today
  wegener: usgs('Historical perspective: clues to moving continents', 'dynamic/historical.html'),
  plates: usgs('Understanding plate motions', 'dynamic/understanding.html'),
  hotspots: usgs('Hotspots', 'dynamic/hotspots.html'),
  ringOfFire: usgs('The Ring of Fire', 'dynamic/fire.html'),
  rift: usgs('East Africa', 'dynamic/East_Africa.html'),
  earthAge: usgs('The age of the Earth', 'geotime/age.html'),
  deepest: noaa('How deep is the ocean?', 'oceandepth'),
  biggestOcean: noaa('Which ocean is the biggest?', 'biggestocean'),
  reef: noaa('The largest living structure on Earth', 'gbrlargeststructure'),
  vents: noaa('What is a hydrothermal vent?', 'vents'),
  sharkBay: unesco('Shark Bay, Western Australia', 578),
  amazon: unesco('Central Amazon Conservation Complex', 998),
  // Pages the atlas already cites
  ...Object.fromEntries(['earth', 'moon', 'climate', 'astrobiology', 'ics', 'usgsTime', 'usgsPlates', 'usgsFossils', 'siDeepTime', 'siEarlyLife',
    'siExtinction', 'siHumans', 'siOcean', 'mercury', 'messenger', 'venus', 'magellan', 'curiosity', 'perseverance', 'mars', 'jupiter', 'juno',
    'cassini', 'cassiniRings', 'saturn', 'uranus', 'neptune', 'voyager'].map((key) => [key, atlas(key)])),
  terrainMoon: link('NASA SVS · Moon elevation map from LRO', 'https://svs.gsfc.nasa.gov/4720/'),
  terrainMars: link('NASA PDS · Mars elevation map from MOLA', 'https://pds-geosciences.wustl.edu/missions/mgs/megdr.html'),
  genesisRock: nasa('Genesis Rock', '/solar-system/moon/genesis-rock/'),
  moonFacts: nasa('Moon facts', '/moon/facts/'),
  ioFacts: nasa('Io facts', '/jupiter/jupiter-moons/io/facts/'),
  europa: nasa('Europa', '/jupiter/jupiter-moons/europa/'),
  ganymede: nasa('Ganymede', '/jupiter/jupiter-moons/ganymede/'),
  callisto: nasa('Callisto', '/jupiter/jupiter-moons/callisto/'),
  neptuneMoons: nasa('Neptune and its moons', '/neptune/'),
  huygens: link('ESA · Huygens’s descent to Titan’s surface', 'https://www.esa.int/media/huygens-s-descent-to-titan-s-surface-en-365763'),
});
