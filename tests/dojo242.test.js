import test from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {fresh} from "../js/story.js";
import {FIXED_DT} from "../js/perf.js";
import {dojo241 as dojo} from "../js/dojo241.js";
import {range242,wind242,timing242} from "../js/post242.js";

function practice(id,w=0){
 const g=new Game(fresh(),()=>{});
 g.spar();
 assert.equal(dojo.key(g,"KeyT"),true);
 assert.equal(dojo.action(g,id),true);
 assert.equal(dojo.action(g,"weapon"+w),true);
 return {g,m:g.mobs[0],d:g.arena.dojo241};
}
function tick(g,n=1){
 for(let i=0;i<n;i++){
  dojo.step(g);
  g.tick(FIXED_DT,{});
 }
}

test("试剑 · 暴击、单击、整套与有效连击严格分账，记录最多八行",()=>{
 const {g,m,d}=practice("dummy");
 g.damage(m,101,false,"sword");
 tick(g,13);
 g.damage(m,152,true,"charge");
 tick(g,3);
 g.damage(m,10,false,"burn");
 assert.equal(d.lastHit,10);
 assert.equal(d.hits,2);
 assert.equal(d.critRate,50);
 assert.equal(d.total,g.arenaDps().totalDamage);
 assert.equal(g.arenaDps().maxHit,152);
 const row=d.record(0);
 assert.equal(d.record(1),null);
 assert.equal(row.hits,g.arenaDps().maxCombo);
 assert.equal(row.damage,253);
 assert.equal(row.best,152);
 assert.equal(row.crits,1);
 assert.ok(row.span>0);
 tick(g,276);
 assert.equal(d.active,null);
 for(let i=0;i<10;i++){
  g.p.streak=0;
  g.damage(m,30+i,false,"sword");
 }
 assert.equal(d.record(0).damage,39);
 assert.equal(d.record(7).damage,32);
 assert.equal(d.record(8),null);
 assert.equal(d.bestDamage,253);
 dojo.action(g,"clear");
 assert.equal(d.lastHit+d.hits+d.crits+d.bestDamage,0);
 assert.equal(d.record(0),null);
 assert.equal(d.active,null);
});

test("试剑 · 重甲站桩抵挡四成半，破韧后全额承伤，重置保留目标",()=>{
 const {g,m,d}=practice("armor",2);
 assert.equal(m.poiseMax,165);
 g.damage(m,100,false,"sword",45,{beat:1});
 assert.equal(d.lastHit,55);
 assert.equal(m.liftV||0,0);
 assert.equal(g.p.launchTarget,null);
 g.command("flow1");
 tick(g,48);
 assert.equal(m.launch+m.lift+Math.max(0,m.liftV),0);
 assert.equal(g.p.launchTarget,null);
 g.damage(m,100,false,"spell",0,{break241:220});
 assert.ok(m.broken>0);
 g.damage(m,100,false,"spell");
 assert.equal(d.lastHit,100);
 dojo.key(g,"Digit8");
 assert.notEqual(m,g.mobs[0]);
 assert.equal(g.mobs[0].post242,"armor");
 assert.equal(g.mobs[0].poise,165);
 assert.equal(d.total,0);
});

test("试剑 · 浮空木桩靠玩家挑飞才启动，延长实际滞空和追击窗口",()=>{
 const {g,m,d}=practice("aerial",2);
 tick(g,50);
 assert.equal(m.launch+m.lift,0);
 g.command("flow1");
 tick(g,40);
 assert.ok(m.launch>.88);
 assert.ok(m.lift>12);
 assert.equal(g.p.launchTarget,m);
 tick(g,43);
 assert.ok(m.lift>75);
 g.command("attack");
 tick(g,6);
 assert.equal(g.p.follow,"air");
 tick(g,130);
 assert.ok(d.ledger[24]>0);
 assert.equal(m.launch,0);
 assert.equal(m.hp,m.max);
});

test("试剑 · 拆招先红扇锁向，金光时机按太刀 I 触发真实精准反击",()=>{
 const {g,m,d}=practice("sentry",4);
 const s=m.watch242,hp=g.s.hp;
 tick(g,90);
 assert.ok(s.wind<wind242&&s.wind>timing242);
 assert.equal(s.attempts,0);
 tick(g,90);
 assert.ok(s.wind>0&&s.wind<timing242);
 g.command("flow1");
 tick(g,55);
 assert.equal(s.attempts,1);
 assert.equal(s.perfect,1);
 assert.equal(s.result,"精准镜返");
 assert.ok(d.ledger[17]>0);
 assert.ok(g.flow241.cd[17]>0);
 assert.equal(g.s.hp,hp);
 dojo.action(g,"clear");
 assert.equal(s.attempts+s.perfect,0);
 assert.equal(g.mobs[0],m);
});

test("试剑 · 离开扇形可躲避，机偶受控会中断，未防住不消耗练习生命",()=>{
 const {g,m}=practice("sentry");
 const hp=g.s.hp;
 const s=m.watch242;
 tick(g,110);
 const initial=s.angle;
 g.p.x=m.x+range242-10;
 tick(g,44);
 assert.equal(s.angle,initial);
 tick(g,65);
 assert.equal(s.result,"避开斩击");
 assert.equal(s.attempts,1);
 tick(g,225);
 assert.ok(s.wind>0);
 m.frozen=1.2;
 tick(g,135);
 assert.equal(s.attempts,1);
 assert.equal(s.wind,0);
 tick(g,215);
 assert.equal(s.attempts,2);
 assert.equal(s.result,"未挡住");
 assert.equal(g.s.hp,hp);
 dojo.action(g,"waves");
 assert.equal(g.arena.dojo241,undefined);
 assert.ok(g.mobs.every(o=>!o.post242));
});

test("试剑 · 三款傀儡与拆招预警在开场完成烘焙后不再构建渐变或画布",async()=>{
 const {bakeDummy241,drawDummy241,postField242}=await import("../js/dummy241.js");
 const oldPath=globalThis.Path2D,oldDoc=globalThis.document;
 let sealed=false,save=0;
 const tiles=new Set();
 const ctx=new Proxy({
  createLinearGradient(){assert.ok(!sealed);return {addColorStop(){}};},
  drawImage(tile,...args){tiles.add(tile);assert.ok(args.every(Number.isFinite));},
  arc(...args){assert.ok(args.every(Number.isFinite));},
  rotate(n){assert.ok(Number.isFinite(n));},
  save(){save++;},restore(){save--;}
 },{get:(o,k)=>o[k]??(()=>{})});
 try{
  globalThis.Path2D=class{constructor(){assert.ok(!sealed);}};
  globalThis.document={createElement(){assert.ok(!sealed);return {getContext(){return ctx;}};}};
  bakeDummy241();sealed=true;
  for(const k of ["armor","aerial","sentry"]){
   const {m}=practice(k);
   for(const t of [0,.25,.66,1.02,1.08]){
    if(m.watch242){
     m.watch242.wind=Math.max(0,wind242-t);
     m.watch242.slash=t>wind242?.23:0;
    }
    for(const lite of [true,false]){
     postField242(ctx,m,100,105,t,lite);
     drawDummy241(ctx,m,t,lite);
     assert.equal(save,0);
    }
   }
  }
  assert.ok(tiles.size>=10);
 }finally{
  if(oldDoc===undefined)delete globalThis.document;else globalThis.document=oldDoc;
  if(oldPath===undefined)delete globalThis.Path2D;else globalThis.Path2D=oldPath;
 }
});

test("试剑 · 防御演示由机偶实际来招驱动，太刀精准反击与巨剑架剑成立",()=>{
 for(const w of [4,5]){
  const {g,d}=practice("dummy",w);
  dojo.action(g,"demo");
  const watch=g.mobs[0].watch242,hp=g.s.hp;
  let guard=0,steps=0;
  while(d.demo&&steps++<1200){
   tick(g);
   guard=Math.max(guard,g.flow241.cast?.parried||0);
  }
  assert.equal(watch.attempts,1);
  assert.equal(guard,w===4?2:1);
  assert.equal(watch.perfect,w===4?1:0);
  assert.equal(g.s.hp,hp);
  assert.equal(d.count,1);
  assert.equal(dojo.speed(g),1);
 }
});

test("试剑 · 六套演示都按真实接招时机连段，归零不会留下自动蓄力",()=>{
 for(let w=0;w<6;w++){
  const {g,d}=practice("dummy",w);
  dojo.action(g,"demo");
  let steps=0;
  while(d.demo&&steps++<1200)tick(g);
  assert.equal(d.count,1);
  assert.ok(d.record(0).links>0,"武器 "+w);
  assert.equal(d.record(0).links,g.flow241.rhythm.total);
  assert.ok(d.record(0).moves>=4);
 }
 const {g,d}=practice("dummy",5);
 dojo.action(g,"demo");
 let steps=0;
 while(!g.flow241.cast?.holding&&steps++<1000)tick(g);
 assert.ok(g.flow241.cast?.holding);
 dojo.action(g,"clear");
 assert.equal(d.demo,false);
 assert.equal(g.flow241.cast,null);
 tick(g,180);
 assert.equal(d.total,0);
});
