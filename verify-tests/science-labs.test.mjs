import assert from 'node:assert/strict';
import test from 'node:test';
import { MOON_EVIDENCE, MOON_MODELS, MOON_HISTORICAL, OTHER_LABS, REFERENCES } from '../src/data/encyclopedia/science-labs.js';
import { moonModelArt } from '../src/art/moon-lab.js';

test('Moon formation compares five illustrated models and three historical alternatives',()=>{
  assert.equal(MOON_MODELS.length,5);
  assert.equal(MOON_HISTORICAL.length,3);
  assert.equal(new Set(MOON_MODELS.map(m=>m.art)).size,5);
  for(const m of MOON_MODELS) {
    const art=moonModelArt(m.art,m.title);
    assert.match(art,/^<svg/); assert.match(art,/Schematic only/);
    assert.doesNotMatch(art,/NaN|undefined|<(?:script|foreignObject)\b/i);
    assert.ok(m.mechanism&&m.fits&&m.challenge&&m.test);
  }
});

test('each observation and science comparison has a source, and separates interpretation',()=>{
  assert.equal(MOON_EVIDENCE.length,6);
  assert.equal(OTHER_LABS.length,4);
  for(const e of MOON_EVIDENCE)assert.ok(e.detail&&e.inference);
  for (const item of [...MOON_EVIDENCE,...MOON_MODELS,...OTHER_LABS]) for(const id of item.sources) {
    assert.ok(REFERENCES[id], id);
    assert.equal(new URL(REFERENCES[id].url).protocol,'https:',id);
  }
});
