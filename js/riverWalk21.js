import {hour21,day21} from "./calendar21.js";
import {temperament,PLACES} from "./tides21.js";
import {resetTravel,stepTravel} from "./motion.js";
export const PI=Math.PI,TAU=PI*2;
export const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export const coords=[
 [310,413],[700,413],[1100,413],[1490,413],
 [171,676],[1629,676],[171,921],[1629,921],
 [658,627],[900,627],[1142,627],[464,1003],[752,1003],[1048,1003],[1336,1003],[1368,664],
 [460,816],[1360,816],[757,816],[1043,816]
];
export function shopsOpen(s){
 const h=hour21(s);return h>=6&&h<23;
}
// Continuous, reversible walks between storefronts. A single target is kept until arrival.
export function step21(w,dt){
 if(!(dt>0))return;
 const p=w.p,r=w.room>=0;
 let x=+(w.keys.KeyD||w.keys.ArrowRight||0)-+(w.keys.KeyA||w.keys.ArrowLeft||0);
 let y=+(w.keys.KeyS||w.keys.ArrowDown||0)-+(w.keys.KeyW||w.keys.ArrowUp||0);
 if(x||y)w.aim=null;
 const ox=p.x,oy=p.y;
 const navigating=!!w.aim;
 if(navigating){x=w.aim[0]-ox;y=w.aim[1]-oy;}
 const len=Math.hypot(x,y),pace=w.keys.ShiftLeft||w.keys.ShiftRight?420:310;
 const k=1-Math.exp(-dt*(len?32:55));
 let vx=p.vx+((len?x/len*pace:0)-p.vx)*k,vy=p.vy+((len?y/len*pace:0)-p.vy)*k;
 if(navigating){
  // Arrive on the clicked point without sliding through it and reversing.
  const step=Math.min(len,(Math.hypot(p.vx,p.vy)*(1-k)+pace*k)*dt);
  if(len<=step+.1){vx=x/dt;vy=y/dt;w.aim=null;}
  else{vx=x*step/(dt*len);vy=y*step/(dt*len);}
 }else if(!len&&Math.hypot(vx,vy)<4){vx=vy=0;}
 p.x=clamp(ox+vx*dt,r?389:288,r?1411:1512);
 p.y=clamp(oy+vy*dt,r?397:393,r?1020:1055);
 stepTravel(p,p.x-ox,p.y-oy,dt,365,1.13);
 if(navigating&&!w.aim)p.vx=p.vy=p.moveX=p.moveY=0;
 w.quiet=p.run?0:w.quiet+dt;
}
export function go21(w,i){
 if(w.room>=0){w.aim=i===w.room?[900,604]:[900,970];return;}
 const c=coords[i];if(!c)return;
 const dx=i>=8?(c[0]>900?-92:92):0;
 w.aim=[clamp(c[0]+dx,300,1500),c[1]+(i<8?28:i<=10?54:33)];
}
export function near21(w){
 if(w.room>=0)return w.p.y>=893&&Math.abs(w.p.x-900)<200?-2:
  Math.hypot(w.p.x-900,w.p.y-470)<175?w.room:-1;
 let n=-1,dist=161;
 for(let i=0;i<coords.length;i++){
  const c=coords[i],d=Math.hypot(w.p.x-c[0],w.p.y-c[1]);
  if(d<dist){n=i;dist=d;}
 }
 return n;
}
export function enter21(w,i){
 w.aim=null;w.room=i;
 const p=w.p;
 resetTravel(p);
 w.rig?.reset();
 w.quiet=0;
 p.x=i>=0?900:w.backX;p.y=i>=0?834:w.backY;
 w.cub.x=p.x-p.face*85;w.cub.y=p.y;w.cub.hop=w.cub.phase=0;
 w.allyX=p.x+p.face*109;w.allyY=p.y-35;
}
export function stepCompanion(w,dt){
 const v=w.cub,s=w.s,p=w.p,t=w.t;
 const mood=temperament(s.summer),wet=w.wet;
 let x=p.x-p.face*(mood===0?78:97),y=p.y+17;
 if(wet&&w.scene!=="disc"){x=p.x-p.face*68;y=p.y-6;}
 else if(w.scene==="disc"){
  x=w.discX;y=w.discY;
 }else if(mood===2&&p.run){x=p.x+p.face*88;}
 else if(w.quiet>2&&w.room<0&&w.quiet<(mood===3?8:5)){
  x=p.x+115*Math.cos(t*2);y=p.y+72*Math.sin(3*t);
 }else if(w.quiet>(mood===1?.5:2)&&w.room===3){
  x=1015;y=455;
 }else if(w.quiet>2&&w.quiet<8){
  x=p.x+p.face*75;y=p.y+11;
 }
 if(w.scene!=="disc"&&Math.abs(v.x-p.x)<85&&(x-p.x)*(v.x-p.x)<=0)
  y=p.y-57;
 x=clamp(x,w.room<0?200:340,w.room<0?1600:1460);y=clamp(y,384,1084);
 const D=Math.hypot(x-v.x,y-v.y);
 v.run=D>16;
 v.asleep=w.quiet>(mood===4?5:12)&&!wet;
 const k=Math.min(1-Math.exp(-dt*(wet?14:6)),dt*510/Math.max(1,D));
 v.x+=(x-v.x)*k;v.y+=(y-v.y)*k;
 const side=D>35?x-v.x:p.x-v.x;
 if(Math.abs(side)>4)v.dir=Math.sign(side);
 v.phase=((v.phase||0)+D*k/83)%1;
 v.hop=v.run?Math.sin(v.phase*PI)*6:0;
}
export function cast21(s){
 const h=hour21(s);
 if(h<5)return 5;
 if(h<9)return 0;
 if(h<12)return 1;
 if(h<17)return 2;
 if(h<19)return 3;
 return h<23?4:5;
}
export const routine=["早市摆摊","学童嬉游","茶屋午食","暮色归家","灯市游人","夜巡"];
export function visitor21(q,watch,t){
 // One route per resident per watch; smooth position even when the watch turns.
 const start=[3,4,6,7,8,3,6,4,8,7][q.id];
 q.frame=start;q.show=watch===5?q.id===4||q.id===6:watch===0?q.id>4:watch!==3||q.id<6;
 const child=start<5,phase=q.id*2.73;
 const u=(t+q.id*2.18)*(child?.48:.24);
 q.run=Math.sin(u)>.15;
 const walk=q.run?Math.abs(Math.sin(t*8+phase)):0;
 q.bob=walk*3;q.side=Math.cos(u)>0?1:-1;
 const edge=q.id%2?1:-1;
 let x=900+edge*(130+q.id*36)+Math.sin(u)*222,y=488+(q.id%3)*111+Math.cos(phase+u)*52;
 if(watch===0){x=335+(q.id-5)*262;y=469+24*Math.sin(u);}
 if(watch===1&&child){x=840+Math.cos(t+phase)*470;y=715+Math.sin(t*2+phase)*140;}
 if(watch===2){x=1450-(q.id%5)*131+42*Math.sin(u);y=458+(q.id%2)*70;}
 if(watch===3)y=480+Math.sin(u)*50;
 if(watch===4)y=810+Math.sin(u)*112;
 if(watch===5){x=900+Math.cos(u)*525;y=542+q.id*52;}
 q.x+=(x-q.x)*q.ease;q.y+=(y-q.y)*q.ease;
}
export function streetEvent(s){
 return 16+(day21(s)+cast21(s))%4;
}
export const siteLabel=(i)=>i===-2?"回到长街":PLACES[i]||"";
export function trial21(type){
 return {type,time:0,pos:0,n:0,life:3,wait:0,band:0,won:false};
}
export function ignite21(m){
 if(m.wait>0||m.won)return;
 const hit=m.type==="fish"?Math.abs(m.pos)<.315:Math.abs(m.pos-.38)<.245;
 if(hit)m.n++;else m.life--;
 m.wait=.29;
 if(m.n>=(m.type==="fish"?1:3))m.won=true;
 return hit;
}
export function trialTick21(m,dt,keys){
 if(m.won||m.life===0)return;
 m.wait=Math.max(0,m.wait-dt);
 m.time+=dt;
 if(m.type==="lantern"){
  m.pos=clamp(m.pos+dt*1.7*((keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)),-1,1);
  if(m.time>=2*(m.n+1)){
   if(Math.abs(m.pos-[.55,-.59,.17][m.n])>.42)m.life--;
   m.n++;
   if(m.n>=3){if(m.life>1)m.won=true;else m.life=0;}
  }
 }else m.pos=Math.cos(m.time*(m.type==="fish"?2.1:2.9));
}
