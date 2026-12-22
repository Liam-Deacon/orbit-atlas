import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CATALOG, getEntry, groupsIn, validateCatalog } from '../src/data/catalog.js';
import { explorerEntries, explorerEvidence, starTypes } from '../src/data/explorer-catalog.js';
import { STARS } from '../src/data/encyclopedia/stars.js';
import { BLACK_HOLES } from '../src/data/encyclopedia/wonders.js';

test('candidate worlds never count as IAU-recognised dwarf planets', () => {
  assert.deepEqual(validateCatalog(), []);
  const solarGroups = groupsIn('solar');
  assert.deepEqual(solarGroups.find(g => g.id === 'dwarf').entries.map(e => e.id).sort(), ['ceres', 'eris', 'haumea', 'makemake', 'pluto']);
  const candidates = solarGroups.find(g => g.id === 'candidate').entries;
  assert.deepEqual(candidates.map(e => e.id).sort(), ['gonggong', 'orcus', 'quaoar', 'sedna']);
  assert.ok(candidates.every(e => e.facts.some(([k,v]) => k === 'Status' && v === 'Dwarf planet candidate')));
  assert.equal(getEntry('sedna').atlasOnly, false);
  assert.match(getEntry('sedna').visualNote, /schematic/);
});

test('new encyclopedia destinations have unique evidence, independent source links and packaged observations', () => {
  const knownIds = new Set();
  const knownEvidence = new Set();
  for (const e of explorerEntries) {
    assert.ok(!knownIds.has(e.id), e.id);
    knownIds.add(e.id);
    assert.equal(explorerEvidence[e.id].evidence, e.evidence, e.id);
    assert.ok(!knownEvidence.has(e.evidence), e.id);
    knownEvidence.add(e.evidence);
    assert.ok(e.sources.length > 0, e.id);
    assert.ok(e.sources.every(s => s.url.startsWith('https://')), e.id);
    if (e.image) {
      assert.ok(e.image.credit && e.image.alt && e.image.source.url, e.id);
      const local = new URL('../public/'+e.image.src, import.meta.url);
      assert.ok(existsSync(local), e.id);
      const webp = readFileSync(local);
      assert.equal(webp.subarray(0, 4).toString(), 'RIFF', e.id);
      assert.equal(webp.subarray(8, 12).toString(), 'WEBP', e.id);
    }
  }
  assert.ok(explorerEntries.filter(e => e.group === 'star').length >= 8);
  assert.ok(explorerEntries.filter(e => e.group === 'galaxy').length >= 7);
});

test('stellar guide separates colour classes from life stages and resolves examples', () => {
  const spectral = starTypes.filter(e => e.category.startsWith('Spectral classes'));
  assert.equal(spectral.map(e => e.id.toUpperCase()).join(''), 'OBAFGKM');
  const articleIds = new Set([...CATALOG, ...STARS, ...BLACK_HOLES].map(e => e.id));
  for (const item of starTypes) {
    assert.ok(item.source.url.startsWith('https://'), item.id);
    assert.ok(item.examples.every(id => articleIds.has(id)), item.id);
  }
  assert.match(starTypes.find(e => e.id === 'reading-a-spectrum').detail, /G2 V/);
  assert.match(starTypes.find(e => e.id === 'brown-dwarf').summary, /hydrogen fusion/);
  assert.equal(starTypes.find(e => e.id === 'neutron-star').category, 'Life stages and remnants');
});
