import {drawRide219} from "./ride219.js";
import {ranges} from "./wyrmBattle221.js";
const {PI,min,max,sin,cos,atan2,hypot}=Math;
const TAU=PI*2,cream="#fff5db",ice="#99f9ff",salmon="#ff7b68",auric="#ffcf87";
const hues=[ice,auric,"#ff4b78","#7041f6","#8958e1"];
const name=["左翼","右翼","左晶","星冠","右晶","星核"];
const dash=[16,11],solid=[];
let art;
function layer(width,height){
 const a=document.createElement("canvas");a.width=width;a.height=height;return a;
}
function slice(im,x,y,w,h){
 const a=layer(w,h);
 a.getContext("2d").drawImage(im,x,y,w,h,0,0,w,h);return a;
}
function joint(im,path,x,y,r){
 // The socket remains on the parent; the detached piece always rotates
 // about the original centre of its socket in master space.
 const part=layer(im.width,im.height),c=part.getContext("2d"),m=im.getContext("2d");
 const shape=new Path2D(path);
 c.clip(shape);c.drawImage(im,0,0);
 m.save();m.clip(shape);m.clearRect(0,0,im.width,im.height);m.restore();
 m.save();m.beginPath();m.arc(x,y,r,0,TAU);m.clip();m.drawImage(part,0,0);m.restore();
 return {part,x,y};
}
function hinge(c,b,a,v=0){
 c.save();c.translate(b.x,b.y+v);c.rotate(a);
 c.drawImage(b.part,-b.x,-b.y);c.restore();
}
function halo(color){
 const im=layer(320,320),c=im.getContext("2d"),g=c.createRadialGradient(160,160,0,160,160,160);
 g.addColorStop(0,"#fffbea");g.addColorStop(.105,color+"e7");g.addColorStop(.34,color+"84");
 g.addColorStop(.61,color+"35");g.addColorStop(1,color+"00");c.fillStyle=g;c.fillRect(0,0,320,320);return im;
}
function tint(src,mode){
 const im=layer(1536,864),c=im.getContext("2d");
 c.drawImage(src,0,0,1536,864);
 if(mode===3){c.fillStyle="#b921524f";c.fillRect(0,0,1536,864);}
 const g=c.createRadialGradient(768,394,113,768,394,968);
 g.addColorStop(0,mode===3?"#972f715e":"#1c365b00");
 g.addColorStop(1,mode===3?"#140a2cf7":"#150f47f7");
 c.fillStyle=g;c.fillRect(0,0,1536,864);
 return im;
}
export function prepareWyrm(a){
 const im=a.wyrm221;
 if(art?.source===im)return;
 const body=slice(im,0,0,610,606);
 const head=joint(body,"M0 0H610V166L438 183L385 158L363 137L343 161L332 198L314 222L293 192L280 159L248 141L198 181L0 181Z",314,138,72);
 const jaw=joint(head.part,"M276 127L295 148L315 162L334 148L349 127L341 185L316 225L286 194Z",313,172,24);
 const tail=joint(body,"M272 441L316 478L358 435L388 546L365 599L189 603L193 522L271 521Z",317,467,43);
 const wing=slice(im,621,0,633,575),claw=slice(im,0,610,612,644);
 const crystal=slice(im,638,583,616,671);
 const blades=hues.slice(0,3).map(col=>{
  const img=layer(480,96),c=img.getContext("2d");
  const g=c.createLinearGradient(0,0,480,0);
  g.addColorStop(0,col+"00");g.addColorStop(.57,col+"55");g.addColorStop(.9,col+"c5");g.addColorStop(1,cream);
  c.fillStyle=g;
  c.fill(new Path2D("M0 48Q365 39 427 22L480 48L426 74Q352 58 0 48"));
  c.fillStyle=cream;c.fill(new Path2D("M76 48L431 43L480 48L426 53Z"));
  return img;
 });
 art={source:im,body,head,jaw,tail,wing,claw,crystal,blades,
  sky:tint(a.air220,1),deck:tint(a.wyrmBack221,2),plunge:tint(a.storm220,3),lights:hues.map(halo)};
}
function light(c,x,y,r,id,opacity){
 c.save();c.globalCompositeOperation="lighter";c.globalAlpha*=opacity;
 c.drawImage(art.lights[id],x-r,y-r,r*2,r*2);c.restore();
}
function ring(c,x,y,r,col,width,start=0,end=TAU){
 c.beginPath();c.arc(x,y,r,start,end);
 if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke();}
 else{c.fillStyle=col;c.fill();}
}
function star(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();c.moveTo(x,y-r);
 c.quadraticCurveTo(x+2,y-2,x+r*.8,y);c.quadraticCurveTo(x+2,y+2,x,y+r);
 c.quadraticCurveTo(x-2,y+2,x-r*.8,y);c.quadraticCurveTo(x-2,y-2,x,y-r);c.fill();
}
function line(c,x1,y1,x2,y2,col,width){
 c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
}
function rune(c,x,y,t,r,col,opacity=1){
 c.save();c.globalAlpha*=opacity;c.translate(x,y);c.rotate(t);
 ring(c,0,0,r,col,1.1);
 c.setLineDash(dash);ring(c,0,0,r-7,col,2.3);c.setLineDash(solid);
 for(let i=0;i<6;i++){
  c.rotate(TAU/6);star(c,0,r,i%2?9:15,col);
  line(c,0,r*.78,r*.67,-r*.39,col,1.1);
 }
 c.restore();
}
function drawWyrm(c,w,t,lite){
 const wind=w.hazard?.kind==="beam",jet=wind&&w.hazard.age>=w.hazard.lead;
 const roar=jet?1:wind?.58:0;
 const x=w.x,y=w.y,s=w.scale;
 const bob=sin(t*2.75);
 for(let i=0;i<2;i++){
  const side=i?1:-1,o=w.wings[i];
  c.save();c.translate(o.ax,o.ay);c.scale(side,1);c.rotate(o.turn);c.scale(o.sx,o.sy);
  c.globalAlpha*=1-.34*o.fall;c.drawImage(art.wing,-44,-412);
  if(!lite&&o.hp)light(c,346,-186,143,2,.34+.11*bob);
  if(!lite&&o.flash)light(c,353,-183,200,0,o.flash*4);
  c.restore();
 }
 c.save();c.translate(x,y);c.scale(s,s);
 c.translate(-313,-295);
 if(!lite)hinge(c,art.tail,sin(t*2.1)*.26);else hinge(c,art.tail,0);
 c.drawImage(art.body,0,0);
 for(let i=0;i<2;i++){
  const side=i?1:-1,f=sin(t*2+side*.8);
  c.save();
  c.translate(313+side*161,314);
  c.scale(-side,1);
  c.rotate(-.14+f*.127-.16*roar);
  c.scale(.395+roar*.082,.395+roar*.082);
  c.drawImage(art.claw,-365,-123);c.restore();
 }
 const tilt=lite?0:sin(t*1.61)*.047;
 const aim=wind?max(-.23,min(.23,(w.hazard.aim-PI/2)*.32)):0;
 c.save();c.translate(314,138+8*bob+roar*6);
 c.rotate(tilt+aim);c.translate(-314,-138);
 c.drawImage(art.head.part,0,0);hinge(c,art.jaw,0,1.5*bob+roar*6);
 if(!lite){
  light(c,313,156,66+roar*74,2,wind?.9:.32+.16*bob);
  light(c,284,93,34,2,.47);light(c,344,93,34,2,.47);
 }
 c.restore();
 if(!lite)light(c,313,295,w.phase===3?140:70,2,.41+.16*bob);
 c.restore();
 if(w.phase===3)rune(c,x,y,t*.81,76,auric,.57);
}
function deck(c,w,t,lite){
 c.save();c.translate(768,432);c.rotate(w.bank);c.scale(1.09,1.09);c.drawImage(art.deck,-768,-432);c.restore();
 for(const o of w.targets){
  const dim=o.hp?1:max(0,1-(w.age-o.down)*1.71);
  c.save();c.translate(o.x,o.y+70);c.scale(1,.36);
  rune(c,0,0,t,93,o.hp?salmon:ice,.73);c.restore();
  if(!dim)continue;
  c.save();c.translate(o.x,o.y+72);c.scale(dim,dim);
  if(!lite)light(c,0,-46,164,2,.38+.1*sin(t*4));
  c.rotate(sin(t*2.14+o.x)*.025);
  c.drawImage(art.crystal,-92,-176,184,200);c.restore();
  if(!lite&&o.flash)light(c,o.x,o.y,161,0,o.flash*4);
 }
}
function scene(c,w,t,lite){
 if(w.phase===2)deck(c,w,t,lite);
 else{
  c.drawImage(w.phase===1?art.sky:art.plunge,0,0,1536,864);
  if(w.phase===3){
   c.save();c.globalAlpha=.26;
   for(let i=0;i<5;i++){
    const r=(t*.62+i*.2)%1;
    if(r>.01)ring(c,768,420,101+715*r*r,"#ffa47d",1+9*r);
   }
   c.restore();
  }
  if(w.finish>.62){
   const f=min(1,(w.finish-.62)*1.33);
   c.save();c.translate(w.x,w.y);c.scale(1-.28*f*f,1-.28*f*f);c.translate(-w.x,-w.y);
   c.globalAlpha=1-f*f;
   drawWyrm(c,w,t,lite);c.restore();
   if(!lite)for(let i=0;i<42;i++){
    const u=(i*3.71)%TAU,r=(i*197%313+31)*(1+.87*f);
    star(c,w.x+cos(u)*r,w.y+sin(u)*r-f*114,13*sin(PI*f),i%2?auric:ice);
   }
  }else drawWyrm(c,w,t,lite);
 }
 if(!lite){
  const plunging=w.phase===3;
  for(let i=0;i<112;i++){
   const rate=1+(i%11)*.15,x=(457*i+31)%1536;
   const y=(t*(plunging?360:85)*rate+113*i)%980;
   if(plunging)line(c,x,912-y,x+(x-768)*.02,900-y-rate*24,"#ffd8ac82",1.5);
   else if(i%3)star(c,x,y-64,2.4*rate,i%2?cream:auric);
   else line(c,x,y-64,x+(x-768)*.013,y-39,"#e7fffd99",1.25);
  }
 }
}
function warning(c,w){
 const h=w.hazard;
 if(!h)return;
 const f=min(1,h.age/h.lead),hit=f===1;
 c.save();c.translate(h.x,h.y);
 c.globalAlpha=hit?max(0,1-(h.age-h.lead)*3):.74+.18*sin(h.age*14);
 const band=hit?"#ffc97dcb":"#d420456d",edge=hit?cream:"#ffb18f";
 if(h.kind==="beam"||h.kind==="sweep"){
  const beam=h.kind==="beam",start=beam?0:-1800,r=h.span;
  if(beam)c.rotate(h.aim);else c.transform(1,h.dir*.27,0,1,0,0);
  c.fillStyle=band;c.fillRect(start,-r,3600,r*2);
  for(let i=-1;i<=1;i+=2){
   line(c,start,i*r,1840,i*r,"#6b112c",6);
   line(c,start,i*r,1840,i*r,edge,3);
   line(c,start,i*r*(1-f),1840,i*r*(1-f),cream,hit?15:1.4);
  }
  if(hit){
   for(let i=0;i<21;i++){
    const x=start+(i*281+h.age*1495)%(1840-start);
    light(c,x,45*sin(i*1.9+h.age*20),92,2,.87);
   }
  }else{
   c.lineWidth=2;c.strokeStyle="#ffdcad";c.setLineDash(dash);
   c.beginPath();c.moveTo(start,0);c.lineTo(1840,0);c.stroke();
   light(c,0,0,67+f*99,2,.72);
  }
 }else if(h.kind==="shock"){
  ring(c,0,0,h.span,band,196);
  ring(c,0,0,h.span-98,edge,3);ring(c,0,0,h.span+98,edge,3);
  ring(c,0,0,h.span-98+196*f,cream,hit?17:2);
 }else for(let i=-1;i<=1;i++){
  const x=i*287,y=-i*65;
  ring(c,x,y,h.span,band);ring(c,x,y,h.span,"#8f0e35",5);ring(c,x,y,h.span,edge,2.7);
  rune(c,x,y,f,h.span*.79,edge,.63);ring(c,x,y,h.span*f,cream,2);
  if(hit){
   for(let j=2;j>=0;j--){
    c.strokeStyle=j===2?"#fd3978":j?auric:cream;
    c.lineWidth=j===2?32:j?18:7;c.beginPath();c.moveTo(x,y);
    for(let k=1;k<15;k++)c.lineTo(x+sin(k*264+78*i)*46+k*9,y-k*58);
    c.stroke();
   }
   light(c,x,y,230,2,1);
  }
 }
 c.restore();
}
function targets(c,w,t){
 const goal=w.hp?ranges[w.phase]:235;
 for(const o of w.targets){
  if(!o.hp&&w.hp)continue;
  const active=w.aim===o,open=active&&w.distance<=goal;
  const r=w.phase===3?68:53;
  const color=open?ice:auric;
  c.save();c.translate(o.x,o.y);
  if(active){
   c.save();c.rotate(t*.52);
   for(let i=0;i<4;i++){
    c.rotate(PI/2);
    line(c,0,-r-21,0,-r-3,"#401534",7);line(c,0,-r-21,0,-r-3,color,3);
    ring(c,0,0,r,"#2c1339",6,.21,PI/2-.21);ring(c,0,0,r,color,2.6,.21,PI/2-.21);
   }
   c.restore();
  }
  c.translate(0,-r-21);
  c.fillStyle="#131630dc";c.beginPath();c.roundRect(-64,-21,128,35,11);c.fill();
  c.fillStyle=color;c.font='bold 18px "Noto Serif CJK SC",serif';c.textAlign="center";
  c.fillText(!o.hp?"R · 终结":name[w.phase===1?o===w.wings[0]?0:1:w.phase===2?2+w.targets.indexOf(o):5],0,1);
  c.fillStyle="#52364d";c.fillRect(-49,6,98,4);c.fillStyle=color;c.fillRect(-49,6,98*o.hp/o.max,4);
  c.restore();
 }
 if(w.aim&&w.distance>goal){
  const p=w.p;
  c.save();c.translate(p.x,p.y);c.rotate(atan2(w.aim.y-p.y,w.aim.x-p.x));
  c.fillStyle=auric;c.strokeStyle="#674361";c.lineWidth=2;
  c.beginPath();c.moveTo(115,0);c.lineTo(91,-12);c.lineTo(97,0);c.lineTo(91,12);c.closePath();c.fill();c.stroke();
  c.restore();
 }
}
function hero(c,z,w,t,lite){
 const p=w.p;let x=p.x,y=p.y;
 if(w.finish){
  const f=w.finish/.62,u=min(1,f/.62),v=max(0,min(1,(f-.62)/.38));
  x=w.ox+(w.x-w.ox)*(1-(1-u)**2);
  y=w.oy+(w.y-228-w.oy)*(1-(1-u)**2)+v*v*288;
 }else if(w.roll>0&&!lite)light(c,x,y,133,0,.64);
 if(w.phase===1)drawRide219(c,w.saddle,x,y+82,1.12,lite,false,true);
 else{
  if(w.phase===3){y+=sin(t*4)*6;light(c,x,y+51,105,0,.45);}
  z.look.face=p.face;
  z.look.scale=w.phase===3?1.35:1.2;
  z.look.drawShadow=w.phase===2;
  z.rig.draw(c,x,y+(w.phase===3?68:54),z.look);
 }
 if(w.guard||w.hurt){
  const r=w.phase===1?110:76,cy=w.phase===1?y-15:y;
  ring(c,x,cy,r,w.hurt?"#f2416544":"#39beff1c");ring(c,x,cy,r,w.hurt?salmon:ice,2);
  if(!lite)for(let j=0;j<3;j++){
   const a=t*1.85+j*TAU/3;
   ring(c,x,cy,r-7,cream,2,a,a+.73);
   star(c,x+(r-7)*cos(a),cy+(r-7)*sin(a),8,cream);
  }
 }
 // Mark the centre used for the sweep, beam and thunder checks, even on a
 // large mount. Name tags are placed above the actual moving hit points.
 if(w.hazard&&!w.finish){ring(c,x,y,8,"#18243d",5);ring(c,x,y,8,cream,2);ring(c,x,y,3,ice);}
}
function strike(c,w,lite){
 const f=w.slash/(w.large?.31:.19);
 if(f>0){
  const dx=w.tx-w.startX,dy=w.ty-w.startY,d=hypot(dx,dy),k=max(42,d);
  c.save();c.translate(w.startX,w.startY);c.rotate(atan2(dy,dx));
  c.globalAlpha=f;c.globalCompositeOperation="lighter";
  if(w.phase===1){
   const id=w.ride;
   c.drawImage(art.blades[id===2?1:0],-5,-44,k+19,88);
   if(w.large&&!lite)for(let n=-1;n<=1;n+=2){
    if(id===0){
     c.beginPath();c.moveTo(0,0);c.bezierCurveTo(k*.49,n*155*f,k*.61,n*-158*f,k,0);
     c.lineWidth=5;c.strokeStyle="#4afecd";c.stroke();
    }else if(id===1){
     c.beginPath();c.moveTo(0,n*16);
     for(let j=1;j<15;j++)c.lineTo(k*j/15,n*(33+17*sin(j*3.5+f*8)));
     c.lineTo(k,0);c.strokeStyle="#b9cbff";c.lineWidth=4;c.stroke();
    }else if(id===2){
     for(let j=1;j<=2;j++){
      c.save();c.translate(0,n*j*43);c.rotate(-n*atan2(j*43,k));
      c.drawImage(art.blades[1],0,-22,k+12,44);c.restore();
     }
    }else{
     c.save();c.scale(.45,1);
     ring(c,k/.45*(1-f*.31+n*.11),0,31+45*(1-f),"#70cdff",5);c.restore();
    }
   }
  }else{
   c.translate(d,0);c.rotate(f*.85);c.scale(1,w.p.combo%2?-1:1);
   if(w.large)c.scale(1.32,1.32);
   c.fillStyle=w.large?"#ff84448e":"#4cafffbf";
   c.beginPath();c.moveTo(-120,-137);c.quadraticCurveTo(198,-76,-91,146);
   c.quadraticCurveTo(93,-53,-120,-137);c.fill();
   c.strokeStyle=cream;c.lineWidth=5;
   c.beginPath();c.moveTo(-120,-137);c.quadraticCurveTo(192,-69,-91,146);c.stroke();
  }
  c.restore();
  if(w.large)rune(c,w.tx,w.ty,f,20+140*(1-f),auric,f);
 }
 if(w.reserve){
  const v=1-w.wait/w.edge;
  light(c,w.p.x,w.p.y,v*(w.heavy?126:71),1,v*.63);
 }
 if(w.finish){
  const v=w.finish;
  if(v<=.62)rune(c,w.x,w.y,(1-v)*6,239-v*255,ice);
  else{
   const r=1-min(1,v-.62);
   c.save();c.globalAlpha=r;c.globalCompositeOperation="lighter";
   const g=min(1,(v-.62)*7);
   c.translate(w.x,w.y);
   const size=lite?38:76;
   c.drawImage(art.blades[1],-628,-size,1256,2*size);
   c.rotate(PI/2);
   c.drawImage(art.blades[0],-552,-size*(2-g),1050,2*size*(2-g));
   if(!lite)light(c,0,0,298,1,.75*r);
   c.restore();
   rune(c,w.x,w.y,v*.8,53+495*(1-r*r),auric,r);
   ring(c,w.x,w.y,97+665*(1-r*r),"#ffda85b0",12*r);
  }
 }
}
export function paintHunt(z){
 const {c,view,w,lite}=z,t=z.clock;
 const scale=min(view.width/1536,view.height/864);
 c.setTransform(1,0,0,1,0,0);
 c.drawImage(w.phase===1?art.sky:w.phase===2?art.deck:art.plunge,0,0,view.width,view.height);
 c.fillStyle="#0f123bcb";c.fillRect(0,0,view.width,view.height);
 c.save();c.translate(view.width/2,view.height/2);c.scale(scale,scale);
 c.beginPath();c.rect(-768,-432,1536,864);c.clip();
 let zoom=w.shift?sin(w.shift/1.08*PI)*.16:w.finish?.12*sin(w.finish/1.62*PI):0;
 zoom=1+(lite?0:zoom+.021);
 c.scale(zoom,zoom);c.translate(-768,-432);
 if(!lite&&w.shake>0)c.translate(sin(t*91)*28*w.shake,cos(t*119)*21*w.shake);
 if(z.mode==="won"){
  c.drawImage(z.world.assets.whale220,0,0,1536,864);
  const bob=sin(t*1.74);
  if(!lite){
   light(c,1155,114,387,1,.23+.09*bob);
   for(let j=0;j<85;j++){
    const u=(t*.19+j*.4821)%1;
    star(c,(341*j%1536)+sin(t+j)*24,880-u*905,(3+j%7)*sin(PI*u),cream);
   }
  }
  drawRide219(c,w.saddle,1050+cos(t*.59)*30,621+14*bob,2.25,lite,false,true);
  c.restore();return;
 }
 if(z.mode==="intro"){
  c.drawImage(art.sky,0,0,1536,864);
  c.save();c.translate(355,48);
  rune(c,w.x,w.y,-t*.11,333,cream,.48);drawWyrm(c,w,t,lite);c.restore();
  c.restore();return;
 }
 scene(c,w,t,lite);warning(c,w);
 if(!w.finish&&!w.shift)targets(c,w,t);
 hero(c,z,w,t,lite);strike(c,w,lite);
 c.save();c.globalCompositeOperation="lighter";
 for(let i=0;i<w.pool.length;i++){
  const a=w.pool[i];
  if(a.life<=0||lite&&i%4)continue;
  const f=a.life/a.max;c.globalAlpha=f;
  line(c,a.x,a.y,a.x-a.dx*.054*f,a.y-a.dy*.054*f,hues[a.hue],4*f);
  star(c,a.x,a.y,7*f,cream);
 }
 c.restore();
 if(w.hurt>0){
  c.strokeStyle="#ff614b";c.lineWidth=38;c.globalAlpha=w.hurt;c.strokeRect(0,0,1536,864);c.globalAlpha=1;
 }
 if(w.shift){
  const f=1-w.shift/1.08;
  c.fillStyle="#1a153b";c.globalAlpha=min(1,(sin(f*PI/2))**2*1.45);c.fillRect(0,0,1536,864);
  c.fillStyle=cream;c.textAlign="center";c.font='bold 40px "Noto Serif CJK SC",serif';
  c.fillText(w.phase===1?"双翼失衡　·　跃上龙脊":"星印解封　·　追入深空",768,452);
 }
 c.restore();
}
