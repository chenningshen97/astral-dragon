// Joins the road party independently of the sea princess. A pact can be
// signed without changing either selected spirit or an equipped weapon.
import {visible} from "./impact.js";
import {drawDawn,sunGlow} from "./sunBoss220Art.js";
const hue=["#ffce76","#82deff"];
const {min,max,round,abs,exp,hypot,sin,cos,sign,PI}=Math;
const clamp=(x,a,b)=>min(b,max(a,x)),TAU=2*PI;
export function sunAllowed(g){
 const b=g.s.sky?.battle?.sun;
 return !!(b?.recruited&&b.follow&&g.s.hp>0&&!g.ko&&!g.duel&&!g.trial&&!g.arena&&!g.nian&&!g.evoTrial&&!g.parade&&!g.traverse2&&!g.run199&&!g.crossing&&!g.room2);
}
const partner=g=>g.s.sky.battle.tide?.follow&&g.s.sky.battle.tide?.recruited;
function targetOK(g,m){
 return m.hp>0&&!m.tutor&&!m.isDummy&&!m.phaseInv&&!m.spawnInv&&!m.nightSeal&&!m.coreShield&&
   !(m.duel?.wild&&!m.duel.awake)&&visible(g.s.zone,g.p,m);
}
export function sunFollow(g,dt,st){
 if(!sunAllowed(g)){g.sunAlly=null;return;}
 const k=st?1:.61,p=g.p;
 const side=partner(g)?g.spirit&&abs(p.x-g.spirit.x)>63*k?sign(g.spirit.x-p.x):p.face||1:-(p.face||1);
 const x=clamp(p.x+side*136*k,56*k,1536-56*k),y=clamp(p.y-(partner(g)?113:82)*k,122*k,980);
 let o=g.sunAlly;
 if(!o||hypot(o.x-p.x,o.y-p.y)>560*k||o.layer!==p.layer){
   o=g.sunAlly={x,y,depth:y,face:p.face||1,layer:p.layer,t:0,cast:0,wait:1.22,pactAt:0,
     flight:0,target:null,aimX:x,aimY:y,joint:false,hit:false,seaX:0,seaY:0};
 }
 const dx=x-o.x,dy=y-o.y,n=hypot(dx,dy);
 o.t+=dt;
 o.flight+=(min(1,n/(73*k))-o.flight)*(1-exp(-dt*8));
 if(!o.cast){
   const stride=min(1-exp(-dt*5.85),410*k*dt/(n||1));
   o.x+=dx*stride;o.y+=dy*stride;
   const face=n>66*k?dx:p.x-o.x;
   if(abs(face)>18*k)o.face=sign(face);
 }
 o.depth=abs(o.x-p.x)<110*k?min(o.y,p.y-1):o.y;
 if(!st)return;
 if(o.cast>0){
   o.cast=max(0,o.cast-dt);
   if(!o.hit){
     const m=o.target;
     o.aimX=m.x;o.aimY=m.y-41;
     if(o.joint){
       if(!partner(g)||!g.tideAlly)o.joint=false;
       else{o.seaX=g.tideAlly.x;o.seaY=g.tideAlly.y-69;}
     }
     if(o.cast<=.38){
       o.hit=true;
       if(g.mobs.includes(m)&&hypot(p.x-m.x,p.y-m.y)<410&&targetOK(g,m)){
         const harm=round(st.atk*st.power);
         g.damage(m,round(harm*(o.joint?2.72:1.49)),false,"pet");
         g.emit("fx",o.joint?"coreDestroy":"starHit",m);
         if(o.joint){
           for(const q of g.mobs)if(q!==m&&hypot(q.x-m.x,q.y-m.y)<=136&&targetOK(g,q)){
             g.damage(q,round(harm*1.39),false,"pet");
           }
           p.energy=min(100,p.energy+12);
         }
       }
     }
   }
   if(!o.cast)o.target=null;
   return;
 }
 if((o.wait-=dt)>0)return;
 let lock=null,best=304;
 for(const q of g.mobs){
   const d=hypot(q.x-p.x,q.y-p.y);
   if(d>=best||!targetOK(g,q))continue;
   lock=q;best=d;
 }
 if(!lock){o.wait=.18;return;}
 o.joint=!!(g.s.sky.battle.sun.truce&&partner(g)&&g.tideAlly&&g.time>=o.pactAt);
 o.cast=1.14;o.hit=false;o.target=lock;o.wait=4.68;
 o.aimX=lock.x;o.aimY=lock.y-41;o.face=sign(lock.x-o.x)||o.face;
 if(o.joint){
   o.pactAt=g.time+16;o.seaX=g.tideAlly.x;o.seaY=g.tideAlly.y-69;
   g.tideAlly.pactEnd=g.tideAlly.t+1.14;g.tideAlly.pactFace=sign(o.aimX-o.seaX)||1;
   g.emit("fx","bellCall",g.tideAlly);g.note("曦羽 × 沧海龙姬　·　海天一线");
 }
 g.emit("fx","lordGather",o);
}
export function paintSunAlly(c,o,assets,lite,k=1){
 const t=o.t,strength=o.cast>0?sin(o.cast/1.14*PI):o.flight*.46;
 c.save();c.translate(o.x,o.y);c.scale(k,k);
 c.beginPath();c.ellipse(0,0,33,8,0,0,TAU);c.fillStyle="#4a291f4d";c.fill();
 c.strokeStyle="#ffd887d5";c.lineWidth=1.2;c.beginPath();c.ellipse(0,0,37+sin(t*3)*3,10,0,0,TAU);c.stroke();
 const pose=o.cast>.18&&o.cast<.83?(o.joint?"dive":"attack"):"idle";
 drawDawn(c,assets,0,-5-o.flight*6,pose==="idle"?102:121,o.face,t,pose,lite,strength);
 c.restore();
}
function strand(c,x,y,tx,ty,a,hue,lite){
 const f=a*a*(3-2*a),arc=sin(f*PI),cx=x+(tx-x)*f,cy=y+(ty-y)*f-96*arc;
 c.lineCap="round";
 for(let j=0;j<(lite?1:3);j++){
   c.lineWidth=3.9-1.13*j;c.strokeStyle=hue;c.beginPath();
   for(let i=11;i>=0;i--){
     const z=max(0,f-i*.054),k=sin(z*PI);
     c.lineTo(x+(tx-x)*z,y+(ty-y)*z-96*k+15*k*sin(z*10+j*2.1));
   }
   c.stroke();
 }
 sunGlow(c,cx,cy,31,hue==="#5cdeff");
}
export function paintSunEcho(c,o,lite){
 if(!o.cast)return;
 const u=clamp((1.14-o.cast)/.76,0,1);
 c.save();c.globalCompositeOperation="lighter";c.globalAlpha=min(.8,o.cast*4.2);
 strand(c,o.x+o.face*32,o.y-65,o.aimX,o.aimY,u,"#ffae4d",lite);
 if(o.joint){
   strand(c,o.seaX,o.seaY,o.aimX,o.aimY,u,"#5cdeff",lite);
   c.save();c.translate(o.aimX,o.aimY);c.scale(1,.52);
   for(let h=0;h<2;h++){
     const a=(lite?0:u*PI)+h*PI;
     c.strokeStyle=hue[h];c.lineWidth=2+4*u;
     c.beginPath();c.arc(0,0,136,a,a+PI-.03);c.stroke();
     if(!lite){
       c.fillStyle=hue[h];
       for(let j=0;j<6;j++){
         const k=a+.24+j*.48,dx=136*cos(k),dy=136*sin(k);
         c.beginPath();c.moveTo(dx-5,dy);c.lineTo(dx,dy-11);c.lineTo(dx+5,dy);c.lineTo(dx,dy+11);c.closePath();c.fill();
       }
     }
   }
   c.restore();
 }
 if(o.hit){
   const f=1-o.cast/.38;
   c.translate(o.aimX,o.aimY);
   sunGlow(c,0,0,96*(1-f));
   const r=22+f*(o.joint?124:61);
   for(let n=0;n<(o.joint?2:1);n++){
     c.strokeStyle=n?"#6dd6ff":"#ffbd6f";
     c.lineWidth=3-1.7*f;
     c.rotate((n?-1:1)*.57);c.beginPath();c.ellipse(0,0,r,r*.47,0,0,TAU);c.stroke();
     c.fillStyle=c.strokeStyle;
     if(!lite)for(let j=0;j<8;j++){
       const a=j*PI/4+f;
       c.fillRect(r*cos(a)-2.5,r*sin(a)*.47-2.5,5,5);
     }
   }
 }
 c.restore();
}
