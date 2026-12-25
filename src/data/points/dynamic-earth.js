// Pins for the Dynamic Earth section: real events and places, on today's globe.
// earth.js explains the honesty rules and adds these to its own list.
//
// Each has a `topic`, an id from ../earth-science/manifest.js, which gives the pin its
// link to that article and its place in the list's Theme menu.

import { EARTH_SOURCES } from '../earth-science/sources.js';

const source = (key) => {
  const { title, url } = EARTH_SOURCES[key];
  return Object.freeze({ title, href: url });
};
const TODAY = ['today'];

export const dynamicEarthPoints = (place) => [
  // ---- Restless ground ---------------------------------------------------------------
  place('mount-st-helens', [46.2, -122.2], TODAY, 'Mount St. Helens', 'The mountain that lost its top', {
    topic: 'volcanoes', found: 'Washington State, USA', priority: 3,
    summary: 'In 1980 one side of this mountain slid away, and a cloud of ash burst out. Today flowers and elk are back.',
    detail: 'On 18 May 1980 an earthquake shook loose the bulging north side of the volcano. The landslide took the lid off the magma, which exploded sideways. The summit ended up about 400 metres lower. Life has been returning ever since, and scientists still study how.',
    evidence: 'Two months of earthquakes and a bulge growing by about 1.5 metres a day showed that magma was moving. The date and the sideways blast were not foreseen. 57 people died.',
    source: source('stHelens1980'), more: [source('stHelensPhotos'), source('stHelens')],
  }),
  place('pinatubo', [15.1, 120.4], TODAY, 'Pinatubo', 'The eruption that was seen coming', {
    topic: 'volcanoes', found: 'Luzon, Philippines', priority: 3,
    summary: 'Scientists listened to this volcano and warned people in time. Tens of thousands moved away before it erupted.',
    detail: 'Pinatubo had slept for about 500 years when it woke in 1991. Teams from the Philippines and the USA read its earthquakes and gases, and large areas were evacuated. The eruption of 15 June was the second largest of the 20th century, and its haze cooled the world by about half a degree for a year or two.',
    evidence: 'The warning is credited with saving at least 5,000 lives. Hundreds still died, many when roofs collapsed under ash made heavy by a typhoon’s rain.',
    source: source('pinatubo'),
  }),
  place('krakatau', [-6.1, 105.4], TODAY, 'Krakatau', 'The bang heard across an ocean', {
    topic: 'volcanoes', found: 'Sunda Strait, Indonesia. The islands are too small for this simplified map.', priority: 3,
    summary: 'In 1883 this island volcano made one of the loudest bangs ever known. A new volcano has grown there since.',
    detail: 'Most of the island collapsed into the sea in August 1883, and the waves killed more than 36,000 people on nearby coasts. The sound was reported almost 4,800 kilometres away. In 2018 part of its successor, Anak Krakatau, slid into the sea and caused another deadly tsunami.',
    evidence: 'Barometers around the world recorded the pressure wave circling Earth several times. The 2018 tsunami came from a flank collapse with no large earthquake first, the hardest kind to warn of.',
    source: source('krakatau'),
  }),
  place('yellowstone', [44.4, -110.7], TODAY, 'Yellowstone', 'A sleeping giant with hot springs', {
    topic: 'volcanoes', found: 'Wyoming, USA', priority: 3,
    summary: 'Hot water shoots out of the ground here in tall fountains called geysers. Hot rock far below heats the water.',
    detail: 'Yellowstone sits over a hotspot and has had three giant eruptions in the last 2.1 million years. Lava flows and steam explosions are far more likely than another giant one. Its ground rises and sinks by centimetres a year as fluids move below.',
    evidence: 'Earthquake waves suggest that most of the shallow reservoir is solid, with only a modest share of melt. Volcanoes do not run on a timetable, so it is not “overdue”.',
    source: source('yellowstone'),
  }),
  place('valdivia', [-38.1, -73.4], TODAY, 'Valdivia, 1960', 'The largest earthquake ever measured', {
    topic: 'earthquakes', found: 'Southern Chile', priority: 3,
    summary: 'The biggest earthquake anyone has measured happened here in 1960. It made waves that crossed the whole Pacific.',
    detail: 'On 22 May 1960 a fault zone nearly 1,000 kilometres long slipped by many metres, giving magnitude 9.5. The tsunami reached Hawaiʻi in about 15 hours and Japan in about 22. It led to better warnings for the whole Pacific.',
    evidence: 'The quake was so large that it set the planet ringing for days, which helped confirm models of Earth’s interior. Estimates of deaths range from about 1,000 to 6,000.',
    source: source('valdivia'),
  }),
  place('tohoku', [38.3, 142.4], TODAY, 'Tōhoku, 2011', 'The day the sea floor jumped', {
    topic: 'tsunamis', found: 'Under the Pacific, east of Japan', priority: 3,
    summary: 'The sea floor jumped here in 2011 and sent big waves to Japan. Warnings helped many people reach high ground.',
    detail: 'On 11 March 2011 the Pacific Plate slipped beneath Japan in a magnitude 9.1 earthquake. Near the trench the sea floor moved by as much as 50 metres sideways. Alerts went out within minutes. Even so, more than 18,000 people died or were never found, almost all because of the tsunami.',
    evidence: 'Instruments on the sea floor measured the shift directly, more than most models had allowed for. Pressure sensors out in the deep ocean recorded the waves as they passed. The first warning, which was an estimate, set the wave height too low, and Japan has changed its method since.',
    source: source('tohoku'), more: [source('dart')],
  }),
  place('sumatra-2004', [3.3, 96], TODAY, 'Indian Ocean, 2004', 'A wave that crossed an ocean', {
    topic: 'tsunamis', found: 'Under the sea west of Sumatra, Indonesia', priority: 3,
    summary: 'A giant earthquake under the sea sent waves to many countries. Now the ocean has sensors that send warnings.',
    detail: 'On 26 December 2004 about 1,300 kilometres of plate boundary slipped over roughly 10 minutes. Waves reached Sumatra in under half an hour and Africa some hours later. About 230,000 people died. The Indian Ocean had no warning system, and countries built one together afterwards.',
    evidence: 'Satellites that happened to pass over measured a wave of only about 60 centimetres in the open ocean. That is direct evidence that tsunamis are low in deep water.',
    source: source('sumatra'),
  }),
  place('lituya-bay', [58.7, -137.5], TODAY, 'Lituya Bay', 'The highest splash ever measured', {
    topic: 'tsunamis', found: 'Alaska, USA', priority: 3,
    summary: 'A big piece of cliff fell into this narrow bay. The splash went higher than the tallest skyscraper of its time.',
    detail: 'On 9 July 1958 an earthquake shook about 30 million cubic metres of rock into the head of the bay. Water surged 524 metres up the opposite slope and stripped away the trees. Out at sea the wave quickly faded.',
    evidence: 'The height comes from the line where trees were torn away. It is a local splash, and must not be compared with ocean-wide tsunamis. Three boats were in the bay, and two people died.',
    source: source('lituya'),
  }),

  // ---- Restless sky --------------------------------------------------------------------
  place('el-reno', [35.5, -98], TODAY, 'El Reno, 2013', 'The widest tornado on record', {
    topic: 'tornadoes', found: 'Oklahoma, USA', priority: 3,
    summary: 'The widest tornado ever measured spun here. It was wider than a small town.',
    detail: 'On 31 May 2013 this tornado grew to 4.2 kilometres across in a few minutes, over mostly open fields. Mobile radar measured winds above 480 kilometres an hour inside it. Three experienced storm researchers were among those who died, because it changed course and speed so quickly.',
    evidence: 'It was finally rated EF3, because the rating is judged from damage and little was there to be hit. That shows the limit of the scale: it is not a wind measurement.',
    source: source('elReno'), more: [source('efDamage'), source('efScale')],
  }),
  place('saturia', [24, 89.9], TODAY, 'Saturia, 1989', 'Tornadoes far from America', {
    topic: 'tornadoes', found: 'Manikganj, central Bangladesh', priority: 3,
    summary: 'Tornadoes do not only happen in America. A very strong one crossed this flat green land in 1989.',
    detail: 'On 26 April 1989 a tornado crossed the towns of Daulatpur and Saturia after a long drought. Warm, wet air from the Bay of Bengal lay under dry air from the west, much as it does over the plains of the USA in spring. About 1,300 people died, more than in any other tornado on record.',
    evidence: 'The World Meteorological Organization lists it as the deadliest tornado known. The number of deaths is an estimate. Many countries have few tornado records, so maps of where tornadoes happen partly show where people count them.',
    source: source('weatherRecords'), more: [source('tornadoFaq')],
  }),
  place('gulf-coast', [30.3, -89.4], TODAY, 'Katrina, 2005', 'When the sea came ashore', {
    topic: 'cyclones', found: 'Mississippi coast, USA', priority: 3,
    summary: 'A hurricane pushed the sea onto the land here. Since then people have built stronger walls and better plans.',
    detail: 'Hurricane Katrina had weakened to Category 3 when it landed on 29 August 2005, but it was huge. Its surge reached about 8 metres on this coast. In New Orleans, flood walls failed. More than a thousand people died, and the storm changed how the USA warns about surge.',
    evidence: 'The surge depended on the storm’s size, its earlier strength and the shallow, curved coast, not only on wind speed at landfall. Counts of the dead have been revised more than once.',
    source: source('katrina'), more: [source('surge'), source('hurricaneHazards')],
  }),
  place('bhola', [22.5, 90.7], TODAY, 'Bhola, 1970', 'The storm that changed warnings', {
    topic: 'cyclones', found: 'Southern Bangladesh', priority: 3,
    summary: 'A terrible storm hit this low, flat land in 1970. Now there are thousands of strong shelters and volunteers.',
    detail: 'The cyclone of November 1970 drove the sea over the low islands of the Ganges delta. An estimated 300,000 to 500,000 people died. Bangladesh later built raised shelters and trained tens of thousands of volunteers. Similar storms since then have killed far fewer people.',
    evidence: 'The number of deaths is an estimate, because whole villages vanished. The later fall in deaths is one of the clearest signs that warnings and shelters work.',
    source: source('bhola'), more: [source('hurricaneFaq')],
  }),
  place('maracaibo', [9.8, -71.6], TODAY, 'Lake Maracaibo', 'The lightning capital', {
    topic: 'lightning', found: 'Venezuela', priority: 3,
    summary: 'There are more lightning flashes over this lake than anywhere else. Storms light it up on most nights.',
    detail: 'By night, cool air slides down from the mountains on three sides and meets warm, wet air over the lake. That lifts the air and feeds storms again and again. Satellites counted about 233 flashes per square kilometre a year.',
    evidence: 'The count uses 16 years of passes by one satellite, with squares about 10 kilometres wide. The figure depends on the size of square and the years chosen.',
    source: source('lightningCapital'), more: [source('lightningSpots')],
  }),
  place('congo-storms', [-2.2, 28.2], TODAY, 'Congo storms', 'Mountains that make thunder', {
    topic: 'lightning', found: 'West of Lake Kivu, Democratic Republic of the Congo', priority: 3,
    summary: 'Tall storm clouds grow over these green mountains on most afternoons, and flash with lightning.',
    detail: 'The Congo Basin is one of the stormiest places on Earth. Wet forest and strong sun feed the clouds, and the mountains along the East African Rift push the air upwards. A satellite study estimated about 205 flashes per square kilometre a year at this hotspot, the most in Africa.',
    evidence: 'Most of these storms come in the afternoon, when the ground is hot. The storms of Lake Maracaibo come at night. That difference helps show that land and lakes set off storms in different ways.',
    source: source('lightningSpots'),
  }),
  place('quebec-1989', [46.8, -71.2], TODAY, 'Québec, 1989', 'The night space weather cut the power', {
    topic: 'aurora', found: 'Québec, Canada', priority: 3,
    summary: 'A storm from the Sun made beautiful lights here. It also made all the lamps go out for a few hours.',
    detail: 'On 13 March 1989 a strong geomagnetic storm shook Earth’s magnetic field. The changing field pushed electric currents through the long power lines of Québec, and safety switches tripped. The whole network went down in about 90 seconds. Around 6 million people had no power for about 9 hours.',
    evidence: 'Hard, old rock under Québec conducts electricity poorly, so more of the current ran along the power lines. Networks there have been changed since. Auroras were reported that night as far south as Florida.',
    source: source('quebec'),
  }),
  place('tromso', [69.6, 19], TODAY, 'Tromsø', 'Under the ring of lights', {
    topic: 'aurora', found: 'Northern Norway', priority: 3,
    summary: 'On clear winter nights, green lights often dance over this town.',
    detail: 'Tromsø lies beneath the auroral oval, the ring where auroras are most common. In winter the nights are long enough to see them. In summer the Sun does not set, so the lights are there but cannot be seen.',
    evidence: 'The oval is centred on the magnetic pole, not the geographic one, and widens during geomagnetic storms. No forecast can promise a view on a certain night.',
    source: source('auroraNoaa'),
  }),

  // ---- Water, ice and slopes --------------------------------------------------------------
  place('gulf-stream', [35.5, -73.5], TODAY, 'Gulf Stream', 'A warm river in the sea', {
    topic: 'water', found: 'Western Atlantic, off North Carolina, USA', priority: 3,
    summary: 'A giant river of warm water flows here, inside the sea. Ships can feel it push them along.',
    detail: 'The Gulf Stream carries warm water north along the edge of North America and then out across the Atlantic. At the surface it can reach about 9 kilometres an hour. It moves more water than all of Earth’s rivers together.',
    evidence: 'Its position wanders by tens of kilometres and throws off rings of water that last for months. It is driven mainly by wind, so it would not simply switch off, even if deep overturning weakened.',
    source: source('gulfStream'),
  }),
  place('denmark-strait', [66, -27], TODAY, 'Undersea waterfall', 'The tallest waterfall is under water', {
    topic: 'water', found: 'Between Greenland and Iceland', priority: 3,
    summary: 'The biggest waterfall on Earth is hidden under the sea. Cold water slides down below warmer water.',
    detail: 'Cold, dense water from the north spills over a ridge on the sea floor here and sinks about 3.5 kilometres. It flows down a gentle slope, so it does not look like a waterfall. It feeds the deep part of the ocean’s circulation.',
    evidence: 'NOAA estimates the downward flow at well over 3.5 million cubic metres a second; the actual flow varies with time and location.',
    source: source('underwaterFall'),
  }),
  place('jakobshavn', [69.2, -49.8], TODAY, 'Racing glacier', 'One of the fastest glaciers', {
    topic: 'ice', found: 'Sermeq Kujalleq, also called Jakobshavn, west Greenland', priority: 3,
    summary: 'This river of ice moves faster than most. Giant icebergs break off its end.',
    detail: 'Sermeq Kujalleq drains about 6% of the Greenland ice sheet. In the summer of 2012 it moved about 46 metres in a day. Later it slowed down for some years, when cooler sea water reached it.',
    evidence: 'Speeds come from pairs of satellite radar images. The slowdown shows that ocean temperature at the front matters, and that a few years do not make a trend.',
    source: source('jakobshavn'),
  }),
  place('yosemite', [37.7, -119.6], TODAY, 'Yosemite', 'A valley scraped by ice', {
    topic: 'ice', found: 'California, USA', priority: 3,
    summary: 'Thick, heavy ice once filled this valley. It scraped the walls smooth and steep.',
    detail: 'A river cut the first valley here. Glaciers then filled it more than once in the last million years or so, widened it and left side valleys hanging, with waterfalls pouring from them. Falling rocks still shape the cliffs today.',
    evidence: 'Polished and scratched granite and ridges of rubble mark how far the ice reached. How much of the depth is due to ice, and how much to the river, is still studied.',
    source: source('yosemite'),
  }),
  place('grand-canyon', [36.1, -112.1], TODAY, 'Grand Canyon', 'A river’s deep cut through time', {
    topic: 'ice', found: 'Arizona, USA', priority: 3,
    summary: 'A river cut this giant canyon, a tiny bit at a time. The rocks at the bottom are very, very old.',
    detail: 'The Colorado River carries sand and stones that wear down its bed. Rain, frost and falling rock widen the sides. The canyon is about 1.6 kilometres deep. Most geologists think that the main cutting took place within the last 6 million years or so.',
    evidence: 'The canyon is young but its rocks are not: those at the bottom are nearly 2 billion years old. Some researchers think that parts of the canyon are far older and were joined up later.',
    source: source('grandCanyon'),
  }),
  place('vaiont', [46.3, 12.3], TODAY, 'Vaiont, 1963', 'The slope above the dam', {
    topic: 'ice', found: 'Friuli and Veneto, northern Italy', priority: 3,
    summary: 'A mountainside slid into a lake here and pushed the water out. Engineers now check slopes much more carefully.',
    detail: 'On 9 October 1963 about 260 million cubic metres of rock slid into a new reservoir in less than a minute. The dam held, but a wave went over it and destroyed the villages below. About 2,000 people died.',
    evidence: 'The slope had been creeping for three years, faster when the lake level rose. Water pressure along a weak clay layer is the leading explanation. It is a standard lesson in engineering geology.',
    source: source('vaiont'),
  }),
];
