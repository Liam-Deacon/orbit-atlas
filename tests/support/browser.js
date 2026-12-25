// A small stand-in for a browser, so the tests can start the real app in Node with
// no extra packages. It covers what this app uses and nothing more. It does no
// layout and draws nothing: how things look still has to be checked by eye.

import * as nodeModule from 'node:module';

/** Loading .css imports needs module hooks, which arrived in Node 22.15. */
export const canLoadApp = typeof nodeModule.registerHooks === 'function';

if (canLoadApp) {
  nodeModule.registerHooks({
    load(url, context, nextLoad) {
      if (url.endsWith('.css')) return { format: 'module', source: '', shortCircuit: true };
      const result = nextLoad(url, context);
      if (!/\/src\/(ui|scene)\//.test(url)) return result;
      const source = String(result.source)
        .replaceAll('import.meta.env', '({ BASE_URL: "./" })')
        .replace('new THREE.WebGLRenderer(', 'new globalThis.TestRenderer(');
      return { ...result, source };
    },
  });
}

// ---- Events ----------------------------------------------------------------------

class TestEvent {
  constructor(type, init = {}) {
    Object.assign(this, { bubbles: false, defaultPrevented: false, stopped: false, timeStamp: 0 }, init, { type });
  }
  preventDefault() { this.defaultPrevented = true; }
  stopPropagation() { this.stopped = true; }
}

class Target {
  listeners = new Map();
  addEventListener(type, fn, options) {
    const list = this.listeners.get(type) ?? this.listeners.set(type, []).get(type);
    if (!list.some((item) => item.fn === fn)) list.push({ fn, once: Boolean(options?.once) });
    options?.signal?.addEventListener('abort', () => this.removeEventListener(type, fn));
  }
  removeEventListener(type, fn) {
    this.listeners.set(type, (this.listeners.get(type) ?? []).filter((item) => item.fn !== fn));
  }
  call(event) {
    event.currentTarget = this;
    this[`on${event.type}`]?.(event);
    for (const { fn, once } of [...(this.listeners.get(event.type) ?? [])]) {
      if (once) this.removeEventListener(event.type, fn);
      fn(event);
    }
  }
  dispatchEvent(event) {
    event.target = this;
    for (let node = this; node && !event.stopped; node = event.bubbles ? node.eventParent : null) node.call(event);
    return !event.defaultPrevented;
  }
}

// ---- Elements --------------------------------------------------------------------

const VOID = new Set(['area', 'br', 'hr', 'img', 'input', 'link', 'meta', 'source']);
const kebab = (key) => key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const FOCUSABLE = new Set(['button', 'a', 'input', 'select', 'summary']);

class Text {
  constructor(text) { this.text = String(text); }
  get textContent() { return this.text; }
  remove() { detach(this); }
}

function detach(node) {
  const parent = node.parentNode;
  if (parent) parent.childNodes.splice(parent.childNodes.indexOf(node), 1);
  node.parentNode = null;
}

/** One selector without spaces: tag, #id, .class, [attr], [attr="value"] and :not(). */
function fits(node, selector) {
  const parts = selector.match(/:not\([^)]*\)|\[[^\]]*\]|[#.]?[\w-]+|\*/g) ?? [];
  return parts.every((part) => {
    if (part === '*') return true;
    if (part.startsWith(':not(')) return !fits(node, part.slice(5, -1));
    if (part[0] === '#') return node.getAttribute('id') === part.slice(1);
    if (part[0] === '.') return node.classList.contains(part.slice(1));
    if (part[0] !== '[') return node.localName === part;
    const [, name, value] = /^\[([\w-]+)(?:=["']?([^"']*)["']?)?\]$/.exec(part);
    return node.hasAttribute(name) && (value === undefined || node.getAttribute(name) === value);
  });
}

class Element extends Target {
  constructor(tag, document) {
    super();
    this.localName = tag.toLowerCase();
    this.ownerDocument = document;
    this.attributes = new Map();
    this.childNodes = [];
    this.parentNode = null;
    this.scrollTop = 0;
    this.scrollLeft = 0;
    this.style = { setProperty(name, value) { this[name] = value; } };
    this.dataset = new Proxy({}, {
      get: (_, key) => this.getAttribute(`data-${kebab(String(key))}`) ?? undefined,
      set: (_, key, value) => { this.setAttribute(`data-${kebab(key)}`, value); return true; },
    });
    const names = () => (this.getAttribute('class') ?? '').split(/\s+/).filter(Boolean);
    const write = (list) => this.setAttribute('class', list.join(' '));
    this.classList = {
      contains: (name) => names().includes(name),
      add: (...add) => write([...new Set([...names(), ...add])]),
      remove: (...drop) => write(names().filter((name) => !drop.includes(name))),
      toggle: (name, force = !names().includes(name)) => { this.classList[force ? 'add' : 'remove'](name); return force; },
    };
  }

  get tagName() { return this.localName.toUpperCase(); }
  get eventParent() { return this.parentNode ?? (this === this.ownerDocument.documentElement ? this.ownerDocument : null); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  removeAttribute(name) { this.attributes.delete(name); }
  hasAttribute(name) { return this.attributes.has(name); }
  toggleAttribute(name, on = !this.hasAttribute(name)) { if (on) this.setAttribute(name, ''); else this.removeAttribute(name); return on; }

  get parentElement() { return this.parentNode; }
  get children() { return this.childNodes.filter((node) => node instanceof Element); }
  get childElementCount() { return this.children.length; }
  get firstElementChild() { return this.children[0] ?? null; }
  get lastElementChild() { return this.children.at(-1) ?? null; }
  get options() { return this.querySelectorAll('option'); }
  get isConnected() { return this.ownerDocument.documentElement.contains(this); }

  insert(at, nodes) {
    const list = nodes.map((node) => (typeof node === 'object' ? node : new Text(node)));
    for (const node of list) { detach(node); node.parentNode = this; }
    this.childNodes.splice(at, 0, ...list);
  }
  append(...nodes) { this.insert(this.childNodes.length, nodes); }
  prepend(...nodes) { this.insert(0, nodes); }
  before(...nodes) { this.parentNode.insert(this.parentNode.childNodes.indexOf(this), nodes); }
  after(...nodes) { this.parentNode.insert(this.parentNode.childNodes.indexOf(this) + 1, nodes); }
  replaceWith(...nodes) { this.after(...nodes); this.remove(); }
  remove() { detach(this); }
  replaceChildren(...nodes) {
    for (const node of [...this.childNodes]) detach(node);
    this.append(...nodes);
  }
  contains(node) {
    for (let at = node; at; at = at.parentNode) if (at === this) return true;
    return false;
  }

  get textContent() { return this.childNodes.map((node) => node.textContent).join(''); }
  set textContent(text) { this.replaceChildren(...(text === '' ? [] : [text])); }
  set innerHTML(html) { this.replaceChildren(); parse(html, this); }

  matches(selector) {
    return selector.split(',').some((option) => {
      const steps = option.trim().split(/\s+(?![^[]*\])/);
      if (!fits(this, steps.pop())) return false;
      let node = this.parentNode;
      while (steps.length) {
        while (node && !fits(node, steps.at(-1))) node = node.parentNode;
        if (!node) return false;
        steps.pop();
        node = node.parentNode;
      }
      return true;
    });
  }
  closest(selector) {
    for (let node = this; node; node = node.parentNode) if (node.matches(selector)) return node;
    return null;
  }
  querySelectorAll(selector) {
    return this.children.flatMap((child) => [...(child.matches(selector) ? [child] : []), ...child.querySelectorAll(selector)]);
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }

  get visible() { return this.isConnected && !this.closest('[hidden]') && !this.closest('dialog:not([open])'); }
  focus() {
    const document = this.ownerDocument;
    const old = document.activeElement;
    if (!this.visible || old === this || this.disabled) return;
    document.focused = this;
    old.dispatchEvent(new TestEvent('focusout', { bubbles: true, relatedTarget: this }));
    this.dispatchEvent(new TestEvent('focusin', { bubbles: true, relatedTarget: old }));
  }
  blur() { if (this.ownerDocument.focused === this) this.ownerDocument.focused = null; }
  /** A visitor's click: like a browser, it moves focus to the button first. */
  click() {
    if (this.disabled) return;
    if (FOCUSABLE.has(this.localName)) this.focus();
    this.dispatchEvent(new TestEvent('click', { bubbles: true }));
  }
  /** Short, so a failed assertion never prints or compares a whole page. */
  [Symbol.for('nodejs.util.inspect.custom')]() { return `<${this.localName} id="${this.id}" class="${this.className}">`; }

  getBoundingClientRect() {
    const [left, top, width, height] = this.box ?? [0, 0, 0, 0];
    return { left, top, width, height, right: left + width, bottom: top + height };
  }
  getClientRects() { return this.visible ? [this.getBoundingClientRect()] : []; }
  get offsetWidth() { return this.box?.[2] ?? 0; }
  get offsetHeight() { return this.box?.[3] ?? 0; }
  get clientWidth() { return this.offsetWidth; }
  get clientHeight() { return this.offsetHeight; }
  get offsetLeft() { return 0; }
  scrollTo() {}
  scrollIntoView() {}
  setPointerCapture() {}
  releasePointerCapture() {}
  getRootNode() { return this.ownerDocument; }

  getContext(kind) {
    if (kind !== '2d') return null;
    const gradient = { addColorStop() {} };
    return new Proxy({}, { get: (_, key) => (/Gradient$/.test(String(key)) ? () => gradient : () => {}), set: () => true });
  }

  showModal() {
    this.open = true;
    [...this.querySelectorAll('*')].find((node) => FOCUSABLE.has(node.localName))?.focus();
  }
  close() {
    if (!this.open) return;
    this.open = false;
    queueMicrotask(() => this.dispatchEvent(new TestEvent('close')));
  }

  get value() {
    if (this.localName === 'select') return this.current ?? (this.options.find((option) => option.hasAttribute('selected')) ?? this.options[0])?.value ?? '';
    return this.current ?? this.getAttribute('value') ?? (this.localName === 'option' ? this.textContent : '');
  }
  set value(value) { this.current = String(value); }
  get checked() { return this.isChecked ?? this.hasAttribute('checked'); }
  set checked(on) { this.isChecked = on; }
}

for (const name of ['hidden', 'disabled', 'open']) {
  Object.defineProperty(Element.prototype, name, {
    get() { return this.hasAttribute(name); },
    set(on) { if (on) this.setAttribute(name, ''); else this.removeAttribute(name); },
  });
}
for (const [name, attribute] of [['className', 'class'], ['id', 'id'], ['type', 'type'], ['tabIndex', 'tabindex'], ['src', 'src'], ['alt', 'alt']]) {
  Object.defineProperty(Element.prototype, name, {
    get() { return this.getAttribute(attribute) ?? ''; },
    set(value) { this.setAttribute(attribute, value); },
  });
}

const decode = (text) => text.replace(/&(amp|lt|gt|quot);/g, (_, name) => ({ amp: '&', lt: '<', gt: '>', quot: '"' })[name]);

/** Enough of an HTML reader for index.html and the app's own SVG. */
function parse(html, root) {
  let at = root;
  for (const [, comment, close, open, attributes, selfClosing, text] of html.matchAll(/(<!--[\s\S]*?-->|<!doctype[^>]*>)|<\/([\w-]+)>|<([\w-]+)((?:\s+[\w:@.-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>|([^<]+)/gi)) {
    if (comment) continue;
    if (close) {
      if (at.localName !== close.toLowerCase()) throw new Error(`Unexpected </${close}> inside <${at.localName}>`);
      at = at.parentNode;
    } else if (open) {
      const node = new Element(open, root.ownerDocument);
      for (const [, name, double, single] of attributes.matchAll(/([\w:@.-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g)) node.setAttribute(name, decode(double ?? single ?? ''));
      at.append(node);
      if (!selfClosing && !VOID.has(node.localName)) at = node;
    } else if (text.trim()) at.append(new Text(decode(text)));
  }
  if (at !== root) throw new Error(`<${at.localName}> was never closed`);
}

// ---- The window --------------------------------------------------------------------

/** Stands in for WebGLRenderer. Rendering only updates the matrices, as three.js does first. */
class TestRenderer {
  constructor() {
    this.capabilities = { maxTextureSize: 2048, getMaxAnisotropy: () => 1 };
    TestRenderer.current = this;
  }
  setAnimationLoop(loop) { this.loop = loop; }
  render(scene, camera) {
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
  }
  getRenderTarget() { return null; }
  setRenderTarget() {}
  setClearColor() {}
  setPixelRatio() {}
  setSize() {}
  dispose() {}
}

/** Like a browser, it reads its queue in order. The atlas queues one utterance for each sentence. */
class TestSpeech extends Target {
  queue = [];
  spoken = []; // Everything ever queued, as text.
  constructor(voices) {
    super();
    this.voices = voices;
  }
  /** The utterance being read, or null for silence. */
  get now() { return this.queue[0] ?? null; }
  get speaking() { return this.queue.length > 0; }
  get pending() { return this.queue.length > 1; }
  /** Everything still to be read, as one text. */
  get words() { return this.queue.map(({ text }) => text).join(' '); }
  getVoices() { return this.voices; }
  speak(utterance) {
    this.queue.push(utterance);
    this.spoken.push(utterance.text);
  }
  cancel() {
    for (const utterance of this.queue.splice(0)) utterance.dispatchEvent(new TestEvent('error', { error: 'canceled' }));
  }
  /** Reads to the end of the queue. */
  finish() {
    while (this.queue.length) this.queue.shift().dispatchEvent(new TestEvent('end'));
  }
}

/** voices: pass [] for a device with none. */
export function installBrowser({ html = '<html><head></head><body></body></html>', url = 'http://localhost/', width = 1200, height = 800, media = [], voices = [{ lang: 'en-GB', localService: true, default: true }] } = {}) {
  const document = Object.assign(new Target(), {
    focused: null,
    hidden: false,
    title: '',
    createElement: (tag) => new Element(tag, document),
    createElementNS: (_, tag) => new Element(tag, document),
    getElementById: (id) => document.documentElement.querySelector(`#${id}`),
    querySelector: (selector) => document.documentElement.querySelector(selector),
    querySelectorAll: (selector) => document.documentElement.querySelectorAll(selector),
    getRootNode: () => document,
  });
  document.eventParent = globalThis;
  const page = new Element('root', document);
  document.documentElement = page;
  parse(html, page);
  document.documentElement = page.firstElementChild;
  detach(document.documentElement);
  document.body = document.querySelector('body');
  Object.defineProperty(document, 'activeElement', { get: () => (document.focused?.isConnected ? document.focused : document.body) });

  const go = (next) => {
    const to = new URL(next, globalThis.location?.href ?? url);
    globalThis.location = { href: to.href, search: to.search, hash: to.hash, pathname: to.pathname, replace() {}, reload() {} };
  };
  const windowTarget = new Target();
  const speech = new TestSpeech(voices);
  Object.assign(globalThis, {
    window: globalThis,
    document,
    history: { state: null, pushState: (_, __, next) => go(next), replaceState: (_, __, next) => go(next) },
    addEventListener: windowTarget.addEventListener.bind(windowTarget),
    removeEventListener: windowTarget.removeEventListener.bind(windowTarget),
    call: windowTarget.call.bind(windowTarget),
    dispatchEvent: windowTarget.dispatchEvent.bind(windowTarget),
    innerWidth: width,
    innerHeight: height,
    devicePixelRatio: 1,
    matchMedia: (query) => ({ matches: media.includes(query), addEventListener() {} }),
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
    ResizeObserver: class { observe() {} disconnect() {} },
    Event: TestEvent,
    speechSynthesis: speech,
    SpeechSynthesisUtterance: class extends Target { constructor(text) { super(); this.text = text; } },
    TestRenderer,
  });
  go(url);
  const fire = (node, type, init = {}) => {
    const event = new TestEvent(type, { bubbles: true, ...init });
    node.dispatchEvent(event);
    return event;
  };
  return { document, speech, fire, renderer: () => TestRenderer.current };
}
