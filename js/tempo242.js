// Live preferences are shared by both arenas. Combat state belongs to each player.
const {min,max,exp}=Math;
export const tuning242={stop:1,blade:1,fx:1,shake:1,slow:true,lite:false};
export function apply242(s){
 const lite=!!s.reducedFx;
 Object.assign(tuning242,{lite,stop:s.hitPause??1,blade:(s.bladeLight??1)*(lite?.62:1),
  fx:(s.battleFx??1)*(lite?.5:1),shake:lite?0:s.shake??1,slow:!lite&&s.combatSlow!==false});
}
// One duration in ticks at 120 Hz for each contact type. No rounding to display frames.
const tap=[4,2,4,2,5,8],slam=[8,5,9,8,12,15];
export function pause242(w,heavy=false,crit=false){
 const t=heavy?slam[w]:tap[w];
 return (t+(crit&&!heavy?1:0))/120;
}

// A press must follow a *landed* attack, not just its animation. Associate
// the press, entry and reward separately so buffered presses and multi-hits
// don't generate several rewards. -1 denotes a normal attack.
export class Rhythm242 {
 constructor(){this.reset();}
 reset(keep=false){
  this.id=-1;this.hit=false;this.wait=-2;this.until=this.flare=0;
  this.bonus=false;if(!keep)this.total=0;this.hitTime=-9;
 }
 step(dt,p){
  this.flare=max(0,this.flare-dt);p.link242=this.flare;
 }
 window(c,remain,duration,clock){
  if(!this.hit||clock-this.hitTime>1)return false;
  return c?!c.holding&&c.u>=(c.slot===3?.79:.65)&&c.u<=.97&&c.duration*(1-c.u)<=.20:
   remain>0&&remain<=min(.155,duration*.5);
 }
 press(f,slot,remain,duration){
  if(!this.window(f.cast,remain,duration,f.clock))return;
  this.wait=slot;this.until=f.clock+.205;
 }
 start(f,slot,id){
  if(f.weapon===1)f.weave.start(slot,id);
  this.bonus=this.wait===slot&&this.until>=f.clock;
  this.id=id;this.hit=false;this.wait=-2;
 }
 contact(f,id,m){
  if(id!==this.id||this.hit||!(id>=0))return false;
  this.hit=true;this.hitTime=f.clock;
  const dance=f.weapon===1&&f.weave.contact(f,id,m);
  if(!this.bonus&&!dance)return false;
  this.bonus=false;this.total++;this.flare=.34;
  const p=f.a.player(),w=f.weapon;
  p.link242=.34;
  if(w===3){ // Preserve elemental provenance. Restore cast time, never invent a mark.
   for(let i=12;i<15;i++)f.cd[i]=max(0,f.cd[i]-.55);
   for(const m of f.a.targets())if(f.marked(m))m.markUntil241+=1.2;
  }else if(w===4)f.resources[4]=min(3,f.resources[4]+1);
  else f.gain(1);
  if(!dance)f.a.sound?.("link242",w);
  return true;
 }
}

// The damage source owns the element, including delayed hits after a switch.
export function contact242(g,m,d,src,input){
 const f=g.flow241,h=m.hitMeta,p=g.p;
 const main=src==="sword"||src==="aircut"||src==="charge"||src==="execute"||src==="plunge"||src==="pierce"||
  src==="nova"||src==="parry"||src==="spell";
 h.direct242=main&&!input?.passive242&&d>0&&!h.blocked&&!m.phaseInv;
 h.weave245=h.form===1&&!!f?.weave?.link&&h.swingSerial===f.rhythm.id&&
  (h.direct242||src==="echo"&&h.beat>=0||src==="spell"&&h.passive242&&h.slot241===2);
 h.perfect242=input?.parry242===2;
 h.element242=h.form===3?(h.slot241??3):0;
 if(!h.direct242)return;
 const active=h.slot241!=null,blade=h.form;
 if(f&&blade===f.weapon&&(src==="sword"||active)&&input?.swingSerial!=null){
  h.linked242=f.rhythm.contact(f,h.swingSerial,m);
  if(h.linked242){
   p.energy=min(100,p.energy+6);g.addComboCharge(3);
  }
 }
 const id=active?blade*4+h.slot241:-1;
 // Short reaction poses have no authority over the boss's movement or timers.
 const large=m.type===3||m.type===8||m.type===7||m.duel?.boss||m.nian;
 const heavy=h.finisher||h.chargeTier>1||src==="execute"||src==="plunge";
 if(!large){
  if(id===19&&!h.finisher&&!m.resist&&!m.post242){
   const span=min(.54,input?.delay242||.48);
   m.stun=max(m.stun||0,span);m.seal242=g.time+span;
  }else if(h.finisher)m.seal242=0;
  const beat=(input?.index242||h.beat||0);
  const side=(Math.abs(m.pushX)>.22?m.pushX:p.face||1)*(beat%2?-1:1);
  m.slashKick=side*(blade===1?.095:blade===5?.22:blade===3?.064:blade===4?.14:.13);
  if(blade===5||heavy)m.crush242=g.time+(heavy?.24:.155);
 }
 if(blade===3&&active){
  if(h.slot241===2)m.volt242=g.time+.26;
  if(h.slot241===0)m.heat242=g.time+.38;
 }
 if(id===20||id===14&&f.exposed(m))m.armor242=g.time+.35;
 if(large&&m.broken>0)m.weak242=g.time+.26;
 if(large&&src==="execute")m.weak242=0;
}
// Stagger rewards are conditional. A poor thrust or a flurry of weak cuts
// shouldn't break a boss as quickly as a timed riposte or a committed swing.
export function pressure242(w,src,h,distance,exposed=false){
 if(!h?.direct242)return 1;
 const linked=h.linked242?1.3:1;
 if(w===5)return linked*(h.chargeTier>=3?1.23:1.09);
 if(w===4)return linked*(h.perfect242||h.counter?1.45:1);
 if(w===3)return linked*(exposed||h.slot241===3?1.23:1);
 if(w===2)return linked*(distance>154?1.26:1);
 if(w===1)return linked*(h.finisher?1.2:1);
 return linked*1.08;
}
export function impactTime242(meta,src,crit,legacy=0){
 if(!meta?.direct242)return meta?.passive242?0:legacy;
 // One light tick on entry, a stronger beat on the closing hand.
 if(meta.weave245&&meta.accent241===1)return 1/120;
 if(src==="execute"||src==="plunge")return max(legacy,pause242(meta.form,true));
 if(src==="sword"){
  const base=pause242(meta.form,meta.finisher||meta.counter,crit);
  return meta.form===0&&meta.finisher&&crit?max(.074,base):base;
 }
 if(meta.slot241==null)return legacy;
 if(!meta.accent241)return 0;
 if(meta.form===5&&meta.slot241===3)return meta.accent241===1?
  (meta.chargeTier===3?.125:meta.chargeTier===2?.092:.067):.016;
 if(meta.perfect242)return .1;
 if(meta.finisher)return pause242(meta.form,true);
 if(meta.accent241===1)return min(.032,pause242(meta.form)*.65);
 return pause242(meta.form,false,crit);
}

// Bounded exponential follow. Probes and damage always use world coordinates.
export class Lens242{
 constructor(){this.reset();}
 reset(){this.x=this.y=this.kx=this.ky=this.zoom=this.focus=this.tx=this.ty=this.push=0;}
 follow(x,y,life=.38){this.tx=x;this.ty=y;this.focus=life;}
 tap(angle,w){
  const force=w===5?3.3:w===1?.88:w===3?.65:1.5;
  this.kx=-Math.cos(angle)*force;this.ky=-Math.sin(angle)*force;
 }
 update(p,c,dt,lite){
  if(lite||!tuning242.shake){this.reset();return;}
  const j=1-exp(-15*dt),k=1-exp(-25*dt);
  this.focus=max(0,this.focus-dt);
  const f=min(1,this.focus*6),rush=c&&(c.id===0||c.id===4||c.id===8||c.id===16||c.id===19)?
   Math.sin(Math.PI*c.u)*min(49,c.reach*.16):0;
  const x=rush?c.dx*rush:p.dash?p.leap?.x*21||0:0;
  const y=rush?c.dy*rush:p.dash?p.leap?.y*21||0:0;
  this.x+=(max(-88,min(88,x+(this.tx-p.x)*.36*f))-this.x)*j;
  this.y+=(max(-50,min(50,y+(this.ty-p.y)*.28*f))-this.y)*j;
  const pull=c?.holding?c.charge*.057:p.charging?min(.043,(p.charge||0)*.04):
   c?.id===23&&c.u<.48?(.038-.05*min(1,c.u/.41))*c.charge:0;
  this.zoom+=(pull+f*.028-this.zoom)*j;
  this.kx*=1-k;this.ky*=1-k;
 }
}
