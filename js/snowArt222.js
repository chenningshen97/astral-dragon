import {cut230,pact230,number230} from "./winterArt230.js";
import {bakeEdge222} from "./meleeArt222.js";
import {backdrops,eyePath,trackPoints} from "./winter222.js";
import {drawRide219} from "./ride219.js";
import {spiritGlow as glow} from "./spiritArt217.js";
import {paintEve222,iceRing} from "./iceAlly222.js";
const {cos,sin,abs,max,min,PI,random}=Math,TAU=2*PI;
const atlas=[[9,0,300,317],[352,0,222,318],[624,47,268,265],[934,86,316,218],
 [27,320,280,300],[330,318,248,304],[607,326,325,295],[937,319,317,294],
 [7,624,295,311],[320,673,296,230],[636,624,304,308],[942,619,312,319],
 [15,942,271,312],[301,940,280,314],[585,952,345,302],[932,949,322,305]];
const pair=[[0,22,496,443],[499,11,532,451],[1032,88,504,370],[0,536,500,436],[500,474,524,542],[1018,520,518,481]];
const hue=["#64ffec","#f7feff","#ffce73","#a3eaff"];

export function prepareSnow(w){
 bakeEdge222();
 w.flakes=Array.from({length:w.lite?50:166},(_,i)=>({x:random()*1536,y:random()*864,r:.75+(i%5)*.47,u:random()*7,v:29+random()*48}));
 w.dust=Array.from({length:162},()=>({age:0}));
 w.steps=Array.from({length:37},()=>({age:0}));w.nextStep=w.nextDust=0;
 const el=w.ribbon=document.createElement("canvas");el.width=32;el.height=256;
 const c=el.getContext("2d"),g=c.createLinearGradient(0,0,0,256);
 g.addColorStop(0,"#9069ff00");g.addColorStop(.63,"#39fac440");g.addColorStop(.91,"#85fff5ad");g.addColorStop(1,"#ae88ff00");
 c.fillStyle=g;c.fillRect(0,0,32,256);
}
export function scatter(w,x,y,n,i){
 for(let j=0;j<(w.lite?n*.44:n);j++){
  const o=w.dust[w.nextDust++%w.dust.length],a=random()*TAU,r=n<5?33:170;
  o.x=x;o.y=y;o.dx=r*sin(a)*random();o.dy=r*cos(a)*random()-47;o.id=i<0?1:i;
  o.life=o.age=.25+random()*.58;o.size=(n<5?2:4)*(random()+.44);
 }
}
export function stepSnow(w,h){
 const storm=w.a.room===2;
 for(const f of w.flakes){
  f.y+=h*f.v*(storm?1.74:1);f.x+=h*(storm?184+51*cos(w.t*3):10+11*sin(f.u+w.t));
  if(f.y>867)f.y=-3;if(f.x>1539)f.x=-3;
 }
 for(const p of w.steps)if(p.age>0)p.age-=h;
 for(const q of w.dust)if(q.age>0){q.age-=h;q.x+=q.dx*h;q.y+=q.dy*h;q.dy+=79*h;}
}
function oval(c,x,y,u,v,color){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,u,v,0,0,TAU);c.fill();
}
function glint(c,x,y,r,h){
 c.fillStyle=h;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.17,y-r*.18);c.lineTo(x+r*.69,y);c.lineTo(x+r*.13,y+r*.12);
 c.lineTo(x,y+r);c.lineTo(x-r*.12,y+r*.16);c.lineTo(x-r*.69,y);c.lineTo(x-r*.18,y-r*.18);c.fill();
}
function piece(w,id,x,y,h,face=1,wind=0){
 const c=w.c,r=atlas[id],b=h*r[2]/r[3];
 c.save();c.translate(x,y);c.scale(face,1);c.rotate(wind);
 c.drawImage(w.assets.snowkit222,r[0],r[1],r[2],r[3],-b*.5,-h,b,h);
 c.restore();
}
function breath(c,x,y,t,warm=false){
 c.save();
 for(let j=0;j<(warm?7:2);j++){
  const v=(t*.62+j*.49)%1,r=(warm?28:8)*(v+.32);
  c.globalAlpha=.26*sin(v*PI);
  oval(c,x+v*26+sin(v*4+j)*r+(warm?j*27:0),y-v*(warm?113:32),r,r*1.44,"#f8ffff");
 }
 c.restore();
}
function flecks(w){
 const c=w.c,t=w.t,s=w.a.room===2;
 c.save();
 for(const p of w.flakes){
  if(w.a.room===3||w.a.room===5){
   c.globalAlpha=.53+.39*sin(t*2+p.u*8);glint(c,p.x,p.y,p.r*1.65,"#d2ffff");
  }else if(s){
   c.strokeStyle="#e6faffc9";c.lineWidth=p.r*.75;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-17,p.y-9);c.stroke();
  }else{
   c.globalAlpha=.58+.33*sin(t+p.u);oval(c,p.x,p.y,p.r,p.r,"#fff");
  }
 }
 c.restore();
}
function north(w){
 const t=w.t,c=w.c;
 c.save();c.globalCompositeOperation="lighter";c.globalAlpha=.53;
 for(let i=0;i<96;i++){
  const a=i*.1+t*.44,y=137+sin(a)*33+cos(a*2.4)*12,h=184+sin(i*.88+t)*45;
  c.drawImage(w.ribbon,i*16,y-h+71,16,h);
 }
 c.globalAlpha=.25;
 for(let i=0;i<47;i++)oval(c,(i*157)%1536,470+(i*173)%313,16+sin(t+i)*9,1.7,"#9afaff");
 c.restore();
}
function field(w){
 const c=w.c,a=w.a,r=a.room,t=w.t;
 c.drawImage(w.assets[backdrops[r]],0,0,1536,864);
 if(r===4){if(a.night)north(w);else{c.fillStyle="#d9c5ef3c";c.fillRect(0,0,1536,864);}}
 if(r===2){c.fillStyle="#92bdff24";c.fillRect(0,0,1536,864);}
 if(r===3){
  c.save();c.translate(810,530);c.scale(1,.67);
  oval(c,0,0,106,107,w.ice?"#161a59a9":"#28448961");
  c.strokeStyle=w.ice?"#ffba88":"#c3fdff";c.lineWidth=2+w.ice;
  for(let i=0;i<7;i++){
   c.rotate(TAU/7);c.beginPath();c.moveTo(0,0);c.lineTo(17,34);c.lineTo(4,63);c.lineTo(18*sin(i),88+w.ice*14);c.stroke();
  }
  c.restore();
 }
 if(r===4&&a.step>=7||w.trial?.m===3){
  for(let i=0;i<(w.trial?.i??4);i++){
   const x=865+i*78,y=548-i*52;
   c.save();c.translate(x,y);c.scale(1,.52);c.rotate(.24);
   c.beginPath();for(let j=0;j<=6;j++)c.lineTo(85*cos(j*PI/3),85*sin(j*PI/3));
   c.fillStyle="#5dcdef99";c.fill();c.lineWidth=3;c.strokeStyle="#bcffff";c.stroke();c.restore();
  }
 }
 if(w.list.some(isStar)){
  const dt=(2*t)%10,x=1200-620*dt,y=100+472*dt;
  if(dt<1.26){
   c.strokeStyle="#fff3bb";c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(x+137,y-104);c.stroke();glow(c,2,x,y,57);
  }
 }
 for(const sf of w.steps)if(sf.age>0){
  c.save();c.globalAlpha=.45*min(sf.age,1);c.translate(sf.x,sf.y);c.rotate(sf.r);
  oval(c,0,0,7,4.5,"#6586b0");
  if(sf.paw)for(let i=-1;i<=1;i++)oval(c,9,i*4,2.5,1.9,"#557797");
  c.restore();
 }
 if(w.mode==="vista"||w.fight)return;
 if(w.trial)rideCourse(w);
 for(const v of w.list){
  let x=v.x,y=v.y,h=v.h,id=v.pic;
  if(v.id==="eve")continue;
  if(w.trial&&!(w.trial.m===2&&id===14))continue;
  if(v.birth!==undefined){
   const u=min(1,(t-v.birth)*.91);
   x=v.startX+(x-v.startX)*u;y=v.startY+(y-v.startY)*u-47*abs(sin(u*PI*2));
  }
  if(!w.trial&&(v.main||v.id==="event"))iceRing(c,x,y,h*.49,t*.35,v.main,true);
  if(id===-3){
   const k=y-30+sin(2*t)*4;
   oval(c,x,k,24,24,"#172d5fa6");
   c.strokeStyle="#ffe5ae";c.lineWidth=2;c.beginPath();c.arc(x,k,25,0,TAU);c.stroke();
   glint(c,x,k,18,"#fff2b9");glow(c,2,x,k,17);
  }else if(id===-2){
   oval(c,x,y,64,26,"#a5f7ff");oval(c,x,y,58,22,"#1a3a69");
   oval(c,x+7*sin(t),y-5,9,5,"#ffa85e");
  }else{
   oval(c,x,y,h*.31,h*.069,"#2439664f");
   if(id===7)y+=sin(t*3.7)*7;
   if(id===14&&w.trial?.m===2)h*=1-w.trial.i*.18;
   piece(w,id,x,y,h*(id<8?1+sin(t*2+x)*.012:1),v.id==="prev"?-1:1,id<8?sin(t*2+x)*.019:0);
   if(id===15)breath(c,x-97,y-52,t,true);
   if(id===11||id===8||id===10)glow(c,id===11?3:2,x,y-h*.5,37+sin(t*3)*6);
  }
 }
}
function isStar(v){return v.id==="event"&&v.pic===10;}
function labels(w){
 const c=w.c,t=w.t;
 if(w.fight||w.trial||w.mode!=="walk")return;
 c.save();c.textAlign="center";c.textBaseline="middle";c.font="bold 18px system-ui";
 for(const v of w.list){
  if(v.id==="scene"&&w.p.x>v.x+226)continue;
  const main=v.main,event=v.id==="event",width=c.measureText(v.label).width+33;
  const x=v.x,y=v.y-v.h-28;
  if(abs(x-w.p.x)<98&&y<w.p.y-12&&y>w.p.y-168&&w.closest()===v)continue;
  if(v.birth!==undefined&&t-v.birth<1.1)continue;
  c.fillStyle=main?"#ffdd96":event?"#26416aee":"#111f43c7";c.strokeStyle=main?"#fffde5":event?"#97e5f8":"#fff6db95";
  c.beginPath();c.roundRect(x-width*.5,y-17,width,34,15);c.fill();c.lineWidth=1.25;c.stroke();
  c.fillStyle=main?"#3c2c30":"#fff5da";c.fillText(v.label,x,y);
  if(main||event)glint(c,x,y+24+4*sin(4*t),11,main?"#ffe29b":"#a6fcff");
 }
 c.restore();
}
function wolf(w,m){
 const c=w.c,x=m.x,y=m.y,t=w.t;
 if(!m.hp||m.hp<0)return;
 if(m.fire<=.5&&!m.rush){
  c.lineWidth=23;c.strokeStyle="#ee386372";c.beginPath();c.moveTo(x,y);c.lineTo(x+m.dx*225,y+m.dy*225);c.stroke();c.lineWidth=3;c.strokeStyle="#fff4b9";c.stroke();
 }
 oval(c,x,y,49,14,"#20334e66");
 piece(w,6,x,y,116+4*sin(t*7)+(m.rush>0?12:0),m.dx<0?-1:1,m.dx*.075);
 if(m.glint&&!w.lite){c.save();c.globalAlpha=m.glint*1.95;glow(c,3,x,y-57,76);c.restore();}
 if(m.stiff>.26)iceRing(c,x,y,73,t,false,w.lite);
 // Nudge readouts sideways when the actor stands in front of a wolf.
 const side=abs(x-w.p.x)<88&&abs(y-126-(w.p.y-83))<65;
 const lx=side?w.p.x+(x>=w.p.x?110:-110):x;
 c.fillStyle="#102853";c.fillRect(lx-44,y-129,88,8);c.fillStyle="#ffc390";c.fillRect(lx-42,y-127,84*m.hp/m.max,4);
}
function combat(w){
 const c=w.c,f=w.fight,p=w.p;
 // Depth-sort by the foot position. At contact, keep the face and
 // hands visible even when a lunging wolf overlaps Lumi's footprint.
 for(const m of f.army)if(m.y<=p.y+45)wolf(w,m);
 hero(w);
 for(const m of f.army)if(m.y>p.y+45){
  c.save();if(abs(m.x-p.x)<70&&m.y-p.y<92)c.globalAlpha=.77;
  wolf(w,m);c.restore();
 }
 if(f.cut)cut230(c,f.form,f.step%2?1:-1,f.fx,f.fy-64,f.tx,f.ty-55,1-f.cut/f.span,f.large,w.lite);
 if(f.call&&f.ride>=0)pact230(c,f.ride,p.x,p.y-65,1-f.call/1.2,w.lite);
 for(const m of f.army)if(m.numTime>0){
  const x=abs(m.x-p.x)<88&&abs(m.y-147-(p.y-83))<74?p.x+(m.x>=p.x?110:-110):m.x;
  number230(c,m.num,x,m.y-132,1-m.numTime/.46,m.num>=60);
 }
 if(f.call){
  const v=1-f.call/1.2;
  c.save();c.globalAlpha=sin(v*PI);
  iceRing(c,p.x,p.y,570*v,w.t,true,w.lite);
  for(const m of f.army){
   const y=m.y-530*max(0,1-v*2.4);
   glint(c,m.x,y,149,"#c3f4ff");glow(c,3,m.x,y,93);
  }
  c.restore();
 }
}
function duo(w,index,elapsed){
 const c=w.c,r=pair[index],x=w.view.width*.5,y=w.view.height*.73,scale=min(w.view.height*.52/r[3],w.view.width*.52/r[2]);
 const k=min(1,elapsed*3),h=r[3]*scale,b=r[2]*scale;
 c.save();c.globalAlpha=k;
 if(!w.fight){c.fillStyle="#08163784";c.fillRect(0,0,w.view.width,w.view.height);}
 glow(c,3,x,y-h*.55,h*.92);oval(c,x,y,b*.44,h*.054,"#0c163c5e");
 c.drawImage(w.assets.stories222,r[0],r[1],r[2],r[3],x-b*.5,y-h+25*(1-k)+2*sin(elapsed*2),b,h);
 for(let i=0;i<14;i++){
  const a=i*7.31+elapsed*.16;
  glint(c,x+b*.56*cos(a),y-h*.47+h*.52*sin(a),6+sin(elapsed*3+i)*3,"#fff5be");
 }
 c.restore();
}
function hero(w){
 if(!drawRide219(w.c,w.mount,w.p.x,w.p.y,1.04,w.lite,false,false))w.rig.draw(w.c,w.p.x,w.p.y,w.look);
}
export function paintSnow(w){
 const c=w.c,p=w.p,o=w.eve,a=w.a,t=w.t,v=w.view,sc=w.scale,x=w.ox+sin(124*t)*w.shake*40,y=w.oy;
 c.setTransform(sc,0,0,sc,x,y);field(w);
 if(w.mode!=="vista"){
  const show=a.room===0||a.companion||!!w.fight;
  if(a.room>=3&&!w.lite&&w.mount.id<0){
   c.save();c.globalAlpha=.19;c.translate(0,1.42*p.y);c.scale(1,-.42);hero(w);c.restore();
  }
  if(show&&!w.trial)paintEve222(c,o,w.assets,w.lite,177,w.cut?.index===-1&&a.step===2?8:a.step===10&&a.room===0?7:-1);
  if(w.cut?.index===-1&&a.step===2)piece(w,2,891,598,77,-1);
  if(w.escort)piece(w,1,w.escort.x,w.escort.y,113,1,sin(t*7)*.045);
  if(!w.fight)hero(w);
  if(!w.lite&&w.mount.id<0)breath(c,p.x+12*p.face,p.y-115,t);
  if(a.rescued&&a.room===1&&!w.fight&&!w.cut)piece(w,p.run?3:2,p.x-88*p.face,p.y+7-sin(t*7)*3,77,p.face);
  if(w.fight)combat(w);
  if(w.trial?.m===2)flare(w);
  for(const q of w.dust)if(q.age>0){
   c.globalAlpha=(w.fight?.61:1)*min(1,q.age*5);glint(c,q.x,q.y,q.size*1.7,hue[q.id]);
   if(!w.lite&&q.size>3)glow(c,q.id,q.x,q.y,18);
  }
  c.globalAlpha=1;
  labels(w);
 }
 if(!w.lite&&w.mode==="walk"&&!w.fight){
  const par=(w.cx-768)*.05;
  piece(w,13,-80-par,941,401);piece(w,13,1630-par,927,338,-1);
 }
 flecks(w);
 c.setTransform(1,0,0,1,0,0);
 if(w.cut?.index>=0)duo(w,w.cut.index,w.cut.age);
 if(w.fight?.call>.63&&!w.lite)duo(w,4,1.2-w.fight.call);
 if(w.flash>0&&!w.lite){c.save();c.globalAlpha=min(.8,w.flash*.71);c.fillStyle="#bdeaff";c.fillRect(0,0,v.width,v.height);c.restore();}
 const z=w.trial;
 if((z&&z.m!==0)||w.mode==="fish"){
  const q=z?sin(z.time*(z.m===2?3.3:2.6)):sin((t-w.fishStart)*2.7);
  const u=v.width*.5,k=v.height*.75,d=v.width*.116,b=z?.62:.35;
  c.fillStyle="#142652ed";c.beginPath();c.roundRect(u-d-13,k-13,d*2+26,26,13);c.fill();
  c.fillStyle="#ffd78c";c.fillRect(u-d*b,k-6,2*d*b,12);glint(c,u+d*q,k,22,"#fff");
 }
}

// Each foothold uses the exact landing point from the movement controller.
function rideCourse(w){
 const c=w.c,z=w.trial,t=w.t;
 if(z.m>1)return;
 c.save();
 if(z.m===1){
  for(let i=3;i>=0;i--){
   const xy=trackPoints[i],x=xy[0],y=xy[1],lit=i===z.i;
   c.save();c.translate(x,y);
   c.fillStyle="#45709c78";c.beginPath();c.moveTo(-111,0);c.lineTo(-57,116);
   c.lineTo(-15,64);c.lineTo(43,128);c.lineTo(111,0);c.fill();
   c.fillStyle="#b1dfffaa";c.beginPath();c.moveTo(-98,0);c.lineTo(-56,107);
   c.lineTo(-45,19);c.lineTo(48,117);c.lineTo(70,0);c.fill();
   oval(c,0,0,115,33,"#90bde5");oval(c,0,-6,111,31,"#f6fbff");
   iceRing(c,0,-6,48,1.1,lit,true);
   if(lit){glint(c,0,-55+sin(t*5)*6,27,"#f4ad36");glow(c,2,0,-51,66);}
   c.restore();
  }
 }else{
  for(let i=0;i<4;i++){
   const xy=eyePath[i],x=xy[0],y=xy[1];
   const active=i===z.i;
   c.save();c.translate(x,y-64);
   if(!active)c.globalAlpha=.46;
   c.strokeStyle=active?"#dcffff":"#61abc5";c.lineWidth=3;
   oval(c,0,0,63,63,"#1c477a94");
   for(let j=0;j<4;j++){
    c.beginPath();c.arc(0,0,67+j*3,1.57*j+t*2,1.57*j+t*2+1.25);c.stroke();
    if(active)glow(c,0,70*cos(1.57*j+t*2),70*sin(1.57*j+t*2),46);
   }
   c.fillStyle=active?"#fff5c2":"#b9e4fb";c.textAlign="center";c.font="bold 52px sans-serif";c.fillText("↑→↓↑"[i],0,15);c.restore();
  }
 }
 c.restore();
}
function flare(w){
 const z=w.trial,c=w.c;
 if(!z.i||!z.lock)return;
 c.save();c.globalCompositeOperation="lighter";
 for(let i=0;i<22;i++){
  const u=(i/22+w.t*2)%1,x=w.p.x+(1135-w.p.x)*u,y=w.p.y-63+35*sin(i*2+w.t*10)*u;
  glow(c,2,x,y,21+i*.68);glint(c,x,y,14,"#ff8c32");
 }
 c.restore();
}
