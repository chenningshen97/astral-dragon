import {poseAtlas,puppet,gleamSpot} from "./huntMarionette240.js";
import {rites,commands} from "./hunt240.js";
import {paintDuet,ink,gem,ring,halo,sigil,bolt,spike,sat,ease,tones} from "./huntUnion240.js";
import {slash} from "./unionPolish231.js";
const {PI,abs,hypot,sin,cos,max,min,atan2,floor,round}=Math,tau=PI*2;
const gold="#ffd991",pearl="#fff6d4",night="#0b132aeb",mist="#afc9df",rose="#ff969d";
const gearNames=["星剑","双刀","长枪","法杖","太刀","巨剑"];
const formColors=["#b9eaff","#ffadcb","#91f9dd","#e5caff","#adf3ff","#ffcf91"];
const glints=[1,2,0,3,1,2], bladeSizes=[123,101,197,138,147,161];
const maskDash=[9,5],clearDash=[];
const twins=Object.freeze({shadow:false}),ascend=Object.freeze({tier:3,shadow:false});
const labels=["青龙","白虎","朱雀","玄武"];
const buffs=["汲泉","聚鸣","添焰","守心"];
const buttons=["J","K","U","空格","F","R","V"];
const phase=["","初鸣","回烬","倾城","终焉"];
const textGold="bold 22px STKaiti,KaiTi,'Noto Serif CJK SC',serif";
const small="bold 17px system-ui",normal="bold 19px system-ui",tiny="bold 15px system-ui";
const large="bold 38px STKaiti,KaiTi,'Noto Serif CJK SC',serif";
const slashIds=[1,2,0,3,1,2];
const maxWidths=[414,356,364,360,377,453];
const stampCache=new WeakMap();
function stone(c,x,y,w,h,fill,border=null,r=13){
 c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
 if(border)ink(c,border,1.4);
}
function oval(c,x,y,w,h,fill,a=0){
 c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill();
}
function text(c,label,x,y,font=normal,fill=pearl,align="center",outline=false){
 c.textAlign=align;c.font=font;
 if(outline){c.strokeStyle="#13162ad9";c.lineWidth=4;c.strokeText(label,x,y);}
 c.fillStyle=fill;c.fillText(label,x,y);
}
function plate(c,label,x,y,color=gold,width=197){
 stone(c,x-width/2,y-19,width,36,night,color,17);
 text(c,label,x,y+6,small,color);
}
function line(c,x,y,x1,y1,col,w){
 c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);ink(c,col,w);
}
function bar(c,x,y,w,h,value,fill){
 stone(c,x,y,w,h,"#040a1fbf",null,4);
 if(value<=0)return;
 const d=w*sat(value);
 stone(c,x,y,d,h,fill,null,4);
 stone(c,x+1,y+1,max(0,d-2),h*.32,"#fff8d66e",null,4);
}
function veil(){
 const doc=globalThis.document;
 if(!doc?.createElement)return null;
 if(stampCache.has(doc))return stampCache.get(doc);
 const el=doc.createElement("canvas");el.width=720;el.height=405;
 const c=el.getContext("2d");if(!c?.createLinearGradient)return null;
 const bg=c.createRadialGradient(360,244,73,360,247,432);
 bg.addColorStop(0,"#0918390e");bg.addColorStop(.61,"#12183e32");bg.addColorStop(1,"#061331b2");
 c.fillStyle=bg;c.fillRect(0,0,720,405);
 const top=c.createLinearGradient(0,0,0,405);top.addColorStop(0,"#07091996");top.addColorStop(.26,"#19276300");top.addColorStop(.81,"#19276300");top.addColorStop(1,"#070919c5");
 c.fillStyle=top;c.fillRect(0,0,720,405);stampCache.set(doc,el);return el;
}
export function prepareHunt(api,id){
 return {rig:poseAtlas(api.img?.("boss240"),id),veil:veil(),hero:{dx:0,dy:0,pace:0,jump:0},party:["",""]};
}
function tile(c,img,id,w,offsetY=0){
 if(!img)return false;
 const width=img.width/3,height=img.height/2;
 c.drawImage(img,id%3*width,((id/3)|0)*height,width,height,-w/2,-w*height/width+offsetY,w,w*height/width);return true;
}
function blade(c,q,k,x,y,r,angle,flip=1,held=true){
 const img=q.api.img("blade240");
 c.save();c.translate(x,y);c.scale(flip,1);c.rotate(angle+PI/4);
 const reach=held?(k===1?.203:.311):0;
 c.translate(r*reach,r*(.5-reach));
 tile(c,img,k,r);
 c.restore();
}
function cueMask(c,q,m,u,lit){
 c.save();c.translate(m.x,m.y);
 const flare=lit?u:.37+.59*u;
 const hue=q.cue==="snare"?"#fdc069":q.cue==="rift"?"#ff88ed":"#ff766d";
 c.lineCap="round";
 if(m.beam){
  c.rotate(atan2(m.dy,m.dx));
  c.globalAlpha*=lit?flare:1;
  line(c,0,0,m.len,0,"#720d3c71",2*m.r);
  line(c,0,0,m.len,0,lit?"#ffbe57":"#ff5d5442",m.r*2*flare);
  c.beginPath();c.roundRect(-m.r,-m.r,m.len+2*m.r,m.r*2,m.r);ink(c,pearl,2);
  if(lit){
   if(q.after==="dive")slash(c,2,m.len*.5,38,.13,m.len*.76,true);
   else bolt(c,3,0,0,m.len,0,q.t,1.1);
  }else{
   for(let i=22+q.t*99%80;i<m.len-15;i+=80){
    c.beginPath();c.moveTo(i-12,-15);c.lineTo(i+2,0);c.lineTo(i-12,15);
    ink(c,pearl,4.1);
   }
  }
 }else{
  const r=m.r;
  c.beginPath();c.arc(0,0,r,0,tau);
  if(m.inner){c.moveTo(m.inner,0);c.arc(0,0,m.inner,0,tau,true);}
  c.fillStyle="#550f4282";c.fill();
  c.globalAlpha*=.42;
  c.beginPath();c.arc(0,0,m.inner+(r-m.inner)*flare,0,tau);
  if(m.inner){c.moveTo(m.inner,0);c.arc(0,0,m.inner,0,tau,true);}
  c.fillStyle=hue;c.fill();
  c.globalAlpha/=.42;
  if(m.inner){ring(c,0,0,m.inner,m.inner,"#d3fff3",4);halo(c,0,0,0,m.inner,.42);}
  ring(c,0,0,r,r,hue,5);ring(c,0,0,r-2,r-2,pearl,1.75);
  c.rotate(q.t*.95);c.setLineDash(maskDash);ring(c,0,0,r-10,r-10,pearl,1.6);c.setLineDash(clearDash);
  if(!lit)for(let i=0;i<4;i++){c.rotate(PI*.5);gem(c,0,-r,12);}
  if(lit){
   halo(c,2,0,0,r*1.41,flare);
   ring(c,0,0,r*(1.38-.7*u),r*(1.38-.7*u),pearl,4*u);
  }
 }
 c.restore();
}
function warnings(c,q){
 const fired=!q.cue&&!!q.clash;
 for(const p of q.pools)if(p.age>0){
  c.save();c.globalAlpha*=min(1,p.age*3);
  oval(c,p.x,p.y,p.r,p.r,"#a418257d");ring(c,p.x,p.y,p.r,p.r,rose,2);
  sigil(c,p.x,p.y,p.r-8,1,q.id===2?0:2,q.t);c.restore();
 }
 if(!q.cue&&!fired)return;
 const u=fired?q.clash/.35:sat(1-q.timer/q.lead);
 c.save();
 if(fired)c.globalAlpha*=u;
 for(let i=0;i<q.zones;i++)cueMask(c,q,q.masks[i],u,fired);
 if(q.cue==="gulp"){
  for(let i=0;i<11;i++){
   const y=q.masks[0].y+sin(q.t*6+i*8)*69;
   line(c,q.masks[0].x+55*cos(i)-56,y,q.masks[0].x+78*cos(i)+3,y-3,gold,2);
  }
 }
 c.restore();
}
function spill(c,q){
 if(q.clash<=0)return;
 const u=1-q.clash/.35,v=sin(u*PI);
 for(let i=0;i<q.zones;i++){
  const z=q.masks[i];
  if(z.beam||z.inner)continue;
  if(q.after==="snare"){
   for(let j=-2;j<3;j++){
    c.beginPath();c.moveTo(z.x+j*16,z.y);
    c.bezierCurveTo(z.x-43+j*48,z.y-v*71,z.x+61+j*35,z.y-v*121,z.x+j*25,z.y-v*148);
    ink(c,"#452e2b",13);ink(c,"#b3f088",6);
    gem(c,z.x+j*25,z.y-v*148,14*v);
   }
  }else if(q.after==="meteor"||q.after==="lava"){
   bolt(c,q.after==="meteor"?1:2,z.x+121,z.y-414,z.x,z.y,q.t,v+.2);
   spike(c,z.x,z.y,v*101,.4,q.after==="lava");
  }else if(q.after==="sweep"){
   slash(c,2,z.x,z.y+20,.06,z.r*v,true);
  }else if(q.after==="bloom")halo(c,0,q.b.x,q.b.y-169,165,v);
 }
}
function beast(c,q){
 const b=q.b,t=q.t,stamp=q.api.img("boss240");
 const lead=q.cue?sat(1-q.timer/q.lead):0;
 const emergence=q.cue==="gulp"?1-ease(lead,0,.6):q.clash&&q.after==="gulp"?ease(1-q.clash/.35,0,.48):1;
 const down=q.down||q.finisher?1:0;
 const w=min(maxWidths[q.id],b.y-84),x=b.x,y=b.y;
 const fallen=q.result===true?ease(q.final,0,1):1;
 if(!fallen)return;
 c.save();c.globalAlpha*=fallen;
 oval(c,x,y,w*.29,w*.066,"#241b3e5a");
 if(q.cue==="mirror"&&q.limbs[1].hp){
  for(let i=0;i<2;i++){
   c.save();c.globalAlpha*=.76;
   c.translate(q.mirrorX+(i===1?87:0),y-(i===1?66:0));
   c.scale(i===0?-1:1,1);tile(c,stamp,q.id,w*(i===0?.72:.55),21);
   halo(c,3,0,-132,112,.78);c.restore();
  }
 }
 if(!down){ring(c,x,y,w*.35,w*.098,q.info.ink,1.4);sigil(c,x,y,w*.31,.262,glints[q.id],t*.26);}
 const breath=sin(t*2.1)*.015;
 let xx=x,yy=y+23-13*abs(sin(t*5.5))*min(1,b.run/92);
 if(q.id===4||q.id===5)yy-=22+10*sin(t*2.55);
 if(q.cue==="dive")yy-=54*ease(lead,0,.82);
 if(q.clash&&q.after==="dive"){
  const f=1-ease(1-q.clash/.35,0,.37);xx+=(q.fromX-x)*f;yy+=(q.fromY-y)*f;
 }
 c.save();
 const squash=1+breath-.12*lead**3-.37*down;
 c.translate(xx+q.flash*68*sin(t*76),yy);
 c.scale(-b.face*(1-breath+.055*lead),squash*max(.05,emergence));
 c.rotate(-.05*lead+.016*sin(t*2.1)-.23*down);
 if(!puppet(c,q,w,0)&&!tile(c,stamp,q.id,w)){
  sigil(c,0,-121,102,1,2,t);gem(c,0,-121,93,q.info.ink);
 }
 gleamSpot(c,q,w,halo);
 if(q.flash&&!q.api.lite){
  c.globalCompositeOperation="lighter";c.globalAlpha*=min(.24,q.flash*2.2);if(!puppet(c,q,w,0))tile(c,stamp,q.id,w);
 }
 c.restore();
 if(!down&&q.result===null){
  for(const a of q.limbs){
   if(!a.hp)continue;
   const active=a===q.aim,g=active?gold:"#d5ecff";
   c.save();c.translate(a.x,a.y);
   if(active)halo(c,2,0,0,53,.67);
   c.rotate(PI*.25);
   stone(c,-11,-11,22,22,active?"#782d31ee":"#312e58db",g,4);
   c.rotate(-PI*.25);gem(c,0,0,10,pearl);
   if(active){ring(c,0,0,19,19,g,1.5);ring(c,0,0,23+2*sin(7*t),23+2*sin(7*t),pearl,1.3);}
   c.restore();
   if(active){
    text(c,a.name,a.x,a.y-36,small,pearl,"center",true);
    bar(c,a.x-33,a.y+27,66,6,a.hp/a.max,g);
   }
  }
 }
 c.restore();
}
function pet(c,q,j){
 const {p,b,api}=q,i=q.pair[j],front=!j,x=p.x+p.face*(front?77:-99),y=p.y+(front?-82:19);
 const fire=q.petJump>0&&(q.petTurn-1)%2===j;
 const u=fire?1-q.petJump/.55:0,travel=sin(u*PI);
 const tx=(q.aim.x-x)*travel*(front?.85:.11),ty=(q.aim.y-y)*travel*(front?.82:.13)-travel*74;
 const h=front?98:82;
 if(fire){
  const tint=tones[i];
  const hx=x+tx,hy=y+ty-h*.5;
  if(!front){
   if(i===0||i===3){
    halo(c,i,p.x,p.y-73,115,.75*travel);
    ring(c,p.x,p.y-54,78+u*48,78+u*48,tint,2.8);
   }else{
    const r=ease(u,.09,.43);
    bolt(c,i,hx,hy,hx+(b.x-hx)*r,hy+(b.y-75-hy)*r,q.t,.76);
   }
  }
  if(front&&abs(tx)>28&&!api.lite)slash(c,i,x+tx*.46,y-60+ty*.49,atan2(ty,tx),abs(tx)*.61,true);
  halo(c,i,hx,hy,92,travel);
 }
 api.pet(c,i,clampX(x+tx),min(700,y+ty),h,p.face,fire?"attack":p.run>.21?"walk":"idle",fire?u:p.stride);
}
const clampX=x=>min(1392,max(48,x));
function domain(c,q){
 const {b}=q;
 sigil(c,b.x,b.y,345,.376,3,q.t*.31);
 halo(c,3,b.x,b.y-102,255,.64);
 for(let i=0;i<7;i++){
  const u=(q.t*1.59+i*.32)%1;
  const x=b.x+sin(i*7)*256*(1-u)+149*(1-u),y=b.y-460+u*447;
  const id=i%2?3:1;
  c.save();c.globalAlpha*=sin(u*PI);line(c,x+64,y-156,x,y,tones[id],3);gem(c,x,y,21);halo(c,id,x,y,68);c.restore();
 }
 const x=b.x>720?260:1176,y=374+sin(q.t*3)*16;
 q.api.pet(c,4,x,y,204,b.x>720?1:-1,"attack",(q.t*.67)%1,ascend);
}
function sword(c,q,k,x,y,face,u){
 const r=bladeSizes[k],wind=ease(u,.05,.22),hit=ease(u,.21,.54),recover=ease(u,.65,1),a=-.26-.87*wind+1.49*hit-.5*recover;
 c.save();c.globalAlpha*=1-recover*.94;
 blade(c,q,k,x,y,r,k===2?-.14:k===3?-.69:a,face);

 c.restore();
}
function normalStrike(c,q){
 const {p,slash:s}=q,k=s.k,u=s.age/s.duration,face=s.flip;
 const x=p.x+face*41,y=p.y-58;
 sword(c,q,k,x,y,face,u);
 const tx=s.aim.x,ty=s.aim.y-51;
 const w=s.chain===0?1.39:1,alpha=sin(sat((u-.14)/.85)*PI);
 const angle=atan2(ty-y,tx-x);
 if(k===3){
  const speed=ease(u,.06,.42),cx=x+speed*(tx-x),cy=y+speed*(ty-y);
  halo(c,3,cx,cy,77,alpha);gem(c,cx,cy,24*alpha,pearl);
  c.save();c.globalAlpha*=alpha;bolt(c,3,x,y,cx,cy,q.t,.65);c.restore();
 }else{
  const sx=x+(tx-x)*.47,sy=y+(ty-y)*.47;
  const angleOffset=k===2?0:(s.chain%2===0?1:-1)*(.53-u*.58);
  c.save();c.globalAlpha*=alpha*.92;
  slash(c,slashIds[k],sx,sy+10,angle+angleOffset,clampRange(hypot(tx-x,ty-y)*.71,76,145)*w,k!==1);
  if(k===1)slash(c,2,sx,sy-29,angle-angleOffset,87,true);
  c.restore();
 }
}
const clampRange=(x,a,b)=>max(a,min(b,x));
function awaken(c,q){
 const {p,api,art:a}=q,{aim:k0,k}=a,tx=k0.x,ty=k0.y-34,face=p.face;
 const u=sat(a.age/a.duration),v=sin(u*PI),id=glints[k],color=formColors[k],x=p.x+face*41,
    y=p.y-58-sin(PI*q.artwork.hero.jump)*55.4;
 c.save();c.globalAlpha*=.99;
 sword(c,q,k,x,y,face,u);
 switch(k){
  case 0:{
   for(let i=0;i<6;i++){
    const arc=(i+.55)*PI/6;
    const r=ease(u,.04,.26),fall=ease(u,.085+i*.1,.29+i*.1),fade=1-ease(u,.27+i*.1,.46+i*.1);
    const dx=cos(arc)*221,dy=-72-sin(arc)*241;
    const sx=tx+dx*(1-fall),sy=ty+dy*(1-fall);
    c.save();c.globalAlpha*=fade*r;
    line(c,tx+dx,ty+dy,sx,sy,"#b2f6ff9b",4);
    halo(c,1,sx,sy,78,.99);blade(c,q,0,sx,sy,118,atan2(-dy,-dx),1,false);
    c.restore();
   }
   break;
  }
  case 1:{
   for(let n=0;n<6;n++){
    const t=sat((u-n*.11)/.36),f=n%2?1:-1;
    if(!(t>0&&t<1))continue;
    const hx=tx+f*(198-324*t),hy=ty-91+n*30;
    c.save();c.globalAlpha*=sin(PI*t)*.42;
    api.hero(c,hx,hy,132,-f,"attack",t,twins);c.restore();
    slash(c,2,hx,hy-31,-f*.73,186*sin(PI*t),true);
   }
   break;
  }
  case 2:{
   const sx=a.x,sy=a.y-42,ang=atan2(ty-sy,tx-sx);
   const f=ease(u,.23,.54),r=hypot(tx-sx,ty-sy)*.61+72;
   c.save();c.translate(sx,sy);c.rotate(ang);c.globalAlpha*=v;
   for(let i=0;i<4;i++)ring(c,92+94*i,0,14,63-7*i,color,2.5);
   halo(c,0,69,0,116,1-f);
   line(c,-64,0,r*2.16*f,0,pearl,5);
   slash(c,0,r*f,23,.134,r*f,true);c.restore();break;
  }
  case 3:{
   const t=q.t*3;
   for(let i=0;i<8;i++){
    const a0=i*PI*.25+t,id0=i%2?2:1;
    const sx=tx+cos(a0)*183*v,sy=ty+sin(a0)*82*v;
    halo(c,id0,sx,sy,75,v);
    gem(c,sx,sy,23*v);
    if(i%3===0&&!api.lite)bolt(c,id0,sx,sy,tx,ty,t,.53);
   }
   c.save();c.globalAlpha*=v;sigil(c,tx,ty+18,219,.42,3,t*.5);c.restore();
   break;
  }
  case 4:{
   const settle=ease(u,.38,.54);
   if(!settle)halo(c,1,x,y,99,.94);
   const speed=sin(PI*sat((u-.33)/.67));
   c.save();c.globalAlpha*=speed;
   line(c,tx-368,ty+68,tx+368,ty-68,pearl,4.7);
   slash(c,1,tx,ty+62,-.28,373*speed,true);halo(c,1,tx,ty,104,speed);
   if(q.counter)slash(c,3,tx,ty+86,.53,274*speed,true);
   c.restore();break;
  }
  case 5:{
   const slam=sin(PI*sat((u-.53)/.47));
   slash(c,2,tx,ty-109,PI*.5,236*v,true);
   if(slam>.01){
    for(let i=-4;i<5;i++){
     spike(c,tx+i*45,ty+26+16*sin(7*i),slam*(113-18*abs(i)),i*.22,true);
     gem(c,tx+i*49,ty-58+71*sin(i)*slam,17*slam,gold);
    }
    ring(c,tx,ty+25,263*slam,56*slam,gold,4);
   }
   break;
  }
 }
 halo(c,id,tx,ty,104,v*.4);c.restore();
}
function avatar(c,q){
 const {p,api,b,art:f,artwork:sheet}=q;
 let x=p.x,y=p.y,face=p.face;
 let action="idle",phase=p.stride;
 const opt=sheet.hero;
 opt.dx=p.vx/331;opt.dy=p.vy/331;opt.pace=p.run;opt.jump=0;
 if(q.finisher){
  phase=sat(1-q.finisher/.8);action="attack";
  const r=ease(phase,.1,.55);
  x=q.fx+(b.x-83*face-q.fx)*r;y=q.fy+(b.y+16-q.fy)*r;
  opt.jump=sat(phase/.51);
 }else if(q.dodge){
  action="run";opt.pace=1;
  const u=1-q.dodge/.19;
  if(!api.lite){
   c.save();c.globalAlpha*=.64*sin(u*PI);
   slash(c,1,x-79*q.dx,y-38-79*q.dy,atan2(q.dy,q.dx),115,true);
   c.restore();
  }
 }else if(f){
  action="attack";phase=f.age/f.duration;
  opt.jump=f.k===0?sat((phase-.1)/.85):f.k===5?sat(phase/.62):0;
 }else if(q.slash){
  action="attack";phase=q.slash.age/q.slash.duration;
 }else if(q.hurtTimer>.29)action="hurt";
 else if(p.run>.06)action="walk";
 if(q.guard||q.shield)halo(c,1,x,y-75,123,.63);
 api.hero(c,x,y,142,face,action,phase,opt);
 if(q.guard||q.shield){
  const tint=q.guard?"#fbffb7":tones[3];
  ring(c,x,y-70,86,86,tint,3);
  sigil(c,x,y-70,94,1,q.guard?1:3,q.t*1.87);
 }
 if(q.finisher){
  const f=sin(PI*phase),strike=ease(phase,.34,.5);
  blade(c,q,q.blade,x+face*41,y-58-sin(opt.jump*PI)*56,183,-1.37+strike*2.39,face);
  c.save();c.globalAlpha*=f;slash(c,2,b.x,b.y-136,1.14,314*strike,true);c.restore();
  if(strike&&phase<.74)bolt(c,1,b.x-92,b.y-490,b.x,b.y,q.t,1.23);
 }else if(q.art)awaken(c,q);
 else if(q.slash)normalStrike(c,q);
}
function particles(c,q){
 c.save();c.globalCompositeOperation="lighter";
 for(const p of q.shards)if(p.age>0){
  const f=p.age/p.life;
  c.globalAlpha=f;line(c,p.x,p.y,p.x-p.vx*.042*f,p.y-p.vy*.042*f,p.ink,3);
  gem(c,p.x,p.y,6*f);
 }
 c.restore();
 for(const n of q.nums)if(n.age>0){
  const u=1-n.age/n.life;
  c.save();c.globalAlpha=sat((1-u)*3.1);
  c.translate(n.x,n.y-u*111);
  const r=(1+.36*sin(PI*sat(u/.41)))*(n.big?1.46:1);
  c.scale(r,r);text(c,n.label,0,0,"bold 24px system-ui",n.ink,"center",true);c.restore();
 }
}

function headers(c,q){
 const {b,p,info:a,pair}=q;
 stone(c,20,18,318,101,night,"#e6cc90",17);
 text(c,"露弥",44,52,textGold,gold,"left");
 text(c,q.life+" / "+q.vitality,311,52,small,pearl,"right");
 bar(c,43,64,268,11,q.life/q.vitality,"#56dcbd");
 text(c,labels[pair[0]]+"主攻　·　"+labels[pair[1]]+buffs[pair[1]],44,102,small,pearl,"left");
 stone(c,403,18,634,91,night,a.ink,18);
 text(c,a.name,718,51,"bold 25px STKaiti,KaiTi,serif",pearl);
 text(c,phase[q.stage]+"　"+q.stage+" / "+q.gate,425,51,small,a.ink,"left");
 text(c,q.hp+" / "+q.max,1011,51,small,pearl,"right");
 bar(c,427,61,586,13,q.hp/q.max,"#db546b");
 for(let i=1;i<q.gate;i++){
  const x=427+(586/q.gate)*i;line(c,x,61,x,76,"#1d1627",3);
  gem(c,x,67,8,gold);
 }
 for(const m of q.limbs){
  const x=721+(m.i-(q.limbs.length-1)*.5)*141;
  text(c,m.name+(m.hp?" "+Math.ceil(m.hp/m.max*100)+"%":" 已破"),x,98,tiny,m.hp?m===q.aim?gold:mist:"#b1b4d8");
 }
 stone(c,1103,18,317,101,night,"#e6cc90",17);
 text(c,q.diff.name+"  ·  "+Math.floor(q.elapsed)+" 秒",1124,50,small,pearl,"left");
 text(c,"Esc  撤离",1398,50,small,gold,"right");
 text(c,"WASD 移动　·　1–6 换武器",1124,93,small,mist,"left");
 if(q.result!==null){
  const end=q.result?"星印复明":"猎场失利";
  stone(c,508,322,424,108,night,gold,24);
  text(c,end,720,371,large,gold);
  text(c,q.result?"破坏 "+q.broken+" 处　·　星反 "+q.blocks+" 次":"留意红色预警，命中前按 U",720,407,normal);
 }else if(q.cue){
  const x=720;
  plate(c,commands[q.cue],x,145,rose,242);
  bar(c,x-101,164,202,4,1-q.timer/q.lead,q.timer<.38?gold:rose);
 }else if(q.finisher||q.down){
  plate(c,q.finisher?"终式　·　摘星":"靠近按 F 处决　"+q.down.toFixed(1)+" 秒",720,145,gold,228);
 }else if(q.labelTime>0)plate(c,q.label,720,145,pearl,Math.max(148,q.label.length*18+32));
}
function controls(c,q){
 stone(c,18,724,281,67,night,gold,11);
 for(let i=0;i<6;i++){
  const x=24+i*46,chosen=i===q.blade;
  if(chosen)stone(c,x,729,42,56,"#574372",formColors[i],8);
  c.save();c.translate(x+21,769);
  tile(c,q.api.img("blade240"),i,36);c.restore();
  text(c,i+1,x+21,783,tiny,chosen?gold:mist);
 }
 const k=rites[q.blade];
 for(let i=0;i<7;i++){
  const x=312+i*157;
  let v=1,caption="",sec=0,tint=gold;
  switch(i){
   case 0:caption=gearNames[q.blade]+"连斩";tint=formColors[q.blade];break;
   case 1:caption=k.name;sec=q.cool;v=1-sec/k.cd;tint=formColors[q.blade];break;
   case 2:caption=q.counter?"乘势追击":"精准格挡";sec=q.guardCD;v=1-sec/.96;break;
   case 3:caption="闪避";sec=q.dashCD;v=1-sec/.8;break;
   case 4:caption=q.down?"处决":"击破部位";v=q.down?1:0;break;
   case 5:caption=q.duet.name;v=q.energy*.01;tint=tones[q.duet.a];break;
   case 6:caption=q.qilin?"麒麟星域":"麒麟未醒";sec=q.domainCD;v=q.qilin?1-sec/19:0;tint="#c8b4ff";break;
  }
  stone(c,x,724,147,67,v>=1?"#1a2747ef":night,v>=1?tint:"#8191a8",11);
  text(c,buttons[i],x+14,750,small,v>=1?tint:mist,"left");
  if(sec||i===5)text(c,sec?sec.toFixed(1)+" 秒":floor(q.energy)+"%",x+134,750,tiny,pearl,"right");
  text(c,caption,x+72,775,small,v>=1?pearl:mist);
  bar(c,x+10,781,127,4,v,tint);
 }
}
export function drawHunt(c,q){
 c.save();c.lineJoin="round";c.lineCap="round";c.textBaseline="alphabetic";
 if(q.artwork.veil)c.drawImage(q.artwork.veil,0,0,1440,810);
 c.save();
 if(!q.api.lite&&q.quake&&q.result===null)c.translate(sin(q.t*131)*q.quake*22,cos(q.t*117)*q.quake*16);
 warnings(c,q);
 if(q.domain)domain(c,q);
 beast(c,q);spill(c,q);pet(c,q,0);pet(c,q,1);avatar(c,q);particles(c,q);
 if(q.pause&&q.result===null)for(let i=-3;i<4;i++)spike(c,q.b.x+i*52,q.b.y+22,(120+29*cos(i*2))*sat(q.pause*4),i*.16);
 if(q.walk)ring(c,q.walk.x,q.walk.y,18+4*sin(q.t*7),8,gold,2.2);
 c.restore();
 if(q.union){
  const u=q.union.age/q.union.duration;
  c.save();c.globalAlpha*=1-ease(u,0,.08)+ease(u,.89,1);
  headers(c,q);controls(c,q);c.restore();
  paintDuet(c,q);
 }else{headers(c,q);controls(c,q);}
 c.restore();
}
