import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave,needsMigration,preserveOriginal,backupKey} from "../js/story.js";
import {islandState,discover,advance,seen,windRing,scoreNote,treasure,search,progress,toggleMark,puzzle,relicStep,buySky,dailySky,finishEvent,captureSky,weatherAnimal} from "../js/isles220.js";
import {command220,combat220,cloudFoe,airFrame} from "../js/skyFight220.js";
import {mount219,stepRide219} from "../js/ride219.js";
import {ports,trailState} from "../js/roads211.js";
import {FIXED_DT} from "../js/perf.js";
test("三份 2.1.9 存档完整迁移，保留旧备份与原存档、海底坐骑及装备",()=>{
 for(const i of [1,2,3]){
  const s=fresh();s.coins=387+i;s.level=41;s.sea.ride=3;s.sea.pearls=75;
  s.trail.visited=0x3ffffff;delete s.isles;delete s.stars220;delete s.sky.battle.sun;
  const raw=JSON.stringify(s),k=backupKey(i),map=new Map([[k,"first"]]);
  const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  assert.equal(needsMigration(raw),true);preserveOriginal(storage,i,raw);preserveOriginal(storage,i,raw);
  assert.equal(map.get(k),"first");assert.equal(map.get(k+".pre220"),raw);assert.equal(map.size,2);
  const now=parseSave(raw);
  assert.equal(now.sea.ride,3);assert.equal(now.sea.pearls,75);
  assert.equal(now.coins,387+i);assert.deepEqual(now.gear,s.gear);
  assert.equal(now.trail.visited,0x3ffffff);assert.equal(ports.heaven.index,26);
  assert.deepEqual(now.isles,islandState());assert.equal(needsMigration(JSON.stringify(now)),false);
 }
});
test("云海之门可保存并返回；非法进度和访问位自动校正",()=>{
 const s=fresh();
 assert.equal(discover(s,4),false);assert.equal(discover(s,0),true);
 assert.equal(seen(s.isles,1),false);assert.equal(s.isles.tokens,3);
 discover(s,0);assert.equal(s.isles.tokens,3);
 const a=islandState({open:2,room:6,visited:127,chapter:32,wing:99,tokens:-11});
 assert.equal(a.visited,7);assert.equal(a.room,2);assert.equal(a.wing,0);assert.equal(a.tokens,0);
 s.trail=trailState({position:ports.heaven,visited:1<<26});
 const z=parseSave(JSON.stringify(s));
 assert.equal(z.trail.position.x,ports.heaven.x);assert.equal(z.trail.visited,1<<26);assert.equal(z.isles.inside,true);
});
test("天空主线 · 领航、三环、雷鸦、鲸歌、石碑按顺序解锁，不可重复领取",()=>{
 const s=fresh(),a=s.isles;
 for(const n of [0,1]){assert.ok(discover(s,n));assert.ok(advance(s,n));assert.ok(!advance(s,n));}
 discover(s,2);assert.ok(!advance(s,2));assert.ok(!windRing(s,1));
 for(let n=0;n<3;n++)assert.ok(windRing(s,n));
 assert.equal(a.open,3);discover(s,3);
 assert.ok(!advance(s,3));a.birds=3;assert.ok(advance(s,3));
 discover(s,4);assert.ok(!scoreNote(s,0));a.heard=true;
 assert.ok(!scoreNote(s,2));for(const i of [0,2,1,0])assert.ok(scoreNote(s,i));
 assert.equal(a.open,5);discover(s,5);
 const seq=puzzle(a),run={seq,at:0,time:3};
 relicStep(s,run,(seq[0]+1)%3);assert.equal(run.at,0);
 for(const i of seq)relicStep(s,run,i);
 assert.equal(a.open,6);assert.ok(discover(s,6));assert.equal(a.ruins,1);assert.equal(a.record,30);
 assert.equal(relicStep(s,run,1),"");assert.equal(a.ruins,1);
 assert.equal(parseSave(JSON.stringify(s)).isles.room,6);
});
test("七岛航印与云匣：独立探索度、流光切换、防重领",()=>{
 const s=fresh(),a=s.isles;a.open=6;
 for(let i=0;i<7;i++){
  assert.ok(!toggleMark(a,i));discover(s,i);
  assert.ok(search(s,"loot"));assert.equal(search(s,"loot"),"");assert.ok(search(s,"seals"));
  if(i===6){assert.equal(progress(a,i),75);a.delivered=true;}
  assert.equal(progress(a,i),100);assert.ok(toggleMark(a,i));assert.equal(a.wing,i+1);
 }
 assert.equal(a.seals,127);assert.equal(a.loot,127);
});
test("星鲸藏宝图须在正确落点逐段取得，商店无透支或重复购买",()=>{
 const s=fresh(),a=s.isles;a.open=6;
 assert.equal(treasure(s),"");
 for(const i of [1,2,4,5]){discover(s,i);assert.ok(treasure(s));assert.equal(treasure(s),"");}
 assert.equal(a.chapter,4);
 discover(s,1);a.tokens=16;buySky(s,0,1);assert.equal(a.tokens,0);
 buySky(s,1,1);assert.equal(a.stock,1);a.tokens=16;buySky(s,0,1);assert.equal(a.tokens,16);
 buySky(s,0,2);assert.equal(a.tokens,0);
});
test("天气限定动物和每日事件不随刷新重抽",()=>{
 const s=fresh(),a=s.isles;
 dailySky(a,1,.5);const n=a.event;dailySky(a,1,.4);assert.equal(a.event,n);
 s.coins=200;assert.ok(finishEvent(s,n));assert.equal(finishEvent(s,n),"");
 assert.equal(a.total,1);dailySky(a,2,.23);assert.equal(a.finished,false);
 assert.equal(weatherAnimal("clear"),-1);
 for(const key of ["rain","snow","storm"]){const i=weatherAnimal(key);assert.ok(captureSky(s,i));assert.equal(captureSky(s,i),"");}
 assert.equal(a.rare,7);
});
const mock=id=>{
 const s=fresh(),p={x:550,y:580,face:1},f=airFrame(),m=mount219();
 stepRide219(m,p,0,id);s.sea.ride=id;
 return {s,p,mount:m,f,a:s.isles,t:0,ax:1,ay:0,sound(){},say(){},save(){}};
};
function step(w,n){for(let j=0;j<n;j++){w.t+=FIXED_DT;combat220(w,FIXED_DT);}}
test("四灵灵技 0.18 秒前摇和 4.8 秒冷却，霜冻、三刃、十二羽与治疗",()=>{
 for(let i=0;i<4;i++){
  const w=mock(i),f=w.f;f.hp=58;cloudFoe(f,570,575,0);
  assert.ok(command220(w,"skill"));assert.equal(command220(w,"skill"),false);
  step(w,20);assert.equal(f.foes[0].hp,94);step(w,2);
  assert.ok(f.foes[0].hp<94);
  if(i===0)assert.equal(f.bolts.filter(b=>b.age>0).length,3);
  if(i===1)assert.ok(f.foes[0].freeze>1);
  if(i===2)assert.equal(f.bolts.filter(b=>b.age>0).length,12);
  if(i===3){assert.equal(f.hp,80);assert.ok(f.shield>2);}
  step(w,60);assert.ok(!command220(w,"skill"));step(w,500);assert.ok(command220(w,"skill"));
 }
});
test("骑战御风值独立，近身俯冲有无敌并保留主线生命",()=>{
 const w=mock(3),f=w.f,hp=w.s.hp;cloudFoe(f,595,577,0);
 assert.ok(command220(w,"dive"));assert.ok(!command220(w,"boost"));assert.ok(f.immune>0);
 step(w,44);assert.ok(f.foes[0].hp<94);assert.equal(w.s.hp,hp);
 assert.ok(f.bolts.length===42&&f.spark.length===110);
});

import {passages,hiddenGate,runVault,claimVault} from "../js/cloudVault220.js";
import {snap211} from "../js/roads211.js";
test("风藏回廊的两处陆路入口可步行抵达，跨层或远离时不会误入",()=>{
 for(const o of passages.slice(0,2)){
  assert.equal(snap211(o.layer,o.x,o.y).offset,0);
  assert.equal(hiddenGate(o),o);
  assert.equal(hiddenGate({...o,layer:1-o.layer}),null);
  assert.equal(hiddenGate({...o,x:o.x+45}),null);
 }
});
test("回廊重开不刷新排列，超时、重复领取无效，三处首通奖励分别记档",()=>{
 const s=fresh();
 for(const i of [0,1,2]){
  const u=runVault(s,i);
  assert.equal(new Set(u.deck.map(String)).size,6);
  assert.deepEqual(u.deck,runVault(s,i).deck);
  assert.equal(claimVault(s,u),"");
  u.index=6;u.started=true;u.elapsed=u.limit+.01;
  assert.equal(claimVault(s,u),"");
  u.elapsed=u.limit;
  assert.match(claimVault(s,u),/云羽 \+12/);
  assert.equal(claimVault(s,u),"");
  assert.match(claimVault(s,{...u,won:false}),/云羽 \+5/);
 }
 assert.equal(s.isles.compass,7);assert.equal(s.isles.dives,6);assert.equal(s.isles.tokens,51);
 assert.equal(s.isles.inside,false);assert.equal(s.isles.visited,0);
 assert.equal(islandState(s.isles).compass,7);
});
import {gateRange} from "../js/cloudVault220.js";
import {nearestStop} from "../js/roads211.js";
import {tracks217,reach217} from "../js/wander217.js";
test("隐藏入口的调查范围与 27 个站点、24 个旧奇遇线索互不争抢 F 键",()=>{
 for(const o of passages.slice(0,2)){
  assert.equal(nearestStop(o,34+gateRange),null);
  for(const [i,r] of tracks217.entries()){
   if(o.layer!==Number(i>=6))continue;
   for(let j=1;j<7;j+=2)assert.ok(Math.hypot(o.x-r[j],o.y-r[j+1])>gateRange+reach217,o.name+" × "+r[0]);
  }
 }
});
