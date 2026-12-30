import {legends,site232} from "./covenant232.js";
import {drawAnimal,spiritGlow} from "./spiritArt217.js";
import {paintCloudPet} from "./cloudCompanion217.js";
import {stageArt} from "./spirits217.js";

const {PI,sin,cos,min,max,abs}=Math,T=2*PI;
const palette=["#8fffee","#ffe48b","#ffb06a","#bfe9ff"];
const trim=["#16495e","#664022","#681f2d","#323062"];
export const offset232=[34,26,-37,-29];
const clamp=x=>min(1,max(0,x));
const curve=x=>x*x*(3-2*x);
function oval(c,x,y,a,b,col,line=0){
 c.beginPath();c.ellipse(x,y,a,b,0,0,T);
 if(line){c.lineWidth=line;c.strokeStyle=col;c.stroke();}else{c.fillStyle=col;c.fill();}
}
function ray(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.7,y);
 c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.7,y);
 c.quadraticCurveTo(x,y,x,y-r);c.fill();
}
function spark(c,x,y,i,t,scale){
 c.save();c.translate(x,y);c.scale(scale,scale);
 c.rotate(PI/4);c.fillStyle=trim[i];c.strokeStyle="#ffecac";c.lineWidth=1.5;
 c.beginPath();c.roundRect(-7,-7,14,14,2.1);c.fill();c.stroke();
 c.rotate(-PI/4);ray(c,0,0,6+sin(t*3.25),palette[i]);c.restore();
}
// The two halves use continuous source rectangles. Keeping the base stationary
// lets water part at the lip, while the broken rock tilts about its feet.
function gate(c,w,i,r,k,t){
 const img=w.assets.gates232,size=img.width/2,u=i%2*size,v=(i>>1)*size;
 const d=i===3?99:i===2?87:82,x=-d/2,y=1-d;
 oval(c,0,-5,d*.46,8,"#09273650");
 if(!i||i===1){
  if(r>0){
   oval(c,0,-30,r*20,24,"#0a213b");
   spiritGlow(c,i,0,-21,r*26);
  }
  for(let j=0;j<2;j++){
   const sign=j?1:-1;
   c.save();c.translate(sign*r*(i?12:9),i?r*6:0);
   c.rotate(r*sign*(i?.28:.09));
   c.drawImage(img,u+j*size/2,v,size/2,size-3,x+j*d/2,y,d/2,d);
   c.restore();
  }
  if(!i){
   for(let j=0;j<20;j++){
    const f=(t*1.3+.13*j)%1;
    const a=(j%2?1:-1)*(r*14+4+3*cos(j*4)+3*sin(f*3+j));
    c.globalAlpha=.55*sin(f*PI);c.fillStyle="#ebffff";
    c.fillRect(a,-60+f*40,1.28,8);
   }
   c.globalAlpha=1;
   oval(c,0,-13,14+sin(t*4)*3,2.8,"#caffffae",.9);
  }
 }else if(i===2){
  c.drawImage(img,u,v,size,size,x,y,d,d);
  for(let j=-1;j<=1;j+=2){
   const fx=26*j;
   if(r===0)oval(c,fx,-30,6.5,4.3,"#48273a");
   else{
    spiritGlow(c,2,fx,-29,24*r);
    for(let n=0;n<7;n++){
     const f=(n*.27+t*1.63)%1;
     ray(c,fx+sin(n+t*5)*3,-28-f*21*r,3*(1-f),"#fff096");
    }
   }
  }
  if(r<1){
   c.globalAlpha=(1-r)*.68;
   for(let j=0;j<7;j++){
    const a=sin(t+j*12);
    oval(c,29*a,-15-j*4,28+7*a,9,"#aabbd1a1");
   }
   c.globalAlpha=1;
  }
 }else{
  oval(c,0,-9,44,10,"#265684e0");
  for(let j=0;j<11;j++){
   const f=(t*1.1+j*.317)%1;
   c.globalAlpha=sin(PI*f);c.fillStyle="#b4f8ff";c.fillRect(f*76-43,-10+sin(j*3.31)*6,11,1.6);
  }
  c.globalAlpha=1;
  c.save();c.beginPath();c.rect(-d/2,-d,d*(.18+.82*r),d+2);c.clip();
  c.drawImage(img,u,v,size,size,x,y,d,d);c.restore();
  if(r<1){
   c.globalAlpha=.32*(1-r);c.drawImage(img,u,v,size,size,x,y,d,d);c.globalAlpha=1;
  }
 }
 if(r>.05){
  const rad=i===3?27:20;
  for(let j=0;j<10;j++){
   const f=(j*.37+t*.62)%1;
   ray(c,rad*cos(j*2.37+t*.4),-6-f*44,r*sin(f*PI)*3,palette[i]);
  }
 }
 if(k>0){c.globalAlpha=.53;spiritGlow(c,i,0,-25,42*sin(PI*k));}
}
const hunt=[{x:1147,y:543},{x:1190,y:564},{x:1260,y:575}];
function pursue(c,w,t,a,n){
 const q=hunt[n];
 for(let j=0;j<6;j++){
  const f=(j+.5)/6;
  const x=q.x+(a.x-q.x)*f,y=q.y+(a.y-q.y)*f+(j%2?2:-2);
  c.globalAlpha=.73+.25*cos(4*t-f*6);
  oval(c,x,y,2,2,"#56361d");oval(c,x,y,1.4,1.4,"#fff2b6");
  for(let g=-1;g<=1;g++)oval(c,x+2.6-abs(g)*.5,y+g*1.75,.73,.64,"#ffe996");
 }
 c.globalAlpha=1;
 if(n===1){
  spiritGlow(c,1,a.x+34,a.y-20,34);
  paintCloudPet(c,w.assets.pets2,0,a.x+34,a.y-6,39,t,-1,t*4,.24,.24,w.lite);
 }
}
export function paintSeals(c,l,mini){
 const w=l.w;
 if(w.layer!==0||!w.assets.gates232)return;
 const t=w.lite?0:w.t;
 for(let i=0;i<4;i++){
  const a=site232(l.s,i),open=!!(l.v.seals&1<<i);
  if(mini){
   oval(c,a.x,a.y,21,21,trim[i]);oval(c,a.x,a.y,14,14,palette[i]);continue;
  }
  if(w.map){
   spark(c,a.x,a.y-8/w.zoom,i,t,.9/w.zoom);
   continue;
  }
  if(abs(a.x-w.p.x)>910||abs(a.y-w.p.y)>500)continue;
  c.save();
  if(i===1&&!open)pursue(c,w,t,a,l.v.trail);
  const cast=l.cast?.i===i?l.cast:null,k=cast?cast.age/cast.duration:0;
  const r=open?1:curve(clamp((k-.32)*2.15));
  const onTrail=i===1&&a!==legends[i];
  c.translate(a.x+offset232[i],a.y-11);
  if(!onTrail)gate(c,w,i,r,k,t);
  else if(!l.v.trail)spiritGlow(c,i,-19,7,26);
  if(!cast)spark(c,-offset232[i],10+sin(3*t)*1.8,i,t,.73);
  c.restore();
 }
}
// A closed-form burst. All arcs, sparks, ice shards and motes are sampled
// from the cast clock, so no entities survive a cancelled trip or slot change.
export function sealCast(c,l){
 const w=l.w,a=l.cast;
 if(!a||w.map)return;
 const i=a.i,q=a.site,dir=offset232[i]>0?1:-1;
 const k=clamp(a.age/a.duration),t=w.lite?0:w.t;
 const reach=sin(PI*curve(clamp((k-.12)*1.45))),burst=curve(clamp((k-.27)*1.62));
 const h=w.lite?0:reach;
 const pet=l.s.spirits.pack[i],aw=!!(l.v.evolved&1<<i);
 const x=q.x-dir*(79-h*(i===1?34:14)),y=q.y+10-h*(i===2?44:i===3?7:25);
 c.save();c.globalAlpha=min(1,k*7,(1-k)*8);
 spiritGlow(c,i,x,y-21,50);
 drawAnimal(c,i,pet.owned?stageArt(pet):1,x,y,73,dir,t,w.lite,.62,k*2.1,"alert",k*1.32-.14,true,pet.gear,0,a.age,null,aw);
 if(!w.lite){
  c.translate(q.x+offset232[i],q.y-23);c.scale(dir,1);
  c.globalCompositeOperation="lighter";c.lineCap="round";
  const color=palette[i],n=aw?35:23;
  const s=c.globalAlpha;
  if(i===1){
   for(let j=-1;j<2;j++){
    c.globalAlpha=s*reach*.8;c.strokeStyle=color;c.lineWidth=1.6;
    c.beginPath();c.moveTo(-34+j*9,-52*reach);c.quadraticCurveTo(-18+j*9,4,19+j*8,21);c.stroke();
   }
  }
  for(let j=0;j<n;j++){
   const b=j*2.4,f=(2*k+j*.334)%1,z=sin(PI*f);
   c.globalAlpha=s*z*.69;
   if(i===0){
    const a=b+T*k;
    const u=(35+16*f)*cos(a),v=-96+f*116;
    c.strokeStyle=color;c.lineWidth=1.25;c.beginPath();c.moveTo(u,v);c.lineTo(u-2,v+14);c.stroke();
    if(f>.78)oval(c,u,20,11*(f-.78)*5,2,"#c8ffff",.8);
   }else if(i===3){
    const u=cos(b)*47,v=sin(b)*12+10,d=24*reach*(.67+.3*cos(b));
    c.fillStyle=color;c.beginPath();c.moveTo(u-3,v);c.lineTo(u+u*.12,v-d);c.lineTo(u+2,v);c.fill();
    ray(c,u,v-d-4,z*2.8,"white");
   }else{
    const u=i===2?cos(b+f*3)*f*54:cos(b)*f*61;
    const v=i===2?-f*86+8:sin(b)*f*38+f*f*17;
    ray(c,u,v,(1-f)*6,color);
   }
  }
  c.globalAlpha=s*(1-burst)*.83;
  if(burst)oval(c,0,10,6+burst*93,2+burst*24,color,1.7);
 }
 c.restore();
}
