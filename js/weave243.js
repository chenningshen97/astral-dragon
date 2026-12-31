// 绯影连舞. A permission belongs to one key-down and one subsequent contact.
// -2 = idle, -1 = J, 0 = U, 1 = I, 3 = L. All clocks use combat time.
const idle=-2;
export class Weave243 {
 constructor(){this.reset();}
 reset(keepBest=false){
  if(!keepBest)this.best=0;
  this.count=this.last=this.end=this.fade=this.flash=0;
  this.reason="";
  this.disarm();
 }
 disarm(){
  this.next=this.armed=this.ticket=idle;
  this.id=-1;this.open=false;this.link=false;
  this.phase=this.gate=this.elapsed=this.duration=this.timeout=0;
 }
 drop(reason="断招"){
  if(this.count>0){
   this.reason=reason;this.fade=.8;this.last=this.count;
  }
  this.count=0;this.flash=0;this.disarm();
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
   f.a.sound?.("step243",this.next);
  }
 }
 // Called from the shared swing serial allocator, including automatic attacks.
 start(slot,id){
  const link=this.ticket===slot;
  if(!link)this.drop("断招");
  this.ticket=idle;
  if(slot===3||!link&&slot!==0&&slot!==1)return false;
  this.armed=slot;this.link=link;this.id=id;
  this.timeout=slot===1?.59:.35;
  return link;
 }
 contact(f,id){
  if(this.armed===idle||id!==this.id)return false;
  const prev=this.armed,earned=this.link;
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
  const lead=c?Math.max(.10,c.duration*(c.beats[c.beats.length-1]+.03-c.u)):.085;
  const window=Math.max(.105,.202-.009*this.count);
  this.duration=lead+window;
  this.gate=lead/this.duration;
  return earned;
 }
 // No stored discount, no cooldown refund and no re-use of the normal i-frames.
 // A failed input falls back to the ordinary command / buffer.
 press(f,slot,dir){
  if(this.armed!==idle){this.drop("早了");return false;}
  if(this.next===idle)return false;
  const finish=slot===3&&this.count>=4&&f.cd[7]<=0;
  if(!this.open||slot!==this.next&&!finish){
   this.drop(!this.open?"早了":"错键");return false;
  }
  if(!f.a.canCast()){this.drop();return false;}
  const bank=this.count;
  this.disarm();
  this.ticket=slot;
  f.queue=-1;
  if(slot===-1){
   f.cancel(true);
   f.a.cut243(dir);
   if(this.ticket!==idle)this.drop("落空");
  }else{
   if(!f.start(slot)){this.drop("落空");return false;}
   if(finish){
    this.last=bank;this.count=this.flash=this.fade=0;
    this.reason="";
   }
  }
  return true;
 }
 close(f,c){
  if(!c.bank243||c.paid243)return;
  c.paid243=true;this.end=.6;this.last=c.bank243;
  f.a.sound?.("coda243",this.last);
  f.notify("绯影终舞 · "+this.last+" 连");
 }
}
