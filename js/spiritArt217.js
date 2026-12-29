// Optical registrations in the two painted atlases. Head joint, tail/primary
// feather joint and foot heights follow the animal, not rectangular frame thirds.
import {FOUR,stageArt} from "./spirits217.js";
const rest=[
 [24,99,242,244,143,142,65,188,194],[304,58,337,292,250,125,112,154,227],[674,0,385,345,270,132,119,207,272],
 [10,451,256,246,155,125,66,147,195],[308,397,313,303,227,139,100,159,223],[638,357,432,344,307,127,128,174,257],
 [28,805,229,255,142,121,74,153,210],[280,738,324,323,228,113,146,203,264],[623,700,437,370,337,120,218,188,323],
 [11,1186,248,221,163,95,60,150,166],[301,1126,312,282,220,122,53,137,213],[633,1080,445,335,321,150,79,167,250]
];
export const portrait217=(id,age)=>rest[3*id+age];
const air=[
 [4,136,272,174],[279,98,351,199],[632,49,452,268],
 [10,454,272,171],[263,419,366,209],[626,385,452,239],
 [4,747,261,220],[264,674,358,300],[593,638,484,344],
 [2,1102,270,244],[274,1074,343,268],[606,1043,477,313]
];
// Tail, mane and wing boundaries are traced around overlapping silhouettes.
const joins=[
 "M76 0L91 126L64 173L92 244","M158 0L164 140L105 191L83 292","M152 0L158 128L128 192L68 241L104 345",
 "M76 0L99 113L57 131L48 171L58 246","M101 0L117 115L85 132L70 163L44 303","M140 0L144 121L100 162L83 190L46 344",
 "M66 0L93 85L75 114L99 164L63 203L62 255","M134 0L124 134L179 187L108 237L118 323","M246 0L290 133L247 207L180 200L100 294L74 370",
 "M61 0L60 130L42 221","M156 0L151 50L117 64L31 152L21 282","M197 0L186 69L139 68L40 164L15 335"
];
const {sin,cos,PI,max,min,abs}=Math,TAU=PI*2;
const figures=[],leaps=[],motes=[];
function bloom(hue){
 const el=document.createElement("canvas");el.width=el.height=120;
 const ctx=el.getContext("2d"),g=ctx.createRadialGradient(60,60,0,60,60,60);
 g.addColorStop(0,"#fff9dcca");g.addColorStop(.24,hue+"83");g.addColorStop(1,hue+"00");
 ctx.fillStyle=g;ctx.fillRect(0,0,120,120);return el;
}
function light(c,id,x,y,r){
 if(!motes[id])return;
 c.save();c.globalCompositeOperation="lighter";
 c.drawImage(motes[id],x-r,y-r,r*2,r*2);c.restore();
}
export {light as spiritGlow};
function piece(a,rect,path,extra){
 const [x,y,w,h]=rect,el=document.createElement("canvas");el.width=w;el.height=h;
 const c=el.getContext("2d");
 if(path){
   c.fill(path,"evenodd");
   if(extra){c.lineJoin="round";c.lineWidth=extra;c.stroke(path);}
   c.globalCompositeOperation="source-in";
 }
 c.drawImage(a,x,y,w,h,0,0,w,h);
 return el;
}
// Each portrait has its own eye line. Cache the closed expression alongside
// the head joint, so a sleeping animal can still nod without a separate rig.
const eyelids=[
 [[194,199,19,17,-.19],[241,187,6.5,14.5,-.33]],[[583,138,13,9,.2]],[[1003,94,11,6,.31]],
 [[184,521,21,18,-.19],[235,511,7,16,-.31]],[[563,450,17,11,.25]],[[1018,398,11,7,.33]],
 [[173,906,21,19,-.21],[226,891,7,15.5,-.39]],[[556,807,13,10,.21]],[[1014,770,11,6,.27]],
 [[177,1240,22,20,-.18],[236,1225,5.9,14,-.11]],[[560,1194,15,10,.1]],[[1024,1155,14,8,.2]]
];
const lids=[["#9edaaa","#e1edcc","#203338"],["#ede6f1","#fff8f4","#34283f"],["#ffe6c6","#fff6e6","#60312a"],["#7472af","#acb4df","#1c1b3b"]];
function closedHead(f,i){
 const el=document.createElement("canvas");
 el.width=f.r[2];el.height=f.r[3];
 const c=el.getContext("2d"),palette=lids[Math.floor(i/3)];
 c.drawImage(f.head,0,0);c.globalCompositeOperation="source-atop";
 for(const [x,y,w,h,a] of eyelids[i]){
   c.save();c.translate(x-f.r[0],y-f.r[1]);c.rotate(a);
   const g=c.createLinearGradient(0,-h,0,h);
   g.addColorStop(0,palette[0]);g.addColorStop(1,palette[1]);
   // Feather the edge into the surrounding fur at atlas resolution.
   for(let k=3;k>0;k--){c.globalAlpha=.26;oval(c,0,0,w+k,h+k,g);}
   c.globalAlpha=1;oval(c,0,0,w+1,h+1,g);
   c.lineCap="round";c.lineWidth=Math.max(1.9,w*.18);c.strokeStyle=palette[2];
   c.beginPath();c.moveTo(-w*.88,h*.08);c.quadraticCurveTo(-w*.08,-h*.62,w*.83,h*.22);c.stroke();
   c.restore();
 }
 return el;
}
// The phoenix has a separate folding flight wing on each leap cel. Keep
// an underlap at the scapula when the primary feathers sweep toward the tail.
const wings=[
 [137,130,"M32 0H83Q84 39 124 62L148 96Q189 133 157 151Q113 165 77 128L58 102L34 80Z"],
 [230,190,"M62 0H240L197 65L201 112L219 154L252 190Q249 224 165 216L123 197L105 164L66 137Z"],
 [344,211,"M111 0H296L282 72L298 122L346 174L381 213Q368 251 252 248L210 224L190 177L141 147Z"]
];
function splitWing(source,tier){
 const [x,y,d]=wings[tier],mask=new Path2D(d);
 const wing=piece(source,[0,0,source.width,source.height],mask,0);
 const body=source.getContext("2d");
 body.save();body.clip(mask);body.clearRect(0,0,source.width,source.height);
 // A round root keeps the flight silhouette continuous at full extension.
 body.beginPath();body.ellipse(x-7,y+4,43+tier*16,33+12*tier,.22,0,TAU);
 body.clip();body.drawImage(wing,0,0);body.restore();
 return {wing,x,y};
}
// Neck base / shoulder / ear or crest root, measured in each cel's local coordinates.
const sockets=[
 [166,145,127,161,135,87],[255,155,183,176,211,76],[273,158,212,197,259,80],
 [163,131,117,145,101,51],[227,154,181,176,188,65],[310,157,240,166,251,70],
 [151,153,110,155,146,41],[235,134,182,156,199,56],[334,154,282,164,289,49],
 [177,128,119,137,0,0],[230,148,182,174,0,0],[335,171,269,200,0,0]
];
function cutEar(f,i){
 const [,,,,x,y]=sockets[i];
 if(!x)return;
 const radius=i<3?26:i<6?30:32;
 const c=f.head.getContext("2d"),rim=new Path2D();
 rim.moveTo(x-radius*1.5,0);rim.lineTo(x+radius*.76,0);rim.lineTo(x+radius,y+3);
 rim.quadraticCurveTo(x,y+radius*.67,x-radius,y);rim.closePath();
 const part=piece(f.head,[0,0,f.r[2],f.r[3]],rim,0);
 // Keep a small overlap at the joint. Opaque ear root never separates.
 // Inset the negative mask. The ear may rotate over a filled lock of
 // hair without opening a dark slit in the forehead.
 c.save();c.clip(rim);c.clearRect(x-radius,0,radius*1.48,y-12);c.restore();
 f.ear=part;
}
function ornaments(c,i,gear,t,pace,u,lite){
 const [x,y,sx,sy]=sockets[i],r=rest[i],wave=lite?0:sin(t*4)*.07+sin(u)*pace*.17;
 c.save();c.scale(r[2]/300,r[2]/300);
 const a=300/r[2];
 c.lineCap="round";c.lineJoin="round";
 if(gear&4){
   c.save();c.translate(sx*a,sy*a);c.rotate(.23+wave*.36);
   for(let j=2;j>=0;j--){
     c.save();c.translate(2*j,j*10);
     c.beginPath();c.moveTo(-25,-12);c.quadraticCurveTo(-6,-33,22,-15);
     c.lineTo(16,2);c.lineTo(-5,13);c.lineTo(-22,3);c.closePath();c.fillStyle=j?"#353781":"#7071c3";c.fill();
     c.lineWidth=2;c.strokeStyle="#ffc474";c.stroke();c.restore();
   }
   c.fillStyle="#8df5ff";star(c,-1,-6,12);c.restore();
 }
 c.translate(x*a,y*a);c.rotate(wave);
 if(gear&2){
   c.lineWidth=11;c.strokeStyle="#722948";c.beginPath();c.moveTo(-33,-17);
   c.quadraticCurveTo(-13,7,11,0);c.stroke();c.strokeStyle="#ed405c";c.lineWidth=7;c.stroke();
   c.beginPath();c.moveTo(-36,-18);c.quadraticCurveTo(-52,-26,-55,-13);
   c.lineTo(-39,-10);c.lineTo(-55,2);c.lineTo(-33,-1);c.closePath();c.fillStyle="#ed5162";c.fill();
   c.lineWidth=1.5;c.strokeStyle="#ffcd90";c.stroke();
 }
 if(gear&1){
   c.beginPath();c.moveTo(-15,-4);c.lineTo(1,7);c.lineTo(17,-6);c.strokeStyle="#f9d977";c.lineWidth=2;c.stroke();
   oval(c,1,12,10,10,"#a75422");oval(c,1,11,8.6,8.6,"#ffd671");
   oval(c,-2,7,3.9,2.7,"#ffffed");oval(c,1,17,2.5,3.3,"#9a4635");
   c.lineWidth=1.8;c.strokeStyle="#ad5c24";c.beginPath();c.moveTo(-7,13);c.lineTo(9,13);c.stroke();
 }
 c.restore();
 if(gear&8){
   const b=lite?-.8:t*1.92,xp=r[2]*(.49+.53*cos(b)),yp=r[3]*(.69+.24*sin(b));
   light(c,0,xp,yp,28);oval(c,xp,yp,10,10,"#5356c8");oval(c,xp,yp,9,9,"#70f1fe",1.9);
   c.fillStyle="#efffff";star(c,xp,yp,8);
 }
}
export function prepareSpirits(assets){
 for(let i=0;i<4;i++)motes[i]=bloom(FOUR[i].color);
 for(let i=0;i<rest.length;i++){
  const r=rest[i],a=assets.spirits217,w=r[2],h=r[3],x=r[4],y=r[5],feet=r[8];
  const head="M"+(x-24)+" 0L"+(x-36)+" "+(y-34)+"L"+(x-12)+" "+y+"L"+(x+46)+" "+(y+19)+"H"+w+"V0Z";
  const tail=joins[i]+"H0V0Z";
  const body="M0 0H"+w+"V"+h+"H0Z "+head+" "+tail;
  const core=new Path2D(body);
  const f={head:piece(a,r,new Path2D(head),9),tail:piece(a,r,new Path2D(tail),9),core:piece(a,r,core,13),r,legs:[]};
  const split=w*.57;
  for(let j=0;j<2;j++){
    const start=j?split:0;
    const cv=piece(a,r,core,13),c=cv.getContext("2d");
    c.clearRect(0,0,w,feet);c.clearRect(j?0:split,0,w*(j?.57:.43),h);
    f.legs.push(cv);
  }
  f.core.getContext("2d").clearRect(0,feet+8,w,h);
  cutEar(f,i);f.closed=closedHead(f,i);
  figures[i]=f;
  const m=air[i];
  // Exclude the adjacent tail in the gap between the two bird cels.
  const path=i===7?"M0 0H358V164L322 215V300H0Z":i===8?"M0 0H484V344H0V246L12 205L54 157H0Z":i===4?"M0 0H366V209H0V160L30 112L0 64Z":i===5?"M0 0H452V239H0V170L25 143L0 95Z":i===10?"M0 0H343V200L323 259H0Z":null;
  leaps[i]=piece(assets.leap217,m,path?new Path2D(path):null);
  if(i>=6&&i<=8)f.wing=splitWing(leaps[i],i-6);
 }
}
function joint(c,pic,x,y,r,dx=0,dy=0){
 c.save();c.translate(x+dx,y+dy);c.rotate(r);c.drawImage(pic,-x,-y);c.restore();
}
function star(c,x,y,r){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.72,y);c.quadraticCurveTo(x,y,x,y+r);
 c.quadraticCurveTo(x,y,x-r*.72,y);c.quadraticCurveTo(x,y,x,y-r);c.fill();
}
function oval(c,x,y,w,h,color,stroke=0){
 c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);
 if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke();}
 else{c.fillStyle=color;c.fill();}
}
export function drawAnimal(c,id,tier,x,y,width,dir,t,lite,pace=0,cycle=0,gesture="",age=-1,shadow=true,gear=0,turn=0,elapsed=0){
 const i=id*3+tier,f=figures[i];
 if(!f)return;
 const r=f.r,flap=id===2,hover=id===0||flap;
 const u=cycle*TAU,walk=pace>.14,attack=age>=.15&&age<.62;
 const wake=gesture==="alert"||gesture==="find";
 const perch=gesture==="perch"||gesture==="preen";
 const eased=lite?0:min(1,max(0,elapsed)*3.4);
 const yawn=gesture==="stretch"?eased*(.56+.44*sin(t*2.7)):0;
 const lick=gesture==="lick"?eased*(.68+.32*sin(t*8)):0;
 const preen=gesture==="preen"?eased*(.7+.3*cos(t*6)):0;
 const shy=gesture==="retreat"?eased:gesture==="peek"&&!lite?1-eased:0;
 const nest=gesture==="shoulder"||gesture==="stroke";
 const sleep=gesture==="nap",fly=flap&&walk,stretch=gesture==="stroke";
 // Keep stride poses grounded. The painted leap is reserved for the strike.
 const leap=attack||fly;
 const push=age>=0&&age<.15?sin(age*PI/.15):0;
 const lift=lite?0:(hover&&!sleep&&!nest&&!perch?.071+.025*sin(t*4):0)+pace*(.014+.041*max(0,cos(u*2)))+(attack?.062:0);
 c.save();c.translate(x,y);
 if(shadow&&!perch&&gesture!=="shoulder")oval(c,0,0,width*(.29-lift*.53),width*.052,"#2118434f");
 if(perch){
   // A little magic branch, with weight on its narrow end as the bird lands.
   c.save();c.scale(dir*width/100,width/100);
   c.globalAlpha=lite?1:min(1,.2+elapsed*4);
   c.lineCap="round";c.lineWidth=4;c.strokeStyle="#725047";
   c.beginPath();c.moveTo(-55,6);c.quadraticCurveTo(-20,-3,46,0);c.stroke();
   c.lineWidth=1.3;c.strokeStyle="#ffca85";c.stroke();
   for(let k=0;k<3;k++){
     c.save();c.translate(k===2?37:-41-k*9,k===2?-2:5);c.rotate((k-1)*.77);
     oval(c,0,-4,3.4,8,k===1?"#80d8b1":"#509f87");c.restore();
   }
   c.restore();
 }
 c.scale(dir*width/r[2]*(lite?1:1-.23*sin(PI*turn)),width/r[2]);c.translate(0,-lift*r[2]);
 if(leap){
   const a=leaps[i],w=r[2]*1.12,h=w*a.height/a.width;
   c.rotate(attack?-.17+min(.34,(age-.15)*.8):.055*sin(u));
   c.translate(-w*.5,-h);c.scale(w/a.width,h/a.height);
   c.drawImage(a,0,0);
   if(f.wing){
     const beat=lite?0:attack?sin((age-.15)*PI/.47):.5+.5*sin(t*(15-tier*2));
     const root=f.wing;
     c.translate(root.x,root.y);c.rotate(-.21*beat);c.scale(1,1-.21*beat);
     c.drawImage(root.wing,-root.x,-root.y);
   }
 }else{
   c.translate(-r[2]/2,0);
   const breath=lite?0:sin(t*(sleep?2.1:3.3));
   c.scale(1+.06*yawn,1+breath*.012-push*.09-(sleep?.06:0)-.07*yawn-.08*shy);
   c.translate(0,-r[3]+shy*(r[3]-r[8])*.55);
   const tail=lite?0:sin(t*3+.9)*.047+(flap?.12*sin(t*7):.012)+pace*.06*sin(u);
   joint(c,f.tail,r[6],r[7],tail+yawn*.15-preen*.075);
   const a=lite?0:sin(u)*pace;
   joint(c,f.legs[0],r[2]*.37,r[8],a*.23+yawn*.11,shy*8,-max(0,a)*11-shy*28);
   joint(c,f.legs[1],r[2]*.77,r[8],-a*.24-.31*lick-.18*yawn,9*yawn-7*shy,min(0,a)*11-21*lick-shy*29);
   c.drawImage(f.core,0,0);
   const nod=lite?0:stretch?sin(t*8)*.087:wake?-.067+.019*sin(t*10):sleep?.095:.029*sin(t*2.8)+.026*sin(u)*pace;
   const blink=sleep || lick>.58 || preen>.51 || shy>.7 || !lite && !wake && age<0 && (stretch?sin(t*8)>.15:(t+1.12+id*.79)%(4.41+.21*id)<.14);
   if(gear)ornaments(c,i,gear,t,pace,u,lite);
   c.save();c.translate(r[4]-shy*r[2]*.095,r[5]-breath*1.7+shy*r[3]*.063+6*lick);
   c.rotate(nod+.128*yawn+.13*lick+.157*preen+.05*shy);
   if(shy)c.scale(1-.35*shy,1-.26*shy);
   c.translate(-r[4],-r[5]);
   c.drawImage(blink?f.closed:f.head,0,0);
   if(f.ear){
     const twitch=lite?0:.043*sin(t*4)+.13*max(0,sin(t*3.5+i))**13+.06*pace*sin(u)+.08*turn;
     joint(c,f.ear,sockets[i][4],sockets[i][5],twitch);
   }
   c.restore();
 }
 c.restore();
}
export function paintKin(c,a,skin,pose,x,y,size,dir,t,lite,hop){
 const v=pose===2?2:pose===3||pose===5?1:0;
 const off=skin===0?0:skin===1?412:830;
 const width=size*(v===1?1.07:.92);
 c.save();c.translate(x,y);oval(c,0,0,size*.29,size*.06,"#23132946");
 c.scale(-dir*width/418,width/418);c.translate(0,-hop*54);
 if(!lite){c.rotate(.014*sin(t*3.5)+hop*.045);c.scale(1,1+.019*cos(t*3));}
 c.drawImage(a.kin217,v===0?0:v===1?398:836,off,418,410,-209,v===2?-394:v===1?-372:-394,418,410);
 c.restore();
}
export function spiritEffects(c,o,p,lite){
 const a=o.cast,t=o.t,id=o.id,col=FOUR[id].color;
 if(o.brace>0&&o.shield>0){
   c.save();c.globalAlpha=min(1,o.brace*2);oval(c,p.x,p.y-58,58,70,"#9ddfff26");
   oval(c,p.x,p.y-58,58,70,col,1.8);
   c.fillStyle="#ffebbc";c.strokeStyle="#f8f6ff";c.lineWidth=1.4;
   for(let i=0;i<6;i++){
     const b=t*.83+i*PI/3,x=p.x+cos(b)*55,y=p.y-58+69*sin(b);
     if(!lite){light(c,id,x,y,15);c.beginPath();
       for(let k=0;k<6;k++)c.lineTo(x+9*cos(b+k*PI/3),y+10*sin(b+k*PI/3));
       c.closePath();c.stroke();
     }
     star(c,x,y,6);
   }
   c.restore();
 }
 if(!a)return;
 const j=a.age;
 c.save();c.globalAlpha=min(1,(1.04-j)*3);c.lineCap="round";c.lineJoin="round";
 const radius=id===2?90+34*a.level:49;
 if(j<.4||id===2){
   const w=radius*min(1,j*5);
   oval(c,a.x,a.y,w,w*.38,col+"28");
   oval(c,a.x,a.y,w,w*.38,col,1.6);
 }
 if(j>.32&&id===0){
   let x=o.x+o.face*23,y=o.y-48;
   for(let n=0;n<a.chain.length&&j>.33+n*.115;n++){
    const m=a.chain[n],dx=m.x-x,dy=m.y-36-y;
    c.beginPath();c.moveTo(x,y);
    for(let i=1;i<12;i++)c.lineTo(x+dx*i/12+6*sin(i*68+j*61),y+dy*i/12+10*cos(i*95+j*51));
    x=m.x;y=m.y-36;c.lineTo(x,y);
    c.strokeStyle="#337ed1aa";c.lineWidth=8;c.stroke();c.strokeStyle=col;c.lineWidth=4;c.stroke();c.strokeStyle="#fff";c.lineWidth=1.7;c.stroke();
    if(!lite)light(c,id,x,y,42);
    c.fillStyle="#fff";star(c,x,y,15);
   }
 }else if(id===1&&j>.27){
   c.translate(a.x,a.y-32);c.scale(a.dir,1);
   for(let i=-1;i<=1;i++){
    const f=min(1,(j-.27)*6);
    c.beginPath();c.moveTo(-65,-56+i*16);c.quadraticCurveTo(-12,-50+i*16,-65+122*f,-56+110*f+i*16);
    c.strokeStyle="#4696fca6";c.lineWidth=9;c.stroke();c.strokeStyle="#edffff";c.lineWidth=2;c.stroke();
    if(!lite){
      light(c,id,-65+122*f,-56+110*f+i*16,22);
      c.fillStyle="#fff5d8";star(c,-65+122*f,-56+110*f+i*16,7);
    }
   }
 }else{
   c.translate(a.x,a.y);
   if(id===2&&j>.39){
    const burst=j>.77&&a.level===2?(j-.77)/.27:min(1,(j-.39)/.38);
    c.save();c.globalAlpha*=1-burst;
    oval(c,0,0,radius*Math.sqrt(burst),radius*.39*Math.sqrt(burst),"#ff783895");
    oval(c,0,0,radius*Math.sqrt(burst),radius*.39*Math.sqrt(burst),"#fff6bf",2.8);
    if(!lite)light(c,id,0,-9,radius);
    c.restore();
   }
   for(let i=0;i<(lite?4:14);i++){
    const f=(j*1.85+i*.618)%1,b=i*2.4+j*2.1;
    const x=cos(b)*radius*.92,y=sin(b)*radius*.33-(id===2?(1-f)*118:f*114);
    c.fillStyle=col;star(c,x,y,2+9*sin(f*PI));
    if(id===2){
      if(!lite&&i%2===0){
        c.save();c.translate(x,y);c.rotate(.4+sin(b)*.45);c.fillStyle="#fb8137b0";
        c.beginPath();c.moveTo(0,2);c.quadraticCurveTo(9,-9,1,-30);
        c.quadraticCurveTo(-10,-12,0,2);c.fill();
        light(c,id,0,-5,16);c.restore();
      }
      c.fillStyle="#fff6ad";star(c,x,y,4);
    }
   }
 }
 c.restore();
}
export function drawSpirit(c,o,s,p,t,lite,scale=1){
 if(!o||s.spirits.active!==o.id)return;
 const v=s.spirits.pack[o.id],tier=stageArt(v),w=scale*(tier===0?67:tier===1?82:96),d=o.face;
 drawAnimal(c,o.id,tier,o.x,o.y-o.air,w,d,t,lite,o.pace,o.phase,o.kind,o.cast?.age,true,v.gear,o.turn,o.motionTime);
 if(o.kind==="nap"){
   c.save();c.fillStyle="#f7f5ff";c.font="bold "+Math.round(14*scale)+"px serif";
   c.fillText("z ᶻ",o.x+w*.24,o.y-w*.78+(lite?0:sin(t*3)*4));c.restore();
 }else if(o.kind==="alert"||o.kind==="find"){
   const y=o.y-w*.98-10*scale;
   oval(c,o.x,y,9*scale,9*scale,"#141e42db");
   c.fillStyle=o.kind==="alert"?"#ff987b":"#ffda75";
   if(o.kind==="alert"){c.fillRect(o.x-1.4*scale,y-5*scale,2.8*scale,6*scale);star(c,o.x,y+4*scale,2*scale);}
   else star(c,o.x,y,8*scale);
 }else if(o.kind==="stroke"||o.kind==="shoulder"){
   const v=lite?.42:(o.motionTime||0)%1.44/1.44;
   c.save();c.translate(o.x+w*.23,o.y-w*(.91+.39*v));c.scale(scale,scale);
   c.globalAlpha=sin(v*PI);c.lineWidth=1.6;c.strokeStyle="#fff5db";c.fillStyle="#fc7794";
   c.beginPath();c.moveTo(0,6);c.bezierCurveTo(-13,-2,-6,-10,0,-4);c.bezierCurveTo(6,-10,13,-2,0,6);c.stroke();c.fill();c.restore();
 }else if(o.kind==="chase"){
   c.save();c.translate(o.x+d*w*.55,o.y-w*(.91+.13*sin(t*7)));
   c.rotate(sin(t*8)*.5);c.scale(.44+.54*abs(sin(13*t)),1);
   for(let i=-1;i<=1;i+=2){oval(c,i*4,0,4,6,"#ffd992");oval(c,i*3,5,3,3,"#ffc7db");}
   c.restore();
 }
}
