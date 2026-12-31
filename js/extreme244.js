// 六武极境 — combat time only. A real hit, not a cast or an effect, earns credit.
const {min,max,atan2,hypot}=Math;
const alive=m=>m&&m.hp>0&&!m.gone&&!(m.phaseInv>0||m.spawnInv>0);
export const spells244=[
 ["UUU","天陨流星",3,1.32,165],["III","永冻领域",2,1.47,240],["OOO","神罚雷暴",5,.86,142],
 ["UIO","混沌星爆",1,4.8,210],["IOU","极光风暴",6,.72,250],["OUI","时空冻结",2,1.64,273],
 ["UOU","炎雷地狱",4,1.08,192],["IUI","霜焰之莲",3,1.26,206],["OIO","苍穹雷狱",7,.64,182]
];
const fxLife={sword:.4,galaxy:1.26,blood:.57,moon:1.05,plunge:.86,thunder:.34,air:.43,
 magic:1.22,overload:.64,parry:.43,sakura:1.15,guard:.46,quake:.71,rift:1.18};
const resetStat=s=>{s.hits=s.peak=s.casts=s.finish=s.special=s.extra=0;};
const keys="UIO";
export class Extreme244{
 constructor(){
  this.stats=Array.from({length:6},()=>({}));
  this.fx=Array.from({length:48},()=>({life:0}));
  this.delayed=Array.from({length:64},()=>({left:0}));
  this.seed=this.tail=0;
  this.reset();
 }
 reset(swap=false){
  if(!swap)for(const s of this.stats)resetStat(s);
  for(const e of this.fx)e.life=0;
  for(const e of this.delayed){e.left=0;e.target=null;}
  this.swords=this.chases=this.chaseTime=this.blood=this.escTime=0;
  this.thunder=this.bolts=this.air=this.loft=this.tip=this.airMask=this.surge=0;
  this.parries=this.mirror=this.heavy=this.heavyTime=this.block=this.blockCD=0;
  this.runes="";this.runeTime=this.over=this.echoTime=this.early=0;
  this.spell=-1;this.mask=this.pendingTime=this.tone=0;
  this.pending=null;this.inscribed=-1;this.cosmetic=false;
 }
 show(f,kind,m,n=0,from=f.a.player()){
  const e=this.fx[this.seed%this.fx.length];
  e.life=e.max=fxLife[kind];e.x=m.x;e.y=m.y;e.sx=from.x;e.sy=from.y;e.n=n;
  e.angle=atan2(e.y-e.sy,e.x-e.sx);e.seed=++this.seed;e.kind=kind;
  // Simultaneous targets share one transient. A fresh swing still has its own attack.
  if(kind!=="thunder"||this.tone<=0){
   f.a.sound?.("extreme244",kind,n);
   if(kind==="thunder")this.tone=.065;
  }
 }
 step(f,dt){
  this.cosmetic=f.a.s?.academy244?.medals?.[f.weapon]===31;
  for(let i=0;i<48;i++){const e=this.fx[i];if(e.life>0)e.life=max(0,e.life-dt);}
  if(this.tone>0)this.tone-=dt;
  if(this.chaseTime>0&&(this.chaseTime-=dt)<=0)this.chases=this.swords=0;
  if(this.escTime>0)this.escTime-=dt;
  if(this.thunder>0)this.thunder=max(0,this.thunder-dt);
  if(this.loft>0)this.loft-=dt;
  if(this.air>0)this.air=max(0,this.air-dt);
  if(this.over>0)this.over-=dt;
  if(this.echoTime>0)this.echoTime-=dt;
  if(this.runeTime>0&&(this.runeTime-=dt)<=0)this.runes="";
  if(this.mirror>0)this.mirror-=dt;
  if(this.block>0)this.block-=dt;
  if(this.blockCD>0)this.blockCD-=dt;
  if(this.heavyTime>0&&!f.cast?.holding&&(this.heavyTime-=dt)<=0)this.heavy=0;
  if(this.pending!==null){
   if((this.pendingTime-=dt)<=0)this.pending=null;
   else if(this.available(f))this.perform(f,this.pending);
  }
  // Resolve secondary damage after the originating hit has settled. Never
  // recurse into a hit's shared metadata or retrigger its on-hit effects.
  if(!this.early)return;
  for(let i=0;i<this.delayed.length;i++){
   const e=this.delayed[i];if(!e.left||(e.delay-=dt)>0)continue;
   this.pulse(f,e);
   if(--e.left>0)e.delay=.148;
   else {this.early--;e.target=null;}
  }
 }
 enqueue(m,id,left,power,radius=0,delay=.042){
  let e;
  for(let i=0;i<this.delayed.length;i++){
   e=this.delayed[this.tail++%this.delayed.length];if(!e.left)break;
  }
  if(e.left)return;
  this.early++;e.target=m;e.x=m.x;e.y=m.y;e.spell=id;e.left=left;
  e.power=power;e.radius=radius;e.delay=delay;
 }
 pulse(f,e){
  const ms=f.a.targets(),id=e.spell;
  if(id<0){
   if(alive(e.target)&&ms.includes(e.target))f.extra(e.target,e.power,2,3,1.25);
   return;
  }
  for(let j=0;j<ms.length;j++){
   const m=ms[j];
   if(!alive(m)||hypot(m.x-e.x,m.y-e.y)>e.radius+(m.r||0))continue;
   if(id===1||id===5||id===7){
    m.slow=max(m.slow||0,2.1);
    if(!f.a.boss(m))m.frozen=m.stun=max(m.stun||0,id===5?1.9:1.1);
   }
   if(id===4||id===8)m.exposed241=f.clock+3;
   if(id===0||id===6){m.burnUntil241=f.clock+2.45;m.burnNext241=f.clock+.7;}
   f.extra(m,e.power,3,3,id===3?2:1,id===1||id===5?2:0);
  }
 }
 // Called once for each key-down. No global changes to ordinary weapon cooldowns.
 input(f,k,dir){
  this.onInput?.(k,f.clock);
  const w=f.weapon,c=f.cast,p=f.a.player();
  if(k===-3||k===4||k===-4){
   this.pending=null;
   if(k===-3&&w===1)this.storeDance(f);
   return false;
  }
  if(w===0&&k===-1&&this.swords&&this.chaseTime>0&&!p.follow){
   const aim=dir??(p.dir?null:f.a.direction?.());
   this.dx=aim?.x||0;this.dy=aim?.y||0;
   return this.request(f,"chase");
  }
  // Let a player enter the first chase during the dive or rising thrust.
  // A missed opener never grants the cooldown override.
  if(w===2&&k>=0&&k<3&&c&&!c.aerial244&&(c.id===11||c.id===9)&&c.age>.04&&!c.hit244&&k!==c.slot){
   this.pending=k;this.pendingTime=1.05;return true;
  }
  if(w===2&&k>=0&&k<=3&&ready244(f,k)&&!(k===3&&!this.air&&f.cd[11]<=0)&&(!c||c.age>.04)){
   return this.request(f,k);
  }
  if(w===3){
   if(k===-1&&this.over>0){
    this.over=0;this.echoTime=3;
    const m=f.target(p.x,p.y,680);
    if(m){
     const s=this.stats[3];s.extra++;s.finish++;
     this.show(f,"overload",m,this.spell);this.enqueue(m,this.spell,2,1.12,177);
     f.notify("超载 · "+spells244[this.spell][1]);f.ascend?.spell(f,m,this.spell);
    }
    return true;
   }
   if(k>=0&&k<3&&c?.rune244>=0&&!c.hit244&&c.age>.01){
    if(c.pre244.length<2)c.pre244+=keys[k];
    return true;
   }
   if(k>=0&&k<3&&(this.runes||this.echoTime>0)&&(!c||c.age>.032)){
    // A ready ability still casts normally. Cooldown keys weave only a rune.
    this.rune(f,k);
    if(f.cd[12+k]>.19||c&&c.u<.6)return true;
    this.inscribed=k;this.inscribedUntil=f.clock+.22;
   }
  }
  if(w===4&&k===1&&this.mirror>0&&(!c||c.parried))return this.request(f,"counter");
  if(w===5){
   if(c?.holding&&k===1){
    if(this.blockCD<=0){
     this.block=.66;this.blockCD=.91;
     this.show(f,"guard",p);f.notify("架剑 · 蓄力保留");
    }
    return true;
   }
   if(k===3&&this.heavy>0&&this.heavyTime>0&&(!c||!c.holding))return this.request(f,"heavy");
  }
  return false;
 }
 available(f){
  const c=f.cast;
  return f.a.canCast()&&(!c||!c.holding&&c.hits===c.beats.length&&c.u>=.48);
 }
 request(f,move){
  this.pending=move;this.pendingTime=.64;
  if(this.available(f))this.perform(f,move);
  return true;
 }
 perform(f,move){
  this.pending=null;
  if(move==="chase"){
   if(this.swords&&this.chaseTime>0)f.start(0,"chase");
  }else if(move==="counter"){
   if(this.mirror>0){this.mirror=0;f.start(1,"counter");}
  }else if(move==="heavy"){
   if(this.heavy&&this.heavyTime>0)f.start(3,"heavy");
  }else if(this.loft>0||this.air>0){
   f.rhythm.press(f,move,f.a.player().attack,f.a.player().total);
   if(!(this.airMask&(1<<move)))f.start(move,"air");
  }
 }
 begin(f,c,variant,m){
  const w=c.w,p=f.a.player(),k=c.slot;
  c.pursuit244=variant==="chase";c.aerial244=variant==="air";
  c.special244=k===3&&(w===0&&this.chases>=6||w===1&&c.bank243>=50||
    w===2&&(this.thunder>0||this.tip>=3)||w===4&&this.parries>=3||w===5&&this.heavy>=3);
  c.hit244=c.start244=false;c.rune244=-1;c.pre244="";c.quality244=0;
  if(c.pursuit244){
   c.duration=.29;c.power*=.74;this.swords--;
   // Dash across the chosen enemy. Alternate sides when no direction is held.
   const norm=hypot(this.dx,this.dy),dx=norm>.18?this.dx/norm:c.dx,dy=norm>.18?this.dy/norm:c.dy;
   c.tx=(m?.x??p.x)+dx*54;c.ty=(m?.y??p.y)+dy*54;
   this.show(f,"sword",{x:c.tx,y:c.ty},this.chases+1);
  }
  // Keep the damage circle on the target. Land a shaft's length short.
  c.setback244=c.id===11&&m?81:0;
  if(c.aerial244){
   this.airMask|=1<<k;
   if(this.air<=0||k===3)this.airStart=f.clock;
   c.fromAir244=this.air>0;this.air=k===3?0:1.45;
   this.loft=k===3?0:1.52;
   c.duration*=k===3?.89:.79;
   c.power*=k===3?.86:1.08;
   this.show(f,"air",m||p,k);
  }
  if(c.special244&&w!==1)c.power*=w===4?1.48:w===5?1.36:w===2?1.29:1.38;
  if(w===3&&k<3){
   if(this.inscribed===k&&f.clock<=this.inscribedUntil)this.inscribed=-1;
   else c.rune244=k;
  }
  if(w===5&&variant==="heavy"){c.held=.34;c.charge=.28;}
  if(w===0&&c.special244)this.show(f,"galaxy",m||p,6);
  if(w===1&&c.special244)this.show(f,"moon",m||p,c.bank243);
  if(w===4&&c.special244)this.show(f,"sakura",m||p,3);
  if(w===1&&c.dance243&&f.weave.count>=20)f.clone=max(f.clone,1.05);
 }
 rune(f,k){
  this.runes+=keys[k];this.runeTime=3;
  if(this.runes.length<3)return;
  const seq=this.runes;this.runes="";
  // Unlisted permutations resolve by element majority, never a dead cast.
  let i=0;while(i<9&&spells244[i][0]!==seq)i++;
  if(i===9)i=seq.includes("U")&&seq.includes("I")&&seq.includes("O")?3:
   seq[0]===seq[1]?keys.indexOf(seq[0]):keys.indexOf(seq[2]);
  this.echoTime=0;
  const p=f.a.player(),m=f.target(p.x,p.y,680);
  if(!m){f.notify("目标过远");return;}
  const spell=spells244[i],s=this.stats[3];
  this.spell=i;this.over=1.8;s.special++;
  this.mask|=1<<i;let bits=this.mask,n=0;
  while(bits){bits&=bits-1;n++;}s.peak=max(s.peak,n);
  this.show(f,"magic",m,i);this.enqueue(m,i,spell[2],spell[3],spell[4],.12);
  f.notify(spell[1]+" · 可追击超载");
 }
 // Melee and the hunt call this only for validated primary contacts.
 hit(f,m,c=null,source="sword"){
  const w=f.weapon,s=this.stats[w],p=f.a.player();
  const id=c?.id,first=c&&!c.hit244;
  const last=c&&c.hits===c.beats.length;
  s.hits++;
  if(c)c.hit244=true;
  if(w===0){
   if(first&&id===0){
    this.swords=min(6,this.swords+(c.pursuit244?1:6));this.chaseTime=1.8;
    if(c.pursuit244){
     this.chases=min(6,this.chases+1);s.special++;
     if(this.dx||this.dy)s.extra++;
     s.peak=max(this.chases,s.peak);
     if(this.chases===6)f.notify("星河万象 · 归宗");
    }
   }else if(!c&&source==="sword"&&this.swords)this.chaseTime=1.8;
   if(first&&id===3&&c.special244){
    this.swords=this.chases=this.chaseTime=0;s.finish++;
   }
  }
  if(w===1){
   const n=f.weave.count;
   if(n&&n!==this.blood){
    this.blood=n;s.special++;s.peak=max(n,s.peak);
    if(n===10||n===20||n===30||n===50){
     this.show(f,"blood",p,n);f.notify(n===50?"血月 · 终舞就绪":n===30?"血月狂舞":n===20?"绯蝶分影":"绯红刀锋");
    }
   }
   if(!n)this.blood=0;
   if(last&&c.bank243&&!c.paid243)s.finish++;
  }
  if(w===2){
   const tip=hypot(m.x-p.x,m.y-p.y)>132;
   const plunge=id===11||source==="nova"||source==="pierce";
   if(tip||c?.aerial244||source==="aircut"||source==="plunge"){
    s.extra++;this.tip=min(3,this.tip+1);
   }
   if(id===9&&last&&!c.aerial244){this.loft=1.5;this.airMask=0;}
   if(plunge){
    if((c?first:!this.surge||this.surge<f.clock-.12)){
     this.thunder=6;
     if(!c?.aerial244){this.airMask=0;this.loft=1.55;this.bolts=0;this.air=0;}
     if(c?.special244){s.finish++;this.tip=0;}
     this.surge=f.clock;
     this.show(f,"plunge",m,c?.special244?3:source==="nova"?2:1,c||p);
     f.notify("游龙破阵 · 天雷附枪");
    }
    if(!f.a.boss(m)&&alive(m)){
     m.launch=max(.94,m.launch||0);m.liftV=max(m.liftV||0,418);
     m.stun=max(m.stun||0,.62);m.knock=0;
     if(!p.launchTarget?.launch||hypot(p.x-m.x,p.y-m.y)<hypot(p.x-p.launchTarget.x,p.y-p.launchTarget.y))p.launchTarget=m;
    }
   }
   if(this.thunder>0){
    this.show(f,"thunder",m,plunge?1:0);
    this.bolts++;s.special++;s.peak=max(this.bolts,s.peak);
    this.enqueue(m,-1,1,plunge?1.92:1.32);
   }
  }
  if(w===3&&first&&c.rune244>=0){
   this.rune(f,c.rune244);
   for(let i=0;i<c.pre244.length;i++)this.rune(f,keys.indexOf(c.pre244[i]));
  }
  if(w===4&&last&&id===19&&c.special244&&this.parries>=3){
   this.parries=this.mirror=0;s.finish++;
  }
  if(w===5&&first&&id===23){
   this.show(f,c.special244?"rift":"quake",m,c.quality244,c);
   if(c.special244){
    s.finish++;this.heavyTime=this.heavy=0;
   }else if(c.quality244>=4){
    this.heavy=min(3,this.heavy+1);this.heavyTime=3.7;
    s.peak=max(this.heavy,s.peak);s.special++;
    f.notify(this.heavy===3?"诸神陨落 · 再按重斩":"完美重斩 · "+this.heavy);
   }else this.heavyTime=this.heavy=0;
  }
  f.ascend?.hit(f,m,c,source,first,last);
 }
 release(f,c,auto){
  const target=c.branch===2?.84:1.2;
  const quality=c.quality244=c.special244?5:auto?4:
   c.held>=target&&c.held<=target+.26?5:c.held>=target*.83&&c.held<=target+.7?4:c.stage;
  if(quality>=4){
   c.stage=3;c.power*=quality===5?1.37:1.19;
  }
  this.block=0;
 }
 parry(f,c){
  const s=this.stats[4];
  this.parries=min(3,this.parries+1);this.mirror=5;
  s.special++;s.peak=max(s.peak,this.parries);
  const tier=c.age<=.16?3:c.age<=.32?2:1;
  if(tier>1)s.extra++;
  if(tier===3)c.power*=1.14;
  this.show(f,"parry",f.a.player(),tier);
 }
 guard(f,c){
  if(!c?.holding||this.block<=0)return false;
  this.block=0;this.stats[5].extra++;
  c.held+=.34;f.gain(2);this.show(f,"guard",f.a.player(),1);
  f.notify("借力 · 蓄力加速");return true;
 }
 hurt(){
  this.parries=this.mirror=this.heavy=this.heavyTime=this.escTime=this.pendingTime=this.block=0;
  this.pending=null;
 }
 storeDance(f){
  const d=f.weave;
  if(!d.count)return;
  this.escTime=.42;this.saved=d.count;this.side=d.side;
  this.cursor=d.armed!==-2?(d.cursor+3)%4:d.cursor;
 }
 resume(f){
  if(this.escTime<=0||f.weapon!==1)return;
  this.escTime=0;
  const d=f.weave;
  d.drop();d.count=this.saved;d.side=this.side;d.cursor=this.cursor;
  d.phase=d.gate=d.elapsed=d.fade=0;d.duration=1.2;d.open=true;d.next=[0,-1,1,-1][d.cursor];
  this.stats[1].extra++;this.show(f,"blood",f.a.player(),this.saved);
 }
}

export function ready244(f,k){
 const e=f.extreme,c=f.cast;
 if(!e)return false;
 switch(f.weapon){
  case 0:return k===-1&&e.swords>0;
  case 2:return k>=0&&(e.loft>0||e.air>0)&&(k!==3||e.air>0||f.cd[11]<=0)&&!(e.airMask&(1<<k));
  case 3:return k===-1?e.over>0:k<3&&!!(e.runes||e.echoTime>0);
  case 4:return k===1&&e.mirror>0&&!c;
  case 5:return k===1?!!c?.holding&&e.blockCD<=0:k===3&&e.heavy>0&&!c?.holding;
  default:return false;
 }
}
const boltLabels=Array.from({length:61},(_,i)=>"天雷 "+(i/10).toFixed(1)+"s");
const swordLabels=["追剑 0/6","追剑 1/6","追剑 2/6","追剑 3/6","追剑 4/6","追剑 5/6","星河归宗"];
const heavyLabels=["","重斩 1/3","重斩 2/3","诸神陨落"];
const parryLabels=["","镜返 1/3","镜返 2/3","无念一闪"];
export function hint244(f){
 const e=f.extreme;
 if(!e)return "";
 switch(f.weapon){
  case 0:return e.swords?swordLabels[e.chases]:"";
  case 2:return e.thunder>0?boltLabels[Math.ceil(e.thunder*10)]:"";
  case 3:return e.runes|| (e.over>0?"超载追击":"");
  case 4:return parryLabels[e.parries];
  case 5:return e.block>0?"架剑防御":f.cast?.holding?"":heavyLabels[e.heavy];
  default:return "";
 }
}
