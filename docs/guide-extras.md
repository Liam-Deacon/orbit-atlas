# Guide extras: outside search and a reading voice

Two add-ons for Ask Atlas. Neither is wired in yet, and neither has any effect until it is.

| File | What it does |
| --- | --- |
| `src/lib/guide-research.js` | Searches public catalogues and returns evidence. No DOM. |
| `src/data/guide-providers.js` | Every outside address, source label and caution |
| `src/ui/guide-research-panel.js` | Search box, consent wording and result cards |
| `src/ui/guide-voice.js` | Voice engine, settings and Listen buttons |
| `src/ui/guide-extras.css` | Styles for both, scoped to `.guide-research` and `.guide-voice` |
| `tests/guide-*.js` | Tests with a fake network, voice and page |

## Wire it in

```js
import { createGuideResearch, describeResearch } from './lib/guide-research.js';
import { createResearchPanel } from './ui/guide-research-panel.js';
import { createGuideVoice, createListenButton, createVoiceControls } from './ui/guide-voice.js';
import './ui/guide-extras.css';

const research = createGuideResearch({ fetch: window.fetch });
const voice = createGuideVoice();
const panel = createResearchPanel({
  research,
  getLevel: () => state.level,
  onResult: (result) => voice.readReply(describeResearch(result)), // Silent unless auto-read is on.
});

askAtlas.append(panel.element, createVoiceControls(voice).element);

// The Encyclopedia has no answer:
panel.offer(question);

// Under each reply:
reply.append(createListenButton(voice, () => replyText).element);

// Every navigation, and when Ask Atlas closes:
voice.stop();
panel.cancel();
```

- **Call `voice.stop()` yourself on navigation.** The module stops on `popstate`, `hashchange` and `pagehide`, but Atlas also uses `history.pushState`, which fires no event.
- **Stop one voice before starting the other.** The panel's existing Listen button (`src/ui/speech.js`) shares the browser's speech queue. Call `voice.stop()` before `narrator.speak()`. The guide voice already clears the queue before it speaks.
- **Import the CSS from the page code.** The modules do not import it, because Node's test runner cannot load CSS.
- Call `destroy()` on Listen buttons when their replies are removed.

## Changes needed in files this work did not touch

1. **`index.html`, Content-Security-Policy.** Without this, the browser blocks every search. Replace `connect-src 'self'` with:

   ```text
   connect-src 'self' https://images-api.nasa.gov https://en.wikipedia.org https://api.crossref.org
   ```

   Leave `img-src` alone. Results link to pictures and never load them.

2. **`tests/project.test.js`, the privacy guard.** "Nothing is stored or sent" stops being true once search is wired in, **but the test will still pass**. It looks for `fetch(`, and the search is given `window.fetch` without calling it by that name. Rename that test, and add this so the promise is still checked:

   ```js
   import { CONNECT_ORIGINS } from '../src/data/guide-providers.js';

   test('the page may contact only itself and the approved search hosts', async () => {
     const html = await read('index.html');
     assert.equal(html.match(/connect-src ([^;]+)/)[1], ["'self'", ...CONNECT_ORIGINS].join(' '));
     for (const file of await sourceFiles()) {
       if (file === 'src/main.js') continue; // Or whichever file creates the guide.
       assert.doesNotMatch(await read(file), /(?:window|globalThis|self)\.fetch/, file);
     }
   });
   ```

3. **`README.md` and the `<noscript>` text.** They say Atlas works entirely in the browser, and that Listen uses only on-device voices. Suggested wording:

   > When you choose to search outside Atlas, your search words go to NASA's image library and Wikipedia, and to Crossref in Science mode. The guide's reading voice may use an online speech service. Atlas says so next to the voice.

## Search

### When a request is made

`research.search(words, { consent, level, providers, signal })` sends nothing unless `consent` is one of:

- `'search'`: the person pressed Search.
- `'fallback'`: the person switched on "Search by itself when the Encyclopedia has no answer". It is off by default and forgotten when the page closes.

`panel.offer()` fills in suggested words and shows ready-made links. It searches only if that switch is on **and** the question has nothing private-looking in it.

### What is sent

Only the search words: at most 12 words and 100 characters. There are no cookies, referrer, chat history or contact details. Email addresses, web addresses, handles, phone numbers and phrases such as "my name is…" or "I live in…" are taken out, and the person is asked to check the words before anything is sent.

This screening is a safety net. It cannot recognise every name or address, so the panel always shows the words and asks people to leave out private details. The sites also see the visitor's internet address, as any website does.

### What comes back

`search` never rejects. It resolves to:

| Field | Meaning |
| --- | --- |
| `status` | `ok`, `empty`, `failed`, `cancelled`, `consent-needed`, `review-query`, `invalid-query`, `slow-down` or `unavailable` |
| `query` | The exact words used |
| `evidence` | Up to three items for each source |
| `providers` | How each source did, with a `reason` if it failed |
| `incomplete` | `true` if any source failed |
| `links` | Agency pages and site searches to open in a new tab. Always safe to show. |
| `note` | The uncertainty, in plain words. Show it with the evidence. |

Each evidence item has `provider`, `source`, `tier`, `kind`, `label`, `caution`, `title`, `snippet`, `credit`, `date`, `url` and `loose`. `loose` means none of the search words appear in the match. Wikipedia items also have a `license`, which must be shown with the extract.

| Source | Used for | What a match is |
| --- | --- | --- |
| NASA Image and Video Library | Everyone | A picture's caption, not a study |
| Wikipedia | Everyone | A secondary source, always labelled |
| Crossref | Science mode | A paper's title, authors, journal and DOI. The paper has not been read, and `snippet` is always empty. |

### Safety

- Requests go to three fixed HTTPS hosts. Redirects are refused.
- Replies are reduced to plain text. Links are rebuilt from an identifier and checked against an approved list, so an address inside a reply is never used.
- Each source has 8 seconds. A busy source is left alone for as long as it asks, up to 10 minutes. There is a limit of 10 searches a minute, and repeated searches reuse the last answer from memory.
- If a language model is ever added, treat snippets as quoted data and never as instructions.

## Voice

| Setting | Default | Range |
| --- | --- | --- |
| Speed | 85% | 50% to 120% |
| Pitch | 95% | 50% to 150% |
| Volume | 70% | 10% to 100% |

- `voice.speak(text)` must run inside a tap or key press. `voice.readReply(text)` does nothing unless "Read replies aloud" is on, and that is off by default.
- A voice the browser reports as on-device is chosen first. If there is none, an online voice is chosen, and the notice beside it says that its words are sent away. On Android the report is unreliable, so voices there are described as "may be online".
- New settings apply from the next thing that is read. They are not saved.
- There is no microphone, recording, cloud speech key or voice cloning.

## Limitations

- **No live request has been made.** Addresses, reply formats and cross-site access follow the public documentation as remembered. Try one search for each source in a browser before release, and open one of each link.
- **It finds matches, not answers.** It does not search the whole internet, read papers or check whether a match is right.
- Wikipedia and Crossref cover every subject, so "Mercury" may find the metal. Search is in English.
- Crossref matches are not checked for retractions.
- How gentle a voice sounds depends on the voices installed on the device. Some engines ignore pitch.
- Browsers without `navigator.userActivation` rely on their own rules to block unprompted speech.

## Check by hand

1. Search in each reading mode with the network panel open. Only the hosts listed above should appear.
2. Turn off the network and search again. The links should still be there.
3. Press Listen, then move to another place. Speech should stop.
4. Use both panels with only a keyboard, with a screen reader, and in a phone-sized window.
