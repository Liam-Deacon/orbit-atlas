import { JPL_MOONS } from './explorer-moons.js';
import { EARTH_POINTS } from './points/earth.js';
import { WORLD_POINTS } from './points/worlds.js';

const nasa = 'https://science.nasa.gov';
export const JPL_MOON_SOURCE = 'https://ssd.jpl.nasa.gov/sats/discovery.html';
export const NASA_MOON_SOURCE = nasa + '/solar-system/moons/facts/';
const nasaMoons = {
  mercury: [], venus: [], earth: [['Moon', '', '']], ceres: [],
  haumea: [["Hiʻiaka", '', ''], ['Namaka', '', '']],
  makemake: [['', 'S/2015 (136472) 1', '']],
  eris: [['Dysnomia', '', '']],
};

const ordinaryMoons = {
  moon: ['Our only natural satellite. Dark plains are solidified lava, not seas.', 'moon'],
  phobos: ['The inner, larger Martian moon. It is gradually spiralling inward.'],
  deimos: ['The small outer Martian moon; its dark surface is blanketed in loose material.'],
  io: ['The most volcanically active world known. It is heated by tidal flexing.', 'io'],
  europa: ['A shell of water ice likely hides a global salty ocean.', 'europa'],
  ganymede: ['The largest moon in the Solar System and the only one known to generate its own magnetic field.', 'ganymede'],
  callisto: ['Its ancient, icy surface is densely covered in impact craters.', 'callisto'],
  enceladus: ['Plumes jet through cracks near its south pole and help supply Saturn’s E ring.', 'enceladus'],
  titan: ['A thick nitrogen-rich atmosphere and a surface where liquid methane and ethane collect.', 'titan'],
  mimas: ['Its enormous Herschel crater is one of Saturn’s most recognisable landmarks.'],
  iapetus: ['One hemisphere is much darker than the other. A ridge traces much of its equator.'],
  miranda: ['Voyager 2 saw dramatic cliffs and three distinctive regions of grooved terrain.'],
  ariel: ['Voyager 2 images show faults carving long valleys into its icy surface.'],
  titania: ['The largest moon of Uranus. Voyager 2 imaged huge faults in its ice.'],
  triton: ['Neptune’s largest moon orbits backwards relative to the planet’s spin. Voyager 2 saw active plumes.', 'triton'],
  charon: ['About half Pluto’s diameter. The two keep the same faces turned towards one another.'],
  dysnomia: ['Astronomers use this moon’s orbit to infer the mass of the Eris system.'],
  's/2015 (136472) 1': ['Makemake’s small dark moon, informally called MK 2.'],
};

export function moonCount(id) {
  return (JPL_MOONS[id] ?? nasaMoons[id])?.length ?? null;
}

export function moonDirectory(entryId) {
  const jpl = Object.hasOwn(JPL_MOONS, entryId);
  if (!jpl && !Object.hasOwn(nasaMoons, entryId)) return null;
  const rows = (jpl ? JPL_MOONS : nasaMoons)[entryId];
  return {
    source: jpl ? JPL_MOON_SOURCE : NASA_MOON_SOURCE,
    sourceLabel: jpl ? 'NASA/JPL · IAU-recognised satellites' : 'NASA · Natural satellites',
    note: jpl ? 'Catalog snapshot, 22 December 2026. S/ labels are provisional designations, not a separate count.' : 'Natural satellites, not spacecraft or temporary visitors.',
    rows: rows.map(([name, designation, discovery]) => {
      const [description, destination] = ordinaryMoons[(name || designation).toLowerCase()] ?? [];
      return { name: name || designation, designation: name ? designation : '', discovery, description, destination };
    }),
  };
}

const layers = (source, ...items) => ({ source: nasa + source, items });
export const COMPOSITION = {
  sun: layers('/sun/facts/',
    ['Photosphere and outer atmosphere', 'Hydrogen and helium plasma. The visible photosphere is not a solid surface; above it are the chromosphere and much thinner corona.', 'Spectra'],
    ['Energy transport', 'Radiation carries energy outward deep inside the Sun. Closer to the photosphere, rising and sinking plasma carries much of the heat.', 'Model + helioseismology'],
    ['Core', 'Hydrogen nuclei fuse into helium. Neutrinos escape directly and provide a check on what happens deep inside.', 'Solar neutrinos + models']),
  mercury: layers('/mercury/facts/',
    ['Exosphere', 'An extremely sparse cloud of atoms, including sodium, oxygen, hydrogen and helium, instead of a thick blanket of air.', 'Spacecraft spectra'],
    ['Surface', 'Silicate rock and impact debris. Water ice survives in some permanently shaded polar craters.', 'Imaging, radar and neutron measurements'],
    ['Mantle and crust', 'A relatively thin rocky shell above the metal-rich core.', 'Gravity and rotation'],
    ['Core', 'Iron-rich and partly molten. The core spans roughly 85% of Mercury’s radius, not 85% of its volume.', 'Gravity and rotation']),
  venus: layers('/venus/venus-facts/',
    ['Atmosphere', 'About 96.5% carbon dioxide and about 3.5% nitrogen by volume. The clouds have droplets of sulfuric acid solution rather than the mostly water droplets found in clouds on Earth.', 'Spectra and entry probes'],
    ['Surface', 'Extensive volcanic plains of mostly basalt-like rock. Radar reveals these landforms through opaque clouds.', 'Radar and landers'],
    ['Mantle', 'Silicate rock is likely. Its layering is not measured as well as Earth’s.', 'Models from mass, size and gravity'],
    ['Core', 'Probably iron-rich. The size and proportions of solid and liquid material are still uncertain.', 'Gravity and rotation models']),
  earth: layers('/earth/facts/',
    ['Atmosphere', 'Dry air is about 78% nitrogen, 21% oxygen and just under 1% argon by volume. Water vapour varies; carbon dioxide is a trace gas.', 'Direct measurement'],
    ['Crust and oceans', 'Thin rocky crust under both continents and ocean floors. Liquid water covers around 71% of the surface.', 'Samples and global mapping'],
    ['Mantle', 'Mostly solid silicate rock. It can flow slowly over geological time; it is not a planet-wide ocean of magma.', 'Seismic waves'],
    ['Core', 'A liquid iron-rich outer core surrounds a solid iron-rich inner core. Motion in the conducting outer core helps generate the magnetic field.', 'Seismic waves and geomagnetic data']),
  mars: layers('/mars/facts/',
    ['Atmosphere', 'A thin atmosphere dominated by carbon dioxide, with nitrogen and argon. Much colder polar regions can freeze out carbon dioxide seasonally.', 'Lander instruments and orbital spectra'],
    ['Surface', 'Basaltic plains, iron-oxide-rich dust, buried and polar water ice, and seasonal carbon dioxide frost.', 'Rover and lander analyses, Martian meteorites and orbital measurements'],
    ['Crust and mantle', 'Silicate rock; marsquakes help separate the crust from the mantle beneath it.', 'InSight seismology'],
    ['Core', 'An iron-rich metallic core includes lighter elements. Seismology supports liquid material; the innermost structure remains under study.', 'InSight seismology and models']),
  jupiter: layers('/jupiter/jupiter-facts/',
    ['Cloud tops and atmosphere', 'Mostly molecular hydrogen and helium, with clouds of ammonia high up and water clouds expected deeper down. The visible stripes are weather, not continents.', 'Spectra and a Galileo entry probe'],
    ['No solid surface', 'The gas grows denser under pressure. There is no defined solid surface below the clouds.', 'Atmospheric observations and physics'],
    ['Deep interior', 'Hydrogen becomes an electrically conducting metallic fluid at high pressure.', 'Laboratory experiments and models'],
    ['Core region', 'Juno gravity data favour heavy elements spread through a broad region rather than a sharp-edged solid ball.', 'Gravity-constrained models']),
  saturn: layers('/saturn/facts/',
    ['Cloud tops and atmosphere', 'Mostly molecular hydrogen and helium, with upper ammonia clouds. High-speed jets carry bands of cloud around the planet.', 'Spectra and cloud tracking'],
    ['No solid surface', 'The atmosphere thickens into a fluid interior. The rings lie outside the planet and consist mostly of water ice particles.', 'Atmospheric and ring observations'],
    ['Deep interior', 'At great pressure hydrogen behaves like an electrically conducting metal. Helium may separate out into sinking droplets.', 'Interior models'],
    ['Core region', 'Rocky and icy materials are likely mixed over a broad region, rather than forming a neat hard boundary.', 'Gravity and waves measured in the rings']),
  uranus: layers('/uranus/facts/',
    ['Cloud tops and atmosphere', 'Hydrogen and helium with methane, which absorbs red light and contributes to the planet’s blue-green appearance.', 'Spectra'],
    ['No solid surface', 'The visible disk is the atmosphere. Thin rings orbit above these clouds.', 'Imaging and occultations'],
    ['Deep interior', 'Models use hot, dense mixtures rich in water, ammonia and methane. “Ice giant” describes those ingredients, not how cold the interior is.', 'Gravity and thermodynamic models'],
    ['Core region', 'A rock-rich centre is often inferred. Its size and whether materials form sharp layers are unresolved.', 'Gravity-constrained models']),
  neptune: layers('/neptune/neptune-facts/',
    ['Cloud tops and atmosphere', 'Hydrogen and helium with red-light-absorbing methane. Bright high clouds can contain crystals of frozen methane.', 'Spectra and spacecraft images'],
    ['No solid surface', 'There is no ground under the visible clouds. Storms and fast winds mark its observable atmosphere.', 'Cloud tracking'],
    ['Deep interior', 'Models use a hot, dense mixture of water and other volatile compounds; the ice-to-rock ratio remains uncertain.', 'Gravity and thermodynamic models'],
    ['Core region', 'A rock-rich centre is inferred in many models, but Neptune has not been orbited by a spacecraft and its layer boundaries are uncertain.', 'Gravity-constrained models']),
  pluto: layers('/dwarf-planets/pluto/facts/',
    ['Atmosphere', 'An extremely thin atmosphere of mostly nitrogen with traces of methane and carbon monoxide; haze layers scatter sunlight.', 'New Horizons occultations'],
    ['Surface and crust', 'Nitrogen-rich glaciers flow around water-ice mountains. In this extreme cold, water ice is stiff enough to behave like rock.', 'New Horizons imaging and infrared mapping'],
    ['Interior', 'Rock and water ice are expected from Pluto’s bulk density. A subsurface ocean is possible, not directly seen.', 'Density and heat-flow models']),
  moon: layers('/moon/facts/',
    ['Exosphere', 'There is no appreciable air pressure at the surface. Atoms rarely collide with each other; they usually hit the surface or escape first.', 'Apollo surface instruments and spacecraft measurements'],
    ['Crust and mantle', 'Bright highland crust contains abundant feldspar. Dark maria are younger plains of basalt formed when lava flooded impact basins. The mantle below the crust is silicate rock.', 'Apollo samples and orbital mapping'],
    ['Core', 'A small iron-rich core includes solid and liquid regions in seismic models.', 'Apollo seismology']),
  titan: layers('/saturn/moons/titan/',
    ['Atmosphere', 'Mostly nitrogen with methane and organic haze. Methane evaporates, forms clouds and falls as rain.', 'Huygens measurements and Cassini spectra'],
    ['Surface', 'Water ice behaves like bedrock; dark equatorial dunes and polar lakes are composed of different organic materials.', 'Cassini radar and infrared data'],
    ['Interior', 'A water-rich layer is consistent with several Cassini measurements. Whether it forms a global liquid ocean or is mostly ice and slush remains under study.', 'Gravity, tides and interior models']),
  enceladus: layers('/saturn/moons/enceladus/',
    ['Surface and plumes', 'Bright water ice covers the surface. Plumes vent vapour, fine ice and other material near the south pole.', 'Cassini images and plume sampling'],
    ['Ocean under ice', 'Measurements indicate a global liquid ocean beneath the icy shell. Salt and other compounds were measured in material from the plumes.', 'Cassini libration and plume data'],
    ['Core', 'Rock below the ocean is expected. Ocean-floor reactions could help explain particles sampled by Cassini.', 'Cassini gravity measurements and geochemical models']),
  io: layers('/jupiter/jupiter-moons/io/facts/',
    ['Atmosphere', 'A very thin atmosphere dominated by sulfur dioxide. Volcanic gases and sun-warmed frost help supply it.', 'Spectra and spacecraft measurements'],
    ['Surface', 'A rocky crust covered in lava flows, sulfur compounds and frozen sulfur dioxide. Some eruptions are hot enough to support silicate lava.', 'Imaging and infrared temperatures'],
    ['Mantle', 'Tidal flexing generates heat inside the rock. How much melt exists and where it collects are still under study.', 'Tides, heat output and models'],
    ['Core', 'A dense metallic core rich in iron is inferred, not directly sampled.', 'Galileo spacecraft tracking and interior models']),
  europa: layers('/mission/europa-clipper/mission-faq/',
    ['Atmosphere', 'An extremely thin oxygen-bearing atmosphere, not breathable air.', 'Ultraviolet observations'],
    ['Icy crust', 'Water ice dominates. Bands and cracks record disruption of its surface; their colours are not a map of the ocean below.', 'Imaging and near-infrared spectra'],
    ['Ocean and rock', 'Magnetic measurements favour a salty, electrically conducting ocean beneath the ice. The deep rocky interior has not been sampled.', 'Galileo magnetic data and models']),
  ceres: layers('/dwarf-planets/ceres/facts/',
    ['Surface', 'Dark, carbon-bearing rocky material mixed with minerals that were altered by water, plus locally bright salts.', 'Dawn spectra'],
    ['Interior', 'Models favour layered rock and water-bearing material. Surface salt deposits are consistent with brine reaching the surface in some places, not a directly seen ocean.', 'Dawn gravity and spectra']),
};

const item = (title, summary, detail, extra = {}) => ({ title, summary, detail, ...extra });
const article = (title, path) => ({ title, href: path.startsWith('/') ? nasa + path : path });
const photo = (file, alt, credit, path, type = 'Spacecraft image') => ({
  file: 'photos/explorer/' + file + '.webp', alt, credit, href: nasa + path, type,
});

export const PLACES_OF_INTEREST = {
  sun: [
    item('Sunspots', 'Dark patches mark strong magnetic fields.', 'They look dark against hotter surroundings, not because they are cold. Spacecraft images show spots moving across the disk over several days. Never look directly at the Sun.', { source: article('NASA · Sun Facts', '/sun/facts/') }),
    item('The corona', 'The Sun’s outer atmosphere is hotter than its bright visible surface.', 'Parker Solar Probe measures particles and magnetic fields within the corona. Waves and magnetic reconnection are being studied as contributors to coronal heating.', { source: article('NASA · Parker Solar Probe', '/mission/parker-solar-probe/') }),
  ],
  mercury: [
    item('Caloris Basin', 'A giant scar from a collision early in Mercury’s history.', 'The impact made a basin roughly 1,550 km across. Later volcanism and cratering changed its floor.', {
      image: photo('caloris', 'Close spacecraft view of the cratered terrain in and around the Caloris Basin.', 'NASA / Johns Hopkins University Applied Physics Laboratory / Carnegie Institution of Washington', '/photojournal/the-great-caloris-basin-on-mercury/'),
    }),
    item('Ice at the poles', 'Even the planet nearest the Sun can hide water ice.', 'Some deep craters near the poles never receive direct sunlight. Radar-bright regions overlap with cold traps, and MESSENGER measurements support the presence of water ice.', { source: article('NASA · Mercury Facts', '/mercury/facts/') }),
  ],
  venus: [
    item('Maat Mons', 'Radar found a change in a vent on an enormous volcano.', 'Comparing two Magellan radar observations from 1991 revealed a vent that changed size and shape. The observations support volcanic activity during the mission.', { source: article('NASA · Direct evidence of recent Venus volcanism', 'https://www.nasa.gov/missions/veritas/nasas-magellan-data-reveals-volcanic-activity-on-venus/') }),
    item('Ishtar Terra', 'A northern highland larger than many countries.', 'Ishtar Terra includes Maxwell Montes, the highest mountain range on Venus. Magellan mapped the terrain through clouds using radar rather than a regular camera.', { source: article('NASA · Magellan false-colour terrain', '/svs/magellan-venus-false-color-terrain/') }),
  ],
  earth: [
    item('Where continents collide', 'Mountains are a record of moving plates.', 'Earth’s plates move centimetres per year. Over tens of millions of years, continental collision builds mountain belts and the ocean basins open or close.', { route: ['earth-history', 'drift'], routeLabel: 'Open the continent-drift timeline', source: article('NASA · Earth Facts', '/earth/facts/') }),
    item('Inside a tropical cyclone', 'The bands and bright clouds show moving water and heat.', 'Warm ocean water supplies energy; rising moist air cools and condenses. Satellite images help scientists track rotation and cloud growth, not just draw the storm from above.', { route: ['earth-history', 'weather'], routeLabel: 'Open the weather animation', source: article('NOAA · How hurricanes form', 'https://oceanservice.noaa.gov/facts/hurricane.html') }),
  ],
  moon: [
    item('Mare Imbrium', 'A dark plain fills much of an enormous impact basin.', 'The basin formed during an ancient impact. Lava later flooded the low ground, leaving smoother and darker basalt than the neighbouring highlands.', { route: ['terrain', 'moon'], routeLabel: 'Compare the elevation map', source: article('NASA · Moon Facts', '/moon/facts/') }),
    item('Tranquility Base', 'Apollo 11 landed here on 20 July 1969.', 'The first crewed Moon landing touched down in the Sea of Tranquility, a plain of hardened basalt. Apollo samples let scientists compare material from the lunar surface with orbital observations.', { route: ['journeys', 'apollo-11'], routeLabel: 'Follow the Apollo 11 journey', source: article('NASA · Apollo 11', 'https://www.nasa.gov/missions/apollo/apollo-11/apollo-11-mission-overview/') }),
  ],
  mars: [
    item('Olympus Mons', 'The largest volcano known in the Solar System.', 'It is a broad shield volcano formed by repeated lava flows. A height quoted above a reference level is not necessarily the same as a height measured from the surrounding plains.', { route: ['terrain', 'mars'], routeLabel: 'Open the Mars elevation map', source: article('NASA · Olympus Mons from Viking', '/photojournal/olympus-mons/') }),
    item('Valles Marineris', 'A vast canyon system stretches across Mars.', 'This giant network of troughs has a different origin from a purely river-carved canyon on Earth. Large-scale crustal stretching and collapse were important, with landslides reshaping its walls.', { usePhoto: 'mars', source: article('NASA · Valles Marineris', '/photojournal/valles-marineris/') }),
  ],
  jupiter: [
    item('The Great Red Spot', 'A long-lived storm that was wider than Earth when Juno flew over it in 2017.', 'Juno combined microwave observations and gravity evidence to probe beneath the visible clouds. The vortex is hundreds of kilometres deep, but much wider than it is deep.', {
      image: photo('jupiter-spot', 'JunoCam view of an oval, rust-coloured storm and its swirling pale margins.', 'NASA / JPL-Caltech / SwRI / MSSS · Processing: Andrea Luck (CC BY; resized)', '/photojournal/jupiters-great-red-spot-both-deep-and-wide/'),
    }),
    item('Polar cyclone clusters', 'There are clusters of large storms at both poles.', 'Juno’s infrared instrument sees warmth from the cyclones. Patterns evolve as storms appear and move, so the groups are not permanent polygons painted on the poles.', { source: article('NASA · Jupiter’s polar cyclones', '/photojournal/jupiters-pentagon-turns-hexagon/') }),
  ],
  saturn: [
    item('The north-polar hexagon', 'A six-sided jet stream that wraps round the north pole.', 'Cassini watched clouds move around bends in the jet. This false-colour image combines filters, including near-infrared, to distinguish clouds and hazes. The colours are not what an astronaut would see.', {
      image: photo('saturn-hexagon', 'Processed Cassini image of a six-sided band of clouds with a polar cyclone in the centre.', 'NASA / JPL-Caltech / SSI / Hampton University', '/resource/saturns-streaming-hexagon-storm/', 'False-colour spacecraft image'),
    }),
    item('The Cassini Division', 'A dark broad gap among Saturn’s bright rings.', 'The division has relatively little ring material, not zero. Its inner boundary is related to a resonance with Mimas: ring particles can repeatedly meet the same gravitational tug.', { usePhoto: 'saturn', source: article('NASA · Saturn Facts', '/saturn/facts/') }),
  ],
  uranus: [
    item('The lopsided seasons', 'Uranus has an extreme axial tilt.', 'For portions of its 84-year orbit, one pole points toward the Sun while the other is in prolonged darkness. The seasons do not happen because Uranus suddenly moves much closer to the Sun.', { usePhoto: 'uranus', source: article('NASA · Uranus Facts', '/uranus/facts/') }),
    item('Miranda’s broken-looking terrain', 'One of Uranus’s moons has cliffs, grooves and huge regions of mismatched terrain.', 'Voyager 2 revealed features called coronae. Heating and movement of ice are possible contributors; astronomers have studied less than the full surface in detail.', { image: photo('miranda', 'Voyager 2 mosaic of grooved and cratered terrain across Miranda’s south polar region.', 'NASA / JPL / USGS', '/photojournal/south-polar-view-of-miranda/', 'Voyager 2 spacecraft mosaic') }),
  ],
  neptune: [
    item('The disappearing Great Dark Spot', 'Voyager 2 saw a huge storm in 1989; Hubble later saw that it had vanished.', 'Hubble went on to observe other dark vortices. Bright clouds often trace the disturbed air around them, so new storms are not the original Great Dark Spot coming back.', { usePhoto: 'neptune', source: article('NASA · Hubble spies a new dark storm', '/asset/hubble/hubble-finds-new-dark-spot-on-neptune/') }),
    item('The Adams ring arcs', 'Voyager 2 saw bright arcs in the outer ring. Some have since faded.', 'The arcs are not solid objects. Gravity from the nearby moon Galatea is one proposed influence; the lifetime and behaviour of the arcs are still being studied.', { source: article('NASA · Neptune Facts', '/neptune/neptune-facts/') }),
  ],
  pluto: [
    item('Sputnik Planitia', 'This nitrogen-ice plain makes up the left lobe of Pluto’s heart-shaped feature in the familiar view.', 'Cells in the plain are interpreted as slow convection in nitrogen ice. Water-ice mountains border the younger, relatively crater-free plain.', {
      image: photo('pluto-planitia', 'New Horizons colour mosaic showing Pluto’s bright heart-shaped region and surrounding terrain.', 'NASA / Johns Hopkins University Applied Physics Laboratory / Southwest Research Institute', '/photojournal/pluto-color-map/', 'Processed New Horizons mosaic'),
    }),
    item('Tartarus Dorsa', 'Huge blades of ice rise in Pluto’s highlands.', 'The landscape likely formed as methane-rich ice was deposited and then carved by sublimation. Sublimation takes a material directly from solid to gas.', { source: article('NASA · Soaring over Pluto', '/photojournal/soaring-over-pluto/') }),
  ],
  ceres: [
    item('Occator Crater', 'Bright salt patches stand out on a dark crater floor.', 'Dawn measured carbonates in the bright deposits. The results support salty liquid reaching the surface in the past, leaving salts when it disappeared.', { source: article('NASA · Ceres Facts', '/dwarf-planets/ceres/facts/') }),
    item('Ahuna Mons', 'An isolated mountain rises from a cratered plain.', 'Dawn mapped its steep, streaked sides. Its shape and mineralogy are consistent with a salty, icy material rising from below.', { source: article('NASA · Ceres', '/dwarf-planets/ceres/') }),
  ],
  io: [
    item('Loki Patera', 'A dark basin that shines brightly in infrared.', 'Voyager 1 imaged the dark basin in 1979. Infrared observations show its changing heat output, interpreted as activity in a giant lava lake.', {
      image: photo('io-loki', 'Voyager 1 mosaic showing Loki Patera as a broad, dark, shield-shaped basin on Io.', 'NASA / JPL / USGS', '/photojournal/loki-patera/', 'Voyager 1 spacecraft mosaic'),
    }),
    item('Pele', 'An eruption sent an umbrella-shaped plume high above Io.', 'In this Voyager 1 observation the plume reached roughly 300 km above the surface. What you see is erupting gas and material, not a mountain that tall.', {
      image: photo('io-pele', 'Voyager 1 view of the broad umbrella-shaped Pele plume above Io’s surface.', 'NASA / JPL / USGS', '/photojournal/eruption-of-pele/', 'Voyager 1 spacecraft image'),
    }),
  ],
  europa: [item('Bands and ridges', 'Ice appears to have cracked, shifted and pulled apart.', 'Cracks and disrupted blocks help scientists test how the ice shell behaves. They are surface clues, not direct samples of a subsurface ocean.', { source: article('NASA · Europa', '/jupiter/moons/europa/') })],
  enceladus: [item('The tiger stripes', 'Four fractures near the south pole feed the moon’s spectacular plumes.', 'Cassini passed through some plume material. That let scientists study ingredients from beneath the shell without landing or drilling.', { image: photo('enceladus-plume', 'Cassini images show many fine bright jets against a dark sky near Enceladus’s south pole.', 'NASA / JPL / Space Science Institute', '/photojournal/bursting-at-the-seams-the-geyser-basin-of-enceladus/') })],
  titan: [item('Kraken Mare', 'Titan has seas of liquid hydrocarbons rather than liquid water.', 'Cassini radar had to look through a thick atmosphere to map their shorelines. The seas are part of a methane-based weather cycle.', { route: ['journeys', 'cassini-huygens'], routeLabel: 'Follow Cassini–Huygens', source: article('NASA · Titan', '/saturn/moons/titan/') })],
  andromeda: [item('The resolved star fields', 'Hubble can pick out enormous numbers of individual stars in Andromeda.', 'The colour and brightness of those stars help astronomers compare stellar generations in different parts of the galaxy. A mosaic is built from many overlapping telescope fields.', { usePhoto: 'andromeda' })],
  whirlpool: [item('Its interacting neighbour', 'A smaller galaxy sits at the end of one apparent spiral arm.', 'We see NGC 5195 in projection near the arm. Their mutual gravity has influenced the spiral pattern; new stars light up dense portions of the arms.', { usePhoto: 'whirlpool' })],
};
// Pinned points live in src/data/points/. Earth lists only today's here; its older
// chapters belong to the globe and the Life on Earth timeline.
for (const [id, points] of Object.entries({ ...WORLD_POINTS, earth: EARTH_POINTS.filter((point) => point.chapters.includes('today')) })) {
  PLACES_OF_INTEREST[id] = [...(PLACES_OF_INTEREST[id] ?? []), ...points];
}

export const MOON_PAIRS_PHOTO = photo('phobos-deimos',
  'Mars Reconnaissance Orbiter images of irregular moons Phobos above and Deimos below.',
  'NASA / JPL / Johns Hopkins University Applied Physics Laboratory',
  '/photojournal/crism-views-phobos-and-deimos/', 'Spacecraft observations');

export const MOON_LINKS = {
  phobos: 'https://science.nasa.gov/mars/moons/phobos/',
  deimos: 'https://science.nasa.gov/mars/moons/deimos/',
  mimas: 'https://science.nasa.gov/saturn/moons/mimas/',
  iapetus: 'https://science.nasa.gov/saturn/moons/iapetus/',
  miranda: 'https://science.nasa.gov/uranus/moons/miranda/',
  ariel: 'https://science.nasa.gov/uranus/moons/ariel/',
  titania: 'https://science.nasa.gov/uranus/moons/titania/',
  charon: 'https://science.nasa.gov/dwarf-planets/pluto/moons/',
};
