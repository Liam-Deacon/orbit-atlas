import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {PIECES,PLATE_STOPS,plateFrame,WEATHER_LABS,EARTH_MOTION_SOURCES} from '../src/data/encyclopedia/earth-motion.js';

test('Earth animation hits each dated keyframe and moves smoothly between them',()=>{
  assert.equal(PLATE_STOPS.length,8);
  assert.equal(new Set(PIECES.map(p=>p[0])).size,PIECES.length);
  for(const [i,s] of PLATE_STOPS.entries()){
    assert.deepEqual(plateFrame(s.ma),s.poses);
    assert.equal(s.poses.length,PIECES.length);
    if(i>0) assert.ok(s.ma<PLATE_STOPS[i-1].ma);
  }
  for(let t=0;t<240;t+=.25){
    const a=plateFrame(t),b=plateFrame(t+.25);
    for(const [j,p] of a.entries()) for(const [k,v] of p.entries()) assert.ok(Number.isFinite(v)&&Math.abs(v-b[j][k])<1);
  }
  assert.deepEqual(plateFrame(Infinity),plateFrame(0));
  assert.deepEqual(plateFrame(-20),plateFrame(0));
  assert.deepEqual(plateFrame(999),plateFrame(240));
});

test('Weather modes distinguish growth, fronts and wind and have educational sources',()=>{
  assert.deepEqual(Object.keys(WEATHER_LABS),['cyclone','front','winds']);
  for(const lab of Object.values(WEATHER_LABS)){
    assert.equal(lab.phases.length,4);
    assert.ok(lab.detail&&lab.little[0]);
    assert.match(EARTH_MOTION_SOURCES[lab.source].url,/^https:\/\/(www|oceanservice)\.noaa\.gov\//);
  }
});

test('the eight licensed map snapshots are local WebP files and have attribution',()=>{
  assert.match(EARTH_MOTION_SOURCES.atlas.url,/10\.5281\/zenodo\.10596610/);
  for (const {ma} of PLATE_STOPS){
    const bytes=readFileSync(new URL('../public/earth-maps/'+String(ma).padStart(3,'0')+'.webp',import.meta.url));
    assert.equal(bytes.toString('ascii',0,4),'RIFF');
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    assert.ok(bytes.length<150_000);
  }
});
