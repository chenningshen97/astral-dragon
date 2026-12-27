import {prepareLife} from "./lifeArt.js";
import {calendarSeeds,stock21} from "./homestead21.js";
import {glint} from "./actors.js";

const animalIds=stock21.map(d=>d.id);
export function homeIcon(key,i){
  const n=key==="crops21"?4:3, m=key==="ranch21"?2:n;
  return '<svg preserveAspectRatio="none" class="crop-icon" aria-hidden="true" viewBox="'+(i%n*100)+' '+(Math.floor(i/n)*100)+' 100 100"><image preserveAspectRatio="none" width="'+(n*100)+'" height="'+(m*100)+'" href="./art/'+key+'.webp"/></svg>';
}
export function harvestIcon(id){
  let i=calendarSeeds.indexOf(id);
  if(i!==-1)return homeIcon("crops21",i);
  i=animalIds.indexOf(id);
  return i!==-1?homeIcon("ranch21",i):"";
}
// Crops are anchored by the stem. The livestock and library use the same source
// rectangles as their portrait buttons so the animals remain recognizable.
export function tile21(c,key,i,x,y,size){
  const im=prepareLife(key);
  if(!im?.naturalWidth||!im.naturalHeight||i<0)return false;
  const n=key==="crops21"?4:3,m=key==="ranch21"?2:n;
  const w=im.naturalWidth/n,h=im.naturalHeight/m;
  const scale=size/Math.max(w,h);
  c.drawImage(im,i%n*w+1,Math.floor(i/n)*h+1,w-2,h-2,x-w*scale/2,y-h*scale,w*scale,h*scale);
  return true;
}

const tones=["#ffccd5","#f6ffd9","#f8864c","#f5fcff"];
const veil=["#ffb2cb11","#fff59412","#ff902330","#b9e8ff4b"];
export function seasonWash(c,season,t,lite){
  c.save();
  c.fillStyle=veil[season];
  c.fillRect(0,0,900,600);
  if(season===3){
    c.fillStyle="#edf9ffab";
    for(let j=0;j<18;j++){
      const x=j%2?899:0, y=j*39%625;
      c.beginPath();c.ellipse(x,y,25+j%4*14,25,0,0,Math.PI*2);c.fill();
    }
  }
  const wind=lite?0:t;
  c.fillStyle=tones[season];
  for(let i=0;i<(lite?8:season===3?48:22);i++){
    const x=(189*i+64+wind*13)%918 -9+18*Math.sin(wind*.81+i*.71);
    const y=(77*i+wind*(23+i%4*6))%620-10;
    if(season===1)glint(c,x,y,4+Math.sin(i+wind*3)*3,i,.75);
    else{
      c.beginPath();
      c.ellipse(x,y,season===3?2:5,season===3?2:1+1.8*Math.abs(Math.sin(wind*2+i)),i+wind,0,2*Math.PI);
      c.fill();
    }
  }
  c.restore();
}
