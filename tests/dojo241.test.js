import test from "node:test";
import assert from "node:assert/strict";
import {fresh} from "../js/story.js";
import {Game} from "../js/engine.js";
import {FIXED_DT} from "../js/perf.js";
import {skills241} from "../js/flowData241.js";
import {dojo241 as dojo,drills241} from "../js/dojo241.js";

function arena(mode="dummy"){
 const g=new Game(fresh(),()=>{});
 g.spar(mode);
 dojo.step(g);
 return g;
}
function tick(g,n){
 for(let i=0;i<n;i++){
  dojo.step(g);
  g.tick(FIXED_DT,{});
 }
}
const keys=["Digit4","Digit5","Digit6","Digit7","BracketLeft","BracketRight"];

test("星庭训练 · 按 T 保留原试剑入口，练习键不会接管正式世界、三波与导师试炼",()=>{
 const g=new Game(fresh(),()=>{});
 for(const key of ["KeyT","Digit0","Digit8","Digit9",...keys])assert.equal(dojo.key(g,key),false);
 assert.equal(dojo.action(g,"demo"),false);
 assert.equal(dojo.speed(g),1);
 g.spar();
 assert.equal(g.arena.mode,"waves");
 assert.equal(dojo.key(g,"Digit0"),false);
 assert.equal(dojo.key(g,"KeyT"),true);
 assert.equal(g.arena.mode,"dummy");
 assert.ok(g.mobs[0].isDummy);
 assert.ok(!JSON.stringify(g.arena).includes("dojo241"));
 const d=g.arena.dojo241;
 assert.ok(dojo.key(g,"KeyT",true));assert.equal(d.expanded,true);
 assert.ok(dojo.key(g,"KeyT"));assert.equal(d.expanded,false);
 assert.ok(dojo.action(g,"guide"));assert.equal(d.expanded,true);
 assert.equal(dojo.key(g,"KeyK"),false);
 assert.equal(dojo.key(g,"KeyY"),false);
 assert.equal(dojo.action(g,"unknown"),false);
 assert.ok(g.startLesson("star"));
 assert.equal(dojo.action(g,"free"),false);
 assert.equal(dojo.key(g,"KeyT"),false);
 assert.equal(dojo.key(g,"Digit4"),false);
 assert.equal(g.arena.dojo241,undefined);
});
test("星庭训练 · 四档目标、归零与复位，半速和无冷却不能带入计分挑战",()=>{
 const g=arena(),a=g.arena,d=a.dojo241;
 for(const key of ["normal","elite","boss","dummy"]){
  const prev=a.stats;
  assert.ok(dojo.action(g,key));
  assert.notEqual(a.stats,prev);
  assert.equal(g.arena.mode,key);
  assert.ok(g.mobs.length);
  if(key==="boss")assert.equal(g.mobs[0].type,3);
  if(key==="dummy")assert.ok(g.mobs[0].isDummy);
 }
 assert.ok(dojo.key(g,"Digit9"));assert.equal(dojo.speed(g),.5);
 assert.ok(dojo.key(g,"Digit0"));
 assert.ok(dojo.key(g,"Digit0",true));assert.equal(d.unlimited,true);
 g.p.energy=5;g.p.skill=g.kLock241=g.p.ars.skillCd=12;
 g.flow241.cd.fill(10);
 dojo.step(g);
 assert.ok(g.flow241.cd.every(t=>t===0));
 assert.deepEqual([g.p.skill,g.kLock241,g.p.ars.skillCd,g.p.energy],[0,0,0,100]);
 const m=g.mobs[0];
 assert.ok(dojo.action(g,"clear"));assert.equal(g.mobs[0],m);
 assert.ok(dojo.key(g,"Digit8"));assert.notEqual(g.mobs[0],m);
 assert.ok(dojo.action(g,"waves"));
 assert.equal(dojo.speed(g),1);
 assert.equal(g.arena.dojo241,undefined);
 g.p.skill=9;g.p.energy=17;g.flow241.cd[3]=4;
 dojo.step(g);
 assert.deepEqual([g.p.skill,g.p.energy,g.flow241.cd[3]],[9,17,4]);
 assert.equal(dojo.action(g,"demo"),false);
});
test("星庭训练 · 六武器与原快捷键一致，武器间独立拆招，跟练只接受已施放技能和命中的 J",()=>{
 for(let w=0;w<6;w++){
  const g=arena(),d=g.arena.dojo241;
  assert.ok(dojo.key(g,keys[w]));assert.equal(d.form,w);
  const [line,...hints]=drills241[w];
  assert.equal(hints.length,4);
  for(let i=0;i<4;i++){
   const cast="UIOLJ".indexOf(line[i]);
   assert.ok(cast>=0&&hints[i].length>0);
   if(cast===4){
    d.hit(200,"pet");
    assert.equal(d.stage,i);
    d.hit(93,"sword");
   }else{
    assert.equal(skills241[w*4+cast].w,w);
    d.cast(cast);
   }
   assert.equal(d.stage,i+1);
  }
  assert.equal(d.count,1);
  assert.ok(dojo.action(g,"clear"));
  assert.equal(d.stage,0);assert.equal(d.count,0);
  assert.equal(g.s.arsenal.weapon,0);
 }
});
test("星庭训练 · 伤害明细按照起手武器归属，延迟命中不串武器，统计与面板清零同步",()=>{
 const g=arena(),d=g.arena.dojo241;
 d.hit(0,"sword");d.hit(-1,"sword");d.hit(NaN,"sword");
 for(let i=0;i<24;i++)d.hit(i+1,"skill",{form:i>>2,slot241:i%4});
 d.hit(100,"sword");d.hit(125,"spell");d.hit(150,"execute");d.hit(50,"pet");
 assert.ok(dojo.action(g,"damage"));
 const rows=d.summary();
 assert.equal(rows.length,28);
 assert.equal(d.total,725);
 assert.equal(rows[0].name,"星穹斩");
 assert.equal(rows.at(-1).name,skills241[0].name);
 assert.ok(rows.every((r,i)=>!i||r.amount<=rows[i-1].amount));
 assert.ok(Math.abs(rows.reduce((t,r)=>t+r.percent,0)-100)<1e-8);
 g.resetArenaStats();dojo.step(g);
 assert.equal(d.total,0);
 assert.deepEqual(d.summary(),[]);
});
test("星庭训练 · 重置与换目标即时停止半速示范，离开后无自动输入",()=>{
 const g=arena();
 for(const op of ["reset","demo","normal","elite","boss","waves"]){
  assert.ok(dojo.action(g,"demo"));assert.equal(dojo.speed(g),.5);
  const d=g.arena.dojo241;
  assert.ok(d.demo);assert.equal(g.arena.mode,"dummy");
  tick(g,5);
  assert.ok(dojo.action(g,op));
  assert.equal(dojo.speed(g),1);
  assert.ok(!g.arena?.dojo241?.demo);
 }
});

test("星庭训练 · 六套半速示范都使用真实施法、伤害与蓄力，练完不写武器或熟练度",()=>{
 for(let w=0;w<6;w++){
  const g=arena(),origin=JSON.stringify([g.s.arsenal,g.s.forge217.hits,g.s.xp,g.s.coins]);
  assert.ok(dojo.action(g,"weapon"+w));
  assert.ok(dojo.action(g,"demo"));
  const d=g.arena.dojo241;
  let n=0,peak=0;
  while(d.demo&&n++<1200){
   tick(g,1);
   if(g.flow241.cast?.id===23)peak=Math.max(peak,g.flow241.cast.stage);
  }
  assert.ok(n<1200);
  assert.equal(d.count,1);
  assert.equal(d.stage,4);
  assert.equal(dojo.speed(g),1);
  assert.ok(g.mobs[0].isDummy&&g.mobs[0].hp>0);
  assert.equal(d.total,g.arena.stats.totalDamage);
  assert.ok(g.arenaDps().dps>0);
  assert.ok(g.arenaDps().maxCombo>0);
  for(const k of drills241[w][0]){
   const id=k==="J"?24:w*4+"UIOL".indexOf(k);
   assert.ok(d.ledger[id]>0,"武器 "+w+" 应命中 "+k);
  }
  if(w===5)assert.equal(peak,3);
  assert.equal(JSON.stringify([g.s.arsenal,g.s.forge217.hits,g.s.xp,g.s.coins]),origin);
 }
});
test("星庭训练 · 黄铜木桩部件预烘焙，战斗中只读贴图，冰封与破韧切换晶核",async()=>{
 const {bakeDummy241,drawDummy241}=await import("../js/dummy241.js");
 const oldPath=globalThis.Path2D,oldDoc=globalThis.document;
 let sealed=false,alloc=0,balance=0,core=null;
 const ctx=new Proxy({
  createLinearGradient(){assert.ok(!sealed);return {addColorStop(){}};},
  drawImage(tile,...rect){assert.ok(tile);assert.ok(rect.every(Number.isFinite));core=tile;},
  save(){balance++;},
  restore(){balance--;}
 },{get:(o,k)=>o[k]??(()=>{})});
 try{
  globalThis.Path2D=class{constructor(){assert.ok(!sealed);}};
  globalThis.document={createElement(){alloc++;assert.ok(!sealed);return {getContext(){return ctx;}};}};
  bakeDummy241();sealed=true;bakeDummy241();assert.ok(alloc>0);
  const gems=new Set();
  for(const m of [{},{frozen:1},{broken:1,recoil:.17,pushX:1,lift:19}]){
   for(const low of [true,false])drawDummy241(ctx,m,.31,low);
   gems.add(core);
   assert.equal(balance,0);
  }
  assert.equal(gems.size,3);
 }finally{
  if(oldPath===undefined)delete globalThis.Path2D;else globalThis.Path2D=oldPath;
  if(oldDoc===undefined)delete globalThis.document;else globalThis.document=oldDoc;
 }
});
