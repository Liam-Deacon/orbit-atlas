import assert from 'node:assert/strict';
import test from 'node:test';
import { rankEntries, searchText } from '../src/lib/place-search.js';

const fixtures = [
  { id:'andromeda', name:'Andromeda', kind:'Spiral galaxy', aliases:['M31','Messier 31'] },
  { id:'andromeda-ii', name:'Andromeda II', kind:'Dwarf spheroidal galaxy' },
  { id:'io', name:'Io', kind:'Moon', parentName:'Jupiter' },
  { id:'carrington', name:'Carrington’s Flare', kind:'Solar event' },
  { id:'bootis', name:'Tau Boötis', kind:'Star' },
];
test('places search normalizes spacing, punctuation, and accents', () => {
  assert.equal(searchText('  TÁU  Boötis '),'tau bootis');
  assert.equal(rankEntries(fixtures,'tau bootis')[0].id,'bootis');
  assert.equal(rankEntries(fixtures,"Carrington's ")[0].id,'carrington');
});
test('places search ranks exact names and catalogue aliases above longer matches', () => {
  assert.deepEqual(rankEntries(fixtures,'andromeda').map(({id})=>id),['andromeda','andromeda-ii']);
  assert.equal(rankEntries(fixtures,'M31')[0].id,'andromeda');
  assert.equal(rankEntries(fixtures,'M 31')[0].id,'andromeda');
  assert.equal(rankEntries(fixtures,'messier31')[0].id,'andromeda');
});
test('places search matches object types and their parents; unsupported queries remain empty', () => {
  assert.equal(rankEntries(fixtures,'jupiter moon')[0].id,'io');
  assert.deepEqual(rankEntries(fixtures,'black hole'),[]);
  assert.deepEqual(rankEntries(fixtures,' '),fixtures);
});
