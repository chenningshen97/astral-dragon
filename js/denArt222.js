// Snowlight House. Pre-cut original paintings once, then reuse the Eden light,
// shadow and particle caches. All positions are in 1536 x 864 world space.
import {fishIds,prepareLife,drawLife} from "./lifeArt.js";
import {drawProp} from "./estateAtlas.js";
import {furniture,keepsakes,nature} from "./den222.js";
const {sin,cos,abs,min,max,PI}=Math,T=PI*2;
const items=[
 [31,13,256,294],[313,43,308,240],[645,29,271,262],[945,8,308,281],
 [26,322,266,290],[339,395,253,206],[632,316,296,297],[949,365,290,236],
 [0,682,312,201],[383,639,176,283],[637,642,291,269],[1009,623,177,298],
 [11,941,289,291],[327,947,278,286],[630,941,304,286],[962,943,271,280]
];
const poses=[
 [20,0,264,305],[339,0,264,305],[625,54,309,216],[949,0,260,310],
 [3,317,311,295],[329,316,287,311],[618,315,313,296],[939,317,315,295],
 [7,627,299,290],[364,662,207,244],[622,629,265,291],[927,621,325,286],
 [10,938,267,291],[312,943,304,275],[637,966,307,250],[987,973,197,236]
];
const treasures=[
 [7,29,307,256],[328,3,287,309],[635,5,286,305],[949,1,299,300],
 [0,335,317,261],[328,318,277,302],[628,352,309,252],[998,316,207,297],
 [49,632,219,293],[314,623,310,301],[631,627,309,306],[944,620,309,304],
 [19,940,278,312],[315,964,302,256],[618,943,311,301],[932,942,321,303]
];
const poseId={sit:0,read:1,sleep:2,cook:3};
const bondId=[5,4,6,7];
const music=["♪","♫","♬"];
let art;
export function prepareDen(a,cut,fx){
 const care=poses.map(r=>cut(a.denCare222,r)),things=items.map(r=>cut(a.denItems222,r));
 prepareLife("estate");prepareLife();
 const exhibits=treasures.map(r=>cut(a.denGifts222,r));
 return art={care,things,exhibits,fx};
}
export function denPreview(c,id){
 if(id===16){drawProp(c,"tank",56,97,108);return;}
 if(id>=20){
  const icon=art.exhibits[id-20],k=80/max(icon.width,icon.height);
  c.drawImage(icon,42-icon.width*k*.5,42-icon.height*k*.5,icon.width*k,icon.height*k);return;
 }
 const im=art.things[id],zoom=min(108/im.width,95/im.height);
 c.drawImage(im,56-im.width*zoom*.5,49-im.height*zoom*.5,im.width*zoom,im.height*zoom);
}
export function propHeight(id){
 const z=items[id];return furniture[id][1]*(z?z[3]/z[2]:270/306);
}
function heart(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r,r);
 c.fillStyle="#ffcfb8";c.strokeStyle="#de617d";c.lineWidth=.13;
 c.beginPath();c.moveTo(0,.92);c.bezierCurveTo(-2,-.38,-.47,-1.57,0,-.62);c.bezierCurveTo(.47,-1.57,2,-.38,0,.92);
 c.stroke();c.fill();c.restore();
}
export function drawEmbrace(c,w,p){
 const t=w.t,v=(4-w.motion)*.25,u=sin(PI*v),{shadow,still}=art.fx;
 const im=p.frost?art.exhibits[14]:art.care[bondId[p.id]],h=(p.id===0&&!p.frost?406:362)*(1+.012*sin(3*t));
 shadow(c,558,665,405);glow(c,558,471,381,p.frost?2:p.id+1,.37);
 const settle=w.lite?0:sin(min(1,v*4)*PI);
 still(c,im,558,671-4*settle,h+13*u+14*settle,.014*sin(t*2.8)-.034*settle);
 if(!w.lite)for(let j=0;j<7;j++){
  const q=(v*1.7+j*.142)%1;
  heart(c,558+(j%2?-1:1)*(227+19*sin(q*8+j)),600-q*316,12*sin(q*PI));
 }
}
export function showCub(c,w,o,inside=false){
 const {animal,shadow,still}=art.fx;
 const p=o.p,t=w.t+p.serial,k=nature(p),h=(p.fox?76:63+p.stage*11)*(inside?1.3:1);
 let x=o.x,y=o.y-o.height-32*sin(o.jump*PI/.44);
 const joy=o.act==="greet"&&!o.run,flirt=joy?abs(sin(o.cycle*(k===0?4.2:3.3))):0;
 y-=flirt*(k===0?12:6);
 const playful=o.act==="pounce"||o.act==="chase",leap=playful?max(0,sin(o.cycle*5.2))**3:0;
 y-=leap*22;
 if(o.act==="pounce")still(c,art.care[15],o.ballX,o.ballY,42,.24*sin(9*t));
 if(p.fox){
  const im=art.care[o.sleep?14:o.run?13:12],step=abs(sin(o.stride));
  shadow(c,x,y,113-11*step);
  still(c,im,x,y-(o.run?10*step:0),(o.sleep?.75:o.run?.88:1)*h+1.7*sin(t*3),.018*sin(t*3)+(o.run?.086*sin(o.stride):0),o.face);
 }else{
  const sway=k===4&&o.act==="shy"?.069*sin(18*t):k===1&&o.act==="snack"?.13*abs(sin(3*t)):k===2?-.052:0;
  animal(c,p,x,y,h,t,o.face,o.run,o.sleep,sway+.114*leap+.073*flirt,w.lite);
 }
 if(w.lite)return;
 const q=o.cycle%2.4/2.4;
 if(o.sleep){
  c.save();c.fillStyle="#f9ffff";c.strokeStyle="#485273";c.lineWidth=3;c.font="bold 17px Georgia";
  c.globalAlpha=sin(q*PI);c.strokeText("z",x+27,y-h*.76-q*28);c.fillText("z",x+27,y-h*.76-q*28);c.restore();
 }else if(joy||o.joy>0)heart(c,x+19,y-h-11-q*22,10*sin(q*PI));
}
function aquarium(c,w,width){
 const t=w.t,feed=t-w.den.fed,amount=min(1,max(0,feed)*2,max(0,6-feed)),fish=w.s.life.terrace.tank;
 drawProp(c,"tank",0,0,width);
 for(let j=0;j<3;j++){
  const k=fish[j];if(k<0)continue;
  const q=t*(.63+.06*j)+j*2.13,x=sin(q)*79*(1-amount)+(j-1)*37*amount;
  const y=-119+19*j+sin(t*2+j)*5-32*amount;
  drawLife(c,fishIds[k],x,y,j===2?46:40,cos(q)>0);
 }
 if(!w.lite){
  c.strokeStyle="#f3ffffaa";c.lineWidth=1.4;
  for(let j=0;j<9;j++){
   const q=(t*.63+j*.33)%1;
   c.beginPath();c.arc((j%3-1)*84+7*sin(q*T+j),-77-q*62,1.2+2*q,0,T);c.stroke();
  }
 }
 if(amount>0){
  c.fillStyle="#ffe5b2";
  for(let j=0;j<13;j++)c.fillRect(64*sin(j*26),-149+33*((j*.77+t*.53)%1),3,2);
 }
}
function glow(c,x,y,r,col,opacity){
 c.save();c.globalCompositeOperation="lighter";c.globalAlpha*=opacity;art.fx.gl(c,x,y,r,col);c.restore();
}
function property(c,w,o){
 const [id,x,y,r,slot]=o,width=furniture[id][1],h=propHeight(id),t=w.t,d=w.s.den222;
 const light=(id===11||id===3),lamp=d.lamp||id===3;
 c.save();c.translate(x,y);
 if(id!==8)art.fx.shadow(c,0,-5,1.18*width);
 // Change facing in eighth-turns. Axonometric objects stay upright, while
 // rugs rotate on the floor plane and their embroidered rim stays elliptical.
 const a=r*PI/4;
 if(r){
  if(id===8){c.translate(0,-h*.5);c.scale(1,.65);c.rotate(a);c.scale(1,1/.65);c.translate(0,h*.5);}
  else c.transform((r>=3&&r<=6?-1:1)*(1-.24*abs(sin(a))),.112*sin(a),0,1,0,0);
 }
 if(id===16)aquarium(c,w,width);
 else {
  if(light&&lamp&&!w.lite)glow(c,0,-h*.58,width*1.25,0,.46);
  if(light&&!lamp)c.globalAlpha*=.63;
  c.drawImage(art.things[id],-width*.5,-h,width,h);
 }
 if(id===7&&slot>=0&&(keepsakes(w.s)&1<<slot)){
  const yy=-h*.51+3*sin(t*2);
  glow(c,0,yy-32,65,slot%4+1,.85);
  art.fx.still(c,art.exhibits[slot],0,yy,70,.048*sin(t*1.62));
 }
 if(!w.lite){
  if(light&&lamp){
   const fire=id===3;
   glow(c,0,-h*(fire?.33:.67),width*(fire?.49:.83),0,.35+.07*sin(17*t)+.03*sin(31*t));
   if(fire)for(let j=0;j<11;j++){
    const q=(t*.88+j*.166)%1;
    art.fx.gl(c,36*cos(j*32+q),-56-q*62,5*sin(q*PI),3);
   }
  }
  if(id===4||id===10||id===15&&d.music)for(let j=0;j<3;j++){
   const q=(.66*t+.31*j)%1;
   if(id===15){
    c.save();c.fillStyle="#fff1a3";c.font="bold 24px serif";c.globalAlpha*=sin(q*PI);
    c.fillText(music[j],37*sin(q*6+j),-h*.88-q*62);c.restore();
   }else glow(c,-38+10*cos(5*q+j),-h*(id===4?.64:.5)-q*81,12+q*27,2,.25*sin(PI*q));
  }
 }
 c.restore();
}
function hero(c,w){
 const p=w.p,g=w.den.pose;
 if(!g){w.rig.draw(c,p.x,p.y,w.look);return;}
 const im=g.kind==="fox"?art.exhibits[15]:art.care[poseId[g.kind]],t=w.t-g.start;
 const h=g.kind==="sleep"?99:g.kind==="cook"?177:160;
 if(g.kind==="fox")heart(c,g.x+(g.left?-1:1)*64,g.y-161-17*sin(PI*t/3.3),10*sin(PI*t/3.3));
 const tilt=g.kind==="cook"?.058*sin(7.4*t):g.kind==="sleep"?.003*sin(2*t):.015*sin(2.7*t);
 art.fx.shadow(c,g.x,g.y,h);
 art.fx.still(c,im,g.x,g.y,h*(1+.013*sin(t*3)),tilt,g.left?-1:1);
}
function world(c,w){
 const d=w.den,list=d.items,p=w.p;
 if(!d.editing&&w.target){
  c.strokeStyle="#fff5c8";c.lineWidth=2;c.beginPath();c.ellipse(w.target.x,w.target.y,23,9,0,0,T);c.stroke();
 }
 for(let i=0;i<list.length;i++)if(list[i][0]===8&&d.moving!==i)property(c,w,list[i]);
 let start=-Infinity,done=false;
 const py=d.pose?d.pose.y+83:p.y;
 for(let i=0;i<=list.length;i++){
  const o=list[i];if(o&&(o[0]===8||d.moving===i))continue;
  const end=o?o[2]:Infinity;
  if(!d.editing){
   for(const cub of w.cubs){
    if(cub.p.fox&&d.pose?.kind==="fox")continue;
    const y=cub.y+(cub.act==="sofa"||cub.act==="nap"?35:0);
    if(y>=start&&y<end)showCub(c,w,cub,true);
   }
   if(!done&&py<end){hero(c,w);done=true;}
  }
  if(o){
   const fade=!d.editing&&done&&abs((d.pose?.x??p.x)-o[1])<furniture[o[0]][1]*.51+34&&end-py<propHeight(o[0])+19;
   if(fade)c.globalAlpha=.4;
   property(c,w,o);c.globalAlpha=1;
  }
  start=end;
 }
 if(!d.editing)return;
 const g=d.ghost;
 c.save();c.fillStyle="#fff5d5a8";
 for(let x=56;x<1510;x+=45)for(let y=405;y<805;y+=45)c.fillRect(x,y,2.5,2.5);
 if(g){
  c.globalAlpha=.79;property(c,w,g);c.globalAlpha=1;
  c.strokeStyle=d.invalid?"#ff6074":"#75fff1";
  c.lineWidth=4;c.beginPath();c.ellipse(g[1],g[2],furniture[g[0]][1]*.52,22,0,0,T);c.stroke();
 }
 c.restore();
}
export function drawDen(c,w){
 const d=w.den,id=d.d.room,s=w.assets,t=w.t;
 if(id===0)c.drawImage(s.denRoom222,0,0,1536,864);
 else c.drawImage(s.denAnnex222,3+((id-1)%2)*836,id>2?474:3,830,464,0,0,1536,864);
 if(!w.lite&&(id===0||id===2)){
  c.save();c.beginPath();c.ellipse(768,235,326,107,0,0,T);c.clip();c.fillStyle="#fffbebcc";
  for(let j=0;j<64;j++){
   const v=(j*131+t*(21+j%11))%236,y=122+v;
   c.beginPath();c.arc(452+(j*89%645)+12*cos(.8*t+j),y,.84+.4*(j%4),0,T);c.fill();
  }
  c.restore();
 }
 world(c,w);
 if(t-d.since<.46&&!w.lite){c.fillStyle="#1c1535";c.globalAlpha=.43*(1-(t-d.since)/.46);c.fillRect(0,0,1536,864);c.globalAlpha=1;}
}
