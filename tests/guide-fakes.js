// Stand-ins for the browser, so the guide tests need no page, voice or network.

class FakeNode {
  constructor(tag) {
    Object.assign(this, { tag, className: '', hidden: false, disabled: false, checked: false, value: '', attributes: {}, dataset: {}, listeners: {}, childNodes: [] });
  }

  append(...nodes) { this.childNodes.push(...nodes); }
  replaceChildren(...nodes) { this.childNodes = nodes; }
  setAttribute(name, value) { this.attributes[name] = String(value); if (name === 'value') this.value = String(value); }
  addEventListener(name, run) { (this.listeners[name] ??= []).push(run); }
  focus() { FakeNode.focused = this; }
  get textContent() { return this.childNodes.map((child) => (typeof child === 'string' ? child : child.textContent)).join(''); }
  set textContent(text) { this.childNodes = text ? [String(text)] : []; }

  fire(name, event = {}) { return this.listeners[name]?.map((run) => run({ preventDefault() {}, ...event })); }
  all(match) {
    return this.childNodes.filter((child) => child instanceof FakeNode)
      .flatMap((child) => [...((typeof match === 'string' ? child.tag === match : match(child)) ? [child] : []), ...child.all(match)]);
  }
}

export function useFakeDocument(t) {
  const before = globalThis.document;
  globalThis.document = { createElement: (tag) => new FakeNode(tag) };
  t.after(() => { globalThis.document = before; });
}

export const buttonNamed = (root, name) => root.all('button').find((button) => button.textContent === name);

const noHeaders = {};
export function reply(body, { status = 200, type = 'application/json; charset=utf-8', headers = noHeaders } = {}) {
  const all = { 'content-type': type, ...headers };
  return {
    status,
    ok: status >= 200 && status < 300,
    headers: { get: (name) => all[name.toLowerCase()] ?? null },
    text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
  };
}

/** `routes` maps a host to a reply, or to a function that returns one. Every call is recorded. */
export function fakeFetch(routes = {}) {
  const calls = [];
  const run = async (address, options) => {
    const url = new URL(address);
    calls.push({ url, options });
    const route = routes[url.hostname];
    if (route === undefined) throw new Error(`Unexpected request to ${url.hostname}`);
    return typeof route === 'function' ? route(url, options) : route;
  };
  return Object.assign(run, { calls });
}

export function fakeVoice(name, { local = true, lang = 'en-GB', isDefault = false } = {}) {
  return { name, lang, voiceURI: `uri:${name}`, localService: local, default: isDefault };
}

class Listeners {
  constructor() { this.listeners = {}; }
  addEventListener(name, run) { (this.listeners[name] ??= new Set()).add(run); }
  removeEventListener(name, run) { this.listeners[name]?.delete(run); }
  fire(name, event = {}) { for (const run of [...(this.listeners[name] ?? [])]) run(event); }
  count() { return Object.values(this.listeners).reduce((sum, set) => sum + set.size, 0); }
}

/** A window with a speech engine that only records what it was asked to say. */
export function fakeView(voices, { userAgent = 'Mac', tapping = true, tapped = tapping } = {}) {
  const view = new Listeners();
  const synth = Object.assign(new Listeners(), {
    voices,
    queue: [],
    cancels: 0,
    get speaking() { return this.queue.length > 0; },
    pending: false,
    getVoices() { return this.voices; },
    speak(utterance) { this.queue.push(utterance); },
    cancel() {
      this.cancels += 1;
      const dropped = this.queue;
      this.queue = [];
      for (const utterance of dropped) utterance.fire('error', { error: 'canceled' });
    },
    finishNext() { this.queue.shift().fire('end'); },
  });
  class SpeechSynthesisUtterance extends Listeners {
    constructor(text) { super(); this.text = text; }
  }
  return Object.assign(view, {
    speechSynthesis: synth,
    SpeechSynthesisUtterance,
    navigator: { userAgent, userActivation: { isActive: tapping, hasBeenActive: tapped } },
  });
}
