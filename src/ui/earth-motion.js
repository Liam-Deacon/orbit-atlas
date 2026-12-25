import {el} from './dom.js';
import {EARTH_MOTION_SOURCES,PIECES,PLATE_STOPS,WEATHER_LABS,plateFrame} from '../data/encyclopedia/earth-motion.js';
import './earth-motion.css';

const button=(title, onclick, attrs={})=>el('button',{type:'button',class:'button',onclick,...attrs},title);
const source=(key)=>{const {label,url}=EARTH_MOTION_SOURCES[key];return el('a',{href:url,target:'_blank',rel:'noopener noreferrer'},label)};
const escapeNumber=x=>Number(x).toFixed(1);
let serial=0;
const stars=Array.from({length:45},(_,i)=>`<circle cx="${(39+i*211)%860}" cy="${(17+i*53)%440}" r="${i%8===0?1.6:.7}" opacity="${.2+(i%6)/15}"/>`).join('');
function hero(wrap, label, paint, footer){
  const figure=el('figure',{class:'earth-motion__hero'},wrap,el('figcaption',{},footer));
  const host=el('div',{class:'earth-motion__screen'});
  wrap.append(host);
  const id='earthMotion'+(++serial);
  host.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 460" role="img" aria-label="${label}"><defs><radialGradient id="${id}sea" cx="43%" cy="36%" r="67%"><stop stop-color="#184b72"/><stop offset=".7" stop-color="#0b2f53"/><stop offset="1" stop-color="#061932"/></radialGradient><clipPath id="${id}crop"><rect x="23" y="27" width="814" height="406" rx="132"/></clipPath></defs><rect width="860" height="460" fill="#060f23"/><g fill="#a5c9fc">${stars}</g><rect x="23" y="27" width="814" height="406" rx="132" fill="url(#${id}sea)" stroke="#5083a8" stroke-width="2"/><g class="earth-motion__draw" clip-path="url(#${id}crop)">${paint}</g></svg>`;
  return {figure,draw:host.querySelector('.earth-motion__draw')};
}

function player(node, render, {duration=16, max=1000, start=0, loop=false, label}){
  let current=start, raf=null, previous=null;
  const slider=el('input',{type:'range',min:0,max,step:1,value:start,'aria-label':label});
  const play=button('▶ Play',()=>raf===null?begin():stop());
  const shell=el('div',{class:'earth-motion__transport'},play,slider);
  function set(value){current=Math.max(0,Math.min(max,value));slider.value=Math.round(current);render(current/max);}
  function stop(){
    if(raf!==null)cancelAnimationFrame(raf);
    raf=null;previous=null;play.textContent='▶ Play';
  }
  function tick(t){
    if(!node.isConnected || !node.closest('dialog[open]') || document.hidden){stop();return;}
    if(previous!==null) {
      const next=current+Math.min(t-previous,80)*max/(duration*1000);
      if(next>=max && !loop){set(max);stop();return;}
      set(next%max);
    }
    previous=t;raf=requestAnimationFrame(tick);
  }
  function begin(){if(current>=max)set(0);play.textContent='⏸ Pause';raf=requestAnimationFrame(tick);}
  slider.addEventListener('input',()=>{stop();set(Number(slider.value));});
  return {shell,set,stop,get value(){return current;}};
}
const controls=(...args)=>el('div',{class:'atlas-library__nav earth-motion__buttons'},...args);

export function renderDrift(parent,{level,open}){
  const viz=el('div');
  const big=(level==='teen'||level==='science');
  const tags=big?PIECES.map(([id,name])=>`<text data-label="${id}" fill="#f3faff" stroke="#102236" stroke-width="3" paint-order="stroke" font-size="15" text-anchor="middle">${name}</text>`).join(''):'';
  const shapes=PIECES.map(([id,name,color,path])=>`<g data-land="${id}" aria-label="${name}"><path d="${path}" fill="${color}" stroke="#152a3c" stroke-width="2"/><path d="${path}" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1" transform="scale(.85)"/></g>`).join('');
  const latitudes=[81,154,230,306,379].map(y=>`<path d="M23 ${y}H837" stroke="#8bcbec" opacity="${y===230?.27:.14}" stroke-dasharray="5 7"/>`).join('');
  const {figure,draw}=hero(viz,'Animated schematic of continental drift from Pangaea to today',latitudes+shapes+tags,'Schematic, not a palaeogeographic reconstruction. Land shapes, positions and motion between dates are simplified.');
  const land=[...draw.querySelectorAll('[data-land]')], names=[...draw.querySelectorAll('[data-label]')];
  const mapPic=el('img',{width:960,height:480,decoding:'async'});
  const mapFigure=el('figure',{class:'earth-motion__hero earth-motion__map',hidden:true},mapPic,
    el('figcaption',{},'Maps are scientific reconstructions, not photographs. Selected snapshots from ',
      source('atlas'), ' (2016, v3), ',source('license'),'. Resized and converted to WebP.'));
  let maps=false;
  const animationButton=button('Moving continents',()=>choose(false),{'aria-pressed':'true'});
  const mapsButton=button('Scientific maps',()=>choose(true),{'aria-pressed':'false'});
  function choose(next){
    p.stop(); maps=next; figure.hidden=next;mapFigure.hidden=!next;
    animationButton.setAttribute('aria-pressed',String(!next));
    mapsButton.setAttribute('aria-pressed',String(next));
    previous=-1;p.set(p.value);
  }
  const ageLabel=el('span',{class:'earth-motion__tag'}), title=el('h4'), little=el('p'), detail=el('p',{class:'earth-motion__detail'});
  const picks=PLATE_STOPS.map(({ma})=>button(ma===0?'Today':ma+' Ma',()=>{p.stop();p.set(240-ma);}));
  let previous=-1;
  function render(t){
    const age=240*(1-t);
    plateFrame(age).forEach(([x,y,r],i)=>{
      land[i].setAttribute('transform',`translate(${escapeNumber(x)} ${escapeNumber(y)}) rotate(${escapeNumber(r)})`);
      if(names[i]){names[i].setAttribute('x',escapeNumber(x));names[i].setAttribute('y',escapeNumber(y+(i===3?-38:i===4?26:0)));}
    });
    const stamp=Math.round(age);
    const text=stamp===0?'Today':stamp+' million years ago';

    const i=PLATE_STOPS.reduce((idx,x,n)=>age<=x.ma+.1?n:idx,0);
    const shown=maps?(PLATE_STOPS[i].ma===0?'Today':PLATE_STOPS[i].ma+' million years ago · map snapshot'):text;
    if(ageLabel.textContent!==shown)ageLabel.textContent=shown;
    if(i!==previous){
      previous=i;const stop=PLATE_STOPS[i];
      if(maps){
        mapPic.alt=stop.ma===0?'PALEOMAP map of Earth today':'PALEOMAP reconstruction of Earth '+stop.ma+' million years ago';
        mapPic.src=import.meta.env.BASE_URL+'earth-maps/'+String(stop.ma).padStart(3,'0')+'.webp';
      }
      title.textContent=stop.title;little.textContent=stop.little;detail.textContent=stop.detail;
      picks.forEach((b,j)=>b.setAttribute('aria-pressed',j===i?'true':'false'));
    }
  }
  const p=player(parent,render,{duration:26,max:240,label:'Continental drift timeline from 240 million years ago to today'});
  parent.append(el('p',{class:'atlas-strapline'},'AMBIENT EARTH · DEEP TIME'),el('h3',{},'Pangaea to today'),
    el('p',{},'Drag the timeline or press play. Can you spot India moving towards Asia?'),controls(animationButton,mapsButton),figure,mapFigure,p.shell,
    controls(...picks),el('div',{class:'earth-motion__story'},ageLabel,title,little,level!=='little'&&detail,
    el('p',{class:'earth-motion__sources'},source('plates'),' · ',source('evidence'))),
    controls(button('Explore Earth’s weather',()=>open('earth-history','weather')),button('Why plates move',()=>open('earth-science','plates')),button('Back to Earth History',()=>open('earth-history'))));
  p.set(0);
}

function cycloneGraphic(t,south){
  const phase=Math.min(3,Math.floor(t*4)), life=Math.min(1,t*4), a=phase===3?Math.max(.42,1-(t-.75)*2):.48+life/2;
  const cx=324+395*t, cy=257-58*t, spin=(south?1:-1)*790*t;
  const bands=Array.from({length:6},(_,i)=>`<path d="M19 5C47 -27 95 -22 116 12S125 78 80 112" transform="rotate(${i*60})" fill="none" stroke="#c1edff" stroke-width="${phase===0?7:17}" stroke-linecap="round" opacity="${.36+(i%4)*.11}"/>`).join('');
  const sparks=Array.from({length:24},(_,i)=>{const w=i*2.4+t*(south?1:-1)*14,r=30+i*4;return `<circle cx="${escapeNumber(Math.cos(w)*r)}" cy="${escapeNumber(Math.sin(w)*r)}" r="${3+i%5}" fill="#eff9fb" opacity=".72"/>`}).join('');
  return `<path d="M600 20H860V466H699l-15-45 12-58-38-53 15-39-34-61 17-44-25-42z" fill="#6da170" stroke="#a2c98c" stroke-width="3"/><ellipse cx="275" cy="288" rx="187" ry="111" fill="#fe864c" opacity=".16"/><text x="165" y="367">Warm ocean</text><text x="696" y="122">Land</text><path d="M324 257L719 199" stroke="#bdd7ed" stroke-width="2" stroke-dasharray="6 10" opacity=".38"/><g transform="translate(${escapeNumber(cx)} ${escapeNumber(cy)}) scale(${a.toFixed(3)}) rotate(${escapeNumber(spin)})">${phase>0?bands:''}${sparks}${phase===2?'<circle r="16" fill="#0a2440" stroke="#f3fbff" stroke-width="3"/>':''}</g>`;
}

function frontGraphic(t){
  const center=167+465*t;
  const drops=Array.from({length:28},(_,i)=>{
    const x=center-87+(i*23)%174,y=151+((i*33+t*750)%195);
    return `<path d="M${escapeNumber(x)} ${escapeNumber(y)}l-4 13" stroke="#74d6ff" stroke-width="3" opacity=".7"/>`;
  }).join('');
  const clouds=[-91,-64,-35,0,33,74].map((dx,i)=>`<ellipse cx="${center+dx}" cy="${138-(i%3)*14}" rx="${31+i%2*11}" ry="${18+(i%3)*5}" fill="#d8eafa" opacity=".92"/>`).join('');
  return `<rect x="0" y="180" width="860" height="230" fill="#ba7655" opacity=".31"/><path d="M0 153C${center-160} 173 ${center-70} 275 ${center+48} 386H0Z" fill="#4b9cd4" opacity=".83"/><path d="M0 386H860" stroke="#b9d181" stroke-width="9"/><path d="M${center+115} 303Q${center+124} 249 ${center+53} 179l15 7m-15-7 6 20" fill="none" stroke="#ffcb90" stroke-width="6" stroke-linecap="round"/>${t>.14?clouds:''}${t>.26&&t<.89?drops:''}<text x="67" y="343">Cold air</text><text x="651" y="341">Warm, moist air</text>`;
}
function windsGraphic(t){
  const bands=[['Polar easterlies',72,-1,'#a4ccfe'],['Westerlies',127,1,'#71dfd0'],['Trade winds',189,-1,'#ffca82'],['Trade winds',267,-1,'#ffca82'],['Westerlies',329,1,'#71dfd0'],['Polar easterlies',389,-1,'#a4ccfe']];
  return `<path d="M0 230h860" stroke="#dceaee" opacity=".5" stroke-dasharray="6 9"/><text x="425" y="226" text-anchor="middle">Equator</text>`+bands.map(([name,y,dir,color],i)=>`<path d="M40 ${y}h780" stroke="${color}" stroke-width="37" opacity=".12"/>`+
    Array.from({length:8},(_,j)=>{const x=((j*119+dir*t*595+i*51)%960+960)%960-45,dy=((i%3!==1)!==(i>2)?1:-1)*10;return `<path d="M${escapeNumber(x)} ${y+3}q${dir*16} 0 ${dir*41} ${dy}m${-dir*10} -7l${dir*10} 7 ${-dir*10} 7" fill="none" stroke="${color}" stroke-linecap="round" stroke-width="3.5"/>`}).join('')+
    `<text x="430" y="${y+16}" text-anchor="middle">${name}</text>`).join('');
}

export function renderWeather(parent,{level,open}){
  let mode='cyclone', south=false, oldPhase='', lastT=0;
  const viz=el('div');
  const {figure,draw}=hero(viz,'Animated teaching models of storms, cold fronts and winds','','Illustrated models, not live weather or a forecast. The cold front is a side view; hurricane and wind directions are viewed from above, with north up.');
  const modes=Object.keys(WEATHER_LABS).map(key=>button(WEATHER_LABS[key].label,()=>setMode(key),{'aria-pressed':key===mode?'true':'false'}));
  const hemisphere=el('select',{'aria-label':'Cyclone hemisphere'},el('option',{value:'north'},'Northern Hemisphere'),el('option',{value:'south'},'Southern Hemisphere'));
  const hemisphereLabel=el('label',{class:'earth-motion__hemisphere'},'Storm location ',hemisphere);
  hemisphere.addEventListener('change',()=>{south=hemisphere.value==='south';drawWeather(lastT);});
  const title=el('h4'),little=el('p'),detail=el('p',{class:'earth-motion__detail'}),src=el('p',{class:'earth-motion__sources'});
  function drawWeather(t){
    lastT=t;
    const phase=Math.min(3,Math.floor(t*4)),lab=WEATHER_LABS[mode], key=mode+phase;
    draw.innerHTML=mode==='cyclone'?cycloneGraphic(t,south):mode==='front'?frontGraphic(t):windsGraphic(t);
    if(key!==oldPhase){
      oldPhase=key;title.textContent=lab.phases[phase];little.textContent=lab.little[phase]||lab.little[0];detail.textContent=lab.detail;src.replaceChildren(source(lab.source));
    }
  }
  function setMode(key){
    p.stop();mode=key;oldPhase='';hemisphereLabel.hidden=key!=='cyclone';
    modes.forEach((b,i)=>b.setAttribute('aria-pressed',Object.keys(WEATHER_LABS)[i]===key?'true':'false'));
    p.set(0);
  }
  const p=player(parent,drawWeather,{duration:18,label:'Weather animation progress'});
  parent.append(el('p',{class:'atlas-strapline'},'AMBIENT EARTH · WEATHER'),el('h3',{},'Weather in motion'),
    el('p',{},'Choose an experiment, then play or drag to see what changes.'),
    controls(...modes),hemisphereLabel,figure,p.shell,el('div',{class:'earth-motion__story'},title,little,level!=='little'&&detail,src),
    controls(button('Watch the continents move',()=>open('earth-history','drift')),button('How storms work',()=>open('earth-science','cyclones')),button('Back to Earth History',()=>open('earth-history'))));
  p.set(0);
}
