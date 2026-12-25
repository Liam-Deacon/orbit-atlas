// Narration for Dynamic Earth. Each file beside this one holds four separate scripts for
// one subject, six chapters each, written to be heard: no symbols, and units in words.
// The device's own voice reads them. No sound is recorded or downloaded.

import { cite } from '../sources.js';

/** `sources` are keys in ../sources.js for the facts in this chapter. */
export const chapter = (title, sources, text) => ({ title, text, sources: cite(...sources) });
