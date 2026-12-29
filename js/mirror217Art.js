// Etched lake, mirrored costume tints and the split-prism boss. All colour
// filters, gradients and floor work happen once, before the duel clock starts.
import {drawLumiCell} from "./rig.js";
import {WEAPONS} from "./arsenal.js";
import {W,H,groundOutline} from "./world.js";
const {PI,sin,cos,max,min,floor}=Math,TAU=2*PI;
let glass,scribe,sourceZone;
function canvas(w,h){
  const cv=document.createElement("canvas");
  cv.width=w;cv.height=h;return cv;
}
function gem(c,x,y,r,col){
  c.fillStyle=col;c.beginPath();c.moveTo(x,y-r);
  c.lineTo(x+r*.43,y);c.lineTo(x,y+r);c.lineTo(x-r*.43,y);c.closePath();c.fill();
}
function star(c,x,y,r,col){
  gem(c,x,y,r,col);
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,r*.86,r*.12,0,0,TAU);c.fill();
}
function rim(c,r,w,col){
  c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
}
function tint(image){
  const cv=canvas(image.width,image.height),c=cv.getContext("2d");
  c.filter="saturate(150%) hue-rotate(-33deg) brightness(85%)";
  c.drawImage(image,0,0);
  c.filter="none";c.globalCompositeOperation="source-atop";
  const hue=c.createLinearGradient(0,0,0,cv.height/4);
  hue.addColorStop(0,"#386ccb16");hue.addColorStop(.57,"#23146444");hue.addColorStop(1,"#8de5fa7c");
  c.fillStyle=hue;for(let y=0;y<cv.height;y+=cv.height/4){c.fillRect(0,0,cv.width,cv.height/4);c.translate(0,cv.height/4);}
  return cv;
}
export function bakeGlass(a,zone){
  if(glass&&sourceZone===zone||!a.realm5||!a.lumi||!a.combat||typeof document==="undefined")return;
  sourceZone=zone;glass=canvas(W,H);scribe??={lumi:tint(a.lumi),combat:tint(a.combat)};
  const c=glass.getContext("2d");
  c.filter="hue-rotate(-36deg) saturate(145%)";
  c.drawImage(a.realm5,0,0,W,H);
  c.filter="none";c.save();c.translate(0,H);c.scale(1,-1);
  c.globalCompositeOperation="screen";
  c.globalAlpha=.31;c.drawImage(a.village,0,0,W,H);c.restore();
  const wash=c.createRadialGradient(753,510,50,753,510,779);
  wash.addColorStop(0,"#12195763");wash.addColorStop(.65,"#160f47a1");
  wash.addColorStop(1,"#080d32bd");c.fillStyle=wash;c.fillRect(0,0,W,H);
  c.save();c.translate(765,472);c.scale(1,.61);
  rim(c,450,2,"#ffe59870");rim(c,464,.8,"#e1f9ff97");rim(c,474,1,"#e9e5fc6f");
  for(let i=0;i<96;i++){
    c.rotate(TAU/96);
    if(i%8===0)gem(c,0,462,17,"#fff0bcea");
    else gem(c,0,463,i%4===0?7:3.5,"#b8edffaf");
    if(i%16===0){
      c.beginPath();c.moveTo(-39,449);c.lineTo(0,412);
      c.lineTo(39,449);c.lineTo(0,522);c.closePath();
      c.lineWidth=1.4;c.strokeStyle="#fff2d3aa";c.stroke();
      gem(c,0,496,13,"#7bf3fbbe");
    }
  }
  c.restore();
  // A lit bevel shows where this particular field's traversable area ends.
  groundOutline(zone,c);c.rect(0,0,W,H);c.fillStyle="#0c102e6e";c.fill("evenodd");
  groundOutline(zone,c);c.lineJoin="round";c.lineWidth=8;c.strokeStyle="#94beed23";c.stroke();
  c.lineWidth=1.6;c.strokeStyle="#bedffbc7";c.stroke();
}
export function paintGlassFloor(v,g,t,a){
  const c=v.c;
  c.drawImage(glass||a.realm5,0,0,W,H);
  if(v.vfx.lite||v.preset.id==="low")return;
  c.save();
  for(let i=0;i<56;i++){
    const x=(i*187.12)%W+sin(i*17+t*.8)*19,y=(i*119.77)%H+12*cos(i+t*.44);
    const f=sin(i*15+t*2)*.5+.5;
    c.globalAlpha=.13+.56*f;
    star(c,x,y,1+f*4,i%4?"#a4f6ff":"#ffebb7");
  }
  c.translate(765,472);c.scale(1,.61);c.rotate(t*.075);
  for(let j=0;j<6;j++){
    c.rotate(PI/3);c.lineWidth=1;
    c.beginPath();c.arc(0,0,443,.1,.72);c.strokeStyle="#faf4da77";c.stroke();
    c.globalAlpha=.7;star(c,443,0,8,"#f6e8bb");
  }
  c.restore();
}
// Tied to the fixed wind-up and strike, so the real danger line remains
// visible under the blade at every frame rate, including reduced effects.
function moonfall(v,d,lite){
  const c=v.c,t=d.cast/d.span;
  c.save();c.translate(d.markX,d.markY);
  if(d.cast>0){
    const y=-132-108*t;
    v.glow(0,y,76,"#67efff80");
    gem(c,0,y-29,83,"#2b1b60");gem(c,0,y-29,77,"#ffedbe");gem(c,0,y-29,71,"#7a84e4");
    c.fillStyle="#e6fbff";c.beginPath();c.moveTo(-17,y-44);c.lineTo(0,y-94);c.lineTo(0,y+42);c.fill();
    for(let j=-1;j<2;j+=2){
      c.beginPath();c.moveTo(j*26,y-32);c.lineTo(j*49,y-72);c.lineTo(j*46,y-25);c.closePath();
      c.fillStyle="#fff0bd";c.fill();
    }
    star(c,0,y-34,24,"#fffcdc");
    c.strokeStyle=t<.24?"#fff5b1":"#ffe7ec";c.lineWidth=2;
    for(let j=-1;j<2;j+=2){
      c.beginPath();c.moveTo(j*32,18);c.lineTo(j*88,18);c.lineTo(j*74,10);
      c.moveTo(j*88,18);c.lineTo(j*74,26);c.stroke();
    }
    v.text("星穹斩 · 侧闪",0,-45,16,"#fff7b3");
  }else{
    const f=d.tempo/.36;
    c.globalAlpha*=f;
    c.fillStyle="#8bcbf955";c.fillRect(-24*f,-493,48*f,986);
    c.fillStyle="#f1fffe";c.fillRect(-3*f,-493,6*f,986);
    if(!lite)for(let i=0;i<18;i++){
      const x=(i%2?1:-1)*(1-f)*(30+sin(i)*120);
      gem(c,x,i*41-380,6+f*14,i%3?"#bddeff":"#ffe2a5");
    }
  }
  c.restore();
}
function body(v,m,x,y,t,lite,clone){
  const c=v.c,d=m.duel,wind=d.cast>0?1-d.cast/d.span:0;
  const charge=d.cast>0,swing=d.tempo>0;
  const sheet=charge||swing?"combat":"lumi";
  const frame=charge?6+min(2,floor(3*wind)):swing?9+min(2,floor((1-d.tempo/.36)*3)):4+floor(t*4)%4;
  const breathe=sin(t*3.7),size=(clone?.84:1)*m.size/320;
  const colour=WEAPONS[d.weapon].color;
  c.save();c.translate(x,y);
  if(clone)c.globalAlpha*=.46;
  c.save();c.scale(1,.29);
  c.fillStyle="#0a0c4475";c.beginPath();c.arc(0,0,49,0,TAU);c.fill();
  rim(c,48+4*wind,2,colour);c.restore();
  if(!clone){
    v.glow(0,-81,117,"#8cf6ff55");
    c.save();c.translate(0,-85+breathe*3);c.rotate(-t*.27);
    const r=72+wind*8;
    rim(c,r,1,"#c1f4ffb9");rim(c,r+7,1.5,"#fee9a597");
    for(let j=0;j<8;j++){
      c.rotate(PI/4);gem(c,0,r,j%2?7:14,"#fff3bb");gem(c,0,r,j%2?4:10,colour);
    }
    c.restore();
  }
  c.save();c.translate(0,-7+breathe*4+min(1,d.riposte*3)*15);
  c.scale((m.face||1)*size,size);c.rotate(.026*breathe+(swing?d.tempo*.37:-.08*wind));
  c.translate(-160,-307);
  drawLumiCell(c,scribe[sheet],sheet,frame,false,"night",d.proxy,lite,0,1);
  c.restore();
  if(swing){
    c.save();c.translate(0,-68);c.rotate(d.arc);c.globalAlpha*=d.tempo/.36;
    c.lineCap="round";c.lineWidth=10;c.strokeStyle=colour;
    c.beginPath();c.arc(0,0,88,-1.32,1.1);c.stroke();c.lineWidth=3;c.strokeStyle="#fff";c.stroke();
    c.restore();
  }
  if(!clone&&d.cast>0&&d.windName!=="星穹斩 · 侧闪")v.text(d.windName,0,-151,15,"#ffe59f");
  c.restore();
}
export function paintGlassActor(v,m,x,y,t,a){
  if(!scribe)return false;
  const c=v.c,d=m.duel,lite=v.vfx.lite||v.preset.id==="low";
  if(m.phase===3){
    const u=d.windName==="星穹斩 · 侧闪"&&(d.cast>0||d.tempo>0);
    if(u)moonfall(v,d,lite);
    if(!d.riposte&&d.clones[0].x)for(const o of d.clones){
      const r=u?max(0,(d.cast/d.span-.25)*1.34):1;
      body(v,m,x+(o.x-x)*r,y+(o.y-y)*r,t,true,true);
    }
    if(d.riposte){
      c.save();c.globalAlpha*=d.riposte;
      const r=140*(1-d.riposte);
      for(let i=0;i<18;i++)gem(c,x+cos(7*i)*r,y-80+sin(i*7)*r,6+i%3*5,"#b0efff");
      c.restore();
    }
  }
  body(v,m,x,y,t,lite,false);
  return true;
}
