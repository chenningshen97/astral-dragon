// Travelling housemates. Scene actors, their paths and gestures are deliberately
// ephemeral; the calendar and rewards live in the story slot.
import {route,walkable,residents} from "./estateMap.js";
import {where220,helped220,duties220,meeting220,outings220} from "./homeCalendar220.js";
import {greet220,work220,finishDate220} from "./homeLife220.js";
import {prepareLife,drawLife} from "./lifeArt.js";
import {glint} from "./actors.js";
import {drawProp} from "./estateAtlas.js";
import {timeSkip} from "./weather.js";
import {sound} from "./audio.js";
const {PI,min,max,abs,sin,cos,hypot}=Math;
const anchors={
 room:[655,323,712,341],pantry:[480,329,543,391],orchard:[336,435,619,399],
 study:[299,442,169,368],bedroom:[299,442,653,476],yard:[294,411,594,456],
 flowers:[106,395,571,389],pier:[333,353,570,341],farm:[350,363,573,354],
 park:[268,413,602,389],glass:[280,403,620,354],pasture:[246,428,516,491]
};
const festive=["#ffccad","#abe7ff","#e0ebff","#ffe4a2"];
const tint=["#cd5a62","#256594","#435290","#c5712f"];
function pick(e,x,y){
 if(walkable(e.area,e.list,x,y))return {x,y};
 for(let j=1;j<10;j++)for(let k=0;k<8;k++){
   const u=x+18*j*cos(k*PI*.25),v=y+18*j*sin(k*PI*.25);
   if(walkable(e.area,e.list,u,v))return {x:u,y:v};
 }
 return {x:e.p.x,y:e.p.y};
}
export function syncCompany220(e,fresh=false){
 const a=e.s.cottage.household;
 if(!a||!e.s.sky?.saga)return;
 if(fresh){
  // Outdoor map sites may be shared constants. Never insert a mobile actor
  // in a global site list or mutate the saved furniture list.
  e.list=e.list.filter(o=>!o.id.startsWith("guest:"));
  if(e.props)e.props=e.props.filter(o=>o.guest===undefined);
  e.home220=[];e.outing220=null;
 }
 const group=e.home220;
 if(!group||!anchors[e.area])return;
 for(let i=0;i<4;i++){
  const o=group.find(v=>v.i===i),area=where220(e.s,i);
  if(o){
   if(area===e.area||e.target===o||e.outing220?.o===o)continue;
   group.splice(group.indexOf(o),1);
   const ix=e.list.indexOf(o);if(ix>=0)e.list.splice(ix,1);
   if(e.near===o)e.near=null;
   const idx=e.labels.findIndex(v=>v.o===o);
   if(idx>=0){e.labels[idx].b.remove();e.labels.splice(idx,1);}
  }
  if(area!==e.area)continue;
  const points=anchors[area],order=group.length%2,idx=order*2;
  const base=pick(e,points[idx],points[idx+1]+Math.floor(group.length/2)*82);
  const to=pick(e,points[2-idx],points[3-idx]);
  const item={id:"mate:"+i,i,name:residents[i],x:base.x,y:base.y,ax:base.x,ay:base.y,h:125,w:80,solid:0,
    home:base,other:to,path:[],away:false,wait:1.2+i*.29,pace:0,step:0,face:e.p.x<base.x?-1:1,
    show:0,task:0,cool:.93,bed:-1,plant:null,fade:0};
  group.push(item);e.list.push(item);
  prepareLife("allies2");prepareLife("lodgers220");
  const b=document.createElement("button");
  b.dataset.action="home:walk:"+item.id;b.dataset.kind="place";
  b.textContent=item.name+(meeting220(e.s,i)>=0?" · 相约":"");
  if(meeting220(e.s,i)>=0)b.classList.add("new");
  e.signs.append(b);e.labels.push({o:item,b});
 }
}
export function mateHint220(e,o){
 const k=meeting220(e.s,o.i);
 if(k===0)return ["和"+o.name+"钓鱼",null,"在任意钓位钓上一尾鱼"];
 if(k>0)return [outings220[k],null,"等到"+(k===1?"黄昏":"入夜")+" · 农作物仍按真实时间生长"];
 return ["和"+o.name+"聊天",null,o.task>0?"正在帮忙":"小屋的休息与邀约可以查看日程"];
}
function beginMoment(e,o,k,caught){
 const line=finishDate220(e.s,o.i,e.area,caught);
 if(!line)return;
 o.show=2.6;o.wait=14;o.path.length=0;o.face=e.p.x<o.x?-1:1;
 const mark=e.labels.find(v=>v.o===o);
 if(mark){mark.b.textContent=o.name;mark.b.classList.remove("new");}
 e.outing220={o,k,line,age:0};
 syncCompany220(e);
 e.room.rig.triggerGesture("lookPet");
 e.commit();sound(732,.3,.016,1.4);
}
export function catchTogether220(e){
 const friend=e.home220?.find(o=>meeting220(e.s,o.i)===0);
 if(friend)beginMoment(e,friend,0,true);
}
export function talk220(e,o){
 const i=o.i,k=meeting220(e.s,i);
 if(e.outing220?.o===o)return e.say(e.outing220.line);
 if(k===0)return e.say(o.name+"已经备好鱼饵。去任意钓位，按 E 甩竿，再在青色区间提竿。");
 if(k>0){
  e.s.cottage.offset+=timeSkip(e.s,k===1?"dusk":"night");
  e.dayLabel();beginMoment(e,o,k,false);return;
 }
 o.show=2.7;o.wait=3.5;o.path.length=0;o.task=0;o.face=e.p.x<o.x?-1:1;
 const line=greet220(e.s,i);
 if(line){e.room.rig.triggerGesture("playStarlight");e.say(line);e.commit();}
 else e.say(o.name+"挥了挥手，准备回家啦。");
}
function findJob(e,o){
 const i=o.i;
 if(e.area!==duties220[i]||meeting220(e.s,i)>=0||helped220(e.s,i)||e.s.cottage.household.away&(1<<i))return;
 if(i===1){
  if(e.intent||e.orders.length||(e.s.cottage.ranch.helper&&e.s.nian?.follow&&e.s.nian.wins))return;
  const now=Date.now(),beds=e.s.cottage.plots;
  const j=beds.findIndex(p=>p&&!p.watered&&p.readyAt>now);
  if(j<0)return;
  const at=e.list.find(p=>p.id==="plot:"+j);
  if(!at||e.target===at)return;
  o.bed=j;o.plant=beds[j];o.site=at;
  const end=pick(e,at.ax+33,at.ay+8);
  o.path=route(e.area,e.list,o,end.x,end.y);
 }
 if(i===2){
  o.pet=e.s.spirits.pack.findIndex(p=>p.owned&&p.xp<300);
  if(o.pet<0)return;
 }
 o.task=1.35;
}
function doJob(e,o,h){
 if(o.i===1&&(e.intent||e.orders.length||e.target===o.site||e.s.cottage.plots[o.bed]!==o.plant||
  (e.s.cottage.ranch.helper&&e.s.nian?.follow&&e.s.nian.wins)||hypot(o.x-o.site.x,o.y-o.site.ay)>75)){
  o.task=0;return;
 }
 o.task-=h;
 if(o.i===1)o.face=-1;
 if(o.task>0)return;
 if(o.i===2)o.pet=e.s.spirits.pack.findIndex(p=>p.owned&&p.xp<300);
 const done=work220(e.s,o.i,e.area,Date.now(),o.bed);
 o.task=0;o.wait=2;
 if(done){
  if(o.i===1)e.fx.work(e,o.site,"water",o.bed,o.plant.crop,o);
  if(o.i===2){
   const a=e.pack218?.find(v=>v.v.owned);
   if(a){a.heart=1.8;a.treat=1.4;a.action=1.45;}
  }
  o.show=1.65;e.say(done);e.commit();
 }
}
export function stepCompany220(e,h){
 const scene=e.outing220;
 if(scene){
  scene.age+=h;
  if(scene.age>13){e.outing220=null;syncCompany220(e);}
 }
 const group=e.home220;
 if(!group?.length)return;
 for(let j=0;j<group.length;j++){
  const o=group[j];
  o.show=max(0,o.show-h);o.cool-=h;o.fade=min(1,o.fade+h*3.5);
  const pause=e.target===o||o.show>.01||scene?.o===o;
  const point=!pause&&o.path.at(-1);
  if(!point){
   o.pace*=1-15*h;
   if(pause)continue;
   if(o.task>0){doJob(e,o,h);continue;}
   if(o.cool<=0){
    o.cool=2;findJob(e,o);
    if(o.task>0)continue;
   }
   o.wait-=h;
   if(o.wait>0||e.reduced||meeting220(e.s,o.i)>=0||
     e.sky.night&&e.area!=="pantry"&&e.area!=="room")continue;
   o.away=!o.away;
   const dest=o.away?o.other:o.home;
   o.path=route(e.area,e.list,o,dest.x,dest.y);
   o.wait=3.2+o.i;
  }else{
   const dx=point.x-o.x,dy=point.y-o.y,d=hypot(dx,dy),step=min(d,h*(o.task?119:57));
   if(d>.001){
    o.ax=o.x+=dx/d*step;o.ay=o.y+=dy/d*step;
    if(abs(dx)>.3)o.face=dx>0?1:-1;
    o.step=(o.step+step*.145)%(2*PI);
    o.pace+=(1-o.pace)*h*17;
   }
   if(d<=step+.001)o.path.pop();
  }
 }
}
function parasol(c,i,t){
 c.save();c.translate(22,-52);c.rotate(.18+.024*sin(t*3.2));
 c.lineWidth=2.3;c.strokeStyle="#7c4937";c.beginPath();c.moveTo(0,4);c.lineTo(0,-79);c.stroke();
 c.translate(0,-68);c.lineWidth=.9;c.strokeStyle="#ffe6ab";
 for(let j=0;j<12;j++){
  const a=j*PI/6,b=a+PI/6;
  c.beginPath();c.moveTo(0,-22);c.lineTo(62*cos(a),14*sin(a));
  c.quadraticCurveTo(50*cos(a+PI/12),11*sin(a+PI/12)-2,62*cos(b),14*sin(b));
  c.closePath();c.fillStyle=j%2?tint[i]:festive[i];c.fill();c.stroke();
 }
 glint(c,0,-22,5,t);c.restore();
}
function gesture(c,i,q,t){
 const age=1-min(q/2.7,1),f=sin(PI*age);
 if(i===0){
  c.strokeStyle="#e63d5b";c.lineWidth=1.2;c.beginPath();c.moveTo(17,-54);
  c.quadraticCurveTo(34,-72,42+7*sin(t*5),-46-f*20);c.stroke();
  c.fillStyle="#ffc76a";c.beginPath();c.arc(42+7*sin(t*5),-46-f*20,4,0,2*PI);c.fill();
 }else if(i===1){
  c.save();c.translate(13+37*age,-45-22*f);c.rotate(-.2+.25*sin(t*6));
  c.fillStyle="#eafaff";c.beginPath();c.moveTo(-13,-5);c.lineTo(14,-5);c.lineTo(7,2);c.lineTo(-7,2);c.fill();
  c.fillStyle="#85d9ef";c.beginPath();c.moveTo(-6,-5);c.lineTo(0,-15);c.lineTo(6,-5);c.fill();c.restore();
 }else if(i===2){
  glint(c,15,-63,9*f,t*1.2,.7);
  for(let j=0;j<4;j++)glint(c,26+j*6,-55-f*(35+j*4),3*f,t+j);
 }else{
  for(let j=0;j<5;j++)drawLife(c,"flower0",21+18*sin(j*2+age),-29-(.53+.12*j)*f*63,11);
 }
}
function paint(c,e,o,t){
 const i=o.i,a=e.s.cottage.household,lite=e.reduced||e.low;
 const dress=e.s.sky.saga.bond[i]>=80&&!!(a.robes&(1<<i));
 const variant=dress&&prepareLife("lodgers220")?.naturalWidth;
 const image=variant?prepareLife("lodgers220"):e.assets?.allies2||prepareLife("allies2");
 if(!image?.naturalWidth)return;
 const h=e.area==="farm"?108:119,w=variant?h:h*.75;
 const u=variant?i%2*627:i*543,v=variant?Math.floor(i/2)*627:0;
 const step=lite?0:sin(o.step)*o.pace;
 const rest=lite?0:sin(t*2.4+i),working=!o.path.length&&o.task>0;
 const show=!lite&&o.show>0&&e.s.sky.saga.bond[i]>=70;
 const bow=show?max(0,sin(o.show*3.4))*(i===2?.17:.055):0;
 const warm=(e.sky.weather==="snow"||e.sky.weather==="storm")&&(e.area==="room"||e.area==="pantry");
 c.save();c.translate(o.x,o.y);c.globalAlpha=lite?1:o.fade;
 c.fillStyle="#36194148";c.beginPath();c.ellipse(0,-1,28-3*abs(step),6,0,0,PI*2);c.fill();
 c.scale(o.face,1);
 c.translate(step*1.6,1-abs(step)*4);
 c.rotate(bow+.031*step+.013*rest+(working?.087*sin(o.task*2):0));
 c.scale(1-.012*rest,1+.01*rest-.02*step**2);
 c.drawImage(image,u+1,v+1,(variant?627:543)-2,(variant?627:724)-2,-w*.5,-h,w,h);
 if((e.sky.weather==="rain"||e.sky.weather==="storm")&&
   (e.area==="farm"||e.area==="yard"||e.area==="flowers"||e.area==="pier"||e.area==="pasture"||e.area==="park"))
   parasol(c,i,t);
 if(working){
   if(i===1){
    drawProp(c,"can",24,-31,40);
    c.fillStyle="#9df4ff";
    for(let j=0;j<5;j++)c.fillRect(38+j*1.4,-38+33*((j*.23+o.task*2)%1),1.6,3.2);
   }else if(i===2)drawLife(c,"fish1",26,-29,36);
   else drawProp(c,"basket",21,-27,42);
 }else if(warm){
   c.strokeStyle="#fff7dfbb";c.lineWidth=1.4;c.beginPath();
   c.moveTo(18,-42);c.quadraticCurveTo(32,-51,18+7*rest,-66);c.stroke();
   glint(c,18,-44,6+rest,0,.95);
 }else if(meeting220(e.s,i)===0||e.outing220?.o===o&&e.outing220.k===0){
   c.strokeStyle="#673920";c.lineWidth=2;c.beginPath();c.moveTo(18,-39);
   c.quadraticCurveTo(57,-113,116,-64+4*rest);c.stroke();
   c.lineWidth=1;c.strokeStyle="#fff4da";c.beginPath();c.moveTo(116,-64+rest*4);c.lineTo(120,5);c.stroke();
   drawLife(c,"fish1",120,9+rest*3,20);
 }
 if(show)gesture(c,i,o.show,t);
 c.restore();
}
export function paintCompany220(c,e,front){
 const group=e.home220;
 if(!group?.length)return;
 for(let j=0;j<group.length;j++){
  const o=group[j];
  if(front===(o.y>e.p.y))paint(c,e,o,e.reduced?0:e.t);
 }
}
export function paintMoment220(c,e){
 const a=e.outing220;
 if(!a)return;
 const t=e.reduced?2:a.age,night=a.k===2;
 c.save();c.globalAlpha=min(1,a.age,13-a.age);
 if(a.k){
  c.fillStyle=night?"#14296550":"#ec9d4428";c.fillRect(0,0,900,600);
  c.save();c.globalCompositeOperation="lighter";c.lineCap="round";
  for(let j=0;j<(e.low?7:18);j++){
   const u=(t*.36+j*.319)%1,x=(j*177)%920-u*147,y=46+(j*23)%149+u*87;
   c.globalAlpha=min(1,a.age,13-a.age)*sin(PI*u);
   if(night){
    c.strokeStyle="#a4e3ffce";c.lineWidth=j%2?1.4:2;c.beginPath();c.moveTo(x,y);
    c.lineTo(x+73,y-43);c.stroke();
   }
   glint(c,x,y,night?6:4,t+.4*j,night?.1:.86);
  }
  if(!night){
   c.fillStyle="#ffe3a1";c.beginPath();c.arc(554,150,34,0,PI*2);c.fill();
   c.strokeStyle="#ffecab";c.lineWidth=1.9;
   for(let k=0;k<9;k++){
    const dx=11*sin(k+t),y=190+k*5,w=32-k*2;
    c.beginPath();c.moveTo(554+dx-w,y);c.lineTo(554+dx+w,y);c.stroke();
   }
  }
  c.restore();
 }
 const x=e.camX+e.width/e.scale*.5,y=e.camY+(e.height-128)/e.scale;
 c.translate(x,y);c.scale(1/e.scale,1/e.scale);
 c.font='bold 17px "Microsoft YaHei",sans-serif';c.textAlign="center";c.textBaseline="middle";
 const w=min(e.width-100,Math.ceil(c.measureText(a.line).width)+56);
 c.fillStyle="#161e3de0";c.strokeStyle="#f4d38c";c.lineWidth=1.4;
 c.beginPath();c.roundRect(-w*.5,-24,w,48,16);c.fill();c.stroke();
 c.fillStyle="#fff3d9";c.fillText(a.line,0,0,w-28);c.restore();
}
