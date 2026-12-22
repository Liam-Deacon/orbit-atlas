import test from 'node:test';
import assert from 'node:assert/strict';
import { kit } from '../src/art/kit.js';
import { drawCutaway, drawGlobe } from '../src/art/diagrams.js';
import { EARTH_SCENES } from '../src/art/earth-scenes.js';
import { STORY_SCENES } from '../src/art/story-scenes.js';
import { EARTH_STAGES } from '../src/data/encyclopedia/earth.js';
import { getCreature,livedDuring } from '../src/data/encyclopedia/creatures.js';
import { STARS } from '../src/data/encyclopedia/stars.js';
import { GALAXIES } from '../src/data/encyclopedia/galaxies.js';
import { NEBULAE, BLACK_HOLES, IDEAS } from '../src/data/encyclopedia/wonders.js';
import { SKY_TOURS } from '../src/data/encyclopedia/sky-tours.js';
import { PLANETS } from '../src/data/encyclopedia/planets.js';

const animals = (id) => {
  const pic = EARTH_SCENES[id](kit(id));
  assert.ok(pic.length>1000,id);
  assert.doesNotMatch(pic, /(?:undefined|NaN|<(?:script|foreignObject)\b)/i, id);
  return [...pic.matchAll(/data-creature="([a-z-]+)"/g)].map(([,name])=>name);
};

test('14 Earth chapters use 17 distinct reconstructions in chronological order',()=>{
  assert.equal(EARTH_STAGES.length,14);
  const images=new Set();
  EARTH_STAGES.forEach((e,i)=>{
    if(i>0) assert.ok(e.from<=EARTH_STAGES[i-1].from,e.id);
    assert.ok(e.why.more.length>30&&e.evidence.text.length>35,e.id);
    for(const id of e.animals){
      const creature=getCreature(id);
      assert.ok(creature&&livedDuring(creature,e),e.id+' '+id);
    }
    for(const scene of e.scenes){
      const pictured=animals(scene.id);
      assert.ok(pictured.every(id=>e.animals.includes(id)),e.id+' '+scene.id+' '+pictured.join(','));
      images.add(EARTH_SCENES[scene.id](kit(scene.id)));
    }
  });
  assert.equal(images.size,17);
});

test('animals belong in their eras rather than one composite dinosaur age',()=>{
  for(const id of ['formation','first-oceans','first-life','oxygen','snowball']) assert.deepEqual(animals(id),[],id);
  assert.ok(animals('cambrian').includes('trilobite'));
  assert.ok(animals('jurassic').includes('stegosaurus'));
  assert.ok(!animals('jurassic').includes('tyrannosaurus'));
  assert.ok(animals('cretaceous').includes('tyrannosaurus'));
  assert.ok(!animals('cretaceous').includes('stegosaurus'));
  assert.ok(animals('ice-age').includes('mammoth'));
  assert.ok(!animals('ice-age').includes('tyrannosaurus'));
});

test('all planet histories have diagrams and explain the evidence at each stage',()=>{
  assert.equal(PLANETS.length,8);
  for(const p of PLANETS){
    assert.ok(p.history.length>=4||p.id==="earth",p.id);
    assert.doesNotMatch(drawCutaway(kit(p.id),p.inside), /NaN|undefined/);
    for(const c of p.history){
      assert.ok(c.when&&c.little&&c.more&&c.evidence.text,p.id);
      assert.doesNotMatch(drawGlobe(kit(c.id),c.globe), /NaN|undefined/);
    }
  }
});

test('each of the Sun and Moon tour steps has original art',()=>{
  for(const id of ['sun-today','sun-brighter','sun-red-giant','sun-nebula','sun-white-dwarf','moon-two-worlds','moon-impact','moon-debris','moon-gathering','moon-today']){
    assert.ok(STORY_SCENES[id]);
    assert.doesNotMatch(STORY_SCENES[id](kit(id)), /NaN|undefined/);
  }
});

test('all 25 star and 17 galaxy entries and the deep-space exhibits have unique IDs and sources',()=>{
  assert.equal(STARS.length,25);
  assert.equal(GALAXIES.length,17);
  const all=[...STARS,...GALAXIES,...NEBULAE,...BLACK_HOLES,...IDEAS];
  assert.equal(new Set(all.map(e=>e.id)).size,all.length);
  for(const e of all){
    assert.ok(e.name&&e.sources.length,e.id);
    for(const source of e.sources) assert.equal(new URL(source.url).protocol,'https:',e.id);
  }
});

test('both deep-space tours have six illustrated chapters',()=>{
  for(const tour of Object.values(SKY_TOURS)){
    assert.equal(tour.pages.length,6);
    for(const [id,title,little,more] of tour.pages){
      assert.ok(title&&little&&more&&STORY_SCENES[id],id);
      assert.doesNotMatch(STORY_SCENES[id](kit(id)), /NaN|undefined/);
    }
  }
});
