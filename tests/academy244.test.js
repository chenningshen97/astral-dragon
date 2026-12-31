import test from "node:test";
import assert from "node:assert/strict";
import {fresh} from "../js/story.js";
import {Game} from "../js/engine.js";
import {FIXED_DT} from "../js/perf.js";
import {dojo241 as dojo} from "../js/dojo241.js";
import {academy244,normalize244,record244,master244,goals244,laurels244,timing244,drawLog244} from "../js/academy244.js";

function train(w,op="practice"){
 const g=new Game(fresh(),()=>{});
 g.spar();
 assert.ok(dojo.train244(g,w,op));
 assert.equal(g.p.ars.weapon,w);
 return g;
}
function tick(g,n){
 for(let i=0;i<n;i++){dojo.step(g);g.tick(FIXED_DT,{});}
}
test("六武极境 · 旧档从零开始，重算达成标志，30 项挑战只按单场最高记录发放称号",()=>{
 const s={};
 assert.equal(goals244.flat().length,30);
 assert.deepEqual(normalize244({medals:[31],best:[{casts:-1,special:2.5,peak:Infinity}]}),normalize244());
 for(let w=0;w<6;w++){
  assert.equal(record244(s,w,{casts:1}),true);
  assert.equal(master244(s,w),false);
  const partial=academy244({...fresh(),...s},w);
  assert.match(partial,/完成五项解锁/);
  assert.match(partial,new RegExp(laurels244[w]));
  for(const [field,limit] of goals244[w])record244(s,w,{[field]:limit});
  assert.equal(master244(s,w),true);
  assert.equal(record244(s,w,{casts:1}),false);
  assert.match(academy244({...fresh(),...s},w),/宗师称号已获得/);
 }
 assert.deepEqual(normalize244(JSON.parse(JSON.stringify(s.academy244))),s.academy244);
 assert.equal(record244(s,-1,{hits:20}),false);
 assert.equal(record244(s,6,{hits:20}),false);
});
test("六武极境 · 六场进阶示范都以真实输入命中，示范和清空数据均不解锁称号",()=>{
 for(let w=0;w<6;w++){
  const g=train(w,"advanced"),d=g.arena.dojo241;
  const stats=g.flow241.extreme.stats[w];
  assert.equal(dojo.speed(g),.5);
  for(let i=0;i<1550&&d.demo;i++)tick(g,1);
  assert.equal(d.demo,false);
  assert.ok(d.coach.n>=4);
  assert.ok(stats.peak>=[6,7,8,1,3,3][w],"weapon "+w);
  if(w!==2)assert.equal(stats.finish,1);
  if(w===4)assert.equal(g.mobs[0].watch242.perfect,3);
  assert.ok(d.total>0);
  assert.deepEqual(g.s.academy244,normalize244());
  dojo.action(g,"clear");tick(g,90);
  assert.deepEqual(g.s.academy244,normalize244());
  dojo.action(g,"reset");tick(g,10);
  assert.equal(d.coach.blocked,false);
  assert.deepEqual(g.s.academy244,normalize244());
 }
});
test("六武极境 · 手动记录，练习免冷却隔离，按 8 可重新记分",()=>{
 const g=train(2),d=g.arena.dojo241;
 const save=g.emit;
 let writes=0;
 g.emit=(id,...args)=>{if(id==="save")writes++;else save.call(g,id,...args);};
 dojo.action(g,"free");g.command("flow3");tick(g,100);
 dojo.action(g,"free");tick(g,32);
 assert.equal(d.coach.blocked,true);
 assert.deepEqual(g.s.academy244,normalize244());
 dojo.action(g,"reset");
 g.command("flow3");tick(g,100);g.command("flow2");tick(g,250);
 assert.ok(writes>0);
 assert.equal(master244(g.s,2),true);
 const rows=d.summary();
 assert.ok(rows.find(r=>r.name==="破阵天雷")?.amount>0);
 assert.ok(rows.find(r=>r.name==="百鸟朝凤")?.amount>0);
 assert.equal(rows.reduce((n,r)=>n+r.amount,0),d.total);
 const prev=writes;tick(g,700);
 assert.ok(writes<=prev+1);
 const best=g.s.academy244.best[2].peak;
 dojo.action(g,"reset");tick(g,10);
 assert.equal(g.s.academy244.best[2].peak,best);
 dojo.action(g,"waves");
 assert.equal(g.flow241.extreme.onInput,null);
});
test("六武极境 · 14 次按键环与蓄力提示使用战斗时间，复位时清空",()=>{
 const g=train(5),d=g.arena.dojo241,coach=d.coach;
 g.command("flow3");tick(g,30);
 assert.match(timing244(g,d),/蓄满还需 .* ms/);
 g.command("flowRelease");tick(g,120);
 assert.deepEqual(coach.inputs.slice(0,coach.n).map(x=>x.slot),[3,5]);
 const spear=train(2),log=spear.arena.dojo241.coach;
 spear.command("flow3");spear.command("flowRelease");tick(spear,140);
 assert.equal(log.n,1);assert.equal(log.inputs[0].slot,3);
 spear.command("execute");assert.equal(log.inputs[1].slot,-4);
 for(let i=0;i<25;i++)coach.input(i%4,10+i*.25);
 assert.match(timing244(g,d),/250 ms/);
 const ui={log:{}};
 drawLog244(ui,g,d);
 assert.equal(ui.log.innerHTML.match(/250 ms/g).length,14);
 dojo.action(g,"reset");drawLog244(ui,g,d);
 assert.equal(coach.n,0);
 assert.match(ui.log.innerHTML,/按键后/);
});

test("六武极境 · 星龙连战仅在主动开启后自动重开，关闭后正常结算",()=>{
 const g=train(0);
 assert.equal(dojo.action(g,"loop"),false);
 dojo.action(g,"boss");
 dojo.action(g,"loop");
 const d=g.arena.dojo241;
 g.mobs=[];tick(g,150);
 assert.equal(d.bossRound,2);
 assert.equal(g.mobs[0].type,3);
 assert.equal(g.arena.finished,false);
 dojo.action(g,"loop");
 g.mobs=[];tick(g,150);
 assert.equal(g.arena.finished,true);
 assert.equal(g.arena.won,true);
});
