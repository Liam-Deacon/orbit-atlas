// Each planet has one concrete example of how a clue becomes a scientific claim.
export const PLANET_DETECTIVES = Object.freeze({
  mercury: {
    clue: 'Ice on the planet closest to the Sun',
    little: 'Sunlight never reaches the bottoms of some deep holes at Mercury’s poles. Those dark places can stay cold enough to keep ice.',
    junior: 'Telescopes bounced radar off patches near Mercury’s poles and saw unusually bright returns. MESSENGER showed that these patches lie inside permanently shadowed craters. Its neutron measurements also detected hydrogen, a clue that fits water ice.',
    teen: 'Neutron data limit the amount and depth of hydrogen; radar strength and thermal modelling help distinguish between exposed ice and ice buried under a dark insulating layer. This tells us there is ice now, but does not by itself tell us when it arrived.',
    source: 'https://science.nasa.gov/mercury/facts/',
  },
  venus: {
    clue: 'A volcano that may have changed while we watched',
    little: 'Venus is so cloudy you can’t see the ground. Scientists used a kind of radio echo to spot a volcanic opening that changed shape.',
    junior: 'The Magellan spacecraft mapped the surface with radar in the early 1990s. Scientists comparing two passes found a vent on Maat Mons that became larger and less round over about eight months. Modelling how the radar saw it helped them rule out a change in viewing direction alone.',
    teen: 'The most likely explanation is a change caused by volcanic activity. A few repeat radar snapshots do not establish how frequently eruptions happen across Venus, or prove that the planet once had oceans.',
    source: 'https://www.jpl.nasa.gov/news/nasas-magellan-data-reveals-volcanic-activity-on-venus/',
  },
  earth: {
    clue: 'A layer containing the dust of a disaster',
    little: 'At the same place in the rock story, people all over Earth found a thin layer of dust. It helped solve the mystery of what happened to the last giant dinosaurs.',
    junior: 'The layer marking the end of the Cretaceous is unusually rich in iridium. Shocked minerals and tiny droplets of once-melted rock are further clues. The age of the huge buried Chicxulub crater agrees with the age of this layer.',
    teen: 'A single metal-rich layer would not establish the full cause on its own. The crater, the minerals changed by extreme pressure, the widespread deposits and the timing together make the impact case strong. They do not mean that every organism died at once or that volcanic activity played no role.',
    source: 'https://naturalhistory.si.edu/exhibits/david-h-koch-hall-fossils-deep-time',
  },
  mars: {
    clue: 'Reading a dried-up lake from its rocks',
    little: 'A robot found signs that water once flowed into a lake on Mars. The water went away, but some of the rocks it left are still there.',
    junior: 'At Jezero crater an old river channel opens into a fan-shaped delta. Pictures from orbit show the shape. On the ground, Perseverance found tilted layers and boulders that reveal different kinds of flows, from quieter lake conditions to powerful floods.',
    teen: 'Layer geometry and grain sizes constrain water transport and changing lake levels. They establish past environments worth testing for habitability. They do not show that life ever existed there.',
    source: 'https://science.nasa.gov/mission/mars-2020-perseverance/science-highlights/',
  },
  jupiter: {
    clue: 'Weighing what we cannot see',
    little: 'There is no ground to land on at Jupiter. Juno can still learn about what is inside by feeling tiny changes in Jupiter’s pull.',
    junior: 'As Juno flies by, Earth-based antennas measure very small shifts in its radio signal caused by changes in its speed. Jupiter’s uneven gravity reveals how mass is spread out, including clues about how deep its winds run.',
    teen: 'Juno’s gravitational measurements favour models in which heavier material is spread through a region instead of being confined to a small, sharply bounded core. Several formation or mixing histories can fit: an impact is one proposed explanation, not an observed event.',
    source: 'https://science.nasa.gov/mission/juno/',
  },
  saturn: {
    clue: 'Are the rings older than the dinosaurs?',
    little: 'Saturn’s rings are made mostly of ice. Space dust slowly dirties that ice, so its brightness is a clue about how long the rings have been there.',
    junior: 'During its last orbits, Cassini flew between the planet and the rings. Its motion helped weigh the rings. Other measurements estimated how fast dark dust falls in. Those clues often point to bright rings younger than Saturn itself.',
    teen: 'Inferred ages depend on how rings spread, recycle ice and retain incoming contamination. Even a good dust measurement cannot tell us a unique starting age or whether the ice originally came from a moon.',
    source: 'https://science.nasa.gov/mission/cassini/science/rings/',
  },
  uranus: {
    clue: 'A ring spotted by a blinking star',
    little: 'A star blinked before Uranus hid it. It blinked again after Uranus moved away. Those little blinks gave away invisible rings.',
    junior: 'In 1977 astronomers watched Uranus pass in front of a distant star. Matching dips in brightness on each side showed that narrow material orbits Uranus. Voyager 2 later photographed those rings.',
    teen: 'A stellar occultation measures where light passes through or is blocked by the ring system. Converting timing into distance lets scientists measure narrow rings that are hard to photograph directly. An occultation does not explain Uranus’s huge tilt.',
    source: 'https://science.nasa.gov/uranus/facts/',
  },
  neptune: {
    clue: 'Find a planet before you see it',
    little: 'Uranus kept turning up a little away from where people expected. Scientists worked out where something else must be tugging on it, and then found Neptune there.',
    junior: 'John Couch Adams and Urbain Le Verrier independently calculated that a more distant planet could account for errors in the predicted position of Uranus. In 1846, Johann Galle and Heinrich d’Arrest observed Neptune near Le Verrier’s prediction.',
    teen: 'The discovery compared a model with precise sky positions, made a prediction, then checked it at a telescope. The real orbit later differed from parts of the initial prediction. Matching the location was enough to discover the planet, not enough to know all its properties.',
    source: 'https://science.nasa.gov/neptune/neptune-facts/',
  },
});
