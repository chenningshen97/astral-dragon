import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave,needsMigration,preserveOriginal,backupKey} from "../js/story.js";
import {Game} from "../js/engine.js";
import {aiming,seaState,coasts,objects219,target219,accessible,tide,ebb,waitEbb,schedule,unlockTide,
 rotateCurrent,shellMusic,dig,letter,trade,hoard,forage,cultivate,aquarium,castLine,tune} from "../js/sea219.js";
import {day21,wait21} from "../js/calendar21.js";
import {ports,trailState} from "../js/roads211.js";
const load=s=>parseSave(JSON.stringify(s));
test("2.1.9 · 三个旧槽原文和首份备份均保留，2.1.8 原野位不挪动",()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 for(let i=1;i<=3;i++){
  const s=fresh();delete s.sea;delete s.sky.battle.tide;
  s.coins=1234*i;s.trail.visited=0x1ffffff;
  const raw=JSON.stringify(s);
  assert.ok(needsMigration(raw));
  preserveOriginal(storage,i,"first");
  preserveOriginal(storage,i,raw);preserveOriginal(storage,i,raw);
  assert.equal(map.get(backupKey(i)),"first");assert.equal(map.get(backupKey(i)+".pre219"),raw);
  const copy=parseSave(raw);
  assert.deepEqual(copy.sea,seaState());assert.equal(copy.coins,s.coins);
  assert.equal(copy.trail.visited,s.trail.visited);
  assert.equal(needsMigration(JSON.stringify(copy)),false);
 }
 assert.equal(map.size,6);assert.equal(ports.coast.index,25);
 assert.equal(trailState({visited:0x3ffffff}).visited,0x3ffffff);
});
test("海域图不接受越级传送，鱼缸与坐骑边界自动修复",()=>{
 const a=seaState({room:4,open:1,tank:15,found:4,fish:[-5,null,1024],ride:91});
 assert.equal(a.tank,4);assert.equal(a.room,0);assert.equal(a.ride,-1);
 assert.deepEqual(a.fish,[0,0,0,0]);assert.equal(coasts.length,7);
 for(const n of [-1,1.5,2,3,4,6,7,NaN])assert.ok(!accessible(a,n));
 for(const n of [0,1,5])assert.ok(accessible(a,n));
});
test("风铃海湾正反入口 · 近处交互可进、挑战中或远处不可直接进入",()=>{
 const s=fresh(),calls=[],g=new Game(s,(...a)=>calls.push(a));
 g.change(3);
 const site=g.objects.find(o=>o.id==="tidegate");assert.ok(site);
 g.p.x=site.x+210;g.interact(site);
 assert.ok(!calls.some(a=>a[0]==="tidegate"));
 g.p.x=site.x;g.p.y=site.y;g.duel={};g.interact(site);g.duel=null;
 assert.ok(!calls.some(a=>a[0]==="tidegate"));g.interact(site);
 assert.equal(calls.filter(a=>a[0]==="tidegate").length,1);
});
test("潮池随日刷新，玄武可在涨潮取螺，等待不增加战斗游戏时长",()=>{
 const s=fresh(),orig=s.clock;s.sea.told=true;
 assert.ok(tide(s)>.9);unlockTide(s);assert.equal(s.sea.open,0);
 const sea=load(s);sea.sea.ride=3;unlockTide(sea);assert.equal(sea.sea.open,1);
 waitEbb(s);assert.ok(ebb(s));assert.equal(s.clock,orig);
 unlockTide(s);unlockTide(s);assert.equal(s.sea.shells,3);
 forage(s,false);forage(s,false);forage(s,true);forage(s,true);
 assert.equal(s.sea.shells,4);assert.equal(s.sea.crabs,1);
 const day=day21(s);wait21(s,23);assert.equal(schedule(s),3);
 wait21(s,7);assert.ok(day21(s)>day);forage(s,false);assert.equal(s.sea.shells,5);
});
test("三礁逆流、蜡封信和摇篮曲可跨存档续玩，重复互动不重领奖励",()=>{
 let s=fresh();s.sea=seaState({room:1,open:1,inside:true});const ore=s.ore,coins=s.coins;
 const goal=()=>target219(s.sea,objects219(s.sea.room));
 for(let k=0;k<10&&s.sea.open===1;k++){
  assert.equal(goal().key,"flow");rotateCurrent(s,goal().i);s=load(s);
 }
 assert.equal(s.sea.open,2);assert.deepEqual(s.sea.compass,aiming);rotateCurrent(s,1);assert.equal(s.ore,ore+5);
 s.sea.room=2;assert.equal(goal().key,"captain");assert.equal(dig(s,2),"");
 letter(s);dig(s,0);dig(s,0);assert.equal(s.sea.pearls,1);dig(s,goal().i);s=load(s);
 assert.equal(goal().key,"captain");letter(s);letter(s);assert.equal(s.sea.open,3);
 s.sea.room=3;s.sea.rescued=true;shellMusic(s,2);assert.equal(s.sea.song,0);
 for(const i of tune){assert.equal(goal().i,i);shellMusic(s,i);s=load(s);}
 shellMusic(s,1);assert.equal(s.sea.open,4);assert.equal(s.coins,coins+300);
 s.sea.room=4;assert.equal(goal().key,"altar");
});
test("四钓场 · 收线窗口、图鉴开关、跨日育珠、交易与唯一秘宝",()=>{
 let s=fresh();s.sea=seaState({open:4,cave:true});s.coins=100;
 for(const [i,r] of [0,1,2,6].entries()){
  s.sea.room=r;castLine(s,0);assert.equal(aquarium(s,i),false);
  castLine(s,(Math.PI-.88)/3.4);assert.equal(aquarium(s,i),true);
  hoard(s,i);assert.equal(hoard(s,i),"");
 }
 s=load(s);assert.equal(s.sea.tank,15);assert.equal(s.sea.stash,15);
 assert.equal(s.sea.pearls,6);trade(s,3);trade(s,3);assert.equal(s.sea.pearls,4);
 trade(s,0);cultivate(s);cultivate(s);s=load(s);
 assert.equal(s.sea.shells,1);s.cottage.offset+=56;cultivate(s);assert.equal(s.sea.pearls,5);
 assert.ok(trade(s,4));assert.equal(trade(s,4),"");
});
test("蓝泪洞窟 · 导航先寻秘宝，取宝后再引导回珊瑚礁",()=>{
 const s=fresh(),a=s.sea=seaState({cave:true,room:6,open:1}),spots=objects219(6);
 assert.equal(target219(a,spots).key,"hoard");assert.equal(target219(a,spots).i,3);
 hoard(s,3);assert.equal(target219(a,spots).key,"back");
});
import {snap211} from "../js/roads211.js";
import {gust219,Field218} from "../js/field218.js";
test("腾空退出 · 读档时就近落地，避免丢失旅途位置",()=>{
 const s=fresh();s.sea.ride=0;
 s.trail.position={layer:1,x:100,y:100};const back=load(s).trail.position;
 assert.equal(back.layer,1);assert.ok(snap211(1,back.x,back.y).offset<.01);
 assert.equal(trailState(s.trail).position,null);
});
test("发丝和草叶共用连续的风场，萤光复用固定缓冲区",()=>{
 const f=new Field218(),pool=f.pollen;
 for(const weather of ["storm","rain","clear","mist"]){
  for(let i=0;i<400;i++){
   const a=gust219(i/120,311,544,weather),b=gust219((i+1)/120,311,544,weather);
   assert.ok(Math.abs(a)<1.6);assert.ok(Math.abs(a-b)<.05);
  }
 }
 f.reset();assert.equal(f.pollen,pool);
});
import {shoreOffset} from "../js/seaWalk219.js";
test("海底镜头 · 宽屏与放大后的焦点和拾取保持一致",()=>{
 for(const scale of [.75,1,1.25,1.96]){
  for(const focus of [60,768,1450]){
   const left=shoreOffset(1536,1536,focus,scale);
   assert.equal((left+scale*focus-left)/scale,focus);
   if(scale>=1){assert.ok(left<=0);assert.ok(left+1536*scale>=1536);}
   else assert.equal(left,192);
  }
 }
});
