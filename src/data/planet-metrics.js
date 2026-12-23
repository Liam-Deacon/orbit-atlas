// Eight planets, one comparable number at a time. Values are the ones printed in
// NASA's Planetary Fact Sheet (metric), so its rounding and definitions apply.
// tests/planet-metrics.test.js checks them against each other with physics.

import { GIANTS, PLANET_IDS, ROCKY, leanFromUpright, sizeOf } from '../lib/planet-stats.js';
import { SOURCES } from './encyclopedia/sources.js';
import { JPL_MOON_SOURCE, moonCount } from './explorer-details.js';

const FACT_SHEET = 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/';
export const PLANET_SOURCES = Object.freeze({
  table: { title: 'NASA: Planetary Fact Sheet, metric table', url: FACT_SHEET },
  notes: { title: 'NASA: what each fact sheet number means', url: `${FACT_SHEET}planetfact_notes.html` },
  venusSheet: { title: 'NASA: Venus Fact Sheet', url: `${FACT_SHEET}venusfact.html` },
  climate: { title: 'NASA: climate modelling of a possibly habitable early Venus', url: 'https://science.nasa.gov/earth/climate-change/nasa-climate-modeling-suggests-venus-may-have-been-habitable/' },
  steam: { title: 'Turbet et al. (2021), Nature: night-side clouds and early Venus', url: 'https://www.nature.com/articles/s41586-021-03873-w' },
  venusTides: { title: 'Correia & Laskar (2001), Nature: the final rotation states of Venus', url: 'https://www.nature.com/articles/35081000' },
  uranus: { title: 'NASA: Uranus Facts', url: 'https://science.nasa.gov/uranus/facts/' },
  uranusImpact: { title: 'Kegerreis et al. (2018), ApJ: giant impacts on young Uranus', url: 'https://iopscience.iop.org/article/10.3847/1538-4357/aac725' },
  uranusMoon: { title: 'Saillenfest et al. (2022): tilting Uranus with an ancient satellite', url: 'https://arxiv.org/abs/2209.10590' },
  seasons: { title: 'NASA: seasons on Earth, Mars and beyond', url: 'https://science.nasa.gov/helio-and-you-seasons-on-earth-mars-and-beyond/' },
  moons: { title: 'NASA/JPL: IAU-recognised satellites', url: JPL_MOON_SOURCE },
  sun: SOURCES.sun, mercury: SOURCES.mercury, venus: SOURCES.venus, saturn: SOURCES.saturn, neptune: SOURCES.neptune,
  juno: SOURCES.juno, maven: SOURCES.maven, magellan: SOURCES.magellan, exoplanets: SOURCES.exoplanets,
});

const byPlanet = (...values) => Object.freeze(Object.fromEntries(PLANET_IDS.map((id, i) => [id, values[i]])));
const linear = (low, high) => ({ type: 'linear', domain: [low, high] });
const log = (low, high) => ({ type: 'log', domain: [low, high] });
const LEVEL_NOTE = 'Rocky planets are measured at the ground. Giant planets have no ground, so NASA uses the level where the pressure is 1 bar, close to sea-level pressure on Earth.';

export const NEAREST = byPlanet(46.0, 107.5, 147.1, 206.7, 740.6, 1357.6, 2732.7, 4471.1); // Million km.
export const FARTHEST = byPlanet(69.8, 108.9, 152.1, 249.3, 816.4, 1506.5, 3001.4, 4558.9);

/**
 * unit      picks the wording in formatValue()
 * signed    a minus sign means direction, so only the size is ranked
 * words     names for the largest and smallest value
 * earth     'ratio', 'difference', or nothing when neither would mean much
 * groups    present only when all eight must not be ranked together
 * caveat    always shown, at every reading level
 */
export const METRICS = [
  {
    id: 'year', group: 'time', name: 'Length of a year', tile: 'Year', unit: 'days', words: ['longest', 'shortest'], earth: 'ratio',
    values: byPlanet(88.0, 224.7, 365.2, 687.0, 4331, 10747, 30589, 59800), scale: log(10, 100000),
    little: 'A year is one whole trip around the Sun. Planets far from the Sun take much longer.',
    junior: 'Earth takes about 365 days to go around the Sun, so that is our year. Mercury needs only 88 days. Neptune needs about 164 of our years, so a human lifetime is usually much shorter than one Neptune year.',
    teen: 'A planet’s year is set by its distance from the Sun, not by its size or mass. Distant planets have a longer track and also move along it more slowly, so the year grows faster than the distance: P² is proportional to a³.',
    norm: ['There is no usual year. Rocky planets take less than two of our years. Giant planets take between about 12 and 164.', 'The median falls in the gap between Mars and Jupiter. No planet has a year like that. The planets come in two families here, so one “typical” number hides more than it shows.'],
    outliers: [['neptune', 'One Neptune year is about 680 Mercury years. Neptune has finished only one full trip since people found it in 1846.'], ['mercury', 'It has the shortest track and the fastest pace, so it laps the Sun about four times while Earth goes around once.']],
    measure: 'Astronomers time a planet’s changing position and fit an orbit to it. NASA’s table lists the time from one spring equinox to the next, called the tropical orbit.',
    uncertainty: 'These are some of the best-measured numbers here, but the definition matters. Timed against the stars instead, Neptune’s year is 164.8 Earth years rather than 163.7. The moving planets in this atlas use the star-timed version.',
    rowNotes: { neptune: '164.8 Earth years if timed against the stars' },
    sources: ['table', 'notes'], puzzles: ['long-years', 'venus-spin'],
  },
  {
    id: 'solar-day', group: 'time', name: 'Length of a day: sunrise to sunrise', tile: 'Day, sunrise to sunrise', unit: 'hours', words: ['longest', 'shortest'], earth: 'ratio',
    values: byPlanet(4222.6, 2802.0, 24.0, 24.7, 9.9, 10.7, 17.2, 16.1), scale: log(1, 10000),
    little: 'This is the time from one sunrise to the next. On Earth it is 24 hours. On Mercury it is 176 Earth days!',
    junior: 'This is the everyday kind of day. It depends on how fast a planet spins, and on how far it moves around the Sun while it spins. One day on Mercury lasts two Mercury years.',
    teen: 'This is the mean solar day. It combines spin and orbit: 1 ÷ signed solar period = 1 ÷ signed spin − 1 ÷ year; backward spin is negative, and the day length is the absolute value of the solar period. For fast spinners the orbit hardly matters. It stretches Mercury’s 59-day spin into a 176-day day. Venus spins backward, so it shortens a 243-day spin into a 117-day day.',
    norm: ['Six planets have a day between about 10 and 25 hours. Mercury and Venus are the odd ones out.', 'The median of all eight still falls among the six fast spinners. The mean is not: Mercury and Venus drag it up to several weeks, and no planet has a day like that.'],
    outliers: [['mercury', 'This is the only planet where sunrise to sunrise takes longer than the year. It lasts exactly two years, because Mercury spins three times in every two trips.'], ['venus', 'Its day is long, but still shorter than its 225-day year. People who say a Venus day is longer than its year mean the other kind of day: one spin against the stars.']],
    measure: 'This number is calculated from two measured ones: the spin against the stars and the year.',
    uncertainty: 'It is an average. The time from noon to noon changes a little through the year on any planet with a stretched orbit or a tilt. On giant planets it describes the deep interior, because the clouds turn at several different rates.',
    sources: ['table', 'notes'], puzzles: ['venus-spin', 'mercury-dance', 'many-days'], lab: 'day',
  },
  {
    id: 'spin', group: 'time', name: 'One full spin, timed by the stars', tile: 'One spin, by the stars', unit: 'hours', signed: true, words: ['slowest', 'fastest'], earth: 'ratio',
    values: byPlanet(1407.6, -5832.5, 23.9, 24.6, 9.9, 10.7, -17.2, 16.1), scale: log(1, 10000),
    little: 'This is how long a planet takes to turn around once. Venus is the slowest of all.',
    junior: 'Point at a faraway star and wait until the planet has turned to face it again. Earth takes 23 hours and 56 minutes, about 4 minutes less than a day. Venus takes 243 Earth days, which is longer than its 225-day year.',
    teen: 'This is the sidereal rotation period. NASA’s table gives Venus and Uranus a minus sign because they spin backward compared with their orbits. A minus sign is a direction, not a smaller number, so this ranking uses the length and names the direction separately.',
    norm: ['The four giant planets spin fastest. Earth and Mars take about a day. Mercury and Venus are very slow.', 'The giants all take between about 10 and 17 hours, although they are far wider than Earth. Mercury and Venus orbit close to the Sun, where its tides are strongest, and that is a big part of why they turn so slowly.'],
    outliers: [['venus', 'It is the only planet whose spin takes longer than its year, and it spins backward.'], ['jupiter', 'The biggest planet has the quickest spin. It is fast enough to make Jupiter bulge at the equator.']],
    measure: 'Radar follows the solid ground of Venus and Mercury. For giant planets, radio signals and magnetic fields give the rotation deep inside.',
    uncertainty: 'The table rounds to a tenth of an hour. Saturn is the hardest to time: its magnetic field lines up so well with its spin axis that there is no clear once-per-spin wobble, so its deep rotation is still being refined.',
    rowNotes: { earth: '23 hours 56 minutes' },
    sources: ['table', 'notes', 'venusSheet'], puzzles: ['venus-spin', 'many-days', 'mercury-dance'], lab: 'day',
  },
  {
    id: 'tilt', group: 'orbit', name: 'Axial tilt', tile: 'Tilt', unit: 'degrees', words: ['largest', 'smallest'], earth: 'difference', noMedian: true,
    values: byPlanet(0.034, 177.4, 23.4, 25.2, 3.1, 26.7, 97.8, 28.3), scale: linear(0, 180),
    little: 'Planets lean as they spin. Earth leans a bit, and that gives us summer and winter. Uranus is tipped right onto its side!',
    junior: 'Tilt is measured from standing straight up. At 0° a planet is upright, at 90° it is on its side and at 180° it is upside down. Venus’s 177° means it is almost upright, but spinning backward.',
    teen: 'Obliquity uses the direction of spin to decide which pole counts as north, so it runs from 0° to 180° and anything above 90° is backward spin. Seasons depend on the lean from upright instead. That is only 2.6° for Venus and 82.2° for Uranus.',
    norm: ['Four planets lean by about the same amount as Earth. The other four are very different.', 'Earth, Mars, Saturn and Neptune all lean between 23° and 29°. No known rule makes that the normal tilt. Each tilt is the result of a planet’s own history of crashes and slow tugs, and it can change.'],
    outliers: [['venus', 'It has the largest number but one of the smallest leans. 177.4° is 2.6° away from perfectly upside down, so Venus has almost no seasons.'], ['uranus', 'It lies on its side, so each pole gets decades of sunlight and then decades of darkness.'], ['mercury', 'It stands almost perfectly upright. The floors of some craters near its poles never see the Sun.']],
    measure: 'Radar, spacecraft images and the paths of moons show where each spin axis points.',
    uncertainty: 'A 177.4° tilt and a backward spin are two ways to describe one measurement. They are not two separate oddities. The number also says nothing about how the planet came to be tilted.',
    sources: ['table', 'notes', 'seasons'], puzzles: ['uranus-tilt', 'seasons', 'venus-spin'], lab: 'season',
  },
  {
    id: 'distance', group: 'orbit', name: 'Distance from the Sun', tile: 'Distance from the Sun', unit: 'mkm', words: ['farthest', 'nearest'], earth: 'ratio',
    values: byPlanet(57.9, 108.2, 149.6, 228.0, 778.5, 1432.0, 2867.0, 4515.0), scale: log(10, 10000),
    little: 'Mercury is the closest planet to the Sun. Neptune is the farthest. Far away means dim and cold.',
    junior: 'These are average distances. Sunlight takes about 8 minutes to reach Earth and about 4 hours to reach Neptune. The gaps between planets get much bigger as you go out.',
    teen: 'This is the semi-major axis, half the long width of the orbit. Sunlight weakens with the square of distance. Neptune is about 30 times farther away than Earth, so it gets roughly 1/900 of the sunlight.',
    norm: ['The rocky planets huddle near the Sun. The giants are spread far apart.', 'All four rocky planets fit inside 230 million km. The median lands close to the outer edge of the asteroid belt, where no planet orbits.'],
    outliers: [['neptune', 'It is 78 times farther from the Sun than Mercury is.'], ['mercury', 'Its distance changes the most for its size, from 46 to 70 million km, because its path is stretched.']],
    measure: 'Radar and radio signals to spacecraft time the distance directly. An orbit fitted to them gives the average.',
    uncertainty: 'The real distance changes all the time. The average is known far better than this rounded table shows.',
    sources: ['table', 'notes'], puzzles: ['long-years'],
  },
  {
    id: 'orbit-shape', group: 'orbit', name: 'How stretched the orbit is', tile: 'Orbit stretch', unit: 'plain', words: ['most stretched', 'roundest'], earth: 'ratio',
    values: byPlanet(0.206, 0.007, 0.017, 0.094, 0.049, 0.052, 0.047, 0.010), scale: linear(0, 0.25),
    little: 'The planets’ paths are nearly circles. Mercury’s path is the most stretched.',
    junior: 'Scientists call this eccentricity. A perfect circle is 0. Mercury swings between 46 and 70 million km from the Sun. Venus hardly changes its distance at all.',
    teen: 'Eccentricity matters most through sunlight, which follows 1/distance². Between its farthest and nearest points, sunlight on Earth grows by about 7%. On Mars it grows by about 45%, and on Mercury it more than doubles.',
    norm: ['Nearly round is normal for our planets.', 'Seven of the eight are below 0.1. That describes this family of planets. Eight planets around one star cannot tell us what is normal around other stars.'],
    outliers: [['mercury', 'It is about four times as stretched as the median orbit.'], ['venus', 'It has the roundest orbit of all.']],
    measure: 'The nearest and farthest distances give the shape: (far − near) ÷ (far + near).',
    uncertainty: 'Planets pull on one another, so these shapes slowly change over tens of thousands of years.',
    sources: ['table', 'notes'], puzzles: ['seasons', 'mercury-dance'],
  },
  {
    id: 'speed', group: 'orbit', name: 'Speed around the Sun', tile: 'Orbital speed', unit: 'kms', words: ['fastest', 'slowest'], earth: 'ratio',
    values: byPlanet(47.4, 35.0, 29.8, 24.1, 13.1, 9.7, 6.8, 5.4), scale: linear(0, 50),
    little: 'Mercury zooms around the Sun. Neptune is the slowest, but it is still faster than any jet plane.',
    junior: 'Right now Earth is carrying you around the Sun at about 30 kilometres every second. The closer a planet is, the stronger the Sun’s pull and the faster it must go to stay in orbit.',
    teen: 'This is the average orbital speed. For a near-circular orbit it falls with the square root of distance, so a planet four times farther out moves at half the speed.',
    norm: ['The order is the same as the order from the Sun. Close means fast.', 'This is a ranking with no surprises. Speed depends on distance from the Sun and hardly at all on the planet itself.'],
    outliers: [['mercury', 'It is named after the swift messenger of the Roman gods.'], ['neptune', 'It still covers about 19,000 km every hour.']],
    measure: 'It is calculated from the size of the orbit and the time it takes.',
    uncertainty: 'Planets speed up when they are nearer the Sun, so this is an average over a whole orbit.',
    sources: ['table', 'notes'], puzzles: ['long-years'],
  },
  {
    id: 'diameter', group: 'size', name: 'Width', tile: 'Width', unit: 'km', words: ['widest', 'narrowest'], earth: 'ratio',
    values: byPlanet(4879, 12104, 12756, 6792, 142984, 120536, 51118, 49528), scale: linear(0, 150000),
    little: 'Jupiter is the widest planet. About eleven Earths would fit in a line across it.',
    junior: 'Even the smallest giant, Neptune, is almost four times as wide as Earth. Venus is nearly Earth’s twin in size.',
    teen: 'This is the diameter at the equator. Fast spin flattens the giants, so Saturn is about 10% wider across its equator than from pole to pole.',
    norm: ['There are four small planets and four big ones. Nothing is in between.', 'There is a wide gap between Earth and Neptune. That gap is a feature of our own Solar System. Surveys of other stars have found many planets of in-between sizes.'],
    outliers: [['jupiter', 'It is the widest, but only about 19% wider than Saturn while having more than three times the mass. Extra mass mostly squeezes it tighter.'], ['mercury', 'It is narrower than Jupiter’s moon Ganymede.']],
    caveat: LEVEL_NOTE,
    measure: 'Spacecraft images, radar, and the time a planet takes to cover a distant star all measure width.',
    uncertainty: 'Solid planets are known to within a few kilometres or better. A giant’s “edge” is an agreed pressure level inside its atmosphere.',
    sources: ['table', 'notes', 'exoplanets'], puzzles: [],
  },
  {
    id: 'mass', group: 'size', name: 'Mass', tile: 'Mass', unit: 'mass', words: ['heaviest', 'lightest'], earth: 'ratio',
    values: byPlanet(0.330, 4.87, 5.97, 0.642, 1898, 568, 86.8, 102), scale: log(0.1, 10000),
    little: 'Mass means how much stuff is in a planet. Jupiter has the most by far.',
    junior: 'Jupiter has as much mass as 318 Earths. That is more than twice as much as all the other planets put together.',
    teen: 'Gravity gives the mass away. The orbit of a moon or spacecraft yields G × mass very precisely. Dividing by G gives kilograms, and G is the least precisely known part.',
    norm: ['One planet has more mass than all the others. There is no usual mass.', 'This is where the median beats the mean. Six of the eight planets are below the mean, because Jupiter pulls it up so far.'],
    outliers: [['jupiter', 'It holds about 71% of the mass of all eight planets.'], ['mercury', 'It would take about 18 Mercurys to match one Earth.']],
    measure: 'Scientists track how strongly each planet pulls on its moons and on passing spacecraft.',
    uncertainty: 'Relative masses are known much better than masses in kilograms.',
    sources: ['table', 'notes'], puzzles: [],
  },
  {
    id: 'density', group: 'size', name: 'Density', tile: 'Density', unit: 'density', words: ['densest', 'least dense'], earth: 'ratio',
    values: byPlanet(5429, 5243, 5514, 3934, 1326, 687, 1270, 1638), scale: linear(0, 6000),
    little: 'Density tells you how tightly a planet is packed. Rocky planets are packed tight. Saturn is the fluffiest.',
    junior: 'A cubic metre of water is 1,000 kg. An average cubic metre of Saturn is only 687 kg. People like to say Saturn would float, but there is no bathtub big enough, and a ball of gas would not stay together.',
    teen: 'Mean density is mass divided by volume, so it is a clue to ingredients, not a list of them. Earth ranks first partly because its own gravity squeezes it. Allow for the squeezing and Mercury’s material is denser, a sign of its huge iron core.',
    norm: ['Rock and metal are dense. Gas and icy stuff are not. That makes two groups.', 'Every rocky planet is above 3,900 kg/m³ and every giant is below 1,700 kg/m³. The median lies in the empty space between them.'],
    outliers: [['earth', 'It is the densest planet, just ahead of Mercury.'], ['saturn', 'It is the only planet that is less dense than water on average.']],
    caveat: LEVEL_NOTE,
    measure: 'It is calculated from measured mass and size.',
    uncertainty: 'It is an average for the whole planet. Every planet is denser in the middle than near the top.',
    sources: ['table', 'notes'], puzzles: [],
  },
  {
    id: 'gravity', group: 'size', name: 'Gravity', tile: 'Gravity', unit: 'gravity', words: ['strongest', 'weakest'], earth: 'ratio',
    values: byPlanet(3.7, 8.9, 9.8, 3.7, 23.1, 9.0, 8.7, 11.0), scale: linear(0, 25),
    little: 'Gravity pulls you down. On Mars you would feel much lighter. At the cloud tops of Jupiter you would feel more than twice as heavy.',
    junior: 'Saturn has 95 times Earth’s mass, yet its pull at the cloud tops is a little weaker than ours. That is because its cloud tops are so far from its centre.',
    teen: 'Gravity depends on mass and on distance from the centre: g = GM ÷ r². These values are for the equator and include the small outward effect of spin. Some pages leave spin out and list 24.8 m/s² for Jupiter, so check the definition before you compare.',
    norm: ['Five planets pull about as hard as Earth does.', 'Venus, Earth, Saturn, Uranus and Neptune all fall between 8.7 and 11.0 m/s², although their masses are wildly different. Bigger planets are heavier, but their edges are also farther from the centre.'],
    outliers: [['jupiter', 'It is the only planet with more than twice Earth’s pull.'], ['mars', 'It ties with Mercury at the precision printed here. Mars is bigger but less dense, and the two effects cancel out.']],
    caveat: LEVEL_NOTE,
    measure: 'It is calculated from mass, size and spin, and checked by tracking spacecraft.',
    uncertainty: 'The table rounds to 0.1 m/s². At that rounding Mercury and Mars share a rank.',
    sources: ['table', 'notes'], puzzles: ['water-loss'],
  },
  {
    id: 'escape', group: 'size', name: 'Escape speed', tile: 'Escape speed', unit: 'kms', words: ['highest', 'lowest'], earth: 'ratio',
    values: byPlanet(4.3, 10.4, 11.2, 5.0, 59.5, 35.5, 21.3, 23.5), scale: linear(0, 60),
    little: 'This is how fast you must throw a ball so that it never falls back. Jupiter is the hardest planet to leave.',
    junior: 'On Earth you would need 11.2 kilometres per second, ignoring the air. Strong gravity also helps a planet hold on to its air.',
    teen: 'Escape speed is √(2GM ÷ r). The fastest molecules in warm upper air can reach it, and light hydrogen gets there most easily. That is one way small, warm planets lose gas.',
    norm: ['Giants are hard to leave. Small rocky planets are easier.', 'Escape speed depends on mass divided by radius, so the four giants are at the top even though Saturn’s gravity is close to Earth’s.'],
    outliers: [['jupiter', 'Leaving Jupiter takes more than five times the speed needed to leave Earth.'], ['mercury', 'Its low escape speed and strong heating help explain why it has almost no air.']],
    caveat: LEVEL_NOTE,
    measure: 'It is calculated from mass and size.',
    uncertainty: 'It assumes one push at the start and no air resistance. A real rocket keeps pushing as it climbs.',
    sources: ['table', 'notes'], puzzles: ['water-loss'],
  },
  {
    id: 'temperature', group: 'air', name: 'Mean temperature', tile: 'Mean temperature', unit: 'celsius', words: ['hottest', 'coldest'], earth: 'difference',
    values: byPlanet(167, 464, 15, -65, -110, -140, -195, -200), scale: linear(-250, 500),
    groups: [
      { id: 'rocky', name: 'Rocky planets, at the ground', short: 'rocky planets', ids: ROCKY },
      { id: 'giant', name: 'Giant planets, where the pressure is 1 bar', short: 'giants', ids: GIANTS },
    ],
    little: 'Venus is the hottest planet, even though Mercury is closer to the Sun. Thick air keeps the heat in.',
    junior: 'Distance from the Sun is not the whole story. Venus is hotter than Mercury because of its thick blanket of carbon dioxide. Neptune is nearly as warm as Uranus because more heat leaks out from inside it.',
    teen: 'One average hides a lot. Mercury’s ground swings from about −180 °C to 430 °C, while the ground on Venus stays close to 464 °C day and night. On giants, the temperature keeps rising as you go deeper, so any single number needs a stated level.',
    norm: ['There is no usual temperature. It depends on distance, on air and on where you measure.', 'We do not give one median for all eight. Ground temperatures and 1-bar temperatures answer different questions, so each group has its own ranking.'],
    outliers: [['venus', 'It is about 300 °C hotter than Mercury, although Mercury gets far more sunlight. That is the greenhouse effect.'], ['neptune', 'It is about 1.6 times farther out than Uranus but only about 5 °C colder at the same pressure.']],
    caveat: `${LEVEL_NOTE} The two groups are ranked separately.`,
    measure: 'Landers and orbiters measured the rocky planets. Radio signals passing through the atmospheres of giants give temperature at each pressure.',
    uncertainty: 'These are rounded averages over a whole planet. A few degrees between two giants should not be over-read.',
    sources: ['table', 'notes', 'venusSheet', 'mercury'], puzzles: ['runaway-greenhouse', 'venus-ocean'],
  },
  {
    id: 'pressure', group: 'air', name: 'Air pressure at the ground', tile: 'Air pressure', unit: 'bar', words: ['highest', 'lowest'], earth: 'ratio',
    values: byPlanet(0, 92, 1, 0.01, null, null, null, null), scale: linear(0, 100),
    missing: Object.fromEntries(GIANTS.map((id) => [id, 'No solid ground to measure at'])),
    little: 'The air on Venus would squash you. Mars has very little air. Mercury has almost none.',
    junior: 'Standing on Venus would feel like being about 900 metres under the sea. Giant planets are left out, because they have no ground to stand on.',
    teen: 'Only four planets have a surface where this can be measured. Mercury’s zero is rounded: it has a trace of gas called an exosphere, far too thin to act like air.',
    norm: ['Only four planets can be compared here, and all four are very different.', 'We leave out the median. With only four values, spread from almost nothing to 92 bar, a middle value would describe none of them.'],
    outliers: [['venus', 'Its air presses 92 times harder than ours.'], ['mars', 'Its air presses at least 100 times less than ours, so liquid water does not last long on the ground.']],
    rowNotes: { mercury: 'Rounded: only a trace of gas' },
    caveat: 'Four planets are ranked. The four giants have no value here, which is not the same as zero.',
    noMedian: true,
    measure: 'Landers measured it directly on Venus and Mars. Spacecraft studied the gas around Mercury.',
    uncertainty: 'Mars’s pressure changes with height and season, because some of its air freezes at the poles in winter.',
    sources: ['table', 'notes', 'venusSheet'], puzzles: ['runaway-greenhouse', 'water-loss'],
  },
  {
    id: 'moons', group: 'air', name: 'Known moons', tile: 'Known moons', unit: 'count', words: ['most', 'fewest'],
    values: byPlanet(...PLANET_IDS.map(moonCount)), scale: linear(0, 300),
    little: 'Saturn has the most moons we know about. Mercury and Venus have none.',
    junior: 'Many moons of Jupiter and Saturn are only a few kilometres wide. Astronomers keep finding more, so these numbers go up.',
    teen: 'This counts discoveries, not all the moons that exist. Small moons are easier to spot around nearby Jupiter than around distant Neptune, so part of the ranking reflects where telescopes can see.',
    norm: ['Giants have lots of moons. Rocky planets have two at most.', 'A median mixes two very different families here. Compare the rocky and giant values instead.'],
    outliers: [['saturn', 'It has more known moons than all the other planets put together.'], ['earth', 'It has just one, but a very large one for its planet.']],
    caveat: 'This is a count of moons found so far, from the atlas catalogue dated 22 December 2026.',
    measure: 'Telescopes and spacecraft find moons by watching faint dots move along with a planet.',
    uncertainty: 'Every number except the zeros for Mercury and Venus could grow as fainter moons are found, and counts depend on the date.',
    sources: ['moons'], puzzles: ['uranus-tilt'],
  },
];

export const METRIC_GROUPS = [['time', 'Days and years'], ['orbit', 'Orbit and tilt'], ['size', 'Size and pull'], ['air', 'Air, heat and moons']];
export const getMetric = (id) => METRICS.find((metric) => metric.id === id) ?? null;

// ---- Tiles on each planet ---------------------------------------------------------

const LITTLE = ['year', 'solar-day', 'spin', 'tilt', 'diameter', 'temperature'];
const JUNIOR = [...LITTLE, 'distance', 'speed', 'gravity', 'mass'];
/** Moons are left out because every planet already has its own Moons tile. */
export function tileMetrics(level) {
  if (level === 'little') return LITTLE.map(getMetric);
  if (level === 'junior') return JUNIOR.map(getMetric);
  return METRICS.filter((metric) => metric.id !== 'moons');
}

const FACT_METRICS = {
  Year: 'year', Width: 'diameter', 'Distance from the Sun': 'distance', Gravity: 'gravity', 'Sunrise to sunrise': 'solar-day', Day: 'solar-day',
  'One turn': 'spin', 'Axial tilt': 'tilt', Tilt: 'tilt', Mass: 'mass', 'Average density': 'density', Surface: 'temperature',
  'Average temperature': 'temperature', 'Orbital speed': 'speed', 'Air pressure': 'pressure',
};
/**
 * True for a plain fact that repeats a number in METRICS. Those facts are rounded, or
 * use another definition, so anything that quotes a planet's number uses METRICS instead.
 */
export const isMetricFact = (id, label) => PLANET_IDS.includes(id) && Object.hasOwn(FACT_METRICS, label);

/** False for a plain fact that a ranking tile already shows at this reading level. */
export function keepPlainFact(entry, label, level) {
  if (!PLANET_IDS.includes(entry.id)) return true;
  return !tileMetrics(level).some((metric) => metric.id === FACT_METRICS[label]);
}

// ---- Words for numbers --------------------------------------------------------------

export const number = (value, digits = 0) => value.toLocaleString('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: digits }).replace('-', '−');
const duration = (hours) => (hours < 100 ? `${number(hours, 1)} hours` : `${number(hours / 24, 1)} Earth days`);
const EARTH_YEAR = 365.2; // The same table's value, so Earth comes out as exactly one.

const FORMATS = {
  days: (v) => [`${number(v, 1)} Earth days`, v > 500 ? `${number(v / EARTH_YEAR, 1)} Earth years` : ''],
  hours: (v) => [duration(v), v < 100 ? '' : `${number(v, 1)} hours`],
  degrees: (v) => [`${number(v, 3)}°`, ''],
  mkm: (v) => [`${number(v, 1)} million km`, `${number(v / 149.6, 2)} AU`],
  km: (v) => [`${number(v)} km`, ''],
  kms: (v) => [`${number(v, 1)} km/s`, ''],
  mass: (v) => [`${number(v, 3)} × 10²⁴ kg`, ''],
  density: (v) => [`${number(v)} kg/m³`, `${number(v / 1000, 2)} g/cm³`],
  gravity: (v) => [`${number(v, 1)} m/s²`, ''],
  celsius: (v) => [`${number(v, 1)} °C`, ''],
  bar: (v) => [`${number(v, 2)} bar`, ''],
  plain: (v) => [number(v, 3), ''],
  count: (v) => [number(v, 1), ''],
};

/** [main text, second unit] for a table row or a summary. Direction is added separately. */
export const formatValue = (metric, value) => FORMATS[metric.unit](sizeOf(metric, value));
/** Medians and means are worked out from rounded numbers, so three figures are plenty. */
export const formatSummary = (metric, value) => formatValue(metric, Number(value.toPrecision(3)));
export const directionOf =(metric, value) => (metric.signed && value < 0 ? 'backward' : '');

/** The short, friendly version on a planet's tile. */
export function tileValue(metric, id) {
  const value = metric.values[id];
  if (!Number.isFinite(value)) return 'No ground';
  if (metric.unit === 'bar' && value === 0) return 'Almost none';
  if (metric.unit === 'days' && value > 500) return `${number(value / EARTH_YEAR, value > 7300 ? 0 : 1)} Earth years`;
  if (metric.unit === 'mass') {
    const earths = value / metric.values.earth;
    return id === 'earth' ? '5.97 × 10²⁴ kg' : `${number(earths, earths < 0.1 ? 3 : earths < 1 ? 2 : earths < 100 ? 1 : 0)} Earths`;
  }
  if (metric.unit === 'density') return FORMATS.density(value)[1];
  return [formatValue(metric, value)[0], directionOf(metric, value)].filter(Boolean).join(', ');
}

/**
 * One planet's number in full, exactly as its comparison page prints it: the friendly
 * figure first, then the same measurement in other units, then how it was defined.
 */
export function valueStatement(metric, id) {
  const value = metric.values[id];
  if (!Number.isFinite(value)) return `Not ranked. ${metric.missing?.[id] ?? 'No value available'}.`;
  const friendly = tileValue(metric, id);
  const more = formatValue(metric, value).filter((text) => text && !friendly.startsWith(text));
  if (metric.id === 'tilt' && value > 90) more.push(`${number(leanFromUpright(value), 3)}° from upright, spinning backward`);
  if (metric.id === 'orbit-shape') more.push('0 would be a perfect circle');
  const note = metric.rowNotes?.[id];
  if (note) more.push(note[0].toLowerCase() + note.slice(1));
  return more.length ? `${friendly} (${more.join('; ')})` : friendly;
}

/** The title of the note that shows one planet's number on a comparison page. */
export const focusTitle = (name, metric, id) => `${name}: ${tileValue(metric, id)}`;

// Sources about one planet are not cited for the others.
const ONE_PLANET = { venusSheet: 'venus', mercury: 'mercury', venus: 'venus' };
/** The page's citations that support this planet's number. */
export const sourcesForValue = (metric, id) => metric.sources.filter((key) => (ONE_PLANET[key] ?? id) === id).map((key) => PLANET_SOURCES[key]);

export function earthText(relative, metric) {
  if (!relative) return '';
  const { kind, amount } = relative;
  if (kind === 'difference') {
    const unit = metric.unit === 'celsius' ? ' °C' : '°';
    return amount === 0 ? 'Same as Earth' : `${amount > 0 ? '+' : '−'}${number(Math.abs(amount), 1)}${unit} against Earth`;
  }
  if (amount === 0) return 'Almost none';
  const digits = amount >= 100 ? 0 : amount >= 10 ? 1 : amount >= 0.1 ? 2 : 3;
  return `${number(amount, digits)} × Earth`;
}

// ---- Day Lab ----------------------------------------------------------------------------

/** Finer values than the table, in Earth days, so that year-long counts come out right. */
export const DAY_LAB = {
  venus: { spin: -5832.6 / 24, year: 224.701, note: 'On Venus the spin finishes last, after the year is already over. That is the famous “day longer than a year”. Noon to noon comes round first.' },
  mercury: { spin: 1407.6 / 24, year: 87.969, note: 'On Mercury the spin finishes first. Noon to noon finishes last, after two whole years.' },
  earth: { spin: 23.9345 / 24, year: 365.256, note: 'On Earth one spin and noon to noon are only 4 minutes apart. Over a year that adds up to one extra spin: about 366 spins but 365 days.' },
};
