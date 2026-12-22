import { cite } from './sources.js';

export const SKY_TOURS = {
  stars: {
    id: 'star-tour', title: 'A star’s life', sources: cite('stars', 'starTypes', 'webb'),
    pages: [
      ['star-birth', 'A star is born', 'Clumps of gas fall together. The middle gets hotter until it lights up.', 'Gravity compresses a dense pocket in a cold cloud. It becomes a protostar, often with a disc around it. When the core is hot and dense enough to sustain hydrogen fusion, it becomes a main-sequence star.'],
      ['star-red-dwarf', 'Small stars take their time', 'Small red stars use their fuel slowly and can shine for a very long time.', 'Low-mass red dwarfs dominate the star count. Models suggest the smallest can shine for trillions of years, longer than the present age of the universe. No such star has yet had time to reach its predicted final stage.'],
      ['star-sirius', 'Mass sets the pace', 'A bigger star can shine brighter but use up its fuel much faster.', 'Sirius A is a hot, luminous star almost twice as massive as the Sun. Its companion Sirius B is already a white dwarf. The two stars show how stars born together can age at different rates.'],
      ['star-supergiant', 'A star swells', 'Old stars can grow enormous. Betelgeuse is a red supergiant.', 'A massive star runs out of hydrogen at its core and changes how it makes energy. Late stages can build progressively heavier elements while the star’s outer layers become huge. Stars with masses like our Sun take a different route and do not have a core-collapse supernova.'],
      ['star-supernova', 'A star explodes', 'Some massive stars explode and scatter material into space.', 'For many massive stars the core eventually collapses, releasing a huge amount of energy. The explosion blows some heavy elements out into space. Dust and gas enriched by generations of stars can later form other stars and planets.'],
      ['star-remnant', 'What is left?', 'A star can leave a small, dense object behind. Some become black holes.', 'Many massive cores leave neutron stars, while others collapse to black holes. Stars like the Sun shed their envelopes more gently and leave white dwarfs. White dwarfs cool over time and are not powered by normal fusion.'],
    ],
  },
  galaxies: {
    id:'galaxy-tour', title:'From our galaxy to the early universe', sources:cite('galaxies','galaxyTypes','webb'),
    pages:[
      ['galaxy-home','Find our home galaxy','The Milky Way is a giant family of stars. Our Sun lives in one small part of it.','We see the Milky Way from inside its disc. Maps of distances, motions and gas let astronomers piece together its barred spiral shape. Its dark matter halo extends beyond the bright disc.'],
      ['galaxy-clouds','Small galaxies nearby','Some small galaxies travel around ours. They are our neighbours, not clouds in the sky.','The Magellanic Clouds are dwarf galaxies visible from the southern hemisphere. Their interactions with each other and the Milky Way help explain streams of gas and disturbed star-making regions.'],
      ['galaxy-andromeda','Andromeda, a big neighbour','Andromeda’s light has travelled about two and a half million years to reach us.','Andromeda dominates the Local Group alongside the Milky Way. The two systems are approaching, but a future collision is not certain. Astronomers must estimate sideways motion and account for nearby galaxies too.'],
      ['galaxy-whirlpool','When galaxies pass close','Gravity can pull a galaxy into long arms and squeeze clouds where new stars form.','In the Whirlpool Galaxy, star clusters and illuminated gas trace a spiral pattern. A companion’s gravity helps shape it, but more than one past path can fit the observations. Galaxy interactions rarely cause direct collisions between individual stars.'],
      ['galaxy-giants','Galaxies have different shapes','Some galaxies look like balls or rugby balls. They don’t all have arms.','Elliptical galaxies tend to have older stars and less cold star-forming gas than spirals. M87, a giant elliptical, has a bright jet powered by material around a supermassive black hole. Shape reflects a galaxy’s growth, but not a single inevitable path.'],
      ['galaxy-dawn','Look back towards the beginning','Very distant galaxies look young because their light took so long to get here.','Webb observes infrared wavelengths that reveal early galaxies whose light has stretched as the universe expanded. Those galaxies tell us how the first generations of star-forming systems grew. They are observed as they were, not as they are today.'],
    ],
  },
};
