import {drawSpirit} from "./spiritArt217.js";
import {cubSkin} from "./spirits217.js";
import {paintCub} from "./nianArt.js";
import {behindLumi} from "./motion.js";
import {coords,clamp,PI,TAU,visitor21,cast21,streetEvent} from "./riverWalk21.js";
import {PLACES,nightMarket} from "./tides21.js";
import {season21} from "./calendar21.js";
import {paintBackdropLight} from "./weather.js";
const {sin,cos,abs,min,max,exp}=Math;
const palette=["#ffbf59","#ffc29a","#ff7895","#afeaff","#cb9cff","#fefbd7"];
const lights=[];
export function bakeLights21(){
 if(lights.length)return;
 for(const color of palette){
  const b=document.createElement("canvas");b.width=b.height=96;
  const c=b.getContext("2d"),g=c.createRadialGradient(48,48,0,48,48,48);
  g.addColorStop(0,"#fffdea");g.addColorStop(.062,color);g.addColorStop(.24,color+"7f");
  g.addColorStop(.58,color+"27");g.addColorStop(1,color+"00");c.fillStyle=g;c.fillRect(0,0,96,96);
  lights.push(b);
 }
}
function glow(c,i,x,y,r){c.drawImage(lights[i],x-r,y-r,2*r,2*r);}
function cut(c,img,i,cols,rows,x,foot,w,roll=0,face=1){
 const sw=img.width/cols,sh=img.height/rows,h=w*sh/sw;
 c.save();c.translate(x,foot);c.rotate(roll);c.scale(face,1);
 c.drawImage(img,i%cols*sw+1,Math.floor(i/cols)*sh+1,sw-2,sh-2,-w*.5,-h,w,h);c.restore();
}
function disc(c,x,y,rx,ry,col){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();
}
function tag(c,x,y,label,main=false){
 c.save();c.font=(main?"bold 19px ":"17px ")+"sans-serif";const w=c.measureText(label).width+24;
 c.fillStyle=main?"#ffe2a5":"#211937e3";c.strokeStyle=main?"#fff1be":"#ffd6849e";
 c.beginPath();c.roundRect(x-w/2,y-15,w,30,10);c.fill();c.stroke();
 c.textAlign="center";c.textBaseline="middle";c.fillStyle=main?"#461e30":"#ffeac9";c.fillText(label,x,y+1);c.restore();
}
function marker(c,x,y,t){
 c.save();c.translate(x,y+5*sin(3*t));c.strokeStyle="#fffadd";c.lineWidth=2;c.fillStyle="#ffc447";c.shadowBlur=12;c.shadowColor="#f87714";
 c.beginPath();c.moveTo(0,10);c.lineTo(-9,-1);c.lineTo(0,-14);c.lineTo(9,-1);c.closePath();c.fill();c.stroke();c.restore();
}
// One deterministic launch contains an ascending tail, a drag-limited shell and delayed glitter.
function shell(c,age,x,y,size,id,lite){
 if(age<-.59||age>2.8)return;
 c.save();c.globalCompositeOperation="lighter";
 if(age<0){
  for(let j=0;j<12;j++){
   const v=age-j*.012;c.globalAlpha=1-j/12;glow(c,0,x+sin(v*11)*2,y+size*(-v*1.4+v*v*3),12-j*.7);
  }
 }else{
  const fade=Math.min(1,(2.8-age)*.72);
  const total=lite?36:132;
  const r=size*(1-exp(-2.25*age)),drop=size*.149*age*age;
  c.globalAlpha=(lite?.2:.64)*exp(-5*age);
  glow(c,id,x,y,1.7*size);
  for(let i=0;i<total;i++){
   const a=2.39996*i+id,l=1-2*i/total,fr=Math.sqrt(1-l*l)*(i%6===0?.57:1),dx=fr*cos(a),dy=fr*sin(a);
   const ax=x+dx*r+age*7,ay=y+dy*r+drop;
   c.globalAlpha=fade*(.67+.32*cos(age*(13+i%5)+i));
   const inner=i%6===0?5:id;
   c.strokeStyle=palette[inner];c.lineWidth=size*.009;
   const tail=.045+age*.024;
   c.beginPath();c.moveTo(ax,ay);c.lineTo(ax-dx*tail*(size-r)*2.4,ay-dy*tail*(size-r)*2.4-tail*.3*size*age);c.stroke();
   glow(c,inner,ax,ay,size*(.045+.02*cos(i)));
  }
 }
 c.restore();
}
export function fireworks(c,t,width,height,lite=false,full=false){
 const cadence=full?.71:1.94,idx=Math.floor(t/cadence);
 for(let j=idx-(full?4:1);j<=idx+1;j++){
  if(j<0)continue;
  const x=width*(.54+.34*Math.sin(j*4.18+.6)),y=height*(.09+(full?.157:.06)*(1+cos(j*1.87)));
  shell(c,t-j*cadence,x,y,Math.min(height,width)*(full?.22:.1)*(1+.26*sin(j*6.9)),j%5,lite);
 }
}
// Reflected sky is sampled as narrow horizontal water bands. The shoreline stays still.
function mirror(c,bg,t,lite){
 const scale=bg.width/1800,k=bg.height/1200;
 for(let y=1092;y<1200;y+=lite?6:3){
  const f=y-1092,dy=lite?6:3;
  c.drawImage(bg,16*scale,(y+sin(.35*f+t)*2)*k,1768*scale,dy*k,16+sin(.43*f+t*2)*3,y,1768,dy);
 }
 c.save();c.globalCompositeOperation="lighter";
 for(let j=0;j<(lite?8:43);j++){
  const x=(j*189.47+t*7)%1700+50,y=1110+(j*33.49)%82;
  c.globalAlpha=.3+.21*sin(t*2+j*23);
  disc(c,x,y,3+4*abs(sin(t+j)),.8,"#ffce84");
 }
 c.restore();
}
function environment(c,w,dt){
 const {assets:a,t,lite,s}=w,sz=season21(s),watch=cast21(s);
 c.drawImage(a.quay21,0,0,1800,1200);
 mirror(c,a.quay21,t,lite);
 paintBackdropLight(c,w.sky,1800,1200,watch===4?.28:watch===5?.66:1);
 if(watch>=4)fireworks(c,t,1800,1030,lite,false);
 for(let i=0;i<8;i++){
  const x=coords[i][0],y=coords[i][1],side=i>=4,width=side?249:322;
  disc(c,x,y-15,width*.48,19,"#1e163c67");
  cut(c,a.facades21,i,4,2,x,y,width);
  if(watch>=4){
   c.save();c.globalCompositeOperation="lighter";c.globalAlpha=.57+.08*sin(t*3+i);glow(c,0,x,y-64,87);c.restore();
  }
 }
 for(const q of w.locals){
  q.ease=1-exp(-dt*5);visitor21(q,watch,t);
  if(!q.show)continue;
  disc(c,q.x,q.y,26,7,"#160f354f");
  if(Math.abs(q.x-w.p.x)<76&&Math.abs(q.y-w.p.y)<90)continue;
  cut(c,a.friends21,q.frame,3,3,q.x,q.y-q.bob,85,.024*cos(t*5+q.id),q.side);
  if(w.wet)cut(c,a.stalls21,6,4,3,q.x+25,q.y-48-q.bob,83,.055*sin(t*3+q.id));
 }
 if(w.wet&&!lite){
  c.save();c.strokeStyle="#c6eaff81";c.lineWidth=1.5;
  for(let i=0;i<98;i++){
   const x=(i*293.75-t*62%1800+1800)%1800,y=(i*521.89+t*614)%1200;
   c.beginPath();c.moveTo(x,y);c.lineTo(x-2,y+15);c.stroke();
   if(i<28){
    const p=(t*1.4+i*.76)%1;
    c.globalAlpha=.6*(1-p);c.beginPath();c.ellipse(i*343%1550+140,490+482*abs(cos(i*33)),22*p,6*p,0,0,TAU);c.stroke();c.globalAlpha=1;
   }
  }c.restore();
 }
 if(!lite&&watch<4&&w.sky.weather==="clear"){
  c.save();c.globalCompositeOperation="screen";c.globalAlpha=.065;
  for(let j=0;j<6;j++){
   c.fillStyle="#fff1b4";const left=210+j*287+14*cos(t*.7+j);
   c.beginPath();c.moveTo(left,0);c.lineTo(left+40+32*sin(j),0);c.lineTo(left-320,1150);c.lineTo(left-484,1150);c.fill();
  }c.restore();
 }
 for(let i=8;i<20;i++){
  const x=coords[i][0],y=coords[i][1];
  if(i===8+w.companion&&w.companion>=0&&w.near!==i&&w.goal!==i){
   cut(c,a.stalls21,7,4,3,x,y,76);
   continue;
  }
  if(i<=10||i===16||i===18){
   disc(c,x,y,32,7,"#1b143985");
   const n=i===15?6:i===16?5:i===18?7:i-8;
   cut(c,a.friends21,n,3,3,x,y+(i===16?2*sin(t*3):0),i===16?76:125,.016*sin(t+i));
  }else{
   const n=i===11?0:i===12?1:i===13?2:i===14?5:i===15?3:i===19?5:4;
   disc(c,x,y-4,52,9,"#21122a77");
   if(i===15&&!nightMarket(s))c.globalAlpha=.63;
   cut(c,a.stalls21,n,4,3,x,y,i===11||i===13||i===15?134:102);
   c.globalAlpha=1;
   if(i!==17){
    c.save();c.globalCompositeOperation="lighter";c.globalAlpha=.6+.12*sin(t*3+i);glow(c,i%5,x,y-55,51);c.restore();
   }
  }
 }
 for(let j=0;j<(lite?12:72);j++){
  const x=60+(j*176.3+t*9+20*sin(t*.9+j))%1680,y=50+(j*351.43+t*(sz===1?7:20))%1090;
  if(sz===1||watch>3){c.globalAlpha=.5+.42*sin(t*1.7+j);glow(c,0,x,y,9);}
  else disc(c,x,y,sz===3?2:4,1.75,sz===0?"#ffbad6":sz===2?"#ffb774":"#ffffffce");
 }
 c.globalAlpha=1;
 if(w.companion>=0&&w.near!==w.companion+8&&w.goal!==w.companion+8){
  const p=w.p;
  const dir=p.x<453?1:p.x>1350?-1:w.near>=8&&w.near<=10?Math.sign(p.x-coords[w.near][0])||1:p.face;
  const target=clamp(p.x+dir*113,315,1500);
  w.allyX+=(target-w.allyX)*(1-exp(-dt*4));w.allyY+=(p.y-35-w.allyY)*(1-exp(-dt*4));
  cut(c,a.friends21,w.companion,3,3,w.allyX,w.allyY-(p.run?4*abs(sin(t*8)):0),119,.019*sin(t*5));
 }
}
function inside(c,w){
 const {room:i,t,assets:a}=w,b=i<4?a.rooms21:a.halls21;
 const u=b.width*.5,v=b.height*.5;
 c.drawImage(b,i%2*u+2,Math.floor(i%4/2)*v+2,u-4,v-4,0,0,1800,1200);
 disc(c,900,410,58,14,"#26162d69");cut(c,a.folk2,[3,5,11,0,7,10,1,6][i],4,3,900,412,178,.019*sin(t*2));
 marker(c,900,202,t);tag(c,900,433,"柜台 · "+PLACES[i],true);
 tag(c,900,990,"↓  回到花火长街");
 if(i===2)paintCub(c,a,1,2,1100,478,100,1,t,w.lite);
 if(i===7)for(let j=0;j<25;j++){disc(c,500+j*42,80+((j*97-t*24)%300+300)%300,3,3,"#baf4ff94");}
 if(i===0)for(let j=0;j<18;j++)glow(c,5,610+j*36,220+48*sin(j+t),20);
}
function trail(c,w){
 const {p,t,assets:a}=w;
 if(w.aim){
  c.save();c.setLineDash([4,16]);c.lineDashOffset=-t*46;
  c.strokeStyle="#ffe1a9c9";c.lineWidth=4;c.lineCap="round";c.beginPath();c.moveTo(p.x,p.y);c.lineTo(...w.aim);c.stroke();c.restore();
 }
 if(w.quiet>2&&w.quiet<8&&!w.wet&&w.room<0&&!v.asleep){
  const x=p.x+115*cos(t*2),y=p.y+72*sin(3*t)-57;
  glow(c,2,x,y,24);
  cut(c,a.stalls21,10,4,3,x,y+10,25+9*sin(t*13),.28*sin(t*7));
 }
 if(w.scene==="disc"){
  c.save();c.translate(w.discX,w.discY-44);c.rotate(t*8);disc(c,0,0,23,9,"#61f9fa");disc(c,0,-1,17,6,"#147ba6");c.restore();
 }
}
function companion(c,w){
 const {cub:v,t,assets:a}=w;
 if(v.asleep)tag(c,v.x,v.y-78,"Zz");
 else if(w.room===3&&w.quiet>3)tag(c,v.x,v.y-82,"只尝一口……");
 paintCub(c,a,w.s.nian.bond>=90?2:1,v.asleep?2:v.run?(v.phase<.46?3:4):0,v.x,v.y,105,v.dir,t,w.lite,v.hop*.09,cubSkin(w.s));
}
export function paintWalk21(w,dt){
 const {c,canvas,p,room,assets:a,t}=w,l=w.canvas.width,h=canvas.height;
 const sc=max(l/1700,h/1070),wide=l/sc,tall=h/sc;
 const tx=clamp(p.x-wide*.5,0,1800-wide),ty=clamp(p.y-tall*.54,0,1200-tall);
 const easing=w.cut?1:1-exp(-dt*8);w.cut=false;
 w.x+=(tx-w.x)*easing;w.y+=(ty-w.y)*easing;
 w.x=clamp(w.x,0,1800-wide);w.y=clamp(w.y,0,1200-tall);w.scale=sc;
 c.setTransform(sc,0,0,sc,-w.x*sc,-w.y*sc);
 if(room<0)environment(c,w,dt);else inside(c,w);
 const rig=w.rig,behind=behindLumi(w.cub,p,w.look.scale);
 trail(c,w);
 drawSpirit(c,w.spirit,w.s,p,t,w.lite,1.17);
 if(behind)companion(c,w);
 rig.update(p,dt,w.look.appearance,true,w.cub.x<p.x?-1:1,false,room<0?w.sky:null);
 w.look.face=p.face;rig.draw(c,p.x,p.y,w.look);
 if(!behind)companion(c,w);
 if(room<0){
  for(let j=0;j<20;j++){
   const close=j===w.near,target=w.goal===j;
   if(!close&&!target&&j>=16&&streetEvent(w.s)!==j)continue;
   const x=coords[j][0],y=coords[j][1]-(j<8?54:j===16?87:j<11||j===18?130:j===11||j===13||j===15?143:107);
   // Let the label give way to the face, including the mission marker.
   const proximity=max(0,min(1,(134-abs(x-p.x))/50,(p.y-y+64)/55,(y-p.y+181)/49));
   const ty=y-(y-p.y+162)*proximity*proximity*(3-2*proximity);
   if(target)marker(c,x,ty-31,t);
   tag(c,x,ty,j===15&&!nightMarket(w.s)?"夜摊 · 19 时":PLACES[j],target||close);
  }
 }
 c.resetTransform();
 if(w.flash>0){c.fillStyle="#161433";c.globalAlpha=min(1,w.flash*3);c.fillRect(0,0,l,h);c.globalAlpha=1;}
}
export function paintTrial21(w){
 const {c,canvas:b,trial:m,t}=w,W=b.width,H=b.height,a=w.assets;
 const flow=m.type==="lantern",fish=m.type==="fish";
 const u=a.ending21.width/2,v=a.ending21.height/2;
 c.save();c.drawImage(a.ending21,flow?u:0,flow||fish?0:v,u,v,0,0,W,H);
 c.fillStyle="#110f31b9";c.fillRect(0,0,W,H);
 const scale=min(W/1200,H/780);c.translate(W/2,H/2);c.scale(scale,scale);
 if(flow){
  const px=m.pos*310;
  c.fillStyle="#184568ae";c.fillRect(-420,-260,840,506);
  for(let i=0;i<54;i++)disc(c,sin(i*9)*381,(i*93+t*55)%493-250,30,1,"#7cdfec66");
  for(let i=m.n;i<3;i++){
   const y=132-(2*(i+1)-m.time)*180,x=[.55,-.59,.17][i]*310;
   if(y< -250)continue;
   c.fillStyle="#544361";c.fillRect(-420,y-12,x+290,24);c.fillRect(x+130,y-12,290-x,24);
   for(let j=-390;j<=390;j+=48)if(abs(x-j)>131)cut(c,a.stalls21,7,4,3,j,y+24,75);
   glow(c,0,x,y,61);disc(c,x,y,8,7,"#ffefa9");
  }
  glow(c,0,px,132,110);cut(c,a.stalls21,1,4,3,px,171,92,.1*sin(t*3));
 }else{
  const k=fish?0:133,r=fish?110:86,y=82;
  disc(c,0,y,456,154,"#133b60af");
  c.fillStyle="#ffdc7a40";c.strokeStyle="#ffdd92";c.lineWidth=3;c.beginPath();c.roundRect(k-r,y-74,2*r,148,65);c.fill();c.stroke();
  if(fish){
   c.translate(350*m.pos,y+sin(t*3)*12);c.scale(sin(m.time*2.1)<0?1:-1,1);
   glow(c,1,0,0,75);cut(c,a.stalls21,8,4,3,0,57,117,.1*sin(4*t));
  }else{disc(c,0,y,397,3,"#ffd3b5");glow(c,0,m.pos*350,y,99);marker(c,m.pos*350,y,t);}
 }
 c.restore();
}
