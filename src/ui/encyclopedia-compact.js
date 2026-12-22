import { CATALOG, LEVELS, readingTier } from '../data/catalog.js';
import { objectScience } from '../data/science-reading.js';
import { TERRAIN } from '../data/terrain.js';
import { renderTerrain } from './terrain.js';
import { renderJourneys } from './journeys.js';
import './observing.css';
import { EARTH_STAGES, LIFE } from '../data/encyclopedia/earth.js';
import { getCreature, livedText } from '../data/encyclopedia/creatures.js';
import { SOURCES } from '../data/encyclopedia/sources.js';
import { PLANETS } from '../data/encyclopedia/planets.js';
import { STARS, STAR_SETS } from '../data/encyclopedia/stars.js';
import { GALAXIES, GALAXY_SETS } from '../data/encyclopedia/galaxies.js';
import { NEBULAE, BLACK_HOLES, IDEAS } from '../data/encyclopedia/wonders.js';
import { drawGlobe, drawCutaway, drawStarSize } from '../art/diagrams.js';
import { PLANET_DETECTIVES } from '../data/planet-detectives.js';
import { EARTH_SCENES } from '../art/earth-scenes.js';
import { GALAXY_SCENES, NEBULA_SCENES, HOLE_SCENES, IDEA_SCENES } from '../art/sky-scenes.js';
import { SKY_TOURS } from '../data/encyclopedia/sky-tours.js';
import { STORY_SCENES } from '../art/story-scenes.js';
import { kit } from '../art/kit.js';
import { earthClock } from './earth-clock.js';
import { missionFigure } from './mission-photos.js';
import { MISSION_PHOTOS } from '../data/mission-photos.js';
import { renderDrift, renderWeather } from './earth-motion.js';
import { renderScience } from './science-labs.js';
import { el } from './dom.js';

const cosmos = Object.assign({}, GALAXY_SCENES, NEBULA_SCENES, HOLE_SCENES, IDEA_SCENES);
const links = (urls) => el('ul', {}, urls.map(({title,url}) => el('li', {}, el('a', {href:url,target:'_blank',rel:'noopener noreferrer'}, title))));
const tabs = [['planets','Planets'],['earth-history','Earth History'],['stars','Stars'],['galaxies','Galaxies'],['more','More Space'],['science','Science Lab'],['terrain','Terrain Maps'],['journeys','Spacecraft Journeys'],['images','Image Gallery']];
const articles = Object.fromEntries(CATALOG.map(e=>[e.id,e]));
for (const [group, collection] of [['star',STARS],['galaxy',GALAXIES],['nebula',NEBULAE],['blackhole',BLACK_HOLES],['idea',IDEAS]]) {
  for (const extra of collection) {
    const entry = articles[extra.id];
    articles[extra.id] = {...entry, ...extra, group, artOnly: !entry, introHistory: entry?.history};
  }
}
const value = (number) => number.toLocaleString('en-GB',{maximumSignificantDigits:5});

function sceneFigure(table,id,description, caption=description) {
  if(!table[id])return null;
  const k=kit('exhibit-'+id), pane=el('div');
  pane.innerHTML=k.wrap(table[id](k),{alt:description});
  return el('figure',{class:'mission-photo'},pane,el('figcaption',{},el('span',{class:'mission-photo__type'},'Illustration • not to scale'),el('p',{},caption)));
}

export function installEncyclopedia({ getLevel, setLevel, visit, visitStory }) {
  const dialog=el('dialog',{class:'dialog atlas-library','aria-labelledby':'atlas-library-title'});
  const heading=el('h2',{id:'atlas-library-title'},'Orbit Encyclopedia');
  const body=el('div',{class:'dialog__body'});
  const close=el('button',{type:'button',class:'round','aria-label':'Close encyclopedia',onclick:()=>dismiss()},'×');
  const head=el('div',{class:'dialog__head'},heading,close);
  dialog.append(head,body);
  document.body.append(dialog);
  let oldHash='', originFocus=null;
  const path = () => /^#encyclopedia(?:\/([^/?#]+))?(?:\/([^/?#]+))?$/.exec(location.hash);
  function dismiss() { history.replaceState(null,'',location.pathname+location.search+oldHash); dialog.close(); }
  dialog.addEventListener('cancel', (ev)=>{ev.preventDefault();dismiss();});
  dialog.addEventListener('close',()=>originFocus?.isConnected&&originFocus.focus());
  function open(category='planets', id='') {
    if(!dialog.open){oldHash=path()?'':location.hash;originFocus=document.activeElement;dialog.showModal();}
    const url='#encyclopedia/'+category+(id?'/'+id:'');
    if(location.hash!==url)history.replaceState(null,'',url);
    render(category,id);
  }
  const readLocation=()=>{const m=path();if(m)open(m[1]||'planets',m[2]||'');else if(dialog.open)dialog.close();};
  window.addEventListener('popstate',readLocation);
  window.addEventListener('hashchange',readLocation);
  const button=(t,fn,p={})=>el('button',{type:'button',class:'button',onclick:fn,...p},t);
  function render(category,id){
    if(!tabs.some(([t])=>t===category))category='planets';
    const nav=el('nav',{class:'atlas-library__nav','aria-label':'Encyclopedia sections'},tabs.map(([key,title])=>button(title,()=>open(key),{'aria-current':category===key?'page':null})));
    const age=el('select',{'aria-label':'Encyclopedia reading age',onchange:(event)=>{
      const scroll=body.scrollTop; setLevel(event.target.value); render(category,id); body.scrollTop=scroll; body.querySelector('[aria-label="Encyclopedia reading age"]')?.focus();
    }},LEVELS.map(({id:value,ages,name})=>el('option',{value, selected:getLevel()===value},ages??name)));
    const content=el('section');
    body.replaceChildren(nav,el('label',{class:'atlas-library__age'},'Reading mode ',age),content);
    body.scrollTop=0;
    if(category==='terrain'){renderTerrain(content,{id,open});return;}
    if(category==='journeys'){renderJourneys(content,{id,level:getLevel(),open});return;}
    if(category==='earth-history'){
      if(id==='drift'){renderDrift(content,{level:getLevel(),open});return;}
      if(id==='weather'){renderWeather(content,{level:getLevel(),open});return;}
      renderEarth(content,id);return;
    }
    if(category==='science'){
      renderScience(content,{id,level:getLevel(),open,
        showDetail:()=>{setLevel('science');render(category,id);body.querySelector('[aria-label="Encyclopedia reading age"]')?.focus();},
        showMoonTour:()=>{dismiss();visitStory('moon-origin');}});
      return;
    }
    if(category==='images'){renderImages(content,id);return;}
    const tour=SKY_TOURS[category];
    if(tour&&tour.pages.some(([key])=>key===id)){renderSkyTour(content,category,tour,id);return;}
    if(id && articles[id]){renderArticle(content,articles[id],category);return;}
    const name=tabs.find(([key])=>key===category)[1];
    const search=el('input',{type:'search','aria-label':'Search '+name,placeholder:'Find a topic…'});
    const results=el('div',{'aria-live':'polite'});
    content.append(el('h3',{},name),tour&&button(tour.title+' · Illustrated tour',()=>open(category,tour.pages[0][0])),search,results);
    const items=Object.values(articles).filter(e=>category==='planets'?e.group==='planet':category==='stars'?['star','nebula'].includes(e.group):category==='galaxies'?e.group==='galaxy':!['planet','star','nebula','galaxy'].includes(e.group));
    const draw=()=>{
      const words=search.value.trim().toLocaleLowerCase().split(/\s+/);
      const query=words.map(word=>word.replace(/[^a-z0-9]/g,'')).filter(Boolean);
      const shown=items.filter(e=>{
        const combined=[e.name,e.id,e.kind,e.line,e.sky].join(' ').toLocaleLowerCase();
        const joined=combined.replace(/[^a-z0-9]/g,'');
        return query.every(word=>joined.includes(word));
      });
      if(!shown.length){results.replaceChildren(el('p',{},'No matching topics.'));return;}
      const cards=(list)=>el('div',{class:'atlas-library__cards'},list.map(e=>button(e.name,()=>open(category,e.id))));
      const sections=category==='stars'?STAR_SETS:category==='galaxies'?GALAXY_SETS:[];
      const grouped=sections.map(set=>{
        const list=shown.filter(e=>e.set===set.id);
        return list.length?el('section',{},el('h4',{},set.name),el('p',{},set.text),cards(list)):null;
      });
      const loose=shown.filter(e=>!sections.some(set=>set.id===e.set));
      results.replaceChildren(...grouped.filter(Boolean),...(loose.length?[cards(loose)]:[]));
    };
    search.addEventListener('input',draw);draw();
  }
  function renderImages(parent,id){
    parent.append(el('h3',{},'Image Gallery'),
      el('p',{},'Real mission images and original illustrations, all served with the atlas. Tap a mission image to open it larger.'),
      el('div',{class:'atlas-library__nav'},
        button('Mission photos and mosaics',()=>open('images','photos'),{'aria-current':id!=='drawings'?'page':null}),
        button('Original illustrations',()=>open('images','drawings'),{'aria-current':id==='drawings'?'page':null})));
    if(id==='drawings'){
      parent.append(el('p',{},'These original drawings explain ideas. They are not photographs or simulations.'),
        el('div',{class:'atlas-library__nav'},
          button('All 17 Earth scenes',()=>open('earth-history')),
          button('All Sun illustrations',()=>{dismiss();visitStory('sun-future');}),
          button('All Moon illustrations',()=>{dismiss();visitStory('moon-origin');}),
          button('Star tour',()=>open('stars','star-birth')),
          button('Galaxy tour',()=>open('galaxies','galaxy-home'))),
        el('div',{class:'lab-gallery-grid'},
          sceneFigure(STORY_SCENES,'moon-impact','An artist’s reconstruction of a giant collision.'),
          sceneFigure(EARTH_SCENES,'cretaceous','T. rex and Triceratops in a reconstruction of the late Cretaceous.'),
          sceneFigure(STORY_SCENES,'sun-red-giant','A diagram of the swollen red-giant Sun.'),
          sceneFigure(GALAXY_SCENES,'whirlpool','A diagram of the Whirlpool and its companion.')));
      return;
    }
    const labels={
      'apollo-anorthosite':'Apollo 15: sample 15415','genesis-rock':'Studying a Moon rock','lunar-far-side':'Far side of the Moon',
      earth:'Earth: Blue Marble',mercury:'Mercury',venus:'Venus',mars:'Mars',jupiter:'Jupiter',saturn:'Saturn',uranus:'Uranus',neptune:'Neptune',
      'cosmic-cliffs':'Cosmic Cliffs',andromeda:'Andromeda',sirius:'Sirius',betelgeuse:'Betelgeuse',whirlpool:'Whirlpool Galaxy',
    };
    const keyOrder=['apollo-anorthosite','genesis-rock','lunar-far-side',...Object.keys(MISSION_PHOTOS).filter(k=>!['apollo-anorthosite','genesis-rock','lunar-far-side'].includes(k))];
    parent.append(el('div',{class:'lab-gallery-grid'},keyOrder.map(key=>
      el('section',{},el('h4',{},labels[key]??key),missionFigure(key)))));
  }
  function renderSkyTour(parent,category,tour,id){
    const i=tour.pages.findIndex(([key])=>key===id), [,title,little,more]=tour.pages[i];
    parent.append(el('p',{class:'atlas-strapline'},tour.title+' · '+(i+1)+' / '+tour.pages.length),
      el('h3',{},title),sceneFigure(STORY_SCENES,id,'Illustration: '+title),
      el('p',{},little),getLevel()!=='little'&&el('p',{},more), el('div',{class:'atlas-library__nav'},
        button('‹ Previous',()=>open(category,tour.pages[i-1][0]),{disabled:i===0}),
        i<tour.pages.length-1?button('Next ›',()=>open(category,tour.pages[i+1][0])):button('Back to the atlas',()=>open(category))),
      links(tour.sources));
  }
  function renderEarth(parent,id){
    const i=Math.max(0,EARTH_STAGES.findIndex(x=>x.id===id)), e=EARTH_STAGES[i], level=getLevel();
    const controls=el('div',{class:'atlas-library__nav'},
      button('‹ Previous',()=>open('earth-history',EARTH_STAGES[i-1].id),{disabled:i===0}),
      button('Next ›',()=>open('earth-history',EARTH_STAGES[i+1].id),{disabled:i===EARTH_STAGES.length-1}));
    const select=el('select',{'aria-label':'Choose an Earth chapter',onchange:event=>open('earth-history',event.target.value)},
      EARTH_STAGES.map(x=>el('option',{value:x.id,selected:x.id===e.id},x.name)));
    const mainPicture=sceneFigure(EARTH_SCENES,e.scenes[0].id,e.scenes[0].alt,e.scenes[0].caption);
    parent.append(el('div',{class:'atlas-library__nav'},
      button('Pangaea to today',()=>open('earth-history','drift')),
      button('Weather in motion',()=>open('earth-history','weather'))));
    parent.append(el('p',{class:'atlas-strapline'},'EARTH HISTORY · '+(i+1)+' / '+EARTH_STAGES.length),
      el('h3',{},e.name),el('p',{},e.when),mainPicture,
      el('label',{},'Jump to a time: ',select),controls,
      el('p',{},e[readingTier(level)]),el('h4',{},'Why did Earth change?'),el('p',{},level==='little'?e.why.little:e.why.more),
      el('h4',{},LIFE[e.life.level].name),el('p',{},e.life.text));
    for(const id of e.animals) {
      const c=getCreature(id);
      parent.append(el('details',{class:'grownups'},el('summary',{},c.name),
        el('p',{},c.kind+' · '+c.size),el('p',{},c.fact),level!=='little'&&el('p',{},livedText(c))));
    }
    for(const s of e.scenes.slice(1)) {
      parent.append(sceneFigure(EARTH_SCENES,s.id,s.alt,s.caption));
    }
    parent.append(earthClock(e.from),el('details',{class:'grownups',open:level!=='little'},
      el('summary',{},'How did the planet itself look?'),
      sceneFigure({world:k=>drawGlobe(k,e.globe)},'world','Approximate model of Earth’s surface during this chapter.'),
      el('dl',{class:'facts'},e.world.map(([key,val])=>el('div',{},el('dt',{},key),el('dd',{},val)))),
      el('h4',{},'How do we know?'),el('p',{},e.evidence.text),links(e.sources)),
      el('p',{},'These are reconstructions, not photos. Colours are imagined, and some pictures combine examples from different habitats.'));
    if(e.id==='today')parent.append(missionFigure('earth'));
  }
  function renderArticle(parent,e,category){
    const level=getLevel();
    const text = level==='little'?(typeof e.little==='string'?e.little:e.little?.text):e[readingTier(level)];
    const {fact,evidence}=objectScience(e);
    parent.append(button('Back to '+tabs.find(([key])=>key===category)[1],()=>open(category)),
      el('p',{class:'atlas-strapline'},e.kind||'Sky encyclopedia'),
      el('h3',{},e.name),e.line&&el('p',{},e.line),text&&text!==e.line&&el('p',{},text),
      !e.artOnly&&button('Visit in the sky',()=>{dismiss();visit(e.id);}));
    if(fact)parent.append(el('aside',{class:'object-fact'},el('strong',{},'Cool fact. '),fact));
    if(level==='science'&&evidence)parent.append(el('aside',{class:'science-note'},el('h4',{},'Evidence and interpretation'),el('p',{},evidence)));
    if(TERRAIN[e.id])parent.append(button('Explore elevation maps',()=>open('terrain',e.id)));

    const planet = PLANETS.find(p=>p.id===e.id);
    if(planet) {
      parent.append(el('h4',{},'How this world changed'),el('p',{},planet.line));
      const list=el('div',{class:'planet-chapters'}), stage=el('div',{class:'planet-chapters__stage'});
      const draw=(i)=>{
        const c=planet.history[i];
        if(!c)return;
        const key='history-'+planet.id+'-'+c.id;
        stage.replaceChildren(el('h4',{},c.title),el('p',{},c.when),
          sceneFigure({[key]:k=>drawGlobe(k,c.globe)},key,'Reconstruction of '+e.name+' during this chapter.'),
          el('p',{},c.little),
          ...(level==='little'?[el('details',{class:'grownups'},el('summary',{},'Why and how we know'),el('p',{},c.more),el('p',{},c.evidence.text))]
            :[el('p',{},c.more),el('p',{},'Evidence: '+c.evidence.text)]));
        for(const [j,button] of [...list.children].entries()) button.setAttribute('aria-pressed',String(j===i));
      };
      planet.history.forEach((c,i)=>list.append(button(''+(i+1)+'. '+c.title,()=>draw(i))));
      draw(0);
      parent.append(list,stage,el('details',{class:'grownups'},
        el('summary',{},'What is inside '+e.name+'?'),
        sceneFigure({inside:k=>drawCutaway(k,planet.inside)},'inside','Cutaway drawing of the layers inside '+e.name+'.'),
        el('ul',{},planet.inside.layers.map(l=>el('li',{},el('strong',{},l.name+': '),l.text)))),
        el('details',{class:'grownups'},el('summary',{},'Discoveries and open questions'),
        el('ul',{},planet.discovery.map(([when,text])=>el('li',{},el('strong',{},when+': '),text))),
        el('h4',{},'Still to find out'), el('ul',{},planet.open.map(q=>el('li',{},q)))));
    }
    if(e.id==='earth')parent.append(button('Take the illustrated Earth History tour',()=>open('earth-history')));
    const clue=PLANET_DETECTIVES[e.id];if(clue) parent.append(el('h4',{},clue.clue),el('p',{},clue[readingTier(level)]),links([{title:'Source for this clue',url:clue.source}]));
    const lab={moon:'moon-formation',earth:'planet-interiors',jupiter:'planet-interiors',saturn:'planet-interiors',sun:'stellar-physics'}[e.id]
      || ({star:'stellar-physics',galaxy:'galaxy-redshift',exoplanet:'exoplanet-evidence'})[e.group];
    if(lab)parent.append(button(e.id==='moon'?'Compare Moon formation theories':'Open the Science Lab',()=>open('science',lab)));
    const photo=missionFigure(({ 'carina-nebula':'cosmic-cliffs', moon:'lunar-far-side' })[e.id]??e.id);
    if(photo) parent.append(photo);
    if(cosmos[e.id]) parent.append(sceneFigure(cosmos,e.id,e.alt||'A drawing of '+e.name+' based on astronomical observations.'));
    else if(e.group==='star'&&e.radius&&e.temp) parent.append(sceneFigure({star:k=>drawStarSize(k,e)},'star','Illustrative size and colour comparison with the Sun.'));
    const stats=[...(e.facts??[])];
    for (const [label,key,unit] of [['Distance','distance','light-years'],['Width','width','light-years'],['Radius','radius','Sun radii'],['Surface temperature','temp','K'],['Brightness','light','Suns']]) {
      if(typeof e[key]==='number'&&!stats.some(pair=>pair[0]===label))stats.push([label,value(e[key])+' '+unit]);
    }
    if(e.sky)stats.push(['Where to look',e.sky]);
    if(stats.length)parent.append(el('h4',{},'Fast facts'),el('dl',{class:'facts'},stats.map(([k,v])=>el('div',{},el('dt',{},k),el('dd',{},v)))));
    if(Array.isArray(e.history))parent.append(el('h4',{},'Discovery and exploration'),
      el('ol',{},e.history.map(([when,description])=>el('li',{},el('strong',{},when+': '),description))));
    else if(e.history)parent.append(el('h4',{},'Discovery and exploration'),el('p',{},e.history));
    if(e.open)parent.append(el('h4',{},'What we still don’t know'),el('p',{},e.open));
    const sources=[...((planet?.sources??e.sources)??[SOURCES.galaxies])];if(planet&&!sources.includes(SOURCES.solarSystem))sources.push(SOURCES.solarSystem);
    parent.append(el('h4',{},'Sources'),links(sources));
  }
  return {open,readLocation};
}
