import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {LabelLayer} from '../src/scene/labels.js';

const node = () => ({style:{},classList:{toggle(){}}});
const update = (layer,focus=null) => {
 const camera=new PerspectiveCamera(50,360/640,0.1,500);
 camera.position.set(0,0,165);
 camera.lookAt(0,0,0);
 camera.updateMatrixWorld();
 layer.update({camera,width:360,height:640,focus,wide:true,top:0,bottom:0,right:0});
};

test('small visible moon remains tappable when its name is hidden',()=>{
 const layer=new LabelLayer(null,{});
 const planet={id:'earth',position:new Vector3(0,0,0),radius:1.6,labels:'always'};
 const moon={id:'moon',parent:'earth',position:new Vector3(2.5,0,0),radius:0.4,labels:'family'};
 layer.items=[planet,moon].map(body=>({body,note:null,node:node(),width:50,shown:false}));
 update(layer);
 assert.equal(layer.items[1].shown,false);
 const spot=layer.spots.find(p=>p.id==='moon');
 assert(spot);
 assert.equal(layer.pick(spot.x,spot.y),'moon');
});

test('the hypothetical exhibit is visible and tappable only when chosen',()=>{
 const layer=new LabelLayer(null,{});
 const portal={id:'wormhole',position:new Vector3(), radius:1, labels:'selected',visibilityObject:{visible:false}};
 layer.items=[{body:portal,note:null,node:node(),width:50,shown:false}];
 update(layer);
 assert.equal(portal.visibilityObject.visible,false);
 assert.equal(layer.spots.length,0);
 update(layer,portal);
 assert.equal(portal.visibilityObject.visible,true);
 assert.equal(layer.pick(180,320),'wormhole');
});
