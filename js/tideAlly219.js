// The princess occupies the rear corner opposite the active spirit.
// Her position, target and lock only live for the current map.
import {sunFollow} from "./sunBoss220Ally.js";
import {visible} from "./impact.js";
import {drawPrincess} from "./tideBossArt219.js";
const {sin,cos,abs,sign,exp,max,min,hypot,round,PI}=Math,TAU=PI*2;
const clamp=(x,a,b)=>min(b,max(a,x));
export function allyAllowed(g){
 const b=g.s.sky?.battle?.tide;
 return !!(b?.recruited&&b.follow&&g.s.hp>0&&!g.ko&&!g.duel&&!g.trial&&!g.arena&&!g.nian&&!g.evoTrial&&!g.parade&&!g.traverse2&&!g.run199&&!g.crossing&&!g.room2);
}
function drift(g,dt,k){
 const p=g.p,dir=p.face||1;
 const side=g.spirit&&abs(p.x-g.spirit.x)>63*k?sign(p.x-g.spirit.x):-dir;
 const x=clamp(p.x+side*113*k,55*k,1536-55*k);
 const y=clamp(p.y-k*(67+(g.cub?17:0)),127*k,1000);
 let o=g.tideAlly;
 if(!o||hypot(o.x-p.x,o.y-p.y)>545*k||o.layer!==p.layer){
   o=g.tideAlly={x,y,depth:y,face:dir,t:0,pace:0,layer:p.layer,
     cast:0,hit:false,scan:.7,heal:false,healAt:0,bladeAt:0,target:null,tx:0,ty:0};
 }
 const dx=x-o.x,dy=y-o.y,dist=hypot(dx,dy);
 const stride=min(1-exp(-dt*6.3),455*k*dt/(dist||1));
 o.t+=dt;
 o.pace+=(min(1,dist/(93*k))-o.pace)*(1-exp(-dt*9));
 if(!o.cast){
   o.x+=stride*dx;o.y+=stride*dy;
   const facing=dist>54*k?dx:p.x-o.x;
   if(abs(facing)>11*k)o.face=sign(facing);
 }
 o.depth=abs(o.x-p.x)<93*k?min(o.y,p.y-1):o.y;
 return o;
}
export function roadAlly(w,h){
 sunFollow(w,h);
 if(!allyAllowed(w)){w.tideAlly=null;return;}
 drift(w,h,.61);
}
function canStrike(g,m){
 return m.hp>0&&!m.tutor&&!m.isDummy&&!m.phaseInv&&!m.spawnInv&&!m.nightSeal&&!m.coreShield&&
   !(m.duel?.wild&&!m.duel.awake)&&visible(g.s.zone,g.p,m);
}
export function tideFollow(g,dt,st){
 sunFollow(g,dt,st);
 if(!allyAllowed(g)){g.tideAlly=null;return;}
 const o=drift(g,dt,1),p=g.p;
 if(o.cast>0){
   const m=o.target;
   o.cast=max(0,o.cast-dt);
   if(!o.hit){
     o.tx=m.x;o.ty=m.y-(o.heal?58:35);
     if(o.cast<=.32){
       o.hit=true;
       if(o.heal){
         const n=min(st.max-g.s.hp,round(st.max*.08));
         if(n>0){g.s.hp+=n;g.emit("fx","heal",p,n);}
       }else if(g.mobs.includes(m)&&hypot(p.x-m.x,p.y-m.y)<394&&canStrike(g,m)){
         g.damage(m,round(st.atk*st.power*1.34),false,"pet");
         if(m.hp>0)m.slow=max(.96,m.slow||0);
         g.emit("fx","starHit",m);
       }
     }
   }
   if(!o.cast)o.target=null;
   return;
 }
 if((o.scan-=dt)>0)return;
 o.scan=.19;
 const heal=g.s.hp<=st.max*.45&&g.time>=o.healAt;
 if(!heal&&g.time<o.bladeAt)return;
 let closest=null,limit=286;
 for(const m of g.mobs){
   const n=hypot(m.x-p.x,m.y-p.y);
   if(n>=limit||!canStrike(g,m))continue;
   closest=m;limit=n;
 }
 // Care is reactive. Safe town and idle monsters cannot be farmed for heals.
 if(!closest)return;
 if(heal)o.healAt=g.time+18;
 else o.bladeAt=g.time+5.6;
 o.heal=heal;o.cast=.93;o.hit=false;o.target=heal?p:closest;
 o.tx=o.target.x;o.ty=o.target.y-(heal?58:35);
 o.face=sign(o.tx-o.x)||o.face;
 g.emit("fx","bellCall",o);
}
export function paintTideAlly(c,o,assets,lite,k=1){
 if(!o)return;
 const t=o.t;
 c.save();c.translate(o.x,o.y);c.scale(k,k);
 c.fillStyle="#0c193d48";c.beginPath();c.ellipse(0,0,30,8,0,0,TAU);c.fill();
 c.strokeStyle="#b3f3ffe0";c.lineWidth=1.3;c.beginPath();c.ellipse(0,0,35+sin(t*3)*3,10,0,0,TAU);c.stroke();
 if(!lite)for(let i=0;i<6;i++){
   const u=(.62*t+.618*i)%1;c.globalAlpha=.84*sin(u*PI);
   c.beginPath();c.arc(cos(i*2.4)*32-o.face*o.pace*u*45,-u*49,1+i%3,0,TAU);c.stroke();
 }
 c.globalAlpha=1;
 const duet=o.pactEnd>t?o.pactEnd-t:0;
 const wind=duet?sin(duet/1.14*PI):o.cast?sin(o.cast/.93*PI):0;
 const slash=duet?duet<.83&&duet>.18:o.cast>0&&!o.heal&&o.cast<.73&&o.cast>.17;
 drawPrincess(c,assets,0,-4-o.pace*8,slash?139:112,duet?o.pactFace:o.face,t,slash?"attack":"idle",lite,wind);
 c.restore();
}
export function paintTideEcho(c,o,lite){
 if(!o?.cast)return;
 const u=min(1,(.93-o.cast)/.61),p=u*u*(3-2*u),arc=sin(p*PI);
 const fromX=o.x+39*o.face,fromY=o.y-87;
 const x=fromX+(o.tx-fromX)*p,y=fromY+(o.ty-fromY)*p-arc*51;
 c.save();c.globalCompositeOperation="lighter";c.globalAlpha=min(1,o.cast*4)*.79;
 c.strokeStyle=o.heal?"#d6ffb8":"#75dbff";c.fillStyle=o.heal?"#75ffcd":"#7ecfff";
 c.lineCap="round";
 if(!lite)for(let i=0;i<3;i++){
   c.beginPath();c.lineWidth=2.5-i*.58;
   for(let j=12;j>=0;j--){
     const d=max(0,p-.034*j),s=sin(d*PI);
     c.lineTo(fromX+(o.tx-fromX)*d,fromY+(o.ty-fromY)*d-51*s+s*9*sin(i*2+j*.6));
   }
   c.stroke();
 }
 c.translate(x,y);c.rotate(o.face*arc*.47);
 if(o.hit){
   const f=1-o.cast/.32;
   c.beginPath();c.ellipse(0,0,24+f*55,11+f*29,0,0,TAU);c.lineWidth=3*(1-f)+1;c.stroke();
   if(!lite)for(let i=0;i<9;i++){
     c.rotate(TAU/9);c.fillRect(24+f*46,0,14*(1-f),2);
   }
 }else if(!o.heal){
   c.scale(o.face,1);c.beginPath();c.moveTo(-21,-31);
   c.quadraticCurveTo(33,0,-21,31);c.quadraticCurveTo(14,0,-21,-31);c.fill();
 }
 c.beginPath();c.arc(0,0,5+arc*4,0,TAU);c.fillStyle="#fff4b2";c.fill();c.restore();
}
