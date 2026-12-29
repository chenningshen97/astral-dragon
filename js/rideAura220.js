// All effects read the simulation's existing ring and action clocks. No
// emitter allocation, colour strings, gradients or random draws per frame.
import {spiritGlow} from "./spiritArt217.js";
const {sin,cos,PI,max,min,atan2,abs}=Math,T=PI*2;
const ink=["#62fdd6","#91d6ff","#ffab32","#70e9ff"];
const deep=["#0a977f","#3267ae","#fa5331","#835ddb"];
function star(c,x,y,r){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.68,y);
 c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.68,y);
 c.quadraticCurveTo(x,y,x,y-r);c.fill();
}
function plume(c,x,y,z,a){
 c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);
 c.fillStyle="#fc5d35";c.beginPath();c.moveTo(1,0);
 c.bezierCurveTo(-2,-5,-13,-6,-22,3);c.quadraticCurveTo(-14,1,-9,4);
 c.quadraticCurveTo(-5,5,1,0);c.fill();
 c.fillStyle="#ffcd48";c.beginPath();c.ellipse(-7,0,6,2.4,0,0,T);c.fill();
 c.strokeStyle="#fff7bb";c.lineWidth=1;c.beginPath();c.moveTo(6,0);
 c.quadraticCurveTo(-6,-2,-15,1);c.stroke();c.restore();
}
function drop(c,x,y,r){
 c.fillStyle="#7ec6ff8c";c.strokeStyle="#d7fcff";c.lineWidth=.72;
 c.beginPath();c.arc(x,y,r,0,T);c.fill();c.stroke();
 c.fillStyle="#ffffff";c.beginPath();c.arc(x-.36*r,y-.37*r,.27*r,0,T);c.fill();
}
function dust(c,q,u,side){
 // Fragments stay on the ground until the gust lifts them.
 c.globalCompositeOperation="source-over";
 c.fillStyle="#eddabc";c.globalAlpha=.32*q*(1-u);
 for(let j=0;j<5;j++){
  const x=-(4+24*u)*(1+sin(j*13.4)*.5);
  const y=side*(7+j*3)-u*(16+j*6);
  c.beginPath();c.ellipse(x,y,4+6*u,3+4*u,.25*j,0,T);c.fill();
 }
 c.strokeStyle="#fff2cf";c.lineWidth=1.8;c.globalAlpha=.7*(1-u)*q;
 for(let j=0;j<4;j++){
  const x=-u*(25+6*j),y=-u*(1-u)*(12+j*11)-4;
  c.beginPath();c.moveTo(x,y);c.lineTo(x+4,y+2);c.stroke();
 }
}
function ripple(c,r,v,q,color){
 c.globalAlpha=q;c.strokeStyle=color;c.beginPath();c.ellipse(0,0,r,r*v,0,0,T);c.stroke();
}
export function wake220(c,m,x,y,z,wet,sky){
 const a=m.saddle,id=m.id,time=m.time,buf=m.trail,n=m.samples;
 const heading=atan2(a.lastY,a.lastX);
 const air=sky||id===0||id===2;
 c.save();c.scale(z,z);c.lineJoin=c.lineCap="round";
 // Each step references the previous logical sample, including when
 // the ring wraps. Short-lived tracks never bridge a warp or a stop.
 if(n>1){
  const life=air?.32:.395;
  for(let rank=1;rank<n;rank++){
   const i=(m.index-rank+m.heading.length)%m.heading.length;
   const j=(i+m.heading.length-1)%m.heading.length;
   const u=(time-buf[3*i+2])/life;
   if(u>1)break;
   const v=min(1,(time-buf[3*j+2])/life);
   if(v-u>.23)continue;
   const q=(1-u)**1.55;
   const ax=(buf[3*i]-x)/z,ay=(buf[3*i+1]-y)/z;
   const bx=(buf[3*j]-x)/z,by=(buf[3*j+1]-y)/z;
   if(id===1&&!air&&!wet){
    if(m.paw[i]){
     c.save();c.translate(ax,ay);c.rotate(m.heading[i]);
     dust(c,.42+.24*a.speed,u,m.paw[i]);c.restore();
    }
    continue;
   }
   const rise=wet?6:42+14*m.pace;
   const dy=rise+(wet?6:14)*u,ey=rise+(wet?6:14)*v;
   const s=i&1?1:-1;
   for(let side=-1;side<=1;side+=2){
    const phase=id===2?8:6;
    const d=side*((wet?13:9)+u*(wet?41:14))+sin(time*6-u*phase)*9;
    const f=side*((wet?13:9)+v*(wet?41:14))+sin(time*6-v*phase)*9;
    const x0=ax-sin(m.heading[i])*d,y0=ay-dy+cos(m.heading[i])*d*.51;
    const x1=bx-sin(m.heading[j])*f,y1=by-ey+cos(m.heading[j])*f*.51;
    c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);
    c.globalCompositeOperation="source-over";
    c.strokeStyle=wet?"#42aac7":deep[id];c.lineWidth=(id===2?13:7)*q+.26;
    c.globalAlpha=q*(id===2?.36:.26);c.stroke();
    c.globalCompositeOperation="lighter";c.strokeStyle=wet?"#b1fbff":ink[id];
    c.lineWidth=2.9*q+.33;c.globalAlpha=.75*q;c.stroke();
    if(s===side){
     c.globalAlpha=.88*q;c.fillStyle="#fff9c2";
     const sparkY=y0-u*(20+15*sin(i*7));
     if(wet&&i%3===0)drop(c,x0,sparkY,1.1+3*q);
     else if(!wet&&id===2&&!(i%4)){
      c.globalCompositeOperation="source-over";
      plume(c,x0,sparkY,.7*q,m.heading[i]+.68*sin(1.9*i+u*4));
     }else star(c,x0,sparkY,1+q*4);
    }
   }
  }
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
   c.globalAlpha=e*.74*sin(PI*f);c.lineWidth=1.6+1.65*(1-f);
   c.beginPath();c.ellipse(40-145*f,0,14+17*f,39+51*f,0,-PI*.57,PI*.57);c.stroke();
   c.lineWidth=.9;c.strokeStyle="#fff9db";
   c.beginPath();c.ellipse(32-145*f,0,14+17*f,36+51*f,0,1.75,4.12);c.stroke();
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
 c.strokeStyle=deep[id];c.fillStyle=ink[id];c.lineWidth=1;
 c.beginPath();c.moveTo(0,-r);
 c.bezierCurveTo(r*.64,-r*.35,r*.65,r*.34,0,r);
 c.bezierCurveTo(r*.4,r*.24,r*.4,-r*.27,0,-r);
 c.fill();c.stroke();
 c.strokeStyle="#fff8d9";c.lineWidth=w;c.beginPath();c.moveTo(0,-r);
 c.bezierCurveTo(r*.64,-r*.35,r*.65,r*.34,0,r);c.stroke();
 c.fillStyle="#fffdf1";star(c,r*.4,tip*r*.31,6);c.restore();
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
 const near=skill?73:62;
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
   c.lineWidth=2;c.fillStyle="#7cceec52";c.strokeStyle="#cdfbff";
   for(let j=-2;j<=2;j++){
    c.beginPath();
    for(let b=0;b<6;b++)c.lineTo(x+17-4*j*j+17*cos(b*T/6),j*29+17*sin(b*T/6));
    c.closePath();c.fill();c.stroke();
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
