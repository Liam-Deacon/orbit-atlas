import { CATALOG } from '../data/catalog.js';
import { EARTH_STAGES, LIFE } from '../data/encyclopedia/earth.js';
import { getCreature, livedText } from '../data/encyclopedia/creatures.js';
import { SOURCES } from '../data/encyclopedia/sources.js';
import { PLANETS } from '../data/encyclopedia/planets.js';
import { drawGlobe, drawCutaway } from '../art/diagrams.js';
import { PLANET_DETECTIVES } from '../data/planet-detectives.js';
import { EARTH_SCENES } from '../art/earth-scenes.js';
import { GALAXY_SCENES, NEBULA_SCENES, HOLE_SCENES, IDEA_SCENES } from '../art/sky-scenes.js';
import { SKY_TOURS } from '../data/encyclopedia/sky-tours.js';
import { STORY_SCENES } from '../art/story-scenes.js';
import { kit } from '../art/kit.js';
import { earthClock } from './earth-clock.js';
import { missionFigure } from './mission-photos.js';
import { el } from './dom.js';

const cosmos = Object.assign({}, GALAXY_SCENES, NEBULA_SCENES, HOLE_SCENES, IDEA_SCENES);
const labelFor = (id) => id.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
const links = (urls) => el('ul', {}, urls.map(({title,url}) => el('li', {}, el('a', {href:url,target:'_blank',rel:'noopener noreferrer'}, title))));
const tabs = [['planets','Planets'],['earth-history','Earth History'],['stars','Stars'],['galaxies','Galaxies'],['more','More Space']];
const extra = {
 'large-magellanic-cloud':['Large Magellanic Cloud','An irregular satellite galaxy of the Milky Way. Its Tarantula Nebula is an especially active star-forming region, where new massive stars light surrounding gas.'],
 'small-magellanic-cloud':['Small Magellanic Cloud','A smaller nearby galaxy, distorted by its interactions. Its changing stars helped Henrietta Leavitt discover a relation that astronomers now use to estimate distances.'],
 triangulum:['Triangulum Galaxy','Also called M33, it is a smaller spiral in our Local Group. Its open arms contain giant glowing clouds of hydrogen where many new stars form.'],
 sombrero:['Sombrero Galaxy','The dark lane you see is dust crossing a bright background of stars. Our viewing angle makes the galaxy’s disc look like the brim of a hat.'],
 m87:['Messier 87','A giant elliptical galaxy in the Virgo Cluster. A jet emerges from near its central black hole. In 2019 the Event Horizon Telescope published its first black-hole image using observations of M87.'],
 antennae:['Antennae Galaxies','Two interacting galaxies whose gravity has pulled out long tails of stars and gas. When clouds of gas meet and compress, new stars can form rapidly.'],
 cartwheel:['Cartwheel Galaxy','A smaller galaxy likely passed through this system, producing an expanding ring of compressed gas. Young stars make much of the ring glow.'],
 'stephans-quintet':['Stephan’s Quintet','A group in Pegasus. Four member galaxies are close enough to interact while a bright fifth lies nearer to us. They show why a group that looks close on the sky may include unrelated foreground objects.'],
 'bodes-galaxy':['Bode’s Galaxy','Messier 81 is a spiral with a bright core and arms. It has interacted with neighbouring galaxies, including Messier 82.'],
 'cigar-galaxy':['Cigar Galaxy','Messier 82 is a starburst galaxy. Many young stars and exploding stars help drive hot material away from the galaxy’s middle.'],
 'centaurus-a':['Centaurus A','A bright galaxy crossed by a thick dust lane. Its unusual appearance and bursts of star formation show clues that different galaxies merged.'],
 'jades-gs-z14-0':['JADES-GS-z14-0','Webb observed this galaxy as it appeared only a few hundred million years after the Big Bang. The light reaching us today spent most of cosmic history travelling. This is a reconstruction, not a portrait of resolved individual stars.'],
};
const fake = (id, category) => ({id,name:extra[id]?.[0]??labelFor(id),group:category,text:extra[id]?.[1]??null,artOnly:true});
const articles = Object.fromEntries(CATALOG.map(e=>[e.id,e]));
for(const id of Object.keys(GALAXY_SCENES)) if(!articles[id] && extra[id]) articles[id]=fake(id,'galaxy');

function sceneFigure(table,id,description, caption=description) {
  if(!table[id])return null;
  const k=kit('exhibit-'+id), pane=el('div');
  pane.innerHTML=k.wrap(table[id](k),{alt:description});
  return el('figure',{class:'mission-photo'},pane,el('figcaption',{},el('span',{class:'mission-photo__type'},'Illustration • not to scale'),el('p',{},caption)));
}

export function installEncyclopedia({ getLevel, setLevel, visit }) {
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
      setLevel(event.target.value); render(category,id); body.querySelector('[aria-label="Encyclopedia reading age"]')?.focus();
    }},[['little','5–7'],['junior','8–12'],['teen','13+']].map(([value,label])=>el('option',{value, selected:getLevel()===value},label)));
    const content=el('section');
    body.replaceChildren(nav,el('label',{class:'atlas-library__age'},'Reading age ',age),content);
    body.scrollTop=0;
    if(category==='earth-history'){renderEarth(content,id);return;}
    const tour=SKY_TOURS[category];
    if(tour&&tour.pages.some(([key])=>key===id)){renderSkyTour(content,category,tour,id);return;}
    if(id && articles[id]){renderArticle(content,articles[id],category);return;}
    const name=tabs.find(([key])=>key===category)[1];
    const search=el('input',{type:'search','aria-label':'Search '+name,placeholder:'Find a topic…'});
    const results=el('div',{class:'atlas-library__cards','aria-live':'polite'});
    content.append(el('h3',{},name),tour&&button(tour.title+' · Illustrated tour',()=>open(category,tour.pages[0][0])),search,results);
    const items=Object.values(articles).filter(e=>category==='planets'?e.group==='planet':category==='stars'?['star','nebula'].includes(e.group):category==='galaxies'?e.group==='galaxy':!['planet','star','nebula','galaxy'].includes(e.group));
    const draw=()=>{
      const shown=items.filter(e=>e.name.toLowerCase().includes(search.value.trim().toLowerCase()));
      results.replaceChildren(...(shown.length?shown.map(e=>button(e.name,()=>open(category,e.id))):[el('p',{},'No matching topics.')]));
    };
    search.addEventListener('input',draw);draw();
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
    parent.append(el('p',{class:'atlas-strapline'},'EARTH HISTORY · '+(i+1)+' / '+EARTH_STAGES.length),
      el('h3',{},e.name),el('p',{},e.when),mainPicture,
      el('label',{},'Jump to a time: ',select),controls,
      el('p',{},e[level]),el('h4',{},'Why did Earth change?'),el('p',{},level==='little'?e.why.little:e.why.more),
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
    parent.append(button('Back to '+tabs.find(([key])=>key===category)[1],()=>open(category)),
      el('h3',{},e.name),el('p',{},e.artOnly?e.text:level==='little'?e.little.text:e[level]),
      !e.artOnly&&button('Visit in the sky',()=>{dismiss();visit(e.id);}));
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
    const clue=PLANET_DETECTIVES[e.id];if(clue) parent.append(el('h4',{},clue.clue),el('p',{},clue[level]),links([{title:'Source for this clue',url:clue.source}]));
    const photo=missionFigure(e.id);if(photo)parent.append(photo);
    else if(cosmos[e.id])parent.append(sceneFigure(cosmos,e.id,'A drawing of '+e.name+' based on astronomical observations.'));
    if(e.facts)parent.append(el('h4',{},'Fast facts'),el('dl',{class:'facts'},e.facts.map(([k,v])=>el('div',{},el('dt',{},k),el('dd',{},v)))));
    if(e.history)parent.append(el('h4',{},'Discovery and exploration'),el('p',{},e.history));
    const sources=[...((planet?.sources??e.sources)??[SOURCES.galaxies])];if(planet&&!sources.includes(SOURCES.solarSystem))sources.push(SOURCES.solarSystem);
    parent.append(el('h4',{},'Sources'),links(sources));
  }
  return {open,readLocation};
}
