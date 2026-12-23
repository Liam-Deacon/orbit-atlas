// Just enough DOM for Node to build the atlas's pages and click around in them.
// It checks structure, words, focus and behaviour. It does not lay anything out or
// paint, so it says nothing about how a page looks.

const VOID = new Set(['meta', 'link', 'input', 'img', 'br']);
const PART = /([a-z][a-z0-9]*)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:="([^"]*)")?\]|:not\(([^)]*)\)/gy;

function matchesCompound(node, selector) {
  const parts = [...selector.matchAll(PART)]; // matchAll copies the pattern, so nested :not() is safe.
  if (parts.map(([text]) => text).join('') !== selector) throw new Error(`The fake DOM does not know the selector ${selector}`);
  let fits = true;
  for (const [, tag, id, name, key, value, not] of parts) {
    if (tag) fits &&= node.tagName === tag;
    else if (id) fits &&= node.id === id;
    else if (name) fits &&= node.has(name);
    else if (not) fits &&= !matchesCompound(node, not);
    else {
      const field = key.startsWith('data-') ? node.dataset[key.slice(5)] : node.attributes[key];
      fits &&= field !== undefined && (value === undefined || field === value);
    }
  }
  return fits;
}

class Node {
  constructor(tag) {
    this.tagName = tag;
    this.childNodes = [];
    this.parentElement = null;
    this.attributes = {};
    this.dataset = {};
    this.listeners = {};
    this.style = { setProperty() {} };
    this.className = '';
    this.markup = '';
    this.words = '';
    this.offsetHeight = this.offsetWidth = this.clientWidth = this.scrollTop = 0;
  }

  // ---- Tree
  append(...items) {
    for (const item of items) {
      const node = item instanceof Node ? item : Object.assign(new Node('#text'), { words: String(item) });
      node.remove();
      node.parentElement = this;
      this.childNodes.push(node);
    }
  }
  prepend(...items) {
    const nodes = items.map((item) => item instanceof Node ? item : Object.assign(new Node('#text'), { words: String(item) }));
    for (const node of nodes) { node.remove(); node.parentElement = this; }
    this.childNodes.unshift(...nodes);
  }
  after(...items) {
    const siblings = this.parentElement.childNodes;
    const rest = siblings.slice(siblings.indexOf(this) + 1);
    this.parentElement.append(...items, ...rest);
  }
  scrollIntoView() {}
  remove() {
    if (this.parentElement) this.parentElement.childNodes = this.parentElement.childNodes.filter((node) => node !== this);
    this.parentElement = null;
  }
  replaceChildren(...items) {
    for (const node of [...this.childNodes]) node.remove();
    this.append(...items);
  }
  get children() { return this.childNodes.filter((node) => node.tagName !== '#text'); }
  get childElementCount() { return this.children.length; }
  get options() { return this.querySelectorAll('option'); }
  get isConnected() { return this.tagName === '#document' || Boolean(this.parentElement?.isConnected); }
  contains(node) { return node === this || Boolean(node?.parentElement && this.contains(node.parentElement)); }
  get innerHTML() { return this.markup; }
  set innerHTML(markup) { this.replaceChildren(); this.markup = markup; }
  get textContent() { return this.tagName === '#text' ? this.words : this.childNodes.map((node) => node.textContent).join(''); }
  set textContent(words) { this.replaceChildren(words); }

  // ---- Attributes
  setAttribute(name, value) {
    if (name === 'class') this.className = String(value);
    else if (name.startsWith('data-')) this.dataset[name.slice(5)] = String(value);
    else this.attributes[name] = String(value);
  }
  getAttribute(name) { return this.attributes[name] ?? null; }
  removeAttribute(name) { delete this.attributes[name]; }
  hasAttribute(name) { return name in this.attributes; }
  toggleAttribute(name, on = !this.hasAttribute(name)) { this.flag(name, on); return on; }
  flag(name, on) { if (on) this.attributes[name] = ''; else delete this.attributes[name]; }
  get id() { return this.attributes.id ?? ''; }
  get hidden() { return 'hidden' in this.attributes; }
  set hidden(on) { this.flag('hidden', on); }
  get disabled() { return 'disabled' in this.attributes; }
  set disabled(on) { this.flag('disabled', on); }
  get open() { return 'open' in this.attributes; }
  get value() { return this.current ?? this.getAttribute('value') ?? ''; }
  set value(value) { this.current = String(value); }
  has(name) { return this.className.split(' ').includes(name); }
  get classList() {
    const set = (name, on) => { this.className = [...new Set([...this.className.split(' ').filter((item) => item && item !== name), ...(on ? [name] : [])])].join(' '); };
    return { add: (name) => set(name, true), remove: (name) => set(name, false), toggle: (name, on = !this.has(name)) => set(name, on), contains: (name) => this.has(name) };
  }

  // ---- Events and focus
  addEventListener(type, action, { once = false } = {}) { (this.listeners[type] ??= []).push({ action, once }); }
  removeEventListener(type, action) { this.listeners[type] = (this.listeners[type] ?? []).filter((item) => item.action !== action); }
  dispatchEvent(event) { this.fire(event.type); }
  fire(type, details = {}) {
    const items = this.listeners[type] ?? [];
    this.listeners[type] = items.filter((item) => !item.once);
    for (const { action } of items) action({ type, target: this, preventDefault() {}, stopPropagation() {}, ...details });
  }
  click() { if (!this.disabled) { this.focus(); this.fire('click'); this.onclick?.(); } }
  /** Like a browser: hidden, disabled and removed elements cannot take focus. */
  focus() { if (this.isConnected && !this.disabled && !this.closest('[hidden]')) document.focused = this; }
  blur() { document.focused = null; }
  showModal() { this.flag('open', true); this.querySelector('button')?.focus(); }
  /** Like a browser: focus leaves the closed dialog now, and the close event comes later. */
  close() {
    this.flag('open', false);
    if (this.contains(document.focused)) document.focused = null;
    queueMicrotask(() => this.fire('close'));
  }

  // ---- Queries
  matches(selector) {
    return selector.split(/,\s*/).some((one) => {
      const steps = one.trim().split(/\s+(?![^[]*\])/);
      if (!matchesCompound(this, steps.pop())) return false;
      let node = this.parentElement;
      while (steps.length && node) { if (matchesCompound(node, steps.at(-1))) steps.pop(); node = node.parentElement; }
      return !steps.length;
    });
  }
  /** Every element below this one. */
  all(test = () => true) { return this.children.flatMap((node) => [...(test(node) ? [node] : []), ...node.all(test)]); }
  querySelectorAll(selector) { return this.all((node) => node.matches(selector)); }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
  closest(selector) { return this.matches(selector) ? this : this.parentElement?.closest(selector) ?? null; }
  getClientRects() { return this.closest('[hidden]') ? [] : [{}]; }
  getBoundingClientRect() { return { top: 0, left: 0, width: 0, height: 0 }; }
  scrollTo() {}
}

/** Reads well-formed markup such as this project's own index.html. */
function parse(html, root) {
  let parent = root;
  for (const [, close, tag, fields, words] of html.replace(/<!--[\s\S]*?-->|<!doctype[^>]*>/gi, '').matchAll(/<(\/)?([a-z][\w-]*)((?:\s+[\w-]+(?:="[^"]*")?)*)\s*\/?>|([^<]+)/gi)) {
    if (words) { if (words.trim()) parent.append(words); continue; }
    if (close) { while (parent.tagName !== tag) parent = parent.parentElement; parent = parent.parentElement; continue; }
    const node = new Node(tag);
    for (const [, name, value = ''] of fields.matchAll(/([\w-]+)(?:="([^"]*)")?/g)) node.setAttribute(name, value);
    parent.append(node);
    if (!VOID.has(tag) && !/^(path|ellipse|circle)$/.test(tag)) parent = node;
  }
}

export function installFakeDom({ calm = false, html = '<html><body></body></html>', url = 'http://atlas.test/' } = {}) {
  const document = new Node('#document');
  parse(html, document);
  document.documentElement = document.querySelector('html');
  document.body = document.querySelector('body');
  document.createElement = (tag) => new Node(tag);
  document.createElementNS = (_, tag) => new Node(tag);
  document.getElementById = (id) => document.querySelector(`#${id}`);
  document.hidden = false;
  document.focused = null;
  Object.defineProperty(document, 'activeElement', { get: () => (document.focused?.isConnected ? document.focused : document.body) });
  document.body.dataset.calm = String(calm);

  const window = new Node('window');
  const location = new URL(url);
  const go = (_, __, next) => { if (next) location.href = new URL(String(next), location.href).href; };
  const queries = {};
  window.matchMedia = (query) => (queries[query] ??= Object.assign(new Node('query'), { matches: calm && query.includes('reduced-motion') }));
  Object.assign(window, { location, history: { state: null, pushState: go, replaceState: go }, innerHeight: 800 });
  const frames = [];
  Object.assign(globalThis, {
    document, window, location, history: window.history,
    Event: class { constructor(type) { this.type = type; } },
    ResizeObserver: class { observe() {} },
    requestAnimationFrame: (action) => frames.push(action),
    cancelAnimationFrame: () => { frames.length = 0; },
  });
  return { document, window, frames, queries, make: (tag) => { const node = new Node(tag); document.body.append(node); return node; } };
}
