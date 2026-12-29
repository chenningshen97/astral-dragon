// Rig-space units are pixels of the 1254px master. The wing pivots around
// its ruby clasp. A separate lag on each tier preserves readable silhouettes.
import {W,H,groundOutline} from "./world.js";
import {drawRide219} from "./ride219.js";
const {PI,sin,cos,atan2,hypot,min,max}=Math,TAU=PI*2;
const gold="#ffdd89",warm="#fff9d9",edge="#ff8850",clamp=x=>min(1,max(0,x));
let rig,floor,zone,shards;
function surface(w,h){
 const el=document.createElement("canvas");el.width=w;el.height=h;return el;
}
function star(c,x,y,r,fill){
 c.beginPath();c.moveTo(x-r*.7,y);c.quadraticCurveTo(x,y,x,y-r);
 c.quadraticCurveTo(x,y,x+r*.7,y);c.quadraticCurveTo(x,y,x,y+r);
 c.quadraticCurveTo(x,y,x-r*.7,y);c.fillStyle=fill;c.fill();
}
function circle(c,x,y,r,col,w){
 c.beginPath();c.arc(x,y,r,0,TAU);
 if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke();}
 else{c.fillStyle=col;c.fill();}
}
function halo(color){
 const img=surface(200,200),c=img.getContext("2d"),a=c.createRadialGradient(100,100,1,100,100,100);
 a.addColorStop(0,"#fff9dd");a.addColorStop(.14,color+"ce");a.addColorStop(.43,color+"67");a.addColorStop(1,color+"00");
 c.fillStyle=a;c.fillRect(0,0,200,200);return img;
}
export function sunGlow(c,x,y,r,cool=false){
 if(!rig)return;
 c.save();c.globalCompositeOperation="lighter";c.drawImage(cool?rig.aqua:rig.gold,x-r,y-r,2*r,2*r);c.restore();
}
function cut(src){
 function cel(x,y,w,h,outline){
   const img=surface(w,h),ctx=img.getContext("2d");
   ctx.translate(-x,-y);ctx.clip(new Path2D(outline));ctx.drawImage(src,0,0,1254,1254);
   return {img,ctx,x,y};
 }
 function detach(o,x,y,w,h,ax,ay,r,path){
   const img=surface(w,h),c=img.getContext("2d"),mask=new Path2D(path),b=o.ctx;
   c.translate(-x,-y);c.clip(mask);c.drawImage(o.img,o.x,o.y);
   b.save();b.clip(mask);b.clearRect(x,y,w,h);
   b.beginPath();b.arc(ax,ay,r,0,TAU);b.clip();b.drawImage(src,0,0,1254,1254);b.restore();
   return {img,ax,ay,x:x-ax,y:y-ay};
 }
 const idle=cel(0,0,546,604,"M0 0H546V163L486 182L497 197H546V589H360V604H0Z");
 const lock=detach(idle,293,31,253,262,345,173,55,"M296 44H545V285H397L364 256L367 239L344 219L302 209L320 172L313 116Z");
 const sleeve=detach(idle,0,122,157,407,140,168,36,"M0 122H146L156 161L146 240L107 305L90 402L69 440L82 522H0Z");
 const sash=detach(idle,355,261,191,204,394,322,48,"M358 271L408 280L539 281L546 460H443L410 433L402 371L366 355Z");
 const hem=detach(idle,260,380,260,194,318,421,60,"M292 389L398 411L517 453V564L369 568L304 487Z");
 const dash=cel(494,0,760,578,"M510 175L567 0H1254V577H590V269L506 221L494 185Z");
 const spear=detach(dash,494,129,284,122,757,184,25,"M494 129H763L768 217L714 246H494Z");
 const trail=detach(dash,997,0,257,208,1047,148,49,"M1010 22H1254V219L1150 205L1088 184L1009 186Z");
 const banner=detach(dash,1026,274,228,232,1104,380,62,"M1043 303L1108 338L1254 303V506H1141L1069 432Z");
 const wing=cel(0,583,633,671,"M0 607L545 607L546 582H633V852L614 932L597 1017L569 1123L467 1240L0 1254Z");
 const lance=surface(56,318),u=lance.getContext("2d");
 const fill=u.createLinearGradient(8,0,44,0);
 fill.addColorStop(0,"#952b24");fill.addColorStop(.42,"#ffbc45");fill.addColorStop(.53,"#ffffe8");fill.addColorStop(1,"#ff7831");
 u.fillStyle=fill;u.strokeStyle="#fff4a9";u.lineWidth=1.7;
 const shape=new Path2D("M28 0L31 160Q33 204 49 187Q44 215 35 218L41 229L28 317L15 229L21 218Q12 215 7 187Q23 204 25 160Z");
 u.fill(shape);u.stroke(shape);
 u.fillStyle="#b93938";u.fill(new Path2D("M28 197L34 218L28 235L22 218Z"));
 star(u,28,218,9,warm);
 const eclipse=surface(480,480),e=eclipse.getContext("2d");
 e.translate(240,240);
 const g=e.createRadialGradient(0,0,80,0,0,240);
 g.addColorStop(0,"#ffe28a");g.addColorStop(.17,"#ff995cbd");g.addColorStop(.45,"#ff844e55");g.addColorStop(1,"#ffbe5600");
 circle(e,0,0,240,g);
 for(let j=0;j<64;j++){
   e.rotate(TAU/64);e.strokeStyle=j%4?"#ffeab0a0":"#fffae7";e.lineWidth=1;
   e.beginPath();e.moveTo(0,100);e.lineTo(0,119+17*sin(j*2.91)+(j%4?0:62));e.stroke();
 }
 circle(e,0,0,103,"#ff943a",8);circle(e,0,0,102,warm,4);
 circle(e,0,0,100,"#27182c");circle(e,5,-6,95,"#090f2a");
 return {idle,lock,sleeve,sash,hem,dash,spear,trail,banner,wing,lance,eclipse,gold:halo("#ff9348"),aqua:halo("#71deff")};
}
// A fracture fan cut from the actual arena. The seam paths and clipped
// fragment canvases are retained between retries. Only transforms play live.
function fracture(canvas){
 const pieces=[];
 for(let i=0;i<17;i++){
  const a=(i+.19*cos(i*13.1))*TAU/17,b=(i+1+.19*cos((i+1)*13.1))*TAU/17;
  const x=764,y=489,ax=x+cos(a)*1120,ay=y+sin(a)*1120,bx=x+cos(b)*1120,by=y+sin(b)*1120;
  const cx=max(0,min(x,ax,bx)-22)|0,cy=max(0,min(y,ay,by)-22)|0;
  const w=min(W,max(x,ax,bx)+23)-cx,h=min(H,max(y,ay,by)+23)-cy;
  const img=surface(w,h),c=img.getContext("2d");
  c.translate(-cx,-cy);
  c.beginPath();c.moveTo(x,y);
  for(let j=1;j<=9;j++){
   const r=j*112,u=a+.035*sin(j*17.2);
   c.lineTo(x+r*cos(u),y+r*sin(u));
  }
  c.lineTo(bx,by);
  for(let j=9;j>=1;j--){
   const r=j*112,u=b+.035*sin(j*17.2);
   c.lineTo(x+r*cos(u),y+r*sin(u));
  }
  c.closePath();c.clip();c.drawImage(canvas,0,0);
  c.strokeStyle="#ffbd56";c.lineWidth=5;c.stroke();c.strokeStyle="#fff7cf";c.lineWidth=2;c.stroke();
  pieces.push({img,x:cx-764,y:cy-489,vx:262*cos(a),vy:242*sin(a),turn:.41*cos(i*3.17),lag:.15+.12*sin(7*i)});
 }
 return pieces;
}
export function bakeSun(assets,z){
 if(typeof document==="undefined")return;
 if(!rig&&assets.sunBoss220?.width)rig=cut(assets.sunBoss220);
 if(z===undefined||zone===z&&floor)return;
 zone=z;floor=surface(W,H);const c=floor.getContext("2d");
 c.drawImage(assets.throne220||assets.realm5,0,0,W,H);
 const a=c.createRadialGradient(768,521,136,768,521,875);
 a.addColorStop(0,"#2318381c");a.addColorStop(.68,"#2a245645");a.addColorStop(1,"#271638c0");
 c.fillStyle=a;c.fillRect(0,0,W,H);
 groundOutline(z,c);c.rect(0,0,W,H);c.fillStyle="#22204b2e";c.fill("evenodd");
 groundOutline(z,c);c.setLineDash([38,8,1,8]);c.lineJoin="round";c.lineCap="round";
 c.strokeStyle="#fff2ad9c";c.lineWidth=2;c.stroke();
 shards=fracture(floor);
}
function joint(c,p,a){
 c.save();c.translate(p.ax,p.ay);c.rotate(a);c.drawImage(p.img,p.x,p.y);c.restore();
}
function spread(c,t,lite,wind,pairs){
 // Upper, secondary and lower flights have different opening arcs, feather
 // lengths and phase lags. A bank pulls the tips in before the next stroke.
 for(let i=pairs-1;i>=0;i--){
  const phase=lite?0:sin(3.08*t-i*.72);
  const scale=(i===0?1.02:i===1?.84:.62)*(1+wind*.13);
  for(let s=-1;s<=1;s+=2){
   c.save();c.scale(s,1);c.translate(27,-345+23*i);
   c.rotate((i===0?-.08:i===1?.50:1.17)+phase*(i===0?.16:.11)+(i-1)*.17*wind);
   c.scale(scale*(1-.054*phase),scale*(pairs===1?.72:.53));
   c.drawImage(rig.wing.img,-51,-444);
   if(!lite&&i===0)star(c,514,-405,17+5*phase,warm);
   c.restore();
  }
 }
}
export function drawDawn(c,assets,x,y,size,face,t,pose="idle",lite=false,wind=0){
 if(!rig)bakeSun(assets);
 if(!rig)return;
 const assault=pose==="attack",full=pose==="awaken"||pose==="dive"||pose==="burst";
 const flight=assault||pose==="dive";
 const k=size/590,lag=lite?0:sin(t*2.9-1.2),bob=lite?0:sin(t*2.9);
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality="medium";c.translate(x,y-8+k*(13*bob-12));
 c.scale(-face*k,k);c.rotate(.023*bob+(flight?-.092*wind:.029*wind));
 c.save();if(flight)c.translate(-4,26);
 spread(c,t,lite,wind,full?3:1);c.restore();
 if(flight){
   c.translate(-947,-562);
   joint(c,rig.trail,.113*lag+.18*wind);
   joint(c,rig.banner,-.124*bob-.12*wind);
   c.drawImage(rig.dash.img,494,0);
   joint(c,rig.spear,.028*lag+.22*wind-.06);
   sunGlow(c,669,188-87*(.22*wind-.06),38);
 }else{
   c.translate(-235,-596);
   joint(c,rig.hem,.055*lag-.06*wind);
   joint(c,rig.lock,.091*lag-.083*wind);
   joint(c,rig.sash,.096*bob-.073*wind);
   c.drawImage(rig.idle.img,0,0);
   const a=.038*lag+.24*wind;
   joint(c,rig.sleeve,a);
   c.save();c.translate(140,168);c.rotate(a);
   const radius=pose==="burst"?124:33+28*wind;
   sunGlow(c,-103,-49,radius);star(c,-103,-49,13+wind*17,warm);c.restore();
 }
 c.restore();
}
function wheel(c,x,y,r,t,lite,fill=gold){
 c.save();c.translate(x,y);if(!lite)c.rotate(t*.25);
 circle(c,0,0,r,"#872d479c",4);circle(c,0,0,r,fill,1.9);circle(c,0,0,r+7,"#fff4cda6",1);
 for(let i=0;i<12;i++){
   c.rotate(TAU/12);
   if(i%3)star(c,0,r,7,warm);
   else{
     c.fillStyle="#da5c3a";c.strokeStyle=fill;c.lineWidth=1.7;
     c.beginPath();c.moveTo(-7,r);c.lineTo(0,r+21);c.lineTo(7,r);c.lineTo(0,r-14);c.closePath();c.fill();c.stroke();
     star(c,0,r,6,warm);
   }
 }
 c.restore();
}
export function paintSunFloor(v,g,t,assets){
 bakeSun(assets,g.s.zone);
 const c=v.c,m=g.duel.lord,d=m.duel,lite=v.vfx.lite||v.preset.id==="low";
 c.save();
 const chase=m.phase===3,night=m.phase===4;
 if(chase){
   const back=assets.air220||assets.throne220||floor;
   const u=lite?0:sin(.39*t),b=lite?0:sin(.53*t);
   c.drawImage(back,-116+62*u,-110+72*b,W+232,H+220);
   if(!lite&&d.shift>0){
     for(const shard of shards){
       const v=clamp((1-d.shift-shard.lag)*1.43);
       if(v>.996)continue;
       c.save();c.translate(764+v*shard.vx,489+v*shard.vy+328*v*v);
       c.rotate(shard.turn*v);c.scale(1-.3*v,1-.48*v);c.globalAlpha=1-v*v;
       c.drawImage(shard.img,shard.x,shard.y);c.restore();
     }
   }
 }else c.drawImage(floor,0,0);
 c.fillStyle=night?"#091036a6":chase?"#4a598554":"#2718351d";c.fillRect(0,0,W,H);
 if(!lite){
   c.globalCompositeOperation="lighter";
   for(let i=0;i<32;i++){
     const u=(i*.618+t*(chase?.32:.071))%1,dx=(i*211+11)%W;
     c.globalAlpha=.52*sin(u*PI);
     if(chase){
       c.strokeStyle="#ffe6c5";c.lineWidth=1+i%3;c.beginPath();c.moveTo(dx-92*u,H*u);c.lineTo(dx-92*u-18,H*u+133);c.stroke();
     }else star(c,dx+28*sin(i+t),H*u,2+i%7,warm);
   }
   c.globalCompositeOperation="source-over";c.globalAlpha=1;
 }
 if(chase){
   const x=d.toX,y=d.toY,p=g.p,angle=atan2(y-p.y,x-p.x),n=hypot(x-p.x,y-p.y);
   c.save();c.translate(p.x,p.y);c.rotate(angle);
   for(let i=64;i<n-64;i+=54){
     c.lineCap="round";c.lineWidth=4;c.strokeStyle="#fff3a1";
     c.beginPath();c.moveTo(i-13,-8);c.lineTo(i,0);c.lineTo(i-13,8);c.stroke();
   }
   c.restore();
   circle(c,x,y,80,"#ffab4988");wheel(c,x,y,80,t*3,lite,warm);
   if(!lite){
     const v=(d.beat*1.7)%1;
     c.save();c.globalAlpha=1-v;
     circle(c,x,y,85+51*v,warm,3-2*v);
     c.restore();
   }
   if(d.travel>0)v.text("穿过金环",x,y+115,18,warm);
 }
 c.restore();
}
export function sunChase(v,g,lite){
 const m=g.duel.lord;
 if(m.phase!==3)return false;
 const p=g.p,ok=drawRide219(v.c,m.duel.mount,p.x,p.y,1.1,lite,false,true);
 if(m.duel.flare&&!lite)wheel(v.c,p.x,p.y-42,117-156*m.duel.flare,m.duel.beat,lite);
 return ok;
}
export function paintSunLord(v,m,x,y,t,assets,lite){
 const c=v.c,d=m.duel,u=d.beat;
 const wind=d.cast>0?sin(PI*clamp(1-d.cast/(d.span+d.pass))):0;
 const strike=max(d.strike*5,d.dashTime);
 const phase=m.phase,burst=phase===4,run=phase===3;
 const hover=run?sin(PI*d.travel/d.duration)*75:0;
 const pose=burst?"burst":run?"dive":phase===2?"awaken":strike>.1||d.cast>0&&d.move==="lance"?"attack":"idle";
 const size=burst?139:m.size;
 c.save();c.translate(x,y);c.scale(1,.24);
 circle(c,0,0,size*.40,"#15063161");circle(c,0,0,size*.43,"#ffe5b8c9",2);c.restore();
 if(d.shift>0&&!lite){
   const step=1-d.shift;
   c.save();c.globalAlpha=.74*sin(step*PI);
   sunGlow(c,x,y-85,220);wheel(c,x,y-85,81+step*126,u*3,false);
   for(let j=0;j<24;j++)star(c,x+sin(j*3.84)*210*step,y-85+cos(j*3.84)*210*step,6+j%9,warm);
   c.restore();
 }
 if(burst){
   c.save();c.translate(x,y-60);c.rotate(lite?0:u*.17);
   c.drawImage(rig.eclipse,-140,-140,280,280);
   c.restore();
   wheel(c,x,y-60,70,u,lite);
   star(c,x,y-60,22+6*wind,gold);star(c,x,y-60,13+4*wind,warm);
   y-=130;
 }else if(!lite||phase===2)wheel(c,x,y-size*.64-hover,phase===2?121:65,u,lite);
 if(!lite&&strike>.15&&!burst){
   c.save();c.globalAlpha=.3*strike;
   drawDawn(c,assets,x+47*m.face,y-hover,size,-m.face,u-.067,pose,lite,strike);
   c.restore();
 }
 drawDawn(c,assets,x-8*m.face*strike,y-hover,size,-m.face,u,pose,lite,wind+.35*strike);
 if(phase===2&&!lite){
   for(let i=0;i<6;i++){
     const a=i*PI/3+u*.7;
     star(c,x+134*cos(a),y-107+119*sin(a),7+i%3,warm);
   }
 }
 return true;
}
// Telegraph and contact use exactly the same world-space geometry. All hot
// drawing uses the baked gold halo and lance, including the staggered rain.
export function paintSunCast(c,q,t,lite){
 const ready=q.done,u=ready?1:clamp(1-q.life/q.span);
 const r=q.radius,h=q.half;
 c.save();c.translate(q.x,q.y);
 if(ready)c.globalAlpha=clamp(q.flash*4.6);
 c.lineWidth=ready?4:2.5;c.strokeStyle=ready?warm:"#ff6a43";
 c.fillStyle=q.fx===107?(ready?"#291446b2":"#1509278a"):ready?"#ffe99c94":u>.77?"#ff392f69":"#d616353e";
 if(q.shape==="line"){
   c.rotate(q.angle);
   c.fillRect(-r,-h,2*r,2*h);c.strokeRect(-r,-h,2*r,2*h);
   c.fillStyle=ready?warm:"#ffdc87b5";c.fillRect(-u*r,-1.5,2*r*u,3);
   if(ready&&rig){
     c.globalCompositeOperation="lighter";
     c.fillStyle="#ffad51a8";c.fillRect(-r,-h*.31,2*r,h*.62);
     if(!lite)for(let i=-r+51;i<r;i+=134){
       c.save();c.translate(i,0);c.rotate(-PI/2);
       c.drawImage(rig.lance,-17,-117,34,212);c.restore();
     }
   }
 }else{
   c.beginPath();c.arc(0,0,r,0,TAU);
   if(q.inner){c.moveTo(q.inner,0);c.arc(0,0,q.inner,0,TAU,true);}
   c.fill("evenodd");c.stroke();
   if(q.fx===107){
     circle(c,0,0,q.inner,"#a6f7ff29");circle(c,0,0,q.inner,"#82faff",4);
     const angle=lite?0:-t*.44;
     for(let i=0;i<8;i++){
       const radius=q.inner+(1-u)*186+30,a=i*PI/4+angle;
       c.save();c.translate(radius*cos(a),radius*sin(a));c.rotate(a+PI/2);
       c.drawImage(rig.lance,-10,-92,20,120);c.restore();
     }
   }
   circle(c,0,0,r-(r-q.inner)*.96*(1-u),gold,1.8);
   if(!lite&&rig){
    if(q.fx===102||q.fx===106){
      const rise=ready?0:258*(1-u);
      c.drawImage(rig.lance,-20,-242-rise,40,246);
      star(c,0,-rise,12,warm);
    }
    if(ready){
      c.globalCompositeOperation="lighter";
      const bound=q.inner||r;
      for(let i=0;i<15;i++){
        const a=i*2.4;
        star(c,cos(a)*bound,sin(a)*bound,11+i%6,warm);
      }
      if(!q.inner)sunGlow(c,0,0,r);
    }
   }
 }
 c.restore();
}
