import {drawLife,prepareLife} from "./lifeArt.js";
import {fireFeather} from "./unionPolish231.js";
import {pounce232,ramp232} from "./living232.js";
import {FOUR,stageArt} from "./spirits217.js";
import {prepareGuardians,drawAnimal,portrait231} from "./guardian231.js";
import {bakeSpiritSkills,spiritEffects as paintSpiritEffects} from "./spiritSkills231.js";
export {drawAnimal,portrait231 as portrait217};
const {sin,cos,PI,abs}=Math,TAU=PI*2,motes=[];
function bloom(hue){
 const el=document.createElement("canvas");el.width=el.height=120;
 const ctx=el.getContext("2d"),g=ctx.createRadialGradient(60,60,0,60,60,60);
 g.addColorStop(0,"#fff9dcca");g.addColorStop(.24,hue+"83");g.addColorStop(1,hue+"00");
 ctx.fillStyle=g;ctx.fillRect(0,0,120,120);return el;
}
function light(c,id,x,y,r){
 if(!motes[id])return;
 c.save();c.globalCompositeOperation="lighter";
 c.drawImage(motes[id],x-r,y-r,r*2,r*2);c.restore();
}
export {light as spiritGlow};
export function prepareSpirits(assets){
 prepareLife();
 for(let i=0;i<4;i++)motes[i]=bloom(FOUR[i].color);
 prepareGuardians(assets);
 bakeSpiritSkills();
}
const fieldAnchor={actor:null};
export function spiritEffects(c,o,p,lite){
 paintSpiritEffects(c,o,p,lite,light,fieldAnchor.actor===o?fieldAnchor:null);
 if(o.guard>0)shieldGlimpse(c,o,p,lite);
 if(o.cast?.heal)healingRain(c,p,o.cast.age,lite);
 if(o.echoLeft>0)afterglow(c,o,lite);
 if(fieldAnchor.actor===o)fieldAnchor.actor=null;
}
function star(c,x,y,r){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.72,y);c.quadraticCurveTo(x,y,x,y+r);
 c.quadraticCurveTo(x,y,x-r*.72,y);c.quadraticCurveTo(x,y,x,y-r);c.fill();
}
function oval(c,x,y,w,h,color,stroke=0){
 c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);
 if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke();}
 else{c.fillStyle=color;c.fill();}
}
export function paintKin(c,a,skin,pose,x,y,size,dir,t,lite,hop){
 const v=pose===2?2:pose===3||pose===5?1:0;
 const off=skin===0?0:skin===1?412:830;
 const width=size*(v===1?1.07:.92);
 c.save();c.translate(x,y);oval(c,0,0,size*.29,size*.06,"#23132946");
 c.scale(-dir*width/418,width/418);c.translate(0,-hop*54);
 if(!lite){c.rotate(.014*sin(t*3.5)+hop*.045);c.scale(1,1+.019*cos(t*3));}
 c.drawImage(a.kin217,v===0?0:v===1?398:836,off,418,410,-209,v===2?-394:v===1?-372:-394,418,410);
 c.restore();
}
export function drawSpirit(c,o,s,p,t,lite,scale=1){
 if(!o||s.spirits.active!==o.id)return;
 const v=s.spirits.pack[o.id],tier=stageArt(v),d=o.face;
 const w=scale*(tier===0?73:tier===1?89:105)*(1-.44*(o.landing||0));
 const chase=o.kind==="chase",splash=o.kind==="splash";
 if(chase||splash){
   const radius=w*(.38-.08*(lite?0:o.air/scale/34));
   oval(c,o.x,o.y,radius,radius*.20,"#251b4236");
   if(splash)pool232(c,o,w,lite,false);
 }
 fieldAnchor.actor=o.id===0&&o.cast?o:null;
 const pose=o.id===1&&o.cast?.awakened&&o.cast.paw?"reprise":o.kind;
 const y=o.y-((chase||splash)&&lite?0:o.air);
 drawAnimal(c,o.id,tier,o.x,y,w,d,t,lite,o.pace,o.phase,pose,o.cast?.age,!chase&&!splash,v.gear,o.turn,o.motionTime,fieldAnchor.actor?fieldAnchor:null,!!(s.veil232?.evolved&(1<<o.id)));
 if(splash)pool232(c,o,w,lite,true);
 if(o.kind==="shoulder"&&o.id===2&&!lite&&o.motionTime<1.8){
   c.save();c.translate(o.x,o.y);c.scale(scale,scale);
   for(let i=0;i<3;i++){
     const u=(o.motionTime-i*.23)/1.2;
     if(u<=0||u>=1)continue;
     c.save();c.globalAlpha*=sin(PI*u);
     c.translate(-d*(8+u*29+6*sin(7*u+i)),2+39*u);c.rotate(u*3+i);
     fireFeather(c,7);c.restore();
   }
   c.restore();
 }
 if(o.kind==="nap"){
   c.save();c.fillStyle="#f7f5ff";c.font="bold "+Math.round(14*scale)+"px serif";
   c.fillText("z ᶻ",o.x+w*.24,o.y-w*.78+(lite?0:sin(t*3)*4));c.restore();
 }else if(o.kind==="alert"||o.kind==="find"){
   const y=o.y-w*.98-10*scale;
   oval(c,o.x,y,9*scale,9*scale,"#141e42db");
   c.fillStyle=o.kind==="alert"?"#ff987b":"#ffda75";
   if(o.kind==="alert"){c.fillRect(o.x-1.4*scale,y-5*scale,2.8*scale,6*scale);star(c,o.x,y+4*scale,2*scale);}
   else star(c,o.x,y,8*scale);
 }else if(o.kind==="stroke"||o.kind==="shoulder"){
   const v=lite?.42:(o.motionTime||0)%1.44/1.44;
   c.save();c.translate(o.x+w*.23,o.y-w*(.91+.39*v));c.scale(scale,scale);
   c.globalAlpha*=sin(v*PI);c.lineWidth=1.6;c.strokeStyle="#fff5db";c.fillStyle="#fc7794";
   c.beginPath();c.moveTo(0,6);c.bezierCurveTo(-13,-2,-6,-10,0,-4);c.bezierCurveTo(6,-10,13,-2,0,6);c.stroke();c.fill();c.restore();
 }else if(chase){
   const age=lite?.48:o.motionTime||0;
   const leap=lite?0:pounce232(age);
   // The butterfly leads rather than flipping instantly when the tiger
   // turns. Its rising path narrowly clears each forepaw.
   const side=o.butterfly??d;
   const x=o.x+side*w*.56,ty=o.y-w*(.83+.125*sin(age*8)+.39*leap);
   c.save();c.translate(x,ty);c.scale(scale,scale);
   c.globalAlpha*=ramp232(age,0,.22);
   if(!lite)light(c,1,0,0,19);
   c.rotate(.31*sin(age*7));c.scale(.48+.52*abs(sin(13*age)),1);
   drawLife(c,"butterfly",0,9,25);c.restore();
 }
}

// Surface ripples are centred on the last paw contact in world space. The
// older ring is left behind as the dragon bobs above the new one.
function pool232(c,o,w,lite,front){
 const time=lite?.28:o.motionTime||0;
 const u=time*6.84/TAU%1;
 const x=o.splashX??o.x,y=o.splashY??o.y;
 c.save();c.translate(x,y);c.scale(w/100,w/100);
 if(!front){
   oval(c,0,0,53,13,"#67d9e739");
   for(let i=0;i<2;i++){
     const f=(u+.5*i)%1;
     c.save();c.globalAlpha*=.75*(1-f);
     oval(c,0,0,21+43*f,5+13*f,"#c5fff4",1.55);
     c.restore();
   }
 }else if(!lite){
   c.globalAlpha*=1-ramp232(u,.24,.65);
   for(let i=0;i<9;i++){
     const sign=i%2?1:-1,v=(u-.018*(i%3))/.57;
     if(v<0||v>=1)continue;
     const dx=sign*(12+i*2+v*(13+i*4)),dy=(i%3-1)*5-4*v*(1-v)*(14+4*(i%5));
     c.save();c.translate(dx,dy);c.rotate(sign*(.8-1.66*v));
     oval(c,0,0,1.65,3.1,"#80e6f0");oval(c,0,-1,.89,1.63,"#f3ffff");c.restore();
   }
   c.fillStyle="#fffceb";star(c,43,6,4);star(c,-36,8,5);
 }
 c.restore();
}
function shieldGlimpse(c,o,p,lite){
 const u=1-o.guard/.86,d=o.x>=p.x?1:-1;
 c.save();c.translate(p.x,p.y-38);c.scale(d,1);
 c.globalAlpha*=sin(PI*u)*(lite?.36:.76);
 c.strokeStyle=FOUR[o.id].color;c.lineWidth=2;
 for(let i=0;i<2;i++){
   const r=50+i*7+(lite?0:12*u);
   c.beginPath();c.arc(0,0,r,-.93,.93);c.stroke();
   c.lineWidth=.85;c.strokeStyle="#fffce6";
 }
 if(!lite){
   c.fillStyle="#fff6cf";
   for(let i=-1;i<=1;i++){
     const a=i*(.34+u*.42),r=54+12*u;
     star(c,r*cos(a),r*sin(a),i?4:7);
   }
 }
 c.restore();
}
function healingRain(c,p,age,lite){
 const t=(age-.4)/.64;
 if(t<0||t>1)return;
 c.save();c.translate(p.x,p.y);c.globalAlpha*=sin(PI*t);
 oval(c,0,0,54,13,"#aaf8e1",1.9);
 if(!lite){
   c.fillStyle="#e1fff7";light(c,0,0,-6,47);
   for(let i=0;i<7;i++){
     const v=(t+i*.31)%1,x=47*cos(i*2.4),y=-116+104*v;
     star(c,x,y,5*sin(v*PI));
   }
 }
 c.restore();
}
function afterglow(c,o,lite){
 const f=1-o.echoLeft/.39,bird=o.id===2,r=bird?o.echoRadius:59;
 c.save();c.translate(o.echoX,o.echoY);c.scale(o.echoFace,1);
 c.globalAlpha*=1-ramp232(f,.22,1);
 if(!lite)light(c,o.id,0,-20,r*.74);
 if(bird){
   const v=.54+.46*Math.sqrt(f);
   oval(c,0,0,r*v,r*v*.36,"#ffe98a",1.75);
   if(!lite)for(let i=0;i<9;i++){
     const a=i*TAU/9+.87*f;
     c.save();c.translate(r*v*cos(a),r*v*.36*sin(a)-41*f);
     c.rotate(a+f);fireFeather(c,11+7*sin(f*PI));c.restore();
   }
 }else{
   c.fillStyle="#d5faff";c.lineWidth=1.4;c.strokeStyle="#79bdf9";
   for(let i=0;i<3;i++){
     c.save();c.translate(f*22,-15-i*10);
     c.beginPath();c.moveTo(-60,9);c.quadraticCurveTo(0,3,55,-49);
     c.quadraticCurveTo(3,12,-60,9);c.fill();c.stroke();c.restore();
   }
 }
 c.restore();
}
