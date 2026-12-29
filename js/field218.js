// Persistent scenery joints. Positions live in map coordinates, never camera pixels.
import {reflectedPose} from "./rain217.js";
import {costumeSheet} from "./wardrobe.js";
const {sin,cos,min,max,exp,abs,hypot,PI}=Math;
const unit=x=>min(1,max(0,x));
const glades=[
 [354,702,122,181,437,66,1089,718,102,1224,248,89,597,859,70,978,834,75],
 [520,560,100,840,690,105,1080,480,95,320,360,122,1288,592,110,627,331,120,932,226,75,521,780,153],
 [],[127,550,95,325,193,114,636,187,78],
 [293,694,149,483,380,114,877,755,135,1042,380,130,1246,652,110],
 [],[],[373,612,98,854,372,82,1173,611,116],[414,715,149,833,539,123,1166,721,113],
 [292,730,84,636,342,79,1230,606,96],[],
 [414,490,125,883,604,161,1098,436,116,1323,738,125,610,741,97]
];
const blades=["#275242","#438057","#86ba61","#d0dc76","#f1ed9e"];
const moss=["#19395a","#245964","#22868b","#73decc","#c0f7de"];
const tau=2*PI;
function roll(i){return .5+.5*sin(i*725.2+cos(i*3.6)*91.3);}
// One wind field for grass tips, loose hair and ribbons. Waves travel
// across world coordinates. Frame rate and camera zoom do not affect them.
export function gust219(t,x,y,weather){
 const a=t*1.76-x*.0087+y*.0026,b=t*.78-x*.004;
 const pressure=weather==="storm"?1.5:weather==="rain"?1.18:weather==="mist"?.52:.85;
 return (.55*sin(a)+.27*sin(1.61*a+.8)+.18*cos(b))*(.62+.38*sin(b))*pressure;
}
export function shore218(z,x,y){
 if(z===3){
   // The horizontal boardwalk and fishing jetty stay dry.
   if(y>370&&y<512)return false;
   if(y>=638&&y<866&&x>=698&&x<1317&&abs(y-679-.37*abs(x-1060))<47)return false;
   return y<370?x>980+(360-y)*.86:x>852-1.18*(y-520);
 }
 return z===9;
}
export function impulse218(j,p,dt){
 const h=1-exp(-max(0,min(.06,dt))*12);
 const x=max(-1.45,min(1.45,(p.vx||0)/260)),y=max(-1.45,min(1.45,(p.vy||0)/260));
 j.lagX+=(x-j.lagX)*h;j.lagY+=(y-j.lagY)*h;
 j.dragX=max(-1,min(1,j.lagX-x))*(p.face||1);
 j.dragY=max(-1,min(1,j.lagY-y));
}
export class Field218{
 constructor(){
  this.ferns=glades.map(a=>{
    const out=[];
    for(let i=0;i<a.length;i+=3)for(let k=0;k<9;k++){
      const f=i*9+k+1,r=a[i+2]*roll(f)*.91;
      out.push({x:a[i]+cos(f*2.4)*r,y:a[i+1]+sin(f*2.4)*r*.7,
        size:9+roll(f+30)*12,phase:f,angle:0,v:0});
    }
    return out;
  });
  this.rings=new Float32Array(24);
  this.pollen=new Float32Array(4*16);
  this.reset();
 }
 reset(){
  this.z=-1;this.pollen.fill(0);this.rings.fill(0);this.slot=0;this.stride=0;this.x=this.y=0;
  for(const a of this.ferns)for(const f of a)f.v=f.angle=f.rest=0;
 }
 step(z,p,wet,h){
  if(z!==this.z){this.reset();this.z=z;this.x=p.x;this.y=p.y;}
  const d=hypot(this.x-p.x,this.y-p.y);
  this.x=p.x;this.y=p.y;
  const a=this.rings;
  for(let i=2;i<24;i+=3)a[i]=max(0,a[i]-h);
  if(!wet||d>70){this.stride=0;return;}
  this.stride+=d;
  if(this.stride>=29&&h>0){
    this.stride%=29;
    const k=this.slot*3;
    a[k]=this.x+(this.slot%2?7:-7);a[k+1]=this.y;a[k+2]=.69;
    this.slot=(this.slot+1)%8;
  }
 }
 under(v,g,assets,t,dt,sky,lite){
  const {p,s}=g,z=s.zone,c=v.c;
  const water=shore218(z,p.x,p.y),h=min(.04,max(0,dt));
  const rain=sky.weather==="storm"||sky.weather==="rain";
  const wet=(water||rain)&&!p.flying&&!p.mounted&&!p.dragonForm&&!g.care218;
  this.step(z,p,wet,h);this.sky=sky;
  c.save();
  if(!lite&&(z===1||z===4||z===0||z===8)&&!rain){
    // Each group casts a broken leaf shadow beside its sun flecks.
    c.save();c.fillStyle="#27304f";c.globalAlpha=sky.night?.042:.073;
    for(let j=0;j<8;j++){
      const x=180+(j*373%1149),y=182+(j*311%653);
      if(x<v.x-107||x>v.x+v.w+107||y<v.y-65||y>v.y+v.h+65)continue;
      const wind=gust219(t,x,y,sky.weather);
      c.beginPath();
      for(let k=0;k<14;k++){
        const f=k+j*7,angle=.6*wind+.37*sin(t*1.71+f)-.55;
        const cx=x+77*sin(f*2.23)+17*wind,cy=y+39*cos(f*3.7)+4*sin(t+f);
        c.moveTo(cx,cy);c.ellipse(cx,cy,12+roll(f)*13,7+roll(f+1)*5,angle,0,tau);
      }
      c.fill();
    }
    c.restore();
    // Canopy openings drift together in small clusters. Use existing glow stamps.
    c.globalCompositeOperation="lighter";
    const tint=z===1?"#71f5dc":sky.night?"#b7bbff":"#ffec9f";
    c.fillStyle=tint;
    for(let j=0;j<7;j++){
     const x=228+(j*373%1069)+17*sin(.65*t+j),y=236+(j*311%522)+6*sin(.9*t+j);
     const light=(sky.night?.036:.083)*(.78+.22*sin(t*1.9+j));
     c.globalAlpha=light;v.glow(x,y,94,tint);
     c.beginPath();
     for(let k=0;k<9;k++){
       const f=k+j*15,cx=x+62*sin(f*1.8+.11*sin(t*2)),cy=y+32*cos(5.4*f+.15*sin(t+f));
       c.moveTo(cx,cy);c.ellipse(cx,cy,5+roll(f)*14,2+roll(f+2)*5,-.48+.07*sin(t+f),0,tau);
     }
     c.fill();
    }
  }
  if(!lite&&water&&(z===3||z===9)){
   c.globalCompositeOperation="lighter";
   c.save();
   for(let i=0;i<31;i++){
    const px=208+1296*roll(i+9)+9*sin(1.7*t+i),py=238+688*roll(i+2);
    if(px<v.x-39||px>v.x+v.w+39||py<v.y||py>v.y+v.h||!shore218(z,px,py))continue;
    c.globalAlpha=.1+.19*(.5+.5*sin(i+2.6*t));
    c.fillStyle=sky.night?"#67e9ff":"#fff5bb";
    c.beginPath();c.ellipse(px,py,9+6*sin(t+3.2*i),1.2,.025*sin(t+i),0,tau);c.fill();
   }
   c.restore();
  }
  if(wet&&!lite){
    const sp=v.rig.sprite,img=costumeSheet(sp.sheet,assets[sp.sheet],v.outfit);
    if(img&&sp.index>=0&&sp.index<16){
      const flip=sp.sheet==="lumi"&&(sp.index<4||sp.row==="back"||sp.fx==="run"||sp.fx==="fly")?sp.flip:p.face*sp.base;
      c.save();c.globalCompositeOperation="source-over";c.globalAlpha=water?.29:.125;
      c.translate(p.x,p.y+2);c.scale(flip||1,water?-.48:-.29);
      reflectedPose(c,img,sp.index,4,121,t);c.restore();
    }
  }
  c.globalCompositeOperation="source-over";
  c.strokeStyle="#c6fbff";c.lineWidth=1.35;
  for(let i=0;i<24;i+=3){
    const a=this.rings,u=1-a[i+2]/.69;
    if(u>=1)continue;
    c.globalAlpha=(lite?.33:.78)*sin(u*PI);
    c.beginPath();c.ellipse(a[i],a[i+1],6+32*u,2+9*u,0,.4+u,6.1+u);c.stroke();
    if(!lite&&u<.46){
      const q=u/.46;
      c.fillStyle="#dcfcff";c.beginPath();
      for(let j=0;j<5;j++){
        const dx=(j-2)*12*q,dy=sin(q*PI)*(7+8*roll(j+i));
        c.moveTo(a[i]+dx,a[i+1]-dy);
        c.ellipse(a[i]+dx,a[i+1]-dy,1.1,2.6-dy*.048,dx*.036,0,tau);
      }
      c.fill();
    }
    if(!lite&&u>.29){
      c.beginPath();c.ellipse(a[i],a[i+1],25*u,7*u,0,2.8-u,7.6-u);c.stroke();
    }
  }
  c.restore();
 }
 front(v,g,t,dt,lite){
  const a=this.ferns[g.s.zone];if(!a?.length||lite)return;
  const h=min(.033,max(0,dt)),c=v.c,p=g.p,o=g.spirit;
  const colors=g.s.zone===1||g.s.zone===9||g.s.zone===11?moss:blades;
  const sky=this.sky;
  c.save();
  for(const f of a){
    if(f.x<v.x-25||f.x>v.x+v.w+25||f.y<v.y-5||f.y>v.y+v.h+30)continue;
    let dx=f.x-p.x,dy=f.y-p.y;
    if(o&&abs(f.x-o.x)+abs(f.y-o.y)<abs(dx)+abs(dy)){dx=f.x-o.x;dy=f.y-o.y;}
    const step=p.mounted?1.6:p.dash>0?1.36:1;
    const force=unit(1-(dx*dx+dy*dy*2)/(1050*step))*(dx<0?-1:1);
    if(abs(force)>.32&&abs(f.angle)<.21&&!(f.rest>t)){
      f.rest=t+1.08;
      if(!p.flying)v.vfx?.scatter(f.x,f.y-8,3,sky?.night?"#a8fadc":"#ffc870",-1.51,74,"bell",.09);
    }
    f.v=(f.v+(force*1.33-f.angle)*240*h)*exp(-13*h);
    f.angle+=f.v*h;
    const lean=.32*gust219(t,f.x,f.y,sky?.weather)+.062*sin(t*3.7+f.phase)+f.angle;
    c.globalAlpha=.79;
    for(let j=0;j<5;j++){
      const b=lean+.39*(j-2),r=f.size*(.69+.28*sin(4*j+f.phase));
      const x=f.x+sin(b)*r,y=f.y-cos(b)*r;
      c.fillStyle=colors[(j*3)%5];c.beginPath();c.moveTo(f.x-2,f.y);
      c.quadraticCurveTo(f.x-1,f.y-r*.51,x,y);
      c.quadraticCurveTo(f.x+3,f.y-r*.33,f.x+2,f.y);c.fill();
    }
  }
  // Small warm lights flee both travellers, then spring back to the glade.
  if(sky?.night||g.s.zone===1||g.s.zone===11){
   const pool=this.pollen;
   c.globalCompositeOperation="lighter";
   for(let j=0;j<16;j++){
    const k=j*4,f=a[(j*11+3)%a.length],x=f.x+sin(t*1.41+j)*21,y=f.y-33+12*cos(2*j+t*1.65);
    if(x<v.x-84||x>v.x+v.w+84||y<v.y-84||y>v.y+v.h+84)continue;
    let dx=x-p.x,dy=y-p.y+28;
    if(o&&abs(x-o.x)+abs(y-o.y)<abs(dx)+abs(dy)){dx=x-o.x;dy=y-o.y;}
    const force=unit(1-(dx*dx+dy*dy)/11100);
    pool[k+2]+=(force*dx*16-12*pool[k]-5*pool[k+2])*h;
    pool[k+3]+=(force*(dy-29)*14-11*pool[k+1]-5*pool[k+3])*h;
    pool[k]+=h*pool[k+2];pool[k+1]+=h*pool[k+3];
    const cx=x+pool[k],cy=y+pool[k+1],light=.55+.38*sin(t*2.1+j*3.6);
    c.globalAlpha=light*.47;v.glow(cx,cy,14,colors===moss?"#71f5dc":"#ffec9f");
    c.globalAlpha=light;c.fillStyle="#fff9b8";c.beginPath();c.arc(cx,cy,1.95,0,tau);c.fill();
   }
  }
  c.restore();
 }
}
// Piggyback on the existing pooled loot pillar. One clock, one collection.
export function lootFlight218(c,e,t,p,lite){
 if(!p||t<.29||lite)return;
 const u=unit((t-.29)/.64),dx=p.x-e.x,dy=p.y-e.y-54;
 c.save();c.globalAlpha=unit((1-t)/.1)*unit(u*8);c.globalCompositeOperation="lighter";
 for(let k=8;k>=0;k--){
  const j=max(0,u-.023*k),f=j*j*(3-2*j),arc=sin(PI*j),x=dx*f+32*arc,y=-58+(dy+58)*f-67*arc;
  const r=k===0?7+4*arc:3.6-.4*k;
  c.fillStyle=k?e.hue:"#fff3c6";c.beginPath();c.moveTo(x-r,y);c.lineTo(x,y-r*1.52);
  c.lineTo(x+r,y);c.lineTo(x,y+r*1.52);c.fill();
 }
 if(u>.8){
  c.strokeStyle=e.hue;c.lineWidth=2*(1-u)+.48;
  c.beginPath();c.arc(dx,dy,5+135*(u-.8),0,tau);c.stroke();
 }
 c.restore();
}
