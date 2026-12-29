// The saddle belongs to a journey, not the combat party. Borrowing a mount
// never recruits its spirit or changes who receives companion bond progress.
import {prepareRigs,drawRider} from "./rideRig219.js";
import {spiritGlow} from "./spiritArt217.js";
import {ground211,path211} from "./roads211.js";
const {PI,max,min,hypot,abs,sin,cos}=Math;
const TAU=PI*2,N=14,clamp=(x,a,b)=>min(b,max(a,x));
const speed=[1.54,1.8,1.44,1.28];
const names=["青龙","白虎","朱雀","玄武"];
const action=["腾云 · 同层导航可直飞","疾驰 · 空格飞跃","滑翔 · 长按移动借风加速","踏浪 · 可漫游海岸"];
const ink=["#69f6cf","#c3e7ff","#ffaf52","#66ddff"];
export const rideSpeed219=(id,m)=>id===2&&m?speed[2]*(1+.38*m.wind):speed[id]||1;
// A dragon can fly a straight route within either world, never around a
// crossing's unlock checks. Switching mounts recalculates any active route.
export function routeRide219(id,from,to){
 if(id!==0||from.layer!==to.layer)return path211(from,to);
 return [{x:from.x,y:from.y,layer:from.layer},{x:to.x,y:to.y,layer:to.layer}];
}
export function rideName219(s){
 const id=s.sea?.ride;
 return names[id]?(s.spirits?.pack[id]?.owned?"":"试骑 · ")+names[id]:"召唤神兽";
}
export function clearTrial219(s){
 const id=s.sea?.ride;
 if(s.sea&&(!names[id]||!s.spirits?.pack[id]?.owned))s.sea.ride=-1;
}
export function cycle219(s,sea=false){
 const old=s.sea.ride;
 const id=s.sea.ride=old>=0&&old<4?(old===3?-1:old+1):0;
 if(id===-1)return sea?"离开坐骑 · 自由游弋":"离开坐骑 · 自由漫步";
 return rideName219(s)+"　"+(sea?"潜游 · Shift 加速":action[id]);
}
export function mount219(){
 return {id:-1,face:1,facing:0,oldFace:1,oldFacing:0,time:0,wind:0,pace:0,phase:0,turn:0,bank:0,jump:0,
  x:NaN,y:NaN,flight:0,cd:0,settling:false,fx:0,fy:0,tx:0,ty:0,
  trail:new Float32Array(N*3),heading:new Float32Array(N),paw:new Int8Array(N),stride:0,side:1,index:0,samples:0,last:0};
}
export function bakeRide219(assets){prepareRigs(assets);}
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
  m.id=id;m.x=p.x;m.y=p.y;m.samples=m.index=m.last=m.pace=m.bank=m.phase=0;
  m.face=p.face||1;m.facing=0;m.time=0;m.turn=0;
  m.stride=m.jump=m.flight=m.cd=m.wind=0;return;
 }
 m.x=p.x;m.y=p.y;
 m.time+=h;m.cd=max(0,m.cd-h);m.turn=max(0,m.turn-h*8.7);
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
 m.phase=(m.phase+min(d,330*h)/(id===3?71:id===1?98:121))%1;
 if(id===1&&!m.flight)m.stride+=d;
 if(d>.012&&m.time-m.last>.023){
   const n=m.index*3;
   m.trail[n]=p.x;m.trail[n+1]=p.y;m.trail[n+2]=m.time;
   m.paw[m.index]=0;
   if(id===1&&m.stride>=37&&!m.flight&&!m.jump){
    m.stride%=37;m.side=-m.side;
    m.paw[m.index]=m.side;m.heading[m.index]=Math.atan2(dy,dx);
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
function fireFeather(c,x,y,t,z){
 c.save();c.translate(x,y);c.rotate(1.7*sin(t));c.scale(z,z);
 c.globalCompositeOperation="source-over";
 c.fillStyle="#ff733d";c.beginPath();c.moveTo(0,6);
 c.quadraticCurveTo(-8,0,-1,-13);c.quadraticCurveTo(8,-3,0,6);c.fill();
 c.strokeStyle="#ffefa6";c.beginPath();c.moveTo(1,10);c.lineTo(0,-9);c.lineWidth=1.5;c.stroke();c.restore();
}
export function drawRide219(c,m,x,y,scale=1,lite=false,underwater=false){
 if(!m||m.id<0)return false;
 const id=m.id,t=m.time,air=id===0||id===2,wet=underwater||id===3;
 c.save();c.translate(x,y);
 if(!lite){
  c.save();c.globalCompositeOperation="lighter";
  for(let i=0;i<m.samples;i++){
   const a=i*3,u=(t-m.trail[a+2])/.41;if(u>=1)continue;
   const dx=m.trail[a]-x,dy=m.trail[a+1]-y;
   c.globalAlpha=.7*(1-u);
   c.strokeStyle=ink[id];c.lineWidth=scale*(1.4+2*(1-u));
   if(wet){
    c.beginPath();c.ellipse(dx,dy,scale*(8+41*u),scale*(2+12*u),0,.17,PI-.17);c.stroke();
   }else if(id===1&&m.paw[i]){
    print(c,dx,dy,m,i,scale);
   }else if(air){
    if(id===2&&!(i%4))fireFeather(c,dx+31*scale*sin(i+u),dy-(28+u*46)*scale,i+t*3,scale);
    if(i&&m.trail[a-1]<m.trail[a+2]){
     const side=9*scale*sin(t*8+u*6);
     c.beginPath();c.moveTo(dx-side,dy-(14+u*25)*scale);
     c.lineTo(m.trail[a-3]-x-side,m.trail[a-2]-y-(16+u*25)*scale);c.stroke();
    }
   }
   const r=scale*(2.2+1.4*cos(i*9))*(1-u*.73);
   c.fillStyle=i%3?"#fff4c7":ink[id];c.beginPath();
   c.arc(dx+scale*sin(7*i+u)*(21+9*u),dy-(3+u*(air?57:26))*scale,r,0,TAU);c.fill();
  }
  c.restore();
 }
 c.scale(scale,scale);
 if(!lite)seal(c,id,t);
 c.fillStyle=underwater?"#08233d26":air?"#16204044":"#1d153e59";
 c.beginPath();c.ellipse(0,0,(m.facing?46:62)*(1-.27*m.jump),12*(1-.35*m.jump),0,0,TAU);c.fill();
 if(!lite&&(wet||air)){
  c.strokeStyle=ink[id];c.globalAlpha=.36;c.lineWidth=1.9;
  c.beginPath();c.ellipse(0,0,60+sin(t*3)*6,12+sin(t*3)*1.5,0,0,TAU);c.stroke();c.globalAlpha=1;
 }
 if(underwater&&!lite)c.translate(0,4*sin(t*2.4)-7);
 const ok=drawRider(c,m,lite);
 c.restore();return ok;
}
