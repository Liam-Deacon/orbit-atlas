// Three 3D time-lapse journeys. Pure data: no DOM and no Three.js.
//
// ma       rough age in millions of years, for the clock. null means nobody can
//          put a fair date on it, and the timeline says so.
// enter    how the scene arrives from the stage before: a drawn blend, a jump in
//          time, or a cut to a new viewpoint.
// basis    what the 3D picture is made from, so drawings never pass as data.
// variants competing ideas the visitor can swap between.
// globe    Earth only: 'modern' when the globe wears a map of today, so pins with
//          today's coordinates fit it. Every other stage is 'ancient' and has none.
//
// Earth reuses the chapters, scenes and animals of the Earth History section, and
// the Moon reuses its story steps and the Science Lab's formation models.

import { STORIES } from './stories.js';
import { getEarthStage } from './encyclopedia/earth.js';
import { EARTH_MOTION_SOURCES } from './encyclopedia/earth-motion.js';
import { MOON_MODELS, REFERENCES } from './encyclopedia/science-labs.js';
import { SOURCES } from './encyclopedia/sources.js';

const NASA = 'https://science.nasa.gov';
const strong = (text) => ({ level: 'strong', text });
const leading = (text) => ({ level: 'leading', text });
const open = (text) => ({ level: 'open', text });
const blend = (note) => ({ kind: 'blend', note });
const jump = (note) => ({ kind: 'jump', note });
const cut = (note) => ({ kind: 'cut', note });
const START = Object.freeze({ kind: 'start', note: '' });

const LINKS = {
  formation: { short: 'NASA: Solar System', title: 'NASA Astrobiology: How did our Solar System form?', url: `${NASA}/astrobiology/learning-resources/alp/how-did-our-solar-system-form/` },
  kuiper: { title: 'NASA: Kuiper Belt', url: `${NASA}/solar-system/kuiper-belt/` },
  asteroids: { title: 'NASA: Asteroid Facts', url: `${NASA}/solar-system/asteroids/facts/` },
  youngEarth: { short: 'NASA: Young Earth', title: 'NASA Astrobiology: Earth right after it formed', url: `${NASA}/astrobiology/learning-resources/alp/earth-right-after-it-formed/` },
  pangaea: { short: 'USGS: Moving continents', title: 'USGS: This Dynamic Earth, historical perspective', url: EARTH_MOTION_SOURCES.plates.url },
  moonFormation: { short: 'NASA: Moon formation', title: 'NASA: How the Moon Formed', url: `${NASA}/moon/formation/` },
  moonFacts: { short: 'NASA: Moon facts', title: 'NASA: Moon Facts', url: `${NASA}/moon/facts/` },
  craters: { short: 'NASA: Craters', title: 'NASA: Lunar Craters', url: `${NASA}/moon/lunar-craters/` },
};

/** Credit line for the map reconstructions wrapped around the globe. */
export const MAP_SOURCES = Object.freeze([
  { title: 'Scotese: PALEOMAP PaleoAtlas for GPlates (2016, v3)', url: EARTH_MOTION_SOURCES.atlas.url },
  { title: 'Map license: CC BY 4.0', url: EARTH_MOTION_SOURCES.license.url },
]);

// ---- The Solar System ------------------------------------------------------------

const SKETCH = 'An original drawing. Sizes, distances and speeds are squeezed, and every path is schematic.';

const SOLAR_STAGES = [
  {
    id: 'cloud', title: 'A cloud falls inward', when: 'About 4.6 billion years ago', ma: 4600, enter: START, basis: SKETCH,
    little: 'Our Solar System began as a giant, cold cloud of gas and dust. Gravity pulled it together, and it spun faster.',
    junior: 'A dense part of a huge cloud of gas and dust began to collapse under its own gravity. As it shrank, its slow turning sped up, like a skater pulling in their arms. A nearby exploding star may have given it a push.',
    teen: 'The cloud was a cold, dense patch of a larger molecular cloud. It kept its angular momentum as it contracted, so a slight rotation grew much faster. Traces of short-lived radioactive elements in meteorites hint that a massive star enriched the cloud, and may have helped trigger the collapse. That trigger is not proven.',
    evidence: leading('Telescopes show other stars forming in clouds like this. What set off our own cloud is not settled.'),
    sources: [LINKS.formation, SOURCES.solarSystem],
  },
  {
    id: 'disc', title: 'A young Sun in a spinning disc', when: 'About 4.57 billion years ago', ma: 4567,
    enter: blend('Real collapse was uneven and took far longer than it looks.'), basis: SKETCH,
    little: 'Most of the cloud fell to the middle and became the Sun. The rest spread into a flat, spinning disc.',
    junior: 'The middle grew hot and dense, and the young Sun began to glow. The leftover gas and dust settled into a wide, flat disc around it. More than 99% of all the material ended up in the Sun.',
    teen: 'Collisions and rotation flattened the infalling material into a protoplanetary disc. The protosun first shone from the heat of contraction, and steady hydrogen fusion came later. The oldest dated solids in meteorites are about 4.567 billion years old. That age is often used as time zero for the Solar System.',
    evidence: strong('Meteorite ages are measured, and telescopes have imaged discs around many young stars.'),
    sources: [LINKS.formation, SOURCES.solarSystem, SOURCES.sun],
  },
  {
    id: 'dust', title: 'Dust becomes building blocks', when: 'Within the first few million years', ma: 4565,
    enter: blend('Grains are drawn enormously too big.'), basis: `${SKETCH} The frost line is only roughly placed.`,
    little: 'Tiny bits of dust stuck together. They made pebbles, then boulders, then lumps as big as mountains.',
    junior: 'Dust grains stuck together gently, like fluff under a bed. Clumps grew into planetesimals, which are kilometers across or more. Near the Sun it was too hot for ice, so only rock and metal stayed solid there.',
    teen: 'Sticking works for small grains, but meter-sized lumps should break up or spiral inward. One leading answer is that streams of pebbles gathered until they collapsed under their own gravity into planetesimals many kilometers wide. Past a frost line, ice added extra solid material. That line moved as the disc cooled.',
    evidence: leading('Meteorites are leftovers from this stage. How growth got past pebble and boulder size is still being studied.'),
    sources: [LINKS.formation, LINKS.asteroids],
  },
  {
    id: 'giants', title: 'The giant planets grow', when: 'Within about the first 10 million years', ma: 4560,
    enter: blend('The order and pace of growth are simplified.'), basis: `${SKETCH} Where each giant began is not known.`,
    little: 'Big, cold worlds formed far from the Sun. Jupiter and Saturn pulled in huge amounts of gas.',
    junior: 'Far out there was ice as well as rock, so planet cores could grow big. Jupiter and Saturn became heavy enough to grab hydrogen and helium from the disc. They had to hurry, because the gas was gone within about 10 million years.',
    teen: 'In the core accretion model, a core of roughly 10 to 20 Earth masses can pull in gas rapidly. Uranus and Neptune captured much less, perhaps because they grew slowly while the gas was fading. Where each giant started is one of the things models have to assume.',
    evidence: leading('Discs around young stars fade quickly, which sets the time limit. The exact steps are still studied.'),
    sources: [LINKS.formation, SOURCES.jupiter, SOURCES.solarSystem],
  },
  {
    id: 'shift', title: 'The giants may have moved', when: 'Early on. The timing is debated', ma: null,
    enter: blend('One possible version. The real paths are not known.'), basis: `${SKETCH} Shaded bands show a loose range of ideas, not calculated orbits.`,
    little: 'The giant planets may not have stayed where they formed. Scientists are still working out how they moved.',
    junior: 'Tugs from gas, from leftover lumps and from each other probably shifted the giant planets. Some icy worlds beyond Neptune have orbits that look as if Neptune moved outward and pushed them. Nobody knows the exact paths.',
    teen: 'Kuiper Belt objects locked in step with Neptune, including Pluto, are evidence that Neptune moved outward. How far each giant travelled, and when, comes from models with many possible starting points. No direct trace of the route is left.',
    evidence: open('Some movement is well supported. The route, the distance and the date are not known.'),
    variantTitle: 'Compare ideas about the move',
    variants: [
      { id: 'spread', name: 'Pushed outward', status: 'Widely studied', simple: 'Uranus and Neptune are pushed outward while Jupiter moves a little inward.', detail: 'Close tugs between the giants and a crowd of leftover icy bodies do the pushing. Studies disagree on whether it came soon after the gas cleared or much later.' },
      { id: 'tack', name: 'In, then out', status: 'Debated, called the Grand Tack', simple: 'Jupiter drifts in almost as far as Mars is now, then turns around.', detail: 'Young Saturn’s pull helps turn it. This could explain why Mars is small. The picture shows the turning point.' },
      { id: 'stay', name: 'Smaller moves', status: 'Alternative', simple: 'The giants shift less, and Mars stays small for another reason.', detail: 'Some models match the inner planets without a long trip by Jupiter. Neptune still needs to have moved.' },
    ],
    sources: [LINKS.kuiper, SOURCES.jupiter, LINKS.formation],
  },
  {
    id: 'rocky', title: 'Rocky planets and giant crashes', when: 'Over tens of millions of years', ma: 4500,
    enter: jump('This overlaps with the last stage, so it is not a strict next step.'), basis: `${SKETCH} The crashes shown are random, not a record.`,
    little: 'Near the Sun, lumps of rock crashed and joined. They made Mercury, Venus, Earth and Mars.',
    junior: 'Close to the Sun, rocky bodies kept colliding and melting together. After tens of millions of years, four rocky planets were left. One late crash with Earth probably made the Moon.',
    teen: 'Planetary embryos, some as big as the Moon or Mars, merged in giant impacts over tens of millions of years, up to roughly 100 million. Mars seems to have finished early, while Earth kept growing for much longer.',
    evidence: leading('Radioactive clocks in meteorites and Earth rocks support this pace. The number and size of the crashes are not known.'),
    sources: [LINKS.formation, LINKS.moonFormation],
  },
  {
    id: 'today', title: 'The Solar System today', when: 'Today', ma: 0,
    enter: jump('More than 4 billion years pass here.'), basis: `${SKETCH} It does not show where the planets are right now.`,
    little: 'Now eight planets go around the Sun. The leftovers became asteroids, comets and dwarf planets.',
    junior: 'Eight planets circle the Sun in the same direction, a leftover of the spinning disc. Many rocky leftovers stay in the asteroid belt. Icy ones sit beyond Neptune in the Kuiper Belt.',
    teen: 'The planets’ nearly flat orbits and shared direction of travel are strong clues that they came from one disc. Asteroids and comets keep a chemical record of the early years, which is why spacecraft bring samples home.',
    evidence: strong('Today’s orbits are measured very precisely. This picture squeezes them so they fit.'),
    sources: [SOURCES.solarSystem, LINKS.asteroids, LINKS.kuiper],
  },
];

// ---- Earth -------------------------------------------------------------------------

const INVENTED = 'Land shapes are invented. Too little rock this old survives to draw a trustworthy map.';
const NO_MAP = 'Land shapes are invented. This atlas has no map data for this time.';
const mapped = (ma, extra = '') => `Land follows a published PALEOMAP reconstruction for ${ma} million years ago, wrapped around the globe. The thin lines are modern borders, printed on the map as a guide.${extra}`;

/** A stage that borrows its words, evidence, scenes and animals from Earth History. */
function chapter(id, { scene = 0, ...extra }) {
  const c = getEarthStage(id);
  return {
    id, chapter: id, title: c.name, when: c.when, little: c.little, junior: c.junior, teen: c.teen,
    evidence: c.evidence, animals: c.animals, scenes: [{ art: 'earth', ...c.scenes[scene] }], sources: c.sources, globe: 'ancient', ...extra,
  };
}

const EARTH_STAGES_3D = [
  chapter('formation', { ma: 4540, enter: START, basis: 'An original drawing of a molten young Earth. Falling rocks are random and far too big.', sources: [LINKS.youngEarth, ...getEarthStage('formation').sources] }),
  chapter('first-oceans', { ma: 4400, enter: blend('How quickly Earth really cooled is not known.'), basis: INVENTED, sources: [LINKS.youngEarth, ...getEarthStage('first-oceans').sources] }),
  chapter('first-life', { ma: 3500, enter: jump('Hundreds of millions of years pass here.'), basis: INVENTED }),
  chapter('oxygen', { ma: 2400, enter: jump('About a billion years pass here.'), basis: `${INVENTED} The change of sea and sky color is a guess.` }),
  chapter('snowball', {
    ma: 700, enter: jump('Well over a billion years pass here.'), basis: `${INVENTED} The ice edge is drawn, not measured.`,
    variantTitle: 'How much of Earth froze?',
    variants: [
      { id: 'full', name: 'Nearly all of it', status: 'One possibility', simple: 'Ice covers the land and almost all of the sea.', detail: 'Glacial deposits near the ancient equator show that ice reached far into the tropics.' },
      { id: 'belt', name: 'An open belt of water', status: 'Another possibility', simple: 'A strip of open water stays near the equator.', detail: 'Open water would help explain how algae and other life that needs light survived.' },
    ],
  }),
  chapter('ediacaran', { ma: 575, enter: blend('The thaw is drawn smoothly. The land beneath is invented.'), basis: NO_MAP }),
  chapter('cambrian', { ma: 520, enter: blend('Rising seas are drawn over invented land.'), basis: NO_MAP }),
  chapter('ashore', { ma: 385, enter: blend('Plants spread unevenly in reality.'), basis: `${NO_MAP} Green shows the idea of plants spreading.` }),
  chapter('coal-forest', { ma: 310, enter: blend('Forests and southern ice are drawn roughly.'), basis: `${NO_MAP} The southern ice is drawn roughly.` }),
  chapter('permian', {
    ma: 252, map: 240, enter: jump('The land changes from invented shapes to a published map.'),
    basis: mapped(240, ' That is a little later than this stage.'),
    scenes: getEarthStage('permian').scenes.map((scene) => ({ art: 'earth', ...scene })),
    sources: [LINKS.pangaea, ...getEarthStage('permian').sources, ...MAP_SOURCES],
  }),
  chapter('jurassic', {
    ma: 200, map: 200, title: 'Pangaea splits as dinosaurs spread', enter: blend('Map snapshots dissolve into each other. Real coasts did not fade like this.'),
    basis: mapped(200), sources: [LINKS.pangaea, ...getEarthStage('jurassic').sources, ...MAP_SOURCES],
  }),
  chapter('cretaceous', {
    ma: 100, map: 100, title: 'A warm world with flowers', enter: blend('Map snapshots dissolve into each other, by way of 145 million years ago.'), animals: [],
    basis: mapped(100),
    little: 'Flowers bloomed, and insects buzzed around them. Dinosaurs still ruled the land.',
    junior: 'Flowering plants spread, and so did bees and other insects. Seas were high, and there was little ice. The continents were drifting apart, so each one grew its own special animals.',
    teen: 'Flowering plants spread quickly during this period, alongside bees and other insects. The climate was a warm greenhouse, and high seas covered parts of every continent. As the continents separated, different animals developed on each one.',
    evidence: strong('Fossil plants, fossil insects and seafloor rocks record this warm world.'),
    sources: [...getEarthStage('cretaceous').sources, ...MAP_SOURCES],
  }),
  chapter('cretaceous', {
    id: 'asteroid', scene: 1, ma: 66, map: 66, title: 'The asteroid strike', when: '66 million years ago', animals: ['tyrannosaurus', 'triceratops', 'quetzalcoatlus', 'mosasaurus'],
    enter: blend('The rock, the flash and the timing are not to scale.'),
    basis: mapped(66, ' The flash marks where the crater lies on this map, near today’s Mexico.'),
    little: 'A giant space rock hit Earth. The sky went dark, and the dinosaurs other than birds died out.',
    junior: 'An asteroid about 10 km wide hit what is now Mexico. Dust and soot blocked the Sun, so plants died, and then the animals that needed them. Birds are the dinosaurs that made it through.',
    teen: 'The Chicxulub crater, a worldwide layer rich in iridium, and shocked quartz all share the same date. About three quarters of species vanished. India’s Deccan Traps were also erupting. Most studies see the impact as the main killer, while the part played by the volcanoes is still discussed.',
    sources: [...getEarthStage('cretaceous').sources, ...MAP_SOURCES],
  }),
  chapter('mammals', {
    ma: 45, map: 45, title: 'Mammals take over', when: 'About 66 to 2.6 million years ago', animals: ['eohippus', 'basilosaurus', 'paraceratherium', 'hyaenodon'],
    enter: blend('The dust clears and the map moves on by 21 million years.'), basis: mapped(45),
    little: 'The big dinosaurs were gone, so mammals had room. They grew into horses, whales and many more.',
    junior: 'With the big dinosaurs gone, mammals grew into whales, horses, bats and elephants. It was hot at first, and then the world slowly cooled. India pushed into Asia, and the Himalayas began to rise.',
    teen: 'A sharp warming about 56 million years ago was followed by a long cooling. Antarctica froze about 34 million years ago, as carbon dioxide fell and ocean currents changed. Forests gave way to grassland in many places, which suited running, grazing animals.',
    sources: [...getEarthStage('mammals').sources, ...MAP_SOURCES],
  }),
  chapter('mammals', {
    id: 'ice-age', scene: 1, ma: 0.02, map: 0, globe: 'modern', title: 'The last ice age', when: 'About 20,000 years ago', animals: ['smilodon', 'mammoth', 'human'],
    enter: blend('Ice came and went many times. Only the last advance is drawn.'),
    basis: 'Land is today’s PALEOMAP map. The ice sheets are drawn roughly on top. The sea was about 120 m lower, and that is not shown.',
    little: 'Thick ice covered northern lands. Woolly mammoths and people lived near its edge.',
    junior: 'From 2.6 million years ago, ice sheets grew and shrank many times. At the last peak, ice covered much of North America and northern Europe. Our own species was already living on several continents.',
    teen: 'Ice ages followed regular wobbles in Earth’s orbit and tilt. So much water was locked in ice that the sea stood about 120 m lower. As the last ice age ended, many large animals died out. Climate change and human hunting both seem to matter, in different amounts in different places.',
    sources: [...getEarthStage('mammals').sources, ...MAP_SOURCES],
  }),
  chapter('today', { ma: 0, globe: 'modern', enter: blend('The ice sheets are drawn melting back.'), basis: 'A hand-simplified outline of today’s coasts, the same Earth you can visit in the atlas.' }),
];

// ---- The Moon ------------------------------------------------------------------------

const moonStory = STORIES.find((story) => story.id === 'moon-origin');
const MODEL_DRAWING = 'A drawing of a computer-model idea. Nobody saw this happen, and no picture of it can exist.';
const MOON_DRAWING = 'An illustrated surface. Basins and plains sit roughly where they are on the real Moon, but the heights are not measured here. Earth is left out of this close-up.';

function moonStep(id, extra) {
  const step = moonStory.steps.find((item) => item.id === id);
  const { title, when, little, junior, teen, evidence } = step;
  return { id, title, when, little, junior, teen, evidence, scenes: [{ art: 'story', id: `moon-${id}`, alt: `Illustration: ${title}`, caption: 'Illustration of the leading hypothesis.' }], sources: [LINKS.moonFormation, REFERENCES.rapid], ...extra };
}

const MODEL_NAMES = { disk: 'A disc of debris', mixed: 'A harder, mixing hit', synestia: 'A spinning cloud of rock', rapid: 'An almost instant Moon', multiple: 'Several smaller hits' };

const MOON_STAGES = [
  moonStep('two-worlds', { ma: 4500, enter: START, basis: MODEL_DRAWING }),
  moonStep('impact', {
    ma: 4500, title: 'The leading idea: a giant impact', enter: blend('The real speed, angle and size are unknown.'), basis: MODEL_DRAWING,
    variantTitle: 'Compare competing ideas',
    variants: MOON_MODELS.map(({ id, status, simple, challenge }) => ({ id, name: MODEL_NAMES[id], status, simple, detail: `Still unsolved: ${challenge}` })),
    sources: [LINKS.moonFormation, REFERENCES.canonical, REFERENCES.synestia, REFERENCES.rapid, REFERENCES.multiple],
  }),
  moonStep('debris', { ma: null, enter: blend('How the debris spread depends on the model.'), basis: MODEL_DRAWING }),
  moonStep('gathering', { ma: null, enter: blend('Models disagree on whether this took hours or far longer.'), basis: MODEL_DRAWING }),
  {
    id: 'magma', title: 'An ocean of melted rock', when: 'Soon after it formed. Depth and duration are uncertain', ma: null,
    enter: cut('A close-up of the young Moon. Earth is left out.'), basis: 'An original drawing. The depth of the melted layer is not known.',
    little: 'The new Moon was so hot that its outside was melted rock.',
    junior: 'So much rock falling together made enough heat to melt a deep outer layer of the Moon. It is called a magma ocean. Nobody knows just how deep it was, or how long it took to cool.',
    teen: 'Lunar rocks point to a magma ocean, and models range from a layer hundreds of kilometers deep to a fully melted Moon. As it crystallized, dense minerals sank and light ones rose. Estimates of how long that took differ widely, because an insulating crust and tidal heating could both slow it.',
    evidence: leading('Apollo rocks fit a magma ocean well. Its depth and lifetime come from models.'),
    sources: [LINKS.moonFormation, REFERENCES.remelt],
  },
  {
    id: 'crust', title: 'A pale crust floats up', when: 'By roughly 4.4 billion years ago', ma: 4400, photo: 'apollo-anorthosite',
    enter: blend('The pace of cooling is not known.'), basis: MOON_DRAWING,
    little: 'Pale, light rock floated to the top. It made the bright parts of the Moon.',
    junior: 'As the magma cooled, light crystals floated up and set into a pale crust. We still see it as the Moon’s bright highlands. Apollo 15 astronauts brought home a piece nicknamed the Genesis Rock.',
    teen: 'The highlands are rich in anorthosite, made mostly of the light mineral plagioclase. Zircon grains suggest that some crust had formed by about 4.46 billion years ago, while many crustal rocks give ages nearer 4.35 billion. Later melting may have reset some of those clocks.',
    evidence: strong('The rock type is measured in samples and from orbit. What each age records is still debated.'),
    sources: [REFERENCES.rock, REFERENCES.zircon, REFERENCES.remelt, LINKS.moonFacts],
  },
  {
    id: 'basins', title: 'Giant impact basins', when: 'Mostly before about 3.8 billion years ago', ma: 3900,
    enter: blend('The hits shown are random. They are not a record of real ones.'), basis: MOON_DRAWING,
    little: 'Huge space rocks hit the Moon. They left holes hundreds of kilometers wide.',
    junior: 'Large impacts blasted out giant basins with rings of mountains around them. South Pole–Aitken, on the far side, is about 2,500 km across. It is one of the biggest known craters in the Solar System.',
    teen: 'Overlapping craters show the order in which basins formed, and samples help date a few. Many Apollo samples cluster near 3.9 billion years ago. That was once read as a sudden spike, the Late Heavy Bombardment. Many of those rocks may come from one basin, Imbrium, so a steadily falling impact rate is also a strong possibility.',
    evidence: strong('The basins are mapped. Whether the impacts came in a sudden burst is debated.'),
    sources: [LINKS.craters, LINKS.moonFacts],
  },
  {
    id: 'maria', title: 'Dark plains of lava', when: 'Over a very long time, about 4.2 to 1.2 billion years ago', ma: 3500, photo: 'lunar-far-side',
    enter: blend('Eruptions came in many separate flows over a very long time.'), basis: MOON_DRAWING,
    little: 'Lava leaked up and filled the low places. It set into the dark patches you can see today.',
    junior: 'Melted rock from inside rose through cracks and pooled in the low basins. It set into dark, smooth plains called maria, the Latin word for seas. They were seas of lava, not water.',
    teen: 'Radioactive elements heated the mantle, and basalt erupted long after most basins had formed. Far more of it reached the surface on the near side, where the crust is thinner. Samples from the Chang’e 5 mission are about 2 billion years old, so volcanism lasted much longer than the Apollo rocks alone suggested.',
    evidence: strong('Samples of the lava have been dated. Why the near side has so much more of it is not settled.'),
    sources: [LINKS.moonFacts, LINKS.moonFormation],
  },
  {
    id: 'tides', title: 'Cooling, craters and tides', when: 'Over billions of years', ma: 2000,
    enter: jump('More than a billion years pass here, and the view pulls back.'), basis: 'A drawing. Earth’s tidal bulge is hugely exaggerated, and the distance to the Moon is not to scale.',
    little: 'The Moon cooled down. Small craters kept forming, and the Moon slowly moved farther from Earth.',
    junior: 'Eruptions faded as the inside cooled, and the Moon even shrank a little. Small craters still form today. Tides on Earth push the Moon slowly outward, but not always at the same speed.',
    teen: 'Friction carries Earth’s tidal bulge slightly ahead of the Moon. That slows Earth’s spin and raises the Moon’s orbit. The rate depends on the shape of the oceans and continents, so today’s drift cannot simply be run backward. If today’s strong friction had always applied, the Moon would have to be far younger than its rocks.',
    evidence: strong('Lasers measure today’s drift. The rate in the distant past is worked out from models and tidal layers in old rocks.'),
    sources: [REFERENCES.tides, REFERENCES.cuk, LINKS.moonFacts],
  },
  {
    id: 'today', title: 'The Moon today', when: 'Today', ma: 0, photo: 'lunar-far-side',
    scenes: [{ art: 'story', id: 'moon-today', alt: 'Illustration: the Moon today', caption: 'Illustration, not to scale.' }],
    enter: blend('The outward drift is drawn smoothly. The real rate changed over time.'), basis: 'A drawing. The Moon is really about 30 Earths away, much farther than this.',
    little: 'This is our Moon now. It goes around Earth, and almost the same side always faces us.',
    junior: 'The Moon is about 384,400 km away on average, roughly 30 Earths in a row. It turns once for each trip around Earth, so we always see about the same face. Lasers show it moving away by about 3.8 cm a year right now.',
    teen: 'Synchronous rotation keeps nearly the same hemisphere facing Earth, with small wobbles that reveal about 59% of the surface over time. Laser light bounced off reflectors left by Apollo crews measures the distance very precisely. The present drift of about 3.8 cm a year is a snapshot, not a constant.',
    evidence: strong('Samples, orbiting spacecraft and laser ranging all describe the Moon we have now.'),
    sources: [LINKS.moonFacts, REFERENCES.tides, LINKS.moonFormation],
  },
];

// ---- The journeys ----------------------------------------------------------------------

/** Stages that no other picture covers get a simple drawing for the 2D view. */
const illustrated = (place, stages) => stages.map((stage) => (stage.scenes ? stage : {
  ...stage, scenes: [{ art: 'lapse', id: `${place}-${stage.id}`, alt: `Illustration: ${stage.title}`, caption: 'Illustration, not to scale.' }],
}));

export const TIME_LAPSES = Object.freeze([
  {
    id: 'solar-system', name: 'How the Solar System Formed', short: 'Solar System', about: 'sun', stage: 'lapseSolar', invite: 'Watch the Solar System form',
    swatch: ['#ffe9a8', '#e0703a', '#2a1636'], shape: 'star', stages: illustrated('solar', SOLAR_STAGES),
    aliases: ['time lapse', 'nebula', 'protoplanetary disc', 'planetesimals', 'planet migration', 'solar system formation'],
    sources: [LINKS.formation],
    visualNote: 'Stages are evenly spaced so that short events can be seen, so the timeline is not to scale.',
  },
  {
    id: 'earth', name: 'Earth Through Time', short: 'Earth', about: 'earth', stage: 'lapseEarth', invite: 'Watch Earth change in 3D',
    swatch: ['#bfe9ff', '#2f86d6', '#0c2f63'], shape: 'sphere', stages: EARTH_STAGES_3D,
    aliases: ['time lapse', 'history of earth', 'pangaea', 'snowball earth', 'dinosaurs', 'extinction', 'ice age'],
    sources: [LINKS.youngEarth, LINKS.pangaea],
    visualNote: 'Stages are evenly spaced so that short events can be seen, so the timeline is not to scale. The Moon’s size and distance are not to scale either.',
  },
  {
    id: 'moon', name: 'The Moon Through Time', short: 'Moon', about: 'moon', stage: 'lapseMoon', invite: 'Watch the Moon’s history in 3D',
    swatch: ['#f1ede4', '#a9a59d', '#4c4a49'], shape: 'sphere', stages: illustrated('moon', MOON_STAGES),
    aliases: ['time lapse', 'history of the moon', 'theia', 'giant impact', 'magma ocean', 'maria', 'lunar evolution'],
    sources: [LINKS.moonFormation, LINKS.moonFacts, LINKS.craters],
    visualNote: 'Stages are evenly spaced so that short events can be seen, so the timeline is not to scale.',
  },
]);

export function getTimelapse(id) {
  return TIME_LAPSES.find((lapse) => lapse.id === id) ?? null;
}

/** The journey that belongs on a place's page, if there is one. */
export function timelapseAbout(placeId) {
  return TIME_LAPSES.find((lapse) => lapse.about === placeId) ?? null;
}

/** First stage that belongs to an Earth History chapter, or the start. */
export function stepForChapter(chapterId) {
  return Math.max(0, EARTH_STAGES_3D.findIndex((stage) => stage.chapter === chapterId));
}
