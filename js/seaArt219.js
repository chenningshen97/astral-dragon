import {coasts,tide,aiming,compass} from "./sea219.js";
import {cutJoint219,paintJoint219} from "./rideRig219.js";
import {drawRide219} from "./ride219.js";
import {bakeTide,drawPrincess} from "./tideBossArt219.js";
import {drawSpirit} from "./spiritArt217.js";
import {skyTime} from "./weather.js";
const {PI,sin,cos,min,max,abs}=Math,TAU=2*PI;
const limbs=[],base=[],tags=[],aqua="#86ffff",gold="#ffe7a1",white="#fffaf1";
const caption="bold 19px 'Noto Serif CJK SC',serif";
let glow,bubble,caustic,rays,vignette,atlas;
function surface(w,h){
 const v=document.createElement("canvas");v.width=w;v.height=h;return v;
}
function disc(c,x,y,rx,ry,col,width=0){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);
 if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke();}
 else{c.fillStyle=col;c.fill();}
}
function glint(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();c.moveTo(x,y-r);
 c.quadraticCurveTo(x+1,y-1,x+.64*r,y);c.quadraticCurveTo(x+1,y+1,x,y+r);
 c.quadraticCurveTo(x-1,y+1,x-.64*r,y);c.quadraticCurveTo(x-1,y-1,x,y-r);c.fill();
}
// Pose-space masks share the saddle rig's underlap. The position of the
// swimmer's eye is registered between strokes so that only the stroke changes.
const swimJoints=[
 [[113,98,26,34,"M8 26H137L115 83L114 102L90 119L94 147L75 159H8Z"],
  [115,211,18,17,"M82 206L121 198L145 215L115 260H80Z"],
  [195,149,14,14,"M189 140L201 135L218 137L254 118H285V172H204L192 161Z"]],
 [[391,107,26,30,"M301 55H416L391 99L394 117L375 145L368 167H301Z"],
  [408,199,23,14,"M329 173L387 174L409 188L427 202L421 241H329Z"],
  [449,150,14,12,"M376 136L414 137L437 139L457 144L457 153L430 164L383 163Z"]],
 [[659,108,30,28,"M575 34H692L668 91L660 130L642 142L621 160H575Z"],
  [678,188,22,13,"M575 168H662L682 177L706 210H575Z"],
  [767,166,11,12,"M699 162L735 166L767 157L777 172L729 192H697Z"]],
 [[92,390,22,37,"M22 318H96L91 369L89 397L98 411L130 419L86 475H22Z"],
  [179,450,19,15,"M119 462L173 433L199 444L201 510H129Z"],
  [148,386,12,10,"M81 386L116 388L147 375L154 392L110 411H81Z"]],
 [[382,420,22,33,"M307 379H354L379 406L397 430L389 450H307Z"],
  [412,460,15,13,"M377 476L411 448L428 461L416 516H377Z"],
  [477,357,18,18,"M465 344L493 331L542 348V383L483 379L464 371Z"]],
 [[636,395,17,32,"M583 324H645L639 378L656 415L632 445H583Z"],
  [710,456,13,12,"M686 447L720 448L715 507H688Z"],
  [683,398,13,13,"M649 397L682 383L695 410L670 430L645 417Z"]]
];
function bakeSwimmer(people){
 const scale=1254/865;
 for(let n=0;n<6;n++){
  limbs[n]=swimJoints[n].map(([x,y,u,v,path])=>
   cutJoint219(base[16+n],["",x*scale,y*scale,u*scale,v*scale,
    path.replace(/\d+/g,k=>Math.round(Number(k)*scale))],people[n][0],people[n][1]));
 }
}
function tile(img,x,y,w,h){
 const v=surface(w,h);v.getContext("2d").drawImage(img,x,y,w,h,0,0,w,h);base.push(v);
}
// Clouds, glints and refracted caustics use one set of masks for all rooms.
export function bakeSea219(assets){
 if(typeof document==="undefined"||atlas===assets||!assets.seaFolk219)return;
 atlas=assets;base.length=0;bakeTide(assets);
 for(let j=0;j<4;j++)for(let i=0;i<4;i++)tile(assets.tideItems219,Math.floor(i*313.5),Math.floor(j*313.5),313,313);
 const people=[[12,24,401,339],[432,25,373,338],[830,36,399,313],[40,367,335,370],[444,373,361,370],[843,372,390,367],
  [0,753,395,479],[414,750,404,487],[840,747,411,486]];
 for(const r of people)tile(assets.seaFolk219,...r);
 bakeSwimmer(people);
 for(let y=0;y<3;y++)for(let x=0;x<3;x++)tile(assets.shore219,x*418,y*418,418,418);
 glow=surface(128,128);const g=glow.getContext("2d"),wash=g.createRadialGradient(64,64,0,64,64,64);
 wash.addColorStop(0,"#e7fff9e8");wash.addColorStop(.2,"#62fff49a");wash.addColorStop(.6,"#4ecaff32");wash.addColorStop(1,"#30aaff00");
 g.fillStyle=wash;g.fillRect(0,0,128,128);
 bubble=surface(48,48);const b=bubble.getContext("2d");
 disc(b,24,24,20,20,"#e9ffffa4",1.6);disc(b,17,13,5,3,"#ffffffee");disc(b,33,36,4,2,"#8affffce");
 rays=surface(512,256);const q=rays.getContext("2d"),shaft=q.createLinearGradient(0,0,0,256);
 shaft.addColorStop(0,"#d7ffff7f");shaft.addColorStop(1,"#7effff00");
 q.fillStyle=shaft;
 for(let i=0;i<22;i++){
  const x=60+i*23+17*sin(i*4),width=2+(i%8)*1.55;
  q.beginPath();q.moveTo(x,0);q.lineTo(x+width,0);q.lineTo(x-93+width*2,256);q.lineTo(x-137,256);q.fill();
 }
 caustic=surface(768,236);const t=caustic.getContext("2d"),pixels=t.createImageData(768,236);
 for(let y=0;y<236;y++)for(let x=0;x<768;x++){
  const i=(y*768+x)*4,u=x*.061,v=y*.18;
  const k=abs(sin(u+1.6*cos(.61*v)+.4*sin(u+v))+cos(v+1.8*sin(.7*u))+sin(.43*u+.77*v));
  pixels.data[i]=170;pixels.data[i+1]=247;pixels.data[i+2]=255;
  pixels.data[i+3]=sin(PI*y/236)*min(170,9/(.032+k*k*3));
 }
 t.putImageData(pixels,0,0);
 vignette=surface(512,288);const vc=vignette.getContext("2d"),edge=vc.createRadialGradient(256,135,70,256,135,300);
 edge.addColorStop(0,"#03133100");edge.addColorStop(.6,"#0313310b");edge.addColorStop(1,"#041737a8");vc.fillStyle=edge;vc.fillRect(0,0,512,288);
}
function sprite(c,i,x,y,w,face=1,bend=0,angle=0){
 const img=base[i];if(!img)return;
 const h=w*img.height/img.width;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(face,1+bend);c.drawImage(img,-w/2,-h,w,h);c.restore();
}
function halo(c,x,y,r,alpha){
 c.save();c.globalCompositeOperation="lighter";c.globalAlpha=alpha;c.drawImage(glow,x-r,y-r,2*r,2*r);c.restore();
}
function shoal(c,w){
 const t=w.t,s=w.s,night=w.sky.night;
 // Follow the painted tideline. Foam breaks into short highlights near
 // the rocks, fading at both ends rather than drawing a hard water plane.
 const k=tide(s),advance=15*k+8*sin(t*1.16);
 c.save();
 for(let n=0;n<90;n++){
  const y=328+n*5.4,x=1080+104*sin((y-373)*.038)+48*sin(y*.074)-advance;
  const light=.5+.5*sin(.19*n-t*1.7);
  c.globalAlpha=(night?.6:.4)*light*sin(n*PI/90);
  c.drawImage(glow,x-40,y-14,80,28);
  if(n%4===0)glint(c,x+sin(n)*23,y,3+light*6,white);
 }
 c.restore();
 if(w.sky.weather==="rain"||w.sky.weather==="storm"){
  c.strokeStyle="#dbffff8a";c.lineWidth=1.6;c.beginPath();
  for(let i=0;i<(w.lite?38:126);i++){
   const y=(i*137+t*676)%925,x=(1920+i*63-y*.17)%1550;
   c.moveTo(x,y);c.lineTo(x-3,y+17);
  }c.stroke();
 }
}
function swimFish(c,i,x,y,w,f,t){
 const bend=sin(t*6.5+i)*.062;
 sprite(c,i,x,y,w*(1+abs(bend)),f,bend*.45,bend);
}
function water(c,w){
 const {t,lite,a}=w;
 if(!lite){
  c.save();c.globalCompositeOperation="lighter";
  c.globalAlpha=a.room===6?.1:.22;
  c.drawImage(rays,-105+sin(t*.37)*44,-8,1700,683);
  c.globalAlpha=.14+.05*sin(t*.56);
  c.drawImage(caustic,-76+sin(t*.64)*65,364+sin(t)*12,1710,505);
  c.restore();
 }
 if(a.room!==4){
  const count=lite?4:10;
  for(let i=0;i<count;i++){
   const f=i<5?1:-1,x=(t*(i<5?63:43)+i*71+(i<5?990:330))%1896-180;
   const y=175+(i%3)*36+22*sin(x*.009+i);
   c.globalAlpha=a.room===2?.67:.83;
   swimFish(c,(i>>1)%4,f===1?x:1536-x,y,35+(i%3)*11,f,t+i);
  }c.globalAlpha=1;
 }
}
function motes(c,w){
 const {t,lite,wet,a}=w;
 const n=wet?(lite?19:79):(lite?11:29);
 for(let i=1;i<=n;i++){
  const d=i*174.93, x=(d+42*sin(i+t*.42))%1536,y=880-((i*97.2+t*(16+i%7*6))%900);
  const r=1+i%7;
  c.globalAlpha=.43+.26*sin(t*1.8+i);
  if(wet&&i%3===0)c.drawImage(bubble,x-r,y-r,r*2,r*2);
  else if(!(i%5))glint(c,x,y,r*1.21,i%2?aqua:white);
  else disc(c,x,y,r*.34,r*.34,wet?aqua:gold);
 }
 c.globalAlpha=1;
}
function ebbEffect(c,w){
 const {t,a}=w;
 if(a.room===0){
  shoal(c,w);
  if(w.sky.night){c.fillStyle="#14155218";c.fillRect(0,0,1536,864);}
 }else if(w.wet)water(c,w);
 else if(w.sky.night||a.lights){
  c.fillStyle=a.lights?"#191a4522":"#17144659";c.fillRect(0,0,1536,864);
  if(a.lights){
   for(let i=0;i<12;i++){
    const x=100+i*123,y=90+36*sin(i*1.1+t*.64);
    halo(c,x,y,63,.57);glint(c,x,y,9,gold);
   }
  }
 }
}
function current(c,w,o){
 const {a,t}=w,dir=a.compass[o.i],ok=dir===aiming[o.i];
 c.save();c.translate(o.x,o.y-45);c.rotate(dir*PI*.5);
 c.strokeStyle=ok?"#aeffe8":"#fff6ce";c.lineWidth=3;
 for(let i=0;i<3;i++){
  const v=(t*.75+i/3)%1,x=39+77*v;
  c.globalAlpha=1-v;
  c.beginPath();c.moveTo(x,-11);c.lineTo(x+11,0);c.lineTo(x,11);c.stroke();
 }
 c.restore();
}
function drawObject(c,w,o){
 const {a,t,s}=w,{x,y,i,key:k}=o;
 const u=sin(t*2+x*.01),face=x<w.p.x?1:-1;
 let h=61;
 if(k==="back"||k==="next"||k==="house"){
  h=50;
  if(k!=="house"&&!(k==="next"&&a.room>=a.open)){
   halo(c,x,y-27,51,.6);
   c.save();c.translate(x+(k==="back"?-1:1)*u*5,y-19);c.scale(k==="back"?-1:1,1);
   c.lineJoin="round";c.lineCap="round";
   for(let j=0;j<2;j++){
    c.strokeStyle=j?gold:"#11407399";c.lineWidth=j?5:9;
    c.beginPath();c.moveTo(-6,-14);c.lineTo(10,0);c.lineTo(-6,14);c.stroke();
   }c.restore();
  }
 }else if(k==="fish"){
  h=20;disc(c,x,y,40,11,"#00578070");
  disc(c,x,y,42+u*4,13+u*2,"#fff6c9d9",1.8);
  swimFish(c,a.room===6?3:a.room,x+sin(t)*11,y+7,40,cos(t)>0?1:-1,t);
 }else{
  disc(c,x,y+1,k==="tank"?85:41,k==="tank"?13:9,"#13234144");
  if(k==="farm"||k==="tank"){
   const tank=k==="tank";h=tank?222:126;
   sprite(c,30,x,y+(tank?37:25),tank?212:143);
   const cy=y-(tank?36:24);
   if(tank){
    sprite(c,15,x,cy,163);
    for(let j=0;j<4;j++)if(a.tank&1<<j){
     const b=t*.82+j*1.58;
     swimFish(c,j,x+sin(b)*41,cy-93+(j%3)*19+4*sin(2*b),31,cos(b)>0?1:-1,t);
    }
   }else{
    const mature=a.nursery&&skyTime(s)>=a.nursery;
    sprite(c,mature?5:6,x,cy,a.nursery?93:68);
    if(mature)halo(c,x,cy-34,52,.5);
   }
  }else if(k==="vendor"){
   h=139;
   if(!w.wet)sprite(c,28,x-42,y,169);
   sprite(c,25,x+(w.wet?0:40),y+2,105,face,.016*u);
  }else if(k==="seat"||k==="sleep"){
   h=84;sprite(c,29,x,y+10,123);
  }else if(k==="altar"){
   h=175;
   drawPrincess(c,w.assets,x,y+u*5,190,face,t,"idle",w.lite);
  }else if(k==="guest"||k==="guide"){
   h=126;sprite(c,26,x,y,132,face,.016*u,u*.018);
  }else if(k==="seer"||k==="captain"||k==="citizen"){
   h=159;sprite(c,o.art,x,y+u*6,140,k==="captain"?face:1,.019*u,u*.035);
  }else{
   const flow=k==="flow",shrine=k==="memory",large=k==="cave"||flow||shrine;
   h=large?117:k==="hoard"?81:k==="gather"?45:k==="crab"?62:69;
   if(flow||shrine||k==="song"||k==="conch")halo(c,x,y-40,91,.35+.08*u);
   if(flow)current(c,w,o);
   sprite(c,o.art,x,y+(k==="crab"?0:u*3),h,k==="crab"?o.face:1,.02*u,k==="crab"?.04*sin(10*t):.02*u);
   if(flow&&a.compass[i]===aiming[i])sprite(c,12,x-31,y+4,58);
   if(k==="hoard"||k==="song"&&w.target===o)glint(c,x+18,y-h*.75,11+5*u,white);
  }
 }
 o.h=h;
}
function label(c,w,o){
 const active=o===w.target,near=o===w.near;
 if(w.mode&&!["speak","shop"].includes(w.mode))return;
 if(!near&&!active&&(o.key==="crab"||o.key==="gather"||o.key==="hoard"||o.key==="citizen"||o.key==="dig"))return;
 if(!active&&!near&&abs(o.x-w.p.x)<101&&abs(o.y-o.h-w.p.y+60)<118)return;
 let text=o.title;
 if(o.key==="flow")text+=" · "+compass[w.a.compass[o.i]];
 if(o.key==="next"&&w.a.room===w.a.open)text="未通行";
 if(!tags[text]){c.font=caption;tags[text]=c.measureText(text).width+30;}
 const width=tags[text],x=o.x;
 let y=o.y-o.h-26;
 if(abs(x-w.p.x)<width*.5+(w.mount.id>=0?119:65)&&y>w.p.y-(w.mount.id>=0?203:156)&&y<w.p.y+16)
  y=min(y,w.p.y-(w.mount.id>=0?219:181));
 c.beginPath();c.roundRect(x-width/2,y-17,width,33,15);
 c.fillStyle=active?"#fff0bf":near?"#123a4bf8":"#07213cc9";c.fill();
 c.lineWidth=1.35;c.strokeStyle=active?"#c78b43":near?white:"#fff2c89c";c.stroke();
 c.fillStyle=active?"#41301e":white;c.fillText(text,x,y+1);
 if(active){
  const yy=y+24+sin(w.t*4)*3;
  glint(c,x,yy,10,"#a26032");glint(c,x,yy,8,white);
 }
}
function swimmer(c,w){
 const {p,swim:s,stroke:r,t}=w;
 const vertical=abs(p.dir.y)>.8;
 const frame=s<.19?(p.dir.y<-.8?20:19):vertical?p.dir.y<0?20:21:16+Math.round(1-cos(r));
 const n=frame-16,down=frame>=19,hair=sin(t*2.15+r*.72-.64);
 const k=down?.369:frame===17?.427:.416;
 const angle=(down?0:w.drift)+.026*sin(t*1.7+r);
 c.save();c.translate(p.x,p.y-77+sin(t*2.4)*4+sin(r)*s*2);
 c.scale(p.face*w.look.scale,w.look.scale);c.rotate(angle);
 const im=base[frame],bones=limbs[n];
 // Register on the eyes in profile instead of the changing bounds of the skirt.
 c.scale(k,k);c.translate(down?-im.width*.5:frame===16?-214:frame===17?-207:-213,
  down?-im.height*.5:frame===16?-147:frame===17?-148:-168);
 const kick=sin(r*1.08+t*1.1);
 c.drawImage(im,0,0);
 paintJoint219(c,bones[0],hair*.067+w.drift*.094);
 paintJoint219(c,bones[1],kick*(down?.072:.109));
 paintJoint219(c,bones[2],(down?.055:.082)*sin(t*2.1+r-.76));
 c.restore();
 if(!w.lite)for(let j=0;j<4;j++){
  const b=(t*.71+j*.25)%1,x=p.x+p.face*(down?21:48)+sin(6*b)*10;
  c.globalAlpha=1-b;c.drawImage(bubble,x,p.y-96-70*b,12-6*b,12-6*b);
 }c.globalAlpha=1;
}
function actor(c,w){
 const {t,wet,a,p,mode,look,s}=w;
 for(let j=0;j<72;j+=3){
  const left=w.wake[j+2]-t;if(left<=0)continue;
  const x=w.wake[j],y=w.wake[j+1];
  c.globalAlpha=left*.78;
  if(wet)c.drawImage(bubble,x+sin(j+t*3)*8,y-53*(1-left),14*left+4,14*left+4);
  else if(a.room===0)disc(c,x,y,33-22*left,9-6*left,"#fff9da",1.65);
  else glint(c,x,y,5,gold);
 }
 c.globalAlpha=1;
 if(s.sky.battle.tide?.follow&&a.room!==4)drawPrincess(c,w.assets,w.ally.x,w.ally.y,118,p.face,t,"idle",w.lite);
 if(a.ride<0||a.room===5){
  if(w.spirit)drawSpirit(c,w.spirit,s,p,t,w.lite);
 }
 if(mode==="fishing"||mode==="wait"||mode==="sleep"){
  sprite(c,mode==="fishing"?32:31,p.x,p.y,155,1,.015*sin(3*t));return;
 }
 if(drawRide219(c,w.mount,p.x,p.y,look.scale,w.lite,wet))return;
 if(wet){
  disc(c,p.x,p.y,43,9,"#051a4650");halo(c,p.x,p.y-64,108,.22);swimmer(c,w);
 }else{
  look.face=p.face;w.rig.draw(c,p.x,p.y,look);
  if(a.room===0&&(w.sky.weather==="storm"||w.sky.weather==="rain"))sprite(c,33,p.x+42,p.y-54,148,1,0,.16*sin(t*2));
 }
}
export function paintSea219(w){
 const {a,c,t,view,assets,all,p}=w;
 c.setTransform(w.scale,0,0,w.scale,w.offsetX,w.offsetY);
 const bg=assets[coasts[a.room][1]];
 // Only the peripheral scenery extends on ultrawide monitors. Actors, labels
 // and pointer coordinates always share one isotropic projection.
 if(w.offsetX>0||w.offsetY>0){
  c.save();c.resetTransform();c.drawImage(bg,0,0,view.width,view.height);
  c.fillStyle="#001931bd";c.fillRect(0,0,view.width,view.height);c.restore();
 }
 c.drawImage(assets[coasts[a.room][1]],0,0,1536,864);
 ebbEffect(c,w);
 if(w.auto){
  const dx=w.auto.x-p.x,dy=w.auto.y-p.y,len=Math.hypot(dx,dy);
  for(let d=49+t*76%41;d<len-28;d+=41)glint(c,p.x+dx*d/len,p.y+dy*d/len,7,gold);
 }
 for(const o of all)if(!o.hidden)drawObject(c,w,o);
 actor(c,w);
 if(w.wet&&!w.lite){
  sprite(c,13,60,902,245,1,.024*sin(t),.06*sin(t*.63));
  sprite(c,12,1478,925,232,-1,.03*sin(t),.045*sin(t*.64));
  if(a.room===6||a.room===2)sprite(c,10,1317+sin(.74*t)*48,243+sin(t)*20,94,1,.035*cos(2*t));
 }
 motes(c,w);c.drawImage(vignette,0,0,1536,864);
 if(!document.body.classList.contains("hudHidden217")){
  c.textAlign="center";c.textBaseline="middle";c.font=caption;
  for(const o of all)if(!o.hidden)label(c,w,o);
 }
 if(t-w.arrival<.34&&!w.lite){
  c.globalAlpha=.88*(1-(t-w.arrival)/.34);c.fillStyle="#092941";c.fillRect(0,0,1536,864);c.globalAlpha=1;
 }
}
