import { prepareScenes, pet, drawMeadow, drawTank } from "./daylight.js";
import { prepareLife } from "./lifeArt.js";
import { weaponStyle } from "./gear.js";
// Painted props are trimmed in atlas space, never re-encoded per animation frame.
import { LumiRig } from "./rig.js";
import { glint, drawFriend } from "./actors.js";
import { FIXED_DT, MAX_FRAME_DT } from "./perf.js";
import { weatherAt } from "./weather.js";

const boxes = [
  [68,7,218,307], [340,9,270,300], [634,6,287,308], [937,50,305,261],
  [30,320,262,305], [340,316,256,306], [653,317,257,304], [932,332,316,295],
  [9,641,303,282], [316,630,306,294], [638,624,289,302], [947,639,305,269],
  [4,960,308,270], [323,1006,249,223], [599,939,269,293], [874,926,379,310],
  [20,1,396,407], [437,0,382,406], [827,12,426,394],
  [29,412,380,429], [446,410,369,434], [835,411,414,430],
  [42,873,350,362], [421,868,390,365], [832,851,406,375],
];
const ids = ["lamp","shelf","chair","desk","planter","globe","harp","bed","pond",
  "berry","wheat","mint","egg","hatchling","young","crown","read","yawn","sleep",
  "water","mix","hold","jam","bread","tea"];
const indices = Object.fromEntries(ids.map((id,i)=>[id,i]));
const sheets = ["cottage_items", "cottage_lumi"];
export const eggStages = ids.slice(12,16);
const dragonSizes = [119,119,143,166];
const sizes = [188,188,163,165,123,142,193,201,160];
export const spots = [[106,244],[408,239],[658,240],[73,372],[209,357],[803,372],
  [164,539],[412,377],[717,531]];
const source = i => sheets[+(i >= 16)];
// SVG viewBox clips to hand-measured ink bounds, including the asymmetric dragon row.
export function itemIcon(id) {
  const i = indices[id];
  return `<svg class="nest-art" aria-hidden="true" viewBox="${boxes[i].join(' ')}"><image width="1254" height="1254" href="./art/${source(i)}.webp"/></svg>`;
}

const loaded = {};
export function roomReady() {
  return !!(loaded.cottage?.naturalWidth && loaded.cottage_items?.naturalWidth && loaded.cottage_lumi?.naturalWidth);
}
export function prepareRoom() {
  prepareScenes();
  if (loaded.cottage) return;
  for (const key of ["cottage", ...sheets]) {
    const im = new Image();
    im.src = "./art/" + key + ".webp";
    loaded[key] = im;
  }
}
export function stamp(c,i,x,y,size) {
  const im = loaded[source(i)];
  if (!im.naturalWidth) return;
  const box=boxes[i], k=size/Math.max(box[2],box[3]);
  c.drawImage(im,box[0],box[1],box[2],box[3],x-box[2]*k/2,y-box[3]*k,box[2]*k,box[3]*k);
}
function shadow(c,x,y,r) {
  c.fillStyle="#51243e4d";
  c.beginPath();
  c.ellipse(x,y,r,r*.21,0,0,Math.PI*2);
  c.fill();
}

const glass = {dawn:"#ffe2ca18",day:"#fff7c905",dusk:"#ff6a6c40",night:"#15114494"};
const room = {dawn:"#ffbc7807",day:"#ffedba02",dusk:"#cd5a5828",night:"#160e536a"};
function light(c,sky,t,lite) {
  c.fillStyle = room[sky.phase];
  c.fillRect(0,0,900,600);
  c.save();
  c.beginPath();
  c.ellipse(450,81,109,68,0,0,Math.PI*2);
  c.clip();
  c.fillStyle = glass[sky.phase];
  c.fillRect(330,0,240,153);
  if (sky.weather==="mist" || sky.weather==="storm") {
    c.fillStyle = sky.weather==="mist"?"#b3ceeb66":"#493d7466";
    c.fillRect(330,0,240,153);
  }
  if (!lite) {
    const rain = sky.weather==="rain" || sky.weather==="storm";
    if (rain || sky.weather==="snow") {
      c.beginPath();
      c.strokeStyle="#fffaffcc";
      c.lineWidth=rain?1.6:3.8;
      c.lineCap="round";
      for(let i=0;i<46;i++) {
        const x=340+(i*173%227)+Math.sin(t*1.1+i)*8;
        const y=(i*41+t*(rain?325:23)*(1+(i%6)*.06))%170-9;
        c.moveTo(x,y);
        c.lineTo(x-(rain?3:.1),y+(rain?13:.9));
      }
      c.stroke();
    } else if (sky.night) {
      for (let i=0;i<16;i++) glint(c,345+i*83%218,11+i*49%120,2.8+Math.sin(t+i)*1.8,0);
    }
  }
  c.restore();
  if (!lite) {
    glint(c,813,152,23+4*Math.sin(t*9)+3*Math.cos(t*21),.14,.8);
    glint(c,452,46,9+6*Math.sin(t*1.7),t*.11,.85);
    for (let i=0;i<13;i++) {
      const u=(i*.37+t*.06)%1;
      glint(c,125+i*191%650+6*Math.sin(i+t),504-u*306,
        4.3*Math.sin(u*Math.PI),i+t*.5,.64);
    }
  }
}

export function prop(c,i,id,t,lite,dim,scale=1) {
  const k=indices[id], p=spots[i], size=sizes[k]*scale*(i<3 ? .9 : i<6 ? 1 : 1.04);
  const x=p[0], y=p[1];
  shadow(c,x,y-6,size*(k===0 ? .19 : .36));
  stamp(c,k,x,y,size);
  if (lite) return;
  if (k===0 && !dim) glint(c,x+.096*size,y-.61*size,19+5*Math.cos(t*3.2),.05);
  if (k===5 || k===8) glint(c,x+Math.cos(t)*size*.19,y-size*(k===5 ? .62 : .29)+Math.sin(t)*4,
    7+Math.sin(t*2)*6,t*.63);
}

export function cottageBackdrop(c,sky,t,lite) {
  if (loaded.cottage?.naturalWidth) c.drawImage(loaded.cottage,0,0,900,600);
  light(c,sky,t,lite);
}

// Only the room consumes the main loop while it is open. No timers on a save.
export class Room {
  constructor(canvas, s, atlas, low, reduced) {
    prepareRoom();
    this.canvas=canvas;
    this.ctx=canvas.getContext("2d");
    this.s=s;
    this.reduced=reduced;
    this.low=low;
    this.rig=new LumiRig();
    this.player={vx:0,vy:0,drawn:0,face:1,gait:{speed:0,amplitude:0,phase:0}};
    this.opts={atlas,outfit:s.life.outfit,weaponStyle:weaponStyle(s.gear.bag.find(item=>item.id===s.gear.equipped.weapon)),player:this.player,appearance:s.dragon.appearance,scale:1.54,face:1,
      preview:true,drawShadow:true,lite:low||reduced};
    this.x=445;
    this.goal=445;
    this.t=this.acc=this.until=this.burst=0;
    this.pose=-1;
    this.dirty=true;
    this.dim=false;
    this.rig.update(this.player,FIXED_DT,this.opts.appearance);
  }
  setTab(tab) {
    if (this.tab===tab) return;
    this.tab=tab;
    this.dirty=true;
    const fitting=tab==="closet";
    this.player.drawn=Number(fitting);
    this.opts.scale=fitting?3:1.54;
    this.opts.face=this.player.face=1;
    this.opts.preview=true;
    if(fitting) {
      this.turnIndex=0;
      this.pose=-1;
      this.player.vx=this.player.vy=this.player.gait.amplitude=this.player.gait.speed=0;
      this.rig.update(this.player,FIXED_DT,this.opts.appearance);
    }
  }
  turn() {
    // Show both profiles and the embroidered back using the actual travel cells.
    this.turnIndex=(this.turnIndex+1)%4;
    const dir=this.turnIndex, p=this.player;
    p.face=this.opts.face=dir===3?-1:1;
    p.vx=dir===1?82:dir===3?-82:0;
    p.vy=dir===2?-82:0;
    p.gait.phase=dir ? .5:0;
    p.gait.speed=p.gait.amplitude=dir ? .38:0;
    this.rig.update(this.player,FIXED_DT,this.opts.appearance);
    this.dirty=true;
  }
  animate(kind, duration=2.4) {
    this.dirty=true;
    this.burst=this.t+1.14;
    this.pose=indices[kind]??-1;
    this.until=this.t+duration;
    if (this.pose<0) this.rig.triggerGesture(kind);
  }
  step() {
    const h=FIXED_DT, p=this.player;
    const t=this.t+=h;
    if(this.tab==="tank" || this.tab==="flowers") return;
    if(this.tab==="closet") {
      if (this.turnIndex) p.gait.phase+=h*3.4;
      this.rig.update(p,h,this.opts.appearance,false,-1);
      return;
    }
    const a=t%29;
    if (t>=this.until) {
      this.pose=a>25?18:a>23?17:a>14&&a<20?16:-1;
      this.goal=a>9&&a<22?404:445;
    }
    const delta=this.goal-this.x;
    p.vx=Math.abs(delta)>1 && this.pose<0 ? Math.sign(delta)*84:0;
    if (p.vx) p.face=this.opts.face=Math.sign(p.vx);
    this.x+=p.vx*h;
    p.gait.speed=p.gait.amplitude=p.vx ? .38 : 0;
    p.gait.phase+=h*Math.abs(p.vx)/22;
    this.rig.update(p,h,this.opts.appearance,this.s.cottage.guest!==-1,-1);
  }
  tick(dt) {
    const cv=this.canvas, c=this.ctx;
    const width=Math.min(1800,Math.ceil(cv.clientWidth*Math.min(devicePixelRatio||1,this.low?1.4:2.5)));
    if (!width) return;
    if (width!==cv.width) {
      cv.width=width;
      cv.height=Math.round(width*2/3);
      this.dirty=true;
    }
    if (!this.reduced) {
      this.acc+=Math.min(dt,MAX_FRAME_DT);
      while(this.acc>=FIXED_DT) {this.step();this.acc-=FIXED_DT;}
    } else if (!this.dirty) return;
    this.dirty=!(prepareLife().naturalWidth && prepareLife("meadow").naturalWidth && prepareLife("lagoon").naturalWidth && loaded.cottage.naturalWidth&&loaded.cottage_lumi.naturalWidth&&loaded.cottage_items.naturalWidth);
    c.setTransform(cv.width/900,0,0,cv.height/600,0,0);
    this.paint(c);
  }
  paint(c,photo=false) {
    const t=this.t, state=this.s.cottage, lite=this.opts.lite;
    if (this.tab==="tank") return drawTank(c,this.s.life.terrace,t,lite);
    if (this.tab==="flowers") return drawMeadow(c,this.s,t,lite);
    if(loaded.cottage.naturalWidth) c.drawImage(loaded.cottage,0,0,900,600);
    else c.clearRect(0,0,900,600);
    light(c,weatherAt(this.s),t,lite);
    if (this.tab==="closet") {
      c.fillStyle="#24133245";
      c.fillRect(0,0,900,600);
      this.rig.draw(c,450,475,this.opts);
      return;
    }
    for(let i=0;i<9;i++) if(state.layout[i]) prop(c,i,state.layout[i],t,lite,this.dim,.69);
    if (this.dim && !this.editing && state.layout.includes("lamp")) {
      c.fillStyle="#21124d66";
      c.fillRect(0,0,900,600);
    }
    if (this.editing) return;
    if (state.guest!==-1) {
      shadow(c,266,473,41);
      c.save();
      c.translate(266,473-(state.guest?12+6*Math.sin(t*4):0));
      drawFriend(c,state.guest+1,120,t);
      c.restore();
    }
    const y=state.layout[7]?392:442;
    const wild=this.s.life.wild;
    if (wild.cat.adopted) pet(c,"cat",303,557,95,t+1);
    if (wild.fox.adopted) pet(c,"fox",593,560,101,t+2,true);
    const cradling=!photo && this.pose===21;
    if (!cradling) {
      const d=state.dragon;
      const size=dragonSizes[d.level];
      const x=603, foot=466-(d.level?Math.abs(Math.sin(t*1.86))*9:0);
      shadow(c,x,462,40);
      stamp(c,d.level+12,x,foot,size);
      if (!lite && d.startedAt!==null) glint(c,x+14,foot-56,12+Math.sin(t*3)*8,t*.13);
    }
    if (photo) return;
    if (this.pose<0) this.rig.draw(c,this.x,y,this.opts);
    else {
      shadow(c,this.x,y-4,61);
      stamp(c,this.pose,this.x,y,this.pose===18?210:195);
    }
    if (!lite && t<this.burst) {
      const u=1-(this.burst-t)/1.14;
      for(let i=0;i<13;i++){
        const angle=i*2.4;
        glint(c,535+Math.sin(angle)*u*175,392+Math.cos(angle)*u*123-u*104,
          (7+i%3*3)*Math.sin(Math.PI*u),angle-t,.89);
      }
    }
  }
}
