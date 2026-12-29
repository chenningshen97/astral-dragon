// 地面战斗 · clocks use simulation seconds. All references expire with the
// equipped combat rig, never enter the save, and are revalidated on impact.
import {move,dist,walk} from "./world.js";
import {giant,visible,extendAir} from "./impact.js";
import {depthEvent} from "./depth219.js";
import {battleCub} from "./nursery221.js";

const {min,max,round,hypot}=Math;
export const FINISH221=["霜星裂镜","蝶火双绞","贯日雷枪","六芒天坠","胧月一线","崩山沉锋"];
const CALLS=["青龙 · 贯雷","白虎 · 霜牙","朱雀 · 燎原","玄武 · 甘霖"];
const TINT=[2,0,5,3];
function safe(m){
 return m?.hp>0&&!m.coreShield&&!m.nightSeal&&!m.phaseInv&&!m.tutor&&m.type!==7&&!m.executionReserved;
}
function wild(g,m){
 return g.s.level>=8&&g.difficulty!=="casual"&&!g.arena&&!g.nian&&!g.trial&&!g.evoTrial&&!g.parade&&!m.duel&&!m.tutor&&!m.isDummy&&m.type<7;
}
export function vault221(g,dir){
 const p=g.p;
 if(p.follow!=="air"||p.vault221||p.energy<15||p.airDive||p.dash||!safe(p.followTarget))return false;
 const len=dir?hypot(dir.x,dir.y):0;
 let target=p.followTarget,score=-Infinity;
 if(len>.18){
  for(const m of g.mobs){
   if(m===p.followTarget||!safe(m)||giant(m)||m.type===9||m.shieldUp)continue;
   const d=dist(m,p);
   if(d<5||d>198)continue;
   const dot=((m.x-p.x)*dir.x+(m.y-p.y)*dir.y)/(d*len);
   const rank=dot-d*.0015;
   if(dot>.4&&rank>score&&visible(g.s.zone,p,m)){score=rank;target=m;}
  }
 }
 if(!extendAir(p))return false;
 p.energy-=15;
 p.vault221=true;p.vaultAt221=p.followAge;p.airHold=0;p.inv=max(p.inv,.145);
 const switched=target!==p.followTarget;
 if(switched){
  p.followTarget=target;
  target.wind=target.rush=target.pounce=target.leap=target.knock=0;
  target.stun=max(target.stun||0,.36);
  target.lift=max(target.lift||0,32);target.liftV=185;
 }
 depthEvent(g,"vault221",target,p.ars.weapon,.35,switched?"踏空 · 换位":"踏空 · 续斩");
 return true;
}
// Input timing is checked on press, not when a heavy blade reaches the foe.
export function lockCounter221(g,marked){
 const p=g.p;
 p.flashMark221=marked&&p.perfect>0?marked:null;
 p.flashSerial221=g.swingSerial;
}
export function flashStrike221(g,m,d,source,meta){
 const p=g.p;
 if(!d||source!=="sword"||p.flashMark221!==m||p.flashSerial221!==(meta?.swingSerial??g.swingSerial)||!safe(m))return d;
 p.flashMark221=null;
 p.inv=max(p.inv,.135);
 if(meta)meta.counter=true;
 depthEvent(g,"flash221",m,p.ars.weapon,.42,"踏影 · 返刃",1);
 return round(d*1.26);
}
export function connect221(g,m,source,meta){
 const p=g.p,t=g.time;
 if(source==="execute")depthEvent(g,"execute221",m,p.ars.weapon,.63,FINISH221[p.ars.weapon],giant(m)?1.29:1);
 if(source!=="sword"&&source!=="charge"&&source!=="pierce"&&source!=="plunge"&&source!=="spell"&&source!=="execute")return;
 if(!safe(m))return;
 const serial=meta?.swingSerial??g.swingSerial;
 if(wild(g,m)&&m.lastSwing221!==serial){
  m.lastSwing221=serial;
  const habit=dist(p,m)>166?2:1;
  m.repeat221=m.memory221>t&&m.habit221===habit?m.repeat221+1:1;
  m.memory221=t+2.4;m.habit221=habit;
 }
 const pet=battleCub(g.s);
 if(!pet||g.arena||g.nian||m.isDummy||m.type===9||p.assist221?.ready>t||dist(p,m)>340)return;
 const a=p.assist221??={};
 a.id=pet.id;a.parent=pet;a.target=m;a.start=t;a.ready=t+(pet.stage===3?4.6:5.5)-(pet.talent===0?.6:0);
 a.struck=false;a.shiny=pet.shiny;a.dir=p.x>m.x?-1:1;
 a.x=p.x+34*a.dir;a.y=p.y+53;a.tx=m.x;a.ty=m.y;
}
function inRange(g,m){
 return safe(m)&&!m.isDummy&&m.type!==9&&dist(g.p,m)<=400&&visible(g.s.zone,g.p,m);
}
export function step221(g,st){
 const p=g.p,a=p.assist221;
 if(!a||!a.target)return;
 const age=g.time-a.start,m=a.target;
 if(age<0||age>.82||battleCub(g.s)!==a.parent||g.ko||g.arena||g.nian||!g.mobs.includes(m)||!a.struck&&!inRange(g,m)){
  a.target=null;a.parent=null;return;
 }
 if(a.struck)return;
 a.tx=m.x;a.ty=m.y;
 if(age<.30)return;
 a.struck=true;
 const pet=a.parent,id=a.id;
 const dmg=max(1,round(st.atk*st.power*(.72+.11*pet.quality+(pet.stage===3?.24:0)+(pet.talent===1?.12:0))));
 depthEvent(g,"assist221",m,TINT[id],.42,CALLS[id],a.shiny?1.18:1);
 if(id===1&&!giant(m)){m.slow=max(m.slow||0,1.8);m.stun=max(m.stun||0,.39);}
 if(id===3&&g.s.hp>0)g.s.hp=min(st.max,g.s.hp+max(1,round(st.max*.035)));
 if(pet.talent===2)p.inv=max(p.inv,.08);
 if(pet.talent===3)p.energy=min(100,p.energy+4);
 if(id===0||id===2){
  let remaining=id===0?1:3;
  for(const o of g.mobs){
   if(m===o||dist(m,o)>(id===0?205:115)||!inRange(g,o)||!visible(g.s.zone,m,o))continue;
   depthEvent(g,"assist221",o,TINT[id],.33,"",.62);
   g.damage(o,max(1,round(dmg*(id===0?.72:.46))),false,"pet");
   if(--remaining===0)break;
  }
 }
 if(inRange(g,m))g.damage(m,dmg,false,"pet");
}
export function brace221(g,m,source,meta,heavy){
 if(!(m.brace221>g.time)||!wild(g,m)||m.stun>0||m.lift>0||m.broken)return false;
 if(!heavy&&source!=="sword"&&source!=="swordwave"&&source!=="execute"&&source!=="plunge")return false;
 const d=dist(g.p,m);
 const front=(g.p.x-m.x)*m.braceX+(g.p.y-m.y)*m.braceY;
 if(heavy||meta?.counter||source==="execute"||source==="plunge"||front<.22*d){
  m.brace221=0;m.retort221=0;m.stun=max(m.stun||0,.55);
  g.emit("fx","shieldBreak",m);
  return false;
 }
 m.retort221=m.brace221+.52;
 return true;
}
// Only decide between complete enemy actions. The existing windup, cap on
// concurrent attackers, parry and interrupt rules still resolve every attack.
export function tactics221(g,m,dt,u,d,step){
 if(!wild(g,m)||m.broken||m.lift>0||m.stun>0||m.wind>0||m.frozen>0)return false;
 const t=g.time;
 if(m.brace221>t)return true;
 if(m.retort221>t&&d<130&&g.canStartMeleeAttack(m)){
  m.mode="smash";m.mark={x:g.p.x,y:g.p.y};m.aim=u;m.radius=78;
  m.wind=m.duration=.69;m.retort221=0;
  depthEvent(g,"chip",m,5,.45,"反扑");return true;
 }
 if(m.slip221>t){
  const speed=382*dt*(m.slow>0?.45:1);
  move(g.s.zone,m,m.slipX*speed,m.slipY*speed);
  return true;
 }
 if(m.memory221>t&&m.repeat221>=2&&!(m.rest221>t)&&d<188){
  m.repeat221=0;m.rest221=t+(g.difficulty==="nightmare"?4:6.3);
  if(m.type===0||m.type===2){
   m.braceX=u.x;m.braceY=u.y;m.brace221=t+.52;
   depthEvent(g,"guard221",m,5,.52,"格挡 · 绕后");
   return true;
  }
  if(m.type===1||m.type===4||m.type===6){
   let side=m.lastSide221===1?-1:1;
   if(!walk(g.s.zone,m.x-u.y*68*side,m.y+u.x*68*side))side=-side;
   if(walk(g.s.zone,m.x-u.y*68*side,m.y+u.x*68*side)){
    m.lastSide221=side;m.slipX=-u.y*side;m.slipY=u.x*side;m.slip221=t+.18;
    depthEvent(g,"chip",m,0,.27,"侧闪");return true;
   }
  }
 }
 // A second pursuer takes the open flank instead of clipping the leader.
 if(d>92&&d<255&&m.type!==6&&m.type!==1){
  for(const o of g.mobs){
   if(o===m||o.hp<=0||o.type>5||dist(m,o)>82||dist(g.p,o)>=d)continue;
   const side=(o.y-m.y)*u.x-(o.x-m.x)*u.y>0?-1:1;
   move(g.s.zone,m,(u.x*.48-u.y*.81*side)*step,(u.y*.48+u.x*.81*side)*step);
   return true;
  }
 }
 return false;
}
export function read221(g,m,mode,d){
 if(!wild(g,m)||m.type!==3||!(m.memory221>g.time)||m.repeat221<4||m.rest221>g.time||
   (mode!=="tail"&&mode!=="rush"&&mode!=="claw"))return mode;
 m.repeat221=0;m.rest221=g.time+9;
 const answer=d>=166?"rush":"tail";
 if(answer!==mode)depthEvent(g,"chip",m,4,.56,d>=166?"识破 · 突袭":"识破 · 扫尾");
 return answer;
}
