// Points of interest on the other modelled worlds, plus pins for the points the
// atlas already had. Longitudes are east positive. On moons that always show
// their planet one face, longitude 0 is the middle of that face.
//
// placement:
// - 'mapped'      real position, and the drawing shows the feature about there.
// - 'coordinates' real published position on an illustrated surface. The drawing
//                 is not a map, so the feature is not painted under the pin.
// - 'drawn'       the pin marks where this illustration draws the feature.
// - 'example'     one of many such places.

import { LINKS } from './links.js';

const make = (kind, placement) => (id, anchor, short, title, copy) =>
  Object.freeze({ id, kind, placement, anchor: Object.freeze(anchor), short, title, ...copy });
const mapped = make('landmark', 'mapped');
const located = make('landmark', 'coordinates');
const drawn = make('landmark', 'drawn');
const pin = (id, lat, lon, short, placement, rest = {}) => ({ id, kind: 'landmark', placement, anchor: { lat, lon }, short, ...rest });

/** Pins for the entries that were already in PLACES_OF_INTEREST, by exact title. */
export const EXISTING_PINS = Object.freeze({
  sun: {
    Sunspots: pin('sunspots', 18, 20, 'Sunspots', 'example', { found: 'Sunspots come and go in two bands on either side of the equator.' }),
    'The corona': { ...pin('corona', 30, 80, 'Corona', 'drawn', { found: 'The corona surrounds the whole Sun. This pin floats just above the surface.' }), anchor: { lat: 30, lon: 80, height: 1.16 } },
  },
  mercury: {
    'Caloris Basin': pin('caloris', 31, 163, 'Caloris Basin', 'coordinates', { priority: 1 }),
    'Ice at the poles': pin('mercury-ice', 85, 60, 'Polar ice', 'example', { found: 'Craters near both poles hide ice. The pin marks one area near the north pole.' }),
  },
  venus: {
    'Maat Mons': pin('maat-mons', 0.5, -165.4, 'Maat Mons', 'coordinates', { found: 'On the ground, far below the clouds drawn here', priority: 1 }),
    'Ishtar Terra': pin('ishtar', 70, 27, 'Ishtar Terra', 'coordinates', { found: 'On the ground, far below the clouds drawn here', priority: 1 }),
  },
  earth: {
    'Where continents collide': pin('himalaya', 28, 86.9, 'Himalaya', 'mapped', { chapters: ['today'], topic: 'plates', found: 'Himalaya, where India meets Asia', priority: 1 }),
    'Inside a tropical cyclone': pin('cyclone', -15, 72, 'Storm waters', 'example', { chapters: ['today'], topic: 'cyclones', found: 'Warm Indian Ocean. Cyclones form over several oceans, and this is not a live storm.' }),
  },
  moon: {
    'Mare Imbrium': pin('imbrium', 32.8, -15.6, 'Mare Imbrium', 'mapped', { priority: 1 }),
    'Tranquility Base': pin('tranquility', 0.7, 23.5, 'Apollo 11', 'mapped', { priority: 1 }),
  },
  mars: {
    'Olympus Mons': pin('olympus-mons', 18.6, -133.8, 'Olympus Mons', 'mapped', { priority: 1 }),
    'Valles Marineris': pin('valles-marineris', -10.5, -72, 'Valles Marineris', 'mapped', { found: 'Near the middle of the canyon system', priority: 1 }),
  },
  jupiter: {
    'The Great Red Spot': pin('red-spot', -21, 15, 'Great Red Spot', 'drawn', { found: 'The spot stays near this latitude but drifts around the planet, so it has no fixed longitude.', priority: 1 }),
    'Polar cyclone clusters': pin('polar-cyclones', 85, 0, 'Polar storms', 'drawn', { found: 'Around the north pole. The storms are not drawn at this scale.' }),
  },
  saturn: {
    'The north-polar hexagon': pin('hexagon', 78, 0, 'Hexagon', 'drawn', { found: 'Around the north pole. The six sides are not drawn at this scale.', priority: 1 }),
    'The Cassini Division': { ...pin('cassini-division', 0, 40, 'Cassini Division', 'drawn', { found: 'The dark gap drawn in the rings', priority: 1 }), anchor: { ring: 1.92, lon: 40 } },
  },
  uranus: {
    'The lopsided seasons': pin('uranus-pole', 88, 0, 'Sideways pole', 'drawn', { found: 'One of the two poles, which this model tips on its side like the real one', priority: 1 }),
  },
  neptune: {
    'The disappearing Great Dark Spot': pin('dark-spot', -22, 20, 'Dark spot', 'drawn', { found: 'Drawn as Voyager 2 saw it in 1989. It is no longer there.', priority: 1 }),
  },
  pluto: {
    'Sputnik Planitia': pin('sputnik-planitia', 14, -10, 'Sputnik Planitia', 'drawn', { found: 'The left lobe of the drawn heart', priority: 1 }),
    'Tartarus Dorsa': pin('tartarus-dorsa', 10, 55, 'Ice blades', 'drawn', { found: 'Placed by its direction from the heart. The blades are not drawn.' }),
  },
  ceres: {
    'Occator Crater': pin('occator', 19.8, -120.7, 'Occator', 'coordinates', { priority: 1 }),
    'Ahuna Mons': pin('ahuna-mons', -10.5, -43.8, 'Ahuna Mons', 'coordinates', { priority: 1 }),
  },
  io: {
    'Loki Patera': pin('loki', 13, 51.2, 'Loki Patera', 'coordinates', { priority: 1 }),
    Pele: pin('pele', -18.7, 104.7, 'Pele', 'coordinates', { priority: 1 }),
  },
  europa: {
    'Bands and ridges': pin('europa-bands', -15, -20, 'Bands and ridges', 'example', { found: 'Bands and ridges cross most of Europa. This pin marks no single one.' }),
  },
  enceladus: {
    'The tiger stripes': pin('tiger-stripes', -85, 0, 'Tiger stripes', 'mapped', { found: 'Around the south pole', priority: 1 }),
  },
  titan: {
    'Kraken Mare': pin('kraken-mare', 68, 50, 'Kraken Mare', 'coordinates', { found: 'On the ground, below the haze drawn here', priority: 1 }),
  },
});

/** Entries that have no spot on a modelled globe, and why. They stay in the panel list. */
export const NO_PIN = Object.freeze({
  uranus: { 'Miranda’s broken-looking terrain': 'Miranda is a separate moon that the atlas does not model.' },
  neptune: { 'The Adams ring arcs': 'This model does not draw Neptune’s faint rings.' },
  andromeda: { 'The resolved star fields': 'A galaxy has no globe to pin.' },
  whirlpool: { 'Its interacting neighbour': 'A galaxy has no globe to pin.' },
});

/** New entries, added to the panel list and pinned on the globe. */
export const WORLD_POINTS = Object.freeze({
  mercury: [
    located('rembrandt', { lat: -33, lon: 88 }, 'Rembrandt', 'Rembrandt Basin', {
      summary: 'A huge crash made this wide, round basin.',
      detail: 'MESSENGER’s flybys revealed this basin, about 700 km across. A great cliff cuts through it. It formed as Mercury cooled and shrank, wrinkling the crust.',
      evidence: 'Because the cliff cuts across the basin floor, it must be younger than the basin. Crossing features like this lets scientists put events in order without rock samples.',
      source: LINKS.messenger,
    }),
  ],
  venus: [
    located('aphrodite', { lat: -6, lon: 105 }, 'Aphrodite Terra', 'Aphrodite Terra', {
      found: 'On the ground, far below the clouds drawn here',
      summary: 'A highland as big as a continent stretches along the middle of Venus.',
      detail: 'Radar shows rough, cracked highlands and deep troughs near the equator. Venus has no oceans, so its highlands are not continents surrounded by water.',
      evidence: 'Magellan measured height with radar pulses. Whether the crust here formed like Earth’s continents is unknown, because nobody has sampled the highlands.',
      source: LINKS.magellan,
    }),
  ],
  moon: [
    mapped('tycho', { lat: -43.3, lon: -11.4 }, 'Tycho', 'Tycho crater', {
      priority: 1,
      summary: 'Bright lines spread out from this crater like rays from the Sun.',
      detail: 'Tycho is young for a lunar crater. The crash threw bright rock far across the Moon. You can see the rays from Earth at full Moon, best through binoculars.',
      evidence: 'Material found by Apollo 17 may be part of a ray, giving an age of about 108 million years. That link is likely but not certain.',
      source: LINKS.moonFacts,
    }),
    mapped('copernicus', { lat: 9.6, lon: -20.1 }, 'Copernicus', 'Copernicus crater', {
      priority: 3,
      summary: 'A big, round crater with steps down its walls and little mountains in the middle.',
      detail: 'Copernicus is about 93 km wide. In large crashes the ground rebounds, leaving peaks at the centre, while the walls slump into terraces.',
      evidence: 'The elevation map shows the central peaks and terraces directly. The amount of younger cratering on top gives a rough age.',
      route: ['terrain', 'moon'], routeLabel: 'Compare the elevation map', source: LINKS.terrainMoon,
    }),
    mapped('hadley', { lat: 26.1, lon: 3.6 }, 'Apollo 15', 'Hadley Rille and the Genesis Rock', {
      usePhoto: 'genesis-rock',
      summary: 'Astronauts found a very old, pale rock here and brought it home.',
      detail: 'Apollo 15 landed beside a winding channel cut by lava. The crew collected a pale piece of ancient crust, nicknamed the Genesis Rock. It helps to test the idea that the young Moon was covered by melted rock.',
      evidence: 'The rock is mostly plagioclase, a light mineral expected to float in a magma ocean. It records early crust, not the giant collision itself.',
      route: ['science', 'moon-formation'], routeLabel: 'Compare Moon formation theories', source: LINKS.genesisRock,
    }),
    mapped('south-pole-aitken', { lat: -53, lon: -169 }, 'Giant basin', 'South Pole–Aitken basin', {
      usePhoto: 'lunar-far-side', priority: 1,
      summary: 'This is a giant, very old crash mark on the side of the Moon we cannot see from Earth.',
      detail: 'The basin is about 2,500 km wide and many kilometres deep. Turn the Moon around to find it. China’s Chang’e 4 made the first landing on the far side here in 2019, and Chang’e 6 brought back samples in 2024.',
      evidence: 'Laser heights show the basin clearly, though its edges are worn. Its samples can test ideas about when the heaviest impacts happened.',
      route: ['terrain', 'moon'], routeLabel: 'Compare the elevation map', source: LINKS.terrainMoon,
    }),
    mapped('lunar-south-pole', { lat: -88, lon: 0 }, 'South pole ice', 'Shadows that may hide ice', {
      found: 'Craters near the south pole',
      summary: 'Some holes here never see the Sun. They are so cold that ice can last.',
      detail: 'The Sun stays near the horizon at the poles, so some crater floors are always dark. Spacecraft have found signs of water ice in several of them. That interests people planning future landings.',
      evidence: 'Reflected light, neutron counts and a planned crash in 2009 all point to water. How much there is, and how pure, is not known.',
      source: LINKS.moonFacts,
    }),
  ],
  mars: [
    located('jezero', { lat: 18.4, lon: 77.5 }, 'Jezero crater', 'Perseverance in Jezero crater', {
      priority: 1,
      summary: 'A rover called Perseverance looks for signs of ancient life here, where a river once met a lake.',
      detail: 'Jezero held a lake more than 3 billion years ago, and a river built a delta in it. Perseverance has explored it since 2021, collecting rock samples that a later mission could bring home.',
      evidence: 'Layered delta rocks show that there was a lake. Life has not been confirmed. Interesting minerals and organic molecules can also form without it.',
      source: LINKS.perseverance,
    }),
    located('gale', { lat: -4.6, lon: 137.4 }, 'Gale crater', 'Curiosity in Gale crater', {
      priority: 1,
      summary: 'The rover Curiosity found that this place once had water you could have drunk.',
      detail: 'Curiosity landed in 2012 and is climbing a mountain of layered rock. Old lake mud there shows fresh water and the chemical ingredients that microbes would need.',
      evidence: '“Habitable” means that life could have survived there. It does not mean that life was found.',
      source: LINKS.curiosity,
    }),
    located('hellas', { lat: -42.4, lon: 70.5 }, 'Hellas basin', 'Hellas, the deepest place on Mars', {
      summary: 'A giant crash made this huge bowl. It is the lowest place on Mars.',
      detail: 'Hellas is about 2,300 km wide, and its floor is more than 7 km below the Martian reference level. The air pressure is highest here, although it is still far too thin to breathe.',
      evidence: 'MOLA laser heights reveal the bowl. Mars has no sea, so heights use a gravity-based reference surface.',
      route: ['terrain', 'mars'], routeLabel: 'Open the Mars elevation map', source: LINKS.terrainMars,
    }),
    mapped('mars-north-cap', { lat: 87, lon: 0 }, 'North polar ice', 'The north polar ice cap', {
      summary: 'Mars has icy caps at its poles, like Earth.',
      detail: 'The lasting northern cap is mostly water ice mixed with dust. In winter, carbon dioxide from the air freezes on top as dry ice, then turns back to gas in spring.',
      evidence: 'Radar sees layers inside the cap. They may record past climate changes caused by the wobbling tilt of Mars.',
      source: LINKS.mars,
    }),
  ],
  jupiter: [
    drawn('jupiter-bands', { lat: 7, lon: -50 }, 'Cloud bands', 'Stripes made of wind', {
      found: 'The stripes circle the whole planet.',
      summary: 'Jupiter’s stripes are clouds blown by very strong winds.',
      detail: 'Light and dark bands move in opposite directions, at speeds of hundreds of kilometres an hour. There is no ground beneath them to slow them down.',
      evidence: 'Juno’s gravity measurements suggest that the winds reach about 3,000 km down, before the gas turns more slowly together.',
      source: LINKS.juno,
    }),
  ],
  saturn: [
    drawn('b-ring', { ring: 1.7, lon: -60 }, 'B ring', 'The bright B ring', {
      found: 'The brightest ring drawn here',
      summary: 'The rings are made of countless bits of ice. Some are like dust, and some are as big as a house.',
      detail: 'The B ring is the brightest and most crowded. Every piece of ice goes around Saturn on its own path, like a tiny moon. The main rings are extremely wide, but mostly only tens of metres thick.',
      evidence: 'Cassini watched starlight flicker through the rings to measure their structure. How old the rings are is still debated.',
      source: LINKS.cassiniRings,
    }),
  ],
  uranus: [
    drawn('uranus-rings', { ring: 1.95, lon: 60 }, 'Narrow rings', 'The narrow, dark rings', {
      found: 'The thin ring drawn here stands for several',
      summary: 'Uranus has rings too! They are thin and dark, so they are hard to see.',
      detail: 'The rings were found in 1977, when a star blinked several times just before and after Uranus passed in front of it. Uranus has 13 known rings.',
      evidence: 'The matching blinks on both sides showed that rings, not a moon, were blocking the light. Voyager 2 and telescopes have since taken pictures of them.',
      source: LINKS.uranus,
    }),
  ],
  io: [
    located('prometheus', { lat: -1.5, lon: -153.9 }, 'Prometheus', 'Prometheus, the steady plume', {
      summary: 'This volcano has been seen puffing by one spacecraft after another.',
      detail: 'Voyager saw a plume here in 1979, and Galileo saw it again in the 1990s, but it had moved. Lava creeping over frozen sulfur dioxide seems to turn the frost into gas.',
      evidence: 'The plume’s source shifted about 80 km between missions, which supports a moving lava front instead of a fixed vent.',
      source: LINKS.ioFacts,
    }),
  ],
  europa: [
    located('conamara', { lat: 9.7, lon: 87.3 }, 'Conamara Chaos', 'Conamara Chaos, a broken ice puzzle', {
      priority: 1,
      summary: 'The ice here broke into blocks that slid around and froze again, like a jigsaw puzzle.',
      detail: 'Galileo’s pictures show rafts of ice that have turned and drifted. You can fit some edges back together. Warm ice or salty water beneath may have softened the surface.',
      evidence: 'The movement of the blocks can be measured. Whether liquid water reached the surface is still tested. Europa Clipper is due to arrive in 2030.',
      source: LINKS.europa,
    }),
  ],
  ganymede: [
    located('galileo-regio', { lat: 36, lon: -138 }, 'Galileo Regio', 'Galileo Regio, the dark old ground', {
      priority: 1,
      summary: 'This big dark patch is very old. It has lots of craters.',
      detail: 'Ganymede has two kinds of ground. The dark kind is ancient and full of craters. Galileo Regio is the largest piece, more than 3,000 km across.',
      evidence: 'More craters mean an older surface. The dark material is probably dust and rock left behind as ice slowly turned to vapour.',
      source: LINKS.ganymede,
    }),
    located('uruk-sulcus', { lat: 1, lon: -160 }, 'Uruk Sulcus', 'Uruk Sulcus, the grooved ground', {
      summary: 'Long lines run side by side here, as if the ice had been combed.',
      detail: 'The bright kind of ground on Ganymede is younger and covered with ridges and grooves. The icy crust was stretched and broke into long, tilted strips.',
      evidence: 'Grooves cut across dark ground, so they came later. Tides from an earlier orbit may have supplied the heat.',
      source: LINKS.ganymede,
    }),
  ],
  callisto: [
    located('valhalla', { lat: 15, lon: -56 }, 'Valhalla', 'Valhalla, a giant bullseye', {
      priority: 1,
      summary: 'A huge crash left rings around it, like ripples in a pond.',
      detail: 'Valhalla’s rings reach almost 1,900 km from its centre. Callisto’s surface has barely changed for billions of years, so old scars like this are still there.',
      evidence: 'Widely spaced rings suggest a stiff icy shell above something softer. Galileo’s magnetic readings also hint at a salty ocean deep below.',
      source: LINKS.callisto,
    }),
  ],
  titan: [
    located('huygens-site', { lat: -10.6, lon: 167.7 }, 'Huygens landing', 'Where Huygens landed', {
      found: 'On the ground, below the haze drawn here', priority: 1,
      summary: 'A little probe floated down by parachute and landed here. It saw rounded pebbles of ice.',
      detail: 'On 14 January 2005, Huygens became the first craft to land on a world in the outer Solar System. It photographed branching channels on the way down, and rounded lumps of ice on the ground.',
      evidence: 'Rounded pebbles and channels suggest flowing liquid. At about −180 °C that liquid would be methane, not water.',
      route: ['journeys', 'cassini-huygens'], routeLabel: 'Follow Cassini–Huygens', source: LINKS.huygens,
    }),
  ],
  triton: [
    located('triton-plumes', { lat: -55, lon: 25 }, 'Dark plumes', 'Geysers on a frozen moon', {
      priority: 1,
      summary: 'Dark jets shoot up from the ice here, even though it is one of the coldest places we know.',
      detail: 'Voyager 2 saw dark plumes rise about 8 km and then drift sideways. They come from the pinkish southern cap, which is made mostly of frozen nitrogen.',
      evidence: 'One idea is that sunlight warms gas trapped beneath clear ice. Heat from inside Triton is another. Only one spacecraft has visited, so this is unsettled.',
      source: LINKS.voyager, more: [LINKS.neptuneMoons],
    }),
  ],
});
