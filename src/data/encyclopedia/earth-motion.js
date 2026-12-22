export const EARTH_MOTION_SOURCES = {
  plates: { label: 'USGS · This Dynamic Earth', url: 'https://pubs.usgs.gov/gip/dynamic/historical.html' },
  license: { label: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' },
  atlas: { label: 'Scotese · PALEOMAP PaleoAtlas for GPlates', url: 'https://doi.org/10.5281/zenodo.10596610' },
  evidence: { label: 'USGS · Evidence from the ocean floor', url: 'https://pubs.usgs.gov/gip/dynamic/developing.html' },
  winds: { label: 'NOAA · Global atmospheric circulation', url: 'https://www.noaa.gov/jetstream/global/global-atmospheric-circulations' },
  fronts: { label: 'NOAA · Weather systems and patterns', url: 'https://www.noaa.gov/education/resource-collections/weather-atmosphere/weather-systems-patterns' },
  cyclone: { label: 'NOAA · What is a hurricane?', url: 'https://oceanservice.noaa.gov/facts/hurricane.html' },
};

export const PIECES = [
  ['na','North America','#b9d97e','M-97 -41l22 -17 30 -1 12 9 20 -26 23 4 8 12 26 -7 33 12 -14 10 -17 0 -8 16 -12 5 -12 20 -16 4 -10 14 -13 2 -8 16 -21 -9 -10 -18 -18 -7 -11 -28z M-23 20l15 5 6 9 13 3 -4 7 -16 -3 -10 -11z'],
  ['sa','South America','#94c96e','M-45 -50l22 -16 16 9 19 1 11 14 23 10 -5 14 -13 16 -11 24 -14 13 -8 24 -14 -13 -9 -20 -7 -25 -12 -16 3 -14z'],
  ['af','Africa','#ffc27a','M-55 -42l14 -16 28 -5 23 4 15 8 15 -1 2 13 17 15 10 -4 -10 20 -16 12 -8 23 -21 28 -10 0 -16 -24 -4 -26 -10 -9 -24 -3 -13 -14z M52 28l7 -15 5 12 -9 18z'],
  ['eu','Eurasia','#d1d897','M-112 -19l13 -15 12 3 7 -22 14 -13 7 8 -10 22 26 -7 19 -11 46 -21 24 9 46 -4 35 12 20 13 -11 16 -18 -7 -14 10 -15 -4 -1 14 -19 10 -11 23 -17 5 -12 -16 -21 -4 -9 -18 -21 1 -17 -8 -10 2 -9 -9 -23 14 -9 -3 -9 9 -20 -4z M53 24l10 4 4 13 19 4 1 6 -27 -1z M120 -17l3 -14 6 4 -4 18z'],
  ['in','India','#f7a37d','M-17 -12l18 -11 17 15 -4 17 -12 20 -7 -6 -9 -23z'],
  ['au','Australia','#e7b68c','M-46 -12l18 -11 9 1 20 -11 13 7 3 12 18 -5 12 21 1 16 -15 11 -24 -8 -17 4 -18 -9 -17 -1z M33 34l7 1 -4 10z'],
  ['an','Antarctica','#d4edf0','M-134 -6l38 -5 18 -9 23 6 46 -14 27 10 23 -8 14 18 35 -6 44 14 -30 7 -41 -1 -40 12 -43 -5 -39 4 -39 -6z'],
  ['gl','Greenland','#e7efcd','M-19 -19l14 -13 25 2 12 14 -12 15 -10 22 -20 5 -12 -13 4 -12z'],
];

// Illustrative transforms [x, y, clockwise degrees], not measured plate rotations.
export const PLATE_STOPS = [
  {ma:240,title:'One giant landmass',little:'Most of the land was joined in a giant jigsaw called Pangaea.',detail:'Pangaea had assembled by the early Mesozoic. Panthalassa surrounded much of it, while the Tethys lay to its east. The pieces shown here are simplified future landmasses, not ancient coastlines.',
    poses:[[334,180,20],[369,266,-28],[423,236,-5],[530,139,-23],[476,290,40],[536,336,-22],[433,346,-8],[375,108,10]]},
  {ma:200,title:'The first big splits',little:'Cracks spread. Hot rock rose, and new ocean floor began to grow.',detail:'Rifting and volcanism accompanied early breakup; continental rifting and the onset of ocean-floor spreading are not the same event, and timings vary along margins.',
    poses:[[317,170,15],[353,286,-17],[441,245,-4],[541,136,-18],[498,331,26],[573,360,-16],[424,379,-6],[370,102,6]]},
  {ma:145,title:'An ocean starts to grow',little:'The land on each side of the Atlantic moved further apart.',detail:'The central Atlantic was already growing. Rifting between South America and Africa preceded seafloor spreading in the South Atlantic, which opened progressively rather than all at once.',
    poses:[[287,158,9],[322,289,-10],[455,245,-2],[554,129,-12],[512,340,24],[584,375,-13],[439,386,-4],[362,94,0]]},
  {ma:100,title:'South America and Africa separate',little:'Find the gap between South America and Africa. It is becoming a wide ocean.',detail:'The South Atlantic opened progressively during the Cretaceous. India was moving away from other Gondwanan fragments, and shallow seas covered parts of continents in ways this diagram does not show.',
    poses:[[265,149,4],[301,299,-6],[467,247,1],[566,125,-7],[535,327,18],[596,380,-10],[448,390,-3],[350,86,0]]},
  {ma:66,title:'India heads north',little:'India was still on its way to Asia. Australia was near Antarctica.',detail:'Near the end of the Cretaceous, India was moving north across the Tethyan region. The loss of non-avian dinosaurs at this time is a different event and was not caused by the drift shown here.',
    poses:[[247,142,0],[289,307,-3],[478,249,2],[581,123,-4],[554,294,14],[612,373,-8],[454,393,-1],[343,76,0]]},
  {ma:45,title:'Mountains begin to rise',little:'India and Asia met. Over time, the collision helped lift the Himalayas.',detail:'The India–Asia collision developed in stages. Estimates of initial contact differ by region and definition. Deformation and uplift continued long after contact and continue today.',
    poses:[[233,136,-2],[285,311,-1],[483,252,2],[590,120,-3],[567,243,9],[642,361,-6],[454,395,0],[338,74,0]]},
  {ma:15,title:'A world almost familiar',little:'The land is starting to look like the world map you know.',detail:'The world was broadly recognisable, but ocean gateways and mountains continued to evolve. Australia continued northward and the Atlantic kept spreading.',
    poses:[[219,133,-1],[282,313,0],[486,253,0],[599,121,-1],[575,220,3],[667,341,-3],[454,395,0],[330,72,0]]},
  {ma:0,title:'Earth today',little:'The land is still moving, even though we cannot see it happen while we watch.',detail:'Satellite geodesy can measure present plate motion, typically centimetres per year. Magnetic stripes and dated ocean-floor rocks let scientists estimate past spreading. Plates include ocean floor as well as continents.',
    poses:[[216,133,0],[280,313,0],[485,253,0],[604,122,0],[580,214,0],[680,329,0],[454,396,0],[326,71,0]]},
];

export function plateFrame(ma) {
  const age = Number.isFinite(ma) ? Math.max(0, Math.min(PLATE_STOPS[0].ma, ma)) : 0;
  const i = PLATE_STOPS.findIndex((p,j)=>j>0 && age>=p.ma);
  const before=PLATE_STOPS[i-1], after=PLATE_STOPS[i], t=(before.ma-age)/(before.ma-after.ma);
  return before.poses.map((p,j)=>p.map((v,k)=>v+(after.poses[j][k]-v)*t));
}

export const WEATHER_LABS = {
  cyclone:{label:'Build a hurricane', phases:['Warm ocean','Cluster of thunderstorms','Organised spiral','Over land'], little:[
    'Warm seawater gives rising air water vapour and energy.','Showers and thunderstorms gather together. Most clusters never become hurricanes.','Cloud bands curl around the storm. Watch which way the air turns.','Many storms weaken over land, but their rain can still be dangerous.'
  ], detail:'A tropical cyclone needs a pre-existing disturbance, warm water, moist air, enough planetary rotation and usually low vertical wind shear. Condensing water releases heat. The spin is counterclockwise in the Northern Hemisphere and clockwise in the Southern Hemisphere when viewed from above.', source:'cyclone'},
  front:{label:'Follow a cold front', phases:['Air masses approach','Warm air rises','Rain band passes','Cooler air follows'], little:[
    'A body of cooler air moves toward warmer, moister air.','Cooler air wedges beneath the warmer air and lifts it.','Rising air cools. Water vapour forms droplets; if the drops grow enough, it rains.','Cooler air follows the front. Different fronts can bring different kinds of weather.'
  ], detail:'This side view shows one possible cold front. Dense cold air advances under warmer air. How much rain falls depends on moisture, instability and the strength of lift; not every front produces strong storms.', source:'fronts'},
  winds:{label:'Watch the winds', phases:['Global wind belts','Global wind belts','Global wind belts','Global wind belts'], little:[
    'Sunlight warms Earth unevenly. Broad belts of wind carry heat and moisture around the planet.'
  ], detail:'The arrows show idealised surface winds: easterly trades, midlatitude westerlies and polar easterlies. Winds are named for the direction they come from. The bands shift and local weather can move very differently.', source:'winds'}
};
