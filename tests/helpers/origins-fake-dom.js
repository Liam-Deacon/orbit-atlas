// Just enough of a browser page to run the real encyclopedia in Node. It checks
// structure, routes and clicks. It does not lay anything out, so it says
// nothing about how a page looks.

import * as nodeModule from 'node:module';

const matchers = (selector) => selector.split(',').map((part) => {
  const text = part.trim();
  const tests = [];
  const rest = text.replace(/\[([\w-]+)(?:="([^"]*)")?\]|([.#]?)([\w-]+)/g, (_, attribute, value, mark, word) => {
    if (attribute) tests.push((node) => (value === undefined ? node.hasAttribute(attribute) : node.getAttribute(attribute) === value));
    else if (mark === '.') tests.push((node) => node.className.split(/\s+/).includes(word));
    else if (mark === '#') tests.push((node) => node.getAttribute('id') === word);
    else tests.push((node) => node.tagName === word.toUpperCase());
    return '';
  });
  if (rest) throw new Error(`fake-dom does not support the selector “${selector}”`);
  return (node) => tests.every((test) => test(node));
});

class FakeNode {
  constructor(document, tag) {
    this.ownerDocument = document;
    this.tagName = tag.toUpperCase();
    this.attributes = new Map();
    this.childNodes = [];
    this.parentNode = null;
    this.listeners = {};
    this.dataset = {};
    this.style = { setProperty() {} };
    this.scrollTop = 0;
    this.markup = '';
  }
  get children() { return this.childNodes.filter((child) => child instanceof FakeNode); }
  get isConnected() { return this === this.ownerDocument.body || Boolean(this.parentNode?.isConnected); }
  get className() { return this.getAttribute('class') ?? ''; }
  set className(value) { this.setAttribute('class', value); }
  get textContent() { return this.childNodes.map((child) => (child instanceof FakeNode ? child.textContent : child)).join(''); }
  set textContent(value) { this.replaceChildren(String(value)); }
  get innerHTML() { return this.markup; }
  set innerHTML(value) { this.replaceChildren(); this.markup = value; }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  hasAttribute(name) { return this.attributes.has(name); }
  removeAttribute(name) { this.attributes.delete(name); }
  append(...items) {
    for (const item of items) {
      if (!(item instanceof FakeNode)) { this.childNodes.push(String(item)); continue; }
      item.remove();
      item.parentNode = this;
      this.childNodes.push(item);
    }
  }
  remove() {
    if (!this.parentNode) return;
    this.parentNode.childNodes = this.parentNode.childNodes.filter((child) => child !== this);
    this.parentNode = null;
  }
  replaceChildren(...items) {
    for (const child of this.children) child.parentNode = null;
    this.childNodes = [];
    this.append(...items);
  }
  contains(node) { for (let at = node; at; at = at.parentNode) if (at === this) return true; return false; }
  addEventListener(type, listener) { (this.listeners[type] ??= []).push(listener); }
  fire(type) { for (const listener of this.listeners[type] ?? []) listener({ type, target: this, preventDefault() {}, stopPropagation() {} }); }
  click() { if (!this.hasAttribute('disabled')) this.fire('click'); }
  focus() { this.ownerDocument.activeElement = this; }
  getBoundingClientRect() { return { top: 0, left: 0, width: 0, height: 0 }; }
  matches(selector) { return matchers(selector).some((test) => test(this)); }
  closest(selector) { for (let at = this; at; at = at.parentNode) if (at.matches(selector)) return at; return null; }
  querySelectorAll(selector) { return this.children.flatMap((child) => [...(child.matches(selector) ? [child] : []), ...child.querySelectorAll(selector)]); }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
  // Only <dialog> uses these.
  get open() { return this.hasAttribute('open'); }
  showModal() { this.setAttribute('open', ''); }
  close() { this.removeAttribute('open'); this.fire('close'); }
}

for (const name of ['id', 'value', 'hidden', 'disabled']) {
  const flag = name === 'hidden' || name === 'disabled';
  Object.defineProperty(FakeNode.prototype, name, {
    get() {
      if (flag) return this.hasAttribute(name);
      if (name === 'value' && this.tagName === 'SELECT' && !this.hasAttribute('value')) return (this.querySelector('option[selected]') ?? this.querySelector('option'))?.value ?? '';
      return this.getAttribute(name) ?? '';
    },
    set(value) { if (flag && !value) this.removeAttribute(name); else this.setAttribute(name, flag ? '' : value); },
  });
}

/** Puts a page, an address bar and a frame clock on globalThis. */
export function installFakeDom() {
  const document = { hidden: false };
  document.createElement = (tag) => new FakeNode(document, tag);
  document.body = new FakeNode(document, 'body');
  document.activeElement = document.body;
  document.querySelector = (selector) => document.body.querySelector(selector);
  const location = { pathname: '/', search: '', hash: '' };
  const frames = [];
  Object.assign(globalThis, {
    document,
    location,
    window: { addEventListener() {} },
    history: { replaceState(_state, _title, url) { location.hash = url.includes('#') ? url.slice(url.indexOf('#')) : ''; } },
    requestAnimationFrame: (callback) => frames.push(callback),
    cancelAnimationFrame: (id) => { frames[id - 1] = null; },
  });
  return { document, location, frames };
}

/** Vite handles these two things in the real build. False means this Node is too old to stand in for it. */
export function stubBundler() {
  if (!nodeModule.registerHooks) return false;
  nodeModule.registerHooks({
    load(url, context, nextLoad) {
      if (url.endsWith('.css')) return { format: 'module', source: '', shortCircuit: true };
      const loaded = nextLoad(url, context);
      if (!url.includes('/src/') || !loaded.source) return loaded;
      return { ...loaded, source: String(loaded.source).replaceAll('import.meta.env.BASE_URL', '"./"') };
    },
  });
  return true;
}
