import {Ascend250} from "./ascend250.js";
import {Extreme244} from "./extreme244.js";
import {Weave243,scale245} from "./weave243.js";
import {Rhythm242} from "./tempo242.js";
import {skills241,meters241,level241,branch241} from "./flowData241.js";
const {min,max,hypot,abs}=Math, clamp=x=>max(0,min(1,x));
const norm=(x,a,b)=>{const v=clamp((x-a)/(b-a));return v*v*(3-2*v);};
const bladeTimes=[.25,.65], lastTimes=[.43,.62,.78], rainTimes=[.25,.30,.35,.40,.45,.50,.55,.60,.65,.70,.75,.80], giantTimes=[.62];
const alive=m=>m&&m.hp>0&&!(m.phaseInv>0||m.spawnInv>0)&&!m.gone;
// A normal hand-off can start only after the last scheduled beat, even on
// a miss. Keep the old early-input window and the explicit cancel routes.
const linkAt=c=>c.slot===3?.89:.77;
const canLink=c=>!c||c.u>=linkAt(c)&&c.hits===c.beats.length;
export class Flow241{
 constructor(adapter){
  this.a=adapter;this.ascend=new Ascend250();this.extreme=new Extreme244();this.rhythm=new Rhythm242();this.weave=new Weave243();
  this.cd=new Float64Array(24);this.span=new Float64Array(24);this.resources=new Uint8Array(6);
  this.buf={};this.hit={};this.guard={};this.reset();
 }
 reset(){
  this.ascend.reset();this.extreme.reset();this.weave.reset();this.rhythm.reset();this.weapon=this.a.weapon();this.resources.fill(0);this.cd.fill(0);
  this.cast=this.echo=null;this.queue=-1;this.queuedRelease=false;
  this.clock=this.storm=this.stormX=this.stormY=this.flash=this.hitX=this.hitY=this.clone=this.blades=this.rush=this.stackTimer=this.soundGate=0;
  this.nextBlade=this.nextStorm=this.cloneWait=this.markMask=0;this.moveScale=1;this.reaction="";this.message=0;
  this.guard.end=0;this.refresh();
 }
 refresh(){
  const w=this.weapon,s=this.a.s;
  this.level=level241(s,w);this.trait=branch241(s,w,2);
  this.haste=w===1?1+this.meter*(this.level>=10?.03:.022):1;
 }
 get meter(){return this.resources[this.weapon];}
 sync(){
  const w=this.a.weapon();
  if(w===this.weapon)return;
  this.cancel(true);this.echo=null;this.clone=this.blades=this.guard.end=0;
  this.ascend.reset();this.extreme.reset(true);this.weave.reset(true);this.rhythm.reset(true);this.weapon=w;this.refresh();
 }
 gain(n=1){
  const w=this.weapon,cap=meters241[w].max;
  if(w===4||w===3)return;
  const before=this.meter;
  this.resources[w]=min(cap,before+n);
  if(w===1){this.rush=this.level>=10?4.8:3.6;this.haste=1+this.meter*(this.level>=10?.03:.022);}
  if(this.meter===cap&&before<cap)this.a.sound?.("flowReady",w*4);
 }
 dodge(){
  this.ascend.perfect(this);
  if(this.weapon===4){this.resources[4]=min(3,this.meter+1);this.notify("心眼 · 闪");}
  else if(this.weapon===1){this.gain(2);this.extreme.resume(this);}
 }
 notify(text){this.message=1.35;this.reaction=text;}
 defend(d,m){
  const c=this.cast;
  if(!(d>0))return d;
  const evading=!c?.dance243&&(c?.id===5&&c.u>.05&&c.u<.76||c?.id===4&&c.u<.48);
  if(evading||c?.id===19&&c.u>.31&&c.u<.55||c?.id===11&&c.u>.18&&c.u<.56)return 0;
  if(c?.id===17&&c.age<.52){
   if(!c.parried){
    this.extreme.parry(this,c);this.ascend.ready(this);c.parried=c.age<=.32?2:1;
    this.resources[4]=min(3,this.meter+c.parried);
    if(c.parried===2)this.a.onCounter242?.();
    c.age=c.duration*.765;this.a.sound?.("flowParry",c.id);
    this.notify(c.parried===2?"心眼 · 镜返":"居合 · 化解");
    if(alive(m)){c.tx=m.x;c.ty=m.y;}
   }
   return 0;
  }
  if(this.weapon===5){
   if(this.extreme.guard(this,c))return 0;
   this.gain(c?.id===21?2:1);
   if(c?.id===21&&c.u<.8){c.parried=1;this.a.sound?.("flowParry",21);return Math.round(d*.18);}
   if(this.guard.end>this.clock)return Math.round(d*.50);
   if(c?.holding)return Math.round(d*.60);
  }
  return d;
 }
 exposed(m){return (m?.exposed241||0)>this.clock;}
 marked(m){return m?.markUntil241>this.clock?m.mask241:0;}
 target(x,y,maxDist,offset=0){
  const ms=this.a.targets();let best=null;
  for(let i=0;i<ms.length;i++){
   const m=ms[(i+offset)%ms.length];if(!alive(m))continue;
   const dist=hypot(m.x-x,m.y-y);
   if(dist<maxDist){best=m;maxDist=dist;if(offset)break;}
  }
  return best;
 }
 cancel(force=false){
  const c=this.cast;
  if(!force&&c&&!c.holding&&c.u<(c.id===23?.68:c.id===19?.54:c.slot===3?.62:.21))return false;
  this.cast=null;this.moveScale=1;this.queue=-1;this.queuedRelease=false;
  if(c?.id===21)this.guard.end=0;
  if(c&&!force&&c.hits){this.echo=c;c.u=1;c.age=c.duration;}
  return true;
 }
 buffer(slot){
  const c=this.cast;
  const wait=c?max(0,c.beats[c.beats.length-1]-max(c.u,linkAt(c)))*c.duration:0;
  this.queue=slot;this.until=this.clock+.19+wait;this.queuedRelease=false;return true;
 }
 release(slot=3,auto=false){
  if(this.queue===slot)this.queuedRelease=true;
  const c=this.cast;
  if(!c||c.slot!==slot||!c.holding)return false;
  if(!auto)this.extreme.onInput?.(5,this.clock);
  c.holding=false;c.age=c.u=0;this.moveScale=.12;
  c.stage=c.charge>=.95?3:c.charge>=.48?2:1;
  this.extreme.release(this,c,auto);
  this.a.sound?.("release242",23);return true;
 }
 start(slot,variant=null){
  if(!Number.isInteger(slot)||slot<0||slot>3)return false;
  this.sync();const w=this.weapon,id=w*4+slot,q=skills241[id],old=this.cast;
  const linked=w===1&&this.weave.ticket===slot, dance=linked&&slot<2;
  if((!variant&&!dance&&this.cd[id]>.19)||old?.holding)return false;
  if(!variant&&!linked&&(this.cd[id]>0||!this.a.canCast()||!canLink(old)))return this.buffer(slot);
  this.refresh();const p=this.a.player(),c=this.buf,s=this.a.s;
  const m=this.target(p.x,p.y,max(226,q.reach+q.radius*.71));
  const aim=this.a.direction()||p.dir||p;
  let dx=m?m.x-p.x:aim.x,dy=m?m.y-p.y:aim.y;
  const len=hypot(dx,dy);
  if(len>.01){dx/=len;dy/=len;}else {dx=p.face||1;dy=0;}
  const branch=slot===3?this.trait:0,emp=this.meter>=meters241[w].max&&(w===0||w===2||slot===3);
  const aug=branch241(s,w,0),boost=branch241(s,w,1);
  const cd=q.cd*(this.a.cooldown?.()||1)*(aug===1&&slot<=1?.83:1)*(boost===1&&slot===2?.8:1);
  if(!dance&&(!variant||variant==="air"&&!this.cd[id]))this.cd[id]=this.span[id]=cd;
  Object.assign(c,{w,slot,id,age:0,u:0,x:p.x,y:p.y,tx:p.x+dx*min(q.reach,m?len:q.reach),
   ty:p.y+dy*min(q.reach,m?len:q.reach),dx,dy,reach:q.reach,radius:q.radius*(branch===1&&[3,11,19,23].includes(id)?1.32:1),
   duration:dance?(slot===0?.29:.40):q.duration,hits:0,dance243:dance,bank243:linked&&slot===3?this.weave.count:0,paid243:false,empowered:emp,holding:id===23,charge:0,held:0,stage:1,branch,parried:0,
   beats:id===3&&branch===1?rainTimes:id===3&&branch===2?giantTimes:id===19&&emp&&branch===2?lastTimes:q.hits,
   power:q.power*(this.level>=10?1.08:1)*(aug===2&&slot<2?1.18:1)*(boost===2&&slot>=2?1.16:1),
   guardBonus:0,scale:1,mask:0,linkBeat:0,energyBeat:0,vamp:false,lastMove:0});
  // Snapshot the whole move, including delayed beats, before a finisher cashes out.
  if(dance)c.power*=(slot===1?.76:.82)*scale245(this.weave.count+1);
  if(c.bank243)c.power*=scale245(c.bank243);
  if(id===4&&m){c.tx=m.x+dx*48;c.ty=m.y+dy*48;}
  if(id===11&&!m){c.tx=p.x+dx*162;c.ty=p.y+dy*162;}
  if(emp&&w!==1&&w!==3){this.resources[w]=0;c.power*=w===4?1.56:w===5?1.39:1.23;}
  this.queue=-1;this.queuedRelease=false;this.echo=null;this.cast=c;
  this.moveScale=id===22?.65:w===3?.85:id===21?.31:id===23?.24:.1;
  this.extreme.stats[w].casts++;
  this.extreme.begin(this,c,variant,m);
  this.a.onStart?.(c);
  this.rhythm.start(this,slot,c.serial);
  if(id===21&&c.guardBonus>0)this.guard.end=this.clock+c.duration*.8+c.guardBonus;
  this.a.sound?.("flowCast",id);return true;
 }
 reposition(c,p){
  const id=c.id,u=c.u;
  if(id===7||id===23||id===17)return;
  let x=c.x,y=c.y,r=0;
  if(c.pursuit244){
   r=norm(u,.03,.71);
   this.a.move(p.x+(c.tx-x)*(r-c.lastMove),p.y+(c.ty-y)*(r-c.lastMove));c.lastMove=r;return;
  }
  if(id===0||id===16||id===19)r=c.reach*norm(u,id===19?.31:.11,id===19?.49:.69);
  else if(id===8){
   r=c.reach*norm(u,.07,.78);
   const d=this.a.direction();
   if(d&&hypot(d.x,d.y)>.2){
    const dx=c.dx+d.x*.04,dy=c.dy+d.y*.04,k=hypot(dx,dy);
    c.dx=dx/k;c.dy=dy/k;
   }
  }else if(id===4||id===11){
   r=norm(u,.05,id===4?.46:.57);
   if(r!==c.lastMove)this.a.move(p.x+(c.tx-x-c.setback244*c.dx)*(r-c.lastMove),p.y+(c.ty-y-c.setback244*c.dy)*(r-c.lastMove));
   c.lastMove=r;return;
  }else return;
  if(r!==c.lastMove)this.a.move(p.x+c.dx*(r-c.lastMove),p.y+c.dy*(r-c.lastMove));
  c.lastMove=r;
 }
 mark(m,c,h){
  const slot=c.slot,mask=this.marked(m);
  if(slot===3){
   const n=(mask&1)+((mask>>1)&1)+((mask>>2)&1);
   if(!c.mask)c.mask=mask;
   if(c.hits===1){
    if(mask===7){
     this.storm=c.branch===1?5:3;this.nextStorm=.24;this.stormX=c.tx;this.stormY=c.ty;
     this.notify("三星交汇 · 星界崩坏");
    }
    m.mask241=0;m.markUntil241=0;
   }
   return 1+n*(c.branch===2?.44:.26);
  }
  const bit=1<<slot,merged=mask|bit;
  m.mask241=merged;m.markUntil241=this.clock+(this.level>=10?12:9);
  if(!slot){m.burnUntil241=this.clock+3.1;m.burnNext241=this.clock+.72;}
  if(slot===1){h.stun=this.a.boss(m)?0:1.27;h.slow=2;}
  if(bit&mask)return 1;
  if(slot!==0&&(mask&1)||slot===0&&(mask&6)){
   if(merged===3||merged===7&&slot===1){this.notify("融解");return 1.8;}
   this.notify("超载");h.breakPower=1.65;h.blast=true;
  }
  if((merged&6)===6){m.exposed241=this.clock+5;this.notify("超导 · 破甲");}
  return 1.25;
 }
 // Extra strikes use the same boss gates and damage calculation as the weapon.
 extra(m,power,w,slot,pressure,slow=0,ascend250=false){
  const h=this.hit;
  h.ascend250=ascend250;h.extra244=h.passive242=true;h.stun=h.pull=h.lift=0;h.slow=slow;
  h.critical=h.blast=false;h.breakPower=pressure;
  this.a.strike(m,power,skills241[w*4+slot],h);h.ascend250=h.extra244=false;
 }
 connect(m,c,power,passive=false){
  const boss=this.a.boss(m),id=c.id,p=this.a.player(),h=this.hit;
  const dist=hypot(m.x-p.x,m.y-p.y),last=!passive&&c.hits===c.beats.length;
  h.lift=!passive&&id===9&&last&&!boss?16:0;h.stun=passive||boss?0:last?.21:.105;
  h.slow=0;h.pull=!boss&&id===2?min(100,max(0,dist-65)):0;h.element=c.w===3?c.slot+1:0;
  h.passive242=passive;h.breakPower=passive?.32:1;h.critical=false;h.blast=false;
  if(!passive){
   if(c.w===3)power*=this.mark(m,c,h);
   if(id===3&&c.branch===2)power*=9.1;
   if(c.w===1){
    if(c.dance243)h.stun=0;
    if((p.x-m.x)*(m.face||1)<0)power*=1.3;
    if(Math.random()<this.meter*.022){h.critical=true;power*=1.42;}
    if(id===7&&last){
     power*=2.18;
     if(c.bank243)power*=1.5+.075*min(8,c.bank243-4);
     if(c.branch===1&&!c.vamp){this.a.heal?.(.09);c.vamp=true;}
    }
   }
   if(c.w===2){
    if(dist>132){power*=1.29;h.breakPower=1.45;}
    if(id===9&&boss)h.breakPower=2.4;
    if(id===11){
     h.breakPower=c.branch===1?3:1.7;
     if(c.branch===2&&dist<93)power*=2;
    }
   }
   if(id===17&&c.parried){power*=c.parried===2?3.8:2;h.critical=true;h.breakPower=2;}
   if(id===19&&c.hits>1){power*=1.44;h.critical=true;if(c.branch===1)m.exposed241=this.clock+6;}
   if(id===20)m.exposed241=this.clock+4;
   if(id===21&&c.parried)power*=1.7;
   if(id===23){
    power*=[0,1,1.42,c.branch===2?2.52:2][c.stage];
    h.critical=c.stage===3;h.breakPower=c.stage*(c.branch===1?2:1);
   }
   if(!m.resist241||m.resist241<this.clock){m.resist241=this.clock+2.5;m.control241=0;}
   if(h.stun>.19||h.lift){if(m.control241>0)h.stun*=.45;if(m.control241>1)h.lift=0;m.control241++;}
  }
  if(this.exposed(m))power*=1.18;
  if(this.a.strike(m,power,c,h)===false)return false;
  if(!passive&&!m.hitMeta?.blocked)this.extreme.hit(this,m,c);
  if(last&&c.bank243&&!m.hitMeta?.blocked)this.weave.close(this,c);
  this.flash=.17;this.hitX=m.x;this.hitY=m.y;
  if(this.soundGate<=0){this.a.sound?.(last&&!passive&&c.slot===3?"flowHeavy":"flowHit",id);this.soundGate=.085;}
  if(!passive){
   if(c.w===0||c.w===2&&dist>132||c.w===5&&last||c.w===1)this.gain();
   if(c.w===1&&id!==6)this.assist(m);
   if(h.blast){
    const ms=this.a.targets();
    for(let j=0;j<ms.length;j++){
     const other=ms[j];if(other!==m&&alive(other)&&hypot(other.x-m.x,other.y-m.y)<155)this.connect(other,c,.77,true);
    }
   }
  }
  return true;
 }
 beat(c){
  const p=this.a.player(),id=c.id,ms=this.a.targets(),last=c.hits===c.beats.length;
  if(id===1){this.blades=5.8;this.nextBlade=.53;this.orbits=6;}
  if(id===6){this.clone=5;this.cloneWait=0;}
  if(id===7&&last&&c.branch===2)this.clone+=4;
  if(id===7&&!last){
   const m=this.target(p.x,p.y,345,c.hits);
   if(m)this.a.move(m.x+(c.hits%2?1:-1)*59,m.y+14);
  }
  if(id===12){
   const m=this.target(p.x,p.y,c.reach+60);
   if(m){c.tx=m.x;c.ty=m.y;}
  }
  for(let i=0;i<ms.length;i++){
   const m=ms[i];if(!alive(m))continue;
   const x=m.x-c.x,y=m.y-c.y,vx=m.x-p.x,vy=m.y-p.y;
   const along=x*c.dx+y*c.dy,side=abs(x*c.dy-y*c.dx);
   const range=c.radius+min(42,m.r||18);
   let ok=hypot(vx,vy)<=range;
   if(c.pursuit244)ok=hypot(m.x-c.tx,m.y-c.ty)<154||hypot(vx,vy)<160;
   else if(id===0||id===16||id===19||id===20||id===9||id===10)ok=along>=-36&&along<c.reach+33&&side<range;
   else if(id===11&&c.setback244)ok=hypot(m.x-c.tx,m.y-c.ty)<=range&&hypot(vx,vy)<=range+c.setback244;
   else if(id===3||c.w===3)ok=hypot(m.x-c.tx,m.y-c.ty)<=range;
   else if(id===2)ok=hypot(x,y)<=c.reach&&along>0&&side<range;
   else if(id===8)ok=hypot(vx,vy)<range+71||along>0&&along<c.reach*c.u&&side<range;
   else if(id===17&&c.parried)ok=hypot(vx,vy)<305;
   else if(id===18)ok=hypot(vx,vy)<c.reach&&along>-30;
   else if(id===23)ok=hypot(m.x-c.tx,m.y-c.ty)<range;
   // A bolt arcs onto one other nearby foe outside the core.
   if(id===14&&!ok&&c.linkBeat!==c.hits&&hypot(m.x-c.tx,m.y-c.ty)<range+135){
    c.linkBeat=c.hits;this.connect(m,c,c.power*.67,true);
   }
   if(ok)this.connect(m,c,c.power);
  }
  if(c.w===0&&c.empowered&&last){
   const target=this.target(p.x,p.y,492);
   if(target)this.connect(target,c,1.36,true);
  }
 }
 assist(m,power=.62){
  if(this.clone>0&&this.cloneWait<=0&&alive(m)){
   this.cloneWait=.13;this.connect(m,skills241[6],power,true);
  }
 }
 step(dt){
  this.sync();this.clock+=dt;
  this.rhythm.step(dt,this.a.player());this.weave.step(this,dt);this.extreme.step(this,dt);this.ascend.step(this,dt);
  const p=this.a.player();
  for(let i=0;i<24;i++)if(this.cd[i]>0)this.cd[i]=max(0,this.cd[i]-dt);
  this.flash=max(0,this.flash-dt);this.message=max(0,this.message-dt);
  this.soundGate=max(0,this.soundGate-dt);this.cloneWait=max(0,this.cloneWait-dt);
  if(this.rush>0&&(this.rush-=dt)<=0){this.resources[1]=0;this.haste=1;}
  if(this.blades>0){
   this.blades=max(0,this.blades-dt);
   if((this.nextBlade-=dt)<=0){
    this.nextBlade=.81;
    const m=this.target(p.x,p.y,260);if(m){this.connect(m,skills241[1],.63,true);if(--this.orbits===0)this.blades=0;}
   }
  }
  if(this.clone>0)this.clone=max(0,this.clone-dt);
  const storm=this.storm>0&&(this.nextStorm-=dt)<=0;
  if(storm)this.nextStorm=.48;
  this.storm=max(0,this.storm-dt);
  const ms=this.a.targets();let mask=0;
  for(let j=0;j<ms.length;j++){
   const m=ms[j];if(!alive(m))continue;
   if(this.weapon===3){
    const bits=this.marked(m);
    if(!mask||bits===7||(bits&(bits-1))&&!(mask&(mask-1)))mask=bits;
   }
   if(m.burnUntil241>this.clock&&this.clock>=m.burnNext241){
    m.burnNext241=this.clock+.75;this.connect(m,skills241[12],.2,true);
   }
   if(storm&&hypot(m.x-this.stormX,m.y-this.stormY)<=227)this.connect(m,skills241[15],.52,true);
  }
  this.markMask=mask;this.resources[3]=(mask&1)+((mask>>1)&1)+((mask>>2)&1);
  if(this.echo&&(this.echo.age+=dt)>this.echo.duration+.38)this.echo=null;
  const c=this.cast;
  if(c?.holding){
   const prev=c.charge;
   c.held+=dt;c.charge=min(1,c.held/(c.branch===2?.84:1.2));
   if(prev<.48&&c.charge>=.48)this.a.sound?.("tier242",2);
   if(prev<.95&&c.charge>=.95)this.a.sound?.("tier242",3);
   c.u=c.charge*.15;
   if(c.held>=1.4)this.release(3,true);
  }else if(c){
   c.age+=dt;c.u=clamp(c.age/c.duration);
   this.reposition(c,p);
   while(this.cast===c&&c.hits<c.beats.length&&c.u>=c.beats[c.hits]){c.hits++;this.beat(c);}
   if(this.cast===c&&c.u>=1){this.echo=c;this.cast=null;this.moveScale=1;}
  }
  if(this.queue>=0&&this.queue<4){
   if(this.clock>this.until){this.queue=-1;return;}
   const k=this.queue,r=this.queuedRelease;
   if(this.cd[this.weapon*4+k]<=0&&this.a.canCast()&&canLink(this.cast)){
    this.start(k);if(r)this.release(k);
   }
  }
 }
}
