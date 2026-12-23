# Guide extras: outside search and a reading voice

Two optional parts of Ask the Atlas. `src/main.js` creates them and passes them to `installGuide({ research, voice })`. The guide works in full without either.

| File | What it does |
| --- | --- |
| `src/lib/guide-research.js` | Searches public catalogues and returns evidence. No DOM. |
| `src/data/guide-providers.js` | Every outside address, source label and caution |
| `src/ui/guide-research-panel.js` | Search box, consent wording and result cards |
| `src/ui/guide-voice.js` | Voice engine, settings and Listen buttons |
| `src/ui/guide-extras.css` | Styles for both, scoped to `.guide-research` and `.guide-voice` |
| `tests/guide-*.js` | Tests with a fake network, voice and page |

## How they are connected

`src/ui/guide.js` puts each part in its own fold below the conversation.

| When | What happens |
| --- | --- |
| The atlas has no answer | `panel.offer(question)` fills in the words, and the fold opens. In the ages 5–7 mode it stays closed. |
| Any other answer, near misses included | `panel.suggest(question)` fills in the words. It never searches. |
| The reading mode changes | `panel.levelChanged()` stops a search, because the mode decides which sites are asked. |
| **Listen** is pressed under a reply | The reply's own button from `createListenButton()` reads the quotes. AI summaries are never read. |
| The only voice is online, or may be | Nothing is spoken. The voice fold opens at **Use this voice anyway**. |
| A new question, Clear, closing or navigation | `voice.stop()` and `panel.cancel()`. The microphone from [guide-listening.md](guide-listening.md) stops too. |

The line under the question box changes when automatic search is switched on, and when an online voice is chosen.

Keep these when changing the code:

- **`navigate()` in `src/main.js` calls `hush()`, which stops the voice.** The module stops on `popstate`, `hashchange` and `pagehide`, but Atlas also uses `history.pushState`, which fires no event.
- **Use this one voice for every Listen button.** Places, stories, time-lapse stages, pins and Life on Earth all share it, so only one thing is read at a time and the settings and consent rule hold everywhere. Do not add a second speech source.
- **The CSS is imported by `src/main.js`.** The modules do not import it, because Node's test runner cannot load CSS.
- Call `destroy()` on Listen buttons when their replies are removed.
- **`connect-src` in `index.html` must match `CONNECT_ORIGINS`.** `tests/project.test.js` checks this, and that only `src/main.js` hands over `window.fetch`. Leave `img-src` alone: results link to pictures and never load them.
- If you change what is sent, change the About window, the `<noscript>` text and the README as well.

## Search

### When a request is made

`research.search(words, { consent, level, providers, signal })` sends nothing unless `consent` is one of:

- `'search'`: the person pressed Search.
- `'fallback'`: the person switched on "Search by itself when the Encyclopedia has no answer". It is off by default and forgotten when the page closes.

`panel.offer()` fills in suggested words and shows ready-made links. It searches only if that switch is on **and** the question has nothing private-looking in it. `panel.suggest()` does the same and never searches.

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
- A voice the browser reports as on-device is chosen first. If there is none, an online voice is suggested, and `state.needsChoice` stays true until a person picks it or presses **Use this voice anyway**. Until then `speak()` and `readReply()` do nothing. On Android the report is unreliable, so voices there are described as "may be online" and also need that choice.
- New settings apply from the next thing that is read. They are not saved.
- The reading voice never uses the microphone. There is no recording, cloud speech key or voice cloning. Asking by voice is a separate part, in [guide-listening.md](guide-listening.md).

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
