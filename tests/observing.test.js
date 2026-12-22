import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {CATALOG,resolveLevel,readingTier} from '../src/data/catalog.js';
import {STARS} from '../src/data/encyclopedia/stars.js';
import {GALAXIES} from '../src/data/encyclopedia/galaxies.js';
import {BLACK_HOLES,IDEAS,NEBULAE} from '../src/data/encyclopedia/wonders.js';
import {objectScience} from '../src/data/science-reading.js';
import {TERRAIN,GRID,NO_DATA,mapValue,decodeHeights,traceContours} from '../src/data/terrain.js';
import {JOURNEYS,journeyFrame,journeyPath,missionDate} from '../src/data/journeys.js';

test('all distinct objects and ideas have their own fact and Science evidence note',()=>{
 const byId=new Map();
 for(const [group,entries] of [['',CATALOG],['star',STARS],['galaxy',GALAXIES],['blackhole',BLACK_HOLES],['idea',IDEAS],['nebula',NEBULAE]]){
   for(const x of entries)byId.set(x.id,{...x,group:group||x.group});
 }
 const facts=new Set();
 for(const x of byId.values()){
   const {fact,evidence}=objectScience(x);
   assert.ok(fact && evidence,x.id);
   facts.add(fact);
   assert.ok(x.sources.length,x.id);
 }
 assert.equal(facts.size,byId.size);
 assert.equal(resolveLevel('science'),'science');
 assert.equal(resolveLevel('bad'),'little');
 assert.equal(readingTier('science'),'teen');
});

function actualGrid(id){
 const data=readFileSync(new URL('../public/terrain/'+id+'.i16',import.meta.url));
 return decodeHeights(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength));
}
test('real datasets register landmarks and wrap equivalent longitude',()=>{
 const mars=actualGrid('mars'), moon=actualGrid('moon');
 assert.ok(mapValue(mars,18.65,-133.8)>19000);
 assert.ok(mapValue(mars,-42.4,70.5)<-5500);
 assert.ok(mapValue(moon,-53,-169)<-3000);
 assert.ok(mapValue(moon,32.8,-15.6)<-1700);
 assert.notEqual(TERRAIN.moon.datum,TERRAIN.mars.datum);
 assert.equal(mapValue(mars,18.65,226.2),mapValue(mars,18.65,-133.8));
 assert.throws(()=>decodeHeights(new ArrayBuffer(12)));
});

test('constant-height lines interpolate, wrap, skip missing triangles, and do not fake a line on flat land',()=>{
 const g=new Int16Array(GRID.width*GRID.height).fill(NO_DATA);
 assert.equal(mapValue(g,0,0),null);
 const w=GRID.width;
 g[w-1]=g[2*w-1]=500;
 g[0]=g[w]=1500;
 const trace=[];
 traceContours(g,1000,(a,b,z)=>trace.push([a,b,z]));
 assert.equal(trace.length,2);
 assert.ok(trace.every(([a,b,z])=>a[0]===w&&b[0]===w&&z===1000));
 g.fill(0);
 trace.length=0;
 traceContours(g,1000,(...p)=>trace.push(p));
 assert.equal(trace.length,0);
});

test('every journey reaches each named stage in source order, without extrapolating',()=>{
 for(const m of Object.values(JOURNEYS)){
   assert.equal(m.events.length,m.points.length);
   assert.ok(m.sources.length>=2);
   assert.ok(journeyPath(m).endsWith(m.points.at(-1).join(' ')));
   for(const [i,e] of m.events.entries()){
     if(i)assert.ok(e.date>=m.events[i-1].date);
     assert.ok(e.science&&e.plain);
     const p=journeyFrame(m,i);
     assert.deepEqual([p.x,p.y],m.points[i]);
     assert.equal(p.index,i);
   }
   assert.deepEqual(journeyFrame(m,-1),journeyFrame(m,0));
   assert.deepEqual(journeyFrame(m,Infinity),journeyFrame(m,0));
   assert.equal(journeyFrame(m,1000).index,m.events.length-1);
 }
 assert.equal(missionDate('1969-07-21'),'21 Jul 1969');
 assert.equal(missionDate('2018-11'),'November 2018');
});
