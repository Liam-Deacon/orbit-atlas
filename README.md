# Orbit Atlas

A 3D space explorer for curious people aged 5 and up. Ride along with Earth, visit planets and moons, then head out to stars, galaxies and a black hole.

It is a static site: plain ES modules, [Three.js](https://threejs.org/) and Vite. There is no server, account, cookie, analytics or remote asset. It contacts other sites only if you search outside the atlas or choose an online reading voice. See [Privacy](#privacy).

## Run it

Needs Node 20.19 or newer.

```sh
npm ci
npm run dev      # local development
npm test         # unit tests, no browser needed
npm run build    # writes dist/
npm run preview  # serves dist/ locally
```

Add `?view=2d` to the address to use the 2D view on purpose.

## Publish on GitHub Pages

1. In the repository settings, open **Pages** and set the source to **GitHub Actions**.
2. Push to `main`. `.github/workflows/deploy.yml` runs `npm ci`, the tests and the build, then deploys.

Asset paths are relative (`base: './'`), so the site works at a project address such as `/orbit-atlas/`. Pull requests are tested and built but not deployed.

## What is inside

- **Compare Planets:** rank the eight planets by 15 numbers, including year, two kinds of day, tilt, mass, density and temperature. Open it from the home screen, the Atlas menu, search, or any number on a planet's page.
- **Planet Puzzles:** nine illustrated questions, such as whether Venus had an ocean, what tipped Uranus over and why Venus turns so slowly. Measurements, leading ideas and competing ideas are labelled separately.
- **Science Lab:** compare five modern Moon formation models and three historical alternatives. The 13+ view separates measurements from inferences and includes isotope results, the lunar core, volatile depletion, ages, tides and a worked Roche-limit estimate. Four additional labs explain stars, exoplanet measurements, redshift and planetary interiors.
- **Image Gallery:** all locally served mission images remain accessible, with credits. The new lunar photographs and mosaic are separated from model schematics, and encyclopedia articles keep their explanatory diagrams alongside any mission photo.

- **Ask the Atlas:** ask a question in your own words and get quotes from the atlas, links to the exact sections, and the sources those sections cite. See [Ask the Atlas](#ask-the-atlas).
- **Orbit Encyclopedia:** use the heading button or open Earth History, Stars and Galaxies from the home screen. Eight planet profiles include 36 illustrated eras, interiors, space missions and clues about how we know.
- **Cosmic Origins:** ten ordered chapters from the hot early universe to Earth and the Moon, opened from the home screen or the encyclopedia. Each keeps what is measured apart from what a model infers. Two time rulers show the chapters to scale or in powers of ten, and a small lab stretches space from any home galaxy.
- **Nebulae and Planet Systems:** ten nebulae sorted by type, and ten unusual systems with a scrubbable orbit diagram. Where widths are measured, the planets line up beside Earth at one scale.
- **Earth History:** 14 illustrated chapters and 17 scenes from a young molten planet to today. Each shows the landscape, explains what changed and distinguishes ancient-life reconstructions from photographs.
- **Earth in motion:** scrub or play eight checkpoints from Pangaea to the present, switch cyclone hemisphere, follow a cold front, or watch the prevailing wind belts. Switch from the original explanatory animation to eight separately credited PALEOMAP reconstructions from Christopher Scotese (2016, v3), CC BY 4.0, resized and converted to WebP. The weather is modelled for learning, not a live forecast.
- **Beyond the Solar System:** searchable reading pages include 25 stars, 17 galaxies, plus nebulae, exoplanets and black holes. The Stars and Galaxies sections also have illustrated tours. Some have interactive 3D destinations; the others are illustrated reading pages.

- **Asteroids & Comets:** 13 reading pages, from Halley's Comet and Bennu to the three known interstellar visitors. Each keeps what was measured apart from what is inferred and what is still unknown.
- **Solar System:** the Sun, eight planets, eight moons, five dwarf planets, the asteroid belt, the Kuiper Belt and the Oort Cloud.
- **Deep Space:** three galaxies, a nebula, five stars, four exoplanets and a black hole. A wormhole is included as a clearly labeled thought experiment. It is left out of the tour because it is not known to exist.
- **Ride Earth:** the camera travels with Earth around the Sun, with the Moon circling and a small map of the trip.
- **Two stories:** the Sun's future, and how the Moon formed. Each step says how strong the evidence is.
- **Three reading depths:** ages 5–7 (the default), 8–12 and 13+.

## Controls

| Action | Touch or mouse | Keyboard |
| --- | --- | --- |
| Look around | Drag | Arrow keys |
| Zoom | Pinch, scroll, or the + and − buttons | `+` and `-` |
| Visit a place | Tap it, its label, or its button | Tab to a button, then Enter |
| Previous or next place | Arrows in the information panel | `[` and `]` |
| Pause | Pause button | Space |
| Change speed | Speed button | Tab to the button, then Enter |
| Ride Earth | Ride Earth button | `E` |
| Reset the view | Reset button | `R` |
| Home | Orbit Atlas logo | `H` |
| Close the panel | Close button | Esc |

Single-key shortcuts work while the 3D view has focus, so they do not get in the way of screen readers or typing.

## Accessibility

- Every destination is an ordinary button in the bottom bar or in **All places**, which is always at the top left. The floating labels are only a shortcut.
- In **All places**, the up and down arrows move between the search box and the results. Closing it returns focus to the button that opened it.
- If the device asks for reduced motion, the app starts paused and moves between places without flying. **Calm motion** in the About window does the same.
- Without WebGL 2, or if the graphics context is lost, a 2D view takes over with the same places, text, stories and navigation.
- **Listen** reads the text aloud using only voices the browser marks as on-device. It stays hidden when there are none, and on Android, where that mark is not dependable. **Ask the Atlas** has its own voice settings, where an online voice can be used after you agree to it.

## Limitations

- **Not to scale.** Sizes and distances are compressed, and small worlds are enlarged.
- **Not today's sky.** Planets start from a fixed, invented lineup. This is not an ephemeris.
- **Not an N-body simulation.** Worlds follow simple Kepler ellipses, some gently simplified. They do not affect each other.
- **One clock, several speeds.** Every orbit, moon and planet spin uses a representative real period on the same clock. Ride Earth and the Solar System view run it faster than close-ups and Deep Space do, and the speed button always shows the current rate. A globe spinning too fast to follow is drawn as a motion blur, so it never appears to turn at the wrong speed. The Sun and Moon stories and the galaxies do not use this clock.
- **No transits.** Worlds are drawn so large that every pass of Venus or Mercury would look like an eclipse lasting weeks. Seen from another world, a planet fades into the Sun's glare before the two discs touch. Real transits are rare and last hours; none are predicted here.
- **Exoplanet surfaces are imagined.** Nobody has seen them.
- **Cosmic Origins is drawn, not simulated.** Its pictures are schematics. Inflation has no bar on either ruler because its date depends on the model, and soft bar ends mark uncertain dates. It makes no claim about a time before the Big Bang.
- **Planet-system diagrams mix real and invented parts.** The order of the planets and the lengths of their years are measured. Spacing, dot sizes, colours and starting points are not. A width nobody has measured is left out, not guessed.
- **The black hole is a drawing.** It does not calculate how light bends.
- **Earth's map is a hand-simplified outline**, so small islands and exact coastlines are missing.
- Facts such as moon counts change as new discoveries are confirmed.

## Sources and credits

3D scenes and reconstructions are original drawings, not photographs. The atlas also includes specially credited NASA mission photographs and other observational images. This project is not affiliated with or endorsed by NASA.

Every entry links to its sources, which are mostly NASA Science pages. Comet 67P and Rosetta also link to [ESA](https://www.esa.int/Science_Exploration/Space_Science/Rosetta), and Ryugu and Hayabusa2 link to [JAXA](https://global.jaxa.jp/projects/sas/hayabusa2/). The main ones are:

- [Solar System Facts](https://science.nasa.gov/solar-system/solar-system-facts/)
- [Sun Facts](https://science.nasa.gov/sun/facts/)
- [How the Moon Formed](https://science.nasa.gov/moon/formation/)
- [Oort Cloud Facts](https://science.nasa.gov/solar-system/oort-cloud/facts/)
- [Exoplanets](https://science.nasa.gov/exoplanets/)
- [Black Holes](https://science.nasa.gov/universe/black-holes/)

Three.js is used under the MIT License.

## Code map

| Path | What it does |
| --- | --- |
| `src/data/` | Catalog, stories and drawing data. No DOM or Three.js. |
| `src/lib/orbits.js` | Pure orbit math |
| `src/lib/planet-stats.js` | Pure ranking, summary, day-length and season math |
| `src/data/planet-metrics.js`, `src/data/planet-puzzles.js` | Planet numbers and questions, each with its sources |
| `src/art/planet-puzzles.js` | Original puzzle and lab drawings |
| `src/ui/planet-compare.js` | Rankings, puzzles, labs and the tiles that lead to them |
| `src/lib/cosmos.js` | Pure math for the time rulers, stretching space and planet systems |
| `src/data/origins.js`, `src/data/exotic-catalog.js` | Text, dates and sources for Cosmic Origins, the newer nebulae and the planet systems |
| `src/art/origins-scenes.js`, `src/ui/origins.js` | Their drawings and pages |
| `src/scene/engine.js` | Renderer, camera flights and the single animation loop |
| `src/scene/surfaces.js` | Planet surfaces, painted once on the GPU |
| `src/scene/*-stage*.js` | The solar system, deep space and story scenes |
| `src/data/guide-index.js` | Turns the atlas's own data into quotable sections for Ask the Atlas |
| `src/lib/guide-search.js` | Reads a question, finds sections, picks quotes. No DOM or network. |
| `src/data/guide-collectors.js` | The same for planet numbers, rankings, puzzles, Cosmic Origins, nebulae, systems and small bodies |
| `src/lib/guide-model.js` | Optional summaries from a browser's built-in model, and the checks on them. Loaded only when the window opens. |
| `src/lib/guide-research.js`, `src/data/guide-providers.js` | Optional outside search, and every address it may use |
| `src/ui/guide.js`, `src/ui/guide.css` | The Ask the Atlas window |
| `src/ui/guide-research-panel.js`, `src/ui/guide-voice.js`, `src/ui/guide-extras.css` | Its outside search box and reading voice |
| `src/ui/` | DOM helpers, read-aloud and the 2D view |
| `src/main.js` | State, routes, panels and keyboard |
| `tests/` | Node tests for the data, the math and the project's promises |

To add a place, add an entry to `src/data/solar.js` or `src/data/deep.js` and a matching body to the scene. `npm test` reports anything missing.

Asteroids and comets are reading pages with no 3D body. Their text is in `src/data/small-bodies.js`, their missions in `src/data/small-body-missions.js` and their drawings in `src/art/small-body-scenes.js`. All places is styled in `src/ui/places.css`, and its list and filters come from `src/lib/place-index.js`.

## Testing

`npm test` covers orbit math, catalog completeness, reading levels, routes and the privacy promises. `tests/entry-point.test.js` also starts the real page and controller with a small stand-in for the browser. It is skipped on Node versions without `registerHooks` (added in 22.15). All places layout calculations also cover 24 screen sizes. No browser painting is done in the unit suite, so check the following in a browser:

1. The opening view shows Earth, and **Ride Earth** keeps moving with it. At Normal speed, Earth turns once each time the day number changes.
2. A few places in each region, and both stories from start to finish.
3. A phone-sized window in both orientations, using touch.
4. Reduced motion turned on, and `?view=2d`.
5. A ranking, a puzzle, the Day Lab and the Season Lab at about 320 pixels wide and on a phone held sideways.
6. After changing `src/data/planet-metrics.js`, compare it with NASA's current fact sheet.

7. All places on a phone in both orientations, with and without its keyboard.
8. A few asteroid and comet drawings, checking the labels.

## Comparing planets fairly

- Values and definitions follow NASA's [Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/) and its [notes](https://nssdc.gsfc.nasa.gov/planetary/factsheet/planetfact_notes.html). Moon counts use the atlas's own dated JPL list.
- A **spin** is timed against the stars and a **day** runs from one sunrise to the next. Only Venus has a spin longer than its year. Only Mercury has a sunrise-to-sunrise day longer than its year.
- Ground temperatures of rocky planets and 1-bar temperatures of giants are ranked separately. Giants have no surface pressure, so they are listed as missing, not as zero.
- Rank 1 is always the largest value, equal printed values share a rank, and a minus sign on a spin means direction.
- Medians and ranges describe our eight planets only. They do not show what is normal around other stars.
- The tests check the numbers against each other with physics, such as Kepler's law and gravity from mass and width.
9. **Cosmic Origins** from first chapter to last on a phone-sized window, both rulers, and one planet system playing.

`tests/origins-routes.test.js` runs the real encyclopedia against a small stand-in for a web page. It checks routes and clicks, not appearance, and is skipped on Node versions without `module.registerHooks`.

10. **Ask the Atlas** on a phone with the on-screen keyboard open: the question box stays visible, and a section link lands on the right heading.
11. **Ask the Atlas** in desktop Chrome with the built-in model: download, cancel, summary, and the 3D view resuming afterwards. The tests use a simulated model, never the real one.
12. **Ask the Atlas** outside search and reading voice: the steps in [docs/guide-extras.md](docs/guide-extras.md#check-by-hand). The tests use a simulated network and voice.

## Science reading, terrain and mission journeys

Choose **Science** in either reading menu or share a link with `?age=science`.
The three age levels are unchanged, and the choice is kept in the URL, not a
cookie or local storage. Each object and encyclopedia topic has a cool fact.
Science adds measurement and interpretation notes and keeps sources visible.

Terrain Maps currently covers the Moon and Mars. Relief is synthetic shading
of measured elevation, not a photo. Colour and contour layers use the same
numerical grid. These are teaching maps, not navigation products:

- Moon: [NASA SVS CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/), Ernie Wright /
  NASA Goddard SVS and the LRO LOLA team. Input: 4 pixels/degree unsigned TIFF,
  half-metres, with a 20,000 DN offset from the 1737.4 km sphere.
- Mars: [NASA PDS MGS MOLA MEGDR](https://pds-geosciences.wustl.edu/missions/mgs/megdr.html),
  `MEGT90N000CB.IMG` v2.0, signed big-endian metre topography above the
  MOLA areoid. Earth sea level is not used.
- Both input grids include interpolation. They are averaged by 2×2 cell
  blocks to 0.5°, then saved as little-endian signed 16-bit metres; Mars is
  rolled to match the Moon’s central longitude. The small binary grids are
  served only from this site. `scripts/build-terrain.py` pins the input hashes
  and reproduces them. Projected distances and apparent relief are not to scale.

Spacecraft Journeys includes Apollo 11, Voyager 2, Cassini–Huygens, New
Horizons, DART, Rosetta and Philae, Deep Impact, OSIRIS-REx and Hayabusa2. The
last five also say what the mission measured and what is inferred from it. It is an animated chart of sourced milestones. It is not an
ephemeris or live flight tracker. The player starts paused, supports scrubbing
and step navigation, and replaces interpolated motion with fixed chapters if
the browser requests reduced motion.

## Explorer update: find a place and look closer

- Select **All places**, next to **Atlas** at the top left, to open the finder below it. On narrow phones the button says **Places**, or shows only its icon. The finder has filters for asteroids, and for comets and visitors.
- Select **Atlas** for the finder, encyclopedia and scale/settings help. The finder searches names, aliases (including Messier designations), worlds and guides on-device. The phone layout puts previous/next next to zoom, with those arrows only for a selected place.
- Select **Moons**, **Composition**, **Points of interest**, or **Interesting facts** in an object's panel. Moon lists identify their source and scope; the atlas models only a subset in 3D. The planet interiors are explanatory models, not direct photographs. Each fact deck differentiates observed images from original illustrations.
- **Star Types** compares spectral temperatures and evolutionary types. The illustrated Hertzsprung–Russell diagram is qualitative. Objects that have no distinct 3D scene open as encyclopedia articles, not a jump to an unrelated simulated coordinate.
- **Dwarf Worlds** separates the five conventionally recognised dwarf planets from candidates. Sedna's scene uses a representative eccentric and strongly compressed orbit, not current coordinates or observed surface detail.

## Space music

Open **Atlas** and turn on **Space music** for a slow, quiet background of soft chords, a sparse tune and high shimmer. It is an original soundscape, synthesized on the device with Web Audio. There are no recordings, samples or downloads.

- It is off on every visit and starts only from that switch. The volume slider appears while it is on. Neither choice is saved.
- It goes quiet while the tab is hidden and carries on when you return, but only if you left it on. If a phone interrupts it, for a call perhaps, the switch says Paused. It carries on when the phone allows, or when you press the switch.
- It drops to about a fifth of its level while **Listen** or the Ask the Atlas voice is reading aloud.
- The switch is hidden in browsers without Web Audio.

`src/lib/ambient-score.js` chooses the notes. It is seeded, so the piece is the same every time, and each pass over its eight chords varies. `src/ui/ambient-music.js` builds the sound, the playback rules and the menu switch. The tests render that same graph through a small Web Audio stand-in (`tests/helpers/offline-audio.js`) to check level, clicks and silence. They cannot judge how it sounds, so listen to it in a browser, on a phone too, after changing it.

## Ask the Atlas

Open it from the **Atlas** menu, or with **Ask** in the encyclopedia. From an article, "it" means the thing on that page.

**What an answer is.** The guide searches the atlas's own text on your device and shows what it finds word for word. It is a search with a conversation around it, not a chatbot. Each answer has:

- quotes, each with a link that opens the exact place, story step or encyclopedia section it came from
- the sources that section cites, copied from the atlas's own citations. Science mode lists research papers first and adds evidence and interpretation notes
- a note when the atlas marks something as a leading idea or an open question
- related pages and follow-up questions

Follow-ups such as "how big is it?" or "tell me more" use the last subject, and the window says which subject it assumed. A spelling guess is shown too. If nothing fits, it says it could not find an answer, cites nothing and suggests related pages.

**Reading modes.** The mode picker rewrites the last answer. If only the wording for older readers has the figure asked for, that wording is used and labelled.

**Planet numbers.** A planet's distance, year, day, spin, size and other ranked numbers come only from the comparison table, in full, with their units and definition. Each link opens the comparison page that prints that number. The rounder figures in the older plain facts are not quoted. A question about a day gives sunrise to sunrise first and the spin second. A question about spinning gives only the spin.

**Limits.** It matches words, a list of synonyms and simple question types. It understands English only, does no arithmetic, and can miss an answer that is worded very differently. It knows nothing outside the atlas.

### Search outside the atlas

This is optional and stays folded away. When the atlas has no answer the box opens with a few words filled in, except in the ages 5–7 mode. Nothing is sent until you press **Search**.

- Only the words in the box go to NASA's image library and Wikipedia, and to Crossref in Science mode. The conversation is never sent.
- A switch lets it search by itself, but only after a question the atlas cannot answer. It is off on every visit. While it is on, the line under the question box says where your words go. Questions that seem to hold private details still wait for you.
- Results are labelled by source, with a caution, and stay in their own panel. They are never shown as an answer from the atlas.
- Closing the window, pressing Clear or asking another question stops a search.

### Reading voice

**Listen** under an answer reads the atlas's words aloud. The voice settings hold speed, pitch, volume and a switch to read each reply, which is off on every visit. A voice on this device is used if there is one. If the browser has only an online voice, or cannot say where a voice runs, nothing is spoken until you agree to it.

[docs/guide-extras.md](docs/guide-extras.md) has the details of both.

### Privacy

- Questions are not saved or put in the address. The last 12 turns stay in memory until you press Clear or leave the page.
- Nothing is sent unless you search outside the atlas or choose an online reading voice. The sites you search see your words and your internet address. An online voice may send the words it reads to a speech service.
- There is no microphone or speech recognition.
- The page's security policy allows connections only to this site and the three search services. A test keeps that list and the code in step.

### Optional summaries from the browser's own model

Some desktop versions of Chrome include a language model that pages can use through the [Prompt API](https://developer.chrome.com/docs/ai/prompt-api). See Chrome's [requirements](https://developer.chrome.com/docs/ai/get-started). Availability varies by version, device, free storage and settings, and most phones do not have it. Without it, the window says so and quotes work as usual.

- Nothing about the model is loaded when the page starts. Opening the window loads a small part of the atlas's own code and asks the browser whether a model is there. In the ages 5–7 mode it does not even do that. A download starts only from its own button, shows progress and can be cancelled. The browser gets the model from its maker, and it can be several gigabytes.
- A summary is written only when you press **Summarize with on-device AI** under an answer. The model gets the question and the quotes on screen, in a new session that is closed afterwards.
- Input and output are capped, one job runs at a time, and it stops after 60 seconds, on Cancel or when the window closes. The 3D view rests meanwhile.
- Summaries are labelled **AI-generated**, and every sentence must point to a quote. Sentences with missing or invalid references, links, or numbers and names that are not in the quotes are dropped. These checks catch obvious slips. **They do not prove a summary is right**, so the quotes stay above it.
- The model never supplies a link or source. Those come only from the search.
- Summaries are off in the ages 5–7 mode.

### Adding content

The guide builds its index from the existing data modules the first time it opens, so there is no separate copy to update.

| You add | What to do |
| --- | --- |
| An entry in an existing collection (catalog, stars, galaxies, planets, Earth history, stories, journeys, labs, puzzles, origins chapters, nebulae, systems, small bodies) | Nothing |
| A number to rank in `METRICS` | Nothing for the number itself. Add the ways people ask for its largest and smallest value to `ENDS` in `src/data/guide-collectors.js`. If an older plain fact repeats it, add that label to `FACT_METRICS` in `src/data/planet-metrics.js`. |
| A new collection of articles | Nothing, once `installEncyclopedia()` includes it in its `articles` table. The guide reads that live table. |
| A timeline page | Call `collectTimeline()` from a collector. It takes the same shape as `JOURNEYS`: `{ id, name, category, page, tagline, events: [{ date, title, plain, science }], sources }`. |
| Another kind of page | Write a collector, `(add) => { add.topic(…); add.section(…); }`, and add it to `COLLECTORS` in `src/data/guide-index.js` or pass it to `installGuide({ collectors })`. |

The comment at the top of `src/data/guide-index.js` lists the fields of a section. Four rules matter:

1. Every section needs at least one `https` source. Sections without one are skipped and never quoted.
2. `route`, `press` and `reveal` must match the page: the route that opens it, the buttons to press, and the headings to scroll to.
3. Add everyday names people would type to `ALIASES`, or as `aliases` on the entry.
4. Quote only what the page prints. If a page does not print the words, set `unprinted` and say so in `note`.

`npm test` opens every encyclopedia section link on the real page code and checks that the quoted words are there. New fields inside an existing entry type still need a line in that type's collector.

### Possible later: a model that runs in more browsers

[WebLLM](https://webllm.mlc.ai/docs/) and [Transformers.js](https://huggingface.co/docs/transformers.js/en/index) can run open models in the page with WebGPU. Neither is included. Each would add a dependency, a large third-party model download, and a change to the "nothing from another site" promise and its tests, so that is a separate decision. One would plug in as `installGuide({ loadModel })`, which runs only when the window opens and resolves to an object with the same `check`, `prepare` and `answer` functions as `createOnDeviceModel()` in `src/lib/guide-model.js`. Its `answer` must pass replies through `validateGenerated()`, as the built-in one does.
