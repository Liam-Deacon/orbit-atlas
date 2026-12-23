// Reads the real stylesheets and works out lengths for a given screen, so layout
// promises can be checked without a browser. It covers only the CSS used here.

function split(text, separator) {
  const parts = [''];
  let depth = 0;
  for (const c of text) {
    if (c === '(') depth += 1;
    if (c === ')') depth -= 1;
    if (depth === 0 && separator.test(c)) parts.push('');
    else parts[parts.length - 1] += c;
  }
  return parts.map((part) => part.trim()).filter(Boolean);
}

export function parseRules(css) {
  const rules = [];
  const walk = (text, media) => {
    let at = 0;
    while (at < text.length) {
      const open = text.indexOf('{', at);
      if (open < 0) return;
      let close = open + 1;
      for (let depth = 1; depth > 0; close += 1) depth += { '{': 1, '}': -1 }[text[close]] ?? 0;
      const head = text.slice(at, open).trim();
      const content = text.slice(open + 1, close - 1);
      if (head.startsWith('@media')) walk(content, [...media, head.slice(6).trim()]);
      else if (!head.startsWith('@')) {
        const declarations = split(content, /;/).map((line) => [line.slice(0, line.indexOf(':')).trim(), line.slice(line.indexOf(':') + 1).trim()]);
        rules.push({ media, selectors: split(head, /,/), declarations });
      }
      at = close;
    }
  };
  walk(css.replace(/\/\*[\s\S]*?\*\//g, ''), []);
  return rules;
}

export function mediaMatches(query, { width, height, mouse = false }) {
  return split(query, /,/).some((part) => {
    const negated = part.startsWith('not all and');
    const all = [...part.matchAll(/\(([\w-]+):\s*([\w-]+)\)/g)].every(([, feature, value]) => {
      switch (feature) {
        case 'max-width': return width <= parseFloat(value);
        case 'min-width': return width >= parseFloat(value);
        case 'max-height': return height <= parseFloat(value);
        case 'min-height': return height >= parseFloat(value);
        case 'orientation': return value === (height >= width ? 'portrait' : 'landscape');
        case 'hover': case 'pointer': return mouse;
        default: return false;
      }
    });
    return negated ? !all : all;
  });
}

const weight = (selector) => (selector.match(/#[\w-]+/g)?.length ?? 0) * 100 + (selector.match(/\.[\w-]+|\[[^\]]+\]/g)?.length ?? 0) * 10;

/** The winning declarations for an element that matches exactly these selectors. */
export function cascade(rules, screen, selectors) {
  const won = {};
  for (const rule of rules) {
    if (!rule.media.every((query) => mediaMatches(query, screen))) continue;
    for (const selector of rule.selectors.filter((one) => selectors.includes(one))) {
      for (const [property, value] of rule.declarations) {
        if (!won[property] || weight(selector) >= won[property].weight) won[property] = { value, weight: weight(selector) };
      }
    }
  }
  return Object.fromEntries(Object.entries(won).map(([property, { value }]) => [property, value]));
}

/** A length in pixels. `variables` holds custom properties, as text or numbers. */
export function pixels(value, variables, { width, height }) {
  let text = String(value);
  for (let pass = 0; text.includes('var('); pass += 1) {
    if (pass > 12) throw new Error(`Cannot resolve ${value}`);
    text = text.replace(/var\((--[\w-]+)\)/g, (_, name) => {
      if (!(name in variables)) throw new Error(`${name} is not set`);
      return `(${variables[name]})`;
    });
  }
  const units = { px: 1, rem: 16, vw: width / 100, vh: height / 100, dvh: height / 100 };
  const sum = text.replace(/(\d*\.?\d+)(px|rem|vw|dvh|vh)\b/g, (_, number, unit) => `(${number}*${units[unit]})`).replace(/\bcalc\(/g, '(');
  if (/[^\d\s.+\-*/(),a-z]/.test(sum) || /[a-z]+/.test(sum.replace(/\b(min|max|clamp)\(/g, '('))) throw new Error(`Cannot work out ${sum}`);
  return Function('min', 'max', 'clamp', `return ${sum}`)(Math.min, Math.max, (low, middle, high) => Math.max(low, Math.min(middle, high)));
}

export const firstOf = (value) => split(value, /\s/)[0];
export const lastOf = (value) => split(value, /\s/).at(-1);
