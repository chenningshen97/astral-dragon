import {paintLanterns240} from "./exchange240.js";
import {zones} from "./book240.js";
import {limit} from "./railState240.js";
import {oval,gleam} from "./pdActors240.js";
const {round,floor,sin,cos,abs,min,max,hypot,PI}=Math;
const tau=2*PI, zeta=["#fff1d2","#c8ffbd","#ff9656","#92edff","#fff9ab","#bce5ff"];
const gold="#ffdf92",dark="#13223aea",winter="#cfffff";
const serif=' "Noto Serif CJK SC",serif';
export function sprite(c,img,i,cols,rows,x,y,h,flip=false){
 if(!img)return;
 const w=img.width/cols,hh=img.height/rows,rw=h*w/hh;
 if(flip){c.save();c.translate(x,0);c.scale(-1,1);x=0;}
 c.drawImage(img,(i%cols)*w,floor(i/cols)*hh,w,hh,x-rw/2,y-h,rw,h);
 if(flip)c.restore();
}
function tile(c,x,y,w,h,r,bg,edge){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=bg;c.fill();c.lineWidth=1.2;c.strokeStyle=edge;c.stroke();
}
function caption(c,x,y,word,active){
 c.font="600 17px system-ui";c.textBaseline="middle";c.textAlign="center";
 const w=c.measureText(word).width+28,h=32;
 tile(c,x-w*.5,y-h*.5,w,h,15,active?"#fff2be":dark,active?"#b27c30":"#ffe9bb9c");
 c.fillStyle=active?"#542d20":"#fff2d8";c.fillText(word,x,y+.5);
 c.beginPath();c.moveTo(x-6,y+15);c.lineTo(x,y+21);c.lineTo(x+6,y+15);c.fillStyle=active?"#fff2be":dark;c.fill();
}
export function bakeGlows(){
 const a=document.createElement("canvas");a.width=a.height=128;
 const c=a.getContext("2d"),g=c.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,"#fff9cced");g.addColorStop(.25,"#ffcf6b75");g.addColorStop(1,"#ff932500");
 c.fillStyle=g;c.fillRect(0,0,128,128);return a;
}
function shine(c,g,x,y,r){
 c.globalCompositeOperation="lighter";c.drawImage(g,x-r,y-r,r*2,r*2);c.globalCompositeOperation="source-over";
}
export function background(w,c,id,x,y,width,height){
 const img=w.img(zones[id][1]);if(img)c.drawImage(img,x,y,width,height);
 else {c.fillStyle="#213954";c.fillRect(x,y,width,height);}
}
export function skyDust(w,c,region,t,density){
 const col=zeta[region],rain=w.rain;
 c.save();
 if(rain){c.fillStyle="#627c9b38";c.fillRect(0,0,1440,810);c.strokeStyle="#d8f6ff98";c.lineWidth=1;c.beginPath();}
 for(let i=0;i<density;i++){
  const dir=(region===2||region===1||region===3)?-1:1,speed=1+i%5*.19;
  let x=(14507+987*i+(rain?-95:region===5?128:18)*t*speed+sin(i+t*.74)*12)%1490-25;
  if(x< -25)x+=1490;
  const y=((i*317+(rain?540:region===5?62:dir*24)*t*speed)%855+855)%855-20;
  if(rain){
   c.moveTo(x,y);c.lineTo(x-3,y+18);
   if(y>540){const f=(i+t*2.5)%1,r=f*11;c.moveTo(x+r,620+i%14*11);c.ellipse(x,620+i%14*11,r,r*.25,0,0,tau);}
  }else if(!region){
   oval(c,x,y,3.7+sin(i+t*2)*1.6,1.8,i%3?"#ffaad8db":"#fff5f9",i+t*1.65);
  }else if(region===5&&i%7===0){
   c.strokeStyle="#c5fcff87";c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.lineTo(x-52,y-25);c.stroke();gleam(c,x,y,4,col);
  }else{
   const a=2.7+sin(t*2+i)*1.65;
   if(i%6===0)shine(c,w.glow,x,y,12);
   if(region===1&&i%8===0)oval(c,x,y,6,2,"#d0fb79d1",i+t);
   else gleam(c,x,y,a,col);
  }
 }
 if(rain)c.stroke();
 c.restore();
}
const order=[1,2,0,4,3,5];
function body(w,c,o,t){
 const d=w.d,id=d.area,x=o.x,y=o.y,r=o.size,
  station=w.img("post240"),folk=w.img("folk240"),b=1<<id,hop=sin(t*2.6+x);
 if(o.kind==="east"||o.kind==="west"){
  c.save();c.translate(x,y-12);c.scale(o.kind==="west"?-1:1,1);
  for(let i=0;i<2;i++){
   const k=8*sin(t*3)+i*13;c.beginPath();c.moveTo(k-6,-11);c.lineTo(k+4,0);c.lineTo(k-6,11);
   c.strokeStyle="#16153788";c.lineWidth=10;c.stroke();c.strokeStyle="#fff2ba";c.lineWidth=5;c.stroke();
  }c.restore();return;
 }
 if(o.kind==="listen"&&!o.revealed){
  const v=hypot(x-d.x,y-d.y);if(v>200)return;
  c.save();c.globalAlpha=(1-v/200);shine(c,w.glow,x,y,50);gleam(c,x,y,13,gold);c.restore();return;
 }
 oval(c,x,y,r*.32,r*.06,"#28183945");
 if(o.kind==="boss"){
  const i=order[id],a=w.img("boss240");
  const start=i<3?i*512:i===3?0:i===4?498:1011,end=i<3?start+512:i===3?498:i===4?1011:1536;
  if(a)c.drawImage(a,start,i<3?0:512,end-start,512,x-r/2,y-r+6+hop*3,r,r);
 }else if(o.npc!==undefined){
  sprite(c,folk,o.npc,4,2,x,y+5,r+hop*1.35,d.x<x);
 }else if(o.kind.startsWith("cargo")||o.kind==="listen"){
  shine(c,w.glow,x,y-20,44);gleam(c,x,y-24+hop*5,17,"#a95421");gleam(c,x,y-25+hop*5,13,"#fffcd5");
 }else if(o.kind==="pose"||o.kind==="nest"){
  oval(c,x,y-12,46,12,"#ffe08967");gleam(c,x,y-43+hop*4,20,gold);shine(c,w.glow,x,y-52,50);
 }else{
  sprite(c,station,o.art,3,3,x,y+r*.036,r+(!o.art||o.art<6?0:hop*2));
  if(o.kind==="seal"||o.kind==="chest"||o.kind==="platform"&&d.city>=2){
   shine(c,w.glow,x,y-r*.51,r*(.44+hop*.06));
   if(!w.lite)for(let i=0;i<12;i++){
    const p=(i/12+t*.4)%1;gleam(c,x+sin(i*8.71+t)*r*.38,y-p*r,3*sin(PI*p),gold);
   }
  }
 }
}
function structures(w,c,t){
 const d=w.d,h=w.img("post240");
 if(d.area)return;
 if(d.city>0)for(let i=0;i<6;i++){
   const x=150+i*321;
   sprite(c,h,1,3,3,x,450,125);shine(c,w.glow,x,360,63+5*sin(t+i));
 }
 if(d.city>=3){
  for(let k=0;k<d.city;k++){
   const x=290+k*273+sin(t*.41+k)*66;
   sprite(c,w.img("folk240"),1+(k+3)%6,4,2,x,441+sin(t*4+k)*3,86,cos(t*.41+k)<0);
  }
 }
 if(d.city===5)paintLanterns240(c,w.api,300,193,1280);
 if(d.city===5)for(let k=0;k<9;k++){
  const v=(t*.39+k*.29)%1;
  const x=k*203+131,y=248+sin(11*k)*112;
  for(let j=0;j<17;j++){
   const a=j*tau/17;gleam(c,x+v*109*cos(a),y+v*90*sin(a)+v*v*42,5*(1-v),k%2?gold:"#fff4ff");
  }
 }
}
function sparks(w,c,t){
 const k=w.fx;
 for(let i=0;i<k.length;i++){
  const p=k[i],u=(t-p.time)/p.life;if(u<0||u>=1)continue;
  const x=p.x+p.dx*u,y=p.y+p.dy*u+u*u*p.gravity;
  c.globalAlpha=(1-u)*.85;
  if(p.dust)oval(c,x,y,4+u*9,2+u*1.8,p.tint);else gleam(c,x,y,p.r*(1-u),p.tint);
 }
 c.globalAlpha=1;
}
function animal(w,c,t){
 const x=w.ax,y=w.ay,d=w.d;
 oval(c,x,y,29,6,"#34284c52");
 sprite(c,w.img("express240"),d.area,3,2,x,y-abs(sin(t*5))*5,89,w.aFace>0);
 if(d.job===d.area*5+2&&!w.photo)caption(c,x,y-119,zones[d.area][7],false);
}
function party(w,c,t){
 const d=w.d;
 w.party.draw(c,96);
 w.api.hero(c,d.x,d.y,153,w.face,w.speed>.028?"walk":"idle",w.stride,w.pose);
}
export function stage(w,c){
 const t=w.t,id=w.d.area,p=w.d,night=w.clock>=18||w.clock<6;
 const scale=w.photo?w.zoom:1;
 c.save();c.translate(720,405);c.scale(scale,scale);c.translate(-720,-405);
 const x=w.cx,y=w.cy;
 c.translate(-x,-y);
 background(w,c,id,0,0,1920,1080);
 if(night||w.clock===17){c.fillStyle=night?"#11204c4f":"#fc905218";c.fillRect(0,0,1920,1080);}
 structures(w,c,t);
 if(w.route&&!w.photo){
   const g=w.route,l=hypot(g.x-p.x,g.y-p.y);
   for(let a=45+(t*47)%28;a<l;a+=28){
    const k=a/l;gleam(c,p.x+(g.x-p.x)*k,p.y+(g.y-p.y)*k,5,"#fff9c5");
   }
 }
 sparks(w,c,t);
 const all=w.nodes;let done=false,buddy=false;
 for(let j=0;j<all.length;j++){
  const n=all[j];
  if(!buddy&&n.y>w.ay&&w.ay<=p.y){animal(w,c,t);buddy=true;}
  if(!done&&n.y>p.y){party(w,c,t);done=true;}
  if(!buddy&&n.y>w.ay){animal(w,c,t);buddy=true;}
  c.save();if(n.y>p.y&&n.y-p.y<n.size&&abs(n.x-p.x)<n.size*.52)c.globalAlpha=.38;
  body(w,c,n,t);c.restore();
 }
 if(!done)party(w,c,t);if(!buddy)animal(w,c,t);
 if(!w.photo){
  for(const n of all){
   if(n.kind==="listen"&&!n.revealed)continue;
   const lead=n===w.target||n===w.route,sy=abs(n.x-p.x)<100?min(n.y-n.size-20,p.y-174):n.y-n.size-20;
   if(n!==w.near&&!lead&&(n.kind.startsWith("cargo")||!p.hints||n.y-p.y>25&&abs(n.x-p.x)<104))continue;
   if(n.x<x-10||n.x>x+1450||sy<y+42)continue;
   caption(c,limit(n.x,x+89,x+1351),sy,(lead?"✦  ":"")+n.title,lead||w.near===n);
  }
 }
 c.restore();
 skyDust(w,c,id,t,w.lite?18:w.rain?142:69);
 if(w.fade>0){c.fillStyle="rgba(20,25,52,"+min(1,w.fade*2.9)+")";c.fillRect(0,0,1440,810);}
}
export function express(w,c){
 const t=w.tripTime,sky=w.dest,offset=t*124%1440;
 background(w,c,sky,-offset,0,1440,810);background(w,c,sky,1440-offset,0,1440,810);
 c.save();c.translate(0,sin(t*8)*1.7);
 c.drawImage(w.img("coach240"),0,0,1440,810);
 w.api.hero(c,570,632,212,1,"idle",0,w.sitting);
 w.api.pet(c,w.d.pair[0],837,569,179,-1,"idle",0);
 if(w.d.hatched)w.api.pet(c,4,1062,578,148,-1,"sleep",0);
 for(let i=0;i<12;i++)gleam(c,220+95*i+sin(t+i)*12,300+sin(10*i+t)*100,4,gold);
 c.restore();
}
export function memory(w,c,i){
 const art=w.img("story240");
 if(!art)return;
 const p=i<4?0:i<8?1:i<13?2:3,k=w.lite?0:18*(1+sin(w.t*.4));
 c.drawImage(art,p%2*art.width*.5,floor(p/2)*art.height*.5,art.width*.5,art.height*.5,-k,-k*.55,1440+2*k,810+1.1*k);
 skyDust(w,c,5,w.t,w.lite?9:36);
}
