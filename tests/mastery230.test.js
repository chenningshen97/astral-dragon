import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave,stats} from "../js/story.js";
import {Game} from "../js/engine.js";
import {rollGear,addGearToBag} from "../js/gear.js";
import {masteryState,masteryAction,masteryPanel,masteryCredit,masteryFactor,masteryGain,masteryAffinity,groundStrike230} from "../js/mastery230.js";
import {winterKit,winterDamage,mayHunt,selectSnowWeapon} from "../js/winterCombat230.js";
import {makeFrost,stepFrost,frostPrize} from "../js/frostBattle222.js";
import {stepStory} from "../js/winter222.js";
import {SnowWalk} from "../js/snow222.js";
import {FIXED_DT as dt} from "../js/perf.js";
const reload=s=>parseSave(JSON.stringify(s));
function temple(s){Object.assign(s.snow222,{step:8,room:5,night:true,opened:63});}
function finish(s,w){
 // Check settlement separately from the full keyboard route in frost222.
 Object.assign(w,{state:"won",phase:3,hp:0,elapsed:63.6,finish:1.7});
 return frostPrize(s,w,()=>.98);
}
test("六兵 · 旧档工坊计数保留，树按武器独立，损坏的分支和演练纪录回落",()=>{
 const a=fresh();delete a.mastery230;
 a.forge217.hits=[1,6,17,18,35,36];a.frost222.wins=8;a.frost222.eggs=3;
 const b=reload(a);assert.deepEqual(b.mastery230,masteryState());assert.deepEqual(a.forge217,b.forge217);
 assert.equal(b.frost222.wins,8);assert.equal(b.frost222.eggs,3);
 for(let i=0;i<6;i++)for(let j=0;j<3;j++){
  const n=b.forge217.hits[i];
  assert.equal(masteryAction(b,"pick-"+i+"-"+j+"-2"),i);
  assert.equal(b.mastery230.paths[i][j],n>=[6,18,36][j]?2:0);
 }
 assert.equal(masteryCredit(b,2),true);
 masteryAction(b,"pick-2-1-1");assert.equal(b.mastery230.paths[2][1],1);
 assert.equal(b.mastery230.paths[3][1],2);
 assert.deepEqual(reload(b).mastery230,b.mastery230);
 const bad=masteryState({paths:[[2,9,"1"],[true,-1,3]],trials:-1,best:[7,2e10,Infinity]});
 assert.deepEqual(bad.paths[0],[2,0,0]);assert.deepEqual(bad.paths[1],[0,0,0]);
 assert.deepEqual(bad.best,[7,0,0]);assert.equal(bad.trials,0);
 assert.equal(masteryPanel(b,5).match(/data-mst=/g).length,6);
 assert.match(masteryPanel(b,5,"road:extra:mst:"),/road:extra:mst:equip-5/);
});
test("六兵 · 36 个分支有实际作用，对应坐骑与神兽触发共鸣，离队、换式和试炼受限",()=>{
 const s=fresh();s.forge217.hits.fill(36);
 const roles=new Set();
 for(let i=0;i<6;i++){
  const factor=(ride,art=false,far=i===2||i===3)=>masteryFactor(s,i,i===5?.2:.9,far,true,art,ride,true);
  masteryAction(s,"pick-"+i+"-0-1");assert.ok(factor(-1)>1);
  masteryAction(s,"pick-"+i+"-0-2");assert.equal(masteryGain(s,i),1.25);assert.equal(factor(-1),1);
  masteryAction(s,"pick-"+i+"-1-1");assert.equal(factor(-1,true),1.15);assert.equal(factor(-1),1);
  masteryAction(s,"pick-"+i+"-1-2");assert.equal(factor(-1,true),1);assert.equal(factor(-1),1.09);
  const allies=new Set();
  for(let k=1;k<=2;k++){
   masteryAction(s,"pick-"+i+"-2-"+k);
   const id=[0,1,2,3].find(a=>masteryAffinity(s,i,a)===a);
   assert.notEqual(id,undefined);allies.add(id);roles.add(id);
   assert.ok(factor(id,id===2,id===0)>factor(-1,id===2,id===0));
   s.spirits.active=id;s.spirits.pack[id].owned=true;
   assert.equal(masteryAffinity(s,i,-1),id);
   s.spirits.pack[id].owned=false;s.spirits.active=-1;
   assert.equal(masteryAffinity(s,i,-1),-1);
  }
  assert.equal(allies.size,2);
 }
 assert.equal(roles.size,4);
 const g=new Game(s);g.load(1);const m=g.mobs[0];m.hp=m.max=1e6;
 const damage=source=>groundStrike230(g,m,100,source,{form:2},false,stats);
 for(const key of ["aircut","charge","sword","plunge"])assert.equal(damage(key),109);
 assert.equal(damage("burn"),100);assert.equal(damage("pet"),100);
 g.spar("dummy");const initial=s.forge217.hits[0];
 g.damage(g.mobs[0],50,false,"sword",0,{form:0,swingSerial:10});
 assert.equal(s.forge217.hits[0],initial);
 g.arena.lesson={};assert.equal(damage("sword"),100);
});
test("雪境 · 角色生命与实时装备快照，主线不会被扣血，换武器与地面同步",()=>{
 const s=fresh(),g=new Game(s),p={ars:{weapon:0}},world={s,env:{g}};
 const base=winterKit(s,p,180);s.level=55;s.hp=301;
 const blade=rollGear(s,{slot:"weapon",rarity:6,rng:()=>.3});
 blade.enhance=15;addGearToBag(s,blade);s.gear.equipped.weapon=blade.id;
 assert.ok(selectSnowWeapon(world,p,4));assert.equal(s.arsenal.weapon,4);assert.equal(g.p.ars.weapon,4);
 assert.equal(selectSnowWeapon(world,p,7),false);
 const kit=winterKit(s,p,180),w=makeFrost(1,1,undefined,s,true);
 assert.equal(p.rating.rank,6);assert.equal(p.tempering,3);
 assert.equal(w.p.ars.weapon,4);assert.equal(w.life,301);assert.equal(kit.hp,w.life);
 assert.equal(w.kit.max,stats(s).max);assert.equal(w.kit.attack,stats(s).atk);
 assert.ok(kit.attack>base.attack);
 const hit=k=>winterDamage(s,k,4,1,50,{hp:55,max:88},126,false,false,k.hp);
 assert.ok(hit(kit)>hit(base));
 w.life=2;assert.equal(s.hp,301);
});
test("霜龙 · 提前进入、预约练习、跨档结算均不能触发首胜或主线；旧记录保留",()=>{
 const s=fresh();s.frost222.wins=4;const before=structuredClone(s.frost222);
 const early=makeFrost(0,0,undefined,s);assert.ok(early.practice);temple(s);
 assert.match(finish(s,early),/练习/);
 assert.equal(frostPrize(s,early),"");
 const training=makeFrost(1,1,undefined,s,true);assert.match(finish(s,training),/练习/);
 assert.deepEqual(s.frost222,before);assert.equal(s.snow222.step,8);
 assert.equal(s.mastery230.trials,2);assert.deepEqual(s.mastery230.best,[6360,6360,0]);
 const restored=reload(s);assert.equal(restored.frost222.wins,4);assert.equal(restored.mastery230.trials,2);
 let opened=0;
 SnowWalk.prototype.interact.call({a:s.snow222,s,mode:"walk",world:{frostGate(){opened++;}}},{id:"door"});
 assert.equal(opened,1);assert.equal(s.snow222.step,8);
 const real=makeFrost(0,2,undefined,s);
 assert.ok(mayHunt(s)&&!real.practice);assert.equal(finish(restored,real),"");
 assert.equal(restored.frost222.wins,4);
 assert.match(finish(s,real),/云羽/);assert.equal(s.frost222.wins,5);
 assert.ok(stepStory(s,"door"));assert.equal(s.snow222.step,9);assert.equal(s.frost222.eggs,0);
});
test("霜龙 · 四灵合技共享冷却；精准闪避仅在攻击范围内反击，练习不涨精通",()=>{
 for(let id=0;id<4;id++){
  const s=fresh();s.hp=60;const w=makeFrost(id,0,undefined,s,true);
  w.link=100;stepFrost(w,{KeyK:true},dt);
  assert.equal(w.link,0);assert.ok(w.k&&w.unison&&w.pact);
  if(!id)assert.ok(w.current>4);
  if(id===1)assert.ok(w.distance<120);
  if(id===2)assert.ok(w.life>60+14);
  if(id===3)assert.ok(w.guard>2);
  for(let j=0;j<260;j++)stepFrost(w,{KeyJ:true},dt);
  assert.equal(s.forge217.hits[0],0);
 }
 const s=fresh();temple(s);const w=makeFrost(0,0,undefined,s);
 w.p.x=w.aim.x;w.p.y=w.aim.y;
 w.hazard={kind:"ice",lead:.8,age:.7,count:1,x:w.p.x,y:w.p.y,span:92,dir:1};
 stepFrost(w,{Space:true},dt);assert.ok(w.counter>1);
 for(let j=0;j<46;j++)stepFrost(w,{KeyJ:true},dt);
 assert.equal(w.counters,1);assert.equal(w.counter,0);
 assert.equal(s.forge217.hits[0],1);
});

test("六兵 · 野外青龙与长枪触发额外灵契，同帧群攻只产生一段合技和一笔共鸣",()=>{
 const s=fresh();s.arsenal.weapon=2;
 s.spirits.pack[0].owned=true;s.spirits.active=0;
 s.forge217.hits[2]=48;masteryAction(s,"pick-2-2-1");
 const g=new Game(s);g.load(1);g.mobs.length=0;
 for(let i=0;i<2;i++){
  const m=g.spawn(4,g.p.x+150,g.p.y+5*i,{noMutate:true});
  m.hp=m.max=1e5;
  g.damage(m,8,false,"sword",0,{swingSerial:43,form:2});
 }
 assert.equal(g.depth219.events.filter(e=>e.kind==="pact230").length,1);
 assert.equal(s.spirits.resonance,10);
 assert.equal(s.forge217.hits[2],49);
});
