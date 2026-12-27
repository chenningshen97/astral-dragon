import { furnishedRoom } from "./decor.js";
// Field effects share the estate clock and the existing crop/prop atlases.
// Two small ring buffers also allow a second action before the first settles.
// The arcs and their individual grains/drops are sampled analytically: no
// per-frame emitters, image decoding, gradients, or timer-based state changes.
import { glint } from "./actors.js";
import { sound } from "./audio.js";
import { drawProp } from "./estateAtlas.js";
import { drawCrop } from "./harvest.js";
import { drawLife, flowerIds } from "./lifeArt.js";

const TAU=2*Math.PI;
const cap=x=>Math.max(0,Math.min(1,x));
const ease=u=>u*u*(3-2*u);
const mix=(a,b,u)=>a+(b-a)*u;
const arc=u=>4*u*(1-u);
const labels=["1","2","3","4","5","6","7","8","9"];
const grainTime=j=>.21+(j%3)*.036+(j<3?.065:0);
const rowX=j=>(j%3-1)*50+(j<3?-5:5);
const rowY=j=>j<3?-7:23;

function ellipse(c,x,y,w,h,angle,color) {
  c.fillStyle=color;
  c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fill();
}
function ripple(c,x,y,u,size) {
  if(u<0 || u>=1) return;
  const r=2+size*(1-(1-u)**2);
  c.lineWidth=.4+1.1*(1-u);
  c.strokeStyle="#4b8cae";
  c.beginPath();c.ellipse(x,y+.8,r,r*.32,0,0,TAU);c.stroke();
  c.strokeStyle="#dfffff";
  c.beginPath();c.ellipse(x,y,r,r*.32,0,.27,5.6);c.stroke();
}

function workSound(kind) {
  if(kind==="water") {
    sound(263,.11,.018,.65,0,"triangle");
    sound(465,.112,.019,1.86,.14);
    sound(581,.103,.014,1.72,.23);
    sound(369,.129,.019,2.02,.33);
    sound(611,.14,.011,1.48,.45);
  } else if(kind==="harvest" || kind==="press") {
    sound(222,.14,.024,.54,0,"triangle");
    sound(392,.17,.017,1.44,.092);
    sound(782,.32,.022,1.012,.29);
    sound(1174,.26,.012,1.019,.34);
  } else {
    sound(213,.08,.03,.39,0,"triangle");
    sound(337,.085,.019,.76,.19,"triangle");
    sound(472,.083,.017,.64,.26,"triangle");
    sound(511,.172,.011,1.39,.35);
  }
}

export class Fieldwork {
  constructor(low,reduced) {
    this.low=low;
    this.reduced=reduced;
    this.steps=Array.from({length:8},()=>({at:0,x:0,y:0,side:0}));
    this.casts=Array.from({length:6},()=>({
      at:0,kind:"",index:0,crop:null,x:0,y:0,px:0,py:0,side:1,garden:false,
    }));
    this.started=new Float64Array(9);
    this.wet=new Float64Array(9);
    this.clear();
  }
  clear() {
    this.started.fill(-10);
    this.wet.fill(-10);
    for(const s of this.steps) s.at=-10;
    for(const a of this.casts) a.at=-10;
    this.stepId=this.castId=0;
    this.active=null;
    this.lastStep=-10;
  }
  work(actor,o,kind,index,crop,p=actor.p) {
    workSound(kind);
    if(this.reduced) return;
    const a=this.casts[this.castId++%this.casts.length];
    a.help=p!==actor.p;
    this.active=a;
    a.at=actor.t;
    a.kind=kind;
    a.garden=actor.area==="flowers";
    a.index=index;
    a.crop=kind==="press"?flowerIds[actor.s.life.terrace.flowers[index].type]:crop;
    a.x=o.x;a.y=o.y-(a.garden?41:37);
    a.px=p.x;a.py=p.y;
    a.side=p.face;
    if(kind==="water") this.wet[index]=a.at;
    if(kind==="plant"||kind==="replace") this.started[index]=a.at;
    else if(kind!=="water") this.started[index]=-10;
  }
  sprout(index,j,t) {
    const u=cap((t-this.started[index]-grainTime(j))/.23);
    return 1+(u-1)**2*(2.7*u-1);
  }
  wetness(index,t) {
    return ease(cap((t-this.wet[index]-.22)/.43));
  }
  lean(actor) {
    const a=this.active;
    if(!a || a.help || actor.t-a.at>.56 || Math.abs(actor.p.x-a.px)+Math.abs(actor.p.y-a.py)>3) return 0;
    return Math.sin(Math.PI*cap((actor.t-a.at)/.56)**.73);
  }
  foot(actor) {
    if(!this.reduced) {
      const p=actor.p,s=this.steps[this.stepId++%this.steps.length];
      s.at=actor.t;
      s.side=(Math.floor(p.gait.phase)&1)?-1:1;
      s.x=p.x+p.dir.y*s.side*5;
      s.y=p.y-p.dir.x*s.side*2;
    }
    // Footfalls are distance-driven, with a gate for fast click-to-run turns.
    if(actor.t-this.lastStep<.18) return;
    this.lastStep=actor.t;
    sound(furnishedRoom(actor.area)?203:145,.071,.008,.53,0,"triangle");
  }
  ground(c,actor) {
    const snow=!furnishedRoom(actor.area)&&actor.sky.weather==="snow",life=snow?1.25:.48;
    if(this.reduced || !this.stepId || actor.t-this.steps[(this.stepId-1)%this.steps.length].at>life) return;
    const wet=!furnishedRoom(actor.area) && (actor.sky.weather==="rain" || actor.sky.weather==="storm");
    c.save();
    for(let i=0;i<this.steps.length;i++) {
      const s=this.steps[i],u=(actor.t-s.at)/life;
      if(u<0 || u>=1) continue;
      c.globalAlpha=(1-u)**2;
      if(snow){
        ellipse(c,s.x,s.y+1,5.3,2.8,-s.side*.21,"#f1edfc");
        ellipse(c,s.x,s.y,4.6,2.1,-s.side*.21,"#867999cf");
      }else if(wet) ripple(c,s.x,s.y,u,14);
      else if(furnishedRoom(actor.area)) ellipse(c,s.x,s.y,5.5+u*3,1.9,-s.side*.21,"#fff3c853");
      else {
        ellipse(c,s.x,s.y,5,2,-s.side*.21,"#54304479");
        const flower=actor.area==="flowers";
        for(let k=0;k<(this.low?1:3);k++) {
          const x=s.x+s.side*(u*13+k*3),y=s.y-arc(u)*(5+k*3)+k;
          ellipse(c,x,y,2.6-u,1.3,s.side*(u*3+k),flower?"#ffcadf":"#ffe1a8");
        }
      }
    }
    c.restore();
  }
  draw(c,actor,above) {
    if(!this.castId || actor.t-this.active.at>1.33) return;
    c.save();
    for(let i=0;i<this.casts.length;i++) {
      const a=this.casts[i],t=actor.t-a.at;
      if(t<0 || t>1.33) continue;
      const hand=above && a===this.active && (a.help || Math.abs(actor.p.x-a.px)+Math.abs(actor.p.y-a.py)<5);
      if(a.kind==="water") shower(c,a,t,hand,this.low,above);
      else if(a.kind==="harvest"||a.kind==="press") gather(c,a,t,hand,this.low,actor,above);
      else if(!above) sow(c,a,t,this.low);
    }
    c.restore();
  }
}

// Grains land at the same roots as the six plants. A short recoil through
// the final sprout scale lets the leaves settle without sliding the roots.
function sow(c,a,t,low) {
  if(t>.67) return;
  const count=a.garden?1:6;
  for(let i=0;i<count;i++) {
    const targetX=a.x+(a.garden?0:rowX(i)),targetY=a.y+(a.garden?7:rowY(i));
    const u=(t-grainTime(i))/.31;
    if(u<0) {
      const f=cap(1+u*.31/.21);
      if(!f) continue;
      const x=mix(a.px+a.side*13,targetX,f),y=mix(a.py-30,targetY,f)-arc(f)*24;
      c.globalAlpha=1;
      ellipse(c,x,y,3.5,2.3,f*5+i,"#814621");
      ellipse(c,x,y-.8,2.9,1.8,f*5+i,"#ffda7c");
      if(!low) glint(c,x-1,y-2,4*arc(f),i+f,.16);
    } else if(u<1) {
      c.globalAlpha=1-u;
      for(let k=0;k<(low?1:3);k++) {
        const x=targetX+(k-1)*u*14+(i%2?2:-2),y=targetY-arc(u)*(8+(i+k)%3*3);
        ellipse(c,x,y,2.8,1.9,u*5+k,"#773734");
        ellipse(c,x,y-.9,2.5,1.4,u*5+k,"#cf8452");
      }
      if(!low) glint(c,targetX+5,targetY-11,7*arc(u),u,.3);
    }
  }
}

function shower(c,a,t,hand,low,above) {
  if(t>.91) return;
  // The rose on the atlas faces left. Mirror the can with the sprite;
  // aim from the rose to each landing point rather than from the plot.
  const tilt=.35*arc(cap(t/.54)),cx=a.px+a.side*21,cy=a.py-23-5*arc(cap(t/.54));
  if(hand && t<.54) {
    c.save();
    c.globalAlpha=cap(t*16)*cap((.54-t)*10);
    c.translate(cx,cy);c.scale(-a.side,1);c.rotate(-tilt);
    drawProp(c,"can",0,13,44);
    c.restore();
  }
  if(above) return;
  const n=low?7:18;
  for(let j=0;j<n;j++) {
    const u=(t-.052-.32*j/(n-1))/.22;
    if(u<=0 || u>=2.38) continue;
    const x1=a.x+(j*37%114-57)*(a.garden?.73:1),y1=a.y+(j*19%44-20)*(a.garden?.7:1);
    if(u<1) {
      const x=mix(cx+19*a.side,x1,u),y=mix(cy+6,y1,u)-arc(u)*12;
      const ang=Math.atan2(y1-cy-6+48*(2*u-1),x1-cx-a.side*19);
      c.globalAlpha=.95;
      ellipse(c,x,y,3.7,1.85,ang,"#459dd9");
      ellipse(c,x,y-.57,2.8,1.27,ang,"#c2fdff");
    } else {
      const f=cap((u-1)/1.38);
      c.globalAlpha=(1-f)*.93;
      if(!(j%2)) ripple(c,x1,y1,f,11);
      if(!low) {
        ellipse(c,x1+(j%2?9:-9)*f,y1-arc(f)*6,1.65,1.1,f*6,"#f1ffff");
        if(!(j%3)) glint(c,x1+4,y1-6,5*arc(f),f,.28);
      }
    }
  }
}

function gather(c,a,t,hand,low,actor,above) {
  const bx=a.px+21*a.side,by=a.py-17;
  if(!above && t<.39) {
    for(let j=0;j<(a.garden?1:6);j++) {
      const f=cap((t-j*.016)/.30);
      const x=mix(a.x+(a.garden?0:rowX(j)),bx,f),y=mix(a.y+(a.garden?-9:rowY(j)),by,f)-arc(f)*32;
      c.globalAlpha=1-f*f;
      if(a.garden) drawLife(c,a.crop,x,y,47-15*f);
      else drawCrop(c,a.crop,3,x,y,47-30*f,0,true);
    }
  }
  if(hand && !a.garden && t<.6) {
    c.globalAlpha=cap(t*18)*cap((.6-t)*8);
    drawProp(c,"basket",bx,by+15,38+arc(cap(t/.44))*7);
  }
  if(!above && !low && t<.55) {
    c.globalAlpha=1-t/.55;
    for(let j=0;j<9;j++) {
      const x=a.x+(j*37%118-59),h=t*95;
      ellipse(c,x+Math.cos(t*10+j)*9,a.y-h+j%4*7,4,1.9,j+5*t,a.garden?"#ffb5de":"#c8e983");
      glint(c,x,a.y-10-h,6,t+j,.34);
    }
  }
  if(!above) return;
  // The two earned items travel to the pantry indicator above the seed case.
  const tx=actor.camX+(actor.width-118)/actor.scale,ty=actor.camY+(actor.height-135)/actor.scale;
  const n=a.garden?1:2;
  for(let j=0;j<n;j++) {
    const u=(t-.29-.07*j)/.45;
    if(u<=0 || u>=1) continue;
    const f=ease(u),x=mix(bx,tx,f),y=mix(by,ty,f)-arc(f)*(54+j*22);
    c.globalAlpha=cap(u*8);
    if(!low) for(let k=1;k<=4;k++){
      const v=ease(cap(u-.014*k));
      glint(c,mix(bx,tx,v),mix(by,ty,v)-arc(v)*(54+j*22),8-k*1.6,t+k,.44);
    }
    if(a.garden) drawLife(c,a.crop,x,y+15,36);
    else drawCrop(c,a.crop,3,x,y+15,33+arc(u)*6,0,true);
  }
  if(t>.72) {
    c.globalAlpha=cap((t-.72)*14)*cap((1.33-t)*4);
    badge(c,tx,ty,a.garden?"花签":"+2",a.crop,a.garden?"press":"stock",true);
    glint(c,tx+18,ty-9,12*arc(cap((t-.72)/.39)),t,.25);
  }
}

function badge(c,x,y,text,crop,kind,gold) {
  c.fillStyle="#30203aed";
  c.strokeStyle=gold?"#ffda85":"#fcf0dd";
  c.lineWidth=1.3;
  c.beginPath();c.roundRect(x-22,y-12,44,24,12);c.fill();c.stroke();
  if(kind==="water") drawProp(c,"can",x-9,y+7.5,21);
  else if(kind==="harvest") drawProp(c,"basket",x-9,y+9,20);
  else if(kind==="press") drawLife(c,crop,x-10,y+8,18);
  else drawCrop(c,crop,3,x-10,y+9,19,0,true);
  c.fillStyle=gold?"#ffd976":"#fff8ea";
  c.font=kind==="press"?"bold 9px sans-serif":"bold 12px system-ui";
  c.textAlign="center";c.textBaseline="middle";
  c.fillText(text,x+9,y+.5);
}

export function drawOrders(c,orders,t) {
  c.save();
  for(let i=0;i<orders.length;i++) {
    const job=orders[i],x=job.o.x,y=job.o.y-55;
    badge(c,x,y,labels[i],job.crop,job.kind,!i);
    if(!i) glint(c,x+20,y-7,5+Math.cos(t*7)*2,t,.3);
  }
  c.restore();
}
