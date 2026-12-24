// The Cosmic Origins journey: ten ordered chapters from the hot early universe
// to Earth and the Moon. Each chapter keeps what is measured apart from what a
// model infers. `span` is in years after the Big Bang and sets the two rulers;
// it is null where no honest date exists. `fuzzy` marks an uncertain edge.

import { AGE_YEARS } from '../lib/cosmos.js';
import { cite } from './encyclopedia/sources.js';

const nasa = (title, path) => ({ title: `NASA: ${title}`, url: `https://science.nasa.gov${path}` });
const BIG_BANG = nasa('The Big Bang', '/universe/the-big-bang/');
const OVERVIEW = nasa('Universe Overview', '/universe/overview/');
const QUESTIONS = nasa('Webb and the Big Bang, questions and answers', '/mission/webb/big-bang-q-and-a/');
const FIRST_STARS = nasa('What were the first stars like?', '/mission/webb/science-overview/science-explainers/what-were-the-first-stars-like/');
const COSMIC_ORIGINS = nasa('About Cosmic Origins', '/astrophysics/programs/cosmic-origins/about/');
const SOLAR_SYSTEM = nasa('How did our Solar System form?', '/astrobiology/learning-resources/alp/how-did-our-solar-system-form/');

const ago = (years) => AGE_YEARS - years;

export const ORIGINS_INTRO = Object.freeze({
  title: 'How did we get here?',
  little: 'Follow the story of space, from the very hot beginning to our own Earth.',
  more: 'Ten chapters, in order, from a hot and crowded early universe to Earth and the Moon. Each one shows what scientists can measure, and what they work out with a model.',
  limits: [
    'We can see only the observable universe, the part whose light has had time to reach us. There is very likely more beyond it.',
    'Nobody watched these events. The earliest light we can detect dates from chapter 4, so chapters 1 to 3 are worked out from clues it left behind.',
    'The story starts with a hot, dense universe. It does not say what happened before that, because nobody knows.',
  ],
});

export const ORIGINS_CHAPTERS = [
  {
    id: 'expansion', title: 'Space begins to stretch', when: 'Began about 13.8 billion years ago, and still going', span: [0, AGE_YEARS], fuzzy: null,
    alt: 'Two square patches of space. In the first, dots are packed tightly in a warm glow. In the second, the same dots are far apart and it is dark.',
    caption: 'The same patch of space, long ago and today. The grid runs off every side because there is no edge and no centre to draw.',
    little: 'Long ago, everything we can see was hot and squeezed close together. Then space began to stretch. It is still stretching today.',
    junior: 'The Big Bang was not a bomb going off in an empty room. Space itself stretched, everywhere at once, so there is no middle to point to. From any galaxy, faraway galaxies look as if they are moving away. Try it below: pick a home galaxy, then stretch space.',
    teen: 'Trace the expansion backwards and the universe was hotter and denser everywhere. The Big Bang model describes how it grew and cooled from that state. We can see only the observable universe, the part whose light has had time to reach us. The whole universe is probably far larger and may even be endless, so “squeezed close together” is a statement about the part we can see.',
    science: 'A scale factor a(t) multiplies the distances between objects that gravity does not hold together. Wavelengths stretch by the same factor: 1 + z = a(now) / a(then). The age of 13.8 billion years comes from fitting a cosmological model to the microwave background and other data; it is not read straight from a clock. Running the equations back to infinite density marks the point where general relativity stops being reliable. The model makes no claim about what came before, or whether “before” means anything.',
    observed: 'Light from distant galaxies is redshifted, and on average the shift grows with distance. A faint microwave glow arrives from every direction.',
    inferred: 'An earlier hot, dense state and an age of about 13.8 billion years. Nothing here tells us about a time before the Big Bang.',
    evidence: { level: 'strong', text: 'Redshifts, the microwave background and the light elements all point to a hot, dense early universe. Its very first instant is unknown.' },
    related: [['The Big Bang: history and evidence', 'more', 'big-bang'], ['Read a galaxy’s spectrum', 'science', 'galaxy-redshift']],
    sources: [BIG_BANG, QUESTIONS],
  },
  {
    id: 'inflation', title: 'A sudden growth spurt?', when: 'A tiny fraction of the first second, if it happened', span: null, fuzzy: null,
    alt: 'A tiny patch on the left opens along dashed lines into a huge, almost smooth patch with faint ripples.',
    caption: 'A drawing of an idea. The lines are dashed because this step has not been proven.',
    little: 'Maybe space grew super fast at the very start. Scientists call this idea inflation. They are still testing it.',
    junior: 'Look at opposite sides of the sky and the oldest light has almost the same temperature. How could places so far apart match so well? One idea is that they began as one tiny patch, and space suddenly stretched it enormously. This idea is called inflation. It has not been proven.',
    teen: 'Inflation is a hypothesis: a brief, extremely rapid expansion that came before the hot, dense phase in the next chapter. It would explain why the sky looks so even, and why space looks so close to flat. It would also stretch tiny quantum ripples into the small differences that later grew into galaxies. Many versions exist, and nobody knows what would have driven it.',
    science: 'The microwave background shows fluctuations that are close to Gaussian and nearly the same strength at every scale, with a slight tilt, as many simple inflation models predict. That is support, not proof, because other ideas aim to explain the same data. A pattern called primordial B-mode polarisation, made by gravitational waves, would be stronger evidence. Searches have so far set only upper limits. The rulers leave inflation out because its timing depends on the model.',
    observed: 'The microwave background has almost the same temperature in every direction. The differences are about one part in 100,000.',
    inferred: 'That a burst of rapid expansion caused this evenness. Its cause, its exact time and the amount of growth are all unknown.',
    evidence: { level: 'leading', text: 'A hypothesis. It fits the pattern in the oldest light, but no direct sign of it has been found.' },
    related: [['The cosmic web that grew from tiny ripples', 'more', 'cosmic-web']],
    sources: [BIG_BANG, OVERVIEW],
  },
  {
    id: 'first-nuclei', title: 'The first ingredients', when: 'Roughly the first few minutes', span: [1 / 31_557_600, 1200 / 31_557_600], fuzzy: 'end',
    alt: 'Loose red and blue particles join into a cluster of four. A bar below shows about three quarters hydrogen and one quarter helium.',
    caption: 'Protons and neutrons join to make helium. The bar shows each share by mass. Traces of deuterium, helium-3 and lithium are too small to draw.',
    little: 'The young universe was hotter than the middle of the Sun. Tiny bits stuck together and made the first helium.',
    junior: 'For a few minutes the whole universe was hot enough for fusion, the kind of process that powers stars. Small particles called protons and neutrons joined up. They made a lot of helium and a tiny pinch of lithium. Then space cooled too much to go on. The carbon in your body came much later, from stars.',
    teen: 'This is called Big Bang nucleosynthesis. When it ended, ordinary matter was about 75% hydrogen and 25% helium by mass, with traces of deuterium, helium-3 and lithium. There was no time to build heavier elements. Almost the same recipe appears in the oldest, least-altered gas we can study. That is one of the best tests of the Big Bang model.',
    science: 'Energetic photons easily break a deuterium nucleus, so helium could not build up until the temperature fell to roughly a billion kelvin. The deuterium fraction depends sensitively on the density of ordinary matter, and the density it implies agrees with the one found separately from the microwave background. Lithium is an open problem: old stars show about three times less lithium-7 than the standard calculation predicts.',
    observed: 'Amounts of hydrogen, helium and deuterium in old stars and nearly untouched gas clouds, read from their spectra.',
    inferred: 'The temperature and density minute by minute. We cannot see this time directly, so nuclear physics is run inside a model of the expanding universe.',
    evidence: { level: 'strong', text: 'Predicted and measured amounts of helium and deuterium agree closely. Lithium does not, and nobody is sure why.' },
    related: [['The Big Bang: history and evidence', 'more', 'big-bang'], ['A very old star with little iron', 'stars', 'methuselah-star']],
    sources: [BIG_BANG, OVERVIEW],
  },
  {
    id: 'first-light', title: 'The fog clears', when: 'About 380,000 years after the Big Bang', span: [380_000, 380_000], fuzzy: null,
    alt: 'On the left, light zigzags through a glowing orange fog. On the right it travels in straight lines past atoms. An oval map shows a speckled glow.',
    caption: 'Light breaks free when atoms form. The oval stands for an all-sky map of that light; its speckles are invented for this drawing.',
    little: 'At first, light was stuck in a hot, glowing fog. Then space cooled and the fog cleared. We can still detect that old light today.',
    junior: 'The young universe was full of loose electrons, and light kept bumping into them. After about 380,000 years it was cool enough for electrons to settle into atoms. Light could finally travel freely. The growth of space has stretched that light, so today we detect it as microwaves. It comes from every part of the sky.',
    teen: 'This time is called recombination, although the electrons and nuclei had never been combined before. The light is the cosmic microwave background, or CMB. It is the oldest light we can detect, so everything earlier is worked out rather than seen. Tiny differences in its temperature mark places that were slightly more or less dense. Gravity later built galaxies from the denser ones.',
    science: 'The gas became transparent at roughly 3,000 K. Expansion has since stretched the wavelengths about 1,100 times, and the CMB now has a nearly perfect black-body spectrum at 2.725 K. Recombination was not instant, so 380,000 years is a rounded value. Each observer sees this light as a shell centred on themselves. That does not make them the centre of the universe: an observer in another galaxy would see a different shell, centred on them.',
    observed: 'Microwaves from all over the sky, at about 2.7 degrees above absolute zero, mapped by the COBE, WMAP and Planck spacecraft.',
    inferred: 'The date of 380,000 years, and the shares of ordinary matter, dark matter and dark energy. These come from fitting a model to the pattern.',
    evidence: { level: 'strong', text: 'The glow was predicted before it was found, and spacecraft have measured it in great detail.' },
    related: [['Why looking far away means looking back', 'more', 'light-years'], ['Dark matter', 'more', 'dark-matter']],
    sources: [BIG_BANG, OVERVIEW],
  },
  {
    id: 'first-stars', title: 'Dark ages, then the first stars', when: 'Dark ages from about 380,000 years. The first stars came later, at an uncertain date', span: [380_000, 4e8], fuzzy: 'end',
    alt: 'Dim clumps of gas in the dark on the left. On the right, a few brilliant blue-white stars shine inside the gas.',
    caption: 'Gas gathers in the dark until the first stars light up. Nobody knows exactly what they looked like.',
    little: 'For a long time there were no stars at all. Space was dark. Then gravity squeezed some gas until the first stars lit up.',
    junior: 'After the fog cleared, the universe was mostly hydrogen and helium gas, with no stars to light it. Gravity slowly gathered the gas into clumps. The first stars may have been very big and very hot. Nobody has seen one for certain, so scientists cannot say exactly when they began to shine. It was probably within the first few hundred million years.',
    teen: 'These first stars are called Population III. They formed from gas without carbon, oxygen or iron. Such gas cools poorly, so models suggest that many of the stars were massive. Massive stars have short lives, so few or none should be left today. Estimates of when they began to shine differ by 100 million years or more.',
    science: 'Metal-free gas cools mainly through molecular hydrogen, so collapsing clouds stay warmer and the typical fragment should be heavier. The range of masses is debated, and some simulations also form smaller stars. Faint radio emission from neutral hydrogen, with a rest wavelength of 21 cm, could map the dark ages. A signal from this period reported by the EDGES experiment in 2018 was not confirmed by a later one. Webb’s candidates need careful checks, because gas with only a trace of heavy elements can look similar.',
    observed: 'Very old stars with hardly any heavy elements, and galaxies whose light left within the first few hundred million years.',
    inferred: 'When the first stars formed, how heavy they were and how brightly they shone. No example has been confirmed.',
    evidence: { level: 'leading', text: 'There must have been a first generation of stars. Their dates and sizes come from models.' },
    related: [['The first stars: the search so far', 'more', 'first-stars'], ['Dark matter', 'more', 'dark-matter']],
    sources: [FIRST_STARS, BIG_BANG],
  },
  {
    id: 'first-galaxies', title: 'Galaxies gather', when: 'From within the first few hundred million years, and continuing', span: [2.9e8, AGE_YEARS], fuzzy: 'start',
    alt: 'Six small clumps join into three larger ones, and then into a single spiral galaxy.',
    caption: 'Small galaxies merge into larger ones. Real histories are messier than this neat family tree.',
    little: 'Small clouds of stars and gas pulled on each other. They joined up to make bigger and bigger galaxies.',
    junior: 'Dark matter, which we cannot see, gathered first. Its gravity pulled in gas, and the gas made stars. Small galaxies bumped together and merged into larger ones. The Webb telescope has seen galaxies that were already shining about 300 million years after the Big Bang.',
    teen: 'Small structures formed first and built larger ones. Galaxies grew along the threads of the cosmic web, by merging and by drawing in cool gas. Webb has found more bright early galaxies than many scientists expected. That is changing ideas about how quickly early stars formed. It does not overturn the Big Bang.',
    science: 'Redshift is measured from a spectrum. The matching cosmic age is then calculated, so “about 300 million years after the Big Bang” carries the assumptions of a model. Possible reasons for the bright early galaxies include bursts of star formation, little dust, heavier stars, or light from growing black holes. Nobody can watch one galaxy grow up. Astronomers compare populations at different distances with simulations instead.',
    observed: 'Images and spectra of galaxies at many distances. Those far away, seen as they were long ago, are often smaller and lumpier.',
    inferred: 'How one galaxy changes into another, and how much dark matter surrounds it. This comes from simulations and from the effects of gravity.',
    evidence: { level: 'strong', text: 'Galaxies are seen merging at many distances. How the earliest ones became so bright is still being worked out.' },
    related: [['One of the earliest known galaxies', 'galaxies', 'jades-gs-z14-0'], ['The cosmic web', 'more', 'cosmic-web'], ['Galaxy tour: look back in time', 'galaxies', 'galaxy-dawn']],
    sources: [QUESTIONS, COSMIC_ORIGINS],
  },
  {
    id: 'reionization', title: 'Starlight clears the last haze', when: 'Finished roughly 1 billion years after the Big Bang. Its start is uncertain', span: [3e8, 1e9], fuzzy: 'both',
    alt: 'A dusky haze with small dark bubbles around galaxies on the left. The bubbles grow and join until the haze is gone on the right.',
    caption: 'Read it from left to right: each galaxy clears a bubble, and the bubbles join up.',
    little: 'Space was filled with hydrogen gas. Bright young galaxies made clear bubbles in it. The bubbles grew until they joined up.',
    junior: 'Strong ultraviolet light from young stars broke hydrogen atoms apart. Each galaxy cleared a bubble around itself. The bubbles grew and overlapped, until almost all the gas between the galaxies had changed. After that, ultraviolet light could cross space much more easily.',
    teen: 'Astronomers call this reionization, because hydrogen atoms were split back into electrons and protons. It was patchy and finished at different times in different places. Small, faint galaxies may have done most of the work. Black holes pulling in gas may have helped.',
    science: 'Neutral hydrogen absorbs ultraviolet light at the Lyman-alpha wavelength. Spectra of quasars near redshift 6 show almost complete absorption, while nearer ones show a forest of separate lines. That puts the end at roughly redshift 5.3 to 6, about a billion years after the Big Bang. The microwave background gives a separate check, because the freed electrons scatter a small share of its light. Which sources supplied most of the ultraviolet photons is still debated.',
    observed: 'Gaps in the spectra of very distant quasars and galaxies, where hydrogen along the way has absorbed their light.',
    inferred: 'How the bubbles grew and which galaxies made them. Simulations are compared with the pattern of absorption.',
    evidence: { level: 'strong', text: 'The change itself is well established. When it began, and what did most of the work, are not.' },
    related: [['The first stars: the search so far', 'more', 'first-stars'], ['Read a galaxy’s spectrum', 'science', 'galaxy-redshift']],
    sources: [FIRST_STARS, OVERVIEW],
  },
  {
    id: 'milky-way', title: 'Our galaxy grows, and stars make new elements', when: 'From about 13 billion years ago until now', span: [8e8, AGE_YEARS], fuzzy: 'start',
    alt: 'A loop from cloud to star to explosion and back to cloud. Below are the symbols of six elements, grouped by what made them.',
    caption: 'Gas becomes stars, and dying stars enrich the gas. The groups show a main source for each element, but most have more than one.',
    little: 'Our galaxy grew by swallowing smaller ones. Inside it, stars made new ingredients. Some of those ingredients are in you!',
    junior: 'Stars are like ovens. They turn hydrogen and helium into heavier elements such as carbon and oxygen. Dying stars scatter these into space, where new stars and planets can use them. Meanwhile the Milky Way pulled in gas and smaller galaxies. When the Sun formed, stars had already been at work for billions of years.',
    teen: 'Different events make different elements. Stars somewhat like the Sun release much of the carbon and nitrogen. Exploding massive stars spread oxygen, and exploding white dwarfs supply much of the iron. Colliding neutron stars make at least some of the gold. The motions and chemistry of stars suggest that the young Milky Way merged with a sizeable galaxy, often called Gaia-Enceladus, perhaps 8 to 11 billion years ago.',
    science: 'Surveys measure the motion and chemical mix of each star. Groups with shared orbits and unusual ratios of magnesium to iron are read as the remains of swallowed galaxies. The dates come from stellar ages, which can be uncertain by a billion years or more. In 2017 the neutron-star merger GW170817 showed that such collisions make heavy elements by rapid neutron capture. Whether they make most of them, or rare supernovae matter too, is not settled.',
    observed: 'Elements in stars, gas and supernova debris, and the positions and motions of more than a billion stars mapped by Gaia.',
    inferred: 'The order and dates of past mergers, and how much of each element came from each kind of event.',
    evidence: { level: 'strong', text: 'We see elements in the debris of dead stars. The Milky Way’s family tree is pieced together from star motions and ages.' },
    related: [['The Milky Way', 'galaxies', 'milky-way'], ['A small galaxy being pulled apart', 'galaxies', 'sagittarius-dwarf'], ['A star explodes', 'stars', 'star-supernova'], ['The Crab, a star’s debris', 'nebulae', 'crab-nebula']],
    sources: [OVERVIEW, COSMIC_ORIGINS, ...cite('gaia', 'stars')],
  },
  {
    id: 'solar-nebula', title: 'A cloud becomes the Sun', when: 'About 4.57 billion years ago', span: [ago(4.57e9), ago(4.56e9)], fuzzy: null,
    alt: 'A ragged cloud shrinks, spins into a flattened shape, and becomes a glowing young Sun inside a wide dusty disk.',
    caption: 'Three steps in the same story. Dust, disk and Sun are not drawn to scale.',
    little: 'A cloud of gas and dust fell in on itself. The middle became our Sun. The rest spun around it in a flat disk.',
    junior: 'Gravity pulled part of a giant cloud together. As it shrank it spun faster, like a skater pulling in their arms, and it flattened into a disk. Nearly all of the material ended up in the Sun. The small share left over made every planet, moon, asteroid and comet.',
    teen: 'The oldest solids we can date, tiny pale grains inside meteorites, are about 4.57 billion years old. Scientists use them to start the Solar System’s clock. What set off the collapse is uncertain. It may have been a shock wave from an exploding star, or simply the cloud’s own gravity. Telescopes see similar disks around young stars today, for example in Orion.',
    science: 'Calcium–aluminium-rich inclusions have lead–lead ages close to 4,567 million years. The date marks when those grains solidified. It is not the instant when steady hydrogen fusion took over in the Sun’s core, which came tens of millions of years later. Traces of short-lived isotopes such as aluminium-26 show that freshly made material from other stars was present early on. Whether a single supernova delivered it is debated. Today the Sun holds about 99.8% of the Solar System’s mass.',
    observed: 'Ages of meteorite grains measured in laboratories, and disks around other young stars imaged by telescopes.',
    inferred: 'That our own Sun formed in the same way, and how the cloud collapsed. Nobody can see the cloud that made us.',
    evidence: { level: 'strong', text: 'Meteorite ages and disks around other young stars support it. What set off the collapse is uncertain.' },
    related: [['Birth of the Solar System: the evidence', 'more', 'solar-system-birth'], ['Orion, a star nursery today', 'nebulae', 'orion-nebula'], ['A star is born', 'stars', 'star-birth']],
    sources: [SOLAR_SYSTEM, COSMIC_ORIGINS],
  },
  {
    id: 'planets', title: 'Dust becomes worlds', when: 'Mostly between about 4.57 and 4.45 billion years ago', span: [ago(4.57e9), ago(4.45e9)], fuzzy: 'end',
    alt: 'A young Sun with a small layered rocky world nearby. Past a dashed snow line are icy grains, a striped giant and a ringed giant.',
    caption: 'Rock and metal near the Sun, ice farther out. The cutaway shows metal sinking to a core. Nothing is to scale.',
    little: 'Dust stuck to dust. Small rocks became big rocks, and big rocks became planets. One of them was Earth!',
    junior: 'Near the hot young Sun only rock and metal stayed solid, so small rocky planets formed there. Farther out it was cold enough for ice. With more solid material, giant planets could grow and hold on to thick gas. Inside Earth, heavy metal sank and made a core. A huge crash probably made the Moon.',
    teen: 'Planets did not all form in the same way or at the same time. Jupiter had to grow within a few million years, before the gas disk vanished. Earth took tens of millions of years, built by collisions between smaller worlds. Impacts and radioactive decay heated them until metal sank and lighter rock rose, a sorting called differentiation. The leading idea is that the Moon formed from debris after a late giant impact.',
    science: 'Isotopes in meteorites fall into two groups. Many researchers read them as two regions of the disk that were kept apart early, possibly by the growing Jupiter. Hafnium–tungsten dating constrains when metal separated from rock, but the answer depends on how thoroughly each impact mixed the two. The snow line, where water ice could survive, moved as the disk cooled. How dust grew past the size of pebbles, and how far the giant planets moved, are active research questions.',
    observed: 'What planets, moons and meteorites are made of, the ages of rocks, and gaps in the disks around other young stars.',
    inferred: 'The order of the collisions, how far the planets moved, and the giant impact that probably made the Moon.',
    evidence: { level: 'leading', text: 'Growth from a disk is well supported. How each planet grew, and how the Moon formed, are still debated.' },
    related: [['Earth History: Earth is born', 'earth-history', 'formation'], ['Compare Moon formation theories', 'science', 'moon-formation'], ['Read the inside of a planet', 'science', 'planet-interiors'], ['Meet other planet systems', 'systems', '']],
    sources: [SOLAR_SYSTEM, ...cite('moon', 'solarSystem')],
  },
];

export const getChapter = (id) => ORIGINS_CHAPTERS.find((chapter) => chapter.id === id) ?? null;

/** Articles that already existed point back to the chapter that puts them in order. */
export const CHAPTER_FOR = Object.freeze({
  'big-bang': 'expansion', 'cosmic-web': 'first-galaxies', 'first-stars': 'first-stars', 'jades-gs-z14-0': 'first-galaxies',
  'solar-system-birth': 'solar-nebula', 'orion-nebula': 'solar-nebula', 'milky-way': 'milky-way',
});

/** Entries for the on-device place finder. */
export const ORIGINS_SEARCH = [
  { id: '', name: 'Cosmic Origins', aliases: ['Big Bang', 'early universe', 'origin of the universe', 'cosmic timeline', 'cosmic calendar'] },
  ...ORIGINS_CHAPTERS.map(({ id, title }) => ({ id, name: title, aliases: ({
    expansion: ['expanding universe', 'no centre', 'no center'], inflation: ['cosmic inflation'], 'first-nuclei': ['nucleosynthesis', 'helium', 'hydrogen'],
    'first-light': ['cosmic microwave background', 'CMB', 'recombination'], 'first-stars': ['cosmic dawn', 'population III'], 'first-galaxies': ['galaxy formation'],
    reionization: ['reionisation', 'epoch of reionization'], 'milky-way': ['chemical elements', 'galaxy formation'], 'solar-nebula': ['solar system formation', 'solar nebula'], planets: ['planet formation', 'accretion', 'differentiation'],
  })[id] })),
].map((entry) => ({ ...entry, kind: entry.id ? 'Cosmic Origins chapter' : 'Journey in 10 chapters', region: 'learn', category: 'origins', groupName: 'Cosmic Origins' }));

// Optional external sources, loaded only when the reader explicitly follows a link.
export const NEW_ORIGINS_EVIDENCE = {
  hebe: { title: 'NASA Webb: Evidence for early stars', url: 'https://science.nasa.gov/missions/webb/evidence-stacks-up-nasas-webb-details-some-of-first-stars-to-form/' },
  spectrum: { title: 'NASA: Labelled spectrum of Hebe', url: 'https://science.nasa.gov/asset/webb/identifying-massive-pristine-stars-in-hebe-nirspec-ifu-spectrum/' },
  paper: { title: 'Observational paper (MNRAS)', url: 'https://academic.oup.com/mnras/advance-article/doi/10.1093/mnras/stag2336/9186094' },
  orion: { title: 'Hear Orion at NASA Chandra · 36 sec', url: 'https://chandra.si.edu/photo/2026/sonify12/animations.html' }
};
