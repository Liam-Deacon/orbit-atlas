// A small stand-in for a browser page, so Node can run the real controller.
// It has no layout and no WebGL: it checks wiring, not looks.

import { registerHooks } from 'node:module';

const VOID = new Set(['meta', 'link', 'input', 'img', 'br']);
const camel = (name) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());

class TextNode {
  constructor(text) { this.textContent = String(text); }
}

export class PageNode extends EventTarget {
  constructor(tag = 'div') {
    super();
    const style = { setProperty(key, value) { style[key] = value; } };
    Object.assign(this, { tag, parentElement: null, childNodes: [], attributes: {}, dataset: {}, style, scrollTop: 0, scrollLeft: 0, offsetHeight: 0, offsetWidth: 0, offsetLeft: 0, clientWidth: 0, open: false });
  }

  // ---- Attributes ------------------------------------------------------------
  setAttribute(key, value) {
    if (key.startsWith('data-')) this.dataset[camel(key.slice(5))] = String(value);
    else this.attributes[key] = String(value);
  }
  getAttribute(key) { return this.attributes[key] ?? null; }
  removeAttribute(key) { delete this.attributes[key]; if (key.startsWith('data-')) delete this.dataset[camel(key.slice(5))]; }
  hasAttribute(key) { return key in this.attributes; }
  toggleAttribute(key, on = !this.hasAttribute(key)) { if (on) this.setAttribute(key, ''); else this.removeAttribute(key); return on; }
  get id() { return this.attributes.id ?? ''; }
  get className() { return this.attributes.class ?? ''; }
  set className(value) { this.attributes.class = value; }
  get classList() {
    const names = new Set(this.className.split(/\s+/).filter(Boolean));
    const save = () => { this.className = [...names].join(' '); };
    return {
      contains: (name) => names.has(name),
      add: (name) => { names.add(name); save(); },
      remove: (name) => { names.delete(name); save(); },
      toggle: (name, on = !names.has(name)) => { if (on) names.add(name); else names.delete(name); save(); },
    };
  }
  get hidden() { return 'hidden' in this.attributes; }
  set hidden(value) { if (value) this.attributes.hidden = ''; else delete this.attributes.hidden; }
  get disabled() { return 'disabled' in this.attributes; }
  set disabled(value) { if (value) this.attributes.disabled = ''; else delete this.attributes.disabled; }
  get checked() { return this.picked ?? 'checked' in this.attributes; }
  set checked(value) { this.picked = value; }
  get value() { return this.typed ?? this.attributes.value ?? ''; }
  set value(value) { this.typed = String(value); }
  get options() { return this.all((node) => node.tag === 'option'); }

  // ---- Tree --------------------------------------------------------------------
  get children() { return this.childNodes.filter((node) => node instanceof PageNode); }
  get childElementCount() { return this.children.length; }
  get lastElementChild() { return this.children.at(-1) ?? null; }
  get isConnected() { return this === globalThis.document || Boolean(this.parentElement?.isConnected); }
  adopt(items) {
    return items.map((item) => {
      const node = typeof item === 'object' ? item : new TextNode(item);
      if (node.parentElement) node.parentElement.childNodes = node.parentElement.childNodes.filter((other) => other !== node);
      node.parentElement = this;
      return node;
    });
  }
  append(...items) { this.childNodes.push(...this.adopt(items)); }
  prepend(...items) { const added = this.adopt(items); this.childNodes.unshift(...added); }
  replaceChildren(...items) {
    for (const node of this.childNodes) node.parentElement = null;
    this.childNodes = [];
    this.append(...items);
  }
  after(...items) {
    const { parentElement: parent } = this;
    const added = parent.adopt(items);
    parent.childNodes.splice(parent.childNodes.indexOf(this) + 1, 0, ...added);
  }
  contains(node) { return node === this || Boolean(node?.parentElement && this.contains(node.parentElement)); }
  get textContent() { return this.childNodes.map((node) => node.textContent).join(''); }
  set textContent(value) { this.replaceChildren(value); }
  get innerHTML() { return this.markup ?? ''; }
  set innerHTML(value) { this.markup = value; this.replaceChildren(); parseInto(this, value); }

  // ---- Finding -------------------------------------------------------------------
  all(match, found = []) {
    for (const node of this.children) {
      if (match(node)) found.push(node);
      node.all(match, found);
    }
    return found;
  }
  /** Single-element selectors only: tag, #id, .class, [attribute], :not(...) and commas. */
  matches(selector) {
    return selector.split(',').some((part) => {
      const parts = part.trim().match(/:not\([^)]*\)|\[[^\]]*\]|[#.]?[\w-]+/g) ?? [];
      return parts.every((piece) => {
        if (piece.startsWith(':not(')) return !this.matches(piece.slice(5, -1));
        if (piece.startsWith('#')) return this.id === piece.slice(1);
        if (piece.startsWith('.')) return this.classList.contains(piece.slice(1));
        if (!piece.startsWith('[')) return this.tag === piece;
        const [, name, value] = /^\[([\w-]+)(?:="([^"]*)")?\]$/.exec(piece);
        const own = name === 'open' ? (this.open ? '' : undefined) : name.startsWith('data-') ? this.dataset[camel(name.slice(5))] : this.attributes[name];
        return value === undefined ? own !== undefined : own === value;
      });
    });
  }
  closest(selector) { return this.matches(selector) ? this : this.parentElement?.closest?.(selector) ?? null; }
  querySelectorAll(selector) { return this.all((node) => node.matches(selector)); }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
  getElementById(id) { return this.all((node) => node.id === id)[0] ?? null; }

  // ---- Behavior ------------------------------------------------------------------
  focus() { globalThis.document.activeElement = this; }
  blur() {}
  scrollTo() {}
  scrollIntoView() {}
  getClientRects() { return [{}]; }
  getBoundingClientRect() { return { left: 0, top: 0, width: 0, height: 0 }; }
  showModal() { this.open = true; }
  close() { this.open = false; this.dispatchEvent(new Event('close')); }
  /** Sends an event here and then to every parent, as a browser would. */
  fire(type, props = {}) {
    const event = Object.assign(new Event(type, { cancelable: true }), props);
    Object.defineProperty(event, 'target', { value: this });
    for (let node = this; node; node = node.parentElement) node.dispatchEvent(event);
    return event;
  }
  click() { this.fire('click'); }
}

function parseInto(root, html) {
  const token = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([\w-]+)\s*>|<([\w-]+)((?:\s+[\w:-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>|([^<]+)/gi;
  let at = root;
  for (const [, closing, opening, attributes, selfClosed, text] of html.matchAll(token)) {
    if (closing) at = at.parentElement ?? at;
    else if (opening) {
      const node = new PageNode(opening);
      for (const [, key, double, single] of attributes.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g)) node.setAttribute(key, double ?? single ?? '');
      at.append(node);
      if (!selfClosed && !VOID.has(opening)) at = node;
    } else if (text?.trim()) at.append(text);
  }
}

/** Puts a page and the few browser features the atlas uses on the global object. */
export function installPage(html, { url = 'http://atlas.test/', calm = false } = {}) {
  registerHooks({
    load(address, context, next) {
      return address.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(address, context);
    },
  });
  const define = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });

  const document = new PageNode('#document');
  define('document', document);
  parseInto(document, html);
  Object.assign(document, {
    hidden: false, title: '', body: document.querySelector('body'), documentElement: document.querySelector('html'),
    createElement: (tag) => new PageNode(tag),
    createElementNS: (_, tag) => new PageNode(tag),
  });
  document.activeElement = document.body;

  const events = new EventTarget();
  define('window', globalThis);
  define('addEventListener', events.addEventListener.bind(events));
  define('matchMedia', (query) => Object.assign(new EventTarget(), { matches: query.includes('reduced-motion') && calm }));
  define('ResizeObserver', class { observe() {} disconnect() {} });

  let address = new URL(url);
  const entries = [url];
  define('location', {
    get href() { return address.href; }, get hash() { return address.hash; }, get search() { return address.search; }, get pathname() { return address.pathname; },
  });
  const go = (next) => { address = new URL(next, address); return address.href; };
  define('history', {
    state: null,
    pushState(_, __, next) { entries.push(go(next)); },
    replaceState(_, __, next) { entries[entries.length - 1] = go(next); },
  });

  let frame = null;
  let clock = 1000;
  define('requestAnimationFrame', (action) => { frame = action; return 1; });
  define('cancelAnimationFrame', () => { frame = null; });
  performance.now = () => clock;

  return {
    document, entries,
    /** Draws frames for this many seconds. */
    wait(seconds) {
      for (let i = 0; i < seconds * 30; i += 1) {
        clock += 1000 / 30;
        const draw = frame;
        frame = null;
        draw?.(clock);
      }
    },
    back() {
      entries.pop();
      go(entries.at(-1));
      events.dispatchEvent(new Event('popstate'));
    },
  };
}
