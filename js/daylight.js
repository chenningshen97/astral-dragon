import { drawFestivalLamp, prepareLantern } from "./lantern.js";
import { drawProp } from "./estateAtlas.js";
import { drawCrop } from "./harvest.js";
import { prepareLife, drawLife, fishIds, flowerIds } from "./lifeArt.js";
import { terraceVisitors } from "./terrace.js";
import { glint } from "./actors.js";
import { paintBackdropLight, weatherAt } from "./weather.js";

const tau = Math.PI * 2;
const lengths = [138,157,111,134,186];
const cap = n=>Math.min(1,Math.max(0,n));
export function prepareScenes() {
  prepareLife();
  prepareLife("estate");
  prepareLife("lagoon");
  prepareLife("meadow");
  prepareLife("farm");
  prepareLantern();
}

export function pet(c,id,x,y,size,t,flip=false) {
  const hop=Math.pow(Math.max(0,Math.cos(t*1.84)),15)*size*.077;
  c.fillStyle="#43274247";
  c.beginPath(); c.ellipse(x,y-1,size*.39-hop,size*.085,0,0,tau); c.fill();
  c.save();
  c.translate(x,y-hop);
  c.rotate(Math.sin(t*1.9)*.022);
  drawLife(c,id,0,0,size,flip);
  c.restore();
}

// Three depth lanes. A turn happens near the end of each ellipse; each fish
// comes to the feeding point on a slightly different path, then disperses.
export function drawTank(c,terrace,t,lite,now=Date.now()) {
  const bg=prepareLife("lagoon");
  if (bg?.naturalWidth) c.drawImage(bg,0,0,900,600);
  const elapsed=terrace.fedAt==null?100:(now-terrace.fedAt)/1000;
  const feed=cap(elapsed*1.35)*cap((4.5-elapsed)*.7);
  if (!lite) {
    c.lineWidth=1.4;
    c.strokeStyle="#edffffad";
    for(let i=0;i<36;i++) {
      const u=(i*.61+t*(.08+i%4*.018))%1;
      const y=540-542*u, x=65+i*103%774+Math.sin(t*2+i*7)*8;
      const r=2+i%6*.85;
      c.beginPath(); c.arc(x,y,r,0,tau); c.stroke();
      c.fillStyle="#ffffffbb";
      c.beginPath(); c.arc(x-r*.3,y-r*.37,r*.27,0,tau); c.fill();
    }
    glint(c,801,433,10+Math.cos(t*3)*7,.4);
    glint(c,114,465,13+Math.sin(t*3)*5,t*.4);
    if(elapsed>=0 && elapsed<3) {
      c.fillStyle="#ffd582";
      for(let i=0;i<19;i++) {
        const y=60+elapsed*(72+i%5*20)-i*3;
        if(y>35 && y<226) {
          c.beginPath();c.arc(430+74*Math.cos(i*3.9)+18*Math.sin(t+i),y,3,0,tau);c.fill();
        }
      }
    }
  }
  for(let i=0;i<3;i++) {
    const id=terrace.tank[i];
    if (id<0) continue;
    const a=(.42+i*.061)*t+i*2.17-.56;
    const x=450+Math.sin(a)*(285-i*17), y=198+95*i+Math.sin(a*2)*29+6*Math.sin(t*4);
    const dir=Math.cos(a), size=lengths[id]*(.93+i*.065);
    c.save();
    c.translate(x+(320+i*122-x)*feed,y+(155+i%2*90-y)*feed);
    c.rotate(Math.cos(a*2)*.13+Math.sin(t*3+i)*.046);
    c.scale(.4+.6*cap(Math.abs(dir)*4+feed),1);
    drawLife(c,fishIds[id],0,size*.34,size,feed>.6?i===2:dir<0);
    c.restore();
  }
}

function butterfly(c,x,y,t) {
  c.save();
  c.translate(x+Math.sin(t*1.35)*51,y+Math.sin(t*2.46)*22);
  c.rotate(Math.sin(t*2.27)*.45);
  c.scale(.48+.52*Math.abs(Math.cos(7*t)),1);
  drawLife(c,"butterfly",0,19,54);
  c.restore();
}
export function drawMeadow(c,s,t,lite,now=Date.now(),actor=null,sky=weatherAt(s)) {
  const bg=prepareLife("meadow");
  if (bg?.naturalWidth) c.drawImage(bg,0,0,900,600);
  paintBackdropLight(c,sky);
  actor?.fx?.ground(c,actor);
  drawFestivalLamp(c,376,319,t,82);
  drawProp(c,"mail",230,322,65);
  drawProp(c,"scope",683,323,80);
  drawProp(c,"arch",838,355,117);
  drawProp(c,"bush",875,380,75);
  const focus=actor?.hover||actor?.target||actor?.near;
  if(focus?.solid===1) {
    c.strokeStyle="#ffe59a";c.lineWidth=3;
    c.beginPath();c.ellipse(focus.x,focus.y-36,94,49,0,0,Math.PI*2);c.stroke();
  }
  const flowers=s.life.terrace.flowers;
  let drawn=false;
  for(let i=0;i<3;i++) {
    const f=flowers[i], x=204+i*246,y=i===1?460:440;
    if(actor && !drawn && actor.p.y<y) {actor.drawLumi(c);drawn=true;}
    drawProp(c,"bed",x,y+49,187);
    if(!f) continue;
    const k=cap((now-f.plantedAt)/Math.max(1,f.readyAt-f.plantedAt));
    c.save();c.translate(x,y+8);
    c.rotate(.039*Math.cos(t*1.77+3*i));
    if (k<.46) {
      const rise=actor?.fx?.sprout(i,0,actor.t)??1;
      drawCrop(c,"berry",k<.21?0:1,0,0,(82+64*k)*rise,t+i,lite);
    } else drawLife(c,flowerIds[f.type],0,0,44+k*94);
    c.restore();
    if(!lite && k>=1) glint(c,x+Math.sin(t+i)*65,y-119+20*Math.cos(i+t),11+6*Math.cos(t*3+i),i+t*.4);
    if(f.watered && k<1) glint(c,x+26,y-35,10,.1);
  }
  if(actor && !drawn) actor.drawLumi(c);
  const mask=terraceVisitors(s,now);
  if(mask&1) {
    butterfly(c,234,284,t);
    if(!lite) butterfly(c,643,312,t+1.28);
  }
  if(mask&2) pet(c,"rabbit",326,510,70,t+.6);
  if(mask&4 || s.life.wild.cat.adopted) pet(c,"cat",587,502,75,t+1,true);
  if(mask&8 || s.life.wild.fox.adopted) pet(c,"fox",811,539,84,t+2,true);
  if(!lite) {
    c.fillStyle="#ffdfecd9";
    for(let j=0;j<16;j++) {
      const u=(j*.37+t*.059)%1;
      c.beginPath();
      c.ellipse(910-(j*119%702)-u*240+Math.cos(j+u*11)*16,u*600,6,2.6,t+j,0,tau);
      c.fill();
    }
  }
}
