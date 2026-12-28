// Resolve a discipline in game order (0–5), never the mounted paint index.
// Two passes share the impact's normalized time and fixed world origin.
import { paintLance } from "./lance215.js";
import { paintLotus } from "./lotus215.js";

const { PI, min, max, cos, sin } = Math, tau = 2*PI;
const sat = v => max(0,min(1,v));
function smooth(t,a,b) {
  const u=sat((t-a)/(b-a));
  return u*u*(3-2*u);
}
const ease = t => 1-(1-sat(t))**3;
const lights=[];
const azimuth=new Float32Array(96);
for(let i=0;i<96;i++) azimuth[i]=((i*73+19)%97)/97;

export function bakeNightfall() {
  if (lights.length) return;
  for(const color of ["#ff1947","#2974ff","#ff4207","#ffc35a","#271032","#081639","#3a0a19","#9eedff"]) {
    const cv=document.createElement("canvas");
    cv.width=cv.height=128;
    const c=cv.getContext("2d");
    const g=c.createRadialGradient?.(64,64,0,64,64,64);
    if(!g) return; // A reduced canvas can still use the engraved layers.
    g.addColorStop(0,color);
    g.addColorStop(.22,color+"cd");
    g.addColorStop(.58,color+"4a");
    g.addColorStop(1,color+"00");
    c.fillStyle=g;
    c.fillRect(0,0,128,128);
    lights.push(cv);
  }
}
function veil(c,id,x,y,w,h,alpha) {
  if(!lights[id] || alpha<=.006 || w<=0 || h<=0)return;
  const saved=c.globalAlpha;
  c.globalAlpha*=sat(alpha);
  c.drawImage(lights[id],x-w,y-h,2*w,2*h);
  c.globalAlpha=saved;
}
function glint(c,x,y,r) {
  c.beginPath();c.moveTo(x,y-r);
  c.quadraticCurveTo(x+r*.04,y-r*.06,x+.72*r,y);
  c.quadraticCurveTo(x+r*.05,y+r*.09,x,y+r);
  c.quadraticCurveTo(x-r*.05,y+r*.07,x-.72*r,y);
  c.quadraticCurveTo(x-r*.04,y-r*.06,x,y-r);c.fill();
}
// One etched stroke on each of three materials in the right-hand strip.
function arc(c,img,id,x,y,w,h,rot,opacity) {
  if(opacity<=.01 || w<=0 || h<=0)return;
  c.save();c.translate(x,y);c.rotate(rot);
  c.globalAlpha*=sat(opacity);
  c.drawImage(img,970,1794+108*id,368,108,-w/2,-h*.37,w,h);
  c.restore();
}

function wing(c,img,side,low,open,beat,scale) {
  c.save();
  c.scale(side*scale*(.22+.78*open)*(.92+.13*cos(beat)),scale);
  c.rotate((low?-1:1)*(.72*(1-open)+.08*sin(beat)));
  // Forewing and hindwing pivot independently on the same thorax.
  c.drawImage(img,low?656:0,0,652,756,-12,-374,652,756);
  c.restore();
}
function vermilion(c,art,t,front,detail,lite) {
  const img=art.nocturne215, open=ease((t+.015)/.25), dissolve=smooth(t,.48,.88);
  const count=lite?4:Math.ceil(20*detail);
  c.globalAlpha*=lite?.62:1;
  c.translate(0,-20-39*dissolve);
  if(!front) {
    c.save();c.globalAlpha*=1-dissolve;
    veil(c,4,0,-8,488,327,1);
    for(let s=-1;s<=1;s+=2) {
      veil(c,0,177*s,0,322,231,.76);
      for(let j=1;j>=0;j--){
        const beat=t*14-.73*j-.3;
        wing(c,img,s,j,open,beat,.54+.047*open+.115*dissolve);
        if(!lite) {
          const x=s*(j?242:285)*open*(.92+.13*cos(beat));
          const y=j?93:-125;
          c.fillStyle="#ffffce";
          c.globalCompositeOperation="lighter";
          veil(c,0,x,y,72,72,.76);
          glint(c,x,y,7+8*cos(beat)**4);
          c.globalCompositeOperation="source-over";
        }
      }
    }
    c.restore();
  } else {
    // Crossed cuts travel in opposite directions with a four-frame offset.
    for(let j=0;j<2;j++) {
      const u=sat((t-j*.072)/.44),s=j?-1:1;
      if(u<=0||u>=1)continue;
      c.save();c.translate(0,54);c.rotate(s*.49);
      const x=s*(ease(u*1.4)-.58)*394, f=sin(PI*u);
      arc(c,img,0,x,17,714,103*f,0,f);
      c.globalCompositeOperation="lighter";
      veil(c,0,x,12,252,22,f*.75);
      c.fillStyle="#fffad9";glint(c,x+s*108,7,29*f);
      c.restore();
    }
  }
  // A swarm leaves the dissolving wing tips at staggered heights.
  for(let i=0;i<count;i++){
    if((i%3===0)!==front)continue;
    const a=azimuth[i],b=azimuth[i+39],u=sat((t-.09-a*.45)/(.46+.12*b));
    if(u<=0||u>=1)continue;
    const x=(i%2?1:-1)*(77+154*b+190*ease(u));
    const y=(a-.52)*341+35*sin(8*u+i)-105*u;
    const z=(front?.062:.041)*(.42+.79*b);
    c.save();c.translate(x,y);c.rotate(.8*sin(5*u+i));
    c.globalAlpha*=min(1,sin(PI*u)*1.45);
    veil(c,0,0,0,z*980,z*980,.84);
    c.scale(z*(.54+.46*cos(i+u*24)),z);
    for(let s=-1;s<=1;s+=2) {
      c.drawImage(img,0,0,652,756,-12,-374,652,756);
      c.drawImage(img,656,0,652,756,-12,-374,652,756);
      c.scale(-1,1);
    }
    c.restore();
  }
}

function moonlit(c,art,t,front,detail,lite) {
  const img=art.nocturne215;
  const emerge=ease((t+.03)/.25), split=smooth(t,.18,.73), veilOut=1-smooth(t,.48,.96);
  const r=142*emerge+17,theta=-.26;
  c.globalAlpha*=lite?.62:1;
  if(!front) {
    c.save();c.globalAlpha*=veilOut;
    veil(c,5,0,-49,503,315,1);
    veil(c,1,0,-66,354,261,.76);
    veil(c,7,0,-64,r*1.52,r*1.52,.64);
    // One unbroken moon first. The two cut faces separate along the fault.
    c.save();c.translate(0,-68);c.rotate(theta);
    for(let s=-1;s<=1;s+=2){
      c.save();c.translate(-s*98*split,s*46*split);c.rotate(s*.08*split);
      c.beginPath();
      // Keep the lower limb in the water, split into drifting reflections.
      c.rect(-206,24-.15*s,412,s>0?119:-215);c.clip();
      c.drawImage(img,0,760,608,608,-r,-r,2*r,2*r);
      c.globalCompositeOperation='lighter';
      veil(c,1,0,24,196,22,split);
      c.restore();
    }
    c.restore();
    // The near half sinks below the ridge as its reflection breaks up.
    c.globalAlpha*=.89*emerge;
    c.drawImage(img,0,1476,1344,294,-399+19*t,-67,782,172);
    c.globalCompositeOperation="lighter";
    veil(c,1,0,67,362,41,.78);
    if(!lite)for(let i=0;i<21;i++) {
      const x=(azimuth[i]-.5)*352+13*sin(t*8+i),y=62+i*3.38;
      const w=(24+135*azimuth[i+21])*(1-i/25);
      veil(c,7,x,y,w,2+3*azimuth[i+43],.67*(1-i/23));
    }
    c.restore();
  }
  const n=lite?5:Math.ceil(detail*23);
  c.save();c.globalAlpha*=1-smooth(t,.53,1);
  c.globalCompositeOperation='lighter';c.fillStyle="#cef7ff";
  for(let i=0;i<n;i++) {
    const k=azimuth[i], d=azimuth[i+24];
    const x=732*(d-.5)+33*cos(i+t*3),y=-253+258*k+153*t;
    if(!front)glint(c,x,y,1.4+6*sin(t*6+i)**6);
    else if(i%2){
      const u=(t+k)%1;
      arc(c,img,1,x*.84,59+137*u*u,(61+184*d)*u,9+u*9,.025*cos(i),sin(PI*u));
    }
  }
  c.restore();
  // Keep both edges behind Lumi and the reflected light in front of her.
  if(front)return;
  c.rotate(theta);
  const u=sat((t-.07)/.56), cut=ease(u*1.77);
  const x=-419+820*cut,light=sin(PI*u)**.65;
  if(light>0){
    arc(c,img,1,x*.31,-40,919*cut,94*light,.012,light);
    c.globalCompositeOperation="lighter";
    veil(c,7,x*.24,-42,432*cut,22*light,light);
    veil(c,1,x,-43,125,104,light);
    c.fillStyle="#f3ffff";
    glint(c,x,-43,44*light);
  }
  for(let s=-1;s<=1;s+=2) {
    const f=split*(1-smooth(t,.57,.87));
    arc(c,img,1,-s*98*split+17,-41+s*46*split,401,35,s*.08*split,f);
  }
}

// The falling edge reaches ground before the lighter shards. Their angular
// speeds and ballistic arcs depend on size, but never on frame rate.
function eclipse(c,art,t,front,detail,lite) {
  const img=art.nocturne215, fall=smooth(t,0,.168), burst=sat((t-.15)*1.22);
  const shock=ease(burst*1.87),fade=1-smooth(t,.54,.95);
  const x=77, y=52, count=lite?6:Math.ceil(26*detail);
  c.globalAlpha*=lite?.64:1;
  if(!front){
    c.save();
    c.globalAlpha*=fade;
    veil(c,6,0,-36,506,346,1);
    const sun=209+46*ease(t*4)+29*shock;
    c.save();c.translate(4,-51);c.rotate(-t*.85);
    c.drawImage(img,616,760,712,712,-sun,-sun,2*sun,2*sun);
    c.restore();
    if(burst>0) {
      // Split the ground in a foreshortened plane centered on the sword tip.
      c.save();c.translate(x,y);c.scale(1,.4);
      c.lineJoin="round";
      for(let i=0;i<count;i++) {
        const a=i*2.4,r=shock*(145+199*azimuth[i]);
        c.beginPath();c.moveTo(0,0);
        for(let j=1;j<=6;j++){
          const bend=a+.18*azimuth[6*i%45+j];
          c.lineTo(cos(bend)*r*j/6,sin(bend)*r*j/6);
        }
        c.strokeStyle="#55132b";c.lineWidth=9;c.stroke();
        c.strokeStyle="#ff5813";c.lineWidth=5;c.stroke();
        c.strokeStyle="#fff6ad";c.lineWidth=1.65;c.stroke();
      }
      c.restore();
      for(let s=-1;s<=1;s+=2) {
        for(let i=0;i<(lite?3:9);i++) {
          const j=i+(s+1)*12,d=68+207*azimuth[j];
          const u=sat((burst-d*.00052)/.65);
          if(u<=0||u>=1)continue;
          const h=sin(PI*u)*(.42+azimuth[j+30])*(204-d*.21);
          c.save();c.translate(33+s*d*shock,y+6*sin(i*4));c.rotate(s*(.18+d/530));
          veil(c,2,0,-.32*h,83,h*1.37,.86);
          c.scale(.55+azimuth[i+29],h/150);
          c.beginPath();c.moveTo(-31,5);c.lineTo(-14,-108);
          c.lineTo(-4,-69);c.lineTo(7,-158);c.lineTo(17,-93);c.lineTo(38,5);
          c.fillStyle="#9b221e";c.strokeStyle="#ff8723";c.lineWidth=4;c.fill();c.stroke();
          c.beginPath();c.moveTo(-33,5);c.lineTo(-13,-53);c.lineTo(6,-129);
          c.lineTo(4,-26);c.lineTo(17,-91);c.lineTo(23,5);
          c.fillStyle="#ffcd39";c.fill();
          // A curling white-hot vein breaks off from the rising shards.
          c.globalCompositeOperation="lighter";
          c.beginPath(); c.moveTo(-28,6);
          const bend=23*sin(17*t+i*9);
          c.bezierCurveTo(17,-40,bend-25,-103,bend,-174);
          c.quadraticCurveTo(-8,-111,19,-37);
          c.lineTo(12,-10); c.fillStyle="#fe6518b0"; c.fill();
          veil(c,2,0,-70,47,126,.78);
          c.restore();
        }
      }
    }
    c.save();c.translate(x+57*(1-fall),y-264*(1-fall));
    c.rotate(1.76+.07*(1-fall)-.034*smooth(t,.16,.3));
    veil(c,2,-126,0,234,87,.87);
    c.drawImage(img,0,1782,962,330,-301,-55,309,110);
    c.restore();
    c.globalCompositeOperation="lighter";
    veil(c,2,x,y,401,63,shock);
    veil(c,3,x,y,103,152,shock);
    c.restore();
  } else if(burst>0) {
    c.save();c.translate(x,y);c.globalAlpha*=fade;
    c.globalCompositeOperation="lighter";
    c.fillStyle="#fff0b6";
    glint(c,0,0,63*(1-shock));
    for(let i=0;i<3;i++){
      const u=sat(burst*1.56-.15*i);
      if(u<=0||u>=1)continue;
      const r=ease(u);
      arc(c,img,2,0,87*r,811*r,96+104*r,PI,1-u);
      veil(c,3,0,3,481*r,23*(1-u),1-u);
    }
    c.restore();
  }
  for(let i=0;i<count;i++){
    if(front!==(i%3===1))continue;
    const u=sat((burst-azimuth[i+15]*.13)/(.52+azimuth[i+28]*.43));
    if(u<=0||u>=1)continue;
    const z=azimuth[i];
    c.save();c.globalAlpha*=1-smooth(u,.6,1);
    c.translate(x+(i%2?1:-1)*ease(u*.93)*(80+267*z),y-4*u*(1-u)*(51+183*azimuth[i+37])+84*u*u);
    c.rotate(i+u*(4+z*5));
    const r=3+15*z*z;
    veil(c,2,0,0,r*3,r*3,.86);
    c.beginPath();c.moveTo(-r,-r*.39);c.lineTo(.32*r,-r);c.lineTo(r,.77*r);c.lineTo(.18*r,r);c.closePath();
    c.fillStyle="#421128";c.fill();c.lineWidth=1.3;c.strokeStyle="#ffb035";c.stroke();
    c.beginPath();c.moveTo(-r,-r*.4);c.lineTo(.32*r,-r);c.lineTo(0,r*.18);
    c.fillStyle="#ff6d16";c.fill();c.restore();
  }
}

const painters=[null,vermilion,paintLance,paintLotus,moonlit,eclipse];
export function paintRelease(v,art,e,t,front,detail,lite) {
  if(t<0||t>=1)return;
  const paint=painters[e.form];
  if(!paint || (!art.nocturne215 && (e.form===1 || e.form>=4)))return;
  const c=v.c,scale=min(1,v.w/792,v.h/577);
  c.save();
  c.globalAlpha=1;
  c.globalCompositeOperation="source-over";
  c.translate(e.x,e.y);
  c.scale(e.face*scale,scale);
  paint(c,art,t,front,detail,lite);
  c.restore();
}
