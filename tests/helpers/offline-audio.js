// A small Web Audio stand-in for Node. It renders the graph the app really builds,
// so tests can measure samples. It covers only the nodes and calls the music uses,
// and it follows the published formulas; it is not a browser's audio engine.

const BLOCK = 128;

class Param {
  constructor(context, value) {
    this.context = context;
    this.base = value;
    this.events = [];
  }

  get value() { return this.at(this.context.currentTime); }
  set value(value) { this.base = value; }

  add(type, value, time, span) {
    if (![value, time].every(Number.isFinite) || time < 0) throw new TypeError(`Bad ${type} automation`);
    this.events.push({ type, value, time, span });
    this.events.sort((a, b) => a.time - b.time); // Stable, so ties keep their order.
  }

  setValueAtTime(value, time) { this.add('set', value, time); }
  linearRampToValueAtTime(value, time) { this.add('ramp', value, time); }
  setTargetAtTime(value, time, span) { this.add('target', value, time, span); }
  cancelScheduledValues(time) { this.events = this.events.filter((event) => event.time < time); }

  at(time) {
    let from = 0;
    let value = this.base;
    let target = null;
    const now = (t) => (target ? target.value + (value - target.value) * Math.exp(-(t - from) / target.span) : value);
    for (const event of this.events) {
      if (event.type === 'ramp' && event.time > time) {
        const begin = now(from);
        return begin + (event.value - begin) * ((time - from) / (event.time - from));
      }
      if (event.time > time) break;
      value = event.type === 'target' ? now(event.time) : event.value;
      target = event.type === 'target' ? event : null;
      from = event.time;
    }
    return now(time);
  }
}

class AudioNode {
  constructor(context) {
    this.context = context;
    this.sources = new Set();
    this.targets = new Set();
    this.block = -1;
    this.out = null;
  }

  connect(node) {
    node.sources.add(this);
    this.targets.add(node);
    return node;
  }

  disconnect() {
    for (const node of this.targets) node.sources.delete(this);
    this.targets.clear();
  }

  /** Adds up everything connected here. `null` means silence. */
  input() {
    const mono = this.channelCount === 1 && this.channelCountMode === 'explicit';
    if (this.sources.size === 1 && !mono) return [...this.sources][0].pull(); // Nothing to add up.
    let sum = null;
    for (const source of this.sources) {
      const signal = source.pull();
      if (!signal) continue;
      sum ??= [new Float64Array(BLOCK), new Float64Array(BLOCK)];
      for (let i = 0; i < BLOCK; i += 1) {
        sum[0][i] += signal[0][i];
        sum[1][i] += signal[1][i];
      }
    }
    if (sum && mono) {
      for (let i = 0; i < BLOCK; i += 1) sum[0][i] = sum[1][i] = (sum[0][i] + sum[1][i]) / 2;
    }
    return sum;
  }

  pull() {
    if (this.block !== this.context.block) {
      this.block = this.context.block;
      this.out = this.process();
    }
    return this.out;
  }

  process() { return this.input(); }

  map(signal, change) {
    if (!signal) return null;
    const result = [new Float64Array(BLOCK), new Float64Array(BLOCK)];
    for (let side = 0; side < 2; side += 1) for (let i = 0; i < BLOCK; i += 1) result[side][i] = change(signal[side][i], i, side);
    return result;
  }
}

class Gain extends AudioNode {
  gain = new Param(this.context, 1);

  process() {
    const { currentTime, sampleRate } = this.context;
    const signal = this.input();
    if (!signal) return null;
    const end = currentTime + BLOCK / sampleRate;
    const from = this.gain.at(currentTime);
    const slope = (this.gain.at(end) - from) / BLOCK;
    // Work sample by sample where the plan changes, or a sudden step would be smoothed over and missed.
    const changes = this.gain.events.some((event) => event.time > currentTime && event.time <= end);
    // An oscillator gives both sides the same array, so one pass is enough for it.
    const sides = signal[0] === signal[1] ? [signal[0]] : signal;
    const result = sides.map(() => new Float64Array(BLOCK));
    for (let i = 0; i < BLOCK; i += 1) {
      const level = changes ? this.gain.at(currentTime + i / sampleRate) : from + slope * i;
      for (let side = 0; side < sides.length; side += 1) result[side][i] = sides[side][i] * level;
    }
    return [result[0], result.at(-1)];
  }
}

class Panner extends AudioNode {
  pan = new Param(this.context, 0);

  process() {
    const signal = this.input();
    if (!signal) return null;
    if (signal[0][0] !== signal[1][0]) throw new Error('Only mono input is modelled here');
    const angle = ((this.pan.base + 1) / 2) * (Math.PI / 2);
    const levels = [Math.cos(angle), Math.sin(angle)];
    const result = [new Float64Array(BLOCK), new Float64Array(BLOCK)];
    for (let side = 0; side < 2; side += 1) for (let i = 0; i < BLOCK; i += 1) result[side][i] = signal[side][i] * levels[side];
    return result;
  }
}

class Shaper extends AudioNode {
  process() {
    const last = this.curve.length - 1;
    return this.map(this.input(), (x) => {
      this.context.loudest = Math.max(this.context.loudest, Math.abs(x));
      const place = Math.min(last, Math.max(0, (last / 2) * (x + 1)));
      const index = Math.min(last - 1, Math.floor(place));
      return this.curve[index] + (this.curve[index + 1] - this.curve[index]) * (place - index);
    });
  }
}

class Lowpass extends AudioNode {
  frequency = new Param(this.context, 350);
  Q = new Param(this.context, 1);
  memory = [[0, 0, 0, 0], [0, 0, 0, 0]];

  process() {
    const w = (2 * Math.PI * this.frequency.at(this.context.currentTime)) / this.context.sampleRate;
    const alpha = Math.sin(w) / (2 * 10 ** (this.Q.base / 20));
    const cos = Math.cos(w);
    const a0 = 1 + alpha;
    const b = (1 - cos) / 2;
    const signal = this.input() ?? [new Float64Array(BLOCK), new Float64Array(BLOCK)];
    return this.map(signal, (x, _, side) => {
      const m = this.memory[side];
      const y = (b * (x + 2 * m[0] + m[1]) + 2 * cos * m[2] - (1 - alpha) * m[3]) / a0;
      m[1] = m[0]; m[0] = x; m[3] = m[2]; m[2] = y;
      return y;
    });
  }
}

class Delay extends AudioNode {
  delayTime = new Param(this.context, 0);
  size = this.context.sampleRate + BLOCK;
  memory = [new Float64Array(this.size), new Float64Array(this.size)];

  /** Reads the past first, which is what lets delays sit inside a feedback loop. */
  process() {
    const lag = Math.max(BLOCK, Math.round(this.delayTime.base * this.context.sampleRate));
    const start = this.context.block * BLOCK - lag + this.size;
    return this.map(this.memory, (_, i, side) => this.memory[side][(start + i) % this.size]);
  }

  remember() {
    const signal = this.input();
    const start = this.context.block * BLOCK;
    for (const side of [0, 1]) for (let i = 0; i < BLOCK; i += 1) this.memory[side][(start + i) % this.size] = signal ? signal[side][i] : 0;
  }
}

class Oscillator extends AudioNode {
  frequency = new Param(this.context, 440);
  detune = new Param(this.context, 0);
  phase = 0;

  setPeriodicWave(wave) { this.wave = wave; }
  start(time) { this.from = time; this.context.oscillators.add(this); }
  stop(time) { this.until = time; }

  process() {
    const { currentTime, sampleRate } = this.context;
    if (currentTime + BLOCK / sampleRate <= this.from || currentTime >= this.until) return null;
    const perHertz = (2 ** (this.detune.base / 1200) * this.wave.length) / sampleRate;
    const bends = this.frequency.events.length > 0;
    let step = this.frequency.base * perHertz;
    const signal = new Float64Array(BLOCK);
    for (let i = 0; i < BLOCK; i += 1) {
      const time = currentTime + i / sampleRate;
      if (time < this.from || time >= this.until) continue;
      if (bends) step = this.frequency.at(time) * perHertz;
      const index = Math.floor(this.phase);
      const next = index + 1 === this.wave.length ? 0 : index + 1;
      signal[i] = this.wave[index] + (this.wave[next] - this.wave[index]) * (this.phase - index);
      this.phase = (this.phase + step) % this.wave.length;
    }
    return [signal, signal];
  }
}

export class OfflineAudio {
  constructor({ sampleRate = 16000 } = {}) {
    this.sampleRate = sampleRate;
    this.block = 0;
    this.loudest = 0; // The highest level to reach the safety curve.
    this.delays = [];
    this.oscillators = new Set();
    this.destination = new AudioNode(this);
  }

  get currentTime() { return (this.block * BLOCK) / this.sampleRate; }

  createGain() { return new Gain(this); }
  createStereoPanner() { return new Panner(this); }
  createWaveShaper() { return new Shaper(this); }
  createBiquadFilter() { return new Lowpass(this); }
  createOscillator() { return new Oscillator(this); }
  createDelay() {
    const node = new Delay(this);
    this.delays.push(node);
    return node;
  }

  createPeriodicWave(real, imag) {
    return Float64Array.from({ length: 4096 }, (_, i) => imag.reduce((sum, level, n) => sum + level * Math.sin((2 * Math.PI * n * i) / 4096), 0));
  }

  /** Renders on from the current time and returns [left, right]. */
  render(seconds, each = () => {}) {
    const blocks = Math.ceil((seconds * this.sampleRate) / BLOCK);
    const result = [new Float32Array(blocks * BLOCK), new Float32Array(blocks * BLOCK)];
    for (let n = 0; n < blocks; n += 1) {
      each(this.currentTime);
      const signal = this.destination.pull();
      if (signal) result.forEach((channel, side) => channel.set(signal[side], n * BLOCK));
      for (const delay of this.delays) delay.remember();
      this.block += 1;
      this.endSources();
    }
    return result;
  }

  endSources() {
    for (const source of this.oscillators) {
      if (source.until > this.currentTime) continue;
      this.oscillators.delete(source);
      source.onended?.();
    }
  }

  /** Lets time go by without working out the sound, so hours pass in a moment. */
  pass(seconds) {
    this.block += Math.ceil((seconds * this.sampleRate) / BLOCK);
    this.endSources();
  }

  /** How many nodes can still reach the speakers. If this keeps growing, something leaks. */
  get nodes() {
    const found = new Set([this.destination]);
    for (const node of found) for (const source of node.sources) found.add(source);
    return found.size;
  }
}

/** The same renderer, behaving like a phone's live context: it can be refused or interrupted. */
export class LiveAudio extends OfflineAudio {
  static made = [];
  static refuse = false;

  constructor(options) {
    super({ sampleRate: 8000, ...options });
    this.state = 'suspended';
    this.listeners = [];
    LiveAudio.made.push(this);
  }

  addEventListener(type, listener) { if (type === 'statechange') this.listeners.push(listener); }

  become(state) {
    if (this.state === state) return;
    this.state = state;
    this.listeners.forEach((listener) => listener());
  }

  // Browsers answer later, in the order they were asked.
  async resume() {
    if (LiveAudio.refuse) return new Promise(() => {});
    await null;
    return this.become('running');
  }

  async suspend() {
    await null;
    this.become('suspended');
  }

  async close() { this.become('closed'); }

  pass(seconds) { if (this.state === 'running') super.pass(seconds); }

  /** Time only passes, and sound only comes out, while running. */
  listen(seconds) {
    if (this.state !== 'running') return 0;
    return this.render(seconds).reduce((most, channel) => channel.reduce((peak, x) => Math.max(peak, Math.abs(x)), most), 0);
  }
}
