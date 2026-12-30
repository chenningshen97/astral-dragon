import {drawAnimal,spiritGlow} from "./spiritArt217.js";
import {bridge,keys232,lamps,targets,clamp232} from "./hiddenState232.js";

const {PI,sin,cos,min,max,abs,hypot}=Math,T=2*PI;
const frost="#acffff",gold="#ffdd88",pearl="#fff6d4";
const light=[0,1,2],pollen=["#bdffff","#fff9ab","#ffce99"];
const fae=[[0,0,410,381],[418,0,402,382],[831,0,421,382]];
const oscillate=(t,i)=>sin(t*2.24+i*1.76);
const dash=[5,10];
function sprite(c,img,x,y,w,u,r,sw,sh){
 const h=w*sh/sw;
 c.drawImage(img,u,r,sw,sh,x-w*.5,y-h,w,h);
}
function oval(c,x,y,rx,ry,color,l=0){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,T);
 if(l){c.strokeStyle=color;c.lineWidth=l;c.stroke();}
 else{c.fillStyle=color;c.fill();}
}
function gem(c,x,y,r,color=pearl){
 c.fillStyle=color;c.beginPath();c.moveTo(x,y-r);
 c.quadraticCurveTo(x+r*.07,y-r*.09,x+r*.8,y);c.quadraticCurveTo(x+r*.07,y+r*.09,x,y+r);
 c.quadraticCurveTo(x-r*.07,y+r*.09,x-r*.8,y);c.quadraticCurveTo(x-r*.07,y-r*.09,x,y-r);c.fill();
}
function arc(c,x,y,r,a,b,width,color){
 c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function seal(c,x,y,r,t,color){
 c.save();c.translate(x,y);c.scale(1,.34);c.rotate(t*.45);
 arc(c,0,0,r,0,T,2,color);
 for(let i=0;i<6;i++){
  c.rotate(T/6);arc(c,0,0,r+6,.1,T/6-.1,1.5,pearl);gem(c,r+6,0,10,color);
 }
 c.restore();
}
function plaque(c,x,y,name,hot){
 c.save();c.font='bold 17px "Microsoft YaHei", sans-serif';c.textAlign="center";
 const w=c.measureText(name).width/2+17;
 c.fillStyle=hot?"#fff2c7":"#102338e8";c.strokeStyle=hot?"#9c5e32":"#f5d68c";c.lineWidth=1.6;
 c.beginPath();c.roundRect(x-w,y-16,w*2,32,15);c.fill();c.stroke();
 c.fillStyle=hot?"#48242f":pearl;c.fillText(name,x,y+6);c.restore();
}

// Particle slots are recycled in order. Emission and lifetime are driven only by
// simulation steps or one-shot actions; rendering twice cannot advance an effect.
export function spill232(w,x,y,count,step=false){
 const total=w.lite?min(4,count):count;
 for(let i=0;i<total;i++){
  const p=w.pool[w.trail++%w.pool.length],a=i*2.4+w.t,v=step?16:48+(i*27)%93;
  p.x=x;p.y=y;p.vx=v*cos(a);p.vy=v*sin(a)-(step?19:66);p.age=p.life=step?.36:.54+.07*(i%7);
  p.size=step?3:4+i%7;p.step=step;
 }
}
function particles(w){
 const {c,pool,id}=w;
 c.save();c.globalCompositeOperation="lighter";
 for(const p of pool)if(p.age>0){
  const a=p.age/p.life;
  c.globalAlpha=a;
  if(p.step&&!id)oval(c,p.x,p.y+4,20*(1-a),6*(1-a),frost,1.5);
  else gem(c,p.x,p.y,p.size*a,pollen[id]);
 }
 c.restore();
}
function environment(w){
 const {c,id,t,lite}=w;
 if(lite)return;
 c.save();c.globalCompositeOperation="lighter";
 if(!id){
  for(let i=0;i<52;i++){
   const a=(t*.65+i*.435)%1;
   const y=360+a*505;
   const x=1061+sin(y*.052)*19+a*108+(i%7-3)*(6+a*13);
   c.globalAlpha=.36*sin(a*PI);oval(c,x,y,2,6,frost);
  }
  for(let j=0;j<18;j++){
   const a=(t*.34+.737*j)%1,x=185+j*271%762,y=410+j*83%365;
   c.globalAlpha=.34*sin(a*PI);
   oval(c,x,y,a*45,a*10,frost,1.5);gem(c,x+a*45,y,8*sin(a*PI));
  }
 }
 for(let i=0;i<48;i++){
  const a=(i*.368+t*(.034+(i%4)*.017))%1;
  const x=(i*397)%1512+51*sin(i+t*.63),y=id===1?60+765*a:(id?353:800)-(id?382:555)*a;
  c.globalAlpha=(.35+.23*sin(i*12+t*3))*sin(PI*a);
  if(id===1&&i%3===0){
   c.save();c.translate(x,y);c.rotate(i+t*1.12);oval(c,0,0,8,2.6,gold);c.restore();
  }else{
   gem(c,x,y,3+i%5,pollen[id]);
   if(i%5===0)spiritGlow(c,light[id],x,y,15);
  }
 }
 c.restore();
}
function path(w){
 const {aim:a,hint,p,c,id,t}=w;
 if(!a||hint<=0)return;
 const dx=a.x-p.x,dy=a.y-p.y,d=hypot(dx,dy);
 if(d<100)return;
 c.save();
 for(let i=36;i<d-22&&i<(5-hint)*420;i+=41){
  const u=i/d;
  c.save();c.translate(p.x+u*dx,p.y+u*dy+13*sin(u*PI));c.rotate(Math.atan2(dy,dx));
  c.globalAlpha=min(1,hint)*(.72+.23*cos(t*5-u*6));
  if(id===1){
   c.translate(0,i%2?6:-6);
   oval(c,0,0,6,7,"#55384291");oval(c,0,-1,5,6,gold);
   for(let j=-1;j<=1;j++)oval(c,9-2*j*j,j*6,3,2.3,pearl);
  }else gem(c,0,0,8,frost);
  c.restore();
 }
 c.restore();
}
function flow(w){
 const {q,c,t,lite}=w;
 c.save();
 c.globalCompositeOperation="lighter";
 for(let i=0;i<3;i++){
  if(q.flow[i]!==targets[i])continue;
  const a=w.nodes[2+i],x=a.x,y=a.y-7,z=w.nodes[5],dx=z.x-x,dy=z.y-y;
  const r=i===1?-49:45;
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.5,y+dy*.5+r,z.x,z.y);
  c.globalAlpha=.25;c.strokeStyle=frost;c.lineWidth=2;c.stroke();
  if(!lite)for(let j=0;j<9;j++){
   const u=(j*.11111+t*.51)%1,h=sin(PI*u);
   c.globalAlpha=.62*h;
   const px=x+dx*u,py=y+dy*u+r*2*u*(1-u)+sin(u*24+t*4)*3;
   gem(c,px,py,h*9);spiritGlow(c,0,px,py,11);
  }
 }
 c.restore();
}
function span(w){
 const {q,c,t}=w,b=bridge,fill=q.bridge;
 if(!fill)return;
 const x=(b.west+b.east)*.5,y=b.y;
 // Register the painted tortoise sentinels to the two banks. A left-to-right
 // curtain of crystals reveals the stones in the same order as the cast.
 const side=w.assets.gates232.width/2,front=x-169+338*fill;
 c.save();
 if(fill<1){
  c.beginPath();c.rect(x-172,y-172,344*fill,340);c.clip();
 }
 c.translate(x,y+6);c.transform(1,.32,0,.72,0,0);
 c.drawImage(w.assets.gates232,side,side,side,side,-169,-169,338,338);
 c.restore();
 if(fill<1){
  spiritGlow(c,0,front,y,95);
  for(let i=0;i<10;i++)gem(c,front+sin(i*3+t*7)*16,y-68+i*14,7+i%5);
 }else if(!w.lite){
  for(let i=0;i<8;i++){
   const u=(t*.26+i*.125)%1;
   gem(c,x-119+238*u,y-4-29*sin(PI*u),7*sin(PI*u),frost);
  }
 }
}
function wheel(w,n,hot){
 const {c,q,t}=w,{x,y,i}=n,dir=q.flow[i],lit=dir===targets[i];
 oval(c,x,y,49,11,"#22437e6b");
 sprite(c,w.assets.ways211,x,y,85,628,628,624,624);
 if(lit){
  spiritGlow(c,0,x,y-46,65);
  seal(c,x,y-4,43,t,frost);
 }
 c.save();c.translate(x,y-56);
 sprite(c,w.assets.items,0,58,116,600,400,200,200);
 oval(c,0,0,34,34,"#113854f1");arc(c,0,0,34,0,T,2,gold);
 arc(c,0,0,29,0,T,1,"#a6becb");
 for(let j=0;j<4;j++){
  const hit=targets[i]===j;
  if(hit)spiritGlow(c,2,0,-34,24);
  gem(c,0,-34,hit?13:5,hit?gold:frost);
  c.rotate(PI*.5);
 }
 c.rotate(w.vanes[i]*PI*.5);c.fillStyle=lit?frost:pearl;c.beginPath();
 c.moveTo(0,-29);c.lineTo(10,-7);c.lineTo(0,-12);c.lineTo(-10,-7);c.fill();
 oval(c,0,0,5,5,gold);gem(c,0,0,5);
 c.restore();
 if(hot)seal(c,x,y,52,t,gold);
}
function lamp(w,n,hot){
 const {c,assets,t,q}=w,{x,y,i}=n;
 const lit=q.lit&1<<i;
 oval(c,x,y,51,11,"#1e124c6b");
 c.save();
 c.globalAlpha=lit?1:.78;
 sprite(c,assets.relics,x,y-7+(w.lite?0:oscillate(t,i)*4),98,838,388,414,400);
 c.restore();
 if(lit){seal(c,x,y,52,t,gold);spiritGlow(c,2,x,y-69,84);}
 plaque(c,x,y-123,(lit?"✦ ":"")+lamps[i]+"灯",hot);
}
function wisp(w,n){
 const {c,assets,t,q}=w,{x,y,i}=n;
 if(q.count>i)return;
 const cut=fae[i],lift=w.lite?0:oscillate(t,i)*6;
 spiritGlow(c,1,x,y-47,59);
 seal(c,x,y+2,37,t,gold);
 sprite(c,assets.relics,x,y-8+lift,91,cut[0],cut[1],cut[2],cut[3]);
 plaque(c,x,y-123,n.name.slice(2)+"精灵",false);
}
function signal(w,n){
 const {c,t,lite}=w;
 const x=n.x,y=n.y-9;
 if(lite){gem(c,x,y,9,gold);return;}
 for(let i=0;i<5;i++){
  const a=t*1.34+i*T/5,j=x+cos(a)*31,k=y-24+sin(a*2)*16;
  spiritGlow(c,0,j,k,13);gem(c,j,k,6+i%3,gold);
 }
}
function fixture(w,n,near){
 const {c,q,t,assets}=w,{x,y}=n,hot=n===near;
 if(n.type==="leaf"&&(q.count===n.i)&&!(q.seen&1<<n.i))signal(w,n);
 if(!w.visible(n))return;
 switch(n.type){
  case "wheel":wheel(w,n,hot);break;
  case "leaf":wisp(w,n);break;
  case "lamp":lamp(w,n,hot);break;
  case "exit":
   sprite(c,assets.relics,x,y,114,6,792,403,462);
   spiritGlow(c,0,x,y-64,47);plaque(c,x,y-146,"返回原野",hot);break;
  case "span":
   if(q.count===3){seal(c,x,y,50,t,frost);plaque(c,x,y-61,"玄武凝冰",hot);}
   break;
  case "chest":

   c.save();c.globalAlpha=w.cleared?1:.73;
   oval(c,x,y,56,11,"#17294877");
   sprite(c,assets.tideItems219,x,y,103,0,627,313,313);
   if(w.cleared){
    spiritGlow(c,2,x,y-67,47);gem(c,x,y-99+sin(t*3)*5,13,gold);
    if(hot)plaque(c,x,y-132,n.name,true);
   }
   c.restore();break;
 }
}
function omen(w){
 const {c,fight:f,lite}=w;
 if(!f||(!f.cast&&!f.impact))return;
 const z=f.cast?1-f.cast/f.span:1;
 c.save();c.lineWidth=2;c.fillStyle="#bd155d5e";c.strokeStyle="#ff416a";
 if(!f.cast){c.globalAlpha=f.impact/.33;c.fillStyle=lite?"#fb37595e":"#ff8c7792";c.strokeStyle=pearl;}
 if(f.kind===1){
  c.fillRect(0,f.cy-f.r,1536,f.r*2);c.strokeRect(-4,f.cy-f.r,1544,f.r*2);
  c.strokeStyle=pearl;c.lineWidth=2;c.strokeRect(-4,f.cy-f.r*(1-z),1544,2*f.r*(1-z));
 }else{
  c.beginPath();c.arc(f.cx,f.cy,f.r,0,T);
  if(f.inner){c.moveTo(f.cx+f.inner,f.cy);c.arc(f.cx,f.cy,f.inner,0,T,true);}
  c.fill("evenodd");c.stroke();
  arc(c,f.cx,f.cy,f.inner+(f.r-f.inner)*(1-z),0,T,2.6,pearl);
 }
 if(!f.cast&&!lite){
  for(let i=0;i<18;i++){
   const x=f.kind===1?i*90:f.cx+f.r*cos(T*i/18),y=f.kind===1?f.cy:f.cy+f.r*sin(T*i/18);
   gem(c,x,y,14,gold);spiritGlow(c,2,x,y,45);
  }
 }
 c.restore();
}
function guardian(w){
 const {c,fight:f,t,lite,assets}=w;
 if(w.id!==2||w.q.count<3)return;
 const n=w.nodes[5],x=n.x,y=n.y,wind=f?.cast?1-f.cast/f.span:0;
 const lift=lite?0:7*sin(t*2.4)+wind*21-(f?.impact||0)*50;
 c.save();
 c.globalAlpha=w.vanish?w.vanish/1.15:f?.flash?.75:1;
 oval(c,x,y,102,24,"#21113970");seal(c,x,y,129,t,"#8deaff");
 c.translate(x,y-136-lift);
 if(!lite){
  c.save();c.rotate(t*.21);c.setLineDash(dash);
  arc(c,0,0,130,0,T,2,pearl);
  c.restore();
  arc(c,0,0,119,0,T,2,gold);
  for(let i=0;i<8;i++){
   const a=i*PI/4-t*.34,dx=132*cos(a),dy=132*sin(a);
   spiritGlow(c,3,dx,dy,25);gem(c,dx,dy,11+i%2*6,gold);
  }
 }
 const size=248+13*wind;
 sprite(c,assets.lords2,0,size*.47,size,886,444,443,442);
 if(wind||f?.flash)spiritGlow(c,3,0,-31,38+wind*45);
 c.restore();
 if(!f&&!w.vanish)plaque(c,x,y-295,"守夜星使",false);
}
function swings(w){
 const {c,p,fight:f,pet:g}=w;
 if(!f)return;
 if(p.attack){
  const u=1-p.attack/p.total;
  c.save();c.translate(p.x,p.y-69);c.rotate(Math.atan2(f.y-p.y-30,f.x-p.x));c.scale(1,.72*(p.combo%2?1:-1));c.globalAlpha=sin(u*PI);
  c.lineCap="round";c.globalCompositeOperation="lighter";
  for(let i=1;i<=12;i++){
   const a=-1.7+u*2.35+i*.11;
   arc(c,-2,0,151,a-.14,a,i*.87,"#79dfff9e");arc(c,-2,0,147,a-.14,a,2,pearl);
  }
  c.restore();
 }
 if(f.skill>5.16){
  const u=(5.8-f.skill)/.64;
  c.save();c.globalCompositeOperation="lighter";c.globalAlpha=sin(PI*u);
  for(let i=-1;i<=1;i++){
   c.beginPath();c.moveTo(g.x,g.y-38);
   c.quadraticCurveTo((g.x+f.x)*.5,g.y-150+i*78,f.x,f.y-108);
   c.strokeStyle="#ff7758";c.lineWidth=6;c.stroke();c.lineWidth=2;c.strokeStyle=pearl;c.stroke();
  }
  c.restore();
 }
}
function actors(w){
 const {c,p,pet:g,t,look,lite,mirror}=w;
 drawAnimal(c,g.id,g.tier,g.x,g.y,(g.tier===2?124:106)*look.scale,g.face,t,lite,g.run,g.phase,g.mode,
   w.warp>0?.76-w.warp:-1,true,g.gear,g.turn,g.age,null,!!(w.s.veil232.evolved&1<<g.id));
 const cross=!w.id&&p.x>bridge.west&&p.x<bridge.east;
 const py=cross?p.y-23*sin(PI*(p.x-bridge.west)/(bridge.east-bridge.west)):p.y;
 c.save();
 if(w.fight?.ward>.36&&!lite)c.globalAlpha=.77;
 if(mirror&&!cross){
  // Render a single high-resolution cel into a reused scratch layer; reflected
  // strips sample that exact frame, so hands, hair and wings stay in sync.
  mirror.clearRect(0,0,440,240);w.rig.draw(mirror,220,220,look);
  c.save();c.translate(p.x,p.y);c.scale(1,-.51);
  for(let i=0;i<16;i++){
   c.globalAlpha=.24*(1-i/16);
   c.drawImage(mirror.canvas,0,315-i*15,660,15,-220+sin(t*3+i*.91)*2,-10-i*10,440,10.4);
  }
  c.restore();c.drawImage(mirror.canvas,p.x-220,p.y-220,440,240);
 }else w.rig.draw(c,p.x,py,look);
 c.restore();
}
export function paintHidden232(w){
 const {c,t,id,target}=w;
 c.save();c.setTransform(w.scale,0,0,w.scale,w.ox,w.oy);
 c.drawImage(w.assets[keys232[id]],0,0,1536,864);
 environment(w);
 if(!id){flow(w);span(w);}
 if(!w.fight){
  path(w);
  const near=w.nearest();
  for(const n of w.nodes)fixture(w,n,near);
 }
 if(target)seal(c,target.x,target.y,22+3*sin(t*6),t*3,pearl);
 omen(w);guardian(w);actors(w);swings(w);particles(w);
 c.restore();
}
