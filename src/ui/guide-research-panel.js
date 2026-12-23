// The search box, consent wording and result cards for src/lib/guide-research.js.
// Every string from outside is added as text, never as HTML.

import { LINK_HOSTS, PROVIDERS } from '../data/guide-providers.js';
import { TRUSTED_HOSTS } from '../data/encyclopedia/sources.js';
import { providersFor, researchLinks, suggestQuery, validateCitation } from '../lib/guide-research.js';
import { el } from './dom.js';

const HOSTS = [...LINK_HOSTS, ...TRUSTED_HOSTS];
const FAILURES = {
  timeout: 'took too long',
  'rate-limited': 'is busy, so Atlas will leave it alone for a while',
  malformed: 'sent something Atlas could not read',
  'too-large': 'sent something Atlas could not read',
};

function outsideLink(title, address) {
  const href = validateCitation(address, HOSTS);
  if (!href) return el('span', {}, title);
  return el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, title, el('span', { class: 'sr' }, ' (opens in a new tab)'));
}

function card(item) {
  return el('li', { class: 'guide-research__card', dataset: { tier: item.tier } },
    el('p', { class: 'guide-research__label' }, `${item.label} · ${item.source}`),
    el('h4', {}, outsideLink(item.title, item.url)),
    item.loose && el('p', { class: 'guide-research__caution' }, 'This may be about something else.'),
    item.snippet && el('blockquote', {}, item.snippet),
    el('p', { class: 'guide-research__credit' },
      [item.credit, item.date].filter(Boolean).join(' · '),
      item.license && [' · ', outsideLink(item.license.name, item.license.url)]),
    el('p', { class: 'guide-research__caution' }, item.caution));
}

const linkList = (links) => links.length > 0 && el('div', { class: 'guide-research__links' },
  el('h4', {}, 'Look for yourself'),
  el('ul', {}, links.map(({ title, url }) => el('li', {}, outsideLink(title, url)))));

/** Result cards for one search. Use it on its own to show results inside a chat reply. */
export function renderResearch(result, { note = true } = {}) {
  const missed = result.providers.filter(({ status }) => status === 'failed');
  return el('div', { class: 'guide-research__results' },
    note && el('p', { class: 'guide-research__note' }, result.note),
    result.evidence.length > 0 && el('ul', { class: 'guide-research__cards' }, result.evidence.map(card)),
    missed.length > 0 && el('ul', { class: 'guide-research__missed' },
      missed.map(({ source, reason }) => el('li', {}, `${source} ${FAILURES[reason] ?? 'could not be reached'}.`))),
    linkList(result.links));
}

const listNames = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]);

/**
 * const panel = createResearchPanel({ research, getLevel: () => state.level, onResult });
 * panel.offer(question);    // when the Encyclopedia has no answer
 * panel.suggest(question);  // after any other reply: fills in the words and never searches
 * panel.levelChanged();     // the reading mode decides which sites are asked
 * panel.cancel();           // on navigation or close
 */
export function createResearchPanel({ research, getLevel = () => 'little', onResult = () => {}, onAutomatic = () => {} }) {
  let running = null;

  const privacy = el('p', { class: 'guide-research__privacy' });
  const input = el('input', {
    type: 'search', maxlength: '100', autocomplete: 'off', enterkeyhint: 'search',
    onkeydown: (event) => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault(); // The panel may sit inside the chat's own form.
      run('search');
    },
  });
  const go = el('button', { type: 'button', class: 'button button--quiet', onclick: () => run('search') }, 'Search');
  const stop = el('button', { type: 'button', class: 'button button--quiet', onclick: () => { cancel(); input.focus(); } }, 'Stop');
  const auto = el('input', { type: 'checkbox', autocomplete: 'off', onchange: () => onAutomatic(auto.checked) });
  const status = el('p', { class: 'guide-research__status', role: 'status' });
  const results = el('div');
  const element = el('section', { class: 'guide-research', 'aria-label': 'Search outside Atlas' },
    el('h3', {}, 'Search outside Atlas'),
    el('div', { class: 'guide-research__form', role: 'search' },
      el('label', {}, el('span', {}, 'Words to send'), input), go, stop),
    privacy,
    el('label', { class: 'guide-research__check' }, auto, el('span', {}, 'Search by itself when the Encyclopedia has no answer')),
    status, results);

  const destinations = () => listNames(providersFor(getLevel()).map((id) => PROVIDERS[id].name));

  function explain() {
    privacy.textContent = `Only these words go to ${destinations()}, never the chat. Leave out names and private details. Like any website, they can see your internet address.`;
  }

  function setBusy(busy) {
    stop.hidden = !busy;
    go.disabled = busy;
    element.setAttribute('aria-busy', String(busy));
  }

  async function run(consent) {
    running?.abort();
    const mine = new AbortController();
    running = mine;
    explain();
    setBusy(true);
    results.replaceChildren();
    status.textContent = 'Searching…';
    const result = await research.search(input.value, { consent, level: getLevel(), signal: mine.signal });
    if (running !== mine) return null; // Stopped, or a newer search took over.
    running = null;
    setBusy(false);
    if (result.status === 'review-query') input.value = result.query;
    const count = result.evidence.length;
    status.textContent = `${count ? `${count} ${count === 1 ? 'match' : 'matches'}. ` : ''}${result.note}`;
    results.replaceChildren(renderResearch(result, { note: false })); // The status line already says it aloud.
    onResult(result);
    return result;
  }

  function cancel() {
    if (!running) return;
    running.abort();
    running = null;
    setBusy(false);
    status.textContent = 'Search stopped.';
  }

  /** Fills in words from a question and shows ready-made links. Sends nothing. */
  function suggest(question, before = '') {
    cancel();
    explain();
    const suggested = suggestQuery(question);
    input.value = suggested.query;
    status.textContent = suggested.query ? `${before}Check the words, then press Search.` : 'Type a word or two, then press Search.';
    results.replaceChildren(...[linkList(researchLinks(suggested.query, { level: getLevel() }))].filter(Boolean));
    return suggested;
  }

  /** Searches only if automatic searching is on and nothing looked private. */
  async function offer(question) {
    const { query, redacted } = suggest(question, 'The Encyclopedia has no answer yet. ');
    return auto.checked && query && !redacted ? run('fallback') : null;
  }

  /** A search that is under way was agreed to for the old mode's sites, so it stops. */
  function levelChanged() {
    cancel();
    explain();
  }

  explain();
  setBusy(false);
  return { element, offer, suggest, levelChanged, cancel, get automatic() { return auto.checked; }, get destinations() { return destinations(); } };
}
