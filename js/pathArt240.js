import {pathNames,routes} from "./path240.js";
import {zones} from "./book240.js";
import {sprite} from "./railPaint240.js";
import {sigil,ring,halo,ink,gem,sat} from "./huntUnion240.js";
const {PI,sin,cos,min,max,abs,hypot}=Math,T=PI*2;
const dark="#10172feb",pearl="#fff5d3",gold="#ffdb8e",mint="#87ffe0",cherry="#ff99ac",ice="#a2f9ff";
const font="bold 20px system-ui",serif="bold 30px STKaiti,KaiTi,'Noto Serif CJK SC',serif",small="bold 17px system-ui";
const tiny="bold 15px system-ui";
const direction=["W","A","S","D"],shapes=["风","月","川","火"],hues=[mint,"#dab7ff",ice,"#ffb98c"];
const palette=["#ffa2b7","#b0f7a3","#ffbd7e","#97d7fc","#ffe2a3","#a2d4ff"];
const dusk=["#47315c27","#0a3d3432","#3e16223d","#161f5e54","#6a341a2b","#09143878"];
const headlines=["花灯","树台","玄石","明镜","风碑","星图"];
const heroReflect=Object.freeze({shadow:false}),plain=Object.freeze({});
const memo=new WeakMap();
function caption(c,label,x,y,f=font,col=pearl,align="center",outline=false){
 c.font=f;c.fillStyle=col;c.textAlign=align;
 if(outline){c.strokeStyle=dark;c.lineWidth=5;c.strokeText(label,x,y);}
 c.fillText(label,x,y);
}
function ellipse(c,x,y,w,h,color,a=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,T);c.fill();
}
function rect(c,x,y,w,h,color,stroke=null,r=15){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();if(stroke)ink(c,stroke,1.4);
}
function line(c,x,y,u,v,color,width){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);ink(c,color,width);
}
function chart(c,x,y,label,hot=false,w=114){
 rect(c,x-w/2,y-21,w,36,hot?"#fff1c9":dark,hot?"#a86b3a":gold,17);
 caption(c,label,x,y+4,small,hot?"#58314a":pearl);
}
function post(c,w,k,x,y,size){
 sprite(c,w.api.img("post240"),k,3,3,x,y,size);
}
function prop(c,w,k,x,y,size){
 sprite(c,w.api.img("decor240"),k,5,5,x,y,size);
}
function flower(c,x,y,r,petal){
 c.save();c.translate(x,y);
 for(let i=0;i<5;i++){
  c.rotate(T/5);ellipse(c,0,-r*.7,.45*r,.65*r,petal);ellipse(c,0,-r*.4,.12*r,.38*r,"#ffffffbd");
 }
 ellipse(c,0,0,r*.26,r*.26,gold);c.restore();
}
// The diffuse reflection, dusk falloff and lava colours are immutable stamps.
// No canvas or gradient is created in the 120 Hz step or render methods.
export function pathVeils(id){
 if(!globalThis.document?.createElement)return null;
 if(!memo.has(document))memo.set(document,[]);
 const cache=memo.get(document);
 if(cache[id])return cache[id];
 const el=document.createElement("canvas");el.width=720;el.height=405;
 const c=el.getContext?.("2d");if(!c?.createLinearGradient)return null;
 const vignette=c.createRadialGradient(360,210,80,360,210,451);
 vignette.addColorStop(0,dusk[id]);vignette.addColorStop(.62,dusk[id]);vignette.addColorStop(1,"#12113699");
 c.fillStyle=vignette;c.fillRect(0,0,720,405);
 const t=c.createLinearGradient(0,145,0,405);
 t.addColorStop(0,"#1a152800");
 t.addColorStop(.26,["#2b618cc2","#30654e53","#6e1f19ea","#2a3f731a","#d4863c33","#141f5981"][id]);
 t.addColorStop(.73,["#1a426dd1","#133531b5","#ee6922b7","#1c2353ae","#8d552b75","#141746cd"][id]);
 t.addColorStop(1,id===2?"#2c1118db":"#0a1537cd");c.fillStyle=t;c.fillRect(0,145,720,260);
 return cache[id]=el;
}
function surface(c,w){
 const {id,cam,t}=w,src=w.api.img(zones[id][1]);
 const k=id===3||id===5?1:1.12;
 const x=(1-k)*720-cam*.036+38*(k>1);
 if(src)c.drawImage(src,x,0,1440*k,810*k);
 else{c.fillStyle="#212342";c.fillRect(0,0,1440,810);}
 if(w.veils)c.drawImage(w.veils,0,0,1440,810);
 if(id===0||id===3){
  const y=id?495:391;
  c.save();c.translate(0,y);c.scale(1,-1);c.globalAlpha=id?.43:.33;
  if(src)c.drawImage(src,x,-810*k+y,1440*k,810*k);
  c.restore();
  line(c,0,y,1440,y,"#cedffd8b",2);
  for(let j=0;j<(w.api.lite?27:117);j++){
   const cy=y+(j*67)%(804-y),cx=(229*j+6874-cam*.74+t*23)%1630-100;
   const width=17+18*sin(t*1.8+j),rise=4+sin(t*2+j)*2;
   c.beginPath();c.moveTo(cx,cy);c.quadraticCurveTo(cx+width,cy+rise,cx+width*2,cy);
   ink(c,j%4?"#d3fff94d":"#fff7c091",j%4?1.3:2.2);
  }
 }else if(id===2){
  for(let i=0;i<(w.api.lite?8:28);i++){
   const y=439+i*15,k=.35+sin(i*73+t)*.16;
   c.beginPath();c.moveTo(-20,y);
   for(let j=0;j<19;j++){
    const px=j*93-sin(t+i)*68,py=y+(1.6+4*k)*sin(j*6.7+t+i)*2;
    c.quadraticCurveTo(px+16,py-7,px+44,py);
   }
   ink(c,i%3?"#ffb4609e":"#83292fc9",2.6*k+2);
  }
 }else if(id===4){
  for(let i=0;i<7;i++){
   c.beginPath();c.moveTo(-4,497+i*48);
   c.bezierCurveTo(551,341+i*55,886,575+i*35,1453,439+i*55);
   ink(c,i%3?"#fff3be41":"#ab612844",1.6+i*.5);
  }
 }
 if(w.api.lite)return;
 for(let j=0;j<42;j++){
  const a=t*(j%2?1:1.26),x=((8711+j*991+a*27-cam*.52)%1512)-25;
  const y=((j*373+(id===0||id===4?a:-a)*29)%820+820)%820;
  if(id===0)ellipse(c,x,y,4.5,2.1,"#ffb9daaf",j+a*.68);
  else if(id===1&&j%3===0)ellipse(c,x,y,7,2.4,"#b1f55aad",a+sin(j+a));
  else if(id!==4||j%3===0){halo(c,w.guide,x,y,21,.61);gem(c,x,y,3.4+sin(j+a)*2,palette[id]);}
 }
}
function bamboo(c,x,y,u,v,thick){
 c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+28,(y+v)*.4,u-12,(y+v)*.67,u,v);
 ink(c,"#2b4430",thick+4);ink(c,"#679955",thick);ink(c,"#d4df76",1.4);
}
function canopy(c,w){
 const {t,jump:m}=w;
 for(let i=0;i<w.goal;i++){
  const n=w.nodes[i],b=w.nodes[i+1],x=(n.x+b.x)/2;
  if(x<w.cam-250||x>w.cam+1640)continue;
  const y=178+32*cos(i*3.77),d=(b.y+n.y)*.5-y;
  const holding=w.progress===i&&m&&!m.release;
  const u=holding?w.p.x+13:x+sin(t*1.39+i*4.75)*40,v=holding?w.p.y-67:y+d-188;
  bamboo(c,x,-4,x,y,5);
  c.save();c.translate(x,y);c.rotate(-.18+.15*sin(i));
  for(let j=-3;j<=3;j++){
   const y0=17*cos(j*2);
   line(c,0,4,j*27,y0,"#413420",7);
   ellipse(c,j*26,y0,27,13,j%2?"#477133":"#77a348",j*.41);
   ellipse(c,j*26,y0-6,20,7,j%2?"#7eae43":"#c1d563",j*.41);
  }
  c.restore();
  bamboo(c,x,y,u,v,4);ring(c,u,v,18,18,w.canLand&&holding?gold:"#b1f884",5);
  for(let j=0;j<5;j++){
   const s=(j+1)/6;
   ellipse(c,x+(u-x)*s+7,(v-y)*s+y,12,5,j%2?"#7da62b":"#a0c945",j);
  }
  if(w.progress===i){
   halo(c,0,u,v,48);gem(c,u,v,11);
   if(holding){
    const p=m.age/m.total;
    ring(c,b.x,b.y,78+87*abs(1-p),25+31*abs(1-p),w.canLand?gold:mint,3.7);
   }
  }
 }
}
function platform(c,w,i,n,lit,hot){
 const {x,y}=n,id=w.id;
 if(id===1){
  c.save();c.translate(x,y);
  for(let j=-2;j<3;j++){
   const h=84+27*cos(j*11);
   c.beginPath();c.moveTo(j*35+12,-8);c.quadraticCurveTo(j*14,58,j*31-22,h);
   ink(c,"#3a3b26",8);ink(c,"#a28f51",2);
   ellipse(c,j*31-17,h-8,21,9,"#54aa74",j*.62);
  }
  for(let j=0;j<5;j++)ellipse(c,0,46-j*10,93+j*3,28,j%2?"#6a4532":"#8b6135");
  for(let j=-2;j<3;j++)ellipse(c,j*42,16+10*cos(j),22,19,j%2?"#4e6527":"#5a8b34");
  ellipse(c,0,0,103,32,"#b98e59");ellipse(c,0,-3,94,28,"#e1c077");
  for(let j=0;j<5;j++)ring(c,0,-3,11+16*j,3+5*j,"#926036",1.8);
  for(let j=0;j<4;j++)flower(c,68+34*cos(j*2),9+17*sin(j),7+j,j%2?"#ffd272":"#dbfff6");
  c.restore();
 }
 if(id===2){
  const cold=w.cold(i)||i<=w.checkpoint,blue=ice;
  c.save();c.translate(x,y);halo(c,cold?1:2,0,11,133,cold?.63:.92);
  ellipse(c,0,33,109,28,"#541b2ba4");
  for(let j=3;j>=0;j--){
   c.beginPath();
   for(let z=0;z<9;z++){
    const a=z*T/9;
    c.lineTo(cos(a)*(92+j*3),sin(a)*34+j*9);
   }
   c.closePath();c.fillStyle=j?"#3e334a":cold?"#567fa1":"#9c4440";c.fill();
   ink(c,!j?(cold?blue:"#ffb451"):j===2?"#211c2a":"#62404b",2.8);
  }
  for(let j=0;j<6;j++){
   const a=j*2.47;
   c.beginPath();c.moveTo(85*cos(a),31*sin(a));c.lineTo(56*cos(a+.19),21*sin(a));c.lineTo(20*cos(a),8*sin(a));
   ink(c,cold?blue:"#ffe181",2.4);
   if(!cold)gem(c,64*cos(a),29*sin(a)-11,6-2*sin(w.t*5+j),"#fff3bc");
  }
  if(hot)chart(c,0,-81,cold?"可跃进":"熔岩",cold,104);
  c.restore();
 }
 if(hot)ring(c,x,y,98+8*sin(w.t*5),36+5*sin(w.t*5),w.id===2&&!w.cold(i)?cherry:gold,3.6);
 if(i%3===0&&i>0&&i<w.goal)post(c,w,6,x,y-1,138);
}
function crossings(c,w){
 const {id,t,progress}=w;
 if(id===1)canopy(c,w);
 for(let i=0;i<w.nodes.length;i++){
  const n=w.nodes[i],x=n.x,y=n.y,lit=i<=progress,hot=i===progress+1;
  if(x<w.cam-153||x>w.cam+1580)continue;
  if(id===0||id===4){
   const a=w.nodes[i-1];
   if(a&&i>=progress)for(let j=1;j<12;j++){
    const u=j/12,h=sin(t*2+i+j);
    gem(c,a.x+(x-a.x)*u,a.y+(y-a.y)*u,hot?4+h:2.4,hot?pearl:"#ffecb76a");
   }
   const lamp=id===0;
   if(lamp){
    const bob=4*sin(t*1.8+i);
    ring(c,x,y+10,63+8*cos(i+t*2),14,"#ffe1d5bd",2.5);
    if(i&&!(lit&&w.done&&i===w.goal)){
     ellipse(c,x,y+3,36,13,"#53374cdb");ellipse(c,x,y,36,12,"#ffe8a4");ellipse(c,x,y,32,9,"#924449");
     post(c,w,1,x,y+bob,121);
     if(hot||lit)halo(c,2,x,y-71,89,lit?.85:.39);
     for(let j=0;j<4;j++)flower(c,x+39*cos(j*1.57),y+11*sin(j*1.57),6+j,j%2?"#ffa6ba":pearl);
     if(hot)chart(c,x,y-147,"F　点灯",true,104);
    }
   }else{
    ellipse(c,x,y,86,75,"#54334742");
    sigil(c,x,y,78,1,lit?0:2,t*.4);
    post(c,w,i%3===0?6:8,x,y-12,123);
    if(i%3===0&&!w.done)chart(c,x,y-151,"避风驿",hot,93);
   }
   if(hot)halo(c,lamp?2:0,x,y,78,.97);
  }else platform(c,w,i,n,lit,hot);
 }
}
function mirrors(c,w){
 const {p,t,shade,mirror:m}=w;
 for(let j=0;j<2;j++){
  const n=m[j],id=j?1:2,lit=j?shade.frozen:shade.frozen&&hypot(n.x-p.x,n.y-p.y)<62;
  sigil(c,n.x,n.y,67,.43,id,t);
  halo(c,id,n.x,n.y,106,lit?.87:.42);
  if(!w.done){
   gem(c,n.x,n.y-9,23,j?ice:gold);
   chart(c,n.x+98,n.y-44,j?lit?"已定影":"月盘":"日盘",lit,98);
  }
 }
 if(!w.done){
  c.save();c.setLineDash([8,7]);line(c,p.x,p.y+11,shade.x,shade.y-9,"#e1fdffab",2.4);c.restore();
  c.save();c.globalAlpha=.64;c.translate(shade.x,shade.y);c.scale(1,-1);
  w.api.hero(c,0,0,102,p.face,p.run&&!shade.frozen?"walk":"idle",p.phase,heroReflect);
  c.restore();
  ring(c,shade.x,shade.y,53,14,shade.frozen?mint:ice,2.2);
 }
}
function sky(c,w){
 const {t,answer,pads,sequence}=w;
 sigil(c,720,496,274,.65,3,t*.104);
 for(let i=0;i<4;i++){
  const a=pads[i],hot=w.lit===i||w.kick>0&&w.rune===i;
  line(c,720,499,a.x,a.y,"#abcaef9e",3);
  ellipse(c,a.x,a.y,88,42,"#14244fbf");
  ring(c,a.x,a.y,83,40,hues[i],2);
  sigil(c,a.x,a.y,79,.44,i,-t*.3);
  halo(c,i,a.x,a.y-58,hot?157:91,hot?1:.34);
  if(hot){
   boltColumn(c,a.x,a.y,hues[i]);
   ring(c,a.x,a.y,104,48,pearl,3.4);
  }
  post(c,w,8,a.x,a.y-5,hot?141:108);
  chart(c,a.x,a.y+18,direction[i]+"　"+shapes[i],hot,106);
 }
 if(!w.done){
  rect(c,957,124,438,66,dark,"#e4cc91");
  caption(c,"星序",979,165,font,gold,"left");
  for(let j=0;j<sequence.length;j++){
   const done=j<answer,which=sequence[j];
   const x=1079+59*j;
   rect(c,x-22,135,44,43,done?hues[which]:"#16254a",gold,13);
   caption(c,done?direction[which]:"✦",x,164,font,done?dark:pearl);
  }
 }
}
function boltColumn(c,x,y,ink0){
 for(let i=-2;i<3;i++)line(c,x+i*19,y-9,x+i*37,y-136,ink0+"99",2.6);
 gem(c,x,y-139,23);
}

function boat(c,w,x,y,front){
 c.save();c.translate(x,y);c.rotate(.019*sin(2.84*w.t));
 if(!front){
  ellipse(c,0,16,121,19,"#24335396");
  ellipse(c,0,-6,104,22,"#522f2e");ellipse(c,0,-7,98,19,"#ca8354");
  for(let i=-3;i<=3;i++)line(c,i*24,-21,i*24,8,"#965738",3.1);
  for(let j=0;j<3;j++){
   const f=(j/3+.94*w.t)%1;
   c.save();c.globalAlpha=1-f;
   ring(c,0,17,82+f*83,14+22*f,ice,2);c.restore();
  }
 }else{
  c.beginPath();c.moveTo(-106,-14);c.quadraticCurveTo(0,34,125,-27);c.quadraticCurveTo(101,21,69,27);
  c.quadraticCurveTo(5,37,-72,26);c.quadraticCurveTo(-110,19,-106,-14);c.closePath();
  c.fillStyle="#6a3535";c.fill();ink(c,"#462437",4);
  c.beginPath();c.moveTo(-105,-11);c.quadraticCurveTo(0,37,122,-23);ink(c,"#ffe7ae",3.5);
  c.beginPath();c.moveTo(-100,-4);c.quadraticCurveTo(0,48,112,-12);ink(c,"#db865b",3.4);
  for(let j=0;j<3;j++)gem(c,32+j*15,19-j*2,j===1?8:5);
  prop(c,w,10,85,3,59);
  const rx=-74+31*sin(w.t*2.7);
  line(c,-13,-33,rx,45,"#573436",6);line(c,-13,-33,rx,45,gold,2.8);
  ellipse(c,rx-1,44,7,19,"#864233",.54);
  ring(c,rx,48,19,5,ice,1.8);
 }
 c.restore();
}
function cast(c,w){
 const {api,id,p,actor,t}=w;
 let x=p.x,y=p.y;
 if(w.fall){y+=145*(1-w.fall/.52)**2;}
 if(!id)y+=4*sin(t*3);
 if(id===5&&w.kick>0){
  const a=w.pads[w.rune],k=sin(PI*w.kick/.36);
  x+=(a.x-x)*k*.615;y+=(a.y-y)*k*.615;
 }
 if(w.done){
  const n=w.chest;
  const base=n.x+(id===0?-64:103);
  halo(c,2,base,n.y-59,117);
  post(c,w,7,base,n.y-6,102);
  chart(c,base,n.y-135,"F  开启",true,102);
 }
 const buddy=w.guide,h=w.id===5?123:134;
 const dx=buddy===3?-111:-92;
 if(id===0)boat(c,w,x,y,false);
 if(id===4&&w.shelter&&w.wind>2.93){
  halo(c,0,x,y-58,149,.75);ring(c,x,y-58,109,109,mint,2);
 }
 if(w.pulse>0)ring(c,x,y,146-156*w.pulse,53-55*w.pulse,gold,2.3);
 if(w.target){
  const a=w.target;
  c.save();c.globalAlpha*=.87;
  ring(c,a.x,a.y,29+5*sin(t*4),11,pearl,2);
  gem(c,a.x,a.y-24,12,gold);c.restore();
 }
 c.save();c.globalAlpha*=w.fall?min(1,w.fall*2.8):1;
 const act=!!w.jump||w.kick>0;
 actor.pace=p.run;actor.jump=p.air;actor.shadow=id>0&&!act;
 if(act&&id===1)actor.pace=.22;
 const px=x+(id?dx:-72),py=y+(id?16:-25)-sin(t*2.44)*6;
 if(id===2&&w.frost){
  for(let i=0;i<6;i++){
   const f=(t*1.66+i/6)%1;
   const a=w.next;
   if(a)gem(c,px+(a.x-px)*f,py+(a.y-py)*f-77*sin(f*PI),9,ice);
  }
 }
 api.pet(c,buddy,px,py,81,p.face,act?"attack":p.run?"walk":"idle",act?p.air:p.phase,id===4?plain:heroReflect);
 api.hero(c,x,y+h*.39*sin(p.air*PI),h,p.face,act?"jump":p.run&&id?"walk":"idle",act?p.air:p.phase,actor);
 if(!id)boat(c,w,x,y,true);
 c.restore();
 if(id===4&&!w.done&&w.wind>2.38&&!api.lite){
  c.save();c.globalAlpha*=w.danger?1:sat((w.wind-2.38)*.37);
  c.fillStyle="#e5ae592d";c.fillRect(w.cam,0,1440,810);
  for(let j=0;j<78;j++){
   const xx=1665-((t*(1067+90*(j%5))+j*521)%1820)+w.cam,yy=198+(j*211)%541+5*sin(t*7+j);
   line(c,xx,yy,xx-87-12*(j%7),yy+13,j%2?"#fff4c783":"#cb914e7c",2.5);
  }
  c.restore();
 }
 for(const q of w.particles)if(q.age>0){
  gem(c,q.x,q.y,9*q.age/q.life,q.ink);
 }
}
const callHints=["点亮花灯","抓住长藤","玄武凝冰","合拢日月","前往石碑","重听星序"];
const movementHints=["WASD","摆渡","起跳","WASD","WASD","星台"];
const jumpHints=["加速","摆荡","跃进","定住倒影","冲刺","重听"];
function hud(c,w){
 const {id,t,done}=w;
 rect(c,25,23,382,108,dark,gold,20);
 caption(c,"星轨秘藏　·　"+zones[id][0],52,58,small,gold,"left");
 caption(c,pathNames[id],51,105,serif,pearl,"left");
 caption(c,headlines[id]+"  "+w.progress+" / "+w.goal,378,102,font,palette[id],"right");
 rect(c,1067,25,347,71,dark,gold,20);
 caption(c,"最近路标 "+w.checkpoint+" 　  Esc  离开",1240,67,font,pearl);
 if(id===4&&!done){
  rect(c,456,24,527,75,dark,gold,17);
  const ink0=w.danger?cherry:w.wind>2.7?gold:mint;
  const label=w.danger?"沙暴　·　停在石碑旁":w.wind>2.7?"起风了，寻找掩护":"穿过沙海";
  caption(c,label,717,61,font,ink0);
  rect(c,493,73,452,8,"#595974");rect(c,493,73,452*w.wind/4.86,8,ink0);
  gem(c,493+452*3.49/4.86,77,13);
 }else if(id===1&&w.jump&&!w.jump.release){
  const m=w.jump;
  rect(c,456,24,528,74,dark,gold,17);
  caption(c,w.canLand?"空格　现在松手":"等游标进入金色区域",720,60,font,w.canLand?gold:pearl);
  rect(c,487,73,460,8,"#5b728b");rect(c,487+460*.74/1.14,73,460*.4/1.14,8,gold);
  gem(c,487+460*m.age/(m.total*1.14),77,14);
 }else if(id===5&&!done){
  rect(c,502,30,436,63,dark,gold,18);
  caption(c,w.echo?"留心亮起的星台":"用 WASD 或点击星台回应",720,70,font,w.echo?pearl:mint);
 }
 rect(c,25,724,865,62,dark,"#ffe09aca",17);
 caption(c,done?"宝匣":movementHints[id],91,762,font,gold);
 caption(c,done?"路已打通。打开宝匣，回到来时的路。":w.messageTime?w.message:routes[id],160,763,font,w.messageTime?gold:pearl,"left");
 let j=jumpHints[id],f=callHints[id];
 if(id===1&&w.jump)j=f="松手";
 if(id===3&&w.shade.frozen)j="解除定影";
 if(w.cool)if(id===2)f="冷却 "+w.cool.toFixed(1);else j="冷却 "+w.cool.toFixed(1);
 if(done)j=f="打开宝匣";
 rect(c,915,724,244,62,dark,palette[id],17);rect(c,1178,724,234,62,done?gold:dark,gold,17);
 caption(c,"空格　"+j,1037,762,font,palette[id]);caption(c,"F　"+f,1295,762,font,done?dark:gold);
}
export function paintPath240(c,w){
 c.save();c.lineCap="round";c.lineJoin="round";c.textBaseline="alphabetic";
 surface(c,w);
 c.save();c.translate(-w.cam,0);
 if(w.id===3)mirrors(c,w);else if(w.id===5)sky(c,w);else crossings(c,w);
 cast(c,w);
 c.restore();hud(c,w);
 c.restore();
}
