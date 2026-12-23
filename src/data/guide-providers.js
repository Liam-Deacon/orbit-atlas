// Every outside address the guide's web search may use. Unlike the rest of
// src/data/, the ENDPOINTS here are requested by the app itself, but only after
// a person asks for a search. Everything else is a link that waits for a click.

/** The only hosts a search may contact. The page's CSP needs these in connect-src. */
export const CONNECT_ORIGINS = Object.freeze([
  'https://images-api.nasa.gov',
  'https://en.wikipedia.org',
  'https://api.crossref.org',
]);

/** Fixed parts of each request. `query` names the one parameter that carries the search words. */
export const ENDPOINTS = Object.freeze({
  nasa: { base: 'https://images-api.nasa.gov/search', query: 'q', fixed: { media_type: 'image', page_size: '6' } },
  wikipedia: {
    base: 'https://en.wikipedia.org/w/api.php',
    query: 'gsrsearch',
    fixed: {
      action: 'query', format: 'json', formatversion: '2', origin: '*',
      generator: 'search', gsrnamespace: '0', gsrlimit: '4',
      prop: 'extracts|pageprops', ppprop: 'disambiguation',
      exintro: '1', explaintext: '1', exchars: '600', exlimit: '4',
    },
  },
  crossref: {
    base: 'https://api.crossref.org/works',
    query: 'query.bibliographic',
    fixed: { rows: '4', filter: 'type:journal-article', select: 'DOI,title,author,container-title,issued' },
  },
});

/** Who each source is, what a match from it is worth, and what it is not. */
export const PROVIDERS = Object.freeze({
  nasa: {
    name: 'NASA Image and Video Library',
    tier: 'agency',
    kind: 'image-caption',
    label: 'NASA image caption',
    caution: 'This is the caption of a picture, not a research paper. It may be old or describe an artist’s idea.',
  },
  crossref: {
    name: 'Crossref',
    tier: 'record',
    kind: 'paper-record',
    label: 'Paper record only',
    caution: 'Atlas found this paper’s title but has not read the paper. The title is not evidence of what it found. Check the journal page for corrections.',
  },
  wikipedia: {
    name: 'Wikipedia',
    tier: 'secondary',
    kind: 'encyclopedia-extract',
    label: 'Secondary source',
    caution: 'Anyone can edit Wikipedia. Check the sources listed at the end of the article.',
    license: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  },
});

// Citations are built from these and an identifier. Addresses inside a reply are never used.
const part = encodeURIComponent;
export const CITE = Object.freeze({
  nasa: (id) => `https://images.nasa.gov/details/${part(id)}`,
  wikipedia: (title) => `https://en.wikipedia.org/wiki/${part(title.replaceAll(' ', '_'))}`,
  crossref: (doi) => `https://doi.org/${doi.split('/').map(part).join('/')}`,
});

/** Site searches a person can open for themselves. `for` limits a link to some readers. */
export const SEARCH_LINKS = Object.freeze([
  { title: 'Search NASA Science', url: (q) => `https://science.nasa.gov/?search=${part(q)}` },
  { title: 'Search NASA', url: (q) => `https://www.nasa.gov/?search=${part(q)}` },
  { title: 'Search ESA', url: (q) => `https://www.esa.int/esearch?q=${part(q)}` },
  { title: 'Search astronomy papers (NASA ADS)', url: (q) => `https://ui.adsabs.harvard.edu/search/q=${part(q)}`, for: ['science'] },
  { title: 'Search the web (DuckDuckGo, strict safe search)', url: (q) => `https://duckduckgo.com/?kp=1&q=${part(q)}`, for: ['teen', 'science'] },
]);

export const LINK_HOSTS = Object.freeze([
  'images.nasa.gov', 'en.wikipedia.org', 'doi.org', 'creativecommons.org',
  'science.nasa.gov', 'www.nasa.gov', 'www.esa.int', 'ui.adsabs.harvard.edu', 'duckduckgo.com',
]);
