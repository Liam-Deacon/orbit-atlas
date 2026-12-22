export const GRID = Object.freeze({ width:720, height:360, degrees:.5 });
export const NO_DATA = -32768;
export const TERRAIN = {
  moon: {
    name:'Moon', short:'LRO · LOLA', datum:'1737.4 km reference sphere', interval:1000, min:-9000, max:10000,
    source:'https://svs.gsfc.nasa.gov/4720/', credit:'NASA Goddard Scientific Visualization Studio / Ernie Wright; LRO Lunar Orbiter Laser Altimeter team',
    description:'Laser pulses measured height. Compare the smoother near-side maria with the rugged far side and the broad South Pole–Aitken impact basin.',
    sites:[['Mare Imbrium',32.8,-15.6],['Copernicus crater',9.6,-20.1],['South Pole–Aitken basin',-53,-169]],
  },
  mars: {
    name:'Mars', short:'Mars Global Surveyor · MOLA', datum:'MOLA areoid (a gravity-based reference surface)', interval:2000, min:-8000, max:22000,
    source:'https://pds-geosciences.wustl.edu/missions/mgs/megdr.html', credit:'NASA Planetary Data System / Mars Global Surveyor Mars Orbiter Laser Altimeter team',
    description:'Laser pulses mapped the heights of Martian volcanoes, lowlands and impact basins. Look west of the great Valles Marineris canyons to find the Tharsis volcanoes.',
    sites:[['Olympus Mons',18.65,-133.8],['Valles Marineris',-13.9,-59.2],['Hellas basin',-42.4,70.5]],
  }
};
export const wrapLon = lon => ((lon+180)%360+360)%360-180;
export function mapValue(grid,lat,lon) {
  const x=Math.min(GRID.width-1,Math.floor((wrapLon(lon)+180)/GRID.degrees));
  const y=Math.max(0,Math.min(GRID.height-1,Math.floor((90-lat)/GRID.degrees)));
  const value=grid[y*GRID.width+x];
  return value===NO_DATA?null:value;
}
export function decodeHeights(buffer) {
  if(buffer.byteLength!==GRID.width*GRID.height*2) throw new Error('Elevation file has an unexpected size.');
  const file=new DataView(buffer);
  return Int16Array.from({length:GRID.width*GRID.height},(_,i)=>file.getInt16(i*2,true));
}
// Tessellate each cell into two triangles. Within each triangle, interpolate
// where the requested constant elevation crosses its edges. Wrap at ±180°.
export function traceContours(grid,interval,draw) {
  const {width:w,height:h}=GRID;
  const triangle=(points)=>{
    if(points.some(p=>p[2]===NO_DATA))return;
    const heights=points.map(p=>p[2]);
    for(let z=Math.ceil(Math.min(...heights)/interval)*interval;z<Math.max(...heights);z+=interval){
      const hits=[];
      for(let k=0;k<3;k++){
        const a=points[k],b=points[(k+1)%3];
        if((a[2]>z)===(b[2]>z))continue;
        const t=(z-a[2])/(b[2]-a[2]);
        hits.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
      }
      if(hits.length===2&&(hits[0][0]!==hits[1][0]||hits[0][1]!==hits[1][1]))draw(hits[0],hits[1],z);
    }
  };
  for(let y=0;y<h-1;y++)for(let x=0;x<w;x++){
    const n=(x+1)%w;
    const a=[x+.5,y+.5,grid[y*w+x]], b=[x+1.5,y+.5,grid[y*w+n]];
    const c=[x+1.5,y+1.5,grid[(y+1)*w+n]],d=[x+.5,y+1.5,grid[(y+1)*w+x]];
    triangle([a,b,c]);triangle([a,c,d]);
  }
}
