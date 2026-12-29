// Short local routines, driven by the existing room clock. No save writes or
// background tasks. A player's click freezes the chosen speaker until arrival.
import {route} from "./estateMap.js";
import {drawProp} from "./estateAtlas.js";
import {glint} from "./actors.js";

const routines={
  "use:shelf":"靠在旧书架边听风",
  "use:desk":"伏在桌边看新画",
  "rest:fire":"倚在炉边听柴火噼啪响",
  "rest:canopy":"伏在床边打盹",
  "rest:mat":"蜷在软榻边晒太阳",
  "use:chair":"在椅子旁歇脚",
  "use:bed":"窝在床边吹晚风",
  room:"趴在桌边等茶凉",
  kitchen:"守着刚出炉的点心",
  echoes:"在书架旁翻旅行手记",
  mail:"好奇地拨弄信纸",
  telescope:"在天文镜下数星星",
};
function kind(o){
  return o.id.startsWith("use:suite15_")?"use:chair":o.id.startsWith("use:suite5_")?"use:bed":o.id;
}
export function visitors(e){
  e.company=Object.create(null);
  e.guests=[];
  if(e.reduced)return;
  const rests=e.list.filter(o=>routines[kind(o)]);
  // Prefer placed pieces to the fixtures at the edges of the room.
  rests.sort((a,b)=>Number(a.solid===0)-Number(b.solid===0));
  if(!rests.length)return;
  for(const o of e.list){
    if(o.id!=="visit"&&!o.id.startsWith("guest:")&&!o.id.startsWith("pet:"))continue;
    const i=e.guests.length;
    o.home={ax:o.x,ay:o.y};
    o.wait=2.7+i*1.45;
    o.rooms=rests;
    o.choice=i%rests.length;
    const f=o.id==="visit"?9:o.id==="pet:fox"?13:o.id==="pet:cat"?12:-1;
    o.layer=e.props?.find(p=>f<0?p.guest!==undefined:p.fixed===f);
    o.left=false;
    o.stride=0;
    o.bounce=0;
    o.resting=null;
    o.going=null;
    o.path=[];
    e.company[o.id]=o;
    e.guests.push(o);
  }
}
export function guestTick(e,dt){
  const group=e.guests;
  for(let i=0;i<group.length;i++){
    const o=group[i];
    o.speed=0;
    if(o===e.target){o.bounce=0;continue;}
    if(o.wait>0){o.wait-=dt;continue;}
    if(!o.path.length){
      let dest=o.home;
      if(!o.resting){
        const opt=o.rooms[o.choice];
        o.choice=(o.choice+1)%o.rooms.length;
        if(e.lounge.prop===opt || group.some(b=>b.going===opt||b.resting===opt)){
          o.wait=1.6;continue;
        }
        dest=opt;
      }
      o.path=route(e.area,e.list,o,dest.ax,dest.ay);
      if(!o.path.length){o.wait=2;o.resting=null;continue;}
      o.going=dest;
      o.resting=null;
    }
    const p=o.path[o.path.length-1],dx=p.x-o.x,dy=p.y-o.y;
    const distance=Math.hypot(dx,dy),step=Math.min(distance,dt*(o.id.startsWith("pet:")?65:43));
    if(distance){
      if(Math.abs(dx)>.1)o.left=dx<0;
      o.stride+=step*.18;
      o.speed=.78;o.phase=o.stride/Math.PI;
      o.bounce=Math.sin(o.stride)**2*3;
      o.ax=o.x+=dx/distance*step;
      o.ay=o.y+=dy/distance*step;
    }
    if(o.layer&&o.layer.y!==o.y){
      // Keep depth sorted in place. Only mobile, per-visit records move.
      const rows=e.props,p=o.layer;
      let j=rows.indexOf(p);
      p.y=o.y;
      while(j>0&&rows[j-1].y>p.y){rows[j]=rows[j-1];j--;}
      while(j<rows.length-1&&rows[j+1].y<p.y){rows[j]=rows[j+1];j++;}
      rows[j]=p;
    }
    if(distance<=step&&o.path.pop()&&!o.path.length){
      const d=o.going;
      o.wait=d===o.home?4+i:7;
      o.resting=d===o.home?null:d;
      o.going=null;
      o.bounce=0;
      o.left=d===o.home?false:d.x<o.x;
    }
  }
}
export function busy(o){
  return o?.resting?o.name+"正"+routines[kind(o.resting)]+"。":"";
}
export function pastime(c,o,t){
  if(!o?.resting)return;
  const id=kind(o.resting),pet=o.id.startsWith("pet:"),x=o.x,y=o.y;
  if(!pet&&(id==="echoes"||id==="mail"||id==="use:shelf"||id==="use:desk")){
    drawProp(c,"book",x+6,y-14+Math.sin(t*2),32);
    return;
  }
  if(id==="rest:fire"||id==="room"||id==="kitchen"){
    c.save();c.strokeStyle="#fff8d9";c.lineCap="round";c.lineWidth=1.5;
    for(let j=0;j<2;j++){
      const u=(t*.53+j*.5)%1;
      c.globalAlpha=Math.sin(u*Math.PI)*.86;
      const xx=x+18+4*Math.sin(u*5),yy=y-33-u*23;
      c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+5,yy-5,xx,yy-10);c.stroke();
    }
    c.restore();return;
  }
  glint(c,x+21,y-(pet?43:69),5+2*Math.sin(t*3),t*.4,.8);
}
