import test from 'node:test';
import assert from 'node:assert/strict';
import { getBody } from '../src/data/bodies.js';
import { solarEntries } from '../src/data/solar.js';
import { displayPeriod, orbitPosition } from '../src/lib/orbits.js';

test('scene preserves the largest moon and Pluto spins retrograde', () => {
 assert.ok(getBody('ganymede').radius > getBody('titan').radius);
 const pluto=getBody('pluto');
 assert.ok(Math.cos(pluto.tilt*Math.PI/180)*pluto.spin<0);
});
test('Oort Cloud is shown as an inference, never direct observation', () => {
 const oort=solarEntries.find(p=>p.id==='oort-cloud');
 assert.match(oort.teen,/never been observed directly/i);
 assert.match(oort.visualNote,/predicted/);
});
test('orbital state rejects periods that cannot describe motion', () => {
 for (const period of [0,-1,NaN,Infinity]) assert.throws(()=>displayPeriod({period}),RangeError);
 const a=orbitPosition({a:3,e:0,period:4},0), b=orbitPosition({a:3,e:0,period:4},4);
 assert.deepEqual(a,b);
});
