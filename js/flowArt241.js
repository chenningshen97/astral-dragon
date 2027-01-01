import {prepareFlow241 as prepareInk,sat,ease,windowed,white,gold,ink,baseInk,glow,line,stroke,oval,ring,gem,glint,ray,blade,phantom,TAU} from "./flowInk241.js";
import {tuning242} from "./tempo242.js";
import {flowPose241} from "./flowPose241.js";
import {skills241} from "./flowData241.js";
import {drawExtreme244} from "./extremeArt244.js";
import {spearArc} from "./spearStorm250.js";
import {drawAscend250} from "./ascendArt250.js";
export {flowPose241};
const {sin,cos,PI,min,max,abs,atan2,hypot,floor,sqrt}=Math;
// Shared stage scratch, overwritten for each draw. Never advance timers in draw().
let lite=false,scale=1;
export function drawFlow241(c,flow,x,y,t,reduced,front=true,ratio=1){
 if(!flow)return;
 const legacy=flow.cast||flow.echo||flow.blades||flow.clone||flow.storm||flow.flash;
 if(!legacy&&!flow.extreme&&!flow.ascend)return;
 lite=reduced||tuning242.lite;scale=ratio;
 c.save();c.globalAlpha*=min(1,tuning242.fx);c.lineCap="round";c.lineJoin="round";
 if(flow.extreme&&!front)drawExtreme244(c,flow,x,y,t,lite,false,ratio,ornament,impact,trail);
 if(legacy)layers(c,flow,x,y,t,front);
 if(flow.ascend)drawAscend250(c,flow,x,y,t,lite,front,ratio,ornament,impact,trail);
 if(flow.extreme&&front)drawExtreme244(c,flow,x,y,t,lite,true,ratio,ornament,impact,trail);
 c.restore();
}

// Two long tapering strokes and a hot glancing edge. Sweep angle and elliptical
// foreshortening change independently so the blade can break the ground plane.
function crescent(c,k,x,y,a,r,aspect,arc,weight,alpha,reverse=false){
 if(alpha<=.005||r<3)return;
 c.save();c.translate(x,y);c.rotate(a);c.scale(1,reverse?-aspect:aspect);
 c.globalAlpha*=sat(alpha*tuning242.blade);
 const p=ink[k],steps=lite?12:24;
 for(let layer=lite?1:0;layer<4;layer++){
  const w=layer===0?1.6:layer===1?1:layer===2?.58:.15;
  const start=layer===3?.27:0,R=r+weight*(layer===3?.04:layer===0?.17:0);
  c.beginPath();c.arc(0,0,R,arc*(start-.54),arc*.46);
  for(let i=steps;i>=0;i--){
   const s=start+i*(1-start)/steps,b=arc*(s-.54),l=R-weight*w*sin(s*PI)*(.25+s*1.1);
   c.lineTo(cos(b)*l,sin(b)*l);
  }
  c.closePath();c.fillStyle=layer===0?p[1]+"55":layer===1?p[1]+"de":layer===2?p[2]:p[3];c.fill();
 }
 if(!lite){
  c.beginPath();c.arc(0,0,r+weight*.39,-.27*arc,.48*arc);stroke(c,p[3],1.5);
  c.beginPath();c.arc(0,0,max(1,r-weight*1.16),-.49*arc,.2*arc);stroke(c,p[2],1.6);
 }
 if(!lite&&weight>13){
  // A prepainted filament turns with the cutting edge, without using a
  // rectangular billboard for the main silhouette.
  for(let i=0;i<3;i++){
   const b=(i-1)*arc*.25;
   brush(c,trail[k],cos(b)*(r-weight*.37),sin(b)*(r-weight*.37),b+PI*.5,min(r*.72*arc,155),weight*1.59,.58);
  }
 }
 const tip=.36*arc,xx=cos(tip)*r,yy=sin(tip)*r;
 glint(c,xx,yy,weight*.62,white);
 c.restore();
 if(!lite)glow(c,k,x+cos(a)*r,y+sin(a)*r,weight*2,.53*alpha);
}
// A pressure ribbon which can be flipped to a fan by changing the local frame.
function cut(c,k,x0,y0,x1,y1,width,intensity,bend=0){
 if(intensity<.004)return;
 const r=ink[k],dx=x1-x0,dy=y1-y0,d=hypot(dx,dy);if(d<1)return;
 const angle=atan2(dy,dx),a=c.globalAlpha;
 c.save();c.translate(x0,y0);c.rotate(angle);c.globalAlpha=a*sat(intensity*tuning242.blade);
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.68*d,bend+width,d,0);
 c.quadraticCurveTo(.42*d,bend-width*.13,0,0);c.fillStyle=r[1]+"bb";c.fill();
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.68*d,bend+width*.59,d,0);
 c.quadraticCurveTo(.5*d,bend-width*.11,0,0);c.fillStyle=r[2];c.fill();
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.51*d,bend,d,0);stroke(c,r[3],max(.9,abs(width)*.11));
 if(!lite&&abs(width)>=13)brush(c,trail[k],d*.51,bend*.38,0,d*1.07,min(82,abs(width)*2.45),.81);
 if(!lite){
  c.beginPath();c.moveTo(d*.21,width*.5);c.quadraticCurveTo(.58*d,bend+width,d*1.04,-width*.05);
  stroke(c,r[3],.95);ray(c,k,d,0,0,d*1.2,width*1.4);
 }
 c.restore();
 glow(c,k,x1,y1,width*2,intensity*.6);
}
function seal(c,k,x,y,r,time,v,n=6,ratio=.38){
 if(v<=.004||r<=2)return;
 const p=ink[k];
 c.save();c.translate(x,y);c.scale(1,ratio);c.globalAlpha*=sat(v);
 glow(c,k,0,0,r*1.34,.4);
 ring(c,0,0,r,r,p[0]+"91",6);
 ring(c,0,0,r,r,p[2],2.8);ring(c,0,0,r*.82,r*.82,p[3],1.4);
 c.rotate(time);
 for(let i=0;i<n;i++){
  c.rotate(TAU/n);
  const u=TAU/n;
  gem(c,0,-r,.098*r,p[0]);gem(c,0,-r,.074*r,p[3]);
  c.beginPath();c.arc(0,0,r*.927,-PI*.5+.064,-PI*.5+u-.064);
  stroke(c,i%2?p[2]:p[3],2.2);
  if(lite)continue;
  const sx=r*.82*sin(u),sy=-r*.82*cos(u);
  c.beginPath();c.moveTo(0,-r*.82);c.quadraticCurveTo(r*.36*sin(u*.5),-r*.36*cos(u*.5),sx,sy);
  stroke(c,p[2]+"e6",1.5);
  c.beginPath();c.moveTo(0,-r*.8);c.lineTo(0,-r*.95);stroke(c,p[3],1.25);
  glint(c,0,-r*1.108,r*.055,p[3]);
 }
 c.restore();
}
function flare(c,k,x,y,size,a,rot=0){
 if(a<.005)return;
 const r=ink[k];
 glow(c,k,x,y,size*2,.83*a);
 c.save();c.globalAlpha*=sat(a);c.translate(x,y);c.rotate(rot);
 if(!lite)glow(c,k,0,0,size*4,.53,.12);
 glint(c,0,0,size*1.12,r[2],1.55);glint(c,0,0,size*.75,white,1.83);
 if(!lite){c.rotate(.76);glint(c,0,0,size*.49,r[3]);}
 c.restore();
}
// Persistent particles are sampled by age. They need no changing buffers
// or new objects, and remain perfectly stable during hit stop or slow motion.
function scatter(c,k,x,y,u,span,speed,n=12,drift=0,seed=0){
 if(u<=0||u>=1)return;
 const p=ink[k],a=c.globalAlpha;
 for(let i=0;i<n;i+=lite?3:1){
  const t=i*2.39996+seed,l=.46+.54*sin(i*4.1781)**2;
  const age=sat(u*1.13-l*.124),s=(1-(1-age)**3)*l*span;
  const xx=x+cos(t)*s+drift*age,yy=y+sin(t)*s*speed+span*.42*age*age;
  c.globalAlpha=a*(1-age*age);
  if(i%3===0)glint(c,xx,yy,3+6*l,p[3]);
  else ray(c,k,xx,yy,t,4+s*(1-age)*.5,5*l);
 }
 c.globalAlpha=a;
}
function wave(c,k,x,y,u,r){
 if(u<0||u>=1)return;
 const a=c.globalAlpha,R=r*(.12+.88*(1-(1-u)**3));
 c.globalAlpha*=1-u;
 ring(c,x,y,R,R*.41,ink[k][1]+"89",12*(1-u)+2);
 ring(c,x,y,R,R*.41,ink[k][2],6*(1-u)+1);
 if(!lite)ring(c,x,y,R*.88,R*.367,ink[k][3],1.5);
 c.globalAlpha=a;
}
function pierce(c,k,x,y,a,r,phase,amp,spread=1){
 if(amp<.003)return;
 c.save();c.translate(x,y);c.rotate(a);c.globalAlpha*=sat(amp);
 cut(c,k,-39,-4,r,0,19,1,-14*spread);
 cut(c,k,-55,9,r-8,4,-11,1,12*spread);
 flare(c,k,r,0,18,1,0);
 const t=phase%1;
 for(let i=0;i<(lite?4:10);i++){
  const h=sin(i*13.5+1.2)*36*spread,b=r*((t+i*.318)%1);
  ray(c,i%4?k:8,b,h*(1-b/r),-h/r,48+i*3,3+i%4);
 }
 if(!lite){
  const b=c.globalAlpha;
  for(let i=0;i<2;i++){
   const v=(t+i*.5)%1,s=8+v*38;
   c.globalAlpha=b*(1-v);
   ring(c,(1-v)*r,0,s*.27,s*spread,ink[k][3],2,.2);
  }
 }
 c.restore();
}
// Petals tumble around a curved draft; individual pages are linked to the cut.
function petals(c,x,y,u,r,count=17){
 if(u<=0||u>=1)return;
 const a=c.globalAlpha;
 for(let i=0;i<count;i+=lite?3:1){
  const q=i*2.4+u*.43,v=.72+.33*sin(i*5.74),s=r*v*(.4+u*.6);
  c.save();c.translate(x+s*cos(q),y+sin(q)*s*.64+r*(u*u*.67-.28));c.rotate(q-u*3.8);
  c.scale(.62+.42*cos(i*1.72+u*5),v);
  c.globalAlpha=a*sin(PI*sqrt(u));
  c.beginPath();c.moveTo(0,9);c.quadraticCurveTo(-12,-2,-3,-11);c.lineTo(0,-7);c.lineTo(3,-11);
  c.quadraticCurveTo(9,-1,0,9);c.fillStyle=i%2?"#f47aaf":"#fff0f1";c.fill();
  line(c,0,9,0,-5,i%2?"#ffdbe8":"#ffb0d4",1.4);
  c.restore();
 }
}

// Persistent companions occupy two planes of the scene. An orbit disappears
// when its projectile is consumed, not a fixed number of seconds after birth.
function swords(c,f,x,y,t,front){
 const count=f.orbits??6,age=5.8-f.blades,entry=ease(age,0,.28),r=entry*85+15;
 const alpha=c.globalAlpha;
 for(let i=0;i<count;i++){
  const a=t*2.67+i*TAU/count,v=sin(a);
  if(front!==(v>0))continue;
  const xx=x+cos(a)*r,yy=y-(64-entry*26)*scale+v*40;
  const len=52+v*9,angle=-1.13+v*.22+cos(a)*.33;
  c.globalAlpha=alpha*(front?.84:.64)*sat(f.blades*4)*(.1+.9*entry);
  glow(c,0,xx,yy,43,.7);blade(c,0,xx,yy,angle,len,false,1.1);
  glint(c,xx+cos(angle)*len,yy+sin(angle)*len,5+2*v,white);
  if(!lite){
   c.save();c.translate(x,y-(64-entry*26)*scale);c.scale(1,40/r);
   c.beginPath();c.arc(0,0,r,a-.58,a);stroke(c,ink[0][3],2);c.restore();
  }
 }
 c.globalAlpha=alpha;
}
function shadows(c,f,x,y,t,front){
 const d=front?1:-1,h=114*scale;
 // The two silhouettes turn, reach the target and recover 35 ms apart.
 const act=.17-(f.flash||0)-(front?.035:0);
 const jump=windowed(act,0,.071,.079,.135);
 const focus=f.flash>0&&f.weapon===1&&f.cloneWait>0;
 const r=73+5*sin(4*t)*d,xx=x+d*r,yy=y+d*17+4*sin(3.2*t+d);
 const end=(f.clone<.28?ease(f.clone,0,.28):1)*(f.weave?.count>=20?(front?.33:.67):1);
 c.save();c.globalAlpha*=end;
 glow(c,1,xx,yy-h*.42,h*.78,.37);
 const cel=jump>.63?2:jump>.15?d>0?1:9:4;
 phantom(c,cel,xx,yy-jump*7,d,h,d*.08,.49);
 crescent(c,1,xx,yy-h*.45,1.33+sin(3*t)*.44,h*.48,.76,2.17,7,.64);
 if(jump&&focus){
  const v=jump,tx=f.hitX,ty=f.hitY-42;
  crescent(c,front?1:9,tx,ty,front?1.52:-1.51,61,.82,2.83,16,jump*.93,front);
  cut(c,1,xx,yy-h*.37,tx,ty,13,jump,d*54);
  phantom(c,1,xx+(tx-xx)*v,yy+(ty-yy)*v,tx<xx?-1:1,h,d*.18,jump*.46);
 }
 c.restore();
}
function vortex(c,x,y,t,front,r,a){
 c.save();c.globalAlpha*=sat(a);
 if(!front)seal(c,5,x,y,r,t*.7,.72,9,.48);
 for(let i=0;i<3;i++){
  const k=i+3,theta=t*3.86+TAU/3*i,s=sin(theta),xx=cos(theta)*r*.83;
  if((s>0)!==front)continue;
  const h=40+27*cos(i*3.51+t*2.6),yy=y+s*r*.41-h;
  c.save();c.translate(x,y-h);c.scale(1,.49);
  crescent(c,k,0,0,theta-.94,r*.83,1,1.97,22,.89);
  c.restore();
  flare(c,k,x+xx,yy,14,1,t*.67);
  scatter(c,k,x+xx,yy,(t*2+i*.61)%1,53,.9,lite?5:9);
 }
 c.restore();
}
// Volley and fault already carry a large casting layer. Crossfade that
// layer under the advanced strike, keeping the original marker at its feet.
function soften250(c,f,s,front){
 if(!f.ascend?.fx||s.slot!==3||s.holding||s.w!==0&&s.w!==5)return;
 const pool=f.ascend.fx;
 for(let i=0;i<pool.length;i++){
  const e=pool[i];
  if(e.life>0&&e.kind==="art"&&e.w===s.w){
   c.globalAlpha*=1-windowed(e.max-e.life,0,.08,e.max-.17,e.max)*(front?.42:.71);
   break;
  }
 }
}
function layers(c,f,x,y,t,front){
 const s=f.cast||f.echo;
 if(f.blades>0)swords(c,f,x,y,t,front);
 if(f.clone>0)shadows(c,f,x,y,t,front);
 if(front&&f.weapon===0&&f.flash>0&&f.nextBlade>.63){
  const theta=t*2.67-.41,k=1-f.flash/.17;
  const x0=x+cos(theta)*98,y0=y-39*scale+sin(theta)*39;
  const xx=f.hitX,yy=f.hitY-31*scale;
  const a=atan2(yy-y0,xx-x0);
  cut(c,0,x0,y0,xx,yy,12,1-k,-34);
  c.save();c.globalAlpha*=1-k;
  blade(c,0,xx-cos(a)*58,yy-sin(a)*58,a,58);
  c.restore();
 }
 if(f.storm>0)vortex(c,f.stormX,f.stormY,t,front,227,sat(f.storm*3)*.85);
 if(s){
  const u=s.u,tail=sat((s.age-s.duration)/.38),k=s.w===3?min(5,s.slot+3):baseInk[s.w];
  c.save();c.globalAlpha*=1-ease(tail,.07,1);
  soften250(c,f,s,front);
  const p=u+tail*.34;
  if(!front&&s.empowered){
   seal(c,8,x,y,67+14*sin(p*PI),t*1.65,.64*windowed(p,0,.19,.73,1.06),8);
  }
  if(front&&s.empowered&&s.w===0&&f.flash>0){
   const impact=1-f.flash/.17;
   const yy=f.hitY-38,xx=f.hitX;
   cut(c,8,xx-78,yy-158,xx,yy,21,1-impact);
   blade(c,0,xx-32,yy-64,1.1,67);
  }
  switch(s.w){
   case 0:stars(c,s,x,y,p,t,front);break;
   case 1:crimson(c,s,x,y,p,t,front,f.weave);break;
   case 2:lance(c,s,x,y,p,t,front);break;
   case 3:elements(c,s,x,y,p,t,front);break;
   case 4:moon(c,s,x,y,p,t,front);break;
   case 5:earth(c,s,x,y,p,t,front);break;
  }
  if(front&&s.slot===3&&!s.holding&&s.branch)
   scatter(c,s.branch===1?k:8,x,y-45,sat(p-.22),111,.71,lite?7:15);
  c.restore();
 }
 if(front&&f.flash>0){
  const k=s?.w===3?min(5,s.slot+3):baseInk[s?.w??f.weapon]??0;
  const z=1-sat(f.flash/.17),x0=f.hitX,y0=f.hitY-39*scale,last=s?.beats&&s.hits===s.beats.length;
  const r=(last?38:24)*(1-.81*z);
  if(!lite){
   const size=(last?145:99)*(.74+z*.44);
   brush(c,impact[k],x0,y0,z*.36,size,size,.89*(1-z*z));
  }
  flare(c,k,x0,y0,r,1-z,.12+(s?.hits||0)*1.57);
  scatter(c,k,x0,y0,.09+.91*z,last?108:74,.77,last?17:9,6,s?.hits||0);
 }
}
function stars(c,s,x,y,p,t,front){
 const face=s.dx<0?-1:1,a=atan2(s.dy,s.dx),h=45*scale;
 if(s.slot===0){
  if(!front){
   for(let i=1;i<=(lite?1:3);i++){
    const r=ease(p-i*.095,.11,.69);
    phantom(c,2,s.x+s.dx*r*s.reach,s.y+s.dy*r*s.reach,face,119*scale,.12*face,.53*(1-i*.17)*windowed(p,.12,.4,.6,1.02));
   }
  }else{
   pierce(c,0,s.x,s.y-h,a,s.reach*ease(p,.05,.71)+52,p*1.62,windowed(p,.04,.22,.7,1.13));
   crescent(c,0,x,y-h,a,76+25*p,.92,2,17,windowed(p,.44,.64,.7,.95),true);
  }
 }else if(s.slot===1){
  if(!front)seal(c,0,x,y,110*ease(p,0,.47),t,.9*(1-ease(p,.44,1)),6);
  else{
   wave(c,0,x,y,(p-.36)/.77,s.radius);
   for(let i=0;i<6;i++){
    const a=i*TAU/6+p*1.37,r=78*ease(p,0,.4),xx=x+r*cos(a),yy=y-h+r*.39*sin(a);
    cut(c,0,xx,yy+36,xx+cos(a)*20,yy-37,10,windowed(p,0,.29,.38,.62)*(sin(a)>.67?.31:.91));
   }
  }
 }else if(s.slot===2){
  c.save();c.translate(s.x,s.y-h);c.rotate(a);
  for(let i=0;i<3;i++){
   const v=(p-.23*i)/.56;
   if(v<=0||v>=1)continue;
   const d=(1-ease(v))*s.reach,b=sin(PI*sqrt(v));
   if(front){
    crescent(c,i===1?4:0,d-97,0,0,143,.98,2.48,25,b,i===1);
    if(i===1)flare(c,0,d+46,0,20,b);
   }else for(let j=-2;j<=2;j++)
    cut(c,0,354,j*83,d,22*j,10,b*.62,28*j);
  }
  c.restore();
 }else{
  const tx=s.tx,ty=s.ty,r=s.radius,jumbo=s.branch===2;
  const beats=s.beats||skills241[3].hits;
  const finale=beats[beats.length-1];
  if(!front){
   coronet242(c,tx,ty-204,p,finale,beats.length);
   seal(c,0,tx,ty,r*ease(p,0,.26),t*.81,windowed(p,0,.21,.87,1.28),8,.45);
   seal(c,jumbo?8:4,tx,ty-226,min(r,151)*ease(p,0,.2),-t*1.63,windowed(p,0,.13,.7,1),8,.27);
  }
  for(let i=0;i<beats.length;i++){
   const big=i===beats.length-1,v=p-beats[i],pre=big?.376:.2;
   if(v<-pre||v>.45)continue;
   const b=2.4*i,length=big?jumbo?231:195:91,offset=big?0:r*(.21+.58*sin(i*21.83)**2);
   if((big||sin(b)>=0)!==front)continue;
   const xx=tx+offset*cos(b),yy=ty+.41*offset*sin(b);
   const dz=min(1,(min(v,0)+pre)/pre),dy=(1-dz**3)*(big?247:205),rot=big?PI*.5:PI*.58;
   const px=xx+dy*(big?0:.25),py=yy-dy;
   c.save();c.globalAlpha*=windowed(v,-pre,-.52*pre,.089,.37);
   if(v<.12)ray(c,big?8:0,px,py,rot,length*1.62,big?100:35);
   if(big&&!lite){
    glow(c,0,px,py-56,139,.67);
    for(let j=-1;j<=1;j+=2)
     cut(c,8,px+j*17,py-271,px,py,19,.8,j*84);
   }
   blade(c,0,px-cos(rot)*length,py-sin(rot)*length,rot,length,false,big?1.56:1,big?.69:0);
   if(jumbo||!lite)flare(c,0,px,py,19,1);
   c.restore();
   if(v>=0){
    wave(c,0,xx,yy,v/.37,big?r*1.2:61);
    scatter(c,big?8:0,xx,yy-9,v/.42,big?166:54,.86,big?23:8,0,i);
    if(big)wave(c,8,xx,yy,(v-.04)/.37,r*1.07);
   }
  }
 }
}

// One sweep wraps across the back and the front with a different pitch for
// the two steel edges. The trailing edge accelerates through the cutting pose.
function orbitCut(c,k,x,y,r,a,front,v,weight,bias=0){
 if(v<=.004)return;
 c.save();c.translate(x,y);c.rotate(bias);c.scale(1,.46);
 c.beginPath();c.rect(-r*1.5,front?-1:-r*1.5,r*3,r*1.5+1);c.clip();
 crescent(c,k,0,0,a,r,1,3.38,weight,v);
 if(!lite)crescent(c,k,0,0,a-.26,r*1.068,1,1.88,weight*.15,v*.8);
 c.restore();
}
function cross(c,k,x,y,rot,len,v,w=19,bend=0){
 if(v<=0||v>=1)return;
 const xx=cos(rot)*len,yy=sin(rot)*len,z=ease(v,0,.3)*2-1;
 const a=windowed(v,0,.12,.29,1);
 cut(c,k,x-xx,y-yy,x+xx*z,y+yy*z,w*(1-v*.8),a,bend);
 if(!lite)flare(c,k,x+xx*z,y+yy*z,14,a,rot);
}
// While linked, leave room for the hand and the enemy wind-up. The two
// strands of the dash bend round the player instead of crossing her face.
function linkedCut(c,s,x,y,p,h,d,front,dance){
 const heat=sat((dance?.count||0)/40);
 if(!s.slot){
  const a=windowed(p,.025,.22,.47,.91);
  const bend=d*windowed(p,0,.175,.56,.97);
  if(!front){
   phantom(c,13,s.x,s.y,d,113*scale,-d*.12,.42*(1-ease(p,.04,.64)));
   cut(c,1,s.x,s.y-h*1.22,x,y-h*.75,22+6*heat,a,-58*bend);
   cut(c,heat>=.7?8:6,s.x,s.y-h*.58,x,y-h*1.27,9+3*heat,a*.87,49*bend);
   if(!lite){
    const u=ease(p,.15,.56);
    const tipX=s.x+(x-s.x)*u,tipY=s.y+(y-s.y)*u-h*(1.22-.47*u)-116*bend*u*(1-u);
    flare(c,1,tipX,tipY,8+4*heat,a,.45*d);
   }
  }else{
   const tx=s.tx-s.dx*46,ty=s.ty-h-s.dy*46;
   // The leading tips meet on the actual first and second contacts.
   cross(c,1,tx,ty,.54*d,96+13*heat,(p-.355)/.55,19+heat*4,22);
   cross(c,heat>=.4?8:6,tx,ty,-.77*d,98+16*heat,(p-.495)/.58,14+heat*4,-26);
   scatter(c,1,tx,ty,(p-.45)*1.6,s.radius*.7,.77,7);
  }
 }else{
  const a=windowed(p,.01,.18,.69,1.04);
  const theta=d*(TAU*(p*1.23+.38*ease(p,.1,.78))+.24);
  orbitCut(c,1,x,y-h,s.radius*.94,theta,front,a,17+6*heat,-d*.19);
  orbitCut(c,heat>=.5?8:6,x,y-h-9,s.radius*.79,theta+PI,front,a*.91,12+4*heat,d*.24);
  if(front){
   scatter(c,1,x,y-h,(p-.26)*1.24,s.radius*.93,.42,9);
   if(!lite){
    const v=ease(p,.15,.84);
    const phi=theta+1.03;
    flare(c,8,x+s.radius*.87*cos(phi),y-h+s.radius*.39*sin(phi),8+heat*4,a*v,phi);
   }
  }
 }
}
function crimson(c,s,x,y,p,t,front,dance){
 const h=42*scale,d=s.dx<0?-1:1;
 if(s.dance243)return linkedCut(c,s,x,y,p,h,d,front,dance);
 if(s.slot===0){
  if(!front){
   phantom(c,13,s.x,s.y,d,116*scale,-d*.11,.72*(1-ease(p,0,.86)));
   cut(c,1,s.x,s.y-h,x,y-h,32,windowed(p,.02,.22,.39,.83),-48);
   cut(c,9,s.x,s.y-h*.7,x,y-h*.9,17,windowed(p,.06,.21,.46,.99),34);
  }else{
   const tx=s.tx-s.dx*41,ty=s.ty-h-s.dy*41;
   cross(c,1,tx,ty,.63*d,130,(p-.26)/.81,30,32);
   cross(c,1,tx,ty,-.77*d,131,(p-.43)/.74,27,-42);
   scatter(c,1,tx,ty,p-.39,s.radius,.84,12);
  }
 }else if(s.slot===1){
  const a=windowed(p,0,.21,.76,1.13),theta=p*TAU*1.93;
  orbitCut(c,1,x,y-h,s.radius,theta,front,a,28,-.18);
  orbitCut(c,9,x,y-h-14,s.radius*.86,theta+PI,front,a,22,.24);
  if(front)scatter(c,1,x,y-h,p-.19,s.radius,.49,18);
 }else if(s.slot===2){
  for(let j=-1;j<=1;j+=2){
   const xx=x+j*84*ease(p,0,.49);
   if(!front){
    cut(c,9,x,y-4,xx,y-106,37,windowed(p,0,.27,.4,1),27*j);
    crescent(c,1,xx,y-h,j>0?0:PI,47,.96,2.52,18,windowed(p,0,.29,.4,.95),j<0);
   }else scatter(c,1,xx,y-h,p-.13,73,1.12,11,j*25);
  }
 }else{
  const beats=s.beats||skills241[7].hits,tx=s.tx,ty=s.ty-h;
  if(!front){
   seal(c,1,s.tx,s.ty,s.radius,t*-1.12,windowed(p,0,.16,.78,1),5);
   if(!lite){
    const op=windowed(p,.5,.84,.92,1.16),pitch=.47*sin(p*16);
    for(let side=-1;side<=1;side+=2){
     c.save();c.translate(x-d*17,ty+4);c.scale(side,1);
     c.rotate(-.23+pitch*.32);
     brush(c,ornament[4],84,0,0,172,190,op);
     brush(c,ornament[5],74,0,0,161,156,op);
     c.restore();
    }
   }
   for(let i=0;i<beats.length-1;i++){
    const v=p-beats[i]+.05;
    if(v<=0||v>.33)continue;
    const a=i*2.46;
    phantom(c,i%2?2:10,s.tx+cos(a)*139,s.ty+sin(a)*88,cos(a)>0?-1:1,128*scale,a*.09,.47*(1-v/.33));
   }
  }else{
   for(let i=0;i<beats.length-1;i++)
    cross(c,i%2?9:1,s.tx,s.ty-h,.23+i*2.018,151,(p-beats[i]+.061)/.28,25,(i%2?1:-1)*34);
   const v=(p-.84)/.47;
   if(s.bank243){
    // Draw the curved rim first; split it along the final paired blades.
    const bank=sat(s.bank243/50),arc=windowed(p,.63,.79,.849,.964);
    const release=ease(p,.8,1.025);
    for(let i=0;i<2;i++){
     const a=PI*i+d*(.76+1.77*ease(p,.66,.97));
     const r=68+39*bank+85*release;
     crescent(c,i?8:1,tx,ty,a,r,.83,2.58,13+6*bank,arc*.8,i===0);
     if(!lite&&bank>.48)crescent(c,i?6:8,tx,ty,a-.24*d,r+10,.83,1.91,4,arc*.66,i===0);
    }
   }
   const split=ease(p,.85,.937),off=16*split;
   cross(c,1,tx+off,ty+12,.46*d,199,(p-.735)/.47,31,16);
   cross(c,8,tx-off,ty+12,-.92*d,159,(p-.785)/.36,17);
   if(!lite)shards242(c,1,tx,ty,v,187,17,.82*d);
   wave(c,1,tx,s.ty,v,s.radius*1.2);scatter(c,1,tx,ty,v,195,.9,25);
   if(s.branch===1&&v>0&&v<1){
    for(let j=-1;j<=1;j+=2)crescent(c,1,x+j*45,ty,j<0?-.4:PI+.4,64,.68,3.77,16,sin(v*PI),j>0);
   }
  }
 }
}
// A long tapered, articulated brush stroke follows the dragon's head.
// The silhouette has two trails of fins, whiskers and a separate jaw.
function wyrm(c,x,y,h,q,v,flip){
 if(v<=.001)return;
 const count=lite?11:21;
 c.save();c.translate(x,y);c.scale(flip*h/190,h/190);c.globalAlpha*=v;
 const phase=q*3.44,reach=211*(.48+.52*q);
 for(let i=0;i<count;i++){
  const z=i/count,b=phase+z*4.7,ww=5+z*25;
  const px=sin(b)*42,py=-reach*z,dx=sin(b+4.7/count)*42-px,dy=-reach/count;
  c.save();c.translate(px,py);c.rotate(atan2(dy,dx));const len=hypot(dx,dy);
  line(c,0,0,len,0,"#06405edc",ww);
  line(c,0,-ww*.1,len,-ww*.1,"#26bf9f",ww*.76);
  line(c,0,ww*.14,len,ww*.14,"#bcffd6",ww*.24);
  if(!lite||i%2===0){
   c.beginPath();c.moveTo(-ww*.88,-ww*.97);c.lineTo(len*.91,-ww*.31);
   c.lineTo(0,ww*.04);c.closePath();c.fillStyle=i%3?ink[2][2]:gold;c.fill();
  }
  c.restore();
 }
 c.translate(sin(phase+4.7)*42,-reach);c.rotate(cos(phase+4.7)*.54);
 glow(c,2,0,0,74,.88);
 if(ornament[0]){
  brush(c,ornament[0],0,-3,-PI*.5,164,89,1);
  c.restore();return;
 }
 for(let j=-1;j<=1;j+=2){
  cut(c,8,j*11,-5,j*35,41,11,1,-8*j);
  cut(c,2,j*17,4,j*49,24,13,1,5*j);
  c.beginPath();c.moveTo(j*9,-28);c.bezierCurveTo(63*j,-31,21*j,15,77*j,14);stroke(c,gold,2.2);
 }
 c.beginPath();c.moveTo(-10,-34);c.lineTo(-21,-10);c.lineTo(-16,7);
 c.lineTo(0,24);c.lineTo(16,7);c.lineTo(21,-10);c.lineTo(10,-34);c.closePath();
 c.fillStyle="#137f73";c.fill();stroke(c,ink[2][2],2);
 gem(c,0,-7,26,ink[2][2],.28);gem(c,0,3,10,gold,.41);
 for(let j=-1;j<=1;j+=2){
  line(c,j*9,-19,j*17,-12,"#182442",6);
  line(c,j*9,-19,j*17,-12,"#fff1bd",3.6);
 }
 c.restore();
}
function lance(c,s,x,y,p,t,front){
 const d=s.dx<0?-1:1,h=44*scale,a=atan2(s.dy,s.dx);
 if(s.slot===0){
  if(front)pierce(c,2,x-s.dx*144,y-h-s.dy*144,a,289,p*2.82,windowed(p,0,.17,.76,1.05),1.64);
  else{
   const b=windowed(p,0,.24,.6,1.07);
   for(let i=-1;i<=1;i+=2)cut(c,2,s.x-i*s.dy*42,s.y+i*s.dx*42-h,x,y-h,20,b,i*39);
   scatter(c,2,x,y-h,p-.15,115,.56,17,-56*d);
  }
 }else if(s.slot===1){
  const tx=s.x+s.dx*116,ty=s.y+s.dy*116;
  if(front){
   crescent(c,2,tx-57*d,ty-84,d>0?-.52:3.67,107,1.1,2.71,26,windowed(p,.11,.33,.58,.87),d>0);
   cut(c,8,tx-62*d,ty,tx+41*d,ty-ease(p,.14,.61)*173,18,windowed(p,.15,.38,.51,.88),d*35);
   scatter(c,2,tx,ty-70,p-.26,117,1.27,16);
  }else{
   wyrm(c,tx,ty,179,ease(p,0,.75),windowed(p,0,.33,.62,1.11),d);
   wave(c,2,tx,ty,p-.3,107);
  }
 }else if(s.slot===2){
  const beats=s.beats||skills241[10].hits;
  for(let i=0;i<beats.length;i++){
   if((i%2===0)!==front)continue;
   const v=(p-beats[i]+.088)/.294;
   if(v<=0||v>=1)continue;
   c.save();c.translate(x,y-h);c.rotate(a);
   const end=sin(i*4.17+.55)*s.radius,len=s.reach*ease(v,0,.3),r=atan2(end,s.reach),b=sin(PI*sqrt(v));
   cut(c,i%3?2:8,25,0,len,end,21,b,-end*.47);
   c.globalAlpha*=b*.76;
   blade(c,2,len-151,end-151*sin(r),r,151);
   if(!lite)scatter(c,2,len,end,v,45,.98,6,18,i);
   c.restore();
  }
 }else{
  const tx=s.tx,ty=s.ty,r=s.radius,v=(p-.57)/.63;
  if(!front){
   seal(c,2,tx,ty,r*ease(p,0,.49),t*1.26,windowed(p,0,.42,.59,.98),7);
   if(!lite){
    c.save();c.translate(tx,ty);c.scale(1,.39);
    brush(c,ornament[1],0,0,p*4.2,1.76*r,1.76*r,windowed(p,.26,.51,.62,1.09));c.restore();
   }
   wyrm(c,tx-d*51,ty,198,ease(p,.13,.59),windowed(p,.11,.36,.59,.89),-d);
   wave(c,2,tx,ty,v,r);wave(c,8,tx,ty,(p-.69)/.56,r*1.14);
   scales242(c,tx,ty,v,r,t);
  }else{
   const fall=ease(p,.42,.57),tip=ty-217*(1-fall),px=tx+54*d;
   const alpha=windowed(p,.31,.46,.59,.74);
   if(alpha>0){
    c.save();c.globalAlpha*=alpha;
    if(!lite&&p<.6){
     const gather=1-ease(p,.4,.57);
     c.save();c.globalAlpha*=1-ease(p,.52,.6);
     for(let d=-1;d<=1;d+=2){
      spearArc(c,px+d*(57+78*gather),tip-137,px,tip-5,47+d,p,1.36,false,31*d,d===1);
     }
     c.restore();
    }
    cut(c,2,px,tip-315,px,tip,43,1);
    blade(c,2,px,tip-231,PI/2,231,false,1.13);
    c.restore();
   }
   flare(c,2,px,ty,39,windowed(p,.5,.57,.65,.84));
   scatter(c,2,tx,ty-26,v,r,1.12,22);
   if(s.branch===2)scatter(c,8,tx,ty-21,(p-.69)/.52,99,1.62,20);
  }
 }
}

// Six-faceted quartz spires are also the shape source for the broken basalt.
// The two minerals have separate hues, edge illumination and silhouettes.
function spire(c,k,x,y,h,w,angle,alpha){
 if(alpha<.004||h<2)return;
 const p=ink[k],ice=k===4;
 c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(angle);
 if(!lite)glow(c,k,0,-h*.35,w*3,.54);
 c.beginPath();c.moveTo(-w,0);c.lineTo(-.76*w,-h*.59);c.lineTo(.17*w,-h);
 c.lineTo(w,-h*.66);c.lineTo(w*.76,0);c.closePath();
 c.fillStyle=ice?"#2260adba":"#351632";c.fill();stroke(c,p[1],3);
 c.beginPath();c.moveTo(-w,0);c.lineTo(-.76*w,-h*.59);c.lineTo(.17*w,-h);
 c.lineTo(0,-h*.54);c.closePath();c.fillStyle=ice?"#a5f3ff":"#8a3031";c.fill();
 c.beginPath();c.moveTo(.17*w,-h);c.lineTo(w,-h*.66);c.lineTo(w*.47,-h*.42);c.lineTo(0,-h*.54);
 c.closePath();c.fillStyle=ice?white:"#d45323";c.fill();
 line(c,0,-h*.54,.4*w,0,p[2],2.5);
 line(c,-.77*w,-h*.59,.17*w,-h,p[3],2.9);
 if(!lite){
  line(c,.17*w,-h,w,-h*.66,p[2],2);
  line(c,.8*w,-h*.27,-.87*w,-h*.45,p[2],1);
  glint(c,.17*w,-h,ice?7:4,p[3]);
 }
 c.restore();
}
function lightning(c,x,y,z,b,seed,power){
 if(power<=.005)return;
 c.save();c.globalAlpha*=power;
 let a=x,d=y;
 const count=lite?7:17;
 if(y<b-181){
  // A suspended relay glyph grounds the upper end on zoomed-out maps.
  if(!lite)seal(c,5,x,y,46,seed*.04,.72,5,.33);
  flare(c,5,x,y,17,.87);
 }
 for(let j=1;j<=count;j++){
  const v=j/count,s=sin(seed+j*4.97)*.51+cos(seed+j*1.14)*.7,w=cos(seed+j*5.12);
  const xx=x+(z-x)*v+(j===count?0:s*19),yy=y+(b-y)*v+(j===count?0:w*19);
  if(!lite){
   line(c,a,d,xx,yy,"#6822e888",14);
   if(j%3===0){
    const dx=a+s*53,dy=d+w*46;
    line(c,a,d,dx,dy,"#c8a8ff",2);
    line(c,dx,dy,dx+27*w,dy+24,"#ffe9ff",1);
   }
  }
  line(c,a,d,xx,yy,ink[5][2],6+2*s);
  line(c,a,d,xx,yy,white,2.5+s);
  a=xx;d=yy;
 }
 c.restore();
}
function elements(c,s,x,y,p,t,front){
 const k=min(5,3+s.slot),tx=s.tx,ty=s.ty,h=51*scale,r=s.radius;
 if(!front){
  seal(c,k,x,y,61,t*1.54,windowed(p,0,.18,.59,.98)*.7,s.slot+4);
  if(s.slot!==0)seal(c,k,tx,ty,r*ease(p,0,.26),-t*1.31,windowed(p,0,.24,.64,1.15)*.87,6,.48);
 }
 if(s.slot===0){
  const v=(p-.58)/.72;
  if(front){
   const u=ease(p,.06,.58),q=sin(PI*u),px=x+(tx-x)*u,py=y-h+(ty-y+15)*u-q*72;
   const a=atan2(ty-y+15-72*PI*cos(PI*u),tx-x);
   const alpha=windowed(p,0,.17,.58,.74);
   c.save();c.globalAlpha*=alpha;c.translate(px,py);c.rotate(a);
   if(!lite){
    brush(c,trail[3],-71,0,0,229,78,1);
    for(let i=0;i<9;i++){
     const age=(p*3+i*.271)%1;
     ray(c,i%3?3:8,-age*128,32*sin(i*1.53+p*11),.3*sin(i),24,6*(1-age));
    }
   }
   ray(c,3,11,0,0,142,64);
   glow(c,3,0,0,83,.95);
   oval(c,0,0,23,17,"#ea3914");oval(c,2,0,18,15,"#ffce47");
   oval(c,3,0,12,11,white);
   brush(c,impact[3],0,0,p*10,84,84,.91);c.restore();
   flare(c,3,tx,ty-32,45,windowed(p,.5,.58,.64,.88));
   scatter(c,3,tx,ty-45,v,118,1.17,24);
   brush(c,impact[3],tx,ty-39,p*2,192,192,windowed(v,0,.16,.32,.91));
  }else{
   wave(c,3,tx,ty,v,r*1.14);
   if(v>0&&v<1)for(let i=0;i<6;i++)
    cut(c,i%2?3:8,tx,ty,tx+82*cos(i*2.4),ty-(72+96*sin(i*4)**2)*sqrt(v),22,1-v,22*sin(i*47));
  }
 }else if(s.slot===1){
  const u=ease(p,.21,.43),v=(p-.4)/.91;
  const n=lite?7:11;
  for(let i=0;i<n;i++){
   const a=TAU*i/n+.41;
   if((sin(a)>0)!==front)continue;
   const height=(front?.46:1)*u*(91+76*cos(i*15.57+.44)**2);
   const xx=tx+cos(a)*r*.74,yy=ty+sin(a)*r*.33;
   spire(c,4,xx,yy,height,13+13*u,.37*cos(a),windowed(p,.19,.43,.64,1.13)*(front?.78:1));
  }
  if(front){
   scatter(c,4,tx,ty-59,v,r*1.13,.86,27);
   wave(c,4,tx,ty,v,r);
   if(!lite){
    flare(c,4,tx,ty-86,24,windowed(p,.36,.44,.48,.64));
    brush(c,impact[4],tx,ty-46,p*.31,182,156,windowed(p,.29,.4,.45,.81)*.88);
   }
  }
 }else if(s.slot===2){
  const beats=s.beats||skills241[14].hits;
  for(let i=0;i<3;i++){
   const v=(p-beats[i]+.06)/.319,xx=tx+(i-1)*57;
   if(v<=0||v>=1)continue;
   const pulse=windowed(v,0,.11,.24,.9),z=floor(v*5)+i*1.89;
   if(front){
    lightning(c,xx+(i-1)*71,ty-308,xx,ty-21,z,pulse);
    brush(c,impact[5],xx,ty-39,z*.08,213,178,pulse);
    flare(c,5,xx,ty-39,29,pulse);
    scatter(c,5,xx,ty-31,v,92,.94,12);
   }else{
    wave(c,5,xx,ty,v,r*.64);
    if(!lite)for(let j=-1;j<=1;j+=2)
     lightning(c,xx,ty-21,tx+j*142,ty-21-51*i,z+j,pulse*.57);
   }
  }
 }else{
  const v=ease(p,.17,.5);
  cyclone242(c,tx,ty,r,(p-.42)/.88,front);
  if(!front){
   wave(c,5,tx,ty,(p-.48)/.6,r);wave(c,8,tx,ty,(p-.69)/.57,r*1.16);
   if(p>.51&&p<.87)lightning(c,tx,ty-325,tx,ty-36,t*.97,windowed(p,.51,.57,.66,.87));
  }
  for(let i=0;i<3;i++){
   const b=p*6.25+i*TAU/3;
   if((sin(b)>0)!==front)continue;
   const radius=(1-v)*141,xx=tx+radius*cos(b),yy=ty-62+radius*sin(b)*.61;
   const w=windowed(p,0,.21,.45,.62);
   flare(c,i+3,xx,yy,32,w,b);
   crescent(c,i+3,tx,ty-62,b-.68,radius,1,1.88,21,w);
   if(p>.48)scatter(c,i+3,tx,ty-58,(p-.48)/.79,r,.91,13,0,i);
   if(p>.58)orbitCut(c,i+3,tx,ty-51,r*ease(p,.56,.84),b,front,windowed(p,.55,.72,.78,1.17),24);
  }
  if(front){
   flare(c,8,tx,ty-53,37,windowed(p,.4,.51,.66,.85));
   for(let j=0;j<3;j++){
    const v=p-.42-j*.114,size=89+ease(v,0,.36)*198;
    brush(c,impact[3+j],tx,ty-52,v,size,size,windowed(v,0,.064,.113,.34));
   }
  }
 }
}
function moon(c,s,x,y,p,t,front){
 const d=s.dx<0?-1:1,h=45*scale,a=atan2(s.dy,s.dx);
 if(s.slot===0){
  if(!front){
   phantom(c,13,s.x,s.y,d,113*scale,-.07*d,.61*(1-ease(p,0,.8)));
   petals(c,s.x+s.dx*91,s.y+s.dy*91-h,p*.83,163,22);
  }else{
   crescent(c,6,x,y-h,a-.36*d,116,.84,2.63,18,windowed(p,.11,.42,.56,.87),d>0);
   cut(c,6,s.x,s.y-8,x+s.dx*72,y-h*1.54,16,windowed(p,.1,.4,.56,1.12),-28*d);
  }
 }else if(s.slot===1){
  const alpha=windowed(p,0,.14,.66,.82),cy=y-h-18,r=s.parried?112:86;
  if(!front){
   seal(c,6,x,cy,r,t*.68,alpha,5,.95);
   brush(c,ornament[2],x,cy,t*.08,1.61*r,1.61*r,alpha*.84);
   crescent(c,6,x,cy,-2.11,r*.88,1,3.26,27,alpha);
   for(let i=0;i<3;i++)wave(c,6,x,y,(p+.31*i)%1,128);
  }else{
   const v=windowed(p,.71,.8,.83,1.09);
   if(s.parried)flare(c,8,x+d*48,cy,32,alpha);
   const R=s.parried?263:141;
   crescent(c,6,x,y-h,a,R,.85,2.88,25,v,true);
   cross(c,s.parried?8:6,x,y-h,a-.39*d,R,(p-.71)/.55,20);
   petals(c,x,y-h,p-.29,R,20);
  }
 }else if(s.slot===2){
  const beats=s.beats||skills241[18].hits,bx=x+s.dx*101,by=y+s.dy*101-h;
  if(front)for(let i=0;i<beats.length;i++){
   const v=(p-beats[i]+.058)/.286;
   cross(c,i===8?8:6,bx+19*cos(i*2.71),by+sin(i*5.32)*36,.2+i*1.4, i===8?158:119,v,22,cos(i*5.79)*53);
  }
  else{
   petals(c,bx,by,p*.79,181,27);
   orbitCut(c,6,bx,by,125,p*TAU*1.74,false,windowed(p,.03,.23,.66,.95),17,-.74);
  }
 }else{
  const xx=s.x+s.dx*s.reach*.5,yy=s.y+s.dy*s.reach*.5-h;
  if(!front)cherry242(c,xx,yy,p,d);
  if(!front){
   const v=windowed(p,0,.22,.69,.94);
   brush(c,ornament[2],s.x,s.y-h-49,t*.07,152,152,v*.86);
   crescent(c,6,s.x,s.y-h-49,-2.54,80,.92,3.86,17,v);
   petals(c,xx,yy,p*.78,s.reach*.69,28);
   phantom(c,13,s.x,s.y,d,113*scale,-.11*d,.61*windowed(p,.31,.37,.5,.69));
  }else{
   const v=windowed(p,.34,.44,.49,.76);
   flare(c,6,s.x+d*13,s.y-h,24,windowed(p,.06,.28,.31,.5),a);
   cross(c,6,xx,yy,a,s.reach*.59,(p-.355)/.44,8,2);
   cut(c,6,s.x,s.y-h,s.x+s.dx*s.reach,s.y-h+s.dy*s.reach,6,v);
   flare(c,8,x+14*d,y-h*.55,24,windowed(p,.69,.8,.84,.93),.12);
   const beats=s.beats||skills241[19].hits;
   for(let j=1;j<beats.length;j++){
    const u=p-beats[j]+.021;
    cross(c,j===1?6:8,xx,yy,a+(.36-j*.24)*d,240,u/.45,26,d*18);
    if(!lite)shards242(c,6,xx,yy,u/.44,196,14,a);
    scatter(c,6,xx,yy,u/.55,197,.52,22,0,j+1);
   }
   petals(c,xx,yy,p-.44,s.reach*.61);
  }
 }
}

// A crack branches at stable, unequal intervals and lights from the centre.
// The glowing inlay dies faster than the broken edge.
function fault(c,x,y,a,r,p){
 if(p<0||p>=1)return;
 const phase=sat(p*3.8),fade=1-ease(p,.34,1);
 c.save();c.translate(x,y);c.rotate(a);c.globalAlpha*=fade;
 let px=0,py=0;
 for(let i=1;i<=7&&i-1<7*phase;i++){
  const q=min(i/7,phase),xx=q*r,yy=sin(a*31+i*16.24)*r*.088;
  const w=1+19*(1-q);
  line(c,px,py,xx,yy,"#3e1928e1",w+5);line(c,px,py,xx,yy,"#e64a0e",w);
  if(!lite){
   line(c,px,py,xx,yy,"#ffe98b",w*.42);
   if(i%2===0)cut(c,7,px,py,xx+r*.08,yy+(i===4?1:-1)*r*.16,9,.84);
  }
  px=xx;py=yy;
 }
 c.restore();
}
function dust(c,x,y,r,p,n=10){
 if(p<0||p>=1)return;
 const b=c.globalAlpha;
 for(let i=0;i<n;i+=lite?3:1){
  const a=i*2.4,s=r*(.6+.49*sin(i*73.1)**2),v=min(1,p*1.24-i*.017);
  if(v<=0)continue;
  const dx=cos(a)*s*v,dy=.38*sin(a)*s*v;
  c.save();c.translate(x+dx,y+dy-3.36*s*v*(1-v));c.rotate(v*6+a);
  const w=(1-v)*11+3;c.globalAlpha=b*(1-v*v);
  gem(c,0,0,w,"#4b232b",.79);gem(c,1,1,w*.7,"#cc4723",.55);
  c.restore();
 }
}
function earth(c,s,x,y,p,t,front){
 const h=46*scale,d=s.dx<0?-1:1,a=atan2(s.dy,s.dx),r=s.radius;
 if(s.slot===0){
  const v=(p-.39)/.86;
  if(!front){
   fault(c,x,y,a,s.reach,v);
   for(let i=0;i<7;i++){
    const b=ease(p,.375+i*.038,.49+i*.038),q=(i%2?1:-1)*23,l=s.reach*(.21+i*.123);
    spire(c,7,x+s.dx*l-s.dy*q,y+s.dy*l+s.dx*q,b*(74+31*cos(i*2.1)),27,d*.42,1-ease(p,.72,1.25));
   }
  }else{
   crescent(c,7,x,y-h,a-.5*d,137,1,2.07,38,windowed(p,.23,.39,.41,.59),d<0);
   dust(c,x+s.dx*146,y+s.dy*146,125,v);
   scatter(c,7,x+s.dx*146,y+s.dy*146-46,v,143,.76,15);
  }
 }else if(s.slot===1){
  if(!front)seal(c,8,x,y,96,t*.42,windowed(p,0,.23,.72,.98),4);
  else{
   const b=windowed(p,0,.16,.76,.86),tx=x+s.dx*73,ty=y-h+s.dy*73;
   c.save();c.translate(tx,ty);c.rotate(.29*a*d);c.scale(d*(.61+.23*abs(s.dy)),1);
   c.globalAlpha*=b;
   c.beginPath();c.moveTo(0,-92);c.lineTo(65,-59);c.bezierCurveTo(64,30,48,42,0,81);
   c.bezierCurveTo(-48,42,-64,30,-65,-59);c.closePath();
   c.fillStyle=s.parried?"#ffb334bc":"#771f3e93";c.fill();
   stroke(c,ink[8][2],6);stroke(c,white,1.7);
   for(let i=-1;i<=1;i+=2){
    line(c,0,47,52*i,-37,gold,4);line(c,0,-69,47*i,-49,gold,2);
    gem(c,i*48,-45,12,white);
   }
   gem(c,0,-9,43,"#a13822");gem(c,0,-9,36,ink[8][2]);gem(c,0,-9,19,white);
   glow(c,8,0,-12,82,.6);c.restore();
   wave(c,8,x,y,(p-.79)/.51,r);
   scatter(c,8,tx,ty,(p-.78)/.53,126,.9,19);
  }
 }else if(s.slot===2){
  const q=p*TAU*3.79,b=windowed(p,0,.12,.86,1.02);
  orbitCut(c,7,x,y-h,r,q,front,b,41,.18);
  orbitCut(c,8,x,y-h*.71,r*.88,q+PI,front,b,29,-.2);
  if(front){
   scatter(c,7,x,y-h,p*.76,r,.63,27);
   if(p<1)dust(c,x,y,r,(p*2.86)%1,9);
  }else wave(c,7,x,y,p*.8,r*1.11);
 }else{
  if(s.holding){
   const level=s.charge>=.95?3:s.charge>=.48?2:1;
   const b=ease(s.held,0,.11);
   if(!front){
    seal(c,7,x,y,53+s.charge*53,t*1.84,b,8);
    if(level===3)seal(c,8,x,y,128,-t*1.26,.8,4);
    basalt242(c,x,y,s.charge,s.held);
    if(level>=2)brush(c,ornament[3],x,y-73,-s.held*1.76,168,168,s.charge*(s.branch===2?.91:.65));
   }else{
    for(let i=0;i<(lite?6:17);i++){
     const angle=i*2.4,v=(s.held*1.63+i*.192)%1,dist=(1-v)*(106+78*s.charge);
     const xx=x+cos(angle)*dist,yy=y-h+sin(angle)*dist*.63;
     ray(c,i%3?7:8,xx,yy,angle+PI,6+52*v,4+4*s.charge);
    }
    for(let j=0;j<3;j++){
     const xx=x+(j-1)*29,yy=y-139;
     gem(c,xx,yy,16,"#541837",.73);gem(c,xx,yy,13,j<level?gold:"#92604c",.72);
     if(j<level)glint(c,xx,yy,13,white);
    }
    glow(c,8,x,y-h,75,.31*s.charge);
   }
   return;
  }
  const power=s.stage/3,tx=s.tx,ty=s.ty,v=(p-.43)/.88;
  if(!front){
   seal(c,7,tx,ty,r*ease(p,0,.47),-t*.71,windowed(p,0,.41,.44,.86),7,.49);
   if(p<.38)basalt242(c,x,y,power*(1-ease(p,.21,.38)),s.held||0);
   if(!lite)shards242(c,7,tx,ty-9,v,r*1.16,21,-.22);
   if(power===1)brush(c,ornament[3],tx,ty-75,p*3,243,243,windowed(p,.08,.35,.45,.76)*.73);
   const count=lite?5:7+s.stage;
   c.save();c.translate(tx,ty);c.scale(1,.58);
   for(let i=0;i<count;i++)fault(c,0,0,i*TAU/count+.27,r*(1+sin(i*64)*.18),v);
   c.restore();
   wave(c,7,tx,ty,v/.8,r);wave(c,8,tx,ty,(p-.62)/.65,r*1.18);
  }else{
   const bias=.52*(1-ease(p,.22,.45));
   crescent(c,7,x,y-h,a-bias*d,138+power*34,1,2.7,28+power*27,windowed(p,.13,.36,.43,.58),d<0);
   const alpha=windowed(p,.18,.36,.49,.74);
   if(alpha>0){
    c.save();c.globalAlpha*=alpha;
    const tip=ty-(1-ease(p,.21,.43))*213;
    cut(c,7,tx-45*d,tip-303,tx,tip,36+49*power,1);
    if(power>.55)blade(c,5,tx-35*d,tip-236,PI*.5-.147*d,236,false,.8);
    c.restore();
   }
   brush(c,impact[7],tx,ty-14,p*1.31,265,265,windowed(p,.38,.43,.47,.76));
   flare(c,8,tx,ty-14,27+21*power,windowed(p,.38,.43,.47,.76));
   scatter(c,7,tx,ty-32,v,r,.99,18+4*s.stage);
   dust(c,tx,ty,r*.86,v,11+2*s.stage);
   if(power===1)scatter(c,8,tx,ty-21,(p-.62)/.64,r,.67,18);
  }
 }
}

// Reuse the hand-painted emissive atlases. Crop / retint the narrow wisps
// only during preload. All worlds and training rooms share the same plates.
const impact=[],trail=[],ornament=[];
let bundle=null;
const rows=[0,2,1,2,0,3,1,2,2,3];
export function prepareFlow241(blade,combat,art){
 prepareInk(blade,combat);
 if(!art?.thrust?.width||!art.impacts?.width||!globalThis.document?.createElement||art===bundle)return;
 bundle=art;
 const cuts=[38,202,376,558,749];
 for(let k=0;k<10;k++){
  const i=rows[k];
  const b=art.thrust,d=art.impacts;
  trail[k]=plate(b,2,cuts[i],b.width-4,cuts[i+1]-cuts[i],384,94,k);
  impact[k]=plate(d,i%2*400,i<2?0:400,400,400,224,224,k);
 }
 const l=art.lance215,o=art.nocturne215;
 if(l){
  ornament[0]=plate(l,512,0,1024,448,512,224);
  ornament[1]=plate(l,1120,448,320,320,240,240);
 }
 if(o){
  ornament[2]=plate(o,0,760,608,608,240,240);
  ornament[3]=plate(o,616,760,712,712,240,240);
  ornament[4]=plate(o,0,0,652,756,216,246);
  ornament[5]=plate(o,656,0,652,756,216,246);
 }
}
function plate(source,x,y,w,h,dw,dh,k=-1){
 const el=document.createElement("canvas");el.width=dw;el.height=dh;
 const b=el.getContext("2d");
 if(!b?.drawImage)return;
 b.drawImage(source,x,y,w,h,0,0,dw,dh);
 // Blend pigment into pale fringes, retaining the original alpha.
 if(k===1||k===6||k===8||k===9){
  b.globalCompositeOperation="source-atop";
  b.globalAlpha=.71;b.fillStyle=ink[k][1];b.fillRect(0,0,dw,dh);
  b.globalCompositeOperation="lighter";b.globalAlpha=.29;
  b.drawImage(source,x,y,w,h,0,0,dw,dh);
 }
 return el;
}
function brush(c,img,x,y,r,w,h,v){
 if(!img||v<=.002)return;
 c.save();c.translate(x,y);c.rotate(r);c.globalAlpha*=sat(v);
 c.drawImage(img,-w*.5,-h*.5,w,h);c.restore();
}

// A vaulted crown unfolds over the high seal. Each pin is driven by the
// falling swords' own clock, including a denser rain and the single-sword form.
function coronet242(c,x,y,u,finale,count){
 const radius=ease(u,0,.21),strength=windowed(u,0,.17,finale-.09,finale+.04);
 if(strength<.01)return;
 const n=lite?5:count===1?6:9;
 c.save();c.translate(x,y);c.globalAlpha*=strength;
 for(let i=0;i<n;i++){
  const arc=i/(n-1)-.5,h=arc*2.14;
  const r=170*radius,dx=r*sin(h),dy=22-r*.32*cos(h);
  const tilt=PI/2+h*.37;
  const amp=.45+.55*sin(i*4.31+u*8.64)**2;
  const height=(45+68*amp)*radius;
  line(c,dx,dy,dx-height*cos(tilt),dy-height*sin(tilt),i%2?gold:"#9ad5ff",1.65);
  glow(c,0,dx,dy,32,.6);gem(c,dx,dy,8,ink[0][3]);
  if(!lite){
   const xx=dx-height*cos(tilt),yy=dy-height*sin(tilt);
   glint(c,xx,yy,4+8*amp,gold);
   ray(c,0,dx,dy,tilt,height*.93,14);
  }
 }
 c.restore();
}

// Faceted fragments fan out, turn on their narrow edge, and fall. These
// are bounded analytical paths, with no particle births on a paused frame.
function shards242(c,id,x,y,u,r,count,a){
 if(u<=0||u>=1)return;
 const hue=ink[id];
 c.save();c.translate(x,y);c.globalAlpha*=1-ease(u,.29,.96);
 for(let i=0;i<count;i++){
  const angle=a+i*2.39996,rho=.56+.45*cos(i*27.14)**2;
  const amount=(1-(1-u)**4)*rho;
  const dx=r*amount*cos(angle),dy=r*(amount*sin(angle)*.49+.88*u*u-1.25*u);
  const s=sin(PI*sqrt(u))*rho;
  c.save();c.translate(dx,dy);c.rotate(angle+u*4.1);
  c.scale(s*(.53+.46*cos(u*11+i)),s);
  c.beginPath();c.moveTo(-13,3);c.lineTo(14,-9);c.lineTo(4,8);c.closePath();
  c.fillStyle=i%2?hue[1]:hue[2];c.fill();
  line(c,-12,3,14,-9,hue[3],2.5);
  line(c,-12,3,4,8,hue[0],1.6);
  c.restore();
 }
 c.restore();
}

// The dragon sheds gilded scales into a staggered second ring. Perspective
// is elliptical on the floor, upright on each falling scale.
function scales242(c,x,y,u,r,t){
 if(u<0||u>=1)return;
 const n=lite?9:17;
 c.save();c.translate(x,y);
 for(let i=0;i<n;i++){
  const a=i*TAU/n+.14,v=sat((u-.042*(i%3))*1.48);
  if(v<=0||v>=1)continue;
  const fly=sin(PI*sqrt(v)),d=r*.88*(1-(1-v)**3);
  const height=(i%3===1?1.23:.79)*fly;
  c.save();c.translate(d*cos(a),.37*d*sin(a)-24*height);
  c.rotate(.37*cos(a)+.28*sin(t*3+i));c.scale(.81,height);c.globalAlpha*=fly;
  c.beginPath();c.moveTo(0,-25);c.quadraticCurveTo(12,-14,11,2);c.lineTo(0,18);
  c.lineTo(-11,2);c.quadraticCurveTo(-12,-14,0,-25);c.closePath();
  c.fillStyle="#0c555cd6";c.fill();stroke(c,gold,2.1);
  gem(c,0,-3,18,ink[2][2],.42);
  if(!lite){
   line(c,0,-20,0,9,ink[2][3],2.6);
   glint(c,0,-22,8,white);
  }
  c.restore();
 }
 c.restore();
}

// Each filament traces a separate helix. Back and front sorting lets
// both the hero and the target remain visible inside the column.
function cyclone242(c,x,y,r,u,front){
 if(u<=0||u>=1)return;
 const amp=windowed(u,0,.24,.55,1),n=lite?8:18;
 c.save();c.translate(x,y);
 for(let j=0;j<3;j++){
  const k=3+j;
  let px=0,py=0;
  for(let i=0;i<=n;i++){
   const f=i/n,b=f*TAU*1.24-u*8.4+j*TAU/3;
   const radius=r*(.18+.48*f)*amp;
   const xx=cos(b)*radius,yy=.36*sin(b)*radius-212*f*amp;
   if(i&&front===(sin(b)>0)){
    const strength=sin(f*PI)*amp;
    c.save();c.globalAlpha*=strength*(front?.85:1);
    line(c,px,py,xx,yy,ink[k][1]+"a7",17*strength+1);
    line(c,px,py,xx,yy,ink[k][2],6*strength+1);
    if(!lite){
     line(c,px,py,xx,yy,ink[k][3],1.7);
     if(i%4===0)glint(c,xx,yy,9*amp,ink[k][3]);
    }
    c.restore();
   }
   px=xx;py=yy;
  }
 }
 c.restore();
}

// The saya clicks at .81. Only the thin draw line is visible before that
// beat. The five petals then open around the delayed wound, not the hero.
function cherry242(c,x,y,u,d){
 const v=(u-.8)/.428;if(v<0||v>=1)return;
 const radius=136*(1-(1-v)**4);
 c.save();c.translate(x,y);c.rotate(d*(.17+v*.48));
 c.globalAlpha*=windowed(v,0,.109,.52,.97)*.93;
 glow(c,6,0,0,radius,.6);
 for(let j=0;j<5;j++){
  c.rotate(TAU*.2);
  const h=radius,w=.64*h;
  c.beginPath();c.moveTo(0,0);
  c.bezierCurveTo(-w,-.39*h,-w*.66,-1.03*h,-w*.18,-h);
  c.lineTo(0,-.88*h);c.lineTo(.18*w,-h);
  c.bezierCurveTo(.66*w,-1.03*h,w,-.39*h,0,0);
  c.fillStyle="#b11f6946";c.fill();stroke(c,"#ffb2d3",2.8);
  if(!lite){
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-.21*w,-.58*h,0,-.75*h);stroke(c,gold,1.3);
   glint(c,0,-.78*h,7,white);
   ray(c,6,0,-.82*h,-PI*.5,.96*h,.35*h);
  }
 }
 c.restore();
}

// Low sunlight on suspended chunks of basalt. A full charge levitates
// the stones; there is deliberately no new camera motion in the draw pass.
function basalt242(c,x,y,charge,age){
 const lift=ease(charge,.28,.92);
 if(lift<.001)return;
 const n=lite?5:11;
 c.save();c.translate(x,y);
 for(let i=0;i<n;i++){
  const a=i*TAU/n+.32,dist=64+61*cos(i*1.684)**2;
  const xx=cos(a)*dist,yy=sin(a)*dist*.36,h=(24+27*sin(4*i)**2+5*sin(age*8+2*i))*lift;
  const s=lift*(.53+.64*cos(i*6.91)**2);
  oval(c,xx,yy,11*s,3*s,"#6a263e95");
  if(!lite&&h>22)ray(c,7,xx,yy-h,-PI*.5,h,14);
  c.save();c.translate(xx,yy-h);c.rotate(a+age*1.54);c.scale(s,s);
  c.beginPath();c.moveTo(-9,0);c.lineTo(0,-15);c.lineTo(12,0);c.lineTo(6,12);c.lineTo(-6,11);c.closePath();
  c.fillStyle="#381830";c.fill();stroke(c,ink[7][2],1.7);
  c.beginPath();c.moveTo(-8,0);c.lineTo(0,-15);c.lineTo(5,-1);c.lineTo(-3,7);c.closePath();
  c.fillStyle="#aa4938";c.fill();
  line(c,-7,0,4,-2,gold,1.8);
  c.restore();
 }
 c.restore();
}
