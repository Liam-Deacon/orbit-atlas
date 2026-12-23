// Five missions that touched, struck or sampled small bodies. They use the same
// chapter player as the other spacecraft journeys and add a findings card.
// The points are an editorial chapter chart, not spacecraft positions.
import { SMALL_BODY_SOURCES as from } from './small-bodies.js';

const event = (date, stop, title, plain, science) => ({ date, stop, title, plain, science });
const links = (...sources) => sources.map(({ title, url }) => [title, url]);

export const SMALL_BODY_JOURNEYS = {
  dart: {
    name: 'DART', tagline: 'Can a spacecraft change an asteroid’s path?', accent: '#ffb648',
    about: ['dimorphos', 'didymos'], topics: ['asteroids'], aliases: ['Dimorphos', 'Didymos', 'crash', 'impact', 'planetary defence', 'planetary defense'],
    transition: 'Hera is a separate European spacecraft. The marker follows the story, not one vehicle.',
    events: [
      event('2021-11-24', 'Earth', 'Launch', 'DART leaves Earth. Its target is the small moon of an asteroid.', 'The pair was chosen because it was no danger to Earth and because telescopes could time the moon’s orbit before and after.'),
      event('2022-09-11', 'LICIACube', 'A camera craft separates', 'A small Italian spacecraft moves away so that it can take pictures.', 'LICIACube gave an independent view of the material thrown off the surface.'),
      event('2022-09-26', 'Dimorphos', 'Impact', 'DART hits Dimorphos. A cloud of dust and rock flies out.', 'This was the first test to change the motion of a natural object in space on purpose. The result to look for was a change in orbital period.'),
      event('2022-10-11', 'Result', 'The orbit is shorter', 'NASA announces that the little moon’s trip is about half an hour shorter.', 'The first announced change was 32 minutes, give or take 2. It came from telescope timing, not from the impact pictures.'),
      event('2024-10-07', 'Hera', 'Hera launches', 'Europe sends another spacecraft to inspect the pair.', 'Hera was designed to measure the mass and shape of Dimorphos. Both are needed to work out how efficiently DART pushed it.'),
    ],
    points: [[52, 176], [196, 112], [338, 170], [476, 100], [608, 160]],
    safety: 'Dimorphos was a safe target. It was not heading for Earth before the test or after it.',
    findings: {
      little: 'It worked! The little moon now takes less time to go around its asteroid.',
      measured: ['The orbit around Didymos shortened from 11 h 55 min to about 11 h 23 min.', 'Telescopes and LICIACube recorded plumes of dust and rock leaving Dimorphos.'],
      inferred: ['Recoil from the flying rock added to the push from the spacecraft itself.', 'Dimorphos behaves like a loose rubble pile, and its whole shape may have changed.'],
      unknown: 'The mass of Dimorphos and how far it was reshaped. Different kinds of asteroid might also respond differently.',
    },
    sources: links(from.dart, from.didymos),
  },
  rosetta: {
    name: 'Rosetta and Philae', tagline: 'Two years beside a comet, and the first landing on one', accent: '#8ddcff',
    about: ['comet-67p'], topics: ['comets'], aliases: ['67P', 'Churyumov Gerasimenko', 'first comet landing', 'Philae'],
    transition: 'For the landing, the marker stands for Philae. It then returns to Rosetta.',
    events: [
      event('2004-03-02', 'Earth', 'Launch', 'Rosetta sets off with a small lander called Philae.', 'The route used flybys of Earth and Mars to match the comet’s orbit around the Sun.'),
      event('2014-01-20', 'Wake up', 'Wake from hibernation', 'Rosetta wakes itself up after a long sleep in deep space.', 'Most systems had been switched off for 31 months while sunlight was too weak to run them all.'),
      event('2014-08-06', 'Comet 67P', 'Arrive at the comet', 'Rosetta sees a comet with two lumps joined together.', 'The strange shape was unexpected in such detail. Mapping it came before any choice of landing place.'),
      event('2014-11-12', 'Philae', 'First landing on a comet', 'Philae touches down, bounces and comes to rest in shadow.', 'The anchoring harpoons did not fire. Philae still returned pictures and measurements for more than two days before its main battery ran out.'),
      event('2015-08-13', 'Near Sun', 'Closest to the Sun', 'The ice warms up, and the comet’s jets grow strong.', 'Rosetta compared gas and dust before, during and after the most active part of the orbit.'),
      event('2016-09-30', 'Finale', 'Rosetta settles on the comet', 'Rosetta ends its mission with a slow descent, taking pictures on the way.', 'The spacecraft measured gas and dust close to the surface until contact, then stopped transmitting.'),
    ],
    points: [[46, 182], [160, 104], [276, 168], [390, 112], [500, 172], [612, 108]],
    findings: {
      little: 'The comet is light and full of holes. It has ice, dust and carbon in it.',
      measured: ['Water, carbon dioxide, molecular oxygen and the amino acid glycine were detected around the comet.', 'Its density is roughly half that of water, so much of the inside is empty space.'],
      inferred: ['The two lumps probably began as separate bodies that joined in a slow collision.', 'Comets like 67P may not have been the main source of Earth’s water. That rests on how its heavy hydrogen is interpreted.'],
      unknown: 'How well one comet represents the rest, and how much of Earth’s water came from comets at all.',
    },
    sources: links(from.rosetta, from.comet67p),
  },
  'deep-impact': {
    name: 'Deep Impact', tagline: 'Looking beneath the skin of a comet', accent: '#f3a7ec',
    about: ['tempel-1'], topics: ['comets'], aliases: ['Tempel 1', 'EPOXI', 'Stardust', 'impact'],
    transition: 'The last chapter is a different spacecraft, Stardust, visiting the same comet.',
    events: [
      event('2005-01-12', 'Earth', 'Launch', 'Deep Impact leaves Earth to meet Comet Tempel 1.', 'Earlier missions had seen only comet surfaces and the dust around them. This one set out to expose material from underneath.'),
      event('2005-07-04', 'Tempel 1', 'Impact', 'A small probe hits the comet while the main spacecraft watches.', 'Observatories on Earth and in space recorded the cloud at many wavelengths.'),
      event('2010-11-04', 'Hartley 2', 'A second comet', 'The spacecraft flies past another comet, called Hartley 2.', 'The extended mission, EPOXI, found jets driven by carbon dioxide on Hartley 2.'),
      event('2011-02', 'Return', 'Stardust looks again', 'A different spacecraft goes back to see the place that was hit.', 'It was the first return visit to a comet nucleus. The date is given as a month because US time and UTC fall on different days.'),
    ],
    points: [[60, 178], [236, 104], [422, 172], [598, 102]],
    findings: {
      little: 'Under the surface was fine, fluffy powder mixed with ice.',
      measured: ['The cloud contained water ice, carbon-rich compounds and very fine mineral grains.', 'In 2011 the site showed a softened crater roughly 150 m across.'],
      inferred: ['The nucleus is weak and porous, judging by how the cloud expanded and fell back.', 'Some of its minerals probably formed in warmer places before reaching this icy body.'],
      unknown: 'Whether other comets have the same mixture beneath the surface.',
    },
    sources: links(from.deepImpact, from.tempel1),
  },
  'osiris-rex': {
    name: 'OSIRIS-REx', tagline: 'A piece of asteroid Bennu comes home', accent: '#6bebd2',
    about: ['bennu'], topics: ['asteroids'], aliases: ['Bennu', 'OSIRIS APEX', 'sample return'],
    transition: 'After 2023 the marker follows the sample into the laboratory. The spacecraft itself flew on.',
    events: [
      event('2016-09-08', 'Earth', 'Launch', 'OSIRIS-REx leaves for a small, dark asteroid.', 'Bennu was chosen because it is reachable, rich in carbon, and probably little changed since early in Solar System history.'),
      event('2018-12-03', 'Bennu', 'Arrive at Bennu', 'The spacecraft finds far more boulders than expected.', 'Detailed mapping was needed to find a smooth enough place to sample.'),
      event('2020-10-20', 'Sample', 'Collect a sample', 'It touches the surface for a few seconds and scoops up loose rock.', 'The surface gave way with very little resistance, which showed how weakly its rocks are held together.'),
      event('2021-05-10', 'Depart', 'Head for home', 'The spacecraft starts the long trip back to Earth.', 'The sample stayed sealed inside its return capsule.'),
      event('2023-09-24', 'Utah', 'The sample lands', 'A capsule drifts down to the desert under a parachute.', 'The recovered material weighed 121.6 g. The mission had aimed for at least 60 g.'),
      event('2025-01-29', 'Lab', 'What the grains hold', 'Scientists report salts, carbon and the building blocks of proteins.', 'Studies described minerals left by evaporating brine, along with ammonia, amino acids and the bases used in DNA and RNA. None of this is evidence of life.'),
    ],
    points: [[46, 180], [160, 106], [276, 172], [390, 110], [500, 170], [612, 102]],
    findings: {
      little: 'The dark grains hold salt, clay and carbon. Water once touched them.',
      measured: ['Laboratories identified clays, salts, ammonia, amino acids and other carbon and nitrogen compounds.', 'Mass and volume show that Bennu contains large empty spaces.'],
      inferred: ['The salts suggest pockets of brine inside Bennu’s larger parent body.', 'Asteroids like this could have delivered useful ingredients to the young Earth.'],
      unknown: 'Whether such deliveries mattered to the beginning of life. Finding ingredients does not show that life began from them.',
    },
    sources: links(from.osirisRex, from.bennu),
  },
  hayabusa2: {
    name: 'Hayabusa2', tagline: 'Japan brings back grains of asteroid Ryugu', accent: '#ff9f8a',
    about: ['ryugu'], topics: ['asteroids'], aliases: ['Ryugu', 'JAXA', 'sample return'],
    transition: 'Some chapters use a month, because the date in Japan and the UTC date differ.',
    events: [
      event('2014-12-03', 'Earth', 'Launch', 'Hayabusa2 leaves Japan for a dark asteroid.', 'It followed the first Hayabusa mission, which had returned tiny grains from asteroid Itokawa in 2010.'),
      event('2018-06-27', 'Ryugu', 'Arrive at Ryugu', 'The asteroid turns out to be shaped like a spinning top.', 'The surface was rougher than expected, with little fine dust, so the team took months to choose a landing spot.'),
      event('2018-09-21', 'Rovers', 'Hopping rovers land', 'Two little rovers hop across the surface and take pictures.', 'In such weak gravity, hopping works better than wheels.'),
      event('2019-02', 'Touch 1', 'First sample', 'The spacecraft touches down and gathers grains.', 'This sample came from the surface, which had been exposed to sunlight and space.'),
      event('2019-07-11', 'Touch 2', 'Second sample', 'It gathers grains from near a small crater the mission had made.', 'Material thrown out of that crater came from below the surface and was less weathered.'),
      event('2020-12', 'Australia', 'The sample lands', 'A capsule parachutes into the Australian outback.', 'The capsule landed on 6 December in Australia and Japan, still 5 December in UTC. It held about 5.4 g.'),
    ],
    points: [[46, 178], [160, 104], [276, 170], [390, 108], [500, 170], [612, 104]],
    findings: {
      little: 'Water changed Ryugu’s rocks long ago, when they were part of a bigger world.',
      measured: ['The grains contain water-altered minerals and a range of organic molecules, including amino acids.', 'Their chemistry closely matches rare CI chondrite meteorites.'],
      inferred: ['Ice melted inside a larger parent body early in Solar System history.', 'Ryugu gathered from fragments after that body broke apart.'],
      unknown: 'Where the parent body first formed, and how its fragments travelled inward.',
    },
    sources: links(from.hayabusa2, { title: 'JAXA: Hayabusa2 project site', url: 'https://www.hayabusa2.jaxa.jp/en/' }),
  },
};

export const missionsAbout = (id) => Object.entries(SMALL_BODY_JOURNEYS)
  .filter(([, mission]) => mission.about.includes(id))
  .map(([key, mission]) => ({ id: key, ...mission }));
