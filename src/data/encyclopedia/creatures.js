// Animals of Earth's past. `lived` is [first, last] in millions of years ago,
// rounded from known fossils, and the tests use it to make sure no animal is
// shown before its kind existed. Real ranges are probably a little longer.

export const CREATURES = Object.freeze([
  // Ediacaran
  { id: 'charnia', name: 'Charnia', kind: 'Frond-shaped Ediacaran organism, probably an animal', lived: [570, 550], size: 'Most about 15 to 60 cm tall', fact: 'It looked like a fern but lived too deep for sunlight. A schoolgirl, Tina Negus, spotted one in England in 1956.' },
  { id: 'dickinsonia', name: 'Dickinsonia', kind: 'Flat, quilted early animal', lived: [560, 550], size: 'A few mm to 1.4 m long', fact: 'Traces of cholesterol in one fossil are strong evidence that it was an animal.' },
  { id: 'kimberella', name: 'Kimberella', kind: 'Possible early mollusk relative', lived: [558, 550], size: 'Up to 15 cm long', fact: 'Scratches beside its fossils look like marks made while it scraped food from the seabed.' },
  { id: 'spriggina', name: 'Spriggina', kind: 'Early animal, family unknown', lived: [555, 550], size: 'About 3 to 5 cm long', fact: 'It seems to have a front end, which hints at an animal that moved forward.' },
  // Cambrian
  { id: 'trilobite', name: 'Trilobites', kind: 'Armored relatives of insects and crabs', lived: [521, 252], size: 'Most 3 to 10 cm, some over 70 cm', fact: 'They had some of the first complex eyes, with lenses made of crystal. More than 20,000 kinds are known.' },
  { id: 'anomalocaris', name: 'Anomalocaris', kind: 'Swimming hunter', lived: [518, 500], size: 'About 40 cm long', fact: 'Its arm, mouth and body were once thought to be three different animals.' },
  { id: 'hallucigenia', name: 'Hallucigenia', kind: 'Relative of velvet worms', lived: [518, 505], size: 'Up to 5 cm long', fact: 'Scientists first drew it upside down, walking on its spikes.' },
  { id: 'opabinia', name: 'Opabinia', kind: 'Five-eyed swimmer', lived: [508, 505], size: 'About 4 to 7 cm long', fact: 'It had five eyes and a grabbing claw on a bendy tube.' },
  { id: 'pikaia', name: 'Pikaia', kind: 'Early relative of animals with backbones', lived: [508, 505], size: 'About 4 cm long', fact: 'It had a stiff rod along its body, a bit like the start of a backbone.' },
  // Ordovician to Devonian
  { id: 'cameroceras', name: 'Cameroceras', kind: 'Shelled relative of squid', lived: [470, 445], size: 'Several meters long, exact size uncertain', fact: 'It had a long, straight shell shaped like a party hat. Older books made it far too big.' },
  { id: 'pterygotus', name: 'Pterygotus', kind: 'Sea scorpion', lived: [430, 390], size: 'Up to about 1.75 m long', fact: 'It belonged to a family that included the largest arthropods ever.' },
  { id: 'dunkleosteus', name: 'Dunkleosteus', kind: 'Armored fish', lived: [382, 359], size: 'Perhaps 3.5 to 4 m, once thought much longer', fact: 'It had no true teeth. Sharp plates of bone did the biting.' },
  { id: 'tiktaalik', name: 'Tiktaalik', kind: 'Fish with a neck and strong fins', lived: [375, 372], size: 'Up to about 2.7 m long', fact: 'Its fins had wrist-like bones, so it could prop itself up in shallow water.' },
  // Carboniferous
  { id: 'arthropleura', name: 'Arthropleura', kind: 'Giant millipede relative', lived: [345, 290], size: 'Up to about 2.6 m long', fact: 'It is the largest land arthropod we know of. It was probably a plant eater.' },
  { id: 'hylonomus', name: 'Hylonomus', kind: 'One of the earliest reptiles', lived: [318, 315], size: 'About 20 cm long', fact: 'Its fossils were found inside hollow tree stumps in Nova Scotia.' },
  { id: 'meganeura', name: 'Meganeura', kind: 'Giant relative of dragonflies', lived: [305, 299], size: 'Wings about 65 to 70 cm across', fact: 'It was one of the biggest flying insects ever.' },
  // Permian
  { id: 'dimetrodon', name: 'Dimetrodon', kind: 'Sail-backed hunter', lived: [295, 272], size: 'Up to about 4 m long', fact: 'It was not a dinosaur. It is closer to you than to any dinosaur.' },
  { id: 'inostrancevia', name: 'Inostrancevia', kind: 'Saber-toothed relative of mammals', lived: [259, 252], size: 'Up to about 3 m long', fact: 'It was a top hunter just before the greatest extinction of all.' },
  { id: 'lystrosaurus', name: 'Lystrosaurus', kind: 'Tusked plant eater, a mammal relative', lived: [254, 247], size: 'From piglet-sized up to about 2.5 m long', fact: 'It lived through the great extinction and then became one of the most common land animals.' },
  // Jurassic, including the very end of the Triassic
  { id: 'morganucodon', name: 'Morganucodon', kind: 'Tiny early mammal relative', lived: [205, 165], size: 'About 10 cm long without its tail', fact: 'It was the size of a mouse, and probably came out at night while dinosaurs slept.' },
  { id: 'brachiosaurus', name: 'Brachiosaurus', kind: 'Giant long-necked dinosaur', lived: [154, 150], size: 'About 18 to 21 m long', fact: 'Its front legs were longer than its back legs, so it could reach high leaves.' },
  { id: 'allosaurus', name: 'Allosaurus', kind: 'Meat-eating dinosaur', lived: [155, 145], size: 'About 8.5 m long, some longer', fact: 'One Stegosaurus plate has a bite that matches the mouth of Allosaurus.' },
  { id: 'stegosaurus', name: 'Stegosaurus', kind: 'Plated, plant-eating dinosaur', lived: [155, 145], size: 'Up to about 9 m long', fact: 'Its plates may have been for showing off or for controlling heat. Its tail spikes were for fighting.' },
  { id: 'archaeopteryx', name: 'Archaeopteryx', kind: 'Feathered dinosaur close to birds', lived: [151, 148], size: 'About 50 cm long', fact: 'It had wings and feathers, but also teeth, claws and a long bony tail.' },
  // Cretaceous
  { id: 'mosasaurus', name: 'Mosasaurus', kind: 'Giant sea lizard', lived: [82, 66], size: 'Up to about 13 m or more', fact: 'It was not a dinosaur. Its closest living relatives are lizards and snakes.' },
  { id: 'tyrannosaurus', name: 'Tyrannosaurus rex', kind: 'Giant meat-eating dinosaur', lived: [68, 66], size: 'About 12 to 13 m long', fact: 'It lived closer in time to you than to Stegosaurus.' },
  { id: 'triceratops', name: 'Triceratops', kind: 'Three-horned dinosaur', lived: [68, 66], size: 'About 8 to 9 m long', fact: 'Healed scars on its frill suggest that it fought with others of its own kind.' },
  { id: 'quetzalcoatlus', name: 'Quetzalcoatlus', kind: 'Giant flying reptile', lived: [68, 66], size: 'Wings about 10 to 11 m across', fact: 'It was as tall as a giraffe, and one of the biggest animals ever to fly.' },
  // After the dinosaurs
  { id: 'eohippus', name: 'Eohippus', kind: 'Early horse relative', lived: [56, 48], size: 'About 60 cm long', fact: 'It was the size of a small dog and had four toes on each front foot.' },
  { id: 'basilosaurus', name: 'Basilosaurus', kind: 'Early whale', lived: [41, 34], size: 'About 15 to 20 m long', fact: 'It still had tiny back legs, left over from ancestors that walked on land.' },
  { id: 'paraceratherium', name: 'Paraceratherium', kind: 'Giant hornless rhinoceros relative', lived: [34, 23], size: 'About 4.8 m tall at the shoulder', fact: 'It was one of the largest land mammals that ever lived.' },
  { id: 'hyaenodon', name: 'Hyaenodon', kind: 'Meat-eating mammal, not a true hyena', lived: [38, 17], size: 'From fox-sized to lion-sized', fact: 'Its whole family has died out and left no living relatives.' },
  { id: 'smilodon', name: 'Smilodon', kind: 'Saber-toothed cat', lived: [2.5, 0.01], size: 'About as long as a lion, but much heavier', fact: 'Its front teeth could be 28 cm long. It was not closely related to tigers.' },
  { id: 'mammoth', name: 'Woolly mammoth', kind: 'Hairy relative of elephants', lived: [0.7, 0.004], size: 'About 3 m tall', fact: 'The last ones lived on Wrangel Island, after the first pyramids were built in Egypt.' },
  // Today
  { id: 'human', name: 'Humans', kind: 'Our own species, Homo sapiens', lived: [0.3, 0], size: 'Most adults about 1.5 to 1.9 m tall', fact: 'The oldest known fossils of our species are from Africa, about 300,000 years old.' },
  { id: 'elephant', name: 'African savanna elephant', kind: 'The largest land animal alive', lived: [0.5, 0], size: 'Up to about 4 m tall', fact: 'It can hear very low rumbles from other elephants kilometers away.' },
  { id: 'blue-whale', name: 'Blue whale', kind: 'The largest animal known', lived: [1.5, 0], size: 'Up to about 30 m long', fact: 'It is heavier than any dinosaur we know of, and it eats tiny shrimp-like krill.' },
]);

const byId = new Map(CREATURES.map((item) => [item.id, item]));
export const getCreature = (id) => byId.get(id) ?? null;

/** Did this animal's kind exist at any point between two dates, in millions of years ago? */
export const livedDuring = ({ lived: [first, last] }, { from, to }) => first >= to && last <= from;

const plain = (value) => value.toLocaleString('en-US', { maximumFractionDigits: 1 });
/** 0.3 becomes "300,000 years ago", 68 becomes "68 million years ago". */
export function yearsAgo(millions) {
  if (millions === 0) return 'today';
  if (millions >= 1000) return `${(millions / 1000).toLocaleString('en-US', { maximumFractionDigits: 2 })} billion years ago`;
  if (millions < 1) return `${plain(Math.round(millions * 1e6))} years ago`;
  return `${plain(millions)} million years ago`;
}
export function livedText({ lived: [first, last] }) {
  if (last === 0) return `From at least ${yearsAgo(first)} until today`;
  if (first < 1000 && last >= 1) return `About ${plain(first)} to ${plain(last)} million years ago`;
  return `About ${yearsAgo(first).replace(' ago', '')} to ${yearsAgo(last)}`;
}
