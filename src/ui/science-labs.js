import { el } from './dom.js';
import { missionFigure } from './mission-photos.js';
import { moonModelArt } from '../art/moon-lab.js';
import { REFERENCES, MOON_MODELS, MOON_EVIDENCE, MOON_HISTORICAL, OTHER_LABS } from '../data/encyclopedia/science-labs.js';
import './science-labs.css';

const refLinks=(ids)=>el('ul',{class:'lab-sources'},ids.map(id=>{
  const {title,url}=REFERENCES[id];
  return el('li',{},el('a',{href:url,target:'_blank',rel:'noopener noreferrer'},title));
}));
const button=(name,fn,props={})=>el('button',{type:'button',class:'button',onclick:fn,...props},name);
const heading=(title)=>el('h4',{},title);

function modelCard(model,level) {
  const art=el('div',{class:'lab-schematic'});
  art.innerHTML=moonModelArt(model.art,model.title);
  const body=el('div',{class:'lab-copy'},el('p',{class:'atlas-strapline'},model.status),
    heading(model.title),el('p',{},model.simple),art);
  const notes=el('div',{class:'lab-results'},
    el('p',{},el('strong',{},'Mechanism. '),model.mechanism),
    el('p',{},el('strong',{},'What it explains. '),model.fits),
    el('p',{},el('strong',{},'What is unresolved. '),model.challenge),
    el('p',{},el('strong',{},'How to test it. '),model.test),refLinks(model.sources));
  body.append((level==='teen'||level==='science')?notes:el('details',{class:'grownups'},el('summary',{},'Scientific explanation and sources'),notes));
  return body;
}

function evidencePage(item,level) {
  const details=el('div',{class:'lab-results'},el('p',{},el('strong',{},'Measurement. '),item.detail),
    el('p',{},el('strong',{},'What it can tell us. '),item.inference),refLinks(item.sources));
  return el('section',{class:'lab-evidence'},heading(item.title),el('p',{},item.plain),
    (level==='teen'||level==='science')?details:el('details',{class:'grownups'},el('summary',{},'Read the measurement and inference'),details));
}

export function renderScience(parent,{id,level,open,showDetail,showMoonTour}) {
  const other=OTHER_LABS.find(lab=>lab.id===id);
  const className='atlas-library__nav lab-navigation';
  const nav=el('nav',{class:className,'aria-label':'Science lab topics'},
    button('Moon formation',()=>open('science','moon-formation'),{'aria-current':!other?'page':null}),
    ...OTHER_LABS.map(topic=>button(topic.title,()=>open('science',topic.id),{'aria-current':other?.id===topic.id?'page':null})));
  parent.append(el('p',{class:'atlas-strapline'},'SCIENCE LAB'),nav);
  if(other){
    parent.append(el('h3',{},other.title),el('p',{},other.plain),
      el('div',{class:'lab-results'},heading('What we measure'),el('p',{},other.evidence),
        heading('Try the calculation'),el('p',{class:'lab-equation'},other.calculation),
        heading('Where the inference can fail'),el('p',{},other.caveat),refLinks(other.sources)));
    return;
  }
  const years=(level==='teen'||level==='science');
  parent.append(el('h3',{},'How did the Moon form?'),
    el('p',{class:'lab-intro'},'An impact is the leading explanation. What happened after the collision, and what kind of collision it was, are still open questions. Compare models against the clues, not just against each other.'),
    el('div',{class:className},!years&&button('Open Science reading mode',showDetail),button('Play the illustrated 3D Moon tour',showMoonTour)));
  const switcher=el('div',{class:'lab-switcher','aria-label':'Compare two Moon formation models'});
  const selectA=el('select',{'aria-label':'First Moon formation model'},MOON_MODELS.map(({id,title})=>el('option',{value:id},title)));
  const selectB=el('select',{'aria-label':'Second Moon formation model'},MOON_MODELS.map(({id,title})=>el('option',{value:id},title)));
  selectB.value='synestia';
  const results=el('div',{class:'lab-columns','aria-live':'polite'});
  const compare=()=>results.replaceChildren(modelCard(MOON_MODELS.find(m=>m.id===selectA.value),level),modelCard(MOON_MODELS.find(m=>m.id===selectB.value),level));
  selectA.addEventListener('change',compare);selectB.addEventListener('change',compare);compare();
  switcher.append(el('label',{},'First model',selectA),el('label',{},'Compare with',selectB));
  parent.append(heading('Compare models'),switcher,results,heading('What the instruments and samples say'),
    ...MOON_EVIDENCE.map(item=>evidencePage(item,level)),
    el('div',{class:'lab-images'},missionFigure('apollo-anorthosite'),missionFigure('genesis-rock'),missionFigure('lunar-far-side')),
    el('details',{class:'grownups',open:years},el('summary',{},'Older alternatives: capture, fission and co-accretion'),
      ...MOON_HISTORICAL.map(item=>el('section',{},heading(item.name),el('p',{},item.summary),el('p',{},item.problem))),
      refLinks(['nasa'])));
  if(years)parent.append(el('section',{class:'lab-evidence'},heading('Worked example: where can a debris disk form a moon?'),
    el('p',{class:'lab-equation'},'Fluid Roche limit ≈ 2.44 R⊕ (ρ⊕/ρsatellite)^(1/3).'),
    el('p',{},'Using present mean densities of 5.51 and 3.34 g/cm³ for Earth and the Moon gives about 2.9 Earth radii from Earth’s centre. At 1 Earth radius the point is already at the surface; the formula is not an altitude above it.'),
    el('p',{},'This is an idealised fluid, strengthless satellite in a circular orbit. Hot rock droplets, a gas-rich disk and a clump on an eccentric orbit do not all obey this simple boundary in the same way.'),
    refLinks(['canonical','rapid'])));
}
