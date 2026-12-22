import {el} from './dom.js';
import {TERRAIN,GRID,decodeHeights,mapValue,traceContours,NO_DATA} from '../data/terrain.js';

const colour=['#0c3158','#235b89','#47908b','#8f9a58','#e09a61','#f4e9c8'].map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const button=(label,onclick,props={})=>el('button',{class:'button',type:'button',onclick,...props},label);
const metres=(value)=>value==null?'No data':(Math.round(value/100)*100+0).toLocaleString('en-GB')+' m';
const cache=new Map();
function load(id) {
  if(!cache.has(id))cache.set(id,fetch(import.meta.env.BASE_URL+'terrain/'+id+'.i16')
    .then(r=>{if(!r.ok)throw new Error('Map could not be loaded');return r.arrayBuffer();})
    .then(decodeHeights).catch(e=>{cache.delete(id);throw e;}));
  return cache.get(id);
}
function makeBackground(grid,map,mode) {
  const canvas=document.createElement('canvas');
  const {width:w,height:h}=GRID;
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  const pixels=ctx.createImageData(w,h), data=pixels.data;
  const at=(x,y)=>grid[clamp(y,0,h-1)*w+(x+w)%w];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const z=at(x,y), i=(y*w+x)*4;
    const grad=(at(x+1,y)-at(x-1,y))+(at(x,y+1)-at(x,y-1));
    const shade=clamp(.78+grad/2100,.39,1.25);
    const fixed=z===NO_DATA?[68,70,76]:mode==='relief'?[187*shade,192*shade,200*shade]:null;
    const t=clamp((z-map.min)/(map.max-map.min),0,1)*(colour.length-1), a=Math.floor(t),b=Math.min(a+1,colour.length-1);
    for(let j=0;j<3;j++)data[i+j]=fixed?fixed[j]:(colour[a][j]+(colour[b][j]-colour[a][j])*(t-a))*(mode==='contour'?.5:1)+(fixed?0:mode==='contour'?127:0);
    data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  if(mode==='contour'){
    const contours=new Path2D(), zero=new Path2D();
    traceContours(grid,map.interval,([x,y],[a,b],z)=>{
      const line=z===0?zero:contours;
      line.moveTo(x,y);line.lineTo(a,b);
      if(Math.max(x,a)>w){line.moveTo(x-w,y);line.lineTo(a-w,b);}
    });
    ctx.strokeStyle='#122537';ctx.lineWidth=.95;ctx.stroke(contours);
    ctx.strokeStyle='#8b1a1a';ctx.lineWidth=1.8;ctx.stroke(zero);
  }
  return canvas;
}

export function renderTerrain(parent,{id,open}) {
  const key=Object.hasOwn(TERRAIN,id)?id:'moon', map=TERRAIN[key];
  let grid=null, mode='relief', marker=null;
  const backgrounds=new Map();
  const modes=[['relief','Terrain relief'],['height','Elevation colours'],['contour','Contour lines']];
  const panel=el('div',{class:'observe-card'});
  const modeButtons=modes.map(([value,label])=>button(label,()=>{mode=value;paint();},{'aria-pressed':String(value===mode)}));
  const canvas=el('canvas',{width:GRID.width,height:GRID.height,role:'img','aria-label':'Global '+map.name+' topography, north at top'});
  const ctx=canvas.getContext('2d');
  const readout=el('p',{class:'observe-readout','aria-live':'polite'},'Tap the map or choose a landmark to sample its elevation.');
  const status=el('p',{role:'status'},'Loading the elevation grid…');
  const legend=el('div',{class:'terrain-legend'});
  const labels=el('div',{class:'terrain-axis','aria-hidden':'true'},el('span',{},'180° W'),el('span',{},'0°'),el('span',{},'180° E'));
  const tools=el('div',{class:'observe-controls terrain-modes','aria-label':'Map layers',role:'group'},modeButtons);
  const sample=(lat,lon,title)=>{
    if(!grid)return;
    marker={lat,lon};
    const coord=(n,plus,minus)=>Math.abs(n).toFixed(1)+'° '+(n<0?minus:plus);
    readout.textContent=title+': '+metres(mapValue(grid,lat,lon))+' · '+coord(lat,'N','S')+', '+coord(lon,'E','W');
    paint();
  };
  function paint(){
    if(!grid||!ctx)return;
    if(!backgrounds.has(mode))backgrounds.set(mode,makeBackground(grid,map,mode));
    const bg=backgrounds.get(mode);
    if(!bg){status.textContent='This browser cannot draw a map.';return;}
    ctx.drawImage(bg,0,0);
    if(marker){
      const x=(marker.lon+180)*2,y=(90-marker.lat)*2;
      ctx.lineWidth=3;ctx.strokeStyle='#070e21';ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.stroke();
      ctx.lineWidth=2;ctx.strokeStyle='#fff9cf';ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.stroke();
    }
    modeButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(modes[i][0]===mode)));
    legend.dataset.layer=mode;
    legend.replaceChildren(...(mode==='relief'?[el('span',{},'Shading exaggerates slopes to make landforms visible; it is not a photograph.')]:[
      el('div',{class:'terrain-gradient','aria-hidden':'true'}),
      el('div',{class:'terrain-axis'},el('span',{},metres(map.min)+' or lower'),el('span',{},metres(map.max)+' or higher')),
      mode==='contour'?el('span',{},'Lines every '+metres(map.interval)+'; thick red line = 0 m. Blue means lower ground, not water.'):el('span',{},'Blue means lower ground, not water.')
    ].filter(Boolean)));
    canvas.setAttribute('aria-label',map.name+' '+modes.find(x=>x[0]===mode)[1]+', a global map with north at the top');
  }
  canvas.addEventListener('click',e=>{
    const r=canvas.getBoundingClientRect();
    sample(clamp(90-(e.clientY-r.top)/r.height*180,-90,90),clamp((e.clientX-r.left)/r.width*360-180,-180,179.999),'Selected point');
  });
  const landmarks=map.sites.map(([name,lat,lon])=>button(name,()=>sample(lat,lon,name+' sample'),{disabled:true}));
  // A full keyboard is intentional: some mobile numeric keypads lack a minus key.
  const numeric=()=>el('input',{type:'text',value:0,required:true,maxlength:18,autocomplete:'off',spellcheck:'false'});
  const lat=numeric(),lon=numeric();
  const coordinateError=el('p',{role:'status',class:'observe-caption'});
  const signed=input=>{
    const text=input.value.trim().replace('−','-').replace(',','.');
    return /^[+-]?(?:[0-9]+(?:[.][0-9]*)?|[.][0-9]+)$/.test(text)?Number(text):NaN;
  };
  const submit=el('button',{class:'button',type:'submit',disabled:true},'Sample coordinates');
  const coordinates=el('form',{class:'observe-controls terrain-coordinate',onsubmit:e=>{
    e.preventDefault();
    if(!grid)return;
    const latitude=signed(lat),longitude=signed(lon);
    if(!Number.isFinite(latitude)||Math.abs(latitude)>90){coordinateError.textContent='Enter a latitude from −90° to 90°.';lat.focus();return;}
    if(!Number.isFinite(longitude)||Math.abs(longitude)>180){coordinateError.textContent='Enter a longitude from −180° to 180°.';lon.focus();return;}
    coordinateError.textContent='';
    sample(latitude,longitude===180?-180:longitude,'Entered coordinates');
  }},el('label',{},'Latitude (°N)',lat),el('label',{},'Longitude (°E)',lon),submit,coordinateError);
  panel.append(tools,status,canvas,labels,legend,el('div',{class:'observe-controls','aria-label':'Landmarks',role:'group'},landmarks),
    el('details',{class:'grownups'},el('summary',{},'Sample by latitude and longitude'),el('p',{},'Use negative values for south and west.'),coordinates),readout);
  parent.append(el('p',{class:'atlas-strapline'},'PLANETARY CARTOGRAPHY'),
    el('h3',{},map.name+' terrain atlas'),
    el('nav',{class:'observe-controls','aria-label':'Mapped worlds'},Object.entries(TERRAIN).map(([value,item])=>button(item.name,()=>open('terrain',value),{'aria-current':value===key?'page':null}))),
    el('p',{},map.description),panel,
    el('p',{class:'observe-caption'},'Global equirectangular display. Altimetry gridded and partly interpolated by the source, then averaged to 0.5° cells; displayed samples are rounded to 100 m. Zero is the '+map.datum+'. Not for navigation.'),
    el('p',{class:'observe-caption'},'These measured layers are currently available for the Moon and Mars. Other worlds retain their existing illustrations and photos. Gas giants don’t have a solid surface to contour.'),
    el('p',{},el('a',{href:map.source,target:'_blank',rel:'noopener noreferrer'},map.short+' source and credits'), ' · '+map.credit));
  modeButtons.forEach(b=>b.disabled=true);
  if(!ctx){status.textContent='This browser cannot draw a map.';return;}
  load(key).then(data=>{
    grid=data;status.hidden=true;submit.disabled=false;landmarks.forEach(b=>b.disabled=false);modeButtons.forEach(b=>b.disabled=false);
    if(panel.isConnected)paint();
  }).catch(()=>{status.textContent='The map did not load. Try opening this world again, or use the source link below.';});
}
