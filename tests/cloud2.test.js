import test from "node:test";
import assert from "node:assert/strict";
import {fresh,stats,parseSave,needsMigration,preserveOriginal,backupKey} from "../js/story.js";
import {skyState,skyPlaces,startCross,gateLane,laneAt,stage2,tickSky,swapKeys,worldEvent,secretReady,explored} from "../js/sky2.js";
import {collect,buy,inside,outside,contract,finishJob,companionPose,unlocked,prices} from "../js/cloudPlay2.js";
import {cloudAction,cloudKey,label} from "../js/cloud2.js";
import {Game} from "../js/engine.js";
import {walk,route} from "../js/world.js";
import {canWarp} from "../js/travel.js";
import {FIXED_DT} from "../js/perf.js";

function play(){
 const g=new Game(fresh(),()=>{});g.change(7);return g;
}
test("1.9.9 saves each get a non-overwriting backup and independent 2.0 state",()=>{
 const old=fresh();old.coins=1783;old.nian.wins=4;old.nian.bond=42;
 old.odyssey.visited=7;old.zone=6;old.odyssey.pins[6]={x:744,y:440};
 delete old.sky;
 const raw=JSON.stringify(old);
 const store=new Map();
 const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 assert.ok(needsMigration(raw));
 for(let i=1;i<=3;i++){
  const k=backupKey(i);store.set(k,"older"+i);
  preserveOriginal(storage,i,raw);preserveOriginal(storage,i,raw);
  assert.equal(store.get(k),"older"+i);assert.equal(store.get(k+".pre200"),raw);
  const next=parseSave(raw);
  assert.equal(next.coins,1783);assert.equal(next.zone,6);assert.equal(next.nian.bond,42);
  assert.deepEqual(next.sky,skyState());assert.equal(needsMigration(JSON.stringify(next)),false);
  const g=new Game(next,()=>{});g.change(8);
  next.sky.pins[8]={x:456,y:612};
  const restored=parseSave(JSON.stringify(next));
  assert.equal(restored.sky.visited,2);assert.equal(restored.zone,8);
  assert.deepEqual(restored.sky.pins[8],next.sky.pins[8]);
  assert.deepEqual(restored.odyssey.pins[6],old.odyssey.pins[6]);
  next.sky.visited=0;
  assert.throws(()=>parseSave(JSON.stringify(next)),/地图/);
 }
 assert.equal(store.size,6);
});
test("cloud atlas docks and destinations are reachable in all six districts",()=>{
 const g=play();g.change(0);
 const ship=g.objects.find(o=>o.id==="cloudPort");
 assert.ok(walk(0,ship.x,ship.y));assert.ok(route(0,g.p,ship).length);
 for(let z=7;z<13;z++){
  g.change(z);assert.ok(canWarp(g.s,z));
  for(const o of skyPlaces(g.s)){
   assert.ok(walk(z,o.x,o.y),o.id+" "+z);
   assert.ok(route(z,g.p,o).length,o.id+" "+z);
  }
  assert.ok(g.objects.some(o=>o.sky==="home"));
 }
 assert.equal(g.s.sky.visited,63);
});
test("shop entry pauses the streets, pays once and restores position and enemies",()=>{
 const g=play(),s=g.s;s.coins=999;
 for(let i=0;i<4;i++){
  const {x,y}=g.p,n=s.coins,m=g.mobs;
  assert.ok(inside(g,i));assert.equal(g.objects[0].sky,"counter");
  assert.ok(!inside(g,0));assert.equal(buy(g,(i+1)%4),undefined);
  g.tick(FIXED_DT,{});assert.ok(buy(g,i));assert.equal(s.coins,n-prices[i]);
  outside(g);assert.equal(g.p.x,x);assert.equal(g.p.y,y);assert.equal(g.mobs,m);
 }
 assert.deepEqual(s.sky.visits,[1,1,1,1]);
 s.coins=0;inside(g,2);const ore=s.ore;
 assert.match(buy(g,2),/不足/);assert.equal(s.ore,ore);
});
test("three different contracts grant payment exactly once",()=>{
 for(let j=0;j<3;j++){
  const g=play(),s=g.s,a=s.sky;
  contract(s,j);contract(s,(j+1)%3);assert.equal(a.contract,j);
  assert.ok(!finishJob(g,"win"));
  if(!j)a.battle.kills+=3;
  else g.change(a.destination+7);
  const tag=["win","escort","gather"][j];
  assert.ok(finishJob(g,tag));const coins=s.coins;
  assert.equal(a.jobs[j],1);assert.ok(!finishJob(g,tag));assert.equal(s.coins,coins);
  assert.equal(parseSave(JSON.stringify(s)).sky.jobs[j],1);
 }
});
test("weather secrets, events and taming are bounded per district and persist",()=>{
 const g=play(),s=g.s,a=s.sky;s.coins=5000;
 for(let z=7;z<=12;z++){
  g.change(z);
  for(let j=0;j<20&&!secretReady(s);j++)s.clock+=60;
  assert.ok(secretReady(s));collect(g,"secret");collect(g,"chest");
  const n=s.coins;collect(g,"secret");collect(g,"chest");assert.equal(s.coins,n);
  collect(g,"gather");const q=a.goods[z-7];collect(g,"gather");assert.equal(q,a.goods[z-7]);
  for(let k=1;k<=3;k++){
   collect(g,"tame");collect(g,"tame");assert.equal(a.tame[z-7],k);s.clock+=60;
  }
  assert.equal(a.pet,z-7);assert.equal(explored(s,z),4);
  while(worldEvent(s)!==0)s.clock+=60;
  collect(g,"event");const ore=s.ore;
  g.change(0);g.change(z);collect(g,"event");assert.equal(s.ore,ore);
 }
 assert.equal(parseSave(JSON.stringify(s)).sky.pet,5);
 assert.deepEqual(a.ev,[6,0,0]);
});
test("flight gates at 120 Hz reward the first crossing, allow retries and timeout",()=>{
 const g=play(),s=g.s;
 for(let j=0;j<2;j++){
  const before=s.coins;assert.ok(startCross(g));assert.ok(!startCross(g));
  for(let i=0;i<1800&&g.traverse2;i++){
   const r=g.traverse2,x=Math.sign((gateLane[r.at]??0)-r.x);
   tickSky(g,FIXED_DT,{x,y:-1});
  }
  assert.equal(g.traverse2,null);assert.equal(s.sky.drills,j+1);
  assert.equal(s.coins-before,j?0:100);
 }
 assert.ok(startCross(g));for(let j=0;j<3500;j++)tickSky(g,FIXED_DT,{});
 assert.equal(g.traverse2,null);assert.equal(s.sky.drills,2);
});
test("cub interactions are cancellable, time gated and advance independently from battle",()=>{
 const g=play(),s=g.s;
 assert.equal(companionPose(g,1),false);
 s.nian.wins=1;s.nian.bond=90;
 for(let j=1;j<=18;j++){
  assert.ok(companionPose(g,1));assert.ok(companionPose(g,3));assert.equal(s.sky.care,j);
  assert.equal(stage2(s),j<6?2:j<18?3:4);s.clock+=16;
 }
 g.p.run=true;tickSky(g,FIXED_DT,{});assert.equal(g.visit2.pose,0);
 s.sky.pet=2;g.visit2.petTime=11;s.hp=stats(s).max;tickSky(g,FIXED_DT,{});
 assert.equal(s.hp,stats(s).max);assert.equal(stage2(parseSave(JSON.stringify(s))),4);
});
test("physical key swaps are reversible and invalid imported maps cannot disable controls",()=>{
 const s=fresh();assert.equal(label(s,"KeyJ"),"J");
 assert.ok(swapKeys(s.sky,"KeyJ","KeyK"));assert.equal(label(s,"KeyJ"),"K");
 assert.equal(parseSave(JSON.stringify(s)).sky.keymap.KeyK,"KeyJ");
 assert.ok(swapKeys(s.sky,"KeyJ","KeyJ"));assert.deepEqual(s.sky.keymap,{});
 assert.ok(!swapKeys(s.sky,"Tab","Escape"));
 assert.deepEqual(skyState({keymap:{KeyW:"KeyJ"}}).keymap,{});
});
test("handbook actions open all panels, no raw placeholders, inherited dresses keep unlocks",()=>{
 let html="",page="";
 const g=play(),env={g,active:"",close(){},save(){},note(){},btn:(id,label)=>label,show(k,v){page=k;html=v;}};
 for(const k of ["book","silk","keys","museum","pack","guild","dest","saga","duels"]){
  cloudAction(env,"sky:"+k);assert.ok(html.length>400,k);assert.doesNotMatch(html,/undefined|NaN/);
 }
 assert.equal(page,"duel2");
 assert.ok(!unlocked(g.s,11));g.s.sky.saga.album=2;assert.ok(unlocked(g.s,11));
 cloudAction(env,"sky:suit:11");assert.equal(g.s.sky.suit,11);
 cloudAction(env,"sky:hud:2");assert.equal(parseSave(JSON.stringify(g.s)).sky.hud,2);
 assert.ok(cloudKey(env,"Tab",{}));assert.equal(page,"sky");
});


test("all six crossings allow steering through their own moving gates at 120 Hz",()=>{
 for(let z=7;z<=12;z++){
  const g=play();g.change(z);g.mobs.length=0;
  assert.ok(startCross(g));
  for(let n=0;n<3000&&g.traverse2;n++){
   const r=g.traverse2;
   const dx=r.at<3?laneAt(z,r,r.at)-r.x:0;
   tickSky(g,FIXED_DT,{x:Math.abs(dx)<.02?0:Math.sign(dx),y:z===10&&r.grip<.10?0:-1});
  }
  assert.equal(g.s.sky.drills,1,"zone "+z);
 }
});
