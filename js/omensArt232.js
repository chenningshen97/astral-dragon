// One stage for both the roadside and the inset scene. The existing dragon
// and familiar rigs retain their articulated limbs; sunGlow is the game's
// pre-baked light texture. Motes are evaluated by phase, without emitters.
import {drawBoss} from "./actors.js";
import {paintCloudPet} from "./cloudCompanion217.js";
import {sunGlow} from "./sunBoss220Art.js";

const {sin,cos,PI,max,min,abs}=Math,TAU=PI*2;
const dragon={lord:1,face:1,wind:0,duration:1};
const halo=["#ff98a6","#ffb980","#fff299","#95ffd0","#75dcff","#a794fa","#e1b3fa"];
const honey="#ffe9a6",foam="#95fff3",pearl="#fff9e3",rose="#ffc4e8";
const petId={fox:0,drake:1,rabbit:2,cat:3,fawn:4,whale:5};
const folkId={flask:0,letter:4,forge:2,teapot:3,traveller:4,rainbow:5,chimes:6,violin:7,
 snow:8,leaf:9,clock:10,scroll:11,merchant:11};
function dot(c,x,y,r,h,col){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);c.fill();
}
function glint(c,x,y,r,col){
 const h=r*.68;
 c.fillStyle=col;c.beginPath();c.moveTo(x,y-r);
 c.quadraticCurveTo(x,y,x+h,y);c.quadraticCurveTo(x,y,x,y+r);
 c.quadraticCurveTo(x,y,x-h,y);c.quadraticCurveTo(x,y,x,y-r);c.fill();
}
function gem(c,x,y,r,bright){
 c.save();c.translate(x,y);
 c.strokeStyle=honey;c.lineWidth=r*.1;c.beginPath();
 c.moveTo(0,-r);c.lineTo(.8*r,0);c.lineTo(0,r);c.lineTo(-.8*r,0);
 c.closePath();c.fillStyle="#172342";c.fill();c.stroke();
 glint(c,0,0,.84*r,bright?rose:foam);
 c.restore();
}
function tile(c,img,n,x,y,r,lean=0,stretch=1){
 if(!img?.width)return;
 const d=img.width/4;
 c.save();c.translate(x,y);c.rotate(lean);c.scale(1/stretch,stretch);
 c.drawImage(img,(n%4)*d+2,Math.floor(n/4)*d+2,d-4,d-4,-r*.5,-r,r,r);c.restore();
}
function circle(c,x,y,rx,ry,u,col){
 c.save();c.globalAlpha*=1-u;c.strokeStyle=col;c.lineWidth=1-u*.58;
 c.beginPath();c.ellipse(x,y,rx*(.6+u),ry*(.6+u),0,0,TAU);c.stroke();c.restore();
}
function motes(c,t,lite,col,snow){
 for(let j=0;j<(lite?4:14);j++){
  const f=(j*.382+t*(.24+.032*(j%4)))%1,w=sin(PI*f);
  const x=cos(j*2.56)*28+sin(t*2+j)*4,y=-50*(snow?1-f:f);
  if(j%3||snow)dot(c,x,y,w,w,col);
  else glint(c,x,y,w*3.1,col);
 }
}
function bow(c,t){
 c.save();c.globalAlpha*=.68+.09*sin(2*t);c.lineWidth=1.66;
 for(let i=0;i<7;i++){
  c.beginPath();c.strokeStyle=halo[i];c.arc(0,-5,35-i*1.5,PI+.17,TAU-.17);c.stroke();
 }
 for(let i=0;i<5;i++){
  const u=(t*.23+i*.2)%1;
  glint(c,-32*cos(u*PI),-5-32*sin(u*PI),2+sin(PI*2*u),pearl);
 }
 c.restore();
}
function comet(c,t){
 const f=t*.44%1,x=45-58*f,y=-56+42*f;
 c.save();c.translate(x,y);c.rotate(-.63);
 c.globalAlpha*=sin(f*PI);c.beginPath();c.moveTo(0,-2);c.lineTo(25,0);c.lineTo(0,2);
 c.fillStyle="#98d9ffad";c.fill();c.strokeStyle=pearl;c.lineWidth=.72;
 c.beginPath();c.moveTo(0,0);c.lineTo(18,0);c.stroke();
 sunGlow(c,0,0,13,true);glint(c,0,0,5,pearl);c.restore();
}
function bat(c,x,y,t){
 const v=4.8*sin(15*t);
 c.save();c.translate(x,y);
 c.beginPath();c.moveTo(-9,v);c.quadraticCurveTo(-3,-2,0,0);
 c.quadraticCurveTo(3,-2,9,v);c.quadraticCurveTo(5,v+1,4,3);
 c.quadraticCurveTo(2,1,0,4);c.quadraticCurveTo(-2,1,-4,3);
 c.quadraticCurveTo(-5,v+1,-9,v);c.fillStyle="#382249";c.fill();
 dot(c,0,1,1.2,.64,"#ffcf88");c.restore();
}
function music(c,t){
 for(let j=0;j<3;j++){
  const f=(t*.43+j/3)%1,x=15+8*sin(f*PI+j),y=-20-f*30;
  c.save();c.translate(x,y);c.rotate(.28);c.globalAlpha*=sin(f*PI);
  dot(c,0,0,1.7,1.2,pearl);c.strokeStyle=pearl;c.lineWidth=.9;c.beginPath();
  c.moveTo(1,0);c.lineTo(1,-6);c.quadraticCurveTo(1,-4,4,-4);c.stroke();c.restore();
 }
}
function wisps(c,t){
 for(let i=0;i<3;i++){
  const u=i*TAU/3+t*1.55,x=24*cos(u),y=-25+11*sin(u)+2*cos(u*3);
  c.fillStyle="#9cfff4c7";c.beginPath();c.moveTo(x,y+1);
  c.quadraticCurveTo(x-6,y-2,x+sin(2*t+i)*4,y-11);
  c.quadraticCurveTo(x,y-6,x+2,y-3);c.quadraticCurveTo(x+4,y+1,x,y+1);c.fill();
  sunGlow(c,x,y,8,true);dot(c,x,y-1,1.6,2.1,pearl);
 }
}
function leaves(c,t,col){
 for(let j=0;j<7;j++){
  const v=(t*.32+j*.37)%1,a=j*2.1+v*TAU,r=sin(v*PI);
  c.beginPath();c.ellipse(26*cos(a),-54*v,r*2.7,r*(.45+.72*abs(cos(a))),a,0,TAU);
  c.fillStyle=col;c.fill();
 }
}
function actor(c,w,o,t,attention){
 const b=sin(t*3.6),h=sin(t*2.25),a=w.assets,k=o.key,still=w.lite;
 const warm=k==="lantern"||k==="forge"||k==="flask"||k==="chimes"||k==="book";
 const col=warm?honey:o.fork?rose:foam;
 const pet=petId[k],npc=folkId[k];
 dot(c,0,1,17,3.4,"#241c4557");dot(c,0,0,10,2.1,"#161d343f");
 if(!still)circle(c,0,0,15,4,t*.53%1,col);
 c.save();c.globalAlpha*=.26+.06*attention;
 sunGlow(c,0,-19,36+2*h,!warm);c.restore();
 if(k==="dragon"){
  dragon.wind=.4+.3*h;
  if(!still)leaves(c,t,foam);
  if(!drawBoss(c,dragon,h*4,-1+2*b,60,t,.063*h))paintCloudPet(c,a.pets2,1,0,0,45,t);
 }else if(k==="lantern"){
  tile(c,a.sites2,11,-4,2,47);
  sunGlow(c,5,-25,10+h*2);glint(c,4,-24,3+h,pearl);
  if(!still)wisps(c,t);
 }else if(k==="meteor"){
  if(!still)comet(c,t);
  tile(c,a.sites2,10,0,2,36);sunGlow(c,4,-21,11+2*b,true);
  glint(c,4,-21,5+b,pearl);
 }else if(k==="ferry"){
  tile(c,a.sites2,4,-3*h,-2+2*b,50,.06*h);
  circle(c,5,-2,18,4,(t*.45+.5)%1,pearl);
 }else if(k==="book"){
  tile(c,a.sites2,9,0,0,40);sunGlow(c,-3,-29,9+2*b);
  if(!still)leaves(c,t,honey);
 }else if(pet!==undefined){
  if(k==="cat")tile(c,a.sites2,9,8,-1,37);
  if(k==="fawn"&&!still)leaves(c,t,rose);
  const airborne=pet===5||pet===1;
  const jump=pet===2?max(0,b)**3:0;
  const motion=airborne?.7:pet===0&&!o.fork?.02:.24;
  const x=k==="cat"?-9:(pet===4?3:2)*h;
  const y=airborne?1.8+1.4*h:1-4*jump;
  paintCloudPet(c,a.pets2,pet,x,y,k==="cat"?30:airborne?38:37,t,1,t*(airborne?5.1:3.8),motion,attention*(pet===2?.12:.26),still);
  if(k==="whale"&&!still)music(c,t);
  if(k==="fox"&&!o.fork)glint(c,x-11,-5,2.8+h,rose);
  if(k==="rabbit")circle(c,0,0,16,4,(t*.57+.3)%1,rose);
 }else if(npc!==undefined){
  let x=0;
  switch(k){
   case "rainbow":bow(c,t);break;
   case "merchant":tile(c,a.sites2,7,8,0,45);x=-12;break;
   case "forge":tile(c,a.sites2,2,9,-3,43);x=-11;break;
   case "teapot":case "flask":tile(c,a.sites2,1,8,-3,44);x=-11;break;
   case "letter":tile(c,a.sites2,9,13,-3,31);x=-6;break;
   case "traveller":
    if(!o.fork){bat(c,-13+6*b,-35+8*h,t);bat(c,16-5*h,-32-5*b,t+.36);}
    break;
   case "clock":{
    const turn=t*.75;
    c.save();c.translate(0,-23);c.strokeStyle=honey;c.lineWidth=.55;
    c.beginPath();c.arc(0,0,20,0,TAU);c.stroke();
    for(let i=0;i<12;i++){dot(c,0,-20,.7,1.3,honey);c.rotate(PI/6);}
    glint(c,sin(turn)*20,-cos(turn)*20,3,pearl);c.restore();break;
   }
  }
  c.save();
  if(k==="merchant")c.globalAlpha*=.8+.09*h;
  tile(c,a.folk2,npc,x,1+(k==="merchant"?-4+2.4*h:0),x?35:40,.024*h-.03*attention,1+.016*b);c.restore();
  if(!still){
   if(k==="merchant")wisps(c,t);
   else if(k==="violin"||k==="chimes")music(c,t);
   else if(k==="leaf"||k==="letter"||k==="scroll")leaves(c,t,k==="leaf"?"#ddffa9":honey);
  }
 }
 motes(c,t,still,col,k==="snow");
}
export function paintOmen(c,w,o,mini,attention){
 const t=w.lite?.55:w.t;
 if(!mini&&!w.map&&(o.x<w.cx-112||o.y<w.cy-20||o.x>w.cx+w.W/w.zoom+45||o.y>w.cy+w.H/w.zoom+90))return;
 c.save();c.translate(o.x,o.y);
 if(mini||w.map){
  const scale=mini?240/1536:w.zoom;
  c.scale(1/scale,1/scale);
  const r=mini?5:13;
  dot(c,0,0,r,r,"#1b223ee5");
  c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle=o.fork?rose:foam;c.lineWidth=1.3;c.stroke();
  if(!mini)gem(c,0,0,r*.78,o.fork);
  else glint(c,0,0,4,o.fork?rose:foam);
 }else{
  circle(c,0,0,11,4,t*.61%1,o.fork?rose:foam);
  for(let i=0;i<3;i++)glint(c,12+i*7,-1-2*sin(t*3-i),1.65,honey);
  c.translate(44,-5);
  actor(c,w,o,t,attention);
  gem(c,0,(o.key==="dragon"?-70:-56)+sin(t*3)*1.65,6+attention,o.fork);
 }
 c.restore();
}
export function paintFarewell(c,o,u){
 c.save();c.translate(o.x+44,o.y-19);
 const f=1-u;
 c.globalAlpha*=f;
 circle(c,0,11,28,6,u,honey);
 for(let i=0;i<13;i++){
  const a=i*2.4,r=(1-f*f)*(27+i%3*7);
  glint(c,r*cos(a),r*.52*sin(a)-23*u,1+f*(2+i%3),i%2?foam:honey);
 }
 c.restore();
}
export function paintPortrait(c,w,o){
 const W=c.canvas.width,H=c.canvas.height,bg=w.assets[o.bg],t=w.lite?.55:w.t;
 c.save();
 if(bg?.width){
  const z=max(W/bg.width,H/bg.height)*1.06;
  c.drawImage(bg,(W-bg.width*z)*(.5+.15*sin(t*.37)),(H-bg.height*z)*.51,bg.width*z,bg.height*z);
  c.fillStyle="#18224369";
 }else c.fillStyle="#19254b";
 c.fillRect(0,0,W,H);
 const s=min(H/(o.key==="dragon"?73:62),W/95);
 c.translate(W*.5,H*.89);c.scale(s,s);
 actor(c,w,o,t,1);
 c.restore();
}
