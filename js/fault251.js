// 霸王破阵 · world-space impact. Ground fissures stay still as the two
// pressure fronts pass. Only the fragments above them obey ballistic motion.
import {gold,white,glow,glint,line,stroke,ring,oval,ray,ease,windowed,TAU} from "./flowInk241.js";
const {sin,cos,min,max,abs}=Math;

function basalt(c,x,y,r,a,hot,lite){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
 c.beginPath();c.moveTo(-.81,.55);c.lineTo(-.57,-.68);c.lineTo(.06,-1.24);
 c.lineTo(.72,-.27);c.lineTo(.52,.64);c.lineTo(-.24,.97);c.closePath();
 c.fillStyle="#241730";c.fill();stroke(c,"#35142b",.13);
 c.beginPath();c.moveTo(-.81,.55);c.lineTo(-.57,-.68);c.lineTo(.06,-1.24);
 c.lineTo(-.14,.18);c.closePath();c.fillStyle=hot?"#ab4140":"#5a3952";c.fill();
 c.beginPath();c.moveTo(-.8,.55);c.lineTo(-.14,.18);c.lineTo(.72,-.27);
 c.lineTo(.52,.64);c.lineTo(-.24,.99);c.closePath();c.fillStyle=hot?"#f25b28":"#8a3e3f";c.fill();
 if(r>16&&!lite){
  // Chipped obsidian planes catch the cooling lava reflected from below.
  c.beginPath();c.moveTo(-.54,-.67);c.lineTo(.05,-1.19);c.lineTo(-.34,-.29);
  c.lineTo(-.52,.13);c.closePath();c.fillStyle=hot?"#f26e3f":"#87586a";c.fill();
  c.beginPath();c.moveTo(.1,-1.03);c.lineTo(.68,-.27);c.lineTo(.36,-.2);
  c.lineTo(.15,-.46);c.closePath();c.fillStyle="#48203a";c.fill();
  c.beginPath();c.moveTo(-.15,.18);c.lineTo(.53,.61);
  c.lineTo(.07,.73);c.lineTo(-.32,.58);c.closePath();
  c.fillStyle=hot?"#aa2423":"#4e192f";c.fill();
  c.beginPath();c.moveTo(-.68,.03);c.lineTo(-.22,-.29);c.lineTo(-.05,-.23);
  c.lineTo(.02,-.58);c.lineTo(.38,-.64);
  c.moveTo(-.22,-.29);c.lineTo(-.16,.14);c.lineTo(.18,.37);c.lineTo(.48,.31);
  stroke(c,"#64142d",.088);stroke(c,hot?"#ffa338":"#cb4b2e",.048);
  if(hot)stroke(c,"#fff0af",.014);
  line(c,-.53,-.68,.06,-1.24,hot?"#ffdf8c":"#bd7161",.035);
 }
 if(hot){
  line(c,-.8,.55,-.14,.18,"#ffbe50",.16);
  if(!lite)line(c,-.14,.18,.72,-.27,white,.095);
 }
 c.restore();
}
// Shoulder of the greatsword heats from pommel towards the tip in 3 steps.
export function mantle251(c,len,h,lite){
 const end=len*(.39+.81*h),w=(.07+.065*h)*len;
 c.save();c.globalAlpha*=.79*ease(h,.04,.33);
 for(let d=-1;d<=1;d+=2){
  c.save();c.scale(1,d);
  c.beginPath();c.moveTo(len*.13,-.44*w);c.lineTo(end*.78,-w);
  c.lineTo(end,0);c.lineTo(end*.77,-.66*w);c.closePath();
  c.fillStyle=h>.85?"#fff6b4":"#f67a28";c.fill();stroke(c,"#ff9e38",1.5);
  if(!lite)ray(c,7,end*.83,-.83*w,0,end*.72,w*1.5);
  c.restore();
 }
 if(h>.85)glint(c,end,0,17,gold,1.35);
 c.restore();
}
export function pressure251(c,x,y,h,t,lite){
 if(h<.048)return;
 c.save();c.translate(x,y);c.scale(1,.37);
 const alpha=c.globalAlpha;
 glow(c,7,0,0,26+99*h,.28+.44*h);
 for(let i=0;i<(lite?5:9);i++){
  const a=i*2.4+.32,r=60+46*sin(1.25*i)**2;
  const z=2.6*sin(t*43+6*i)*(1-h),v=10+17*ease(h,.09,.64);
  c.save();c.rotate(a);c.globalAlpha=alpha*min(1,5*h);
  c.beginPath();c.moveTo(r-v+z,0);c.lineTo(r+z,6);c.lineTo(r+v*.55+z,-2);
  stroke(c,"#501b34",4.1);stroke(c,h>.83?gold:"#ff7e34",2.1);
  c.restore();
 }
 c.restore();
}
function seam(c,j,len,heat,width,lite){
 // Six unequal bevels and a fork. Growth follows the outer shock.
 const bend=sin(1.53*j)>0?1:-1,s=9+6*cos(j*.98);
 c.save();c.scale(1,bend);
 c.beginPath();c.moveTo(0,0);c.lineTo(.25*len,s*.41);
 c.lineTo(.37*len,-s);c.lineTo(.46*len,-s*.43);
 c.lineTo(.58*len,-s*1.63);c.lineTo(.64*len,-s*.78);
 c.lineTo(.76*len,s*.5);c.lineTo(.83*len,-s*.76);
 c.lineTo(len,0);c.lineTo(.83*len,-s*.33);c.lineTo(.77*len,s*1.28);
 c.lineTo(.58*len,-s*.57);c.lineTo(.46*len,s*.67);
 c.lineTo(.37*len,s*.37);c.lineTo(.25*len,s*1.7);c.closePath();
 c.fillStyle="#271632";c.fill();stroke(c,"#602133",width);
 c.beginPath();c.moveTo(0,0);c.lineTo(.26*len,s);c.lineTo(.37*len,0);
 c.lineTo(.46*len,s*.04);c.lineTo(.58*len,-s*1.1);
 c.lineTo(.76*len,s*.88);c.lineTo(.83*len,-s*.51);c.lineTo(len,0);
 if(!lite){
  c.moveTo(.58*len,-s*1.1);c.lineTo(.62*len,-s*2.28);c.lineTo(.75*len,-s*2.91);
 }
 stroke(c,"#bb3626",width*1.4);
 if(heat>.02){
  c.globalAlpha*=heat;
  stroke(c,"#ff8b1a",width*1.6);stroke(c,"#ffef98",width*.73);
  if(!lite)stroke(c,white,width*.33);
 }
 c.restore();
}
function aftershock(c,age,r,dir,seed,lite,front,second){
 if(age<0||age>=.61)return;
 const v=age/.61,peak=1-ease(age,.02,.18);
 c.save();c.globalAlpha*=1-ease(v,.52,.99);
 if(!front){
  const wave=r*(.12+1.1*(1-(1-v)**4));
  glow(c,7,0,-3,wave*1.3,.8*(1-v),.39);
  ring(c,0,0,wave,wave*.36,"#fa682d",10*(1-v));
  ring(c,0,0,wave,wave*.36,"#fff3b0",3.8*(1-v));
  if(!lite)ring(c,0,0,wave*.9,wave*.35,gold,1.6);
 }else if(peak>.01){
  glow(c,8,0,-28,r*.55,.75*peak);
  glint(c,0,-31,peak*51,white,second?1.83:.5);
 }
 for(let i=0;i<(lite?9:24);i++){
  const f=cos(i*7.47+seed),z=sin(i*2.78+seed);
  if((z>.55)!==front)continue;
  const d=(i%2?dir:-dir),speed=.54+.39*f*f;
  const q=v*(1+.51*z*z);if(q>=1)continue;
  const px=d*r*(.13+speed*q),py=z*35;
  const h=r*(.28+.52*abs(z))*4*q*(1-q);
  if(i%3===1){
   const size=(.52+.5*speed)*(front?11:16)*(1-.43*q);
   oval(c,px,py,size*.98,size*.32,"#40183368");
   basalt(c,px,py-h,size,f*5+d*6*q,q<.55,lite);
  }else{
   const angle=Math.atan2((2*q-1)*2,d*speed);
   if(!lite)ray(c,7,px,py-h,angle,27+18*speed,10);
   line(c,px,py-h,px-8*cos(angle),py-h-8*sin(angle),i%2?gold:white,2.2);
  }
 }
 c.restore();
}
export function fault251(c,e,u,dir,lite,front,wide,finish=false){
 const r=wide?232:183,t=finish?u:u*e.max;
 if(!front){
  const first=ease(t,0,.133),second=ease(t,.265,.41);
  const heat=1-ease(t,.33,.77),n=10;
  c.save();c.scale(1,.39);
  for(let i=0;i<n;i+=lite?2:1){
   const p=i*TAU/n+sin(3*i+e.seed)*.15,len=r*(.63+.45*cos(i*1.51)**2)*(.66*first+.34*second);
   if(len<3)continue;
   c.save();c.rotate(p);seam(c,i,len,heat,3+2*sin(i),lite);c.restore();
  }
  c.restore();
  if(t>.26){
   for(let i=0;i<(lite?4:8);i++){
    const v=t-.26-.028*(i>>1),h=windowed(v,0,.09,.12,.44);
    if(h<.001)continue;
    const d=i%2?dir:-dir,x=(.28+.146*(i>>1))*r*d,y=8*sin(4*i);
    const radius=(wide?48:38)*h*(.83+.17*cos(5*i+e.seed))*(1-.033*i);
    c.save();c.translate(x,y);c.scale(.9,1.48+.25*sin(2.27*i));
    basalt(c,0,-radius*.59,radius,d*(.16+i*.062),v<.27,lite);c.restore();
    glow(c,7,x,y,2.2*radius,.76,.37);
   }
  }
 }
 aftershock(c,t-.095,r*.75,dir,e.seed,lite,front,false);
 aftershock(c,t-.265,r,dir,e.seed+5,lite,front,true);
}
