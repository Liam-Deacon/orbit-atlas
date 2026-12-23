import {SMALL_BODY_JOURNEYS} from './small-body-missions.js';
const event=(date,stop,title,plain,science)=>({date,stop,title,plain,science});
// The (x,y) pairs are an editorial chapter chart, not spacecraft coordinates.
export const JOURNEYS={
  'apollo-11':{
    name:'Apollo 11', tagline:'Earth → Moon → Earth', accent:'#8ddcff',
    transition:'Follow the crew. On the Moon, the diagram follows Eagle; after docking it follows Columbia again.',
    events:[
      event('1969-07-16','Earth','Launch from Earth','Three astronauts ride a Saturn V rocket into space.','The launch first placed the crew into Earth parking orbit; a later burn started the translunar coast.'),
      event('1969-07-19','Moon orbit','Reach lunar orbit','The crew fly around the Moon before two of them head down.','A retrograde main-engine burn reduced speed with respect to the Moon and put Apollo 11 into elliptical lunar orbit.'),
      event('1969-07-20','Eagle','Eagle lands','Neil Armstrong and Buzz Aldrin touch down in the Sea of Tranquility.','Eagle touched down at approximately 20:17 UTC. Michael Collins remained in orbit in the command module Columbia.'),
      event('1969-07-21','Moonwalk','First steps on the Moon','Armstrong steps out, followed by Aldrin. They collect Moon rocks.','Armstrong stepped onto the Moon at about 02:56 UTC on 21 July, still 20 July in the United States. The astronauts deployed scientific instruments and gathered samples.'),
      event('1969-07-21','Lunar liftoff','Return to Columbia','The top of Eagle lifts off and meets Columbia in orbit.','Eagle’s ascent stage rendezvoused and docked with Columbia. The command module brought the whole crew back.'),
      event('1969-07-24','Pacific','Splashdown','The astronauts come home in a capsule under parachutes.','Columbia splashed down in the Pacific at approximately 16:50 UTC, after atmospheric re-entry.'),
    ], points:[[45,180],[159,102],[279,173],[390,175],[501,106],[613,180]],
    sources:[['NASA · Apollo 11 mission overview','https://www.nasa.gov/history/apollo-11-mission-overview/'],['NASA NSSDC · event times','https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo11info.html']],
  },
  'voyager-2':{
    name:'Voyager 2',tagline:'The four giant planets in one journey',accent:'#6bebd2',
    transition:'The planet stops are flybys, not landings or entries into orbit.',
    events:[
      event('1977-08-20','Earth','Launch from Earth','Voyager 2 takes off before its twin, Voyager 1.','The probes followed different routes. Planetary gravity assists let Voyager 2 encounter four giant planets in one mission.'),
      event('1979-07-09','Jupiter','Jupiter flyby','The spacecraft passes the giant striped planet and studies its moons.','Imaging and instrument measurements probed Jupiter and its moons. A gravity assist redirected it toward Saturn.'),
      event('1981-08','Saturn','Saturn flyby','Voyager sees ribbons and ripples in Saturn’s rings.','The spacecraft used Saturn’s gravity to change course toward Uranus. This chapter uses the month because closest approach fell on different calendar dates in US time and UTC.'),
      event('1986-01-24','Uranus','Uranus flyby','For the first time, a spacecraft sees the tilted planet up close.','Voyager 2’s imaging and fields experiments revealed additional moons and rings and measured the planet’s unusual magnetic geometry.'),
      event('1989-08-25','Neptune','Neptune and Triton','Voyager finds a dark storm on Neptune and sees plumes on Triton.','The encounter sent Voyager out of the main plane of the planets. The chapter chart does not encode that inclination.'),
      event('2018-11','Heliopause','Into interstellar space','Voyager crosses the edge of the bubble blown by the Sun’s wind.','Instruments registered the heliopause crossing. That plasma boundary is not the edge of the Sun’s gravitational influence or of the hypothesised Oort Cloud.'),
    ], points:[[43,194],[156,143],[272,175],[386,111],[500,146],[615,75]],
    sources:[['NASA · Voyager 2 mission','https://science.nasa.gov/mission/voyager/voyager-2/'],['NASA/JPL · Voyager’s measured heliopause crossing','https://www.jpl.nasa.gov/news/nasas-voyager-2-probe-enters-interstellar-space/']],
  },
  'cassini-huygens':{
    name:'Cassini–Huygens',tagline:'Four gravity assists, one ringed planet and a moon landing',accent:'#ffce82',
    transition:'The marker represents Huygens for its separate trip to Titan, then returns to the Cassini timeline.',
    events:[
      event('1997-10-15','Earth','Launch together','Cassini carries a smaller passenger named Huygens.','The NASA, ESA and Italian Space Agency partnership launched the orbiter and probe together.'),
      event('1998-04','Venus 1','First Venus gravity assist','Flying past Venus changes their path.','A flyby changes the direction and speed of the spacecraft relative to the Sun by exchanging orbital momentum with the planet.'),
      event('1999-06-24','Venus 2','Second Venus gravity assist','They swing by Venus again.','Cassini–Huygens completed another loop around the Sun before its second Venus encounter.'),
      event('1999-08-18','Earth','Earth gravity assist','They pass Earth without coming home.','Closest approach was at 03:28 UTC on 18 August, still 20:28 Pacific Daylight Time on 17 August.'),
      event('2000-12-30','Jupiter','Jupiter gravity assist','Jupiter gives them one more nudge toward Saturn.','Cassini observed Jupiter as a flyby, while Galileo was already orbiting it.'),
      event('2004-07-01','Saturn','Enter Saturn orbit','Cassini turns on its engine to slow down near Saturn.','Orbit insertion took place around the June 30 PDT / July 1 UTC date boundary. The spacecraft burned its main engine to be captured by Saturn’s gravity.'),
      event('2004-12-25','Release','Huygens separates','The little probe drifts away from Cassini.','The probe followed its own intercept trajectory. Cassini changed course so it would fly safely past Titan while relaying data.'),
      event('2005-01-14','Titan','Huygens lands on Titan','A parachute carries Huygens through Titan’s orange haze.','ESA’s Huygens landed at about 11:38 UTC. Cassini did not land; it received the probe’s radio signal and relayed data to Earth.'),
      event('2017-09-15','Finale','Cassini’s grand finale','Cassini dives into Saturn to finish its mission.','NASA deliberately sent Cassini into Saturn’s atmosphere to avoid a future collision that could contaminate a moon of astrobiological interest.'),
    ], points:[[32,184],[104,134],[180,174],[251,111],[322,153],[398,83],[474,122],[552,171],[625,110]],
    sources:[['NASA · Cassini mission timeline','https://science.nasa.gov/mission/cassini/the-journey/timeline/'],['NASA/JPL · Earth flyby time','https://www.jpl.nasa.gov/news/cassini-successfully-completes-flyby-of-earth/'],['Huygens mission team · Touchdown analysis','https://archives.esac.esa.int/psa/ftp/CASSINI-HUYGENS/HUYGENS_HK/HP-SSA-HK-2-3-V1.0/DOCUMENT/PUBLICATIONS/HUYGENS_OVERVIEW_NATURE2005.PDF#page=2'],['ESA · Descent reconstructed from Huygens observations','https://www.esa.int/media/huygens-s-descent-to-titan-s-surface-en-365763']],
  },
  'new-horizons':{
    name:'New Horizons',tagline:'Pluto’s heart and a distant world shaped like two joined lumps',accent:'#f3a7ec',
    transition:'New Horizons flew past its destinations; it did not orbit or land on them.',
    events:[
      event('2006-01-19','Earth','Launch from Earth','New Horizons sets off on a nine-year trip to Pluto.','Its high-energy launch put it on a fast escape path from Earth.'),
      event('2007-02-28','Jupiter','Jupiter gravity assist','The spacecraft swings past Jupiter and heads outward faster.','The flyby shortened the journey and let controllers exercise instruments ahead of the Pluto encounter.'),
      event('2015-07-14','Pluto','Pluto flyby','The pictures reveal a bright heart-shaped region on Pluto.','The encounter recorded active-looking terrain, haze layers and nitrogen ice. There was no insertion into Pluto orbit.'),
      event('2019-01-01','Arrokoth','Arrokoth flyby','Far beyond Pluto it sees an icy object shaped like two lumps joined together.','Closest approach was at 05:33 UTC. The contact binary’s shape and relatively undisturbed surface preserve evidence of gentle assembly.'),
    ],points:[[55,194],[220,112],[402,165],[600,75]],
    sources:[['NASA · New Horizons mission chronology','https://science.nasa.gov/mission/new-horizons/'],['NASA · Arrokoth approach images and encounter time','https://science.nasa.gov/resource/new-horizons-arrokoth-2014-mu69-approach/']],
  },
  ...SMALL_BODY_JOURNEYS,
};
const dateFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const monthFormat=new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
export function missionDate(date){
  const monthOnly=date.length===7;
  return (monthOnly?monthFormat:dateFormat).format(new Date((monthOnly?date+'-01':date)+'T00:00:00Z'));
}
export function journeyFrame(mission,step) {
  const end=mission.events.length-1;
  const progress=Math.min(end,Math.max(0,Number.isFinite(step)?step:0));
  const index=Math.floor(progress), t=progress-index;
  const a=mission.points[index],b=mission.points[Math.min(index+1,end)];
  // x progresses monotonically while smoothstep keeps the curve horizontal at stops.
  const s=t*t*(3-2*t);
  return {index,x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*s};
}
export function journeyPath(mission,limit=mission.events.length-1){
  const [x,y]=mission.points[0];
  return mission.points.reduce((d,[b,k],i)=>{
    if(!i||i>limit)return d;
    const [a,j]=mission.points[i-1], step=(b-a)/3;
    return d+' C '+[a+step,j,b-step,k,b,k].join(' ');
  },'M '+x+' '+y);
}
