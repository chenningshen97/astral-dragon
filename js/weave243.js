// 绯影连舞. A permission belongs to one key-down and one subsequent contact.
// -2 = idle, -1 = J, 0 = U, 1 = I, 3 = L. All clocks use combat time.
const idle=-2, pattern=[0,-1,1,-1], reserve=pattern.length;
const grace=1.2; // Seconds of combat time AFTER the previous strike can be cancelled.
// Credit the next cut on contact, once per command. Diminishing returns
// keep the first few loops rewarding without scaling boss damage forever.
export function bonus245(n){
 if(!(n>0))return 0;
 return n<=10?5+1.5*n:n<=20?10+n:20+.5*Math.min(n,50);
}
export const scale245=n=>1+bonus245(n)/100;
export class Weave243 {
 constructor(){
  // One whole cycle of manual input plus an optional finisher. Never store
  // mutable movement input from the player past the frame of a key-down.
  this.keys=Array.from({length:reserve+1},()=>({slot:idle,x:0,y:0}));
  this.reset();
 }
 get prompt(){
  if(this.ending||this.buffered>=reserve||this.armed===idle&&this.next===idle)return idle;
  return pattern[(this.cursor+this.buffered)%reserve];
 }
 get canEnd(){
  return !this.ending&&(this.armed!==idle||this.next!==idle)&&
   this.count+this.buffered+(this.armed!==idle&&this.link?1:0)>=4;
 }
 clearKeys(){
  this.buffered=this.head=this.cursor=0;this.ending=false;
 }
 reset(keepBest=false){
  if(!keepBest)this.best=0;
  this.victim245=null;this.stroke245=idle;
  this.angle245=0;
  this.count=this.last=this.end=this.fade=this.flash=0;
  this.reason="";
  this.clearKeys();this.disarm();
 }
 disarm(){
  this.next=this.armed=this.ticket=idle;
  this.boost245=1;
  this.id=-1;this.open=false;this.link=false;
  this.phase=this.gate=this.elapsed=this.duration=this.timeout=0;
 }
 drop(reason="断招"){
  if(this.count>0){
   this.reason=reason;this.fade=.8;this.last=this.count;
  }
  this.victim245=null;this.count=0;this.flash=0;this.clearKeys();this.disarm();
 }
 step(f,dt){
  this.flash=Math.max(0,this.flash-dt);
  this.end=Math.max(0,this.end-dt);
  this.fade=Math.max(0,this.fade-dt);
  if(this.armed!==idle){
   if((this.timeout-=dt)<=0)this.drop("落空");
   return;
  }
  if(this.next===idle)return;
  this.elapsed+=dt;
  this.phase=this.elapsed/this.duration;
  if(this.phase>1){this.drop("慢了");return;}
  if(!this.open&&this.phase>=this.gate){
   this.open=true;
   if(!this.buffered)f.a.sound?.("step243",this.next);
  }
  if(this.open&&this.buffered)this.play(f);
 }
 // Called from the shared swing serial allocator, including automatic attacks.
 start(slot,id){
  const link=this.ticket===slot;
  if(!link)this.drop("断招");
  this.ticket=idle;
  if(slot===3||!link&&slot!==0&&slot!==1)return false;
  this.cursor=link?(this.cursor+1)%reserve:slot===0?1:3;
  this.armed=slot;this.link=link;this.id=id;
  this.boost245=link&&slot===-1?scale245(this.count+1):1;
  this.timeout=slot===1?.59:.35;
  return link;
 }
 contact(f,id,m){
  if(this.armed===idle||id!==this.id)return false;
  const prev=this.armed,earned=this.link,p=f.a.player();
  this.victim245=m||null;
  this.stroke245=prev;
  const dx=(m?.x??p.x)-p.x,dy=(m?.y??p.y)-p.y;
  this.angle245=dx||dy?Math.atan2(dy,dx):Math.atan2(p.aim?.y||0,p.aim?.x||p.face||1);
  this.armed=idle;this.id=-1;
  if(earned){
   this.count++;this.best=Math.max(this.best,this.count);
   this.flash=.19;this.reason="";this.fade=0;
   f.a.sound?.("beat243",this.count);
  }
  if(prev>=0)this.side=prev;
  this.next=prev<0?1-this.side:-1;
  this.elapsed=this.phase=0;this.open=false;
  // Telegraph immediately. Don't let an early cancel cut off the last blade.
  const c=prev>=0?f.cast:null;
  const lead=c?Math.max(.072,c.duration*(c.beats[c.beats.length-1]+.016-c.u)):.075;
  this.duration=lead+grace;
  this.gate=lead/this.duration;
  return earned;
 }
 // Validate input order now, but award no hit, cooldown bypass or finisher
 // until the preceding attack actually connects and completes its last cut.
 press(f,slot,dir){
  if(this.armed===idle&&this.next===idle)return false;
  if(this.ending)return true;
  const finish=slot===3&&this.canEnd&&f.cd[7]<=0;
  if(!finish&&this.buffered===reserve&&slot>=-1&&slot<=1)return true;
  if(!finish&&slot!==this.prompt){
   this.drop("错键");return false;
  }
  const key=this.keys[(this.head+this.buffered)%this.keys.length];
  key.slot=slot;key.x=dir?.x||0;key.y=dir?.y||0;
  this.buffered++;this.ending=finish;
  f.queue=-1;
  if(this.open)this.play(f);
  return true;
 }
 play(f){
  if(!f.a.canCast())return;
  const key=this.keys[this.head],slot=key.slot,finish=slot===3;
  if(finish?this.count<4||f.cd[7]>0:slot!==this.next){this.drop();return;}
  const bank=this.count;
  this.head=(this.head+1)%this.keys.length;this.buffered--;
  this.disarm();
  this.ticket=slot;
  if(slot===-1){
   f.cancel(true);
   f.a.cut243(key.x||key.y?key:null);
   if(this.ticket!==idle)this.drop("落空");
  }else{
   if(!f.start(slot)){this.drop("落空");return;}
   if(finish){
    this.clearKeys();
    this.victim245=null;this.last=bank;this.count=this.flash=this.fade=0;
    this.reason="";
   }
  }
 }
 close(f,c){
  if(!c.bank243||c.paid243)return;
  c.paid243=true;this.end=.6;this.last=c.bank243;
  f.a.sound?.("coda243",this.last);
  f.notify("绯影终舞 · "+this.last+" 连");
 }
}
