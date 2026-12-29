// Reuse the six tempered edge textures baked for the main world. These
// passes use the cast origin rather than chasing the moving character.
import {drawEdge222} from "./meleeArt222.js";
import {spiritGlow} from "./spiritArt217.js";
const {sin,cos,atan2,hypot,min,max,PI}=Math,TAU=PI*2;
const silk=["#85deff","#ffa38b","#58f5ce","#ce9aff","#99cfff","#ffb354"];
const jewel=[3,2,0,3,1,2];
const coats=["#5af4d8","#fff7b1","#ff9955","#95cbff"];
const edge={kind:"edge222",id:0,power:1,angle:0};
const core="#fffbe6";
function slice(c,r,t,k,start,end){
 c.beginPath();c.arc(0,0,r,start,end);c.strokeStyle=k;c.lineWidth=t;c.stroke();
}
function ribbon(c,x,y,d,r,width,col){
 c.save();c.translate(x,y);c.rotate(d);
 c.beginPath();c.moveTo(-r,.1*r);
 c.quadraticCurveTo(0,-width*1.5,r,.1*r);c.quadraticCurveTo(-.14*r,.3*width,-r,.1*r);
 c.fillStyle=col;c.fill();c.lineWidth=1.6;c.strokeStyle=core;c.stroke();c.restore();
}
export function cut230(c,id,face,x,y,tx,ty,u,big,lite){
 if(!(u>=0&&u<1))return;
 const a=atan2(ty-y,tx-x),v=1-(1-u)**3,r=hypot(tx-x,ty-y),d=sin(PI*u);
 const col=silk[id],hue=jewel[id],volume=big?1.29:1;
 c.save();c.translate(tx,ty);c.globalAlpha*=min(1,(1-u)*2);
 // The point of a thrust, a star bolt and a quickdraw leave distinct
 // travelling edges between the wrist and target.
 if(r>116||id===2||id===3||id===4){
  c.save();c.rotate(a);
  const long=id===2||id===3||id===4;
  const start=long?min(567,r):min(320,r),b=-start*(1-v);
  c.strokeStyle=col;c.lineWidth=big?6:3;
  c.beginPath();c.moveTo(b,0);c.quadraticCurveTo(.5*b,id===3?-53*d:0,17,0);c.stroke();
  c.lineWidth=1.45;c.strokeStyle=core;c.stroke();
  if(!lite&&id===3){
   spiritGlow(c,hue,b,-27*d,55);
   for(let j=0;j<3;j++){
    const i=j*TAU/3+v*3;
    c.beginPath();c.ellipse(b+27*cos(i),-27*d+21*sin(i),4,8,i,0,TAU);c.fillStyle=core;c.fill();
   }
  }
  c.restore();
 }
 c.save();c.rotate(a);c.scale(volume,volume*face);
 if(id===0||id===1||id===5){
  const sweep=v*(id===5?1.74:2.28);
  c.rotate(sweep-1.69);
  ribbon(c,-8,32,.59,101,id===5?42:24,col);
  if(!lite){
   slice(c,91,1.3,core,-.4,1.72);
   for(let i=0;i<3;i++)slice(c,98+i*8,2.5-i*.75,col,-.62+i*.2,1.4-i*.3);
  }
 }
 if(!lite){c.save();c.globalAlpha*=.47;spiritGlow(c,hue,0,0,87*volume*(1-u*.5));c.restore();}
 c.restore();
 edge.id=id;edge.power=volume*.85;edge.angle=a;
 drawEdge222(c,edge,u,lite,null);
 c.restore();
}
// The player reads the four silhouettes as wind, claws, feathers and a
// hexagonal shell, even when all light passes are disabled.
export function pact230(c,id,x,y,u,lite){
 if(id<0||!(u>=0&&u<1))return;
 const col=coats[id],p=1-(1-u)**4,d=sin(PI*u),rad=85+p*104;
 c.save();c.translate(x,y);c.globalAlpha*=min(1,(1-u)*1.8,u*9)*(lite?.61:.88);
 if(!lite)spiritGlow(c,id,0,0,215*d);
 if(id===0){
  c.scale(1,.63);
  for(let j=0;j<3;j++){
   const a=TAU*j/3+u*4;
   slice(c,rad,7,col,a,a+1.42);slice(c,rad+4,2,core,a-.4,a+1.35);
   ribbon(c,rad*cos(a),rad*sin(a),a+1.24,47,15,col);
  }
 }else if(id===1){
  for(let j=-1;j<=1;j++){
   const r=max(1,1-(1-u)*.78);
   ribbon(c,j*32+66*(r-1),j*23-77*(1-r),-1.04,170*r,23,col);
   if(!lite)spiritGlow(c,id,54+j*32,j*23-97*r,44);
  }
 }else if(id===2){
  for(let j=-1;j<=1;j+=2){
   c.save();c.scale(j,1);
   for(let i=0;i<(lite?3:6);i++){
    const a=i*.173-1.1+.73*(1-p);
    ribbon(c,rad*.77*cos(a),rad*.86*sin(a)+i*4,a+.3,rad*(.63-.053*i),20-i*1.4,i%2?col:"#ffdf8a");
   }
   c.restore();
  }
 }else{
  c.rotate(.53+u*.43);c.lineJoin="round";
  for(let j=0;j<(lite?1:3);j++){
   c.beginPath();
   for(let i=0;i<=6;i++){const a=i*PI/3,l=rad*(.68+j*.084);c.lineTo(l*cos(a),l*sin(a));}
   c.strokeStyle=j===1?core:col;c.lineWidth=j===2?6:2;c.stroke();
  }
  if(!lite)for(let i=0;i<6;i++){
   c.rotate(PI/3);spiritGlow(c,id,rad*.85,0,45);
  }
 }
 c.restore();
}
export function number230(c,n,x,y,u,big){
 c.save();c.globalCompositeOperation="source-over";c.globalAlpha=min(1,(1-u)*3);
 c.translate(x,y-30*(1-(1-u)**3));const k=1+.21*sin(u*PI*1.4);
 c.scale(k,k);c.font=big?'italic 900 32px Georgia,serif':'italic 800 24px Georgia,serif';
 c.strokeStyle="#10214b";c.lineWidth=4;c.textAlign="center";c.lineJoin="round";
 c.strokeText(n,0,0);c.fillStyle=big?"#ffe29b":"#fffdf4";c.fillText(n,0,0);c.restore();
}
