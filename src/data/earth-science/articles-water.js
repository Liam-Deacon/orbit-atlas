// Dynamic Earth articles about water, ice and slopes.
// articles-ground.js describes the shape of an article.

import { cite } from './sources.js';

export const WATER_ARTICLES = [
  {
    id: 'water',
    text: {
      little: [
        'The water in your cup is very, very old. It has been in clouds, rivers, seas and maybe a dinosaur!',
        'The Sun warms the sea, and some water floats up as an invisible gas. High up it turns into clouds. Rain and snow fall down, run into rivers and flow back to the sea. Then it starts again. The sea moves too, with giant rivers of warm and cold water inside it.',
      ],
      junior: [
        'Water keeps moving between sea, air, land and ice. Sunlight turns liquid water into vapour, mostly from the ocean. Plants add more through their leaves. The vapour cools, makes clouds and falls as rain or snow. Some runs off in rivers, some soaks into the ground, and some waits in ice for thousands of years.',
        'The ocean carries heat as well as water. Wind drives currents near the top, such as the Gulf Stream. Deeper down, slow currents are driven by weight: water that is cold and salty sinks near Greenland and Antarctica, spreads across the bottom and takes about a thousand years to come back up.',
      ],
      teen: [
        'The water cycle is also an energy cycle. It takes about 2.5 million joules to evaporate one kilogram of water near 0 °C, and the same energy is released wherever it condenses. That moves heat from the tropics towards the poles and from the sea into storms. About 86% of evaporation happens over the ocean, and most of that rain falls straight back into it.',
        'Ocean circulation has two linked parts. Winds and Earth’s spin drive large loops called gyres, with narrow, fast currents on their western sides. Density differences drive the overturning circulation, together with winds around Antarctica and mixing by tides. “Conveyor belt” is a helpful picture, but the real flow is not one belt. It is a tangle of eddies and many routes.',
      ],
    },
    science: 'Stores and flows differ hugely. The ocean holds about 96.5% of Earth’s water with a residence time of around 3,000 years, while the atmosphere holds about 0.001% and replaces it in roughly nine days. Residence time is store divided by flow. Saturation vapour pressure rises by about 7% for each degree of warming, so warmer air can hold more vapour and heavy rain tends to become heavier, while annual totals change less and vary by region. Atlantic overturning is measured by moored instruments near 26°N, averaging about 17 million cubic metres a second. Climate models agree that it will weaken this century, but not on how much, or on whether it could collapse.',
    steps: [
      ['Up it goes', 'Sunshine lifts water into the air.', 'Evaporation leaves salt behind, so rain is fresh. Plants breathe out water too, which is called transpiration.'],
      ['Clouds and rain', 'The water makes clouds, then rain or snow.', 'Rising air cools and vapour condenses on specks. On average a water molecule stays in the air for about nine days.'],
      ['Over and under the ground', 'Water runs in rivers and hides in the ground.', 'Groundwater fills tiny gaps in rock and soil. It can take days or many thousands of years to flow out to a spring.'],
      ['Round the ocean', 'Sea water travels round the world.', 'Surface currents move at walking pace or faster. Deep currents creep at about a centimetre a second.'],
    ],
    numbers: [
      ['Salt water', 'About 97% of all water', 'Nearly all of it is in the ocean.'],
      ['Fresh water locked in ice', 'About 69% of fresh water', 'Mostly in Antarctica and Greenland.'],
      ['Fresh water underground', 'About 30% of fresh water', 'Some is too deep to use. Rivers hold only about 0.0002% of all water.'],
      ['Time in the air', 'About 9 days', 'An average. One drop may go up and come down within an hour.'],
      ['Gulf Stream', 'Up to about 9 km/h at the surface', 'It carries more water than all the world’s rivers put together.'],
      ['Once round the deep ocean', 'Roughly 1,000 years', 'Estimated from carbon-14 in sea water. Different routes take different times.'],
    ],
    compare: {
      title: 'If all Earth’s water were 100 litres',
      columns: ['Where', 'Share', 'How much of the 100 litres'],
      rows: [
        ['Ocean and other salt water', '97.5%', '97.5 litres'],
        ['Ice and snow', '1.7%', 'About 1.7 litres'],
        ['Fresh groundwater', '0.76%', 'About three quarters of a litre'],
        ['Lakes, rivers, soil and air', 'About 0.03%', 'About 6 teaspoons, and most of that is frozen soil and lakes'],
      ],
      note: 'Rounded. Deep groundwater is the least certain figure.',
    },
    formulas: [
      ['How long does water stay?', 'residence time = amount stored ÷ amount passing through', 'A small store with a big flow empties and refills quickly.', 'The air holds about 12,900 km³ and about 505,000 km³ falls each year, giving about 9 days.', 'It is an average for a store in balance, not the life of one drop.'],
    ],
    notSame: [
      ['Currents, waves and tides', 'A current carries water along. A wave mostly passes through water, which bobs and stays. Tides are the slow rise and fall caused by the Moon and Sun.'],
      ['Sea ice and land ice', 'Melting sea ice barely changes sea level, because it already floats. Melting land ice raises it.'],
    ],
    open: 'Continuous measurements of Atlantic overturning go back only to 2004, so it is hard to separate a long-term trend from natural ups and downs.',
    places: ['gulf-stream', 'denmark-strait', 'pacific', 'amazon', 'antarctic-ice'],
    related: [['Clouds, lightning and thunder', 'earth-science', 'lightning'], ['Hurricanes, typhoons and cyclones', 'earth-science', 'cyclones'], ['Glaciers, erosion and landslides', 'earth-science', 'ice'], ['The first oceans', 'earth-history', 'first-oceans']],
    sources: cite('waterCycle', 'whereWater', 'conveyor', 'gulfStream', 'underwaterFall', 'coriolis'),
  },

  {
    id: 'ice',
    text: {
      little: [
        'Mountains look as if they will last for ever, but they are slowly being worn away. Rain, rivers, wind and ice carry them off, one grain at a time.',
        'A glacier is a river of ice. It creeps downhill so slowly that you cannot see it move. It scrapes the rock below, like giant sandpaper, and carves out huge valleys. Now and then, wet or shaken ground slips downhill all at once. That is a landslide.',
      ],
      junior: [
        'Wearing down happens in stages. Weathering breaks rock where it stands: water freezes in cracks, roots push, and weak acid in rain dissolves minerals. Erosion carries the pieces away. Deposition drops them somewhere else, building deltas, beaches and dunes.',
        'Snow that lasts all year is squeezed into ice. When the ice is about 30 to 50 metres thick it starts to flow under its own weight. Rivers cut narrow V-shaped valleys. Glaciers fill the whole valley and widen it to a U. On steep ground gravity is always pulling. Heavy rain, melting snow, earthquakes, volcanoes or digging at the foot of a slope can tip the balance and start a landslide.',
      ],
      teen: [
        'Ice flows in two ways: it deforms inside, and it slides over its bed where meltwater makes it slippery. It erodes by grinding rock with the stones frozen into its base, and by plucking blocks loose. A glacier’s health is a budget: snowfall gained at the top against melting and icebergs lost lower down. If it loses more than it gains, its front retreats, even though the ice itself still flows forward.',
        'Slopes are a contest too. Friction and cohesion hold soil and rock in place, while gravity pulls along the slope. Water rarely acts as a “lubricant”. Its main effect is pressure in the pores between grains, which pushes them apart and cuts friction. That is why slides often follow long or intense rain. Slow creep may move millimetres a year, while a rock avalanche can pass 100 kilometres an hour.',
      ],
    },
    science: 'Internal deformation follows Glen’s flow law, where strain rate rises as about the cube of stress, so thicker or steeper ice flows much faster. A slope’s factor of safety is resisting strength over driving stress, and failure is expected near 1. For dry, cohesionless soil it reduces to tan φ ÷ tan β, with friction angle φ and slope β, while full saturation roughly halves it. Parts of Scandinavia are still rising by up to about a centimetre a year, relieved of ice that melted around 10,000 years ago. Satellites weigh ice sheets by their gravity: Greenland and Antarctica have both lost ice since 2002. Yearly rates vary, and the future speed of marine-based ice loss is a major uncertainty in sea-level projections.',
    steps: [
      ['Rock breaks up', 'Water gets into cracks, freezes and pushes.', 'Freezing water expands by about 9%. Chemical weathering slowly turns minerals to clay and carries dissolved salts to the sea.'],
      ['Ice and rivers carve', 'Rivers and glaciers scrape and carry the bits away.', 'A river cuts down along a line, making a V. A glacier wears the whole width of the valley, making a U.'],
      ['Slopes let go', 'Wet or shaken ground can slide.', 'Water pressure between grains reduces friction. An earthquake can add the last push, and thousands of slides may follow a single strong one.'],
      ['New land is built', 'The bits settle and make new land.', 'Sediment settles in lakes, deltas and seas. Over millions of years it can turn to rock, and moving plates can lift it into mountains again.'],
    ],
    numbers: [
      ['Land covered by ice today', 'About 10%', 'At the peak of the last ice age, around 20,000 years ago, it was about 25 to 30%.'],
      ['If all land ice melted', 'Sea level would rise about 65 to 70 m', 'That would take many centuries to thousands of years. It is a measure of size, not a forecast.'],
      ['A fast glacier', 'Sermeq Kujalleq, Greenland: about 46 m a day', 'A peak from the summer of 2012. Its speed changes, and most glaciers move less than 1 m a day.'],
      ['Grand Canyon', 'About 1.6 km deep', 'Most geologists think the Colorado River did the main cutting within about the last 6 million years. Parts of the route may be older.'],
      ['Vaiont, Italy, 9 October 1963', 'About 2,000 people killed', 'Some 260 million m³ of rock slid into a reservoir and pushed a wave over the dam.'],
    ],
    compare: {
      title: 'Ways that slopes move',
      columns: ['Kind', 'Speed', 'What it is like', 'Common trigger'],
      rows: [
        ['Creep', 'Millimetres to centimetres a year', 'Leaning fences, bent trunks', 'Wetting, drying and freezing'],
        ['Slide', 'Slow to very fast', 'A block moves on a surface below', 'Rain, earthquakes, undercutting'],
        ['Debris flow', 'Often 15 to 55 km/h', 'Like wet concrete, full of boulders', 'Intense rain, often after a wildfire'],
        ['Rockfall', 'Very fast', 'Pieces drop from a cliff', 'Freezing and thawing, shaking'],
      ],
      note: 'One event can change from one kind to another on its way down.',
    },
    formulas: [
      ['Will a dry, sandy slope hold?', 'safety = tan(friction angle) ÷ tan(slope angle)', 'Above 1, friction wins. Below 1, gravity wins.', 'With a friction angle of 34°, a 30° slope scores 1.17. Fill it with water and it drops to about 0.6.', 'Real slopes have roots, clay, layers and cracks. Engineers measure each one.'],
    ],
    notSame: [
      ['Weathering and erosion', 'Weathering breaks rock in place. Erosion takes the pieces away.'],
      ['A retreating glacier', 'It does not flow backwards. The front melts faster than new ice arrives.'],
    ],
    open: 'Maps can show where landslides are more likely, but usually not the hour one will start. How quickly parts of West Antarctica may lose ice is also uncertain.',
    safety: 'Stay behind barriers near cliffs, and keep off steep slopes in very heavy rain. Never climb on the front of a glacier, because ice falls without warning.',
    places: ['jakobshavn', 'yosemite', 'grand-canyon', 'vaiont', 'lituya-bay', 'antarctic-ice'],
    related: [['Snowball Earth', 'earth-history', 'snowball'], ['Inside Earth and moving plates', 'earth-science', 'plates'], ['Tsunamis', 'earth-science', 'tsunamis']],
    sources: cite('glaciers', 'jakobshavn', 'landslides', 'landslideHazards', 'vaiont', 'slideTsunami', 'grandCanyon', 'yosemite'),
  },
];
