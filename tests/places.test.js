// The All places launcher and panel: where they sit, how focus moves, what they find.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { beforeEach, test } from 'node:test';
import { installPage, press } from './helpers/page.js';
import { cascade, firstOf, lastOf, mediaMatches, parseRules, pixels } from './helpers/css.js';
import { PLACE_FILTERS, placeIndex } from '../src/lib/place-index.js';
import { rankEntries } from '../src/lib/place-search.js';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const [html, styles, places] = await Promise.all(['index.html', 'src/styles.css', 'src/ui/places.css'].map(read));

installPage();
const { installAtlasMenu, renderPlaces } = await import('../src/ui/atlas-shell.js');
const { installEncyclopedia } = await import('../src/ui/encyclopedia-compact.js');

// ---- Position --------------------------------------------------------------------

test('the launcher is pinned in the header and is no longer inside the scrolling dock', async () => {
  const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'));
  const order = ['id="atlas-toggle"', 'id="places-button"', 'id="level"'].map((id) => header.indexOf(id));
  assert.ok(order.every((at) => at > 0), 'Atlas, All places and the reading mode share the header');
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.doesNotMatch(await read('src/main.js'), /'All places'|dock__item--all/);
  assert.equal(html.match(/id="places-button"/g).length, 1);
});

const rules = parseRules(`${styles}\n${places}`);
const none = { t: 0, r: 0, b: 0, l: 0 };
const upright = { t: 59, r: 0, b: 34, l: 0 };
const sideways = { t: 0, r: 59, b: 21, l: 59 };
const SCREENS = [
  ['small phone', 320, 568, none], ['phone', 375, 667, none], ['phone', 360, 740, none], ['notched phone', 390, 844, upright], ['large phone', 430, 932, upright],
  ['phone browser with its bars showing', 390, 664, none], ['foldable', 673, 841, none], ['tablet', 768, 1024, none], ['tablet', 834, 1194, none], ['large tablet', 1024, 1366, none],
  ['small phone on its side', 568, 320, none], ['phone on its side', 667, 375, none], ['notched phone on its side', 844, 390, sideways], ['large phone on its side', 932, 430, sideways],
  ['tablet on its side', 1024, 768, none], ['tablet on its side', 1180, 820, none], ['short tablet', 1024, 600, none],
  ['small window', 700, 600, none], ['small window', 790, 760, none], ['short laptop', 1280, 640, none], ['laptop', 1280, 741, none], ['laptop', 1440, 900, none], ['desktop', 1920, 1080, none], ['wide desktop', 2560, 1080, none],
];

function layout(width, height, safe, panelOpen) {
  const screen = { width, height };
  // The tallest the bottom controls get: an "About" button, a control row and the dock.
  const deck = (mediaMatches('(max-width: 820px) and (orientation: portrait)', screen) ? 240 : 290) + safe.b;
  const shared = { '--safe-t': safe.t, '--safe-r': safe.r, '--safe-b': safe.b, '--safe-l': safe.l, '--deck-h': deck };
  const at = (value, extra = {}) => pixels(value, { ...shared, ...extra }, screen);
  const scoped = (selector) => (panelOpen ? [selector, `[data-panel="open"] ${selector}`] : [selector]);

  const drawer = cascade(rules, screen, scoped('#places-dialog'));
  assert.equal(drawer.inset, 'var(--places-top) auto auto var(--places-left)');
  assert.deepEqual([drawer.position, drawer.width, drawer.height, drawer.margin], ['fixed', 'var(--places-width)', 'var(--places-height)', '0']);
  const left = at('var(--places-left)', drawer);
  const top = at('var(--places-top)', drawer);
  const box = { left, top, right: left + at('var(--places-width)', drawer), bottom: top + at('var(--places-height)', drawer) };

  const header = cascade(rules, screen, ['.top']);
  const sidebar = cascade(rules, screen, scoped('.panel'));
  const ride = cascade(rules, screen, ['.ride', 'body:has(#places-dialog[open]) .ride']);
  // Which parts of the page step aside while the panel is open.
  const hidden = (name) => rules.filter((rule) => rule.media.every((query) => mediaMatches(query, screen))).reduce((state, rule) => {
    const hit = rule.selectors.some((selector) => {
      const found = /^body(\[data-panel="open"\])?:has\(#places-dialog\[open\]\) (?::is\((.+)\)|(\S+))$/.exec(selector);
      return found && (!found[1] || panelOpen) && (found[2] ?? found[3]).split(',').map((one) => one.trim()).includes(name);
    });
    return (hit && Object.fromEntries(rule.declarations).visibility) || state;
  }, 'visible') === 'hidden';

  return {
    box, deckTop: height - deck, hidden,
    headerLeft: at(lastOf(header.padding)),
    headerBottom: at(header['padding-top'] ?? firstOf(header.padding)) + 48,
    sidebarLeft: sidebar.width === 'auto' ? 0 : width - at(sidebar.right) - at(sidebar.width),
    rideLeft: at(ride.left),
  };
}

for (const [name, width, height, safe] of SCREENS) {
  test(`the panel keeps to the left corner and covers nothing by halves: ${name}, ${width} × ${height}`, () => {
    for (const panelOpen of [false, true]) {
      const { box, deckTop, hidden, headerLeft, headerBottom, sidebarLeft, rideLeft } = layout(width, height, safe, panelOpen);
      const where = `${panelOpen ? 'with' : 'without'} the information panel: ${JSON.stringify(box)}`;
      assert.equal(box.left, headerLeft, `lines up under Atlas ${where}`);
      assert.ok(box.top >= headerBottom + 4, `clears the header and launcher ${where}`);
      assert.ok(box.right <= width - safe.r - 8, `clears the right safe area ${where}`);
      assert.ok(box.bottom <= height - safe.b - 8, `clears the bottom safe area ${where}`);
      assert.ok(box.right - box.left >= 270 && box.bottom - box.top >= 240, `leaves room to read ${where}`);
      assert.ok(hidden('.deck') || box.bottom <= deckTop, `clears the time and view controls ${where}`);
      if (panelOpen) assert.ok(hidden('.panel') || box.right <= sidebarLeft - 8, `clears the information panel at ${sidebarLeft} ${where}`);
      else assert.ok(hidden('.ride') || rideLeft >= box.right + 8, `clears the ride controls at ${rideLeft} ${where}`);
    }
  });
}

test('touch targets are large enough and the launcher has a visible name at every width', () => {
  const size = (selector, property, screen) => parseFloat(cascade(rules, screen, [selector])[property]);
  for (const [, width, height] of SCREENS) {
    const screen = { width, height };
    assert.ok(size('.places-launch', 'min-height', screen) >= 44);
    assert.ok(size('.finder__controls input', 'min-height', screen) >= 44);
    assert.ok(size('.finder__card', 'min-height', screen) >= 44);
    assert.ok(size('.finder__tab', 'min-height', screen) >= 40);
    const shown = ['.places-launch__full', '.places-launch__short'].filter((part) => cascade(rules, screen, [part]).display !== 'none');
    assert.equal(shown.length, width <= 350 ? 0 : 1);
  }
  assert.match(html, /id="places-button" aria-label="All places"/, 'the icon-only size still has a name');
});

test('the six start buttons stay finger-sized, and share one sideways row on the shortest phones', () => {
  const hero = html.slice(html.indexOf('id="hero"'), html.indexOf('</section>', html.indexOf('id="hero"')));
  assert.equal(hero.match(/<button/g).length, 6);
  for (const [name, width, height] of SCREENS) {
    const screen = { width, height };
    const row = cascade(rules, screen, ['.hero__actions']);
    assert.ok(parseFloat(cascade(rules, screen, ['.button', '.hero .button'])['min-height']) >= 44, `${name} ${width} × ${height}`);
    const short = width > height && height <= 360;
    assert.equal(row['flex-wrap'], short ? 'nowrap' : 'wrap', `${name} ${width} × ${height}`);
    if (short) assert.equal(row['overflow-x'], 'auto', 'buttons past the edge can still be reached');
  }
});

// ---- Focus and touch ------------------------------------------------------------------

const IDS = ['atlas-toggle', 'places-button', 'atlas-menu', 'atlas-scrim', 'home', 'atlas-places', 'atlas-encyclopedia', 'atlas-about', 'atlas-reset', 'places-dialog'];
function buildPage(options) {
  const { document, window } = installPage(options);
  const make = (tag, id) => { const node = document.createElement(tag); node.setAttribute('id', id); return node; };
  const nodes = Object.fromEntries(IDS.map((id) => [id, make({ 'atlas-menu': 'nav', 'atlas-scrim': 'div', 'places-dialog': 'dialog' }[id] ?? 'button', id)]));
  const shell = document.createElement('div');
  shell.append(nodes['atlas-toggle'], nodes['atlas-menu']);
  nodes['atlas-menu'].append(...['atlas-places', 'atlas-encyclopedia', 'atlas-about', 'atlas-reset', 'home'].map((id) => nodes[id]));
  nodes['atlas-menu'].hidden = nodes['atlas-scrim'].hidden = true;
  document.body.append(nodes['atlas-scrim'], shell, nodes['places-button'], nodes['places-dialog']);
  const opened = [];
  installAtlasMenu({
    home() {}, encyclopedia() {}, about() {}, reset() {},
    places: () => renderPlaces({
      dialog: nodes['places-dialog'],
      navigate: (route) => opened.push(route),
      openArticle: (category, id) => opened.push([category, id]),
      searchExtras: extras,
    }),
  });
  return { document, window, nodes, opened, dialog: nodes['places-dialog'], launcher: nodes['places-button'] };
}
const extras = installEncyclopedia({ getLevel: () => 'teen', setLevel() {}, visit() {}, visitStory() {} }).searchExtras;
const type = (input, text) => { input.value = text; input.dispatchEvent(new Event('input')); };
let page;
beforeEach(() => { page = buildPage(); });

test('opening moves focus to search with a mouse, and closing returns it to the launcher', () => {
  const { document, dialog, launcher } = page;
  launcher.click();
  assert.equal(dialog.open, true);
  assert.equal(launcher.getAttribute('aria-expanded'), 'true');
  assert.equal(document.activeElement.id, 'places-search');
  dialog.close();
  assert.equal(launcher.getAttribute('aria-expanded'), 'false');
  assert.equal(document.activeElement, launcher);
});

test('on touch the title takes focus, so the on-screen keyboard does not cover the list', () => {
  const { document, launcher } = buildPage({ mouse: false });
  launcher.click();
  assert.equal(document.activeElement.id, 'places-title');
});

test('the launcher closes an open Atlas menu, and focus goes back to whichever button was used', () => {
  const { document, nodes, dialog, launcher } = page;
  nodes['atlas-toggle'].click();
  assert.equal(nodes['atlas-menu'].hidden, false);
  launcher.click();
  assert.equal(nodes['atlas-menu'].hidden, true);
  assert.equal(nodes['atlas-scrim'].hidden, true);
  dialog.close();
  assert.equal(document.activeElement, launcher);

  nodes['atlas-toggle'].click();
  nodes['atlas-places'].click();
  assert.equal(dialog.open, true);
  dialog.close();
  assert.equal(document.activeElement, nodes['atlas-toggle']);
});

test('arrow keys walk the results and come back to the search box', () => {
  const { document, dialog, launcher, opened } = page;
  launcher.click();
  const input = dialog.querySelector('#places-search');
  type(input, 'comet');
  const cards = dialog.querySelectorAll('.finder__card');
  assert.ok(cards.length > 3);
  press(input, 'ArrowDown');
  assert.equal(document.activeElement, cards[0]);
  press(cards[0], 'ArrowDown');
  assert.equal(document.activeElement, cards[1]);
  press(cards[1], 'ArrowUp');
  press(cards[0], 'ArrowUp');
  assert.equal(document.activeElement, input);
  type(input, 'halley');
  press(input, 'Enter');
  assert.deepEqual(opened, [['small-bodies', 'halley']]);
  assert.equal(dialog.open, false);
});

test('an on-screen keyboard shrinks the panel, and closing the panel clears that state', () => {
  const { window, dialog, launcher } = page;
  launcher.click();
  Object.assign(window.visualViewport, { height: 420, offsetTop: 0 });
  window.visualViewport.dispatchEvent(new Event('resize'));
  assert.equal(dialog.getAttribute('data-keyboard'), 'full');
  assert.equal(dialog.styles.get('--finder-height'), '408px');
  window.visualViewport.height = 220;
  window.visualViewport.dispatchEvent(new Event('resize'));
  assert.equal(dialog.getAttribute('data-keyboard'), 'compact');
  dialog.close();
  assert.equal(dialog.getAttribute('data-keyboard'), null);
});

// ---- What it finds -----------------------------------------------------------------------

const index = placeIndex(extras);
const found = (query) => rankEntries(index, query);
const inFilter = (id) => index.filter(PLACE_FILTERS.find((filter) => filter.id === id).test);

test('search finds asteroids, comets and missions by the names people use', () => {
  const first = { Halley: 'halley', '1P': 'halley', 'hale bopp': 'hale-bopp', '67P': 'comet-67p', 'Tempel 1': 'tempel-1', Borisov: 'borisov', '3I': 'atlas-3i', '3I/ATLAS': 'atlas-3i', Oumuamua: 'oumuamua', Bennu: 'bennu', Ryugu: 'ryugu', Didymos: 'didymos', Dimorphos: 'dimorphos', Vesta: 'vesta', Apophis: 'apophis', DART: 'dart', Rosetta: 'rosetta', 'Deep Impact': 'deep-impact', 'OSIRIS-REx': 'osiris-rex', Hayabusa2: 'hayabusa2' };
  for (const [query, id] of Object.entries(first)) assert.equal(found(query)[0]?.id, id, query);
  for (const query of ['crash', 'planetary defence', 'planetary defense']) {
    const ids = found(query).map((entry) => entry.id);
    assert.ok(ids.includes('dart') && ids.includes('dimorphos'), `${query}: ${ids}`);
  }
});

test('the asteroid and comet filters gather objects and their missions', () => {
  const asteroids = inFilter('asteroids').map((entry) => entry.id);
  for (const id of ['bennu', 'ryugu', 'didymos', 'dimorphos', 'vesta', 'apophis', 'ceres', 'asteroid-belt', 'dart', 'osiris-rex', 'hayabusa2']) assert.ok(asteroids.includes(id), id);
  const comets = inFilter('comets').map((entry) => entry.id);
  for (const id of ['halley', 'hale-bopp', 'comet-67p', 'tempel-1', 'borisov', 'atlas-3i', 'oumuamua', 'rosetta', 'deep-impact']) assert.ok(comets.includes(id), id);
  assert.equal(asteroids.includes('halley') || comets.includes('bennu'), false);
  assert.equal(asteroids.includes('oumuamua'), false, 'ʻOumuamua is not filed as an asteroid');
});

test('every place still appears once, under a heading, and the earlier filters still work', () => {
  const keys = index.map((entry) => `${entry.type}:${entry.category ?? ''}:${entry.id}`);
  assert.equal(new Set(keys).size, keys.length);
  assert.equal(index.filter((entry) => entry.id === 'halley').length, 1);
  for (const entry of index) assert.ok(entry.name && entry.groupName, entry.id);
  assert.equal(inFilter('all').length, index.length);
  assert.equal(inFilter('solar').length + inFilter('deep').length + inFilter('learn').length, index.length);
  assert.equal(found('M31')[0].id, 'andromeda');
  assert.equal(found('Europa')[0].id, 'europa');
});
