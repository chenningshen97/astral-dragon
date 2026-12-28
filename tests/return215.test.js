import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh, parseSave } from "../js/story.js";
import { ports, nearestStop } from "../js/roads211.js";
import { exitToward, walk } from "../js/world.js";
import { FIXED_DT } from "../js/perf.js";

function visit(zone, stage=11) {
  const s = Object.assign(fresh(), {stage, zone, level:63, hp:1000, bay:true});
  const panels = [];
  const g = new Game(s, (event,...args) => {
    if (event === "panel") panels.push(args);
  });
  const gate = g.objects.find(o => o.trail);
  const land = () => Object.assign(g.p, {x:gate.x,y:gate.y});
  return {g,s,gate,land,panels};
}
function finish(g) {
  for (let i=0; i<2000 && g.path.length; i++) g.tick(FIXED_DT);
  assert.equal(g.path.length,0);
  assert.equal(g.target,null);
}

test("十二个野外与云境出口 · F 落在当前区域的图上原点，不经过小镇、不补血",()=>{
  for (let z=1; z<=12; z++) {
    const {g,s,gate,land,panels} = visit(z);
    assert.equal(gate.id,exitToward(z,0));
    assert.equal(g.objects.filter(o=>o.trail).length,1);
    assert.equal(gate.trail.label,z<7?"铃谷原野":"云海六境");
    assert.ok(walk(z,gate.trail.x,gate.trail.y));
    land();
    assert.equal(g.nearby(),gate);
    assert.equal(g.primarySite(),gate.trail);
    const before=JSON.stringify(s);
    g.interact();
    assert.deepEqual(panels,[["overland","zone"+z]]);
    const port=ports[panels[0][1]];
    assert.equal(port.index,z);
    assert.equal(port.layer,Number(z>=7));
    assert.equal(JSON.stringify(s),before);
    const {x,y,layer}=port;
    s.trail.position={x,y,layer};
    const restored=parseSave(JSON.stringify(s));
    assert.equal(restored.zone,z);
    assert.equal(nearestStop(restored.trail.position,0),port);
    assert.equal(restored.hp,s.hp);
  }
});

test("点击出口 · 走到路口再返回，路标刷新不丢目的地，普通怪靠近不截断归途",()=>{
  for (let z=1; z<=12; z++) {
    const {g,s,gate,panels} = visit(z);
    if (z===1) assert.ok(g.inCombat());
    g.go(g.primarySite(gate));
    assert.deepEqual(panels,[]);
    g.refresh();
    finish(g);
    assert.deepEqual(panels,[["overland","zone"+z]]);
    assert.equal(s.zone,z);
    assert.equal(g.nearby()?.id,gate.id);
  }
  const {g,gate,panels}=visit(3);
  g.go(g.primarySite(gate));
  g.tick(FIXED_DT,{x:1});
  assert.equal(g.path.length,0);
  assert.deepEqual(panels,[]);
});

test("E 近路保留旧目的地，追踪任务跨区时不打开大地图",()=>{
  for (let z=1; z<=12; z++) {
    const {g,s,gate,land,panels} = visit(z);
    land();
    g.interact(gate);
    assert.equal(s.zone,z===2?1:0);
    assert.deepEqual(panels,[]);
  }
  const {g,s,panels}=visit(3,0);
  g.guide();
  finish(g);
  assert.equal(s.zone,0);
  assert.equal(g.nearby()?.id,"mira");
  assert.deepEqual(panels,[]);
});

test("双路口校验真实距离、当前地图和挑战锁，不能用旧坐标或中途开始的挑战脱战",()=>{
  const {g,s,gate,panels}=visit(3);
  g.interact({...gate.trail,x:g.p.x,y:g.p.y});
  assert.deepEqual(panels,[]);
  assert.equal(g.path.length,0);
  g.load(4);
  const next=g.objects.find(o=>o.trail);
  Object.assign(g.p,{x:next.x,y:next.y});
  g.interact(gate.trail);
  g.interact(gate);
  assert.deepEqual(panels,[]);
  assert.equal(s.zone,4);
  for (const blocker of ["ko","arena","trial","evoTrial","traverse2","duel","nian","crossing","run199","parade","room2"]) {
    const trip=visit(1);
    trip.g.go(trip.gate.trail);
    trip.land();
    trip.g[blocker]=true;
    trip.g.interact(trip.g.target);
    trip.g.interact(trip.gate);
    assert.equal(trip.g.target,null,blocker);
    assert.equal(trip.s.zone,1,blocker);
    assert.deepEqual(trip.panels,[],blocker);
  }
  const boss=visit(2,8);
  boss.land();
  boss.g.interact();
  boss.g.interact(boss.gate);
  assert.equal(boss.s.zone,2);
  assert.deepEqual(boss.panels,[]);
});
