// Dynamic Earth articles about the ground: plates, volcanoes, earthquakes, tsunamis.
//
// An article is:
//   text       { little, junior, teen }, each a list of paragraphs
//   science    the extra note for Science mode, with terms, methods and limits
//   steps      [heading, little, more]: how it works, in order
//   numbers    [label, value, caveat]: every figure has a unit and says what it leaves out
//   compare    { title, columns, rows, note }: a table
//   formulas   [name, formula, meaning, worked example, where it fails]
//   notSame    [heading, text]: things that are easy to mix up
//   open       what nobody can say yet
//   safety     calm advice, in words for everyone
//   places     ids of points on the globe
//   related    [label, category, id]
//   sources    keys in sources.js

import { cite } from './sources.js';

export const GROUND_ARTICLES = [
  {
    id: 'plates',
    text: {
      little: [
        'Earth is a bit like a peach. It has a thin skin called the crust, a thick middle called the mantle, and a hot metal heart called the core.',
        'The skin is cracked into giant pieces called plates. They carry the land and the sea floor, and they creep along about as fast as your fingernails grow. You cannot feel it, but it never stops.',
      ],
      junior: [
        'If you could dig to the centre of Earth, you would travel 6,371 kilometres. First comes the crust: about 7 kilometres thick under the oceans, and usually 30 to 50 under the land. Then comes the mantle, nearly 2,900 kilometres of hot rock. Then the outer core, which is liquid metal, and last the inner core, a solid metal ball hotter than most furnaces.',
        'The crust and the stiff top of the mantle are broken into plates. Below them the mantle is solid, but hot enough to flow very slowly. Heat escaping from inside keeps everything moving. Where plates meet, they pull apart, push together or slide past each other, and that is where most earthquakes and volcanoes are.',
      ],
      teen: [
        'Earth’s layers can be described in two ways. By chemistry there is a light crust, a rocky mantle and an iron core. By strength there is a stiff lithosphere, a weaker asthenosphere that creeps, a stiffer lower mantle, a liquid outer core and a solid inner core. Plates are pieces of lithosphere, so a plate is much thicker than the crust it carries: often around 100 kilometres.',
        'Plates are not rafts on a sea of lava. The mantle below them is almost entirely solid rock that deforms by a few centimetres a year. The biggest force on many plates seems to be their own cold, dense edges sinking into the mantle, called slab pull. The high ground of mid-ocean ridges adds a push. Convection of the mantle and the motion of the plates are two views of one cooling planet.',
      ],
    },
    science: 'The layers are read from seismic waves. S waves do not cross the outer core, so it must be liquid. In 1936 Inge Lehmann explained faint P waves in the core’s “shadow zone” with a separate inner core. Plate motion is measured directly by satellite positioning to about a millimetre a year, and over millions of years by symmetrical magnetic stripes on the sea floor. The balance of driving forces, and how far some deep plumes rise, are still studied.',
    steps: [
      ['Heat leaks out', 'Earth is still hot inside. The heat slowly escapes.', 'About half of the heat leaving Earth comes from radioactive uranium, thorium and potassium, and the rest is left over from the planet’s formation. The exact split is uncertain. The outflow averages less than a tenth of a watt per square metre, far too little to notice.'],
      ['Plates pull apart', 'Under the sea, plates move apart and new floor fills the gap.', 'At a divergent boundary the mantle rises, the pressure on it drops and a little of it melts. The melt freezes into new ocean crust. The Mid-Atlantic Ridge opens by roughly 2 to 5 centimetres a year.'],
      ['Plates push together', 'Sometimes one plate dives under another. Sometimes the land crumples into mountains.', 'At a convergent boundary, old and dense ocean plate sinks in a subduction zone, making trenches, volcanoes and the largest earthquakes. When two continents meet, neither sinks easily, so the crust thickens. That is how the Himalaya grew.'],
      ['Plates slide past', 'Some plates rub sideways, like two people squeezing past in a corridor.', 'At a transform boundary crust is neither made nor destroyed. Strain builds on locked faults and is released in earthquakes. The San Andreas Fault is one example, and thousands of shorter ones cut the mid-ocean ridges.'],
    ],
    numbers: [
      ['Distance to the centre', '6,371 km', 'An average. Earth bulges, so the equator is about 21 km farther from the centre than the poles.'],
      ['Crust thickness', 'About 7 km under oceans, 30 to 50 km under most land', 'Up to about 70 km under high mountains.'],
      ['Temperature at the centre', 'About 5,000 to 6,000 °C', 'Estimated from laboratory work on iron under pressure. Nobody has measured it.'],
      ['Speed of a plate', 'Roughly 1 to 10 cm a year', 'A long-term average. On a locked fault it can arrive as one sudden jump.'],
      ['Oldest ocean floor', 'About 180 to 200 million years', 'Most of it is younger, because it is recycled at trenches. Some land rock is 4 billion years old.'],
      ['Deepest hole ever drilled', '12.3 km, at Kola in Russia', 'Less than 0.2% of the way to the centre.'],
    ],
    compare: {
      title: 'Three ways plates meet',
      columns: ['Boundary', 'Motion', 'What you find', 'Example'],
      rows: [
        ['Divergent', 'Apart', 'Ridges, rift valleys, runny lava, mostly smaller quakes', 'Mid-Atlantic Ridge, East African Rift'],
        ['Convergent', 'Together', 'Trenches, volcano chains, high mountains, the biggest quakes', 'Japan, the Andes, the Himalaya'],
        ['Transform', 'Sideways', 'Long faults, few volcanoes, shallow quakes', 'San Andreas Fault'],
      ],
      note: 'Real boundaries are often wide, messy zones, and many mix two kinds of motion.',
    },
    formulas: [
      ['Distance a plate travels', 'distance = speed × time', 'One centimetre a year is the same as 10 kilometres in a million years.', 'At 3 cm a year, 180 million years gives 5,400 km, close to the width of the Atlantic between Africa and North America.', 'It assumes one steady speed. Real plates speed up, slow down and turn.'],
    ],
    notSame: [
      ['The mantle is not a sea of lava', 'It is hot, solid rock. Only small pockets melt, usually a few percent of the rock at a time.'],
      ['A plate is not a continent', 'Most plates carry both land and sea floor. The Pacific Plate is nearly all ocean.'],
    ],
    open: 'Scientists do not agree on exactly when plate tectonics began. Suggestions range from before 4 billion to about 1 billion years ago, because so little early rock survives.',
    places: ['mid-atlantic-ridge', 'mariana-trench', 'andes', 'himalaya', 'east-africa', 'san-andreas'],
    related: [['Pangaea to today', 'earth-history', 'drift'], ['How volcanoes work', 'earth-science', 'volcanoes'], ['Earthquakes', 'earth-science', 'earthquakes'], ['Compare planet interiors', 'science', 'planet-interiors']],
    sources: cite('insideEarth', 'plateMotion', 'plateHistory', 'subduction', 'earthFacts', 'eastAfrica'),
  },

  {
    id: 'volcanoes',
    text: {
      little: [
        'Deep underground it is so hot that some of the rock has melted. Melted rock under the ground is called magma. When it comes out, we call it lava.',
        'Some volcanoes pour out runny lava, like warm honey. Others are plugged with thick, sticky magma. Gas gets trapped inside it, like the fizz in a shaken bottle. When it bursts out, it throws ash high into the sky.',
      ],
      junior: [
        'Magma forms when hot rock rises and the squeeze on it eases, or when water from a sinking plate helps rock to melt. Magma is lighter than the solid rock around it, so it rises and collects in chambers a few kilometres down.',
        'What happens next depends on two things: how sticky the magma is, and how much gas it holds. Runny basalt lets bubbles escape, so lava flows for kilometres and builds a wide, gentle shield volcano such as Mauna Loa. Sticky magma traps the bubbles. Pressure builds until the magma shatters into ash, and layers of ash and lava build a steep composite volcano such as Mount St. Helens.',
      ],
      teen: [
        'Rock can melt without being heated. At ridges and hotspots, rising mantle melts because the pressure drops. Above a subduction zone, water released from the sinking plate lowers the melting point of the mantle. Both routes make basalt first. As basalt cools and mixes with crust it gains silica, turning into andesite, dacite or rhyolite.',
        'Silica links into chains that make magma thicker, by factors of thousands to millions. As magma rises, dissolved water and carbon dioxide come out as bubbles, just as they do when you open a fizzy drink. In runny magma the bubbles slip away. In sticky magma they cannot, and the foam tears apart into ash and pumice. The result can be a tall ash column, or a pyroclastic flow: a ground-hugging avalanche of hot gas, ash and rock faster than a car on a motorway.',
      ],
    },
    science: 'Style follows from viscosity and volatile content, but not perfectly: water meeting basalt can also drive violent explosions. Size is compared with the Volcanic Explosivity Index, a logarithmic scale of erupted ash volume where most steps are a factor of ten. It ignores lava and gas, so it undervalues big lava eruptions. Observatories watch seismicity, ground swelling by satellite radar and positioning, gas ratios and heat. These give probabilities, not dates. At Pinatubo in 1991 such signals led to an evacuation that saved thousands of lives, but unrest often ends with no eruption at all.',
    steps: [
      ['Rock melts', 'Hot rock from deep down turns to magma.', 'It melts because pressure falls, at ridges and hotspots, or because water is added, above sinking plates. Only a small part of the rock melts.'],
      ['Magma rises and waits', 'Magma is lighter than the rock around it, so it floats up and gathers.', 'It pauses in chambers that are more like hot, mushy sponges than open caves. The ground above can swell by centimetres to metres.'],
      ['Bubbles grow', 'Gas makes bubbles, like opening a fizzy drink.', 'Lower pressure lets water vapour, carbon dioxide and sulfur gases leave the melt. A litre of magma can make hundreds of litres of gas.'],
      ['It erupts', 'Runny lava flows. Sticky magma bursts into ash.', 'If gas escapes gently, lava flows or fountains. If the foam shatters, ash can climb more than 30 kilometres, into the stratosphere.'],
    ],
    numbers: [
      ['Potentially active volcanoes', 'About 1,350', 'On land and islands. It leaves out the long belts of volcanoes along the ocean ridges. About 500 have erupted in historical time.'],
      ['Temperature of runny basalt', 'About 1,100 to 1,250 °C', 'Sticky rhyolite is cooler, often 700 to 900 °C.'],
      ['Mauna Loa above the sea', '4,170 m', 'From the sea floor it stands about 9 km tall, and it has pressed the crust down below that.'],
      ['Mount St. Helens, 18 May 1980', '57 people killed, and about 400 m lost from the summit', 'It began with an earthquake and the largest landslide ever recorded in the USA.'],
      ['Kīlauea, 2018', 'Hundreds of homes destroyed by lava','Runny lava came up through cracks far down the volcano’s side, while the ground at the summit collapsed. A gentle kind of eruption can still do great harm.'],
      ['Pinatubo cooled the world', 'About 0.5 °C for a year or two after 1991', 'From close to 20 million tonnes of sulfur dioxide. It did not stop longer-term warming.'],
    ],
    compare: {
      title: 'Shield or composite?',
      columns: ['', 'Shield volcano', 'Composite volcano', 'Caldera system'],
      rows: [
        ['Shape', 'Wide and gentle, like a shield on the ground', 'Steep cone', 'A huge hollow, often hard to notice'],
        ['Magma', 'Runny basalt, about 50% silica', 'Andesite and dacite, about 57 to 70%', 'Often rhyolite, over 70%'],
        ['Usual style', 'Lava flows and fountains', 'Explosions, ash, lava domes, mudflows', 'Rare giant eruptions, many small ones'],
        ['Example', 'Mauna Loa, Kīlauea', 'Fuji, St. Helens, Pinatubo', 'Yellowstone'],
      ],
      note: 'One volcano can change its behaviour. These are usual patterns, not promises.',
    },
    formulas: [
      ['Bubbles from falling pressure', 'pressure = density × g × depth', 'The weight of the rock above keeps gas dissolved in the magma. Rise, and the squeeze falls.', 'At 5 km under rock of 2,700 kg/m³ the pressure is about 130 million pascals, roughly 1,300 times the air pressure at sea level.', 'Real magma can be over- or under-pressured compared with the rock around it.'],
    ],
    notSame: [
      ['Magma and lava', 'The same melted rock. It is magma below ground and lava once it reaches the surface.'],
      ['Smoke and ash', 'Volcanic ash is not burnt. It is tiny pieces of shattered glass and rock, hard enough to scratch a window and heavy enough to break a roof.'],
      ['Hotspots and plate edges', 'Most volcanoes line plate boundaries. A hotspot, such as Hawaiʻi, sits over rising hot rock while the plate slides across it.'],
      ['Photographs and this drawing', 'A series of photographs taken on 18 May 1980 shows the side of Mount St. Helens sliding away as the eruption begins. That is evidence of what happened there. The animation on this page is a simple model of a different kind of eruption, straight up.'],
    ],
    open: 'Nobody can give the date of a volcano’s next eruption years ahead. The largest signs usually come days to weeks before, and sometimes they fade away. Yellowstone is not “overdue”: volcanoes do not keep a timetable.',
    safety: 'Most people never see an eruption. Scientists watch many of the most dangerous volcanoes day and night, though not every volcano. If you live near one or visit one, know the local plan, keep out of closed areas, and leave as soon as officials say so. If ash is falling and you have not been told to leave, stay indoors with the windows shut.',
    places: ['hawaii', 'mount-st-helens', 'pinatubo', 'krakatau', 'yellowstone', 'ring-of-fire'],
    related: [['Inside Earth and moving plates', 'earth-science', 'plates'], ['Lava worlds: Io', 'more', 'io'], ['Tsunamis', 'earth-science', 'tsunamis']],
    sources: cite('aboutVolcanoes', 'eruptHow', 'volcanoTectonics', 'volcanoCount', 'hotspots', 'ringOfFire', 'stHelens', 'stHelens1980', 'stHelensPhotos', 'pinatubo', 'krakatau', 'maunaLoa', 'kilauea', 'kilauea2018', 'yellowstone'),
  },

  {
    id: 'earthquakes',
    text: {
      little: [
        'Big pieces of Earth’s crust try to slide past each other, but their rough edges get stuck. They bend a tiny bit more every year, like a ruler held at both ends.',
        'Then the stuck part slips. Snap! Wiggles run out through the ground in every direction, like ripples in a pond. Those wiggles are an earthquake. Most are so small that only machines can feel them.',
      ],
      junior: [
        'An earthquake is a sudden slip along a crack in the rock, called a fault. The place where the slip starts, deep down, is the focus. The spot on the surface right above it is the epicentre.',
        'The slip sends out waves. P waves arrive first. They squeeze and stretch the ground, like a pushed spring. S waves come next and shake it from side to side. Slower waves then roll along the surface and often do most of the damage. By timing the gap between P and S at three or more stations, scientists can work out where the quake was.',
      ],
      teen: [
        'Rocks on both sides of a locked fault bend like a loaded spring. When friction gives way, the fault slips and the rocks rebound. Geologist Harry Reid worked this out from fences and roads that had shifted in the 1906 San Francisco earthquake. The slip races along the fault at 2 to 3 kilometres a second, so a great earthquake can go on tearing for minutes.',
        'Magnitude and intensity answer different questions. Moment magnitude measures the size at the source: fault area × average slip × rock stiffness. There is one value for a quake. Intensity describes the shaking at one place, from I, not felt, to X, extreme. It changes with distance, depth and soil, so a single quake has a whole map of intensities. The original Richter scale is rarely used today, because it runs out of range for large quakes.',
      ],
    },
    science: 'Magnitude is logarithmic, and two different ratios are easily confused. Moment magnitude is Mw = ⅔(log₁₀M₀ − 9.1), with M₀ in newton metres. By that definition one unit is about 32 times the seismic moment, and on average about 32 times the radiated energy, so two units are 1,000 times. It is not read from the height of a wiggle. The familiar “ten times” is about a seismogram: the amplitude of the same kind of wave, at the same period and distance. It fails for the largest quakes, where scales based on amplitude saturate. P waves are compressional and cross solids and liquids; S waves are shear waves and cannot cross liquids. No method has reliably predicted the time, place and size of an earthquake. Forecasts give probabilities over years, while early warning only outruns waves that have already started.',
    steps: [
      ['Strain builds', 'Rough edges stick while the plates keep pushing.', 'Plates keep moving by centimetres a year while friction locks the fault. Satellite positioning can see the land bending.'],
      ['The fault slips', 'The stuck part lets go all at once.', 'Slip starts at the focus and spreads. In the largest quakes hundreds of kilometres of fault move by many metres.'],
      ['Waves spread', 'Push-pull waves come first. Side-to-side waves come next.', 'P waves travel at roughly 5 to 8 km/s in the crust and upper mantle, S waves at about 3 to 4.5 km/s, and surface waves slower still.'],
      ['The ground settles', 'Smaller shakes, called aftershocks, may follow.', 'Aftershocks become less frequent with time in a fairly regular way. Now and then a larger one follows, and then the first quake is renamed a foreshock.'],
    ],
    numbers: [
      ['Quakes located each year', 'About 20,000, or 55 a day', 'By the US national centre. Many more tiny ones go uncounted.'],
      ['Magnitude 7 or larger', 'About 16 a year on average', 'Some years have far fewer, others more than 20. A busy year is not a sign that more are coming.'],
      ['Largest ever recorded', 'Magnitude 9.5, Chile, 22 May 1960', 'Instruments go back only about a century.'],
      ['One step up the scale', 'About 32 times the energy', 'Two steps are 1,000 times. On a seismogram the same kind of wave, at the same distance, is about 10 times taller for each step. That second rule breaks down for the largest quakes.'],
      ['Deepest quakes', 'About 700 km down', 'Only in sinking plates. Deeper than that, no quakes have been confirmed.'],
    ],
    compare: {
      title: 'Three kinds of fault',
      columns: ['Fault', 'What the rock does', 'Usual setting', 'Example'],
      rows: [
        ['Normal', 'Pulled apart, so one side drops', 'Divergent: rifts and ridges', 'East African Rift'],
        ['Reverse or thrust', 'Pushed together, so one side climbs over', 'Convergent: subduction and mountains', 'Chile 1960, Japan 2011'],
        ['Strike-slip', 'Slides sideways', 'Transform', 'San Andreas, 1906'],
      ],
      note: 'Many faults mix sideways and up-and-down slip, and some quakes strike far from any plate edge.',
    },
    formulas: [
      ['Energy between two magnitudes', 'energy ratio = 10^(1.5 × difference)', 'Magnitude counts powers, not amounts.', 'From magnitude 6 to 8 is 10^3, so 1,000 times the energy.', 'It compares typical radiated energy, and two quakes of one magnitude can differ. Damage also depends on depth, distance, soil and buildings.'],
      ['How far away was it?', 'distance ≈ 8 km × seconds between P and S', 'The wait grows with distance because P waves are faster.', 'A 10-second gap means roughly 80 km.', 'Only for fairly near quakes in ordinary crust.'],
    ],
    notSame: [
      ['Magnitude and intensity', 'Magnitude is like the power of a light bulb. Intensity is like how bright it looks from where you stand.'],
      ['Earthquakes and weather', 'There is no “earthquake weather”. Weather happens in the air. Quakes start kilometres underground, in every season.'],
      ['Early warning and prediction', 'Early warning spots a quake that has started and sends a message ahead of the slower waves. It gives seconds, not days.'],
    ],
    open: 'Why some small slips stop and others grow into giants is one of the big open questions. It is a main reason why nobody can predict earthquakes.',
    safety: 'If the ground ever shakes, the advice is simple: drop down, get under something strong and hold on until it stops. If you are by the sea and the shaking was long or strong, go to high ground as soon as it stops. Buildings designed for earthquakes are much less likely to collapse.',
    places: ['san-andreas', 'valdivia', 'tohoku', 'sumatra-2004', 'andes'],
    related: [['Tsunamis', 'earth-science', 'tsunamis'], ['Inside Earth and moving plates', 'earth-science', 'plates'], ['Glaciers, erosion and landslides', 'earth-science', 'ice']],
    sources: cite('quakeScience', 'magnitude', 'faults', 'quakePredict', 'quake1906', 'valdivia', 'momentScale', 'subduction'),
  },

  {
    id: 'tsunamis',
    text: {
      little: [
        'Sometimes the sea floor jumps in a big earthquake. It pushes up all the water above it, right to the top. The water spreads out in long, long waves.',
        'Out at sea the waves are low, and a boat would hardly bob. They race along as fast as an aeroplane. Near the beach they slow down and pile up higher. More than one wave comes, so people wait on high ground until experts say it is safe.',
      ],
      junior: [
        'A tsunami is a set of very long waves made when a lot of water is suddenly moved. Usually an undersea earthquake lifts or drops the sea floor. Landslides, volcanoes and, very rarely, asteroids can do it too.',
        'Wind waves only stir the top of the sea. A tsunami moves the water all the way from the surface to the sea floor. In deep water it may be less than a metre high and hundreds of kilometres long, so ships do not notice it. In shallow water the front slows down, the back catches up, and the wave grows taller. It often comes ashore like a fast tide that keeps rising for many minutes.',
      ],
      teen: [
        'Because its wavelength is far longer than the ocean is deep, a tsunami behaves as a shallow-water wave even in the deepest sea. Its speed depends only on depth: the square root of g times h. In 4,000 metres of water that is about 200 metres a second, or 710 kilometres an hour. In 10 metres of water it is about 36 kilometres an hour, still faster than most people can run.',
        'As the wave slows, its energy is squeezed into a shorter and shallower column of water, so it grows. This is shoaling. The shape of the bay, reefs and sea floor then decide the rest, which is why neighbouring beaches can see very different heights. The trough can arrive first, and the sea seems to drain away. Waves come 10 minutes to an hour or more apart, for many hours, and the first is often not the largest.',
      ],
    },
    science: 'For wavelength λ much greater than depth h, dispersion is weak and phase speed c = √(gh). With no losses, Green’s law gives height growing as h to the power −¼, so going from 4,000 m to 10 m multiplies height by about 4.5. It fails near shore, where waves steepen, break, reflect and resonate in bays. Initial height comes mostly from vertical sea-floor displacement over an area often 100 km by hundreds of kilometres, so large thrust earthquakes matter most and strike-slip ones usually make small tsunamis. Pressure sensors on the deep-sea floor, such as the DART stations, observe the passing wave itself, even when it is only centimetres high. The height forecast for a coast is a model result. The observations correct it while the waves are still travelling, and cannot make it certain.',
    steps: [
      ['The sea floor moves', 'The bottom of the sea jumps up or drops down.', 'A thrust quake can lift a strip of sea floor by several metres in a minute or two. The water above has no time to run off sideways, so the surface copies the shape.'],
      ['Long waves race away', 'The bump of water spreads out both ways, as fast as a jet.', 'The hump splits into waves going towards the near coast and out to sea. Peaks can be 100 to 500 kilometres apart, and lose little energy.'],
      ['Shallow water slows them', 'Near the beach the waves slow down and grow tall.', 'Speed falls with depth, so the back of the wave catches up with the front. Length shrinks and height grows.'],
      ['Waves keep coming', 'It is a family of waves, not just one.', 'Run-up, the highest point reached on land, can be much greater than the height at the coast. Currents stay dangerous for hours.'],
    ],
    numbers: [
      ['Speed in 4,000 m of water', 'About 710 km/h', 'From √(gh). It ignores small effects such as Earth’s curve and the stretch of the sea floor.'],
      ['Time between waves', 'Roughly 5 minutes to 2 hours', 'Wind waves arrive every 5 to 20 seconds.'],
      ['Indian Ocean, 26 December 2004', 'About 230,000 people killed in more than a dozen countries', 'The deadliest on record. That ocean had no warning system then. It has one now.'],
      ['Japan, 11 March 2011', 'Run-up close to 40 m in places', 'The height at most of the coast was far less. Warnings and walking uphill saved many lives.'],
      ['Highest run-up known', '524 m, Lituya Bay, Alaska, 1958', 'A splash from a rockfall into a narrow bay. It faded quickly with distance and is not typical.'],
    ],
    compare: {
      title: 'Three things that make the sea move',
      columns: ['', 'Ordinary waves', 'Tide', 'Tsunami'],
      rows: [
        ['Cause', 'Wind', 'Gravity of the Moon and Sun', 'Sudden movement of water'],
        ['Time between peaks', 'Seconds', 'About 12 hours 25 minutes, in most places', 'Minutes to an hour or two'],
        ['Length', 'Tens to hundreds of metres', 'Thousands of kilometres', 'Tens to hundreds of kilometres'],
        ['Water that moves', 'Near the surface', 'Top to bottom', 'Top to bottom'],
      ],
      note: 'A tsunami is not a “tidal wave”: tides do not cause it. High tide can make its flooding worse.',
    },
    formulas: [
      ['Speed of a tsunami', 'speed = √(g × depth)', 'Only the depth matters, because the wave is so much longer than the sea is deep.', '√(9.81 × 4,000) ≈ 198 m/s, about 710 km/h.', 'Not for wind waves in deep water, whose speed depends on their length.'],
      ['Growth near the shore', 'height grows with depth^(−¼)', 'Slower water has to carry the same energy.', 'From 4,000 m to 10 m, 0.5 m grows to about 2.2 m.', 'It ignores breaking, friction and the shape of the bay.'],
    ],
    notSame: [
      ['Tsunami and surf', 'Surf breaks and runs back in seconds. A tsunami can push inland for many minutes and carry heavy objects with it.'],
      ['A strong earthquake and a tsunami', 'Most earthquakes make no tsunami. It usually takes a large, shallow one that moves the sea floor up or down.'],
      ['A measurement and a forecast', 'A sensor on the deep-sea floor weighs the water above it, so it records a wave that has really passed, as several did off Japan in March 2011. How high the sea will rise at a beach is worked out by a computer model. The sensors improve the model, but it can still be wrong.'],
    ],
    open: 'How high the water will get at one beach is hard to say until the waves have been measured. Landslide tsunamis are hardest of all, as they can arrive in minutes and may have no large earthquake to announce them.',
    safety: 'If you are at the coast and feel long or strong shaking, or see the sea rush out, go to high ground or well inland straight away. Do not wait for a siren: a wave from nearby can arrive before any warning. Stay there until officials say that it is safe, because later waves can be larger. Warning centres listen all day, every day.',
    places: ['sumatra-2004', 'tohoku', 'valdivia', 'lituya-bay', 'krakatau'],
    related: [['Earthquakes', 'earth-science', 'earthquakes'], ['Glaciers, erosion and landslides', 'earth-science', 'ice'], ['The water cycle and ocean currents', 'earth-science', 'water']],
    sources: cite('tsunami', 'tsunamiGuide', 'slideTsunami', 'subduction', 'sumatra', 'tohoku', 'dart', 'lituya', 'tsunamiCentre'),
  },
];
