// Road actors use the original atlases and the same jointed dragon / fox as
// the campaign. One rendering path for the map, the field and close-up art.
import {drawBoss,drawFriend,glint} from "./actors.js";
const {PI,sin,cos,abs}=Math,TAU=PI*2;
const dragon={lord:1,face:1,wind:0,duration:1};
const rainbow=["#f77c89","#ffb153","#ffee89","#8beeaa","#88e7ff","#958af2","#ffc2fc"];
const scenery=["grove","frostVale","village","palace","bay","jadeThicket","vault","grove"];
const heights=[51,39,51,74,53,43,51,37];
export const approach217=41;

function tile(c,img,col,row,n,x,y,w,tilt=0,tall=1){
 if(!img?.width)return;
 const dx=img.width/col,dy=img.height/row;
 c.save();c.translate(x,y);c.rotate(tilt);
 c.drawImage(img,n%col*dx,Math.floor(n/col)*dy,dx,dy,-w/2,-w*tall,w,w*tall);
 c.restore();
}
function disc(c,x,y,rx,ry,col){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=col;c.fill();
}
function ripple(c,x,y,f,col){
 c.save();c.globalAlpha*=1-f;c.strokeStyle=col;c.lineWidth=1-.5*f;
 c.beginPath();c.ellipse(x,y,7+22*f,2+6*f,0,0,TAU);c.stroke();c.restore();
}
function diamond(c,x,y,r,fill,stroke){
 c.beginPath();c.moveTo(x,y-r);c.lineTo(x+.8*r,y);
 c.lineTo(x,y+r);c.lineTo(x-.8*r,y);c.closePath();c.fillStyle=fill;c.fill();
 if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}
}
function sparks(c,t,col,lite,wide=false){
 c.fillStyle=col;
 for(let j=0;j<(lite?3:wide?24:9);j++){
  const u=(j*.3751+t*(.28+j%4*.046))%1;
  const x=sin(j*8.1+t*.95)*(wide?88:27),y=-u*(30+j%5*5);
  const f=sin(u*PI);
  if(j%3)disc(c,x,y,f*.89,f*.88,col);
  else glint(c,x,y,f*3.7,j+t*.5,.35);
 }
}
function fire(c,t,lit){
 for(let j=0;j<4;j++){
  c.save();c.translate(0,1-j);c.rotate(j%2?.34:-.34);
  c.fillStyle="#683832";c.fillRect(-10,0,20,3);
  c.fillStyle="#c17a41";c.fillRect(-10,0,20,1.2);disc(c,10,1.35,1,1.55,"#ffd691");c.restore();
 }
 if(!lit)return;
 for(let j=0;j<5;j++){
  const x=3.4*(j-2),y=sin(t*9+j)*2-13+(abs(j-2)-2)*3;
  c.fillStyle=j===2?"#ff7936":"#fb602cbf";c.beginPath();
  c.moveTo(x,-2);c.quadraticCurveTo(x-8,-6,x+sin(t*5+j)*4,y);
  c.quadraticCurveTo(x+7,-6,x,-2);c.fill();
 }
 disc(c,0,-5,5,6+1.2*sin(t*6),"#ffd358");
 glint(c,0,-5,8,0,.9);
}
function shower(c,t,wet,lite){
 c.save();
 c.globalAlpha=.69+.1*sin(t);
 for(let i=0;i<7;i++){
  c.beginPath();c.lineWidth=1.8;c.strokeStyle=rainbow[i];
  c.arc(0,-6,37-i*1.6,PI+.22,TAU-.22);c.stroke();
 }
 if(wet){
  c.strokeStyle="#d4ffff";c.lineWidth=.8;c.beginPath();
  for(let j=0;j<(lite?5:18);j++){
   const u=(j*.351+t*1.8)%1,x=sin(j*24.11)*30-u*8;
   c.moveTo(x,u*48-51);c.lineTo(x-1,u*48-45);
  }
  c.stroke();ripple(c,0,1,t%1,"#aaf9ff");
 }
 c.restore();
}
function fox(c,a,x,y,w,t,running=false){
 const spring=Math.max(0,sin(t*(running?12:4)))**3;
 tile(c,a.pets2,3,2,0,x,y-spring*(running?6:4),w,-.09+sin(t*(running?12:3.5))*.07,1+.03*spring);
}
function paintEncounter(c,a,e,t,lite,close=false,phase=0){
 const b=sin(t*3.5),h=sin(t*2.15);
 const end=e.step+1>=e.steps;
 disc(c,0,0,e.kind==="rescue"?12:19,4,"#3826395c");
 switch(e.kind){
  case "fox":{
   if(end)tile(c,a.sites2,4,3,5,1,-6,44);
   fox(c,a,end?-13:2*h,-3,end?26:33,t);
   glint(c,13,-16+b*3,2.7+h,0,.63);
   break;
  }
  case "meteor":{
   const u=(t*.38)%1;
   if(!lite){
    c.save();c.globalAlpha=.83*sin(PI*u);c.strokeStyle="#b6e6ff";c.lineWidth=1.6;
    const x=54-56*u,y=-47+32*u;
    c.beginPath();c.moveTo(x+16,y-9);c.lineTo(x,y);c.stroke();
    glint(c,x,y,4,.2,.8);c.restore();
   }
   ripple(c,0,1,u,"#a8ceff");
   tile(c,a.sites2,4,3,10,0,2,end?35:24);
   glint(c,3,-17,4+2*b,t*.78,.86);
   break;
  }
  case "merchant":
   tile(c,a.sites2,4,3,7,6,1,49);
   tile(c,a.folk2,4,3,0,-16,4,25,-.027+h*.026,1+.017*b);
   glint(c,-7,-32,3+h*2,0,.45);
   break;
  case "dragon":{
   const swoop=close?Math.max(0,sin((phase-.26)*3.85))**2:0;
   dragon.wind=close?1-phase:.52+h*.32;
   dragon.face=1;
   ripple(c,0,0,(t*.77)%1,e.color);
   drawBoss(c,dragon,close?12-24*swoop:8*h,-9+b*3+swoop*9,49+swoop*16,t,.082*h-.08*swoop);
   break;
  }
  case "rainbow":
   shower(c,t,!end,lite);
   if(end)tile(c,a.sites2,4,3,8,0,0,26);
   else tile(c,a.sites2,4,3,11,0,0,24,.044*h);
   glint(c,end?0:-3,-10,4+1.6*b,t*.3,.53);break;
  case "camp":
   c.save();c.translate(-14,2);drawFriend(c,1,34,t);c.restore();
   c.save();c.translate(9,0);fire(c,t,!close||phase);c.restore();
   break;
  case "ruin":
   tile(c,a.sites2,4,3,6,0,3,47);
   for(let j=0;j<3;j++){
    const x=sin(j*TAU/3+t*1.4)*20,y=-11+cos(j*TAU/3+t*1.4)*4;
    diamond(c,x,y,3.8,"#1e4470","#94ebff");glint(c,x,y,1.7,0,.46);
   }
   break;
  case "rescue":{
   ripple(c,0,0,(t*.65)%1,"#81ffff");ripple(c,0,1,(t*.65+.42)%1,"#cafffa");
   tile(c,a.ranch21,3,2,3,2*h,2-2*abs(b),24,.05*b,1+.03*h);
   if(!close||!phase){
    c.strokeStyle="#b56445";c.lineWidth=1;c.beginPath();c.moveTo(-13,-1);
    c.quadraticCurveTo(-8,5,6+2*h,-3);c.stroke();
   }
   break;
  }
 }
 if(e.kind!=="camp"||!close||phase)sparks(c,t,e.color,lite,close);
}
// Sample the upcoming bends, not the straight line to the destination. The
// guide keeps just ahead of the player and steps off the path on arrival.
function followClue(w,c,e,t){
 const a=w.trip;
 if(!e.step||a?.target.odd!==e.index)return;
 let left=54+sin(t*2)*4,p=w.p;
 for(let i=a.step;i<a.path.length;i++){
  const n=a.path[i];
  if(n.layer!==p.layer)return;
  const dx=n.x-p.x,dy=n.y-p.y,d=Math.hypot(dx,dy);
  if(left>d){left-=d;p=n;continue;}
  const k=left/d,x=p.x+dx*k,y=p.y+dy*k;
  const fade=Math.min(1,Math.hypot(e.x-x,e.y-y)/32);
  c.save();c.translate(x,y-3);c.globalAlpha=fade;
  if(dx>0)c.scale(-1,1);
  if(e.kind==="fox"){
   disc(c,0,0,10,2,"#33214c70");
   fox(c,w.assets,0,-1,23,t,true);
  }else if(e.kind==="dragon"){
   c.translate(0,-12);
   dragon.wind=.5;drawBoss(c,dragon,0,sin(t*7)*2,31,t,-.17);
  }else{
   const col=e.kind==="rainbow"?rainbow[Math.floor(t*6)%7]:e.color;
   diamond(c,0,-5,6,col,"#fffbd7");glint(c,0,-5,6,t*.8,.8);
  }
  for(let j=0;j<(w.lite?2:8);j++){
   const u=(t*1.2+j*.137)%1;
   glint(c,u*25,-4-6*sin(u*PI+j),sin(u*PI)*2.3,u*PI,.4);
  }
  c.restore();return;
 }
}
// In walk mode offset actors to leave the road and Lumi's silhouette clear.
export function paintLots217(w,c,events,mini){
 const t=w.lite?0:w.t;
 for(const e of events){
  if(e.done||e.layer!==w.layer)continue;
  if(!mini&&!w.map)followClue(w,c,e,t);
  if(!mini&&(e.x<w.cx-80||e.y<w.cy-15||e.x>w.cx+w.W/w.zoom+64||e.y>w.cy+w.H/w.zoom+90))continue;
  c.save();c.translate(e.x,e.y);
  if(w.map||mini){
   const z=mini?240/1536:w.zoom,r=mini?4:11;
   c.scale(1/z,1/z);
   diamond(c,0,0,r,"#122c43",e.color);
   diamond(c,0,0,r*.65,e.color);
   if(!mini)glint(c,0,0,3+1.5*sin(t*2+e.index),0,.2);
  }else{
   ripple(c,0,0,(t*.58+e.index*.11)%1,e.color);
   c.translate(approach217,-5);
   paintEncounter(c,w.assets,e,t+e.index,w.lite);
   const y=-heights[e.index]+1.7*sin(t*3);
   diamond(c,0,y,6.5,"#1c293e","#f8e0a6");
   diamond(c,0,y,3.6,e.color);glint(c,0,y,2.6,0,.34);
  }
  c.restore();
 }
}
export function paintStory217(c,w,e,phase){
 const a=w.assets,bg=a[scenery[e.index]],u=w.lite?0:w.t;
 const x=sin(.4*u)*8;
 c.save();c.drawImage(bg,-20+x,-110,1000,530);
 c.fillStyle=e.kind==="camp"?"#10213a8d":"#10254249";c.fillRect(0,0,960,310);
 c.translate(480,e.kind==="dragon"?280:246);
 c.scale(4,4);paintEncounter(c,a,e,u,w.lite,true,phase);c.restore();
}
