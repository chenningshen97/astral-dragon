import {cubSkin,FOUR} from "./spirits217.js";
import {drawSpirit,drawAnimal} from "./spiritArt217.js";
import {behindLumi} from "./motion.js";
import {paintCub} from "./nianArt.js";
import {frontier,relics,pledges,west,east,tablet,hollow,gate,beams,prismEnd,lensCount,chant,windRing,inWind,chambers} from "./ancient218.js";

const {PI,sin,cos,hypot,min,max,abs,atan2}=Math,turn=2*PI;
const hues=["#bbff97","#8eedff","#ffd083","#ffd897","#df80ff","#fffbe3"];
const exits=["铃谷原野",...chambers.map(v=>v.title)];
const count=["一","二","三"];
let baked;
function tile(w,h){
 const pic=document.createElement("canvas");pic.width=w;pic.height=h;return pic;
}
export function bakeDepths(assets){
 if(baked)return baked;
 const lamps=hues.map(col=>{
  const cv=tile(128,128),c=cv.getContext("2d"),g=c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,"#fffddd");g.addColorStop(.15,col+"d2");g.addColorStop(.41,col+"72");g.addColorStop(1,col+"00");
  c.fillStyle=g;c.fillRect(0,0,128,128);return cv;
 });
 const edge=tile(768,432),c=edge.getContext("2d"),shade=c.createLinearGradient(0,0,0,432);
 shade.addColorStop(0,"#0a112f6e");shade.addColorStop(.26,"#0a112f00");
 shade.addColorStop(.77,"#0a112f00");shade.addColorStop(1,"#10142a97");
 c.fillStyle=shade;c.fillRect(0,0,768,432);
 const avatar=tile(452,268);
 return baked={lamps,edge,sky:cliffs(assets.skyway218),avatar,ac:avatar.getContext("2d")};
}
function oval(c,x,y,a,b,col,w=0){
 c.beginPath();c.ellipse(x,y,a,b,0,0,turn);
 if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke();}
 else{c.fillStyle=col;c.fill();}
}
function glow(c,j,x,y,r){
 c.save();c.globalCompositeOperation="lighter";c.drawImage(baked.lamps[j],x-r,y-r,r*2,r*2);c.restore();
}
function spark(c,x,y,k,col){
 c.fillStyle=col;c.beginPath();c.moveTo(x,y-k);c.quadraticCurveTo(x,y,x+.81*k,y);
 c.quadraticCurveTo(x,y,x,y+k);c.quadraticCurveTo(x,y,x-.81*k,y);c.quadraticCurveTo(x,y,x,y-k);c.fill();
}
function marker(c,x,y,t,hue){
 c.save();c.translate(x,y+sin(t*3)*3);c.rotate(PI/4);
 c.fillStyle="#18283a";c.fillRect(-9,-9,18,18);c.strokeStyle=hue;c.lineWidth=1.7;c.strokeRect(-9,-9,18,18);
 c.rotate(-PI/4);spark(c,0,0,9,hue);c.restore();
}
function enamel(c,x,y,label,color="#ffdfa2"){
 const w=label.length*18+29,h=31;
 c.save();c.translate(x,y);
 c.fillStyle="#0c1938dc";c.strokeStyle=color;c.lineWidth=1;
 c.beginPath();c.roundRect(-w*.5,-h,w,h,16);c.fill();c.stroke();
 c.beginPath();c.moveTo(-5,0);c.lineTo(0,6);c.lineTo(5,0);c.fillStyle=color;c.fill();
 c.font="600 17px 'Noto Serif CJK SC',serif";c.textAlign="center";c.textBaseline="middle";c.fillText(label,0,-16);c.restore();
}
function rune(c,x,y,r,t,hue,active){
 c.save();c.translate(x,y);c.scale(1,.38);
 oval(c,0,0,r,r,"#1824514f");oval(c,0,0,r,r,hue,1.6);
 if(active){
  oval(c,0,0,r-7,r-7,hue,1.2);
  c.rotate(t*.46);c.fillStyle=hue;
  for(let j=0;j<8;j++){
   c.rotate(PI/4);c.beginPath();c.arc(0,0,r+5,.10,.68);c.stroke();
   spark(c,r+5,0,j%2?4:8,hue);
  }
 }
 c.restore();
}
function item(w,n,x,y,h,angle=0){
 const c=w.c,img=w.assets.sites2,r=img.width/4;
 c.save();c.translate(x,y);c.rotate(angle);
 c.drawImage(img,n%4*r+2,(n>>2)*r+2,r-4,r-4,-h/2,-h,h,h);
 c.restore();
}
function exit(w,o,t){
 const {c,a}=w,{x,y}=o,home=o===west,lock=!home&&a.room===frontier(a);
 const label=home?a.hollow?chambers[0].title:exits[a.room]:exits[a.room+2];
 const col=home?"#f7dfaf":lock?"#e7d7e2":"#9ffffb";
 rune(c,x,y,39,t,col,!lock);
 if(hypot(w.p.x-x,w.p.y-y)<80)c.globalAlpha=.52;
 if(lock){
  item(w,6,x,y,104);marker(c,x,y-54,t,"#d9c3ff");
 }else{
  item(w,5,x,y,114);
  glow(c,home?3:1,x,y-50,27+2*sin(t*3));
 }
 c.globalAlpha=1;
 if(!w.quiet)enamel(c,x,y-124,label,col);
}
function chest(w,t){
 const {a,p,c}=w,r=a.room;
 if(a.caches&1<<r||r===0&&!a.hollow)return;
 const o=relics[r].at(-1),{x,y}=o;
 const d=hypot(p.x-x,p.y-y),awake=frontier(a)>r;
 if(awake||d<185){
  const f=max(0,min(1,(202-d)/76));
  if(awake&&f>0){
   c.save();c.globalAlpha=f;
   rune(c,x,y,38,t,"#ffe88f",true);item(w,8,x,y,90);c.restore();
   if(d<109&&!w.quiet)enamel(c,x,y-96,"秘藏宝匣");
  }
  glow(c,3,x,y-45,24+10*sin(t*4));spark(c,x,y-45,12,"#fffec9");
  for(let j=0;j<6;j++){
   const u=(j*.61+t*.7)%1;
   spark(c,x+cos(t+j*2.4)*28,y-67*u,sin(PI*u)*8,"#ffe789");
  }
 }
}
function forest(w,t){
 const {a,c}=w;
 if(a.hollow){
  const d=1177-w.p.x;
  if(!(a.caches&1)&&d>30)for(let j=0;j<16;j++){
   const u=(t*.12+j*.0625)%1,x=w.p.x+u*d,y=w.p.y+(650-w.p.y)*u+28*cos(u*13);
   spark(c,x,y,7*sin(u*PI),"#fffcb0");
  }
  return;
 }
 if(a.lit===7){
  const {x,y}=hollow;
  c.save();c.translate(x,y);c.scale(1,1.13);
  c.drawImage(w.assets.vistas2,514,514,508,508,-124,-240,248,248);c.restore();
  rune(c,x,y,53,t,"#baff8e",true);glow(c,0,x,y-61,45);
  if(!w.quiet)enamel(c,x,y-159,"萤火树洞","#e0ffac");
  return;
 }
 for(let j=0;j<3;j++){
  const {x,y}=relics[0][j],lit=a.lit&1<<j;
  rune(c,x,y,37,t,"#ebff99",!!lit);
  item(w,11,x,y,110,lit?.03*sin(t*3):0);
  if(lit)glow(c,3,x+16,y-46,37+3*sin(t*3));
  for(let k=0;k<10;k++){
   const u=k*.63+t*1.46,x1=x+45*sin(u),y1=y-55+cos(t*2+2*k)*23+32*sin(u*4);
   glow(c,0,x1,y1,6+3*cos(k+t*5));
  }
 }
}
function beam(c,x,y,dx,dy,t,hit){
 c.save();c.lineCap="round";c.lineWidth=9;c.strokeStyle=hit?"#42d3ff7b":"#d0bbff83";
 c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke();
 c.strokeStyle=hit?"#b5ffff":"#ebdaff";c.lineWidth=2.9;c.stroke();
 for(let i=0;i<3;i++){
  const f=(t*.55+i/3)%1;
  spark(c,x+dx*f,y+dy*f,8,"#fff");
 }
 c.restore();
}
function crystal(w,t){
 const {a,c}=w,k=lensCount(a),slots=relics[1];
 beam(c,223,551,slots[0].x-223,slots[0].y-600,t,true);glow(c,1,223,551,51);
 const end=prismEnd;
 for(let j=0;j<3;j++){
  const o=slots[j],next=j===2?end:slots[j+1],{x,y}=o,
   angle=atan2(next.y-y,next.x-x)+(a.lens[j]-beams[j])*PI/2;
  if(j>k)continue;
  const length=j===k?130:hypot(next.x-x,next.y-y);
  beam(c,x,y-49,cos(angle)*length,sin(angle)*length,t,k>j);
 }
 for(let j=0;j<3;j++){
  const {x,y}=slots[j],active=j<=k;
  rune(c,x,y,42,t,active?"#8dffff":"#d9dbff",active);
  item(w,10,x,y+3*sin(t*2+j),102);
  if(active)glow(c,1,x,y-52,30);
  if(!w.quiet&&w.near===slots[j]&&j===k)enamel(c,x,y-118,"旋转九十度","#afffff");
 }
 rune(c,end.x,end.y,42,t,"#acf5ff",k===3);
 item(w,6,end.x,end.y,109);if(k===3)glow(c,1,end.x,end.y-43,40);
}
// Reuse the painted stone and cloud textures from this very bridge. Each
// gap is traced across the railing, through its thickness to the open sky.
// Build the ragged edge once, then move only the lifted crossing pieces.
const faults=[
 [472,695,"M481 205L681 206L668 275L670 320L643 344L646 394L626 410L630 451L644 476L637 502L655 535L666 541L657 594L672 620L655 704L531 760L520 679L504 641L507 580L492 538L515 491L491 459L514 407L496 395L508 344L491 310L507 274Z"],
 [863,1060,"M883 188L1045 218L1047 271L1042 308L1026 330L1032 398L1000 430L1006 478L992 498L999 535L995 578L1013 616L998 645L1018 702L1014 794L914 757L898 720L907 681L895 649L903 605L883 575L898 531L890 477L910 440L891 409L895 364L880 338L891 312L878 271Z"],
 [1230,1345,"M1241 217L1341 212L1342 262L1353 310L1329 339L1320 380L1326 432L1314 471L1324 502L1312 541L1322 588L1330 610L1326 668L1268 721L1234 638L1245 606L1239 546L1252 523L1249 480L1261 446L1255 397L1240 371L1248 305L1244 268Z"]
];
function cliffs(img){
 const cv=tile(1536,864),c=cv.getContext("2d");
 const hole=new Path2D();
 for(const f of faults)hole.addPath(new Path2D(f[2]));
 c.save();c.clip(hole);
 const g=c.createLinearGradient(0,225,0,720);
 g.addColorStop(0,"#eed4d7");g.addColorStop(.42,"#9088bc");g.addColorStop(1,"#ffd9d4");
 c.fillStyle=g;c.fillRect(0,0,1536,864);
 const source=tile(480,294),fog=source.getContext("2d");
 const fade=fog.createLinearGradient(0,0,0,292);
 fade.addColorStop(0,"#fff0");fade.addColorStop(.30,"#fff");fade.addColorStop(.68,"#fff");fade.addColorStop(1,"#fff0");
 for(let i=0;i<3;i++){
  const x=faults[i][0]-90;
  for(let j=0;j<3;j++){
   fog.globalCompositeOperation="copy";
   fog.drawImage(img,518+i*9,521+(i*31+j*7)%12,261,88,0,0,480,294);
   fog.globalCompositeOperation="destination-in";fog.fillStyle=fade;fog.fillRect(0,0,480,294);
   c.drawImage(source,x-27*j,148+192*j);
  }
 }
 c.fillStyle="#6b67ac36";c.fillRect(0,0,1536,864);
 // Inward shadows keep the rail cuts and floating stones legible over clouds.
 c.lineJoin="round";
 c.strokeStyle="#56477f55";c.lineWidth=21;c.stroke(hole);
 c.strokeStyle="#674c75";c.lineWidth=10;c.stroke(hole);
 c.strokeStyle="#fddaa6";c.lineWidth=5;c.stroke(hole);
 c.restore();
 // Blend cloud cuts into the sky at both edges of the bridge. The two
 // silhouettes are drawn once and shared by all visits to the pass.
 const mist=c.createLinearGradient(0,209,0,742);
 mist.addColorStop(0,"#fff0");mist.addColorStop(.12,"#fff");
 mist.addColorStop(.84,"#fff");mist.addColorStop(1,"#fff0");
 c.globalCompositeOperation="destination-in";c.fillStyle=mist;c.fillRect(0,0,1536,864);
 c.globalCompositeOperation="destination-over";c.drawImage(img,0,0,1536,864);
 return cv;
}
const bridges=[
 [0,522,510,37],[0,579,477,43],[0,639,446,44],
 [1,884,473,40],[1,948,509,42],[1,1003,539,38],
 [2,1236,529,37],[2,1287,513,32],[2,1338,524,35]
];
function stepStone(c,img,on,t,q,k){
 const x=q[1],y=q[2],r=q[3],v=on?sin(t*1.8+k)*4:sin(t+k)*8+98;
 c.save();c.translate(x,y+v);
 if(!on)c.globalAlpha=.42;
 if(on)glow(c,3,0,6,r+12);
 // A carved, double-beveled, octagonal tile with unpainted rock below.
 c.save();c.scale(r/42,r/83);
 for(let i=0;i<4;i++){
  c.beginPath();
  const a=43-i*1.6,h=22-i*7;
  for(let j=0;j<8;j++)c.lineTo(a*cos(j*PI/4+PI/8),h+a*sin(j*PI/4+PI/8));
  c.closePath();
  if(i<3){c.fillStyle=i===0?"#654779":i===1?"#bb8c75":"#ffdf90";c.fill();}
  else{
   c.clip();c.drawImage(img,498+31*(k%4),312,88,49,-42,-42,84,84);
   c.strokeStyle="#b87748";c.lineWidth=5;c.stroke();
   oval(c,0,0,23,23,"#cd8d49",1.7);spark(c,0,0,21,"#dfa552");spark(c,0,0,13,"#fff5bd");
  }
 }
 c.restore();
 if(on)spark(c,r*.43,-18,4+2*cos(3*t+k),"#ffffcc");
 c.restore();
}
function sky(w,t){
 const {a,c}=w;
 for(let i=0;i<bridges.length;i++)stepStone(c,w.assets.skyway218,a.bridge>bridges[i][0],t,bridges[i],i);
 for(let j=0;j<3;j++){
  const {x,y}=relics[2][j];
  if(j>a.bridge)continue;
  const phase=windRing(w.t,j),inTime=inWind(phase,w.lite),beat=j===a.bridge;
  rune(c,x,y,43,t,"#ffe99d",!beat);
  item(w,11,x-18,y-18,119,.035*sin(t*2+j));
  if(!beat){glow(c,2,x,y-71,40);continue;}
  const h=y-71;
  oval(c,x,h,47,47,"#4a213e48");
  oval(c,x,h,43,43,"#ffe462",5);
  const r=w.lite?44:87-phase*63;
  oval(c,x,h,r,r,inTime?"#a3ffdf":"#fff",3.5);
  if(inTime)glow(c,0,x,h,38);
  if(!w.quiet)enamel(c,x,h-86,"风台 · "+count[j],inTime?"#9cffeb":"#ffe89d");
 }
}
function sanctum(w,t){
 const {c,a}=w;
 item(w,9,tablet.x,tablet.y,111,.03*sin(t));
 if(!w.quiet&&w.near===tablet)enamel(c,tablet.x,tablet.y-119,"守钟人遗书");
 for(let i=0;i<4;i++){
  const {x,y}=relics[3][i],f=FOUR[i],lit=chant.indexOf(i)<a.verse;
  const use=!!(a.read&&i===chant[a.verse]);
  rune(c,x,y,55,t,f.color,lit||use);
  c.save();c.globalAlpha=lit?1:use?.94:.59;
  if(lit||use)glow(c,i,x,y-55,65);
  drawAnimal(c,i,2,x,y-10,lit?162:130,x>770?-1:1,t,w.lite,0,0,use?"alert":"",-1,false);
  c.restore();
  if(!w.quiet&&a.verse<4&&w.near!==relics[3][i])enamel(c,x,y-136,pledges[i],f.color);
 }
}
function abyss(w,t){
 const {c}=w,{x,y}=gate;
 c.fillStyle="#160c39a7";c.fillRect(0,0,1536,864);
 for(let i=0;i<6;i++){
   const x=160+i*228+sin(i+t*.18)*73,y=820+cos(t*.3+i)*63;
   c.save();c.globalAlpha=.23;c.translate(x,y);c.scale(2,.45);glow(c,4,0,0,201);c.restore();
 }
 glow(c,4,x,y-212,209);
 rune(c,x,y,187,t,"#eab1ff",true);
 c.save();c.translate(x,y-201);
 for(let j=0;j<3;j++){
  c.rotate(t*(j===1?-.79:.43));
  const r=179+j*20;
  oval(c,0,0,r,r,"#ffa4e6",1.5);
  for(let i=0;i<16;i++){
   c.rotate(PI/8);spark(c,r,0,i%4?6:13,j%2?"#ffb7e7":"#efceff");
  }
 }
 c.restore();
 if(w.assets.eclipse218){
  const img=w.assets.eclipse218;
  c.drawImage(img,0,0,img.width,img.height*.5,x-341,y-371+9*sin(t*1.57),684,342);
 }else item(w,5,x,y,380);
 if(!w.quiet)enamel(c,x,y-421,"蚀月之门","#ffd9fb");
}
function scene(w,t){
 const {a,c}=w,r=a.room;
 c.drawImage(r===2?baked.sky:w.assets[a.hollow?"grove":chambers[r].asset],0,0,1536,864);
 if(!r)forest(w,t);
 if(r===1)crystal(w,t);
 if(r===2)sky(w,t);
 if(r===3)sanctum(w,t);
 if(r===4)abyss(w,t);
 if(!w.lite){
  // Scene-local falls and spring glints use only prepainted light kernels.
  if(r===1){
   for(let i=0;i<40;i++){
    const f=(t*1.2+i*.17)%1,x=i%3?623+12*cos(i*4.16):740+8*sin(i);
    c.fillStyle="#e8ffffa9";c.fillRect(x,137+56*f,2,8+9*f);
    if(i%3===0)oval(c,874+i*6,153+22*cos(i),3+25*f,2,"#ddffff6a",1);
   }
  }
  for(let j=0;j<64;j++){
   const u=(j*.617+t*.089)%1,x=(j*117.45+sin(t*.6+j)*38+1800)%1560;
   const y=(r===2?u:1-u)*822+sin(j+t)*13;
   c.globalAlpha=.92*sin(u*PI);
   if(r===2){
    c.beginPath();c.ellipse(x,y,6,2.5,cos(j)*t,0,turn);c.fillStyle="#ffb5cf";c.fill();
   }else if(j%5===0)glow(c,r,x,y,9+4*cos(t+j));
   else spark(c,x,y,2+j%5,hues[r]);
  }
  c.globalAlpha=1;
 }
 exit(w,west,t);
 if(!a.hollow&&r!==4)exit(w,east,t);
 if(r!==4)chest(w,t);
}
function escort(w,t){
 const {p,c,a,look,rig,cub,s}=w;
 let lift=0;
 if(a.room===2&&!w.lite)for(const f of faults){
   if(p.x>f[0]&&p.x<f[1])lift=sin((p.x-f[0])/(f[1]-f[0])*PI)*(22+3*sin(t*4));
 }
 if(!w.lite){
  for(const f of w.steps){
   if(f.life<=0)continue;
   const v=f.life/.69;c.globalAlpha=v;
   if(a.room===1)oval(c,f.x,f.y,19-v*13,7-v*4,"#abffff",1);
   else spark(c,f.x+4*cos(t*4+f.y),f.y+v*26-26,7*v+2,hues[a.room]);
  }
  c.globalAlpha=1;
 }
 const cubFirst=behindLumi(cub,p,look.scale),spFirst=w.spirit?.y<=p.y;
 if(cubFirst)drawCub(w,t);if(spFirst)drawSpirit(c,w.spirit,s,p,t,w.lite);
 look.face=p.face;
 if(!w.lite&&(a.room===1||a.room>=3)){
  const ac=baked.ac;
  ac.clearRect(0,0,452,268);rig.draw(ac,226,246,look);
  c.save();c.translate(p.x,p.y+1);c.scale(1,-.54);c.globalAlpha=.16;
  c.drawImage(baked.avatar,-226,-246);c.restore();c.drawImage(baked.avatar,p.x-226,p.y-246);
 }else{
  if(lift>0){oval(c,p.x,p.y,30-lift*.64,5,"#1b203d57");look.drawShadow=false;}
  rig.draw(c,p.x,p.y-lift,look);look.drawShadow=true;
 }
 if(!cubFirst)drawCub(w,t);if(!spFirst)drawSpirit(c,w.spirit,s,p,t,w.lite);
}
function drawCub(w,t){
 const s=w.s;
 if(!s.nian?.wins||!s.nian.follow)return;
 const o=w.cub;
 paintCub(w.c,w.assets,s.nian.bond>=90?2:1,o.run?(o.phase<.46?3:4):0,o.x,o.y,71,o.x>w.p.x?-1:1,t,w.lite,o.run?sin(o.phase*PI)*.5:0,cubSkin(s));
}
export function drawAncient(w){
 const {c,a,p,z,ratio}=w,t=w.lite?0:w.t;
 w.quiet=document.body.classList.contains("hudHidden217");
 c.setTransform(ratio*z,0,0,ratio*z,w.sx*ratio,w.sy*ratio);
 scene(w,t);
 if(!w.quiet){
  const aim=w.auto||w.target;
  const dx=aim.x-p.x,dy=aim.y-p.y,len=hypot(dx,dy);
  if(len>99){
   if(w.auto){
    c.save();c.strokeStyle="#fff3b6";c.lineWidth=2.5;c.setLineDash([6,11]);c.lineDashOffset=-t*37;
    c.beginPath();c.moveTo(p.x,p.y);c.lineTo(aim.x,aim.y);c.stroke();c.restore();
   }
   if(aim!==gate&&aim.k!=="ground"&&a.room!==2)marker(c,aim.x,aim.y+31,t,"#ffe58a");
  }
 }
 escort(w,t);
 if(w.glint>0&&!w.lite){
  const u=1-w.glint;
  c.save();c.translate(w.fxX,w.fxY-24);
  c.globalAlpha=1-u;glow(c,a.room,0,0,140*u);
  oval(c,0,0,116*u,48*u,"#ffea9e",3);
  for(let i=0;i<21;i++){
   const v=u*(46+i*3);
   spark(c,v*cos(i*2.4),.63*v*sin(i*2.4)-u*95,4+8*sin(u*PI),i%2?hues[a.room]:"#fffbd3");
  }
  c.restore();
 }
 c.drawImage(baked.edge,0,0,1536,864);
 if(w.life>0&&!w.lite){c.globalAlpha=w.life*1.8;c.fillStyle="#14213d";c.fillRect(0,0,1536,864);c.globalAlpha=1;}
}
