// All six pairs have separate blocking, cues and contact times. Their attack
// montage is composited above a held arena. No image is captured per frame.
import {slash,wave,fireFeather} from "./unionPolish231.js";
import {spiritGlow} from "./spiritArt217.js";
const {sin,cos,PI,min,max,abs}=Math,tau=PI*2;
export const DUETS=[
 {name:"苍雷裂天",kin:"青龙  ×  白虎",mark:"雷",a:0,b:1,hits:[.39,.52,.63,.75],power:[94,110,123,264],buff:"连续四击",night:"#081335"},
 {name:"水火天陨",kin:"青龙  ×  朱雀",mark:"陨",a:0,b:2,hits:[.44,.61,.74],power:[132,161,220],buff:"回复生命",night:"#1a112e"},
 {name:"万里冰封",kin:"青龙  ×  玄武",mark:"冰",a:0,b:3,hits:[.53,.73],power:[166,328],buff:"冻结首领",night:"#041c35"},
 {name:"焚天虎啸",kin:"白虎  ×  朱雀",mark:"焰",a:1,b:2,hits:[.4,.51,.66,.75],power:[80,99,106,249],buff:"提升威力",night:"#320f24"},
 {name:"山岳崩鸣",kin:"白虎  ×  玄武",mark:"岳",a:1,b:3,hits:[.42,.59,.71],power:[120,134,280],buff:"岩甲护身",night:"#1b1534"},
 {name:"冰火轮回",kin:"朱雀  ×  玄武",mark:"轮",a:2,b:3,hits:[.41,.55,.69,.77],power:[87,105,126,196],buff:"重置觉醒",night:"#260b32"}
];
export function duetIndex(a,b){
 return max(0,DUETS.findIndex(q=>q.a===a&&q.b===b||q.a===b&&q.b===a));
}
const gold="#ffe4a1",pearl="#fff9e2";
export const tones=["#7affda","#99e4ff","#ffad67","#d6b4ff"];
const colors=["#00bba3","#5077f0","#ff4c3a","#924ae8"];
const regalia=Object.freeze({tier:2,shadow:false});
export const sat=x=>min(1,max(0,x));
export function ease(x,a,b){
 const u=sat((x-a)/(b-a));return u*u*(3-2*u);
}
function crest(id){return id===2?.802:id===3?.938:.854;}
export function ink(c,col,w){
 c.lineWidth=w;c.strokeStyle=col;c.stroke();
}
export function gem(c,x,y,r,col=pearl){
 c.beginPath();c.moveTo(x,y-r);
 c.quadraticCurveTo(x,y,x+r*.7,y);c.quadraticCurveTo(x,y,x,y+r);
 c.quadraticCurveTo(x,y,x-r*.7,y);c.quadraticCurveTo(x,y,x,y-r);
 c.fillStyle=col;c.fill();
}
export function ring(c,x,y,r,h,col,w=1.2){
 if(r<=0||h<=0)return;
 c.beginPath();c.ellipse(x,y,r,h,0,0,tau);ink(c,col,w);
}
export function halo(c,id,x,y,r,a=1){
 if(r<=0||a<=0||!c.globalAlpha)return;
 c.save();c.globalAlpha*=min(a,1);spiritGlow(c,id,x,y,r);c.restore();
}
export function sigil(c,x,y,r,s,id,t){
 c.save();c.translate(x,y);c.scale(1,s);c.rotate(t);
 ring(c,0,0,r,r,gold,1.8);ring(c,0,0,r*.91,r*.91,tones[id],2.6);
 for(let i=0;i<12;i++){
  c.rotate(tau/12);
  const q=i%3===0?r*.143:r*.071;
  c.beginPath();c.moveTo(r,0);
  c.lineTo(r-q*.7,q*.52);c.lineTo(r-q*1.89,0);c.lineTo(r-q*.7,-q*.52);c.closePath();
  c.fillStyle=colors[id];c.fill();ink(c,gold,1.3);
  gem(c,r-q,0,q*.37);
  c.beginPath();c.arc(0,0,r*.95,.087,.44);ink(c,pearl,2.7);
  if(i%3===0){c.beginPath();c.arc(0,0,r*.854,.19,1.38);ink(c,tones[id],1.1);}
 }
 c.restore();
}
export function bolt(c,id,x,y,tx,ty,t,w=1){
 const n=15;
 c.save();c.lineJoin="bevel";c.beginPath();c.moveTo(x,y);
 for(let j=1;j<=n;j++){
  const u=j/n,d=sin(u*PI)*w;
  const xx=x+(tx-x)*u+sin(t*13+j*53)*d*43;
  const yy=y+(ty-y)*u+cos(t*14+j*27)*d*39;
  c.lineTo(xx,yy);
  if(j%5===1){c.lineTo(xx+36*d,yy+12*d);c.lineTo(xx+37*d,yy+28*d);c.moveTo(xx,yy);}
 }
 c.globalAlpha*=.42;ink(c,colors[id],21*w);
 c.globalAlpha/=.42;ink(c,tones[id],7*w);ink(c,pearl,2.6*w);
 c.restore();
}
// A faceted spike grown from the floor, with the mirrored inner facet retained
// even under reduced effects. Reused for the ice, rock and earth-split casts.
export function spike(c,x,y,height,a,rock=false){
 if(height<2)return;
 c.save();c.translate(x,y);c.rotate(a);
 c.scale(height/200,height/200);
 c.beginPath();c.moveTo(-31,0);c.lineTo(-24,-136);c.lineTo(0,-200);c.lineTo(24,-87);c.lineTo(33,0);
 c.fillStyle=rock?"#433454":"#3a84d4";c.fill();ink(c,rock?gold:"#b2ffff",2.5);
 c.beginPath();c.moveTo(-27,0);c.lineTo(-24,-137);c.lineTo(0,-200);c.lineTo(5,-94);
 c.fillStyle=rock?"#a36f6e":"#78c5f8";c.fill();
 c.beginPath();c.moveTo(0,-200);c.lineTo(20,-99);c.lineTo(6,-88);c.lineTo(-10,-133);
 c.fillStyle=rock?"#ffb571":"#c2fdff";c.fill();
 c.beginPath();c.moveTo(-24,-136);c.lineTo(6,-88);c.lineTo(16,-8);ink(c,rock?"#ff9a58":pearl,2.5);
 c.beginPath();c.moveTo(-30,-52);c.lineTo(-18,-131);c.lineTo(0,-200);ink(c,pearl,3);
 c.restore();
}
export function feathers(c,x,y,r,u,count=15){
 for(let j=0;j<count;j++){
  const a=j*2.392+u*.86,d=r*(.53+.54*sin(j+u*4)),f=sin(PI*u);
  c.save();c.translate(x+d*cos(a),y+.59*d*sin(a)+u*84);
  c.rotate(a-1.84);fireFeather(c,(17+(j%5)*5.8)*f);c.restore();
 }
}
function moon(c,id,x,y,r,t,u,lite){
 c.save();c.translate(x,y);c.scale(r/255,r/255);
 c.globalAlpha*=u;halo(c,id,0,0,402,.85);ring(c,0,0,243,243,tones[id],4);
 sigil(c,0,0,257,1,id,t*.45);
 if(!lite){
  c.globalAlpha*=.29;
  for(let n=0;n<8;n++){
   c.rotate(PI/4);c.beginPath();c.moveTo(0,-216);
   c.bezierCurveTo(77,-142,136,-80,0,-38);c.bezierCurveTo(-136,-80,-77,-142,0,-216);
   ink(c,gold,2);
  }
 }
 c.restore();
}
function streak(c,id,x,y,tx,ty,u,flip=1){
 const h=u*PI;
 c.beginPath();
 for(let j=0;j<31;j++){
  const k=j/30,a=sin(k*PI)*flip;
  c.lineTo(x+(tx-x)*k,y+(ty-y)*k+sin(k*5+h)*a*64);
 }
 c.globalAlpha*=.35;ink(c,colors[id],14);c.globalAlpha/=.35;
 ink(c,tones[id],5.5);ink(c,pearl,1.5);
}
function spiral(c,d,u,steam,lite){
 c.save();c.translate(720,351);
 const expand=sin(PI*sat(u/.79)),size=52+251*expand;
 for(let l=0;l<2;l++){
  const id=!l?d.a:d.b,a=u*4.53+l*PI;
  const ice=id===3;
  c.save();c.rotate(a);
  c.beginPath();c.moveTo(0,-size);
  c.bezierCurveTo(size*1.5,-size,size*1.14,size,0,size*.91);
  c.bezierCurveTo(size*.89,size*.67,size*.86,-size,0,-size);
  c.fillStyle=colors[id];c.fill();ink(c,tones[id],5);
  c.beginPath();c.moveTo(0,-size);c.bezierCurveTo(size*1.33,-size,size*.93,size*.73,0,size*.91);
  ink(c,pearl,2.6);
  const total=lite?5:13;
  for(let j=0;j<total;j++){
   const v=j/total,b=v*2.87-1.39;
   const x=size*cos(b)*.89,y=size*sin(b)*.91;
   c.save();c.translate(x,y);c.rotate(b);
   if(ice)spike(c,0,0,(1.1-v)*127,.23);
   else if(id===2)fireFeather(c,(1.12-v)*67);
   else gem(c,0,0,36*(1.16-v),tones[id]);
   c.restore();
  }
  halo(c,id,0,-size,130,.89);c.restore();
 }
 if(steam){
  for(let j=0;j<(lite?5:23);j++){
   const d=(u*1.63+j*.45)%1;
   halo(c,j%2?2:0,sin(j*34)*142*d,112-384*d,119,.35*sin(d*PI));
  }
 }else{
  c.rotate(u*4.53);ring(c,0,0,size*.52,size*.52,pearl,2.6);
  c.beginPath();c.arc(0,-size*.26,size*.26,-PI*.5,PI*.5);c.arc(0,size*.26,size*.26,-PI*.5,PI*.5,true);ink(c,gold,3);
  gem(c,0,-size*.26,38,tones[3]);gem(c,0,size*.26,38,tones[2]);
 }
 c.restore();
}
function title(c,d,u){
 c.save();c.textAlign="center";
 c.fillStyle="#08091de8";c.fillRect(0,0,1440,54);c.fillRect(0,694,1440,116);
 c.fillStyle=gold;c.fillRect(0,49,1440,1.25);c.fillRect(0,698,1440,1.25);
 c.fillStyle="#201937";c.beginPath();
 c.moveTo(329,701);c.lineTo(464,639);c.lineTo(976,639);c.lineTo(1111,701);c.lineTo(976,763);c.lineTo(464,763);
 c.closePath();c.fill();ink(c,gold,1.8);
 c.font="bold 54px STKaiti,KaiTi,'Noto Serif CJK SC',serif";c.fillStyle=pearl;c.fillText(d.name,720,705);
 c.font="bold 21px system-ui";c.fillStyle=gold;c.fillText(d.kin+"    ·    "+d.buff,720,739);
 for(let i=0;i<2;i++){
  const s=i===0?-1:1,x=720+s*(522+23*ease(u,0,.31));
  c.fillStyle=tones[i===0?d.a:d.b];c.fillRect(x,713,-s*145,2);
  gem(c,x,714,13);gem(c,x+30*s,714,6);
 }
 for(let i=0;i<d.hits.length;i++){
  const x=720+(i-(d.hits.length-1)/2)*32;
  gem(c,x,782,u>=d.hits[i]?10:6,u>=d.hits[i]?gold:"#74647e");
 }
 c.fillStyle=gold;c.font="bold 19px STKaiti,KaiTi,serif";c.fillText("星 轨 合 鸣    ·    "+d.mark,720,34);
 c.restore();
}
function pairArt(c,q,u,lite){
 const {duet:d,combo:id,api}=q;
 const t=u*2.18,coming=ease(u,0,.26),punch=ease(u,.28,.51),exit=ease(u,.69,1);
 const wind=sin(u*PI),m=lite?.28:1;
 const cross=id===1||id===5;
 const lance=id===0||id===3;
 const ridge=id===2||id===4;
 const left=286+(u*.29+coming*.34+punch*.34-exit)*162*m;
 const right=1190-(u*.21+coming*.13+punch*.44-exit)*134*m;
 const lY=568-(d.a===0?31:12)*wind*m+(cross?33:0)*sin(t*3)*m;
 const rY=560-(d.b===2?27:d.b===1?39:0)*wind*m-(cross?31:0)*sin(t*3)*m;
 const large=coming*(1-exit*.81);
 moon(c,d.a,left,350,258,t,large,lite);
 moon(c,d.b,right,350,258,-t,large,lite);
 if(id===2){
  c.save();c.translate(-83+286*punch,656);c.scale(1.17,.87);wave(c);
  c.translate(1460-610*punch,-150);c.scale(-1,1);wave(c);c.restore();
 }
 if(id===3&&!lite){
  for(let i=0;i<2;i++){
   c.save();c.translate(left,lY-135);c.scale(i?1:-1,1);
   for(let j=0;j<7;j++){c.rotate(.185);fireFeather(c,235-j*8);}
   c.restore();
  }
 }
 const lH=(319+131*coming+wind*35)*crest(d.a);
 const rH=(329+119*coming+wind*37)*crest(d.b);
 if(cross){
  streak(c,d.a,left-240,lY+37,830,rY-214,t);
  streak(c,d.b,right+246,rY+55,657,lY-208,t,-1);
 }
 if(lance){
  const y=360-190*sin(6*u);
  if(id===0){bolt(c,0,left-253,43,729,y,t);bolt(c,1,right+122,78,706,385,t+11);}
  else{streak(c,2,20,502,1000,y,t);streak(c,2,80,531,1000,y,t+.4);}
  if(!lite){
   const a=id===0?right:left,v=id===0?rY:lY,s=id===0?-1:1;
   for(let i=0;i<3;i++){
    c.save();c.globalAlpha*=.18-i*.047;
    api.pet(c,1,a-s*86*(i+1),v+18*i,id===0?rH:lH,s,"attack",u,regalia);c.restore();
   }
  }
 }
 api.pet(c,d.a,left,lY,lH,1,"attack",u,regalia);
 api.pet(c,d.b,right,rY,rH,-1,"attack",u,regalia);
 if(cross){
  c.save();c.globalAlpha*=.83*large;spiral(c,d,u,id===1,lite);c.restore();
 }
 if(ridge){
  const rock=id===4;
  for(let j=-5;j<=5;j++){
   const height=sin(PI*sat((u-.24-.037*abs(j))/.6))*(374-41*abs(j))*(j%2?.65:1);
   spike(c,720+j*63,593-abs(j)*2,height,j*.118,rock);
   if(j%2)halo(c,rock?2:1,720+j*63,553,89,large);
  }
  ring(c,720,551,555*punch,91*punch,gold,3.4);
  if(rock&&u>.42)slash(c,1,720,468,-.53,384*large,lite);
 }
 if(lance&&u>.14){
  c.save();c.globalAlpha*=large;
  const dir=id===0?-1:1;
  const extent=ease(u,.14,.43);
  slash(c,1,720+dir*(extent-.48)*214,409,-dir*.37,631*extent,lite);
  if(u>.48)slash(c,id===0?0:2,711,457,.57*dir,560*ease(u,.48,.7),lite);
  c.restore();
 }
 if(d.a===2||d.b===2)feathers(c,720,328,831,u,lite?7:28);
 if(!lite)for(let i=0;i<54;i++){
  const a=i*tau/54+t*.147,r=((u*1.6+i*.32)%1)*892;
  const x=720+cos(a)*r,y=368+sin(a)*r*.47;
  gem(c,x,y,(3+i%8)*wind,i%2?tones[d.a]:tones[d.b]);
 }
 for(const cue of d.hits){
  const v=(u-cue)/.19;
  if(v<0||v>1)continue;
  c.save();c.globalAlpha*=(1-v)*(lite?.39:1);
  halo(c,d.a,720,341,264+v*171,.95);halo(c,d.b,715,403,184+v*146,.87);
  gem(c,720,368,246*(1-v));
  ring(c,720,351,47+428*v,47+313*v,pearl,6-5*v);c.restore();
 }
}
export function paintDuet(c,q){
 const {duet:d,union:z}=q,t=sat(z.age/z.duration);
 if(t<=0||t>=1)return;
 c.save();c.globalAlpha*=ease(t,0,.093)*(1-ease(t,.845,1));
 c.fillStyle=d.night+"db";c.fillRect(0,0,1440,810);
 pairArt(c,q,t,!!q.api.lite);title(c,d,t);
 c.restore();
}
