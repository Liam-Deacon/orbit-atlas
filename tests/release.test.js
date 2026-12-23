import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RELEASE } from '../src/data/release.js';
test('release information matches the package and is discoverable in settings', () => {
 const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
 assert.equal(RELEASE.version, pkg.version);
 assert.match(RELEASE.date, /^\d{4}-\d{2}-\d{2}$/);
 assert.ok(RELEASE.changes.length >= 5);
 assert.match(readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'), /Release information/);
});
