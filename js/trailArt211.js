import {woodwind,wetActors,woodlandFront} from "./woodwind232.js";
import {sealCast} from "./veilArt232.js";
import {wayposts} from "./waypost232.js";
import {hintGate} from "./cloudVault220.js";
import {drawRide219} from "./ride219.js";
import {cubSkin} from "./spirits217.js";
import {paintSunAlly} from "./sunBoss220Ally.js";
import {paintTideAlly} from "./tideAlly219.js";
import {drawSpirit} from "./spiritArt217.js";
import {paintCub} from "./nianArt.js";
import {behindLumi} from "./motion.js";
import {STOPS} from "./roads211.js";
import {paintBackdropLight} from "./weather.js";

const {sin,cos,PI,abs}=Math,twopi=PI*2;
const sheets=[];
export function way211(c,image,n,x,y,w){
 const u=image.width/2,h=image.height/2;
 c.drawImage(image,(n%2)*u,Math.floor(n/2)*h,u,h,x-w/2,y-w,w,w);
}
// Grounds and buildings are baked once. The same art drives the close camera,
// overview, route planner, destination portraits and mini-map.
export function chart211(assets,layer){
 if(sheets[layer])return sheets[layer];
 const img=document.createElement("canvas");
 img.width=1536;img.height=1024;
 const c=img.getContext("2d");
 c.drawImage(layer?assets.cloud211:assets.valley211,0,0,1536,1024);
 if(layer===0){
  c.beginPath();c.moveTo(590,656);c.bezierCurveTo(704,686,756,728,710,843);
  c.moveTo(925,680);c.quadraticCurveTo(950,711,948,791);
  c.moveTo(411,382);c.lineTo(315,448);
  c.moveTo(275,537);c.lineTo(330,549);
  c.moveTo(600,411);c.bezierCurveTo(655,335,649,386,732,315);
  c.moveTo(855,315);c.bezierCurveTo(945,346,971,398,1015,389);
  c.moveTo(1015,389);c.lineTo(1075,371);c.lineTo(1112,320);
  c.moveTo(1010,503);c.bezierCurveTo(1033,522,1048,570,1031,623);
  c.quadraticCurveTo(1033,646,1070,678);
  c.moveTo(795,320);c.lineTo(758,292);c.lineTo(750,265);c.lineTo(790,243);
  c.lineTo(806,219);c.lineTo(781,182);
  c.lineCap="round";
  for(const [line,col] of [[16,"#78703877"],[13,"#d1a75f"],[11,"#fed98f"],[6,"#ffebacaa"]]){
   c.lineWidth=line;c.strokeStyle=col;c.stroke();
  }
  if(assets.vendors220){
   const a=assets.vendors220;
   c.drawImage(a,0,a.height/3,a.width/3,a.height/3,1062,226,100,100);
  }
  // Cross the small eastern stream on planks just below the city wall.
  c.save();c.translate(1036,573);c.rotate(-.055);
  for(let i=0;i<13;i++){
   const y=i*6-36;
   c.fillStyle="#65412f";c.fillRect(-13,y,26,6);
   c.fillStyle=i%2?"#c28758":"#d5985f";c.fillRect(-13,y,26,5);
   c.fillStyle="#ffdb94";c.fillRect(-12,y,24,1.4);
  }
  for(const x of [-12,12]){
   c.fillStyle="#854f33";c.fillRect(x-2,-39,4,82);
   c.fillStyle="#edb472";c.fillRect(x-1,-39,2,82);
   for(let j=-37;j<=41;j+=19){
    dot(c,x,j,3.7,"#72432b");dot(c,x,j-1,2.7,"#ffdc99");
   }
  }
  c.restore();
  // The hollow of the great tree sits right on the new road's northern tip.
  if(assets.vistas2)c.drawImage(assets.vistas2,514,514,508,508,707,45,148,148);
  way211(c,assets.ways211,0,544,479,89);
  way211(c,assets.ways211,1,1102,650,108);
  way211(c,assets.ways211,2,709,835,95);
 }else{
  // Tide pools between the suspension bridge and the eastern shore.
  for(let j=0;j<10;j++){
   const x=1175+j*21,y=624-4.4*j+sin(j*2)*2;
   for(let i=0;i<4;i++){
    c.beginPath();c.ellipse(x,y+4-i*1.7,12-i,6.5-i*.4,sin(j)*.17,0,twopi);
    c.fillStyle=["#16596d83","#45818c","#ebdbac","#fff3cb"][i];c.fill();
   }
  }
 }
 const thumb=document.createElement("canvas");thumb.width=240;thumb.height=160;
 thumb.getContext("2d").drawImage(img,0,0,240,160);
 return sheets[layer]={img,thumb};
}
function dot(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,twopi);c.fill();
}
function star(c,x,y,r){
 c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.18,y-r*.15);c.lineTo(x+.71*r,y);
 c.lineTo(x+.15*r,y+r*.12);c.lineTo(x,y+r);c.lineTo(x-.15*r,y+.12*r);c.lineTo(x-.71*r,y);c.lineTo(x-.15*r,y-r*.15);c.closePath();c.fill();
}
function trail(c,t,layer,p,path,i,z,mini=false){
 if(!path?.length)return;
 c.save();c.lineJoin=c.lineCap="round";c.beginPath();
 if(p.layer===layer)c.moveTo(p.x,p.y);
 for(let j=i;j<path.length;j++){
  const a=path[j];if(a.layer!==layer)continue;
  if(path[j-1]?.layer!==layer)c.moveTo(a.x,a.y);
  else c.lineTo(a.x,a.y);
 }
 c.strokeStyle="#402946bf";c.lineWidth=7/z;c.stroke();
 c.strokeStyle="#f4a634";c.lineWidth=4.3/z;c.stroke();
 if(!mini){
  c.lineWidth=2.6/z;c.strokeStyle="#fffbd2";c.setLineDash([6/z,10/z]);c.lineDashOffset=-t*28/z;c.stroke();
 }
 c.restore();
}
const lamps=[[408,353],[309,785],[949,773],[550,788],[545,447],[705,810],[801,400],[1104,606],[984,343],[97,435],[193,144],[555,138],[981,148],[1348,144],[1400,450],[1254,855],[1350,808],[1471,757],[1422,938]];
const lights2=[[763,521],[757,680],[215,518],[305,155],[764,152],[1317,139],[1398,495],[758,907]];
function atmosphere(c,w,layer,t){
 const dark=w.sky.night;
 if(w.map)return;
 paintBackdropLight(c,w.sky,1536,1024);
 if(dark||w.sky.phase==="dusk"){
  c.save();
  c.globalCompositeOperation="lighter";
  for(const a of layer?lights2:lamps){
   c.globalAlpha=.19+.05*sin(t*3+a[1]);
   for(let r=5;r<40;r+=7)dot(c,a[0],a[1],r,"#ff9e2c6a");
   c.globalAlpha=.95;c.fillStyle="#ffe291";star(c,a[0],a[1],5+sin(a[1]+t*2));
  }
  c.restore();
 }
 if(w.lite)return;
 c.save();
 // Small glints sit inside the painted water, not over the houses.
 for(let j=0;j<44;j++){
  const x=layer?1205+(j*57.73)%176:29+(j*43.13)%177;
  const y=(layer?644:616)+(j*5.35)%55;
  c.globalAlpha=.22+.21*sin(t*3+j);
  c.fillStyle="#fffcd3";c.fillRect(x+2*sin(j+t),y,4+3*sin(t*2+j),1.35);
 }
 for(let i=0;i<110;i++){
  const x=(i*193.2+18*t+17*cos(i+t))%1540,y=(i*753.2+11*t)%1026;
  c.globalAlpha=.48+.45*cos(t*2+i*4);
  c.fillStyle=dark?"#ffeb73":layer?"#fffbe1":x>1160&&y>340?"#ffb4df":"#fffbd8";
  if(i%4===0)star(c,x,y,2.7+.9*cos(i+3*t));
  else{c.beginPath();c.ellipse(x,y,1.8,.75,2*t+i,0,twopi);c.fill();}
 }
 if(!layer){
  for(let i=0;i<10;i++){
   const f=(t*.44+i*.127)%1;c.globalAlpha=sin(f*PI)*.29;
   dot(c,1080+cos(t+i)*11,630-f*40,2+f*8,"#fff");
  }
 }
 c.restore();
}
const streams=[
 [[262,179,31,9],[663,207,32,5],[1269,183,58,8],[1398,543,36,9]],
 [[110,307,44,6],[707,290,105,23],[611,761,123,15],[920,755,128,14],[1291,517,37,8]]
];
function breathe(c,w,t){
 const layer=w.layer;
 c.save();
 // Narrow white currents over the painted waterfalls and windblown spray.
 c.fillStyle="#f1ffff";
 for(const fall of streams[layer]){
  const h=fall[2];
  for(let j=0;j<22;j++){
   const k=(t*1.45+j*.237)%1,x=fall[0]+sin(j*11)*fall[3];
   c.globalAlpha=.46*sin(PI*k);
   c.fillRect(x,fall[1]+.85*h*k,1.45,h*.12+1);
   if(j%3===0){
    c.globalAlpha=.28*sin(PI*k);
    c.beginPath();c.ellipse(x+6*sin(t*1.2+j),fall[1]+h-8*k,3+10*k,2+k*4,0,0,twopi);c.fill();
   }
  }
 }
 // A flock banks across the ridgeline. Birds cast a distant shadow as
 // the camera passes beneath them. Flight phases are offset along the V.
 for(let j=0;j<5;j++){
  const x=(t*40+570)%1900-195-Math.ceil(j/2)*19,y=395+sin(x*.006)*140+(j%2?1:-1)*j*8;
  const a=sin(t*5.1-j*.7);
  for(let k=0;k<2;k++){
   c.save();c.translate(x-26*k,y+67*k);c.rotate(.22*cos(x*.006));
   c.fillStyle=k?"#0e314135":"#fff9dc";c.globalAlpha=k?.7:.96;
   c.beginPath();c.moveTo(-4,1);
   c.quadraticCurveTo(1,-6,-6+a*6,-11+a*3);
   c.quadraticCurveTo(2+a*3,-8,3,0);
   c.quadraticCurveTo(3+a*3,7,-6+a*6,11-a*3);
   c.quadraticCurveTo(0,6,-4,1);c.fill();c.restore();
  }
 }
 c.restore();
}
function thresholds(c,w,t){
 const p=w.p;
 c.save();
 for(const o of STOPS){
  if(o.layer!==w.layer||abs(o.x-p.x)>840||abs(o.y-p.y)>620)continue;
  const d=Math.hypot(o.x-p.x,o.y-p.y),focus=w.trip?.target===o;
  c.globalAlpha=focus||d<34?1:.76;
  c.lineWidth=1.1;
  c.fillStyle="#27304d75";c.strokeStyle=focus?"#ffe574":"#ffedc1";
  c.beginPath();c.ellipse(o.x,o.y,16,6,0,0,twopi);c.fill();c.stroke();
  if(d>39){
   const y=o.y-13+1.6*sin(3*t+o.index);
   c.fillStyle=focus?"#ffc446":"#fff3ae";c.strokeStyle="#753c24";
   c.beginPath();c.moveTo(o.x-4,y);c.lineTo(o.x,y-7);c.lineTo(o.x+4,y);c.lineTo(o.x,y+7);c.closePath();c.fill();c.stroke();
   c.fillStyle="#fff";star(c,o.x,y-3,3);
  }
 }
 c.restore();
}
function person(c,w,t){
 const p=w.p;
 if(w.map){
  c.save();c.translate(p.x,p.y);c.scale(1/w.zoom,1/w.zoom);
  dot(c,0,0,15+3*sin(t*3),"#a6ffef73");dot(c,0,0,11,"#073647");dot(c,0,0,8.5,"#fff8c6");dot(c,0,0,6,"#1bcab3");c.restore();
  return;
 }
 c.save();
 if(!w.lite){
  for(const f of w.traces){
   const age=t-f.t;
   if(age>=.45||age<0||f.layer!==p.layer)continue;
   c.globalAlpha=.7-age*1.52;
   c.fillStyle="#fff2ba";star(c,f.x+sin(age*7)*2,f.y-age*20,2.5+age);
  }
  c.globalAlpha=1;
 }
 const cub=w.cub;
 const behind=behindLumi(cub,p,w.look.scale);
 if(w.sunAlly)paintSunAlly(c,w.sunAlly,w.assets,w.lite,.61);
 if(w.tideAlly)paintTideAlly(c,w.tideAlly,w.assets,w.lite,.61);
 if(behind)drawCub(c,w,t);
 w.look.face=p.face;
 if(w.mount?.id===w.veil?.cast?.i||!drawRide219(c,w.mount,p.x,p.y,.61,w.lite))w.rig.draw(c,p.x,p.y,w.look);
 if(!behind)drawCub(c,w,t);
 if(!w.spirit||w.spirit.id!==w.mount?.id&&w.spirit.id!==w.veil?.cast?.i)drawSpirit(c,w.spirit,w.s,p,t,w.lite,.60);
 c.restore();
}
function drawCub(c,w,t){
 if(!w.s.nian?.wins||!w.s.nian.follow)return;
 const o=w.cub;
 paintCub(c,w.assets,w.s.nian.bond>=90?2:1,o.run?(o.phase<.46?3:4):0,o.x,o.y,39,o.x>w.p.x?-1:1,t,w.lite,o.run?sin(o.phase*PI)*.5:0,cubSkin(w.s));
}
function mini(c,w,layer,t,path,i){
 const z=240/1536,p=w.p;
 c.drawImage(chart211(w.assets,layer).thumb,0,0);
 c.save();c.scale(z,z);c.fillStyle="#191a4173";c.fillRect(0,0,1536,1024);
 trail(c,t,layer,p,path,i,z,true);
 for(const o of STOPS)if(o.layer===layer)dot(c,o.x,o.y,(w.trip?.target===o?4:2)/z,w.trip?.target===o?"#ffc656":"#ffefb9");
 c.strokeStyle="#fff7dfa7";c.lineWidth=1/z;c.strokeRect(w.cx,w.cy,w.W/w.zoom,w.H/w.zoom);
 w.paintWander217?.(c,true);
 dot(c,p.x,p.y,6/z,"#06253e");dot(c,p.x,p.y,4/z,"#9effef");
 c.restore();
}
export function paint211(w){
 const {c,t,p,layer,zoom:z,W,H}=w;
 const a=w.map?w.plan:w.trip?.path,i=w.map?1:w.trip?.step;
 c.setTransform(w.ratio,0,0,w.ratio,0,0);
 c.fillStyle="#142233";c.fillRect(0,0,W,H);
 c.save();c.scale(z,z);c.translate(-w.cx,-w.cy);
 c.drawImage(chart211(w.assets,layer).img,0,0);
 if(!w.map&&!w.lite)breathe(c,w,t);
 if(!w.map)wayposts(c,w,t);
 atmosphere(c,w,layer,t);
 woodwind(c,w,t);
 if(!w.map)thresholds(c,w,w.lite?0:t);
 trail(c,w.lite?0:t,layer,p,a,i,z);
 if(w.s.trail.mark?.layer===layer){
  const m=w.s.trail.mark;way211(c,w.assets.ways211,3,m.x,m.y,36/z);
 }
 if(w.map&&w.sel.layer===layer){
  const s=w.sel;c.save();c.strokeStyle="#fff6b8";c.lineWidth=2.1/z;c.beginPath();
  c.ellipse(s.x,s.y,(18+sin(t*4)*2)/z,8/z,0,0,twopi);c.stroke();c.restore();
 }
 w.paintWander217?.(c,false);
 if(p.layer===layer){
  const sheet=chart211(w.assets,layer).img;
  wetActors(c,w,t,person,sheet);
  hintGate(c,w);person(c,w,t);
  woodlandFront(c,w,t,sheet);
  if(w.veil)sealCast(c,w.veil);
 }
 c.restore();
 if(!w.map&&w.t>=w.nextMini){
  mini(w.mc,w,layer,t,a,i);w.nextMini=w.t+.075;
 }
 if(!w.map&&w.trip?.wait){
  const f=sin(PI*w.trip.wait/130);
  c.save();c.globalAlpha=f;c.fillStyle="#d2eaff";c.fillRect(0,0,W,H);
  c.fillStyle="#163e58";c.font="bold 22px serif";c.textAlign="center";c.fillText(layer?"云舟返航 · 铃谷原野":"乘风而上 · 云海六境",W/2,H/2);c.restore();
 }
}
