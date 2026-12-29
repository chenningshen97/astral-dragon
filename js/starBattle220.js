// The transient kit belongs to p.ars. It is discarded with the encounter,
// including during teleports, retries and entry into the practice arena.
import {CHARGE_MULT,chargeTierFor} from "./combat.js";
import {dist,move,toward} from "./world.js";
import {visible,giant} from "./impact.js";
import {castSpirit} from "./spiritAI217.js";
import {stats} from "./story.js";
import {rank220} from "./stars220.js";
import {depthEvent} from "./depth219.js";
const {min,max,round,hypot,abs,atan2}=Math;
const melee=source=>source==="sword"||source==="charge"||source==="aircut"||source==="plunge"||source==="execute";
const exposed=m=>m.hp>0&&!m.tutor&&m.type!==7&&!m.coreShield&&!m.nightSeal&&!(m.phaseInv>0||m.spawnInv>0)&&!(m.duel?.sun&&m.phase===3);
const LINKS=["冰轮 · 迟滞","花火 · 双响","风脊 · 裂甲","星雷 · 聚电","月返 · 回气","震岳 · 破势"];
const CHANTS=["霜轮","绯蝶回旋","贯虹","雷庭","满月","断峰"];
const ASSIST=["青龙 · 接电","白虎 · 追风","朱雀 · 逐空","玄武 · 护心"];

// Reuse a cell of the delayed-hit tape. The simulation checks presence and
// travel distance at impact; no timer or closure can outlive a room.
function echo(g,m,damage,id,delay){
  const r=g.echo2;
  if(!r?.delayed||!exposed(m)||m.isDummy)return;
  const q=r.delayed[r.dx++%r.delayed.length];
  q.x=m.x;q.y=m.y;q.power=max(1,round(damage));q.m=m;
  q.life=q.span=delay;q.element=id%4;
}
function pulse(g,m,damage,id,slow){
  let n=0;
  for(const o of g.mobs){
    if(o===m||!exposed(o)||o.isDummy||o.duel?.wild&&!o.duel.awake||
       dist(o,m)>138||!visible(g.s.zone,m,o))continue;
    echo(g,o,damage,id,.12+.025*n);
    if(slow&&!giant(o))o.slow=max(o.slow||0,1.15);
    if(++n===5)break;
  }
}
// Matching a pet's timing grants a free assist without shortening an
// already-paid cooldown. Different windows share the same relay lock.
export function relay220(g,m,id){
  const r=g.depth219,o=g.spirit,q=g.s.spirits;
  if(!r||o?.id!==id||o.cast||q?.active!==id||r.relay>g.time||g.ko||
     g.arena||g.nian||g.trial||g.evoTrial||g.parade||g.fusion218||!exposed(m))return false;
  const old=q.cd;
  q.cd=0;
  const ok=castSpirit(g,id===3);
  q.cd=old;
  if(!ok)return false;
  const a=o.cast;
  if(id!==3){
    const index=a.chain.indexOf(m);
    if(index>0)a.chain[index]=a.chain[0];
    a.x=m.x;a.y=m.y;a.chain[0]=m;a.dir=Math.sign(m.x-a.ox)||o.face;
  }
  const concord=rank220(g.s,3)===5;
  r.relay=g.time+(concord?4:6);
  if(concord)q.resonance=min(100,q.resonance+8);
  depthEvent(g,"tag",m,id===1?5:id,.65,ASSIST[id]);
  return true;
}
export function perfect220(g){
  const p=g.p,a=p.ars,stars=rank220(g.s,4);
  p.timeBonus220=.06*stars;
  a.evade220=g.time+.16+.046*stars;
  a.evadeAt220=g.time;
  if(!stars)return;
  p.skill=max(0,p.skill-.3*stars);
  a.skillCd=max(0,a.skillCd-.3*stars);
  if(stars===5){
    p.dashCharges=max(1,p.dashCharges||0);
    p.cool=0;a.window220=g.time+1.5;
  }
}
export function blood220(g,source,damage,st){
  const m=source?.owner||source;
  if(g.s.hp<=0||damage<=0||rank220(g.s,1)!==5||!m||!g.mobs.includes(m)||
    !exposed(m)||m.isDummy||dist(g.p,m)>185)return;
  const d=min(st.atk*1.16,damage*.74);
  echo(g,m,d,1,.105);
  depthEvent(g,"cross",m,1,.31,"血焰");
}
// Reuse the incoming projectile itself. Never reflect a hazard, ally,
// contact hit or independent delayed spell; those keep normal guard logic.
export function sendBack220(g,b,st){
  if(!b||!Number.isFinite(b.vx)||!Number.isFinite(b.vy)||!g.shots.includes(b)||
    b.target||b.kind==="swordwave"||!b.owner)return false;
  const caster=b.owner;
  if(!g.mobs.includes(caster)||!exposed(caster))return true;
  b.kind="return220";b.target=caster;b.life=1.65;
  b.speed=clamp(hypot(b.vx,b.vy)*3.2,690,1000);
  b.d=max(1,round(st.atk*1.65*st.power));
  b.vx*=-1;b.vy*=-1;
  depthEvent(g,"tag",caster,0,.48,"星返");
  return true;
}
function clamp(v,lo,hi){return max(lo,min(v,hi));}
export function returnTick220(g,b,dt){
  const m=b.target;
  if(!m||!g.mobs.includes(m)||!exposed(m)||b.life<=0){b.life=0;return;}
  const r=dist(m,b);
  if(r<=b.speed*dt+max(10,m.size*.21)){
    b.life=0;
    depthEvent(g,"cross",m,0,.34,"",1.1);
    g.damage(m,b.d,true,"parry",0,{weight:3,counter:true});
    return;
  }
  const v=b.speed/max(1,r);
  b.vx=(m.x-b.x)*v;b.vy=(m.y-b.y)*v;
  b.x+=b.vx*dt;b.y+=b.vy*dt;
}
// Start the next cut only after landing the previous weapon's blow. A late
// wand bolt cannot spend or grant a follow-up to the weapon in hand now.
export function linkHit220(g,m,form,serial,d){
  const a=g.p.ars;
  if(a.relayForm220!==form||a.relayEnd220<g.time||a.weapon!==form||a.relaySerial220>=serial)return;
  a.relayForm220=-1;
  if(form===0&&!giant(m))m.slow=max(m.slow||0,1.8);
  else if(form===1)echo(g,m,d*.35,1,.11);
  else if(form===2){m.sunder=3;m.sunderAmp=max(.18,m.sunderAmp||0);}
  else if(form===3)pulse(g,m,d*.36,3,false);
  else if(form===4)g.p.energy=min(100,g.p.energy+16);
  else if(form===5&&m.poise>1&&!m.resist&&!m.broken)m.poise=max(1,m.poise-18);
  depthEvent(g,"link220",m,form,.52,LINKS[form],1);
  relay220(g,m,0);
}
export function starHit220(g,m,d,source,meta,crit,blocked){
  if(!d||!exposed(m)||blocked||g.arena?.lesson)return d;
  const p=g.p,s=g.s,a=p.ars,t=g.time;
  if(source==="pet"||source==="duet"||source==="foxCombo")return round(d*(1+.07*rank220(s,3)));
  if(!melee(source))return d;
  const serial=meta?.swingSerial??g.swingSerial;
  const id=meta?.form??a.weapon;
  linkHit220(g,m,id,serial,d);
  if(source==="aircut")relay220(g,m,2);
  if(source==="charge")relay220(g,m,3);
  const blade=rank220(s,0),blood=rank220(s,1),element=rank220(s,2);
  if((blood||blade===5||element===5)&&a.vitalAt220!==t){
    a.vitalAt220=t;a.vital220=stats(s);
  }
  const st=a.vital220;
  let mult=1;
  if(source==="execute"&&!p.riposte219&&giant(m)&&m.parts){
    const pieces=Number(m.parts.horn===0)+Number(m.parts.mail===0)+Number(m.wing221===0);
    if(pieces){
      mult+=.12*pieces;
      depthEvent(g,"link220",m,5,.47,pieces===3?"贯星 · 三破":pieces===2?"贯星 · 双破":"贯星",1.4);
    }
  }
  if(crit)mult+=.05*blade;
  if(a.window220>t)mult+=.25;
  if(blade===5&&a.last220!==serial){
    a.last220=serial;
    a.notes220=(a.beatEnd220>t?a.notes220:0)+1;
    a.beatEnd220=t+1.25;
    if(a.notes220===4){
      a.notes220=0;
      depthEvent(g,"cross",m,0,.4,"追星",1.15);
      echo(g,m,st.atk*.86,0,.145);
    }
  }
  if(blood===5&&s.hp<st.max*.35)mult+=.25;
  if(blood&&s.hp>0&&s.hp<st.max&&!(a.drain220>t)&&!m.isDummy&&!g.arena){
    const n=min(st.max-s.hp,max(1,round(min(m.hp,d)*blood*.01)),max(1,floorHP(st.max)));
    a.drain220=t+.48;
    s.hp+=n;
    g.emit("fx","heal",p,n);
  }
  if(element&&m.elementEnd219>t&&m.element219!==id){
    mult+=.06*element;
    if(element===5&&!(a.pulse220>t)){
      a.pulse220=t+1.2;
      pulse(g,m,st.atk*.87,id,true);
      depthEvent(g,"link220",m,id,.45,"万象",1.18);
    }
  }
  return mult===1?d:round(d*mult);
}
const floorHP=hp=>Math.floor(hp*.02);

export function branch220(g,dir,tier){
  const p=g.p,a=p.ars;
  a.step220=0;a.branch220=0;
  const n=dir&&hypot(dir.x,dir.y);
  if(!tier||!(n>.22))return dir;
  const dx=dir.x/n,dy=dir.y/n;
  // In a crowd a mob a few steps behind the player must not redirect a
  // deliberate forward charge. Keep retreats possible against a lone foe.
  let target=null,best=365,score=Infinity;
  for(const m of g.mobs){
    const d=dist(m,p);
    if(d<3||!exposed(m)||d>=365||!visible(g.s.zone,p,m))continue;
    const rank=d-38*((m.x-p.x)*dx+(m.y-p.y)*dy)/d;
    if(rank<score){score=rank;best=d;target=m;}
  }
  const aim=target?toward(p,target):{x:dx,y:dy};
  const dot=aim.x*dx+aim.y*dy;
  // Turn the blade back towards the locked victim on retreat. A side
  // release keeps the nearest target in the centre of the sweep.
  const branch=dot<-.61?-1:dot>.61?1:2;
  a.branch220=branch;
  a.slideX220=dx;a.slideY220=dy;
  const distance=branch<0?54+12*tier:branch===2?52+7*tier:min(max(0,best-56),36+14*tier);
  if(a.weapon!==4||branch!==1){
    a.step220=.18;a.length220=distance;
  }
  if(branch!==1)p.inv=max(p.inv,.1);
  const r=g.depth219;
  if(r) {
    r.tip.x=p.x;r.tip.y=p.y;
    depthEvent(g,"step220",r.tip,a.weapon,.32,branch<0?"回斩":branch===2?"绕步":"进锋",distance);
    r.events[(r.ptr-1)&31].angle=atan2(dy,dx);
  }
  return branch===1?dir:aim;
}
export function advance220(g,dt,st){
  const p=g.p,a=p.ars;
  // Area hits in this tick all use the same gear and talent snapshot.
  if(st){a.vital220=st;a.vitalAt220=g.time;}
  if(!(a.step220>0))return;
  if(p.dash||p.art||p.follow||!p.chargeRelease||p.hitTimer>0){a.step220=0;return;}
  const prior=a.step220/.18;
  a.step220=max(0,a.step220-dt);
  const next=a.step220/.18;
  const distance=(prior*prior-next*next)*a.length220;
  move(g.s.zone,p,distance*a.slideX220,distance*a.slideY220);
}
// Star sword, twin blades, lance and wand have separate geometry and hit
// behaviour. Fire sword, katana and greatsword retain their original finish.
export function release220(g,dir,st){
  const p=g.p,w=p.ars.weapon,tier=chargeTierFor(p.charge);
  p.charging=false;p.charge=p.chargeTier=0;
  if(!tier){g.buf=.205;return false;}
  const n=dir&&hypot(dir.x,dir.y);
  let closest=null,limit=510;
  if(!(n>.1))for(const m of g.mobs)if((m.hp>0)&&dist(m,p)<limit&&visible(g.s.zone,p,m)){
    limit=dist(m,p);closest=m;
  }
  const aim=n>.1?{x:dir.x/n,y:dir.y/n}:closest&&limit>1?toward(p,closest):p.dir;
  p.aim=aim;if(abs(aim.x)>.1)p.face=Math.sign(aim.x);
  p.combo=4;p.attack=p.total=w===1?.23:.32;p.hit=false;p.timed=false;
  p.atkSpeed=1;g.buf=0;p.chargeRelease=p.attack+.02;p.chain=.6;
  p.style=g.activeWeaponStyle();p.tier=g.activeWeaponTier();
  g.swingSerial++;
  const value=round(st.atk*st.power*CHARGE_MULT[tier]*(p.buff?1.5:1));
  const reach=w===1?105+tier*18:w===2?205+tier*50:w===3?266+tier*66:150+tier*31;
  const r=g.depth219;r.tip.x=p.x;r.tip.y=p.y;
  depthEvent(g,"charge220",r.tip,w,.36,CHANTS[w],reach);
  r.events[(r.ptr-1)&31].angle=atan2(aim.y,aim.x);
  g.emit("fx","formBeat",p,w);
  for(let i=g.mobs.length-1;i>=0;i--){
    const m=g.mobs[i];
    if(!m||m.hp<=0||m.phaseInv>0||m.spawnInv>0||!visible(g.s.zone,p,m))continue;
    const dx=m.x-p.x,dy=m.y-p.y,d=hypot(dx,dy),offset=dx*aim.x+dy*aim.y;
    const side=abs(dx*aim.y-dy*aim.x);
    if(d>reach+m.size*.17)continue;
    if(w===0&&offset<-.08*d||w===2&&(offset<0||side>33+m.size*.2)||w===3&&offset<.6*d)continue;
    const factor=w===1?.8:w===2&&d>175?1.32:w===3?.88:1;
    g.damage(m,round(value*factor),tier>1||p.buff>0,"charge",tier===3?14:4,{
      form:w,swingSerial:g.swingSerial,chargeTier:tier,weight:1+tier,finisher:tier===3,
      knockMult:w===1?.33:.77,hitStun:.13*tier});
    if(!exposed(m))continue;
    if(w===0)g.applyFrost(m,st,tier);
    if(w===1)echo(g,m,value*.32,1,.12);
    if(w===3&&!giant(m)){m.stun=max(m.stun||0,tier*.24);m.slow=max(m.slow||0,tier*.67);}
  }
  p.buff=0;return true;
}
