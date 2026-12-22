// Guards the promises in the README: self-contained, private, and one loop.

import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';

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

test('nothing is stored or sent; only fixed same-site terrain assets may be fetched', async () => {
  for (const file of await sourceFiles()) {
    const text = await read(file);
    const allowed = file === 'src/ui/terrain.js'
      ? text.replace("fetch(import.meta.env.BASE_URL+'terrain/'+id+'.i16')", '')
      : text;
    assert.doesNotMatch(allowed, /document\.cookie|localStorage|sessionStorage|indexedDB|sendBeacon|XMLHttpRequest|\bfetch\(/, file);
  }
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
