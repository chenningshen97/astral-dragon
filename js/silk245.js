// Trail space is local to the fighter. Changing the wrist shifts the active
// strand, without mirroring the entire ribbon when passing through a target.
import {sat,ease,windowed,TAU,glow,stroke,glint,ray} from "./flowInk241.js";
import {tuning242} from "./tempo242.js";
const {sin,cos,PI,atan2,abs,sqrt}=Math;
const gold="#ffcf6c",cream="#fff3bc",rose="#ff4475",plum="#640e42",petal="#ff95b5";

// Sample an angled, tapered stroke between two points of a figure eight.
// All projected path coordinates live in a single render-only scratch array.
const edge=new Float32Array(25*4);
function sweep(c,hand,phase,reach,h,width,span,heat,lite,finish,t){
 const n=lite?10:22;
 let tx=0,ty=0;
 for(let i=0;i<=n;i++){
  const t=i/n,a=phase-span*(1-t),x=sin(a),z=cos(a);
  const dx=reach*z,dy=h*(z*z-x*x)-16*x;
  const w=width*sqrt(t)*(1-t)*3.2*(.81+.19*z);
  const inv=w/sqrt(dx*dx+dy*dy+.01);
  const u=x*reach,v=h*x*z+16*z,j=i*4;
  edge[j]=u-dy*inv;edge[j+1]=v+dx*inv;
  edge[j+2]=u+dy*inv;edge[j+3]=v-dx*inv;
  if(i===n){tx=dx;ty=dy;}
 }
 c.save();c.scale(hand,1);c.rotate(finish?-.33:-.14);
 c.lineCap="round";c.lineJoin="round";
 // A low, wind-swept crown of flame on the outside of the strand.
 // Both the roots and tangents come from the current wrist trajectory.
 if(heat>=1&&!lite){
  for(let j=28;j<=76;j+=16){
   const x=edge[j],y=edge[j+1],a=atan2(y-edge[j-3],x-edge[j-4]);
   const height=11+6*sin(j+8*t+hand);
   c.save();c.translate(x,y);c.rotate(a);c.scale(1,height/16);
   c.beginPath();c.moveTo(6,3);
   c.bezierCurveTo(1,-10,-12,-5,-19,-16);
   c.bezierCurveTo(-21,-8,-11,-7,-9,2);
   c.closePath();c.fillStyle=plum;c.fill();
   c.beginPath();c.moveTo(5,2);c.quadraticCurveTo(-4,-4,-14,-11);
   c.quadraticCurveTo(-8,-5,-7,3);c.fillStyle=rose;c.fill();
   c.restore();
  }
 }
 for(let layer=0;layer<(lite?1:2);layer++){
  const inset=layer?.39:1;
  c.beginPath();c.moveTo(edge[0],edge[1]);
  for(let j=4;j<=n*4;j+=4)c.lineTo(edge[j],edge[j+1]);
  for(let j=n*4-4;j>=0;j-=4)c.lineTo(
   edge[j]+(edge[j+2]-edge[j])*inset,edge[j+1]+(edge[j+3]-edge[j+1])*inset
  );
  c.closePath();
  c.fillStyle=layer?(heat>.69&&hand===1?gold:petal):hand===1?"#e72b64":"#ad1953";c.fill();
  if(!layer)stroke(c,plum,1.12);
 }
 c.beginPath();c.moveTo(edge[0],edge[1]);
 for(let j=4;j<=n*4;j+=4)c.lineTo(edge[j],edge[j+1]);
 stroke(c,hand===1?cream:petal,1.22+heat*.47);
 const x=edge[n*4],y=edge[n*4+1],a=atan2(ty,tx);
 if(!lite){
  // Broken gold thread runs just outside the cutting arc.
  const gap=hand*(4+3*heat);
  c.beginPath();c.moveTo(edge[12],edge[13]+gap);
  for(let j=16;j<=n*4-12;j+=4)c.lineTo(edge[j],edge[j+1]+gap*(1-j/(n*4)));
  stroke(c,hand===1?gold:rose,.95);
  glow(c,hand===1?8:1,x,y,23+heat*22,.58);
  ray(c,hand===1?8:1,x,y,a,27+heat*12,7);
  if(heat>=.2){
   c.save();c.translate(x,y);c.rotate(a);
   const count=heat>=1?5:3;
   for(let j=0;j<count;j++){
    const v=(t*2.95+j*.618+.5*hand+1)%1;
    const k=sin(PI*v),dx=-v*(26+6*j),dy=v*((j%2?1:-1)*(15+4*j)+12*v);
    ray(c,8,dx,dy,(j%2?-.51:.57),13*k,4.8*k);
    glint(c,dx,dy,3.6*k,cream,.54);
   }
   c.restore();
  }
 }
 c.translate(x,y);c.rotate(a-PI*.5);glint(c,0,0,6+4*heat,cream,.4);
 c.restore();
}

// Four lobes with separately hinged near and far wings. Distance, beat,
// and wing phase are all continuous even when the game changes frame rate.
function butterfly(c,x,y,phase,size,roll,bright){
 c.save();c.translate(x,y);c.rotate(roll);c.scale(size,size);
 glow(c,1,0,0,29,.84);
 for(let hand=-1;hand<=1;hand+=2){
  const fold=.26+.74*abs(cos(phase+hand*.17));
  c.save();c.scale(hand*fold,1);
  c.beginPath();c.moveTo(0,1);
  c.bezierCurveTo(0,-6,7,-10,13,-11);
  c.quadraticCurveTo(12,-1,6,0);
  c.bezierCurveTo(12,4,9,6,6,11);
  c.quadraticCurveTo(1,8,0,1);c.closePath();
  c.fillStyle=bright?rose:"#ba2457";c.fill();stroke(c,cream,1.1);
  c.beginPath();c.moveTo(.2,0);c.quadraticCurveTo(4,-7,10,-8);
  c.quadraticCurveTo(7,-2,.2,0);c.fillStyle=bright?gold:petal;c.fill();
  glint(c,4.6,4,2.6,cream);
  c.restore();
 }
 glint(c,0,0,6,cream,.22);c.restore();
}

export function silk245(c,f,x,y,lite){
 const d=f?.weave;
 if(f?.weapon!==1||!d||!(d.end>0||d.count>0||d.flash>0))return;
 lite=lite||tuning242.lite;
 const finish=d.end>0,n=(finish?d.last:d.count)||0;
 // A hundred-link cash-out already has its own foreground flower.
 // Keep the release readable when the cast also has a lingering echo.
 if(finish&&n>=100&&f.ascend)return;
 const t=f.clock||0,v=finish?1-sat(d.end/.6):1-sat((d.flash||0)/.19);
 const heat=sat(n/50),lift=sat(n/12);
 const pulse=finish?sin(PI*sqrt(v)):1-ease(v,.1,1);
 const swing=d.stroke245===-1?d.side===1?1:-1:d.stroke245===1?-1:1;
 const a=d.angle245||0,drive=finish?pulse:pulse*ease(v,0,.16);
 const lean=finish?0:sin(a)*.21*drive;
 const held=finish?0:1-ease(d.phase||0,.78,1);
 const fade=finish?windowed(v,0,.095,.38,1):(.39+.14*lift)*held+.39*pulse;
 if(fade<.001)return;
 c.save();c.translate(x,y-39);c.rotate(lean);
 c.globalAlpha*=sat(tuning242.fx*tuning242.blade)*(lite?.65:1)*fade;
 if(!finish&&d.stroke245===-1&&pulse>.01){
  // The small crossing cut always points from the fighter to the victim,
  // independent of the camera origin or hunt scale.
  c.save();c.rotate(a-lean);
  const turn=1-(1-v)**3;
  const dx=72+14*heat+15*turn,dy=(turn-.5)*92*swing;
  c.globalAlpha*=pulse;
  c.translate(dx,dy);c.rotate(swing*(.78+.76*turn));
  ray(c,1,0,0,0,47+41*turn,17+8*heat);
  glint(c,0,0,13+6*heat,cream,1.52);
  if(!lite)glow(c,1,0,0,39,.73);
  c.restore();
 }
 // Leave two hairline cuts on the last confirmed stroke. The leading
 // one follows the wrist, then its sibling catches up and crosses it.
 if(!finish&&n>=30&&pulse>.01&&!lite){
  c.save();c.rotate(a-lean);c.translate(71+14*ease(v),0);
  for(let i=0;i<2;i++){
   const fade=windowed(v,i*.13,.19+i*.13,.41+i*.13,1);
   if(!fade)continue;
   c.save();c.rotate(swing*(i?-.72:1.07));c.globalAlpha*=fade;
   const h=47+17*v;
   c.beginPath();c.moveTo(-h,3);c.quadraticCurveTo(11,-6,h,0);
   c.quadraticCurveTo(11,-1,-h,3);c.fillStyle=i?cream:rose;c.fill();
   stroke(c,i?gold:plum,.73);glint(c,h*(ease(v,i*.13,.51+i*.13)*2-1),-1,7,cream);
   c.restore();
  }
  c.restore();
 }
 const side=cos(a)<0?-1:1;
 // Narrow silk persists between inputs, while the leading edge crosses
 // on impact. An increasing combo does not increase the flash frequency.
 const r=finish?85+116*ease(v,0,.82):86+16*lift+19*heat;
 const p=finish?-.6+3.75*ease(v,0,.91):t*3.32;
 for(let j=-1;j<=1;j+=2){
  const attack=swing*side===j?drive:drive*.31;
  const span=finish?2.98:1.87+.39*lift+.52*attack;
  const phase=p+j*.28+(finish?0:attack*.27);
  const w=finish?3+9*pulse:2.2+1.3*lift+2*heat+3*attack;
  sweep(c,j,phase,r+attack*11,47+7*lift+attack*14,w,span,heat,lite,finish,t);
 }
 if(!lite){
  const num=finish?4+Math.floor(heat*2):n>=50?3:n>=30?2:n>=20?1:0;
  for(let i=0;i<num;i++){
   const hand=i%2?-1:1;
   const a=i*2.52+t*2.6;
   const radius=finish?r*(.8+.21*cos(i)):84+8*sin(a)+i*12;
   const high=finish?-(36+83*v)*sin(i+1)-34*v:-14+sin(a)*34-i*16;
   butterfly(c,hand*radius,high,12*t+i,finish?.74+.28*pulse:.57+.21*heat,
    hand*(.5+.41*sin(a+.87)),i===0||finish);
  }
  const total=finish?13:4+Math.floor(heat*5);
  for(let i=0;i<total;i++){
   const u=finish?v:(t*.88+i*.618)%1,sign=i%2?1:-1;
   const ang=finish?TAU*i/total:i*2.4;
   const px=finish?cos(ang)*r:sign*(53+u*64+14*sin(ang+u*6));
   const py=finish?sin(ang)*r*.52-44*u:31-96*u+11*cos(ang);
   const len=(finish?12:7)*sin(PI*u);
   if(len<.4)continue;
   c.save();c.translate(px,py);c.rotate(ang+u*6);
   c.beginPath();c.moveTo(-len,0);c.quadraticCurveTo(-.23*len,-.72*len,len,0);
   c.quadraticCurveTo(.32*len,.42*len,-len,0);
   c.fillStyle=i%3?petal:gold;c.fill();
   if(i%3===0)glint(c,len,0,len*.44,cream);
   c.restore();
  }
 }
 c.restore();
}
