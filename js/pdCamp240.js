import {cutJoint219,paintJoint219} from "./rideRig219.js";
import {ramp,clamp,oval,gleam,hue} from "./pdActors240.js";
import {spirits} from "./pdIcons240.js";
import {spiritGlow} from "./spiritArt217.js";
import {companions,care,favourite} from "./pdState240.js";

const {max,min,sin,cos,PI}=Math,tau=2*PI;
const gold="#ffe3a3",ivory="#fff7eb",cool="#b3cfe9",dark="#10223ae8",ink="#172b47";
const names=["青 龙","白 虎","朱 雀","玄 武","星 麒 麟"];
const tags=["A","S","D","F","Z","X","C","V"];
const brush='"Songti SC","Noto Serif CJK SC","SimSun",serif';
const sans='"Microsoft YaHei","Noto Sans CJK SC",sans-serif';
const careCels=[
 [21,58,377,339],[437,50,382,356],[851,0,313,411],
 [11,425,387,354],[420,422,394,356],[835,428,402,363],
 [10,798,410,431],[422,791,365,444],[810,808,436,406]
];
const hands=new WeakMap();
export function makeHand(img){
 if(!img?.width||!globalThis.document)return null;
 if(hands.has(img))return hands.get(img);
 const [x,y,w,h]=careCels[5],body=document.createElement("canvas");
 body.width=w;body.height=h;
 body.getContext("2d").drawImage(img,x,y,w,h,0,0,w,h);
 const hand=cutJoint219(body,["hand",300,256,16,16,"M289 261L296 251L303 247L319 246L387 229V290H329L307 270Z"],0,0);
 const pose={body,hand};hands.set(img,pose);return pose;
}
// Rectangles stay in logical 1440 x 810 coordinates regardless of CSS scale.
function card(c,x,y,w,h,r,fill,border,width=1.3){
 c.beginPath();c.roundRect(x,y,w,h,r);
 if(fill){c.fillStyle=fill;c.fill();}
 if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke();}
}
function label(c,s,x,y,px,color=ivory,a="left",bold=true,fancy=false,limit=660){
 c.textAlign=a;c.textBaseline="middle";c.fillStyle=color;
 c.font=(bold?"600 ":"")+px+"px "+(fancy?brush:sans);c.fillText(s,x,y,limit);
}
function ribbon(c,x,y,w,col){
 c.fillStyle=col;c.fillRect(x,y,w,1);
 gleam(c,x,y,5,col);gleam(c,x+w,y,5,col);
}
function ornament(c,x,y,r,col){
 c.save();c.translate(x,y);c.rotate(PI/4);
 card(c,-r,-r,r*2,r*2,r*.26,"#122740",col);c.restore();
 gleam(c,x,y,r,col);
}
function night(c,p){
 const t=p.api.t||p.t,img=p.api.img("camp240");
 if(img)c.drawImage(img,0,0,1440,810);
 else {c.fillStyle=ink;c.fillRect(0,0,1440,810);}
 if(p.api.lite)return;
 c.save();c.globalCompositeOperation="lighter";
 for(let i=0;i<33;i++){
  const x=298+(i*131)%810+18*sin(i+t),y=270+(i*97)%408+19*cos(.62*t+i*.52);
  c.globalAlpha=.7*(.5+.5*sin(t*1.95+i));
  spiritGlow(c,i%2?1:2,x,y,14);
  gleam(c,x,y,2+i%4,i%2?"#ffc956":"#fffacd");
 }
 for(let i=0;i<18;i++){
  const x=427+i*38+7*sin(t+i),y=228+i*7%48;
  c.globalAlpha=.45+.25*sin(t*1.7+i*1.8);
  oval(c,x,y,3+2*cos(i+t),.92,"#fdfcce");
 }
 c.restore();
}
function token(c,x,y,s){
 card(c,x-15,y-14,30,28,6,"#08162888","#c3d2e259",1);
 label(c,s,x,y,16,gold,"center",true);
}
function leaf(c,p,i){
 const y=139+102*i,on=p.i===i,color=hue[i],locked=i===4&&!p.d.chapter;
 const pos=p.d.pair.indexOf(i);
 c.save();
 if(locked)c.globalAlpha=.81;
 card(c,28,y,246,92,17,on?"#243d54f7":dark,on?color:"#6d87a5",on?2.5:1);
 if(on){card(c,33,y+5,236,82,13,null,color+"5c",1);ornament(c,273,y+46,8,color);}
 oval(c,91,y+46,36,36,on?"#5e759199":"#4e698a55");
 if(!locked){
  const opt=p.view;opt.elapsed=p.t;opt.tier=i===4?p.d.hatched:1;opt.shadow=false;opt.gesture="";
  p.api.pet(c,i,91,y+76,60,1,"idle",0,opt);
 }else gleam(c,91,y+46,21,gold);
 label(c,names[i],142,y+32,22,on?color:ivory,"left",true,true);
 label(c,locked?"第一章开启":i===4?"一路同行":pos===0?"领队":pos===1?"支援":"休息",142,y+63,15,on?gold:cool);
 label(c,i+1,47,y+46,15,on?color:cool,"center");
 c.restore();
}
function meter(c,x,y,title,n,color){
 label(c,title,x,y,16,cool);
 card(c,x+54,y-5,130,10,5,"#091326");
 if(n>0)card(c,x+54,y-5,max(5,n*1.3),10,5,color);
 label(c,n,x+224,y,17,color,"right");
}
function details(c,p,info){
 const a=p.pack.animals[p.i],color=hue[p.i],x=1143;
 card(c,1111,138,296,500,22,dark,"#d9bd8ec7");
 card(c,1117,144,284,488,18,null,"#e4cd8a42",1);
 label(c,info.name,1259,189,25,ivory,"center",true,true,259);
 label(c,info.stage,1259,224,17,color,"center");
 ribbon(c,1142,254,234,"#e8d1a779");
 label(c,"性格",x,294,17,cool);
 label(c,info.trait,1205,294,19,ivory);
 token(c,1357,293,"T");label(c,"切换",1311,294,15,gold,"center");
 label(c,"偏爱",x,329,17,cool);label(c,info.fave,1205,329,18,ivory);
 meter(c,x,373,"信赖",a.bond,"#ffbaa9");meter(c,x,410,"心情",a.mood,"#84ebc7");
 const n=a.memories.toString(2).split("1").length-1;
 card(c,1137,450,244,40,11,"#254167bf","#85c5e567",1);
 label(c,"回忆　"+n+" / 10",1153,471,17,ivory);token(c,1357,470,"B");
 if(p.i<4){
  label(c,"双灵同行",1259,528,18,gold,"center",true,true);
  for(let i=0;i<2;i++){
   const on=p.d.pair[i]===p.i,xx=1137+126*i;
   card(c,xx,554,117,51,11,on?color:"#203852",on?color:"#698ba9");
   label(c,i?"W  支援":"Q  领队",xx+58,580,18,on?ink:ivory,"center");
  }
 }else{
  label(c,p.d.hatched===3?"星域觉醒":"成长条件",1259,528,18,gold,"center",true,true);
  label(c,info.hint,1259,572,19,ivory,"center");
 }
}
function actions(c,p){
 const like=favourite[p.pack.animals[p.i].temper];
 card(c,108,676,1224,111,27,dark,"#ebcd9ec9");
 for(let i=0;i<8;i++){
  const x=120+i*150,on=p.active===i;
  if(i){c.fillStyle="#ffd79133";c.fillRect(x,700,1,65);}
  const tone=on?ink:i===like?gold:ivory;
  if(on)card(c,x+6,687,138,89,15,hue[p.i]);
  if(i===like&&!on)card(c,x+6,687,138,89,15,"#d6ab4b19","#ffdb8877");
  spirits(c,i,x+75,714,tone);
  label(c,care[i],x+82,754,18,tone,"center");
  label(c,tags[i],x+26,704,15,on?ink:cool,"center");
  if(i===like)gleam(c,x+124,704,9,tone);
 }
}
// Hand silhouettes reappear in front of the cub when Lumi carries it. The
// upper torso and pet are separate, so the paws stay planted while she leans.
function lumi(c,p,frame,x,y,s,angle,arm=0){
 const img=p.api.img("care221");if(!img)return;
 const r=careCels[frame],w=r[2],h=r[3];
 c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);c.translate(-w/2,-h);
 if(frame===5&&p.reach){
  if(!arm)c.drawImage(p.reach.body,0,0);
  paintJoint219(c,p.reach.hand,p.flex);c.restore();return;
 }
 if(arm){
  c.beginPath();
  if(frame===2){
   c.moveTo(156,169);c.lineTo(244,153);c.lineTo(301,158);c.lineTo(290,183);c.lineTo(243,177);
   c.lineTo(186,213);c.lineTo(162,207);
  }else if(frame===4){
   c.moveTo(213,171);c.lineTo(281,115);c.lineTo(307,54);c.lineTo(390,57);c.lineTo(365,156);c.lineTo(262,252);c.lineTo(219,245);
  }else{
   c.moveTo(w-90,h*.43);c.lineTo(w,h*.35);c.lineTo(w,h*.74);c.lineTo(w-92,h*.68);
  }
  c.closePath();c.clip();
 }
 c.drawImage(img,r[0],r[1],w,h,0,0,w,h);c.restore();
}
function bubbles(c,t,strength,x,y){
 c.save();c.globalAlpha*=strength;
 for(let i=0;i<14;i++){
  const u=(t*.66+i*.73)%1,r=6+(i*19%13);
  const xx=x+sin(i*9+u*3)*92,yy=y-u*193;
  c.save();c.globalAlpha*=sin(PI*u);
  oval(c,xx,yy,r,r,"#7dceff53");c.strokeStyle="#c6ebff";c.lineWidth=1.6;c.stroke();
  oval(c,xx-r*.36,yy-r*.52,r*.28,r*.13,"#fff8e9",-.68);c.restore();
 }
 c.restore();
}
function heart(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 c.beginPath();c.moveTo(0,11);c.bezierCurveTo(-24,-6,-7,-19,0,-8);
 c.bezierCurveTo(7,-19,24,-6,0,11);c.fillStyle="#ff8aa7";c.fill();
 c.lineWidth=1.55;c.strokeStyle="#fff4d9";c.stroke();c.restore();
}
function recital(c,p){
 const a=p.active,t=p.age/(p.api.lite?1.65:2.94),clock=p.t;
 const rest=a===5,lift=a===3,feed=a===4,brush=a>=6;
 const decr=ramp(t,.78,.98),reach=a<0?0:ramp(t,.02,.23)*(1-decr);
 const carry=lift?ramp(t,.18,.39)*(1-ramp(t,.69,.89)):0;
 const rub=(a===1?sin(t*tau*5):a===2?sin(t*tau*6):cos(t*tau*2))*reach;
 const i=p.i,s=p.d.hatched;
 p.flex=reach*(a===0?-1.08+.09*rub:a===1?-.73+.12*rub:-.45+.08*rub);
 const scale=(i===4&&s>=2?1-.46*carry:i===4&&!s?.74:1-.33*carry)*(rest?1-.19*reach:1);
 const petHeight=i===4&&s>=2?243:i===4&&s===1?191:205;
 const size=(petHeight-(i===4&&s>=2&&a===0?24*reach:0))*scale;
 const transition=ramp(p.switching,0,.34);
 c.save();c.globalAlpha*=1-transition;c.translate(0,transition*17);
 const x=576-(feed?26:lift?4:0)+reach*22;
 const y=556+sin(clock*2.65)*1.7;
 const px=880+18*sin(clock*1.2)*(1-reach)-reach*(lift?136:brush?134:feed?64:rest?3:75)-carry*3;
 const py=555+9*(1-reach)+rub*3-134*carry+reach*(a===0?18:a===1?9:a===2?-7:0);
 const frame=reach<.17?8:lift?carry>.45?2:1:feed?3:brush?4:5;
 const angle=.009*sin(clock*3.16)+.018*reach+.026*rub+(brush?.04*rub:0)-.017*carry;
 const scaleL=frame===2?.92:.97;
 oval(c,612,554,194,23,"#1e1b3c58");
 const opt=p.view;
 opt.elapsed=p.age;opt.gesture=rest?"nap":reach>.2?(feed?"lick":"stroke"):"";
 opt.tier=lift&&i!==4?0:i===4?s:undefined;opt.shadow=carry<.16;
 if(rest){
  p.api.hero(c,672,562,318,1,"sleep");
 }else lumi(c,p,frame,x,y,scaleL,angle);
 if(a===6&&t>.1&&t<.87)oval(c,px,py,131,21,"#84d3f6a3");
 p.api.pet(c,i,px,py,size,-1,"idle",0,opt);
 if(!rest&&reach>.3)lumi(c,p,frame,x,y,scaleL,angle,1);
 if(!p.api.lite){
  if(a===6)bubbles(c,clock,reach,px,py-38);
  if(a===7){
   for(let j=0;j<9;j++){
    const f=(clock+j*.29)%1;
    gleam(c,px+sin(j)*73,py-47-154*f,7*reach*sin(f*PI),"#fff4c0");
   }
  }
  if(t<.93&&t>.26&&a>=0){
   for(let j=0;j<4;j++){
    const f=clamp((t-.26-.095*j)*2.9);
    if(!(f>0&&f<1))continue;
    const xx=px+sin(j+f*4)*38,yy=py-size+30-131*f;
    if(rest)label(c,"z",xx,yy,20+6*f,ivory,"center");
    else heart(c,xx,yy,sin(f*PI));
   }
  }
 }
 if(p.flash>0){
  c.save();c.globalCompositeOperation="lighter";
  const v=1-p.flash/1.76;
  spiritGlow(c,1,px,py-size*.47,190*sin(PI*v));
  if(!p.api.lite)for(let j=0;j<18;j++){
   const a=tau*j/18+2*v;
   gleam(c,px+cos(a)*174*v,py-size*.5+sin(a)*174*v,14*sin(v*PI),"#fffbd5");
  }
  c.restore();
 }
 c.restore();
}
export function paintPack(c,p,info){
 c.save();
 night(c,p);
 card(c,27,27,268,64,19,dark,"#e8cc9fc0");
 ornament(c,63,59,15,gold);label(c,"星湖相伴",95,60,30,gold,"left",true,true);
 card(c,1281,28,131,51,19,dark,"#ffe4addd");label(c,"返回   Esc",1346,54,18,ivory,"center");
 recital(c,p);
 for(let i=0;i<5;i++)leaf(c,p,i);
 details(c,p,info);actions(c,p);
 card(c,320,596,750,54,25,dark,"#f1cf937e");
 label(c,info.text,694,624,19,ivory,"center",false,true,712);
 c.restore();
}
