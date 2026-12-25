# Dynamic Earth

How Earth works: ten illustrated articles, each with animated diagrams, a small calculator, places on the globe and a spoken tour. It opens at `#encyclopedia/earth-science`.

- [Files](#files)
- [How it loads](#how-it-loads)
- [Add or change something](#add-or-change-something)
- [Rules the tests check](#rules-the-tests-check)
- [Before a release](#before-a-release)

## Files

| Path | What it holds |
| --- | --- |
| `src/data/earth-science/manifest.js` | The ten topics, their groups and the finder's search words. Loaded at the start |
| `src/data/earth-science/articles*.js`, `overview.js` | The words, at four reading ages |
| `src/data/earth-science/labs.js`, `src/lib/earth-physics.js` | The calculators and the formulas behind them |
| `src/data/earth-science/sources.js` | Every cited page. Loaded at the start, because the pins show links |
| `src/data/earth-science/tours/` | Spoken tours, one file for each topic |
| `src/data/earth-science/guide.js` | Lets Ask the Atlas quote the articles |
| `src/data/points/dynamic-earth.js` | Pins on the globe. Loaded at the start. See [the points guide](points-and-life.md) |
| `src/data/earth-outline.js` | The outline of the land, for the globe and the flat map. Loaded at the start |
| `src/art/motion-kit.js`, `src/art/earth-diagrams*.js` | Original SVG diagrams |
| `src/ui/dynamic-earth.js`, `dynamic-earth.css` | The page and the animation player |

## How it loads

The topic names, the pins with their links, and the outline of the land come with the atlas. The rest is downloaded when it is wanted:

- the page, articles and diagrams when somebody first opens the section
- one topic's narration when somebody first presses its **Listen**
- the guide's sections when Ask the Atlas first opens

If a download fails, the page says so and offers **Try again**.

## Add or change something

**A topic.** Add it to `manifest.js`, then write an article, a diagram, a lab, a tour and at least one pin with that `topic`. The tests name whatever is missing.

**A diagram.** Give it modes, and give each mode steps with a caption. Draw from one number between 0 and 1, so that the slider, the step buttons and playback all show the same picture. Save all of them as SVG files to look at:

```sh
ORBIT_SAVE_DIAGRAMS=/tmp/earth-diagrams node --test tests/dynamic-earth-diagrams.test.js
```

**A tour.** Each age has its own script of six chapters. It must last 5 to 10 minutes at the speed for that age, which is set in `TOUR_PROFILES`.

## Rules the tests check

- Every article has all four ages, sources, places, numbers with units, and what is still uncertain.
- No animation or tour is worded as a forecast, and no safety advice promises that something is without risk.
- Measurements are kept apart from models and judgements: a deep-sea sensor and a tsunami forecast, a radar wind and a damage rating, photographs and a drawing.
- Winds, swirls, waves and labels in the drawings move the right way.
- Tours for ages 5–7 and 8–12 about a hazard say how to stay safe.
- No diagram flashes. Motion starts only on **Play**, and stops when the page is left, hidden or covered. With reduced motion on, **Play** is replaced by steps.
- Each diagram has a written description, and everything works from the keyboard.
- No sentence is reused between two tours.
- Every cited address is listed [below](#2-open-the-addresses-that-need-a-person) exactly once.

## Before a release

This section was written, and later reviewed, without reading the cited pages. These steps need a person.

### 1. Compare the figures with the cited pages

Four facts were matched to a source by a web search during the review:

| Fact | Source |
| --- | --- |
| Lake Maracaibo: 233 flashes per square kilometre a year | NASA |
| Bhola cyclone, 1970: an estimated 300,000 to 500,000 deaths | World Meteorological Organization |
| Tornado in Bangladesh, 1989: the deadliest on record | World Meteorological Organization |
| Québec, 1989: 6 million people without power for 9 hours | NASA |

The sums in the calculators and formulas are checked by the tests. **No other figure has been compared with its page.** Start with the ones that are easiest to get wrong:

- Deaths, magnitudes and dates for the other historical events, and the figure of about 1,300 deaths for 1989
- About 205 flashes per square kilometre a year in the Congo
- Kīlauea, 2018: the article says only “hundreds of homes”. The cited page may give a number
- The flow of the undersea waterfall in the Denmark Strait, about 3 million cubic metres a second

### 2. Open the addresses that need a person

A script asked for 66 addresses in December 2026. An address that loads is not proof that the page says what the atlas says.

Four were broken and have been replaced: the NOAA NSSL pages on tornadoes and lightning (410), a NOAA page on the Coriolis effect (it loads, but says “Page Not Found”) and a NASA page on the Québec blackout (404).

#### Loaded

These answered, with a title that fits. The two `swpc.noaa.gov` addresses now lead to `spaceweather.gov`.

- https://science.nasa.gov/earth/facts/
- https://science.nasa.gov/earth/earth-observatory/the-water-cycle/
- https://pubs.usgs.gov/gip/volc/tectonics.html
- https://oceanservice.noaa.gov/facts/how-hurricanes-form.html
- https://www.noaa.gov/explainers/explainer-understanding-hurricane-hazards
- https://pubs.usgs.gov/gip/dynamic/understanding.html
- https://pubs.usgs.gov/gip/dynamic/developing.html
- https://pubs.usgs.gov/gip/dynamic/hotspots.html
- https://pubs.usgs.gov/gip/dynamic/fire.html
- https://pubs.usgs.gov/gip/dynamic/East_Africa.html
- https://pubs.usgs.gov/gip/dynamic/inside.html
- https://pubs.usgs.gov/fs/1997/fs113-97/
- https://earthquake.usgs.gov/earthquakes/events/1906calif/
- https://oceanservice.noaa.gov/facts/tsunami.html
- https://www.noaa.gov/jetstream/tsunamis
- https://www.tsunami.gov/
- https://pubs.usgs.gov/publication/pp354C
- https://www.spc.noaa.gov/faq/tornado/
- https://www.spc.noaa.gov/efscale/
- https://www.weather.gov/oun/events-20130531
- https://www.weather.gov/oun/events-19990503
- https://www.nhc.noaa.gov/aboutsshws.php
- https://www.nhc.noaa.gov/surge/
- https://www.weather.gov/mob/katrina
- https://www.weather.gov/safety/lightning
- https://www.noaa.gov/jetstream/clouds
- https://oceanservice.noaa.gov/facts/conveyor.html
- https://oceanservice.noaa.gov/facts/gulfstreamspeed.html
- https://oceanservice.noaa.gov/facts/largest-waterfall.html
- https://science.nasa.gov/sun/auroras/
- https://www.swpc.noaa.gov/phenomena/aurora
- https://www.swpc.noaa.gov/phenomena/geomagnetic-storms
- https://nsidc.org/learn/parts-cryosphere/glaciers
- https://doi.org/10.5194/tc-8-209-2014
- https://www.nps.gov/grca/learn/nature/grca-geology.htm
- https://www.nps.gov/yose/learn/nature/geology.htm

#### Loaded, but the content was not seen

The three earthquake pages came back with no title. The paper on Vaiont stopped at a “Redirecting” page. Open them in a browser.

- https://earthquake.usgs.gov/earthquakes/eventpage/official19600522191120_30/executive
- https://earthquake.usgs.gov/earthquakes/eventpage/official20110311054624120_30/executive
- https://earthquake.usgs.gov/earthquakes/eventpage/official20041226005853450_30/executive
- https://doi.org/10.1016/S0169-555X(03)00052-7

#### Refused (403)

These sites refused the script. That does not show whether the pages are there, so the official links stay. Open them in a browser. The Smithsonian page also said that its site was temporarily unavailable.

- https://www.usgs.gov/programs/VHP/about-volcanoes
- https://www.usgs.gov/faqs/how-do-volcanoes-erupt
- https://www.usgs.gov/programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity
- https://www.usgs.gov/special-topics/subduction-zone-science/science/introduction-subduction-zones-amazing-events
- https://www.usgs.gov/faqs/how-do-landslides-cause-tsunamis
- https://www.usgs.gov/faqs/how-many-active-volcanoes-are-there-earth
- https://www.usgs.gov/volcanoes/mount-st.-helens
- https://www.usgs.gov/volcanoes/kilauea
- https://www.usgs.gov/volcanoes/mauna-loa
- https://www.usgs.gov/volcanoes/yellowstone
- https://volcano.si.edu/volcano.cfm?vn=262000
- https://www.usgs.gov/programs/earthquake-hazards/science-earthquakes
- https://www.usgs.gov/faqs/can-you-predict-earthquakes
- https://www.usgs.gov/faqs/what-a-fault-and-what-are-different-types
- https://doi.org/10.1029/JB084iB05p02348
- https://www.aoml.noaa.gov/hrd-faq/
- https://doi.org/10.1029/2002JD002347
- https://doi.org/10.1175/BAMS-D-14-00193.1
- https://www.usgs.gov/special-topics/water-science-school/science/where-earths-water
- https://doi.org/10.1126/science.1160495
- https://www.usgs.gov/faqs/what-a-landslide-and-what-causes-one
- https://www.usgs.gov/programs/landslide-hazards

#### Not in the check

These were added in the review: four replacements, a second page on tornadoes and eight new sources. They were found by a web search, and the script has not asked for them. The titles shown in the atlas describe the pages and may not match their headings word for word.

- https://www.noaa.gov/jetstream/thunderstorms/thunderstorm-hazards-tornadoes
- https://www.noaa.gov/education/resource-collections/weather-atmosphere/tornadoes
- https://www.noaa.gov/jetstream/lightning/how-lightning-is-created
- https://oceanservice.noaa.gov/education/tutorial_currents/04currents1.html
- https://sdo.gsfc.nasa.gov/mission/spaceweather/radiation.php
- https://www.usgs.gov/volcanoes/mount-st.-helens/science/1980-cataclysmic-eruption
- https://www.usgs.gov/media/images/sequence-mount-st-helens-photos-colossal-landslide-and-e
- https://www.usgs.gov/volcanoes/kilauea/science/2018-lower-east-rift-zone-eruption-and-summit-collapse
- https://www.ncei.noaa.gov/products/natural-hazards/tsunamis-earthquakes-volcanoes/tsunamis/recent-significant-events/japan-march-2011-earthquake-dart-summary
- https://www.weather.gov/oun/efscale
- https://www.nasa.gov/missions/trmm/earths-new-lightning-capital-revealed/
- https://public.wmo.int/media/news/worlds-deadliest-tropical-cyclone-was-50-years-ago
- https://wmo.int/sites/default/files/2023-11/Table_Records_6Nov2023.pdf

Move an address to **Loaded** once somebody has opened it. The tests fail if one is missing or listed twice.

### 3. Look at it in a browser

The tests run the real app on a stand-in page with no layout or drawing. Check by eye:

1. Every diagram mode, on a wide screen and at about 320 pixels. The smallest labels come out at roughly 10 pixels on a phone. Look hardest at the five that the review changed: both tornado drawings, the island chain, “Not like surf” and the ocean currents.
2. Play, step, slider, half speed and Replay, by touch and by keyboard, then with reduced motion on.
3. A pin to its article and back, and the Theme menu, on a phone in both orientations.
4. One tour at each age, listening for odd pronunciation.
