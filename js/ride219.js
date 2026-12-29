import {activeBeast} from "./nursery221.js";
// The saddle belongs to a journey, not the combat party. Borrowing a mount
// never recruits its spirit or changes who receives companion bond progress.
import {saddle220,resetSaddle220,stepSaddle220} from "./rideMotion220.js";
export {rideAction220} from "./rideMotion220.js";
import {wake220,strike220} from "./rideAura220.js";
import {ridingPose222,change222,travel222,bakeDawn222,frostWake222,separated222} from "./rideDawn222.js";
import {prepareRigs,drawRider} from "./rideRig219.js";
import {spiritGlow} from "./spiritArt217.js";
import {ground211,path211} from "./roads211.js";
const {PI,max,min,hypot,abs,sin,cos}=Math;
const TAU=PI*2,N=14,clamp=(x,a,b)=>min(b,max(a,x));
const speed=[1.54,1.8,1.44,1.28];
const names=["青龙","白虎","朱雀","玄武"];
const action=["腾云 · 同层导航可直飞","疾驰 · 空格飞跃","滑翔 · 长按移动借风加速","踏浪 · 可漫游海岸"];
const ink=["#69f6cf","#c3e7ff","#ffaf52","#66ddff"];
export const rideSpeed219=(id,m)=>(id===2&&m?speed[2]*(1+.38*m.wind):speed[id]||1)*(1+(m?.swiftness||0));
// A dragon can fly a straight route within either world, never around a
// crossing's unlock checks. Switching mounts recalculates any active route.
export function routeRide219(id,from,to){
 if(id!==0||from.layer!==to.layer)return path211(from,to);
 return [{x:from.x,y:from.y,layer:from.layer},{x:to.x,y:to.y,layer:to.layer}];
}
export function rideName219(s){
 const id=s.sea?.ride;
 return names[id]?((activeBeast(s,id)||s.spirits?.pack[id]?.owned)?"":"试骑 · ")+names[id]:"召唤神兽";
}
export function clearTrial219(s){
 const id=s.sea?.ride;
 if(s.sea&&(!names[id]||(!s.spirits?.pack[id]?.owned&&!activeBeast(s,id))))s.sea.ride=-1;
}
export function cycle219(s,sea=false){
 const old=s.sea.ride;
 const id=s.sea.ride=old>=0&&old<4?(old===3?-1:old+1):0;
 if(id===-1)return sea?"离开坐骑 · 自由游弋":"离开坐骑 · 自由漫步";
 return rideName219(s)+"　"+(sea?"潜游 · Shift 加速":action[id]);
}
export function mount219(){
 return {dawn:ridingPose222(),frost:false,saddle:saddle220(),variant:0,bright:0,swiftness:0,strength:0,id:-1,face:1,facing:0,oldFace:1,oldFacing:0,time:0,wind:0,pace:0,phase:0,turn:0,bank:0,jump:0,
  x:NaN,y:NaN,flight:0,cd:0,settling:false,fx:0,fy:0,tx:0,ty:0,
  trail:new Float32Array(N*3),heading:new Float32Array(N),paw:new Int8Array(N),stride:0,side:1,index:0,samples:0,last:0};
}
export function bondRide221(m,s){
 m.frost=!!(s.frost222?.wins&&s.frost222.saddle);
 const beast=m.id>=0?activeBeast(s,m.id):null;
 m.variant=beast?.shiny?1:0;
 m.bright=beast?.stage===3?1:0;
 m.swiftness=beast?(beast.talent===0?.08:.034)+.012*beast.quality:0;
 m.strength=beast?(beast.talent===3?.12:.06)+.018*beast.quality:0;
}
export function bakeRide219(assets){bakeDawn222(assets);prepareRigs(assets);}
export function moveRide219(m,p,x,y,id,out){
 if(id===0||id===2){
   out.x=clamp(x,64,1472);out.y=clamp(y,127,972);return out;
 }
 ground211(p.layer,x,y,out);
 if(id===3){
   // Slide along the coastline rather than snapping to a distant road
   // when steering across the edge of a bay.
   const u=clamp(x,p.layer?1250:64,p.layer?1472:380),v=clamp(y,p.layer?485:490,p.layer?972:780);
   if((u-x)**2+(v-y)**2<(out.x-x)**2+(out.y-y)**2){out.x=u;out.y=v;}
 }
 return out;
}
// Project the landing once, so a change of direction or a slow frame cannot
// teleport a running tiger. Use the same descent for leaving the airway.
export function leap219(m,p,dx,dy,out,land=false){
 if(!land&&(m.id!==1||m.cd>0||m.flight>0))return false;
 if(!dx&&!dy){dy=m.facing;dx=dy?0:m.face;}
 const r=land?0:146/hypot(dx,dy);
 const q=moveRide219(m,p,p.x+dx*r,p.y+dy*r,m.id,out);
 const len=hypot(q.x-p.x,q.y-p.y);
 if(land&&len<.1)return false;
 // A sideways jump cannot cut across more terrain than a forward one.
 const f=!land&&len>152?152/len:1;
 m.fx=p.x;m.fy=p.y;m.tx=p.x+(q.x-p.x)*f;m.ty=p.y+(q.y-p.y)*f;
 if(f<1){ground211(p.layer,m.tx,m.ty,out);m.tx=out.x;m.ty=out.y;}
 m.settling=land;m.duration=land?clamp(len/490,.19,.7):.44;
 m.flight=m.duration;m.cd=land?0:.96;return true;
}
export function advanceLeap219(m,p,h){
 m.flight=max(0,m.flight-h);
 const t=1-m.flight/m.duration,u=t*(1.35-.35*t);
 p.x=m.fx+(m.tx-m.fx)*u;p.y=m.fy+(m.ty-m.fy)*u;
 m.jump=m.flight&&!m.settling?sin(t*PI):0;
}
export function stepRide219(m,p,h,id,run=false){
 const dx=p.x-m.x,dy=p.y-m.y,d=hypot(dx,dy);
 if(m.id!==id||!Number.isFinite(d)||d>88){
  change222(m,id,d);
  if(m.id!==id)m.variant=m.bright=m.strength=m.swiftness=0;
  m.id=id;m.x=p.x;m.y=p.y;m.samples=m.index=m.last=m.pace=m.bank=m.phase=0;
  m.face=p.face||1;m.facing=0;m.time=0;m.turn=0;
  m.stride=m.jump=m.flight=m.cd=m.wind=0;resetSaddle220(m.saddle,m.face);return;
 }
 m.x=p.x;m.y=p.y;
 m.time+=h;m.cd=max(0,m.cd-h);m.turn=max(0,m.turn-h*8.7);
 travel222(m,h,d);
 if(id<0)return;
 if(d>.012){
  const vertical=abs(dy)>abs(dx)*(m.facing?.96:1.22);
  const dir=vertical?(dy>0?1:-1):0,face=vertical?m.face:dx>0?1:-1;
  if(dir!==m.facing||face!==m.face){
   m.oldFace=m.face;m.oldFacing=m.facing;m.turn=1;
  }
  m.facing=dir;m.face=face;
 }
 if(id===2)m.wind=clamp(m.wind+h*(d>.012?.65:-2.7),0,1);
 const raw=h>0?min(1,d/h/(run?225:205)):0;
 m.bank+=(clamp((raw-m.pace)*2,-1,1)-m.bank)*(1-Math.exp(-h*8.3));
 m.pace+=(raw-m.pace)*(1-Math.exp(-h*13));
 stepSaddle220(m,dx,dy,d,h);
 m.phase=(m.phase+min(d,(id===1?512:id===3?240:294)*h)/(id===3?114:id===1?152:152))%1;
 if(id===1&&!m.flight)m.stride+=d;
 if(d>.012&&m.time-m.last>.023){
   const n=m.index*3;
   m.trail[n]=p.x;m.trail[n+1]=p.y;m.trail[n+2]=m.time;
   m.paw[m.index]=0;m.heading[m.index]=Math.atan2(dy,dx);
   if(id===1&&m.stride>=37&&!m.flight&&!m.jump){
    m.stride%=37;m.side=-m.side;
    m.paw[m.index]=m.side;
   }
   m.index=(m.index+1)%N;m.samples=min(N,m.samples+1);m.last=m.time;
 }
}
// The same four baked glows as the companions. Only a mount change draws
// the full seal. Travelling at speed leaves much smaller, physical signs.
function seal(c,id,t){
 if(t>.69)return;
 const f=t/.69,r=34+67*(1-(1-f)**3);
 c.save();c.scale(1,.34);c.globalCompositeOperation="lighter";
 c.globalAlpha=.76*sin(PI*f);c.lineWidth=3.1;c.strokeStyle=ink[id];
 for(let k=0;k<4;k++){
  const a=k*PI/2+f;
  c.beginPath();c.arc(0,0,r,a,a+1.28);c.stroke();
  c.beginPath();c.arc(0,0,r*.83,-a,-a+.91);c.stroke();
 }
 c.scale(1,1/.34);
 for(let j=0;j<8;j++){
  const a=j*PI/4+f*.94,x=r*cos(a),y=r*.32*sin(a)-f*47;
  spiritGlow(c,id,x,y,13);
  c.fillStyle="#fff7be";c.beginPath();c.moveTo(x,y-5);c.lineTo(x+2,y);c.lineTo(x,y+5);c.lineTo(x-2,y);c.fill();
 }
 c.restore();
}
function print(c,dx,dy,m,i,z){
 c.save();c.translate(dx,dy);c.rotate(m.heading[i]);c.scale(z,z);c.translate(0,m.paw[i]*14);
 c.fillStyle="#91c6ec";c.beginPath();c.ellipse(-3,0,5,6,0,0,TAU);c.fill();
 for(let n=-1;n<=1;n++){
  c.beginPath();c.ellipse(5-abs(n)*2,n*7,2.7,2.3,n*.37,0,TAU);c.fill();
 }
 c.restore();
}
export function drawRide219(c,m,x,y,scale=1,lite=false,underwater=false,sky=false){
 if(!m)return false;
 if(m.dawn?.swap||m.saddle?.kind==="dive"){
  c.save();c.translate(x,y);
  const detached=separated222(c,m,scale,lite);
  c.restore();
  if(detached)return true;
 }
 if(m.id<0)return false;
 const id=m.id,t=m.time,air=sky||id===0||id===2,wet=underwater||(!sky&&id===3);
 c.save();c.translate(x,y);
 if(!lite){
  wake220(c,m,x,y,scale,wet,sky);
  if(id===1&&!air&&!wet){
   c.save();
   for(let i=0;i<m.samples;i++){
    if(!m.paw[i])continue;
    const a=i*3,u=(t-m.trail[a+2])/.41;
    if(u>=1)continue;
    c.globalAlpha=.48*(1-u);
    print(c,m.trail[a]-x,m.trail[a+1]-y,m,i,scale);
   }
   c.restore();
  }
 }
 c.scale(scale,scale);
 if(!lite){
  seal(c,id,t);
  if(m.frost){c.save();frostWake222(c,m);c.restore();}
  if(m.variant||m.bright){
   c.save();c.globalCompositeOperation="lighter";
   for(let i=0;i<10;i++){
    const a=t*.97+i*TAU*.1;
    const tx=cos(a)*69,ty=sin(a)*13-13;
    c.globalAlpha=.31+.21*sin(t*2.7+i*1.9);
    spiritGlow(c,m.variant?(id+1)%4:id,tx,ty,18);
    c.fillStyle=m.variant?"#fff7bb":"#daffff";
    c.beginPath();c.ellipse(tx,ty,1.7,2.8,-a,0,TAU);c.fill();
   }
   c.restore();
  }
 }
 // The contact shadow follows elevation and foot compression. Sky mounts
 // trail a faint penumbra instead of a solid opaque ground stamp.
 const flatten=(1-.33*m.jump)*(1-.28*m.saddle.dive);
 const w=(m.facing?43:64)*flatten,h=(air?9:12)*flatten;
 c.fillStyle=underwater?"#08233d18":air?"#16204016":"#1d153e26";
 for(let i=0;i<(lite?1:3);i++){
  c.beginPath();c.ellipse(0,0,w*(1.2-i*.21),h*(1.24-i*.23),0,0,TAU);c.fill();
 }
 if(underwater&&!lite)c.translate(0,4*sin(t*2.4)-7);
 if(sky&&id!==0&&id!==2)c.translate(0,lite?-12:4*sin(t*2.7)-15);
 const ok=drawRider(c,m,lite);
 if(ok)strike220(c,m,lite);
 c.restore();return ok;
}
