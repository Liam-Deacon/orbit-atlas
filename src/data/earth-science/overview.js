// Words for the first page of Dynamic Earth. articles-ground.js describes the articles.

import { cite } from './sources.js';

export const OVERVIEW = {
  text: {
    little: ['Our planet is always busy. Mountains grow, storms spin, and ice creeps downhill.', 'What would you like to find out about first?'],
    junior: ['Two great engines keep Earth moving. One is heat deep inside, which pushes plates, shakes the ground and feeds volcanoes. The other is sunlight, which lifts water, makes wind and powers storms. Gravity does the rest.'],
    teen: ['Earth runs on two sources of energy. Heat from inside, left over from its birth and topped up by radioactive rock, drives plates, earthquakes and volcanoes. Sunlight drives wind, rain, ocean currents and storms, and delivers thousands of times more power to the surface. Most of what you see around you was made by the two pulling in different directions: one builds mountains and the other wears them down.'],
  },
  science: 'Heat flowing out of Earth adds up to about 47 terawatts, or 0.09 watts per square metre. Absorbed sunlight averages about 240 watts per square metre. That is why weather responds within hours, while plates take millions of years. The two engines do meet: rain can trigger landslides, volcanic haze can cool the climate for a year or two, and mountains steer the wind.',
  compare: {
    title: 'Which engine, and how much warning?',
    columns: ['Event', 'What powers it', 'Is it weather?', 'Usual warning'],
    rows: [
      ['Earthquake', 'Strain between moving plates', 'No', 'None before it starts. Seconds, where alarms race ahead of the shaking'],
      ['Volcanic eruption', 'Rising magma and gas', 'No', 'Often days to weeks of small quakes and swelling, though not always'],
      ['Tsunami', 'Usually a large earthquake under the sea', 'No', 'Minutes near the source, hours across an ocean'],
      ['Tornado', 'A thunderstorm with turning winds', 'Yes', 'Often about 10 minutes, sometimes none'],
      ['Tropical cyclone', 'Heat from warm sea water', 'Yes', 'Days, with an uncertain path'],
      ['Lightning', 'Ice colliding in a storm cloud', 'Yes', 'Minutes. Thunder means that it is close enough to strike'],
      ['Aurora', 'Wind from the Sun', 'Space weather', 'A day or more as a possibility, under an hour with confidence'],
      ['Landslide', 'Gravity, with help from water or shaking', 'Partly', 'Hours or days of raised risk in heavy rain. Rarely an exact time'],
    ],
    note: 'A forecast gives chances for weather. Nobody can predict the day, place and size of an earthquake. The pages here explain how things work and never say what will happen where you live. For that, follow your local weather and emergency services.',
  },
  sources: cite('earthFacts', 'quakePredict', 'aboutVolcanoes', 'tsunamiCentre', 'tornadoFaq', 'hurricaneForm', 'landslideHazards', 'auroraNoaa'),
};
