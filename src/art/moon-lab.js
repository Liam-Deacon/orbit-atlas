import { kit, oval, circle, stroke, path, label, starfield, seeded } from './kit.js';

// These are explanatory schematics, never simulation frames.
export function moonModelArt(id, title) {
  const k=kit('moon-study-'+id), rng=seeded(1987);
  const background='<rect width="800" height="450" fill="#0b1124"/>'+starfield(rng,70,{height:370,color:'#d4eaff'});
  const rock=(x,y,r,tag='')=>k.glow(x,y,r*1.8,'#ff8648',.55)+circle(x,y,r,k.rad([[0,'#ffe3a7'],[.48,'#fe9a53'],[1,'#8f3b68']],[.36,.34,.75]))+(tag?label(x,y+r+31,tag,{size:22}):'');
  const dust=(cx,cy,rx,ry,n,phase=0)=>Array.from({length:n},(_,i)=>{
    const a=i/n*Math.PI*2+phase+0.21*rng.next(), j=.82+rng.next()*.35;
    return circle(cx+Math.cos(a)*rx*j,cy+Math.sin(a)*ry*j,1.3+rng.next()*3,i%3?'#f7a86d':'#cde3ff','opacity=".83"');
  }).join('');
  const dotted=(d, color='#c4e4ff')=>stroke(d,color,2.5,'stroke-dasharray="7 10" opacity=".7"');
  const arrow=(d, head)=>stroke(d,'#8ed9fb',3.5)+path(head,'#8ed9fb');
  let diagram='';
  if(id==='disk'){
    diagram=oval(405,208,232,86,'none','stroke="#b38eb7" stroke-width="2"')+dust(405,208,218,77,190)+rock(405,208,58)+rock(600,162,23)+dotted('M253 321L263 258')+label(227,348,'Orbiting debris')+dotted('M615 104L606 132')+label(618,82,'Growing Moon')+label(406,322,'Earth');
  }else if(id==='mixed'){
    diagram=rock(269,205,90)+rock(538,165,62)+dust(410,230,239,93,100)+arrow('M547 288Q437 349 341 262','M337 253L342 273L353 259Z')+arrow('M259 82Q357 56 445 162','M453 170L433 165L444 151Z')+label(252,358,'Earth mantle can enter orbit')+label(554,358,'Impact material can mix');
  }else if(id==='synestia'){
    diagram=k.glow(410,213,286,'#ff5571',.8)+oval(403,204,273,114,k.rad([[0,'#ffcf77'],[.28,'#ff9977'],[.56,'#d8636e'],[1,'#381f73']] ))+oval(403,209,218,78,'none','stroke="#ffc182" stroke-width="2" opacity=".7"')+dust(403,208,234,82,120)+rock(544,186,22)+dotted('M578 104L556 153')+label(580,83,'Condensing Moon')+label(396,356,'One extended vapor-rich structure');
  }else if(id==='rapid'){
    diagram=rock(279,245,79)+rock(593,151,34)+dust(291,225,139,60,56)+dotted('M340 250Q495 344 613 207')+arrow('M328 167Q444 73 551 124','M560 127L540 132L546 114Z')+label(295,365,'Post-impact Earth')+label(593,88,'Directly emplaced clump');
  }else{
    diagram=rock(393,221,61)+oval(393,221,245,104,'none','stroke="#7aa7c9" stroke-width="2"')+rock(212,166,22)+rock(578,159,18)+rock(531,303,24)+arrow('M260 112Q385 65 532 114','M542 119L521 123L528 105Z')+label(399,382,'Moonlets must survive and merge');
  }
  return k.wrap(background+diagram+label(400,416,'Schematic only · not to scale',{size:18,fill:'#c2d5ed'}),{alt:title+' schematic'});
}
