import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave,stats} from "../js/story.js";
import {nearestStop,ports,snap211,path211,follow211,dist211} from "../js/roads211.js";
import {day21} from "../js/calendar21.js";
import {
 tracks217,reach217,drawLots217,wanderState217,resolve217,album217,
 findInterest217,wares217,verse217,parry217
} from "../js/wander217.js";

const reload=s=>parseSave(JSON.stringify(s));
const freshTrip=()=>{
 const s=fresh();
 s.wander217=wanderState217(null,day21(s),54);
 return s;
};
const get=(s,kind)=>drawLots217(s).find(e=>e.kind===kind);
function follow(s,kind){
 let e=get(s,kind);
 while(e.step+1<e.steps){
  const old=e;
  assert.equal(resolve217(s,e,e,"trace").part,"trace");
  assert.ok(!resolve217(s,e,e,"trace").ok);
  e=get(s,kind);
  assert.equal(e.step,old.step+1);
  assert.ok(dist211(e,old)>35);
 }
 return e;
}

test("旅途奇遇 · 24 处线索在道路上，可以从两层地图寻路且不挡入口",()=>{
 for(const [i,r] of tracks217.entries())for(let j=1;j<7;j+=2){
  const e={layer:i<6?0:1,x:r[j],y:r[j+1]};
  assert.ok(snap211(e.layer,e.x,e.y).offset<.001);
  assert.equal(nearestStop(e,34+reach217),null);
  for(const start of [ports.zone0,ports.zone12]){
   const p={...start},trip={path:path211(start,e),step:1};
   assert.equal(follow211(p,trip,1e5),"done");
   assert.equal(p.layer,e.layer);
   assert.ok(dist211(p,e)<.001);
  }
 }
});

test("旅途奇遇 · 兼容旧存档、清理异常记录；每天洗牌，未完成的追踪线索跨日保留",()=>{
 const s=freshTrip();delete s.wander217;
 assert.equal(album217(s),0);
 const saved=reload(s),all=drawLots217(saved);
 assert.equal(all.length,8);
 assert.equal(new Set(all.map(e=>e.route)).size,8);
 assert.deepEqual(drawLots217(reload(saved)),all);
 const fox=get(saved,"fox"),camp=get(saved,"camp");
 assert.ok(resolve217(saved,fox,fox,"trace").ok);
 assert.ok(resolve217(saved,camp,camp,"tea").ok);
 saved.wander217.lead=4;
 const before=drawLots217(saved);
 saved.cottage.offset+=240;
 const next=reload(saved),after=drawLots217(next);
 assert.equal(next.wander217.day,2);
 assert.equal(new Set(after.map(e=>e.route)).size,8);
 assert.deepEqual(after[0],before[0]);
 assert.deepEqual(after[3],before[3]);
 assert.equal(after[5].born,2);
 assert.equal(after[5].done,false);
 assert.ok(!resolve217(next,camp,camp,"tea").ok);
 assert.equal(album217(next),1);
 const bad=wanderingBad();
 assert.equal(bad.album,0);assert.equal(bad.lead,0);
 assert.equal(new Set(bad.cards.map(q=>q.route)).size,8);
 assert.ok(bad.cards.every(q=>q.born===2&&q.step===0));
 function wanderingBad(){
  return wanderState217({day:2,seed:-1,lead:NaN,album:1024,cards:[
   {route:2,born:2,step:-3},{route:2,born:2,step:1e6},{route:-2,born:4},null
  ]},2,1);
 }
});

test("旅途奇遇 · 宠物仅提示附近同层未完成的线索，不能远程调查或重复领奖",()=>{
 const s=freshTrip(),all=drawLots217(s),e=all[3];
 assert.ok(findInterest217(all,e).danger);
 assert.ok(findInterest217(all,all[1]).treasure);
 assert.equal(findInterest217([e],{...e,x:e.x+181}),null);
 const far={...e,layer:1-e.layer};
 assert.equal(findInterest217([e],far),null);
 assert.ok(!resolve217(s,e,far,"trace").ok);
 assert.ok(!resolve217(s,e,{...e,y:e.y+reach217+1},"trace").ok);
 assert.ok(!resolve217(s,e,e,"parried").ok);
 const battle=follow(s,"dragon");
 assert.ok(resolve217(s,battle,battle,"parried").ok);
 assert.ok(!resolve217(s,battle,battle,"parried").ok);
 assert.equal(findInterest217(drawLots217(s),battle,0),null);
 assert.equal(s.ore,3);
 assert.equal(s.dragon.materials.moonscale,1);
 for(let i=0;i<3;i++){
  const gap=1.66-.13*i;
  for(const u of [.1,.48,.9,.97,1.2])assert.equal(parry217(gap*u,i).ready,false);
  for(const u of [.58,.71,.81,1.62])assert.equal(parry217(gap*u,i).ready,true);
 }
});

test("旅途奇遇 · 八件奇遇可以全部完成，图鉴、装备和牧场奖励随存档保留",()=>{
 const s=freshTrip();
 s.hp=1;
 for(const [kind,cmd] of [
  ["fox","bless"],["meteor","split"],["merchant","gear"],["dragon","parried"],
  ["rainbow","open"],["camp","meal"],["ruin","poem"],["rescue","save"]
 ]){
  const e=follow(s,kind);
  assert.ok(!resolve217(s,e,e,"invalid").ok);
  const action=cmd==="poem"?verse217(e).slice(1).join(""):cmd;
  assert.equal(resolve217(s,e,e,action).part,"done");
  assert.ok(!resolve217(s,e,e,action).ok);
 }
 const x=reload(s);
 assert.equal(album217(x),8);
 assert.ok(drawLots217(x).every(e=>e.done));
 assert.equal(x.gear.bag.length,2);
 assert.ok(x.gear.bag.every(g=>g.rarity>=2));
 assert.equal(x.cottage.acre.herd[3].owned,true);
 assert.equal(x.cottage.pantry.berry,0);
 assert.equal(x.potions,4);
 assert.equal(x.hp,stats(x).max);
 assert.equal(x.ore,10);
 assert.equal(x.dragon.materials.starlight,3);
 assert.equal(x.coins,65);
 x.cottage.offset+=240;
 assert.ok(drawLots217(x).every(e=>!e.done));
 assert.equal(album217(x),8);
 const duck=get(x,"rescue");
 assert.ok(resolve217(x,duck,duck,"save").ok);
 assert.equal(x.cottage.acre.herd[3].love,10);
});

test("旅途奇遇 · 货郎不能重复扣款，家具与代播的巨种可以保存，背包满时发到信箱",()=>{
 const s=freshTrip(),e=get(s,"merchant");
 const [gear,item,seed]=wares217(e);
 s.coins=0;
 assert.ok(!resolve217(s,e,e,"gear").ok);
 s.coins=999;
 s.cottage.owned.push(item.item.id);
 assert.ok(!resolve217(s,e,e,"piece").ok);
 s.cottage.owned.pop();
 const garden=reload(s),shop=reload(s);
 assert.ok(resolve217(shop,e,e,"piece").ok);
 assert.ok(reload(shop).cottage.owned.includes(item.item.id));
 assert.equal(shop.coins,999-item.price);
 assert.ok(resolve217(garden,e,e,"seed").ok);
 assert.equal(garden.coins,999-seed.price);
 const plot=reload(garden).cottage.plots[0];
 assert.equal(plot.crop,seed.item.id);
 assert.equal(plot.grade,2);assert.equal(plot.watered,true);
 s.gear.bag=Array.from({length:200},(_,j)=>({id:"x"+j}));
 assert.ok(resolve217(s,e,e,"gear").ok);
 assert.equal(s.gear.mailbox.length,1);
 assert.equal(s.gear.mailbox[0].slot,gear.item.id);
 assert.equal(s.coins,999-gear.price);
});
