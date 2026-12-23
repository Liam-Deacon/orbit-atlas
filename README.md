# Orbit Atlas

A 3D space explorer for curious people aged 5 and up. Ride along with Earth, visit planets and moons, then head out to stars, galaxies and a black hole.

It is a static site: plain ES modules, [Three.js](https://threejs.org/) and Vite. There is no server, account, cookie, analytics or remote asset.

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
- **Listen** reads the text aloud using only voices the browser marks as on-device. It stays hidden when there are none, and on Android, where that mark is not dependable.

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
- It drops to about a fifth of its level while **Listen** is reading aloud.
- The switch is hidden in browsers without Web Audio.

`src/lib/ambient-score.js` chooses the notes. It is seeded, so the piece is the same every time, and each pass over its eight chords varies. `src/ui/ambient-music.js` builds the sound, the playback rules and the menu switch. The tests render that same graph through a small Web Audio stand-in (`tests/helpers/offline-audio.js`) to check level, clicks and silence. They cannot judge how it sounds, so listen to it in a browser, on a phone too, after changing it.
