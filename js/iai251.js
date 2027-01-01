// Moon sabre · the marks, suspended petals and reflections run on combat
// time. All five passes are decorative and read the original hit schedule.
import {TAU,white,gold,ease,sat,windowed,glow,glint,stroke,line,oval,ring,phantom} from "./flowInk241.js";
import {skills241} from "./flowData241.js";
const {PI,cos,sin,abs,min,max,atan2,sqrt}=Math;
const rose="#ff9bc9",ice="#abe9ff",night="#271948",petal="#ffe4ef";
let lunar=null,twilight=null;

// One translucent porcelain disc at load. Four scales of value noise break
// the shores of the lunar seas. There is no canvas allocation in draw.
function salt(x,y){
 let a=Math.imul(x,16777619)^Math.imul(y,123457);
 a=Math.imul(a^(a>>>16),0x45d9f3b);
 return ((a^(a>>>16))&65535)/65535;
}
function sea(x,y){
 const i=x|0,j=y|0,s=ease(x-i),t=ease(y-j);
 return (1-t)*((1-s)*salt(i,j)+s*salt(i+1,j))+t*((1-s)*salt(i,j+1)+s*salt(i+1,j+1));
}
export function prepareIai251(){
 if(lunar||!globalThis.document?.createElement)return;
 const tile=document.createElement("canvas");
 tile.width=tile.height=384;
 const c=tile.getContext("2d"),im=c?.createImageData?.(256,256);
 if(!im?.data||!c.putImageData)return;
 const rgba=im.data;
 for(let j=0,i=0;j<256;j++)for(let k=0;k<256;k++,i+=4){
  const x=(k-127.5)/128,y=(j-127.5)/128,r=sqrt(x*x+y*y);
  if(r>1)continue;
  const v=sea(k/56+4,j/53+2)*.59+sea(k/19,j/21)*.242+sea(k/8,j/9)*.126+sea(k/3,j/2)*.042;
  const dusk=sat(.22+.37*y-.16*x+.41*r*r),mare=ease(v,.445,.718)*(.45+.55*dusk);
  const rim=ease(r,.82,1),shadow=(1-rim)*(.69*dusk+.52*mare);
  rgba[i]=253-129*shadow+30*max(0,y);
  rgba[i+1]=255-107*shadow-20*rim;
  rgba[i+2]=255-21*shadow-16*rim;
  rgba[i+3]=244*sat(128*(1-r));
 }
 c.putImageData(im,64,64);
 c.translate(192,192);
 // A few grazing highlights on small impact craters.
 for(let i=0;i<38;i++){
  const t=i*2.4,r=109*sqrt(i/38),x=r*cos(t),y=r*sin(t),h=1.4+7*salt(i,38)**4;
  oval(c,x,y,h,h,"#503a9420");
  c.beginPath();c.arc(x,y,h,-.37,2.7);stroke(c,"#fffefa9a",1.1);
 }
 // A single bough intersects the rim, in front of the moonlight.
 c.beginPath();c.moveTo(-171,9);c.quadraticCurveTo(-121,-3,-114,-42);
 c.quadraticCurveTo(-94,-50,-88,-77);c.quadraticCurveTo(-59,-79,-39,-109);
 c.quadraticCurveTo(-65,-84,-94,-82);c.lineTo(-108,-57);
 c.lineTo(-125,-51);c.quadraticCurveTo(-130,-12,-171,9);
 c.fillStyle=night;c.fill();
 c.beginPath();c.moveTo(-98,-66);c.quadraticCurveTo(-97,-109,-129,-133);
 c.moveTo(-75,-84);c.quadraticCurveTo(-59,-70,-29,-83);
 c.moveTo(-122,-36);c.lineTo(-143,-51);c.lineTo(-151,-75);
 stroke(c,night,2.7);
 blossom(c,-107,-109,13);blossom(c,-89,-80,19);blossom(c,-65,-92,10);
 blossom(c,-112,-60,11);blossom(c,-47,-79,8);blossom(c,-144,-53,12);
 blossom(c,-39,-108,11);blossom(c,-133,-28,17);
 lunar=tile;
 // A local indigo penumbra around the moon keeps the edge legible in
 // bright clearings. Stars sit well outside the fighter's silhouette.
 const dusk=document.createElement("canvas");dusk.width=512;dusk.height=384;
 const sky=dusk.getContext("2d");if(!sky?.createRadialGradient)return;
 sky.translate(256,192);sky.scale(1.32,1);
 const g=sky.createRadialGradient(0,0,53,0,0,192);
 g.addColorStop(0,"#b7aeef74");g.addColorStop(.19,"#393075a3");
 g.addColorStop(.47,"#21164f8e");g.addColorStop(.8,"#2b226028");g.addColorStop(1,"#31236300");
 sky.fillStyle=g;sky.fillRect(-194,-192,388,384);
 for(let i=0;i<65;i++){
  const a=i*2.4,r=91+salt(i,17)*71;
  const x=r*cos(a),y=r*sin(a);
  if(i%6)oval(sky,x,y,.71,.93,"#fff4dbbc");
  else glint(sky,x,y,4+salt(i,6)*2.5,i%2?gold:ice,.56);
 }
 twilight=dusk;
}
function blossom(c,x,y,r){
 c.save();c.translate(x,y);c.rotate(y*.32);
 for(let i=0;i<5;i++){
  c.rotate(TAU/5);
  leaf(c,r,i%2===0,true);
 }
 oval(c,0,0,r*.21,r*.21,gold);c.restore();
}
function leaf(c,h,pale,lined){
 const w=h*.54;
 c.beginPath();c.moveTo(0,0);
 c.bezierCurveTo(-w,-h*.4,-w*.68,-h,-w*.16,-h);
 c.lineTo(0,-.85*h);c.lineTo(w*.16,-h);
 c.bezierCurveTo(w*.91,-.82*h,w*.52,-h*.23,0,0);
 c.fillStyle=pale?petal:rose;c.fill();
 if(lined)stroke(c,"#752663ab",.93);
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(w*.28,-h*.33,w*.08,-h*.74);
 c.quadraticCurveTo(-w*.61,-.48*h,0,0);
 c.fillStyle=pale?"#ff95c2":"#ed4f90";c.fill();
}
function cloud(c,x,y,w,depth){
 c.save();c.translate(x,y);c.scale(w,depth);
 c.beginPath();c.moveTo(-1,0);
 c.bezierCurveTo(-.22,-.09,-.58,-.72,-.24,-.46);
 c.bezierCurveTo(-.14,-1.12,.43,-.91,.44,-.32);
 c.quadraticCurveTo(.61,-.17,1,-.19);
 c.quadraticCurveTo(.36,.19,-1,0);
 c.fillStyle="#202056a1";c.fill();
 c.beginPath();c.moveTo(-1,0);c.quadraticCurveTo(-.05,-.06,.86,-.16);
 c.quadraticCurveTo(.18,.1,-1,0);c.fillStyle="#fee1f8";c.fill();c.restore();
}
function moon(c,x,y,r,d,t,strength,lite){
 if(strength<.004)return;
 c.save();c.translate(x,y);c.scale(d,1);c.globalAlpha*=strength;
 if(twilight)c.drawImage(twilight,-r*3.08,-r*2.31,r*6.16,r*4.62);
 glow(c,5,0,0,r*1.97,.43);
 oval(c,0,0,r+2,r+2,"#21214ecf");
 if(lunar)c.drawImage(lunar,-r*1.5,-r*1.5,r*3,r*3);
 else oval(c,0,0,r,r,"#dfd9ff");
 ring(c,0,0,r,r,"#fff6de",1.36);
 if(!lite){
  for(let i=0;i<2;i++){
   const a=.47*t+PI*i-.8;
   c.beginPath();c.arc(0,0,r+7,a,a+1.38);stroke(c,"#fff1cbba",1.12);
   glint(c,cos(a)*(r+7),sin(a)*(r+7),6,gold);
  }
  cloud(c,r*(.7-.31*t),.4*r,r*1.1,r*.24);
  cloud(c,r*(.98-.54*t),.54*r,r*.81,r*.12);
  cloud(c,r*(-.82+.22*t),.22*r,r*.83,r*.19);
 }
 c.restore();
}

// Notched petals roll on their long axes as the slipstream slows. A short
// hold in the counter leaves time for the bright cut to clear the target.
function petals(c,x,y,v,reach,count,d,lite){
 if(v<=0||v>=1)return;
 if(lite)count=min(5,count);
 const a=c.globalAlpha;
 for(let i=0;i<count;i++){
  const delay=.15*abs(sin(i*76.1));
  const t=sat((v-delay)/(1-delay));if(t<=0)continue;
  const angle=2.4*i-.41,drift=(1-(1-t)**3)*reach*(.55+.42*sin(31.45*i+2)**2);
  const px=x+d*(drift*cos(angle)+12*sin(angle+t*8)+17*t);
  const py=y+.53*drift*sin(angle)-86*t+133*t*t+6*cos(t*11+angle);
  c.save();c.globalAlpha=a*windowed(t,0,.07,.53,1);
  c.translate(px,py);c.rotate(angle+t*(1.77+i%6));
  c.scale(.16+.82*abs(sin(angle+t*8)),1);
  leaf(c,6+(i*13)%9,i%3!==1,!lite);c.restore();
 }
}


// One razor stroke with a dark cutout at its leading edge, an opalescent
// belly and a thin white reflection. Both ends taper to the same point.
function slash(c,x,y,angle,len,curve,width,v,lite,warm=false){
 if(v<=0||v>=1)return;
 const sweep=ease(v,0,.22),fade=1-ease(v,.18,1);
 c.save();c.translate(x,y);c.rotate(angle);
 c.globalAlpha*=windowed(v,0,.068,.31,1);
 const tip=len*(sweep-.5),back=len*(ease(v,.36,1)*.57-.5);
 const h=width*(.09+.91*fade),mid=(tip+back)*.5;
 const bend=curve*(.67+.33*sweep);
 for(let i=0;i<4;i++){
  const w=h*(i===0?1.37:i===1?.99:i===2?.61:.19);
  const k=bend+h*(i===0?0:i===1?-.07:i===2?-.24:-.42);
  c.beginPath();c.moveTo(back,0);
  c.quadraticCurveTo(mid,k-w,tip,0);
  c.quadraticCurveTo(mid,k+w,back,0);
  c.fillStyle=i===0?"#201338c4":i===1?"#584496":i===2?warm?rose:ice:white;
  c.fill();
 }
 glint(c,tip,0,(5+width*.71)*fade,white,.36);
 if(!lite){
  c.beginPath();c.moveTo(back,2);c.quadraticCurveTo(mid,bend+h*1.87,tip,0);
  stroke(c,warm?gold:petal,1.06);
  glow(c,warm?6:0,tip,0,h*3,.7);
  glow(c,warm?6:0,mid,bend*.47,len*.51,.47,.145);
 }
 c.restore();
}
function spark(c,x,y,v,d,lite){
 if(v<0||v>=1)return;
 c.save();c.translate(x,y);c.scale(d,1);c.globalAlpha*=1-ease(v,.17,1);
 const n=lite?5:17;
 for(let i=0;i<n;i++){
  const angle=sin(i*10.32)*1.88,dx=cos(angle),dy=sin(angle),r=(61+43*sin(i*23.7))*v;
  const l=(.54+.46*sin(7*i+1))*(.47+.53*(1-v))*38;
  const h=v*v*45;
  line(c,r*dx,r*dy+h,(r+l)*dx,(r+l)*dy+h,i%3===0?white:gold,i%2?1.02:2.19);
 }
 glow(c,8,0,0,63,.85);glint(c,0,0,31,white,.31);glint(c,0,0,5,gold,9);
 c.restore();
}
// A continuous cold line. It warms along its length before the delayed
// sheathing beat, then breaks outwards from the middle like slivers of ice.
function seam(c,x,y,a,len,warm,open,lite){
 const dist=len*.5;
 c.save();c.translate(x,y);c.rotate(a);
 for(let s=-1;s<=1;s+=2){
  c.save();c.scale(s,1);
  const start=dist*ease(open,0,.52);
  if(start<dist){
   line(c,start,0,dist,0,night,4);
   line(c,start,0,dist,0,warm>.45?rose:ice,2.4);
   if(!lite)line(c,start,0,dist,0,white,.9);
  }
  if(open>0){
   // Keep the moving ends of the fracture after the line has vanished.
   for(let i=lite?1:0;i<11;i+=lite?4:1){
    const t=sat(open*1.82-i*.046);
    if(!t||t>=1)continue;
    const dx=dist*(i+.5)/11+12*t,y=(i%2?1:-1)*t*(42+23*cos(i*9.32+s));
    c.save();c.translate(dx,y);c.rotate(t*3.2*sin(i+2*s));
    c.globalAlpha*=1-t;
    c.beginPath();c.moveTo(-9,0);c.lineTo(6,3);c.lineTo(11,-2);c.closePath();
    c.fillStyle=i%2?petal:ice;c.fill();c.restore();
   }
  }
  c.restore();
 }
 if(!open){
  const h=dist*(1-warm);
  glint(c,h,0,4+7*warm,white,1.73);glint(c,-h,0,5+6*warm,rose,1.82);
 }
 c.restore();
}
function artMix(f){
 const fx=f?.ascend?.fx;
 if(fx)for(let i=0;i<fx.length;i++){
  const e=fx[i];
  if(e.life>0&&e.kind==="art"&&e.w===4)
   return windowed(e.max-e.life,0,.067,e.max-.22,e.max);
 }
 return 0;
}
export function moon251(c,s,x,y,p,t,front,lite,scale,f){
 const d=s.dx<0?-1:1,a=atan2(s.dy,s.dx),h=46*scale;
 const beats=s.beats||skills241[16+s.slot].hits;
 const xx=s.x+s.dx*s.reach*.5,yy=s.y+s.dy*s.reach*.5-h;
 const clash=artMix(f),alpha=c.globalAlpha;
 if(clash)c.globalAlpha*=1-clash*(front?.37:.6);
 if(s.slot===0){
  if(!front){
   if(!lite)phantom(c,13,s.x,s.y,d,118*scale,-d*.12,.52*windowed(p,.08,.23,.36,.72));
   petals(c,xx,yy,p*.89,116,14,d,lite);
  }else{
   slash(c,xx,yy,a-.19*d,304,-64*d,16,(p-beats[0]+.104)/.71,lite);
   if(!lite)slash(c,xx,yy,a-.24*d,271,-71*d,4,(p-beats[0]+.041)/.47,lite,true);
  }
 }else if(s.slot===1){
  const ready=windowed(p,0,.19,.69,.82);
  if(!front){
   if(!s.parried)moon(c,x-d*19,y-h-26,57*scale,d,p,.75*ready,lite);
   glow(c,5,x,y,110*scale,ready*.58,.32);
   if(!lite)petals(c,x,y-h,p,95,9,d,lite);
  }else{
   const v=(p-beats[0]+.052)/.46;
   slash(c,x+d*40,y-h,a,s.parried?388:239,-136*d,19,v,lite,true);
   if(!s.parried)glint(c,x+d*23,y-37*scale,ready*(8+5*sin(6*p)),white);
  }
 }else if(s.slot===2){
  if(front){
   for(let i=0;i<beats.length;i++){
    const v=(p-beats[i]+.041)/.236,last=i===beats.length-1;
    const ang=a+d*(last?.09:sin(i*2.4+.72)*1.14)+(i%2?PI:0);
    slash(c,xx+13*cos(i*2.53),yy+sin(i*4.45)*25,ang,last?370:243,
     last?-109:47*cos(i*1.78),last?26:11,v,lite,i%2===0);
   }
  }else{
   petals(c,xx,yy,p*.89,168,24,d,lite);
   glow(c,6,xx,yy+h,142,windowed(p,0,.21,.75,.95)*.62,.36);
  }
 }else{
  const first=beats[0],last=beats[beats.length-1];
  const open=(p-last)/.43;
  if(!front){
   moon(c,s.x+d*42,s.y-(118+24*ease(p,0,.24))*scale,
     74*scale,d,p,.94*(1-clash)*windowed(p,0,.19,.56,.91),lite);
   if(!lite)for(let i=0;i<3;i++){
    const v=windowed(p,.30+i*.046,.35+i*.035,.42+i*.029,.67);
    phantom(c,i===0?13:i===1?9:2,s.x+s.dx*s.reach*i*.27,s.y+s.dy*s.reach*i*.27,
     d,115*scale,-.1*d,(.54-i*.12)*v);
   }
   glow(c,0,xx,yy+h,s.reach*.67,.58*windowed(p,.24,.44,.86,1.14),.23);
   petals(c,xx,yy,p*.76,215,19,d,lite);
  }else{
   const ready=windowed(p,.04,.29,.32,.41),click=windowed(p,last-.1,last,last+.015,last+.11);
   const light=max(ready,click),grip=x+17*d*scale,gy=y-39*scale;
   if(light>.001){
    glow(c,click?8:4,grip,gy,57,light);
    glint(c,grip,gy,16*light,white,.38);
    glint(c,grip,gy,4*light,click?gold:ice,9);
   }
   const power=windowed(p,first-.061,first,.88,1.06);
   if(power>0){
    c.save();c.globalAlpha*=power;
    seam(c,xx,yy,a,s.reach*1.13,ease(p,first,last),max(0,open),lite);
    c.restore();
   }
   for(let i=0;i<beats.length;i++){
    const v=(p-beats[i]+.032)/(i===0?.32:.45);
    slash(c,xx,yy,a+(i?i===1?-.14*d:.19*d:0),s.reach*(i?1.21:1.08),
     i?d*(i===1?32:-35):4,i?19:9,v,lite,i>0);
   }
   petals(c,xx,yy,open,186,21,d,lite);
  }
 }
 c.globalAlpha=alpha;
}

// The guard event only supplies a position. Emit a symmetric fan rather
// than guessing the direction of the attacker from a zero-length vector.
export function iai251(c,e,u,lite,front,final){
 if(final){
  // The empowered cast already lays down the actual cut and moon. Carry
  // a single blossom across the victim. Do not duplicate the strike.
  if(front){
   petals(c,0,-54,u,133,11,1,lite);
   return;
  }
  const r=38+83*ease(u,.24,.88);
  c.save();c.translate(0,-36);c.scale(1,.54);c.rotate(u*.47);
  c.globalAlpha*=windowed(u,.04,.24,.75,.99)*.61;
  if(!lite)glow(c,6,0,0,r*1.4,.7);
  for(let i=0;i<5;i++){
   c.rotate(TAU/5);
   c.beginPath();c.moveTo(0,0);
   c.bezierCurveTo(-.46*r,-.51*r,-.39*r,-r,-.11*r,-r);
   c.lineTo(0,-.9*r);c.lineTo(.11*r,-r);
   c.bezierCurveTo(.39*r,-r,.46*r,-.51*r,0,0);
   c.fillStyle="#8d265744";c.fill();stroke(c,rose,1.92);
   if(!lite)glint(c,0,-r,6,white);
  }
  c.restore();
 }else if(!front){
  moon(c,0,-97-39*ease(u,0,.3),55+e.n*6,1,u,1-ease(u,.45,1),lite);
  petals(c,0,-55,u,98,13,-1,lite);
 }else{
  spark(c,0,-52,u*1.47,1,lite);
  if(!lite)spark(c,0,-52,u*1.74,-1,lite);
 }
}
export function evade251(c,e,u,lite,front){
 if(front){
  glint(c,0,-44,19*(1-u),white,.37);
  if(!lite)petals(c,0,-45,u,75,8,1,false);
  return;
 }
 moon(c,0,-73-34*ease(u,0,.44),59,1,u,.84*windowed(u,0,.14,.31,1),lite);
 if(!lite)phantom(c,13,0,0,1,110,-.06,.58*(1-u));
}

// Three wounds on the queued impacts at 80 / 165 / 250 ms. A single
// counter cuts the lunar reflection in half. The halves slide apart.
export function stillMoon251(c,e,u,dir,lite,front){
 const age=u*e.max;
 if(front){
  for(let i=0;i<3;i++){
   const last=i===2,v=(age-.08-i*.085+.026)/(last?.395:.252);
   slash(c,0,-49,(dir<0?PI:0)+dir*(last?.012:i===0?-.52:.51),
    last?441:289,last?-27:i===0?-61:54,last?22:14,v,lite,i===1);
  }
  if(age>.25)petals(c,0,-43,(age-.25)/.494,187,16,dir,lite);
 }else{
  moon(c,-23*dir,-119-27*ease(u,.06,.47),82,dir,u,
   windowed(u,0,.093,.48,.89),lite);
  if(!lite){
   for(let i=0;i<2;i++){
    const v=(age-.02-.095*i)/.29;
    if(v<0||v>=1)continue;
    const s=i===0?dir:-dir;
    phantom(c,i===0?9:3,s*(ease(v,0,.54)*205-113),3-24*sin(v*PI),
     s,119,-s*.1,.36*windowed(v,0,.18,.44,1));
   }
  }
  // The broken reflection drifts open under the last slash.
  const drift=ease(age,.25,.58);
  c.save();c.globalAlpha*=windowed(u,.02,.13,.43,.85);
  glow(c,6,0,0,143,.76,.27);
  for(let i=-1;i<=1;i+=2){
   c.save();c.translate(i*drift*59,i*drift*9);c.scale(i,.23*i);
   c.beginPath();c.arc(0,0,94,-PI,0);
   c.fillStyle="#ffddf65a";c.fill();stroke(c,ice,2.4);
   c.restore();
  }
  c.restore();
 }
}
export function finishIai251(c,e,u,dir,sky,lite,front){
 const angle=sky?PI*.5-dir*.42:dir<0?PI+.045:-.045;
 const hit=sky?.137:.093;
 const sweep=ease(u,0,hit+.012);
 if(front){
  // The first hairline opens immediately on the execution's hit frame.
  slash(c,0,-51,angle,sky?384:468,0,10,(u+.044)*2.5,lite);
  slash(c,0,-51,angle-.27*dir,418,sky?95:-132,28,(u-hit+.035)*1.8,lite,true);
  if(!lite)slash(c,0,-51,angle-.31*dir,392,sky?128:-173,6,(u-hit+.012)*1.9,lite);
  petals(c,0,-61,u,182,21,dir,lite);
 }else{
  moon(c,-38*dir,-114-32*ease(u,0,.49),sky?106:88,dir,u,1-ease(u,.34,.84),lite);
  if(!lite)phantom(c,u<hit*.55?13:sky?10:3,dir*(sweep-.5)*(sky?97:231),
   -(sky?182:18)*(1-sweep),dir,134,-.12*dir,.54*(1-ease(u,hit,.43)));
  glow(c,5,0,0,158,.68*(1-u),.34);
 }
}
