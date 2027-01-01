import {Flow241} from "./flow241.js";
import {stats} from "./story.js";
import {cancelFollow,giant} from "./impact.js";
import {move} from "./world.js";
import {beginFusion} from "./pact218.js";
import {strikes,clearDodge} from "./combat.js";
const {min,max,hypot,round}=Math;
const queuedK=4; // The same one-action buffer as U/I/O/L, cleared on cancel.
const boss=m=>m.post242==="armor"||m.post242==="sentry"||giant(m)||m.type===7||!!m.duel?.boss;
export function ground241(g){
 const p=g.p,meta={};
 g.kLock241=0;g.kSpan241=0;g.stats241=null;
 return new Flow241({
  s:g.s,player:()=>p,weapon:()=>p.ars.weapon,targets:()=>g.mobs,boss,direction:()=>p.dir,
  canCast:()=>!g.ko&&!g.arena?.finished&&!g.nian?.finished&&!g.crossing&&!g.traverse2&&!g.fusion218&&
   !p.follow&&!p.charging&&!p.cast&&!p.art&&!p.dash&&!p.flying&&!p.mounted&&!p.dragonForm&&!p.buddy?.pose&&
   (!p.attack||!p.hit||(p.total-p.attack)*(p.atkSpeed||1)>=(strikes[p.combo]?.cancel||.16)),
  cut243(dir){
   // The return cut changes hands, never launches or forces an aerial pursuit.
   p.chain=0;p.hit=false;p.attack=0;p.timed=false;
   g.swing(dir);
  },
  move(x,y){
   const dx=x-p.x,dy=y-p.y,n=max(1,Math.ceil(hypot(dx,dy)/8));
   for(let j=0;j<n;j++)if(!move(g.s.zone,p,dx/n,dy/n))break;
  },
  cooldown:()=>(g.stats241||stats(g.s)).artCoolMult,
  onCounter242:()=>g.emit("fx","focus242",p),
  sound:(kind,id,n)=>g.emit("flow241",kind,id,n),
  heal(rate){const st=stats(g.s);g.s.hp=min(st.max,g.s.hp+round(st.max*rate));},
  onStart(c){
   g.stop();clearDodge(p);
   const st=stats(g.s),b=st.talents;
   g.stats241=st;
   p.energy=min(100,p.energy+(b?.reflowEnergy||0));
   if(c.id===21&&b?.shieldAbsorbPct>0)p.absorbShield=max(p.absorbShield||0,round(st.max*b.shieldAbsorbPct));
   if(c.id===21)c.guardBonus=b?.shieldDurBonus||0;
   if(b?.enchantMult>0)p.enchantTimer=6;
   if(c.slot===3)c.power*=1+(b?.avatarExtendSec||0)*.05;
   if(c.id===23)c.power*=1+(b?.finisherDmgBonus||0);
   p.vx=p.vy=p.attack=p.bufferSkill=p.chain=g.buf=0;p.queuedArt=p.attackAimDir=null;
   p.hit=p.timed=p.returnPending=false;p.drawn=1;p.peace=0;
   p.aim={x:c.dx,y:c.dy};if(Math.abs(c.dx)>.1)p.face=Math.sign(c.dx);
   c.serial=++g.swingSerial;
   g.arena?.dojo241?.cast(c.slot);
  },
  strike(m,power,c,h){
   if(!m.hp||m.phaseInv>0||m.coreShield&&m.type!==3)return false;
   const st=g.stats241||stats(g.s),before=m.hp;
   meta.form=c.w;meta.slot241=c.slot;meta.weight=h.critical||h.breakPower>=2?4:c.slot===3?3:2;
   meta.break241=round(h.breakPower*(c.slot===3?12:9));meta.hitStun=h.stun;
   meta.swingSerial=c.serial;meta.passive242=h.passive242;meta.extra244=!!h.extra244;meta.ascend250=!!h.ascend250;
   meta.parry242=c.id===17?c.parried:0;meta.index242=c.hits;
   meta.delay242=c.id===19&&!h.passive242&&c.hits<c.beats.length?(c.beats[c.hits]-c.beats[c.hits-1])*c.duration:0;
   meta.accent241=h.passive242||!c.serial?0:c.hits===c.beats.length?2:c.hits===1?1:0;
   meta.chargeTier=c.id===23?c.stage:0;
   meta.timed241=c.id===23&&c.held>=(c.branch===2?.84:1.2)&&c.held<(c.branch===2?1:1.36);
   meta.finisher=!!(!h.passive242&&c.slot===3&&c.beats&&c.hits===c.beats.length);
   meta.knockMult=h.pull?0:meta.finisher?.8:.09;
   const crit=h.critical||Math.random()<(st.critRate||0);
   g.damage(m,max(1,round(st.atk*st.power*power*(crit&&!h.critical?(st.critMult||1.4):1))),crit,
    c.id===17&&c.parried?"parry":"spell",h.lift,meta);
   if(m.hp===before&&!m.tutor&&m.type!==9&&g.arena?.mode!=="dummy")return false;
   if(m.hp>0&&!m.hitMeta?.blocked){
    if(h.slow)m.slow=max(m.slow||0,h.slow);
    if(!boss(m)){
     if(h.pull){
      const r=hypot(m.x-p.x,m.y-p.y)||1;m.knock=0;
      for(let i=0;i<h.pull;i+=6)move(g.s.zone,m,(p.x-m.x)*6/r,(p.y-m.y)*6/r);
     }
     if(c.id===13&&h.stun)m.frozen=max(m.frozen||0,h.stun);
     if(h.lift){
      p.combo=1;
      m.launch=.74;m.stun=max(.52,m.stun||0);m.liftV=max(m.liftV||0,335);
      if(!p.launchTarget?.launch||hypot(p.x-m.x,p.y-m.y)<hypot(p.x-p.launchTarget.x,p.y-p.launchTarget.y))p.launchTarget=m;
     }
    }
   }
   if(!h.passive242&&c.serial&&c.energyBeat!==c.hits){
    c.energyBeat=c.hits;
    g.addComboCharge(2);
    const bonus=c.id===23&&meta.finisher?(st.talents?.finisherEnergy||0):0;
    p.energy=min(100,p.energy+bonus+round((c.slot===3?2:4)*(st.energyGainMult||1)*(st.talents?.avatarChargeMult||1)));
    if(c.id===13)g.triggerStarburst(m,st);
   }
   return true;
  }
 });
}
export function flowStep241(g,dt,st){
 const f=g.flow241,p=g.p;
 g.stats241=st;g.kLock241=min(p.skill,max(0,g.kLock241-dt));
 f.step(dt);
 if(f.queue===queuedK&&(!f.cast||f.cast.hits===f.cast.beats.length)){
  // Re-enter the normal command path after damage and resource gains. A
  // rejected command must neither force a cast nor retry on a future frame.
  g.command(f.kCommand,f.kDirection);
  if(f.queue===queuedK)f.queue=-1;
 }
 if(f.cast){p.peace=0;p.drawn=1;}
 if(!g.arena&&!g.nian&&!g.ko&&!g.run199&&!g.trial&&!g.evoTrial&&!g.parade&&!g.room2&&g.s.spirits?.resonance===100&&g.s.spirits.active>=0&&
    !f.cast&&!p.buddy?.pose&&!p.follow&&!p.cast&&!p.art&&!p.dash&&!p.attack&&!p.charging&&!p.mounted&&!p.flying&&
    !g.traverse2&&!g.crossing&&!f.weave.count&&g.time>=(g.unionCheck241||0)){
  g.unionCheck241=g.time+.8;
  if(g.mobs.some(m=>m.hp>0&&hypot(m.x-p.x,m.y-p.y)<410)&&beginFusion(g,st,g.lite241))g.unionCheck241=g.time+22;
 }
}
export function flowCommand241(g,name,dir){
 const f=g.flow241,p=g.p;
 if(name==="flowRelease")return f.release();
 if(name==="flowAbort"){f.extreme.pending=null;if(f.cast?.holding)f.cancel(true);if(f.queue===3||f.queue===queuedK)f.queue=-1;return;}
 if(/^flow[0-3]$/.test(name)){
  if(g.echo2?.seal>0&&!(name==="flow1"&&p.ars.weapon>=4)){g.note("封术中 · 可用普攻、招架或闪避");return false;}
  if(p.mounted||p.flying){g.note("落地、下骑后使用六武技");return false;}
  if(dir&&hypot(dir.x,dir.y)>.12)p.dir=dir;
  const slot=+name[4];
  if(f.weapon===2&&p.follow==="air"&&f.extreme.loft>0&&!(f.extreme.airMask&(1<<slot))){
   cancelFollow(p);p.attack=p.chain=0;
  }
  if(f.extreme.input(f,slot,dir))return true;
  if(f.weapon===1&&f.weave.press(f,slot,dir))return true;
  if(f.cd[f.weapon*4+slot]<=.19)f.rhythm.press(f,slot,p.attack,p.total);
  return f.start(slot);
 }
 if(name==="attack"&&f.extreme.input(f,-1,dir))return true;
 if(name==="skill"||name==="ultimate"){
  const c=f.cast;
  if(g.kLock241>0||c&&c.u<.76)return false;
  // Leave the engine's short cooldown buffer and air special intact. An
  // unavailable K never consumes a weave or clears a pending follow-up.
  const techniqueBlocked=p.ars.weapon&&(p.ars.skill?.life>0||p.dash||p.follow||p.charging||p.dragonForm||p.flying);
  if(p.cast||p.art||p.energy<100&&(name==="ultimate"||p.skill>0||techniqueBlocked))
   return c?false:undefined;
  const wait=c&&c.hits<c.beats.length;
  if(f.queue!==queuedK||wait)f.extreme.input(f,4); // Record physical key-down only.
  if(wait){
   f.queue=queuedK;f.queuedRelease=false;
   f.kCommand=name;f.kDirection=dir&&{x:dir.x,y:dir.y};
   return true;
  }
  if(c)f.cancel(true);
  if(f.weapon===1)f.weave.drop();
  return;
 }
 if(name==="dash"||name==="execute")f.extreme.input(f,name==="dash"?-3:-4);
 if(f.weapon===1){
  if(name==="attack"&&f.weave.press(f,-1,dir))return true;
  if(name==="dash"||name==="execute"||name==="rise"||name==="chargeStart")f.weave.drop();
 }
 if(name==="attack")f.rhythm.press(f,-1,p.attack,p.total);
 if(!f.cast)return;
 if(name==="attack"&&f.cast.u>=.53&&(f.cast.id===9||f.cast.id===11&&f.cast.hits>0)){f.cancel(true);return;}
 if(name==="execute"&&f.cast.u>.55){f.cancel(true);return;}
 if(name==="dash"&&((p.dashCharges||0)>0||p.cool<=0))return f.cancel()?undefined:false;
 if(name==="attack"){
  const c=f.cast;
  if(!c.holding&&c.u>=(c.slot===3?.87:.75)&&c.hits===c.beats.length){
   f.cancel(true);g.buf=.18;return true;
  }
  if(!c.holding&&c.duration-c.age<=.2)g.buf=.22;
  return false;
 }
 if(name?.startsWith("weapon")&&f.cast.slot!==3&&f.cast.u>.8&&f.cast.hits===f.cast.beats.length&&
    f.rhythm.hit&&/^weapon[0-5]$/.test(name)&&+name[6]!==f.weapon&&g.p.ars.switchCd<=0&&!g.arena?.lesson){
  f.cancel(true);p.ars.linkWindow=.45;return;
 }
 if(name==="dash"||name==="rise"||name==="fly"||name==="ride"||name==="pair"||name==="chargeStart"||name?.startsWith("weapon"))return false;
}
