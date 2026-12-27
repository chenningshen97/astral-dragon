// Estate extensions. Distinct backdrops are composited from the game's painted
// vistas. Foliage, wings, flecks of light, ripples and steam use the home clock.
import {tile21,seasonWash} from "./homeAtlas21.js";
import {season21} from "./calendar21.js";
import {prepareLife,drawLife} from "./lifeArt.js";
import {drawProp} from "./estateAtlas.js";
import {tub} from "./homeBath21.js";
import {pastime} from "./homeGuests21.js";
import {stamp} from "./room.js";
import {glint} from "./actors.js";
import {RARITIES,weaponStyle} from "./gear.js";
import {drawHeldBlade,bladePose} from "./heldBlade.js";
import {jobs} from "./homeCatalog2.js";
import {botanicalImage} from "./homeBotany2.js";
import {lodgings} from "./estateMap.js";

const {sin,cos,abs,max,min,PI}=Math,tau=PI*2;
const trees=["apple","peach","pear"];
const xAt=[165,450,727],yAt=[316,307,316];
const poles=[148,450,729];
const armX=[177,450,718];
const floorTint={pier:"#042f5e39",vault:"#31124d6b",springhouse:"#1920555c"};
const skyImage={glass:"jadeThicket",pier:"paths",pasture:"meadow",gallery:"nianCourt",springhouse:"onsen",vault:"lagoon"};
export const defaults={glass:4,pier:1,pasture:4,gallery:3,springhouse:4,vault:3};
// Photo studio and workshop paint on demand. Tell them when the images for
// the selected room (including optional residents) are fully decoded.
export function backdropReady(area,s){
  if(area==="yard")return !!(prepareLife("lawn21")?.naturalWidth&&prepareLife("yard21")?.naturalWidth);
  if(area==="farm"&&!prepareLife("crops21")?.naturalWidth)return false;
  if(area==="pasture"&&!prepareLife("ranch21")?.naturalWidth)return false;
  const guest=lodgings.indexOf(area);
  if(guest>=0&&s?.sky?.saga?.house?.[guest]&&!prepareLife("allies2")?.naturalWidth)return false;
  if(area==="pasture"&&s?.sky?.pet>=0&&!prepareLife("pets2")?.naturalWidth)return false;
  if(area==="glass")for(const id of trees)if(!botanicalImage(id)?.naturalWidth)return false;
  if(area==="farm"&&s?.cottage?.plots.some(p=>p&&botanicalImage(p.crop)?.naturalWidth===0))return false;
  const image=skyImage[area];
  return !image||!!prepareLife(image)?.naturalWidth;
}
function oval(c,x,y,w,h,fill,line="",angle=0,width=1){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);
  if(fill){c.fillStyle=fill;c.fill();}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke();}
}
function timber(c,x,y,u,v,w=9){
  c.lineCap="round";
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
  c.lineWidth=w+2;c.strokeStyle="#4f2336";c.stroke();
  c.lineWidth=w;c.strokeStyle="#985535";c.stroke();
  c.lineWidth=w*.48;c.strokeStyle="#f3b460";c.stroke();
  c.lineWidth=w*.16;c.strokeStyle="#fff2b1";c.stroke();
}
function ripples(c,t,count,y,blue){
  for(let j=0;j<count;j++){
    const phase=(.25*j+t*.34)%1;
    const x=21+(j*273)%841;
    c.globalAlpha=.65*sin(PI*phase);
    oval(c,x,y+31*sin(j*1.44),9+33*phase,1+5*phase,"",blue?"#baffff":"#f4fff6");
  }
  c.globalAlpha=1;
}
export function vista(c,area,room,t,lite){
  if(!skyImage[area])return;
  const image=prepareLife(skyImage[area]);
  if(!image?.naturalWidth)return;
  c.save();
  if(room?.wall||room?.floor){
    c.beginPath();
    if(!room.wall)c.rect(0,0,900,216);
    if(!room.floor)c.rect(0,218,900,382);
    c.clip();
  }
  if(floorTint[area]&&!room?.floor){
    c.fillStyle=floorTint[area];c.fillRect(0,215,900,385);
  }
  const time=lite?1:t;
  if(area==="pasture"||area==="gallery"){
    c.drawImage(image,0,0,900,600);
    if(area==="pasture"&&!lite)for(let j=0;j<9;j++){
      const x=48+70*(j%2)+j*84+sin(j*21+time*.48)*13;
      const y=48+(j*73)%308+cos(j+time*.67)*11;
      c.save();c.translate(x,y);c.rotate(.24*cos(j+time*2));
      c.scale(.35+.65*abs(sin(time*8+j)),1);
      drawLife(c,"butterfly",0,0,19);c.restore();
    }
  }else if(area==="vault"){
    // A submerged arch window with slow silhouettes behind the embossed frame.
    c.save();c.beginPath();c.arc(449,103,84,0,tau);c.clip();
    c.drawImage(image,303,15,288,178);
    c.fillStyle="#0b1c6455";c.fillRect(350,0,200,198);
    for(let i=0;i<4;i++){
      const u=(time*.065+i*.22)%1,v=320+u*264;
      drawLife(c,"fish"+i,i%2?v:900-v,95+20*i+sin(time+i)*9,38+i*3,i%2===0);
    }
    c.restore();
    oval(c,449,103,84,84,"","#6f361f",0,10);
    oval(c,449,103,84,84,"","#f2ac4d",0,6);
    oval(c,449,103,80,80,"","#fff5a9",0,2);
    for(let j=0;j<12;j++)glint(c,449+84*cos(j*PI/6),103+84*sin(j*PI/6),j%3?4:11,.2);
  }else if(area==="springhouse"){
    // Use the unoccupied waterfall and stream on the left of the bath painting.
    c.drawImage(image,0,571,668,357,0,0,450,241);
    c.save();c.translate(900,0);c.scale(-1,1);
    c.drawImage(image,0,571,668,357,0,0,451,241);c.restore();
    for(let j=0;j<11;j++){
      const u=(time*.14+j*.41)%1,x=42+79*j+sin(time+j)*16;
      c.globalAlpha=.42*sin(u*PI);
      oval(c,x,173-u*106,29+51*u,14+u*8,"#ddf6ff64","",sin(time+j)*.17);
    }
    c.globalAlpha=1;ripples(c,time,15,196,true);
    timber(c,-7,240,906,240,12);
    drawProp(c,"bush",22,274,132);
    drawProp(c,"bush",876,258,122);
    glint(c,452,162,10+sin(time*3)*3,.11);
  }else if(area==="pier"){
    c.drawImage(image,0,0,1254,414,0,0,900,238);
    ripples(c,time,16,166,true);
    timber(c,-10,237,910,237,14);
    for(let j=0;j<4;j++){
      const x=23+282*j;
      timber(c,x,242,x,184,19);oval(c,x,184,10,4,"#ffdb89","#956035");
      glint(c,x+4,181,7,0);
    }
  }else if(area==="glass"){
    c.drawImage(image,0,0,1536,409,0,0,900,223);
    c.fillStyle="#97ffc426";c.fillRect(0,0,900,222);
    for(let j=0;j<4;j++){
      const x=2+j*298;
      timber(c,x,7,x,220,10);
      if(j===3)break;
      c.beginPath();c.moveTo(x+10,218);c.lineTo(x+10,121);
      c.quadraticCurveTo(x+10,49,x+149,7);c.quadraticCurveTo(x+289,49,x+289,121);
      c.lineTo(x+289,216);c.strokeStyle="#9e6333";c.lineWidth=8;c.stroke();
      c.strokeStyle="#ffe992";c.lineWidth=3;c.stroke();
      timber(c,x+149,0,x+149,223,4);
      glint(c,x+149,39,13,0);
    }
    timber(c,-2,131,902,131,5);timber(c,-2,222,902,222,11);
    for(let j=0;j<7;j++){
      const x=-10+152*j;
      c.fillStyle="#fffff327";c.beginPath();c.moveTo(x+99,0);c.lineTo(x+137,0);c.lineTo(x+16,219);
      c.lineTo(x-22,219);c.fill();
    }
    drawProp(c,"bush",28,240,116);drawProp(c,"bush",879,237,128);
  }
  c.restore();
}

function sprite(c,art,cols,rows,index,x,y,h,flip=false){
  if(!art?.naturalWidth)return;
  const w=art.naturalWidth/cols,b=art.naturalHeight/rows;
  c.save();c.translate(x,y);
  if(flip)c.scale(-1,1);
  c.drawImage(art,w*(index%cols),b*Math.floor(index/cols),w,b,-w/b*h*.5,-h,h*w/b,h);
  c.restore();
}
export function resident(c,e,guest,t){
  const o=e?.guests?.[0],x=o?.x??299,y=o?.y??442;
  oval(c,x,y-3,33,9,"#321b4f5b");
  sprite(c,e?.assets?.allies2||prepareLife("allies2"),4,1,guest,x+sin(t)*1.1,y+2-(o?.bounce||0),129+1.3*sin(t*2),o?.path.length?o.left:e?.p.x<x-19);
  pastime(c,o,t);
}

function orchard(c,index,t,s,now){
  const id=trees[index],x=xAt[index],y=yAt[index];
  const deadline=s.cottage.ranch?.schedule[id];
  drawProp(c,"bed",x,y,158);
  if(!deadline){
    stamp(c,4,x,y-12,86);
    drawProp(c,"can",x+44,y-7,45);
    return;
  }
  const ready=deadline<=now;
  const progress=1-min(1,max(0,(deadline-now)/(1000*jobs[id].seconds)));
  const k=.58+.42*Math.sqrt(progress);
  c.save();
  c.translate(x,y-16);c.scale(k,k);
  c.rotate(.017*sin(t*.83+index));
  c.fillStyle="#75341b";c.strokeStyle="#472336";c.lineWidth=2.5;
  c.beginPath();c.moveTo(-27,3);
  c.bezierCurveTo(9,-11,-24,-35,-15,-73);c.lineTo(8,-71);
  c.bezierCurveTo(-2,-42,23,-21,7,-12);c.lineTo(29,1);c.closePath();c.fill();c.stroke();
  c.beginPath();c.moveTo(-7,-3);c.bezierCurveTo(15,-18,-13,-24,-9,-69);
  c.strokeStyle="#d58c46";c.lineWidth=5;c.stroke();
  // Layered leaf clusters leave the fruit readable as the sapling grows.
  drawProp(c,"bush",-28,-34,104);
  drawProp(c,"bush",32,-42,109);
  drawProp(c,"bush",-7,-75,103);
  const fruit=botanicalImage(id);
  for(let i=0;i<5;i++){
    const u=cos(i*tau/5+1)*51,v=-93+sin(i*tau/5+1)*35;
    if(progress>.63&&fruit?.naturalWidth){
      const r=11+10*(progress-.63)/.37;
      c.drawImage(fruit,u-r,v-r,2*r,2*r);
      if(ready)glint(c,u+r*.39,v-r*.28,6+sin(t*4+i)*2,.11);
    }else if(progress>.27)drawLife(c,"flower"+index,u,v+20,33);
  }
  c.restore();
}
function hen(c,x,y,t,k){
  const nod=max(0,sin(t*3))**3;
  c.save();c.translate(x,y);c.scale(k,k);
  oval(c,0,0,21,4,"#5b3d493e");
  c.lineJoin="round";c.lineWidth=2;c.strokeStyle="#8c4f37";
  c.beginPath();c.moveTo(-5,-9);c.lineTo(-4,-1);c.lineTo(2,0);
  c.moveTo(4,-9);c.lineTo(6,-2);c.lineTo(12,-2);c.stroke();
  for(let i=0;i<3;i++)oval(c,-16-i,-16-i*3,14,5,i%2?"#fa9354":"#e56445","#934938",i*.36,1.6);
  oval(c,0,-18,21,14,"#ffddb2","#813939",-.4,2);
  oval(c,-3,-18,14,9,"#fff4d5","#cd7940",-.24,1.5);
  oval(c,-4,-21,11,5,"#fffdea");
  c.translate(10,-23);c.rotate(1.29*nod);
  for(let i=0;i<3;i++)oval(c,1+i*5,-19-2*(i%2),4,5,"#e7403a","#af2d2e");
  oval(c,12,-3,3,7,"#dc4832","#95313a");
  oval(c,6,-11,12,10,"#fff8dd","#9b5637",.2,1.6);
  c.fillStyle="#ffba23";c.strokeStyle="#af5522";
  c.beginPath();c.moveTo(16,-12);c.lineTo(24,-8);c.lineTo(15,-7);c.closePath();c.fill();c.stroke();
  oval(c,10,-12,2.3,2.5,"#3e192a");oval(c,10.6,-13,.8,.8,"#fff");
  oval(c,5,-8,3.4,1.9,"#ff8a77b3");
  c.restore();
}
function pasture(c,actor,t,s,now){
  seasonWash(c,season21(s),t,!!actor?.low||!!actor?.reduced);
  drawProp(c,"nest",164,301,123);stamp(c,10,114,299,56);
  const times=s.cottage.ranch?.schedule;
  if(times?.coop<=now)for(let i=0;i<3;i++)oval(c,141+i*20,281-i%2*7,9,13,"#fff2bf","#975533",.21,1.5);
  hen(c,189+sin(t*.66)*18,311+cos(t*.7)*6,t,1.17);
  hen(c,127+sin(t*.73)*20,329+cos(t)*3,t+1,.76);
  drawProp(c,"bush",733,295,144);
  if(!tile21(c,"ranch21",5,733,300,119)){
  for(let i=0;i<5;i++){
    const r=41-i*4;
    oval(c,731,275-i*13,r,13,"#fda928","#9a4b28",0,2);
    oval(c,728,271-i*13,r-3,8,"#ffdd64");
    oval(c,701+i*3,269-i*13,5,3,"#fff2b0");
  }
  oval(c,730,264,10,11,"#4c2224","#fcbb3c",0,3);
  }
  drawLife(c,"flower2",779,305,58);
  if(times?.hive<=now)glint(c,748,222,13+sin(t*2)*3,.09);
  for(let j=0;j<6;j++){
    const x=728+sin(t*1.9+j*8)*57,y=223+j*6+cos(t*2.8+j*6)*44;
    oval(c,x-2,y-6,5,4,"#fff8e8e9","#ac8e70");
    oval(c,x,y,6,4,"#ffd448","#68422c",0,1.5);
    oval(c,x+2,y,2,4,"#6b3629");
  }
  drawProp(c,"bed",452,340,124);
  const k=s.sky?.pet??-1;
  const playing=actor?actor.t-actor.playAt:4;
  const jump=playing<2.1?abs(sin(playing*4.49)):0;
  const x=452+sin(t)*7+52*jump,y=336+sin(t*3)*1.7-52*jump;
  oval(c,x,335,32-jump*8,8,"#421c4e59");
  if(k<0)drawLife(c,"rabbit",x,y,84);
  else sprite(c,actor?.assets?.pets2||prepareLife("pets2"),3,2,k,x,y,104+sin(t*3)*1.8);
  if(playing<2.1){
    const q=playing/2.1;
    const px=473+84*sin(q*PI),py=332-61*abs(sin(q*PI*3));
    drawLife(c,"flower0",px,py,33);
    glint(c,px-9,py-21,9,t);
  }
}
function pier(c,actor,t){
  for(let j=0;j<3;j++){
    const x=poles[j];
    const b=151+sin(t*3+j)*3;
    drawProp(c,"rest",x,292,95);
    timber(c,x-26,257,x+26,204,4);
    c.beginPath();c.moveTo(x+26,204);c.quadraticCurveTo(x+57,146,x+73,b+3);
    c.lineWidth=1.4;c.strokeStyle="#fff6d5dd";c.stroke();
    oval(c,x+73,b+2,13,4,"","#fffedfb5");
    oval(c,x+73,b,5,7,"#f73f25","#fff2b7");
  }
  const a=actor?.lastCatch;
  if(a){
    const u=(actor.t-a.t)/.85;
    if(u<1){
      const x=a.x+70*(1-u),y=155+(a.y-161)*u-106*4*u*(1-u);
      drawLife(c,"fish"+a.i,x,y,67);
      glint(c,x-19,y-25,10+t%3,t);
    }
  }
}
// Reuse the held blade's pre-rendered bevel and fuller. Reverse its painted
// hand attachment to mount it by the guard; no sprite copies or recolouring.
const showcase={rating:{rank:0},starAngle:0};
function mountedBlade(c,item,i,t,bright){
  const pose=bladePose("lumi",0);
  c.rotate((i-1)*.33);
  c.translate(0,29);
  c.lineCap="round";
  c.strokeStyle="#3d1b44";c.lineWidth=8;
  c.beginPath();c.moveTo(0,0);c.lineTo(0,24);c.stroke();
  c.strokeStyle="#f19554";c.lineWidth=3;c.stroke();
  oval(c,0,25,5,5,bright,"#5d2c50",0,1.6);
  for(let k=0;k<2;k++){
    c.save();
    if(k)c.scale(-1,1);
    c.beginPath();c.moveTo(0,1);
    c.quadraticCurveTo(14,-1,23,-13);
    c.quadraticCurveTo(29,-4,12,1);c.lineTo(16,6);c.lineTo(0,5);c.closePath();
    c.fillStyle="#ffc85e";c.strokeStyle="#55213e";c.lineWidth=2;c.stroke();c.fill();
    c.restore();
  }
  c.save();
  c.rotate(-PI/2-pose.angle);c.translate(-pose.x,-pose.y);
  showcase.starAngle=t*1.4;showcase.rating.rank=item.rarity;
  drawHeldBlade(c,"lumi",0,item.vfxStyle||weaponStyle(item).id,showcase);
  c.restore();
  oval(c,0,0,6,7,bright,"#722c66",0,2);
  glint(c,-1,-3,6,0);
}
function display(c,s,i,t){
  const x=armX[i],y=i===1?291:302,id=s.decor.arms?.[i];
  const bag=s.gear.bag;
  let item=null;
  for(let k=0;k<bag.length;k++)if(id===bag[k].id&&bag[k].slot==="weapon"){item=bag[k];break;}
  const bright=item?RARITIES[item.rarity].color:"#c4b7ed";
  drawProp(c,"rest",x,y,129);
  const bob=4*cos(t*1.86+i);
  c.save();c.translate(x,y-88+bob);
  oval(c,0,0,48,48,"#211b4259",bright,0,2);
  oval(c,0,0,43,43,"","#ffedb8");
  for(let j=0;j<6;j++)glint(c,48*cos(j*PI/3+t*.49),48*sin(j*PI/3+t*.49),5,0);
  if(item)mountedBlade(c,item,i,t,bright);
  else drawLife(c,"crystal",0,26,54);
  c.restore();
}
export function attractions(c,area,e,t,s,now){
  if(area==="glass"){
    drawProp(c,"arch",69,483,96);
    for(let i=0;i<3;i++)orchard(c,i,t,s,now);
  }else if(area==="pasture")pasture(c,e,t,s,now);
  else if(area==="pier")pier(c,e,t);
  else if(area==="vault"){
    drawProp(c,"desk",168,311,141);stamp(c,5,196,264,71);
    drawProp(c,"basket",450,287,118);stamp(c,10,387,283,61);stamp(c,11,518,291,72);
    drawProp(c,"tank",728,313,136);
  }else if(area==="gallery"){
    for(let i=0;i<3;i++)display(c,s,i,t);
  }else if(area==="springhouse"){
    tub(c,653,373,t,false);
    tub(c,653,373,t,true);
    for(let j=0;j<4;j++)drawProp(c,"rest",315+j*71,284,79);
    drawProp(c,"rest",177,374,103);
    stamp(c,24,191,336,52);stamp(c,0,90,370,89);
    stamp(c,0,797,317,109);drawProp(c,"bush",876,318,128);
    for(let j=0;j<7;j++){
      const h=(t*.65+j*.17)%1;
      oval(c,191+sin(h*8+j)*7,300-h*44,6+h*6,3,"#ffefea52");
    }
  }
}

export function farmFixtures(c,s,t){
  drawProp(c,"arch",817,243,86);
  drawProp(c,"scarecrow",823,400,87);
  if(s.cottage.ranch.helper)glint(c,832,327,8+sin(t*5)*5,.2);
  if(s.cottage.ranch.irrigation)for(let j=0;j<15;j++){
    const u=(t*1.3+j*.63)%1;
    oval(c,827+sin(j)*16-20*u,90+54*u,1.6,3,"#bffaff");
  }
}
