// Atelier 2.1
import {drawProp} from "./estateAtlas.js";

import {tones,laneAt,crossings,stage2,worldEvent} from "./sky2.js";
import {title2} from "./museum2.js";
import {weatherAt} from "./weather.js";

const {sin,cos,PI,abs,max,min}=Math;
const TAU=2*PI;
const air=["#ffce76","#ff9dc7","#9df6ff","#c6ebff","#dcff97","#e5adff"];
const trim=["#ffe6a9","#72ecfa","#dda5ff","#ff8c54","#83bdff"];
function gem(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();
 c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.1,y-r*.1,x+r*.72,y);
 c.quadraticCurveTo(x+r*.1,y+r*.08,x,y+r);
 c.quadraticCurveTo(x-r*.1,y+r*.1,x-r*.72,y);
 c.quadraticCurveTo(x-r*.1,y-r*.1,x,y-r);c.fill();
}
function sprite(c,img,cols,rows,n,x,y,h,face=1,roll=0,stretch=1){
 if(!img?.width||!img.height)return;
 const u=img.width/cols,v=img.height/rows,w=h*u/v;
 c.save();c.translate(x,y);c.rotate(roll);c.scale(face/stretch,stretch);
 c.drawImage(img,(n%cols)*u+2,Math.floor(n/cols)*v+2,u-4,v-4,-w/2,-h,w,h);c.restore();
}
function umbrella(c,x,y,t,face=1){
 c.save();c.translate(x,y);c.scale(face,1);c.rotate(.16+sin(t*2)*.04);
 c.lineWidth=2;c.strokeStyle="#86513d";c.beginPath();c.moveTo(0,3);c.lineTo(-8,-65);c.stroke();
 c.translate(-8,-61);c.rotate(-.1);
 for(let i=0;i<12;i++){
  const a=i*TAU/12,b=(i+1)*TAU/12;
  c.beginPath();c.moveTo(0,-15);c.lineTo(cos(a)*47,sin(a)*14);
  c.quadraticCurveTo(cos((a+b)/2)*41,sin((a+b)/2)*13-2,cos(b)*47,sin(b)*14);
  c.closePath();c.fillStyle=i%2?"#b63448":"#eb5c5f";c.fill();
  c.lineWidth=.9;c.strokeStyle="#fbca82";c.stroke();
  if(i<6)gem(c,cos(a)*47*.72,sin(a)*12*.72-3,2.5,"#fff2b9");
 }
 gem(c,0,-16,5,"#ffe4a9");c.restore();
}
function guest(v,img,n,x,y,h,t,face=1,walk=false){
 const phase=t*(walk?10:2.5)+.17*n,lift=walk?abs(sin(phase))*4:0;
 v.circle(x,y-3,h*.29,"#271a423f","",0,h*.077);
 sprite(v.c,img,4,img===v._allies?1:3,n,x,y+2-lift,h,face,sin(phase)*(walk?.034:.011),1+sin(phase)*.012);
}
export function paintSite(v,o,t,g,a){
 const c=v.c,{x,y,sky:k,sub}=o,i=g.s.zone-7;
 const hover=sin(t*2.8+x)*2;
 const actor=o.friend!=null||o.kind==="side"&&o.id.startsWith("tale")||k==="counter";
 if(o.id.startsWith("after")){
  sprite(c,a.vistas2,3,2,i,x,y,96);
  return;
 }
 if(o.kind==="main"&&o.boss==null){
  if(o.label.includes("伞")){umbrella(c,x,y,t);return;}
  if(o.label.includes("水洼")){
   for(let j=0;j<3;j++){
    const f=(t*.65+j/3)%1;
    v.circle(x,y-9,41*(1-f),"#6eebff33","#fff4cf",2,15*(1-f));
   }
   return;
  }
  if(o.label.includes("票")){sprite(c,a.items,4,4,7,x,y+hover,58);return;}
  if(o.label.includes("灯")||o.label.includes("钟")){sprite(c,a.sites2,4,3,11,x,y,86);return;}
 }
 if(actor){
  v._allies=a.allies2;
  const npc=o.friend!=null?o.friend:k==="counter"?sub:5+(+o.id.slice(4).split("s")[0]+i)%7;
  guest(v,o.friend!=null?a.allies2:a.folk2,npc,x,y,o.size,t,g.p.x<x?1:-1);
  if(!g.room2&&weatherAt(g.s).weather==="rain")umbrella(c,x+20,y-o.size*.38,t);
  return;
 }
 if(k==="tame"){
  v.circle(x,y,28,"#35264b38","",0,6);
  sprite(c,a.pets2,3,2,sub,x,y-3+hover,82,1,.037*sin(t*2),1+.02*sin(t*3));return;
 }
 let tile=k==="shop"?sub:k==="port"||k==="home"?4:k==="cross"||k==="leave"?5:k==="secret"?6:k==="escort"?7:k==="chest"?8:k==="event"?[10,6,7][worldEvent(g.s)]:k==="fish"?4:o.id.startsWith("plate")?6:k==="gather"?10:9;
 const floating=tile===4||tile===9||tile===10;
 v.circle(x,y-2,o.size*.39,"#2c184a3a","",0,o.size*.083);
 if(floating||tile===6||tile===5){
  v.glow(x,y-26,48,tile===9?"#ffdb4890":"#68f5ffc5");
  v.circle(x,y,o.size*.38,"#c4feff32","#fffcdbac",1,8+hover);
  for(let j=0;j<4;j++){
   const f=(j*.25+t*.57)%1;
   gem(c,x+cos(j*3+t)*o.size*.31,y-o.size*f,4*sin(f*PI),"#fff7bc");
  }
 }
 if(o.boss!=null)sprite(c,a.lords2,4,2,o.boss,x,y+hover,103);
 else if(k==="gather")sprite(c,a.items,4,4,gatherArt[i],x,y+hover,o.size);
 else sprite(c,a.sites2,4,3,tile,x,y+(floating?hover-4:3),o.size);
}
// Painted skyline clusters on the walkable edge only. The centre remains
// clear for the echo puzzle and the full footprint of a boss telegraph.
const gatherArt=[11,15,9,1,14,5],counterItems=[[12,5,2,4,14],[3,2,13,14,1],[8,1,9,1,10],[4,5,0,3,7]],shelfArt=["kitchen","bush","scope","desk"];
export function paintRoom2(v,g,t,a){
 const r=g.room2.i,c=v.c;
 const shelf=119;
 for(let j=0;j<2;j++){
  const x=j?1190:336,y=j?596:624;
  v.circle(x,y,49,"#24133550","",0,15);
  drawProp(c,shelfArt[r],x,y,shelf);
  guest(v,a.folk2,4+r*2+j,x+(j?-91:94),y+28,96,t,j?-1:1);
 }
 for(let j=0;j<2;j++){
  const x=j?985:555;
  sprite(c,a.sites2,4,3,11,x,357,142);
  v.glow(x,276,97+5*sin(t*4+j),"#ffdb4890");
 }
 v.circle(796,413,133,"#36203871","",0,20);
 c.save();c.translate(790,393);
 c.fillStyle="#502431";c.strokeStyle="#ebbd76";c.lineWidth=2;
 c.fillRect(-135,-9,270,31);c.strokeRect(-135,-9,270,31);
 c.fillStyle="#9d4c39";c.beginPath();c.moveTo(-135,-9);c.lineTo(-121,-30);c.lineTo(121,-30);c.lineTo(135,-9);c.closePath();c.fill();c.stroke();
 for(let j=0;j<5;j++)gem(c,j*48-96,6,7,"#e7bd78");
 c.restore();
 for(let j=0;j<5;j++){
  const x=686+j*54,y=381+sin(j)*4;
  sprite(c,a.items,4,4,counterItems[r][j],x,y,44);
 }
}
// Local ground detail, drawn behind actors. The tide and blades follow the
// player's actual velocity instead of the keyboard, including auto-walk.
function paintGround(c,p,z,t){
 const speed=min(1,Math.hypot(p.moveX||0,p.moveY||0)/175);
 if(z===2){
  c.save();c.translate(p.x,p.y-1);c.lineWidth=1.2;
  for(let j=0;j<3;j++){
   const f=(t*.93+j/3)%1;
   c.globalAlpha=(1-f)*(.18+.5*speed);
   c.strokeStyle=j===0?"#fffedb":"#9ce7ff";
   c.beginPath();c.ellipse(-f*speed*p.face*13,6*f,16+f*37,4+f*14,0,.07+f,PI*1.82+f);c.stroke();
  }
  c.restore();
 }else if(z===4||z===1){
  c.save();c.lineCap="round";c.lineWidth=2;
  for(let j=0;j<32;j++){
   const x=269+(j*297%972),y=337+(j*389%512),dx=x-p.x,dy=y-p.y;
   const kick=max(0,1-Math.hypot(dx,dy)/99);
   const sway=3*sin(x*.01+t*1.82)+kick*Math.sign(dx)*12;
   if(z===1){
    c.fillStyle=j%2?"#fff5dacc":"#ffa2c7ca";
    c.beginPath();c.ellipse(x+sway,y-kick*11,4,1.7,t*.24+j+sway*.21,0,TAU);c.fill();
   }else{
    c.strokeStyle=j%2?"#57ab7ba6":"#a0df7ca6";c.beginPath();
    for(let k=-1;k<=1;k++){
     c.moveTo(x+k*2,y);c.quadraticCurveTo(x+k*3,y-7,x+k*7+sway,y-14+3*abs(k)+kick*6);
    }c.stroke();
   }
  }
  c.restore();
 }
}
export function paintSky(v,g,t,a){
 const c=v.c,z=g.s.zone-7,r=g.traverse2;
 if(r)return;
 const haze=air[z],sw=weatherAt(g.s);
 if(!v.vfx.lite){
  c.save();
  for(let j=0;j<60;j++){
   const period=9+(j%4),p=(t/period+j*.618)%1,x=((j*119+t*18)%1616)-40+cos(t+j*3)*18;
   const y=p*1090-32;
   if(!v.inView(x,y,32))continue;
   c.globalAlpha=sin(p*PI)*.78;
   if(z===1||z===4){
    c.save();c.translate(x,y);c.rotate(j+2*sin(j+t*1.5));
    c.fillStyle=haze;c.beginPath();c.ellipse(0,0,5,1.3+abs(sin(j+t*2))*1.6,0,0,TAU);c.fill();c.restore();
   }else gem(c,x,y,2+abs(sin(t*2+j))*3,haze);
  }
  c.restore();
 }
 if(g.duel)return;
 if(!v.vfx.lite)paintGround(c,g.p,z,t);
 v._allies=a.allies2;
 if(a.vistas2){
  sprite(c,a.vistas2,3,2,z,z===0?138:425,z===0?476:301,z===0?262:240);
  sprite(c,a.vistas2,3,2,z,z===0?1403:1190,z===0?525:267,z===0?224:206,-1);
  // Foreground islands are anchored off the route, not over the player.
  sprite(c,a.vistas2,3,2,z,z%2?1212:336,1015,261,-1);
  if(sw.night)v.glow(427,223,99,"#ffdb4890");
 }
 if(!z){
  drawProp(c,"bush",504,297,80);drawProp(c,"bush",1038,296,86);
  drawProp(c,"sign",1210,602,67);drawProp(c,"basket",437,292,66);
  for(let j=0;j<3;j++){
   const q=t*.38+j*3,x=366+j*409+98*cos(q),y=592+45*sin(q+1);
   guest(v,a.folk2,sw.night?10:j+3,x,y,73,t,sin(q)>0?1:-1,abs(sin(q))>.25);
   if(sw.weather==="rain"||sw.weather==="storm")umbrella(c,x+17,y-26,t);
   if(sw.night)v.glow(x-17,y-44,57,"#ffdb4890");
  }
 }
 for(let j=0;j<4;j++){
  const x=j%2?1320:208,y=j<2?351:744;
  sprite(c,a.sites2,4,3,11,x,y,110);
  if(sw.night)v.glow(x,y-64,90+sin(t*4+j)*6,"#ffdb4890");
 }
}
export function paintEntourage(v,g,t,a){
 const u=g.visit2,s=g.s,b=s.sky;if(!u||!b||g.arena||g.nian||g.ko||g.traverse2||g.room2)return;
 v._allies=a.allies2;
 if(g.echo2?.combo>0)return;
 const walk=g.p.run,face=g.p.face||1;
 if(b.saga.party>=0)guest(v,a.allies2,b.saga.party,u.x,u.y,96,t,-face,walk);
 if(b.contract===1&&!g.duel)guest(v,a.folk2,4,u.x-face*55,u.y+40,68,t,-face,walk);
 if(b.pet>=0){
  const h=57+min(b.tame[b.pet],10),fly=b.pet===5||b.pet===1;
  v.circle(u.u,u.v,h*.25,"#38204736","",0,5);
  sprite(v.c,a.pets2,3,2,b.pet,u.u,u.v-(fly?11+sin(t*3)*5:walk?abs(sin(t*8))*6:1),h,-face,.06*sin(t*3),1+.03*sin(t*5));
 }
}
function snowman(v,x,y){
 const c=v.c;
 v.circle(x,y-13,20,"#dde8ff","#7aa0cb",1,18);v.circle(x,y-38,14,"#fffbff","#8cafdf",1);
 v.circle(x-6,y-40,2,"#25203c");v.circle(x+5,y-40,2,"#25203c");
 c.fillStyle="#f18e42";c.beginPath();c.moveTo(x,y-38);c.lineTo(x-11,y-34);c.lineTo(x+1,y-34);c.fill();
 v.circle(x,y-25,17,"#ee365e","",0,4);
}
export function paintDuet2(v,g,t,a){
 const d=g.visit2,p=g.p;
 if(!d?.pose||p.dragonForm||p.mounted||p.run||p.attack||p.dash||g.ko)return false;
 const x=p.x,y=p.y,j=d.motion,elapsed=4-d.pose,u=min(1,elapsed*3,d.pose*4);
 const sway=sin(elapsed*4),lift=j===5?max(0,sin(elapsed*4))*6:0;
 v.circle(x,y,53,"#27143740","",0,9);
 const h=150+8*u;
 sprite(v.c,a.duets2,3,3,j===9?0:j,x,y-lift,h,1,sway*(j===3?.067:.015),1+.016*sway);
 if(j===9)snowman(v,x+68,y);
 for(let i=0;i<7;i++){
  const k=(elapsed*.55+i/7)%1;
  gem(v.c,x+sin(t+i*4)*62,y-42-k*108,4*u*sin(k*PI),i%2?"#ffe482":"#ffccef");
 }
 return true;
}
export function paintFinery(v,g,t,front){
 const s=g.s,b=s.sky,u=g.visit2,p=g.p,c=v.c;
 if(!b||!u||p.dragonForm||g.nian||g.arena||p.mounted)return;
 const dir=p.face||1,x=p.x,y=p.y-(p.flyHeight||0)-(p.airLift||0),hue=tones[b.suit]||trim[0];
 if(front){
  if(!p.attack&&u.quiet>1){
   const w=weatherAt(s).weather;
   // Lumi carries her own articulated parasol on the wrist.
   if(!g.room2&&w==="snow"){
    const f=(t/2)%1;c.save();c.globalAlpha=.45*sin(f*PI);v.circle(x+dir*(16+f*16),y-58-f*15,3+f*8,"#fffaff");c.restore();
   }
   const title=title2(s);
   if(title)v.text(title,x,y-142,14,"#fff3b5");
  }
  if(b.suit>=0&&b.suit<12&&!v.vfx.lite){
   const k=p.cast||p.attack||p.art?11:4;
   for(let j=0;j<k;j++){
    const f=(j*.31+t*(k===4?.45:1.8))%1;
    gem(c,x+cos(j*4.55+t)*(43+f*k*4),y-f*98,4.8*sin(f*PI),hue);
   }
  }
  return;
 }
 if(b.cape&&b.cape<=5){
  const run=p.run||p.dash||p.flying;
  c.save();c.translate(x-dir*12,y-46);c.scale(-dir,1);
  for(let j=0;j<2;j++){
   const wave=sin(t*4+j)*7,dx=(run?74:40)+wave,dy=(run?0:27)+cos(t*4+j)*6-j*13;
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(24,-11,dx-28,dy+17+wave,dx,dy);
   c.quadraticCurveTo(dx-8,dy+10,dx-18,dy+9);c.bezierCurveTo(dx-33,dy+9,26,3,0,6);c.closePath();
   c.lineWidth=1.2;c.fillStyle=trim[b.cape-1];c.globalAlpha=.78;c.fill();c.strokeStyle="#fff1c0";c.stroke();gem(c,dx-4,dy+3,4,"#fffde7");
  }
  c.restore();
 }
 if(g.cub&&stage2(s)>2){
  const n=stage2(s);v.glow(g.cub.x,g.cub.y-20,45,n===4?"#ffdb4890":"#68f5ffc5");
  for(let j=0;j<n;j++)gem(c,g.cub.x+cos(t*2+TAU*j/n)*32,g.cub.y-54+sin(t*2+TAU*j/n)*11,5,"#ffef9d");
 }
}
const routeNotes=["空格俯冲","追随花径 · 空格跃步","水流左右偏转 · 空格潜泳","抓住光环恢复体力 · 松开 W 歇息","空格俯冲穿过树冠","逆风修正方向 · 空格冲刺"];
export function paintRoute2(v,g,a,t){
 const c=v.c,r=g.traverse2,z=g.s.zone,i=z-7;
 c.save();c.translate(v.x,v.y);
 const w=v.w,h=v.h,x=w*.5+r.x*w*.32,y=h*.72;
 c.drawImage(a["realm"+i],0,0,w,h);c.fillStyle="#0f1a40a5";c.fillRect(0,0,w,h);
 for(let j=0;j<36;j++){
  const yy=((r.progress*4+j*.72)%1)*h,xx=w*(j*.618%1);
  v.circle(xx,yy,1.4,"#c6eeff6c","",0,6+yy/h*13);
 }
 for(let j=0;j<3;j++){
  const gx=w*.5+laneAt(z,r,j)*w*.32,gy=y+((r.progress-(j+1)/4)*h*1.45);
  if(gy<0||gy>h+60)continue;
  v.glow(gx,gy,w*.1,"#68f5ffc5");v.circle(gx,gy,w*.11,"#9df6ff23","#ffebac",4,34);
  v.circle(gx,gy,w*.11-6,"","#fff",1.2,30);
  for(let q=0;q<9;q++)gem(c,gx+w*.11*cos(q*TAU/9+t),gy+34*sin(q*TAU/9+t),6,"#fffccc");
 }
 const speed=Math.min(1,r.boost*5),row=8+(Math.floor(r.clock*7)%4);
 const bob=i===2?sin(r.age*5)*6:i===3?abs(sin(r.clock*11))*4:sin(t*3)*4;
 if(i===3){
  for(let j=0;j<12;j++){
   const hand=w*(.2+(j*5%12)*.05),height=((j*.29+r.progress*1.7)%1)*h;
   gem(c,hand,height,12,"#96dcffa0");gem(c,hand-2,height-4,6,"#f9faffae");
  }
  c.fillStyle="#1b1831";c.fillRect(w*.5-80,y+60,160,6);
  c.fillStyle=r.grip>.2?"#b1ffdd":"#ffab8e";c.fillRect(w*.5-80,y+60,160*r.grip,6);
 }
 if(i===2){
  c.save();c.globalAlpha=.74;
  for(let j=0;j<4;j++)v.circle(x,y+9,36+18*((t+j*.25)%1),"#8ce9ff32","#fffd",1,9+j*5);
  c.restore();
 }else if(i!==3){
  c.save();c.lineCap="round";
  for(let j=-1;j<=1;j+=2){
   c.beginPath();c.moveTo(x+j*37,y-26);
   c.quadraticCurveTo(x-r.vx*12+j*60,y+18,x+j*34-r.vx*27,y+72+speed*55);
   c.lineWidth=4+speed*3;c.strokeStyle="#b9eaff60";c.stroke();
   c.lineWidth=1.4;c.strokeStyle="#fff6cc";c.stroke();
  }
  c.restore();
 }
 c.save();
 if(i===2){
  c.beginPath();c.rect(x-96,y-120,192,122);c.clip();c.globalAlpha=1-speed*.45;
 }
 sprite(c,a.lumi,4,4,row,x,y+42+bob+(i===2?16+speed*24:0),138,1,r.vx*.093);
 c.restore();
 if(r.shine>0){
  c.save();c.globalAlpha=r.shine/.35;
  v.glow(x,y-26,124,"#ffdb4890");
  for(let j=0;j<14;j++){
   const theta=TAU*j/14,d=53+150*(.35-r.shine);
   gem(c,x+d*cos(theta),y-26+d*sin(theta),9,"#ffedb0");
  }
  c.restore();
 }
 v.text(crossings[i]+"　·　方向键穿过两道风印　　Esc 返回",w/2,h*.14,20);
 v.text(routeNotes[i],w/2,h*.14+28,16,"#bcf3ff");
 v.text("风印 "+r.collected+" / 3　　 "+Math.round(r.progress*100)+"%",w/2,h*.14+55,17);
 c.restore();
}
