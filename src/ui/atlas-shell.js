// Navigation and on-device search. No index requests, timers or saved search history.
import { CATALOG, REGIONS, getEntry, groupsIn, neighborOf } from '../data/catalog.js';
import { STORIES } from '../data/stories.js';
import { el, icon, orb } from './dom.js';
import { rankEntries, searchText } from '../lib/place-search.js';

const HINTS = {
  'milky-way': ['Milky Way Galaxy'], andromeda: ['M31', 'NGC 224'], whirlpool: ['M51', 'NGC 5194'],
  'orion-nebula': ['M42', 'NGC 1976'], 'proxima-centauri': ['Alpha Centauri C'], polaris: ['North Star', 'Pole Star'],
  moon: ['Luna', 'Earth Moon'], sun: ['Sol'], 'sagittarius-a-star': ['Sgr A*', 'Sgr A'],
};
const FILTERS = [
  ['all', 'All'], ['solar', 'Solar System'], ['deep', 'Deep Space'], ['learn', 'Guides'],
];

export function installAtlasMenu({ home, encyclopedia, compare, places, about, reset = () => document.getElementById('reset').click() }) {
  const toggle = document.getElementById('atlas-toggle');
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
  for (const [id, action] of Object.entries({ home, 'atlas-places': places, 'atlas-encyclopedia': encyclopedia, 'atlas-compare': compare, 'atlas-about': about, 'atlas-reset': reset })) {
    document.getElementById(id).addEventListener('click', () => {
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

function dataForFinder(searchExtras) {
  const names = Object.fromEntries(Object.keys(REGIONS).map((region) => [region, Object.fromEntries(groupsIn(region).map(({ id, name }) => [id, name]))]));
  const catalog = CATALOG.map((entry) => ({
    ...entry,
    type: 'place',
    groupName: names[entry.region]?.[entry.group] ?? REGIONS[entry.region]?.name,
    parentName: getEntry(entry.parent)?.name,
    aliases: [...(Array.isArray(entry.aliases) ? entry.aliases : []), ...(HINTS[entry.id] ?? [])],
    category: undefined, // Catalog-only items go through visitObject, which knows their article route.
  })).filter((entry) => !entry.atlasOnly || !searchExtras.some((extra) => extra.id === entry.id));
  const stories = STORIES.map((story) => ({ ...story, type: 'story', kind: 'Interactive story', groupName: 'Stories', region: 'learn' }));
  const guides = searchExtras.map((entry) => ({
    ...entry,
    type: 'article',
    region: entry.region ?? (entry.category === 'galaxies' || entry.category === 'stars' ? 'deep' : 'learn'),
    groupName: entry.groupName ?? ({ galaxies: 'Galaxies', stars: 'Stars', 'star-types': 'Star types' }[entry.category] || 'Guides'),
    aliases: [...(Array.isArray(entry.aliases) ? entry.aliases : []), ...(HINTS[entry.id] ?? [])],
  }));
  const ids = new Set();
  return [...catalog, ...stories, ...guides].filter((entry) => {
    // IDs may have independent routes (e.g. a Moon formation story and guide).
    const key = `${entry.type}:${entry.category ?? ''}:${entry.id}`;
    if (ids.has(key)) return false;
    ids.add(key);
    return true;
  });
}

export function renderPlaces({ dialog, navigate, searchExtras = [], openArticle }) {
  if (dialog.open) return;
  const entries = dataForFinder(searchExtras);
  const launcher = document.activeElement?.matches('#atlas-toggle, #places-button') ? document.activeElement
    : [document.getElementById('places-button'), document.getElementById('atlas-toggle')].find((node) => node?.getClientRects().length);
  launcher?.focus({ preventScroll: true });
  let picked = false;
  let filter = 'all';
  const input = el('input', {
    id: 'places-search', type: 'search', placeholder: 'Try Europa, M31 or red dwarf',
    autocomplete: 'off', spellcheck: 'false', 'aria-controls': 'places-results',
  });
  const close = el('button', { type: 'button', class: 'round round--small', 'aria-label': 'Close place finder', onclick: () => dialog.close() }, icon('close'));
  const title = el('h2', { id: 'places-title', tabindex: '-1', autofocus: true }, 'All places');
  const count = el('p', { class: 'finder__count', role: 'status' });
  const results = el('div', { id: 'places-results', class: 'dialog__body finder__results' });
  const tabs = FILTERS.map(([id, label]) => el('button', {
    type: 'button', class: 'finder__tab', 'aria-pressed': String(id === filter), dataset: { filter: id },
    onclick: () => { filter = id; refresh(); },
  }, label));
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
    tabs.forEach((tab) => tab.setAttribute('aria-pressed', String(tab.dataset.filter === filter)));
    const searching = Boolean(searchText(input.value));
    matches = rankEntries(entries.filter((entry) => filter === 'all' || entry.region === filter), input.value);
    count.textContent = `${matches.length} ${searching ? matches.length === 1 ? 'match' : 'matches' : matches.length === 1 ? 'entry' : 'entries'}`;
    results.scrollTop = 0;
    if (!matches.length) {
      results.replaceChildren(el('p', { class: 'finder__empty' }, filter === 'all' ? 'No matches. Try another name or a shorter term.' : 'No matches in this section. Switch to All to search every place and guide.'));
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
  // Keep the launcher stable; filtering only swaps its scrolling results region.
  dialog.replaceChildren(
    el('div', { class: 'dialog__head' }, title, close),
    el('div', { class: 'finder__controls' }, el('label', { class: 'sr', for: input.id }, 'Search places and guides'), input,
      el('div', { class: 'finder__tabs', role: 'group', 'aria-label': 'Filter results' }, tabs), count),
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
    if (!picked) (launcher?.getClientRects().length ? launcher : document.getElementById('atlas-toggle'))?.focus({ preventScroll: true });
  }, { once: true });
  viewport?.addEventListener('resize', fit);
  viewport?.addEventListener('scroll', fit);
  dialog.showModal();
  fit();
}
