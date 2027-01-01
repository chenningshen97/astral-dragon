// 星剑 · the same faceted blade is carried in the fan, then in the volley.
// Local origin is its point. Inlay and swept quillons are baked at load.
import {white,gold,TAU,glow,glint,gem,line,stroke,ring,ray,ease,windowed,sat} from "./flowInk241.js";
const {PI,sin,cos,min,max,atan2}=Math;
let steel;
function facet(c,x,y,b,d,e,f,colour){
 c.beginPath();c.moveTo(x,y);c.lineTo(b,d);c.lineTo(e,f);
 c.closePath();c.fillStyle=colour;c.fill();
}
function inlay(c,lite){
 line(c,0,-206,0,-261,"#1b2a65",11);
 line(c,0,-206,0,-261,gold,7);
 line(c,0,-206,0,-261,"#4074d3",4);
 gem(c,0,-260,14,"#42355d",.6);gem(c,0,-260,11,gold,.55);
 gem(c,0,-260,7,"#65caff");
 for(let side=-1;side<=1;side+=2){
  c.save();c.scale(side,1);
  c.beginPath();c.moveTo(0,0);c.lineTo(19,-66);c.lineTo(15,-158);c.lineTo(24,-188);
  c.lineTo(0,-216);c.closePath();c.fillStyle=side===1?"#435ee8ce":"#b6f6ffe6";c.fill();
  stroke(c,"#152d70",3.5);
  facet(c,0,-3,15,-66,0,-185,side>0?"#659cfe":"#ecffff");
  facet(c,0,-185,19,-67,16,-171,side>0?"#25489b":"#79e7ff");
  facet(c,0,-193,14,-145,0,-114,"#1f4ab8");
  facet(c,0,-28,3,-129,0,-172,"#fffcee");
  c.beginPath();c.moveTo(0,-2);c.lineTo(19,-66);c.lineTo(15,-158);c.lineTo(23,-187);
  stroke(c,"#ddffff",2.7);
  if(!lite){
   c.beginPath();c.moveTo(15,-61);c.lineTo(8,-102);c.lineTo(8,-148);c.lineTo(1,-132);
   stroke(c,"#ffefb3",1.6);
   for(let j=0;j<3;j++){
    const dx=65-11*j,dy=-248+19*j;
    c.beginPath();c.moveTo(1,-196+9*j);c.quadraticCurveTo(31,-197+14*j,dx,dy);
    c.quadraticCurveTo(dx-21,dy+58,9,-177+9*j);
    c.closePath();c.fillStyle=j===1?"#4f7dda":"#c6f9ff";c.fill();
    stroke(c,"#283062",3.3);stroke(c,gold,1.8);
    facet(c,7,-192+9*j,dx-3,dy+6,26,-193+11*j,"#fffbea");
   }
  }
  c.beginPath();c.moveTo(0,-214);c.quadraticCurveTo(26,-201,48,-218);
  c.lineTo(29,-186);c.lineTo(14,-189);c.lineTo(0,-151);c.closePath();
  c.fillStyle="#213d82";c.fill();stroke(c,"#443258",4);stroke(c,gold,2.5);
  facet(c,0,-201,42,-211,20,-192,"#c38a38");
  facet(c,0,-203,43,-211,24,-200,"#fff4c7");
  c.restore();
 }
 gem(c,0,-198,30,gold,.55);gem(c,0,-198,24,"#173e98",.51);
 gem(c,0,-198,18,"#51cbff",.46);glint(c,0,-199,14,white);
 glint(c,0,-105,11,gold);
}
export function prepareAstral251(){
 if(steel||!globalThis.document?.createElement)return;
 const image=document.createElement("canvas");image.width=300;image.height=576;
 const c=image.getContext("2d");
 if(!c?.quadraticCurveTo||!c.scale)return;
 c.translate(150,562);c.scale(2,2);c.lineJoin="round";inlay(c,false);steel=image;
}
function sword(c,x,y,angle,len,width,lite){
 if(len<1)return;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(width*len/274,len/274);
 if(steel)c.drawImage(steel,-75,-281,150,288);
 else inlay(c,lite);
 c.restore();
}
// Launch rails are paired inside-out, so a partially filled rack keeps its shape.
const spread=i=>(i%2?1:-1)*(.134+.239*(i>>1));
export function rack251(c,n,t,lite){
 const alpha=c.globalAlpha,full=n>=12;
 if(n>=4){
  const end=absFan(n);
  c.save();c.translate(0,-64);
  c.globalAlpha=alpha*(full?.78:.47);
  c.beginPath();c.arc(0,0,99,-PI/2-end,-PI/2+end);
  stroke(c,"#183979",3.4);stroke(c,"#affaff",1.2);
  if(!lite){
   c.beginPath();c.arc(0,0,106,-PI/2-end*.92,-PI/2+end*.92);stroke(c,gold,1);
   const a=sin(t*1.35)*end;
   glint(c,sin(a)*99,-cos(a)*99,6.4,gold);
  }
  c.restore();
 }
 for(let i=0;i<n;i++){
  const a=spread(i),depth=cos(t*2.1-i*.76),r=132+depth*4+6*cos(i*.5);
  const tx=sin(a)*r,ty=-64-cos(a)*r,len=53+9*cos(a)+3*depth;
  c.globalAlpha=alpha*(.85+.1*depth);
  if(!lite)glow(c,0,tx,ty,25,.43);
  sword(c,tx,ty,PI+a,len,1.5,lite);
  glint(c,tx,ty,(full?6:4)+1.7*depth,i%3?white:gold);
 }
 c.globalAlpha=alpha;
}
function absFan(n){return .22+.239*((n-1)>>1);}

export function flight251(c,e,u,sx,sy,lite){
 const a=spread(e.n),d=a<0?-1:1;
 const x=sx+134*sin(a),y=sy-64-134*cos(a);
 const cx=.49*x+d*(64+8*e.n),cy=min(y,-146)-86-5*e.n;
 // 255 ms of flight for a 310 ms effect. The brief flare is post-contact.
 const v=ease(u,0,.255/.31),b=max(0,v-.43);
 const px=(1-v)*((1-v)*x+2*v*cx),py=(1-v)*((1-v)*y+2*v*cy)-38*v*v;
 const dx=(cx-x)*(1-v)-cx*v,dy=(cy-y)*(1-v)-(38+cy)*v;
 const dir=atan2(dy,dx);
 const len=(64+25*sin(PI*v))*(1-ease(u,.79,.93));
 if(len>1){
  const ax=(1-b)*((1-b)*x+2*b*cx),ay=(1-b)*((1-b)*y+2*b*cy)-38*b*b;
  const kx=px-(v-b)*dx,ky=py-(v-b)*dy;
  c.save();c.globalAlpha*=.84;
  for(let j=0;j<(lite?1:3);j++){
   const width=j===0?11:j===1?5:1.7;
   c.beginPath();c.moveTo(ax,ay);
   c.quadraticCurveTo(kx-d*width,ky,px,py);
   c.quadraticCurveTo(kx+d*width,ky+width,ax,ay);
   c.fillStyle=j===0?"#4245d878":j===1?"#66eaff":"#ffffec";c.fill();
  }
  if(!lite)glow(c,0,px,py,47,.55);
  c.restore();
  const spin=atan2(sin(dir-PI*.5-PI-a),cos(dir-PI*.5-PI-a));
  sword(c,px,py,PI+a+spin*ease(u,0,.24),len,1.44,lite);
 }
 const hit=windowed(u,.76,.825,.87,1);
 if(hit>0){
  glow(c,4,0,-38,64,hit*.75);glint(c,0,-38,22*hit,gold);
  if(!lite)ray(c,0,cos(dir)*34,-38+sin(dir)*34,dir,113,13*hit);
 }
}

// One large blade at the close of L. The returning squadron detonates in
// a low horizontal crown, keeping the centre of the field clear.
export function judgment251(c,x,y,length,v,lite){
 const l=length*1.33;
 c.save();
 if(!lite){
  const a=c.globalAlpha;
  c.globalAlpha=a*.55;
  for(let d=-1;d<=1;d+=2){
   const xx=x+d*l*.12;
   ray(c,0,xx,y-51,PI/2,l*.9,24);
   line(c,xx,y-128,xx,y-79,gold,1.2);
  }
  c.globalAlpha=a;
 }
 sword(c,x,y,0,l,1.03,lite);
 glint(c,x,y-l*.72,(lite?14:29)*(1-ease(v,0,.21)),white,.97);
 c.restore();
}
export function starGate251(c,e,u,sx,sy,lite,front){
 const n=max(4,min(12,e.n)),landing=.295+.047*(n-1),t=u*e.max;
 const power=.74+n*.022,age=t-landing;
 if(!front&&age<.16){
  // Keep the unlaunched portion of the fan visible between the first L hit
  // (when the logical stock is spent) and the last staggered departure.
  for(let i=0;i<n;i++){
   const left=.04+.047*i-t;
   if(left<=0)continue;
   const a=spread(i),x=sx+134*sin(a),y=sy-64-134*cos(a);
   c.save();c.globalAlpha*=.94*ease(left,0,.024);
   sword(c,x,y,PI+a,55+7*cos(a),1.5,lite);
   if(!lite)glint(c,x,y,6+6*(1-ease(left,0,.09)),i%3?white:gold);
   c.restore();
  }
  const r=83*power*ease(t,0,.1)*(1-.3*ease(age,-.04,.16));
  if(r<1)return;
  c.save();c.translate(sx,sy-75);
  c.globalAlpha*=.86*(1-ease(age,-.1,.16));
  glow(c,0,0,0,2*r,.55);
  ring(c,0,0,r,r,"#1961b6",5);
  ring(c,0,0,r,r,"#abfaff",2);
  if(!lite)ring(c,0,0,r*.84,r*.84,gold,1);
  for(let i=0;i<12;i++){
   const a=TAU*i/12+t*.74,b=a+TAU/3;
   if(!lite)line(c,r*cos(a),r*sin(a),r*cos(b),r*sin(b),"#94f6ff94",1);
   const hot=i<n&&t<.16+i*.047;
   gem(c,r*cos(a),r*sin(a),hot?7:3,hot?gold:white);
   if(hot&&!lite)glint(c,r*cos(a),r*sin(a),9,white);
  }
  c.restore();
 }
 if(age<-.035||age>.51)return;
 const v=ease(age,-.035,.38),flash=windowed(age,-.035,.003,.03,.21),radius=(31+147*v)*power;
 c.save();c.globalAlpha*=1-ease(age,.09,.51);
 if(!front){
  glow(c,0,0,-8,radius*1.44,.84,.46);
  ring(c,0,0,radius,radius*.33,"#2784cb",8*(1-v)+.1);
  ring(c,0,0,radius,radius*.33,white,3*(1-v)+.5);
  if(!lite)ring(c,0,0,radius*.81,radius*.25,gold,1.2);
 }else if(flash>0){
  glow(c,0,0,-36,135,flash*.95);
  glint(c,0,-36,flash*68,white,1.56);
 }
 const count=18;
 for(let i=0;i<count;i++){
  // Four matching crystals on each side, with their original height seeds.
  if(lite&&(i%9)%2===0)continue;
  const a=i*TAU/count+.12,dy=sin(a),dx=cos(a);
  if((dy>0)!==front)continue;
  const j=.59+.36*cos(i*7.1+e.seed)**2,d=radius*j;
  const h=(front?60:149)*j*windowed(age,-.03,.09,.14,.49);
  if(h<2)continue;
  c.save();c.translate(dx*d,dy*d*.33);c.rotate(dx*(.35+.65*v));
  const w=(.17+.06*sin(i))*h;
  facet(c,0,-h,-w,-h*.29,0,4,"#3078c6");
  facet(c,0,-h,w,-h*.29,0,4,"#81f4ff");
  facet(c,0,-h,.34*w,-h*.47,-w,-h*.29,"#d6ffff");
  line(c,0,-h,w,-h*.29,white,1.5);
  if(!lite)glint(c,0,-h-24*v,8*j,i%3?white:gold);
  c.restore();
 }
 c.restore();
}
