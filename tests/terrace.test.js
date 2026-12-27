import assert from "node:assert/strict";
import test from "node:test";
import { catchFish, fullNet } from "../js/fishing.js";
import { fresh, needsMigration, parseSave } from "../js/story.js";
import { visitWild } from "../js/wild.js";
import {
  createTerrace, sanitizeTerrace, terraceAction, terraceReady, terraceFlowerReady,
  terraceMailReady, terraceVisitors, terraceDeadline, terracePage, tickTerrace,
} from "../js/terrace.js";

const load = s => parseSave(JSON.stringify(s));
function act(s, cmd, now = 1000) {
  const out = terraceAction(s,cmd,now);
  assert.ok(out.ok, cmd + " -> " + out.msg);
}
function reject(s,cmd,now = 1000) {
  const copy = JSON.stringify(s);
  assert.equal(terraceAction(s,cmd,now).ok,false,String(cmd));
  assert.equal(JSON.stringify(s),copy);
}
function openWelcome(s) {
  act(s,"open:welcome");
  act(s,"claim:welcome");
  act(s,"back");
}

test("A 1.7 cottage keeps its plots, records, dragon, pantry and all fish across the upgrade", () => {
  const older = fresh();
  older.fish = [3,0,0,1,5];
  older.cottage.dragon = { level: 2, feeds: 3, startedAt: null, readyAt: 0, warmedAt: null };
  older.cottage.pantry.mint = 45;
  older.cottage.plots[0] = {crop:"berry",plantedAt:1000,readyAt:37000,watered:false};
  delete older.life;
  assert.ok(needsMigration(JSON.stringify(older)));
  const migrated = load(older);
  assert.deepEqual(migrated.fish,older.fish);
  assert.deepEqual(migrated.cottage,older.cottage);
  assert.deepEqual(migrated.life.terrace,createTerrace());
  assert.equal(needsMigration(JSON.stringify(migrated)),false);
  act(migrated,"stock:4");
  assert.equal(load(migrated).life.terrace.tank[0],4);
  assert.deepEqual(fresh().life.terrace,createTerrace());
});

test("Malformed terrace data cannot invent species, duplicate residents, unlock mail or shorten timers", () => {
  const s = fresh();
  s.fish[1] = 1;
  const raw = {
    tank:[1,1,4], fedAt:-1, meals:1.2, chosenFlower:15,
    album:[1,false,true,true], flowers:[{type:4},{type:2,plantedAt:-10},{type:1,plantedAt:300,readyAt:300,watered:true}],
    claimed:["welcome","welcome","unknown"],read:{},activeLetter:"unknown",
  };
  const t = sanitizeTerrace(raw,s);
  assert.deepEqual(t.tank,[1,-1,-1]);
  assert.deepEqual(t.flowers,[null,null,{type:1,plantedAt:300,readyAt:27300,watered:true}]);
  assert.deepEqual(t.album,[false,false,true]);
  assert.deepEqual(t.claimed,["welcome"]);
  assert.deepEqual(t.read,["welcome"]);
  assert.equal(t.activeLetter,null);
  assert.equal(t.fedAt,null);
  assert.equal(t.meals,0);
  assert.equal(t.chosenFlower,0);
  assert.deepEqual(sanitizeTerrace(123),createTerrace());
});

test("Stock, replace and feed only discovered fish without spending fresh fish meals or losing the blessing", () => {
  const s=fresh();
  openWelcome(s);
  reject(s,"feed");
  reject(s,"stock:4");
  for (const [pier,position] of [[0,32],[0,43],[1,43],[2,43],[1,50]]) catchFish(s,pier,position);
  assert.ok(fullNet(s));
  const caught=[...s.fish], meals=s.meals;
  for (const id of [0,2,3]) act(s,"stock:"+id);
  reject(s,"stock:0");
  reject(s,"stock:4");
  reject(s,"take:1");
  act(s,"take:2");
  act(s,"stock:4");
  act(s,"feed",0);
  assert.equal(terraceDeadline(s,0),30000);
  const resumed=load(s);
  reject(resumed,"feed",29999);
  act(resumed,"feed",30000);
  assert.equal(terraceMailReady(resumed),false);
  act(resumed,"feed",60000);
  assert.ok(terraceReady(resumed,60000));
  act(resumed,"open:tide");
  act(resumed,"claim:tide");
  assert.equal(resumed.cottage.pantry.mint,4);
  assert.equal(resumed.meals,meals);
  assert.deepEqual(resumed.fish,caught);
  assert.deepEqual(resumed.life.terrace.tank,[0,4,3]);
  assert.ok(fullNet(resumed));
});

test("Flowers grow offline, attract distinct visitors, stay after pressing and support replanting", () => {
  const s=fresh();
  openWelcome(s);
  assert.equal(terraceReady(s),false);
  act(s,"plant:0:0",0);
  reject(s,"plant:0:0",0);
  act(s,"water:0",500);
  reject(s,"water:0");
  assert.equal(terraceDeadline(s,500),18000);
  for (const id of [1,2]) {
    act(s,"seed:"+id,0);
    act(s,"plant:"+id+":"+id,0);
  }
  const later=load(s);
  assert.equal(terraceVisitors(later,17999),0);
  assert.equal(terraceFlowerReady(later,17999),false);
  reject(later,"press:0",17999);
  reject(later,"replace:0:2",18000);
  assert.ok(terraceFlowerReady(later,18000));
  assert.equal(terraceVisitors(later,18000),1);
  assert.equal(terraceVisitors(later,54000),3);
  assert.equal(terraceVisitors(later,72000),15);
  assert.equal(terraceDeadline(later,72000),Infinity);
  for (const id of [0,1,2]) act(later,"press:"+id,72000);
  assert.equal(terraceVisitors(later,72000),15);
  reject(later,"press:0",72000);
  assert.equal(terraceFlowerReady(later,72000),false);
  assert.ok(terraceMailReady(later));
  act(later,"open:garden",72000);
  act(later,"claim:garden",72000);
  assert.equal(later.companion.gifts.star_berry,1);
  act(later,"replace:0:2",73000);
  assert.equal(terraceVisitors(later,73000),6);
  assert.equal(terraceVisitors(later,159000),6);
  assert.deepEqual(load(later).life.terrace.album,[true,true,true]);
  assert.deepEqual(later.cottage.pantry,s.cottage.pantry);
});

test("The first flower bookmark makes a wild animal friendlier. Adoption and completed wishes unlock letters", () => {
  const s=fresh();
  s.stage=7;
  act(s,"plant:0:0");
  act(s,"press:0",37000);
  assert.equal(visitWild(s,"fox","hello"),"hello");
  assert.equal(s.life.wild.fox.bond,2);
  assert.equal(visitWild(s,"fox2","play:0"),"play");
  assert.equal(visitWild(s,"fox2","feed"),"feed");
  reject(s,"open:paw");
  assert.equal(visitWild(s,"fox2","adopt"),"adopt");
  act(s,"open:paw");
  act(s,"claim:paw");
  assert.equal(s.cottage.pantry.berry,5);
  reject(s,"open:wish");
  s.life.wild.wishes=1;
  act(s,"open:wish");
  act(s,"claim:wish");
  assert.equal(s.companion.gifts.bell_feather,1);
});

test("Letters reflect actual companion progress, are re-readable and grant each gift exactly once", () => {
  const s=fresh();
  reject(s,"open:foxtail");
  reject(s,"claim:welcome");
  openWelcome(s);
  assert.equal(s.cottage.pantry.berry,5);
  s.stage=3;
  act(s,"open:foxtail");
  reject(s,"claim:welcome");
  act(s,"claim:foxtail");
  assert.equal(s.companion.gifts.honey_cake,2);
  reject(s,"open:gate");
  s.stage=7;
  s.companion.gifts.dew_tea=999;
  act(s,"open:gate");
  reject(s,"claim:gate");
  assert.ok(terraceMailReady(s));
  const resumed=load(s);
  resumed.companion.gifts.dew_tea=998;
  act(resumed,"claim:gate");
  assert.equal(resumed.companion.gifts.dew_tea,999);
  assert.equal(terraceMailReady(resumed),false);
  act(resumed,"open:foxtail");
  assert.match(terracePage(resumed,"mail"),/已收下/);
  reject(resumed,"claim:foxtail");
  reject(load(resumed),"claim:foxtail");
  assert.equal(resumed.companion.gifts.honey_cake,2);
  resumed.bonds[1]=5;
  assert.ok(terraceMailReady(resumed));
  act(resumed,"open:duet");
  reject(resumed,"claim:duet");
  resumed.companion.gifts.dew_tea=997;
  act(resumed,"claim:duet");
});

test("The terrace renders actions and countdowns purely; invalid commands are inert", () => {
  const s=fresh();
  for(const cmd of [null,{}, "fake", "take:8","stock:-1","plant:0:1","plant:4:0","seed:a","plant:2:2:3","water:3","press:9","open:constructor","claim:welcome:x","back:"])
    reject(s,cmd);
  reject(s,"plant:0:0",NaN);
  act(s,"plant:0:0");
  const initial=JSON.stringify(s);
  assert.match(terracePage(s,"flowers",2000),/data-until="37000">35 秒/);
  assert.match(terracePage(s,"flowers",37000),/可制花签/);
  assert.doesNotMatch(terracePage(s,"flowers",37000),/data-action/);
  assert.match(terracePage(s,"tank"),/pier2/);
  assert.match(terracePage(s,"mail"),/terrace:open:welcome/);
  const label={dataset:{until:"37000"}};
  tickTerrace({querySelectorAll:()=>[label]},19000);
  assert.equal(label.textContent,"18 秒");
  assert.equal(JSON.stringify(s),initial);
});

test("Adopted friends roam independently of flowers without unlocking the shy fox early", () => {
  const s=fresh();
  s.life.wild.cat.adopted=true;
  assert.equal(terraceVisitors(s,0),4);
  act(s,"plant:0:0",0);
  act(s,"seed:1",0);
  act(s,"plant:1:1",0);
  assert.equal(terraceVisitors(s,54000),7);
  s.life.wild.fox.adopted=true;
  assert.equal(terraceVisitors(s,54000),15);
  assert.ok(!s.life.terrace.album.some(Boolean));
});

test("All eleven story letters can be read, claimed once, and kept for later", () => {
  const s=fresh(), t=s.life.terrace;
  s.stage=9;
  s.bonds=[5,5];
  s.cottage.dragon.level=1;
  s.echoes.won[3]=true;
  s.life.wild.wishes=1;
  s.life.wild.cat.adopted=true;
  t.album.fill(true);
  t.meals=3;
  const ids=Array.from(terracePage(s,"mail").matchAll(/data-action="terrace:open:([a-z]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,11);
  for(const id of ids) {
    act(s,"open:"+id);
    act(s,"claim:"+id);
    reject(s,"claim:"+id);
    act(s,"back");
  }
  assert.equal(terraceMailReady(s),false);
  assert.deepEqual(t.claimed,ids);
  assert.match(terracePage(s,"mail"),/信匣已满/);
});
