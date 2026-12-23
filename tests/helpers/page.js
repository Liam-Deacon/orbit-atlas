// Just enough of a page to run the real UI modules in Node. It checks behaviour
// (focus, state, what gets rendered). It does no layout, styling or painting.
import * as nodeModule from 'node:module';

// The UI modules import their stylesheets, which only Vite understands.
if (nodeModule.registerHooks) {
  nodeModule.registerHooks({ load: (url, context, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, context)) });
} else {
  nodeModule.register(`data:text/javascript,${encodeURIComponent('export const load = (url, context, next) => url.endsWith(".css") ? { format: "module", source: "", shortCircuit: true } : next(url, context);')}`);
}

const kebab = (key) => `data-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

function matchesOne(node, selector) {
  const parts = selector.trim().match(/^[a-z][a-z0-9]*|#[\w-]+|\.[\w-]+|\[[^\]]+\]/gi);
  if (!parts || parts.join('') !== selector.trim()) throw new Error(`The test page does not support the selector ${selector}`);
  return parts.every((part) => {
    if (part[0] === '#') return node.getAttribute('id') === part.slice(1);
    if (part[0] === '.') return node.className.split(/\s+/).includes(part.slice(1));
    if (part[0] === '[') {
      const [, name, , value] = /^\[([\w-]+)(=["']?([^"'\]]*)["']?)?\]$/.exec(part);
      return value === undefined ? node.hasAttribute(name) : node.getAttribute(name) === value;
    }
    return node.localName === part.toLowerCase();
  });
}

class Node extends EventTarget {
  constructor(tag, document) {
    super();
    this.localName = tag.toLowerCase();
    this.ownerDocument = document;
    this.childNodes = [];
    this.parentElement = null;
    this.attributes = new Map();
    this.innerHTML = '';
    this.scrollTop = 0;
    this.styles = new Map();
    this.style = { setProperty: (key, value) => this.styles.set(key, value) };
    this.dataset = new Proxy({}, {
      get: (_, key) => this.getAttribute(kebab(key)) ?? undefined,
      set: (_, key, value) => { this.setAttribute(kebab(key), value); return true; },
    });
  }

  getAttribute(name) { return this.attributes.get(name) ?? null; }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  hasAttribute(name) { return this.attributes.has(name); }
  removeAttribute(name) { this.attributes.delete(name); }
  get id() { return this.getAttribute('id') ?? ''; }
  get className() { return this.getAttribute('class') ?? ''; }
  set className(value) { this.setAttribute('class', value); }
  get value() { return this.typed ?? this.getAttribute('value') ?? ''; }
  set value(value) { this.typed = value; }
  get hidden() { return this.hasAttribute('hidden'); }
  set hidden(value) { if (value) this.setAttribute('hidden', ''); else this.removeAttribute('hidden'); }
  get disabled() { return this.hasAttribute('disabled'); }
  get open() { return this.hasAttribute('open'); }
  get isConnected() { return this === this.ownerDocument.body || Boolean(this.parentElement?.isConnected); }

  get children() { return this.childNodes.filter((child) => child instanceof Node); }
  get childElementCount() { return this.children.length; }
  get textContent() { return this.childNodes.map((child) => (child instanceof Node ? child.textContent : child)).join(''); }
  set textContent(text) { this.replaceChildren(text); }
  adopt(items) {
    return items.map((item) => {
      if (!(item instanceof Node)) return String(item);
      item.remove();
      item.parentElement = this;
      return item;
    });
  }
  append(...items) { this.childNodes.push(...this.adopt(items)); }
  prepend(...items) { this.childNodes.unshift(...this.adopt(items)); }
  replaceChildren(...items) {
    this.children.forEach((child) => { child.parentElement = null; });
    this.childNodes = [];
    this.append(...items);
  }
  remove() {
    if (this.parentElement) this.parentElement.childNodes = this.parentElement.childNodes.filter((child) => child !== this);
    this.parentElement = null;
  }

  contains(node) { return node === this || Boolean(node?.parentElement && this.contains(node.parentElement)); }
  matches(selector) { return selector.split(',').some((one) => matchesOne(this, one)); }
  closest(selector) { return this.matches(selector) ? this : this.parentElement?.closest(selector) ?? null; }
  querySelectorAll(selector) { return this.children.flatMap((child) => [...(child.matches(selector) ? [child] : []), ...child.querySelectorAll(selector)]); }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }

  focus() {
    const can = ['button', 'input', 'select', 'a'].includes(this.localName) || this.hasAttribute('tabindex');
    if (can && !this.disabled && this.isConnected) this.ownerDocument.activeElement = this;
  }
  blur() { if (this.ownerDocument.activeElement === this) this.ownerDocument.activeElement = this.ownerDocument.body; }
  click() { this.dispatchEvent(new Event('click', { bubbles: true })); }
  scrollIntoView() {}

  // The order follows the HTML standard: focus goes back first, then "close" fires.
  showModal() {
    this.openedFrom = this.ownerDocument.activeElement;
    this.setAttribute('open', '');
    (this.querySelector('[autofocus]') ?? this.querySelector('button') ?? this).focus();
  }
  close() {
    if (!this.open) return;
    this.removeAttribute('open');
    if (this.contains(this.ownerDocument.activeElement)) this.openedFrom?.focus();
    this.dispatchEvent(new Event('close'));
  }
}

/** Installs a fresh page. `mouse` answers the "is there a mouse and keyboard?" query. */
export function installPage({ mouse = true } = {}) {
  const document = new EventTarget();
  document.createElement = (tag) => new Node(tag, document);
  document.createElementNS = (_, tag) => new Node(tag, document);
  document.body = new Node('body', document);
  document.activeElement = document.body;
  document.getElementById = (id) => document.body.querySelector(`#${id}`);
  document.querySelector = (selector) => document.body.querySelector(selector);
  const window = new EventTarget();
  Object.assign(window, { innerHeight: 800, matchMedia: (query) => ({ matches: mouse && query.includes('pointer: fine') }) });
  window.visualViewport = Object.assign(new EventTarget(), { scale: 1, height: 800, offsetTop: 0 });
  Object.assign(globalThis, {
    document, window, matchMedia: window.matchMedia,
    location: { hash: '', pathname: '/', search: '' },
    history: { replaceState: (_, __, url) => { globalThis.location.hash = url.includes('#') ? url.slice(url.indexOf('#')) : ''; } },
  });
  return { document, window };
}

export function press(node, key) {
  const event = Object.assign(new Event('keydown', { cancelable: true }), { key, isComposing: false });
  node.dispatchEvent(event);
  // Events do not bubble by themselves here, so pass the key on to the list around the button.
  if (!event.defaultPrevented) node.parentElement?.closest('#places-results')?.dispatchEvent(Object.assign(new Event('keydown', { cancelable: true }), { key }));
}
