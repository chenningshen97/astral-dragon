import {drawAnimal} from "./spiritArt217.js";
import {drawRide219} from "./ride219.js";
import {fallX,fallY,galeX} from "./frostBattle222.js";
const {sin,cos,PI,min,max,hypot,atan2}=Math;
const tau=PI*2,ice="#88f6ff",cream="#fff3ce",salmon="#ff8667",gold="#ffcf70";
const palette=[ice,"#58ffc4","#ffefab","#ff8135","#56baff"];
const dashes=[11,8],solid=[];
const parchment='600 22px "Noto Serif CJK SC",serif';
let cache;
function canvas(width,height){
 const a=document.createElement("canvas");a.width=width;a.height=height;return a;
}
function slice(img,x,y,w,h){
 const k=img.naturalWidth/760,a=canvas(Math.round(w*k),Math.round(h*k)),c=a.getContext("2d");
 c.drawImage(img,x*k,y*k,w*k,h*k,0,0,a.width,a.height);
 return a;
}
function glow(color){
 const a=canvas(192,192),c=a.getContext("2d"),g=c.createRadialGradient(96,96,0,96,96,96);
 g.addColorStop(0,"#ffffff");g.addColorStop(.1,color);g.addColorStop(.39,color+"80");g.addColorStop(1,color+"00");
 c.fillStyle=g;c.fillRect(0,0,192,192);return a;
}
function crystal(){
 const a=canvas(90,230),c=a.getContext("2d");
 c.lineJoin="round";c.lineWidth=3;c.strokeStyle="#bcfaff";
 c.beginPath();c.moveTo(44,4);c.lineTo(86,69);c.lineTo(44,225);c.lineTo(4,68);c.closePath();
 const g=c.createLinearGradient(8,4,76,226);
 g.addColorStop(0,"#131b6a");g.addColorStop(.26,"#4c6cc8");g.addColorStop(.56,"#1c54aa");
 g.addColorStop(.82,"#3ebfff");g.addColorStop(1,"#daf8ff");
 c.fillStyle=g;c.fill();c.stroke();
 const glass=c.createLinearGradient(9,71,52,162);
 glass.addColorStop(0,"#e4ffff");glass.addColorStop(.28,"#7cd6ef");
 glass.addColorStop(.56,"#4ca4ea");glass.addColorStop(1,"#b9f7ff");
 c.fillStyle=glass;c.beginPath();c.moveTo(44,6);c.lineTo(44,224);c.lineTo(4,68);c.closePath();c.fill();
 c.fillStyle="#ecfcff";c.beginPath();c.moveTo(44,6);c.lineTo(44,87);c.lineTo(4,68);c.closePath();c.fill();
 c.strokeStyle="#ebfcff";c.beginPath();c.moveTo(44,224);c.lineTo(44,87);c.lineTo(86,69);c.stroke();
 c.fillStyle="#e2ffff77";c.fill(new Path2D("M13 78L44 106L58 168L44 142ZM44 68L82 67L44 23ZM43 112L78 83L61 122Z"));
 c.fillStyle="#00509d77";c.fill(new Path2D("M44 87L66 126L44 213ZM23 89L44 160L44 101Z"));
 c.lineWidth=2;c.strokeStyle="#d1ffff";c.stroke(new Path2D("M23 34L49 84L44 197M64 33L54 80L73 91"));
 for(let i=0;i<6;i++)star(c,35+24*Math.cos(i*3.5),51+20*i,i===2?13:5,cream);
 return a;
}
export function prepareFrost(assets){
 if(cache?.atlas===assets.frost222)return cache;
 const atlas=assets.frost222;
 const head=slice(atlas,0,0,364,379),wing=slice(atlas,365,0,395,379);
 const limb=slice(atlas,0,380,348,380),tail=slice(atlas,360,380,400,380);
 // Separate the crest from the collar at the tips of the mane. The overlap
 // behind it acts as a neck socket while aiming or recoiling.
 const mask=canvas(head.width,head.height),c=mask.getContext("2d"),k=mask.width/364;
 c.scale(k,k);
 c.clip(new Path2D("M0 0H364V172L281 161 254 139 226 160 198 179 171 165 150 143 113 160 0 170Z"));
 c.drawImage(head,0,0,364,379);
 // Keep only the overlapping fur seam. The horns, head and hanging chains
 // move together above it without a second outline from the body sprite.
 const chest=head.getContext("2d");
 chest.save();chest.scale(k,k);
 chest.clip(new Path2D("M0 0H364V160L281 147 254 124 226 147 198 163 171 151 150 128 113 147 0 157Z"));
 chest.clearRect(0,0,364,379);chest.restore();
 const halo=palette.map(glow);
 return cache={atlas,back:assets.frostBack222,eve:assets.eve222,head,crest:mask,wing,limb,tail,halo,shard:crystal()};
}
function line(c,x,y,u,v,ink,width=2){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=ink;c.lineWidth=width;c.stroke();
}
function ring(c,x,y,r,ink,width=0,start=0,end=tau){
 if(r<=0)return;
 c.beginPath();c.arc(x,y,r,start,end);
 if(width){c.strokeStyle=ink;c.lineWidth=width;c.stroke();}else{c.fillStyle=ink;c.fill();}
}
function glowAt(c,x,y,r,i=0,alpha=.62){
 c.save();c.globalAlpha*=alpha;c.globalCompositeOperation="lighter";c.drawImage(cache.halo[i],x-r,y-r,2*r,2*r);c.restore();
}
function star(c,x,y,r,color){
 c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.18,y-r*.17);c.lineTo(x+r*.74,y);c.lineTo(x+r*.18,y+r*.17);
 c.lineTo(x,y+r);c.lineTo(x-r*.18,y+r*.17);c.lineTo(x-r*.74,y);c.lineTo(x-r*.18,y-r*.17);
 c.fillStyle=color;c.fill();
}
function seal(c,x,y,r,turn,color,alpha){
 c.save();c.translate(x,y);c.rotate(turn);c.globalAlpha*=alpha;
 ring(c,0,0,r,color,2);ring(c,0,0,r-9,color,1);
 c.strokeStyle=color;c.lineWidth=2;
 for(let i=0;i<12;i++){
  c.rotate(PI/6);c.beginPath();c.moveTo(-13,-r+5);c.lineTo(0,-r+22);c.lineTo(13,-r+5);c.stroke();
  star(c,0,-r,i%3===0?17:7,cream);
  if(i%3===0)ring(c,0,-r,24,color,1);
 }
 c.restore();
}
function snow(c,t,air,lite){
 const count=lite?35:132;
 c.save();c.globalCompositeOperation="lighter";
 for(let j=0;j<count;j++){
  const f=(t*(air?.61:.091)*(1+j%5*.21)+.451321*j)%1;
  const x=1536-(j*397+t*(air?217:23))%1536+sin(j*18+t)*26,y=f*884-10;
  c.globalAlpha=.58*sin(f*PI);
  if(air)line(c,x,y,x+13,y-48,ice,1.4);
  else if(j%11===0)star(c,x,y,6+3*sin(t+j),cream);
  else ring(c,x,y,1+j%3,ice);
 }
 c.restore();
}
function dragon(c,w,t,lite){
 const x=w.x,y=w.y,s=w.scale,b=w.beat,air=w.phase===2;
 const f=w.finish?min(1,max(0,(w.finish-.61)*1.2)):0;
 c.save();c.translate(x,y+f*102);c.scale(s,s);c.globalAlpha=1-f;
 const q=w.targets,first=w.phase===1;
 if(!air){
  c.save();c.scale(1,.22);ring(c,0,960,380,"#001a4948");ring(c,0,978,276,"#06143448");c.restore();
 }
 c.save();c.rotate(w.swing);
 c.translate(0,48);c.rotate(1.02);c.scale(1.04,1.04);
 if(first&&q[3].fall)c.globalAlpha*=1-.58*q[3].fall;
 c.drawImage(cache.tail,-24,-346,400,380);c.restore();
 for(let side=-1;side<=1;side+=2){
  const fall=first?q[side<0?1:2].fall:0;
  c.save();c.scale(side,1);c.translate(70,25);
  c.rotate(-.095*b+.43*fall+.12*(air?-b:0));
  c.scale(1.39+.055*cos(2.37*t),.99-.18*fall+.085*b);
  c.globalAlpha*=1-.42*fall;
  c.drawImage(cache.wing,-31,-301,395,379);
  if(!lite)glowAt(c,197,-141,94,0,.4);
  c.restore();
 }
 c.save();c.translate(-191,-222);
 c.drawImage(cache.head,0,0,364,379);
 c.restore();
 for(let side=-1;side<=1;side+=2){
  const lift=sin(t*2.41+side*.58);
  c.save();c.scale(side,1);c.translate(73,9);
  c.rotate((air?.23:.076)+lift*.092);c.scale(.61,.64);
  c.drawImage(cache.limb,-80,-63,348,380);c.restore();
 }
 // The crest is articulated independently, the snout compresses on impact.
 const breath=w.hazard?.kind==="beam"?min(1,w.hazard.age/w.hazard.lead):0;
 c.save();c.translate(0,-63);c.rotate(.024*sin(t*1.54));
 c.scale(1.047,1.04-.056*breath+.012*sin(3*t));c.drawImage(cache.crest,-191,-159,364,379);
 glowAt(c,-15,-63,13,0,.88);glowAt(c,16,-63,13,0,.88);
 if(breath)glowAt(c,1,-32,28+breath*98,0,.6+breath*.38);
 if(first&&q[0].fall){c.globalAlpha=.44;glowAt(c,0,-76,114,2,.82);}
 c.restore();
 glowAt(c,1,71,64,0,.65+sin(3*t)*.18);
 if(!lite)for(let j=0;j<23;j++){
  const u=(t*.45+j*.143)%1;
  star(c,(j%2?1:-1)*(165+j*131%328),140-u*338,5*sin(u*PI),ice);
 }
 c.restore();
}

function telegraph(c,w,t){
 const h=w.hazard;
 if(!h)return;
 const r=h.span,x=h.x,y=h.y,u=min(1,h.age/h.lead),l=min(1,max(0,(h.age-h.lead)/.38));
 const ink=l?ice:"#ff6546",fill=l?"#52bbff8f":"#d72232a6";
 c.save();c.lineJoin="round";c.globalAlpha=1-l*l;
 if(h.kind==="beam"){
  c.translate(x,y);c.rotate(h.angle);
  c.beginPath();c.moveTo(0,-r);c.lineTo(1750,-r-183.75);c.lineTo(1750,r+183.75);c.lineTo(0,r);c.closePath();
  c.fillStyle=fill;c.fill();c.strokeStyle=ink;c.lineWidth=5;c.stroke();
  if(l){
   c.globalCompositeOperation="lighter";c.clip();
   for(let i=0;i<48;i++){
    const a=(i*179+t*3127)%1510,b=sin(t*7+i)*(r+a*.091);
    line(c,a,b,a+235,b*1.2,i%2?ice:cream,i%7+1);
   }
   line(c,0,0,1560,0,cream,35);
   for(let i=0;i<12;i++){c.save();c.translate(29+i*106,0);c.scale(.35,1);ring(c,0,0,r+i*9,ice,4);c.restore();}
  }else{line(c,0,0,1540*u,0,cream,2.5);glowAt(c,0,0,139*u,0,.75);}
 }else if(h.kind==="tail"){
  ring(c,x,y,r,fill,206);ring(c,x,y,r-103,ink,5);ring(c,x,y,r+103,ink,5);
  ring(c,x,y,r,cream,3,0,tau*u);
  if(l){
   const a=l*tau;
   ring(c,x,y,r,ice,62,a-1.7,a);ring(c,x,y,r+32,cream,8,a-3,a);
   for(let i=0;i<15;i++)star(c,x+r*cos(a-i*.15),y+r*sin(a-i*.15),32-i*2,ice);
  }
 }else if(h.kind==="gale"){
  for(let i=0;i<h.count;i++){
   const a=galeX(h,i),v=h.dir===1?127:788;
   c.setLineDash(dashes);line(c,a,v,a,v+h.dir*679,ink,3);c.setLineDash(solid);
   ring(c,a,v,94,fill);ring(c,a,v,94,ink,4);ring(c,a,v,u*87,cream,2);
  }
 }else{
  for(let i=0;i<h.count;i++){
   const a=fallX(h,i),b=fallY(h,i);
   ring(c,a,b,r,fill);ring(c,a,b,r,ink,4);ring(c,a,b,r*u,cream,3);
   if(l){
    c.save();c.translate(a,b);glowAt(c,0,0,r,0,1-l);
    for(let j=0;j<9;j++){c.rotate(tau/9);c.drawImage(cache.shard,-15,r*l*.71,30,r*.7);}
    c.restore();
   }else if(u>.62){
    const n=(u-.62)/.38,k=h.kind==="meteor"?1.6:1;
    c.save();c.translate(a,b-680*(1-n));glowAt(c,0,-82,133,0,.58);
    c.rotate(.16*cos(i*19+t*9));c.scale(k,k);
    c.drawImage(cache.shard,-32,-173,64,173);
    if(h.kind==="meteor")for(let j=-1;j<=1;j+=2){
     c.save();c.translate(34*j,-52);c.rotate(.26*j);c.drawImage(cache.shard,-17,-81,34,81);c.restore();
    }
    c.restore();
   }
  }
 }
 c.restore();
}
function cyclone(c,w,t,lite){
 for(const h of w.gale){
  if(h.age<0)continue;
  c.save();c.translate(h.x,h.y);
  ring(c,0,0,97,"#ee365057");ring(c,0,0,97,salmon,4);
  glowAt(c,0,0,183,0,.54);
  for(let i=0;i<12;i++){
   const v=i/11,a=t*10+i*.48,x=sin(t*5+v*3)*24;
   c.save();c.translate(x,45-v*223);c.scale(1,.33);
   ring(c,0,0,29+v*98,i%2?cream:ice,6,a,a+4.36);c.restore();
   if(!lite)star(c,x+cos(a)*123*v,45-v*223+sin(a)*34,12,ice);
  }
  c.restore();
 }
}
function warmth(c,w,t){
 if(w.phase===3&&w.hp>0){
  const r=w.radius,x=w.cx,y=w.cy;
  c.save();c.beginPath();c.rect(0,0,1536,864);c.arc(x,y,r,0,tau);
  c.fillStyle="#091d55a3";c.fill("evenodd");c.restore();
  ring(c,x,y,r,"#ffc44a1d");
  seal(c,x,y,r,t*.1,gold,.95);ring(c,x,y,r,"#fff9c6",3);
  for(let j=0;j<28;j++){
   const a=t*.09+j*2.394;
   star(c,x+r*cos(a),y+r*sin(a),6+3*sin(j*8+t),gold);
  }
 }
 if(w.bridge){
  const len=hypot(w.ex-w.bx,w.ey-w.by),a=atan2(w.ey-w.by,w.ex-w.bx);
  c.save();c.translate(w.bx,w.by);c.rotate(a);c.lineCap="round";c.globalAlpha=min(1,w.bridge*1.5);
  line(c,0,0,len,0,"#365ed5b2",188);line(c,0,0,len,0,"#91ebff87",177);
  for(let x=-22;x<len+39;x+=54)line(c,x,80,x,-80,cream,1.8);
  for(let i=-1;i<=1;i+=2)line(c,0,91*i,len,91*i,ice,4);
  c.restore();
 }
}
function marks(c,w,t){
 c.save();c.textBaseline="middle";c.textAlign="center";c.font=parchment;
 for(const q of w.targets){
  if(q.flash)glowAt(c,q.x,q.y,q.hp?104:231,2,q.flash*6.8);
  if(!q.hp&&w.hp)continue;
  const x=q.x,y=q.y,focus=q===w.aim;
  const ink=focus&&w.distance<=(w.hp?w.range:254)?ice:gold;
  const size=focus?43:30;
  c.save();c.translate(x,y);c.rotate(t*.62);
  ring(c,0,0,size,"#09192970");ring(c,0,0,size,"#06183d",7);
  ring(c,0,0,size,ink,3);ring(c,0,0,size-8,"#dffaffb5",1);
  for(let i=0;i<4;i++){c.rotate(PI*.5);star(c,size,0,10,ink);}
  star(c,0,0,focus?21:13,ink);c.restore();
  c.fillStyle="#071e48dc";c.beginPath();c.roundRect(x-55,y-size-54,110,42,17);c.fill();
  if(q.hp){c.fillStyle=ink;c.fillRect(x-37,y-size-19,74*q.hp/q.max,4);}
  c.fillStyle=ink;c.fillText(!q.hp?"终结 R":q.name,x,y-size-34);
 }
 c.restore();
}
// K on foot calls the same adult spirit, with its own attack pose. The
// image follows the cast position rather than a later lock or beast swap.
function summon(c,w,t,lite){
 if(!w.glint||w.phase===2)return;
 const id=w.special,f=1-w.glint/.76;
 const dx=w.seekX-w.gx,dy=w.seekY-w.gy,dir=dx>=0?1:-1;
 const stride=id===1?1-(1-f)**3:id===0?f*.87:.12*f;
 const height=id===3?24:id===2?165:83;
 const x=w.gx+dx*stride-dir*(id===1?26:93)*(1-f);
 const y=w.gy+dy*stride+50-height*sin(PI*f);
 c.save();c.globalAlpha=.89*min(1,7*f,3*(1-f));
 glowAt(c,x,y-64,187,id+1,.71);
 drawAnimal(c,id,2,x,y,id===3?183:225,dir,t,lite,.68,2*f,"",.76*f,false);
 c.restore();
}
function hero(c,z,w,t,lite){
 const p=w.p,air=w.phase===2;
 let x=p.x,y=p.y;
 if(w.finish){
  const f=min(1,w.finish/.61),a=min(1,f/.68),v=max(0,(f-.68)/.32);
  x+=(w.x-x)*(1-(1-a)**2);
  y+=(w.y-y-162)*(1-(1-a)**2)+v*v*308;
 }
 const shield=w.hurt?salmon:w.burn?gold:w.current?palette[1]:ice;
 if(!lite&&(w.roll||w.glint||w.guard))glowAt(c,x,y,127,w.burn?3:0,.76);
 if(air)drawRide219(c,w.saddle,x,y+72,1.18,lite,false,true);
 else{
  z.look.face=p.face;z.look.scale=1.24;z.look.drawShadow=true;
  z.rig.draw(c,x,y+58,z.look);
 }
 if(w.freeze||w.guard||w.hurt||w.burn||w.current||w.aid){
  const r=air?119:84;
  ring(c,x,y,r,w.hurt?"#ff334d46":"#23bfee26");ring(c,x,y,r,shield,2.2);
  if(!lite)for(let i=0;i<5;i++){
   const a=t*3+i*tau/5;ring(c,x,y,r-7,cream,2,a,a+.7);
   star(c,x+r*cos(a),y+r*sin(a),11,shield);
  }
  if(w.aid&&cache.eve){
   c.save();c.globalAlpha=min(.94,w.aid);
   c.drawImage(cache.eve,391,388,381,434,x-184,y-208,151,171);
   seal(c,x,y,138,-t*1.44,ice,.93);c.restore();
  }
 }
 ring(c,x,y,7,"#132348dc");ring(c,x,y,4,cream);
}
function strikes(c,w,t,lite){
 c.save();c.globalCompositeOperation="lighter";
 if(w.slash){
  const f=1-w.slash/(w.large?.32:.19),x=w.tx,y=w.ty;
  const ink=w.large?palette[w.special+1]:ice;
  c.save();c.globalAlpha=1-f*f;
  if(w.phase===2){
   const dx=w.fx+(x-w.fx)*f,dy=w.fy+(y-w.fy)*f;
   line(c,dx,dy,x,y,ink,9);line(c,dx,dy,x,y,cream,2);
  }
  c.translate(x,y);c.rotate(atan2(y-w.fy,x-w.fx));c.scale(.64,1.04);
  const start=w.p.combo%2?-1.27:-.88;
  for(let j=0;j<4;j++)ring(c,-71,0,106+j*9+f*53,ink,9-j*2,start+.1*j,start+2.49-.12*j);
  star(c,0,0,24*(1-f),cream);c.restore();
 }
 if(w.glint&&!lite){
  const f=1-w.glint/.76;
  c.save();c.globalAlpha=1-f;
  seal(c,w.gx,w.gy,85+f*140,t*1.9,palette[w.special+1],1);
  if(w.special===1)line(c,w.gx,w.gy,w.p.x,w.p.y,cream,11);
  c.restore();
 }
 if(w.finish>.51){
  const f=min(1,(w.finish-.51)/.96);
  c.save();c.globalAlpha=sin(f*PI);c.translate(w.x,w.y+60);
  seal(c,0,0,161+f*402,t*.85,ice,1);
  for(let i=0;i<12;i++){
   c.rotate(tau/12);c.drawImage(cache.shard,-17,125+f*214,34,142);
   line(c,0,0,0,122+f*534,ice,5);
  }
  c.restore();glowAt(c,w.x,w.y,349,0,sin(f*PI));
 }
 for(let i=0;i<w.pool.length;i++){
  const p=w.pool[i];
  if(!p.life||p.life<0||lite&&i%4)continue;
  const k=p.life/p.max;c.globalAlpha=k;
  line(c,p.x,p.y,p.x-p.dx*.061*k,p.y-p.dy*.061*k,palette[p.hue],4*k);
  star(c,p.x,p.y,8*k,cream);
 }
 c.restore();
}
export function paintFrost(z){
 const {view,c,w,lite,art}=z,t=z.clock;
 const fit=min(view.width/1536,view.height/864),intro=z.mode==="intro",won=z.mode==="won";
 c.setTransform(1,0,0,1,0,0);
 c.drawImage(art.back,0,0,view.width,view.height);
 c.fillStyle="#021634d8";c.fillRect(0,0,view.width,view.height);
 c.save();c.translate(view.width*.5,view.height*.5);c.scale(fit,fit);
 c.beginPath();c.rect(-768,-432,1536,864);c.clip();
 const zoom=lite?1:1.016+(w.shift?.13*sin(PI*w.shift/1.05):w.finish&&!won?.09*sin(w.finish*1.9):0);
 c.scale(zoom,zoom);c.translate(-768,-432);
 if(!lite&&w.shake&&z.mode==="battle")c.translate(sin(97*t)*w.shake*27,cos(115*t)*w.shake*17);
 if(w.phase===2&&!won)c.drawImage(art.back,186+sin(t*.62)*163,0,1288,416,0,0,1536,864);
 else c.drawImage(art.back,0,0,1536,864);
 c.fillStyle=w.phase===3&&!won?"#2517524c":"#091d4934";c.fillRect(0,0,1536,864);
 if(won){
  glowAt(c,1048,451,463,0,.58);
  seal(c,1048,427,272,-t*.09,cream,.85);
  drawRide219(c,w.saddle,1048,611+10*sin(t*1.94),2.28,lite,false,true);
 }else if(intro){
  c.save();c.translate(966-w.x*.89,446-w.y*.89);c.scale(.89,.89);
  seal(c,w.x,w.y,325,t*.052,cream,.73);seal(c,w.x,w.y,335,-t*.041,ice,.34);
  dragon(c,w,t,lite);c.restore();
 }else{
  dragon(c,w,t,lite);warmth(c,w,t);
  telegraph(c,w,t);cyclone(c,w,t,lite);
  if(!w.finish&&!w.shift)marks(c,w,t);
  summon(c,w,t,lite);hero(c,z,w,t,lite);strikes(c,w,t,lite);
 }
 snow(c,t,w.phase===2,lite);
 if(w.hurt){
  c.save();c.globalAlpha=w.hurt;c.lineWidth=24;c.strokeStyle=salmon;c.strokeRect(0,0,1536,864);c.restore();
 }
 if(w.shift){
  const f=1-w.shift/1.05;
  c.save();c.globalAlpha=min(1,sin(PI*f*.5)**2*1.6);
  c.fillStyle="#071c40";c.fillRect(0,0,1536,864);
  c.textAlign="center";c.fillStyle=cream;c.font='bold 42px "Noto Serif CJK SC",serif';
  c.fillText(w.phase===1?"破封　·　乘风逐霜":"归墟　·　守住暖光",768,445);c.restore();
 }
 c.restore();
}
