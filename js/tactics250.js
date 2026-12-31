// All timers use the simulation clock. Only ordinary roaming groups and
// explicitly selected dojo encounters participate. Never change a quest cast.
import {move,dist,walk} from "./world.js";
import {visible} from "./impact.js";

const {sin,cos,PI,min,max,hypot,round}=Math;
const TAU=PI*2;
const active=(g,m)=>m.pack250&&(m.drill250?!!g.arena:
 g.s.level>=8&&g.difficulty!=="casual"&&!g.arena&&!g.nian&&!g.trial&&!g.evoTrial&&!g.parade&&!g.run199&&!m.duel&&!m.nightEcho);
export function spawn250(g,m,mode,extra){
 if(extra?.tutor||extra?.nian||extra?.isMirrorClone||extra?.isSplitChild||g.arena||g.evoTrial||g.parade||g.nian||g.run199)return;
 if(m.type===3){
  m.dragon250=(mode==="storyBoss"||mode==="trialBoss")&&g.difficulty!=="casual"&&g.s.level>=8;
  return;
 }
 if(mode!=="wild"||m.type>6||extra?.storyFixed||extra?.noMutate||g.s.zone===1&&g.s.stage<=4)return;
 m.pack250=true;
 if(active(g,m)&&m.isElite){
  // More time to juggle without increasing poise, recovery or damage.
  m.max=m.hp=round(m.max*(g.difficulty==="nightmare"?1.55:1.36));
 }
}
const ready=m=>m.hp>0&&!m.wind&&!m.stun&&!m.broken&&!m.frozen&&!(m.lift>0);
const channel=(m,t)=>m.mend250&&m.cast250>t&&m.hp===m.startHp250&&ready(m)&&m.mend250.hp>0;

// A hit on the caster, even a light one, cancels the channel. Never mend
// another healer, a boss, or a protected actor. Two charges per recipient.
function support(g,m,d){
 const t=g.time,a=m.mend250;
 if(a){
  const left=m.cast250-t;
  if(m.startHp250!==m.hp||a.hp<=0||a.mended250>=2||left<-.05||dist(m,a)>268||!g.mobs.includes(a)){
   m.mend250=null;m.cool=max(.72,m.cool);
   return true;
  }
  if(left>0)return true;
  m.mend250=null;m.cool=max(.65,m.cool);
  if(a.hp<a.max&&visible(g.s.zone,m,a)){
   a.hp=min(a.max,a.hp+max(1,round(a.max*.10)));
   a.mended250=(a.mended250||0)+1;a.bloom250=t+.55;
  }
  return true;
 }
 if(m.check250>t||d>350||d<120||m.cool>.6)return false;
 m.check250=t+.25;
 let ally=null,f=.64;
 for(const o of g.mobs){
  if(!active(g,o)||o.type>=6||o.type===3||o.hp<=0||o.hp>=o.max*f||o.mended250>=2||
    o.tended250>t||o.executionReserved||dist(o,m)>234||!visible(g.s.zone,m,o))continue;
  f=o.hp/o.max;ally=o;
 }
 if(!ally)return false;
 m.mend250=ally;m.startHp250=m.hp;m.cast250=t+1;m.check250=t+9;
 ally.tended250=t+2.4;
 return true;
}
function cover(g,m,u,step){
 for(const h of g.mobs){
  if(h.type!==6||!channel(h,g.time)||dist(h,m)>228)continue;
  const d=dist(g.p,h);
  if(d<80)continue;
  const x=h.x+(g.p.x-h.x)*65/d-m.x,y=h.y+(g.p.y-h.y)*65/d-m.y;
  const n=hypot(x,y);
  if(n>8)move(g.s.zone,m,x*step/n,y*step/n);
  m.guardDir=u;m.cover250=g.time+.09;
  return true;
 }
 return false;
}
export function tactics250(g,m,dt,u,d,step){
 if(!active(g,m)||!ready(m))return false;
 const t=g.time;
 if(m.brace221>t||m.retort221>t||m.slip221>t)return false;
 if(m.type===6)return support(g,m,d);
 if(m.type===5)return !!(m.shieldUp&&d>90&&cover(g,m,u,step));
 if(m.type===1){
  // Teleport through the existing blink telegraph and second wind-up.
  // Fade never grants invulnerability and never bypasses the melee cap.
  if(m.blinkCool<=0&&m.cool<=0&&d<234&&g.canStartMeleeAttack(m)){
   const p=g.p,x=p.x-(p.dir?.x??p.face)*68,y=p.y-(p.dir?.y||0)*68;
   if(walk(g.s.zone,x,y)&&visible(g.s.zone,p,{x,y})){
    m.mode="blink";m.aim=u;m.mark={x,y};m.radius=58;
    m.wind=m.duration=.78;m.veil250=t+.52;
    return true;
   }
  }
  return false;
 }
 if(m.memory221>t&&m.repeat221>=2&&!(m.rest221>t))return false;
 // Take turns on the front line. Limit the retreat so a wounded enemy
 // cannot kite a player forever. Never back into an impassable tile.
 if(m.withdraw250>t&&d<153){
  move(g.s.zone,m,-u.x*step*1.26,-u.y*step*1.26);
  return true;
 }
 if(d>238||m.cool<=0&&d<110)return false;
 for(const a of g.mobs){
  if(a===m||!active(g,a)||a.type>5||a.hp<=0||dist(a,g.p)>152)continue;
  if(m.hp<m.max*.38&&d<122&&!(m.regroup250>t)&&walk(g.s.zone,m.x-u.x*42,m.y-u.y*42)){
   m.regroup250=t+6;m.withdraw250=t+.58;
   return true;
  }
  if(!(a.wind>0||a.pounce>0||a.rush>0)||d<102)continue;
  const dx=a.x-g.p.x,dy=a.y-g.p.y;
  if(dx*u.x+dy*u.y>0)continue;
  const side=(dx*u.y-dy*u.x)>0?1:-1;
  const x=u.x*.39-u.y*.88*side,y=u.y*.39+u.x*.88*side;
  if(walk(g.s.zone,m.x+x*18,m.y+y*18)){
   move(g.s.zone,m,x*step,y*step);
   return true;
  }
 }
 return false;
}
const dragon=(g,m)=>m.type===3&&m.dragon250&&!m.duel&&!m.tutor&&!m.nian&&
 (m.drill250||g.difficulty!=="casual")&&!m.phaseInv&&!m.nightSeal&&!m.coreShield;

// Keep prescribed phase openings, anti-repeat responses and finishers.
// A grounded dragon can no longer replace a distant attack with a rush.
export function read250(g,m,mode,d){
 if(!dragon(g,m)||m.cycle<=1||m.rest221>g.time||m.read250>g.time)return mode;
 if(mode!=="rush"&&mode!=="tail"&&mode!=="claw")return mode;
 let next=mode;
 if(d>246){
  if(m.wing221===0)next=m.phase>=3?"ringBarrage":"claw";
  else if(mode==="tail"||m.frenzy)next="rush";
 }else if(d<103&&mode==="rush")next=m.phase>1||m.parts?.horn===0?"tail":"claw";
 else if(m.frenzy&&d>153&&mode==="claw")next="fanBreath";
 if(next!==mode)m.read250=g.time+(m.frenzy?2.4:4.4);
 return next;
}

// The second broken part guarantees one knockdown per hunt. Route through
// the ordinary break timer, kneeling animation, vulnerability and execution.
export function collapse250(g,m){
 if(!dragon(g,m)||!m.parts||m.fell250||m.executionReserved||m.finisherReady||
    m.mode==="abyssFinisher"&&m.wind>0||m.hp<=0)return;
 if(Number(m.parts.mail===0)+Number(m.parts.horn===0)+Number(m.wing221===0)<2)return;
 m.fell250=true;m.fall250=g.time;
 m.poise=m.wind=m.rush=m.fanSweep=m.ringWave2=m.clawSeq=0;m.safeZone=null;
 m.broken=m.brokenMax=max(2,m.broken||0);
 m.breakFlash=.45;m.weak242=g.time+.26;m.stun=max(m.stun||0,m.broken);
 g.emit("fx","rupture",m);
 g.note("二重破部 · 星龙失衡倒地");
}

// Draw in world space using the game's prebaked radial sprites.
function crown(v,x,y,r,t,lite,tone){
 const c=v.c;
 v.circle(x,y,r,null,tone,lite?1.6:2.1,r*.34);
 if(lite)return;
 c.fillStyle=tone;
 for(let i=0;i<6;i++){
  const a=t+i*TAU/6,X=x+r*cos(a),Y=y+.34*r*sin(a),h=4+2*sin(a*3+t);
  c.beginPath();c.moveTo(X,Y-h);c.lineTo(X+2,Y);c.lineTo(X,Y+h);c.lineTo(X-2,Y);
  c.closePath();c.fill();
 }
}
export function paint250(v,m,g,lite){
 const t=g.time,c=v.c,x=m.x,y=m.y;
 if(m.fall250+.78>t&&m.broken>0){
  c.save();
  const f=(t-m.fall250)/.78;
  c.globalAlpha*=1-f;
  crown(v,x,y,m.size*(.45+.4*f),t,lite,"#ffe292");
  c.restore();
 }
 if(!m.pack250)return;
 if(m.bloom250>t||m.cover250>t&&m.shieldUp){
  c.save();
  const heal=m.bloom250>t;
  crown(v,x,y,heal?35+(.55-m.bloom250+t)*45:42,t,lite,heal?"#a2ffce":"#ffe49c");
  c.restore();
 }
 if(m.veil250>t&&m.mode==="blink"&&m.wind>0){
  c.save();
  crown(v,m.mark.x,m.mark.y,42,t*2,lite,"#ffc2ee");
  c.restore();
 }
 if(!channel(m,t))return;
 const a=m.mend250,k=1-(m.cast250-t),tx=a.x,ty=a.y-22,sy=y-46;
 c.save();
 c.strokeStyle="#69ffd4";c.lineWidth=2;
 c.beginPath();c.moveTo(x,sy);c.quadraticCurveTo((x+tx)/2,(sy+ty)/2-85,tx,ty);c.stroke();
 if(!lite)for(let i=0;i<4;i++){
  const f=(i*.25+k)%1,X=x+f*(tx-x),Y=sy+f*(ty-sy)-170*f*(1-f);
  v.glow(X,Y,15,"#67efff80");v.circle(X,Y,2.4,"#fffdee");
 }
 crown(v,x,y,36+k*12,t*2,lite,"#99ffca");
 v.text("治疗 · 可打断",x,y+24,14,"#abffdc");
 c.restore();
}
