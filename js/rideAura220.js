// All effects read the simulation's existing ring and action clocks. No
// emitter allocation, colour strings, gradients or random draws per frame.
import {spiritGlow} from "./spiritArt217.js";
const {sin,cos,PI,max,min,atan2,abs}=Math,T=PI*2;
const ink=["#62fdd6","#91d6ff","#ffab32","#70e9ff"];
const deep=["#0a977f","#3267ae","#fa5331","#835ddb"];
// Soft brushes shared by all four saddles. Keep them independent of
// screen resolution and prepare before the first rider enters the world.
let contact,cloud,ember;
const blades=[];
function arcBrush(id){
 const cv=document.createElement("canvas");cv.width=160;cv.height=400;
 const c=cv.getContext("2d");
 c.translate(16,200);
 const light=c.createRadialGradient(-238,0,238,-238,0,351);
 light.addColorStop(0,deep[id]+"00");light.addColorStop(.58,deep[id]+"4d");
 light.addColorStop(.79,ink[id]+"bb");light.addColorStop(.87,"#ffffea");
 light.addColorStop(.91,ink[id]+"98");light.addColorStop(1,ink[id]+"00");
 c.fillStyle=light;c.beginPath();c.moveTo(-10,-197);
 c.bezierCurveTo(151,-74,151,73,-10,197);
 c.quadraticCurveTo(61,-20,-10,-197);c.fill();
 c.strokeStyle="#fffee8";c.lineWidth=2;c.beginPath();
 c.moveTo(12,-172);c.bezierCurveTo(120,-73,124,60,42,138);c.stroke();
 c.strokeStyle=ink[id];c.lineWidth=1.3;c.beginPath();
 c.moveTo(56,-149);c.quadraticCurveTo(116,-75,112,10);
 c.moveTo(8,167);c.quadraticCurveTo(72,104,68,53);c.stroke();
 c.fillStyle="#fffff6";
 for(let j=0;j<13;j++){
  const y=j*24-144,x=Math.sqrt(329*329-y*y)-236-(j*17)%27;
  c.beginPath();c.ellipse(x,y,.7+j%2,2+j%4,y/320,0,T);c.fill();
 }
 return cv;
}
function emberBrush(){
 const cv=document.createElement("canvas");cv.width=144;cv.height=64;
 const c=cv.getContext("2d");
 const fade=c.createLinearGradient(4,0,130,0);
 fade.addColorStop(0,"#f8393700");fade.addColorStop(.35,"#ff3b22ab");
 fade.addColorStop(.74,"#ffa92e");fade.addColorStop(1,"#ffffd4");
 c.fillStyle=fade;c.beginPath();c.moveTo(132,31);
 c.quadraticCurveTo(96,-4,36,30);c.lineTo(69,22);c.quadraticCurveTo(35,38,2,52);
 c.quadraticCurveTo(52,40,78,39);c.lineTo(57,48);c.quadraticCurveTo(92,49,132,31);c.fill();
 c.strokeStyle="#fff5ab";c.lineWidth=2.2;c.beginPath();c.moveTo(13,50);
 c.quadraticCurveTo(99,20,135,32);c.stroke();
 c.strokeStyle="#ff9c63";c.lineWidth=1.3;c.beginPath();c.moveTo(22,30);
 c.quadraticCurveTo(93,-5,117,17);c.stroke();
 c.fillStyle="#fffadd";star(c,120,28,10);return cv;
}
function brush(color){
 const cv=document.createElement("canvas");cv.width=cv.height=128;
 const g=cv.getContext("2d"),fade=g.createRadialGradient(64,64,0,64,64,64);
 fade.addColorStop(0,color+"ff");fade.addColorStop(.43,color+"b1");
 fade.addColorStop(.74,color+"38");fade.addColorStop(1,color+"00");
 g.fillStyle=fade;g.fillRect(0,0,128,128);return cv;
}
export function bakeWake231(){
 if(contact||typeof document==="undefined")return;
 contact=brush("#201a3b");cloud=brush("#ffefd6");ember=emberBrush();
 for(const id of [0,1,3])blades[id]=arcBrush(id);
}
export function contact231(c,m,z,underwater,air,lite){
 if(!contact)return;
 const a=m.saddle,h=max(m.jump,a.dive),ground=!air&&!underwater;
 const landing=ground?a.impact:0;
 const width=(m.facing?58:88)*(1-.23*h+.08*landing);
 const depth=(ground?17:14)*(1+.16*h-.09*landing);
 c.save();c.scale(z,z);
 c.globalAlpha=(underwater?.12:air?.19:.31)*(1-.54*h);
 c.drawImage(contact,-width,-depth,width*2,depth*2);
 if(!lite&&ground&&h<1){
  // Dense contact just below the paws, feathered out on lift-off.
  const near=width*(m.id===1?.81:.72);
  c.globalAlpha=(.16+.08*landing)*(1-h);
  c.drawImage(contact,-near,-depth*.53,near*2,depth*.89);
 }
 c.restore();
}
function star(c,x,y,r){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.68,y);
 c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.68,y);
 c.quadraticCurveTo(x,y,x,y-r);c.fill();
}
function plume(c,x,y,z,a){
 c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);
 if(ember)c.drawImage(ember,-31,-8,36,16);
 c.restore();
}
function drop(c,x,y,r){
 c.fillStyle="#7ec6ff8c";c.strokeStyle="#d7fcff";c.lineWidth=.72;
 c.beginPath();c.arc(x,y,r,0,T);c.fill();c.stroke();
 c.fillStyle="#ffffff";c.beginPath();c.arc(x-.36*r,y-.37*r,.27*r,0,T);c.fill();
}
function dust(c,q,u,side){
 // Fragments stay on the ground until the gust lifts them.
 c.globalCompositeOperation="source-over";
 c.globalAlpha=.2*q*(1-u);
 for(let j=0;j<5;j++){
  const x=-(4+24*u)*(1+sin(j*13.4)*.5)+j*1.6;
  const y=side*(7+j*3)-u*(16+j*6);
  const r=8+9*u;
  if(cloud)c.drawImage(cloud,x-r,y-r*.64,2*r,r*1.28);
 }
 c.fillStyle="#d8f4ff";c.globalAlpha=.78*(1-u)*q;
 for(let j=0;j<4;j++){
  const x=-u*(25+6*j),y=-u*(1-u)*(12+j*11)-4;
  star(c,x,y,(2+1.7*(j%2))*(1-u));
 }
}
function ripple(c,r,v,q,color){
 c.globalAlpha=q;c.strokeStyle=color;c.beginPath();c.ellipse(0,0,r,r*v,0,0,T);c.stroke();
}
// Joined, tapered ribbons following the actual trail. Sample width and
// normal are reused by the two edge passes. End a strand on a sharp turn
// so its attachment point cannot streak across the rider.
const ribbon=new Float32Array(14*4);
function silk(c,n,width,color,alpha){
 if(n<8)return;
 c.globalAlpha=alpha;c.fillStyle=color;c.beginPath();
 for(let sign=1;sign>=-1;sign-=2){
  let i=sign===1?0:n-4,x=ribbon[i],y=ribbon[i+1];
  c.lineTo(x,y);
  for(i+=sign*4;i>=0&&i<n;i+=sign*4){
   const px=ribbon[i]+sign*ribbon[i+2]*width,py=ribbon[i+1]+sign*ribbon[i+3]*width;
   c.quadraticCurveTo(x,y,(x+px)*.5,(y+py)*.5);x=px;y=py;
  }
  c.lineTo(x,y);
 }
 c.closePath();c.fill();
}
function stream(c,m,x,y,z,wet,air,side){
 const id=m.id,buf=m.trail,count=m.heading.length,time=m.time;
 const life=air?.32:.395,back=wet?37:id===2?65:57;
 let n=0,angle=0,last=0;
 for(let rank=1;rank<=m.samples&&n<ribbon.length;rank++){
  const i=(m.index-rank+count)%count,u=max(0,(time-buf[3*i+2])/life);
  if(u>=1)break;
  const a=m.heading[i],dx=cos(a),dy=sin(a);
  if(n&&(cos(a-angle)<.8||u-last>.23))break;
  const ax=(buf[3*i]-x)/z,ay=(buf[3*i+1]-y)/z;
  if(id===1&&!air&&!wet){
   if(m.paw[i]){
    c.save();c.translate(ax,ay);c.rotate(a);
    dust(c,.42+.24*m.saddle.speed,u,m.paw[i]);c.restore();
   }
   continue;
  }
  angle=a;last=u;
  const q=1-u,wave=sin(time*(wet?3:5)-u*(id===2?6:5)+side*.8);
  const d=side*((wet?17:11)+u*(wet?39:21))+wave*(wet?4:12);
  const rise=wet?9+4*u+26*abs(dy):46+11*m.pace+20*u+32*abs(dy);
  const px=ax-dx*back-dy*d,py=ay-dy*back*.26-rise+dx*d*.62;
  const w=rank===m.samples?0:q*q*min(1,(rank-1)*.54);
  ribbon[n++]=px;ribbon[n++]=py;
  ribbon[n++]=-dy*w;ribbon[n++]=dx*w*.78;
  if((i&1?1:-1)===side){
   const sy=py-u*(20+15*sin(i*7));
   c.globalAlpha=.78*q;c.fillStyle="#fff9c2";
   if(wet&&i%3===0)drop(c,px,sy,1.1+3*q);
   else if(!wet&&id===2&&!(i%4))plume(c,px,sy,.66*q,a+.68*sin(1.9*i+u*4));
   else star(c,px,sy,.5+q*3.4);
  }
 }
 if(!n)return;
 ribbon[n-1]=ribbon[n-2]=0;
 const intensity=max(0,1-(time-m.last)/life);
 silk(c,n,id===2?7:5,wet?"#42aac7":deep[id],.33*intensity);
 c.globalCompositeOperation="lighter";
 silk(c,n,id===2?3.4:2.4,wet?"#91ebff":ink[id],.49*intensity);
 silk(c,n,.83,"#fff8d6",.77*intensity);
 c.globalCompositeOperation="source-over";
}
export function wake220(c,m,x,y,z,wet,sky){
 const a=m.saddle,id=m.id,time=m.time,n=m.samples;
 const heading=atan2(a.lastY,a.lastX);
 const air=sky||id===0||id===2;
 c.save();c.scale(z,z);c.lineJoin=c.lineCap="round";
 // Each step references the previous logical sample, including when
 // the ring wraps. Short-lived tracks never bridge a warp or a stop.
 if(n>1){
  stream(c,m,x,y,z,wet,air,-1);
  if(id!==1||wet||air)stream(c,m,x,y,z,wet,air,1);
 }
 const impact=max(a.impact,id===1?a.brake*.72:0);
 if(impact>.04){
  c.save();c.translate(0,-1);c.lineWidth=1.3+impact;
  const r=50+85*(1-impact)**2;
  ripple(c,r,.22,impact*.62,wet?"#f4ffff":ink[id]);
  for(let j=0;j<2;j++){
   c.save();if(j)c.scale(-1,1);
   c.translate(-r*.57,0);
   if(!wet&&id===1&&!sky)dust(c,1,1-impact,1);
   else{
    c.globalCompositeOperation="lighter";c.fillStyle=ink[id];
    for(let i=0;i<6;i++)star(c,-i*7,-(18+41*i/6)*sin((1-impact)*PI),6*impact);
   }
   c.restore();
  }
  c.restore();
 }
 if(id===3&&wet&&m.pace>.02){
  c.save();c.globalCompositeOperation="lighter";c.lineWidth=1.3;
  for(let j=0;j<2;j++){
   const f=(time*1.97+j*.5)%1;
   ripple(c,47+31*f,.225,.5*(1-f)*m.pace,"#76eafa");
   for(let i=0;i<5;i++){
    const side=j?1:-1,v=(f+i*.23)%1;
    const dx=side*(46+i*7+v*18);
    vec(c,dx,-6-(12+8*i)*sin(v*PI),3+cos(i*1.8),.58*m.pace*(1-v));
   }
  }
  c.restore();
 }
 if((a.speed>.6||a.dash>0||a.dive>0)&&(air||wet)){
  // Compressed air on either side of the shoulder. Phase is integrated
  // instead of derived from current speed, so releasing Shift never pops.
  c.save();c.translate(0,-(air?70:45));c.rotate(heading);
  c.globalCompositeOperation="lighter";c.strokeStyle=wet?"#a1edff":ink[id];
  for(let j=0;j<2;j++){
   const f=(a.flightBeat/PI+j*.5)%1;
   const e=max(a.dash,a.dive,(a.speed-.6)*.38);
   // A pair of fine wind shears over the shoulders instead of a hoop.
   c.globalAlpha=e*.62*sin(PI*f);c.lineWidth=1.25;
   const x=50-124*f,y=28+26*f;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-24,y+19,x-74,y+12+8*sin(f*PI));
   c.moveTo(x,-y);c.quadraticCurveTo(x-24,-y-19,x-74,-y-12-8*sin(f*PI));c.stroke();
  }
  c.restore();
 }
 c.restore();
}
function vec(c,x,y,r,q){
 c.globalAlpha=q;c.fillStyle="#cbfaff";c.beginPath();c.ellipse(x,y,r*.63,r,.38,0,T);c.fill();
}
function crescent(c,id,x,r,a,w,tip){
 c.save();c.translate(x,0);c.rotate(a);c.scale(1,.89);
 if(blades[id])c.drawImage(blades[id],-.08*r,-r,.8*r,2*r);
 c.fillStyle="#fffdf1";star(c,r*.4,tip*r*.31,w*3);c.restore();
}
export function strike220(c,m,lite){
 const a=m.saddle,id=m.id;
 if(!a.kind||a.kind==="dash")return;
 const q=a.charge,k=a.flash,f=1-Math.sqrt(k);
 if(q+k<.017)return;
 const skill=a.kind==="skill",dive=a.kind==="dive";
 const rad=skill?74:48;
 c.save();c.translate(0,dive?-12:id===0||id===2?-87:-56);
 c.rotate(atan2(a.aimY,a.aimX));
 const near=skill?93:76;
 c.globalAlpha=lite?.35:.9;
 if(q>0){
  c.globalAlpha=q*.75;
  spiritGlow(c,id,near,0,38+27*q);
  if(!lite){
   c.fillStyle=ink[id];c.strokeStyle="#fff8dd";c.lineWidth=1.7;
   for(let j=0;j<5;j++){
    const u=a.age*15+j*T/5,r=rad*(1-q)+9;
    c.beginPath();c.arc(near,0,r,u,u+.52);c.stroke();
    star(c,near+cos(u)*r,sin(u)*r,6);
   }
  }
 }else{
  const alpha=min(1,k*2)*(lite?.42:1);
  c.globalAlpha=alpha;
  const r=rad*(.71+.59*f),x=near+f*(skill?64:39);
  if(!lite)spiritGlow(c,id,x,0,42+r*.43);
  if(dive){
   c.rotate(-atan2(a.aimY,a.aimX));c.lineWidth=3;
   ripple(c,38+93*f,.31,alpha,ink[id]);
   ripple(c,32+78*f,.27,alpha*.7,"#fffbe4");
  }else if(id===0){
   crescent(c,id,x-8,r,.6-f*1.12,2.1,-1);
   if(skill)crescent(c,id,x-33,r*.81,-.54+.92*f,1.65,1);
  }else if(id===1){
   c.rotate(.36-.18*f);
   for(let j=0;j<3;j++)crescent(c,id,x-18+j*12,r*(.73+.12*j),-.15+j*.11,1.1,1);
  }else if(id===2){
   for(let j=-2;j<=2;j++){
    c.save();c.rotate(j*(skill?.31:.23));c.translate(x+27*f,0);
    plume(c,0,0,1.7+.4*cos(j),.06*j);c.restore();
   }
  }else{
   // Curling surf meets a translucent scale lattice.
   c.lineWidth=.85;c.fillStyle="#7cceec38";c.strokeStyle="#cdfbff9d";
   for(let j=-2;j<=2;j++){
    const tx=x+11-j*j*5,ty=j*r*.36,h=r*.18;
    c.beginPath();c.moveTo(tx,ty-h);c.quadraticCurveTo(tx+32,ty-h,tx+39,ty);
    c.quadraticCurveTo(tx+31,ty+h,tx,ty+h);c.quadraticCurveTo(tx+18,ty,tx,ty-h);
    c.fill();c.stroke();
    c.save();drop(c,tx+48+sin(j*2)*7,ty-8*f,2.2+1.5*cos(j*8));c.restore();
   }
   crescent(c,id,x-8,r,.02,1.9,1);
  }
  if(!lite){
   c.globalCompositeOperation="lighter";c.fillStyle="#fffbcc";
   for(let j=0;j<9;j++){
    const u=j*1.38+f,radius=(16+j*5)*(.55+f);
    star(c,x+cos(u)*radius,sin(u)*radius,2+4*k);
   }
  }
 }
 c.restore();
}
