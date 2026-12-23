# Voice mode: ask by voice, and listen to each place

Two optional parts that work with the reading voice in [guide-extras.md](guide-extras.md).

| File | What it does |
| --- | --- |
| `src/ui/guide-listen.js` | Turns a spoken question into editable words, on the device only |
| `src/ui/guide-object-voice.js` | "Listen to Neptune" / "Stop" for whatever is open |
| `src/ui/guide-listen.css` | Styles for both, imported by `src/main.js` |
| `tests/guide-listen.test.js`, `tests/guide-object-voice.test.js` | Tests with a pretend microphone and voice |
| `tests/voice-app.test.js` | The same parts working together in the real app |

## How it is connected

`src/main.js` makes one voice and shares it:

```js
const guideVoice = createGuideVoice();
const objectVoice = createObjectVoice(guideVoice, { onNeedsChoice: chooseVoice });              // places, stories, time-lapse stages
const voice = createVoiceHandoff(narratorFrom(guideVoice, { onNeedsChoice: chooseVoice }));      // pins and Life on Earth
const listening = createGuideListening({ voice: guideVoice });
installGuide({ voice: guideVoice, listening, … });                                               // replies, settings, microphone
```

| When | What happens |
| --- | --- |
| Someone moves to another place, closes the panel, opens a pin or an article, or changes the reading mode | `hush()` stops the voice and the microphone |
| Ask the Atlas closes, or a new question is asked | `stopWork()` in `src/ui/guide.js` does the same |
| The **Ask by voice** fold is closed | The microphone goes off, so it is never on without its Stop button |
| Anything starts to speak | The microphone goes off |
| The voice is speaking, or the microphone is in use | The music drops. `state.active` covers the whole attempt, from the check to the last word |
| The only voice is online, or may be | Nothing is spoken. `chooseVoice()` opens the voice settings |

Keep these when changing the code:

- **Call `hush()` on navigation.** The modules stop by themselves on `popstate`, `hashchange` and `pagehide`, and the microphone when the tab is hidden. Atlas also uses `history.pushState`, which fires no event.
- **Make `objectVoice` once and call `show()` on every render.** It returns the same element each time, so redrawing the panel does not interrupt speech. A different place or reading level does. It takes any `{ id, name, text }`.
- **Do not auto-read over a question.** A search can finish late, so `guide.js` skips `voice.readReply()` while `listening.state.active`.
- **Leave sending to the person by default.** Only the explicitly enabled spoken-turn option may submit a question to local retrieval and read back the answer. No outside search or automatic microphone restart from a spoken turn.

## When the microphone can turn on

All of these must be true, and they are checked on every press:

1. The browser has a built-in `processLocally` setting and an `available()` check. Otherwise the controls stay hidden.
2. The person has just pressed **Ask by voice**, confirmed by `navigator.userActivation`.
3. `available({ langs: [language], processLocally: true })` answers exactly `"available"` within 5 seconds.
4. `processLocally` is still `true` after it is set, and the person has not cancelled or left.

It is press to start and press to finish, not press and hold, because holding a button is hard for some people. It also ends after a pause in speech or 20 seconds.

| The check says | What happens |
| --- | --- |
| `available` | The browser asks for the microphone if it needs to, then listens |
| `downloadable` | A separate **Download language pack** button appears. It downloads only when pressed, and never starts the microphone. |
| `downloading` | A message says to try again soon |
| `unavailable` | The microphone button goes away and typing continues |
| Anything else, an error, or no answer | A message says it could not check. Typing continues. |

The person's own kind of English is tried first, then `en-US`.

## Privacy

- There is no online fallback. Any error ends the attempt.
- Atlas never receives or stores sound. It gets words from the browser and holds them only until they reach the question box.
- Words are added after anything already typed by default. The explicitly enabled spoken-turn option submits the recognized words locally, and reads the answer; the microphone never restarts by itself. No external search is triggered automatically.
- Downloading a language pack does use the internet. The browser gets it from its maker.
- "On this device" is the browser's promise. Atlas asks for it and checks the setting, but cannot inspect how the browser keeps it.
- If any of this changes, change the About window and the README as well.

## Limitations

- **Not tried with a real microphone or browser.** The automated tests use a simulated browser, voice and microphone. Test it by hand before release.
- **Few browsers support this today**, so many people will only see the typed box.
- Space names are often misheard, which is why the words can be edited.
- A page that sends a `Permissions-Policy` header, or is shown inside another site's frame, may need to allow the microphone and on-device speech recognition.

## Check by hand

1. Load the page and open a planet. The browser must not ask for the microphone.
2. Press **Ask by voice**, allow it, speak, then press **Finish**. The words appear in the box and nothing is sent.
3. Turn off the network and do it again. It should still work.
4. Start listening, then move to another place, and then try switching tabs. The browser's microphone sign should go away each time.
5. Refuse the microphone. A message appears and typing still works.
6. Press **Listen to…** while listening. The microphone turns off before Atlas speaks.
7. On an eligible desktop Chrome device, load the local language pack and select a confirmed on-device voice. Load the Atlas, disconnect the network, start the Moon audio tour, pause, replay a chapter and skip. Confirm music ducks and returns.
8. Enable spoken turns. Ask “Why are there dark patches on the Moon?” and then “Are they wet?” with a separate intentional press each time. Verify the answers are sourced and say they are cooled lava, not wet seas. Confirm speech is never transcribed by Atlas itself.
9. Close the guide, navigate to Saturn and reopen. Ask “What is it made of?” Expect Saturn context, not Moon. Test typed fallback, visible Stop control and tab hiding.
10. On iPhone/iPad Safari and a small Android viewport, confirm source narration, controls and music work or clearly indicate unavailable voice; speech recognition and optional local model availability are separate from playback.
