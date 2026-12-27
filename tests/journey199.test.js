import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { backupKey, fresh, needsMigration, parseSave, preserveOriginal } from "../js/story.js";
import { dist, route, spawns, walk } from "../js/world.js";
import { bitFor, canWarp, chime, countRegion, odysseyState, REGIONS, visitor } from "../js/travel.js";
import {
  abandon, chooseBlessing, drawRooms, expeditionHit, followTrail, purchase,
  startRun, takeRelic, tickRun, weatherGift, inSeal, lordCast, SEALS,
} from "../js/expedition.js";
import { weatherAt } from "../js/weather.js";

const dt = 1 / 120;
const reload = s => parseSave(JSON.stringify(s));
const region = z => new Game(Object.assign(fresh(), {zone:z}));
function site(g, road) {
  const point = g.objects.find(o => o.road === road);
  assert.ok(point, "Missing site " + road + " in area " + g.s.zone);
  return point;
}
function arrive(g, road) {
  const point = site(g, road);
  Object.assign(g.p, { x: point.x, y: point.y });
  g.interact(point);
}
function walkRoute(g) {
  assert.ok(g.path.length > 0);
  for (let i = 0; g.path.length && i < 1400; i++) g.tick(dt);
  assert.equal(g.path.length, 0);
}
function clearEnemies(g) {
  for (const m of [...g.mobs]) {
    if (m.type === 3) {
      // Stage a final, vulnerable hit. Separate boss tests cover phase transitions.
      Object.assign(m, {phase:4, phaseInv:0, coreShield:false, nightSeal:false, hp:1});
    }
    g.damage(m, 1e6);
    assert.ok(m.hp <= 0);
  }
}

test("1.9.6 slot backups are preserved before adding all four 1.9.9 blocks", () => {
  const prior = fresh();
  prior.coins = 752;
  prior.nian.wins = 1;
  prior.nian.bond = 65;
  const blocks = ["odyssey", "moments", "arsenal", "decor"];
  for (const k of blocks) delete prior[k];
  const original = JSON.stringify(prior);
  const key = backupKey(2), store = new Map([[key, "older"]]);
  const storage = {getItem:k=>store.get(k) ?? null, setItem:(k,v)=>store.set(k,v)};
  assert.ok(needsMigration(original));
  preserveOriginal(storage,2,original);
  preserveOriginal(storage,2,original);
  assert.equal(store.size,2);
  assert.equal(store.get(key),"older");
  assert.equal(store.get(key+".pre199"),original);
  const s = parseSave(original);
  assert.equal(s.coins,752);
  assert.equal(s.nian.bond,65);
  for (const k of blocks) assert.deepEqual(s[k],fresh()[k]);
  assert.equal(needsMigration(JSON.stringify(s)),false);
});

test("Atlas sanitizes invalid pins and region progress; unvisited saves cannot warp", () => {
  const s = fresh();
  assert.equal(canWarp(s,4),false);
  assert.throws(()=>reload({...s,zone:4}),/地图/);
  const a = odysseyState({visited:1, bells:7, animals:7, flags:7, events:63,
    pins:[null, null, null, {x:12,y:-1}, {x:503.1,y:599.7}, {x:5555,y:200}, {x:"233",y:200}]});
  assert.deepEqual(a.pins,[null,null,null,null,{x:503,y:600},null,null]);
  assert.deepEqual(a.rung,[3,0,0]);
  assert.equal(a.events,9);
  Object.assign(s,{zone:4, odyssey:a});
  assert.deepEqual(reload(s).odyssey,a);
  assert.equal(canWarp(s,4),true);
  assert.equal(canWarp(s,5),false);
  assert.equal(canWarp(s,7),false);
  assert.equal(countRegion(s,4),3);
});

test("Walk from the village through every bell sequence and open each cave only once", () => {
  const g = region(0);
  for (const z of [4,5,6]) {
    assert.equal(canWarp(g.s,z),false);
    g.go(site(g,"east"));
    walkRoute(g);
    assert.equal(g.s.zone,z);
    assert.ok(canWarp(reload(g.s),z));
    const order = REGIONS[z-4].order;
    chime(g.s,order[0]);
    chime(g.s,order[2]);
    assert.equal(g.s.odyssey.rung[z-4],0);
    assert.equal(startRun(g,"dungeon"),false);
    for (const name of [...order.map(i=>"ring"+i),"cave"]) {
      followTrail(g);
      assert.equal(g.target.road,name);
      walkRoute(g);
    }
    assert.equal(g.s.odyssey.rung[z-4],3);
    assert.ok(!g.objects.some(o => o.road.startsWith("ring")));
    const ore = g.s.ore;
    assert.ok(takeRelic(g));
    assert.equal(g.s.ore,ore+6);
    assert.equal(takeRelic(g),false);
    assert.equal(countRegion(reload(g.s),z),2);
  }
  g.go(site(g,"home"));
  walkRoute(g);
  assert.equal(g.s.zone,0);
  assert.equal(g.s.odyssey.visited,7);
  assert.equal(g.s.stage,0);
});

test("All alternate landmarks remain connected after unlocking wildlife and caves", () => {
  for (const z of [4,5,6]) {
    const g = region(z);
    const b = bitFor(z);
    Object.assign(g.s.odyssey, {bells:b, animals:b, flags:b, finds:b});
    const roads = new Set();
    for (const watch of [0,1,2,3]) {
      g.s.clock = watch*60;
      g.refresh();
      for (const o of g.objects) {
        assert.ok(walk(z,o.x,o.y), o.id);
        assert.equal(dist(route(z,spawns[z],o).at(-1),o),0,o.id);
        roads.add(o.road);
      }
    }
    for (const name of ["bard","shop","animal","cave","flag"]) assert.ok(roads.has(name),name);
  }
});

test("Swim, climb and glide require both gates and unlock a one-time weather gift", () => {
  for (const z of [4,5,6]) {
    const g = region(z);
    arrive(g,"cross");
    assert.ok(g.crossing);
    assert.equal(g.change(0),false);
    assert.equal(g.command("dash"),false);
    for (let i=0;i<700&&g.crossing;i++) g.tick(dt,{y:-1});
    assert.equal(g.crossing,null);
    assert.equal(g.s.odyssey.animals,0);
    arrive(g,"cross");
    for (let i=0;i<700&&g.crossing;i++) {
      const {t,side} = g.crossing;
      const x = Math.sign((t<.5?-37:37)-side);
      g.tick(dt,{x,y:-1});
      assert.ok(walk(z,g.p.x,g.p.y));
    }
    assert.equal(g.crossing,null);
    assert.equal(reload(g.s).odyssey.animals,bitFor(z));
    g.s.clock = 0;
    g.s.cottage.offset = z===4?120:z===5?180:60;
    assert.ok(weatherGift(g.s));
    assert.ok(weatherAt(g.s).weather);
    const coins = g.s.coins;
    arrive(g,"animal");
    arrive(g,"animal");
    assert.equal(g.s.coins,coins+88);
    assert.ok(reload(g.s).odyssey.events & (bitFor(z)<<3));
  }
});

test("Watch-based visitors: one purchase per watch, near the shop only, one bard gift", () => {
  const g = region(4), s = g.s;
  s.clock = 0;
  for (let i=0;i<13 && visitor(s)!==0;i++) s.clock += 60;
  g.refresh();
  s.coins=18;
  const ore = s.ore;
  Object.assign(g.p,{x:1100,y:650});
  assert.equal(purchase(g,1),false);
  arrive(g,"shop");
  assert.equal(purchase(g,2),false);
  s.potions=98;
  assert.equal(purchase(g,0),false);
  assert.equal(s.potions,98);
  assert.equal(s.coins,18);
  assert.ok(purchase(g,1));
  assert.equal(s.ore,ore+4);
  assert.equal(s.coins,0);
  s.coins=120;
  const restored = new Game(reload(s));
  arrive(restored,"shop");
  assert.equal(purchase(restored,1),false);
  for (let i=0;i<13 && visitor(s)===0;i++) s.clock += 60;
  g.refresh();
  arrive(g,"bard");
  arrive(g,"bard");
  assert.equal(s.coins,152);
});

test("A captured flag requires presence and defeated foes; the dragon cannot advance the main story", () => {
  const s = fresh(), results = [];
  s.stage=8;
  s.nian.wins=1;
  s.nian.follow=true;
  const g = new Game(s,(e,k,data)=>{if(e==="journey"&&k==="result")results.push(data);});
  for (const z of [4,5,6]) {
    g.change(z);
    assert.equal(startRun(g,"boss"),false);
    assert.ok(startRun(g,"flag"));
    assert.equal(startRun(g,"flag"),false);
    tickRun(g,8);
    assert.equal(g.run199.guard,8);
    g.p.x=530;
    tickRun(g,2);
    assert.ok(g.run199.guard<8);
    clearEnemies(g);
    tickRun(g,1);
    assert.ok(g.run199);
    g.p.x=991;
    tickRun(g,2);
    assert.equal(g.run199,null);
    assert.ok(s.odyssey.flags & bitFor(z));
    assert.ok(startRun(g,"boss"));
    assert.equal(g.mobs[0].type,3);
    clearEnemies(g);
    tickRun(g,.5);
    assert.equal(g.run199,null);
    assert.ok(s.odyssey.bosses & bitFor(z));
    assert.equal(s.stage,8);
    assert.equal(s.trial,0);
  }
  assert.equal(results.length,6);
  assert.ok(results.every(r=>r.first));
  assert.equal(reload(s).odyssey.memories & (8|64),8|64);
});

test("Dungeon rooms shuffle without replacement, blessings pause, persist for one run and settle once", () => {
  assert.deepEqual(drawRooms(()=>0),[0,1,2,4]);
  assert.deepEqual(drawRooms(()=>.999),[3,2,1,4]);
  const g = region(6), s = g.s;
  s.odyssey.bells = s.odyssey.finds = bitFor(6);
  assert.ok(startRun(g,"dungeon",()=>0));
  const coins = s.coins;
  for (let stage=0;stage<3;stage++) {
    const r=g.run199;
    assert.equal(r.stage,stage);
    assert.equal(chooseBlessing(g,0),false);
    clearEnemies(g);
    g.p.ars.bolts[0].life=1;
    g.p.buddy.burst={target:g.mobs[0]};
    tickRun(g,1,()=>0);
    assert.equal(g.p.buddy.burst,null);
    assert.ok(g.p.ars.bolts.every(b=>b.life===0));
    assert.equal(new Set(r.choices).size,3);
    assert.ok(r.choices.every(i=>!(r.powers & (1<<i))));
    assert.equal(chooseBlessing(g,-1),false);
    tickRun(g,10);
    assert.equal(r.elapsed,stage+1);
    assert.ok(chooseBlessing(g,r.choices[0]));
  }
  assert.equal(g.run199.powers,7);
  const m=g.mobs[0];
  // The counter continues across rooms, so the proc can land on any hit of the four.
  const hits = Array.from({length:4},()=>expeditionHit(g,m,100));
  assert.deepEqual(hits.sort((a,b)=>a-b),[128,128,128,256]);
  assert.ok(m.slow>0);
  clearEnemies(g);
  tickRun(g,1);
  tickRun(g,1);
  assert.equal(g.run199,null);
  assert.equal(s.coins,coins+420);
  assert.equal(s.odyssey.cleared,1);
  assert.equal(s.odyssey.best,400);
  assert.ok(reload(s).odyssey.memories & 128);
  assert.ok(startRun(g,"dungeon"));
  assert.equal(g.run199.powers,0);
  assert.ok(abandon(g));
  assert.equal(g.run199,null);
  assert.equal(s.zone,6);
  assert.equal(s.odyssey.cleared,1);
  assert.equal(s.coins,coins+420);
});

test("Mounted takeoff unlocks a keepsake and cannot be chained while the cub recovers", () => {
  const g = region(4);
  Object.assign(g.s.nian,{wins:1,bond:90,follow:true});
  assert.equal(g.command("ride"),true);
  assert.ok(reload(g.s).odyssey.memories&2);
  assert.equal(g.command("fly"),true);
  for(let i=0;i<100;i++) g.tick(dt,{x:1});
  assert.ok(g.p.buddy.alt>.9);
  g.command("fly");
  g.command("fly");
  assert.equal(g.p.buddy.air,0);
  assert.ok(g.p.buddy.rest>0);
  assert.equal(g.command("ride"),true);
  assert.equal(g.p.buddy.alt,0);
});

test("Lord variants lock their aim, leave safe lanes and resolve once per telegraph", () => {
  for(let i=0;i<3;i++){
    const g=region(4+i);
    g.s.odyssey.flags=bitFor(i+4);
    startRun(g,"boss");
    const m=g.mobs[0],a=m.seal;
    assert.equal(m.lord,i+1);
    a.delay=0;
    assert.equal(lordCast(g,m,dt),true);
    assert.equal(a.left,SEALS[i].wind);
    const at=(x,y)=>({x:a.x+x*a.cos-y*a.sin,y:a.y+x*a.sin+y*a.cos});
    assert.equal(inSeal(a,at(0,0)),i!==1);
    assert.equal(inSeal(a,at(98,104)),i===1);
    assert.equal(inSeal(a,at(164,0)),true);
    assert.equal(inSeal(a,at(430,0)),false);
    const locked=[a.x,a.y];
    Object.assign(g.p,i===1?at(160,0):at(0,10));
    let hits=0;
    g.hurt=(damage,source)=>{assert.ok(damage>0);assert.equal(source,m);hits++};
    lordCast(g,m,a.left*.6);
    assert.deepEqual([a.x,a.y],locked);
    assert.equal(hits,0);
    lordCast(g,m,a.left);
    assert.equal(hits,1);
    lordCast(g,m,.2);
    assert.equal(hits,1);
    a.delay=0;
    lordCast(g,m,dt);
    m.broken=true;
    lordCast(g,m,2);
    assert.equal(hits,1,"breaking the caster cancels the attack");
    assert.equal(a.left,0);
  }
});

test("Mountain markers follow the next bell while the journal keeps the way home",()=>{
  for(let z=4;z<7;z++){
    const g=region(z);
    assert.equal(g.goal(true).road,"home");
    for(const i of REGIONS[z-4].order){
      assert.equal(g.goal().road,"ring"+i);
      arrive(g,"ring"+i);
    }
    assert.equal(g.goal().road,"cave");
  }
});
