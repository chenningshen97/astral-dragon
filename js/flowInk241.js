// All sprites and falloff ramps are built once when the two atlases decode.
// Logical motion is independent of the renderer and all flashes are deterministic.
const {atan2,hypot,PI,max,min}=Math;
export const TAU=2*PI,white="#fffdf2",gold="#ffdf91";
export const sat=x=>min(1,max(0,x));
export function ease(x,a=0,b=1){const s=sat((x-a)/(b-a));return s*s*(3-2*s);}
export function windowed(x,a,b,d,e){return ease(x,a,b)*(1-ease(x,d,e));}
export const baseInk=[0,1,2,5,6,7];
export const ink=[
 ["#132762","#3955cf","#6ccbff","#eefcff"],
 ["#390d41","#ba165a","#ff3470","#ffe6b3"],
 ["#0b3345","#088278","#51e8b7","#f3ffcf"],
 ["#641633","#e23c1a","#ff913c","#fff3af"],
 ["#113057","#185fc9","#6eeaff","#ecffff"],
 ["#2e1668","#7c3cd8","#c996ff","#fdf1ff"],
 ["#3a245b","#b35392","#ffa4ca","#fff7f4"],
 ["#4e1420","#c43c0d","#ff8a23","#fff4b5"],
 ["#53273e","#c87929","#ffd168","#fffbd4"],
 ["#241049","#612393","#ad71d4","#ffb8f4"]
];
const halo=[],swatches=[],weapons=[],aureoles=[];
let source=null,performer=null;
// Native grip and tip anchors, in the six weapon cells.
const mounts=[
 [133,375,492,20],[136,282,370,21],
 [154,353,493,15],[145,359,438,61],
 [117,385,469,20],[132,378,489,16]
];
function sheet(w,h){
 const el=document.createElement("canvas");el.width=w;el.height=h;
 return el.getContext("2d");
}
export function prepareFlow241(blade,combat){
 if(combat?.width)performer=combat;
 if(!globalThis.document?.createElement)return;
 if(!halo.length){
  for(const ramp of ink){
   const r=sheet(128,128);if(!r?.createRadialGradient)return;
   const g=r.createRadialGradient(64,64,0,64,64,64);
   g.addColorStop(0,ramp[3]);g.addColorStop(.12,ramp[2]+"df");g.addColorStop(.39,ramp[1]+"82");
   g.addColorStop(.71,ramp[1]+"24");g.addColorStop(1,ramp[1]+"00");
   r.fillStyle=g;r.fillRect(0,0,128,128);
   halo.push(r.canvas);
   const b=sheet(256,56),a=b.createLinearGradient(0,0,256,0);
   a.addColorStop(0,ramp[0]+"00");a.addColorStop(.38,ramp[1]+"d0");a.addColorStop(.72,ramp[2]);
   a.addColorStop(.94,ramp[3]);a.addColorStop(1,ramp[2]+"04");
   b.fillStyle=a;b.beginPath();b.moveTo(0,28);b.quadraticCurveTo(214,-8,256,28);b.quadraticCurveTo(214,64,0,28);b.fill();
   b.fillStyle=ramp[3];b.beginPath();b.moveTo(33,28);b.lineTo(222,24);b.lineTo(256,28);b.lineTo(222,32);b.fill();
   swatches.push(b.canvas);
  }
 }
 if(!blade?.width||source===blade)return;
 source=blade;
 for(let i=0;i<6;i++){
  const [x,y,tipX,tipY]=mounts[i];
  const c=sheet(560,232),w=blade.width/3,h=blade.height/2;
  const ratio=322/hypot(tipX-x,tipY-y);
  c.translate(160,116);c.scale(ratio,ratio);c.rotate(-atan2(tipY-y,tipX-x));
  c.translate(-x,-y);
  // Separate the two daggers so their hands can rotate independently.
  if(i===1){
   c.beginPath();c.moveTo(0,0);c.lineTo(400,0);c.lineTo(392,144);
   c.lineTo(340,210);c.lineTo(245,271);c.lineTo(168,340);
   c.lineTo(60,451);c.lineTo(0,464);c.closePath();c.clip();
  }
  c.drawImage(blade,w*(i%3),h*(i<3?0:1),w,h,0,0,512,512);
  weapons[i]=c.canvas;
  // Prebake a fine gold wire around the cutout. The empty centre preserves
  // the inlay and the red tassel when a perfect link catches the light.
  const edge=sheet(560,232);
  for(let j=0;j<8;j++)edge.drawImage(c.canvas,5*Math.cos(j*PI/4),5*Math.sin(j*PI/4));
  edge.globalCompositeOperation="source-in";edge.fillStyle="#ffdd85";edge.fillRect(0,0,560,232);
  edge.globalCompositeOperation="destination-out";edge.drawImage(c.canvas,0,0);
  aureoles[i]=edge.canvas;
 }
}
export function glow(c,k,x,y,r,strength,thin=1){
 if(!halo[k]||strength<=.003||r<=.1)return;
 const composite=c.globalCompositeOperation,a=c.globalAlpha;
 c.globalCompositeOperation="lighter";c.globalAlpha=a*sat(strength);
 c.drawImage(halo[k],x-r,y-r*thin,r*2,r*thin*2);
 c.globalAlpha=a;c.globalCompositeOperation=composite;
}
export function line(c,a,b,x,y,color,w=1){
 c.beginPath();c.moveTo(a,b);c.lineTo(x,y);stroke(c,color,w);
}
export function stroke(c,color,w){
 c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
export function oval(c,x,y,w,h,shade){
 c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=shade;c.fill();
}
export function ring(c,x,y,w,h,color,width=1,angle=0){
 c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);stroke(c,color,width);
}
export function gem(c,x,y,s,color=white,ratio=.46){
 c.beginPath();c.moveTo(x,y-s);c.lineTo(x+s*ratio,y);c.lineTo(x,y+s);c.lineTo(x-s*ratio,y);
 c.closePath();c.fillStyle=color;c.fill();
}
export function glint(c,x,y,s,color=white,ratio=.56){
 const v=s*ratio,r=s*.13;
 c.beginPath();c.moveTo(x,y-s);c.quadraticCurveTo(x+r,y-r,x+v,y);
 c.quadraticCurveTo(x+r,y+r,x,y+s);c.quadraticCurveTo(x-r,y+r,x-v,y);
 c.quadraticCurveTo(x-r,y-r,x,y-s);c.fillStyle=color;c.fill();
}
export function ray(c,k,x,y,a,len,w){
 c.save();c.translate(x,y);c.rotate(a);
 if(swatches[k])c.drawImage(swatches[k],-len,-w/2,len,w);
 else line(c,-len,0,0,0,ink[k][2],max(.5,w*.13));
 c.restore();
}
// A held weapon keeps the original illustrated fist.
export function blade(c,i,x,y,angle,len,held=false,wide=1,link=0){
 const tex=weapons[i];
 if(!tex||len<1)return;
 const s=len/322;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s*wide);
 if(held)c.drawImage(tex,157,0,403,232,-3,-116,403,232);
 else c.drawImage(tex,-160,-116);
 if(link>.01){c.globalAlpha*=sat(link);c.drawImage(aureoles[i],157,0,403,232,-3,-116,403,232);}
 c.restore();
}
export function phantom(c,index,x,y,sign,h,angle,alpha){
 if(!performer||alpha<=0)return;
 const w=performer.width/4,v=performer.height/4;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(sign,1);
 c.globalAlpha*=sat(alpha);
 c.drawImage(performer,w*(index%4),v*((index/4)|0),w,v,-h*.54,-h*.92,h,h);
 c.restore();
}
