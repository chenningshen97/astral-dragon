// Combat time only. All delayed cuts are fed back into the arena's own
// armour / phase / defeat logic. No secondary cut may earn another one.
const {max,min,hypot}=Math;
const good=m=>m&&m.hp>0&&!m.gone&&!(m.phaseInv>0||m.spawnInv>0||m.coreShield);
const duration=[1.12,1.15,.92,1.55,.77,.99];
export const names250=["万剑归宗","血月领域","天雷神罚","元素禁咒","无念境界","霸王破阵"];
export const executions250=["天河落剑","绯蝶双葬","雷龙贯日","三曜寂灭","月下断空","崩山镇岳"];
const calamity=["永霜雪崩","九霄雷狱","焚天星陨"];
const element=[2,0,1,2,0,0,2,0,1];
const counts=Array.from({length:13},(_,i)=>i===12?"万剑归宗 · 满":"飞剑 "+i+"/12");
const bolts=Array.from({length:6},(_,i)=>"雷龙 "+i+"/6");
const stepTime=(x,dt)=>x>dt?x-dt:0;
export class Ascend250{
 constructor(){
  this.fx=Array.from({length:32},()=>({life:0,target:null}));
  this.timers=Array.from({length:32},()=>({left:0,target:null}));
  this.seed=0;this.reset();
 }
 reset(){
  this.stock=this.moon=this.focus=this.still=this.dragon=this.glint=this.cursor=this.leech=0;
  this.lastSword=-1;this.mark=0;this.scene=null;
  for(const e of this.fx){e.life=0;e.target=null;}
  for(const a of this.timers){a.left=0;a.target=a.flight=null;}
 }
 show(f,kind,m,n=0){
  const w=f.weapon,p=f.a.player(),e=this.fx[this.seed%32];
  e.w=w;e.seed=++this.seed;e.kind=kind;e.n=n;
  e.x=p.x;e.y=p.y;e.tx=m?.x??p.x;e.ty=m?.y??p.y;
  e.life=e.max=kind==="flight"?.31:kind==="parry"?.48:kind==="coda"?1.1:kind==="art"?duration[w]:.96;
  e.target=kind==="flight"?m:null;
  if(kind!=="flight"&&kind!=="parry"){
   this.glint=.88;
   f.a.sound?.(kind==="sky"?"sky250":kind==="execute"?"execute250":"ascend250",w,n);
  }
  return e;
 }
 queue(f,m,n,delay,left,power,radius=0,interval=.135){
  for(let i=0;i<this.timers.length;i++){
   const a=this.timers[this.cursor++%32];
   if(a.left)continue;
   a.target=m;a.tx=m.x;a.ty=m.y;a.n=n;a.delay=delay;a.left=left;
   a.power=power;a.r=radius;a.interval=interval;a.w=f.weapon;a.flight=null;
   const p=f.a.player();a.x=p.x;a.y=p.y;
   return;
  }
 }
 spell(f,m,index){
  const n=element[index]??1;
  this.show(f,"art",m,n);
  this.queue(f,m,n,.18,n===2?3:n===1?6:4,n===2?1.16:n===1?.60:.77,n===0?254:205,.19);
  f.notify(calamity[n]);
 }
 perfect(f){
  const p=f.a.player();
  this.show(f,"parry",p);
  if(f.weapon===4)this.ready(f);
 }
 ready(f){
  this.focus=3;
  this.still=max(this.still,.24);
 }
 execute(f,m,sky){
  this.show(f,sky?"sky":"execute",m);
  f.notify(executions250[f.weapon]);
 }
 hit(f,m,c,source,first,last){
  const w=f.weapon,p=f.a.player(),e=f.extreme;
  if(w===0){
   if(first&&c.slot===3&&this.stock>=4){
    const n=this.stock;
    this.stock=0;
    this.show(f,"art",m,n);f.notify("万剑归宗 · "+n+" 剑");
    for(let i=0;i<n;i++)this.queue(f,m,i,.04+i*.047,1,.44);
   }else if(first&&c.slot<3||!c&&source==="sword"&&this.lastSword!==f.clock){
    this.lastSword=f.clock;
    this.stock=min(12,this.stock+(c?(c.slot===0?4:3):1));
   }
  }else if(w===1){
   const d=f.weave;
   if(d.count>=50){
    if(d.count!==this.mark){
     if(d.count===50)this.show(f,"art",p,50);
     if(d.count===100)f.notify("百接成就 · 红莲不落");
     this.mark=d.count;
    }
    this.moon=10;
   }
   if(last&&c.bank243>=100&&!c.paid243)this.show(f,"coda",m,c.bank243);
  }else if(w===2){
   if(e.thunder>0&&e.bolts>0&&e.bolts%6===0){
    if(!this.dragon){this.show(f,"art",m);f.notify("天雷神罚 · 龙贯");}
    this.dragon=.26;
    this.queue(f,m,0,.17,1,2.86,88);
   }
  }else if(w===4){
   if(this.focus>0&&(source==="sword"&&!c||first&&c.id!==17)){
    this.focus=0;this.still=.37;
    this.show(f,"art",m,e.parries);f.notify("无念 · 月下断空");
    this.queue(f,m,0,.08,3,.86,167,.085);
   }
  }else if(w===5&&first&&c.id===23&&c.stage>=2){
   this.show(f,"art",m,c.stage);f.notify("霸王破阵 · 裂地");
   this.queue(f,m,0,.095,2,c.stage===3?1.21:.68,194,.17);
  }
 }
 fade(dt){
  for(const e of this.fx){
   if(e.life<=0)continue;
   e.life=stepTime(e.life,dt);
   if(e.target){
    if(e.life<=0||!good(e.target))e.target=null;
    else{e.tx=e.target.x;e.ty=e.target.y;}
   }
  }
 }
 step(f,dt){
  const ms=f.a.targets();
  if(this.scene&&this.scene!==ms)this.reset();
  this.scene=ms;
  this.focus=stepTime(this.focus,dt);this.still=stepTime(this.still,dt);
  this.glint=stepTime(this.glint,dt);this.dragon=stepTime(this.dragon,dt);
  this.moon=stepTime(this.moon,dt);
  if(f.weapon===1&&f.weave.count<50){
   this.mark=0;
   if(!f.cast?.bank243&&f.extreme.escTime<=0)this.moon=0;
  }
  this.fade(dt);
  for(const a of this.timers){
   if(!a.left||(a.delay-=dt)>0)continue;
   if(a.w!==f.weapon){a.left=0;a.target=null;continue;}
   if(a.w===0&&!a.flight){
    if(!good(a.target)||!ms.includes(a.target))a.target=f.target(a.tx,a.ty,305);
    if(!a.target){a.left=0;continue;}
    a.flight=this.show(f,"flight",a.target,a.n);
    a.flight.x=a.x;a.flight.y=a.y;
    a.delay=.255;continue;
   }
   this.pulse(f,ms,a);
   if(--a.left>0)a.delay=a.interval;
   else{a.target=null;a.flight=null;}
  }
 }
 pulse(f,ms,a){
  const w=a.w;
  if(w===0){
   if(good(a.target)&&ms.includes(a.target))f.extra(a.target,a.power,0,3,.52,0,true);
   return;
  }
  const dx=a.tx-a.x,dy=a.ty-a.y,len=hypot(dx,dy)||1;
  for(let i=0;i<ms.length;i++){
   const m=ms[i];if(!good(m))continue;
   const pad=min(42,m.r||18);
   if(w===2){
    const x=m.x-a.x,y=m.y-a.y,along=(dx*x+dy*y)/len;
    if(along< -pad||along>max(316,len+153)||Math.abs(x*dy-y*dx)/len>a.r+pad)continue;
   }else if(hypot(m.x-a.tx,m.y-a.ty)>a.r+pad)continue;
   const frost=w===3&&a.n===0;
   if(frost&&!f.a.boss(m))m.frozen=max(.75,m.frozen||0);
   if(w===3&&a.n===1)m.exposed241=f.clock+2;
   if(w===3&&a.n===2){m.burnUntil241=f.clock+2.6;m.burnNext241=f.clock+.6;}
   if(w===5&&!f.a.boss(m)){m.stun=max(.26,m.stun||0);m.wind=0;}
   f.extra(m,a.power,w,3,w===5?2.1:w===2?1.8:.69,frost?1.65:0,true);
  }
 }
}
export function hint250(f){
 const a=f.ascend,e=f.extreme;if(!a)return "";
 switch(f.weapon){
  case 0:return a.stock?counts[a.stock]:"";
  case 1:return a.moon>0?"血月领域":"";
  case 2:return a.dragon>0?"雷龙贯日":e.thunder>0?bolts[e.bolts%6]:"";
  case 3:return e.over>0?"禁咒就绪":"";
  case 4:return a.focus>0?"无念 · 追斩":"";
  case 5:return f.cast?.holding&&f.cast.charge>=.48?"霸体 · 裂地":"";
 }
 return "";
}
