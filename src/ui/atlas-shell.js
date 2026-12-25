// Navigation and on-device search. No index requests, timers or saved search history.
import { REGIONS, neighborOf } from '../data/catalog.js';
import { el, icon, orb } from './dom.js';
import { PLACE_FILTERS, placeIndex } from '../lib/place-index.js';
import { rankEntries, searchText } from '../lib/place-search.js';
import './places.css';

export function installAtlasMenu({ home, ask, encyclopedia, earth, compare, timelapse, places, about, reset = () => document.getElementById('reset').click() }) {
  const toggle = document.getElementById('atlas-toggle');
  const placesButton = document.getElementById('places-button');
  const menu = document.getElementById('atlas-menu');
  const scrim = document.getElementById('atlas-scrim');
  const close = ({ returnFocus = false } = {}) => {
    menu.hidden = scrim.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    if (returnFocus) toggle.focus({ preventScroll: true });
  };
  toggle.addEventListener('click', () => {
    if (!menu.hidden) return close();
    menu.hidden = scrim.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
  });
  menu.parentElement.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !menu.parentElement.contains(event.relatedTarget)) close();
  });
  scrim.addEventListener('click', () => close({ returnFocus: true }));
  window.addEventListener('popstate', () => close());
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || menu.hidden) return;
    event.preventDefault();
    close({ returnFocus: true });
  });
  placesButton.prepend(icon('grid'));
  placesButton.addEventListener('click', () => {
    close();
    placesButton.focus({ preventScroll: true }); // Safari does not focus a clicked button.
    places();
  });
  for (const [id, action] of Object.entries({ home, 'atlas-places': places, 'atlas-ask': ask, 'atlas-encyclopedia': encyclopedia, 'atlas-earth': earth, 'atlas-compare': compare, 'atlas-timelapse': timelapse, 'atlas-about': about, 'atlas-reset': reset })) {
    if (typeof action !== 'function') continue;
    document.getElementById(id)?.addEventListener('click', () => {
      close({ returnFocus: true });
      action();
    });
  }
}

export function renderPlaceNavigation(entry, visit) {
  const controls = document.getElementById('place-nav');
  if (!controls) return;
  controls.hidden = !entry;
  if (!entry) return;
  for (const [id, step, glyph] of [['place-previous', -1, 'back'], ['place-next', 1, 'next']]) {
    const button = document.getElementById(id);
    const other = neighborOf(entry.id, step);
    if (!button.childElementCount) button.append(icon(glyph));
    button.disabled = !other;
    button.setAttribute('aria-label', step < 0 ? (other ? `Previous place: ${other.name}` : 'Previous place') : (other ? `Next place: ${other.name}` : 'Next place'));
    button.onclick = other ? () => visit(other.id) : null;
  }
}

export function renderPlaces({ dialog, navigate, searchExtras = [], openArticle }) {
  if (dialog.open) return;
  const entries = placeIndex(searchExtras);
  const placesButton = document.getElementById('places-button');
  // The Atlas menu can open the finder too, and focus goes back to whichever was used.
  const launcher = document.activeElement?.matches('#atlas-toggle') ? document.activeElement : placesButton;
  launcher.focus({ preventScroll: true });
  let picked = false;
  let filter = PLACE_FILTERS[0];
  const input = el('input', {
    id: 'places-search', type: 'search', placeholder: 'Try Halley, Europa or M31',
    autocomplete: 'off', spellcheck: 'false', 'aria-controls': 'places-results',
  });
  const close = el('button', { type: 'button', class: 'round round--small', 'aria-label': 'Close place finder', onclick: () => dialog.close() }, icon('close'));
  const title = el('h2', { id: 'places-title', tabindex: '-1', autofocus: true }, 'All places');
  const count = el('p', { class: 'finder__count', role: 'status' });
  const results = el('div', { id: 'places-results', class: 'dialog__body finder__results' });
  const tabs = PLACE_FILTERS.map((item) => el('button', {
    type: 'button', class: 'finder__tab', dataset: { filter: item.id },
    onclick: (event) => {
      filter = item;
      refresh();
      event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    },
  }, item.label));
  const choose = (entry) => {
    picked = true;
    input.blur();
    dialog.close();
    if (entry.category) openArticle?.(entry.category, entry.id);
    else if (entry.type === 'story') navigate({ mode: 'story', id: entry.id, step: 0 });
    else navigate({ mode: 'place', id: entry.id });
  };
  const card = (entry) => el('button', {
    type: 'button', class: `card finder__card${entry.hypothetical ? ' is-idea' : ''}`, onclick: () => choose(entry),
  }, entry.swatch ? orb(entry) : icon('book'),
  el('span', {}, el('b', {}, entry.name), el('small', {}, [entry.kind, entry.parentName].filter(Boolean).join(' · ') || entry.groupName)));
  let matches = [];
  const refresh = () => {
    tabs.forEach((tab) => tab.setAttribute('aria-pressed', String(tab.dataset.filter === filter.id)));
    const searching = Boolean(searchText(input.value));
    matches = rankEntries(entries.filter(filter.test), input.value);
    count.textContent = `${matches.length} ${searching ? matches.length === 1 ? 'match' : 'matches' : matches.length === 1 ? 'entry' : 'entries'}`;
    results.scrollTop = 0;
    if (!matches.length) {
      results.replaceChildren(el('p', { class: 'finder__empty' }, filter.id === 'all' ? 'No matches. Try another name or a shorter term.' : 'No matches in this section. Switch to All to search every place and guide.'));
      return;
    }
    if (searching) {
      results.replaceChildren(el('div', { class: 'cards' }, matches.map(card)));
      return;
    }
    const orderedRegions = ['solar', 'deep', 'learn'];
    results.replaceChildren(...orderedRegions.flatMap((key) => {
      const grouped = new Map();
      for (const entry of matches.filter((entry) => entry.region === key)) {
        if (!grouped.has(entry.groupName)) grouped.set(entry.groupName, []);
        grouped.get(entry.groupName).push(entry);
      }
      if (!grouped.size) return [];
      return [el('section', { class: 'places' }, el('h3', {}, REGIONS[key]?.name ?? 'Guides and stories'),
        [...grouped].map(([group, content]) => el('div', { class: 'places__group' }, el('h4', {}, group),
          el('div', { class: 'cards' }, content.map(card)))) )];
    }));
  };
  input.addEventListener('input', refresh);
  input.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    if (event.key === 'ArrowDown' && matches.length) {
      event.preventDefault();
      results.querySelector('button')?.focus();
    } else if (event.key === 'Enter' && matches.length && searchText(input.value)) {
      event.preventDefault();
      choose(matches[0]);
    }
  });
  results.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const cards = [...results.querySelectorAll('button')];
    const at = cards.indexOf(document.activeElement);
    if (at < 0) return;
    event.preventDefault();
    if (event.key === 'ArrowDown') cards[Math.min(at + 1, cards.length - 1)].focus();
    else (cards[at - 1] ?? input).focus();
  });
  // Keep the launcher stable; filtering only swaps its scrolling results region.
  dialog.replaceChildren(
    el('div', { class: 'dialog__head' }, title, count, close),
    el('div', { class: 'finder__controls' }, el('label', { class: 'sr', for: input.id }, 'Search places and guides'), input,
      el('div', { class: 'finder__tabs', role: 'group', 'aria-label': 'Filter results' }, tabs)),
    results,
  );
  refresh();
  const viewport = window.visualViewport;
  const fit = () => {
    const keyboard = viewport && viewport.scale < 1.05 && viewport.height < window.innerHeight - 100;
    if (keyboard) {
      dialog.dataset.keyboard = viewport.height < 300 ? 'compact' : 'full';
      dialog.style.setProperty('--finder-height', `${Math.max(0, Math.floor(viewport.height - 12))}px`);
      dialog.style.setProperty('--finder-top', `${Math.floor(viewport.offsetTop + 6)}px`);
    } else dialog.removeAttribute('data-keyboard');
  };
  dialog.addEventListener('close', () => {
    viewport?.removeEventListener('resize', fit);
    viewport?.removeEventListener('scroll', fit);
    dialog.removeAttribute('data-keyboard');
    placesButton.setAttribute('aria-expanded', 'false');
    if (!picked) launcher.focus({ preventScroll: true });
  }, { once: true });
  viewport?.addEventListener('resize', fit);
  viewport?.addEventListener('scroll', fit);
  dialog.showModal();
  placesButton.setAttribute('aria-expanded', 'true');
  // Typing can start at once with a mouse and keyboard. On touch the title keeps
  // focus, so the on-screen keyboard stays away until the search box is tapped.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) input.focus({ preventScroll: true });
  fit();
}
