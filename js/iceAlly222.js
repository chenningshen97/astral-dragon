import {visible} from "./impact.js";
import {spiritGlow} from "./spiritArt217.js";
const {min,max,hypot,sin,cos,abs,sign,exp}=Math;
const poses=[[46,0,307,392],[428,0,329,389],[858,0,358,391],[45,409,336,408],[391,388,381,434],[796,408,453,417],[20,840,370,408],[410,825,374,403],[799,867,450,366]];
export function eveActor(x,y){
 return {x,y,t:0,depth:y,move:0,stride:0,face:-1,cast:0,hit:0,wait:1.6,aimX:x,aimY:y,joint:false};
}
export function approach(o,x,y,dt,pace=430){
 const dx=x-o.x,dy=y-o.y,n=hypot(dx,dy),d=min(pace*dt,n*(1-exp(-dt*6)));
 o.t+=dt;o.move+=(min(1,n/48)-o.move)*(1-exp(-dt*14));
 if(n>1){
  o.x+=dx*d/n;o.y+=dy*d/n;o.stride+=d*.046;
  if(abs(dx)>14)o.face=sign(dx);
 }
 o.depth=o.y;o.back=dy<-22&&-dy>abs(dx)*1.5;
}
export function canEve(g){
 return !!(g.s.snow222?.companion&&g.s.zone&&g.s.hp>0&&!g.ko&&!g.duel&&!g.trial&&!g.arena&&!g.nian&&!g.evoTrial&&!g.parade&&!g.traverse2&&!g.run199&&!g.crossing&&!g.room2);
}
function valid(g,m){
 return m.hp>0&&!m.tutor&&!m.isDummy&&!m.phaseInv&&!m.spawnInv&&!m.nightSeal&&!m.coreShield&&!m.duel&&visible(g.s.zone,g.p,m);
}
export function stepEve222(g,st,h){
 if(!canEve(g)){g.eveMate=null;return;}
 const p=g.p,x=min(1455,max(81,p.x+(p.face||1)*106)),y=max(118,p.y+59);
 let o=g.eveMate;
 if(!o||o.zone!==g.s.zone||hypot(o.x-p.x,o.y-p.y)>520){
  o=g.eveMate=eveActor(x,y);o.zone=g.s.zone;
 }
 approach(o,o.cast?o.x:x,o.cast?o.y:y,h);o.depth=abs(o.x-p.x)<86?p.y-1:o.y;
 if(o.cast>0){
  const prev=o.cast;o.cast=max(0,o.cast-h);
  if(prev>.45&&o.cast<=.45){
   for(const m of g.mobs)if(hypot(m.x-o.aimX,m.y-o.aimY)<138&&valid(g,m)){
    g.damage(m,Math.round(st.atk*st.power*(o.joint?1.92:1.07)),false,"pet");
    m.slow=max(m.slow||0,1.45);g.emit("fx","freeze",m);
   }
  }
 }else if((o.wait-=h)<=0){
  o.wait=.24;
  for(const m of g.mobs)if(hypot(m.x-p.x,m.y-p.y)<290&&valid(g,m)){
   o.wait=5.8;o.cast=1;o.aimX=m.x;o.aimY=m.y;o.face=sign(m.x-o.x)||1;
   o.joint=g.s.snow222.bond>=45&&!!(p.cast||p.attack);break;
  }
 }
}
export function iceRing(c,x,y,r,t,hot,lite){
 c.save();c.translate(x,y);c.scale(1,.53);
 c.fillStyle=hot?"#a273f835":"#41caff35";c.strokeStyle=hot?"#fff5ad":"#c7ffff";
 c.lineWidth=2;c.beginPath();c.arc(0,0,r,0,6.284);c.fill();c.stroke();
 c.rotate(t*1.25);
 for(let i=0;i<6;i++){
  c.rotate(1.0472);c.beginPath();c.moveTo(0,0);c.lineTo(0,-r);c.lineTo(11,-r*.77);
  c.lineTo(0,-r*.54);c.lineTo(-11,-r*.77);c.lineTo(0,-r);c.stroke();
  if(!lite)spiritGlow(c,hot?2:3,0,-r,32);
 }
 c.restore();
}
export function paintEve222(c,o,assets,lite,size=133,pose=-1){
 if(!assets.eve222)return;
 const t=o.t,step=sin(o.stride),walk=o.move;
 if(o.cast>0){
  const u=1-min(1,o.cast);
  iceRing(c,o.aimX,o.aimY,138*min(1,u*2+.15),t,o.joint,lite);
  if(u<.57){
   const a=u/.57;
   spiritGlow(c,3,o.x+(o.aimX-o.x)*a,o.y-size*.76+(o.aimY-o.y+size*.76)*a-128*sin(a*3.14),54);
  }
 }
 const frame=pose>=0?pose:o.hit?6:o.cast>.63?4:o.cast?5:o.back?3:walk<.13?0:step>0?1:2;
 const a=poses[frame],h=size*(frame===8?.78:frame===7?.94:frame===4?1.13:1);
 const w=h*a[2]/a[3];
 c.save();c.translate(o.x,o.y);
 c.fillStyle="#232c5842";c.beginPath();c.ellipse(0,0,size*.28,size*.065,0,0,6.29);c.fill();
 c.scale(o.face||1,1+sin(t*2.6)*.008);
 c.translate(frame===5?size*.12:0,-abs(step)*walk*4);c.rotate(.018*step*walk+.008*sin(t*2.1));
 c.drawImage(assets.eve222,a[0],a[1],a[2],a[3],-w*.5,-h,w,h);
 if(!lite){
  spiritGlow(c,3,0,-h*.64,9+2*cos(t*3));
  if(o.cast)spiritGlow(c,3,w*.39,-h*.84,30);
 }
 c.restore();
}
