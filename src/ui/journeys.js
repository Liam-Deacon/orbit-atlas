import {el} from './dom.js';
import {JOURNEYS,missionDate,journeyFrame,journeyPath} from '../data/journeys.js';
import {getEntry} from '../data/catalog.js';
import {missionFindings} from './small-bodies.js';

const svgNS='http://www.w3.org/2000/svg';
function svg(tag, attrs, text){
  const n=document.createElementNS(svgNS,tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  if(text)n.textContent=text;
  return n;
}
const button=(title,onclick,props={})=>el('button',{type:'button',class:'button',onclick,...props},title);

export function renderJourneys(parent,{id,level,open}){
  const key=Object.hasOwn(JOURNEYS,id)?id:'voyager-2', mission=JOURNEYS[key], total=mission.events.length-1;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const detailed=level==='science'||level==='teen';
  const chart=svg('svg',{viewBox:'0 0 660 245',role:'img','aria-label':mission.name+' schematic of chapter order, not positions'});
  const coords=svg('g',{'aria-hidden':'true'});
  for(let i=0;i<113;i++)coords.append(svg('circle',{cx:(i*103.123)%660,cy:(i*79.451)%245,r:i%13===0?1.25:.55,fill:'#bfd9fb',opacity:.19+(i%9)/13}));
  const path=svg('path',{d:journeyPath(mission),fill:'none',stroke:mission.accent,'stroke-width':2,'stroke-dasharray':'5 6',opacity:.72});
  const travelled=svg('path',{fill:'none',stroke:mission.accent,'stroke-width':3,opacity:.95});
  const circles=mission.points.map(([x,y],i)=>svg('g',{}));
  for(const [i,g] of circles.entries()){
    const [x,y]=mission.points[i];
    g.append(svg('circle',{cx:x,cy:y,r:8,fill:'#111e35',stroke:mission.accent,'stroke-width':2}),
      svg('text',{x,y:y+(i%2===0?-22:26),fill:'#d4e8fd','text-anchor':'middle','font-size':mission.events.length>6?13:16,'font-family':'system-ui'},mission.events[i].stop));
  }
  const craft=svg('g',{class:'mission-craft'});
  craft.append(svg('circle',{r:16,fill:mission.accent,opacity:.2}),
    svg('path',{d:'M 12 0 L -8 -7 L -4 0 L -8 7 Z',fill:'#fff2cb',stroke:'#161e35','stroke-width':1.4}));
  chart.append(coords,path,travelled,...circles,craft);
  const slider=el('input',{type:'range',min:0,max:total,step:1,value:0});
  const caption=el('div',{class:'mission-stage','aria-live':'polite','aria-atomic':'true'});
  const milestone=el('ol',{class:'mission-list'});
  const modes=el('div',{class:'observe-controls',role:'group','aria-label':'Journey playback'});
  const ms=detailed?11_000:6500;
  let progress=0,index=-1,frameId=0,playing=false,last=null;
  const dialog=parent.closest('dialog');
  const hidden=()=>{if(document.hidden)stop();};
  const play=button('Play journey',toggle);
  const prev=button('Previous event',()=>move(Math.ceil(progress)-1));
  const next=button('Next event',()=>move(Math.floor(progress)+1));
  const reset=button('Restart',()=>move(0));
  const points=mission.events.map((item,i)=>button(missionDate(item.date)+' · '+item.title,()=>move(i)));
  points.forEach((b,i)=>milestone.append(el('li',{},b,el('p',{class:'observe-caption'},mission.events[i].plain),detailed&&el('p',{class:'observe-caption'},mission.events[i].science))));
  modes.append(play,prev,next,reset);
  function controls(){
    const label=playing?'Pause journey':progress===total?'Replay journey':'Play journey';
    if(play.textContent!==label)play.textContent=label;
    prev.setAttribute('aria-disabled',String(progress===0));next.setAttribute('aria-disabled',String(progress===total));
  }
  function paint(){
    const f=journeyFrame(mission,progress);
    craft.setAttribute('transform','translate('+f.x+' '+f.y+')');
    const t=progress-f.index;
    const [a,j]=mission.points[f.index], [b,k]=mission.points[Math.min(f.index+1,total)];
    const dx=t*(b-a);
    travelled.setAttribute('d',journeyPath(mission,f.index)+(t>0?' C '+[a+dx/3,j,a+2*dx/3,j+t*t*(k-j),f.x,f.y].join(' '):''));
    if(index!==f.index){
      index=f.index;
      const event=mission.events[index], date=missionDate(event.date);
      caption.replaceChildren(el('time',{datetime:event.date},date),el('h4',{},event.title),el('p',{},event.plain),...(detailed?[el('p',{class:'observe-caption'},event.science)]:[]));
      slider.value=String(index);
      slider.setAttribute('aria-valuetext',date+' · '+event.title);
      points.forEach((b,i)=>i===index?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
    }
    controls();
  }
  function stop(){
    playing=false; last=null;
    if(frameId)cancelAnimationFrame(frameId);frameId=0;
    document.removeEventListener('visibilitychange',hidden);dialog?.removeEventListener('close',stop);
    controls();
  }
  function move(i){
    stop();progress=Math.max(0,Math.min(total,i));paint();
  }
  function tick(now){
    if(!playing)return;
    if(!chart.isConnected||document.hidden||(dialog&&!dialog.open)){stop();return;}
    if(last===null)last=now;
    const delta=now-last;
    if(motion.matches){
      if(delta>=ms){progress=Math.min(total,Math.floor(progress)+1);last=now;}
    } else {
      progress=Math.min(total,progress+Math.min(delta,40)/ms);last=now;
    }
    paint();
    if(progress===total){stop();return;}
    frameId=requestAnimationFrame(tick);
  }
  function toggle(){
    if(playing){stop();return;}
    if(progress===total)move(0);
    playing=true;
    document.addEventListener('visibilitychange',hidden);
    dialog?.addEventListener('close',stop);
    controls();frameId=requestAnimationFrame(tick);
  }
  slider.addEventListener('input',()=>move(Number(slider.value)));
  const card=el('div',{class:'observe-card'},el('div',{class:'mission-chart'},chart),modes,
    el('label',{class:'mission-slider'},'Jump between mission events',slider),caption);
  parent.append(el('p',{class:'atlas-strapline'},'FLIGHT DIRECTOR'),el('h3',{},'Spacecraft journeys'),
    el('nav',{class:'observe-controls','aria-label':'Choose spacecraft'},
      Object.entries(JOURNEYS).map(([value,item])=>button(item.name,()=>open('journeys',value),{'aria-current':value===key?'page':null}))),
    el('h4',{},mission.tagline),card,
    el('p',{class:'observe-caption'},'This animated diagram shows the order of real events, not a flight path, live position, distance or speed. Chapters take equal time in playback. Day-level dates use UTC. '+mission.transition),
    ...missionFindings(key,{level,open,nameOf:id=>getEntry(id).name}),
    el('details',{class:'grownups'},el('summary',{},'Read the full event list'),milestone),
    el('ul',{},mission.sources.map(([label,url])=>el('li',{},el('a',{href:url,target:'_blank',rel:'noopener noreferrer'},label)))));
  paint();
}
