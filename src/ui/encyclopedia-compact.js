import { CATALOG, LEVELS, readingTier } from '../data/catalog.js';
import { starTypes } from '../data/explorer-catalog.js';
import { renderExplorerDetails, explorerStatFilter } from './explorer-details.js';
import './explorer-catalog.css';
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
import { COMPARE_SEARCH, renderCompare, renderMetricTiles, renderPuzzleLinks, renderPuzzles } from './planet-compare.js';
import { keepPlainFact } from '../data/planet-metrics.js';
import './planet-compare.css';
import { SMALL_BODY_SETS, isSmallBody } from '../data/small-bodies.js';
import { JOURNEYS } from '../data/journeys.js';
import { articleRow, journeyRows } from '../lib/place-index.js';
import { smallBodiesIntro, smallBodyNotes } from './small-bodies.js';
import { ORIGINS_SEARCH, NEW_ORIGINS_EVIDENCE } from '../data/origins.js';
import { EXOTIC_NEBULA_SCENES } from '../art/origins-scenes.js';
import { chapterButton, renderNebulae, renderOrigins, renderSystems, systemExhibit } from './origins.js';
import './origins.css';
import { renderLife } from './life-timeline.js';
import { lifeStepFor } from '../data/life-history.js';
import { EARTH_SCIENCE, EARTH_SCIENCE_NAME, EARTH_SCIENCE_SEARCH, earthTopic } from '../data/earth-science/manifest.js';
import { el } from './dom.js';

const cosmos = Object.assign({}, GALAXY_SCENES, NEBULA_SCENES, HOLE_SCENES, IDEA_SCENES, EXOTIC_NEBULA_SCENES);
const appendContent = (parent, ...items) => parent.append(...items.filter(Boolean));
const links = (urls) => el('ul', {}, urls.map(({title,url}) => el('li', {}, el('a', {href:url,target:'_blank',rel:'noopener noreferrer'}, title))));
const tabs = [['planets','Planets'],['compare','Compare Planets'],['puzzles','Planet Puzzles'],['origins','Cosmic Origins'],['earth-history','Earth History'],['life','Life on Earth'],[EARTH_SCIENCE,EARTH_SCIENCE_NAME],['stars','Stars'],['star-types','Star Types'],['nebulae','Nebulae'],['systems','Planet Systems'],['galaxies','Galaxies'],['dwarf-worlds','Dwarf Worlds'],['small-bodies','Asteroids & Comets'],['more','More Space'],['science','Science Lab'],['terrain','Terrain Maps'],['journeys','Spacecraft Journeys'],['images','Image Gallery']];
const articles = Object.fromEntries(CATALOG.map(e=>[e.id,e]));
for (const [group, collection] of [['star',STARS],['galaxy',GALAXIES],['nebula',NEBULAE],['blackhole',BLACK_HOLES],['idea',IDEAS]]) {
  for (const extra of collection) {
    const entry = articles[extra.id];
    articles[extra.id] = {...entry, ...extra, group, artOnly: !entry, introHistory: entry?.history};
  }
}
export const categoryFor = e => e.section ?? ({star:'stars',nebula:'stars',galaxy:'galaxies',planet:'planets',dwarf:'dwarf-worlds',candidate:'dwarf-worlds',asteroid:'small-bodies',comet:'small-bodies',interstellar:'small-bodies'})[e.group] ?? 'more';
const value = (number) => number.toLocaleString('en-GB',{maximumSignificantDigits:5});

// The Dynamic Earth pages are a separate download. After the first visit they open at once.
let earthPages=null;
const loadEarthPages=()=>import('./dynamic-earth.js').then(module=>{earthPages=module;});

function sceneFigure(table,id,description, caption=description) {
  if(!table[id])return null;
  const k=kit('exhibit-'+id), pane=el('div');
  pane.innerHTML=k.wrap(table[id](k),{alt:description});
  return el('figure',{class:'mission-photo'},pane,el('figcaption',{},el('span',{class:'mission-photo__type'},'Illustration • not to scale'),el('p',{},caption)));
}

function starLifeFigure() {
  const diagram=el('div',{class:'type-life__drawing'});
  // This is an original qualitative diagram, not a plot of observations.
  diagram.innerHTML='<svg viewBox="0 0 560 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematic Hertzsprung–Russell diagram: main sequence from hot and bright to cool and faint; giants top right; white dwarfs bottom left"><defs><linearGradient id="hr-colours"><stop stop-color="#83b2ff"/><stop offset=".5" stop-color="#fff3bc"/><stop offset="1" stop-color="#ff916c"/></linearGradient></defs><rect width="560" height="330" rx="16" fill="#0c172d"/><path d="M65 32v236h466 M58 42l7-10 7 10 M520 261l11 7-11 7" fill="none" stroke="#a1b5d1" stroke-width="2"/><path d="M112 63C225 93 250 176 478 237" fill="none" stroke="url(#hr-colours)" stroke-width="19" stroke-linecap="round" opacity=".87"/><circle cx="322" cy="179" r="7" fill="#ffeaab" stroke="#132341" stroke-width="3"/><ellipse cx="422" cy="78" rx="66" ry="27" fill="#a44533" opacity=".85"/><ellipse cx="162" cy="218" rx="59" ry="19" fill="#345db4" opacity=".85"/><g fill="#eaf3ff" font-family="system-ui,sans-serif" font-size="19"><text x="18" y="29">Bright</text><text x="21" y="249">Faint</text><text x="252" y="128">Main sequence</text><text x="343" y="177">Sun</text><text x="386" y="84">Giants</text><text x="99" y="224">White dwarfs</text><text x="66" y="298">Hotter</text><text x="444" y="298">Cooler</text><text x="219" y="318">Surface temperature</text></g></svg>';
  return el('figure',{class:'type-life'},diagram,el('figcaption',{},'How astronomers group stars by luminosity and surface temperature. The main sequence runs diagonally; cool giants can still be bright because they’re enormous. Positions are schematic, not measurements.'));
}

export function explorerFigure(entry) {
  const {src,alt,credit,source}=entry.image;
  return el('figure',{class:'mission-photo'},el('img',{src:import.meta.env.BASE_URL+src,alt,loading:'lazy',decoding:'async'}),
    el('figcaption',{},el('span',{class:'mission-photo__type'},entry.image.type??'Observation'),
      el('a',{href:typeof source==='string'?source:source.url,target:'_blank',rel:'noopener noreferrer'},credit)));
}

/** `voice` is the Listen button's handoff. `hush` silences every voice, and runs whenever the page changes. */
export function installEncyclopedia({ getLevel, setLevel, visit, visitStory, visitLapse, ask, voice = null, hush = () => voice?.stop(), showPoint = null, topicVoice = null, topicAudioTour = null }) {
  const dialog=el('dialog',{class:'dialog atlas-library','aria-labelledby':'atlas-library-title'});
  const heading=el('h2',{id:'atlas-library-title'},'Orbit Encyclopedia');
  const body=el('div',{class:'dialog__body'});
  const close=el('button',{type:'button',class:'round','aria-label':'Close encyclopedia',onclick:()=>dismiss()},'×');
  let oldHash='', originFocus=null, page=null;
  const askButton=ask&&el('button',{type:'button',class:'button button--quiet atlas-library__ask','aria-label':'Ask the Atlas',onclick:()=>ask(page)},'Ask');
  const head=el('div',{class:'dialog__head'},heading,askButton,close);
  dialog.append(head,body);
  document.body.append(dialog);
  let originKey='';
  const path = () => /^#encyclopedia(?:\/([^/?#]+))?(?:\/([^/?#]+))?$/.exec(location.hash);
  function dismiss() { hush(); topicVoice?.show(null); history.replaceState(null,'',location.pathname+location.search+oldHash); dialog.close(); }
  dialog.addEventListener('cancel', (ev)=>{ev.preventDefault();dismiss();});
  dialog.addEventListener('close',()=>{
    // Both explicit dismissal and hash navigation cleaned up synchronously.
    // An obsolete close event must not silence a newly opened dialog or another player.
    if(dialog.open)return;
    if(originFocus?.isConnected)originFocus.focus();
    // Changing the reading age in here redraws the panel. If that left focus nowhere, find the same button again.
    else if(originKey&&document.activeElement===document.body)document.querySelector(`.panel [data-key="${originKey}"]`)?.focus();
  });
  // Whatever opens next takes focus, so the close handler must not take it back.
  const leaveFocus = () => {originFocus=null;originKey='';};
  const toGlobe = showPoint && (target => {leaveFocus();dismiss();showPoint(target);});
  /** Returns nothing, or a promise when the page still has to be downloaded. */
  function open(category='planets', id='') {
    if(!dialog.open){oldHash=path()?'':location.hash;originFocus=document.activeElement;originKey=originFocus?.dataset?.key??'';dialog.showModal();}
    const url='#encyclopedia/'+category+(id?'/'+id:'');
    if(location.hash!==url)history.replaceState(null,'',url);
    const loading=render(category,id);
    // The button that led here is gone after a redraw. Start keyboard readers at the new page's title.
    if(!dialog.contains(document.activeElement))focusTitle();
    return loading;
  }
  function focusTitle(){const title=body.querySelector('h3');title?.setAttribute('tabindex','-1');title?.focus({preventScroll:true});}
  const readLocation=()=>{const m=path();if(m)open(m[1]||'planets',m[2]||'');else if(dialog.open){hush();topicVoice?.show(null);dialog.close();}};
  window.addEventListener('popstate',readLocation);
  window.addEventListener('hashchange',readLocation);
  const button=(t,fn,p={})=>el('button',{type:'button',class:'button',onclick:fn,...p},t);
  function render(category,id){
    if(!tabs.some(([t])=>t===category))category='planets';
    page={category,id};
    hush();
    topicVoice?.show(null);
    const nav=el('nav',{class:'atlas-library__nav','aria-label':'Encyclopedia sections'},tabs.map(([key,title])=>button(title,()=>open(key),{'aria-current':category===key?'page':null})));
    const age=el('select',{'aria-label':'Encyclopedia reading age',onchange:(event)=>{
      const scroll=body.scrollTop; setLevel(event.target.value); render(category,id); body.scrollTop=scroll; body.querySelector('[aria-label="Encyclopedia reading age"]')?.focus();
    }},LEVELS.map(({id:value,ages,name})=>el('option',{value, selected:getLevel()===value},ages??name)));
    const content=el('section');
    body.replaceChildren(nav,el('label',{class:'atlas-library__age'},'Reading mode ',age),content);
    body.scrollTop=0;
    const tourKey = category===EARTH_SCIENCE ? category+'/'+id : category==='small-bodies' && (!id || articles[id]?.group==='comet') ? 'comets' : category;
    const topic = topicAudioTour?.(tourKey,getLevel());
    if(topic && topicVoice){
      topicVoice.show(topic);
      content.before(el('div',{class:'topic-audio-tour'},el('div',{class:'topic-audio-tour__head'},el('strong',{},'Listen: '+topic.name),topicVoice.trigger),topicVoice.controls));
    }
    if(category==='compare'){renderCompare(content,{id,level:getLevel(),open});return;}
    if(category==='puzzles'){renderPuzzles(content,{id,level:getLevel(),open});return;}
    if(category==='terrain'){renderTerrain(content,{id,open});return;}
    if(category==='journeys'){renderJourneys(content,{id,level:getLevel(),open});return;}
    if(category==='earth-history'){
      if(id==='drift'){renderDrift(content,{level:getLevel(),open});return;}
      if(id==='weather'){renderWeather(content,{level:getLevel(),open});return;}
      renderEarth(content,id);return;
    }
    if(category==='life'){renderLife(content,{id,level:getLevel(),open,voice,showPoint:toGlobe});return;}
    if(category===EARTH_SCIENCE)return renderEarthScience(content,id);
    if(category==='science'){
      renderScience(content,{id,level:getLevel(),open,
        showDetail:()=>{setLevel('science');render(category,id);body.querySelector('[aria-label="Encyclopedia reading age"]')?.focus();},
        showMoonTour:()=>{dismiss();visitStory('moon-origin');}});
      return;
    }
    if(category==='images'){renderImages(content,id);return;}
    if(category==='star-types'){renderStarTypes(content,id);return;}
    if(category==='origins'){renderOrigins(content,{id,level:getLevel(),open});return;}
    const guide={nebulae:renderNebulae,systems:renderSystems}[category];
    if(guide&&!articles[id]){guide(content,{level:getLevel(),open,find:key=>articles[key]});return;}
    const tour=SKY_TOURS[category];
    if(tour&&tour.pages.some(([key])=>key===id)){renderSkyTour(content,category,tour,id);return;}
    if(id && articles[id]){renderArticle(content,articles[id],category);return;}
    const name=tabs.find(([key])=>key===category)[1];
    const search=el('input',{type:'search','aria-label':'Search '+name,placeholder:'Find a topic…'});
    const results=el('div',{'aria-live':'polite'});
    appendContent(content,el('h3',{},name),
      category==='planets'&&el('div',{class:'atlas-library__cards'},button('Compare the planets',()=>open('compare')),button('Solve planet puzzles',()=>open('puzzles'))),
      category==='stars'&&button('Learn the types of stars',()=>open('star-types')),
      category==='dwarf-worlds'&&el('p',{},'Compare recognised dwarf planets with candidates such as Sedna. Candidate status is not a formal designation.'),
      category==='small-bodies'&&smallBodiesIntro({open}),
      tour&&button(tour.title+' · Illustrated tour',()=>open(category,tour.pages[0][0])),search,results);
    const items=Object.values(articles).filter(e=>categoryFor(e)===category);
    const draw=()=>{
      const words=search.value.trim().toLocaleLowerCase().split(/\s+/);
      const query=words.map(word=>word.replace(/[^a-z0-9]/g,'')).filter(Boolean);
      const shown=items.filter(e=>{
        const combined=[e.name,e.id,e.kind,e.line,e.sky,...(e.aliases??[])].join(' ').toLocaleLowerCase();
        const joined=combined.replace(/[^a-z0-9]/g,'');
        return query.every(word=>joined.includes(word));
      });
      if(!shown.length){results.replaceChildren(el('p',{},'No matching topics.'));return;}
      const cards=(list)=>el('div',{class:'atlas-library__cards'},list.map(e=>button(e.name,()=>open(category,e.id))));
      const sections=category==='stars'?STAR_SETS:category==='galaxies'?GALAXY_SETS:category==='small-bodies'?SMALL_BODY_SETS:[];
      const grouped=sections.map(set=>{
        const list=shown.filter(e=>e.set===set.id);
        return list.length?el('section',{},el('h4',{},set.name),el('p',{},set.text),cards(list)):null;
      });
      const loose=shown.filter(e=>!sections.some(set=>set.id===e.set));
      results.replaceChildren(...grouped.filter(Boolean),...(loose.length?[cards(loose)]:[]));
    };
    search.addEventListener('input',draw);draw();
  }
  /** Draws at once, or returns a promise of whether the page was drawn after its download. */
  function renderEarthScience(parent,id){
    const draw=()=>earthPages.renderDynamicEarth(parent,{id,level:getLevel(),open,voice,showPoint:toGlobe});
    if(earthPages)return void draw();
    const status=el('p',{role:'status'},'Getting this page ready…');
    parent.append(el('h3',{},earthTopic(id)?.name??EARTH_SCIENCE_NAME),status);
    return loadEarthPages().then(()=>{
      if(!dialog.open||!parent.isConnected)return false; // Somebody has moved on to another page.
      const reading=parent.contains(document.activeElement);
      parent.replaceChildren();draw();
      if(reading)focusTitle();
      return true;
    },()=>{
      if(!parent.isConnected)return false;
      status.textContent='This page could not be downloaded. Check the connection and try again. If that does not help, reload the atlas.';
      parent.append(button('Try again',()=>open(EARTH_SCIENCE,id)));
      return false;
    });
  }
  function renderStarTypes(parent,id){
    const selected=starTypes.find(x=>x.id===id);
    const palette=['#8ab5ff','#acd0ff','#e0edff','#fff1d7','#ffe4a1','#ffbe79','#ff8e6e'];
    parent.append(el('h3',{},selected?.name??'What kind of star is that?'));
    if(!selected){
      parent.append(el('p',{},'Colour and spectrum tell you about surface temperature. Giants, dwarfs and stellar remnants tell you something different: how big a star is or where it is in its life.'),
        el('figure',{class:'type-spectrum','aria-label':'Spectral classes from hottest O to coolest M'},
          el('div',{class:'type-spectrum__row'},[...'OBAFGKM'].map((letter,i)=>el('span',{style:'--star-tint:'+palette[i]},letter))),
          el('figcaption',{},'Hotter → cooler · spectral types, not life stages · colours are illustrative.')),
        starLifeFigure(),
        el('aside',{class:'science-note','aria-label':'Listen to a stellar nursery'},
          el('h4',{},'Listen to a star nursery'),
          el('p',{},'Can you hear the high twinkles? In the Orion Nebula Composite, they mark X-ray point sources. Scientists translated telescope measurements into sound; this is not a recording of sound travelling through space.'),
          el('a',{href:NEW_ORIGINS_EVIDENCE.orion.url,target:'_blank',rel:'noopener noreferrer'},NEW_ORIGINS_EVIDENCE.orion.title)),
        ...[...new Set(starTypes.map(item=>item.category))].map(group=>el('section',{},
          el('h4',{},group),el('div',{class:'type-cards'},starTypes.filter(item=>item.category===group).map(item=>
            el('button',{type:'button',onclick:()=>open('star-types',item.id)},el('strong',{},item.name),el('span',{},item.summary)))))));
      return;
    }
    parent.append(button('All star types',()=>open('star-types')),el('p',{},selected.summary),el('p',{},selected.detail));
    const examples=(selected.examples??[]).map(id=>articles[id]).filter(Boolean);
    if(examples.length)parent.append(el('h4',{},'Examples in the atlas'),el('div',{class:'atlas-library__cards'},examples.map(e=>button(e.name,()=>open(categoryFor(e),e.id)))));
    if(selected.source)parent.append(links(Array.isArray(selected.source)?selected.source:[selected.source]));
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
          button('Galaxy tour',()=>open('galaxies','galaxy-home')),
          button('Asteroids and comets',()=>open('small-bodies'))),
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
    const newImages=Object.values(articles).filter(e=>e.image);
    if(newImages.length)parent.append(el('h4',{},'New telescope observations'),
      el('div',{class:'lab-gallery-grid'},newImages.map(e=>el('section',{},el('h4',{},e.name),explorerFigure(e)))));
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
      ...(visitLapse?[button('3D time-lapse',()=>{leaveFocus();dismiss();visitLapse(e.id);})]:[]),
      button('Pangaea to today',()=>open('earth-history','drift')),
      button('Weather in motion',()=>open('earth-history','weather')),
      button('How Earth works: Dynamic Earth',()=>open(EARTH_SCIENCE)),
      button('Life on Earth timeline',()=>open('life',lifeStepFor(e).id)),
      ...(toGlobe?[button('See this chapter’s pins on the globe',()=>toGlobe({body:'earth',chapter:e.id}))]:[])));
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
    appendContent(parent,button('Back to '+tabs.find(([key])=>key===category)[1],()=>open(category)),
      el('p',{class:'atlas-strapline'},e.kind||'Sky encyclopedia'),
      el('h3',{},e.name),e.line&&el('p',{},e.line),text&&text!==e.line&&el('p',{},text),
      !e.artOnly&&!e.atlasOnly&&button('Visit in the sky',()=>{dismiss();visit(e.id);}),
      renderMetricTiles(e.id,{level,open}),renderPuzzleLinks(e.id,{open}));
    if(isSmallBody(e))parent.append(...smallBodyNotes(e,{level,open}));
    parent.append(renderExplorerDetails(e,{wow:fact,level,facts:(e.facts??[]).map(([label,value])=>({label,value}))},{
      onPlace: id=>{ const target=articles[id]; if(target)open(categoryFor(target),id); }, onEncyclopedia: open,
    }));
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
    if(e.id==='earth')parent.append(button('Dynamic Earth: volcanoes, storms, quakes and ice',()=>open(EARTH_SCIENCE)),button('Take the illustrated Earth History tour',()=>open('earth-history')));
    const clue=PLANET_DETECTIVES[e.id];if(clue) parent.append(el('h4',{},clue.clue),el('p',{},clue[readingTier(level)]),links([{title:'Source for this clue',url:clue.source}]));
    const lab={moon:'moon-formation',earth:'planet-interiors',jupiter:'planet-interiors',saturn:'planet-interiors',sun:'stellar-physics'}[e.id]
      || ({star:'stellar-physics',galaxy:'galaxy-redshift',exoplanet:'exoplanet-evidence'})[e.group];
    if(lab)parent.append(button(e.id==='moon'?'Compare Moon formation theories':'Open the Science Lab',()=>open('science',lab)));
    appendContent(parent,chapterButton(e.id,open),e.system&&systemExhibit(e));
    if(e.image)parent.append(explorerFigure(e));
    const photo=missionFigure(({ 'carina-nebula':'cosmic-cliffs', moon:'lunar-far-side' })[e.id]??e.id);
    if(photo) parent.append(photo);
    if(cosmos[e.id]) parent.append(sceneFigure(cosmos,e.id,e.alt||'A drawing of '+e.name+' based on astronomical observations.'));
    else if(e.group==='star'&&e.radius&&e.temp) parent.append(sceneFigure({star:k=>drawStarSize(k,e)},'star','Illustrative size and colour comparison with the Sun.'));
    const stats=(e.facts??[]).filter(([label,value])=>explorerStatFilter(e,{label,value})&&keepPlainFact(e,label,level));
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
  const searchExtras=[
    ...Object.values(articles).filter(e=>e.artOnly||e.atlasOnly).map(e=>articleRow(e,categoryFor(e))),
    ...journeyRows(JOURNEYS),
    ...ORIGINS_SEARCH,
    ...starTypes.map(e=>({id:e.id,name:e.name,kind:'Star types guide',aliases:e.aliases??[],region:'learn',category:'star-types'})),
    {id:'',name:'Life on Earth timeline',kind:'Illustrated timeline',aliases:['origin of life','first life','evolution','stromatolites','mass extinctions'],region:'learn',category:'life'},
    {id:'coast',name:'Why did early life do well at the coast?',kind:'Life on Earth timeline',aliases:['coastline','tidal pools','microbial mats'],region:'learn',category:'life'},
    {id:'',name:'Types of stars',kind:'Star types guide',aliases:['stellar classification','star types','spectral classes'],region:'learn',category:'star-types'},
    ...COMPARE_SEARCH,
    ...EARTH_SCIENCE_SEARCH,
  ];
  const openObject = id => articles[id] && open(categoryFor(articles[id]),id);
  // `articles` and `body` let Ask the Atlas index what is really here and point at it.
  // Its `close` leaves focus alone, because the caller is about to move it.
  return {open,openObject,readLocation,searchExtras,articles,body,close:()=>{if(dialog.open){leaveFocus();dismiss();}}};
}
