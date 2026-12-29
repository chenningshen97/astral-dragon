import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave,needsMigration} from "../js/story.js";
import {ports,path211,follow211,trailState,nearestStop} from "../js/roads211.js";
import {ancientReady,ancientState,journal,frontier,nextRelic,changeRoom,inRoom,beams,
    tablet,relics,west,east,gate,hollow,touchRelic,windRing,inWind,unlocked} from "../js/ancient218.js";
import {groundAncient,bridgeY} from "../js/ancientPlay218.js";

const light=(s,i)=>touchRelic(s,relics[s.ancient.room][i],0,true);
const reach=(s,r)=>{
 const a=s.ancient;
 for(let i=0;i<r;i++){
   for(let n=0;n<12&&frontier(a)===i;n++)
    assert.ok(touchRelic(s,nextRelic(a),0,true).ok);
   assert.equal(nextRelic(a),east);
   assert.ok(changeRoom(a,i+1));
 }
};
test("龙眠古境 · 旧版三槽原有 24 位足迹不变；第 25 位有独立路口，跨云海可达",()=>{
 for(const from of [ports.zone0,ports.zone12,ports.farm]){
  const p={...from},trip={path:path211(from,ports.ancient),step:1,wait:0};
  assert.equal(follow211(p,trip,5000),"done");
  assert.equal(nearestStop(p,34),ports.ancient);
 }
 const s=fresh();delete s.ancient;s.trail.visited=0xffffff;
 const raw=JSON.stringify(s);assert.ok(needsMigration(raw));
 const loaded=parseSave(raw);
 assert.deepEqual(loaded.ancient,ancientState());
 assert.equal(loaded.trail.visited,0xffffff);
 assert.equal(trailState({visited:1<<ports.ancient.index}).visited,1<<24);
 assert.equal(needsMigration(JSON.stringify(loaded)),false);
});
test("神木林 · 盏数不重复；树洞与外部场景隔离，秘藏仅可领一次",()=>{
 const s=fresh(),a=s.ancient,b=s.coins;
 assert.equal(changeRoom(a,1),false);
 assert.equal(light(s,3).ok,false);
 assert.ok(light(s,2).ok);assert.equal(light(s,2).ok,false);
 light(s,1);light(s,0);assert.equal(frontier(a),1);
 assert.ok(inRoom(a).includes(hollow));assert.equal(light(s,3).ok,false);
 a.hollow=true;assert.equal(nextRelic(a),relics[0][3]);
 assert.equal(light(s,3).ok,true);assert.equal(light(s,3).ok,false);
 assert.equal(nextRelic(a),west);assert.equal(s.coins,b+200);
 const restored=parseSave(JSON.stringify(s));
 assert.equal(restored.ancient.hollow,true);assert.equal(light(restored,3).ok,false);
});
test("地城 · 只锁定连续接通的棱镜，来回切换房间仍能继续对光",()=>{
 const s=fresh();reach(s,1);
 const a=s.ancient;
 light(s,2);light(s,2);
 assert.equal(nextRelic(a),relics[1][0]);assert.ok(light(s,0).ok);
 assert.equal(light(s,0).ok,false);
 assert.equal(changeRoom(a,0),true);assert.equal(changeRoom(a,2),false);assert.ok(changeRoom(a,1));
 for(let n=0;n<3;n++)light(s,1);
 assert.deepEqual(a.lens,beams);assert.equal(frontier(a),2);
 assert.ok(light(s,3).ok);assert.equal(s.spirits.gear[2],true);
 assert.equal(parseSave(JSON.stringify(s)).spirits.gear[2],true);
});
test("古道 · 风环按键窗口与画面一致，未铺的桥无法强行穿过，减弱特效可稳定过桥",()=>{
 const s=fresh();reach(s,2);
 const a=s.ancient,p={};
 const blocked=()=>{groundAncient(a,p,1460,100);assert.ok(p.x<1350);assert.ok(p.y>=bridgeY(p.x)-68);};
 blocked();
 const first=nextRelic(a);
 assert.equal(inWind(windRing(0,0),false),false);
 assert.equal(touchRelic(s,first,0,false).ok,false);
 assert.equal(touchRelic(s,first,1.27,false).ok,true);blocked();
 assert.equal(light(s,2).ok,false);assert.ok(light(s,1).ok);blocked();
 assert.ok(light(s,2).ok);groundAncient(a,p,1400,522);assert.deepEqual(p,{x:1400,y:522});
 assert.ok(light(s,3).ok);assert.equal(light(s,3).ok,false);
});
test("四灵 · 先读遗书，顺序错误要重新唤醒；秘宝和传送不会越过试炼",()=>{
 const s=fresh();reach(s,3);const a=s.ancient;
 assert.equal(nextRelic(a),tablet);assert.equal(light(s,0).ok,false);
 assert.ok(touchRelic(s,tablet,0).ok);light(s,0);light(s,1);
 assert.equal(a.verse,0);assert.equal(ancientReady(s),false);
 for(const id of [0,2,1,3])assert.ok(light(s,id).ok);
 assert.equal(ancientReady(s),true);assert.equal(unlocked(a,4),false);
 assert.ok(light(s,4).ok);assert.ok(s.spirits.gear[3]);
 assert.ok(changeRoom(a,4));assert.equal(nextRelic(a),gate);
 assert.ok(unlocked(a,4));assert.ok(changeRoom(a,0));assert.ok(changeRoom(a,4));
 assert.equal(light(s,4).ok,false);
});
test("古境探索手记 · 四处秘藏、五地足迹、四枚守印与征服古龙分别记分",()=>{
 const s=fresh();reach(s,4);const a=s.ancient;
 assert.deepEqual(journal(s),{visits:5,seals:4,chests:0,win:false,percent:64});
 for(let i=0;i<4;i++){
  changeRoom(a,i);a.hollow=i===0;
  assert.ok(light(s,i===3?4:3).ok);a.hollow=false;
 }
 assert.equal(journal(s).percent,92);
 s.sky.battle.eclipse.wins=1;
 assert.equal(journal(s).percent,100);
 assert.deepEqual(parseSave(JSON.stringify(s)).ancient,a);
 const bad=ancientState({...a,lit:8,room:4,seen:0xffffffff,hollow:true});
 assert.deepEqual(bad,ancientState());
});
