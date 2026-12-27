import test from "node:test";
import assert from "node:assert/strict";
import { canFly, chapters, festivalState, land, launch, makeWish } from "../js/festival.js";
import { Flight } from "../js/flight.js";
import { backupKey, fresh, key, needsMigration, parseSave, preserveOriginal } from "../js/story.js";
import { terraceAction } from "../js/terrace.js";
import { cottageAction } from "../js/cottage.js";

const saved=JSON.stringify;
const load=s=>parseSave(saved(s));

// Fly with directional input only. Do not manufacture a medal or skip the
// timer: the same Flight instance must be launched, completed and redeemed.
function pilot(f,upper=true) {
  const keys={x:0,y:0,dash:false};
  for(let tick=0;tick<120*f.duration && !f.done;tick++) {
    if(tick%20===0) {
      keys.y=0;
      for(let i=f.first;i<f.last;i++) {
        const o=f.points[i];
        if(o.kind==="thorn" || o.kind==="wind" || o.branch===(upper?1:-1) ||
           o.x<f.x+f.speed*.1 || o.x>1280) continue;
        if(Math.abs(o.y-f.y)>20) keys.y=Math.sign(o.y-f.y);
        break;
      }
    }
    f.step(keys);
  }
  assert.ok(f.done && f.won);
  return f;
}

test("Three real flights unlock in order, award once, and persist both finale choices",()=>{
  let s=fresh();
  const coins=s.coins, ore=s.ore, other=structuredClone(s.life);
  assert.equal(makeWish(s,1),false);
  for(let j=0;j<chapters.length;j++) {
    assert.equal(canFly(s,j),true);
    assert.equal(canFly(s,j+1),false);
    const f=launch(s,j,0,j+13);
    assert.equal(land(s,f),null);
    pilot(f);
    const receipt=land(s,f);
    assert.deepEqual(receipt,{first:true,record:true,coins:chapters[j].coins,ore:chapters[j].ore});
    assert.equal(s.festival.clears,j+1);
    assert.equal(s.festival.medals[j],f.rank);
    assert.equal(s.festival.best[j],f.score);
    assert.equal(s.festival.equipped,true);
    if(j<2) assert.equal(makeWish(s,2),false);
    const before=saved(s);
    assert.equal(land(s,f),null);
    assert.equal(saved(s),before);
    s=load(s);
    assert.equal(s.festival.medals[j],"S");
    assert.equal(s.festival.best[j],f.score);
    assert.equal(needsMigration(saved(s)),false);
  }
  assert.equal(s.coins,coins+48+72+108);
  assert.equal(s.ore,ore+1+2+3);
  for(const id of [0,3,"1",false,NaN]) assert.equal(makeWish(s,id),false);
  for(const id of [1,2]) {
    assert.equal(makeWish(s,id),true);
    s=load(s);
    assert.equal(s.festival.wish,id);
    assert.equal(s.festival.equipped,true);
  }
  assert.deepEqual(s.life,other,"Festival wishes should not consume meteor wishes");
});

test("Locked routes and unavailable supplies cost nothing, real starts consume exactly one",()=>{
  const s=fresh(),inventory=s.cottage.pantry, raw=saved(s);
  for(const route of [1,2,3,-1,"0",.5,null]) assert.equal(launch(s,route,1),null);
  for(const boost of [-1,3,"1",.1,null]) assert.equal(launch(s,0,boost),null);
  assert.equal(saved(s),raw);
  const first=launch(s,0,2);
  assert.equal(first.boost,2);
  assert.equal(inventory.mint,0);
  assert.equal(launch(s,0,2),null);
  assert.equal(inventory.mint,0);
  const snapshot=saved(s);
  for(let i=0;i<first.duration*120;i++) first.step({x:0,y:0,dash:false});
  assert.ok(first.done && !first.won);
  assert.equal(land(s,first),null);
  assert.equal(land(s,first),null);
  assert.equal(saved(s),snapshot);
  assert.equal(canFly(s,1),false);
  const next=launch(s,0,1);
  assert.equal(next.hearts,6);
  assert.equal(inventory.berry,1);
  pilot(next);
  assert.ok(land(s,next));
  assert.equal(land(s,next),null);
  assert.equal(load(s).cottage.pantry.berry,1);
  assert.equal(load(s).cottage.pantry.mint,0);
});

test("An unfinished, foreign or copied run cannot be cashed in on any other profile",()=>{
  const s=fresh(), b=load(s), c=fresh();
  const bBefore=saved(b), cBefore=saved(c);
  const f=launch(s,0);
  const previous=saved(s);
  for(const obj of [null,{},new Flight(0),{done:true,won:true,stars:300,score:2000}])
    assert.equal(land(s,obj),null);
  assert.equal(land(s,f),null);
  pilot(f);
  assert.equal(land(s,{...f}),null);
  assert.equal(land(b,f),null);
  assert.equal(land(c,f),null);
  assert.equal(saved(s),previous);
  assert.ok(land(s,f));
  assert.equal(land(b,f),null);
  assert.ok(canFly(s,1));
  for(const [untouched,before] of [[b,bBefore],[c,cBefore]]) {
    assert.equal(saved(untouched),before);
    assert.equal(canFly(untouched,1),false);
  }
});

test("Repeated flights keep the best score, strongest medal, and manual lamp setting",()=>{
  const s=fresh();
  const a=pilot(launch(s,0),false);
  assert.equal(a.rank,"A");
  assert.ok(land(s,a).first);
  s.festival.equipped=false;
  const b=pilot(launch(s,0));
  assert.equal(b.rank,"S");
  assert.ok(b.score>a.score);
  assert.deepEqual(land(s,b),{first:false,record:true,coins:12,ore:0});
  assert.deepEqual(land(s,pilot(launch(s,0),false)),{first:false,record:false,coins:6,ore:0});
  const savedState=load(s).festival;
  assert.deepEqual(savedState.medals,["S","",""]);
  assert.deepEqual(savedState.best,[b.score,0,0]);
  assert.equal(savedState.clears,3);
  assert.equal(savedState.equipped,false);
});

test("Rewards saturate at the existing save limit without invalidating progression",()=>{
  const s=fresh();
  s.coins=1e14-4;
  s.ore=1e14;
  assert.deepEqual(land(s,pilot(launch(s,0))),{first:true,record:true,coins:4,ore:0});
  assert.equal(s.coins,1e14);
  assert.equal(s.ore,1e14);
  const reloaded=load(s);
  assert.ok(canFly(reloaded,1));
  const repeat=land(reloaded,pilot(launch(reloaded,0)));
  assert.equal(repeat.coins,0);
  assert.equal(repeat.ore,0);
  assert.equal(load(reloaded).festival.clears,2);
});

test("Malformed flight data cannot unlock routes out of order or bypass the finale",()=>{
  for(const bad of [null,"S",false,{}, {medals:"SSS",wish:1,equipped:true}])
    assert.deepEqual(festivalState(bad),festivalState());
  const s=fresh();
  s.festival={medals:["B","C","S"],best:[-4,99,1200],clears:-2,wish:2};
  const clean=load(s);
  assert.deepEqual(clean.festival,{medals:["B","",""],best:[0,0,0],clears:1,equipped:true,wish:0});
  assert.equal(canFly(clean,2),false);
  assert.equal(makeWish(clean,1),false);
  assert.deepEqual(festivalState({medals:["S","A","B"],best:[NaN,3.5,1e16],clears:Infinity,wish:5}),
    {medals:["S","A","B"],best:[0,0,0],clears:3,equipped:true,wish:0});
});

function previousStory() {
  const s=fresh();
  delete s.festival;
  s.level=9;s.coins=325;s.fish=[1,2,3,4,5];
  s.life.outfit={hair:2,dress:1,wings:1,weapon:2};
  s.cottage.pantry.melon=7;
  const now=1700000000000;
  for(const cmd of ["plant:8:melon","water:8","warm"])
    assert.ok(cottageAction(s,cmd,now).ok);
  for(const cmd of ["stock:4","feed","plant:0:0","water:0","open:welcome","claim:welcome"])
    assert.ok(terraceAction(s,cmd,now).ok);
  return s;
}

test("Loading 1.7.5 adds only festival state, retaining the ninth crop, letters, fish and wardrobe",()=>{
  const old=previousStory();
  const raw=saved(old);
  assert.ok(needsMigration(raw));
  const upgraded=parseSave(raw);
  assert.deepEqual(upgraded,{...old,festival:festivalState()});
  assert.equal(needsMigration(saved(upgraded)),false);
  assert.deepEqual(load(upgraded),upgraded);
  const other=parseSave(raw);
  land(upgraded,pilot(launch(upgraded,0)));
  assert.deepEqual(other.festival,festivalState());
  assert.deepEqual(other.life,old.life);
});

test("Re-upgrades after rollback preserve distinct originals per slot and stop on quota errors",()=>{
  const data=new Map();
  const store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  const old=previousStory();
  const raw=saved(old);
  for(const slot of [1,2,3]) {
    const backup=backupKey(slot);
    data.set(key(slot),raw);
    const beforeHome=saved({...old,cottage:undefined,echoes:undefined,life:undefined});
    const beforeFarm=saved({...old,life:undefined,cottage:{
      ...old.cottage,plots:old.cottage.plots.slice(0,3),pantry:{berry:2,wheat:1,mint:1},
    }});
    const first=saved({...JSON.parse(beforeHome),coins:slot*50});
    const changed=saved({...old,coins:slot});
    for(const val of [first,beforeHome,beforeFarm,raw,changed,changed,raw,first]) {
      assert.equal(needsMigration(val),true);
      preserveOriginal(store,slot,val);
      const migrated=parseSave(val);
      assert.equal(needsMigration(saved(migrated)),false);
      assert.deepEqual(migrated.festival,festivalState());
    }
    assert.equal(data.get(backup),first);
    assert.equal(data.get(backup+".pre170"),beforeHome);
    assert.equal(data.get(backup+".pre175"),beforeFarm);
    assert.equal(data.get(backup+".pre180"),raw);
    assert.equal(data.get(backup+".pre180.1"),changed);
    assert.equal(data.get(backup+".pre180.2"),undefined);
    assert.equal(data.get(key(slot)),raw);
    const before=new Map(data);
    assert.throws(()=>preserveOriginal({...store,setItem(){throw Error("quota");}},slot,
      saved({...old,coins:slot+10})),/quota/);
    assert.deepEqual(data,before);
  }
});
