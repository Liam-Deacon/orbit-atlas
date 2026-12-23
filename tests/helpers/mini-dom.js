// A small stand-in for the page, so tests can press buttons without a browser.
// It has no layout or CSS and only skims innerHTML. It is not a browser test.

const KEBAB = /[A-Z]/g;

class Node {
  constructor(tag, namespace = '') {
    this.tagName = namespace ? tag : tag.toUpperCase();
    this.childNodes = [];
    this.parentElement = null;
    this.attributes = new Map();
    this.listeners = new Map();
    this.scrollTop = 0;
    this.scrolled = 0;
    const styles = {};
    this.style = Object.assign(styles, { setProperty: (name, value) => { styles[name] = value; }, removeProperty: (name) => { delete styles[name]; } });
    this.dataset = new Proxy({}, {
      get: (_, key) => this.getAttribute(`data-${String(key).replace(KEBAB, (c) => `-${c.toLowerCase()}`)}`) ?? undefined,
      set: (_, key, value) => { this.setAttribute(`data-${String(key).replace(KEBAB, (c) => `-${c.toLowerCase()}`)}`, value); return true; },
    });
    this.classList = {
      add: (...names) => { this.className = [...new Set([...this.classes, ...names])].join(' '); },
      remove: (...names) => { this.className = this.classes.filter((name) => !names.includes(name)).join(' '); },
      contains: (name) => this.classes.includes(name),
      toggle: (name, on = !this.classes.includes(name)) => (on ? this.classList.add(name) : this.classList.remove(name)),
    };
  }

  // ---- Attributes
  get classes() { return this.className.split(/\s+/).filter(Boolean); }
  get className() { return this.getAttribute('class') ?? ''; }
  set className(value) { this.setAttribute('class', value); }
  get id() { return this.getAttribute('id') ?? ''; }
  set id(value) { this.setAttribute('id', value); }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  hasAttribute(name) { return this.attributes.has(name); }
  removeAttribute(name) { this.attributes.delete(name); }
  toggleAttribute(name, on = !this.hasAttribute(name)) { if (on) this.setAttribute(name, ''); else this.removeAttribute(name); return on; }

  get value() {
    if (this.typed !== undefined) return this.typed;
    if (this.tagName === 'SELECT') {
      const options = this.querySelectorAll('option');
      return (options.find((option) => option.hasAttribute('selected')) ?? options[0])?.getAttribute('value') ?? '';
    }
    return this.getAttribute('value') ?? '';
  }
  set value(value) { this.typed = String(value); }
  get options() { return this.querySelectorAll('option'); }

  // ---- Tree
  get children() { return this.childNodes.filter((node) => node instanceof Node); }
  get childElementCount() { return this.children.length; }
  get firstChild() { return this.childNodes[0] ?? null; }
  get isConnected() { return this === document.body || Boolean(this.parentElement?.isConnected); }
  append(...items) {
    for (const item of items) {
      if (item instanceof Node) { item.remove(); item.parentElement = this; this.childNodes.push(item); } else this.childNodes.push(String(item));
    }
  }
  prepend(...items) { for (const item of [...items].reverse()) { if (item instanceof Node) { item.remove(); item.parentElement = this; this.childNodes.unshift(item); } else this.childNodes.unshift(String(item)); } }
  after(...items) {
    const siblings = this.parentElement.childNodes;
    const rest = siblings.splice(siblings.indexOf(this) + 1);
    this.parentElement.append(...items, ...rest);
  }
  appendChild(item) { this.append(item); return item; }
  replaceChildren(...items) {
    for (const child of this.children) child.parentElement = null;
    this.childNodes = [];
    this.append(...items);
  }
  replaceWith(item) {
    const parent = this.parentElement;
    item.remove();
    parent.childNodes[parent.childNodes.indexOf(this)] = item;
    item.parentElement = parent;
    this.parentElement = null;
  }
  remove() {
    if (!this.parentElement) return;
    this.parentElement.childNodes = this.parentElement.childNodes.filter((node) => node !== this);
    this.parentElement = null;
  }
  contains(node) { for (let at = node; at; at = at.parentElement) if (at === this) return true; return false; }
  get textContent() { return this.childNodes.map((node) => (node instanceof Node ? node.textContent : node)).join(''); }
  set textContent(value) { this.replaceChildren(...(value === '' ? [] : [value])); }
  get innerHTML() { return this.markup ?? ''; }
  /** Keeps the markup, plus the tags in it that page code might look for. Text inside is ignored. */
  set innerHTML(value) {
    this.childNodes = [];
    this.markup = String(value);
    const parents = [this];
    for (const [, end, tag, rest, empty] of this.markup.matchAll(/<(\/?)([a-z][\w-]*)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*(\/?)>/gi)) {
      if (end) {
        if (parents.length > 1) parents.pop();
        continue;
      }
      let node = null;
      if (/\s(?:class|id|data-[\w-]+)=/.test(rest)) {
        node = new Node(tag);
        for (const [, name, content = ''] of rest.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) node.setAttribute(name, content);
        parents.at(-1).append(node);
      }
      if (!empty) parents.push(node ?? parents.at(-1));
    }
  }

  // ---- Finding: tag, .class, #id, [attr], [attr="x"], joined, with commas
  matches(selector) {
    return selector.split(',').map((part) => part.trim()).some((part) => {
      const pieces = part.match(/[.#]?[\w-]+|\[[^\]]+\]/g);
      if (/[\s>+~:]/.test(part.replace(/\[[^\]]+\]/g, ''))) throw new Error(`mini-dom cannot match ${part}`);
      return pieces.every((piece) => {
        if (piece[0] === '.') return this.classes.includes(piece.slice(1));
        if (piece[0] === '#') return this.id === piece.slice(1);
        if (piece[0] === '[') {
          const [, name, value] = /^\[([\w-]+)(?:="?([^"\]]*)"?)?\]$/.exec(piece);
          return value === undefined ? this.hasAttribute(name) : this.getAttribute(name) === value;
        }
        return this.tagName.toLowerCase() === piece.toLowerCase();
      });
    });
  }
  querySelectorAll(selector) { return this.children.flatMap((child) => [...(child.matches(selector) ? [child] : []), ...child.querySelectorAll(selector)]); }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
  closest(selector) { for (let at = this; at; at = at.parentElement) if (at.matches(selector)) return at; return null; }

  // ---- Events
  addEventListener(type, listener, { once = false } = {}) { this.listeners.set(type, [...(this.listeners.get(type) ?? []), { listener, once }]); }
  removeEventListener(type, listener) { this.listeners.set(type, (this.listeners.get(type) ?? []).filter((item) => item.listener !== listener)); }
  dispatchEvent(event) {
    Object.defineProperty(event, 'target', { value: this, configurable: true });
    for (let at = this; at; at = event.bubbles ? at.parentElement : null) {
      for (const item of [...(at.listeners.get(event.type) ?? [])]) {
        if (item.once) at.removeEventListener(event.type, item.listener);
        item.listener.call(at, event);
      }
    }
    return !event.defaultPrevented;
  }
  /** Returns the event, so a test can see whether the page kept a link from being followed. */
  click(extra = {}) {
    const event = { type: 'click', bubbles: true, button: 0, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, stopPropagation() { this.bubbles = false; }, ...extra };
    if (!this.hasAttribute('disabled')) this.dispatchEvent(event);
    if (this.tagName === 'BUTTON' && this.getAttribute('type') === 'submit') this.closest('form')?.dispatchEvent({ type: 'submit', bubbles: true, preventDefault() { this.defaultPrevented = true; } });
    return event;
  }
  focus() {
    const before = document.activeElement;
    if (before === this) return;
    document.activeElement = this;
    before?.dispatchEvent({ type: 'blur' });
  }
  blur() { if (document.activeElement === this) document.activeElement = document.body; }
  scrollIntoView() { this.scrolled += 1; }
  scrollTo() {}
  getBoundingClientRect() { return { top: 0, left: 0, width: 0, height: 0 }; }
  getClientRects() { return [this.getBoundingClientRect()]; }
  getContext() { return null; }

  // ---- Dialogs
  showModal() { this.back = document.activeElement; this.setAttribute('open', ''); }
  close() {
    this.removeAttribute('open');
    this.back?.focus();
    queueMicrotask(() => this.dispatchEvent({ type: 'close' }));
  }
}
for (const name of ['hidden', 'open', 'disabled']) {
  Object.defineProperty(Node.prototype, name, { get() { return this.hasAttribute(name); }, set(on) { this.toggleAttribute(name, Boolean(on)); } });
}

/** Puts a fresh page in place of the browser's globals. */
export function installPage({ touch = false } = {}) {
  const listeners = new Node('window');
  const page = {
    body: null, activeElement: null, hidden: false, documentElement: new Node('html'),
    createElement: (tag) => new Node(tag),
    createElementNS: (namespace, tag) => new Node(tag, namespace),
    addEventListener() {}, removeEventListener() {},
    querySelector: (selector) => page.body.querySelector(selector),
    querySelectorAll: (selector) => page.body.querySelectorAll(selector),
    getElementById: (id) => page.body.querySelector(`#${id}`),
  };
  page.body = page.activeElement = new Node('body');
  const place = { hash: '', pathname: '/', search: '', get href() { return `http://localhost${place.pathname}${place.search}${place.hash}`; } };
  const move = (_, __, url) => {
    const { hash, pathname, search } = new URL(String(url), place.href);
    Object.assign(place, { hash, pathname, search });
  };
  const history = { state: null, replaceState: move, pushState: move };
  const globals = {
    document: page,
    window: {
      innerHeight: 800, visualViewport: null, location: place, history, matchMedia: (query) => globals.matchMedia(query),
      addEventListener: (...all) => listeners.addEventListener(...all), removeEventListener: (...all) => listeners.removeEventListener(...all),
    },
    matchMedia: (query) => ({ matches: touch && query.includes('coarse'), addEventListener() {}, removeEventListener() {} }),
    location: place,
    history,
    ResizeObserver: class { observe() {} disconnect() {} },
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
  };
  for (const [name, value] of Object.entries(globals)) Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  return page;
}

export const text = (node) => (node?.textContent ?? '').replace(/\s+/g, ' ').trim();
export const button = (root, label) => root.querySelectorAll('button').find((node) => text(node) === label || node.getAttribute('aria-label') === label);
export const link = (root, label) => root.querySelectorAll('a').find((node) => text(node).startsWith(label));
export const settle = () => new Promise((resolve) => { setTimeout(resolve, 0); });
