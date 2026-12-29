// Geometry is in the same 1536×864 world as collision. Sprites, masks,
// additive bloom, rig joints and shadow stamps are shared with the nursery.
import {animal} from "./edenArt221.js";
import {drawEmbrace} from "./denArt222.js";
import {drawRide219} from "./ride219.js";
import {backs230,kind230} from "./wildState230.js";

const {sin,cos,PI,min,max,abs,hypot}=Math,TAU=2*PI;
const chamber=["denRoom222","grotto219","hollow220","icewell222"];
const cuts=[0,9,10,12],tones=["#ffdc84","#79ffe0","#97cbff","#ff956a","#d7b8ff"];
const shadow=(w,x,y,r)=>w.c.drawImage(w.kit.shadow,x-r*.5,y-r*.16,r,r*.32);
const glow=(w,x,y,r,n=0)=>w.c.drawImage(w.kit.twinkle[n%5],x-r,y-r,r*2,r*2);
const dash=[3,9],sun=[22,8,3,8],solid=[];
const ring=(c,x,y,r,h,color,width=2,segments=solid,turn=0,end=TAU)=>{
 c.beginPath();c.ellipse(x,y,max(.001,r),max(.001,h),0,0,end);
 c.lineWidth=width;c.setLineDash(segments);c.lineDashOffset=turn;c.strokeStyle=color;c.stroke();c.setLineDash(solid);
};
function star(c,x,y,n){
 c.beginPath();c.moveTo(x,y-n);c.lineTo(x+.18*n,y-.16*n);c.lineTo(x+.72*n,y);c.lineTo(x+.18*n,y+.16*n);
 c.lineTo(x,y+n);c.lineTo(x-.18*n,y+.16*n);c.lineTo(x-.72*n,y);c.lineTo(x-.18*n,y-.16*n);c.fill();
}
function prop(c,img,x,y,h,roll=0,face=1){
 const k=h/img.height;
 c.save();c.translate(x,y);c.rotate(roll);c.scale(k*face,k);c.drawImage(img,-img.width*.5,-img.height);c.restore();
}
function name(c,x,y,title,lit){
 c.save();c.font="600 17px system-ui";c.textAlign="center";c.textBaseline="middle";
 const r=c.measureText(title).width*.5+17;
 x=min(1516-r,max(20+r,x));
 c.fillStyle=lit?"#fff0c3":"#111933da";c.strokeStyle=lit?"#fee5a7":"#ffda886e";c.lineWidth=1;
 c.beginPath();c.roundRect(x-r,y-17,r*2,34,17);c.fill();c.stroke();
 c.fillStyle=lit?"#452119":"#ffe9b5";c.fillText(title,x,y+1);
 c.beginPath();c.moveTo(x-6,y+17);c.lineTo(x+6,y+17);c.lineTo(x,y+23);c.fillStyle="#ffe5a6";c.fill();
 c.restore();
}
export function burst(w,x,y,n,count,step=false){
 for(let j=0;j<(w.lite?count*.42:count);j++){
  const q=w.pool[w.next++%w.pool.length],a=Math.random()*TAU,r=(step?48:130)*(.41+Math.random());
  q.x=x;q.y=y;q.vx=cos(a)*r;q.vy=sin(a)*r*.8-(step?34:57);q.n=n%5;q.step=step;
  q.age=q.life=(step?.25:.5)+Math.random()*.36;q.r=(step?3:6)+Math.random()*(step?2:9);
 }
}
function motes(w){
 const c=w.c,t=w.t,i=w.a.site;
 c.save();c.globalCompositeOperation="lighter";
 for(let j=0;j<(w.lite?24:83);j++){
  const k=(t*(.045+.012*(j%5))+j*.377)%1;
  const x=(j*237+33*sin(5*k+j)+1580+(i===2?412*k:0))%1536,y=(i===3?k:1-k)*842;
  const z=(.45+.55*abs(sin(j*84)))*sin(PI*k);
  c.globalAlpha=z*.85;
  if(i===1){
   const r=1.4+j%9;
   ring(c,x,y,r,r*1.1,"#bfeefe8c",.9);
   c.fillStyle="#fffbda";star(c,x-.43*r,y-.68*r,2.2);
  }else{
   glow(w,x,y,3+15*z,i===0?0:i===2?4:2);
   if(i===0&&j%4===0){c.fillStyle="#fef2bb";star(c,x,y,3.5+.9*sin(j+t*4));}
  }
 }
 for(const o of w.pool)if(o.age>0){
  const k=o.age/o.life,r=o.r*sin(PI*k);
  c.globalAlpha=k;glow(w,o.x,o.y,r*2.9,o.n);
  if(o.step&&i===1)ring(c,o.x,o.y,34*(1-k),9*(1-k),"#defdffba",1.6);
  else{c.fillStyle=tones[o.n];star(c,o.x,o.y,r);}
 }
 c.restore();
}
function bridge(w,a,b,n){
 const c=w.c,t=w.t;
 c.save();
 if(n===1){
  const x=(a.x+b.x)*.5,y=(a.y+b.y)*.5;
  c.translate(x,y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));c.globalAlpha=.8;
  prop(c,w.kit.decor[6],0,28,95);
 }else for(let j=1;j<8;j++){
  const k=j/8,x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k;
  c.globalAlpha=.68+.19*sin(t*4+j);
  if(n===3){
   c.beginPath();for(let m=0;m<6;m++)c.lineTo(x+cos(m*PI/3)*44,y+sin(m*PI/3)*25);
   c.closePath();c.fillStyle="#5ea9f873";c.strokeStyle="#edffff";c.lineWidth=1.7;c.fill();c.stroke();
   c.fillStyle="#fff";star(c,x,y,7);
  }else glow(w,x,y,11,n?2:0);
 }
 c.restore();
}
function shrine(w,o){
 const {c,t,a,kit}=w,i=a.site,j=o.id,x=o.x,y=o.y,done=j<a.marks[i],on=a.marks[i]===j;
 if(done&&j>0)bridge(w,w.nodes[j+2],o,i);
 c.save();
 if(done){
  if(i===0){shadow(w,x,y,70);prop(c,kit.decor[11],x,y,93);glow(w,x,y-73,43);}
  else ring(c,x,y,44,12,"#fef7dbce",2,dash,8*t);
  c.restore();return;
 }
 c.globalAlpha=on?1:.46;
 shadow(w,x,y,95);
 const r=on?57:42,ink=tones[i===0?0:i+1];
 ring(c,x,y,r,r*.31,ink,1.6,sun,-t*22);
 ring(c,x,y,r-6,r*.28,"#fff9e1d9",1.25);
 if(i===2){
  const cy=y-61;
  if(on){
   c.fillStyle="#3b4c8425";
   c.beginPath();c.ellipse(x,cy,59,68,0,0,TAU);c.fill();
   glow(w,x,cy-70,44,1);glow(w,x,cy+67,30,2);
  }
  c.save();c.globalCompositeOperation="lighter";
  if(on)for(let q=0;q<16;q++){
   const k=t*2+q*8.4;
   glow(w,x+60*cos(k),cy+70*sin(k),11,4);
  }
  c.restore();
  ring(c,x,cy,60,70,"#49398998",7);
  ring(c,x,cy,60,70,ink,3,sun,t*80);
  ring(c,x,cy,51,62,"#fff9cb",2,dash,-t*32);
  c.fillStyle="#fff9db";star(c,x,cy-70,20);
 }else{
  if(i===1&&on){
   const tide=w.tide();
   ring(c,x,y,r+47*tide,17+12*tide,tide<.63?"#fff8bb":"#0e3e78",tide<.63?2:4);
  }
  glow(w,x,y-43,r*1.46,i);
  const h=done?45:68+sin(t*3.8+j*2.8)*4;
  if(i===0)prop(c,kit.decor[11],x,y,94);
  else prop(c,kit.den.exhibits[cuts[i]],x,y-7,h,.07*sin(t*2.1+j));
 }
 c.restore();
}
// Danger radius and closing timer match pulse230() even in reduced FX.
function warning(c,f,q,lite){
 c.save();c.translate(f.x,f.y);
 c.beginPath();c.arc(0,0,137,0,TAU);c.fillStyle="#b615404d";c.fill();
 ring(c,0,0,135,135,"#a9224dd4",5);
 ring(c,0,0,137,137,"#ff986f",2);
 ring(c,0,0,137*q,137*q,"#fff0b7",2.6);
 if(!lite)ring(c,0,0,125,125,"#fff1acbb",1.6,sun,q*48);
 for(let j=0;j<8;j++){
  c.rotate(PI/4);
  c.fillStyle="#af2540";c.lineWidth=1.6;c.strokeStyle="#ffe7ab";
  c.beginPath();c.moveTo(-8,-135);c.lineTo(0,-140);c.lineTo(8,-135);c.lineTo(0,-119);
  c.closePath();c.fill();c.stroke();
  if(!lite){c.fillStyle="#fff7c9";star(c,0,-133,5);}
 }
 c.restore();
}
// Alternating edges made from two quadratic curves. Distances are measured
// in the caster → target frame so the blades read correctly from both sides.
function blade(c,x,y,d,rise,width,ink){
 c.fillStyle=ink;
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+d*.56,y+rise,x+d,y);
 c.quadraticCurveTo(x+d*.56,y+rise+width,x,y);c.fill();
}
function spiritTrail(w,kind,x,y,v){
 const {c,fx,fy,lite}=w,d=hypot(x-fx,y-fy),p=1-v,alpha=min(1,3*v)*(lite?.65:.94);
 const tint=kind===4?2:kind===3?1:(kind??-1)+1;
 const ink=tones[tint];
 c.save();c.translate(fx,fy);c.rotate(Math.atan2(y-fy,x-fx));c.globalAlpha=alpha;
 if(kind===0){
  // Broken turquoise lightning with a hairline white centre.
  c.lineJoin="bevel";c.beginPath();c.moveTo(0,0);
  for(let j=1;j<13;j++)c.lineTo(d*j/13,((j%2)*2-1)*sin(j*7.12)*17*sin(j*PI/13)*(lite?1:.72+.5*sin(PI*p)));
  c.lineTo(d,0);
  c.strokeStyle="#007691af";c.lineWidth=10;c.stroke();
  c.strokeStyle=ink;c.lineWidth=5;c.stroke();
  c.strokeStyle="#fafff1";c.lineWidth=2;c.stroke();
 }else{
  const bend=min(d*.36,kind===2?161:kind===3?109:58)*(lite?1:.84+.41*p);
  blade(c,0,0,d,-bend,16,ink);
  blade(c,0,0,d,-bend+5,4,"#fffdee");
  if(!lite){
   blade(c,0,0,d,kind===1?-bend*.67:bend*.69,8,ink);
   if(kind===2){
    blade(c,0,0,d,-bend*.66,12,"#ffdd76");
    for(let j=0;j<6;j++){
     const a=(1+j+p*2)/9,h=2*a*(1-a)*bend;
     const width=(23+j*3)*(1-.24*p);
     c.save();c.translate(a*d,-h);
     c.rotate(-.61-(j%2)*.33+p*.27);
     blade(c,0,0,width,-16,26,"#ff8e48");
     blade(c,0,0,width,-12,13,"#fff8b8");
     c.restore();
    }
   }
   if(kind===4){
    c.fillStyle="#f3ffff";
    for(let j=1;j<8;j++){const a=j/8;star(c,a*d,-2*a*(1-a)*bend,6+j%3*3);}
   }
  }
 }
 c.translate(d,0);c.rotate(.33);
 if(kind===1){
  for(let j=-1;j<2;j++){
   blade(c,-78-3*j,j*24,166,-45,24,"#5377ba");
   blade(c,-78-3*j,j*24,166,-44,16,"#cffcff");
   blade(c,-78-3*j,j*24,166,-43,7,"#fffef6");
  }
 }else if(kind===3){
  ring(c,0,0,42+69*p,69+61*p,"#b7fff6",2.7,sun,p*66);
 }else{
  c.fillStyle="#fff8cd";star(c,0,0,26*v);
 }
 if(!lite){
  c.globalCompositeOperation="lighter";c.globalAlpha=.46*alpha;
  glow(w,0,0,75*v,tint);
  c.fillStyle=ink;c.globalAlpha=alpha*.82;
  for(let j=0;j<11;j++){
   const k=TAU*j/11,dx=cos(k),dy=sin(k),r=32+(62+j%4*11)*p;
   star(c,r*dx,r*dy,4+7*v*(j%3));
  }
 }
 c.restore();
}
export function guardian(w){
 const {c,t,kit,fight:f}=w,kind=kind230(w.pet),x=986,y=535-(f.air>0?33*sin(PI*f.air/1.43):0),i=w.a.site;
 const q=max(0,min(1,f.clock/.82));
 if(q<1&&f.enemy)warning(c,f,q,w.lite);
 shadow(w,x,545,198);
 c.save();
 const v=max(0,min(1,f.hit/.31));
 c.globalAlpha=w.lite?.26:.57;glow(w,x,y-90,145,i+1);c.globalAlpha=1;
 const recoil=(w.fx>x?-1:1)*v*18;
 prop(c,kit.pets[i][3],x+recoil,y+7*sin(t*3),166+3*sin(t*4),-.04*sin(t*2)+recoil*.004,-1);
 if(f.freeze>0){
  c.globalAlpha=.64;
  prop(c,kit.den.exhibits[12],x,y,197);c.globalAlpha=1;
 }
 if(f.guard>0){
  c.globalAlpha=.34;glow(w,w.p.x,w.p.y-71,118,2);c.globalAlpha=1;
  ring(c,w.p.x,w.p.y-71,91,101,"#cdfdffea",3,sun,t*43);
  if(!w.lite)ring(c,w.p.x,w.p.y-71,98,109,"#87ffffaa",1.5,dash,-t*36);
 }
 if(v>0)spiritTrail(w,kind,x+recoil,y-75,v);
 c.restore();
 name(c,x,y-207,"灵影　"+f.enemy+" / "+f.max,false);
}
function setting(w){
 const {a,c,assets,kit,t,room}=w,i=a.site;
 c.drawImage(assets[room?chamber[i]:backs230[i]],0,0,1536,864);
 c.save();
 c.globalAlpha=i===0?.14:i===2?.33:.28;
 c.drawImage(kit.masks[w.watch.phase],0,0,1536,864);
 if(room){
  c.globalAlpha=1;
  if(i===0){
   prop(c,kit.den.things[6],203,510,254);prop(c,kit.den.things[3],1302,475,241);
   prop(c,kit.den.things[1],445,457,149);
   prop(c,kit.den.things[10],666,481,106);
  }else if(!w.fight){
   // Conch, sun feather and frost crystal echo the side story in each chamber.
   const h=w.lite?0:sin(t*2)*5;
   shadow(w,636,452,136);
   ring(c,636,450,78,16,tones[i===2?0:i===3?2:1],1.7,sun,w.lite?0:t*27);
   glow(w,636,389+h,87,i);
   prop(c,kit.den.exhibits[cuts[i]],636,435+h,103,h*.008);
  }
 }else if(i===2){
  const q=w.t%4;
  c.fillStyle="#422c70";c.globalAlpha=.125+.046*sin(t*.8);c.fillRect(0,0,1536,864);
  if(!w.lite&&q<.56){
   const x=208+(Math.floor(t/4)*421)%1150;
   c.globalCompositeOperation="lighter";c.globalAlpha=.55*sin(q*PI/.56);
   c.beginPath();c.moveTo(x,0);c.lineTo(x-57,97);c.lineTo(x+28,84);c.lineTo(x-56,219);c.lineTo(x+27,196);c.lineTo(x-10,260);
   c.lineWidth=2.4;c.strokeStyle="#daeefa";c.stroke();glow(w,x-8,143,225,4);
  }
 }
 c.restore();
}
function ornament(w,o,near){
 const {kit,c,t,a}=w,i=a.site,x=o.x,y=o.y;
 if(typeof o.id==="number"){
  shrine(w,o);
  if(!w.active(o)||o.id!==a.marks[i]&&i!==3)return;
 }else if(!w.active(o))return;
 else if(o.id==="door"){
  c.save();c.globalAlpha=a.marks[i]===3?1:.65;
  shadow(w,x,y,138);prop(c,kit.decor[13],x,y,o.h);glow(w,x,y-o.h*.48,60+6*sin(t*3),a.marks[i]===3?0:4);c.restore();
 }else if(o.id==="event"){
  shadow(w,x,y,114);
  switch(a.events[i]){
   case 0:prop(c,kit.den.things[14],x,y,125);break;
   case 1:animal(c,trapped,x,y,74,t,1,false,false,.065*sin(t*6),w.lite);break;
   case 2:prop(c,kit.decor[14],x,y,86);glow(w,x,y-50,95+8*sin(t*3));break;
  }
 }else if(o.id==="cache"){
  shadow(w,x,y,118);prop(c,kit.decor[12],x,y,56);prop(c,kit.den.exhibits[5],x,y-15,54+sin(3*t)*4);
  glow(w,x,y-53,32+sin(3*t)*6,1);if(!near&&kind230(w.pet)!==1&&kind230(w.pet)!==2)return;
 }else if(o.id==="pal"){
  shadow(w,x,y,143);prop(c,kit.pals[i%2?2:1],x,y,o.h+sin(t*3)*3,.018*sin(t*2.27),w.p.x<x?-1:1);
 }
 const label=typeof o.id==="number"&&i===1&&near?(w.tide()<.63?"F · 架桥":"等候退潮"):o.title;
 name(c,x,y-o.h-33,label,near);
}
const trapped={id:1,stage:0};
export function paintWild(w){
 const {c,p,t,a,pet,friend:o,room,fight:f}=w;
 c.setTransform(w.scale,0,0,w.scale,w.ox,w.oy);
 setting(w);
 const near=w.nearest();
 if(!f){
  for(const n of w.nodes)if(n.y<=p.y)ornament(w,n,n===near);
  if(!room&&a.site===0&&a.marks[0]<3){
   const x=w.guide.x+sin(t*4)*12,y=w.guide.y+cos(t*4.7)*13;
   glow(w,x,y,49);c.fillStyle="#ffffba";star(c,x,y,15);
   for(let j=0;j<8;j++)glow(w,x-8*j,y+sin(t*4-j*.55)*9,12-j);
  }
 }
 if(w.target){ring(c,w.target.x,w.target.y,34+sin(t*6)*5,12,"#fef7cd",2,dash,-12*t);}
 if(w.motion){
  c.save();c.translate(p.x,p.y);c.scale(.52,.52);c.translate(-558,-670);
  drawEmbrace(c,w,pet);c.restore();
 }else{
  if(f)guardian(w);
  if(pet&&w.mount.id<0){
   const z=78+pet.stage*13;
   animal(c,pet,o.x,o.y,z,t,o.face,o.run,false,o.pose,w.lite);
   if(f&&pet.trait===4)name(c,o.x,o.y-z-20,"躲起来",false);
   if(f&&pet.trait===3)name(c,o.x,o.y-z-20,"来战！",false);
  }
  c.save();if(f?.blink)c.globalAlpha=.73+.21*cos(34*t);
  if(!drawRide219(c,w.mount,p.x,p.y,1.04,w.lite,false,a.site===2))w.rig.draw(c,p.x,p.y,w.look);
  c.restore();
 }
 if(!f)for(const n of w.nodes)if(n.y>p.y)ornament(w,n,n===near);
 motes(w);
}
