// Staff magic. The field and hunt supply their own transform and intensity.
// Only the combat clock drives these shapes, including the airborne debris.
import {TAU,sat,ease,windowed,ink,white,gold,glow,stroke,line,glint,gem,ray,ring,oval} from "./flowInk241.js";
import {skills241} from "./flowData241.js";
const {sin,cos,PI,abs,min,max,atan2,hypot,sqrt}=Math;
const palette=[3,4,5,9,2,0,7,6,5], forbidden=[4,5,3];
const sizes=[165,240,142,210,250,183,192,206,182];
const points=[3,6,5,8,7,12,4,10,6];

// Angular sigils reside below the actors, inside an interrupted gold rim.
// There is a separate petal count, weave and rotation for every rune order.
function circle(c,id,u,r,k,n,lite){
 const op=windowed(u,0,.075,.58,.89);
 if(op<.002)return;
 c.save();c.globalAlpha*=op;c.scale(1,.36);
 c.rotate((id%2?1:-1)*(.29*u+ease(u,0,.19)*.33));
 const p=ink[k],step=TAU/n;
 glow(c,k,0,0,r*1.3,.45);
 ring(c,0,0,r,r,p[0],4.8);
 ring(c,0,0,r,r,p[2],2.1);
 if(!lite){
  c.beginPath();
  const d=step*(id%3===0?1.5:1),b=r*(.73+.05*(id%4));
  for(let i=0;i<n;i++){
   const a=i*step,x=r*cos(a),y=r*sin(a);
   c.moveTo(x,y);c.lineTo(b*cos(a-d),b*sin(a-d));
   c.lineTo(b*cos(a+d),b*sin(a+d));c.closePath();
  }
  stroke(c,p[1],2.3);stroke(c,p[3],.9);
 }
 for(let i=0;i<n;i++){
  c.rotate(step);
  if(!lite){
   c.beginPath();c.arc(0,0,r*1.048,.06,step*.83);stroke(c,gold,1.5);
   gem(c,0,r,13,p[0],.52);
  }
  gem(c,0,r,lite?6:10,i%2?gold:p[2]);
  if(!lite)gem(c,0,r,5,white);
 }
 c.restore();
}

// Let the splinters retain momentum through hit stop. Two colours on
// rotating slivers pick up the changing incidence of the key light.
function debris(c,k,t,r,seed,lite){
 if(t<0||t>=1)return;
 const a=c.globalAlpha,ice=k===4;
 for(let j=0;j<(lite?5:18);j++){
  const phase=j*2.39996+seed;
  const v=t-.092*cos(phase*1.86)**2;
  if(v<=0)continue;
  const x=cos(phase)*r*v*(1.5-v*.43);
  const y=r*(sin(phase)*v*.47-v*(1-v)*(1.3+1.73*cos(phase*2.6)**2));
  c.globalAlpha=a*windowed(v,0,.064,.47,.97);
  const l=(ice?14:10)*(1-.68*v)*(1+.37*sin(phase*7));
  if(j%5===0)glint(c,x,y,l,white);
  else if(ice){
   c.save();c.translate(x,y);c.rotate(phase+v*8.8);
   gem(c,0,0,l,"#397ad6",.41);
   gem(c,-.76,0,l*.88,cos(phase+v*13)>0?white:"#7ceafe",.3);c.restore();
  }else{
   const dx=cos(phase)*l,dy=sin(phase)*l*.38-(1-2*v)*l;
   line(c,x,y,x-dx,y-dy,ink[k][1],3.6);
   line(c,x,y,x-dx,y-dy,j%2?gold:ink[k][3],1.53);
  }
 }
 c.globalAlpha=a;
}

// Amber molten channels run between rotating dark plates. The tongues
// trailing the stone curl independently, instead of scaling with its spin.
function comet(c,x,y,a,r,t,lite,small=false){
 c.save();c.translate(x,y);c.rotate(a);
 glow(c,7,-r*.75,0,3.42*r,.66,.64);
 ray(c,3,r*.47,0,0,r*6.47,r*2.44);
 if(!lite)for(let j=0;j<6;j++){
  const d=j%2?1:-1,y0=d*(.4+.099*j)*r;
  const f=sin(t*37+j*1.94),l=r*(3.48+.73*f+.49*(j%3));
  c.beginPath();c.moveTo(.32*r,y0);
  c.bezierCurveTo(-r*1.2,y0*1.77,-l*.46,y0*(f-.7),-l,y0*(1.39+f));
  c.quadraticCurveTo(-l*.38,y0*(f-.4),-.47*r,y0*.72);
  c.closePath();c.fillStyle=j<2?"#fff4a3":j<4?"#ff8717":"#ff481bc7";c.fill();
  const v=(t*3+j*.37)%1;
  glint(c,-l*v,y0*(1.44+sin(v*9+j)*.54),r*(.19-.14*v),gold);
 }
 c.rotate(t*4.9);
 oval(c,0,0,r,r,"#a52417");
 oval(c,0,0,.9*r,.9*r,"#ff8e17");
 oval(c,0,0,.77*r,.77*r,"#fff8a4");
 // Small meteors always use the four-plate silhouette. Keep the angular
 // speed and individual plate phases of the larger meteor on both paths.
 for(let i=0;i<(small?4:7);i++){
  c.rotate(small?PI/2:TAU/7);
  if(lite&&!small&&(i===1||i===4||i===6))continue;
  const f=r*(.37+.13*sin(t*15+3*i)),d=small?.73:.41;
  c.beginPath();c.moveTo(f,.06*r);c.lineTo(.62*r,-r*d);
  c.lineTo(.95*r,-r*d*.44);c.lineTo(r,.11*r);
  c.lineTo(.75*r,r*d*.83);c.closePath();
  c.fillStyle=i%2?"#411938":"#692131";c.fill();stroke(c,"#ff6611",1.6);
  if(!lite)line(c,.62*r,-d*r,.87*r,-d*r*.48,"#ffdfa0",1.52);
 }
 glow(c,3,0,0,r*1.36,.56);glint(c,0,0,r*.51,white,.31);
 c.restore();
}
function eruption(c,x,y,t,r,seed,lite){
 if(t<=0||t>=1)return;
 c.save();c.translate(x,y);
 const rise=ease(t,0,.29);
 glow(c,3,0,-15,r*1.1,1-ease(t,.13,.73),.47);
 const a=c.globalAlpha;
 c.globalAlpha*=1-ease(t,.24,.9);
 for(let i=0;i<(lite?4:8);i++){
  const angle=seed+i*2.39996;
  const px=cos(angle)*r*rise,py=sin(angle)*r*.34*rise;
  const jx=px*.52+7*sin(i),jy=py*.4+6*cos(i*6.75);
  c.beginPath();c.moveTo(0,0);c.lineTo(jx,jy);c.lineTo(px*.68,py*.56);
  c.lineTo(px,py);stroke(c,"#731234",6);stroke(c,"#ff5c18",3.2);stroke(c,gold,1.43);
  if(i%2===0){
   const h=r*sin(PI*sqrt(t))*(.49+.53*cos(i)**2);
   c.beginPath();c.moveTo(jx-16,jy);
   c.bezierCurveTo(jx-9,jy-h*.64,jx+25,jy-h*.51,px,jy-h);
   c.quadraticCurveTo(jx+29,jy-h*.34,jx+12,jy);
   c.closePath();c.fillStyle="#ff5519ca";c.fill();
   ray(c,8,jx,jy,PI*.5+.16,h*.73,31);
  }
 }
 c.globalAlpha=a;
 debris(c,3,t,r*1.11,seed,lite);
 glint(c,0,-13,(1-ease(t,.09,.52))*35,white,1.97);
 c.restore();
}

// Shear the interior highlight separately from the silhouette so that a
// moving refraction sweeps over the frozen face before the surface breaks.
function prism(c,x,y,ang,h,w,t,lite,fire=false){
 if(h<2)return;
 c.save();c.translate(x,y);c.rotate(ang);
 const p=ink[fire?3:4],k=.56+.14*cos(11*t+ang*2);
 c.beginPath();c.moveTo(-.74*w,0);c.lineTo(-w,-.59*h);c.lineTo(.16*w,-h);
 c.lineTo(w,-h*.69);c.lineTo(.79*w,-.14*h);c.lineTo(.25*w,0);c.closePath();
 c.fillStyle=p[1];c.fill();stroke(c,p[0],2.1);
 c.beginPath();c.moveTo(-.74*w,0);c.lineTo(-w,-h*.59);c.lineTo(.16*w,-h);
 c.lineTo(w*.21,-h*.34);c.closePath();c.fillStyle=p[2];c.fill();
 c.beginPath();c.moveTo(-w,-h*.59);c.lineTo(.16*w,-h);c.lineTo(.16*w,-h*.48);
 c.fillStyle=p[3];c.fill();
 if(!lite){
  c.beginPath();c.moveTo(.16*w,-h);c.lineTo(w,-.69*h);c.lineTo(.83*w,-h*.4);
  c.lineTo(.16*w,-h*.48);c.fillStyle=fire?"#ffe254":"#88baff";c.fill();
  c.beginPath();c.moveTo(-.91*w,-h*.29);c.lineTo(.16*w,-h*.48);
  c.lineTo(.79*w,-h*.14);c.lineTo(.23*w,-h*.23);
  c.fillStyle=fire?"#ff5326":"#8058d9";c.fill();
  c.beginPath();c.moveTo(w*.79,-h*k);c.lineTo(-w*.67,-h*(k-.21));
  c.lineTo(.11*w,-h*(k-.44));c.fillStyle="#ffffff88";c.fill();
  line(c,.16*w,-h,.24*w,-h*.06,white,1.16);
  line(c,.16*w,-h,w,-h*.69,white,1.36);
  glow(c,fire?3:4,0,-h*.24,w*3,.54);
 }
 line(c,-w,-h*.59,.16*w,-h,white,1.99);
 glint(c,.16*w,-h,3+4*k,white);
 c.restore();
}

function frost(c,u,r,n,lite,front){
 const base=c.globalAlpha;
 for(let i=0;i<n;i+=lite?2:1){
  const a=TAU*(i+.45)/n;
  if((sin(a)>0)!==front)continue;
  const t=u-.016*(i%5),s=ease(t,0,.18)*(1-ease(t,.56,.89));
  if(!s)continue;
  c.globalAlpha=base*(front?.65:1)*windowed(t,0,.065,.53,.86);
  const h=(front?62:134)*(.88+.24*sin(5.31*i))*s;
  prism(c,r*.72*cos(a),r*.29*sin(a),.51*cos(a),h,h*.22,t,lite);
 }
 c.globalAlpha=base;
 if(front)debris(c,4,(u-.51)*2.11,r,11,lite);
 else glow(c,4,0,-21,r,.63*windowed(u,0,.16,.31,.75),.56);
}

// Violet leaders first travel out along the rim, then jump inward to
// the victim. All contact points remain fixed as the current oscillates.
function arc(c,x,y,tx,ty,seed,t,lite,w=2,fire=false,count=18){
 const dx=tx-x,dy=ty-y,len=hypot(dx,dy);
 if(len<2)return;
 // Short links between pillars use seven segments even on the full path.
 const sparse=lite&&count===18,mag=min(16,len*.11);
 c.beginPath();c.moveTo(x,y);
 for(let j=sparse?2:1;j<count;j+=sparse?3:1){
  const f=j/count,d=mag*sin(f*PI)*(sin(j*31.97+seed)+.55*cos(seed*3+j*7.1)+sin(t*44+j)*.34);
  const px=x+dx*f+d*dy/len,py=y+dy*f-d*dx/len;
  c.lineTo(px,py);
  if(!lite&&j%5===4){
   const s=sin(seed+j)>0?-1:1;
   c.lineTo(px+s*dy*.064,py-s*dx*.064);
   c.lineTo(px+s*dy*.047+dx*.056,py-s*dx*.047+dy*.056);
   c.lineTo(px+s*dy*.15+dx*.098,py-s*dx*.15+dy*.098);c.moveTo(px,py);
  }
 }
 c.lineTo(tx,ty);
 if(!lite)stroke(c,fire?"#cd211349":"#571eb747",w*7.6);
 stroke(c,fire?"#7a221f":"#310954",w*3.52);
 stroke(c,fire?"#ff9929":"#a45dfb",w*2.57);
 stroke(c,fire?"#fff3b1":"#f8e6ff",w);
}
function discharge(c,x,y,d,t,seed,lite,front){
 if(t<-.09||t>.31)return;
 c.save();c.translate(x,y);
 const u=windowed(t,-.09,0,.034,.31);
 c.globalAlpha*=u;
 if(!front){
  glow(c,5,0,-22,98,.64,.62);
  if(!lite)for(let s=-1;s<=1;s+=2){
   arc(c,0,-21,118*s,-19+11*cos(seed),seed+s,t,true,1.09,false,7);
   glint(c,118*s,-19+11*cos(seed),12);
  }
 }else{
  const h=317;
  ring(c,d,-h,32,11,gold,1.24);
  gem(c,d,-h,22,"#220852",.65);gem(c,d,-h,17,"#b078ff");
  glint(c,d,-h,16);glow(c,5,d,-h,64,.61);
  arc(c,d,-h,0,-24,seed,t,lite,1.39+1.39*u);
  glint(c,0,-24,32*u,white,1.37);
 }
 c.restore();
}

function prison(c,t,front,lite,seed,long){
 const r=(long?147:123)*(.44+.56*ease(t,0,.14));
 const age=long?t*1.55-.18:t*1.22-.12;
 const alpha=c.globalAlpha;
 const hit=max(0,min(5,Math.floor(age/.19)));
 const open=windowed(t,0,.072,.68,.92);
 for(let j=0;j<6;j++){
  const a=j*PI/3-.58+t*.49;
  if((sin(a)>0)!==front)continue;
  const x=r*cos(a),y=r*.33*sin(a),h=(long?251:177)*ease(t,0,.118);
  const beat=long?age-.19*j:age-.148*j;
  const strength=windowed(beat,-.068,0,.074,.29);
  const yy=y-h,xx=x*1.08;
  c.globalAlpha=alpha*open*(.61+.39*strength)*(front?.72:1);
  if(!lite)arc(c,xx,yy,1.08*r*cos(a+PI/3),r*.33*sin(a+PI/3)-h,seed+j,t,true,1.15,false,7);
  arc(c,x,y,xx,yy,seed+j*13,t,lite,.91+strength*.71);
  gem(c,x,y,11,gold);gem(c,xx,yy,19,"#150537",.65);gem(c,xx,yy,16,"#9655eb");
  glint(c,xx,yy,9+12*strength);glow(c,5,xx,yy,58,.36+strength*.43);
  if(strength>.01){
   c.globalAlpha=alpha*strength;
   arc(c,xx,yy,0,-33,seed+j*4,t,lite,2.54);
   glow(c,5,0,-33,115,.7);
   glint(c,0,-33,24,white,1.46);
  }
 }
 c.globalAlpha=alpha;
 if(!front&&!lite){
  const angle=hit*PI/3-.58+t*.49;
  glow(c,5,r*cos(angle),r*.33*sin(angle),87,open*.5,.39);
 }
}

export function staffCast251(c,s,x,y,p,front,lite,scale){
 const tx=s.tx,ty=s.ty,r=s.radius;
 if(s.slot===0){
  if(front){
   if(p<.68){
    const q=ease(p,.06,.58),dx=tx-x,dy=ty-34-y+51*scale;
    c.save();c.globalAlpha*=windowed(p,0,.12,.57,.68);
    comet(c,x+dx*q,y-51*scale+dy*q-75*sin(PI*q),
     atan2(dy-75*PI*cos(PI*q),dx),21+6*q,p,lite);
    c.restore();
   }
  }else eruption(c,tx,ty,(p-.58)/.72,r,5,lite);
 }else if(s.slot===1){
  frostAt(c,tx,ty,(p-.215)*.97,r,11,lite,front);
 }else{
  const hits=s.beats||skills241[14].hits;
  for(let j=0;j<3;j++)discharge(c,tx+(j-1)*56,ty,63*(j-1),p-hits[j],j+12,lite,front);
 }
}
function frostAt(c,x,y,t,r,n,lite,front){
 c.save();c.translate(x,y);frost(c,t,r,n,lite,front);c.restore();
}

function shower(c,t,seed,front,lite,large){
 const n=large?3:lite?3:5;
 for(let j=0;j<n;j++){
  const age=large?t*1.55-.18-j*.19:t*1.22-.12-j*.092;
  if(age<-.19||age>.64)continue;
  const side=j%2?1:-1,offset=large?(j===2?0:side*53):sin(5*j+seed)*95;
  const y=cos(3.76*j+seed)*24;
  const r=large?(j===2?56:39):19;
  if(!front){
   if(age<.091){
    const fall=1-ease(age,-.19,.008);
    c.save();c.globalAlpha*=windowed(age,-.19,-.105,0,.091);
    comet(c,offset+side*fall*154,y-339*fall-.58*r,PI*.5+.428*side,r,t+j,lite||!large,!large);
    c.restore();
   }
   if(!large)eruption(c,offset,y,age/.36,66,seed+j,true);
  }else if(large){
   eruption(c,offset,y,age/.59,j===2?153:97,seed+j,lite||j!==2);
  }
 }
}

function astral(c,t,front,lite){
 const d=ease(t,.04,.27),r=155-125*d+123*ease(t,.35,.74);
 c.save();c.translate(0,-67);
 if(!front){
  oval(c,0,0,41,41,"#180728");ring(c,0,0,43,43,gold,1.71);
  glow(c,9,0,0,115,.64);
 }
 const a=c.globalAlpha;
 for(let j=0;j<3;j++){
  c.save();c.rotate(j*PI/3+t*1.41);
  const u=front?0:PI;
  c.beginPath();c.ellipse(0,0,r,r*.32,0,u,u+PI);
  stroke(c,ink[j+3][0],5);stroke(c,ink[j+3][2],2.1);
  const phase=9*t+j*2.1;
  if((sin(phase)>0)===front){
   const x=r*cos(phase),y=r*.32*sin(phase);
   glow(c,j+3,x,y,45,.74);glint(c,x,y,12,white);
  }
  c.restore();
 }
 if(front){
  c.globalAlpha=a*windowed(t,.08,.22,.34,.72);
  for(let j=0;j<(lite?4:11);j++){
   c.rotate(2.39996);
   ray(c,j%3+3,0,0,0,(j%2?132:206)*d,18);
  }
  glint(c,0,0,39,white,1.71);
 }
 c.restore();
}
function aurora(c,u,r,lite,front){
 c.save();c.translate(0,-47);
 for(let j=0;j<(lite?2:4);j++){
  if((j%2===1)!==front)continue;
  const p=ink[j===0?5:j===2?4:2];
  c.save();c.globalAlpha*=front?.64:.93;
  c.translate(0,-j*16);c.rotate(.21*cos(5*u+j));
  const dir=front?1:-1;
  for(let side=0;side<2;side++){
   c.beginPath();
   for(let b=0;b<=40;b++){
    const f=b>20?(40-b)/20:b/20,a=f*PI;
    const y=dir*r*sin(a)*.31+13*sin(a*3+u*8+j*2.8);
    const w=sin(a)*(side?4:38+14*sin(a*5-9*u));
    c.lineTo(r*cos(a),y-(b>20?w:0));
   }
   c.closePath();c.fillStyle=side?p[3]:p[1]+"a3";
   c.fill();
  }
  const f=PI*((u*1.8+.29*j)%1);
  const x=cos(f)*r,y=dir*r*sin(f)*.31+13*sin(f*3+u*8+j*2.8);
  glow(c,j===0?5:2,x,y,43,.74);glint(c,x,y,10);
  c.restore();
 }
 c.restore();
}
function dial(c,u,front,lite,seed){
 if(front){debris(c,4,(u-.57)*2.32,179,seed,lite);return;}
 const d=ease(u,0,.24),release=ease(u,.61,.92),r=100-16*d;
 c.save();c.translate(0,-98);c.rotate(-.14);c.globalAlpha*=1-release;
 oval(c,0,0,r,r,"#133573aa");ring(c,0,0,r,r,gold,2.14);
 ring(c,0,0,r-11,r-11,"#82e8ff",1.27);
 for(let j=0;j<12;j++){
  c.rotate(PI/6);
  gem(c,0,r-5+62*release,j%3?5:13,j%3?white:gold);
  if(!lite)line(c,0,r-21,7,r-25,gold,1.25);
 }
 const a=d*PI*1.72+release*3;
 ray(c,8,0,0,a,r*.92,12);ray(c,4,0,0,.41*a,r*.62,8);
 glint(c,0,0,18);c.restore();
}

export function runes251(c,e,u,lite,front){
 const id=e.n,k=palette[id],r=sizes[id];
 if(!front)circle(c,id,u,r*(.58+.42*ease(u,0,.21)),k,points[id],lite);
 switch(id){
  case 0:shower(c,u,e.seed,front,lite,false);break;
  case 1:frost(c,u,r,12,lite,front);break;
  case 2:
   for(let j=0;j<5;j++){
    const x=sin(3.83*j)*102;
    discharge(c,x,23*cos(3.83*j),x*.48,u*1.22-.12-j*.148,e.seed+11*j,lite,front);
   }
   break;
  case 3:astral(c,u,front,lite);break;
  case 4:aurora(c,u,r,lite,front);break;
  case 5:dial(c,u,front,lite,e.seed);break;
  case 6:
   for(let j=-2;j<=2;j++){
    if((j%2===0)!==front)continue;
    const t=(u-(2-abs(j))*.096)*1.5;
    if(t<=0||t>=1)continue;
    const x=j*61,h=(206-49*abs(j))*sin(PI*sqrt(t));
    c.save();c.globalAlpha*=1-ease(t,.5,1);
    ray(c,3,x,0,PI*.5,h,77);
    arc(c,x,0,x+27,-h,e.seed+j,t,lite,2.13,true);
    c.restore();
   }
   break;
  case 7:{
   const n=12;
   for(let i=0;i<n;i++){
    // Three ice/fire pairs. Dropping every other point would turn all six to fire.
    if(lite&&(i%4===1||i%4===2))continue;
    const a=TAU*(i+.5)/n+u*.57;if((sin(a)>0)!==front)continue;
    const d=ease(u,.02,.27),h=(front?76:148)*(.25+.75*d);
    prism(c,cos(a)*21,sin(a)*9,cos(a)*d*1.28,h*.97,h*.23,u,lite,i%2===0);
   }
   if(front)debris(c,4,(u-.49)*1.99,154,e.seed,lite);
   break;
  }
  case 8:prison(c,u,front,lite,e.seed,false);break;
 }
}

export function calamity251(c,e,u,lite,front){
 const v=e.n,seed=e.seed;
 if(!front)circle(c,v,u,v===0?247:196,forbidden[v],v===2?9:6,lite);
 if(v===2)shower(c,u,seed,front,lite,true);
 else if(v===1)prison(c,u,front,lite,seed,true);
 else for(let j=0;j<4;j++){
  const age=u*1.55-.18-j*.19;
  if(age<-.073||age>.72)continue;
  if(front){
   debris(c,4,(age-.18)/.48,106+j*32,j+seed,true);
   glint(c,0,-43,windowed(age,-.04,0,.051,.18)*32,white,1.43);
  }else{
   const f=windowed(age,-.073,.041,.24,.59),h=(161-15*j)*f;
   if(h<2)continue;
   for(let s=-1;s<=1;s+=2){
    const x=s*(46+49*j),y=sin(j*4)*18;
    prism(c,x,y,s*(.19+.14*j),h,h*.19,age,lite);
    if(!lite)prism(c,x-s*19,y+9,s*(.06+.09*j),h*.6,h*.093,age,true);
    glow(c,4,x,y,78,.64*f,.43);
   }
  }
 }
}

// Same spell ink for the vertical relay in Element Collapse and the
// point-to-point discharge converging on a finisher. The latter already
// inherits the opacity envelope of its parent.
export function stormLink251(c,x,y,tx,ty,seed,age,lite,width=0){
 c.save();
 if(width===0){
  c.globalAlpha*=windowed(age,.51,.57,.66,.87);
  ring(c,x,y,47,14,gold,1.41);
  glow(c,5,x,y,52,.73);
  glint(c,x,y,17);
 }
 arc(c,x,y,tx,ty,seed,age,lite,width||2.35);
 c.restore();
}
