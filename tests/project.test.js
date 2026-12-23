// Guards the promises in the README: self-contained, private, and one loop.

import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';
import { CONNECT_ORIGINS } from '../src/data/guide-providers.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

async function sourceFiles(folder = 'src/') {
  const entries = await readdir(new URL(folder, root), { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => (entry.isDirectory() ? sourceFiles(`${folder}${entry.name}/`) : [`${folder}${entry.name}`])));
  return nested.flat();
}

test('the build works from any folder', async () => {
  assert.match(await read('vite.config.js'), /base: '\.\/'/);
});

test('nothing is loaded from another site', async () => {
  const html = await read('index.html');
  assert.doesNotMatch(html, /(?:src|href)="(?:https?:)?\/\//);
  assert.match(html, /default-src 'self'/);
  const css = await read('src/styles.css');
  assert.doesNotMatch(css, /@import|url\(/);
  for (const file of await sourceFiles()) {
    if (file.startsWith('src/data/')) continue; // Holds the NASA links, which are only followed on a click.
    const text = (await read(file)).replaceAll('http://www.w3.org/2000/svg', '');
    assert.doesNotMatch(text, /https?:\/\//, file);
  }
});

test('nothing is stored, and only same-site terrain files are fetched without being asked', async () => {
  for (const file of await sourceFiles()) {
    const text = await read(file);
    const allowed = file === 'src/ui/terrain.js'
      ? text.replace("fetch(import.meta.env.BASE_URL+'terrain/'+id+'.i16')", '')
      : text;
    assert.doesNotMatch(allowed, /document\.cookie|localStorage|sessionStorage|indexedDB|sendBeacon|XMLHttpRequest|\bfetch\(/, file);
  }
});

test('the page may contact only itself and the approved search hosts', async () => {
  const html = await read('index.html');
  assert.equal(html.match(/connect-src ([^;]+)/)[1], ["'self'", ...CONNECT_ORIGINS].join(' '));
  assert.match(html, /img-src 'self' data: blob:;/, 'pictures found by a search are linked, never loaded');
  for (const file of await sourceFiles()) {
    const code = (await read(file)).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, ''); // A comment may show how to use it.
    const uses = code.match(/(?:window|globalThis|self)\s*(?:\?\.|\.|\[['"])\s*fetch\b/g) ?? [];
    // The one place the network is handed over. guide-research.js then waits for consent.
    assert.equal(uses.length, file === 'src/main.js' ? 1 : 0, file);
  }
  assert.match(await read('src/main.js'), /createGuideResearch\(\{ fetch: window\.fetch \}\)/);
});

test('the on-device model code is loaded on demand, never with the page', async () => {
  for (const file of await sourceFiles()) {
    assert.doesNotMatch(await read(file), /^\s*(?:import|export)\b[^;]*from\s+['"][^'"]*guide-model\.js['"]/m, file);
  }
  assert.match(await read('src/ui/guide.js'), /await import\('\.\.\/lib\/guide-model\.js'\)/);
  const { dependencies } = JSON.parse(await read('package.json'));
  assert.deepEqual(Object.keys(dependencies), ['three'], 'no model runtime is bundled');
});

test('the 3D engine has a single animation loop', async () => {
  let starts = 0;
  for (const file of (await sourceFiles()).filter((name) => name.startsWith('src/scene/'))) {
    const text = await read(file);
    assert.doesNotMatch(text, /requestAnimationFrame/, file);
    starts += text.match(/setAnimationLoop\(this\.tick\)/g)?.length ?? 0;
  }
  assert.equal(starts, 1);
});

test('every element the controller looks up exists in the page', async () => {
  const html = await read('index.html');
  const main = await read('src/main.js');
  const list = main.match(/Object\.fromEntries\(\[([\s\S]*?)\]\.map/)[1];
  const ids = [...list.matchAll(/'([^']+)'/g)].map((match) => match[1]);
  assert.ok(ids.length > 20);
  for (const id of ids) assert.ok(html.includes(`id="${id}"`), id);
});
