import {decors,growth,ripeOdd} from "./manorState240.js";

export const MANOR_ART=[...new Set(["manor240","yard240","loft","rooms21","halls21","lawn21","hamlet230",
 "friends21","life","ranch21","pasture230","denAnnex222",...decors.map(p=>p.sheet)])];
const {cos,sin,PI,abs,min,max}=Math;
const gold="#ffe29e",ink="#152341",silk="#fff7e3",mist="#adcdd5";
export function label(c,x,y,str,size=18,tint=silk,align="left",face="sans-serif",limit=1340){
 c.font="600 "+size+"px "+face;c.textAlign=align;c.textBaseline="middle";c.fillStyle=tint;c.fillText(str,x,y,limit);
}
export function box(c,x,y,w,h,r=16,fill="#102039ee",line="#ffdda56b"){
 c.beginPath();
 if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);
 c.fillStyle=fill;c.fill();
 if(line){c.lineWidth=1.4;c.strokeStyle=line;c.stroke();}
}
const oval=(c,x,y,w,h,col,rot=0)=>{
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,rot,0,PI*2);c.fill();
};
const stroke=(c,x,y,px,py,X,Y,col,line=2)=>{
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(px,py,X,Y);c.strokeStyle=col;c.lineWidth=line;c.stroke();
};
const shadow=(c,x,y,w)=>{
 oval(c,x+2,y,w*1.2,w*.22,"#361b361f");
 oval(c,x,y-1,w,w*.18,"#341e3942");
 oval(c,x,y-2,w*.71,w*.11,"#311e3829");
};
const star=(c,x,y,r,tint=gold)=>{
 c.translate(x,y);c.fillStyle=tint;c.beginPath();c.moveTo(0,-r);
 for(let j=0;j<4;j++){
  c.quadraticCurveTo(1,1,r,0);c.rotate(PI*.5);
 }
 c.fill();c.translate(-x,-y);
};
// One shared nursery atlas: 24 crops × 6 stages. Drawn once per session;
// old fruit, buds and blossoms are never superimposed over one another.
let nursery=null;
const skins=["#f65874","#ffb63f","#fbf2e0","#9d7fef","#ff7381","#d0e76f",
 "#a990fa","#86c8ff","#fffbed","#ffbdca","#fff7e3","#f67da8",
 "#ac558b","#d2ed7b","#80c758","#fa5844","#c73665","#e093c8",
 "#ee4860","#ffa447","#b067b6","#da3841","#ff9c53","#aada67"];
const leaves=["#5da856","#4c9d83","#8cbd37","#69a994","#3d9e72","#8eb740"];
function leaf(c,x,y,d,r,tint){
 c.save();c.translate(x,y);c.rotate(d);
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-.57*r,-r,0,-r*1.6);
 c.quadraticCurveTo(r*.75,-r*.68,0,0);c.fillStyle=tint;c.fill();c.lineWidth=1.4;c.strokeStyle="#355437";c.stroke();
 stroke(c,0,-2,r*.06,-r,0,-r*1.35,"#ffff9a99",1.9);c.restore();
}
function bloom(c,x,y,id,r,color){
 c.save();c.translate(x,y);
 const petals=5+id%4;
 for(let k=0;k<petals;k++){
  c.rotate(PI*2/petals);oval(c,0,-r*.6,r*.37,r*.66,"#a3536b");
  oval(c,0,-r*.58,r*.31,r*.6,color);oval(c,-r*.09,-r*.8,r*.11,r*.29,"#fffaf788");
 }
 oval(c,0,0,r*.44,r*.44,"#bf6d26");oval(c,0,-.9,r*.36,r*.36,"#ffdf67");c.restore();
}
function fruit(c,x,y,id,k){
 const berry=id<6,fill=skins[id];
 c.save();c.translate(x,y);c.rotate(.22*cos(k*9));const r=berry?9:12;
 const h=r*(id===20||id===19?1.15:id===22?.81:1);
 oval(c,0,0,r+1,h+1,"#703744");oval(c,0,0,r,h,fill);
 oval(c,1,2,r*.87,h*.81,"#bd381d3d");oval(c,-2,-3,r*.72,h*.69,fill);
 if(id===0||id===3){
  for(let b=0;b<7;b++){
   const bx=cos(b*2.4)*b*.9,by=sin(b*2.4)*b*1.2;
   oval(c,bx,by,4,4,"#672039");oval(c,bx,by-1,3.6,3.5,fill);oval(c,bx-1,by-1,1,1,"#fff7d4");
  }
 }
 oval(c,-r*.34,-h*.44,r*.29,r*.17,"#fffbe8dd",-.5);
 if(id===22)oval(c,1,h,5,6,"#fad588",.56);
 if(id===21||id===20)star(c,0,h-2,4,"#91464a");
 leaf(c,0,-h+1,.98,6,"#a5cd55");
 c.restore();
}
function botanical(c,id,stage){
 const tree=id>=18,herb=id>=12&&id<18,flowers=id>=6&&id<12;
 const ink=leaves[id%6],petal=skins[id];
 c.lineCap="round";c.translate(80,163);
 if(!stage){oval(c,-2,-5,10,6,"#864326",-.3);oval(c,-3,-6,7,4,"#ffcf6c",-.3);return;}
 if(stage===1){stroke(c,0,0,-3,-23,4,-33,"#366836",4);leaf(c,0,-15,-1.1,17,ink);leaf(c,1,-21,.95,17,"#a5d653");return;}
 if(stage===2)c.scale(.72,.68);
 if(tree){
  stroke(c,-5,-1,-18,-58,8,-106,"#58362d",13);stroke(c,-7,-1,-18,-58,7,-106,"#b07147",7);
  for(let b=0;b<5;b++){
   const x=44*cos(b*2.4),y=-95+26*sin(b*2.4);
   stroke(c,-8,-39,x*.66,-63,x,y,"#7f4d2c",6);
   for(let l=0;l<7;l++)leaf(c,x,y,l*.9,16,l%2?ink:"#73a53f");
  }
 }else{
  for(let k=0;k<6;k++){
   const x=(k-2.5)*14,y=-75-18*sin(k*7+id);
   stroke(c,0,0,x-6,y*.52,x,y,"#386b43",3.5);
   stroke(c,0,0,x-6,y*.52,x,y,"#98c246",1.4);
   leaf(c,x*.62,y*.65,x<0?-1.24:1.24,19,ink);
   leaf(c,x,y,x<0?-.63:.63,16,"#94c451");
  }
  for(let k=0;k<8;k++)leaf(c,0,0,(k-3.5)*.36,27,k%2?ink:"#a4c24a");
 }
 if(stage<3)return;
 if(herb){
  for(let j=0;j<5;j++){
   const x=(j-2)*21,y=-68+sin(j+id)*17;
   if(stage===3){bloom(c,x,y,id,8,"#fff6d4");continue;}
   c.save();c.translate(x,y);if(stage===4)c.scale(.7,.7);
   if(id===12){leaf(c,0,0,x/65,33,petal);leaf(c,0,20,-x/55,30,"#8a486d");}
   else if(id===15)fruit(c,0,0,id,j);
   else if(id===17){
    for(let k=0;k<11;k++)oval(c,k%2?4:-3,13-k*4,6,5,k%2?petal:"#b85d84");
   }else{leaf(c,0,16,x/200,30,petal);for(let k=0;k<4;k++)oval(c,k%2?4:-4,-10-k*4,3,5,"#f7e3a18a",x/88);}
   c.restore();
  }
  return;
 }
 for(let j=0;j<(tree?8:6);j++){
  const x=tree?46*cos(j*2.37):(j-2.5)*16,y=tree?-92+24*sin(j*2.37):-76+sin(j*4+id)*19;
  c.save();c.translate(x,y);
  if(flowers){
   const t=stage===3?.45:stage===4?.75:1;c.scale(t,t);
   if(id===6||id===7)for(let k=0;k<8;k++)bloom(c,id===6?4*cos(k*2):11*cos(k*2.37),id===6?-k*4:11*sin(k*2.37),id,7,petal);
   else bloom(c,0,0,id,16,petal);
  }else if(stage===3)bloom(c,0,0,id,9,"#fff4e8");
  else{
   if(stage===4)c.scale(.58,.58);
   fruit(c,0,0,id,j);
   if(id<6)fruit(c,j%2?-10:9,12,id,j+1);
  }
  c.restore();
 }
}
export function bakeManor(){
 if(nursery||typeof document==="undefined"||!document.createElement)return;
 const canvas=document.createElement("canvas");canvas.width=960;canvas.height=24*180;
 const c=canvas.getContext?.("2d");if(!c)return;
 for(let i=0;i<24;i++)for(let s=0;s<6;s++){
  c.save();c.translate(s*160,i*180);c.beginPath();c.rect(0,0,160,180);c.clip();
  botanical(c,i,s);c.restore();
 }
 nursery=canvas;
}
function sprite(c,w,key,id,n,m,x,y,size,flip=1,h=size){
 const a=w.api.img(key);if(!a||!a.width)return;
 const dx=a.width/n,dy=a.height/m;
 c.save();c.translate(x,y);c.scale(flip,1);
 c.drawImage(a,dx*(id%n)+1,dy*Math.floor(id/n)+1,dx-2,dy-2,-size*.5,-h,size,h);c.restore();
}
function plant(c,id,stage,x,y,h,wobble=0){
 if(!nursery)return;
 c.save();c.translate(x,y);c.rotate(wobble);
 c.drawImage(nursery,stage*160,id*180,160,180,-h*.45,-h*.93,h*.9,h);c.restore();
}
function object(c,w,id,x,y,size,turn,foot=true){
 const item=decors[id];if(!item)return;
 const half=turn%2===1;
 if(foot&&id!==20&&id!==33)shadow(c,x,y-size*.087,size*.34);
 c.save();c.translate(x,y);
 if(foot)c.transform(half?.76:1,half?(turn===3?-.125:.125):0,0,1,0,0);
 sprite(c,w,item.sheet,item.id,item.cols,item.rows,0,0,size,turn>=2?-1:1);
 c.restore();
}
function bed(c,w,node){
 const {x,y,i}=node,b=w.a.beds[i],stage=growth(b,w.now),t=w.t;
 const alive=stage>=0;
 const wet=alive&&b.wet;
 sprite(c,w,"estate",5,4,4,x,y+15,164,1,94);
 oval(c,x,y-28,54,20,wet?"#62351c":"#a46530");
 for(let l=0;l<15;l++){
  const q=cos(l*43)*38,p=sin(l*14)*12;
  oval(c,x+q,y-27+p,2+l%4,1.7,l%3?"#ffd48366":"#31161154");
 }
 if(alive)plant(c,b.id,stage,x,y-26,b.id>=18?171:148,.025*sin(t*1.77+x));
 if(stage===5){
  const glow=ripeOdd(b);
  for(let l=0;l<3;l++)star(c,x+cos(t*.7+l*7)*52,y-93+sin(t*.6+l*88)*27,4+3*sin(t*1.2+l),glow?"#d9f6ff":"#fff6a7");
 }
 if(alive&&stage<5){
  box(c,x-35,y-3,70,7,3,"#50342bc9","#ffdc9166");
  box(c,x-34,y-2,68*max(.03,min(1,(w.now-b.start)/max(1,b.end-b.start))),5,2,wet?"#81ebea":"#c7ea78","");
 }
}
const sections=["yard240","manor240","loft","loft","halls21","rooms21","denAnnex222","halls21","hamlet230","lawn21"];
const tiles=[0,0,1,0,0,0,2,2,0,0];
export function backdrop(c,w){
 const z=w.zone,k=sections[z],m=w.api.img(k),atlas=k==="denAnnex222"||k==="loft"||k==="halls21"||k==="rooms21";
 if(!m?.width){c.fillStyle="#836e71";c.fillRect(0,0,1440,810);}
 else{
  const n=atlas?2:1,sw=m.width/n,sh=m.height/n,q=tiles[z];
  c.drawImage(m,(q%2)*sw,Math.floor(q/2)*sh,sw,sh,0,0,1440,810);
 }
 if(z===0){
  sprite(c,w,"villas221",5,4,4,165,620,253,1,153);
  sprite(c,w,"life",0,4,4,225+18*sin(w.t*.9),554+5*sin(w.t*1.2),38);
  for(let k=0;k<7;k++){
   const x=379+k*144;
   sprite(c,w,"villas221",10,4,4,x,714,96,1,52);
  }
  for(let k=0;k<6;k++){
   const x=273+86*k,y=490-61*sin(k*.52);
   sprite(c,w,"villas221",12,4,4,x,y,88,k%2?1:-1,49);
  }
  for(let k=0;k<3;k++)sprite(c,w,"yard21",8,3,3,910+96*k,330,117,1,67);
  sprite(c,w,"ranch21",1,3,2,944,319,89,1,87+sin(w.t*2.6));
  sprite(c,w,"ranch21",0,3,2,1042,331,97,-1,96+2*sin(w.t*2.4));
  for(let k=0;k<3;k++)sprite(c,w,"villas221",10,4,4,918+k*83,350,79,1,47);
  for(let k=0;k<3;k++){
   const u=w.t*1.35+k*2.5;
   sprite(c,w,"life",11,4,4,133+k*499+72*sin(u*.76),469+49*cos(u*.81),34,1,25+9*cos(u*9));
  }
 }
 if(z===8){
  for(let k=0;k<10;k++)sprite(c,w,"yard21",8,3,3,216+106*k,333,111,1,68);
  sprite(c,w,"pasture230",12,4,4,174,620,135);
  sprite(c,w,"pasture230",13,4,4,689,320,150);
  for(let k=0;k<7;k++)sprite(c,w,"villas221",10,4,4,118+195*k,365+24*sin(k*24),128,1,75);
  sprite(c,w,"villas221",9,4,4,1117,440,185);
 }
 if(z===5&&!w.api.lite){
  for(let k=0;k<13;k++){
   const t=(w.t*.2+k*.097)%1;
   oval(c,402+k*49+30*sin(k*8+t),340-148*t,48,24+35*t,"#ffffff16");
  }
 }
 if(z===9){
  sprite(c,w,"yard21",5,3,3,696,368,268);
  for(let j=0;j<5;j++){
   sprite(c,w,"villas221",8,4,4,82+j*314,268+55*sin(j*15),299,j%2?1:-1);
  }
 }
 if(z===1||z===3||z===4||z===5||z===6){
  // Low wall light, little motes at the windows.
  c.fillStyle=z===4?"#38132418":"#ffe3a307";c.fillRect(0,0,1440,810);
 }
 if(!w.api.lite)for(let j=0;j<32;j++){
  const x=720+702*sin(j*114.1)+24*sin(w.t+j),y=645-(j*1387+w.t*(8+j%11))%476;
  oval(c,x,y,j%2+1.6,j%2+1.1,j%3?"#ffeebb85":"#fff9d9bb",j*.94);
 }
}
export function paint(c,w,o){
 const {x,y,i,type}=o,t=w.t,sw=sin(t*2.25+i);
 if(type==="bed")return bed(c,w,o);
 if(type==="decor"){
  const p=w.a.items[i];return object(c,w,i,p.x,p.y,o.h,p.r);
 }
 if(type==="me"){
  if(w.mode==="decorate"||w.mode==="catalog")c.globalAlpha=.55;
  w.api.hero(c,x,y,154,w.face,w.sleep>0?"sleep":w.pace>.07?"walk":"idle",w.phase,w.pose);c.globalAlpha=1;return;
 }
 if(type==="follower"){
  const asleep=w.sleep>0;
  w.api.pet(c,i,x,y,103,o.face,asleep?"sleep":w.pace>.07?"walk":"idle",w.phase);return;
 }
 if(type==="beast"){
  const floating=i===0||i===2;
  w.api.pet(c,i,x,y-(floating?18+6*sw:0),97,o.face,"sleep",w.phase);
  if(!w.api.lite)label(c,x+25,y-94-6*sw,"z ᶻ",17,"#fff7d8","center");
  return;
 }
 if(type==="animal"){
  const a=w.a.herd[i],fed=a.due>w.now,done=a.due&&!fed;
  shadow(c,x,y-1,47);
  if(fed)sprite(c,w,"pasture230",12,4,4,x+(o.face||1)*48,y+6,53,1,42);
  if(i===2)sprite(c,w,"ranch21",4,3,2,x,y+8-abs(sw)*4,83,o.face||1,85+sw*2);
  else{
   const n=[8,0,0,4][i]+(fed?1:done?2:0);
   const jump=i===0&&!fed&&!done?abs(sin(t*4))*11:0;
   sprite(c,w,"pasture230",n,4,4,x,y+14-3*sw-jump,124,o.face||1,122+sw*3);
  }
  if(done)star(c,x+48,y-88,10+sw*2);
  return;
 }
 if(type==="person"){
  shadow(c,x,y,34);sprite(c,w,"friends21",o.sprite,3,3,x,y-2+sw,128,1,131+sw);return;
 }
 if(type==="market"){
  shadow(c,x,y-14,78);sprite(c,w,"stalls21",0,4,3,x,y,189);return;
 }
 if(type==="mill")return;
 if(type==="spa"){
  sprite(c,w,"villas221",4,4,4,x,y+11,254);
  if(!w.api.lite)for(let k=0;k<10;k++){
   const q=(t*.34+k/10)%1;
   oval(c,x+82*cos(k*43)+q*13,y-29-90*q,18+9*q,16,"#ffffee25");
  }
  return;
 }
 if(type==="pond"){
  sprite(c,w,"villas221",5,4,4,x,y+5,240);
  sprite(c,w,"life",0,4,4,x+34*cos(t),y-52+8*sw,38,sin(t)>0?1:-1);
  return;
 }
 if(o.item!==undefined)object(c,w,o.item,x,y,o.h||122,0);
}
export function marker(c,w,n,picked){
 if(n.type==="bed"&&!picked&&growth(w.a.beds[n.i],w.now)!==5)return;
 const x=n.x,y=n.y-n.l,cap=n.title;
 if(!picked&&abs(w.p.x-x)<85&&y<w.p.y+8&&y>w.p.y-155)return;
 const width=min(226,cap.length*17+(picked?52:28));
 box(c,x-width*.5,y-15,width,31,14,picked?"#ffe8ac":"#13223bda",picked?"#fff6d7":"#f9db8f8a");
 label(c,x,y,(picked?"F  ":"")+cap,16,picked?ink:silk,"center","sans-serif",width-11);
}
export function spotlight(c,w){
 const o=w.edit;if(!o)return;
 const x=o.x,y=o.y;
 c.strokeStyle="#ffe7a1";c.beginPath();c.ellipse(x,y,76,24,0,0,PI*2);c.lineWidth=2;c.stroke();
 object(c,w,o.id,x,y,152,o.r);
 box(c,x-96,y-207,192,36,12);label(c,x,y-189,decors[o.id].name,18,gold,"center");
}
// Small enamel pantry icons. Each output has its own readable silhouette.
function pantry(c,id,x,y,h){
 c.save();c.translate(x,y-h*.5);c.scale(h/92,h/92);
 const rim="#744336",cream="#fff4d0",shine="#fffef7",ruby="#e75063",mint="#8fc869";
 oval(c,0,27,31,6,"#080d2066");
 if(id===24){
  for(let j=-1;j<2;j++)oval(c,j*13,abs(j)*4,16,16,cream);
  box(c,-28,5,56,22,9,"#c68640","#f7c36a");
  for(let i=-1;i<=1;i++)stroke(c,i*12,6,i*12+3,18,i*12,25,"#754a28",2);
 }else if(id===26){
  oval(c,0,0,21,28,cream,-.19);oval(c,-7,0,16,24,shine,.2);
  for(let i=-2;i<3;i++)oval(c,i*6,6+9*sin(i*3.3),2,3,"#cf934f");
 }else if(id===28||id===29||id===33){
  const col=id===28?ruby:id===29?"#d9a271":"#db7f4d";
  if(id===29)oval(c,18,0,15,14,cream);
  box(c,-24,-20,48,45,8,col,cream);
  oval(c,0,-19,24,6,id===29?"#ffe4b3":"#ffba7d");
  box(c,-16,-7,33,20,4,cream,"");
  if(id===28)box(c,-26,-28,52,12,4,"#954b50","#ffd87f");
  else stroke(c,6,-20,8,-32,18,-35,mint,4);
  stroke(c,-19,-10,-20,-2,-19,5,shine,3);
  bloom(c,0,3,id,8,col);
 }else if(id===34){
  c.rotate(-.36);
  for(let i=-1;i<=1;i++)box(c,-24,i*13-4,49,15,5,i?"#ed6f7a":"#b95b76",cream);
  for(let i=0;i<5;i++)stroke(c,-18+i*8,22,-18+i*8,24,-20+i*8,30,"#ffdb95",3);
 }else{
  oval(c,0,14,36,14,"#ca9d5c");oval(c,0,10,36,14,cream);oval(c,0,10,31,10,"#ebc989");
  if(id===30){
   box(c,-25,-13,50,26,6,"#e97c6e",rim);
   box(c,-25,-3,50,6,2,cream,"");oval(c,0,-12,25,9,shine);
   for(let i=-1;i<2;i++){oval(c,i*11,-17,6,6,ruby);leaf(c,i*11,-19,.7,7,mint);}
  }else if(id===31){
   box(c,-17,-15,34,27,8,"#f49c31",cream);
   oval(c,0,-14,17,6,"#ffd16b");
   bloom(c,-12,-14,4,9,"#8ddcff");bloom(c,14,-13,2,8,"#8ddcff");
  }else if(id===32){
   oval(c,0,6,27,10,shine);oval(c,-4,3,11,8,"#e88e2d");
   oval(c,-6,1,8,6,"#ffca33");leaf(c,14,7,-.5,14,mint);
  }else{
   c.fillStyle="#d68743";c.beginPath();c.moveTo(4,4);c.lineTo(33,-13);c.lineTo(31,15);c.fill();
   oval(c,-7,4,21,11,"#925132");oval(c,-7,1,21,11,"#edaa5d");
   for(let j=-1;j<2;j++)stroke(c,j*9-11,-6,j*9-7,1,j*9-8,5,rim,2);
   leaf(c,-14,-4,.81,14,mint);
  }
 }
 c.restore();
}
export function icon(c,w,kind,id,x,y,h){
 if(kind==="plant")return plant(c,id,5,x,y,h);
 if(kind==="decor")return object(c,w,id,x,y,h,0,false);
 if(kind==="guest")return sprite(c,w,"friends21",id,3,3,x,y,h);
 if(kind==="pet")return w.api.pet(c,id,x,y,h,1,"idle",w.phase);
 if(kind==="stock"&&id<24)return plant(c,id,5,x,y,h);
 if(id===24||id===26||id>=28&&id<36)return pantry(c,id,x,y,h);
 if(kind==="stock"&&id<28)return sprite(c,w,"pasture230",[11,3,0,7][id-24],4,4,x,y,h);
 if(id===37)return sprite(c,w,"life",0,4,4,x,y,h);
 if(id===36)return sprite(c,w,"denGifts222",8,4,4,x,y,h);
 sprite(c,w,"pasture230",15,4,4,x,y,h);
}
export const colors={gold,ink,silk,mist};
