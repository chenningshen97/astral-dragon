// World-space choreography for both playfields. Every stroke is reconstructed
// from the event's remaining time, never the refresh rate or a random draw.
import {TAU,white,gold,sat,ease,windowed,ink,baseInk,glow,line,stroke,oval,ring,gem,glint,ray,blade,phantom} from "./flowInk241.js";
import {spearArc} from "./spearStorm250.js";
const {sin,cos,PI,max,min,hypot,atan2,abs}=Math;
const spellInk=[4,5,3];

function stamp(c,img,x,y,a,w,h,opacity){
 if(!img||opacity<=.003)return;
 c.save();c.translate(x,y);c.rotate(a);c.globalAlpha*=sat(opacity);
 c.drawImage(img,-w/2,-h/2,w,h);
 c.restore();
}
// Taper both ends. A saturated inner plane and narrow foil reflection
// preserve a sharp edge on pale terrain where additive light disappears.
function cut(c,k,x,y,a,len,w,curve){
 c.save();c.translate(x,y);c.rotate(a);
 const r=len*.5;
 for(let i=0;i<3;i++){
  const b=w*(i===0?1:i===1?.69:.23);
  c.beginPath();c.moveTo(-r,0);
  c.quadraticCurveTo(.13*r,curve-b,r,0);
  c.quadraticCurveTo(.13*r,curve+b,-r,0);
  c.fillStyle=ink[k][i===2?3:i];c.fill();
 }
 c.restore();
}
function fragments(c,k,u,count,radius,seed,fall){
 const alpha=c.globalAlpha;
 for(let i=0;i<count;i++){
  const v=sat(u*1.32-.27*sin(i*13.69+seed)**2);
  if(v===0||v===1)continue;
  const a=seed*.621+i*2.3999,r=radius*(.49+.52*sin(i*4.57+seed)**2)*(2-v)*v;
  const x=cos(a)*r,y=sin(a)*r*.65-46*v+fall*v*v;
  c.globalAlpha=alpha*windowed(v,0,.08,.53,1);
  if(i%4===0)glint(c,x,y,9-4*v,i%3?white:gold);
  else line(c,x,y,x-16*cos(a)*(1-v),y-12*sin(a)*(1-v)-fall*v*.18,i%2?ink[k][2]:gold,2.3-v);
 }
 c.globalAlpha=alpha;
}
function burst(c,k,v,lite,seed,r,impact){
 if(!(v>0&&v<1))return;
 c.save();c.translate(0,-42);
 const s=r*(.38+.62*ease(v,0,.59)),light=windowed(v,0,.065,.16,.61);
 glow(c,k,0,0,s,.79*light,.72);
 if(!lite)stamp(c,impact[k],0,0,seed*.7+v*.29,s*1.63,s*1.63,.76*light);
 glint(c,0,0,light*min(36,r*.235),white,.63);
 fragments(c,k,v,lite?6:19,r,seed,72);
 c.restore();
}

// Twelve places in a halo above Lumi. The odd and even swords fan out
// symmetrically and follow independent quadratic paths into the marked foe.
function rack(c,n,t,lite){
 const a=c.globalAlpha;
 const depth=lift(n);
 c.globalAlpha*=.64+.19*depth;
 for(let i=0;i<n;i++){
  const s=i%2?1:-1,j=i>>1,h=.26+j*.37+.048*sin(1.7*t+.38*j);
  const x=s*sin(h)*70,y=-91-cos(h)*62+2*sin(t*3+j);
  const len=24+depth*5+2*cos(3.7*t-1.15*j);
  const tipX=x+s*len*sin(h),tipY=y-len*cos(h);
  line(c,x,y,tipX,tipY,ink[0][0],3.25);
  line(c,x,y,tipX,tipY,ink[0][2],1.66);
  blade(c,0,x,y,h*s-PI*.5,len,false,1.38,.46);
  if(!lite)glow(c,0,tipX,tipY,16,.53);
  glint(c,tipX,tipY,3.1+depth*2,gold);
 }
 c.globalAlpha=a;
}
function lift(n){return ease(n,3,12);}
function flight(c,e,u,sx,sy,lite){
 const j=e.n>>1,sign=e.n%2?1:-1,h=.26+j*.37;
 const x=sx+sign*sin(h)*79,y=sy-90-cos(h)*70;
 const cx=x*.57+sign*(76+14*j),cy=min(-138,y)-90+10*j;
 const v=ease(u,0,.78);
 const px=(1-v)*((1-v)*x+2*v*cx),py=(1-v)*((1-v)*y+2*v*cy)-42*v*v;
 const a=atan2((cy-y)*(1-v)+(-42-cy)*v,(cx-x)*(1-v)-cx*v);
 const len=(57+12*sin(PI*v))*(1-ease(u,.76,.94));
 if(len>1){
  const b=max(0,v-.58),ax=(1-b)*((1-b)*x+2*b*cx),ay=(1-b)*((1-b)*y+2*b*cy)-42*b*b;
  // Subdivide the very same curve, tapering the width at its tail.
  const dx=ax+(v-b)*((cx-x)*(1-b)-cx*b),dy=ay+(v-b)*((cy-y)*(1-b)-(42+cy)*b);
  c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(dx,dy,px+sin(a)*5,py-cos(a)*5);
  c.quadraticCurveTo(dx+sign*7,dy+7,ax,ay);c.fillStyle="#619affaa";c.fill();
  ray(c,0,px,py,a,len*1.63,20);
  blade(c,0,px-cos(a)*len,py-sin(a)*len,a,len,false,1.34,.55);
  glint(c,px,py,lite?5:9);
 }
 if(u>.66){
  const p=windowed(u,.66,.8,.85,1);
  glow(c,0,0,-42,65,.8*p);glint(c,0,-42,27*p,gold);
  if(!lite)line(c,0,-42,cos(a)*43*p,sin(a)*43*p-42,white,2*p);
 }
}
function starGate(c,e,u,sx,sy,lite,front,art,impact){
 const landing=(.295+.047*(max(4,min(12,e.n))-1))/e.max;
 if(front){burst(c,0,(u-landing+.016)*3.14,lite,e.seed,148,impact);return;}
 c.save();c.translate(sx,sy-97);
 const r=73+19*ease(u,0,.34),a=c.globalAlpha;
 c.globalAlpha*=windowed(u,0,.1,landing-.12,landing+.14);
 glow(c,0,0,0,164,.53);
 stamp(c,art[1],0,0,u*1.5,2.15*r,2.15*r,.91);
 ring(c,0,0,r,r,ink[0][2],2);
 for(let i=0;i<12;i++){
  const p=i*TAU/12-u;
  glint(c,cos(p)*r,sin(p)*r,5+3*cos(15*u+i),i%2?gold:white);
 }
 c.globalAlpha=a;c.restore();
 if(!lite&&u>landing-.14&&u<landing+.28){
  const v=ease(u,landing-.14,landing);
  c.globalAlpha*=1-ease(u,landing+.052,landing+.28);
  const height=288*(1-v);
  ray(c,0,0,-28-height,PI/2,281,59);
  blade(c,0,0,-222-height,PI/2,196,false,1.2,.87);
 }
}

// Suspended double-ring field, counterrotating jewels and a fine crescent.
function moonCourt(c,t,life,lite){
 c.globalAlpha*=ease(life,0,.5)*(.66+.056*sin(3*t));
 c.scale(1,.32);glow(c,1,0,0,137,.31);
 ring(c,0,0,113,113,"#8d164f",4);
 ring(c,0,0,113,113,"#ffbf78",1.6);
 if(!lite)ring(c,0,0,97,97,"#f35671",2);
 c.rotate(.56*t);
 for(let i=0;i<6;i++){
  c.rotate(TAU/6);gem(c,0,113,12,ink[1][1],1.13);gem(c,0,113,8,gold,1.2);
  if(lite)continue;
  c.beginPath();c.moveTo(0,108);c.quadraticCurveTo(37,67,88,51);
  c.quadraticCurveTo(37,83,0,108);c.fillStyle="#f4577c";c.fill();
 }
}
function lunar(c,e,u,lite,front,art,impact,finale){
 if(front){
  const count=finale?6:2;
  for(let i=0;i<count;i++){
   const v=(u-i*(finale?.093:.179)-.055)*3.05;
   if(v<0||v>1)continue;
   const s=i%2?1:-1;
   c.save();c.globalAlpha*=windowed(v,0,.18,.39,1);
   cut(c,i>3?8:1,0,-47,s*(.68-.24*ease(v)),248+71*v,18*(1-v)+4,s*(66-137*v));
   c.restore();
  }
  burst(c,finale?8:1,(u-(finale?.63:.33))*(finale?2.68:1.49),lite,e.seed,finale?191:131,impact);
  return;
 }
 const r=(finale?94:65)*(.48+.52*ease(u,.01,.25));
 c.translate(0,-92-49*ease(u,0,.64));
 glow(c,1,0,0,r*1.82,.61);
 const open=windowed(u,0,.23,.52,.97);
 for(let side=-1;side<=1;side+=2){
  c.save();c.scale(side,1);c.rotate(.42-.51*open);
  stamp(c,art[4],r*(.85+.23*open),-.1*r,0,r*1.75,r*1.98,.94*open);
  if(!lite)stamp(c,art[5],r,19,.2,r*1.55,r*1.53,.72*open);
  c.restore();
 }
 oval(c,0,0,r*.78,r*.78,"#401431");
 stamp(c,art[3],0,0,-u*1.53,2*r,2*r,.97);
 // Lunar crescent within the eclipse.
 c.save();c.rotate(u*.57-.37);c.beginPath();c.moveTo(-r*.37,-r*.49);
 c.bezierCurveTo(-r*.84,r*.4,r*.22,r*.93,r*.53,r*.29);
 c.bezierCurveTo(r*.03,r*.66,-r*.68,r*.33,-r*.37,-r*.49);c.fillStyle=gold;c.fill();
 c.restore();
 if(!lite)fragments(c,1,u,17,r*2,e.seed,142);
}

// Electric branches hold their noise for 1/24 s; random per-frame positions
// are particularly harsh on high refresh displays.
function fork(c,k,x,y,tx,ty,seed,width,lite){
 const dx=tx-x,dy=ty-y,h=hypot(dx,dy)||1;
 const count=lite?5:10;
 c.beginPath();c.moveTo(x,y);
 for(let i=1;i<count;i++){
  const s=i/count,jitter=sin(PI*s)*(sin(seed*3.1+i*29.8)+cos(i*12.8-seed))*min(.064,20/h);
  c.lineTo(x+dx*s-dy*jitter,y+dy*s+dx*jitter);
 }
 c.lineTo(tx,ty);
 stroke(c,ink[k][1],width*3);stroke(c,ink[k][2],width*1.92);stroke(c,white,width);
}
// The crest follows the head. Scales farther up the wake pass through the
// same curve a fraction of a second later, giving the neck a travelling wave.
function dragon(c,e,u,sx,sy,lite,front,art,impact){
 const dive=ease(u,0,.186),swim=ease(u,.186,.64);
 const seed=e.seed;
 const side=sx>0?-1:1;
 if(front){
  burst(c,2,(u-.145)*1.46,lite,e.seed,145,impact);
  return;
 }
 if(u<.49){
  c.save();c.globalAlpha*=windowed(u,0,.065,.23,.49);
  // Flash along the two horns in the rear pass. Keep both the spear
  // and Lumi's silhouette readable even if the dragon lands on her.
  const tip=-332+266*dive+18*swim;
  const reach=61+35*swim;
  spearArc(c,side*53,tip-231,-side*reach,tip+23,seed,u,1.76,lite,55*side);
  if(!lite)spearArc(c,side*22,tip-173,side*(reach+12),tip+28,seed+3,u,1.21,false,-48*side,true);
  c.restore();
 }
 const dx=-sx,dy=-sy,h=hypot(dx,dy)||1;
 if(u>.123){
  // Project the actual piercing corridor on the ground from the cast point.
  const p=ease(u,.123,.32),travel=max(316,h+153);
  const x=sx+dx/h*p*travel,y=sy+dy/h*p*travel;
  c.save();c.globalAlpha*=windowed(u,.123,.183,.31,.59);
  ray(c,2,x,y,atan2(dy,dx),travel*p,56);
  spearArc(c,sx,sy-12,x,y-12,seed+17,u,1.66,lite,8);
  if(!lite)spearArc(c,sx,sy-12,x,y-12,seed+55,u,.94,false,-15,true);
  c.restore();
 }
 const tipX=side*(48*(dive-1)+26*swim),tipY=-332+266*dive+18*swim;
 const sections=lite?10:24;
 c.save();c.globalAlpha*=1-ease(u,.29,.72);
 for(let i=sections;i>0;i--){
  const t=i/sections,b=(i-1)/sections;
  const a=8.2*t-7*u,j=8.2*b-7*u;
  const x=tipX+side*t*(125*sin(a)-66),tx=tipX+side*b*(125*sin(j)-66);
  const y=tipY-384*t,ty=tipY-384*b;
  const w=29*(1-t*t)+1;
  line(c,x,y,tx,ty,ink[2][0],w*1.52);
  line(c,x,y,tx,ty,ink[2][1],w*1.31);
  line(c,x,y,tx,ty,"#68f7e6",w*.56);
  if(!lite){
   line(c,x,y-5,tx,ty-6,white,1.42);
   const s=i%2?1:-1;
   cut(c,8,x+s*.48*w,y-.43*w,-s*.94,w*1.33,w*.22,w*s*.14);
   if(i%3===0)glow(c,2,x,y,w*2.5,.37);
  }
 }
 glow(c,2,tipX,tipY,92,.82);
 stamp(c,art[0],tipX-side*17,tipY-57,PI/2-side*.26,288,131,1);
 c.restore();
}

// A single crystal has separate lit, shadow, refracted and rim faces. Reuse
// the same geometry as obsidian spikes, with a different silhouette and ore.
function spire(c,x,y,a,w,h,fire,lite=true){
 if(h<=.2||w<=.2)return;
 c.save();c.translate(x,y);c.rotate(a);
 c.beginPath();c.moveTo(-w,0);c.lineTo(-.79*w,-.72*h);c.lineTo(.17*w,-h);
 c.lineTo(w,-.68*h);c.lineTo(.61*w,0);c.closePath();
 c.fillStyle=fire?"#391c3c":"#4d71cd";c.fill();
 stroke(c,fire?"#682031":"#295993",1.54);
 c.beginPath();c.moveTo(.17*w,-h);c.lineTo(w,-.68*h);c.lineTo(.61*w,0);c.lineTo(-.12*w,-.32*h);
 c.fillStyle=fire?"#8b2e25":"#9ceafe";c.fill();
 c.beginPath();c.moveTo(.17*w,-h);c.lineTo(-.79*w,-.72*h);c.lineTo(-.12*w,-.32*h);
 c.fillStyle=fire?"#e36834":"#e2ffff";c.fill();
 c.beginPath();c.moveTo(-.79*w,-.72*h);c.lineTo(-.12*w,-.32*h);c.lineTo(-w,0);
 c.fillStyle=fire?"#521a28":"#77b7ff";c.fill();
 line(c,.17*w,-h,-.12*w,-.32*h,fire?"#ffae47":white,1.52);
 line(c,-.12*w,-.32*h,-w,0,fire?"#f65127":"#b4f9ff",1.04);
 if(!lite&&h>39){
  // Hairline facets across the main plane and a lit seam down the edge.
  c.beginPath();c.moveTo(.17*w,-h);c.lineTo(.35*w,-.65*h);
  c.lineTo(.69*w,-.69*h);c.lineTo(.53*w,-.16*h);
  c.lineTo(.11*w,-.32*h);c.closePath();
  c.fillStyle=fire?"#37142c":"#3691c9";c.fill();
  c.beginPath();c.moveTo(-.54*w,-.64*h);c.lineTo(.17*w,-h);
  c.lineTo(-.17*w,-.48*h);c.closePath();
  c.fillStyle=fire?"#8f2120":"#93dfff";c.fill();
  c.beginPath();c.moveTo(-.64*w,-.47*h);c.lineTo(-.12*w,-.32*h);
  c.lineTo(.18*w,-.56*h);c.lineTo(.61*w,-.63*h);c.lineTo(.86*w,-.72*h);
  stroke(c,fire?"#ff4c1e":"#9edaff",3.16);
  stroke(c,fire?"#ffde79":white,1.21);
  c.beginPath();c.moveTo(-w,0);c.lineTo(-.12*w,-.32*h);c.lineTo(-.03*w,-.14*h);
  c.lineTo(.61*w,0);c.closePath();c.fillStyle=fire?"#ff7822":"#c5fbff";c.fill();
  glow(c,fire?7:4,-.05*w,-.32*h,h*.48,.73,.64);
  glint(c,.17*w,-h,7,fire?gold:white);
 }
 c.restore();
}
function calamity(c,e,u,lite,front,art,impact,variant=e.n){
 const k=spellInk[variant]??4;
 // Four ice fronts, six prison discharges or three meteors. Their contacts
 // are phase-locked to the same 180ms onset and 190ms spacing as damage.
 const count=variant===0?4:variant===1?6:3;
 if(!front){
  c.save();c.scale(1,.34);
  const r=(variant===0?237:180)*(.43+.57*ease(u,0,.26));
  c.globalAlpha*=windowed(u,0,.08,.55,.92);
  glow(c,k,0,0,r*1.2,.58);
  ring(c,0,0,r,r,ink[k][0],4.25);
  ring(c,0,0,r,r,ink[k][2],2.1);
  for(let j=0;j<8;j++){
   const a=j*TAU/8-u*2;
   gem(c,r*cos(a),r*sin(a),10,j%2?white:gold,1.05);
  }
  c.restore();
 }
 for(let j=0;j<count;j++){
  const t=u*1.55-.18-.19*j,side=j%2?1:-1;
  if(variant===0){
   if(front||t<-.054||t>.73)continue;
   const d=48+49*j,h=.42+.58*windowed(t,-.04,.058,.24,.58);
   c.save();c.globalAlpha*=windowed(t,-.052,.026,.34,.73);
   for(let s=-1;s<=1;s+=2){
    const x=d*s;
    const y=14*sin(j*5.2);
    spire(c,x,y,s*(.22+.12*j),21*h,(142-j*12)*h,false,lite);
    if(!lite){
     spire(c,x-s*16,y+6,s*(.09+.06*j),12*h,(81-j*6)*h,false);
     glint(c,x+s*(6+16*j),y-125*h-18*t,8,ink[4][3]);
    }
    glint(c,x+24*s,y-64*h,10*h);
    glow(c,4,x,y,78,.7,.43);
   }
   c.restore();
  }else if(variant===1){
   if(front||t<-.11||t>.32)continue;
   const a=j*TAU/6-.6,x=cos(a)*153,y=-253+sin(a)*43;
   const seed=((t+1)*24|0)+e.seed;
   c.save();c.globalAlpha*=windowed(t,-.11,0,.095,.32);
   glow(c,5,x,y,84,.79);
   gem(c,x,y,19,"#6e42dc");gem(c,x,y,12,white);
   fork(c,5,x,y,0,-22,seed,3.36,lite);
   if(!lite)fork(c,5,x*.52,y*.55,x*.83,22,seed+8,1.58,lite);
   c.restore();
  }else{
   if(front||t<-.18||t>.24)continue;
   const v=ease(t,-.18,.003),x=side*(117*(1-v)+(j===2?0:47)),y=-318*(1-v)-24;
   const r=j===2?73:49;
   c.save();c.globalAlpha*=windowed(t,-.18,-.14,.05,.24);
   const a=PI*.5+side*.33;
   ray(c,3,x,y,a,278,112);
   ray(c,8,x,y,a,244,57);
   glow(c,7,x,y,r*1.45,.8);
   stamp(c,art[3],x,y,side*t*4,2.2*r,2.2*r,.96);
   // Molten basalt rotates under the corona, with a small chip in its wake.
   c.save();c.translate(x,y);c.rotate(side*t*5.1);
   spire(c,-r*.31,r*.48,.52,r*.42,r*1.1,true,lite);
   if(!lite){
    spire(c,-r*.44,-r*.32,-.49,r*.16,r*.35,true);
    glow(c,7,0,0,r,.74);
    fragments(c,7,(t+.18)*2.36,10,87,e.seed+j,-126);
   }
   c.restore();
   c.restore();
  }
 }
 if(front){
  const age=u*1.55-.18;
  if(age>0&&age<count*.19){
   const beat=1-(age%.19)/.19;
   glint(c,0,-41,13+21*beat,ink[k][3]);
   glow(c,k,0,-41,98,.49*beat);
  }
  burst(c,k,(age-.19*(count-1))/.44,lite,e.seed,variant===0?184:155,impact);
 }
}

// Frozen dial. The seconds hand stalls at the first counter, slips out of
// phase, then the twelve hours fly away as cherry petals when time resumes.
function stillMoon(c,e,u,dir,lite,front,art,impact,trail){
 if(front){
  for(let i=0;i<3;i++){
   const v=(u-.071-.11*i)*3.16;if(v<=0||v>=1)continue;
   const a=dir*(i===2?.028:i===1?-.43:.38);
   c.save();c.globalAlpha*=windowed(v,0,.09,.45,1);
   const len=i===2?418:280;
   stamp(c,trail[6],0,-52,a,len,46,.74);
   cut(c,6,0,-52,a,len*(.69+.31*ease(v,0,.25)),(i===2?18:10)*(1-v)+1,9*(1-v));
   const x=(ease(v,0,.33)-.5)*len*dir;
   glint(c,x*cos(a),-52+x*sin(a),19*(1-v),white,.37);
   c.restore();
  }
  burst(c,6,(u-.29)*1.4,lite,e.seed,144,impact);
  return;
 }
 const r=90+25*ease(u,.34,.79),time=ease(u,0,.094)+ease(u,.48,.91)*2.4;
 c.translate(0,-72);
 const spread=ease(u,.46,.98);
 c.save();c.globalAlpha*=windowed(u,0,.052,.375,.54);
 oval(c,0,0,r,r,"#22133b90");
 stamp(c,art[2],0,0,.2,1.89*r,1.89*r,.58);
 ring(c,0,0,r,r,gold,1.8);
 line(c,0,0,r*.84*cos(time-2),r*.84*sin(time-2),gold,2.2);
 line(c,0,0,r*.49*cos(time+1),r*.49*sin(time+1),ink[6][0],2.45);
 c.restore();
 for(let i=0;i<(lite?6:12);i++){
  const a=i*TAU/(lite?6:12)+time*.21;
  const x=cos(a)*(r+82*spread),y=sin(a)*(r+24*spread)+82*spread;
  c.save();c.translate(x,y);c.rotate(a+PI*.5+spread*(6+3*cos(i)));
  gem(c,0,0,11,ink[6][1],.33);gem(c,0,0,9,i%3?ink[6][2]:gold,.27);
  if(!lite){
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-10,-5,-8,-16,0,-11);
   c.bezierCurveTo(9,-15,7,-3,0,0);c.fillStyle="#ffe3f8";c.fill();
  }
  c.restore();
 }
 if(!lite){
  const transit=ease(u,.076,.415);
  phantom(c,u<.12?13:u<.295?9:3,dir*(260*transit-131),63,dir,122,.076*dir,
   .39*windowed(u,0,.07,.324,.53));
 }
}
function fault(c,e,u,dir,lite,front,impact,wide){
 const r=wide?225:177,open=ease(u,.03,.27);
 if(front){
  burst(c,7,(u-.063)*1.66,lite,e.seed,r*.68,impact);
  if(u>.23)burst(c,8,(u-.236)*1.31,lite,e.seed+4,r,impact);
  return;
 }
 const n=lite?5:9;
 c.save();c.scale(1,.38);
 glow(c,7,0,0,r*open,.6);
 for(let i=0;i<n;i++){
  const a=i*TAU/n+e.seed*.12;
  const len=r*(.58+.48*abs(cos(i*1.36)))*open;
  c.save();c.rotate(a);
  c.beginPath();c.moveTo(0,0);c.lineTo(len*.34,14);c.lineTo(len*.46,1);
  c.lineTo(len*.61,9);c.lineTo(len*.86,-5);c.lineTo(len,0);
  stroke(c,"#30172f",12);stroke(c,ink[7][1],7);stroke(c,ink[7][3],2.5);
  c.restore();
 }
 c.restore();
 for(let j=0;j<3;j++){
  const v=u-.048*j;
  if(v<0)continue;
  const d=(59+44*j)*ease(v,0,.12);
  const h=windowed(v,0,.109,.18,.71)*(wide?133:96)*(1-.15*j);
  for(let s=-1;s<=1;s+=2){
   spire(c,d*s,6*sin(j*4),s*(.37+.18*j),h*.243,h,true,lite);
   if(!lite)glow(c,7,d*s,-1,h*.86,.69,.35);
  }
 }
 if(!lite){
  // Detached scoria follows ballistic arcs and comes back to the ground.
  for(let i=0;i<10;i++){
   const v=sat((u-.115*abs(cos(i*4.7)))*1.28),side=i%2?1:-1;
   if(!v||v===1)continue;
   const p=v*(1-v),dx=dir*side*(48+(77+65*abs(cos(i+e.seed)))*v);
   const dy=-p*(346+322*abs(sin(2.8*i+e.seed)));
   spire(c,dx,dy,side*(v*7+i),7,9+34*p,true);
  }
 }
}

// A perfect evade leaves a tint of the active weapon. No full-screen veil:
// incoming telegraphs remain visible through the brief counter window.
function parry(c,w,u,front,lite){
 const k=baseInk[w],a=ease(u,0,.82);
 if(!front){
  if(!lite)phantom(c,13,25*a,-2,1,112,-.11,.37*(1-u));
  for(let i=-1;i<=1;i+=2){
   cut(c,k,i*(36+21*a),-52,i*.13+PI/2,103*(1-u)+33,6*(1-u),i*54);
  }
  return;
 }
 const p=windowed(u,0,.08,.22,.92);
 glint(c,41,-79,17*p,white);
 glow(c,k,41,-79,47,.74*p);
 if(!lite)fragments(c,k,u,8,77,1,11);
}

// Six distinct conclusions, with separate motion paths for a grounded
// execution and a plunging Sky Slash. The screen edge is never the origin.
function finish(c,e,u,dir,sky,lite,front,art,impact,trail){
 const w=e.w,k=baseInk[w],hit=sky?.137:.093;
 const release=ease(u,0,hit),follow=ease(u,hit,.68);
 if(front){
  // The event is emitted on damage. The wound opens on that frame;
  // spectral blades arrive over the next few frames as an aftershock.
  const age=.065+u*1.43;
  burst(c,k,age,lite,e.seed,sky?172:134,impact);
  if(age<.62){
   const power=1-ease(age,.29,.62);
   c.save();c.globalAlpha*=power;
   const a=sky?(PI*.5-dir*(w===4?.54:.12)):dir*(w===4?.04:w===5?.57:-.22);
   if(w===1){
    for(let s=-1;s<=1;s+=2){
     cut(c,s===1?1:8,0,-49,s*(sky?.98:.52),265,12,s*(37+110*follow));
    }
   }else if(w===3){
    for(let j=0;j<3;j++){
     const h=TAU*j/3+u*2.3;
     glint(c,cos(h)*98,sin(h)*98-58,19+3*j,ink[spellInk[j]][2]);
    }
   }else{
    cut(c,k,0,-44,a,w===4?415:w===5?301:234,w===5?29:w===4?9:15,w===5?-81:4);
    if(!lite)stamp(c,trail[k],0,-44,a,309,55,.57);
   }
   c.restore();
  }
  return;
 }
 const envelope=c.globalAlpha;
 c.globalAlpha*=1-ease(u,hit+.11,.79);
 switch(w){
  case 0:{
   // A rain of etched blades or two horizontal rows of royal guards.
   for(let i=0;i<(lite?3:7);i++){
    const j=i%2?(i+1)*.5:-i*.5;
    const order=abs(j),delay=order*.041;
    const p=ease(u,delay,hit+delay);
    const fade=1-ease(u,hit+delay+.025,hit+delay+.29);
    if(!fade)continue;
    const angle=sky?PI/2+j*.127:(dir>0?0:PI)-dir*j*.171;
    const l=i===0?153:85-order*7;
    const x=sky?j*32-(1-p)*242*cos(angle):dir*(-177+211*p+63*follow-11*order*order);
    const y=sky?-(1-p)*226-8+12*follow-11*order*order:-48+j*(31-4*p);
    c.save();c.globalAlpha*=fade*(i?.84:1);
    ray(c,0,x,y,angle,l*1.71,30);
    blade(c,0,x-l*cos(angle),y-l*sin(angle),angle,l,false,1.21,.72);
    glint(c,x,y,13*(1-follow),i?white:gold);
    c.restore();
   }
   break;
  }
  case 1:{
   // The two halves of a butterfly close, cross, then fan out again.
   for(let s=-1;s<=1;s+=2){
    c.save();c.scale(s,1);
    const spread=1-release+.82*follow;
    c.translate(13+67*spread,-68-(sky?124*(1-release):13*follow));
    c.rotate(-.76*spread+.32);
    stamp(c,art[4],31,-13,0,178,181,1);
    stamp(c,art[5],9,36,.14,137,159,.91);
    const a=sky?2.31:2.92-.82*follow;
    blade(c,1,60,-44,a,109,false,1.04,.72);
    c.restore();
   }
   break;
  }
  case 2:{
   // Spear and dragon align along the last line of contact.
   const a=sky?PI/2-dir*.16:dir>0?-.093:PI+.093;
   const dx=cos(a),dy=sin(a),dist=(sky?289:174)*(release-1)+71*follow;
   const x=dist*dx,y=dist*dy-51;
   const seed=e.seed;
   spearArc(c,x-234*dx,y-234*dy,x+111*dx,y+111*dy,seed,u,2.24,lite,-18);
   glow(c,2,x,y,128,.61);
   stamp(c,art[0],x,y,a,327,148,1);
   if(!lite){
    for(let i=-1;i<=1;i+=2){
     spearArc(c,x+61*dx,y+61*dy,x+156*dx+i*63*dy,y+156*dy-i*63*dx,seed+i,u,1.35,false,i*12,i===1);
    }
   }
   break;
  }
  case 3:{
   const r=128*(1-release)+123*ease(u,hit,.48);
   for(let i=0;i<3;i++){
    const a=(sky?-PI*.5:0)+i*TAU/3+u*2.51;
    const x=r*cos(a),y=-61+r*sin(a)-(sky?151*(1-release):0);
    const hue=spellInk[i];
    glow(c,hue,x,y,98,.8);
    if(i===0)spire(c,x-sin(u*4.3)*32,y+cos(u*4.3)*32,u*4.3,20,72,false,lite);
    else if(i===1)fork(c,5,x,y,0,-42,e.seed+(u*23|0),2.6,lite);
    else stamp(c,art[3],x,y,u*7.1,77,77,.95);
    ring(c,x,y,38,38,ink[hue][2],2);
    glint(c,x,y,23,white);
   }
   break;
  }
  case 4:{
   const a=sky?PI*.5-dir*.54:dir*.04;
   stamp(c,art[2],0,-104,u*.13,167,167,.84);
   const offset=dir*(release*178-96);
   phantom(c,u<hit*.5?13:sky?10:3,sky?offset*.57:offset,-(sky?128:18)*(1-release),dir,134,-.12*dir,.52);
   for(let j=-1;j<=1;j+=2){
    cut(c,6,0,-55,a+j*(.17+.09*release),245+113*release,8-5*release,j*63);
   }
   if(!lite)fragments(c,6,u,25,181,e.seed,171);
   break;
  }
  case 5:{
   const a=sky?PI/2+dir*.18:PI/2+dir*(.97-1.53*release);
   const x=sky?dir*32:dir*(release-1)*118,y=sky?-215*(1-release):-32;
   ray(c,7,x,y,a,244,74);
   blade(c,5,x-cos(a)*202,y-sin(a)*202,a,202,false,1.2,.54);
   if(u>hit){
    c.globalAlpha=envelope;
    fault(c,e,(u-hit)/(1-hit),dir,lite,false,impact,sky);
   }
   break;
  }
 }
}

// Parent has already applied the configured FX intensity. The only resources
// used here are the atlas plates and radial falloff buffers baked by 2.4.1.
export function drawAscend250(c,f,x,y,t,lite,front,ratio,art,impact,trail){
 const a=f.ascend,pool=a.fx;
 if(!front&&(f.weapon===0&&a.stock>0||f.weapon===1&&a.moon>0)){
  c.save();c.translate(x,y);c.scale(ratio,ratio);
  if(f.weapon===0){
   if(f.blades>0)c.globalAlpha*=.59;
   rack(c,min(12,a.stock),t,lite);
  }
  else moonCourt(c,t,a.moon,lite);
  c.restore();
 }
 if(!pool)return;
 for(let i=0;i<pool.length;i++){
  const e=pool[i];if(!(e.life>0))continue;
  const u=sat(1-e.life/e.max),w=e.w,kind=e.kind;
  if(kind==="flight"&&!front)continue;
  const sx=(e.x-e.tx)/ratio,sy=(e.y-e.ty)/ratio,dir=sx>0?-1:1;
  c.save();c.translate(e.tx,e.ty);c.scale(ratio,ratio);
  c.globalAlpha*=(lite?.71:1)*(1-ease(u,kind==="flight"?.89:.64,1));
  if(kind==="flight")flight(c,e,u,sx,sy,lite);
  else if(kind==="parry")parry(c,w,u,front,lite);
  else if(kind==="sky"||kind==="execute")finish(c,e,u,dir,kind==="sky",lite,front,art,impact,trail);
  else switch(w){
   case 0:starGate(c,e,u,sx,sy,lite,front,art,impact);break;
   case 1:lunar(c,e,u,lite,front,art,impact,kind==="coda");break;
   case 2:dragon(c,e,u,sx,sy,lite,front,art,impact);break;
   case 3:calamity(c,e,u,lite,front,art,impact);break;
   case 4:stillMoon(c,e,u,dir,lite,front,art,impact,trail);break;
   case 5:fault(c,e,u,dir,lite,front,impact,e.n>=3);break;
  }
  c.restore();
 }
}
