import {enterSun,exitSun,sunHurt,sunZone,sunState} from "./sunBoss220.js";
export const startSun=g=>enterSun(g,clearField,spawnLord);
export const retreatSun=g=>exitSun(g,clearField,g.ko?"loss":"quit");
import {enterTide,exitTide,tideHurt,pierceSeal,tideZone,tideState} from "./tideBoss219.js";
export const startTide=g=>enterTide(g,clearField,spawnLord);
export const retreatTide=g=>exitTide(g,clearField,g.ko?"loss":"quit");
import {enterHunt,exitHunt,huntPhase,huntZone,huntState} from "./eclipse218.js";
export const startHunt=g=>enterHunt(g,clearField,spawnLord);
export const retreatHunt=g=>exitHunt(g,clearField,g.ko?"loss":"quit");
import {enterGlass,exitGlass,mirrorZone,glassPhase} from "./mirror217.js";
export const startGlass=g=>enterGlass(g,clearField,spawnLord);
// Cloud city combats retain only earned progress. Monsters, arena geometry,
// the echo tape and queued projectiles never enter a save or another map.
import {stats} from "./story.js";
import {walk} from "./world.js";
import {initArms} from "./forms.js";
import {cancelFollow} from "./impact.js";
import {cancelPose} from "./bond.js";
import {makeRecording,flare,tickRecording} from "./duel2Echo.js";
import {spawnKin,spawnLord,WORLD21,cancelCasts,tickCasts,LORDS,ENEMIES} from "./duel2Lords.js";
export {castEcho,duelBlocked,duelHit,partyCombo,TREES} from "./duel2Echo.js";
export {drawDuel,drawLord} from "./duel2Art.js";
export {duelPanel,handleDuel} from "./duel2Panel.js";
export {duelAI,LORDS,MODES,ENEMIES,WORLD21} from "./duel2Lords.js";

const {min,max,round,floor}=Math;
const nat=(v,limit=99999999,fallback=0)=>Number.isSafeInteger(v)&&v>=0&&v<=limit?v:fallback;
const values=(v,n,cap)=>Array.from({length:n},(_,i)=>nat(v?.[i],cap));
export function battleState(raw={}){
  const a=raw||{};
  const wins=values(a.wins,8,9999999);
  return {sun:sunState(a.sun),tide:tideState(a.tide),eclipse:huntState(a.eclipse),bosses:nat(a.bosses,255),wins,best:values(a.best,8,1e9),marks:values(a.marks,8,15),
    rank:nat(a.rank,3),kills:nat(a.kills),bestiary:values(a.bestiary,40,9999999),
    floor:nat(a.floor,100),vault:nat(a.vault),ink:nat(a.ink,9999999,5),
    path:values(a.path,6,1),ranks:values(a.ranks,12,3),patterns:values(a.patterns,6,999),
    worldWins:values(a.worldWins,4,9999999),worldBest:values(a.worldBest,4,1e9),worldMarks:values(a.worldMarks,4,15),
    relic:nat(a.relic,6),forge:nat(a.forge,63)};
}
function tape(){
  const r=makeRecording();
  r.casts=Array.from({length:32},()=>({life:0}));
  return r;
}
const nests=[[283,375],[1294,555],[943,235]];
function scouts(g){
  const z=g.s.zone-8;
  if(z<0||z>4||!g.s.sky?.battle||g.nian||g.arena)return;
  const s=g.s.sky.battle;
  const start=z*8+((s.kills%8+z)%8);
  for(let j=0;j<nests.length;j++){
    const [x,y]=nests[j];
    spawnKin(g,z*8+(start+3*j)%8,x,y,true);
  }
}
export function resetDuel(g){
  g.duel=null;
  g.echo2=tape();
  scouts(g);
}
function clearField(g){
  g.sunAlly=null;g.tideAlly=null;g.spirit=null;g.strides217=null;g.fusion218=g.care218=null;g.guard218=g.shield218=0;
  g.mobs.length=g.shots.length=g.hazards.length=g.domains.length=g.queue.length=0;
  g.objects=[];g.darkNight=false;g.stop();g.clearBossReport();
  const p=g.p;
  cancelPose(p);cancelFollow(p);
  p.vx=p.vy=p.cast=p.dash=p.attack=p.chain=p.charge=p.chargeTier=p.airRaid=p.chargeRelease=0;
  p.pulse=p.dragonForm=p.airLift=p.flyHeight=p.streak=p.buff=p.shield=g.buf=0;
  p.queuedArt=p.focus=p.counterTarget=p.launchTarget=p.art=null;
  p.flying=p.charging=p.enhanced=p.hit=p.returnPending=false;
  p.ars=initArms(g.s);p.buddy.burst=null;
  g.flow241?.reset();g.kLock241=g.kSpan241=p.skill=0;
  g.echo2=tape();
}
function roll(rng,n){return min(n-1,floor(rng()*n));}
const trails=["浮舟","折镜","鹤影","龙门"];
export const BOONS=["锐锋 · 伤害 +18%","药泉 · 换层回春","渡风 · 入场护盾","雷鸣 · 龙息盈满"];
const BOARDS=[
  [[-246,-62],[0,-168],[245,-44],[-126,50],[111,62]],
  [[240,0],[104,-137],[-96,-137],[-240,0],[0,13]],
  [[-259,43],[0,-52],[241,43],[156,-151],[-160,-151]],
  [[-160,48],[124,70],[10,-179],[229,-92],[-206,-84]]
];
export function drawVault(rng=Math.random){
  const bag=[0,1,2,3],pools=[0,1,2,3,4,5,6,7];
  return Array.from({length:4},(_,i)=>({
    board:bag.splice(roll(rng,bag.length),1)[0],
    kin:pools.splice(roll(rng,pools.length),1)[0],count:3+(i===2?1:0),
  }));
}
function openRoom(g){
  clearField(g);
  const r=g.duel,p=g.p,s=g.s;
  const slot=r.rooms[r.stage],boss=r.kind==="world"||r.kind==="boss"||r.kind==="tower"&&r.depth%10===0||r.kind==="vault"&&r.stage===3;
  p.x=764;p.y=703;p.inv=1.35;
  if(!walk(s.zone,p.x,p.y)){p.x=768;p.y=530;}
  g.pet.x=p.x-46;g.pet.y=p.y+8;
  const maxHp=stats(s).max;
  if(r.boon===1&&r.stage)s.hp=min(maxHp,s.hp+round(maxHp*.25));
  if(r.boon===2)p.absorbShield=round(maxHp*.3);
  if(r.boon===3)p.energy=100;
  const label=r.kind==="tower"?"星塔 "+r.depth+" 层 · ":r.kind==="vault"?"秘境 "+(r.stage+1)+"/4 · ":"";
  r.lord=null;
  if(boss){
    const m=spawnLord(g,r.kind==="world"?8+slot.kin:slot.kin);
    r.name=label+m.displayName;
    g.note(r.name+"　·　"+(r.kind==="world"?WORLD21:LORDS)[slot.kin][2]);
  }else{
    r.name=label+trails[slot.board]+" · "+ENEMIES[slot.kin*5].name;
    for(let j=0;j<slot.count;j++){
      const offset=BOARDS[slot.board][j];
      const m=spawnKin(g,slot.kin*5+(slot.board+j)%5,768+offset[0],500+offset[1]);
      m.cool=1+j*.17;
    }
    g.note(r.name+"　·　"+(r.boon>=0?BOONS[r.boon]:"清剿来敌"));
  }
  r.age=0;g.emit("fx","bellCall",p);
}
export function startDuel(g,kind,index=0,rng=Math.random){
  const b=g.s.sky?.battle,z=g.s.zone;
  if(!b||g.duel||g.crossing||g.run199||g.trial||g.evoTrial||g.arena||g.nian||g.parade||g.ko||g.s.hp<=0)return false;
  if(!["boss","vault","hunt","tower","world"].includes(kind)||!Number.isInteger(index)||index<0||index>(kind==="world"?3:7)||g.room2||g.traverse2)return false;
  if(kind==="tower"&&b.floor===100){g.note("百层星塔已登顶");return false;}
  if(z<7||z>12){g.note("请从云上铃都或新大陆进入挑战");return false;}
  const depth=kind==="tower"?b.floor+1:kind==="vault"?min(b.vault*3,64):0;
  const kin=kind==="tower"?(depth===100?7:depth%10===0?(depth/10-1)%8:depth%8):index;
  const rooms=kind==="vault"?drawVault(rng):[{board:depth%4,kin,count:kind==="hunt"?5:min(5,2+floor(depth/25))}];
  const p=g.p;
  g.duel={kind,index:kind==="boss"||kind==="world"?index:-1,depth,diff:b.rank,rooms,stage:0,age:0,elapsed:0,
    x:p.x,y:p.y,zone:z,boon:kind==="vault"?roll(rng,BOONS.length):-1,
    kills:0,slain:new Uint16Array(40)};
  openRoom(g);
  return true;
}
function leave(g){
  const r=g.duel;
  clearField(g);
  g.p.x=r.x;g.p.y=r.y;g.p.inv=2;g.p.absorbShield=0;
  g.pet.x=r.x-36;g.pet.y=r.y;
  g.duel=null;
  scouts(g);g.refresh();g.save();
}
export function abandonDuel(g){
  if(!g.duel||g.ko)return false;
  if(sunZone(g))return retreatSun(g);
  if(tideZone(g))return retreatTide(g);
  if(huntZone(g))return retreatHunt(g);
  if(mirrorZone(g)){exitGlass(g,clearField,false);g.note("已退出水镜");return true;}
  leave(g);g.note("已撤退，未领取本轮奖励");return true;
}
function fightScore(g,r){
  const b=g.s.sky.battle;
  b.kills=min(99999999,b.kills+r.kills);
  for(let i=0;i<40;i++)b.bestiary[i]=min(9999999,b.bestiary[i]+r.slain[i]);
  const seconds=round(r.elapsed*100)/100;
  const kind=r.kind,j=r.index;
  const first=kind==="world"?!b.worldWins[j]:kind==="boss"&&!(b.bosses&(1<<j));
  if(kind==="world"){
    b.worldWins[j]=min(9999999,b.worldWins[j]+1);
    b.worldMarks[j]|=1<<r.diff;
    b.worldBest[j]=min(b.worldBest[j]||1e9,round(seconds*100));
  }
  if(kind==="boss"){
    b.bosses|=1<<j;b.wins[j]=min(9999999,b.wins[j]+1);
    b.marks[j]|=1<<r.diff;
    b.best[j]=min(b.best[j]||1e9,round(seconds*100));
  }
  if(kind==="vault")b.vault++;
  if(kind==="tower")b.floor=r.depth;
  const value=(kind==="world"?3:kind==="hunt"?.55:kind==="tower"&&r.depth%10!==0?1:kind==="vault"?4:2)*(1+r.diff*.32)*(first?1.5:1);
  const xp=round(95*value),gold=round(143*value),ink=max(1,round(value));
  b.ink=min(9999999,b.ink+ink);
  g.s.ore+=round(5*value);
  if(kind!=="hunt"&&(r.lord||r.depth%5===0)){
    const pat=kind==="world"?4+j%2:r.rooms[r.stage].kin%4;
    b.patterns[pat]=min(999,b.patterns[pat]+1);
  }
  return {kind,index:j,name:r.name,xp,gold,ink,first,seconds,depth:r.depth,difficulty:r.diff,kills:r.kills};
}
export function tickDuel(g,dt){
  if(!g.echo2||g.ko)return false;
  tickRecording(g,dt);
  tickCasts(g,dt);
  if(g.ko)return true;
  const r=g.duel;
  if(!r)return false;
  r.elapsed+=dt;r.age+=dt;
  if(r.age<.45)return false;
  for(const m of g.mobs)if(m.hp>0&&(!r.lord||m===r.lord))return false;
  if(sunZone(g))return exitSun(g,clearField,"win");
  if(tideZone(g))return exitTide(g,clearField,"win");
  if(huntZone(g))return exitHunt(g,clearField,"win");
  if(mirrorZone(g))return exitGlass(g,clearField,true);
  if(r.stage+1<r.rooms.length){
    r.stage++;openRoom(g);return true;
  }
  const data=fightScore(g,r);
  leave(g);g.p.victory=1.7;
  g.reward(data.xp,data.gold);
  if(r.lord||r.kind==="tower"&&r.depth%5===0)g.grantGear({minRarity:r.diff>=2?4:3,forceSet:true});
  g.emit("fx","evolve",g.p);
  g.note("星墨 +"+data.ink+" · 经验 +"+data.xp+" · 金币 +"+data.gold);
  g.emit("duel2","win",data);
  return true;
}
export function duelHurt(g,m,source){
  const d=m.duel;
  d.awake=true;
  if(m.hp<=0){
    if(d.dead)return;
    d.dead=true;cancelCasts(g,m);
    g.emit("fx","pop",m);g.emit("fx","orb",m,g.p);
    if(d.seal219)return pierceSeal(g);
    if(d.shade)return;
    if(g.duel){
      g.duel.kills++;
      if(!d.boss)g.duel.slain[d.kin]++;
    }else if(d.wild){
      const b=g.s.sky.battle;
      b.kills=min(99999999,b.kills+1);
      b.bestiary[d.kin]=min(9999999,b.bestiary[d.kin]+1);
      if(m.isElite){g.s.ore++;b.ink=min(9999999,b.ink+1);}
      g.reward(m.xpReward,m.coinReward);
    }
    return;
  }
  if(!d.boss)return;
  if(d.sun)return sunHurt(g,m,source,cancelCasts);
  if(d.tide)return tideHurt(g,m,source,cancelCasts);
  // Chain finishers may flinch ordinary targets. The dragon only yields
  // the current telegraph on a parry, a broken part or a real poise break.
  if(d.eclipse&&!m.broken&&d.expose<=0&&source!=="parry")m.stun=0;
  if(m.broken||source==="parry"||(d.world||d.eclipse)&&m.stun>0){
    cancelCasts(g,m);
    d.timer=d.eclipse?.57:1.32;
  }
  if(m.phase<3&&m.hp<=m.max*(m.phase===1?.65:.3)){
    cancelCasts(g,m);m.phase++;d.step=0;
    if(d.world){d.armour=m.phase===3?1:2;d.last=null;d.repeat=0;}
    m.phaseInv=.63;
    m.finalPhase=m.phase===3;
    if(d.mirror)glassPhase(g,m);
    if(d.eclipse)huntPhase(g,m);
    flare(g,m,m.phase===2?"第二幕":"终幕",4,205);
    g.emit("fx",m.phase===2?"bossPhase2":"bossPhase3",m);
  }
}
