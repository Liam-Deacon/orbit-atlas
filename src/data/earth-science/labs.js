// "Try it" sums, one for each Dynamic Earth article. No DOM.
//
// A lab is { title, intro: { little, more }, inputs, result(values) }.
// An input is { id, label, min, max, step, value, unit, words? }.
// result() returns { headline, rows: [[label, value]], bar?, note }, where bar is 0 to 1.
// The sums are in src/lib/earth-physics.js. Each note says where the sum stops working.

import {
  amplitudeRatio, energyRatio, kmPerHour, longWaveSpeed, plateDistance, shoaledHeight, slopeSafety, solarWindDays, spinUp, thunderDistance,
} from '../../lib/earth-physics.js';

const round = (value, digits = 0) => value.toLocaleString('en-GB', { maximumFractionDigits: digits });
/** Three figures at most, so an estimate never looks exact. */
const rough = (value) => (value >= 1000 ? Number(value.toPrecision(2)) : Number(value.toPrecision(3))).toLocaleString('en-GB');
const share = (value, max) => Math.max(0, Math.min(1, value / max));
const slider = (id, label, [min, max, step], value, unit = '', words = null) => ({ id, label, min, max, step, value, unit, words });

const jetSpeed = 900; // km/h, a typical airliner.

function eruption({ sticky, gas }) {
  const force = sticky * 0.6 + gas * 0.4;
  if (sticky < 40 && gas < 65) return ['Runny lava flows', 'Bubbles slip out easily. Lava pours downhill and builds a wide, gentle shield.', force];
  if (sticky < 40) return ['Lava fountains', 'So much gas escapes at once that it throws runny lava into the air, but it still falls as liquid.', force];
  if (gas < 35) return ['A slow lava dome', 'Thick magma with little gas squeezes out like toothpaste and piles up in a steep dome.', force];
  if (sticky < 70) return ['Bangs and ash', 'Trapped bubbles burst in explosions. Layers of ash and lava build a steep cone.', force];
  return ['A tall ash column', 'Thick magma traps the gas until it shatters into ash and pumice. The most explosive mix.', force];
}

const INGREDIENTS = [
  ['sea', (v) => v >= 26.5, 'Sea at least about 26.5 °C'],
  ['latitude', (v) => v >= 5, 'At least about 5° from the equator'],
  ['shear', (v) => v <= 10, 'Gentle wind shear, up to about 10 m/s'],
  ['damp', (v) => v >= 50, 'Moist air a few kilometres up'],
];

export const EARTH_LABS = {
  plates: {
    title: 'How far does a plate go?',
    intro: { little: 'Pick a speed. Fingernails grow about 3 or 4 centimetres a year.', more: 'Choose a plate speed and a length of time.' },
    inputs: [slider('speed', 'Speed', [1, 15, 0.5], 3, 'cm a year'), slider('time', 'Time', [1, 200, 1], 50, 'million years')],
    result({ speed, time }) {
      const km = plateDistance(speed, time);
      return {
        headline: `About ${round(km)} km`,
        rows: [['In a lifetime of 80 years', `${round((speed * 80) / 100, 1)} m`], ['Compared with the Atlantic at 5,000 km wide', `${round((km / 5000) * 100)}%`]],
        bar: share(km, 30000), note: 'Real plates change speed and direction. Over a long time, most ocean floor sinks back into the mantle.',
      };
    },
  },
  volcanoes: {
    title: 'Mix your own magma',
    intro: { little: 'Is it runny or sticky? Is it fizzy? Slide and see what kind of eruption you might get.', more: 'Change the silica, which makes magma sticky, and the dissolved gas.' },
    inputs: [
      slider('sticky', 'Stickiness', [0, 100, 5], 20, '', (v) => (v < 40 ? 'runny, like basalt' : v < 70 ? 'thick, like andesite' : 'very sticky, like rhyolite')),
      slider('gas', 'Gas', [0, 100, 5], 40, '', (v) => (v < 35 ? 'a little' : v < 65 ? 'some' : 'a lot')),
    ],
    result(values) {
      const [headline, text, force] = eruption(values);
      return { headline, rows: [['What happens', text]], bar: force / 100, note: 'A simple guide, not a model of a real volcano. Water, the shape of the vent and the speed of rising magma matter too.' };
    },
  },
  earthquakes: {
    title: 'How much bigger is that?',
    intro: { little: 'Pick two earthquakes. One small step in the number is a big jump in power.', more: 'Compare the size of two earthquakes by moment magnitude.' },
    inputs: [slider('a', 'First earthquake', [2, 9.5, 0.1], 5, 'magnitude'), slider('b', 'Second earthquake', [2, 9.5, 0.1], 7, 'magnitude')],
    result({ a, b }) {
      const step = Math.abs(b - a);
      if (step < 0.05) return { headline: 'The same size', rows: [['Waves', 'Equal'], ['Energy', 'Equal']], bar: 0, note: 'Two quakes of equal magnitude can still feel very different, because depth, distance and soil change the shaking.' };
      const larger = b > a ? 'second' : 'first';
      return {
        headline: `The ${larger} gives out about ${rough(energyRatio(step))} times the energy`,
        rows: [['Difference', `${round(step, 1)} magnitude units`], ['Height of the same kind of wave, at the same distance', `Up to about ${rough(amplitudeRatio(step))} times`]],
        bar: share(step, 7.5), note: 'The energy is a typical value at the source. The wave height is a rule of thumb that breaks down for the largest quakes. Neither says how strong the shaking is in any one place, which is intensity.',
      };
    },
  },
  tsunamis: {
    title: 'Race a tsunami',
    intro: { little: 'Make the sea deep or shallow. Where does the wave go fastest?', more: 'Set the depth. Speed is the square root of 9.81 times the depth in metres.' },
    inputs: [slider('depth', 'Depth of the sea', [10, 8000, 10], 4000, 'm')],
    result({ depth }) {
      const speed = kmPerHour(longWaveSpeed(depth));
      const height = shoaledHeight(0.5, 4000, depth);
      const like = speed > 700 ? 'About as fast as a jet airliner' : speed > 300 ? 'As fast as a high-speed train' : speed > 100 ? 'As fast as a car on a motorway' : 'Slower, but still faster than most people can run';
      return {
        headline: `About ${rough(speed)} km/h`,
        rows: [['How fast is that?', like], ['A wave 0.5 m high in 4,000 m of water would be', `About ${round(height, 1)} m high here`]],
        bar: share(speed, jetSpeed), note: 'It works for waves much longer than the sea is deep. The height ignores breaking, friction and the shape of the coast, so it is not a prediction for any beach.',
      };
    },
  },
  tornadoes: {
    title: 'The skater’s trick',
    intro: { little: 'Pull the spinning air in tighter. What happens to its speed?', more: 'A ring of air 1,000 metres from the centre turns at 8 metres a second. Pull it inward.' },
    inputs: [slider('radius', 'Distance from the centre', [150, 1000, 10], 1000, 'm')],
    result({ radius }) {
      const speed = spinUp(8, 1000, radius);
      return {
        headline: `About ${rough(kmPerHour(speed))} km/h`,
        rows: [['That is', `${round(1000 / radius, 1)} times faster than at the start`], ['In metres a second', round(speed, 1)]],
        bar: share(speed, 54), note: 'It assumes no friction, so real air ends up slower. A tornado also needs an updraft to keep pulling air in and up.',
      };
    },
  },
  cyclones: {
    title: 'What does a hurricane need?',
    intro: { little: 'Can you find all four things that help a storm to grow?', more: 'Set the conditions. All four usually have to be right at once.' },
    inputs: [
      slider('sea', 'Sea temperature', [18, 32, 0.5], 24, '°C'), slider('latitude', 'Distance from the equator', [0, 40, 1], 2, 'degrees'),
      slider('shear', 'Wind shear', [0, 30, 1], 18, 'm/s'), slider('damp', 'Moist air', [10, 90, 5], 40, '%'),
    ],
    result(values) {
      const met = INGREDIENTS.map(([id, test, text]) => [text, test(values[id]) ? 'Yes' : 'Not yet']);
      const count = met.filter(([, answer]) => answer === 'Yes').length;
      return {
        headline: count === 4 ? 'All four helpers are in place' : `${count} of 4 helpers in place`,
        rows: met, bar: count / 4,
        note: 'This is a checklist, not a forecast. A storm also needs a starting swirl, and most patches of cloudy weather over warm sea never become a hurricane even when all four are right.',
      };
    },
  },
  lightning: {
    title: 'Count the thunder',
    intro: { little: 'See a flash? Count until you hear the bang. Then slide to your number.', more: 'Set the wait between flash and thunder.' },
    inputs: [slider('seconds', 'Seconds between flash and thunder', [0, 45, 1], 9, 's')],
    result({ seconds }) {
      const km = thunderDistance(seconds);
      return {
        headline: seconds === 0 ? 'Right on top of you' : `About ${round(km, 1)} km away`,
        rows: [['What to do', 'Go indoors. If you can hear thunder, lightning can reach you'], ['When to go out again', '30 minutes after the last thunder']],
        bar: share(km, 15), note: 'Sound travels about 340 m each second at 15 °C. Thunder is rarely heard beyond about 15 km.',
      };
    },
  },
  aurora: {
    title: 'When will it arrive?',
    intro: { little: 'How fast is the Sun’s wind? See how many days it takes to reach us.', more: 'Set the speed of the solar wind, or of an eruption from the Sun.' },
    inputs: [slider('speed', 'Speed', [300, 3000, 50], 400, 'km/s')],
    result({ speed }) {
      const days = solarWindDays(speed);
      return {
        headline: days < 1.5 ? `About ${round(days * 24)} hours` : `About ${round(days, 1)} days`,
        rows: [['What moves this fast?', speed < 500 ? 'Ordinary, slow solar wind' : speed < 900 ? 'A fast stream from a coronal hole' : 'An eruption, called a coronal mass ejection'], ['Sunlight makes the trip in', 'About 8 minutes']],
        bar: share(speed, 3000), note: 'It assumes one steady speed. Arriving does not promise an aurora: the magnetic field inside must also point the right way.',
      };
    },
  },
  water: {
    title: 'Share out Earth’s water',
    intro: { little: 'Fill a tank with all of Earth’s water. How much can we drink?', more: 'Imagine all of Earth’s water in one tank. Choose its size.' },
    inputs: [slider('litres', 'Size of the tank', [10, 200, 10], 100, 'litres')],
    result({ litres }) {
      const cups = (part) => { const ml = litres * part * 1000; return ml >= 1000 ? `${round(ml / 1000, 1)} litres` : `${rough(ml)} millilitres`; };
      return {
        headline: `${cups(0.975)} are salty`,
        rows: [['Frozen in ice and snow', cups(0.0174)], ['Fresh water underground', cups(0.0076)], ['Lakes, soil and frozen ground', cups(0.0003)], ['All the rivers', cups(0.000002)], ['All the water in the air', cups(0.00001)]],
        bar: 0.975, note: 'Rounded global estimates. Deep groundwater is the least certain.',
      };
    },
  },
  ice: {
    title: 'Will the slope hold?',
    intro: { little: 'Make the hill steeper. Then make it rain. When does it slip?', more: 'Set the angle of a sandy slope and how full of water it is.' },
    inputs: [slider('angle', 'Steepness', [10, 45, 1], 25, 'degrees'), slider('wet', 'Water in the ground', [0, 100, 10], 0, '%')],
    result({ angle, wet }) {
      const safety = slopeSafety(angle, wet / 100);
      return {
        headline: safety >= 1.3 ? 'It holds' : safety >= 1 ? 'Only just holding' : 'It slides',
        rows: [['Factor of safety', round(safety, 2)], ['What it means', safety >= 1 ? 'Friction is stronger than the pull along the slope' : 'The pull along the slope wins']],
        bar: share(safety, 2.5), note: 'This is for loose sand with no roots or clay, so it is not a check for any real hill. Water pushes the grains apart, and that is what weakens the slope.',
      };
    },
  },
};
