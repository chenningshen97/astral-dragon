import {islands} from "./isles220.js";
import {drawRide219} from "./ride219.js";
import {drawDawn} from "./sunBoss220Art.js";
const {sin,cos,abs,min,max,hypot,atan2,PI}=Math,TAU=PI*2;
const gold="#ffe19d",snow="#fffbee",navy="#192447",ink=["#5cffe1","#b2dfff","#ffa656","#9a94ff","#ff5c98","#e5ffd3","#f7aadc","#fff08c"];
const inks=["#6adffb","#f0c689","#ee97b1","#cfa6ff","#60dbff","#91f9cd","#ffdb86"];
const keys=islands.map(r=>r[1]+"220"),dash=[2,10],dash2=[13,14],none=[];
const clouds=[[0,0,629,474],[604,102,544,301],[1101,63,435,370],[0,478,616,536],[596,534,470,391],[1069,472,467,552]];
let source,atoll,atlas=[],glows=[],shade,rays,bird,whale;
function tile(w,h){
 const el=document.createElement("canvas");el.width=w;el.height=h;return el;
}
function clip(c,coords){
 c.beginPath();c.moveTo(coords[0],coords[1]);
 for(let j=2;j<coords.length;j+=2)c.lineTo(coords[j],coords[j+1]);
 c.closePath();c.clip();
}
function rig(src,outline,x,y){
 const main=tile(src.width,src.height),part=tile(src.width,src.height);
 const c=main.getContext("2d"),p=part.getContext("2d");
 c.drawImage(src,0,0);c.save();clip(c,outline);c.clearRect(0,0,src.width,src.height);c.restore();
 c.beginPath();c.arc(x,y,35,0,TAU);c.clip();c.drawImage(src,0,0);
 clip(p,outline);p.drawImage(src,0,0);
 return {main,part,x,y};
}
// Every matte, limb and light stamp is built once, before the first simulation tick.
export function prepareAir(assets){
 if(source===assets.clouds220)return;
 source=assets.clouds220;
 atoll=tile(1536,1024);
 const air=atoll.getContext("2d");
 air.drawImage(assets.atoll220,0,0,1536,1024);
 const mattes=air.getImageData(0,0,1536,1024),q=mattes.data;
 for(let n=3;n<q.length;n+=4)q[n]=(q[n]-129)*2.14;
 air.putImageData(mattes,0,0);
 const src=tile(1536,1024),ctx=src.getContext("2d");
 ctx.drawImage(source,0,0,1536,1024);
 const tex=ctx.getImageData(0,0,1536,1024),p=tex.data;
 for(let n=3;n<p.length;n+=4)p[n]=(p[n]-102)*1.95;
 ctx.putImageData(tex,0,0);
 atlas=clouds.map(([x,y,w,h],i)=>{
  const el=tile(w,h),c=el.getContext("2d");
  if(i===1)clip(c,[0,0,544,0,544,207,410,301,0,301,0,120,38,50]);
  if(i===4)clip(c,[0,0,470,0,470,391,0,391,0,252,30,192,0,120]);
  c.drawImage(src,x,y,w,h,0,0,w,h);return el;
 });
 whale=rig(atlas[0],[363,281,457,320,355,474,12,474,27,374,242,348],383,301);
 bird=rig(atlas[3],[0,0,453,0,394,95,333,198,238,244,0,222],308,181);
 glows=ink.map(v=>{
  const e=tile(144,144),c=e.getContext("2d"),g=c.createRadialGradient(72,72,0,72,72,72);
  g.addColorStop(0,"#fffcee");g.addColorStop(.16,v+"dc");g.addColorStop(.52,v+"55");g.addColorStop(1,v+"00");
  c.fillStyle=g;c.fillRect(0,0,144,144);return e;
 });
 shade=tile(180,64);
 let c=shade.getContext("2d");c.scale(1,.35);
 let g=c.createRadialGradient(90,90,4,90,90,90);g.addColorStop(0,"#291d4c80");g.addColorStop(.45,"#1b194e49");g.addColorStop(1,"#1a165000");
 c.fillStyle=g;c.fillRect(0,0,180,180);
 rays=tile(640,640);c=rays.getContext("2d");g=c.createLinearGradient(0,0,0,640);
 g.addColorStop(0,"#ffffde45");g.addColorStop(1,"#fff0c300");
 for(let i=0;i<18;i++){
  const pos=281+sin(i*17)*180;
  c.fillStyle=g;c.beginPath();c.moveTo(pos,0);c.lineTo(pos+6+i,0);c.lineTo(pos-220+i*3,640);c.lineTo(pos-293,640);c.fill();
 }
 // Feather the edge where slanting rays leave the baked tile.
 c.globalCompositeOperation="destination-in";
 g=c.createLinearGradient(0,0,124,0);
 g.addColorStop(0,"#fff0");g.addColorStop(1,"#fff");
 c.fillStyle=g;c.fillRect(0,0,640,640);
}
function light(c,x,y,r,id=7){
 c.drawImage(glows[id],x-r,y-r,r*2,r*2);
}
function circle(c,x,y,rx,ry,fill,width=0){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);
 if(width){c.strokeStyle=fill;c.lineWidth=width;c.stroke();}
 else{c.fillStyle=fill;c.fill();}
}
function gem(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+.69*r,y);
 c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-.69*r,y);c.quadraticCurveTo(x,y,x,y-r);c.fill();
}
function actor(c,obj,x,y,size,heading,tilt,flap){
 const k=size/obj.main.width;
 c.save();c.translate(x,y);c.scale(heading*k,k);c.rotate(tilt);c.translate(-obj.main.width*.5,-obj.main.height*.5);
 c.drawImage(obj.main,0,0);
 c.translate(obj.x,obj.y);c.rotate(flap);c.drawImage(obj.part,-obj.x,-obj.y);
 c.restore();
}
function pod(c,x,y,w,t,face){
 c.save();c.globalAlpha*=.82;
 for(let i=0;i<3;i++){
  const u=t*.91+i,xx=x-i*w*.58*face,yy=y+w*(i*.118+sin(u)*.048);
  actor(c,whale,xx,yy,w*(i===0?1:.43),face,cos(u)*.09,.07*sin(u*1.72));
  for(let j=0;j<9;j++)gem(c,xx-face*w*(.4+.044*j),yy+w*(.09*sin(j+u)+.016*j),w*(.008+.004*sin(j-u*4)),snow);
 }
 c.restore();
}
function icon(c,w,id,x,y,h){
 const a=w.assets.vendors220,z=a.width/3,sy=id<3?0:id<6?418:822;
 const sh=id<3?413:id<6?395:429;
 c.drawImage(a,(id%3)*z+3,sy,z-6,sh,x-h*.5,y-h,h,h);
}
function label(c,x,y,msg,active=false){
 c.save();c.translate(x,y);c.textAlign="center";c.textBaseline="middle";c.font="bold 18px 'Noto Serif CJK SC',serif";
 const width=msg.length*18+30;
 c.fillStyle=active?"#402b41e8":"#112748cb";
 c.beginPath();c.roundRect(-width*.5,-16,width,32,14);c.fill();c.lineWidth=1;
 c.strokeStyle=active?gold:"#fff8dc76";c.stroke();
 c.fillStyle=active?gold:snow;c.fillText(msg,0,0);
 if(active){gem(c,0,26,8,gold);gem(c,0,26,4,snow);}
 c.restore();
}
function chartArt(c,w){
 const {t,cx,cy,lite}=w;
 const vx=-w.ox/w.scale,vy=-w.oy/w.scale;
 c.drawImage(w.assets.air220,vx*.81-67,vy*.81-68,2014,1134);
 for(let i=0;i<(lite?5:16);i++){
  const z=i%3,scale=530+122*z;
  const x=((i*791+11*t)%3940)-420+(cx-1536)*.11*z,y=132+i*947%1590+(cy-820)*.15;
  c.globalAlpha=.4;c.drawImage(atlas[1],x-scale/2,y-scale*.25,scale,scale*.53);
 }
 c.globalAlpha=1;
 pod(c,(t*32+1350)%4030-480,460,440,t,1);
 const balloon=atlas[2];c.drawImage(balloon,2100+79*sin(t*.48),810+15*sin(t),237,190);
 for(const o of w.all){
  const x=o.x,y=o.y+sin(t*1.12+o.index)*6;
  c.save();c.globalAlpha=o.index<=w.a.open?1:.56;
  if(o.index===4){
   actor(c,whale,x,y,386,-1,sin(t)*.03,sin(t*1.4)*.065);
   c.drawImage(atlas[5],x-79,y-170,164,179);
  }else{
   const n=o.index>4?o.index-1:o.index;
   c.drawImage(atoll,(n%3)*512,n<3?0:497,512,n<3?496:527,x-174,y-221,348,348);
  }
  c.restore();
  if(!w.clean)label(c,x,y-229,o.title,o===w.target);
 }
}
function prop(c,w,o){
 const {t,a}=w,k=o.kind,x=o.x,y=o.y;
 if(o.hidden)return;
 const hover=k==="crystal"||k==="seals"||k==="launch"||k==="ring"||k==="rift";
 const b=hover?9+sin(t*2+o.index)*5:0,active=o===w.target;
 c.save();
 if(!hover)c.drawImage(shade,x-o.h*.53,y-o.h*.162,o.h*1.06,o.h*.32);
 const h=o.h;
 if(k==="dawn")drawDawn(c,w.assets,x,y-7,214,-1,t,"idle",w.lite,0);
 else{
  if(hover){
   if((k==="ring"||k==="crystal")&&!active)c.globalAlpha=.54;
   c.save();c.globalCompositeOperation="lighter";c.globalAlpha*=.58;
   light(c,x,y-b-h*.5,h*.75,k==="seals"?3:0);c.restore();
   if(active||k==="launch"){
    c.save();c.translate(x,y-b-h*.48);c.rotate(t*.65);c.setLineDash(dash2);
    circle(c,0,0,h*.48,h*.48,"#fff9c7",2);c.restore();
   }
  }
  if(k==="wild"||o.skin<3){
   c.translate(x,y);c.rotate(.015*sin(t*1.5+o.index));c.scale(1-.008*sin(t*2),1+.012*sin(t*2));c.translate(-x,-y);
  }
  if(k==="stone"&&w.run.at>0&&w.run.seq[w.run.at-1]===o.index)light(c,x,y-59,112,0);
  icon(c,w,o.skin,x,y-b,h);
 }
 c.restore();
 if(!w.clean&&(active||w.near===o||k==="dawn"||k==="stone"||k==="event"||k==="rift"||k==="crystal"||k==="note"||o.skin<=2||k==="launch")){
  label(c,x,y-h-32-b-(active?7:0),o.title,active);
 }
}
function arena(c,w){
 const {f,t}=w;
 if(f.warning>0){
  const u=f.warning;
  circle(c,f.x,f.y,100,98,"#c9214a3d");
  circle(c,f.x,f.y,100,98,"#ffc2a2",3);
  circle(c,f.x,f.y,99*u,94*u,"#ff6948",4);
 }else if(f.warning<0&&f.danger>1.17){
  c.save();c.globalCompositeOperation="lighter";
  for(let i=0;i<2;i++){
   c.beginPath();c.moveTo(f.x,f.y);
   for(let n=1;n<=12;n++)c.lineTo(f.x+cos(t*24+n*31)*32-i*12,f.y-n*62);
   c.strokeStyle=i?"#ce85ff":"#e0f9ff";c.lineWidth=i?3:6;c.stroke();
  }
  light(c,f.x,f.y,134,3);c.restore();
 }
 for(const o of f.foes){
  if(!o.hp)continue;
  const x=o.x,y=o.y-64;
  if(!w.air)c.drawImage(shade,x-80,o.y-18,160,36);
  if(o.mark>0){
   c.save();c.translate(x,y);c.rotate(o.angle);c.fillStyle="#ec306b43";c.fillRect(0,-13,702,26);
   c.fillStyle="#ff9295";c.fillRect(0,-1,702,2);c.restore();
  }
  actor(c,bird,x,y-9+4*sin(t*4+o.n),156*(o.hit>0?1.1:1),w.p.x>x?1:-1,.04*cos(t*4),.19*sin(t*6+o.n));
  if(o.hit>0||o.freeze>0)light(c,x,y,85,o.freeze>0?1:7);
  if(!w.clean){
   c.fillStyle=navy;c.fillRect(x-50,y-102,100,9);c.fillStyle="#ff967d";c.fillRect(x-48,y-100,96*o.hp/o.maxHp,5);
  }
 }
}
function magic(c,w){
 const {t,p,f}=w;
 c.save();c.globalCompositeOperation="lighter";
 for(const b of f.bolts){
  if(b.life<=0)continue;
  c.save();c.translate(b.x,b.y-63);c.rotate(b.angle);
  light(c,0,0,b.bad?36:25,b.id);
  for(let j=0;j<(w.lite?1:3);j++){
   c.globalAlpha=.45-j*.12;c.fillStyle=ink[b.id];
   c.beginPath();c.moveTo(-92-j*15,0);c.quadraticCurveTo(6,-22+j*4,11,0);c.quadraticCurveTo(0,19-j*4,-92-j*15,0);c.fill();
  }
  c.globalAlpha=1;gem(c,0,0,b.bad?14:9,snow);c.restore();
 }
 if(f.circle>0){
  const k=1-f.circle/.52;
  c.globalAlpha=1-k;circle(c,f.ix,f.iy,f.radius*k,.66*f.radius*k,ink[f.col],8);
  circle(c,f.ix,f.iy,f.radius*k*.84,.66*f.radius*k*.84,snow,2);c.globalAlpha=1;
 }
 for(const a of f.spark)if(a.life>0){
  c.globalAlpha=min(1,a.life*6);gem(c,a.x,a.y,a.r*2,ink[a.id]);
  if(!w.lite)light(c,a.x,a.y,a.r*4,a.id);
 }
 c.globalAlpha=1;
 if(f.shield>0){circle(c,p.x,p.y-83,114,122,"#83c7ff35");circle(c,p.x,p.y-83,114,122,"#84cdffcc",3);}
 if(w.a.wing){
  const m=w.mount;
  for(let j=0;j<m.samples;j++){
   const k=j*3,age=m.time-m.trail[k+2];
   if(age<0||age>.53)continue;
   gem(c,m.trail[k],m.trail[k+1]-31+sin(j*3)*13,10-age*16,inks[w.a.wing-1]);
  }
 }
 c.restore();
}
function route(c,w){
 const {t,p}=w,g=w.auto||w.target;
 if(!g||w.clean)return;
 const d=hypot(g.x-p.x,g.y-p.y);
 if(d<110)return;
 c.save();c.translate(p.x,p.y);c.rotate(atan2(g.y-p.y,g.x-p.x));c.setLineDash(dash);c.lineDashOffset=-t*24;
 c.lineWidth=3;c.strokeStyle="#fff1b7da";c.beginPath();c.moveTo(50,0);c.lineTo(d-42,0);c.stroke();c.setLineDash(none);
 const x=min(d-24,164+6*sin(t*3));
 c.beginPath();c.moveTo(x+13,0);c.lineTo(x-8,9);c.lineTo(x-3,0);c.lineTo(x-8,-9);c.closePath();c.fillStyle="#ffde81";c.fill();c.strokeStyle="#825032";c.lineWidth=1;c.stroke();c.restore();
}
function world(c,w){
 const {t,a,p}=w;
 if(w.air){chartArt(c,w);return;}
 if(w.vault){
  c.drawImage(w.assets.hollow220,0,0,1536,864);
  for(const o of w.all)if(o.y<p.y)prop(c,w,o);
  return;
 }
 const bg=w.assets[keys[a.room]];
 if(a.room===4&&!w.lite){
  c.translate(768,432+sin(t*.76)*3);c.rotate(.005*sin(t*.52));c.scale(1.021,1.021);c.translate(-768,-432);
 }
 c.drawImage(bg,0,0,1536,864);
 if(a.room===4)pod(c,((t*37+1860)%2450)-350,124,220,t,1);
 if(a.room===0||a.room===1)c.drawImage(atlas[2],((t*27+1025)%2120)-240,115+sin(t)*13,140,114);
 if(!w.lite&&(a.room===0||a.room===5||a.room===2)){
  c.save();c.globalCompositeOperation="lighter";c.globalAlpha=.32+.13*sin(t*.5);
  c.drawImage(rays,517+sin(t*.44)*82,-12,937,721);c.restore();
 }
 if(a.room===3&&!w.lite){
  c.strokeStyle="#aff3ff52";c.lineWidth=1.5;c.beginPath();
  for(let j=0;j<92;j++){
   const x=(1927+j*113-t*170%1770)%1770,y=(j*574+t*710)%904;
   c.moveTo(x,y);c.lineTo(x-7,y+27);
  }
  c.stroke();
 }
 for(const o of w.all)if(o.y<p.y)prop(c,w,o);
}
export function paintIsles(w){
 const {c,t,p,f,s,view:v,lite}=w;
 w.clean=document.body.classList.contains("hudHidden217");
 const shake=lite?0:f.shake*14;
 c.setTransform(1,0,0,1,0,0);
 c.fillStyle="#152443";c.fillRect(0,0,v.width,v.height);
 c.setTransform(w.scale,0,0,w.scale,w.ox+sin(t*145)*shake,w.oy+cos(t*130)*shake);
 world(c,w);
 route(c,w);arena(c,w);
 if(!drawRide219(c,w.mount,p.x,p.y,1.02,lite,false,w.air))w.rig.draw(c,p.x,p.y,w.look);
 if(!w.air)for(const o of w.all)if(o.y>=p.y)prop(c,w,o);
 magic(c,w);
 if(!lite){
  c.save();
  if(w.air){
   c.globalAlpha=.29;
   for(let j=0;j<6;j++){
    const x=((t*15+j*757)%3900)-395-w.cx*.17;
    c.drawImage(atlas[1],x,j*321-123-w.cy*.13,688,345);
   }
  }
  c.globalAlpha=.8;
  for(let i=0;i<40;i++){
   const x=(i*671+t*47)%w.wide,y=(i*137+17*sin(i+t)+t*22)%w.high;
   if(w.a.room===2&&!w.air&&!w.vault){c.fillStyle=i%2?"#fff8f2":"#ffadcb";c.beginPath();c.ellipse(x,y,6,2.8,sin(t+i)*2,0,TAU);c.fill();}
   else gem(c,x,y,3+2*sin(t*2+i),snow);
  }
  c.restore();
 }
 c.setTransform(1,0,0,1,0,0);
 if(w.fade>0&&!lite){
  c.fillStyle="#eef7ff";c.globalAlpha=.58*(w.fade/.58)**2;c.fillRect(0,0,v.width,v.height);c.globalAlpha=1;
 }
 if(f.hurt>0&&!lite){
  c.fillStyle="#d53849";c.globalAlpha=f.hurt*.44;c.fillRect(0,0,v.width,v.height);c.globalAlpha=1;
 }
}
