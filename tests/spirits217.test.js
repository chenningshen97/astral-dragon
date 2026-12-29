import test from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {FIXED_DT} from "../js/perf.js";
import {fresh,stats,parseSave,needsMigration,preserveOriginal,backupKey} from "../js/story.js";
import {spiritState,spiritAction,advanceTravel,tierOf,stageArt,countSpirits,cubClass,cubSkin,spiritKill,soothe} from "../js/spirits217.js";
import {spiritStep,castSpirit,guardSpirit,onRoad,visitSpirit} from "../js/spiritAI217.js";
import {drawLots217} from "../js/wander217.js";
import {weatherAt} from "../js/weather.js";

function trial(id,xp=180,n=3){
 const s=fresh(),g=new Game(s);
 s.stage=4;g.load(1);
 g.mobs=g.mobs.slice(0,n);
 for(const [i,m] of g.mobs.entries()){
  m.x=g.p.x+89+i*50;m.y=g.p.y;m.hp=m.max=8000;m.stun=3;
 }
 assert.ok(spiritAction(s,id,"pact"));
 s.spirits.pack[id].xp=xp;s.spirits.auto=false;
 step(g,1);
 return g;
}
function step(g,n){
 const st=stats(g.s);
 for(let i=0;i<n;i++)spiritStep(g,FIXED_DT,weatherAt(g.s),st);
}

test("旧档自动备份，灵契归属、形态、冷却和存档槽互不影响",()=>{
 const s=fresh();s.nian.wins=3;s.nian.bond=54;s.coins=237;
 delete s.spirits;delete s.forge217;
 const raw=JSON.stringify(s);
 const kv=new Map([[backupKey(2),"old"]]);
 preserveOriginal({getItem:k=>kv.get(k)??null,setItem:(k,v)=>kv.set(k,v)},2,raw);
 assert.equal(kv.get(backupKey(2)),"old");assert.equal(kv.get(backupKey(2)+".pre217"),raw);
 assert.ok(needsMigration(raw));
 const v=parseSave(raw);
 assert.equal(v.nian.bond,54);assert.equal(v.coins,237);assert.deepEqual(v.spirits,spiritState());
 assert.equal(needsMigration(JSON.stringify(v)),false);
 spiritAction(v,0,"pact");v.spirits.pack[0].xp=225;v.spirits.cd=4;
 spiritAction(v,0,"skin");spiritAction(v,1,"path");
 assert.deepEqual(parseSave(JSON.stringify(v)).spirits,v.spirits);
 assert.equal(fresh().spirits.active,-1);
 const bad=spiritState({pack:[{owned:false,xp:300},null,{food:Infinity}],active:0,cd:-1,path:3});
 assert.deepEqual(bad,spiritState());
});

test("初次免费；奇遇首次进度、同行、投喂、两次进化与保留幼态",()=>{
 const s=fresh(),q=s.spirits;
 assert.ok(spiritAction(s,0,"pact"));assert.equal(spiritAction(s,1,"pact"),"");
 s.flowers=2;assert.equal(spiritAction(s,0,"feed"),"");assert.equal(s.flowers,2);
 s.stage=4;assert.ok(spiritAction(s,0,"feed"));assert.equal(s.flowers,1);
 assert.equal(spiritAction(s,0,"feed"),"");assert.ok(spiritAction(s,0,"pet"));
 assert.equal(spiritAction(s,0,"pet"),"");
 drawLots217(s);s.wander217.album=7;
 assert.deepEqual(countSpirits(s),{owned:1,score:95,need:95});
 assert.ok(spiritAction(s,1,"pact"));assert.equal(q.active,1);assert.equal(spiritAction(s,2,"pact"),"");
 const v=q.pack[1];
 advanceTravel(s,40,1800);assert.equal(v.xp,0);assert.equal(q.pack[0].pet,0);
 for(let i=0;i<55*27;i++)advanceTravel(s,FIXED_DT,10);
 assert.equal(tierOf(v),1);assert.equal(stageArt(v),1);
 for(let i=0;i<16;i++)spiritKill({s,emit(){},note(){}});
 assert.equal(tierOf(v),2);
 spiritAction(s,1,"skin");spiritAction(s,1,"skin");
 assert.equal(stageArt(v),0);assert.equal(tierOf(v),2);
 assert.ok(spiritAction(s,2,"pact"));assert.equal(q.active,2);
 assert.equal(countSpirits(parseSave(JSON.stringify(s))).score,278);
});
test("青龙分段传导、减速，未命中不扣冷却，离开地图不追击",()=>{
 for(const [rank,xp] of [0,55,180].entries()){
  const g=trial(0,xp);
  assert.ok(castSpirit(g,true));
  assert.equal(g.spirit.cast.chain.length,rank+1);
  step(g,39);assert.ok(g.mobs.every(m=>m.hp===8000));
  step(g,69);
  assert.equal(g.mobs.filter(m=>m.hp<8000).length,rank+1);
  assert.equal(g.mobs.filter(m=>m.slow>0).length,rank===2?3:0);
  assert.ok(!castSpirit(g,true));
  g.load(0);step(g,1200);assert.equal(g.spirit.cast,null);
  assert.equal(castSpirit(g,true),false);assert.equal(g.s.spirits.cd,0);
 }
});
test("白虎扑击移动并削韧，落空时不能隔空造成伤害",()=>{
 for(const [tier,xp] of [0,55,180].entries()){
  const g=trial(1,xp,1),m=g.mobs[0];
  m.poise=m.poiseMax=80;m.resist=m.broken=0;
  assert.ok(castSpirit(g,true));step(g,34);assert.ok(g.spirit.air>0);
  step(g,22);assert.equal(m.poise,80-[12,20,30][tier]);
 }
 const g=trial(1,180,1);
 castSpirit(g);step(g,40);g.mobs[0].x+=160;step(g,34);
 assert.equal(g.mobs[0].hp,8000);
});
test("朱雀火圈扩大、觉醒二次余焰，圈外目标无伤",()=>{
 for(const xp of [0,55,180]){
  const g=trial(2,xp,3),[a,b,c]=g.mobs;
  b.x=a.x+109;c.x=a.x+170;
  castSpirit(g);step(g,60);
  assert.equal(b.hp<8000,xp>=55);
  const before=a.hp;step(g,50);
  assert.equal(a.hp<before,xp>=180);assert.equal(c.hp,8000);
 }
});
test("玄武护盾吸收与自然失效，满血时手动防御，治疗不溢出",()=>{
 const g=trial(3,180,0),max=stats(g.s).max;
 assert.ok(castSpirit(g,true));step(g,51);
 const guard=Math.ceil(max*.16);
 assert.equal(g.spirit.shield,guard);assert.equal(g.s.hp,max);
 assert.equal(guardSpirit(g,4),0);assert.equal(guardSpirit(g,guard),4);
 step(g,1900);g.s.hp=max-1;
 assert.ok(castSpirit(g,true));step(g,60);assert.equal(g.s.hp,max);
 step(g,602);assert.equal(guardSpirit(g,5),5);
});
test("实战自动灵技，试剑隔离，整场换宠不能重置共享冷却",()=>{
 const g=trial(0,180,1),s=g.s;
 s.spirits.auto=true;
 for(let i=0;i<110;i++)g.tick(FIXED_DT,{});
 assert.ok(g.mobs[0].slow>0);
 assert.ok(spiritAction(s,1,"pact"));step(g,10);
 assert.ok(!castSpirit(g,true));
 g.spar("dummy");g.tick(FIXED_DT,{});
 assert.equal(g.spirit,null);assert.equal(castSpirit(g,true),false);
});
test("小年兽三系独立达成，守护有间隔、旅行防传送刷矿、幼态不丢能力",()=>{
 const s=fresh(),g={s,p:{},emit(){},note(){}};
 s.nian.wins=1;s.nian.follow=true;
 for(let i=0;i<3;i++)assert.equal(spiritAction(s,i,"path"),"");
 for(let i=0;i<6;i++)spiritKill(g);
 assert.ok(spiritAction(s,0,"path"));assert.equal(cubClass(s),0);
 s.nian.bond=30;assert.ok(spiritAction(s,1,"path"));s.hp=22;
 soothe(g,100);soothe(g,100);assert.equal(s.hp,30);
 advanceTravel(s,30,1800);assert.equal(s.spirits.walk,0);
 for(let i=0;i<180;i++)advanceTravel(s,FIXED_DT,10);
 assert.ok(spiritAction(s,2,"path"));const ore=s.ore;
 spiritAction(s,0,"baby");assert.equal(cubSkin(s),-2);assert.equal(cubClass(s),2);
 for(let i=0;i<180;i++)advanceTravel(s,FIXED_DT,10);
 assert.equal(s.ore,ore+1);
 spiritAction(s,0,"default");assert.equal(cubClass(s),-1);
});
test("探索行为随雨夜、蝴蝶、奇遇和转向变化，跟到家中能趴下休息",()=>{
 const s=fresh(),w={s,p:{x:500,y:445,face:1},sky:{night:false,weather:"rain"}};
 spiritAction(s,1,"pact");onRoad(w,FIXED_DT,0);
 assert.equal(w.spirit.kind,"shelter");
 w.sky.weather="clear";w.spirit.idle=4;onRoad(w,FIXED_DT,0);assert.equal(w.spirit.kind,"chase");
 w.sky.night=true;w.spirit.idle=8;onRoad(w,FIXED_DT,0);assert.equal(w.spirit.kind,"nap");
 w.interest217={x:400,y:403};
 for(let i=0;i<250;i++)onRoad(w,FIXED_DT,0);
 assert.equal(w.spirit.kind,"find");assert.ok(w.spirit.x<450);
 w.lounge={pose:"sleep"};visitSpirit(w,FIXED_DT,1,true);
 assert.equal(w.spirit.kind,"nap");
});
