// Mouse gestures in world coordinates. A click is still an interaction until
// the drag passes a 5 px threshold. Preview poses never mutate persisted data.
import {atPoint,freeSpot,relocate} from "./estateMap.js";
import {byPiece,furnishedRoom} from "./decor.js";
import {moveBed,nestSpace} from "./homeNest218.js";
import {drawFurniture} from "./decorArt.js";
import {drawBed218} from "./homeScenery218.js";
import {sound} from "./audio.js";

function track(e,ev){
  const p=e.aim218||(e.aim218={});
  p.x=ev.offsetX/e.scale+e.camX;
  p.y=ev.offsetY/e.scale+e.camY;
  return p;
}
function select(e,p){
  if(!p||e.sheet||e.lounge.prop)return;
  const bed=e.area==="park";
  if(!bed&&!furnishedRoom(e.area))return;
  const o=atPoint(bed?e.nests218:e.list,p.x,p.y);
  if(!o||!bed&&!o.id.startsWith("use:"))return;
  const id=bed?o.i:o.id.slice(4);
  if(!bed&&!byPiece[id])return;
  return {area:e.area,bed,id,x:o.x,y:o.y,turn:(o.placed||o.bed)?.turn||0,
    dx:o.x-p.x,dy:o.y-p.y,level:o.bed?.level};
}
function allowed(e,g){
  if(g.bed)return nestSpace(e.s.cottage.refuge.beds,g.id,g.x,g.y);
  const covered=Math.abs(e.p.x-g.x)<byPiece[g.id].ink*.37&&Math.abs(e.p.y-g.y+10)<18;
  return !covered&&freeSpot(g.area,e.list,g);
}
function place(e,g){
  const {id,x,y,area,turn,bed}=g;
  if(!allowed(e,g)||!(bed?moveBed(e.s,id,x,y,turn):relocate(e.s,{area,id,x,y,turn}))){
    return e.say("这里有些挤，给通道和伙伴留一点空间吧。");
  }
  e.stop();
  e.refresh();e.commit();sound(585,.11,.022,1.37);
  e.say(bed?"小窝已安放，入夜后伙伴会来这里休息。":"摆好了 · 按 R 可调整朝向");
}
export function cancelGrip(e){
  const id=e.grip218?.pointer;
  if(e.grip218){e.suppress218=true;e.canvas.style.cursor="";}
  e.grip218=e.aim218=null;
  if(id!==undefined&&e.canvas.hasPointerCapture?.(id))e.canvas.releasePointerCapture(id);
}
export function gripKeys(e,k){
  const g=e.grip218;
  if(g&&k==="Escape"){cancelGrip(e);return true;}
  if(k==="KeyR"){
    const item=g||select(e,e.aim218);
    if(item){
      item.turn=(item.turn+1)%4;
      if(g)g.active=true;
      else place(e,item);
      return true;
    }
  }
  return !!g?.active;
}
export function wireGrip(e){
  const cv=e.canvas,move=cv.onpointermove,click=cv.onclick,leave=cv.onpointerleave;
  e.suppress218=false;
  cv.onclick=ev=>{if(!e.suppress218)click(ev);e.suppress218=false;};
  cv.onpointerdown=ev=>{
    if(e.grip218||ev.button!==0||ev.isPrimary===false)return;
    e.suppress218=false;
    const g=select(e,track(e,ev));
    if(!g)return;
    g.pointer=ev.pointerId;g.ox=ev.offsetX;g.oy=ev.offsetY;
    e.grip218=g;
    cv.setPointerCapture?.(g.pointer);
  };
  cv.onpointermove=ev=>{
    const g=e.grip218;
    if(!g){
      if(e.area==="park"||furnishedRoom(e.area))track(e,ev);
      return move(ev);
    }
    if(g.pointer!==ev.pointerId)return;
    if(!g.active){
      if(Math.hypot(ev.offsetX-g.ox,ev.offsetY-g.oy)<5)return;
      e.stop();g.active=true;cv.style.cursor="grabbing";
    }
    const p=track(e,ev);
    g.x=Math.round(p.x+g.dx);g.y=Math.round(p.y+g.dy);
  };
  cv.onpointerleave=ev=>{if(!e.grip218){e.aim218=null;leave(ev);}};
  cv.onpointerup=ev=>{
    const g=e.grip218;
    if(!g||g.pointer!==ev.pointerId)return;
    e.grip218=null;
    if(!g.active)return;
    e.suppress218=true;
    cv.style.cursor="";
    if(!e.sheet&&e.area===g.area)place(e,g);
  };
  cv.onpointercancel=cv.onlostpointercapture=ev=>{
    if(e.grip218?.pointer===ev.pointerId)cancelGrip(e);
  };
}
export function previewGrip(e,c,t){
  const g=e.grip218;
  c.save();
  c.beginPath();c.ellipse(g.x,g.y-6,g.bed?56:byPiece[g.id].ink*.45,19,0,0,Math.PI*2);
  c.fillStyle=allowed(e,g)?"#93ffd16e":"#fa544eab";c.fill();
  c.strokeStyle="#fff5cb";c.lineWidth=1.5;c.stroke();
  c.globalAlpha=.83;
  if(g.bed)drawBed218(c,g,g.id,t);
  else drawFurniture(c,g,t,e.reduced||e.low,e.dim);
  c.restore();
}
