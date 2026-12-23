// Four more nebulae and ten unusual planet systems. They are reading pages, not
// 3D destinations, and use the same fields as explorer-catalog.js.
//
// In `system`, periods are in Earth days and widths in Earths. `radius` is left
// out when nobody has measured it, and the drawings then say so.

import { cite } from './encyclopedia/sources.js';

const nasa = (title, path) => ({ title: `NASA: ${title}`, url: `https://science.nasa.gov${path}` });
const paper = (title, doi) => ({ title, url: `https://doi.org/${doi}` });

const DECODING = nasa('Decoding nebulae', '/universe/stories/quick-reads/decoding-nebulae/');
const SUPER_EARTHS = nasa('Super-Earth exoplanets', '/exoplanets/super-earth/');
const [EXOPLANETS] = cite('exoplanets');

export const EXOTIC_SOURCES = Object.freeze({ decoding: DECODING, superEarths: SUPER_EARTHS, exoplanets: EXOPLANETS });

const entry = (shared, { text, wow, ...fields }) => ({ region: 'deep', atlasOnly: true, ...shared, ...fields, little: { text, wow } });
const nebula = (fields) => entry({ group: 'nebula', shape: 'cloud', groupName: 'Nebulae' }, fields);
const system = (fields) => entry({
  group: 'exoplanet', shape: 'star', section: 'systems', groupName: 'Planet systems',
  visualNote: 'The diagrams are schematic. No telescope has shown the surface of any of these planets.',
}, fields);

export const nebulaEntries = [
  nebula({
    id: 'helix-nebula', name: 'Helix Nebula', aliases: ['NGC 7293', 'Caldwell 63', 'C63'], kind: 'Planetary nebula, Caldwell 63',
    swatch: ['#dffcff', '#e8604a', '#1f6f80'],
    alt: 'Two overlapping glowing rings, blue-green inside and red outside, with small comet-shaped knots pointing away from a tiny white star.',
    text: 'An old star puffed off its outer layers. They glow like a giant eye in space.',
    wow: 'Thousands of little gas blobs point away from the middle, like petals on a flower.',
    junior: 'The Helix is one of the closest planetary nebulae, about 650 light-years away. It has nothing to do with planets. A star somewhat like the Sun ran low on fuel and shed its outer gas. The tiny hot core that is left makes the gas glow.',
    teen: 'It looks like a ring because we see it almost face-on. Measurements of the gas suggest a more complicated shape, with two disks nearly at right angles to each other. Hubble showed thousands of “cometary knots”, dense blobs whose tails stream away from the central star. How the knots formed, and how long they will last, is uncertain.',
    history: 'Karl Ludwig Harding discovered it in the early 1820s. Hubble’s pictures of its knots, released in 1996, turned a faint smudge into a laboratory for studying how Sun-like stars end.',
    evidence: 'The glow splits into separate bright lines from oxygen, hydrogen and nitrogen, which marks it as thin, hot gas rather than starlight. Doppler shifts of those lines reveal the depth that a flat picture hides.',
    facts: [['Type', 'Planetary nebula'], ['Distance', 'About 650 light-years'], ['Constellation', 'Aquarius'], ['Center', 'A hot stellar core, becoming a white dwarf'], ['Signature', 'Comet-shaped knots of gas'], ['Catalogue', 'NGC 7293 · Caldwell 63']],
    sources: [nasa('Hubble’s Caldwell 63, the Helix Nebula', '/mission/hubble/science/explore-the-night-sky/hubble-caldwell-catalog/caldwell-63/'), DECODING],
  }),
  nebula({
    id: 'cats-eye-nebula', name: 'Cat’s Eye Nebula', aliases: ['NGC 6543', 'Cats Eye'], kind: 'Planetary nebula with nested shells',
    swatch: ['#e8fff6', '#58c8c0', '#c0504a'],
    alt: 'Bright crossed loops of teal and red gas around a white star, inside many thin, evenly spaced rings.',
    text: 'A dying star made shells inside shells. Together they look like a cat’s bright eye.',
    wow: 'The faint rings around it are like a diary of gas puffs from an old star.',
    junior: 'Long before the bright middle formed, the star puffed out gas again and again. Hubble showed at least 11 faint rings. They may have been thrown off about 1,500 years apart. The star itself is much hotter than the Sun.',
    teen: 'The rings are really round shells seen from outside, each holding the gas and dust of one burst of mass loss. Inside them lie knots, jets and curved arcs. Several ideas could explain the pattern: magnetic cycles, an orbiting companion or pulses of the star itself. X-ray observations found much hotter gas in the middle, heated where a fast wind strikes slower material.',
    history: 'William Herschel found it in 1786. In 1864 William Huggins split its light into a few bright lines, the first evidence that nebulae like this one are glowing gas.',
    evidence: 'Hubble measures the spacing of the rings on the sky. Turning that into years needs both a distance and a speed for the gas, so the 1,500-year rhythm is an estimate, not a recorded date.',
    facts: [['Type', 'Planetary nebula'], ['Distance', 'Roughly 3,000 light-years; estimates vary'], ['Constellation', 'Draco'], ['Signature', 'At least 11 faint outer shells'], ['Center', 'A very hot, dying star'], ['Catalogue', 'NGC 6543']],
    sources: [nasa('Hubble’s Cat’s Eye Nebula', '/asset/hubble/cats-eye-nebula/'), DECODING],
  }),
  nebula({
    id: 'tarantula-nebula', name: 'Tarantula Nebula', aliases: ['30 Doradus', 'NGC 2070', 'R136', '30 Dor'], kind: 'Giant star nursery in another galaxy',
    swatch: ['#ffe9dc', '#ff7a6a', '#4a3a78'],
    alt: 'A web of glowing red and orange threads around a dark hollow, with a tight cluster of blue-white stars in the middle.',
    text: 'This huge cloud makes lots of new stars. It sits in a small galaxy next to ours.',
    wow: 'Its glowing threads look like spider legs, so people named it after a tarantula.',
    junior: 'The Tarantula is in the Large Magellanic Cloud, more than 160,000 light-years away. It is far bigger and busier than the Orion Nebula. A packed cluster called R136 sits near the middle, full of hot young stars. Their light and winds carve the gas into bubbles and threads.',
    teen: 'Also called 30 Doradus, it is the brightest star-forming region in our nearby group of galaxies. R136 contains some of the most massive stars known, though estimates of their masses changed as sharper telescopes separated close neighbours. The region has fewer heavy elements than the Sun’s surroundings. That makes it a useful stand-in for conditions in younger galaxies.',
    history: 'Nicolas-Louis de Lacaille recorded it as a nebula in 1751. The name 30 Doradus is left over from older lists that counted it as a star.',
    evidence: 'Its distance comes from the galaxy that holds it, measured with pulsing stars and eclipsing pairs. Newer images show separate stars where older ones saw a single object, so claims about “the heaviest star” must allow for crowding.',
    facts: [['Type', 'Star-forming region'], ['Home galaxy', 'Large Magellanic Cloud'], ['Distance', 'About 160,000 to 170,000 light-years'], ['Constellation', 'Dorado'], ['Central cluster', 'R136'], ['Catalogue', '30 Doradus · NGC 2070']],
    sources: [nasa('Hubble’s new view of the Tarantula Nebula', '/missions/hubble/hubbles-new-view-of-the-tarantula-nebula/'), DECODING],
  }),
  nebula({
    id: 'lagoon-nebula', name: 'Lagoon Nebula', aliases: ['M8', 'Messier 8', 'NGC 6523', 'Hourglass'], kind: 'Star nursery, Messier 8',
    swatch: ['#ffe3ee', '#e86a98', '#5a2a58'],
    alt: 'A pink glowing cloud split by a dark, winding lane of dust, with a cluster of young blue stars on one side.',
    text: 'New stars are being born in this pink cloud. A dark stripe of dust looks like a lagoon.',
    wow: 'From a very dark place you can spot it as a faint smudge without a telescope.',
    junior: 'The Lagoon is a star nursery in Sagittarius. Light from hot young stars makes its hydrogen gas glow pink in many photographs. Winds from those stars push the gas into ridges and twisted ropes. A dark band of dust crosses in front of the glow.',
    teen: 'A hot star named Herschel 36 lights the brightest part, called the Hourglass. Nearby, the young cluster NGC 6530 has already cleared away much of its gas. Small dark blobs known as Bok globules may be collapsing to form stars. Published distances range from about 4,000 to more than 5,000 light-years.',
    history: 'Giovanni Battista Hodierna noted it before 1654. Charles Messier made it number 8 on his list in 1764.',
    evidence: 'Filters that pick out hydrogen, oxygen and nitrogen show where starlight has stripped electrons from atoms. Pictures often assign their own colours to those filters, so different images of the Lagoon look red, blue or gold.',
    facts: [['Type', 'Star-forming region'], ['Distance', 'Roughly 4,000 to 5,000 light-years; estimates vary'], ['Constellation', 'Sagittarius'], ['Bright heart', 'The Hourglass, lit by Herschel 36'], ['Young cluster', 'NGC 6530'], ['Catalogue', 'Messier 8 · NGC 6523']],
    sources: [nasa('Hubble’s Messier 8, the Lagoon Nebula', '/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-8/'), DECODING],
  }),
];

const ORANGE = '#ffb878';
const RED = '#ff7a52';
const YELLOW = '#ffe39a';
const BLUE_WHITE = '#c4d8ff';

export const systemEntries = [
  system({
    id: 'kepler-16', name: 'Kepler-16', aliases: ['Kepler-16 b', 'Kepler-16b', 'circumbinary', 'two suns', 'binary star', 'Tatooine'], kind: 'A planet with two suns',
    swatch: ['#ffe2b8', '#ff9a5a', '#7a2f24'], themes: ['odd-star', 'giant'],
    text: 'This planet goes around two stars at once. From there you could see two sunsets!',
    wow: 'The two suns circle each other about every 41 days.',
    junior: 'Kepler-16 b is nearly as wide as Saturn. It takes about 229 days to go around both of its stars together. A planet like this is called circumbinary. It is cold and probably has a thick layer of gas, so there is no beach for watching the sunset.',
    teen: 'The stars are an orange dwarf and a much smaller red dwarf, both lighter than the Sun. They eclipse each other, and the planet has crossed both of them as seen from Earth. The timing of those crossings shifts as the stars move, which proves that the planet goes around the pair. Its orbit lies not far outside the zone where the pull of two stars would make orbits unstable.',
    history: 'A team led by Laurance Doyle announced it in 2011 from Kepler telescope data. It was the first planet seen crossing two stars that it orbits.',
    evidence: 'Eclipses of the stars, transits of the planet and small changes in their timing give sizes and masses for all three bodies. Nobody has seen the view from its clouds; “two sunsets” is worked out from the geometry.',
    facts: [['Stars', 'Two: an orange dwarf and a red dwarf'], ['Planet’s year', 'About 229 Earth days'], ['Stars circle each other', 'About every 41 days'], ['Planet’s width', 'About 0.75 Jupiters'], ['Distance', 'About 245 light-years'], ['Found by', 'Transits, announced in 2011']],
    sources: [nasa('Kepler-16 b, almost a real-life Tatooine', '/exoplanets/other-stars-other-worlds/kepler-16-b-almost-a-real-life-tatooine/'), paper('Doyle et al. (2011): Kepler-16, a transiting circumbinary planet', '10.1126/science.1210923')],
    system: { span: 460, starPeriod: 41.08, stars: [{ name: 'A', color: ORANGE, r: 26, reach: 14 }, { name: 'B', color: RED, r: 12, reach: 48 }], planets: [{ name: 'b', period: 228.8, radius: 8.45, color: '#d8b48a' }] },
  }),
  system({
    id: '55-cancri', name: '55 Cancri', aliases: ['55 Cancri e', '55 Cnc', 'Janssen', 'Copernicus', 'super-Earth', 'lava world'], kind: 'Five planets, one a scorched super-Earth',
    swatch: ['#fff0c8', '#ff9a4a', '#6a1f14'], themes: ['super-earth', 'giant'],
    text: 'One planet here is so close to its star that its year lasts 18 hours. It is extremely hot!',
    wow: 'A year on planet e is shorter than one day on Earth.',
    junior: '55 Cancri e is called a super-Earth because it is nearly twice as wide as Earth and about eight times as heavy. The name is only about size. It is far too hot for life as we know it. Rock on its day side may be melted, but no telescope has seen a sea of lava. Four bigger planets circle farther out.',
    teen: 'Planet e is dense enough to be mostly rock, though several mixtures fit its size and mass. A carbon-rich “diamond planet” was one early model and is now doubted. In 2024 a team using Webb reported heat measurements that fit an atmosphere rich in carbon monoxide or carbon dioxide, perhaps fed by a magma ocean. Repeat observations vary, so this is still being tested.',
    history: 'Planets were found here one by one between 1996 and 2007. Planet e was reported in 2004, and a 2010 study corrected its year from 2.8 days to under 18 hours.',
    evidence: 'Transits give the width of planet e, and the star’s wobble gives its mass. Its heat is measured from the light that disappears when it passes behind the star. A molten surface is a model that fits that heat, not something seen in a picture.',
    facts: [['Known planets', 'Five'], ['Year of planet e', 'About 17.7 hours'], ['Width of planet e', 'About 1.9 Earths'], ['Mass of planet e', 'About 8 Earths'], ['Distance', 'About 41 light-years'], ['Star', 'A little cooler than the Sun, with a faint red dwarf companion']],
    sources: [nasa('55 Cancri e', '/exoplanet-catalog/55-cancri-e/'), SUPER_EARTHS, paper('Hu et al. (2024): a possible atmosphere on 55 Cancri e', '10.1038/s41586-024-07432-x')],
    system: { span: 30, stars: [{ name: 'A', color: YELLOW, r: 34 }], planets: [{ name: 'e', period: 0.7365, radius: 1.88, color: '#ff8a4a' }, { name: 'b', period: 14.65, color: '#e0c08a' }, { name: 'c', period: 44.4, color: '#c9a878' }, { name: 'f', period: 260, color: '#a8c0d8' }, { name: 'd', period: 5200, color: '#d8b48a' }] },
  }),
  system({
    id: 'toi-270', name: 'TOI-270', aliases: ['TOI-270 b', 'TOI-270 c', 'TOI-270 d', 'L 231-32', 'super-Earth', 'sub-Neptune'], kind: 'Three planets on both sides of a size gap',
    swatch: ['#ffd8b0', '#f0683a', '#5a1a24'], themes: ['super-earth', 'rhythm'],
    text: 'Three planets circle a small, calm red star. One is near Earth’s size and two are bigger.',
    wow: 'The Solar System has nothing quite like its two bigger planets.',
    junior: 'Planet b is a little wider than Earth. Planets c and d are more than twice as wide, so they are probably not just bigger Earths. They may have thick layers of gas, or a lot of water. All three share one star, which makes it fairer to compare them.',
    teen: 'Planets between about 1.5 and 2 times Earth’s width turn out to be surprisingly rare. TOI-270 has one world below that gap and two above it. Their years are close to simple ratios: about 5 to 3, then 2 to 1. Webb found methane and carbon dioxide around planet d. Scientists still disagree about what lies underneath.',
    history: 'NASA’s TESS telescope found the system, and a team led by Maximilian Günther described it in 2019. TOI stands for TESS Object of Interest.',
    evidence: 'Transit depths give widths, while timing shifts and the star’s wobble give masses. Density alone cannot separate a water-rich world from a rocky one with a light blanket of gas, so more than one recipe fits the same numbers.',
    facts: [['Known planets', 'Three'], ['Star', 'Red dwarf'], ['Widths', 'About 1.2, 2.4 and 2.1 Earths'], ['Years', '3.4, 5.7 and 11.4 Earth days'], ['Distance', 'About 73 light-years'], ['Found by', 'Transits, with TESS']],
    sources: [SUPER_EARTHS, paper('Günther et al. (2019): a super-Earth and two sub-Neptunes', '10.1038/s41550-019-0845-5')],
    system: { span: 34, stars: [{ name: 'A', color: RED, r: 24 }], planets: [{ name: 'b', period: 3.3602, radius: 1.21, color: '#d89a6a' }, { name: 'c', period: 5.6606, radius: 2.36, color: '#8fb8e0' }, { name: 'd', period: 11.3796, radius: 2.13, color: '#7fd0d8' }] },
  }),
  system({
    id: 'proxima-system', name: 'Proxima’s planets', aliases: ['Proxima Centauri system', 'Proxima d', 'Proxima c', 'nearest exoplanets', 'habitable zone'], kind: 'The nearest known planet system',
    swatch: ['#ffd0a8', '#f0562f', '#7a1710'], themes: ['habitable-zone'],
    text: 'The closest star after our Sun has planets. We know because they make the star wobble.',
    wow: 'Light from this planet family needs more than four years to reach us.',
    junior: 'Proxima b is at least about as heavy as Earth and has an 11-day year. A lighter planet, Proxima d, goes around in about 5 days. Nobody has measured how wide either one is. Planet b is in the habitable zone, where liquid water might be possible. That is not a sign of life.',
    teen: 'Both planets were found from the star’s wobble, so we know only their minimum masses. A third planet, c, has been claimed on a much longer orbit, but later work disputes it. Proxima is an active star, and its flares may strip the air from nearby planets. The habitable zone is only a range of distances. Real conditions would depend on an atmosphere, and none has been detected.',
    history: 'Proxima b was announced in 2016. A team led by João Faria reported the lighter planet d in 2022, using the ESPRESSO instrument in Chile.',
    evidence: 'Repeating Doppler shifts reveal orbital periods and minimum masses. Starspots can imitate such signals, so astronomers compare several clues in the spectrum, and more than one instrument, before they trust a planet as light as d.',
    facts: [['Distance', '4.24 light-years'], ['Best-established planet', 'Proxima b'], ['Year of planet b', '11.2 Earth days'], ['Year of planet d', 'About 5.1 Earth days'], ['Planet widths', 'Not measured'], ['Atmospheres', 'None detected so far']],
    sources: [nasa('Proxima Centauri b', '/exoplanet-catalog/proxima-centauri-b/'), paper('Anglada-Escudé et al. (2016): Proxima b', '10.1038/nature19106'), paper('Faria et al. (2022): a candidate short-period planet, Proxima d', '10.1051/0004-6361/202142337')],
    system: { span: 34, stars: [{ name: 'A', color: RED, r: 22 }], planets: [{ name: 'd', period: 5.122, color: '#c98a72' }, { name: 'b', period: 11.186, color: '#d89a7a' }] },
  }),
  system({
    id: 'hd-110067', name: 'HD 110067', aliases: ['TOI-1835', 'orbital resonance', 'resonance chain', 'sub-Neptune'], kind: 'Six planets in a steady rhythm',
    swatch: ['#ffe6bd', '#f0a05a', '#5a3a6a'], themes: ['rhythm'],
    text: 'Six planets go around this star in a steady rhythm, like the beat of a song.',
    wow: 'The inner planet goes around six times while the outer one goes around once.',
    junior: 'Each time planet b finishes three laps, the next planet finishes two. The pattern carries on from planet to planet, and the last pairs keep a four-to-three beat. This is called an orbital resonance. All six are wider than Earth and smaller than Neptune. No planet that orbits our Sun is that size.',
    teen: 'The chain runs 3:2, 3:2, 3:2, 4:3, 4:3. Planets can settle into patterns like this while they are still inside a gas disk, but later nudges usually break them. An unbroken chain suggests that this system has been left undisturbed for billions of years. The pattern also helped astronomers to work out where the outer planets should be.',
    history: 'TESS saw the first hints in 2020 and 2022. ESA’s Cheops telescope helped to solve the puzzle, and Rafael Luque’s team published all six planets in 2023.',
    evidence: 'Transit times give precise orbital periods, so the ratios are measured directly. The calm history is an inference: models show that large disturbances would probably have broken the rhythm.',
    facts: [['Known planets', 'Six'], ['Rhythm', '3:2, 3:2, 3:2, 4:3, 4:3'], ['Widths', 'About 1.9 to 2.9 Earths'], ['Years', 'From 9.1 to 54.8 Earth days'], ['Distance', 'About 100 light-years'], ['Constellation', 'Coma Berenices']],
    sources: [EXOPLANETS, paper('Luque et al. (2023): a resonant sextuplet of sub-Neptunes', '10.1038/s41586-023-06692-3')],
    system: { span: 110, stars: [{ name: 'A', color: ORANGE, r: 32 }], planets: [{ name: 'b', period: 9.1137, radius: 2.2, color: '#ffb48a' }, { name: 'c', period: 13.6737, radius: 2.39, color: '#ffd98a' }, { name: 'd', period: 20.5196, radius: 2.85, color: '#b8e08a' }, { name: 'e', period: 30.7931, radius: 1.94, color: '#7fd8c8' }, { name: 'f', period: 41.0585, radius: 2.6, color: '#8fb8ff' }, { name: 'g', period: 54.7699, radius: 2.61, color: '#c9a6ff' }] },
  }),
  system({
    id: 'kepler-90', name: 'Kepler-90', aliases: ['Kepler-90 i', 'KOI-351', 'eight planets', 'machine learning'], kind: 'Eight known planets, packed in close',
    swatch: ['#fffbe8', '#ffdf8a', '#8a5a2a'], themes: ['super-earth', 'giant'],
    text: 'This star has eight known planets, just like our Sun. They are squeezed in much closer.',
    wow: 'A computer that had practised on thousands of signals helped people to spot planet number eight.',
    junior: 'The small planets are close in and the big ones are farther out, a bit like our own system. But all eight known planets would fit inside a space about as wide as Earth’s orbit. The eighth, Kepler-90 i, was hiding as a very faint dip in the data.',
    teen: 'Kepler watched for tiny dips in starlight as planets crossed. The signal of planet i was weak enough to be passed over at first. In 2017 Christopher Shallue and Andrew Vanderburg used a neural network to sort weak signals, then tested the best ones carefully. More planets could exist farther out, because planets with long years rarely cross. “Eight” counts only the ones we know.',
    history: 'Seven planets had been reported from Kepler data by 2013. The eighth was announced in December 2017 and tied the Solar System’s total.',
    evidence: 'The neural network ranked a candidate; it did not confirm a planet. Confidence came from checking that other explanations, such as a pair of eclipsing stars in the background, were very unlikely.',
    facts: [['Known planets', 'Eight'], ['Shortest year', 'About 7 Earth days'], ['Longest known year', 'About 332 Earth days'], ['Widths', 'From about 1.2 to 11 Earths'], ['Distance', 'More than 2,500 light-years'], ['Constellation', 'Draco']],
    sources: [EXOPLANETS, paper('Shallue & Vanderburg (2018): identifying exoplanets with deep learning', '10.3847/1538-3881/aa9e09')],
    system: { span: 332, stars: [{ name: 'A', color: '#fff3c4', r: 36 }], planets: [{ name: 'b', period: 7.008, radius: 1.31, color: '#d89a6a' }, { name: 'c', period: 8.719, radius: 1.18, color: '#c98a72' }, { name: 'i', period: 14.449, radius: 1.32, color: '#ffb48a' }, { name: 'd', period: 59.737, radius: 2.88, color: '#8fb8e0' }, { name: 'e', period: 91.939, radius: 2.67, color: '#7fd0d8' }, { name: 'f', period: 124.914, radius: 2.89, color: '#a8c0ff' }, { name: 'g', period: 210.607, radius: 8.13, color: '#e0c08a' }, { name: 'h', period: 331.601, radius: 11.3, color: '#d8a878' }] },
  }),
  system({
    id: 'kelt-9', name: 'KELT-9', aliases: ['KELT-9 b', 'HD 195689', 'ultra-hot Jupiter', 'hottest known exoplanet'], kind: 'One of the hottest planets known',
    swatch: ['#ffffff', '#a9c6ff', '#ff6a3a'], themes: ['giant', 'odd-star'],
    text: 'This giant planet is hotter than many small stars. Its own star blazes blue-white.',
    wow: 'Its day side is about 4,300 °C. Iron there is a gas, not a solid.',
    junior: 'KELT-9 b is nearly twice as wide as Jupiter and goes around its star in a day and a half. One side probably always faces the star. There, heat breaks many molecules apart into single atoms. Astronomers have found iron and titanium vapour in its air.',
    teen: 'Its star is around 10,000 K, much hotter than the Sun, and floods the planet with ultraviolet light. Gas is escaping, so the planet may be slowly losing its atmosphere. It is hotter than many red dwarfs only on the outside. No fusion happens in its core; the heat comes from its star.',
    history: 'The KELT survey used two small telescopes, in Arizona and South Africa. Scott Gaudi’s team announced the planet in 2017.',
    evidence: 'Changes in infrared brightness around the orbit give the temperature of the day side. Narrow absorption lines that shift with the planet’s motion identify iron atoms in its air.',
    facts: [['Planet’s year', 'About 1.5 Earth days'], ['Planet’s width', 'About 1.9 Jupiters'], ['Planet’s mass', 'About 2.9 Jupiters'], ['Day side', 'About 4,300 °C'], ['Distance', 'About 670 light-years'], ['Constellation', 'Cygnus']],
    sources: [EXOPLANETS, paper('Gaudi et al. (2017): a giant planet around a very hot star', '10.1038/nature22392'), paper('Hoeijmakers et al. (2018): iron and titanium in its atmosphere', '10.1038/s41586-018-0401-y')],
    system: { span: 6, stars: [{ name: 'A', color: BLUE_WHITE, r: 46 }], planets: [{ name: 'b', period: 1.4811, radius: 21.2, color: '#ff8a5a' }] },
  }),
  system({
    id: 'hd-189733', name: 'HD 189733', aliases: ['HD 189733 b', 'blue planet', 'glass rain', 'hot Jupiter'], kind: 'A blue giant that is nothing like Earth',
    swatch: ['#dff0ff', '#3f7fe0', '#12245a'], themes: ['giant'],
    text: 'This planet is blue, but it has no oceans. It is a hot giant made of gas.',
    wow: 'Astronomers found its blue colour by watching it disappear behind its star.',
    junior: 'Hubble measured the light before the planet went behind its star, and again while it was hidden. Blue light dropped, so the planet must reflect blue. Tiny particles high in its hot air may cause the colour. A blue dot is not always a world with seas.',
    teen: 'Models suggest that some of the haze could be made of silicates, the stuff of glass and sand. That is where stories of sideways “glass rain” come from. Nobody has seen such rain. Measurements do point to winds of thousands of kilometres per hour, and Webb has found hydrogen sulfide in the air.',
    history: 'François Bouchy and colleagues announced the planet in 2005. Tom Evans’s team followed with Hubble’s colour measurement in 2013.',
    evidence: 'The colour is a measurement of reflected light in a few broad bands, not a photograph. What the haze is made of is inferred from how much starlight it blocks at each wavelength.',
    facts: [['Planet’s year', 'About 2.2 Earth days'], ['Planet’s width', 'About 1.1 Jupiters'], ['Color', 'Blue, from reflected light'], ['Solid surface', 'None expected'], ['Distance', 'About 65 light-years'], ['Constellation', 'Vulpecula']],
    sources: [EXOPLANETS, paper('Evans et al. (2013): the deep blue color of HD 189733 b', '10.1088/2041-8205/772/2/L16')],
    system: { span: 9, stars: [{ name: 'A', color: ORANGE, r: 32 }], planets: [{ name: 'b', period: 2.2186, radius: 12.8, color: '#3f7fe0' }] },
  }),
  system({
    id: 'psr-b1257-12', name: 'PSR B1257+12', aliases: ['pulsar planets', 'Lich', 'Poltergeist', 'Phobetor', 'Draugr'], kind: 'Planets around a dead star',
    swatch: ['#ffffff', '#8fb4ff', '#24408c'], themes: ['odd-star', 'super-earth'],
    text: 'These planets go around the tiny core of a star that died.',
    wow: 'In 1992 these became the first planets confirmed outside our Solar System.',
    junior: 'The star is a pulsar. It spins about 160 times every second and sends out beams of radio waves, like a lighthouse. As planets tug on it, the pulses arrive a little early or a little late. That is how three planets gave themselves away.',
    teen: 'Planets this close would not be expected to survive the explosion that made the pulsar. They probably formed afterwards, from a disk of leftover material. Two are about four times as heavy as Earth. The third has less than twice the mass of our Moon, which makes it one of the lightest planets known anywhere.',
    history: 'Aleksander Wolszczan and Dale Frail announced the first two in January 1992, using the Arecibo radio telescope. A third, much lighter one followed in 1994.',
    evidence: 'Pulse arrival times track the pulsar’s motion with extraordinary precision. The two heavier planets also tug on each other, and that small extra effect showed that they are real.',
    facts: [['Star', 'A pulsar, spinning about 160 times a second'], ['Known planets', 'Three'], ['Years', 'About 25, 67 and 98 Earth days'], ['Planet widths', 'Not measured'], ['Distance', 'Roughly 2,300 light-years'], ['Found by', 'Pulsar timing']],
    sources: [EXOPLANETS, paper('Wolszczan & Frail (1992): a planetary system around a pulsar', '10.1038/355145a0')],
    system: { span: 200, stars: [{ name: 'A', color: '#dfe9ff', r: 9, beams: true }], planets: [{ name: 'b', period: 25.262, color: '#a8a8b8' }, { name: 'c', period: 66.5419, color: '#c98a72' }, { name: 'd', period: 98.2114, color: '#b89a7a' }] },
  }),
  system({
    id: 'k2-18', name: 'K2-18', aliases: ['K2-18 b', 'K2-18b', 'sub-Neptune', 'habitable zone', 'dimethyl sulfide', 'hycean'], kind: 'A sub-Neptune in the habitable zone',
    swatch: ['#e8f4ff', '#6aa8d8', '#7a2430'], themes: ['habitable-zone'],
    text: 'Scientists found gases around this planet. They have not found life.',
    wow: 'Webb picked out methane and carbon dioxide in air 124 light-years away.',
    junior: 'K2-18 b is more than twice as wide as Earth and over eight times as heavy. It gets about as much light as we do. That puts it in its star’s habitable zone, but the zone is only about distance. We do not know whether the planet has a surface or an ocean.',
    teen: 'Some scientists think it could have an ocean under a hydrogen-rich sky. Others prefer a deep layer of gas or a magma ocean. Reports of dimethyl sulfide, a gas that ocean life makes on Earth, drew headlines in 2023 and 2025. Independent analyses found the signal weak or absent, and the gas can also form without life.',
    history: 'Kepler’s K2 mission found the planet in 2015. A team led by Nikku Madhusudhan published Webb’s first spectrum of it in 2023.',
    evidence: 'Starlight filtered through the planet’s air shows features of methane and carbon dioxide. A claim of life would need a clear signal, repeat observations and a way to rule out chemistry without life. None of those steps is complete.',
    facts: [['Planet’s year', 'About 33 Earth days'], ['Planet’s width', 'About 2.6 Earths'], ['Planet’s mass', 'About 8.6 Earths'], ['Signs of life', 'None confirmed'], ['Distance', 'About 124 light-years'], ['Constellation', 'Leo']],
    sources: [EXOPLANETS, paper('Madhusudhan et al. (2023): carbon-bearing molecules on K2-18 b', '10.3847/2041-8213/acf577')],
    system: { span: 66, stars: [{ name: 'A', color: RED, r: 26 }], planets: [{ name: 'b', period: 32.94, radius: 2.61, color: '#6aa8d8' }] },
  }),
];

export const exoticEntries = [...nebulaEntries, ...systemEntries];

/** Ways to browse the systems. `all` is added by the page itself. */
export const SYSTEM_THEMES = Object.freeze([
  { id: 'super-earth', name: 'Super-Earths' },
  { id: 'giant', name: 'Giants' },
  { id: 'odd-star', name: 'Unusual stars' },
  { id: 'rhythm', name: 'In rhythm' },
  { id: 'habitable-zone', name: 'Habitable zone' },
]);

/** Planets and stars that were in the atlas already, linked rather than repeated. */
export const KNOWN_WORLDS = Object.freeze([
  ['more', 'proxima-b'], ['stars', 'trappist-1'], ['more', 'trappist-1e'], ['more', 'wasp-96b'], ['more', '51-pegasi-b'], ['stars', 'alpha-centauri'],
]);

export const SYSTEM_NOTES = Object.freeze([
  { id: 'super-earth', title: 'Super-Earth means size', text: 'It is a planet heavier than Earth but lighter than Neptune. The name does not mean that it is rocky, has air or is anything like home.' },
  { id: 'habitable-zone', title: 'Habitable zone means distance', text: 'It is the range of distances where liquid water could exist, if a planet had the right air. Being inside it is not evidence of life.' },
  { id: 'drawings', title: 'The pictures are drawings', text: 'Almost all of these planets are known from tiny changes in starlight. Nobody has seen their surfaces.' },
]);

/** The opening words of the two guide pages. */
export const NEBULAE_INTRO = Object.freeze({
  title: 'Nebulae',
  little: 'Nebulae are clouds in space. Some make new stars. Others are left behind when stars die.',
  more: 'A nebula is a cloud of gas and dust. The word covers very different things: some clouds are making stars, and others are what is left of them. Here is how astronomers tell them apart.',
});
export const SYSTEMS_INTRO = Object.freeze({
  title: 'Unusual planet systems',
  little: 'Other stars have planets too. Some of them are very strange! Tap one to watch its planets move.',
  more: 'Ten families of planets that do not look like ours. Each page has a moving diagram of its orbits and, where widths have been measured, a true-scale line-up beside Earth.',
});

/** The kinds of nebula, each with the clue that tells it apart. */
export const NEBULA_TYPES = Object.freeze([
  { id: 'nursery', name: 'Star nurseries', what: 'Huge clouds where gravity is pulling gas and dust together into new stars.', clue: 'Hot young stars strip electrons from hydrogen, which then glows at exact wavelengths. Infrared light shows baby stars hidden in the dust.', members: ['orion-nebula', 'lagoon-nebula', 'eagle-nebula', 'carina-nebula', 'tarantula-nebula'] },
  { id: 'dark', name: 'Dark clouds', what: 'Cold dust thick enough to hide whatever lies behind it.', clue: 'We see a shape because it blocks brighter light. Infrared and radio telescopes can look inside.', members: ['horsehead-nebula'] },
  { id: 'planetary', name: 'Planetary nebulae', what: 'Gas shed by dying stars somewhat like the Sun. They have nothing to do with planets.', clue: 'A very hot, tiny core sits in the middle. Doppler shifts show the shell spreading outward.', members: ['ring-nebula', 'helix-nebula', 'cats-eye-nebula'] },
  { id: 'remnant', name: 'Supernova remnants', what: 'The wreckage of a star that exploded.', clue: 'The gas is moving very fast and is rich in elements made by the star. Some also give off X-rays and radio waves.', members: ['crab-nebula'] },
]);
