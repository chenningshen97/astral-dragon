import test from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {fresh} from "../js/story.js";
import {FIXED_DT} from "../js/perf.js";
import {dojo241 as dojo} from "../js/dojo241.js";

function practice(){
 const g=new Game(fresh(),()=>{});
 g.spar("dummy");
 dojo.step(g);
 const d=g.arena.dojo241,w=g.flow241.weave;
 const action=op=>dojo.action(g,op);
 function tick(n=1){
  while(n-->0){
   dojo.step(g);
   g.tick(FIXED_DT,{});
  }
 }
 return {g,d,w,action,tick};
}

test("双刀连舞示范按真实亮窗接七次，冷却照常且终舞必须命中",()=>{
 const {g,d,w,action,tick}=practice();
 const before=JSON.stringify([g.s.arsenal,g.s.forge217.hits,g.s.xp,g.s.coins]);
 assert.equal(action("dance"),false);
 assert.ok(action("weapon1")&&action("dance"));
 assert.equal(dojo.speed(g),.5);
 assert.equal(d.unlimited,false);
 const order=[],command=g.command.bind(g);
 g.command=(name,...args)=>{
  if(order.length){
   assert.ok(w.open);
   assert.equal(w.count,order.length-1);
   if(order.length===4)assert.ok(g.flow241.cd[4]>0);
  }
  order.push(name);
  return command(name,...args);
 };
 let n=0;
 while(d.demo&&n++<1200)tick();
 assert.deepEqual(order,["flow0","attack","flow1","attack","flow0","attack","flow1","attack","flow3"]);
 assert.equal(d.demo,false);
 assert.equal(dojo.speed(g),1);
 assert.ok(d.closedDance&&d.ledger[7]>0&&g.flow241.cd[7]>0);
 assert.equal(w.last,7);
 assert.equal(w.best,7);
 assert.equal(w.count,0);
 assert.equal(d.total,g.arena.stats.totalDamage);
 assert.equal(JSON.stringify([g.s.arsenal,g.s.forge217.hits,g.s.xp,g.s.coins]),before);
 assert.ok(action("reset"));
 assert.ok(d.dance&&!d.closedDance&&!d.demo);
 assert.equal(w.best,0);
 tick(160);
 assert.equal(order.length,9);
});

test("双刀木桩空挥不会续连；普通示范与进阶示范可以互换或中止",()=>{
 const {g,d,w,action,tick}=practice();
 action("weapon1");
 action("dance");
 g.mobs[0].x+=640;
 tick(440);
 assert.equal(d.demo,false);
 assert.equal(w.best,0);
 assert.equal(d.danceStep,1);
 assert.equal(d.closedDance,false);
 action("dance");
 tick(149);
 assert.ok(w.best>0);
 action("clear");
 assert.ok(!d.demo&&!w.count&&!w.best);
 action("dance");
 tick(64);
 action("demo");
 assert.ok(d.demo&&!d.dance);
 tick(560);
 assert.equal(d.count,1);
 assert.equal(d.demo,false);
 action("dance");
 tick(74);
 action("dance");
 assert.ok(!d.demo&&d.dance);
 action("weapon2");
 assert.ok(!d.dance&&!action("dance"));
 action("waves");
 assert.equal(action("dance"),false);
 assert.equal(g.arena.dojo241,undefined);
});
