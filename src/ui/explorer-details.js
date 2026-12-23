// Object-level discovery, separate from the atlas scene and route controller.
import { el, icon, orb } from './dom.js';
import { missionFigure } from './mission-photos.js';
import { COMPOSITION, PLACES_OF_INTEREST, MOON_PAIRS_PHOTO, MOON_LINKS, moonDirectory, moonCount } from '../data/explorer-details.js';
import './explorer-details.css';
import { drawCutaway } from '../art/diagrams.js';
import { kit } from '../art/kit.js';
import { PLANETS } from '../data/encyclopedia/planets.js';
import { pointByTitle } from '../data/points/index.js';

const MOON_FACT = /^(?:known )?moons$/i;
const COMPOSITION_FACT = /^(?:made of|air|interior|likely layers|color from|lakes of)$/i;

export function explorerStatFilter(entry, fact) {
  if (moonCount(entry.id) != null && MOON_FACT.test(fact.label)) return false;
  return !(COMPOSITION[entry.id] && COMPOSITION_FACT.test(fact.label));
}

const externalLink = (title, href) => el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, title,
  el('span', { class: 'sr' }, ' (opens in a new tab)'));

function imageFigure(image) {
  return el('figure', { class: 'x-details__photo' },
    el('img', { src: './' + image.file, alt: image.alt, loading: 'lazy', decoding: 'async' }),
    el('figcaption', {}, image.type + ' · ', externalLink(image.credit, image.href)));
}


function moonPane(entry, directory, onPlace) {
  const { rows, note, source, sourceLabel } = directory;
  if (!rows.length) return el('div', {}, el('p', {}, entry.name + ' has no known natural satellites.'), externalLink(sourceLabel, source));

  const list = el('ul', { class: 'x-details__moon-list' });
  const searchLabel = 'Find a moon of ' + entry.name;
  const input = el('input', { type: 'search', placeholder: 'Name or designation…', 'aria-label': searchLabel, autocomplete: 'off' });
  const status = el('p', { class: 'x-details__status', role: 'status' });
  const more = el('button', { class: 'button', type: 'button' }, 'Show more moons');
  const normalize = value => value.normalize('NFKD').replace(/[\p{Diacritic}\s]/gu, '').toLowerCase();
  const increment = 16;
  let limit = increment;
  const render = ({ moveFocus = false } = {}) => {
    const query = normalize(input.value.trim());
    const matching = rows.filter(row => normalize(row.name + ' ' + row.designation).includes(query));
    list.replaceChildren(...matching.slice(0, limit).map(row => {
      const link = MOON_LINKS[row.name.toLowerCase()];
      const label = row.destination
        ? el('button', { type: 'button', class: 'x-details__link-button', onclick: () => onPlace(row.destination) }, row.name)
        : link ? externalLink(row.name, link) : el('strong', {}, row.name);
      return el('li', { tabindex: '-1' }, label,
        row.designation && el('small', {}, ' ' + row.designation),
        row.discovery && el('small', {}, ' · ' + row.discovery),
        row.description && el('p', {}, row.description));
    }));
    status.textContent = matching.length
      ? `${Math.min(limit, matching.length)} of ${matching.length} moons shown`
      : 'No matching moons.';
    more.hidden = matching.length <= limit;
    if (moveFocus) list.children[limit - increment]?.focus({ preventScroll: true });
  };
  input.addEventListener('input', () => { limit = increment; render(); });
  more.addEventListener('click', () => { limit += increment; render({ moveFocus: more.hidden || document.activeElement === more }); });
  render();
  return el('div', {},
    el('p', {}, rows.length === 1 ? '1 known moon' : rows.length + ' known moons'),
    entry.id === 'mars' && imageFigure(MOON_PAIRS_PHOTO),
    rows.length > increment && el('label', { class: 'x-details__moon-search' }, searchLabel, input),
    status, list, more, el('p', { class: 'x-details__source' }, note, ' ', externalLink(sourceLabel, source)));
}

let illustrationId = 0;
function compositionFigure(entry) {
  const model = PLANETS.find(planet => planet.id === entry.id)?.inside;
  if (!model) return null;
  const k = kit('atlas-composition-' + entry.id + '-' + (++illustrationId));
  const draw = el('div', { class: 'x-details__cutaway-art' });
  draw.innerHTML = k.wrap(drawCutaway(k, model), { alt: 'Schematic cutaway of ' + entry.name, width: 300, height: 260 });
  return el('figure', { class: 'x-details__cutaway' }, draw,
    el('figcaption', {}, 'Inside ' + entry.name + ' · schematic, not to scale'),
    el('ol', {}, model.layers.map(layer => el('li', {}, layer.name))));
}

function compositionPane(entry, profile) {
  if (!profile) {
    const selectedData = (entry.facts ?? []).filter(([label]) => COMPOSITION_FACT.test(label));
    return el('div', {},
      selectedData.length > 0 && el('dl', { class: 'x-details__layers' }, selectedData.map(([label, value]) =>
        el('div', {}, el('dt', {}, label), el('dd', {}, value)))),
      el('p', {}, entry.teen),
      el('p', { class: 'x-details__source' }, 'A layer-by-layer profile is not available here. ', entry.sources?.[0] && externalLink(entry.sources[0].title, entry.sources[0].url)));
  }
  return el('div', {}, compositionFigure(entry),
    el('dl', { class: 'x-details__layers' }, profile.items.map(([label, description, evidence]) =>
      el('div', {}, el('dt', {}, label), el('dd', {}, description, el('span', { class: 'x-details__evidence' }, evidence))))),
    el('p', { class: 'x-details__source' }, 'Layer boundaries and proportions are not directly observed unless noted. ', externalLink('NASA · Composition and structure', profile.source)));
}

function interestingSlides(entry, content) {
  // Globe pins have their own list, so the picture cards stay a short, curated set.
  const landmarks = (PLACES_OF_INTEREST[entry.id] ?? []).filter(landmark => !landmark.anchor);
  const junior = content.level === 'little';
  const little = typeof entry.little === 'string' ? entry.little : entry.little?.text;
  const history = entry.introHistory ?? entry.history;
  const photoId = entry.id === 'moon' ? 'lunar-far-side' : entry.photo ?? entry.id;
  return [
    { title: 'Did you know?', detail: content.wow || entry.little?.wow || entry.line || little || entry.teen || entry.name,
      usePhoto: photoId, image: entry.image?.src ? {
        file: entry.image.src, alt: entry.image.alt, credit: entry.image.credit,
        href: entry.image.source?.url ?? entry.image.source, type: entry.image.type ?? 'Credited image',
      } : null },
    ...landmarks.map(landmark => junior ? { ...landmark, detail: landmark.summary } : landmark),
    !landmarks.length && Array.isArray(history) && history.slice(0, 3).map(([title, detail]) => ({ title, detail })),
    !landmarks.length && typeof history === 'string' && { title: 'Discovering ' + entry.name, detail: history },
    !landmarks.length && !junior && entry.open && { title: 'What we still wonder', detail: entry.open },
    !landmarks.length && !junior && (entry.facts?.length ?? 0) > 2 && {
      title: entry.facts[2][0], detail: String(entry.facts[2][1]), summary: content.text,
    },
    content.evidence && { title: 'How do we know?', detail: content.evidence },
  ].flat().filter(Boolean);
}

function slideMedia(entry, slide, index) {
  if (slide.image?.file) return imageFigure(slide.image);
  if (slide.usePhoto) {
    const figure = missionFigure(slide.usePhoto, { compact: true });
    if (figure) return figure;
  }
  return el('figure', { class: 'x-details__illustration', dataset: { variant: String(index % 3) } },
    el('div', { class: 'x-details__orb-field' }, orb({
      shape: entry.shape ?? (entry.group === 'star' ? 'star' : 'sphere'),
      swatch: entry.swatch ?? ['#edf5ff', '#a7b8df', '#515576'],
    })),
    el('figcaption', {}, 'Atlas illustration · ' + entry.name));
}

function slidesPane(entry, slides, onEncyclopedia) {
  let index = 0;
  const content = el('div', { class: 'x-details__slide' });
  const status = el('span', { class: 'x-details__status', role: 'status' });
  const makeNav = (direction, label, glyph) => el('button', {
    class: 'button', type: 'button', 'aria-label': label,
    onclick: () => go(index + direction),
  }, icon(glyph), el('span', {}, label));
  const back = makeNav(-1, 'Previous', 'back'), next = makeNav(1, 'Next', 'next');
  function go(i) {
    if (i < 0 || i >= slides.length) return;
    index = i;
    const slide = slides[i];
    const hadFocus = content.contains(document.activeElement);
    content.replaceChildren(...[slideMedia(entry, slide, i),
      el('h4', {}, slide.title),
      slide.summary && slide.summary !== slide.detail && el('p', { class: 'x-details__summary' }, slide.summary),
      el('p', {}, slide.detail),
      slide.source && el('p', { class: 'x-details__source' }, externalLink(slide.source.title, slide.source.href)),
      slide.route && el('button', { class: 'button', type: 'button', onclick: () => onEncyclopedia(...slide.route) }, slide.routeLabel)].filter(Boolean));
    if (hadFocus) next.focus({ preventScroll: true });
    status.textContent = `${i + 1} / ${slides.length} · ${slide.title}`;
    back.setAttribute('aria-disabled', String(i === 0));
    next.setAttribute('aria-disabled', String(i === slides.length - 1));
  }
  const deck = el('div', { class: 'x-details__deck', 'aria-label': 'Fact cards', role: 'group', onkeydown: event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || event.altKey || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    event.stopPropagation();
    go(index + (event.key === 'ArrowRight' ? 1 : -1));
  } }, content,
    el('div', { class: 'x-details__steps' }, back, next, status));
  go(0);
  return deck;
}

function landmarksPane(entry, content, onEncyclopedia, onPoint) {
  const pinFor = landmark => onPoint && pointByTitle(entry.id, landmark.title);
  return el('div', { class: 'x-details__landmarks' }, ...PLACES_OF_INTEREST[entry.id].map(landmark => el('details', {},
    el('summary', {}, landmark.title),
    el('div', { class: 'x-details__landmark' },
      landmark.image && imageFigure(landmark.image),
      !landmark.image && landmark.usePhoto && missionFigure(landmark.usePhoto, { compact: true }),
      el('p', {}, content.level === 'little' ? landmark.summary : landmark.detail),
      landmark.source && el('p', { class: 'x-details__source' }, externalLink(landmark.source.title, landmark.source.href)),
      pinFor(landmark) && el('button', { class: 'button', type: 'button', onclick: () => onPoint(pinFor(landmark).id) }, 'Show this pin'),
      landmark.route && el('button', { class: 'button', type: 'button', onclick: () => onEncyclopedia(...landmark.route) }, landmark.routeLabel)))));
}

let detailId = 0;
export function renderExplorerDetails(entry, content, { onPlace = () => {}, onEncyclopedia = () => {}, onPoint = null } = {}) {
  const directory = moonDirectory(entry.id);
  const profile = COMPOSITION[entry.id];
  const landmarks = PLACES_OF_INTEREST[entry.id];
  const hasCompositionFallback = (entry.facts ?? []).some(([label]) => COMPOSITION_FACT.test(label));
  const sections = [
    directory && ['moons', 'Moons', `${directory.rows.length} known`, () => moonPane(entry, directory, onPlace)],
    (profile || hasCompositionFallback) && ['composition', 'Composition', profile ? 'From outside in' : 'Known ingredients', () => compositionPane(entry, profile)],
    ['interesting', 'Interesting facts', 'Picture cards', () => slidesPane(entry, interestingSlides(entry, content), onEncyclopedia)],
    landmarks && ['landmarks', 'Points of interest', `${landmarks.length} to explore`, () => landmarksPane(entry, content, onEncyclopedia, onPoint)],
  ].filter(Boolean);
  const paneId = 'x-details-' + entry.id + '-' + (++detailId);
  const paneHeading = el('h3', { id: paneId + '-heading', tabindex: '-1' });
  const pane = el('section', { id: paneId, class: 'x-details__pane', hidden: true, 'aria-labelledby': paneHeading.id });
  const grid = el('div', { class: 'x-details__tiles' });
  let active = null;
  const close = (restoreFocus = false) => {
    if (!active) return;
    const tile = active;
    active = null;
    tile.setAttribute('aria-expanded', 'false');
    pane.hidden = true;
    pane.replaceChildren();
    if (restoreFocus) tile.focus();
  };
  for (const [key, label, subtitle, build] of sections) {
    const tile = el('button', { class: 'x-details__tile', type: 'button', dataset: { key: 'x-' + key },
      'aria-controls': paneId, 'aria-label': label, 'aria-expanded': 'false', onclick: () => {
        if (tile === active) { close(); return; }
        close();
        active = tile;
        tile.setAttribute('aria-expanded', 'true');
        paneHeading.textContent = label;
        pane.replaceChildren(el('div', { class: 'x-details__pane-head' }, paneHeading,
          el('button', { type: 'button', class: 'round round--small', 'aria-label': 'Close ' + label.toLowerCase(), onclick: () => close(true) }, icon('close'))), build());
        pane.hidden = false;
        paneHeading.focus({ preventScroll: true });
        const frame = pane.closest('.panel, .dialog__body');
        if (frame) {
          const stickyHead = frame.querySelector('.panel__head');
          const offset = stickyHead?.getBoundingClientRect().height ?? 0;
          frame.scrollTop += pane.getBoundingClientRect().top - frame.getBoundingClientRect().top - offset - 4;
        }
      } },
      el('span', {}, label), el('small', {}, subtitle), icon('next'));
    grid.append(tile);
  }
  return el('section', { class: 'x-details', 'aria-label': 'Explore ' + entry.name,
    onkeydown: event => {
      if (event.key === 'Escape' && !pane.hidden) { event.preventDefault(); event.stopPropagation(); close(true); }
    } }, grid, pane);
}
