// World-space details sit beneath combat telegraphs. Water, lanterns, frost
// and individual tufts are baked at loading time, never on a change of sky.
import {reflectedPose} from "./rain217.js";
import { skyTime, weatherAt } from "./weather.js";
import { costumeSheet } from "./wardrobe.js";

const TAU = 2 * Math.PI;
const pools = [
  [[755,590,248,83],[544,391,174,61],[856,305,159,49],[1163,489,183,61],[309,487,128,35],[628,708,140,48]],
  [[269,498,152,58],[594,543,196,58],[873,622,216,68],[1146,471,139,58],[761,307,142,50]],
  [[682,713,184,72],[891,389,147,41],[400,593,214,61],[1184,573,163,52]],
  [[350,520,138,44],[504,328,136,47],[494,661,183,58],[316,807,125,45]],
];
// The upper valleys share a weather clock but have different ground
// silhouettes. Small reflecting pools sit off the approach to each gate.
const beyond=[
 [[493,508,167,55],[733,797,227,68],[1101,445,141,42]],
 [],[],
 [[522,496,201,76],[992,694,224,59],[760,801,178,51]],
 [[729,702,205,64],[1008,521,149,53],[527,318,136,44]],
 [[604,471,151,49],[1080,623,210,63],[837,801,182,58]],
 [[738,450,180,55],[453,589,155,41],[986,688,120,42]],
 [[694,702,208,56],[1159,502,168,55],[496,410,179,59]],
 [[496,451,162,58],[1091,518,173,47],[809,733,183,62]],
];
const none=[];
// Anchors follow the painted flowerbeds. Keep stems clear of the paved lanes.
const meadows = [
  [[305,396,49,19],[302,604,95,44],[475,712,76,34],[568,802,62,38],[995,751,94,56],[1152,606,57,50],[1177,327,66,49],[955,913,63,29]],
  [[178,660,90,37],[390,417,60,42],[469,772,113,49],[602,390,81,34],[848,831,119,46],[1184,782,103,36],[1300,416,90,44],[1158,308,69,41]],
  [[115,601,37,63],[1408,561,29,68],[1210,223,57,23],[265,299,36,26]],
  [[152,357,55,25],[126,577,45,65],[298,818,39,39],[665,112,54,24],[874,175,68,31]],
];
// Eave corners and the corresponding impact on ground, all in map space.
const eaves = [
  [[49,341,464],[231,292,437],[267,244,405],[405,133,313],[435,118,270],[582,78,228],[637,78,234],[884,73,212]],
  [], [],
  [[232,176,319],[394,119,280],[491,100,246],[613,71,196],[1346,314,422],[1502,307,439]],
];
const windows = [
  [[8,355,45,61],[167,349,88,66],[148,233,43,47],[303,124,59,58],[513,152,130,86],
    [719,79,47,58],[910,91,47,51],[815,109,65,75]],
  [], [],
  [[312,222,134,85],[488,171,121,79],[1412,353,99,53]],
];
let water, leaves, shops, drift, powder, lantern, glint, track, seed;
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function canvas(w,h) {
  const cv = document.createElement("canvas");
  cv.width=w; cv.height=h;
  return cv.getContext("2d");
}
function halo(c,x,y,r,color,edge) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);
  g.addColorStop(1,edge);
  c.fillStyle=g;
  c.fillRect(x-r,y-r,2*r,2*r);
}
function oval(c,x,y,w,h,color,a=0) {
  c.fillStyle=color;
  c.beginPath();
  c.ellipse(x,y,w,h,a,0,TAU);
  c.fill();
}

// Preserve the original arched frames, mullions and hanging flowers. Only
// warm pixels of the hand-painted lamps are light sources.
function bakeShop(img,[x,y,w,h]) {
  const c=canvas(w,h);
  c.drawImage(img,-x+w/2,-y+h/2,1536,1024);
  const data=c.getImageData(0,0,w,h), pixels=data.data;
  for (let i=0;i<pixels.length;i+=4) {
    const r=pixels[i], g=pixels[i+1], b=pixels[i+2];
    const dx=((i/4)%w-w/2)/(w*.55), dy=(Math.floor(i/4/w)-h/2)/(h*.55);
    const intensity=Math.min(1,(g-82)/90,(r-b+20)/85,(r-117)/90);
    pixels[i]=255; pixels[i+1]=196; pixels[i+2]=89;
    pixels[i+3]=255*Math.max(0,intensity)*Math.max(0,Math.min(1,(1-dx*dx-dy*dy)*4));
  }
  c.putImageData(data,0,0);
  return {x,y,w,h,cv:c.canvas};
}

// The reflected map is compressed towards the far bank. Underlying cobbles
// remain visible, and the same silhouette clips moving, costumed characters.
function bakePool(img,[x,y,w,h]) {
  const c=canvas(w,h), path=new Path2D();
  const n=66, start=random()*TAU;
  for (let i=0;i<n;i++) {
    const a=i/n*TAU, m=.79+.13*Math.sin(a*3+start)+.06*Math.cos(a*8-start)+.04*random();
    const dx=w*(.5+m*.46*Math.cos(a)), dy=h*(.5+m*.46*Math.sin(a));
    if (i) path.lineTo(dx,dy); else path.moveTo(dx,dy);
  }
  path.closePath();
  c.save();
  c.clip(path);
  c.translate(w/2,h*.22);
  c.scale(1,-.29);
  c.drawImage(img,-x,-y+h*.22,1536,1024);
  c.restore();
  const depth=c.createLinearGradient(0,0,0,h);
  depth.addColorStop(0,"#284885bf"); depth.addColorStop(.55,"#739fcca0"); depth.addColorStop(1,"#d6faff9e");
  c.fillStyle=depth; c.fill(path);
  c.strokeStyle="#ecffffba"; c.lineWidth=1.15; c.stroke(path);
  c.save(); c.clip(path);
  for(let i=0;i<38;i++) oval(c,random()*w,random()*h,2+12*random(),.25+random()*.45,"#dcf7ff78");
  c.restore();
  return {x,y,w,h,path,cv:c.canvas};
}

// One brush holds several blades sharing a root and a bell of tiny petals.
function tuft(i,shade) {
  const c=canvas(116,100);
  c.scale(2,2); c.translate(29,47);
  oval(c,0,-1,20,3,"#253b4c49");
  const green = shade ? ["#174272","#188f8f","#8adba1"] : ["#49712c","#91b62c","#e1ed7f"];
  const petal = shade ? ["#9eeaff","#c8b7ff","#56baff"] : ["#fff9de","#91caff","#efb2fc"];
  for (let k=0;k<12;k++) {
    const x=random()*18-9, tip=x*1.8+random()*11-5, y=-11-random()*(29-Math.abs(tip));
    const ramp=c.createLinearGradient(0,0,0,y);
    ramp.addColorStop(0,green[0]); ramp.addColorStop(.52,green[1]); ramp.addColorStop(1,green[2]);
    c.fillStyle=ramp;
    c.beginPath(); c.moveTo(x-2,0); c.quadraticCurveTo(tip*.66,y*.75,tip,y);
    c.quadraticCurveTo(x*.95,y*.42,x+2,0); c.fill();
    if(k>7 && i%3) {
      oval(c,tip,y+1,3.6,2.1,"#3b49828f");
      for(let a=0;a<TAU;a+=TAU/5) oval(c,tip+Math.sin(a)*2.2,y+Math.cos(a)*1.6,1.75,1.28,petal[i%3-1],a);
      oval(c,tip,y,1.4,1.4,"#ffda6d");
      oval(c,tip-1,y-1,.82,.82,"#fffdf5");
    }
  }
  return c.canvas;
}
function bakeMeadows(beds,z) {
  const list=[], bank=Array.from({length:9},(_,i)=>tuft(i,z===1));
  for (const [x,y,w,h] of beds) {
    for (let i=0;i<12;i++) {
      const a=random()*TAU, d=Math.sqrt(random());
      list.push({x:x+w*d*Math.cos(a), y:y+h*d*Math.sin(a), size:.46+random()*.57, cv:bank[i%9]});
    }
  }
  return list.sort((a,b)=>a.y-b.y);
}

// A single half-resolution mask for all four maps. Several scales of
// wind-blown powder keep gaps in the coat so the paving stays legible.
function frostMask() {
  const c=canvas(768,512), image=c.createImageData(768,512);
  const grain=new Float32Array(256*256);
  for(let i=0;i<grain.length;i++) grain[i]=random();
  function noise(x,y) {
    const col=Math.floor(x), row=Math.floor(y), a=x-col, b=y-row;
    const i=(row*256+col)&65535;
    const top=grain[i]*(1-a)+grain[(i+1)&65535]*a;
    const bottom=grain[(i+256)&65535]*(1-a)+grain[(i+257)&65535]*a;
    return top*(1-b)+bottom*b;
  }
  const pixels=image.data;
  for(let y=0;y<512;y++) for(let x=0;x<768;x++) {
    const i=(y*768+x)*4;
    const height=noise(x/53,y/29)*.44+noise(x/19,y/12)*.27+
      noise(x/7,y/4)*.17+noise(x/3,y/2)*.08+random()*.08;
    pixels[i]=219+30*height;
    pixels[i+1]=237+16*height;
    pixels[i+2]=255;
    pixels[i+3]=Math.max(15,Math.min(170,75+(height-.52)*590));
  }
  c.putImageData(image,0,0);
  return c.canvas;
}

export function bakeSeasons(assets,maps) {
  if(water) return;
  seed=196;
  water=pools.map((entries,z)=>entries.map(p=>bakePool(assets[maps[z]],p)));
  shops=windows.map((entries,z)=>entries.map(p=>bakeShop(assets[maps[z]],p)));
  leaves=meadows.map(bakeMeadows);
  const light=canvas(144,144);
  halo(light,72,72,72,"#ff9d3595","#ee7c1900");
  halo(light,72,72,35,"#ffd689ce","#f47b1500");
  glint=light.canvas;
  const lamp=canvas(92,140);
  lamp.scale(4,4);
  lamp.fillStyle="#74423b"; lamp.fillRect(11,1,1,34);
  oval(lamp,11.5,30,1.6,4,"#ed5030");
  oval(lamp,11.5,18,8.6,10,"#833439");
  oval(lamp,11.5,18,7.8,9.5,"#ff6026");
  oval(lamp,11.5,18,5.4,9.2,"#ffb236");
  oval(lamp,11.5,18,2.5,9.2,"#ffed9c");
  for (const y of [8,26]) {
    lamp.fillStyle="#68283e"; lamp.fillRect(6,y,11,2.5);
    lamp.fillStyle="#ffdf74"; lamp.fillRect(7,y,9,1);
  }
  lantern=lamp.canvas;
  const snow=canvas(278,182);
  snow.scale(1,.66);
  halo(snow,139,138,138,"#f5faffdd","#d2eeff00");
  for(let i=0;i<460;i++) {
    const a=random()*TAU, r=random()*125;
    oval(snow,139+r*Math.cos(a),137+r*Math.sin(a),random()*7+.8,random()*4+.4,"#f6feff42");
  }
  drift=snow.canvas;
  powder=frostMask();
  const foot=canvas(52,40);
  foot.scale(2,2);
  oval(foot,12,10,12,8,"#fbffffad");
  oval(foot,12,9,11,7,"#9ab1c586");
  oval(foot,17,9,5.7,5.9,"#355076a5");
  oval(foot,6,9,3.3,4.2,"#355076a5");
  oval(foot,17,10.7,4.4,3.7,"#aec9e569");
  track=foot.canvas;
  for(let z=4;z<maps.length&&z<13;z++)
    water[z]=beyond[z-4].map(p=>bakePool(assets[maps[z]],p));
}

function reflection(view,assets,o,isLumi,pool) {
  if (!o || Math.abs(o.x-pool.x)>pool.w*.5+58 ||
      o.y>pool.y+pool.h*.5 || o.y<pool.y-pool.h*.5-83) return;
  const frame=view.rig.sprite;
  if(isLumi && (o.dragonForm>0 || o.flying || o.mounted)) return;
  const c=view.c, id=isLumi ? frame.index : o.sprite;
  const img=isLumi ? costumeSheet(frame.sheet,assets[frame.sheet],view.outfit) : assets.folk;
  if(!img || !Number.isInteger(id)) return;
  const n=isLumi?4:3;
  const size=isLumi?128:o.size;
  c.save();
  c.clip(pool.path);
  c.globalAlpha*=.69;
  c.translate(o.x-pool.x+pool.w*.5, o.y-pool.y+pool.h*.5+(isLumi?frame.lift*.57:0));
  const flip=frame.sheet==="lumi"&&(frame.index<4||frame.row==="back"||frame.fx==="run"||frame.fx==="fly")
    ? frame.flip:(o.face||1)*(frame.base||1);
  c.scale(isLumi ? (flip||1) : o.sprite === 0 ? o.gait.face : -o.gait.face,-.55);
  reflectedPose(c,img,id,n,size,view.t);
  c.restore();
}
function ripples(c,x,y,age,strength) {
  c.globalAlpha=strength*(1-age)*.96;
  c.beginPath(); c.ellipse(x,y,1+age*18,1+age*5,0,0,TAU); c.stroke();
  if(age<.36) {
    oval(c,x-13*age,y-Math.sin(age*8)*6,1,1.6,"#f3fcff");
    oval(c,x+18*age,y-Math.sin(age*8)*4,1,1.2,"#f3fcff");
  }
}
function rain(view,game,assets,t,alpha,still,storm) {
  const c=view.c, z=game.s.zone;
  c.strokeStyle="#edfeff"; c.lineWidth=1;
  for(const pool of water[z]||none) {
    const {x,y,w,h}=pool;
    if(!view.inView(x,y,w*.58)) continue;
    c.save();
    c.translate(x-w/2,y-h/2);
    c.globalAlpha=alpha*(z === 0 ? .64 : .52);
    c.drawImage(pool.cv,0,0);
    if(!still) {
      reflection(view,assets,game.p,true,pool);
      reflection(view,assets,game.mira,false,pool);
      reflection(view,assets,game.bird,false,pool);
      reflection(view,assets,game.fox,false,pool);
      const p=game.p;
      if(p.run&&!p.flying&&Math.abs(p.x-x)<w*.44&&Math.abs(p.y-y)<h*.46){
        c.save();c.clip(pool.path);
        const u=(p.gait?.phase||0)%1;
        ripples(c,p.x-x+w*.5-(p.vx||0)*u*.12,p.y-y+h*.5-(p.vy||0)*u*.12,u,alpha);
        c.restore();
      }
      for(let i=0;i<3;i++) {
        const u=t*(storm?2.5:1.6)+x+i*.42;
        const a=Math.floor(u)*2.4;
        ripples(c,w*(.5+Math.cos(a)*.24),h*(.5+Math.sin(a)*.21),u%1,alpha*.76);
      }
    }
    c.restore();
  }
  if(still) return;
  for (const drop of eaves[z]||none) {
    const [x,y,ground]=drop;
    if(!view.inView(x,(y+ground)/2,128)) continue;
    const age=(t*(storm?1.77:1.17)+x*.04)%1;
    const k=Math.min(1,age/.55), dx=storm?-12:-4;
    c.globalAlpha=alpha*.9;
    if (age<.55) {
      const xx=x+dx*k, yy=y+(ground-y)*k*k;
      oval(c,xx,yy,1.2,2.4+k,"#effcfe");
      c.beginPath(); c.moveTo(xx,yy); c.lineTo(xx-.11*dx,yy-14*k); c.stroke();
    } else ripples(c,x+dx,ground,(age-.55)/.45,alpha);
  }
}
function snow(view,game,now,alpha) {
  const c=view.c, z=game.s.zone;
  c.globalAlpha=alpha;
  c.drawImage(powder,0,0,1536,1024);
  c.globalAlpha=alpha*.84;
  for(const [x,y,w,h] of meadows[z]||none) {
    if(view.inView(x,y,w*1.9)) c.drawImage(drift,x-w*1.85,y-h*2.13,w*3.7,h*3.7);
  }
  c.globalAlpha=alpha*.39;
  for(const [x,y,w,h] of pools[z]||beyond[z-4]||none) {
    if(view.inView(x,y,w)) c.drawImage(drift,x-w*.9,y-h*1.72,w*1.8,h*3.2);
  }
  c.globalAlpha=alpha*.89;
  for(const [x,y] of eaves[z]||none) {
    if(view.inView(x,y,61)) c.drawImage(drift,x-42,y-27,88,34);
  }
  for(const mark of game.snowTrail.marks) {
    const age=now-mark.time;
    if(age>10 || age<0 || !view.inView(mark.x,mark.y,18)) continue;
    c.globalAlpha=alpha*Math.min(1,(10-age)/6);
    c.save();
    c.translate(mark.x,mark.y); c.scale(1,.76); c.rotate(mark.angle);
    c.drawImage(track,-10,-7,20,14);
    if(age<.42&&!view.vfx.lite){
      const u=age/.42;
      c.globalAlpha*=1-u;
      for(let i=0;i<5;i++){
        const a=1.15*i,r=5+u*(8+i);
        oval(c,Math.sin(a)*r,Math.cos(a)*r-8*Math.sin(Math.PI*u),1.35,.95,"#f8feff");
      }
    }
    c.restore();
  }
}

function wet(w) { return w==="rain" || w==="storm"; }
function lit(watch) { return watch.night ? 1 : watch.phase==="dusk" ? .77 : 0; }
export function paintSeasons(view,game,t,sky,assets) {
  if(!water) return;
  const s=game.s, z=s.zone, c=view.c, now=skyTime(s);
  const still=view.vfx.lite || !view.preset.weather;
  const u=Math.max(0,(now%60-55)/5), f=u*u*(3-2*u);
  const next=f>0 ? weatherAt(s,1) : sky;
  const wetness=wet(sky.weather)*(1-f)+wet(next.weather)*f;
  const frost=(sky.weather==="snow")*(1-f)+(next.weather==="snow")*f;
  const night=lit(sky)*(1-f)+lit(next)*f;
  c.save();
  if(wetness>0) rain(view,game,assets,t,wetness,still,sky.weather==="storm");
  const storm=(sky.weather==="storm")*(1-f)+(next.weather==="storm")*f;
  const plants=leaves[z]||none;
  c.globalAlpha=.92-night*.37-storm*.18;
  for(let i=0;i<plants.length;i+=still?3:1) {
    const {x,y,size,cv}=plants[i];
    if(!view.inView(x,y,48)) continue;
    // A rolling front drives neighbouring stems in sequence. Shear only
    // the tips, keeping roots seated at the same ground point.
    const a=t*2.18-x*.021+y*.011;
    const gust=still?0:(Math.sin(a)+.44*Math.sin(a*1.62+i*.32)-.36)*(.13+storm*.17);
    c.save(); c.transform(size,0,gust*size,size,x,y);
    c.drawImage(cv,-29,-47,58,50); c.restore();
  }
  if(frost>0) snow(view,game,now,frost*(1-night*.46));
  if(night>0) {
    c.globalCompositeOperation="lighter";
    for(const win of shops[z]||none) {
      const {x,y,w,h}=win;
      if(!view.inView(x,y,w+62)) continue;
      c.globalAlpha=night*(still ? .76 : .75+.05*Math.sin(2*t+x));
      c.drawImage(win.cv,x-w/2,y-h/2);
      c.globalAlpha*=.47;
      c.drawImage(glint,x-w*1.6,y-h*1.45,w*3.2,h*3);
    }
  }
  c.restore();
}

// Mira takes the last light home. A small pendulum follows the walking
// rhythm instead of attaching to camera space.
export function residentLantern(view,o,t) {
  if(!lantern || o.id!=="mira" || (o.watch!=="dusk" && o.watch!=="night")) return;
  const c=view.c, g=o.gait;
  const tilt=view.vfx.lite?0:.06*Math.sin(t*2.8)+.31*g.speed*Math.sin(g.phase*Math.PI);
  c.save(); c.translate(o.x+g.face*23,o.y-43-g.bob);
  c.rotate(tilt); c.drawImage(lantern,-9,0,18,27);
  c.globalCompositeOperation="lighter"; c.globalAlpha=.63;
  c.drawImage(glint,-36,-23,72,72);
  c.restore();
}
