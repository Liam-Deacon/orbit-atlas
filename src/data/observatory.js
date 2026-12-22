// Additional destinations whose 3D views are artist models, not direct observations.
const source = (title, path) => ({title, url: 'https://science.nasa.gov' + path});
export const observatoryEntries = [
  {
    id: 'whirlpool', name: 'Whirlpool Galaxy', region: 'deep', group: 'galaxy', kind: 'Spiral galaxy and companion', shape: 'galaxy',
    swatch: ['#fff1cb','#b5b9ff','#5355aa'],
    little: {text: 'This galaxy looks like a pinwheel. A smaller galaxy is passing close by.', wow: 'The pink specks in Hubble’s picture show places where new stars are forming.'},
    junior: 'The larger galaxy has two sweeping arms. Gravity from its companion can squeeze gas in those arms, making clouds dense enough to form stars. We see the Whirlpool almost face-on, so its shape is especially easy to spot.',
    teen: 'M51 pairs a spiral, NGC 5194, with the smaller NGC 5195. Their past mutual encounters help explain the unusually prominent arms, the companion’s distorted appearance and the concentration of glowing hydrogen around young stars. Simulations can explain many of these clues, but there is not a unique reconstruction of the pair’s past orbits.',
    history: 'Charles Messier catalogued the galaxy in 1773. In 1845, William Parsons drew its spiral with a large telescope in Ireland, long before astronomers established that the spiral lay outside the Milky Way.',
    facts: [['Shape', 'Spiral with two prominent arms'], ['Companion', 'NGC 5195'], ['Light travel', 'Tens of millions of years'], ['Sky neighbourhood', 'Canes Venatici'], ['Catalogue name', 'Messier 51']],
    sources: [source('NASA: The Whirlpool Galaxy','/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-51/')],
    visualNote: 'An illustrative 3D model; the telescope picture shows the actual pair.',
  },
  {
    id: 'polaris', name: 'Polaris', region: 'deep', group: 'star', kind: 'Pulsing star in a triple system', shape: 'star',
    swatch: ['#fffce0','#ffcd8b','#a66546'],
    little: {text: 'Polaris is the North Star. In the Northern Hemisphere it helps you find north at night.', wow: 'It is not the brightest star, and other stars slowly seem to turn around it.'},
    junior: 'Earth spins like a top. The north end of its imaginary spin axis points almost towards Polaris, so Polaris hardly seems to move through the night. It is a triple star system, not a single star.',
    teen: 'Polaris Aa is a Cepheid, an evolved star that pulses and changes brightness. Its close companion Ab can be picked out with high-resolution imaging; the wider Polaris B is easier to separate. Earth’s axis slowly precesses, so Polaris will not stay the pole star indefinitely.',
    history: 'Travellers have used it to navigate for centuries. In observations released in 2006, Hubble resolved the tight companion next to Polaris for the first time.',
    facts: [['Nickname', 'North Star'], ['System', 'Three stars'], ['Constellation', 'Ursa Minor'], ['Brightest member', 'Cepheid variable'], ['Why it seems still', 'Near Earth’s north celestial pole']],
    sources: [source('NASA: How to find the North Star','/solar-system/what-is-the-north-star-and-how-do-you-find-it/'), source('NASA: Polaris and its companions','/missions/hubble/theres-more-to-the-north-star-than-meets-the-eye/')],
    visualNote: 'An illustration of the brightest member, not a map of all three stars. Its pulsations are not animated.',
  },
  {
    id: 'vega', name: 'Vega', region: 'deep', group: 'star', kind: 'Young, rapidly spinning star', shape: 'star',
    swatch: ['#ffffff','#c7dbff','#517ce9'],
    little: {text: 'Vega is a bright, bluish-white star. A broad ring of dust goes around it.', wow: 'The dust is left behind from collisions between small rocky or icy objects.'},
    junior: 'Vega is only about 25 light-years away. We see this rapidly spinning star nearly pole-on, as though we were looking down at a spinning top. It is one corner of the Summer Triangle, a pattern made by three stars.',
    teen: 'Vega is an A-type main-sequence star. Fast rotation makes its equator bulge. Its poles are hotter and brighter than its equator. The smooth debris disk mapped by Hubble and Webb differs from the strongly structured disk around Fomalhaut. That is a clue about planets and dust dynamics, not proof that Vega has no planets.',
    history: 'Infrared observations in the 1980s revealed more heat than Vega itself could account for, pointing to orbiting dust. Hubble and Webb later traced different sizes of grains around the same star.',
    facts: [['Distance', 'About 25 light-years'], ['Constellation', 'Lyra'], ['Spectral type', 'A-type main sequence'], ['View from Earth', 'Nearly pole-on'], ['Nearby material', 'Debris dust']],
    sources: [source('NASA: Webb and Hubble look at Vega’s dust','/missions/webb/nasas-hubble-webb-probe-surprisingly-smooth-disk-around-vega/')],
    visualNote: 'The model is spherical for simplicity and viewed almost pole-on. It does not show the surrounding dust.',
  },
];
