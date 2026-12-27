import { glint } from "./actors.js";
import { FIXED_DT } from "./perf.js";

const TAU=Math.PI*2;
const cap=x=>Math.max(0,Math.min(1,x));
let atlas;

// Bake jewel facets and soft light at triple resolution. Moving pieces
// (tassels, rotating briars, glints) share the same collision anchor.
function sprite(paint) {
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=384;
  const c=canvas.getContext("2d");
  c.scale(3,3);
  c.translate(64,64);
  c.lineJoin=c.lineCap="round";
  paint(c);
  return canvas;
}
function glow(c,inner,outer) {
  const g=c.createRadialGradient(0,0,0,0,0,64);
  g.addColorStop(0,inner);
  g.addColorStop(.27,outer+"ba");
  g.addColorStop(.6,outer+"38");
  g.addColorStop(1,outer+"00");
  c.fillStyle=g;
  c.fillRect(-64,-64,128,128);
}
function shade(c,low,high,colors,horizontal=false) {
  const g=horizontal?c.createLinearGradient(low,0,high,0):c.createLinearGradient(0,low,0,high);
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
  return g;
}
function poly(c,p,fill,edge=null,width=1) {
  c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2) c.lineTo(p[i],p[i+1]);
  c.closePath();
  c.fillStyle=fill;c.fill();
  if(edge) {c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
}
function jewel(c) {
  // Golden four-point navigation star with warm folded facets.
  const star=[0,-23,6,-7,20,0,6,7,0,23,-6,7,-20,0,-6,-7];
  poly(c,star,"#ffc453","#6e393c",3.6);
  poly(c,star,shade(c,-22,23,["#fffdd0","#ffdc4a","#f7941e","#ffb930"]),"#fff7bd",1.7);
  poly(c,[-6,-7,0,-21,0,0,-18,0],"#ffffec");
  poly(c,[0,-21,6,-7,0,0],"#ffaf2d");
  poly(c,[0,0,18,0,6,7,0,20],"#ffe273");
  poly(c,[0,0,0,20,-6,7],"#c75a26");
  poly(c,[0,0,6,-7,18,0],"#ff9230");
  poly(c,[0,-9,8,0,0,10,-8,0],"#fff8b8","#fff9e7",1);
  poly(c,[0,-5,4,0,0,6,-4,0],"#ffffff");
}
function lamp(c) {
  const metal=shade(c,-19,19,["#713b56","#f5a349","#fff5bc","#ffd66d","#955349"],true);
  const glass=shade(c,-18,19,["#065576","#14bfcd","#a9fff6","#27dbdf","#2e6795"],true);
  c.lineWidth=2.2;
  c.strokeStyle="#ffe096";c.beginPath();c.arc(0,-23,6,0,TAU);c.stroke();
  const body=[-16,-15,-21,-3,-14,16,0,20,14,16,21,-3,16,-15,0,-18];
  poly(c,body,glass,"#05375a",4.5);
  poly(c,body,glass,"#b9ffff",1.6);
  poly(c,[-10,-15,-14,-3,-9,15,0,18,9,15,14,-3,10,-15,0,-17],
    "#0c5f80af","#9afbf2",1);
  poly(c,[-22,-14,-16,-19,0,-24,16,-19,22,-14,0,-11],metal,"#5c3340",1.5);
  poly(c,[-16,15,0,18,16,15,11,21,0,24,-11,21],metal,"#513245",1.6);
  poly(c,[0,-22,5,-17,0,-12,-5,-17],"#58e9dc","#ffefba",1.3);
  c.beginPath();c.moveTo(0,10);
  c.bezierCurveTo(-18,-1,-7,-12,0,-5);
  c.bezierCurveTo(7,-12,18,-1,0,10);
  c.fillStyle="#fffed6";c.fill();
}
function briar(c) {
  const outer=shade(c,-34,6,["#fff4e0","#fd425e","#6d1d66","#2d1d53"]);
  for(let i=0;i<8;i++) {
    c.rotate(TAU/8);
    c.beginPath();c.moveTo(-13,-12);
    c.quadraticCurveTo(-4,-25,10,-34);
    c.quadraticCurveTo(4,-17,11,-9);c.closePath();
    c.fillStyle=outer;c.fill();
    c.lineWidth=2.8;c.strokeStyle="#310d38";c.stroke();
    c.lineWidth=1;c.strokeStyle="#ff829a";c.stroke();
    poly(c,[-11,-12,-4,-21,7,-30,-3,-12],"#490c47");
    poly(c,[-8,-15,-1,-23,6,-30,0,-21],"#ff365d");
  }
}
function core(c) {
  c.fillStyle="#2b1038";c.beginPath();c.arc(0,0,19,0,TAU);c.fill();
  c.lineWidth=1.8;c.strokeStyle="#ff5b79";c.stroke();
  const gem=[0,-18,13,-6,13,6,0,18,-13,6,-13,-6];
  poly(c,gem,shade(c,-17,17,["#ffe6cc","#ff506e","#c01e5d","#f66570"]),"#ff7382");
  poly(c,[0,-17,9,-5,0,0,-9,-5],"#fff1db");
  poly(c,[-12,-5,0,2,0,16,-12,5],"#941343");
  poly(c,[0,-12,8,0,0,12,-8,0],"#4d0c44","#ffb68d",1.2);
  poly(c,[0,-7,2,0,0,7,-2,0],"#ffe8cd");
}
export function prepareFlightArt() {
  if(atlas || typeof document==="undefined") return;
  atlas={
    gold:sprite(c=>glow(c,"#fffce8","#ffac32")),
    red:sprite(c=>glow(c,"#ff7388","#ff155a")),
    blue:sprite(c=>glow(c,"#bbffff","#0acfe5")),
    lilac:sprite(c=>glow(c,"#fbdfff","#ac76ff")),
    star:sprite(jewel), heal:sprite(lamp), thorn:sprite(briar), heart:sprite(core),
    air:sprite(c=>{
      c.fillStyle=shade(c,-64,64,["#7af2ff00","#64d3ff35","#e9ffff55","#64d3ff35","#7af2ff00"],true);
      c.fillRect(-64,-64,128,128);
    }),
  };
}
function light(c,img,x,y,r,alpha) {
  c.save();
  c.globalAlpha*=cap(alpha);
  c.globalCompositeOperation="lighter";
  c.drawImage(img,x-r,y-r,2*r,2*r);
  c.restore();
}
// Thin two-ply silk streamer. Samples are recorded in the fixed simulation,
// then advected with the world; changing the frame rate never shortens it.
function streamer(c,f,n,stride,offset,width,color,time) {
  const size=f.traceX.length;
  c.beginPath();
  for(let j=0;j<=2*n;j+=stride) {
    const age=j<=n?j:n*2-j;
    const sample=(size+f.tick-age)%size;
    const u=age/n;
    const x=f.traceX[sample]-age*FIXED_DT*f.speed-14;
    const y=f.traceY[sample]+offset+Math.sin(u*7-time*5+offset*.1)*(4+u*9);
    const h=width*(1-u)*(j<=n?1:-1);
    if(j===0) c.moveTo(x,y+h);
    else c.lineTo(x,y+h);
  }
  c.closePath();c.fillStyle=color;c.fill();
}
function wake(c,f,lite,reduced) {
  const n=reduced?24:72,stride=lite?6:3,t=reduced?0:f.t;
  const dash=f.dashing>0;
  c.save();
  streamer(c,f,n,stride,7,dash?20:10,dash?"#54d9ff9a":"#ab73f992",t);
  streamer(c,f,n,stride,14,3.5,"#ffda9cde",t);
  if(!lite) {
    streamer(c,f,n,stride,-4,5,"#e79bff87",t);
    streamer(c,f,n,stride,-4,1.5,"#ffebffa6",t);
  }
  if(!reduced) {
    for(let j=0;j<(lite?4:14);j++) {
      const k=(Math.floor(f.tick/2)+j*17)%n;
      const i=(f.traceX.length+f.tick-k)%f.traceX.length;
      glint(c,f.traceX[i]-k*FIXED_DT*f.speed-28,f.traceY[i]+Math.sin(j*9+t*3)*22,
        (1-k/n)*(j%4?4:8),t+j);
    }
  }
  if(dash || f.invulnerable>0) {
    c.translate(f.x,f.y);
    const color=dash?"#a0f2ff":"#f4c6ff";
    if(!reduced) light(c,dash?atlas.blue:atlas.lilac,0,0,94,.53);
    c.lineWidth=2.4;c.strokeStyle=color;
    for(let j=0;j<3;j++) {
      const a=t*4+TAU*j/3;
      c.beginPath();c.arc(0,0,57,a,a+1.57);c.stroke();
    }
    if(dash) {
      c.fillStyle="#cffeff7a";c.beginPath();
      c.moveTo(-221,1);c.quadraticCurveTo(64,44,64,0);
      c.quadraticCurveTo(64,-44,-221,1);c.fill();
    }
  }
  c.restore();
}
function current(c,o,t,lite,reduced) {
  c.save();c.translate(o.x,o.y);c.scale(1,o.wind);
  c.drawImage(atlas.air,-146,-231,292,462);
  const steps=lite?4:9;
  for(let j=0;j<steps;j++) {
    const u=2*j/steps-1;
    const x=u*138;
    const y=((t*167+j*101)%385)-210;
    c.lineWidth=1.7;
    c.strokeStyle="#b3f5ff99";c.beginPath();
    c.moveTo(x,y-60);c.bezierCurveTo(x+30,y-15,x-32,y+23,x+3,y+42);c.stroke();
  }
  c.strokeStyle="#bdffff";c.lineWidth=4;
  for(let j=0;j<3;j++) {
    const y=43+j*26+(reduced?0:7*Math.sin(t*4-j));
    c.beginPath();c.moveTo(-19,y);c.lineTo(0,y+11);c.lineTo(19,y);c.stroke();
  }
  c.restore();
}
function pointsLink(c,prev,o) {
  if(!prev || prev.hit>=0 || prev.x<-150) return;
  const dx=o.x-prev.x;
  c.beginPath();c.moveTo(prev.x,prev.y);
  c.bezierCurveTo(prev.x+dx*.38,prev.y,o.x-dx*.38,o.y,o.x,o.y);
  c.strokeStyle=o.branch===1?"#b5fff8aa":"#ffeab2b0";c.lineWidth=1.45;c.stroke();
}
function rail(c,f,t,lite,reduced) {
  let upper=null,lower=null;
  for(let i=f.first;i<f.last;i++) {
    const o=f.points[i];
    if(o.kind==="wind") {
      if(o.x>-150 && o.x<1430) current(c,o,t,lite,reduced);
    } else if(o.kind!=="thorn") {
      if(o.hit<0) {
        if(o.branch!==1) pointsLink(c,upper,o);
        if(o.branch!==-1 && (o.branch===1 || upper!==lower)) pointsLink(c,lower,o);
      }
      if(o.branch!==1) upper=o;
      if(o.branch!==-1) lower=o;
    }
  }
}
function lantern(c,o,t,lite,reduced) {
  c.save();
  c.translate(o.x,o.y);
  const a=t*3+o.phase;
  if(o.kind==="heal") {
    light(c,atlas.blue,0,0,66,reduced?.38:.75);
    c.rotate(Math.sin(t*2)*.12);
    for(let i=-1;i<=1;i++) {
      const x=i*7-11+Math.sin(i+a)*3;
      c.lineWidth=i?2.8:4.4;c.strokeStyle=i?"#48c9bf":"#ffd980";
      c.beginPath();c.moveTo(i*7,19);c.quadraticCurveTo(i*7-3,30,x,37-(i?4:0));c.stroke();
    }
    c.drawImage(atlas.heal,-64,-64,128,128);
    if(!lite) glint(c,-12,-18,6+2*Math.sin(a),.3);
  } else {
    const pair=o.kind==="double";
    const r=(pair?63:50)+Math.cos(a)*4;
    const size=(pair?59:51)+Math.sin(a)*3.5;
    light(c,atlas.gold,0,0,r,lite?.34:pair?.88:.57);
    if(pair) {
      c.lineWidth=1.8;c.strokeStyle="#ffe1a3d5";
      c.beginPath();c.ellipse(0,0,36,22,-.68,0,TAU);c.stroke();
    }
    c.rotate(.11*Math.sin(a*.63));
    const dx=pair?-9:0,dy=pair?5:0;
    c.drawImage(atlas.star,dx-size,dy-size,size*2,size*2);
    if(pair) c.drawImage(atlas.star,-20,-47,70,70);
    if(!lite && !reduced) glint(c,dx-6,dy-7,4+5*Math.sin(a*1.9),-.2);
  }
  c.restore();
}
function thorn(c,o,f,t,lite,reduced) {
  const distance=o.x-f.x;
  const ahead=distance>=0 && distance<.92*f.speed;
  const risky=ahead && Math.abs(o.y-f.y)<75+o.drift;
  c.save();
  c.translate(o.x,o.y);
  if(o.drift) {
    // Movement bounds stay visible even under reduced effects.
    const y=o.base-o.y;
    c.lineWidth=2;c.strokeStyle="#ff849cbe";
    c.beginPath();c.moveTo(0,y-o.drift-32);c.lineTo(0,y+o.drift+32);c.stroke();
    for(let j=-1;j<=1;j+=2) {
      const end=y+j*(o.drift+32);
      c.beginPath();c.moveTo(-6,end-j*6);c.lineTo(0,end);c.lineTo(6,end-j*6);c.stroke();
    }
  }
  light(c,atlas.red,0,0,risky?85:62,reduced?.32:risky?.87:.5);
  if(risky || ahead) {
    const radius=40+cap(distance/(.92*f.speed))*17;
    c.lineWidth=risky?3:1.3;c.strokeStyle=risky?"#ffb392":"#ff829ac4";
    for(let i=0;i<3;i++) {
      const a=i*TAU/3+t*2;
      c.beginPath();c.arc(0,0,radius,a,a+1.7);c.stroke();
    }
    if(risky && !f.dashing) {
      c.fillStyle="#ffca9b";c.beginPath();
      c.moveTo(-radius-7,0);c.lineTo(-radius-18,7);c.lineTo(-radius-18,-7);c.closePath();c.fill();
    }
  }
  c.save();
  c.rotate(t*1.65+o.phase);c.drawImage(atlas.thorn,-64,-64,128,128);
  c.restore();
  c.drawImage(atlas.heart,-64,-64,128,128);
  if(!lite) glint(c,-2,-9,6+2*Math.sin(4*t),-.18);
  c.restore();
}
function burst(c,o,f,lite,reduced) {
  const u=cap((f.t-o.hit)/.46);
  if(u>=1) return;
  const th=o.kind==="thorn",heal=o.kind==="heal";
  const big=th||heal||o.kind==="double";
  const r=(big?60:30)*(1-(1-u)**3);
  c.save();
  c.translate(o.hitX-u*66,o.hitY);
  c.globalAlpha*=1-u;
  if(!lite && !reduced) {
    const sprite=heal||o.broken?atlas.blue:th?atlas.red:atlas.gold;
    light(c,sprite,0,0,25+r*1.4,1-u);
  }
  c.strokeStyle=heal||o.broken?"#9dffff":th?"#ff784c":"#ffdf8c";
  c.lineWidth=big?2.8:1.3;
  c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
  if(!reduced) {
    const n=lite?3:big?12:6;
    for(let j=0;j<n;j++) {
      const a=o.phase+TAU*j/n;
      const d=r*(.62+.3*(j%4));
      const x=d*Math.cos(a),y=d*Math.sin(a)+u*u*14;
      if(big && j%2) {
        c.beginPath();c.moveTo(x*(.6+u*.4),y*(.6+u*.4));c.lineTo(x,y);c.stroke();
      } else glint(c,x,y,(big?9:5)*(1-u),a+u*2);
    }
  }
  c.restore();
}
export function drawFlight(c,f,lite=false,reduced=false) {
  if(!atlas) prepareFlightArt();
  if(!atlas) return;
  const t=reduced?0:f.t;
  c.save();
  c.lineJoin=c.lineCap="round";
  rail(c,f,t,lite,reduced);
  wake(c,f,lite,reduced);
  for(let i=f.first;i<f.last;i++) {
    const o=f.points[i];
    if(o.hit>=0) burst(c,o,f,lite,reduced);
    else if(o.x>=-80 && o.x<=1360 && o.kind!=="wind") {
      if(o.kind==="thorn") thorn(c,o,f,t,lite,reduced);
      else lantern(c,o,t,lite,reduced);
    }
  }
  c.restore();
}
