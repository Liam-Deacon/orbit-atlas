// Life on Earth, from an unknown beginning to today. No DOM.
//
// from and to are millions of years ago. They show when each change happened, or
// the range of dates scientists argue over. `level` uses the EVIDENCE names from
// stories.js: strong, leading or open. `stage` is an EARTH_STAGES id and `points`
// are ids from points/earth.js. science = teen text plus `evidence`.

import { LINKS } from './points/links.js';

export const EARTH_AGE = 4540;

const step = (id, copy) => Object.freeze({ id, ...copy });

export const LIFE_STEPS = Object.freeze([
  step('origin', {
    title: 'Life begins, somewhere', when: 'Some time between about 4.4 and 3.5 billion years ago', from: 4400, to: 3500,
    stage: 'first-oceans', level: 'open', picture: { drawing: 'origin-places' }, points: ['warm-pools', 'vent-origin', 'jack-hills'],
    little: 'Long ago, simple chemicals somehow became the first tiny living thing. Nobody knows how. Nobody knows where. It is a real mystery!',
    junior: 'Living things copy themselves. At some point, chemistry on the young Earth crossed a line and began to do that. Two leading ideas are warm pools that kept drying out, and warm vents on the seafloor. Scientists test both in laboratories. Neither has been proved.',
    teen: 'No rock records the first living thing. Water was probably present by about 4.4 billion years ago, and convincing fossils appear by about 3.5 billion years ago, so life began in between. Pools at the edge of land offer wet and dry cycles that link small molecules into chains. Vents offer steady chemical energy and tiny mineral pores. Other ideas include ice and rock underground, and more than one setting may have mattered.',
    evidence: 'All living things share a genetic code, which points to a common ancestor. That ancestor was already complex, so it was not the first life. Laboratories have made building blocks of RNA, proteins and membranes under several early-Earth conditions. Nobody has gone from simple chemicals to a cell.',
    sources: [LINKS.emerge, LINKS.whereLife, LINKS.zircon],
  }),
  step('microbes', {
    title: 'The first life we can find', when: 'By about 3.5 billion years ago', from: 3500, to: 3000,
    stage: 'first-life', level: 'strong', picture: { scene: 'first-life' }, points: ['strelley-pool', 'moodies', 'isua', 'shark-bay'],
    little: 'The oldest signs of life were left by microbes. They were too small to see, but together they built bumpy rocks.',
    junior: 'Microbes lived together in slimy mats. The mats trapped sand and helped minerals form, layer on layer, and built mounds called stromatolites. Some of the oldest are in Western Australia, in rocks from shallow water. You can visit living ones at Shark Bay.',
    teen: 'Mounds, layered textures and chemistry in rocks 3.5 to 3.2 billion years old in Australia and South Africa are widely accepted as signs of life. They formed in shallow seas, on tidal flats and near hot springs. This is life that was already established. Claims from 3.7 billion years ago or older are debated.',
    evidence: 'Layered rock can form without life, so geologists look for several clues that agree: shape, setting, carbon chemistry and tiny textures. The best sites pass most of these tests. We are seeing the oldest life that was preserved, not the oldest that lived.',
    sources: [LINKS.strelley, LINKS.reefPaper, LINKS.tidalMats, LINKS.isuaAgainst],
  }),
  step('photosynthesis', {
    title: 'Making food from sunlight and water', when: 'Before 2.4 billion years ago, perhaps by 3 billion', from: 3000, to: 2400,
    stage: 'oxygen', level: 'leading', picture: { drawing: 'mat-section' }, points: ['oxygen-shallows', 'tumbiana'],
    little: 'Some microbes learned to make food from sunlight and water. They gave off oxygen, the gas you breathe.',
    junior: 'Early microbes used light in simpler ways that made no oxygen. Then cyanobacteria found a way to split water. Water and sunlight were everywhere, so they could live almost anywhere bright. Oxygen was their waste gas.',
    teen: 'Oxygen-making photosynthesis needs two light-catching systems working together, and seems to have evolved only once, in the ancestors of cyanobacteria. Plants and algae later gained it by taking cyanobacteria into their cells. When it began is uncertain: chemical hints of brief oxygen appear before the lasting rise 2.4 billion years ago.',
    evidence: 'Studies of cyanobacteria genes suggest an origin before the Great Oxidation Event, though the dates carry wide error bars. Traces of metals released by oxygen hint at local “whiffs” of it, and are still argued over.',
    sources: [LINKS.oxygenReview, LINKS.firstOxygen, LINKS.tumbiana],
  }),
  step('oxygen', {
    title: 'Oxygen builds up in the air', when: 'About 2.4 to 2.1 billion years ago', from: 2400, to: 2100,
    stage: 'oxygen', level: 'strong', picture: { scene: 'oxygen' }, points: ['huronian', 'hamersley'],
    little: 'Tiny microbes made so much oxygen that the air changed. Iron in the rocks went rusty red!',
    junior: 'At first, iron in the sea and gases from volcanoes used up the oxygen. When there was more than they could take, it began to stay in the air. This is called the Great Oxidation Event. The amount was still far below what you breathe today.',
    teen: 'A sulfur isotope pattern that only forms in almost oxygen-free air fades from the rocks, and red, rusted soils appear. Living things had changed the whole planet. Oxygen was probably harmful to many microbes, but it also made it possible to get far more energy from food.',
    evidence: 'The sulfur signal shows that oxygen passed a tiny threshold, far below one percent of today’s level. Levels after that probably rose, fell and stayed low for more than a billion years.',
    sources: [LINKS.sulfur, LINKS.oxygenReview],
  }),
  step('complex-cells', {
    title: 'Cells move in together', when: 'By about 1.65 billion years ago', from: 2100, to: 1650,
    stage: 'oxygen', level: 'strong', picture: { drawing: 'cell-partnership' }, points: ['roper'],
    little: 'One tiny cell moved in with another, and they became a team. Your body is made from cells like that.',
    junior: 'Bigger cells called eukaryotes keep their DNA in a nucleus. Inside them are mitochondria, which release energy from food. Mitochondria were once bacteria that lived on their own! Later, some of these cells also took in cyanobacteria, and their descendants became seaweeds and plants.',
    teen: 'This teamwork is called endosymbiosis. Mitochondria still have their own small loop of DNA, and it matches a group of bacteria. The host belonged to a branch of archaea. Animals, plants, fungi and many single-celled creatures all descend from that partnership.',
    evidence: 'Gene family trees support the bacterial origin of mitochondria and chloroplasts very strongly. The order of events is less clear: did the nucleus or the mitochondria come first? The date is also uncertain, because fossils only give a latest possible time.',
    sources: [LINKS.mitochondria, LINKS.roper],
  }),
  step('many-cells', {
    title: 'Bodies made of many cells', when: 'Seaweeds by about 1 billion years ago, animals by about 575 million', from: 1050, to: 539,
    stage: 'ediacaran', level: 'strong', picture: { scene: 'ediacaran' }, points: ['red-alga', 'mistaken-point', 'ediacara-hills', 'white-sea'],
    little: 'Cells joined up and shared the work. That made seaweeds, and later the first soft animals.',
    junior: 'In a body, different cells do different jobs. A red seaweed called Bangiomorpha was doing this about 1 billion years ago. Large, soft animals show up much later, after the great freezes called Snowball Earth. They had no bones, shells or teeth.',
    teen: 'Living as many cells evolved separately in animals, plants, fungi and several kinds of algae. Simple threads of joined cells may go back about 1.6 billion years. Large Ediacaran creatures appear by about 575 million years ago. Some were animals, and others are still hard to place.',
    evidence: 'Genes suggest that animals began well before their first clear fossils. Small, soft bodies rarely fossilise, so that gap is expected. Whether rising oxygen set off large animals is debated.',
    sources: [LINKS.redAlga, LINKS.joinedCells, LINKS.mistakenPoint, LINKS.dickinsonia],
  }),
  step('explosion', {
    title: 'The Cambrian explosion', when: 'About 539 to 515 million years ago', from: 539, to: 515,
    stage: 'cambrian', level: 'strong', picture: { scene: 'cambrian' }, points: ['fortune-head', 'chengjiang', 'burgess-shale', 'cambrian-shelves'],
    little: 'Lots of new sea animals appeared. They had legs, shells and eyes. It was not a real bang!',
    junior: 'In around 20 million years, most of the main groups of animals show up as fossils. Some hunted, so others grew shells, spikes and good eyes. It is called an explosion because it was quick for Earth’s history.',
    teen: 'Hard parts, burrows and complex eyes spread as seas flooded the edges of the continents. Oxygen, sea chemistry, new genes for building bodies, and hunters chasing prey may each have played a part. The groups themselves had begun to split earlier.',
    evidence: 'Some of the suddenness is real and some comes from shells, which fossilise easily. Sites that keep soft bodies, such as Chengjiang and the Burgess Shale, help to separate the two.',
    sources: [LINKS.siOcean, LINKS.chengjiang, LINKS.burgess],
  }),
  step('land', {
    title: 'Life spreads over the land', when: 'Plants by about 470 million years ago, four-legged animals by about 365 million', from: 470, to: 359,
    stage: 'ashore', also: 'coal-forest', level: 'strong', picture: { scene: 'ashore' }, points: ['rhynie', 'cairo-forest', 'zachelmie', 'tiktaalik'],
    little: 'Small plants grew on land first. Then came bugs. Later, some fish slowly turned into animals with legs.',
    junior: 'Microbes had lived on land for a long time, but plants changed everything. They made soil, shade and food. Small many-legged animals followed. Fish with strong fins lived in the shallows, and their relatives became the first four-legged animals.',
    teen: 'Living on land meant solving hard problems: drying out, standing up, and breeding without a pond. Plants grew waxy coats and spores, and teamed up with fungi. Limbs with toes evolved in animals that still lived in water, so legs were not first made for walking on land.',
    evidence: 'Spores show land plants by about 470 million years ago, before clear plant bodies. Trackways in Poland may be older than Tiktaalik, so the first walkers are still being dated.',
    sources: [LINKS.landPlants, LINKS.rhynie, LINKS.tiktaalik, LINKS.tracks],
  }),
  step('extinctions', {
    title: 'Five great extinctions', when: 'About 445, 372, 252, 201 and 66 million years ago', from: 445, to: 66,
    stage: 'permian', level: 'strong', picture: { drawing: 'big-five' }, points: ['siberian-traps', 'meishan', 'palisades', 'chicxulub'],
    little: 'Five times, most kinds of animals died out. Each time some lived on, and new kinds came after them.',
    junior: 'A mass extinction is when a large share of all species disappears in a short time. The worst was 252 million years ago, when huge eruptions overheated the world. The most famous was 66 million years ago, when an asteroid hit. Survivors spread into the empty places.',
    teen: 'The causes were not all the same. Cooling and falling seas are linked to the first, and loss of oxygen in the sea to the second. Vast eruptions fit the third and fourth, and an asteroid impact fits the fifth. Recovery took millions of years, and it changed which groups did well.',
    evidence: 'Loss is usually counted in groups of species found as sea fossils, so percentages are estimates. The dates for the last three are tight. Causes of the first two are less certain. Extinctions are happening fast today, but whether to call this a sixth mass extinction is debated.',
    sources: [LINKS.siExtinction, LINKS.permianDates, LINKS.triassicDates, LINKS.stevns],
  }),
  step('dinosaurs', {
    title: 'Dinosaurs, and the birds', when: 'From about 230 million years ago. Birds are still here.', from: 230, to: 66,
    stage: 'jurassic', level: 'strong', picture: { scene: 'jurassic' }, points: ['ischigualasto', 'dinosaur-monument', 'solnhofen', 'liaoning', 'hell-creek'],
    little: 'Dinosaurs lived for a very long time. One small, feathered kind became the birds you see today!',
    junior: 'The first dinosaurs were small. After an extinction 201 million years ago they spread over the world. Some became the largest animals ever to walk. The big ones died out 66 million years ago, but birds are dinosaurs too, so the family is still flying.',
    teen: 'Stegosaurus and Tyrannosaurus never met. More time separates them from each other than separates Tyrannosaurus from us. Feathers appeared before flight, probably for warmth and display. Archaeopteryx, about 150 million years ago, mixes bird and dinosaur features.',
    evidence: 'Hundreds of shared details of bone, along with feathers, nests and eggs, link birds to small meat-eating dinosaurs. Tiny pigment shapes in some feathers even show colour.',
    sources: [LINKS.siDeepTime, LINKS.archaeopteryx, LINKS.sinosauropteryx],
  }),
  step('mammals', {
    title: 'Mammals fill the gaps', when: 'Mostly in the last 66 million years', from: 66, to: 2.6,
    stage: 'mammals', level: 'strong', picture: { scene: 'mammals' }, points: ['messel', 'whale-valley'],
    little: 'With the giant dinosaurs gone, furry animals grew bigger. Some even went to live in the sea. Those are whales!',
    junior: 'Small mammals had lived beside the dinosaurs for more than 100 million years. After the asteroid, they spread out. Within about 20 million years there were bats, early horses, whales and primates. Later the world cooled and grasslands grew.',
    teen: 'The first mammal relatives date from the Triassic, so mammals are nearly as old as dinosaurs. Whales are a well-documented change: fossils show ancestors on land, then forms with smaller and smaller back legs. DNA shows that hippos are their closest living relatives.',
    evidence: 'Fossils show a rapid spread after 66 million years ago. DNA suggests that some modern groups began to split before it. Combining the two kinds of clock is active work.',
    sources: [LINKS.siDeepTime, LINKS.messel, LINKS.whales],
  }),
  step('people', {
    title: 'The human family', when: 'Our branch from about 7 million years ago, our species from about 300,000', from: 7, to: 0.0117,
    stage: 'mammals', level: 'strong', picture: { scene: 'ice-age' }, points: ['hadar', 'jebel-irhoud'],
    little: 'People are very new. If all of Earth’s time were one day, our species would arrive in the last six seconds.',
    junior: 'Humans did not come from chimpanzees. Both came from the same ancestors, who lived in Africa about 7 million years ago. Our relatives walked upright long before they had big brains. Our own species appeared in Africa about 300,000 years ago.',
    teen: 'The human family is a bush with many branches, not a ladder. Several human species lived at the same time, including Neanderthals and Denisovans. Most people alive today carry a little DNA from at least one of them, because the groups met and had children.',
    evidence: 'Fossils, stone tools and ancient DNA each cover different times and places. The split from chimpanzees is dated between about 9 and 6 million years ago. Early finds are few, and new ones often change the picture.',
    sources: [LINKS.siHumans, LINKS.lucy, LINKS.irhoud],
  }),
  step('today', {
    title: 'Life today', when: 'The last 11,700 years', from: 0.0117, to: 0,
    stage: 'today', level: 'strong', picture: { photo: 'earth' }, points: ['great-barrier-reef', 'amazon', 'lost-city', 'shark-bay'],
    little: 'Millions of kinds of living things share Earth with you. Every one of them is part of the same family!',
    junior: 'Trees, mushrooms, whales, germs and you all came from the same early life. Most living things are still microbes. They are in the soil, in the deep sea and inside you, and we could not live without them.',
    teen: 'Scientists have named around two million species, and there may be many millions more. The old ways of life are still here too: microbial mats at Shark Bay, and vent communities that run on chemical energy. People are now changing climate and habitats quickly, and what we protect will shape what comes next.',
    evidence: 'Estimates of the number of species differ widely, especially for microbes, fungi and insects. Shared genes and the shared genetic code are the strongest evidence that all known life is related.',
    sources: [LINKS.earth, LINKS.climate, LINKS.manyPlaces],
  }),
]);

/** Why early life did well at the coast, kept apart from the question of where life began. */
export const COAST = Object.freeze({
  id: 'coast',
  title: 'Why did early life do well at the coast?',
  picture: { drawing: 'coast-reasons' },
  points: ['strelley-pool', 'moodies', 'shark-bay', 'warm-pools'],
  stage: 'first-life',
  little: 'Shallow water was a good home for microbes. It was bright, and it was full of useful stuff washed off the land.',
  junior: 'Many of the oldest signs of life come from shallow water near land. Living microbial mats still like places like that. Here are some reasons why.',
  teen: 'Many of the oldest accepted traces of life formed in shallow seas, on tidal flats and near hot springs. Several features of the shoreline helped microbial mats to grow, and others helped their traces to last. Those are different things, and it is easy to mix them up.',
  reasons: Object.freeze([
    { title: 'Light', little: 'Sunlight reaches the bottom.', more: 'Sunlight fades quickly with depth. Microbes that live on light could cover a bright, shallow seabed. This only mattered once life could use light.' },
    { title: 'Food from the land', little: 'Rain washed good stuff into the sea.', more: 'Rain and rivers carry minerals such as phosphorus and iron off the rocks. Living things need them, and they are scarce in much of the open sea.' },
    { title: 'Tides that move', little: 'The tide brought fresh water every day.', more: 'Tides stir the water, bring supplies and carry waste away. They also wet and dry the shore, which made many small, different places to live.' },
    { title: 'Sand to build with', little: 'Sticky mats caught sand and grew into mounds.', more: 'Moving sand and mud stick to microbial mats. The mats grow up through each new layer, which builds stromatolites and seals in a record.' },
    { title: 'Rocks that lasted', little: 'We can still find those rocks today.', more: 'Shallow rocks on old continents can last for billions of years. Nearly all deep seafloor is less than about 200 million years old, because it sinks back into the Earth. Early life in the deep sea could have been common and left us almost nothing.' },
  ]),
  caution: Object.freeze({
    little: 'This does not tell us where life started. Nobody knows that yet!',
    more: 'This does not show that life began at the coast. It shows that microbes were living there by about 3.4 billion years ago, long after any beginning. Warm pools on land and vents in the deep sea are both still possible. The shore had dangers too: without an ozone layer, strong ultraviolet light reached the ground.',
  }),
  evidence: 'Tidal layers with mat textures from Barberton, South Africa, and reef-like mounds from Strelley Pool, Australia, place life at the shoreline directly. Tumbiana in Australia may have been a lake, and other early traces come from hot springs and deeper water, so the coast was one home among several.',
  sources: Object.freeze([LINKS.strelley, LINKS.reefPaper, LINKS.tidalMats, LINKS.whereLife, LINKS.manyPlaces, LINKS.plates]),
});

export const getLifeStep = (id) => LIFE_STEPS.find((item) => item.id === id) ?? null;

/** The latest change that had begun by an age in millions of years. */
export const lifeStepAt = (millionYearsAgo) => LIFE_STEPS.findLast((item) => item.from >= millionYearsAgo) ?? LIFE_STEPS[0];

/** The step to open from an Earth History chapter. */
export const lifeStepFor = (stage) => LIFE_STEPS.find((item) => item.stage === stage.id || item.also === stage.id) ?? lifeStepAt(stage.from);

/** Where a span sits on a bar of Earth's whole history, in percent from the left. */
export function lifeSpan({ from, to }) {
  const start = (1 - Math.min(from, EARTH_AGE) / EARTH_AGE) * 100;
  return { start, width: (1 - to / EARTH_AGE) * 100 - start };
}

/** Text for one reading level. Science adds the evidence note. */
export const lifeText = (item, level) => ({
  text: item[level === 'science' ? 'teen' : level],
  evidence: level === 'science' ? item.evidence : null,
});

/** What read-aloud says for a step. */
export function lifeSpeech(item, level) {
  const { text, evidence } = lifeText(item, level);
  return [item.title, item.when, text, evidence].filter(Boolean).map((part) => part.replace(/([^.!?…])$/, '$1.')).join(' ');
}

/** What read-aloud says for the coast page, including what it does not show. */
export function coastSpeech(level) {
  const { text, evidence } = lifeText(COAST, level);
  const short = level === 'little';
  return [COAST.title, text, ...COAST.reasons.map((reason) => `${reason.title}. ${short ? reason.little : reason.more}`),
    short ? COAST.caution.little : COAST.caution.more, evidence].filter(Boolean).join(' ');
}
