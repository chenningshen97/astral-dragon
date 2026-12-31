// World-space effect pass shared by field, dojo and hunts. Events stay in the
// combat pool; curves are functions of age and seed, even during hit stop.
import {ink,baseInk,white,gold,TAU,sat,ease,windowed,glow,line,stroke,oval,ring,gem,glint,ray,blade,phantom} from "./flowInk241.js";
const {PI,cos,sin,min,max,abs,atan2,hypot,sqrt}=Math;
const HALF=PI*.5;
const hues=[3,4,5,9,2,0,7,6,5];
const noise=new Float32Array(256);
for(let i=0;i<256;i++)noise[i]=sin(1341.337*i+7.119)*.74+.26*cos(i*95.523);
const hash=i=>noise[i&255];
function stamp(c,image,x,y,a,w,h,v){
 if(!image||v<=0)return;
 c.save();c.translate(x,y);c.rotate(a);c.globalAlpha*=sat(v);
 c.drawImage(image,-w*.5,-h*.5,w,h);c.restore();
}

// The lightning roots never drift off the physical contact. Two offset
// return strokes reuse the trunk with different branch tips and thickness.
function bolt(c,k,seed,u,h,weight,lite){
 const width=weight*(1-.76*u),swim=sin(u*11+seed)*.13;
 const dx=h*.126*hash(seed),steps=lite?7:h>300?22:10;
 const p=ink[k],a=c.globalAlpha;
 c.beginPath();c.moveTo(0,0);
 for(let i=1;i<=steps;i++){
  const s=i/steps,z=s*h,base=seed+11*i;
  const x=dx*s+min(h*.11,68)*sqrt(s)*(hash(base)+swim*hash(base+27));
  const y=i===steps?-h:-z*(1+hash(base+2)*.32/i);
  c.lineTo(x,y);
  if(!lite&&i%4===2&&i<steps){
   const d=min(h*.21,84)*(hash(base-1)<0?-1:1);
   const b=abs(d)*(.61+.38*hash(base+33));
   // Fine streamers diverge toward the target instead of crossing the trunk.
   c.moveTo(x,y);c.lineTo(x+d*.32,y+b*.68);
   c.lineTo(x+d*.71,y+b*.55);c.lineTo(x+d,y+b*1.59);
   c.moveTo(x,y);
  }
 }
 c.globalAlpha=a*.24;stroke(c,p[0],width*4.2);
 c.globalAlpha=a*.61;stroke(c,p[1],width*2.6);
 c.globalAlpha=a;stroke(c,p[2],width*1.43);
 stroke(c,white,width*.56);
 if(!lite&&h>300){
  // Fine wisps diverge from the first few segments. Keep the last third
  // transparent so the burst remains readable through rapid successive hits.
  c.beginPath();
  for(let i=1;i<=6;i+=2){
   const s=i/steps,z=s*h,base=seed+11*i;
   const x=dx*s+min(h*.11,68)*sqrt(s)*(hash(base)+swim*hash(base+27));
   const y=-z*(1+hash(base+2)*.32/i),j=hash(base+3)<0?-1:1;
   c.moveTo(x,y);
   for(let b=1;b<=9;b++){
    c.lineTo(x+j*(b*10+hash(base-b)*11),y+b*7+hash(base+b)*14);
   }
  }
  c.globalAlpha=a*.42;stroke(c,p[2],2.7);
  c.globalAlpha=a*.83;stroke(c,p[3],.87);
  c.globalAlpha=a;
 }
}
// Oblique perspective in one local plane, highlights graduate through
// navy, jewel tones and warm white to stand out even on light paving.
function seal(c,k,r,phase,count,lite){
 const p=ink[k];
 c.save();c.scale(1,.35);c.rotate(phase);
 ring(c,0,0,r,r,p[0],3);ring(c,0,0,r,r,p[2],1.62);
 if(!lite)ring(c,0,0,r*.83,r*.83,p[2],2.5);
 for(let j=0;j<count;j++){
  c.rotate(TAU/count);
  if(!lite){
   c.beginPath();c.arc(0,0,r*.92,.16,TAU/count-.16);stroke(c,p[3],2.6);
   gem(c,0,-r,r*.155,p[1]);
  }
  gem(c,0,-r,r*.108,j%2?gold:p[3]);
 }
 c.restore();
}
function shards(c,k,seed,u,r,count,lite,petals=false){
 if(u<=0||u>=1)return;
 const reach=r*(1-(1-u)**3),size=sin(PI*sqrt(u)),p=ink[k];
 const n=lite?count>>1:count;
 for(let i=0;i<n;i++){
  const a=i*2.4+seed*.4,q=hash(seed+i*7);
  const x=reach*cos(a)*(.78+.29*q),y=reach*.32*sin(a)-r*(.37+q*.32)*4*u*(1-u);
  const l=(7+q*4)*size;
  if(petals){
   c.save();c.translate(x,y);c.rotate(a+u*5);
   c.beginPath();c.moveTo(0,l);c.quadraticCurveTo(-l*1.3,-l*.63,-l*.28,-l);
   c.lineTo(0,-l*.53);c.lineTo(l*.27,-l);c.quadraticCurveTo(l*1.3,-l*.63,0,l);
   c.fillStyle=q>0?p[3]:p[2];c.fill();stroke(c,p[1],.57);
   c.restore();
  }else if(i%3)ray(c,i%4?k:8,x,y,a,l*3.62,l*.8);
  else glint(c,x,y,l,q<0?gold:p[3]);
 }
}
function arc(c,k,r,h,a,w){
 c.save();c.rotate(a);c.scale(1,h/r);
 const p=ink[k],weight=min(w,r*.38);
 for(let j=0;j<3;j++){
  const span=2.76-j*.24,thick=weight*(j===0?1:j===1?.58:.19);
  c.beginPath();c.arc(0,0,r,.86-span,.86);
  for(let i=14;i>=0;i--){
   const u=i/14,a=.86-span*(1-u),reach=r-thick*sin(u*PI)*(.48+u);
   c.lineTo(cos(a)*reach,sin(a)*reach);
  }
  c.closePath();c.fillStyle=p[j+1];c.fill();
 }
 c.beginPath();c.arc(0,0,r+3,-1.27,.82);stroke(c,p[3],1.08);
 c.beginPath();c.arc(0,0,r-weight*.73,-1.04,.12);stroke(c,p[2],1.17);
 glint(c,r*cos(.82),r*sin(.82),9,white);
 c.restore();
}
function thunder(c,e,u,lite){
 const big=e.n===1,seed=e.seed,hit=sin(u*PI);
 const flash=(1-ease(u,.21,.84))*(.91-.37*sin(u*9)**2);
 c.save();c.globalAlpha*=flash;
 if(flash>.01){
  if(!lite){
   glow(c,0,0,-153,big?72:36,.40,6.3);
   ray(c,4,0,-3,HALF,big?612:391,big?28:12);
  }
  bolt(c,4,seed,u,1090,big?6:3.14,lite);
  if(!lite&&big){
   c.translate(0,-18);c.rotate(.16);
   bolt(c,2,seed+11,u,332,2,lite);
   c.rotate(-.37);bolt(c,8,seed+47,u,233,1.7,lite);
  }
 }
 c.restore();
 const s=big?1.78:1;
 const x=(14+62*sqrt(u))*s;
 c.save();c.globalAlpha*=1-ease(u,.29,1);
 glow(c,2,0,-12,73*s,.61,.54);
 ring(c,0,0,x,x*.29,ink[2][2],2.62*(1-u));
 ring(c,0,0,x*.88,x*.23,white,1.31*(1-u));
 if(!lite){
  // Radial ground currents re-strike after the main flash.
  c.save();c.scale(1,.35);c.rotate(seed);
  for(let j=0;j<(big?5:3);j++){
   c.rotate(2.41);
   bolt(c,j%2?4:2,seed+j,u,x*(.73+.39*hit),1.44,true);
  }
  c.restore();
 }
 glint(c,0,-16,(21+flash*19)*s*(1-u),white,.38);
 shards(c,4,seed,u,79*s,big?19:7,lite);
 c.restore();
}
function plunge(c,e,u,lite,art){
 const d=ease(u,0,.47),r=63+(e.n===1?154:182)*d;
 if(e.n>1&&!lite){
  // The empowered thrust and K send a second, wider wave behind the first.
  const v=ease(u,.24,.98),radius=41+264*v;
  c.save();c.globalAlpha*=windowed(u,.24,.39,.58,.97);
  ring(c,0,0,radius,radius*.38,gold,3.18*(1-v)+.56);
  ring(c,0,0,radius*.92,radius*.35,ink[2][2],2.1);
  for(let i=0;i<8;i++){
   const a=i*PI*.25+v*.35;
   const x=cos(a)*radius,y=sin(a)*radius*.38;
   ray(c,8,x,y,atan2(y,x),53,11);
   glint(c,x,y,9,white);
  }
  c.restore();
 }
 glow(c,2,0,-13,r*1.2,.77,.54);
 seal(c,2,r,.69-u,8,lite);
 if(!lite){
  c.save();c.scale(1,.39);stamp(c,art[1],0,0,1.33*u,r*1.78,r*1.78,.91);c.restore();
 }
 // The descending spear is framed by winding jade-and-gold streamers.
 const drop=1-ease(u,0,.22),height=240+153*drop;
 c.save();c.translate(0,-drop*118);c.globalAlpha*=1-ease(u,.27,.69);
 ray(c,2,0,0,HALF,553,71);
 for(let j=-1;j<=1;j+=2){
  c.beginPath();
  for(let i=0;i<=28;i++){
   const a=i/28;
   const x=sin(10*a+3-u*13)*j*117*sqrt(a);
   if(i)c.lineTo(x,-height*a);else c.moveTo(0,0);
  }
  stroke(c,j>0?"#026986b3":"#99563393",8);
  stroke(c,j>0?ink[2][2]:gold,4);stroke(c,white,1.19);
 }
 if(art[0])stamp(c,art[0],0,-127,HALF,292,118,.96);
 else blade(c,2,0,-240,HALF,240,false,1.39,1);
 c.restore();
 shards(c,2,e.seed,u,207,23,lite);
}
function orbit(c,f,x,y,t,lite,front,ratio){
 const g=f.extreme,w=f.weapon,k=baseInk[w];
 if(w===2&&g.thunder>0){
  c.save();c.translate(x,y);c.scale(ratio,ratio);
  c.globalAlpha*=sat(g.thunder*3);
  if(!front){
   glow(c,2,0,-47,96,.51);
   seal(c,2,62+4*cos(t*6),t*1.24,5,lite);
  }
  for(let j=0;j<3;j++){
   const a=t*3.2+j*2.094;
   if((sin(a)>0)!==front)continue;
   const xx=58*cos(a),yy=-37+33*sin(a*2);
   glow(c,4,xx,yy,31,.55);glint(c,xx,yy,8,j?white:gold);
   if(!lite){
    c.save();c.translate(xx,yy);c.rotate(.62*cos(a));
    bolt(c,4,j+((t*9)|0),.41,46,1.44,true);c.restore();
   }
  }
  c.restore();
 }
 if(front)return;
 const count=w===0?(f.blades>0||f.ascend?.stock>0?0:g.swords):w===3?g.runes.length:w===4?g.parries:w===5?g.heavy:0;
 if(!count&&!g.cosmetic)return;
 c.save();c.translate(x,y);c.scale(ratio,ratio);
 for(let i=0;i<count;i++){
  const a=TAU*i/count+t*.93,dx=72*cos(a),dy=-66+sin(a)*31;
  const hue=w===3?(g.runes[i]==="U"?3:g.runes[i]==="I"?4:5):k;
  glow(c,hue,dx,dy,26,.61);
  if(!w){
   const angle=HALF-.45*cos(a);
   blade(c,0,dx,dy,angle,36,false,1.36,.75);
   ray(c,0,dx+cos(angle)*36,dy+sin(angle)*36,angle,51,5.6);
  }else{
   gem(c,dx,dy,11,ink[hue][0],.72);
   gem(c,dx,dy,9,ink[hue][2],.7);glint(c,dx,dy,6,white);
  }
 }
 if(g.cosmetic&&!f.cast){
  const a=.5+.5*cos(t*2.54);
  c.globalAlpha*=.5+a*.28;
  const dx=-73,dy=-42+sin(t*2.54)*4;
  glow(c,k,dx,dy,39,.62,1.37);
  ring(c,dx,dy,20,37,ink[k][2],1,.31);
  if(!lite)ring(c,dx,dy,17,34,gold,1,-.31);
  blade(c,w,dx,dy+14,-1.91+.07*a,w===1?34:w===2?61:49,false,1.37,1);
  if(w===1)blade(c,w,dx,dy+14,-1.27,34,false,1.37,1);
  glint(c,dx+15*sin(t*2.3),dy+34*cos(t*2.3),4+5*a,white);
 }
 c.restore();
}

// A foreshortened shard: two facets, reflected edge and tapered dark root.
// Reused by grounded ice, the petals of the frostfire lotus and molten stone.
function crystal(c,k,x,y,a,w,h){
 if(h<.5)return;
 const p=ink[k];
 c.save();c.translate(x,y);c.rotate(a);
 c.beginPath();c.moveTo(0,0);c.lineTo(-w,-h*.45);
 c.lineTo(0,-h);c.lineTo(w,-h*.23);c.closePath();c.fillStyle=p[0];c.fill();stroke(c,p[2],1.42);
 c.beginPath();c.moveTo(0,-h*.1);c.lineTo(-w,-h*.45);c.lineTo(0,-h);c.closePath();
 c.fillStyle=p[2];c.fill();
 c.beginPath();c.moveTo(0,-h*.1);c.lineTo(w,-h*.23);c.lineTo(0,-h*.73);c.closePath();
 c.fillStyle=p[1];c.fill();
 line(c,0,-h*.29,0,-h,p[3],1.53);
 c.beginPath();c.moveTo(-w,-h*.45);c.lineTo(0,-h*.38);c.lineTo(0,-h*.73);
 c.fillStyle=p[3];c.fill();
 gem(c,0,-h*.37,w*.66,p[3],.18);
 glow(c,k,0,-h*.53,h*.44,.48,1.1);
 c.restore();
}
function spell(c,e,u,lite,front){
 const n=e.n,k=hues[n],d=ease(u,0,.46),r=42+116*d;
 if(!front){
  glow(c,k,0,-26,r*1.21,.84,.64);
  seal(c,k,r,u*(n===5?.3:1.42),n===1?6:8,lite);
  if(!lite)shards(c,k,e.seed,(u+.022)%1,r*.93,13,false);
 }
 switch(n){
  case 0:{ // Fire — off-axis meteor shower with uneven fall times.
   const count=lite?3:7;
   for(let i=0;i<count;i++){
    if((i%2===0)!==front)continue;
    const v=sat((u-i*.058)*2.3);
    if(!v||v===1)continue;
    const fall=(1-v*v)*327;
    const x=fall*.58+hash(i+e.seed)*96,y=-fall+hash(i*5+3)*37;
    c.save();c.globalAlpha*=windowed(v,0,.14,.91,1);
    ray(c,3,x,y,2.088,225,74);
    ray(c,8,x,y,2.088,137,23);
    glow(c,7,x,y,58,.91);oval(c,x,y,14,14,gold);
    glint(c,x,y,21,white);c.restore();
   }
   break;
  }
  case 1:{ // Ice — hexagonal bloom, alternating long and short spears.
   const count=lite?6:12;
   for(let i=0;i<count;i++){
    const a=(i+.5)*TAU/count;
    if((sin(a)>0)!==front)continue;
    const x=cos(a)*r*.76,y=sin(a)*r*.26;
    const h=(front?48:103)*(1+.28*hash(i))*ease(u,i*.017,.25+i*.017);
    crystal(c,4,x,y,.42*cos(a),h*.21,h);
    glint(c,x+sin(.42*cos(a))*h,y-h*.92,7,white);
   }
   break;
  }
  case 2:{ // Lightning — sequential discharges on rotating contact points.
   if(!front)break;
   for(let i=0;i<(lite?2:4);i++){
    const v=(u-i*.138)*2.13;
    if(v<0||v>=1)continue;
    c.save();c.translate(sin(i*3.83)*116,cos(i*3.83)*21);
    c.globalAlpha*=1-v;
    bolt(c,5,e.seed+i*19,v,683,3.7,lite);
    glow(c,5,0,-30,66,.94);glint(c,0,-18,42);
    c.restore();
   }
   break;
  }
  case 3:{ // Chaos — colliding orbital rings crush into one starburst.
   c.translate(0,-74);
   if(!front){
    for(let i=0;i<3;i++){
     ring(c,0,0,176-138*d,32,ink[i+3][2],2,i*PI/3+2*u);
    }
    oval(c,0,0,48-23*d,48-23*d,"#28103fd9");
    ring(c,0,0,47-22*d,47-22*d,gold,2.6);
   }else{
    c.rotate(-u*1.12);c.globalAlpha*=ease(u,.18,.48);
    for(let i=0;i<8;i++){
     c.rotate(PI/4);ray(c,3+i%3,0,0,HALF,(i%2?116:220)*d,28);
    }
    glow(c,9,0,0,144,.91);glint(c,0,0,58,white);
   }
   break;
  }
  case 4:{ // Aurora — bands travel with a delayed second wave crest.
   for(let i=0;i<(lite?2:4);i++){
    if((i%2===0)!==front)continue;
    const a=i*1.63+u*5;
    c.save();c.translate(0,-31-i*19);c.scale(1,.37);c.rotate(a);
    arc(c,i===1?5:i===2?4:2,r,r,0,78);
    c.restore();
   }
   break;
  }
  case 5:{ // Temporal lock — ticking astrolabe briefly locks, then shatters.
   if(front)break;
   c.translate(0,-91);c.rotate(-.14);
   const clock=104-19*d;
   ring(c,0,0,clock,clock,ink[0][0],6);ring(c,0,0,clock,clock,gold,2.33);
   ring(c,0,0,clock-14,clock-14,ink[0][2],1);
   glow(c,0,0,0,clock,.72);
   for(let i=0;i<12;i++){
    c.rotate(PI/6);gem(c,0,clock-7,i%3?4:12,i%3?white:gold);
   }
   const a=PI*d*1.53+ease(u,.69,.99)*2;
   ray(c,8,0,0,a,clock*.87,13);ray(c,4,0,0,a*.32,clock*.6,10);
   glint(c,0,0,17);
   break;
  }
  case 6:{ // Columns of fire race inward under orange lightning.
   for(let i=-3;i<=3;i++){
    if((i%2===0)!==front)continue;
    const v=sat((u-(3-abs(i))*.071)*1.38);
    const h=sin(PI*sqrt(v))*(179-26*abs(i));if(h<1)continue;
    const x=i*42,y=(i%2)*17;
    ray(c,7,x,y,HALF,h,84);ray(c,8,x,y,HALF,h*.64,32);
    if(!i||!lite){
     c.save();c.translate(x,y);bolt(c,3,e.seed+i,v,h*1.36,2.73,lite);c.restore();
    }
   }
   break;
  }
  case 7:{ // Alternating fire/ice lotus petals, with parallax between planes.
   const count=lite?6:10;
   for(let i=0;i<count;i++){
    const a=(i+.5)*TAU/count+u*.49;
    if((sin(a)>0)!==front)continue;
    const h=(front?89:145)*(.16+.84*d);
    crystal(c,i%2?4:3,cos(a)*r*.22,sin(a)*r*.14,cos(a)*d*1.18,h*.25,h);
   }
   if(front)glint(c,0,-49,23,white);
   break;
  }
  case 8:{ // Thunder prison — six separate chains meet above the captive.
   for(let i=0;i<6;i++){
    const a=i*PI/3+u*.88;
    if((sin(a)>0)!==front)continue;
    const x=cos(a)*r*.72,y=sin(a)*r*.27,h=183+y;
    c.save();c.translate(x,y);c.rotate(-atan2(x,h));
    bolt(c,i%2?5:4,e.seed+i*11,u,hypot(x,h),2.42,true);
    gem(c,0,0,11,gold);c.restore();
   }
   if(!front){glow(c,5,0,-183,77,.91);glint(c,0,-183,33);}
   break;
  }
 }
}
function chase(c,e,u,ratio,air,lite){
 const x=(e.sx-e.x)/ratio,y=(e.sy-e.y)/ratio+(air?43:0),len=hypot(x,y);
 const k=air?2:0,a=len>6?atan2(-y,-x):e.angle;
 c.translate(0,air?-76:-37);c.rotate(a);
 const px=-max(42,len)*(1-ease(u,0,.4)),tail=max(116,len);
 ray(c,k,px+42,0,0,tail+68,27);
 if(!lite){
  ray(c,8,px+15,6,-.04,tail*.76,7);
  ray(c,k,px-8,-8,.04,tail*.71,9);
 }
 blade(c,air?2:0,px-37,0,0,air?111:74,false,1.22,.81);
 glow(c,k,px+24,0,47,.79);
 glint(c,px+24,0,24,white);
}
function galaxy(c,e,u,lite,front){
 if(!front){
  seal(c,0,151+48*ease(u,0,.34),u,6,lite);
  glow(c,0,0,-77,214,.54);
  // A linked crown follows the six individual sword sockets.
  for(let i=0;i<6;i++){
   const a=i*PI/3+u*.73,b=a+PI/3;
   const x=cos(a)*164,y=-216+sin(a)*54;
   line(c,x,y,cos(b)*164,-216+sin(b)*54,ink[0][2],1.51);
   glint(c,x,y,9,gold);
  }
 }
 for(let i=0;i<6;i++){
  const v=(u-i*.065)*1.77;
  if(v<0||v>1)continue;
  const a=i*PI/3+u*.73,b=sin(a);
  if((b>0)!==front)continue;
  const d=ease(v,.04,.57),x=cos(a)*(164-88*d),y=-216+54*b+(210-28*b)*d;
  const tilt=HALF+.39*cos(a);
  c.save();c.globalAlpha*=windowed(v,0,.11,.6,.95);
  ray(c,0,x,y,tilt,237,35);blade(c,0,x-cos(tilt)*107,y-sin(tilt)*107,tilt,107,false,1.36,.89);
  glow(c,0,x,y,48,.87);glint(c,x,y,17,gold);c.restore();
 }
}
function crimson(c,e,u,lite,front,art,moon){
 const n=moon?5:min(5,max(1,e.n*.1)),r=76+n*17;
 c.translate(0,-64);
 if(!front){
  if(moon||n>=3){
   stamp(c,art[moon?3:2],0,-48,u*.23,r*1.31,r*1.31,moon?.68:.43);
   if(!art[2])ring(c,0,-41,r*.67,r*.67,ink[1][2],3.6);
  }
  if(!lite)for(let j=-1;j<=1;j+=2){
   phantom(c,j>0?8:10,j*r*ease(u,0,.46),53,-j,114,j*.14,.27*ease(u,.02,.25));
  }
  glow(c,1,0,0,r,.54);
 }
 const j=front?1:-1;
 c.scale(j,1);
 if((moon||n>1)&&!lite)stamp(c,art[4],r*.69,-26,-.34+u*.63,r*.98,r*1.14,.63);
 // Two slender crescents unfurl outwards, leaving the centre free for
 // the turning pose. The foreground strand sits below the hands.
 c.save();
 c.translate(0,front?53:9);
 c.globalAlpha*=lite?.45:.77;
 const turn=-.49+ease(u,0,.92)*1.15;
 arc(c,1,r,r*.30,turn,moon?22:13);
 if(!lite||moon)arc(c,8,r*1.06,r*.36,turn-.21,moon?10:5);
 c.restore();
 if(front&&!lite)shards(c,1,e.seed,u,r,13,false,true);
}
function iai(c,e,u,lite,front,final){
 const n=final?3:max(1,e.n);
 if(!front){
  glow(c,6,0,-64,125,.69);
  if(final){
   ring(c,0,-97,91,91,ink[6][0],4);
   ring(c,0,-97,91,91,gold,2);
   for(let i=0;i<5;i++){
    const a=TAU*i/5+u*.45;
    ring(c,sin(a)*52,-97-cos(a)*52,18,42,ink[6][2],1.73,a);
   }
  }
  return;
 }
 shards(c,6,e.seed,u,final?206:103,final?26:11,lite,true);
 c.translate(0,-49);
 for(let i=0;i<n;i++){
  const v=(u-i*.136)*1.37;if(v<=0||v>=1)continue;
  const a=e.angle+(i===0?-.47:i===1?.46:.03),d=ease(v,0,.19);
  const reach=final?258:111;
  c.save();c.globalAlpha*=1-ease(v,.2,.81);c.rotate(a);
  const x=reach*(2*d-1);
  line(c,-reach,0,x,0,"#291352c9",8*(1-v));
  ray(c,6,x,0,0,2*d*reach,19*(1-v));
  line(c,-reach,0,x,0,white,2.14*(1-v));
  glint(c,x,0,23,white);c.restore();
 }
}
function molten(c,e,u,lite,front,rift){
 const q=rift?5:min(5,max(1,e.n)),r=(63+q*34)*(.24+.76*ease(u,0,.41));
 if(!front){
  glow(c,7,0,-16,r*1.16,.82,.66);
  c.save();c.scale(1,.41);
  for(let i=0;i<(lite?5:9);i++){
   const a=i*TAU/9+e.angle,j=e.seed+11*i,len=r*(1+hash(j)*.22);
   c.save();c.rotate(a);
   c.beginPath();c.moveTo(0,0);
   for(let b=1;b<=5;b++)c.lineTo(len*b*.2,hash(j+b)*len*.14);
   stroke(c,"#281332",10);stroke(c,ink[7][1],6);stroke(c,gold,2.4);
   c.restore();
  }
  c.restore();
  if(rift)seal(c,8,r*1.08,.64,8,lite);
 }
 const count=lite?6:12;
 for(let i=0;i<count;i++){
  const a=(i+.5)*TAU/count,x=cos(a)*r*.8,y=sin(a)*r*.27;
  if((y>0)!==front)continue;
  const h=sin(PI*sqrt(u))*(.85+.27*hash(i))*(front?.24:.62)*r;
  crystal(c,7,x,y,cos(a)*.58,h*.28,h);
 }
 if(front)shards(c,7,e.seed,u,r*1.27,19,lite);
}
function painted(c,e,u,impact,trail){
 const kind=e.kind;
 if(kind==="thunder"){
  const scale=e.n===1?158:89;
  stamp(c,impact[5],0,-16,u*.4,scale,scale,.84*(1-u));
  stamp(c,trail[2],0,-113,HALF,252,39,.64*(1-u));
 }else if(kind==="magic"||kind==="overload"){
  const s=118+u*143;
  stamp(c,impact[hues[e.n]],0,-46,u*.52,s,s,windowed(u,.18,.28,.45,.84)*.72);
 }else if(kind==="quake"||kind==="rift"){
  const s=kind==="rift"?294:186;
  stamp(c,impact[7],0,-26,u,s,s,windowed(u,0,.09,.2,.69)*.81);
 }else if(kind==="sakura"||kind==="parry"){
  stamp(c,trail[6],0,-52,e.angle+.04,kind==="sakura"?439:212,57,windowed(u,.18,.44,.58,.86)*.9);
 }else if(kind==="galaxy"){
  stamp(c,impact[0],0,-41,u*.42,214,214,windowed(u,.29,.43,.56,.92)*.76);
 }else if(kind==="moon"||kind==="blood"){
  stamp(c,trail[1],0,-26,u*1.32-.58,kind==="moon"?335:203,33,.48*(1-u));
 }
}
function dispatch(c,e,u,front,lite,ratio,art){
 switch(e.kind){
  case "sword":case "air":if(front)chase(c,e,u,ratio,e.kind==="air",lite);break;
  case "galaxy":galaxy(c,e,u,lite,front);break;
  case "blood":case "moon":crimson(c,e,u,lite,front,art,e.kind==="moon");break;
  case "plunge":if(!front)plunge(c,e,u,lite,art);break;
  case "thunder":if(front)thunder(c,e,u,lite);break;
  case "magic":case "overload":
   if(e.kind==="overload"){
    c.scale(1.13,1.13);
    if(front)shards(c,hues[e.n],e.seed,u,182,21,lite);
   }
   spell(c,e,u,lite,front);break;
  case "parry":case "sakura":iai(c,e,u,lite,front,e.kind==="sakura");break;
  case "guard":
   if(front){
    c.translate(0,-58);c.rotate(e.angle);
    glow(c,8,40,0,79,.83);arc(c,8,71,92,0,52);
    glint(c,71,0,42,white);ring(c,71,0,13+26*u,57+35*u,gold,2.92);
   }
   break;
  case "quake":case "rift":molten(c,e,u,lite,front,e.kind==="rift");break;
 }
}
// Keep the old timing and damage events but paint a single silhouette on an ascended cast.
function subsumed250(f,e){
 const pool=f.ascend?.fx;if(!pool)return false;
 const k=e.kind,finale=k==="moon"&&e.n>=100;
 const w=k==="galaxy"?0:finale||k==="blood"&&e.n>=50?1:k==="overload"?3:k==="sakura"?4:k==="quake"||k==="rift"?5:-1;
 if(w<0)return false;
 for(let i=0;i<pool.length;i++){
  const v=pool[i];if(v.life>0&&v.kind===(finale?"coda":"art")&&v.w===w)return true;
 }
 return false;
}
export function drawExtreme244(c,f,x,y,t,lite,front,ratio,art,impact,trail){
 const pool=f.extreme.fx;
 const player=f.cast;
 orbit(c,f,x,y,t,lite,front,ratio);
 for(let i=0;i<pool.length;i++){
  const e=pool[i];if(!(e.life>0)||subsumed250(f,e))continue;
  const strike=e.kind==="thunder";
  if(strike&&!front||front&&e.kind==="plunge")continue;
  // Every victim retains a sky strike. Only the newest four contacts need
  // the more expensive secondary filaments during a crowd-clearing combo.
  const crowded=strike&&f.extreme.seed-e.seed>=4;
  const u=sat(1-e.life/e.max);
  c.save();c.translate(e.x,e.y);c.scale(ratio,ratio);
  c.globalAlpha*=1-ease(u,.59,1);
  if(strike)c.globalAlpha*=crowded?.41:lite?.54:.87;
  if(e.kind==="guard"&&player?.dx<0)c.scale(-1,1);
  if(front&&!lite&&!crowded)painted(c,e,u,impact,trail);
  dispatch(c,e,u,front,lite||crowded,ratio,art);
  c.restore();
 }
}
