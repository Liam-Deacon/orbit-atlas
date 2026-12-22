import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { COMPOSITION, PLACES_OF_INTEREST, MOON_PAIRS_PHOTO, moonCount, moonDirectory } from '../src/data/explorer-details.js';

test('known satellites are complete for each JPL table, including provisional designations and rediscoveries', () => {
  for (const [id, total] of Object.entries({mars:2,jupiter:115,saturn:293,uranus:29,neptune:16,pluto:5})) {
    const directory = moonDirectory(id);
    assert.match(directory.source, /ssd\.jpl\.nasa\.gov/);
    assert.equal(moonCount(id), total);
    assert.equal(directory.rows.length, total);
    assert.equal(new Set(directory.rows.map(row => row.name)).size, total);
  }
  assert.deepEqual(moonDirectory('mars').rows.map(row=>row.name), ['Phobos','Deimos']);
  assert.equal(moonDirectory('uranus').rows.some(row=>row.name==='S/2025 U1'), true);
  assert.equal(moonDirectory('saturn').rows.find(row=>row.name==='Janus').discovery, '1966, 1980');
  assert.deepEqual(moonDirectory('pluto').rows.map(row=>row.name), ['Charon','Nix','Hydra','Kerberos','Styx']);
  assert.equal(moonCount('venus'), 0);
  assert.equal(moonCount('wormhole'), null);
  assert.equal(moonDirectory('makemake').rows[0].name, 'S/2015 (136472) 1');
});

test('all eight planetary compositions show evidence and distinguish giant planets from solid surfaces', () => {
  for (const id of ['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune']) {
    const profile = COMPOSITION[id];
    assert.match(profile.source, /^https:\/\/science\.nasa\.gov/);
    assert.equal(profile.items.length,4);
    assert.ok(profile.items.every(([name, explanation, evidence]) => name && explanation && evidence));
  }
  for (const id of ['jupiter','saturn','uranus','neptune']) {
    assert.ok(COMPOSITION[id].items.some(([name])=>name==='No solid surface'));
  }
  assert.ok(COMPOSITION.earth.items.some(([name, explain])=>name==='Mantle'&&/mostly solid/i.test(explain)));
});

test('landmark images are local, credited observations and all eight planets have landmarks', () => {
  for (const id of ['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune']) assert.ok(PLACES_OF_INTEREST[id]?.length >= 2);
  const photos = [MOON_PAIRS_PHOTO, ...Object.values(PLACES_OF_INTEREST).flat().map(x=>x.image).filter(Boolean)];
  assert.equal(photos.length, 9);
  for (const {file, alt, href, credit} of photos) {
    assert.match(file, /^photos\/explorer\/[a-z-]+\.webp$/);
    assert.match(href, /^https:\/\/science\.nasa\.gov\//);
    assert.ok(alt && credit);
    assert.ok(statSync(new URL('../public/' + file, import.meta.url)).size > 1000);
  }
});
