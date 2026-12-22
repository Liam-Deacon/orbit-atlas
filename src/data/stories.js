// Two step-by-step stories. Each step has three reading depths and an evidence
// label, so settled science and open questions are never blurred together.

const NASA = 'https://science.nasa.gov';

export const EVIDENCE = Object.freeze({
  strong: 'Strong evidence',
  leading: 'Leading idea',
  open: 'Still a mystery',
});

export const STORIES = [
  {
    id: 'sun-future',
    name: 'The Sun’s Future',
    kind: 'Story in 5 steps',
    about: 'sun',
    stage: 'sunStory',
    swatch: ['#ffe9a8', '#ff7a2e', '#8d1c0a'],
    shape: 'star',
    visualNote: 'Sizes, colors and timing are simplified.',
    sources: [
      { title: 'NASA: Sun Facts', url: `${NASA}/sun/facts/` },
      { title: 'NASA: Stars', url: `${NASA}/universe/stars/` },
    ],
    steps: [
      {
        id: 'today', title: 'A steady star', when: 'Today',
        swatch: ['#fff3c4', '#ffb52e', '#e8590c'], scale: 0.62,
        little: 'The Sun is about halfway through its life. It will keep shining for a very, very long time.',
        junior: 'The Sun is about 4.6 billion years old. It is turning hydrogen into helium in its core, and it has enough fuel for about 5 billion more years.',
        teen: 'The Sun is on the main sequence, where outward pressure from core fusion balances gravity. Ages of the oldest meteorite grains and models of the Sun’s interior agree on about 4.6 billion years.',
        evidence: { level: 'strong', text: 'Meteorite ages, sound waves inside the Sun and observations of other stars all fit together.' },
      },
      {
        id: 'brighter', title: 'Slowly brighter', when: 'Over the next billion years or so',
        swatch: ['#fffbe6', '#ffc34d', '#f07a1b'], scale: 0.68,
        little: 'Very slowly, the Sun gets brighter. Far in the future, Earth will become too hot for oceans.',
        junior: 'The Sun brightens by about 10% every billion years. Long before it runs out of fuel, Earth will probably be too warm for liquid oceans.',
        teen: 'As helium builds up, the core contracts and heats, so fusion speeds up. Climate models suggest Earth could lose its surface water in roughly 1 to 2 billion years, though clouds and geology make the timing uncertain.',
        evidence: { level: 'leading', text: 'The brightening is well understood. When Earth’s oceans would be lost is much less certain.' },
      },
      {
        id: 'red-giant', title: 'Red giant', when: 'In about 5 billion years',
        swatch: ['#ffc48a', '#f0502a', '#7d120b'], scale: 1,
        little: 'The Sun will puff up into a giant red star. It will probably swallow Mercury and Venus.',
        junior: 'When hydrogen in the core runs out, the Sun will swell to more than 100 times its present width. Mercury and Venus will probably be swallowed. Nobody is sure whether Earth will be too.',
        teen: 'Fusion moves to a shell around the core and the outer layers expand and cool. Mass loss should widen Earth’s orbit, while tidal drag pulls it inward. Models disagree on which effect wins, so whether Earth is engulfed remains uncertain.',
        evidence: { level: 'leading', text: 'We see many stars like this. What happens to Earth is an open question.' },
      },
      {
        id: 'nebula', title: 'Letting go', when: 'After the red giant stage',
        swatch: ['#e8fff8', '#4fc7b8', '#7c3b8c'], scale: 0.9,
        little: 'The Sun gently blows its outside layers into space. They make a glowing cloud.',
        junior: 'The Sun will shed its outer layers as a glowing shell called a planetary nebula. The name is confusing: it has nothing to do with planets. It is not a supernova, because the Sun is far too light to explode that way.',
        teen: 'Strong winds strip the envelope and the exposed hot core lights up the gas for only tens of thousands of years. A core-collapse supernova needs a star of roughly 8 or more solar masses, so the Sun will never have one. How bright the Sun’s own nebula would be is debated.',
        evidence: { level: 'strong', text: 'Telescopes have found thousands of these shells. The exact look of the Sun’s is unknown.' },
      },
      {
        id: 'white-dwarf', title: 'White dwarf', when: 'For billions of years after that',
        swatch: ['#ffffff', '#b9dcff', '#4d77b8'], scale: 0.24,
        little: 'A tiny, hot, white star is left behind. It will slowly cool down, like a glowing coal.',
        junior: 'The leftover core will be a white dwarf: about as wide as Earth, but holding around half the Sun’s mass. It will no longer make energy, so it will just cool and fade.',
        teen: 'The carbon–oxygen core will be held up by electron degeneracy pressure. On its own it cannot explode; it will radiate stored heat for many billions of years. Sirius B is a real white dwarf you can visit in Deep Space.',
        evidence: { level: 'strong', text: 'White dwarfs are common, and their sizes and cooling have been measured.' },
      },
    ],
  },
  {
    id: 'moon-origin',
    name: 'How the Moon Formed',
    kind: 'Story in 5 steps',
    about: 'moon',
    stage: 'moonStory',
    swatch: ['#ffe2c2', '#c8553a', '#2c1b22'],
    shape: 'sphere',
    visualNote: 'Sizes, distances and timing are simplified.',
    sources: [
      { title: 'NASA: How the Moon Formed', url: `${NASA}/moon/formation/` },
      { title: 'NASA: Earth’s Moon', url: `${NASA}/moon/` },
    ],
    steps: [
      {
        id: 'two-worlds', title: 'Two young worlds', when: 'About 4.5 billion years ago',
        swatch: ['#e2a77f', '#87432f', '#24161a'], scale: 0.7,
        little: 'Long, long ago, Earth was new. Scientists think another young world came very close.',
        junior: 'Scientists call the other world Theia. It may have been about the size of Mars. The young solar system was crowded, and big crashes were common.',
        teen: 'Theia is a proposed impactor, not an observed object. Many models make it about as massive as Mars, but others use a smaller or a larger body. Where it formed is unknown, though chemistry hints that it may have come from the inner solar system.',
        evidence: { level: 'leading', text: 'Theia fits the clues well, but its size and birthplace are not settled.' },
      },
      {
        id: 'impact', title: 'The giant impact', when: 'Over a few hours',
        swatch: ['#fff3c0', '#ff7a2a', '#6e1810'], scale: 0.85,
        little: 'In the leading idea, the worlds hit. Crash! The heat was enough to melt rock.',
        junior: 'The crash melted much of the young Earth and threw hot rock into space. A slanted hit helps explain why Earth and the Moon move the way they do.',
        teen: 'A glancing blow can account for the system’s angular momentum and the Moon’s small iron core. Alternatives include faster hits on a rapidly spinning Earth, near-equal bodies, or several smaller impacts.',
        evidence: { level: 'leading', text: 'A giant impact is the best-supported explanation. The speed, angle and number of impacts are debated.' },
      },
      {
        id: 'debris', title: 'A ring of hot rock', when: 'Hours to years later',
        swatch: ['#ffd49a', '#d9582b', '#3b1a18'], scale: 0.8,
        little: 'The crash may have sent hot bits of rock around and around Earth.',
        junior: 'Melted and vaporized rock spread out around Earth. Much of it fell back down, but some stayed in orbit and became the building material for the Moon.',
        teen: 'Many moderately volatile elements are depleted, but melt inclusions preserve some lunar water. Oxygen and titanium isotope ratios are remarkably Earth-like in many samples. Mixing, an impactor with similar starting material, and different impact geometries are competing explanations.',
        evidence: { level: 'open', text: 'Why Earth and the Moon are so alike chemically is still being worked out.' },
      },
      {
        id: 'gathering', title: 'The Moon comes together', when: 'Maybe hours, maybe far longer',
        swatch: ['#ffe0b8', '#b5684a', '#392625'], scale: 0.5,
        little: 'The pieces stuck together and made one new ball: our Moon!',
        junior: 'Gravity gathered the hot rock into the Moon. One computer model shows it could happen in just hours. Other models take months, years or longer.',
        teen: 'High-resolution simulations published by NASA and Durham University researchers in 2022 could place a Moon-like body straight into orbit within hours. Other work favors slower growth from a disk. The young Moon was then covered by a deep magma ocean.',
        evidence: { level: 'open', text: 'How quickly the Moon formed is not known.' },
      },
      {
        id: 'today', title: 'Cooling and drifting', when: 'From then until now',
        swatch: ['#f1ede4', '#a9a59d', '#4c4a49'], scale: 0.42,
        little: 'The Moon cooled down and got its craters. Every year it moves a tiny bit farther away.',
        junior: 'The Moon formed much closer to Earth than it is now. It is still moving away, about 3.8 centimeters a year, which is close to how fast your fingernails grow.',
        teen: 'Light minerals floated in the magma ocean to build the pale crust, a history read from Apollo samples. Laser reflectors measure today’s recession rate. That rate has varied over time as Earth’s oceans and continents changed.',
        evidence: { level: 'strong', text: 'Moon rocks record the melting, and lasers measure the drift.' },
      },
    ],
  },
];

export function getStory(id) {
  return STORIES.find((story) => story.id === id) ?? null;
}
