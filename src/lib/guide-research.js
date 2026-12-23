// Looks a question up in a few public catalogues when the Encyclopedia has no
// answer. No DOM and no network of its own: the caller hands in `fetch`, and a
// search only runs when the caller says how the person agreed to it.
//
// Everything that comes back is untrusted. It is reduced to plain text, and links
// are rebuilt from identifiers instead of copied from the reply.

import { CITE, ENDPOINTS, LINK_HOSTS, PROVIDERS, SEARCH_LINKS } from '../data/guide-providers.js';
import { SOURCES, TRUSTED_HOSTS } from '../data/encyclopedia/sources.js';
import { searchText } from './place-search.js';

/** How the person agreed: they pressed Search, or they switched on automatic searching. */
export const CONSENT = Object.freeze(['search', 'fallback']);

const QUERY_CHARS = 100;
const QUERY_WORDS = 12;
const TITLE_CHARS = 160;
const SNIPPET_CHARS = 320;
const REPLY_CHARS = 1_500_000;
const PER_PROVIDER = 3;
const CACHE_SIZE = 30;
const MINUTE = 60_000;

const REQUEST_OPTIONS = Object.freeze({
  method: 'GET',
  mode: 'cors',
  credentials: 'omit',
  referrerPolicy: 'no-referrer',
  redirect: 'error', // A redirect could lead to a host that is not on the list.
  cache: 'no-store',
});

// ---- The words that are sent ------------------------------------------------

const PRIVATE = [
  /[^\s@]+@[^\s@]+\.[^\s@]+/gu,
  /\b(?:https?:|www\.)\S+/giu,
  /(?:^|\s)@\w+/gu,
  /\bmy (?:full |first |last )?name(?: is|['’]s)\s+\p{L}+(?:\s+\p{Lu}\p{L}+)?/giu,
  /\b(?:i am called|i['’]m called|call me)\s+\p{L}+/giu,
  /\b(?:i|we) live (?:in|at|on|near)\s+[^,.?!]+/giu,
  /\bmy (?:address|phone(?: number)?|email|school|password)(?: is|['’]s)\s+[^,.?!]+/giu,
];
const isYear = (group) => /^[12]\d{3}$/.test(group);
const looksLikePhone = (run) => {
  const groups = run.match(/\d+/g);
  const digits = groups.join('').length;
  return digits >= 10 && digits <= 15 && !groups.every(isYear);
};

/** Bounded, plain search words, and whether anything that looked private was removed. */
export function cleanQuery(value) {
  const before = String(value ?? '').slice(0, 600).normalize('NFC').replace(/[\p{C}\s]+/gu, ' ');
  let text = before;
  for (const pattern of PRIVATE) text = text.replace(pattern, ' ');
  text = text.replace(/\+?\d[\d\s().-]{7,}\d/g, (run) => (looksLikePhone(run) ? ' ' : run));
  const redacted = text !== before;
  // Quotes, colons and the like are search operators on some of these services.
  const words = text.replace(/["\\~*{}[\]<>|:^?!,;()]/g, ' ').split(/\s+/)
    .map((word) => word.replace(/^[-+.'’]+(?=.)|[.'’]+$/gu, '')).filter((word) => /[\p{L}\p{N}]/u.test(word)).slice(0, QUERY_WORDS);
  while (words.length > 1 && words.join(' ').length > QUERY_CHARS) words.pop();
  return { query: words.join(' ').slice(0, QUERY_CHARS), redacted };
}

const FILLER = new Set(('a about again all also am an and any are as ask at atlas be because been but by can could did do does each else ever explain '
  + 'find for from get give had has have hello hey hi how i if in into is it its just know let like look me more most much my now of on or our '
  + 'please really say search see she he show so some tell than thank thanks that the their them then there these they thing things this those to too up us very want was we '
  + 'were what whats when where which while who whose why will with wonder would you your').split(' '));

/** Turns "Why is Neptune so windy?" into "Neptune windy", so less is sent and more is found. */
export function suggestQuery(question) {
  const { query, redacted } = cleanQuery(question);
  const words = query.split(' ').filter((word) => !FILLER.has(word.toLowerCase().replace(/['’]/g, '')));
  return { query: words.slice(0, 8).join(' '), redacted };
}

const isSearchable = (query) => (query.match(/[\p{L}\p{N}]/gu) ?? []).length >= 2;

// ---- Text and links that come back --------------------------------------------

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: '’', nbsp: ' ', '#39': '’' };
const withoutTags = (text) => text.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ').replace(/<\/?[a-z!][^>]*>/gi, ' ');

/** One line of plain text with no markup, control characters or direction tricks. */
export function plainText(value, limit = SNIPPET_CHARS) {
  if (typeof value !== 'string') return '';
  const decoded = withoutTags(value.slice(0, 8000)).replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/g, (_, name) => ENTITIES[name]);
  const text = withoutTags(decoded)
    .replace(/<(?=[a-z/!])/gi, '< ') // An unfinished tag stays harmless even if it is ever treated as HTML.
    .replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, ' ').replace(/[\p{Cf}\p{Cs}\p{Co}]/gu, '')
    .normalize('NFC').replace(/\s+/g, ' ').trim();
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit);
  const space = cut.lastIndexOf(' ');
  return `${(space > limit * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.\p{Cs}]+$/u, '')}…`;
}

/** The address if it is plain HTTPS on an approved host, otherwise null. */
export function validateCitation(address, hosts = LINK_HOSTS) {
  let url;
  try { url = new URL(address); } catch { return null; }
  const approved = url.protocol === 'https:' && !url.username && !url.password && !url.port && hosts.includes(url.hostname);
  return approved ? url.href : null;
}

function safeLink(make, ...values) {
  try { return validateCitation(make(...values)); } catch { return null; }
}

// ---- One reader for each catalogue ----------------------------------------------

class Problem extends Error {
  constructor(reason, wait = 0) {
    super(reason);
    this.reason = reason;
    this.wait = wait;
  }
}

function listOf(value) {
  if (!Array.isArray(value)) throw new Problem('malformed');
  return value;
}

const PARSERS = {
  nasa(reply) {
    return listOf(reply?.collection?.items).map((item) => {
      const about = Array.isArray(item?.data) ? item.data[0] : null;
      const id = typeof about?.nasa_id === 'string' ? about.nasa_id.trim() : '';
      if (!/^[\p{L}\p{N}]\P{C}{0,199}$/u.test(id)) return null;
      const center = plainText(about.center, 40);
      const maker = plainText(about.secondary_creator, 100) || plainText(about.photographer, 100);
      return {
        key: id,
        title: plainText(about.title, TITLE_CHARS),
        snippet: plainText(about.description) || plainText(about.description_508),
        credit: [center ? `NASA/${center}` : 'NASA', maker].filter(Boolean).join(' · '),
        date: /^\d{4}-\d{2}-\d{2}/.exec(about.date_created)?.[0] ?? '',
      };
    });
  },

  wikipedia(reply) {
    if (reply?.error) throw new Problem(/ratelimit|maxlag/i.test(reply.error.code) ? 'rate-limited' : 'server');
    if (reply?.query === undefined && reply?.batchcomplete === true) return [];
    return [...listOf(reply?.query?.pages)].sort((a, b) => (a?.index ?? 99) - (b?.index ?? 99)).map((page) => {
      const title = typeof page?.title === 'string' ? page.title.trim() : '';
      const listsMeanings = page?.pageprops && 'disambiguation' in page.pageprops;
      const snippet = plainText(page?.extract);
      if (!title || title.length > 255 || /^\.+$/.test(title) || listsMeanings || !snippet) return null;
      return { key: title, title: plainText(title, TITLE_CHARS), snippet, credit: 'Wikipedia contributors', date: '' };
    });
  },

  crossref(reply) {
    return listOf(reply?.message?.items).map((work) => {
      const doi = typeof work?.DOI === 'string' ? work.DOI.trim() : '';
      if (!/^10\.\d{4,9}\/[^\s\p{C}]{1,200}$/u.test(doi)) return null;
      const authors = (Array.isArray(work.author) ? work.author : []).map((who) => plainText(who?.family ?? who?.name, 60)).filter(Boolean);
      const names = authors.length > 3 ? `${authors.slice(0, 3).join(', ')} and others` : authors.join(', ');
      const year = work.issued?.['date-parts']?.[0]?.[0];
      return {
        key: doi,
        title: plainText(work.title?.[0], TITLE_CHARS),
        snippet: '', // Only the record was read, so there is nothing to quote.
        credit: [names, plainText(work['container-title']?.[0], 100)].filter(Boolean).join(' · '),
        date: Number.isInteger(year) && year > 1500 && year < 2200 ? String(year) : '',
      };
    });
  },
};

function toEvidence(id, query, entries) {
  const { name, tier, kind, label, caution, license } = PROVIDERS[id];
  const words = searchText(query).split(' ').filter((word) => word.length > 2);
  const seen = new Set();
  return entries.map((entry) => {
    const url = entry?.title ? safeLink(CITE[id], entry.key) : null;
    if (!url || seen.has(url)) return null;
    seen.add(url);
    const text = searchText(`${entry.title} ${entry.snippet}`);
    return Object.freeze({
      provider: id, source: name, tier, kind, label, caution, ...(license && { license }),
      title: entry.title, snippet: entry.snippet, credit: entry.credit, date: entry.date, url,
      loose: !words.some((word) => text.includes(word)),
    });
  }).filter(Boolean).sort((a, b) => a.loose - b.loose).slice(0, PER_PROVIDER);
}

// ---- Links that need no search --------------------------------------------------

const PLAIN_WORDS = new Set(['nasa', 'esa', 'fact', 'mission', 'type', 'what', 'time', 'life', 'over', 'through', 'explore', 'telescope', 'catalog', 'facts']);
const stems = (text) => searchText(text).split(' ').map((word) => word.replace(/s$/, '')).filter((word) => word.length > 2 && !PLAIN_WORDS.has(word));

/** Agency pages the Atlas already cites, then site searches. Making these sends nothing. */
export function researchLinks(value, { level = 'little' } = {}) {
  const { query } = cleanQuery(value);
  if (!isSearchable(query)) return [];
  const words = new Set(stems(query));
  const pages = Object.values(SOURCES).filter(({ title }) => stems(title).some((word) => words.has(word))).slice(0, 3)
    .map(({ title, url }) => ({ title, url: validateCitation(url, TRUSTED_HOSTS), kind: 'page' }));
  const searches = SEARCH_LINKS.filter((link) => !link.for || link.for.includes(level))
    .map((link) => ({ title: link.title, url: safeLink(link.url, query), kind: 'search' }));
  return [...pages, ...searches].filter((link) => link.url);
}

/** Paper records are for Science mode, and come before the secondary source there. */
export const providersFor = (level) => (level === 'science' ? ['nasa', 'crossref', 'wikipedia'] : ['nasa', 'wikipedia']);

// ---- Searching --------------------------------------------------------------------

const NOTES = Object.freeze({
  ok: 'These are the closest matches from a few public catalogues, not the whole internet. Nobody has checked that they answer the question.',
  empty: 'These catalogues had no match. That does not mean there is no answer.',
  failed: 'The catalogues could not be reached just now.',
  cancelled: 'The search was stopped.',
  'consent-needed': 'Nothing has been sent. Searching needs a yes first.',
  'review-query': 'Nothing has been sent. Something that looked private was taken out, so check the words and search again.',
  'invalid-query': 'Nothing has been sent. Type a word or two to search for.',
  'slow-down': 'That is a lot of searches. Wait a minute, then try again.',
  unavailable: 'Web search is not switched on here.',
});

function retryDelay(reply, now) {
  const header = reply.headers?.get?.('retry-after');
  const wait = /^\d+$/.test(header ?? '') ? Number(header) * 1000 : Date.parse(header ?? '') - now;
  return Math.min(Math.max(Number.isFinite(wait) ? wait : MINUTE, 5000), 10 * MINUTE);
}

/** Runs `task`, but gives up on time or when asked, even if `task` ignores its signal. */
function withDeadline(task, timeoutMs, signal) {
  const controller = new AbortController();
  return new Promise((resolve, reject) => {
    const settle = (finish) => (value) => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', cancel);
      finish(value);
    };
    const giveUp = (reason) => {
      settle(reject)(new Problem(reason));
      controller.abort();
    };
    const cancel = () => giveUp('cancelled');
    const timer = setTimeout(() => giveUp('timeout'), timeoutMs);
    signal?.addEventListener('abort', cancel, { once: true });
    task(controller.signal).then(settle(resolve), settle(reject));
  });
}

/**
 * const research = createGuideResearch({ fetch: window.fetch });
 * const result = await research.search('Neptune winds', { consent: 'search', level: 'science', signal });
 *
 * `search` never rejects. Read `result.status`; `result.links` is always safe to show.
 */
export function createGuideResearch({ fetch: request, timeoutMs = 8000, now = Date.now, searchesPerMinute = 10 } = {}) {
  const cache = new Map();
  const restUntil = new Map();
  let recent = [];

  async function ask(id, query, signal) {
    const { base, query: name, fixed } = ENDPOINTS[id];
    const url = new URL(base);
    url.search = new URLSearchParams({ ...fixed, [name]: query });
    const reply = await request(url.href, { ...REQUEST_OPTIONS, signal });
    if (reply?.status === 429 || reply?.status === 503) throw new Problem('rate-limited', retryDelay(reply, now()));
    if (!reply?.ok) throw new Problem('server');
    if (!/\bjson\b/i.test(reply.headers?.get?.('content-type') ?? '')) throw new Problem('malformed');
    const body = await reply.text();
    if (body.length > REPLY_CHARS) throw new Problem('too-large');
    let data;
    try { data = JSON.parse(body); } catch { throw new Problem('malformed'); }
    return toEvidence(id, query, PARSERS[id](data));
  }

  const cacheKey = (id, query) => `${id} ${query.toLowerCase()}`;

  async function consult(id, query, signal) {
    const source = PROVIDERS[id].name;
    const key = cacheKey(id, query);
    if (cache.has(key)) return { id, source, status: cache.get(key).length ? 'ok' : 'empty', evidence: cache.get(key) };
    if (now() < (restUntil.get(id) ?? 0)) return { id, source, status: 'failed', reason: 'rate-limited', evidence: [] };
    try {
      const evidence = await withDeadline((stop) => ask(id, query, stop), timeoutMs, signal);
      cache.set(key, evidence);
      if (cache.size > CACHE_SIZE) cache.delete(cache.keys().next().value);
      return { id, source, status: evidence.length ? 'ok' : 'empty', evidence };
    } catch (error) {
      // A blocked request, a lost connection and a CORS refusal all look alike to a page.
      const reason = error instanceof Problem ? error.reason : 'network';
      if (reason === 'rate-limited') restUntil.set(id, now() + (error.wait || MINUTE));
      return { id, source, status: 'failed', reason, evidence: [] };
    }
  }

  async function search(words, { consent, level = 'little', providers = providersFor(level), signal } = {}) {
    const { query, redacted } = cleanQuery(words);
    const links = researchLinks(query, { level });
    const report = (status, more = {}) => ({ status, query, evidence: [], providers: [], incomplete: false, links, note: NOTES[status], ...more });

    if (!CONSENT.includes(consent)) return report('consent-needed');
    if (redacted) return report('review-query');
    if (!isSearchable(query)) return report('invalid-query');
    if (signal?.aborted) return report('cancelled');
    const ids = providers.filter((id) => Object.hasOwn(ENDPOINTS, id));
    if (typeof request !== 'function' || !ids.length) return report('unavailable');

    if (ids.some((id) => !cache.has(cacheKey(id, query)))) {
      recent = recent.filter((time) => now() - time < MINUTE);
      if (recent.length >= searchesPerMinute) return report('slow-down');
      recent.push(now());
    }

    const replies = await Promise.all(ids.map((id) => consult(id, query, signal)));
    if (signal?.aborted) return report('cancelled');
    const evidence = replies.flatMap((reply) => reply.evidence);
    const failures = replies.filter((reply) => reply.status === 'failed').length;
    const status = evidence.length ? 'ok' : failures === replies.length ? 'failed' : 'empty';
    return report(status, {
      evidence,
      incomplete: failures > 0,
      providers: replies.map(({ evidence: found, ...reply }) => ({ ...reply, count: found.length })),
    });
  }

  return { search, get available() { return typeof request === 'function'; } };
}

/** A short spoken or plain-text version. It says where each line came from and adds nothing. */
export function describeResearch(result, { limit = 2 } = {}) {
  const lines = (result?.evidence ?? []).slice(0, limit).map(({ label, source, title, snippet }) => (
    `${source}. ${label}: ${title.replace(/\.+$/, '')}.${snippet ? ` ${snippet}` : ''}`));
  return [...lines, result?.note].filter(Boolean).join(' ');
}
