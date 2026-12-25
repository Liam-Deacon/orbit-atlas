// Points of interest on Earth, by chapter. Chapter ids are the EARTH_STAGES ids.
//
// Honesty rules, checked by tests/points-data.test.js:
// - 'site'    evidence somebody collected. The pin is where it was FOUND, on
//             today's map. We never give an ancient latitude or longitude.
// - 'concept' an idea or a kind of place with no known location. It sits in open
//             ocean so that it cannot be mistaken for a real site.
// - 'mapped'  a real place today. 'example' is one of many such places.
//
// summary is for ages 5 to 7, detail for 8 and up, evidence is the Science note.
// Coordinates are rounded to about 0.1 degree: enough for a drawn globe only.

import { EARTH_SCIENCE, earthTopic } from '../earth-science/manifest.js';
import { dynamicEarthPoints } from './dynamic-earth.js';
import { LINKS } from './links.js';

const TODAY = 'today';
/** A `topic` is a Dynamic Earth article. The pin links to it and can be listed by its theme. */
const reads = (topic) => (topic ? { topic, route: Object.freeze([EARTH_SCIENCE, topic]), routeLabel: `Read: ${earthTopic(topic).name}` } : {});
const make = (kind, placement) => (id, [lat, lon], chapters, short, title, { topic, ...copy }) =>
  Object.freeze({ id, kind, placement, anchor: Object.freeze({ lat, lon }), chapters, short, title, ...reads(topic), ...copy });
const place = make('landmark', 'mapped');
const site = make('evidence', 'site');
const debated = make('debated', 'site');
const idea = make('idea', 'concept');
const setting = make('setting', 'concept');

export const EARTH_POINTS = Object.freeze([
  // ---- Earth today: moving plates, oceans and living places ------------------------
  place('mid-atlantic-ridge', [64.3, -21.1], [TODAY], 'Atlantic Ridge', 'Where the seafloor pulls apart', {
    topic: 'plates', found: 'Iceland, on the Mid-Atlantic Ridge', priority: 1,
    summary: 'Two giant pieces of Earth are slowly moving apart here. Melted rock rises and fills the gap.',
    detail: 'The Mid-Atlantic Ridge is a chain of undersea mountains where two plates separate by a few centimetres a year. New ocean floor forms along it. In Iceland the ridge rises above the sea, so you can walk between the plates.',
    evidence: 'Seafloor rocks get older with distance from the ridge on both sides, and carry matching magnetic stripes. That pattern is a key test of seafloor spreading.',
    source: LINKS.plates,
  }),
  place('mariana-trench', [11.3, 142.2], [TODAY], 'Deepest ocean', 'The Mariana Trench', {
    topic: 'plates', found: 'Challenger Deep, western Pacific Ocean', priority: 1,
    summary: 'This is the deepest known part of the ocean. The highest mountain would fit inside it, under water.',
    detail: 'Here one plate of ocean floor bends and sinks under another. The deepest part, the Challenger Deep, is nearly 11 kilometres down. The plate that sinks is old, cold and heavy.',
    evidence: 'Depth comes from sonar and from pressure measured by vehicles that reached the bottom. Results differ by tens of metres because sound speed changes with temperature, salt and pressure.',
    source: LINKS.deepest, more: [LINKS.plates],
  }),
  place('san-andreas', [35.1, -119.7], [TODAY], 'San Andreas Fault', 'Plates sliding side by side', {
    topic: 'earthquakes', found: 'California, USA',
    summary: 'Two pieces of Earth’s crust slide past each other here. When they slip suddenly, the ground shakes.',
    detail: 'At the San Andreas Fault the Pacific Plate moves northwest past the North American Plate. Nothing is built or swallowed at this kind of boundary, but locked parts store strain and release it as earthquakes.',
    evidence: 'Offset streams, fences and rocks record the slip. The motion is a long-term average of a few centimetres a year. It does not predict the date of the next earthquake.',
    source: LINKS.plates,
  }),
  place('hawaii', [19.4, -155.3], [TODAY], 'Hawaiʻi', 'A volcano far from any plate edge', {
    topic: 'volcanoes', found: 'Kīlauea, Hawaiʻi. The island is too small for this simplified map.',
    summary: 'Hot rock rises from deep below and makes volcanoes. That is how these islands grew.',
    detail: 'Most volcanoes sit at the edges of plates. Hawaiʻi is in the middle of one. Hot rock rises from below while the Pacific Plate slides over it, so the islands form a line, with the youngest at one end.',
    evidence: 'The islands and underwater mountains get steadily older to the northwest. How deep the rising rock comes from is still studied with earthquake waves.',
    source: LINKS.hotspots,
  }),
  place('ring-of-fire', [35.4, 138.7], [TODAY], 'Ring of Fire', 'Mount Fuji and the Ring of Fire', {
    topic: 'volcanoes', found: 'Japan',
    summary: 'Many volcanoes stand around the Pacific Ocean like beads on a necklace. Fuji is one of them.',
    detail: 'Around much of the Pacific, ocean plates sink below their neighbours. Water carried down helps the hot rock above to melt, and volcanoes grow. The same sinking plates cause many of the world’s largest earthquakes.',
    evidence: 'Earthquakes trace the sinking plates as sloping sheets hundreds of kilometres deep. The “ring” is a pattern of many separate boundaries, not one connected volcano.',
    source: LINKS.ringOfFire,
  }),
  place('andes', [-20, -68], [TODAY], 'Andes', 'Mountains above a sinking plate', {
    topic: 'plates', found: 'The central Andes, South America',
    summary: 'The seafloor slides under South America here. The land above was pushed up into tall mountains.',
    detail: 'The Nazca Plate sinks beneath the South American Plate along a deep trench offshore. The edge of the continent has been squeezed, thickened and lifted into the Andes, with a line of volcanoes among them.',
    evidence: 'The offshore trench, deepening earthquakes and volcano chain together show a plate going down. Compare the Himalaya, where two continents collide and neither sinks easily.',
    source: LINKS.plates,
  }),
  place('east-africa', [-2.5, 36], [TODAY], 'East African Rift', 'A continent beginning to split', {
    topic: 'plates', found: 'Kenya and Tanzania',
    summary: 'The land is very slowly stretching here. Long valleys and volcanoes show where.',
    detail: 'East Africa is being pulled apart, opening long valleys with volcanoes and lakes. If the stretching goes on for many millions of years, the sea could flood in. Not every rift gets that far; some stop.',
    evidence: 'Satellite positioning measures the stretching at millimetres a year. A new ocean is a possible future, not a forecast.',
    source: LINKS.rift,
  }),
  place('pacific', [-8, -128], [TODAY], 'Pacific Ocean', 'The biggest ocean', {
    topic: 'water', found: 'The South Pacific Ocean', priority: 3,
    summary: 'The Pacific is the biggest ocean. It covers about a third of Earth!',
    detail: 'The Pacific holds about half of the free water on Earth. It is slowly shrinking, as its floor sinks into trenches around the edge faster than the Atlantic is widening on the other side of the world.',
    evidence: 'Area comes from mapping, and volume from depth surveys. Much of the seafloor has only been mapped in coarse detail from satellites.',
    source: LINKS.biggestOcean,
  }),
  place('great-barrier-reef', [-18.3, 147.7], [TODAY], 'Great Barrier Reef', 'A reef built by tiny animals', {
    found: 'Queensland, Australia',
    summary: 'Tiny animals called corals built this reef. It is so big that it can be seen from space.',
    detail: 'The Great Barrier Reef stretches for more than 2,000 kilometres. Corals live with algae inside them that make food from sunlight, so reefs grow in shallow, clear, warm water. Hotter seas can make corals lose those partners, which is called bleaching.',
    evidence: 'Drilled reef cores show growth pausing and moving as sea level changed. Aerial and underwater surveys track modern bleaching.',
    source: LINKS.reef,
  }),
  place('amazon', [-2.3, -62], [TODAY], 'Amazon', 'The Amazon rainforest', {
    topic: 'water', found: 'Central Amazon, Brazil',
    summary: 'A huge, wet forest full of life. Monkeys, frogs, river dolphins and giant trees all live here.',
    detail: 'The Amazon is one of the richest places on Earth for different kinds of living things. Flooded forests, lakes and river channels make many separate homes. The trees also send water back into the air, which falls again as rain.',
    evidence: 'Species counts are estimates. Many insects, fungi and microbes here have never been named.',
    source: LINKS.amazon,
  }),
  place('lost-city', [30.1, -42.1], [TODAY], 'Deep-sea vents', 'Life around hot vents', {
    found: 'Lost City vent field, Atlantic Ocean',
    summary: 'Warm water comes out of the deep seafloor. Tiny living things feed on it in total darkness.',
    detail: 'At vents, seawater reacts with hot or fresh rock and comes back out carrying chemicals. Microbes use those chemicals for energy instead of sunlight, and other life feeds on them. At Lost City the warm, alkaline water has built tall white towers of carbonate.',
    evidence: 'Living vents show that life can run on chemical energy. They are one reason scientists test vents as a possible starting place for life. They do not show that life did start there.',
    source: LINKS.vents, more: [LINKS.whereLife],
  }),
  place('antarctic-ice', [-75.1, 123.4], [TODAY], 'Ancient ice', 'Old air trapped in ice', {
    topic: 'ice', found: 'Dome C, Antarctica',
    summary: 'This ice is very, very old. Tiny bubbles inside hold air from long ago.',
    detail: 'Snow piled up for hundreds of thousands of years and squeezed into ice. Scientists drill long cores and measure the air in the bubbles. The record covers about 800,000 years of ice ages and warm spells.',
    evidence: 'Bubbles are direct samples of old air. Carbon dioxide today is higher than anywhere in that ice-core record.',
    source: LINKS.climate,
  }),
  place('shark-bay', [-26.4, 114.2], [TODAY, 'first-life'], 'Living mats', 'Living stromatolites in Shark Bay', {
    found: 'Hamelin Pool, Western Australia', priority: 3,
    summary: 'These lumpy rocks are built by tiny living things. Rocks like them grew long, long ago too.',
    detail: 'Mats of microbes trap grains and help minerals form, building up stromatolites layer by layer. They do well here because the water is too salty for most animals that would graze on them. They are living relatives of an ancient way of life, not leftovers from billions of years ago.',
    evidence: 'Watching living mats lets geologists test which layered shapes need life and which can form without it. That comparison matters most for the oldest, most altered rocks.',
    source: LINKS.sharkBay, more: [LINKS.manyPlaces],
  }),
  ...dynamicEarthPoints(place),

  // ---- Earth is born ------------------------------------------------------------------
  setting('magma-ocean', [-10, -150], ['formation'], 'Melted surface', 'An ocean of melted rock', {
    scene: 'formation', priority: 1,
    summary: 'Young Earth was so hot that its surface melted.',
    detail: 'Crashes, sinking iron and radioactive elements heated the growing planet. After a giant collision, much of the surface may have been molten. This was a whole-planet stage, so no single spot is right for the pin.',
    evidence: 'Magma oceans are inferred from chemistry and collision models. Their depth and how long they lasted are uncertain, because no rock survives from that time.',
    source: LINKS.moon, more: [LINKS.earth],
  }),
  site('canyon-diablo', [35, -111], ['formation'], 'Meteorite clock', 'The meteorite that dated Earth', {
    found: 'Near Meteor Crater, Arizona, USA', age: 'Measured age about 4.55 billion years', priority: 1,
    summary: 'A piece of space rock helped scientists work out how old Earth is.',
    detail: 'Clair Patterson measured lead in meteorites, including pieces of the Canyon Diablo meteorite, in the 1950s. They formed at about the same time as the planets, so they work like a clock for Earth. The answer was about 4.55 billion years.',
    evidence: 'The meteorite itself landed only about 50,000 years ago. It is the material that is ancient, not the crater. Later work gives 4.54 billion years, within about 1%.',
    source: LINKS.earthAge,
  }),

  // ---- The first oceans ---------------------------------------------------------------
  site('jack-hills', [-26.2, 117], ['first-oceans'], 'Oldest crystals', 'Crystals older than any rock', {
    found: 'Jack Hills, Western Australia', age: 'Up to about 4.4 billion years old', priority: 1,
    summary: 'Tiny crystals found here are the oldest bits of Earth we know. They hint that there was water.',
    detail: 'These zircon crystals are smaller than grains of sand, and the oldest is about 4.4 billion years old. They wore out of their first rocks and ended up in much younger ones. Their chemistry suggests that some of the rock they grew from had met liquid water.',
    evidence: 'Uranium turning into lead dates the crystals. Heavy oxygen in them points to water altering their source rocks. It does not show how large the oceans were.',
    source: LINKS.zircon,
  }),
  site('acasta', [65.2, -115.6], ['first-oceans'], 'Oldest rock', 'One of the oldest rocks', {
    found: 'Acasta River, northwest Canada', age: 'About 4.0 billion years old',
    summary: 'This is some of the oldest rock that anyone has found on Earth.',
    detail: 'The Acasta Gneiss began as melted rock underground about 4 billion years ago, and was later squeezed and heated. Older crust did exist, but plate movements, weather and impacts have destroyed nearly all of it.',
    evidence: 'Zircons in the rock give the date. Claims of older rocks elsewhere in Canada are still argued over, because different dating methods disagree.',
    source: LINKS.earthAge,
  }),
  setting('first-seas', [8, -175], ['first-oceans'], 'First seas', 'Rain fills the first seas', {
    scene: 'first-oceans',
    summary: 'As Earth cooled, water could gather into the first seas.',
    detail: 'Once the surface was cool enough, steam in the air could fall as rain. There may have been only small volcanic islands poking out. Nobody has a map of these oceans.',
    evidence: 'Ancient zircons support early liquid water. How much land and sea there was comes from models that disagree.',
    source: LINKS.zircon, more: [LINKS.astrobiology],
  }),

  // ---- Where did life begin, and the first life we can find ---------------------------
  idea('warm-pools', [4, -160], ['first-oceans', 'first-life'], 'Idea: warm pools', 'Idea: warm pools at the water’s edge', {
    scene: 'first-oceans', priority: 1,
    summary: 'Maybe life began in a warm pool that kept drying out and filling up. Nobody knows for sure.',
    detail: 'In a shallow pool, water dries up and comes back again and again. That can squeeze simple chemicals together and help them link into longer chains. Tides or rain could refill it, and sunlight could add energy. This is one idea, and it has not been proved.',
    evidence: 'Wet and dry cycles do link some building blocks of RNA and proteins in laboratories. Strong ultraviolet light and the shortage of early land are problems to solve. Hot spring deposits show that such places existed by about 3.5 billion years ago, not that life started in one.',
    source: LINKS.whereLife, more: [LINKS.emerge, LINKS.hotSpring],
  }),
  idea('vent-origin', [-30, -122], ['first-oceans', 'first-life'], 'Idea: deep vents', 'Idea: warm vents on the seafloor', {
    priority: 1,
    summary: 'Maybe life began deep in the sea, where warm water flows out of the rock. Nobody knows for sure.',
    detail: 'At some seafloor vents, warm water rich in hydrogen seeps through tiny pores in the rock. The difference between that water and the sea could have powered early chemistry, a bit like a battery. This is one idea, and it has not been proved.',
    evidence: 'Modern vents are full of microbes that live on chemical energy, and some old branches of the tree of life do this. A problem is that seawater dilutes chemicals and tends to break long chains apart.',
    source: LINKS.whereLife, more: [LINKS.emerge, LINKS.vents],
  }),
  site('strelley-pool', [-21.1, 119.4], ['first-life'], 'Strelley Pool', 'Ancient microbe mounds', {
    found: 'Pilbara, Western Australia', age: 'About 3.4 billion years old', scene: 'first-life', priority: 1,
    summary: 'Layers in this rock were built by tiny living things, near an ancient shore.',
    detail: 'The Strelley Pool rocks hold rows of cones and domes that look like stromatolites, the mounds made by mats of microbes. They formed in shallow water on the edge of the land. This is some of the best evidence for early life. It tells us that life was here by then, not that life began here.',
    evidence: 'Several mound shapes repeat across kilometres and change with water depth, which is hard to explain without life. The rock formed about a billion years after Earth, so any true beginning is probably missing.',
    source: LINKS.strelley, more: [LINKS.reefPaper],
  }),
  site('moodies', [-25.9, 31], ['first-life'], 'Tidal mats', 'Microbe mats on a tidal shore', {
    found: 'Barberton, South Africa', age: 'About 3.2 billion years old',
    summary: 'Slimy mats of microbes once grew on a sandy shore where the tide came in and out.',
    detail: 'These sandstones were laid down by tides. Wrinkles and rolled-up edges in the layers show that sticky microbial mats held the sand together. It is a rare look at life on a real coastline 3.2 billion years ago.',
    evidence: 'Tidal layering shows the setting, and the wrinkled textures match those made by mats on tidal flats today. The microbes that made them cannot be identified.',
    source: LINKS.tidalMats,
  }),
  site('tumbiana', [-21.9, 120.4], ['first-life'], 'Tumbiana mounds', 'Domes built by microbes', {
    found: 'Fortescue Group, Western Australia', age: 'About 2.7 billion years old',
    summary: 'Microbes made these round, layered domes in shallow water.',
    detail: 'The Tumbiana stromatolites are well preserved, with fine layers and branching shapes. Scientists debate whether the water was a lake or an arm of the sea. Early life was not only a seaside story.',
    evidence: 'Minerals and tiny textures inside the layers support a living origin. Some microbes here may already have used sunlight, but which kind of photosynthesis is uncertain.',
    source: LINKS.tumbiana,
  }),
  debated('isua', [65.2, -50], ['first-life'], 'Debated traces', 'Is this older life, or just squashed rock?', {
    found: 'Isua, southwest Greenland', age: 'About 3.7 billion years old',
    summary: 'Some scientists see signs of life in this very old rock. Others are not so sure.',
    detail: 'In 2016 a team described small cone shapes here as 3.7-billion-year-old stromatolites. In 2018 another team looked at them in 3D and argued that squeezing made the shapes. If they are real, they are older than the Australian mounds.',
    evidence: 'These rocks were heated and stretched, which can copy or erase signs of life. Two papers read the same outcrop in opposite ways, so the atlas marks this as debated.',
    source: LINKS.isuaFor, more: [LINKS.isuaAgainst],
  }),

  // ---- Oxygen changes the world -------------------------------------------------------
  setting('oxygen-shallows', [-12, -140], ['oxygen'], 'Sunlit shallows', 'Microbes that made oxygen', {
    scene: 'oxygen', priority: 1,
    summary: 'Tiny green microbes in sunny water made oxygen, the gas we breathe.',
    detail: 'Cyanobacteria use sunlight, water and carbon dioxide to make food, and give off oxygen. Sunlight only reaches the top of the sea, so shallow water and the sea surface were good places for them. We know the kind of place, not one starting spot.',
    evidence: 'Oxygen-making photosynthesis had to exist before the air changed about 2.4 billion years ago. How long before is debated, by hundreds of millions of years.',
    source: LINKS.oxygenReview,
  }),
  site('hamersley', [-22.5, 118.3], ['oxygen'], 'Striped iron', 'Iron that settled out of the sea', {
    found: 'Hamersley Range, Western Australia', age: 'About 2.5 billion years old', priority: 1,
    summary: 'These red stripes are made of iron that once floated in the sea.',
    detail: 'Early oceans held a lot of dissolved iron. When it met oxygen, or was used by some microbes, it turned into rusty minerals and sank. Layer after layer became banded iron, which people now mine for steel.',
    evidence: 'Banded iron shows that the deep sea was short of oxygen and rich in iron. It does not by itself prove free oxygen, since some microbes can rust iron without it.',
    source: LINKS.oxygenReview,
  }),
  site('huronian', [46.4, -82.6], ['oxygen'], 'Rust record', 'Rocks that record the change', {
    found: 'North of Lake Huron, Canada', age: 'About 2.45 to 2.2 billion years old',
    summary: 'Old rocks here were not rusty. Younger ones turned red, because the air had changed.',
    detail: 'The older river gravels here contain grains that would have rusted away in air with oxygen. Higher up, the layers turn red. In between, the Great Oxidation Event had begun.',
    evidence: 'A second clue is a sulfur isotope pattern that needs almost oxygen-free air. It fades out worldwide around this time, showing that oxygen crossed a very low threshold.',
    source: LINKS.sulfur, more: [LINKS.oxygenReview],
  }),
  site('gunflint', [48.8, -87.3], ['oxygen'], 'Tiny fossils', 'Microbes you can see in stone', {
    found: 'Gunflint rocks, Ontario, Canada', age: 'About 1.9 billion years old', priority: 3,
    summary: 'Under a microscope, this rock shows tiny threads and balls. They are ancient microbes!',
    detail: 'Glassy rock called chert sealed microbes in place about 1.9 billion years ago. When scientists described them in the 1950s and 1960s, they showed that life’s record goes back far before animals.',
    evidence: 'Cell-like shapes, carbon chemistry and the setting all agree here. The same three tests are used for older claims, where the shapes are much less clear.',
    source: LINKS.gunflint,
  }),
  site('roper', [-15, 134], ['oxygen'], 'Complex cells', 'Cells with a skeleton inside', {
    found: 'Roper Group, northern Australia', age: 'About 1.5 billion years old',
    summary: 'These tiny fossils were bigger and fancier cells. Your cells belong to the same big group.',
    detail: 'Some fossils here have arms and patterned walls that simple bacteria do not make. They were eukaryotes, which keep their DNA in a nucleus. Animals, plants, fungi and seaweeds are all eukaryotes.',
    evidence: 'Complex walls suggest an inner skeleton, a eukaryote feature. Fossils from about 1.65 billion years ago are widely accepted as eukaryotes. Older claims are uncertain.',
    source: LINKS.roper,
  }),
  site('red-alga', [73.5, -93.5], ['oxygen'], 'First seaweed', 'A seaweed with many cells', {
    found: 'Somerset Island, Arctic Canada', age: 'About 1.05 billion years old',
    summary: 'This was a tiny seaweed made of many cells joined together.',
    detail: 'Bangiomorpha looks very much like a red seaweed that is alive today. Its cells did different jobs: some held on to the seabed and others made new seaweeds. That makes it an early example of a body with many cells.',
    evidence: 'It is among the oldest fossils placed confidently in a living group. Its age was measured in 2018 from the rocks around it.',
    source: LINKS.redAlga,
  }),

  // ---- Snowball Earth -----------------------------------------------------------------
  site('namibia-ice', [-19.2, 13.8], ['snowball'], 'Ice, then heat', 'Ice rocks under hot-sea rocks', {
    found: 'Northwest Namibia', age: 'About 635 million years old', scene: 'snowball', priority: 1,
    summary: 'Stones dropped by ice sit just below rock made in a warm sea.',
    detail: 'Rubble left by glaciers is covered here by a thick layer of carbonate, the kind of rock that forms in warm water. The jump suggests that a deep freeze ended quickly and was followed by great heat.',
    evidence: 'The same pair of layers is found on many continents. Carbon dioxide from volcanoes, building up under the ice, is the leading explanation for the thaw.',
    source: LINKS.snowball,
  }),
  site('elatina', [-31.3, 138.6], ['snowball'], 'Tropical ice', 'Glaciers near the equator', {
    found: 'Flinders Ranges, South Australia', age: 'About 640 million years old', priority: 1,
    summary: 'There was ice here, even though this land was in the hot part of the world back then.',
    detail: 'Magnetic minerals in these icy sediments show that they formed close to the equator. If there was ice at sea level in the tropics, most of the planet was probably frozen. The land has moved since, so the pin shows where the rocks are now.',
    evidence: 'Ancient magnetism gives latitude but not longitude. Whether an open belt of water survived near the equator is still debated.',
    source: LINKS.snowballReview,
  }),
  idea('melt-refuge', [-15, -145], ['snowball'], 'Idea: refuges', 'Idea: where life held on', {
    summary: 'Tiny living things stayed alive somewhere. Maybe in little pools on top of the ice.',
    detail: 'Microbes and algae survived the big freeze. They may have lived in meltwater ponds, cracks in the ice, patches of open sea or near vents. Similar ponds on Antarctic ice are full of life today.',
    evidence: 'Survival is certain, since their relatives are alive now. Which refuges mattered most is not known.',
    source: LINKS.snowballReview,
  }),

  // ---- The first big animals ----------------------------------------------------------
  site('mistaken-point', [46.6, -53.2], ['ediacaran'], 'Mistaken Point', 'A seafloor buried by ash', {
    found: 'Newfoundland, Canada', age: 'About 565 million years old', scene: 'ediacaran', priority: 1,
    summary: 'Ash from a volcano covered soft creatures on the deep seafloor. Their shapes are still there.',
    detail: 'Hundreds of leaf-shaped fossils lie where they lived, in water too deep for sunlight. They could not have been plants. Volcanic ash buried them and also lets scientists date them.',
    evidence: 'Zircons in the ash give the age. The size and spacing of the fossils show how they grew and spread. How many were true animals is still studied.',
    source: LINKS.mistakenPoint,
  }),
  site('ediacara-hills', [-30.8, 138.1], ['ediacaran'], 'Ediacara Hills', 'The hills that named an age', {
    found: 'South Australia', age: 'About 550 million years old', priority: 1,
    summary: 'Soft, flat animals left their prints in the sand here.',
    detail: 'In 1946 Reg Sprigg noticed round and quilted shapes in these sandstones. They are prints of soft-bodied creatures from before shells and bones. The whole Ediacaran Period is named after the hills.',
    evidence: 'Sand settling over microbial mats made the moulds. Some fossils sit beside trails, which is direct evidence of animals that moved.',
    source: LINKS.siEarlyLife,
  }),
  site('white-sea', [65.5, 39.8], ['ediacaran'], 'Animal chemistry', 'The fossil that kept its fat', {
    found: 'White Sea coast, Russia', age: 'About 558 million years old',
    summary: 'A flat fossil called Dickinsonia still held tiny traces that only animals make.',
    detail: 'For decades nobody was sure what Dickinsonia was. In 2018 scientists found that a film on the fossil was made from cholesterol-like molecules, while the rock around it held algae molecules. That is strong evidence for an animal.',
    evidence: 'Cholesterol-type steroids are typical of animals. The test works only where the rock was never heated much, so few sites can be checked this way.',
    source: LINKS.dickinsonia,
  }),

  // ---- The Cambrian explosion ---------------------------------------------------------
  site('burgess-shale', [51.4, -116.5], ['cambrian'], 'Burgess Shale', 'Soft animals saved by mud', {
    found: 'British Columbia, Canada', age: 'About 508 million years old', scene: 'cambrian', priority: 1,
    summary: 'Mud buried these sea animals so well that you can see their legs, eyes and guts.',
    detail: 'The Burgess Shale keeps soft parts that normally rot away. Many of its animals look strange, but most turn out to be early cousins of groups alive today. The site is now high in the mountains, although the animals lived under the sea.',
    evidence: 'Soft-bodied sites show how much ordinary shell fossils miss. They are snapshots, so they do not record the exact moment a group first appeared.',
    source: LINKS.burgess,
  }),
  site('chengjiang', [24.7, 102.9], ['cambrian'], 'Chengjiang', 'An even older crowd of animals', {
    found: 'Yunnan, China', age: 'About 518 million years old', priority: 1,
    summary: 'Many kinds of sea animals lived here, even some of our own very distant cousins.',
    detail: 'Chengjiang is about 10 million years older than the Burgess Shale. It has early arthropods, worms and some of the oldest known relatives of animals with backbones. Animal life was already varied.',
    evidence: 'Finding similar animals in China and Canada shows that they were spread around the world, not found in one unusual sea.',
    source: LINKS.chengjiang,
  }),
  site('fortune-head', [47.1, -55.8], ['cambrian'], 'Burrow marker', 'Where the Cambrian officially starts', {
    found: 'Fortune Head, Newfoundland, Canada', age: 'About 539 million years old',
    summary: 'Wiggly burrows in this cliff show animals starting to dig in new ways.',
    detail: 'Geologists use this cliff as the world’s reference point for the start of the Cambrian. Below the line are simple trails. Above it, burrows twist and branch in three dimensions.',
    evidence: 'Burrows record what bodies could do even when the animal itself left no fossil. The date comes from ash layers in other places that match this level.',
    source: LINKS.ics,
  }),
  setting('cambrian-shelves', [-5, -150], ['cambrian'], 'Shallow seas', 'Seas that flooded the land', {
    summary: 'Warm, shallow water spread over the land. It made lots of new places to live.',
    detail: 'Sea level rose and covered the edges of the continents. These sunlit shelves offered food, shelter and room for many ways of life. Higher oxygen and the first big hunters probably helped too.',
    evidence: 'Cambrian marine rocks lie on top of much older land surfaces on several continents. The causes of the “explosion” are still debated, and several may have worked together.',
    source: LINKS.siOcean,
  }),

  // ---- Life moves onto land -----------------------------------------------------------
  site('rhynie', [57.3, -2.8], ['ashore'], 'Rhynie chert', 'A tiny garden turned to stone', {
    found: 'Aberdeenshire, Scotland', age: 'About 407 million years old', priority: 1,
    summary: 'A hot spring turned small plants and bugs to stone. We can still see their cells.',
    detail: 'Water from hot springs flooded a patch of early plants and sealed them in silica. The rock holds plants without true leaves, fungi living inside them, and small arthropods. It shows a whole community on land.',
    evidence: 'Thin slices of the rock reveal single cells. The fungi in the plants suggest that partnerships at the root helped life spread onto land.',
    source: LINKS.rhynie,
  }),
  site('zachelmie', [51, 20.7], ['ashore'], 'Early footprints', 'Footprints older than Tiktaalik', {
    found: 'Zachełmie, Poland', age: 'About 390 million years old',
    summary: 'Something with four legs may have walked across the mud here.',
    detail: 'These trackways are older than the best-known fish with leg-like fins. If four-limbed animals made them, the first walkers appeared earlier than their bones suggest, in shallow water by the sea.',
    evidence: 'Some researchers think that fish could have made the marks. Trackways and skeletons do not always tell the same story, because both are rare.',
    source: LINKS.tracks,
  }),
  site('cairo-forest', [42.3, -74], ['ashore'], 'Oldest forest', 'The roots of an ancient forest', {
    found: 'Cairo, New York, USA', age: 'About 386 million years old',
    summary: 'Tree roots left marks in the ground here. It was one of the first forests.',
    detail: 'The bed of an old quarry shows wide networks of roots, some more than ten metres long. Trees with deep roots broke up rock, made soil and pulled carbon dioxide from the air.',
    evidence: 'The root shapes match Archaeopteris, a tree with roots much like modern ones. Forests may have helped cool the climate later in the Devonian.',
    source: LINKS.cairo,
  }),
  site('tiktaalik', [77.2, -86.3], ['ashore'], 'Tiktaalik', 'A fish that could prop itself up', {
    found: 'Ellesmere Island, Arctic Canada', age: 'About 375 million years old', scene: 'ashore', priority: 1,
    summary: 'This fish had strong fins, a bit like arms. It could push itself up in shallow water.',
    detail: 'Scientists predicted that a fish between fins and feet would be found in river rocks of this age, went looking, and found Tiktaalik in 2004. It had scales and fins, along with a neck and wrist-like bones.',
    evidence: 'It is a close cousin of the first four-limbed animals, not proven to be their direct ancestor. The rocks are in the Arctic now, but formed in a warm place.',
    source: LINKS.tiktaalik,
  }),

  // ---- Giant swamps -------------------------------------------------------------------
  site('joggins', [45.7, -64.4], ['coal-forest'], 'Joggins cliffs', 'Reptiles in hollow tree stumps', {
    found: 'Nova Scotia, Canada', age: 'About 315 million years old', scene: 'coal-forest', priority: 1,
    summary: 'One of the first reptiles was found inside an old tree stump here.',
    detail: 'The cliffs show one buried forest above another, with trunks still standing. Small reptiles called Hylonomus were found inside hollow stumps. Eggs that did not need water helped their kind live away from ponds.',
    evidence: 'Upright trees mean fast burial. Whether the animals fell into the stumps or sheltered in them is still discussed.',
    source: LINKS.joggins,
  }),
  site('appalachian-coal', [40, -80], ['coal-forest'], 'Coal swamps', 'A swamp you can burn', {
    found: 'Appalachian coalfields, USA', age: 'About 310 million years old',
    summary: 'Plants from a giant swamp were buried here. Over a very long time they became coal.',
    detail: 'Layers of dead swamp plants were buried faster than they could rot. Heat and pressure turned them into coal. Burning it today puts carbon from ancient air back into our air.',
    evidence: 'Coal keeps leaves, bark and spores that identify the trees. Similar coal lies in Europe, which sat beside North America then.',
    source: LINKS.siDeepTime,
  }),
  site('vaal-ice', [-28.4, 24.3], ['coal-forest'], 'Southern ice', 'Ice scratches in a hot place', {
    found: 'Vaal River valley, South Africa', age: 'About 300 million years old',
    summary: 'Ice once scraped over this rock, even though it is hot and dry here now.',
    detail: 'While swamps grew near the equator, ice covered the lands around the South Pole. Its marks are found in Africa, South America, India and Australia. Put those lands back together and the marks join up.',
    evidence: 'Alfred Wegener used mismatches like this to argue that continents move. His idea was accepted only decades later, once seafloor spreading was found.',
    source: LINKS.wegener,
  }),

  // ---- Pangaea and the Great Dying ----------------------------------------------------
  site('glossopteris', [-84, 165], ['permian'], 'Antarctic leaves', 'Leaves from an ice-free Antarctica', {
    found: 'Beardmore Glacier area, Antarctica', age: 'About 255 million years old',
    summary: 'Trees once grew in Antarctica! We have found their leaves in the rock.',
    detail: 'The same tongue-shaped leaves, called Glossopteris, turn up in Antarctica, India, Africa, South America and Australia. Heavy seeds could not cross wide oceans, so the lands were probably joined.',
    evidence: 'Members of Captain Scott’s last expedition carried these fossils with them in 1912. Matching plants on far-apart lands became key evidence for moving continents.',
    source: LINKS.wegener,
  }),
  site('siberian-traps', [67, 95], ['permian'], 'Siberian Traps', 'Eruptions that changed the world', {
    found: 'Siberia, Russia', age: 'About 252 million years old', scene: 'great-dying', priority: 1,
    summary: 'So much lava poured out here that the air and sea went bad all over the world.',
    detail: 'Lava covered an area larger than western Europe. It baked coal and salt underground and released huge amounts of gas. The world grew hot, and the sea lost oxygen and became more acidic.',
    evidence: 'Precise dates put the main eruptions just before and during the extinction. The matching time is strong evidence, and the ocean chemistry fits.',
    source: LINKS.permianDates, more: [LINKS.siExtinction],
  }),
  site('meishan', [31.1, 119.7], ['permian'], 'The Great Dying', 'The layer where life almost stopped', {
    found: 'Meishan, China', age: '251.9 million years old', priority: 1,
    summary: 'Below one thin layer there are lots of sea fossils. Above it there are very few.',
    detail: 'This quarry holds the official boundary between the Permian and Triassic. Ash layers date the greatest known extinction to a window of perhaps 60,000 years. More than 80% of sea species may have been lost.',
    evidence: 'Uranium and lead in zircons date the ash on both sides. Percentages are estimates, because rare species are easily missed.',
    source: LINKS.permianDates,
  }),
  site('karoo', [-32, 24.5], ['permian'], 'Survivors', 'Lystrosaurus, the survivor', {
    found: 'Karoo Basin, South Africa', age: 'About 252 million years old',
    summary: 'A tusked, pig-sized animal lived through the disaster and spread far and wide.',
    detail: 'The Karoo rocks record life on land before and after the Great Dying. Lystrosaurus became one of the commonest animals afterwards. Its bones are also found in India and Antarctica, which were joined to Africa.',
    evidence: 'How suddenly land animals disappeared, and exactly when, is less certain than for the sea.',
    source: LINKS.siDeepTime, more: [LINKS.usgsPlates],
  }),

  // ---- Dinosaurs ----------------------------------------------------------------------
  site('ischigualasto', [-30.1, -67.9], ['jurassic'], 'Early dinosaurs', 'Some of the first dinosaurs', {
    found: 'San Juan, Argentina', age: 'About 230 million years old', priority: 1,
    summary: 'The first dinosaurs were small. Some of the oldest ones we know were found here.',
    detail: 'Early dinosaurs such as Eoraptor and Herrerasaurus lived here in the Triassic Period. They were not yet in charge: crocodile relatives and other reptiles were far more common.',
    evidence: 'Volcanic ash dates the layers. Close relatives from elsewhere suggest that the dinosaur line split off some millions of years earlier.',
    source: LINKS.ischigualasto,
  }),
  site('palisades', [41, -73.9], ['jurassic'], 'Atlantic opens', 'Lava from the birth of the Atlantic', {
    found: 'Palisades cliffs, New York and New Jersey, USA', age: 'About 201 million years old',
    summary: 'The land tore open here, and hot melted rock came up. An ocean was starting.',
    detail: 'As Pangaea split, lava erupted in what are now North America, South America, Africa and Europe. The timing matches the extinction at the end of the Triassic. Dinosaurs then took over many of the empty roles.',
    evidence: 'Matching rocks with matching dates now sit on both sides of the Atlantic. Released carbon dioxide is the leading link between the lava and the extinction.',
    source: LINKS.triassicDates,
  }),
  site('dinosaur-monument', [40.4, -109.3], ['jurassic'], 'Jurassic giants', 'A river full of giant bones', {
    found: 'Utah and Colorado, USA', age: 'About 150 million years old', scene: 'jurassic', priority: 1,
    summary: 'A river buried lots of dinosaurs here, even huge ones with long necks.',
    detail: 'Bones of Stegosaurus, Allosaurus and giant sauropods piled up in an old river bed. You can still see hundreds of them in the rock wall.',
    evidence: 'Rivers gather bones from many places and years, so animals found together did not always live together.',
    source: LINKS.dinosaurPark,
  }),
  site('solnhofen', [48.9, 11], ['jurassic'], 'Archaeopteryx', 'Feathers in fine limestone', {
    found: 'Solnhofen, Germany', age: 'About 150 million years old',
    summary: 'This animal had feathers like a bird, and teeth and claws like a dinosaur.',
    detail: 'Still, salty lagoons kept the finest details of whatever sank into them. Archaeopteryx has wings and flight feathers, with teeth, clawed fingers and a long bony tail. Birds are living dinosaurs.',
    evidence: 'The first skeleton was described in 1861, two years after Darwin’s book. Whether it could fly well, glide or only flutter is still tested.',
    source: LINKS.archaeopteryx,
  }),

  // ---- Flowers, T. rex and an asteroid ------------------------------------------------
  site('chicxulub', [21.3, -89.5], [TODAY, 'cretaceous'], 'Chicxulub crater', 'Where the asteroid hit', {
    found: 'Yucatán, Mexico', age: '66 million years old', scene: 'impact', priority: 1,
    summary: 'A giant space rock hit here. After that, the big dinosaurs were gone.',
    detail: 'An asteroid about 10 kilometres wide made a crater roughly 180 kilometres across. It is buried under younger rock, half on land and half under the sea. Dust and soot dimmed the Sun around the world, and about three quarters of species died out.',
    evidence: 'Gravity surveys, drill cores, shocked quartz and a worldwide layer rich in iridium all agree. The role of India’s eruptions is still discussed.',
    source: LINKS.siExtinction,
  }),
  site('liaoning', [41.6, 120.8], ['cretaceous'], 'Fluffy dinosaurs', 'Dinosaurs with fluff and feathers', {
    found: 'Liaoning, China', age: 'About 125 million years old',
    summary: 'Some dinosaurs were fluffy! Their feathers show in the rock.',
    detail: 'Fine ash and lake mud preserved Sinosauropteryx with a coat of simple, hair-like feathers. It could not fly, so feathers probably first helped with warmth or display. Early flowering plants are found in the same rocks.',
    evidence: 'Tiny colour-bearing structures in some of these feathers let scientists estimate real colours, such as a striped tail.',
    source: LINKS.sinosauropteryx,
  }),
  site('hell-creek', [47.5, -107], ['cretaceous'], 'T. rex country', 'The last giant dinosaurs', {
    found: 'Montana, USA', age: 'About 68 to 66 million years old', scene: 'cretaceous',
    summary: 'T. rex and Triceratops lived here, right up to the end of their time.',
    detail: 'These rocks hold some of the last dinosaurs before the asteroid. Above the thin boundary layer, dinosaur bones stop, while small mammals, turtles and crocodile relatives carry on.',
    evidence: 'The impact layer lies within the rock sequence, which allows a before and after comparison in a single region.',
    source: LINKS.siDeepTime,
  }),
  site('stevns', [55.3, 12.4], ['cretaceous'], 'Fallout layer', 'A thin line of fallout', {
    found: 'Stevns Klint, Denmark', age: '66 million years old',
    summary: 'A thin dark line in this cliff is dust that fell after the big crash.',
    detail: 'White chalk made of tiny sea shells is cut by a dark clay layer only centimetres thick. It marks the extinction 66 million years ago, on the far side of an ocean from the crater.',
    evidence: 'The clay is rich in iridium, which is rare in Earth’s crust and commoner in asteroids. Sites like this led to the impact idea before the crater was recognised.',
    source: LINKS.stevns,
  }),
  site('deccan', [18.5, 74], ['cretaceous'], 'Deccan Traps', 'Volcanoes at the same time', {
    found: 'Western India', age: 'About 66 million years old',
    summary: 'Huge volcanoes were erupting here when the space rock hit.',
    detail: 'Stacked lava flows cover much of western India. They were erupting before, during and after the impact, and changed the climate. Most studies see the asteroid as the main killer.',
    evidence: 'Dates disagree slightly on how the biggest pulses line up with the impact, which is why the volcanoes’ share is still discussed.',
    source: LINKS.siExtinction,
  }),

  // ---- Mammals and people -------------------------------------------------------------
  site('messel', [49.9, 8.8], ['mammals'], 'Messel lake', 'Tiny horses with toes', {
    found: 'Messel, Germany', age: 'About 48 million years old', scene: 'mammals', priority: 1,
    summary: 'Little horses the size of dogs were found here. They had toes, not hooves like today.',
    detail: 'A deep lake in a warm forest preserved whole animals, some with fur and their last meals. Early horses, bats and primates lived here. Mammals had spread into many new ways of life within 20 million years of the asteroid.',
    evidence: 'Oxygen-poor lake mud slowed decay. Stomach contents show directly what the animals ate.',
    source: LINKS.messel,
  }),
  site('whale-valley', [29.3, 30], ['mammals'], 'Whale valley', 'Whales with little legs', {
    found: 'Wadi Al-Hitan, Egypt', age: 'About 40 to 37 million years old', priority: 1,
    summary: 'Whale bones lie in this desert. These whales still had tiny back legs!',
    detail: 'The ancestors of whales walked on land. Skeletons of Basilosaurus and Dorudon here show them after the move to the sea, with small hind limbs too weak for walking. The desert was a shallow sea then.',
    evidence: 'Ankle bones and DNA both link whales with hippos and other even-toed mammals. The fossils record the change in steps.',
    source: LINKS.whales,
  }),
  site('hadar', [11.1, 40.6], ['mammals'], 'Lucy', 'Lucy, who walked upright', {
    found: 'Hadar, Ethiopia', age: 'About 3.2 million years old', priority: 1,
    summary: 'Lucy was a very early relative of ours. She walked on two legs.',
    detail: 'Lucy belonged to Australopithecus afarensis. Her knee and hip show that she walked upright, although her brain was not much bigger than a chimpanzee’s. Walking came long before big brains.',
    evidence: 'About 40% of the skeleton was found. The human family is a branching bush, so Lucy may be a cousin rather than a direct ancestor.',
    source: LINKS.lucy,
  }),
  site('jebel-irhoud', [31.9, -8.9], ['mammals'], 'Early people', 'Some of the first of our species', {
    found: 'Jebel Irhoud, Morocco', age: 'About 300,000 years old',
    summary: 'People much like us lived here about 300,000 years ago.',
    detail: 'Fossils from this cave have faces like ours and longer, lower heads. With finds from other places, they suggest that our species developed across Africa instead of at one single spot.',
    evidence: 'Heated stone tools gave the date. Some researchers prefer to call these fossils close relatives of Homo sapiens.',
    source: LINKS.irhoud,
  }),
  site('la-brea', [34.1, -118.4], ['mammals'], 'Ice Age animals', 'Sabre-toothed cats in sticky tar', {
    found: 'Los Angeles, USA', age: 'Up to about 50,000 years old', scene: 'ice-age',
    summary: 'Big animals got stuck in sticky tar here. Sabre-toothed cats came after them and got stuck too.',
    detail: 'Natural asphalt trapped mammoths, giant sloths, dire wolves and Smilodon. Hunters outnumber plant eaters, probably because one trapped animal drew in many predators.',
    evidence: 'Radiocarbon dates cover tens of thousands of years, so this is not a single event. Climate and people both probably played a part in the later losses.',
    source: LINKS.labrea,
  }),
]);
