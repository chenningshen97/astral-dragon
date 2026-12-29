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
 for(let i=0;i<4;i++)motes[i]=bloom(FOUR[i].color);
 prepareGuardians(assets);
 bakeSpiritSkills();
}
const fieldAnchor={actor:null};
export function spiritEffects(c,o,p,lite){
 paintSpiritEffects(c,o,p,lite,light,fieldAnchor.actor===o?fieldAnchor:null);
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
 const v=s.spirits.pack[o.id],tier=stageArt(v),w=scale*(tier===0?73:tier===1?89:105),d=o.face;
 fieldAnchor.actor=o.id===0&&o.cast?o:null;
 drawAnimal(c,o.id,tier,o.x,o.y-o.air,w,d,t,lite,o.pace,o.phase,o.kind,o.cast?.age,true,v.gear,o.turn,o.motionTime,fieldAnchor.actor?fieldAnchor:null);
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
   c.globalAlpha=sin(v*PI);c.lineWidth=1.6;c.strokeStyle="#fff5db";c.fillStyle="#fc7794";
   c.beginPath();c.moveTo(0,6);c.bezierCurveTo(-13,-2,-6,-10,0,-4);c.bezierCurveTo(6,-10,13,-2,0,6);c.stroke();c.fill();c.restore();
 }else if(o.kind==="chase"){
   c.save();c.translate(o.x+d*w*.55,o.y-w*(.91+.13*sin(t*7)));
   c.rotate(sin(t*8)*.5);c.scale(.44+.54*abs(sin(13*t)),1);
   for(let i=-1;i<=1;i+=2){oval(c,i*4,0,4,6,"#ffd992");oval(c,i*3,5,3,3,"#ffc7db");}
   c.restore();
 }
}
