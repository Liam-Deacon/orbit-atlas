# Points of interest and the Life on Earth timeline

For anyone connecting another feature to the pins, the timeline or read-aloud.

- [Points in the Earth time-lapse](#points-in-the-earth-time-lapse)
- [Voice](#voice)
- [Hooks in shared files](#hooks-in-shared-files), for merging
- [Add or change a point](#add-or-change-a-point)
- [How pins behave](#how-pins-behave)

## Files

| File | What it does |
| --- | --- |
| `src/data/points/earth.js` | Earth points, each with the chapters it belongs to |
| `src/data/points/dynamic-earth.js` | More Earth points, for the Dynamic Earth articles |
| `src/data/points/worlds.js` | Points for other worlds, and pins for older `PLACES_OF_INTEREST` entries |
| `src/data/points/links.js` | Every cited page |
| `src/data/points/index.js` | Lookups: `pointsFor`, `chapterAt`, `placementNote` |
| `src/lib/globe-points.js` | Projection, hiding and layout. Plain math, no Three.js |
| `src/ui/points.js`, `points.css` | Pins, list and the panel for one point |
| `src/ui/voice-handoff.js` | Listen buttons for pins and Life pages, on the atlas's one voice |
| `src/data/life-history.js` | The 13 timeline steps and the coast page |
| `src/art/life-schematics.js` | Original diagrams for the timeline |
| `src/ui/life-timeline.js`, `.css` | The timeline page, at `#encyclopedia/life` |

## Points in the Earth time-lapse

Every point has today's latitude and longitude. **No point has an ancient position, and none should be invented.** So pins appear only while the globe wears a map of today:

| Stages | Globe | Points |
| --- | --- | --- |
| 1–9, young Earth to the coal forests | Invented land | List only |
| 10–14, Permian to the age of mammals | PALEOMAP reconstruction | List only |
| 15, ice age | PALEOMAP 0 Ma, which is today's map | Pins and list |
| 16, today | The atlas's own Earth | Pins and list |

Each stage in `src/data/timelapse.js` says which it is with `globe: 'ancient'` or `'modern'`. The list is on the stage card and in the button beside the globe. On an older globe, a point's page says there is no pin and offers **See its pin on today's globe**, which opens Earth with the same chapter chosen.

There are two separate checks:

- **The words** follow the stage's `globe` value.
- **The pins** also need `body.mesh`. `scene/timelapse/earth.js` sets it only when today's map has fully arrived, so there are no pins during a blend or if the map fails to load.

`main.js` connects them in `syncPoints()`:

```js
points.setBody('earth', { slider: true });
points.setChapter(stage.chapter, { globe: stage.globe });
```

- Both calls ignore repeats, so they run on every render.
- `slider: true` hides the Time menu and leaves announcements to the time-lapse. Entering or leaving a time-lapse resets the chapter to `today`.
- An open point closes when the stage changes.
- Opening a point stops the clock and holds the scene. Going back lets the scene drift again, but the clock waits for Play. The `time` option does this through `timelapse.hold()`, because the time-lapse sets the scene's pause switch on every frame.
- Opening the list also stops the clock, so it cannot change while someone is choosing.

To put pins on another stage's globe, give its body record:

| Field | Meaning |
| --- | --- |
| `world` | The world whose points it shows, if the body has another id. The time-lapse Earth is `lapse-earth` |
| `mesh` | A unit sphere with +Y north and longitude 0 on +X. Set it to `null` whenever today's coordinates do not fit |
| `passing` | Other things that can hide a pin, as `{ position, radius }`. The time-lapse Moon uses this |
| `blurred` | `true` while the globe spins too fast to follow and is drawn as a blur. Its pins hide until it slows. `solar-stage.js` sets it |

## Voice

Pins and Life pages speak through the atlas's one voice, `guideVoice` in `main.js`. `narratorFrom(guideVoice)` turns it into the small shape that `createVoiceHandoff()` needs:

```js
{ available, speaking, speak(text), stop() }
```

- `speak` stops any earlier speech and sets `speaking` before it returns. If the only voice is online and nobody has agreed to it, `speak` opens the voice settings instead and stays silent.
- Call `voice.sync()` whenever `available` or `speaking` changes. `guideVoice.watch()` in `main.js` does this.
- For a new Listen / Stop button, use `voice.button({ key, title, getText })` with a unique `key`.
- `voice.stop()` only stops speech started through `voice`. `hush()` in `main.js` stops everything, and the microphone too.

Nothing here uses a microphone, records, or plays a second audio source. See [guide-listening.md](guide-listening.md) for the parts that share this voice.

## Hooks in shared files

These are the only edits to files that existed before.

| File | Change |
| --- | --- |
| `src/scene/solar-stage.js` | `mesh` added to the Sun's record and to each `body`, and `blurred` kept up to date |
| `src/scene/engine.js` | Options `onFrame(state)`, called after `labels.update()`, and `onTap(x, y)`, called on a tap before `labels.pick()`. Returning `true` claims the tap |
| `src/main.js` | `voice`, `points`, `showPoint()`, `syncPoints()` and `pointPanel()` added |
| | `render()` calls `syncPoints()` before `renderPanel()` |
| | `renderPanel()` shows `pointPanel()` when `points.selected` is set, also over a time-lapse card |
| | `navigate()`, `closePanel()` and a change of time-lapse stage call `points.clear({ silent: true })` |
| | Earth's time-lapse button opens the stage that matches the Time menu |
| | `loadView()` passes `onFrame` and `onTap` to the engine |
| | `voice` and `showPoint` are passed to `installEncyclopedia()`, and `onPoint` to `renderExplorerDetails()` |
| `src/ui/encyclopedia-compact.js` | `life` tab, two finder entries, two buttons in Earth History, and `hush()` on each page change and on close |
| `src/data/timelapse.js` | `globe` on each Earth stage |
| `src/scene/timelapse/earth.js` | `world`, `mesh` and `passing` on the globe's body |
| `src/lib/timelapse-player.js`, `src/ui/timelapse.js` | `hold()`, `rest()`, `active` and `still` |
| `src/ui/timelapse-card.js` | Shows `points.card()` through `parts.stagePoints` |
| `src/ui/explorer-details.js` | "Show this pin" button. Points with an `anchor` stay out of the picture cards |
| `src/data/explorer-details.js` | New points added after the existing `PLACES_OF_INTEREST` entries |

`onFrame` receives `{ camera, width, height, insets, bodies, flying, dt }`.

## Add or change a point

Copy a nearby entry in `earth.js` or `worlds.js`. `npm test` reports anything missing.

| Field | Meaning |
| --- | --- |
| `summary`, `detail`, `evidence` | Ages 5–7, ages 8 and up, and the Science note |
| `chapters` | Earth only: `EARTH_STAGES` ids where it appears |
| `anchor` | `{ lat, lon }`, east positive. Add `height` to float above the surface, or use `{ ring, lon }` for rings, in planet radii |
| `priority` | 1 to 3. Lower numbers win when pins collide |
| `topic` | Earth only: a [Dynamic Earth](dynamic-earth.md) topic. It gives the point a link to that article and a place in the Theme menu, which shows only today's pins. Going to a point the filter would hide clears the filter |

`kind` says how sure we are, and `placement` says what the pin's position means:

| `kind` | Use it for |
| --- | --- |
| `landmark` | A place that exists now |
| `evidence` | Something found at this site |
| `debated` | A find that scientists disagree about |
| `idea` | A hypothesis, such as warm pools or vents as the start of life |
| `setting` | A kind of place with no known location |

Two rules matter most, and tests check both:

- **Evidence is pinned where it was found, on today's map**, and the panel says so.
- **Ideas and settings sit in open ocean with a dashed pin**, so nobody mistakes them for a real site.

## How pins behave

- Pins never take the pointer, so drags and pinches always reach the globe.
- Far-side pins, and pins behind another world, are hidden.
- At the fastest speed some globes are drawn as a blur. Their pins hide, because no place on them can be followed. Opening a point from the list pauses time, so its pin comes back.
- Each full pin has a 44-pixel target that never overlaps another. Crowded pins shrink to dots until you zoom in. The list always has them all.
- Keyboard: one Tab stop, then arrow keys. Time pauses while a pin has focus or a point is open.
- The 2D view has no pins. The list and the facts still work. In a 2D time-lapse, the list is on the stage card.
- The camera views the Moon from its outer side, so on some dates it opens with every pin facing away. Choosing a point from the list turns the Moon to it.

## Known gaps

- The Moon and Solar System time-lapses have no points.
- The ice-age and age-of-mammals stages share one chapter, so both list the same points. Each row shows its age.
- If the clock is stopped partway into the ice age, the card already says there are pins, but they wait for the map.

## Not checked yet

- How the pins, list and timeline look in a real browser. The tests run the real app and engine on a stand-in page that has no layout or drawing. Look first at a phone on its side: the open list should stop above the time-lapse slider.
- `npm run build`, since the pins and the time-lapses were joined.
- The links in `links.js`. They were added without network access, so open each one before release.
