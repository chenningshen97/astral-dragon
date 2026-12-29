import {winds} from "./flight221.js";
const {cos,sin,PI,max,min,hypot,abs}=Math,T=PI*2;
let aurora;
const tide=["#65fee4","#b8fffb","#6dcdfe","#baa1ff","#99deff"];
// The curtain is a single reusable light texture. Its drifts and parallax are
// driven by the same clock as altitude. No readback during flight.
export function bakeAurora(){
 if(aurora)return;
 aurora=document.createElement("canvas");aurora.width=1280;aurora.height=540;
 const c=aurora.getContext("2d");
 for(let layer=0;layer<3;layer++){
  const g=c.createLinearGradient(0,-224,0,35);
  g.addColorStop(0,"#b4a8fa00");g.addColorStop(.4,"#88aaff33");g.addColorStop(.83,"#89ffcda1");
  g.addColorStop(.87,layer===2?"#fffde4e5":"#dcffeba5");g.addColorStop(1,"#43e5fa00");
  for(let x=0;x<1280;x++){
   const z=x*.008+layer*.48,y=267+62*layer+48*sin(z)+25*sin(z*2.41+.4)+18*sin(z*3.08);
   c.setTransform(1,0,-.18,1+.14*sin(z*19),x,y);
   c.globalAlpha=(.31+.14*cos(z*26)+.13*cos(z*77))*(layer===0?.57:1);
   c.fillStyle=g;c.fillRect(0,-224,2,258);
  }
 }
}
export function highSky(c,w,x,y,width,height){
 const {d,t}=w;
 if(d.veil<.01)return;
 c.save();
 c.globalAlpha=d.veil*(w.lite?.45:.83);
 c.fillStyle="#0b1c54";c.fillRect(x,y,width,height);
 if(!w.lite){
  c.globalCompositeOperation="lighter";
  c.drawImage(aurora,x+width*(-.13+.07*cos(t*.17)),y+height*(-.22+.03*sin(t*.41)),width*1.24,height*1.1);
  for(let i=0;i<87;i++){
   const xx=x+width*((i*373%983)/984),yy=y+height*((i*547%739)/744);
   c.globalAlpha=d.veil*(.46+.37*sin(i+t*1.7));
   c.fillStyle=tide[i%5];c.fillRect(xx,yy,i%4?1.9:3,i%4?1.9:3);
  }
 }
 c.restore();
}
function ring(c,x,y,rx,ry,col,lw,a,b){
 c.beginPath();c.ellipse(x,y,rx,ry,0,a,b);c.lineWidth=lw;c.strokeStyle=col;c.stroke();
}
function gust(c,t,twist,lite){
 const n=lite?5:16;
 c.save();c.lineCap="round";
 for(let i=0;i<n;i++){
  const u=(i/n+t*(twist?.116:.27))%1;
  const r=twist?19+101*u**2:124-48*sin(u*PI),z=-u*240;
  const a=u*5+(twist?-2:3)*t+i*2.37,b=a+PI*(twist?1.48:1.1);
  c.globalAlpha=sin(u*PI)*.7;
  ring(c,0,z,r,.28*r,twist?"#6753ad":"#248fbf",twist?12:7,a,b);
  ring(c,0,z-3,r,.28*r,twist?"#ccbafa":"#b1fffa",twist?6:3.5,a,b);
  ring(c,0,z-5,r,.28*r,"#fffdf4",2,a+.22,b-.08);
  if(!lite){
   c.fillStyle="#ffffcf";c.beginPath();c.arc(r*cos(b),z+.28*r*sin(b),2.8,0,T);c.fill();
  }
 }
 if(!twist){
  c.strokeStyle="#fffde6";c.lineWidth=4;
  for(let j=0;j<3;j++){
   c.globalAlpha=.47+.5*sin(t*3-j);
   const y=-74-j*21;
   c.beginPath();c.moveTo(-19,y);c.lineTo(0,y-14);c.lineTo(19,y);c.stroke();
  }
 }
 c.restore();
}
function lightning(c,srcX,srcY,toX,toY,t,lite){
 c.beginPath();c.moveTo(srcX,srcY);
 for(let i=1;i<9;i++){
  const q=i*.111;
  c.lineTo(srcX+(toX-srcX)*q+sin(i*19+t*43)*13,srcY+(toY-srcY)*q+sin(i*11+t*5)*8);
 }
 c.lineTo(toX,toY);c.strokeStyle="#5d5ce985";c.lineWidth=lite?5:10;c.stroke();
 c.strokeStyle="#8acfff";c.lineWidth=3.2;c.stroke();
 c.strokeStyle="#fafcff";c.lineWidth=1.5;c.stroke();
}
export function drawWind(c,w,cloud,label){
 const {p,d,t,lite}=w;
 for(const o of winds){
  const x=o.x,y=o.y;
  if(x< -w.ox/w.scale-211||x>(w.view.width-w.ox)/w.scale+211||
      y< -w.oy/w.scale-40||y>(w.view.height-w.oy)/w.scale+300)continue;
  c.save();c.translate(x,y);
  if(o.key==="twist"||o.key==="rise")gust(c,t,o.key==="twist",lite);
  if(o.key==="storm"){
   c.globalAlpha=.33+d.storm*.26;c.fillStyle="#441955";
   c.beginPath();c.ellipse(0,-100,172,115,0,0,T);c.fill();
   c.globalAlpha=.89;c.drawImage(cloud,-183,-267,363,167);
   for(let i=0;i<(lite?1:3);i++){
    c.globalAlpha=.61+.37*sin(t*4+i*11);
    lightning(c,(i-1)*78,-167+sin(t)*5,(i-1)*96,-32+sin(i+t*4)*26,t+i,lite);
   }
   if(d.storm>0)ring(c,p.x-x,p.y-y,57*(1-d.storm/1.12)+2,29*(1-d.storm/1.12)+1,"#ffa276",4,0,T);
  }
  if(o.key==="rainbow"){
   for(let i=0;i<5;i++){
    c.globalAlpha=.52;ring(c,0,-33,127-i*12,121-i*11,tide[i],12,PI,T);
    c.globalAlpha=.88;ring(c,0,-33,132-i*12,126-i*11,"#e7fff8",1,PI,T);
   }
   c.drawImage(cloud,-170,-85,133,85);c.drawImage(cloud,57,-88,128,89);
  }
  c.restore();
  if(!w.clean&&hypot(x-p.x,y-p.y)<319)label(c,x,y-268,o.name);
 }
}
export function crown(c,m,x,y,lite){
 const a=m.saddle,id=m.id,t=m.time;
 if(lite)return;
 if(id===1){
  const f=max(m.jump,.5*a.speed,a.flash,a.impact);
  if(f<.28)return;
  c.save();c.globalAlpha=min(.86,f*.92);c.translate(x,y-21);
  c.scale(m.face,1);c.lineJoin="round";
  const height=21-40*m.jump;
  lightning(c,-52,height,-84-47*f,12+height,t,1);
  lightning(c,62,height,12,height-7,t+.6,1);
  c.restore();
 }
 if(id===3&&a.speed>.1){
  c.save();c.translate(x,y-22);c.scale(m.face,1);
  for(let i=0;i<8;i++){
   const b=(i/8+t*.84)%1;
   c.globalAlpha=.62*sin(b*PI)*a.speed;
   const r=4+7*sin(i*7.22)**2;
   ring(c,58-b*162,-b*91+22*sin(i+t*3),r,r,"#dbffff",1.7,0,T);
  }
  c.restore();
 }
}
export function sail(c,w){
 const {p,d,t,lite}=w;
 if(d.flash>0){
  c.save();c.globalAlpha=d.flash*1.8;lightning(c,p.x+45,p.y-510,p.x,p.y-58,t,lite);c.restore();
 }
 if(lite)return;
 c.save();
 const v=d.glide?1:max(d.drive,d.flame*1.47,d.spray);
 const a=w.mount.saddle;
 if(v>.05){
  c.translate(p.x,p.y-69);
  c.rotate(Math.atan2(a.lastY,a.lastX));c.lineCap="round";
  for(let i=0;i<14;i++){
   const u=(t*1.92+i*.41)%1,x=44-178*u,y=(47+26*sin(i*3.75))*(i%2?-1:1);
   c.globalAlpha=sin(u*PI)*.66*v;c.strokeStyle=d.flame>0?"#ffd47c":"#ecfffb";
   c.lineWidth=d.flame>0?3:1.8;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-52,y+5*sin(i+t*6),x-100*v,y+16*sin(i+t*5));c.stroke();
  }
 }
 c.restore();
}
export function barrier(c,w){
 const {f,t,p}=w;
 if(!f.shield)return;
 c.save();c.translate(p.x,p.y-83);
 const q=min(1,f.shield*2);
 c.globalAlpha=q*.75;
 c.beginPath();c.ellipse(0,0,114,122,0,0,T);c.fillStyle="#65d7ff37";c.fill();c.clip();
 if(!w.lite){
  c.strokeStyle="#bdffff";c.lineWidth=1.4;
  for(let r=-3;r<=3;r++){
   for(let i=-4;i<=4;i++){
    const x=i*39+(t*23%39)-19+(r%2)*19.5,y=r*34;
    c.globalAlpha=q*(.17+.11*sin(t*3+x*.017))*(.3+(x*x+y*y)/16000);
    c.beginPath();
    for(let j=0;j<6;j++){
     const a=PI*(j+.5)/3;c.lineTo(x+21*cos(a),y+21*sin(a));
    }
    c.closePath();c.stroke();
   }
  }
 }
 c.globalAlpha=q;
 ring(c,0,0,113,121,"#92e8fa",3.4,0,T);
 ring(c,0,0,109,117,"#fffdf8",2.5,t*2,t*2+1.27);
 ring(c,0,0,110,118,"#e8ffff",1.9,t*2+3.15,t*2+5.7);
 c.restore();
}
