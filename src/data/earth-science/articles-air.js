// Dynamic Earth articles about the air and sky: tornadoes, cyclones, lightning, auroras.
// articles-ground.js describes the shape of an article.

import { cite } from './sources.js';

export const AIR_ARTICLES = [
  {
    id: 'tornadoes',
    text: {
      little: [
        'A tornado is a tall, thin tube of spinning air. It reaches from a big storm cloud all the way down to the ground.',
        'Have you seen a skater spin? When they pull their arms in, they spin faster. Air does that too. When a slow, wide swirl is stretched tall and thin, it whirls faster and faster. Most storms never make a tornado, and most tornadoes last only a few minutes.',
      ],
      junior: [
        'Many strong tornadoes come from supercells: big, long-lived thunderstorms that turn as a whole. They start with wind shear, which means the wind changes speed or direction with height. Shear makes the air roll like an invisible log. A rising current of warm air lifts the log until it stands on end, and the storm begins to rotate.',
        'That is not enough by itself. Spin also has to build up near the ground, where cool air sinks out of the storm and wraps around. If the updraft catches that spin and stretches it upward, it tightens and speeds up into a tornado. Only about one supercell in five, or fewer, makes one. Scientists are still working out why.',
      ],
      teen: [
        'A tornado is a violently rotating column of air in contact with the ground and with a cumuliform cloud. The funnel you see is a cloud of water droplets, made because the pressure in the middle is low, plus dust and debris. The wind can reach the ground before any funnel does.',
        'In a supercell, horizontal vorticity from wind shear is tilted into the vertical by the updraft, making a rotating updraft 2 to 10 kilometres wide, the mesocyclone. Tornado spin close to the ground seems to depend on the storm’s own downdrafts, and on air that is not too cold to be lifted again. Not every tornado needs a supercell. Landspouts and most waterspouts grow upward from swirls already at the surface under a developing cloud, and others form along squall lines.',
      ],
    },
    science: 'Stretching concentrates vertical vorticity: with little friction, a ring of air keeps its angular momentum, so v × r stays roughly constant and speed rises as radius falls. Friction near the ground breaks this balance and draws air inward. Ratings on the Enhanced Fujita scale, used in the USA since 2007, are estimated from damage to 28 kinds of building and tree. They are not wind measurements: a violent tornado over open fields may be rated low, or not at all. Mobile radar has measured winds near 480 km/h, a little above the ground. Counts depend on people seeing tornadoes, so older records miss many weak ones.',
    steps: [
      ['The wind changes with height', 'Wind high up blows faster than wind near the ground, so the air rolls.', 'This is wind shear. It gives the air horizontal spin, like a pencil rolled between your palms.'],
      ['The storm tips it up', 'Rising warm air lifts the roll until it stands up.', 'The updraft tilts the spin to vertical and a mesocyclone forms, several kilometres up. Radar can see it, which is how many warnings begin.'],
      ['Spin gathers near the ground', 'Cool, sinking air helps swirl the air down low.', 'Downdrafts and rain-cooled air make new spin beside the updraft. If that air is too cold and heavy, the storm cannot lift it and nothing happens.'],
      ['Stretching speeds it up', 'The swirl is pulled tall and thin, and spins fast.', 'The updraft stretches the column. Halve the radius and the speed roughly doubles. Later, cool air wraps right around and cuts off the supply, and the tornado thins and dies.'],
    ],
    numbers: [
      ['Tornadoes in the USA', 'About 1,200 a year', 'The most of any country, and the best counted. They have been seen on every continent except Antarctica.'],
      ['How long they last', 'Most under 10 minutes', 'A few have lasted more than an hour.'],
      ['Typical width', 'Tens to a few hundred metres', 'The widest on record, near El Reno, Oklahoma, in 2013, reached 4.2 km.'],
      ['Supercells that make a tornado', 'About 1 in 5, or fewer', 'Estimates vary with how storms are counted.'],
      ['EF5 winds', 'Over 322 km/h (200 mph)', 'Estimated from damage. Far fewer than 1 tornado in 100 is rated EF5.'],
    ],
    compare: {
      title: 'The Enhanced Fujita scale (USA)',
      columns: ['Rating', 'Estimated 3-second gust', 'Typical damage used to rate it'],
      rows: [
        ['EF0', '105–137 km/h (65–85 mph)', 'Some roof tiles gone, branches broken'],
        ['EF1', '138–177 km/h (86–110 mph)', 'Roofs badly stripped'],
        ['EF2', '178–217 km/h (111–135 mph)', 'Roofs torn off well-built houses'],
        ['EF3', '218–266 km/h (136–165 mph)', 'Whole storeys destroyed'],
        ['EF4', '267–322 km/h (166–200 mph)', 'Well-built houses levelled'],
        ['EF5', 'Over 322 km/h (over 200 mph)', 'Strong houses swept from their foundations'],
      ],
      note: 'The rating is worked out afterwards from damage. It is not a measurement and not a forecast. Canada uses its own version, and some countries use other scales.',
    },
    formulas: [
      ['Spin a ring of air', 'speed × radius ≈ constant', 'Pulling spinning air inward makes it go faster.', 'Air moving at 10 m/s at 500 m would reach 50 m/s at 100 m.', 'Friction, and air flowing in and out, change the answer. Real tornadoes stop short of it.'],
    ],
    notSame: [
      ['A tornado is not a small hurricane', 'A hurricane is hundreds of kilometres wide, lasts for days and runs on warm sea. A tornado is usually narrower than a village, lasts minutes and hangs from one storm.'],
      ['A wide tornado is not always a strong one', 'Size and strength do not match neatly. Thin ones can be violent.'],
      ['A radar wind and an EF rating', 'Radar measures how fast rain and dust are moving, usually some way above the ground. An EF rating is a judgement made afterwards from damage. The two can disagree, as they did at El Reno in 2013, and neither one measures the wind where people stand.'],
    ],
    open: 'Two storms can look the same on radar, and only one makes a tornado. That is why a warning is a “be ready now”, and why about 7 in 10 US warnings are followed by no confirmed tornado.',
    safety: 'Many places that get tornadoes have sirens, phone alerts or shelters, but not all of them do. The best place is a storm shelter, or else the lowest floor of a sturdy building, in a small room in the middle, away from windows. Cars and mobile homes give poor protection, so leave them early for a sturdy building.',
    places: ['el-reno', 'saturia'],
    related: [['Clouds, lightning and thunder', 'earth-science', 'lightning'], ['Hurricanes, typhoons and cyclones', 'earth-science', 'cyclones'], ['Weather in motion', 'earth-history', 'weather']],
    sources: cite('tornadoes', 'tornadoBasics', 'tornadoFaq', 'efScale', 'efDamage', 'elReno', 'moore1999', 'weatherRecords'),
  },

  {
    id: 'cyclones',
    text: {
      little: [
        'Some giant storms are born over warm sea. Warm, wet air rises, and more air rushes in underneath. Because Earth spins, the storm begins to turn.',
        'In the very middle is a calm hole called the eye. All around it is a wall of tall clouds with the strongest wind. The storm keeps going while it has warm water below, and fades over land or cool sea. People can see one coming days before, and get ready.',
      ],
      junior: [
        'Hurricane, typhoon and cyclone are three names for the same kind of storm. The name depends on the ocean. All of them are tropical cyclones, and warm water is their fuel. Water evaporates from the sea and rises in the air. High up it turns back to drops, and that gives out heat. The heated air rises more, pressure at the surface falls, and more wind flows in.',
        'They need the sea to be about 26.5 °C or warmer, moist air, a starting swirl and gentle wind shear, as strong shear tilts the storm apart. They also need distance from the equator, usually at least 5 degrees, because the turning effect of Earth’s spin is too weak there.',
      ],
      teen: [
        'A tropical cyclone is a heat engine. It takes in energy as evaporation from a warm sea at about 27 to 30 °C, and gives it out near the top of the storm at around −70 °C. Air spiralling inward keeps much of its angular momentum, so it speeds up near the centre, reaching its greatest speed in the eyewall. It cannot spiral all the way in. Some air sinks inside the eye, warming and clearing the sky.',
        'Water does more harm than wind. Storm surge is seawater pushed ashore, mostly by wind blowing over shallow water. A wide storm on a gently sloping coast can raise the sea by several metres. Heavy rain can flood valleys hundreds of kilometres inland. The well-known category from 1 to 5 describes wind only, so a low category can still bring a dangerous flood.',
      ],
    },
    science: 'Maximum potential intensity depends on sea-surface temperature, outflow temperature and the disequilibrium of enthalpy between sea and air. The Coriolis parameter f = 2Ω sin φ vanishes at the equator and changes sign, so storms turn anticlockwise in the north and clockwise in the south. Warm water must be deep, because strong winds stir up cooler water and weaken the storm. The direct pull of low pressure lifts the sea by only about 1 cm for each hectopascal; most surge is wind-driven. Track forecasts have improved greatly since 1990, while rapid intensification is still hard to predict. Evidence indicates that warming raises rainfall rates and the share of very intense storms. Changes in the total number are uncertain.',
    steps: [
      ['Warm sea feeds the air', 'Warm water turns into damp air and rises.', 'Evaporation carries heat from the sea into the air as water vapour. This needs a warm layer tens of metres deep.'],
      ['Clouds release heat', 'High up, the damp air turns to rain and lets out warmth.', 'Condensing vapour releases latent heat. The core becomes warmer than its surroundings and the surface pressure drops.'],
      ['Earth’s spin turns it', 'Air rushing in is turned by our spinning planet, so it swirls.', 'The Coriolis effect turns moving air to the right in the north and to the left in the south. It is too weak to matter for bath water.'],
      ['An eye opens', 'The middle goes calm. The wind is strongest just outside it.', 'The eye is often 30 to 65 km across. After a pause, wind returns from the opposite direction.'],
    ],
    numbers: [
      ['Wind needed for the name', 'At least 119 km/h (74 mph), sustained', 'Averaged over 1 minute in the USA, but 10 minutes in many countries, so figures do not always match.'],
      ['Sea temperature', 'About 26.5 °C or more', 'A useful guide, not a sharp limit.'],
      ['How many a year', 'About 80 to 90 named storms worldwide', 'Around half reach hurricane strength.'],
      ['Largest measured', 'Typhoon Tip, 1979, about 2,200 km across', 'Measured by the reach of its gale-force winds.'],
      ['Deadliest known', 'Bhola cyclone, Bangladesh, 1970: an estimated 300,000 to 500,000 people', 'Nobody could count exactly. Since then warnings and shelters have cut deaths there enormously.'],
      ['Hurricane Katrina’s surge, 2005', 'About 8 m on part of the Mississippi coast', 'Its wind at landfall was Category 3. The water did most of the harm.'],
    ],
    compare: {
      title: 'The Saffir-Simpson wind scale',
      columns: ['Category', 'Sustained wind (1 minute)', 'What it means'],
      rows: [
        ['1', '119–153 km/h (74–95 mph)', 'Dangerous wind, some damage'],
        ['2', '154–177 km/h (96–110 mph)', 'Extensive damage'],
        ['3', '178–208 km/h (111–129 mph)', 'Devastating damage'],
        ['4', '209–251 km/h (130–156 mph)', 'Catastrophic damage'],
        ['5', '252 km/h or more (157 mph or more)', 'Catastrophic damage'],
      ],
      note: 'It says nothing about surge, rain or the size of the storm. Other regions use their own scales.',
    },
    formulas: [
      ['The turning effect', 'f = 2 × Earth’s turning rate × sin(latitude)', 'Zero on the equator, stronger towards the poles.', 'At 15° it is a quarter of its value at the pole.', 'It acts on wide, slow motions over hours. It is far too weak to steer a tornado or a sink.'],
    ],
    notSame: [
      ['Hurricane, typhoon, cyclone', 'One kind of storm. Atlantic and eastern Pacific: hurricane. Western Pacific: typhoon. Indian Ocean and South Pacific: cyclone.'],
      ['Storm surge and tsunami', 'Both flood coasts. A surge is pushed by wind and builds over hours. A tsunami is started by moving ground and can arrive with no storm at all.'],
    ],
    open: 'Why some storms strengthen suddenly, in less than a day, is still being studied. It is one of the hardest things to forecast.',
    safety: 'These storms can usually be tracked for days, so there is often time to get ready. If officials tell you to leave a low coast, leave early. Keep out of flood water, and never go out in the calm eye: the wind comes back.',
    places: ['cyclone', 'gulf-coast', 'bhola'],
    related: [['Weather in motion', 'earth-history', 'weather'], ['Tornadoes', 'earth-science', 'tornadoes'], ['Jupiter’s Great Red Spot', 'planets', 'jupiter']],
    sources: cite('hurricaneForm', 'hurricaneHazards', 'windScale', 'surge', 'coriolis', 'katrina', 'bhola', 'hurricaneFaq'),
  },

  {
    id: 'lightning',
    text: {
      little: [
        'Clouds are made of tiny drops of water, so small that they float. In a big storm cloud, lots of the drops freeze. Bits of ice bump into each other, up and down, and the bumping makes electricity.',
        'When there is too much, a giant spark jumps. That is lightning! It makes the air so hot that the air bangs. The bang is thunder. Light is faster than sound, so you see the flash first. Count the seconds: three seconds means about one kilometre away.',
      ],
      junior: [
        'Warm air holds water as an invisible gas, water vapour. When air rises it expands and cools, and the vapour settles on tiny specks of dust or salt to make cloud drops. It takes about a million cloud drops to make one raindrop.',
        'In a storm cloud several kilometres tall, small ice crystals rise while heavier soft hail falls. When they collide, electric charge is passed between them. Usually the top of the cloud becomes positive and the middle and lower part negative. When the difference is great enough, a branching channel feels its way down in steps. It meets a spark reaching up from the ground, and a bright current rushes through. Most lightning stays inside the clouds.',
      ],
      teen: [
        'A cumulonimbus is powered by latent heat. Vapour condenses, warms the parcel of air, and keeps it lighter than its surroundings, so the updraft can pass 100 kilometres an hour in a severe storm. Cooling rain and falling hail drag air down on the other side. When downdrafts choke off the inflow, an ordinary storm dies within about an hour.',
        'Air is a good insulator, and the electric field measured in clouds is usually several times too weak to break it down. How the first spark starts is still a puzzle. Once started, a stepped leader advances in jumps of about 50 metres. When it connects with an upward streamer, the return stroke heats a channel as wide as a thumb to about 30,000 °C, roughly five times hotter than the surface of the Sun. The air expands explosively, and that shock becomes thunder.',
      ],
    },
    science: 'The leading charging mechanism is non-inductive: graupel and ice crystals exchange charge in rebounding collisions where supercooled water is present, with a sign that depends on temperature and water content. A typical negative cloud-to-ground flash carries about 30,000 amperes at peak and moves several to a few tens of coulombs, often in three or four strokes, which is why it can flicker. Thunder rumbles because sound from different parts of a channel kilometres long arrives at different times. Satellites count about 44 flashes a second worldwide, with an uncertainty of about 5. What starts a flash, given fields below the breakdown value of dry air, remains open.',
    steps: [
      ['Air rises and cools', 'Warm, damp air floats up and a cloud appears.', 'Rising air cools by about 1 °C each 100 metres until drops form, and more slowly after that, because condensing gives out heat.'],
      ['Ice bumps', 'High in the cloud, bits of ice bump and make electricity.', 'Above the freezing level, ice crystals and soft hail collide. The light crystals carry charge up while the heavier pieces carry the opposite charge down.'],
      ['A spark finds a path', 'A spark feels its way down, and another reaches up.', 'The leader moves in short jumps, branching as it goes. The part you see brightest is the return stroke, which travels up the finished path.'],
      ['Thunder rolls out', 'Hot air bangs. The sound reaches you later.', 'Light arrives almost at once. Sound takes about 3 seconds for each kilometre, so the wait tells you the distance.'],
    ],
    numbers: [
      ['Temperature of a channel', 'About 30,000 °C', 'For less than a thousandth of a second.'],
      ['Flashes around the world', 'About 44 each second', 'A yearly average from satellites, give or take 5. It includes flashes inside clouds.'],
      ['Peak current', 'Often about 30,000 A', 'It varies widely. A few pass 200,000 A.'],
      ['Most lightning in one place', 'About 233 flashes per square kilometre a year', 'Over Lake Maracaibo, Venezuela, from 16 years of satellite data.'],
      ['Cloud drops in a raindrop', 'About 1 million', 'For a 2 mm raindrop and 0.02 mm cloud drops.'],
    ],
    compare: {
      title: 'Reading the clouds',
      columns: ['Cloud', 'What it looks like', 'What it is made of', 'What it often means'],
      rows: [
        ['Cirrus', 'Thin, high wisps', 'Ice crystals', 'Fair for now. A change may follow in a day or so'],
        ['Cumulus', 'Puffy, with flat bases', 'Water drops', 'Fair, unless they grow tall'],
        ['Stratus', 'A flat grey blanket', 'Water drops', 'Dull, with drizzle at times'],
        ['Cumulonimbus', 'A tower with a flat, spread-out top', 'Water below, ice above', 'Thunder, heavy rain, sometimes hail'],
      ],
      note: 'Clouds are clues, not certain forecasts.',
    },
    formulas: [
      ['How far is the storm?', 'distance = speed of sound × waiting time', 'Sound goes about 340 metres each second.', 'A 9-second wait is about 3 km.', 'Sound speed changes with temperature. If you can hear thunder at all, you are close enough to be struck.'],
    ],
    notSame: [
      ['Lightning does strike twice', 'Tall buildings are struck many times a year.'],
      ['“Heat lightning”', 'It is ordinary lightning from a storm too far away for its thunder to be heard.'],
      ['Steam and cloud', 'Water vapour is invisible. The white part of a cloud, or of a kettle’s plume, is liquid drops.'],
    ],
    open: 'Nobody has settled how the first spark starts. One idea involves sharp ice and drops, another fast particles from space called cosmic rays.',
    safety: 'When thunder roars, go indoors. A sturdy building, or a car with a metal roof and the windows shut, is much safer than anywhere outdoors. Inside, keep away from windows, taps and anything that is plugged in. Wait 30 minutes after the last thunder before going out again.',
    places: ['maracaibo', 'congo-storms'],
    related: [['Tornadoes', 'earth-science', 'tornadoes'], ['The water cycle and ocean currents', 'earth-science', 'water'], ['Weather in motion', 'earth-history', 'weather']],
    sources: cite('lightning', 'lightningSafety', 'lightningCount', 'lightningSpots', 'lightningCapital', 'cloudTypes'),
  },

  {
    id: 'aurora',
    text: {
      little: [
        'Far in the north and far in the south, the night sky sometimes glows green and pink. The light ripples like a curtain. It is called an aurora.',
        'The Sun blows a stream of tiny bits into space all the time. Earth has an invisible shield, made by the hot metal deep inside it. The shield turns most of the stream aside. Some energy gets in and rushes down near the poles. It makes the air high above us glow.',
      ],
      junior: [
        'The Sun sends out a solar wind of charged particles at about 400 kilometres a second. Earth’s magnetic field, made by moving liquid iron in the outer core, pushes that wind aside. The protected space is the magnetosphere. It is squashed on the side facing the Sun and stretched into a long tail on the night side.',
        'Energy from the solar wind is stored in that tail. When the stretched field snaps back into a simpler shape, it throws electrons towards Earth along the field lines. They hit atoms 100 to 300 kilometres up. Oxygen glows green or, higher up, red. Nitrogen adds blue and purple. The aurora forms a ring around each magnetic pole.',
      ],
      teen: [
        'It is a common mistake to say that solar particles pour straight in at the poles. Most of the electrons that light bright auroras come from the magnetosphere itself, and are accelerated a few thousand kilometres above us. The solar wind supplies the energy, best of all when its magnetic field points south, opposite to Earth’s. Then the two fields can join and reconnect.',
        'Eruptions on the Sun, called coronal mass ejections, can arrive in one to four days and cause geomagnetic storms. The ring of aurora grows and moves towards the equator. The same storms push electric currents through power lines and pipelines, disturb radio and satellite navigation, and swell the upper air so that satellites slow down.',
      ],
    },
    science: 'Green light at 557.7 nm comes from atomic oxygen near 100 to 150 km. Red at 630.0 nm comes from a state that lasts about 110 seconds, so it survives only above about 200 km, where collisions are rare. Nitrogen ions emit at 427.8 nm. Spacecraft of the THEMIS mission timed a substorm in 2008 and found reconnection in the tail, about 20 Earth radii away, starting before the aurora brightened. Kp summarises global disturbance from 0 to 9 on a nearly logarithmic scale; it does not describe one town’s sky. The orientation of an ejection’s field is not known until it passes spacecraft about 1.5 million km upstream, which gives roughly 15 to 60 minutes of firm warning.',
    steps: [
      ['The Sun blows', 'The Sun sends a stream of tiny bits into space.', 'The solar wind takes roughly two to six days to travel 150 million kilometres.'],
      ['The shield turns it', 'Earth’s magnetic shield steers it around us.', 'The field stands off the wind at about 10 Earth radii on the day side. The tail stretches past the orbit of the Moon.'],
      ['The tail snaps', 'The long tail stretches and pings back like elastic.', 'Reconnection turns stored magnetic energy into moving particles and electric currents.'],
      ['The air glows', 'Energy rushes down and makes high air shine.', 'Electrons strike oxygen and nitrogen, which give out light in exact colours. A neon sign works in a similar way.'],
    ],
    numbers: [
      ['Height of the glow', 'About 100 to 300 km', 'Far above clouds and aeroplanes. Red tops can reach higher.'],
      ['Speed of the solar wind', 'About 300 to 800 km/s', 'Large eruptions can go past 2,000 km/s.'],
      ['Strongest storm recorded', 'The Carrington event, 1 to 2 September 1859', 'Auroras were seen in the tropics and telegraphs sparked. Its exact size is reconstructed from old records.'],
      ['Québec blackout', '13 March 1989: about 6 million people, for about 9 hours', 'Thought to be a smaller storm than 1859. Power grids have been improved since then.'],
      ['Recent widespread auroras', '10 to 11 May 2024', 'The first storm rated “extreme” (G5) since 2003, seen from unusually low latitudes.'],
    ],
    compare: {
      title: 'What the colours tell you',
      columns: ['Colour', 'Glowing gas', 'Usual height', 'How common'],
      rows: [
        ['Green', 'Oxygen atoms', 'About 100 to 150 km', 'Most common, and our eyes see green well'],
        ['Red', 'Oxygen atoms', 'Above about 200 km', 'Strong storms, or faint tops'],
        ['Blue and purple', 'Nitrogen', 'Below about 120 km, or high in sunlight', 'Active displays'],
      ],
      note: 'Cameras collect light for seconds, so photographs often look brighter and more colourful than the view by eye.',
    },
    formulas: [
      ['Travel time from the Sun', 'time = 150 million km ÷ speed', 'The faster the wind, the shorter the warning.', 'At 400 km/s it takes about 4.3 days. At 2,000 km/s, about 21 hours.', 'Real eruptions speed up or slow down on the way.'],
    ],
    notSame: [
      ['Not reflected light', 'An aurora is not sunlight shining off ice. The air itself is glowing.'],
      ['Geographic and magnetic poles', 'The aurora circles the magnetic poles, so northern Canada and Norway see more than Siberian towns at the same latitude.'],
    ],
    open: 'Scientists can say that a storm is likely, but not exactly where or when the lights will brighten. How different kinds of aurora are powered is still being worked out.',
    safety: 'The light of an aurora does not harm people who watch it from the ground. It shines about 100 km up, with the air in between. The same storms can upset power supplies, radio and satellites. If you go out to watch, plan for the cold and the dark.',
    places: ['tromso', 'quebec-1989'],
    related: [['The Sun', 'stars', 'sun'], ['Inside Earth and moving plates', 'earth-science', 'plates'], ['Clouds, lightning and thunder', 'earth-science', 'lightning']],
    sources: cite('auroras', 'auroraNoaa', 'geomagnetic', 'substorms', 'quebec'),
  },
];
