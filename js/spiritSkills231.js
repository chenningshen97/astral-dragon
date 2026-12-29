// Spirit casts share the four union brush colours, but paint in world units.
// Build the soft edges once at portrait resolution, even for the small field FX.
import {bakeBrushes, fireFeather} from "./unionPolish231.js";
import {FOUR} from "./spirits217.js";
const {PI,sin,cos,min,max,hypot,sqrt}=Math, TAU=2*PI;
const ink=[];
let ward,claw;
function stamp(w,h){
 const el=document.createElement("canvas");
 el.width=w;el.height=h;return el;
}
function ramp(c,h,stops){
 const g=c.createLinearGradient(0,0,0,h);
 for(const [t,s] of stops)g.addColorStop(t,s);
 return g;
}
function line(c,col,w){
 c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
function paint(c,d,fill,rim,w){
 const a=new Path2D(d);
 if(fill){c.fillStyle=fill;c.fill(a);}
 if(rim){c.lineWidth=w;c.strokeStyle=rim;c.stroke(a);}
}
function buildWard(){
 const el=stamp(544,536),c=el.getContext("2d");
 const rim=ramp(c,510,[[0,"#ffeca7"],[.26,"#efe1ff"],[.63,"#73dcff"],[.84,"#c6bdff"],[1,"#ffebc1"]]);
 const glass=c.createRadialGradient(272,268,89,272,268,249);
 glass.addColorStop(0,"#797bff00");glass.addColorStop(.67,"#4958ff17");
 glass.addColorStop(.93,"#75aeff72");glass.addColorStop(1,"#eeeaffcf");
 c.beginPath();c.arc(272,268,243,0,TAU);c.fillStyle=glass;c.fill();line(c,"#53389694",8);line(c,rim,3.9);
 for(let i=0;i<2;i++){
  c.save();
  if(i){c.translate(544,0);c.scale(-1,1);}
  paint(c,"M65 152Q122 48 246 38Q146 70 131 130Q148 88 200 63Q102 156 75 236Q82 183 118 125Q96 142 65 152Z","#f9fcff4f");
  paint(c,"M180 59Q54 130 48 279L44 230Q41 288 64 369Q-4 158 180 59Z",rim);
  paint(c,"M20 235Q-2 413 192 485Q103 442 48 356Q33 323 20 235Z","#6042a89d",rim,3);
  paint(c,"M20 282Q8 326 60 376L40 362Q121 479 275 482Q117 530 17 340Q9 319 20 282Z","#8f87e88c",rim,2.2);
  paint(c,"M41 362L58 402L121 444L70 393Z","#9ee9ff81");
  paint(c,"M272 36Q111 66 60 195M28 333L60 345L78 376L61 407M75 376L108 386L131 414L121 451M131 414L173 425L190 454L181 484",null,"#ddedff99",2.1);
  paint(c,"M262 54Q228 55 197 28L169 31Q225 11 245 26Q163 16 135 78L152 71Q146 67 159 55Q210 31 262 54Z","#8d73c2c0",rim,1.9);
  c.restore();
 }
 for(const y of [34,493]){
  c.save();c.translate(272,y);if(y>200)c.scale(.78,.78);
  paint(c,"M0 -31L35 0L0 45L-35 0Z","#463f9b","#f8d692",3);
  paint(c,"M0 -23L26 0L0 34L-26 0Z","#8d64ea","#ffebbf",1.9);
  paint(c,"M0 -22L26 0L-7 4L-26 0Z","#cbdcff");
  paint(c,"M-7 4L0 34L26 0Z","#54c8ff");
  paint(c,"M0 -22L-7 4L-26 0Z","#fffaef");c.restore();
 }
 return el;
}
export function bakeSpiritSkills(){
 if(ward)return;
 bakeBrushes();
 ward=buildWard();
 claw=stamp(396,160);
 const c=claw.getContext("2d");
 const frost=c.createLinearGradient(16,24,371,108);
 for(const [p,col] of [[0,"#6aaaff00"],[.36,"#4787fa93"],[.65,"#8bbcff"],[.94,"#f6ffff"],[1,"#c7e8ff45"]])frost.addColorStop(p,col);
 paint(c,"M0 28Q225 -49 388 154Q219 54 0 28Z",frost);
 paint(c,"M52 15Q240 -19 388 154Q216 3 52 15Z","#f0fbff");
 paint(c,"M6 31Q200 7 388 154Q243 24 6 31Z","#c8f4ff");
 paint(c,"M108 49Q205 59 363 135Q247 57 108 49Z",frost);
 paint(c,"M85 5Q229 -6 372 135M121 54Q242 79 307 121",null,frost,3);
 for(const f of FOUR){
  const el=stamp(160,160),ctx=el.getContext("2d");
  const g=ctx.createRadialGradient(80,80,0,80,80,80);
  g.addColorStop(0,f.color+"00");g.addColorStop(.65,f.color+"08");
  g.addColorStop(.92,f.color+"42");g.addColorStop(1,f.color+"00");
  ctx.fillStyle=g;ctx.fillRect(0,0,160,160);ink.push(el);
 }
}

function step(t,a,b){
 const f=max(0,min(1,(t-a)/(b-a)));
 return f*f*(3-2*f);
}
function star(c,x,y,r){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.68,y);
 c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.68,y);
 c.quadraticCurveTo(x,y,x,y-r);c.fill();
}
function guard(c,o,p,lite,light){
 const age=o.cast?.age??1;
 const form=step(age,.255,.52),rise=1-.17*(1-form);
 c.save();c.translate(p.x,p.y-58);c.scale(o.preview?1.1+.04*form:rise,o.preview?1.05+.025*form:rise);
 c.globalAlpha*=min(1,o.brace*2)*(.55+.45*form);
 if(ward)c.drawImage(ward,-80,-78,160,156);
 if(!lite){
  c.fillStyle="#fffae6";
  for(let i=0;i<6;i++){
   const b=o.t*.82+i*PI/3,x=72*cos(b),y=71*sin(b);
   light(c,3,x,y,13);star(c,x,y,2+4*sin(b*2)**2);
  }
 }
 c.restore();
}
// Bow the main arc first. A brief second filament flickers around it, while
// both endpoints track moving targets without a stuttering random offset.
function lash(c,x,y,tx,ty,t,lite,light){
 const dx=tx-x,dy=ty-y,d=max(hypot(dx,dy),1),u=step(t,-.07,0);
 if(u<=0||t>=.45)return;
 c.save();c.globalAlpha*=1-step(t,.10,.45);
 const bend=min(48,d*.2)*(1-step(t,-.012,.16)),amp=min(d*.049,lite?2:8);
 let ex=x,ey=y;
 for(let k=0;k<(lite?1:2);k++){
  c.beginPath();c.moveTo(x,y);
  for(let i=1;i<=18;i++){
   const q=i/18*u;
   const wave=sin(PI*q)*(amp*(sin(q*63+t*38)+cos(q*87-t*22))+bend+(k?18*cos(q*6+t*9):0));
   ex=x+q*dx+wave*dy/d;ey=y+q*dy-wave*dx/d;
   c.lineTo(ex,ey);
  }
  if(!k){line(c,"#075acd73",11);line(c,"#159ad5",5);line(c,"#62fbf1",3.7);}
  line(c,k?"#93fff1":"#feffef",k?1:1.8);
 }
 const pulse=1-step(t,0,.32);
 if(!lite)light(c,0,ex,ey,18+20*pulse);
 c.fillStyle="#fffce2";star(c,ex,ey,4+10*pulse);
 if(!lite&&t>0){
  const q=step(t,0,.28);
  for(let i=0;i<6;i++){
   const a=i*2.4+.42,r=30*sqrt(q);
   star(c,tx+cos(a)*r,ty+sin(a)*r,(1-q)*7);
  }
 }
 c.restore();
}
function rake(c,a,lite,light,preview){
 const t=a.age;
 c.save();c.translate(a.x+a.dir*(preview?29:32),a.y-(preview?19:16));c.scale(a.dir,1);
 if(preview)c.scale(1.12,1.34);
 for(let i=-1;i<=1;i++){
  const v=t-(i+1)*.018,u=step(v,.27,.42),end=step(v,.43,.73);
  if(!u||end>=1)continue;
  c.save();
  c.globalAlpha*=1-end;
  c.translate(-46+end*128,-19+i*14+end*59);
  c.rotate(.14-i*.09);c.scale(u*(1-end*.88),.45+.55*u);
  if(claw)c.drawImage(claw,-9,-8,139,53);
  if(!lite){
   light(c,1,113,34,25);
   c.fillStyle="#fff8d3";star(c,122,41,7);
  }
  c.restore();
 }
 if(!lite&&t>.4){
  const u=step(t,.4,.91);
  c.fillStyle="#dbfaff";c.globalAlpha*=1-u;
  for(let k=0;k<12;k++)star(c,49+u*(28+k*4),22+sin(k*2.4)*u*58-u*13,1+k%5);
 }
 c.restore();
}
function fire(c,age,r,lite,light,preview){
 if(age<=0||age>=.4)return;
 const t=age/.4,u=sqrt(t),h=sin(PI*t);
 c.save();
 c.globalAlpha*=1-t;
 c.beginPath();c.ellipse(0,0,r*u,r*.38*u,0,0,TAU);
 line(c,"#e3482069",9);line(c,"#fff1a7",2.1);
 if(!lite)light(c,2,0,0,r*.49);
 c.restore();
 for(let d=-1;d<=1;d+=2){
  c.save();c.scale(d,1);c.globalAlpha*=sin(PI*u);
  for(let j=0;j<(lite?2:5);j++){
   const k=j/(lite?1:4);
   const x=r*(.18+u*(.68-k*.12)),y=r*(.31*k-.47*u-.26*h*(1-k));
   const offset=preview?27:0;
   c.save();c.translate(x,y+offset);c.rotate(.24+k*.9-u*.50);
   if(!lite&&j%2===0)light(c,2,0,0,r*.17);
   fireFeather(c,r*(.39-.19*k)*(.6+h*.4));c.restore();
  }
  c.restore();
 }
}
function field(c,id,x,y,r,t,lite){
 c.save();c.translate(x,y);
 const size=r*step(t,0,.2);
 if(size&&ink[id])c.drawImage(ink[id],-size,-size*.38,size*2,size*.76);
 c.globalAlpha*=.67;
 c.beginPath();c.ellipse(0,0,size*.95,size*.36,0,0,TAU);line(c,FOUR[id].color,1.6);
 if(!lite){
  c.fillStyle="#fff4c9";
  for(let j=0;j<4;j++){
   const a=PI*.5*j+t*2;
   star(c,size*.95*cos(a),size*.36*sin(a),4);
  }
 }
 c.restore();
}
function noLight(){}
export function spiritEffects(c,o,p,lite,light=noLight,anchor=null){
 if(o.brace>0&&o.shield>0)guard(c,o,p,lite,light);
 const a=o.cast;
 if(!a||a.age<0||a.age>=1.04)return;
 const t=a.age,id=o.id,r=id===2?90+34*a.level:49;
 c.save();c.lineJoin="round";c.lineCap="round";
 c.globalAlpha*=1-step(t,.78,1.04);
 if(t<.5||id===2){
  c.save();if(id!==2)c.globalAlpha*=1-step(t,.34,.5);
  const pos=id===3?p:a;
  field(c,id,pos.x,pos.y,r,t,lite);c.restore();
 }
 if(id===0){
  let x=o.x+o.face*(32+a.level*6),y=o.y-35;
  if(o.preview&&Number.isFinite(o.mouthX)){
   x=500+(o.mouthX-500)/1.74;y=500+(o.mouthY-500)/1.74;
  }else if(anchor){x=anchor.mouthX;y=anchor.mouthY;}
  if(!lite&&t>.08&&t<.67){
    const r=sin(PI*(t-.08)/.59)*9;
    c.save();c.fillStyle="#ecfffe";c.globalAlpha*=.87;
    light(c,0,x,y,r*2.5);star(c,x,y,r);c.restore();
  }
  for(let n=0;n<a.chain.length;n++){
   const m=a.chain[n];
   lash(c,x,y,m.x,m.y-36,t-.4-n*.115,lite,light);x=m.x;y=m.y-36;
  }
 }else if(id===1)rake(c,a,lite,light,o.preview);
 else if(id===2){
  c.translate(a.x,a.y);
  if(!lite){
   c.fillStyle="#ffeb9e";
   for(let i=0;i<10;i++){
    const v=(i*.618+t*1.74)%1,b=i*2.4+.43*t,x=r*cos(b)*.86,y=r*.32*sin(b)-57*v;
    star(c,x,y,4*sin(PI*v));
   }
  }
  fire(c,t-.39,r,lite,light,o.preview);
  if(a.level===2)fire(c,(t-.77)*1.48,r,lite,light,o.preview);
 }
 c.restore();
}
