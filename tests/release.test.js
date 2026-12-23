import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BUILD, RELEASE } from '../src/data/release.js';
import { buildId } from '../scripts/build-id.js';
test('release information matches the package and is discoverable in settings', () => {
 const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
 assert.equal(RELEASE.version, pkg.version);
 assert.match(RELEASE.date, /^\d{4}-\d{2}-\d{2}$/);
 assert.ok(RELEASE.changes.length >= 5);
 assert.match(readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'), /Release information/);
});
test('a build is named after its commit, and says "local" when there is no commit to name', () => {
 const GITHUB_SHA = '368e7fa0123456789abcdef0123456789abcdef0';
 assert.equal(buildId({ GITHUB_SHA }), '368e7fa');
 assert.equal(buildId({ GITHUB_SHA }), buildId({ GITHUB_SHA, GITHUB_RUN_ID: '99' }), 'the same commit always gives the same name');
 for (const wrong of [undefined, '', '368e7fa', 'main', GITHUB_SHA.toUpperCase(), `${GITHUB_SHA}0`, `${GITHUB_SHA}\n<b>`]) assert.equal(buildId({ GITHUB_SHA: wrong }), 'local', String(wrong));
 assert.equal(buildId(), 'local');
 assert.equal(BUILD, 'local', 'without Vite nothing is filled in');
 const config = readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8');
 assert.match(config, /define: \{ __BUILD_ID__: JSON\.stringify\(buildId\(process\.env\)\) \}/);
 assert.doesNotMatch(readFileSync(new URL('../scripts/build-id.js', import.meta.url), 'utf8'), /Date|random|child_process/);
});
