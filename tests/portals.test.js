import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { OVERLAND_GATE, HOME_PORTALS, places, walk, dist, route, spawns } from "../js/world.js";
import { FIXED_DT } from "../js/perf.js";

const doors = {cottage:"room", blossom:"flowers", farmland:"farm"};

function play(data = {}) {
  const s = Object.assign(fresh(), data);
  const panels = [], zones = [];
  const game = new Game(s, (event, ...args) => {
    if (event === "panel") panels.push(args);
    if (event === "zone") zones.push(args[0]);
  });
  function finishWalk() {
    for (let i=0; i<2000 && game.path.length; i++) game.tick(FIXED_DT);
    assert.equal(game.path.length, 0);
    assert.equal(game.target, null);
  }
  return {s, game, panels, zones, finishWalk};
}

test("One permanent south sign replaces the three thresholds without displacing quest objects", () => {
  const s = fresh();
  assert.deepEqual(HOME_PORTALS,[OVERLAND_GATE]);
  assert.equal(OVERLAND_GATE.label,"铃谷原野");
  for (let zone=1;zone<13;zone++) assert.equal(places({...s,zone}).filter(o=>o.home).length,0);
  for (const stage of [0,11]) {
    s.stage = stage;
    s.dragon.stage = 3;
    for (const clock of [0,900]) {
      s.clock = clock;
      const markers = places(s);
      assert.deepEqual(markers.filter(o=>o.home),[OVERLAND_GATE]);
      for(const key of Object.keys(doors))assert.ok(!markers.some(o=>o.id===key));
      for (const portal of HOME_PORTALS) {
        const id = portal.id;
        assert.equal(markers.filter(o => o.id===id).length,1);
        assert.ok(walk(0,portal.x,portal.y));
        assert.ok(walk(0,portal.approach.x,portal.approach.y));
        assert.equal(dist(route(0,spawns[0],portal).at(-1),portal),0);
        for (const other of markers) if (other.id !== id) {
          assert.ok(dist(portal,other) > 110, id+" too close to "+other.id);
          // Leave room for an 8-unit stopping error from any approach direction.
          assert.ok(dist(portal.approach,other) > dist(portal.approach,portal)+16,
            id+" loses the E prompt to "+other.id);
          // Pointer hit tests use a rectangle above the object's foot.
          assert.ok(Math.abs(portal.x - other.x) >= .54*(portal.size+other.size) ||
            portal.y - portal.size - 26 > other.y + 13 ||
            other.y - other.size - 26 > portal.y + 13, id+" overlaps "+other.id);
        }
      }
    }
  }
});

test("Clicking from the square walks to the trail sign and F can re-enter without retriggering a quest", () => {
  for (const {id,home:key} of HOME_PORTALS) {
    const {game,s,panels,finishWalk} = play();
    const marker = game.objects.find(o => o.id===id);
    game.go(marker);
    assert.deepEqual(panels,[]);
    finishWalk();
    assert.ok(dist(game.p,marker.approach)<8);
    assert.ok(game.p.y>marker.y && dist(game.p,marker)<87);
    assert.equal(game.nearby()?.id,id);
    assert.deepEqual(panels,[["overland",key]]);
    game.interact();
    assert.deepEqual(panels,[["overland",key],["overland",key]]);
    assert.equal(s.garden,0);
    assert.equal(s.stage,0);
    assert.equal(game.goal().id,"mira");
  }
});

test("Home travel uses the connected exits, keeps the quest, and cancels on manual movement", () => {
  for (let zone=0;zone<13;zone++) {
    const expected = !zone?[0]:zone===2?[2,1,0]:[zone,0];
    for (const [id,key] of Object.entries(doors)) {
      const {game,s,panels,zones,finishWalk} = play({zone,stage:11});
      const tracking = s.side.track;
      assert.equal(game.seekHome(id),true);
      assert.equal(s.zone,zone);
      assert.deepEqual(panels,[]);
      finishWalk();
      assert.deepEqual(zones,expected);
      assert.deepEqual(panels,[["overland",key]]);
      assert.equal(s.side.track,tracking);
      assert.equal(game.nearby(),OVERLAND_GATE);
    }
    const {game,s,panels} = play({zone,stage:11});
    assert.ok(game.seekHome());
    game.tick(FIXED_DT,{x:1});
    assert.equal(s.zone,zone);
    assert.equal(game.path.length,0);
    assert.equal(game.target,null);
    assert.deepEqual(panels,[]);
  }
});

test("Travel cannot interrupt the dragon fight, trials, KO or a battle started in transit", () => {
  const {game,s,panels} = play({stage:8,zone:2});
  assert.equal(game.seekHome(),false);
  assert.equal(s.zone,2);
  assert.deepEqual(panels,[]);
  const crossing = play({zone:3});
  assert.ok(crossing.game.seekHome("blossom"));
  crossing.game.trial = true;
  crossing.game.p.x = crossing.game.target.x;
  crossing.game.p.y = crossing.game.target.y;
  crossing.game.interact(crossing.game.target);
  assert.equal(crossing.game.target,null);
  assert.equal(crossing.s.zone,3);
  for (const lock of ["ko","arena","trial","evoTrial","traverse2","duel","nian","crossing","run199","parade"]) {
    const run = play();
    run.game[lock] = true;
    assert.equal(run.game.seekHome("farmland"),false);
    Object.assign(run.game.p,OVERLAND_GATE.approach);
    run.game.interact();
    assert.deepEqual(run.panels,[]);
  }
});

test("A route cannot survive a sky challenge or a stale door from another zone",()=>{
  for(const zone of [0,4,7,12]){
    const {game,s,panels}=play({zone,stage:11});
    assert.ok(game.seekHome("blossom"));
    const old=game.target;
    Object.assign(game.p,{x:old.x,y:old.y});
    game.duel=true;
    game.interact(old);
    assert.equal(game.target,null);
    assert.equal(s.zone,zone);
    game.duel=null;
    game.load(zone===12?5:12);
    Object.assign(game.p,{x:old.x,y:old.y});
    game.interact(old);
    assert.equal(s.zone,zone===12?5:12);
    assert.deepEqual(panels,[]);
  }
});

test("Old field retains its separate harvest timer and never opens the farm view", () => {
  const {game,s,panels,finishWalk} = play();
  assert.equal(game.seekHome("garden"),false);
  const garden = game.objects.find(o => o.id==="garden");
  assert.equal(garden.label,"铃花田");
  game.go(garden);
  finishWalk();
  assert.ok(s.garden > Date.now());
  assert.deepEqual(panels,[]);
  const before = s.garden;
  assert.ok(game.seekHome("farmland"));
  finishWalk();
  assert.equal(s.garden,before);
  assert.deepEqual(panels,[["overland","farm"]]);
});

test("The trail sign and original threshold sprites reuse atlases and bake their gradients once", async t => {
  const { bakeGarden, drawLandmark } = await import("../js/garden.js");
  const keep = ["document","Path2D","Image"].map(key=>[key,globalThis[key]]);
  t.after(()=>{
    for (const [key,value] of keep) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  });
  let warmed = false, depth = 0;
  const sources = new Set(), angles = [];
  const pre = () => assert.equal(warmed,false);
  const finite = (...args) => {
    for (const n of args) if(typeof n==="number") assert.ok(Number.isFinite(n));
  };
  const ctx = {
    save(){ depth++; }, restore(){ assert.ok(--depth>=0); },
    createLinearGradient(){ pre(); return { addColorStop(){} }; },
    drawImage(src,...nums){ if(src.src) sources.add(src.src); finite(...nums); },
    translate:finite, rotate(a){ if(warmed) angles.push(a); }, transform:finite, scale:finite,
    lineTo:finite, moveTo:finite, quadraticCurveTo:finite, ellipse:finite, arc:finite,
    beginPath(){}, stroke(){}, fill(){}, closePath(){},
  };
  globalThis.Path2D = class { constructor(){pre();} };
  globalThis.Image = class { constructor(){pre();this.naturalWidth=1254;} };
  globalThis.document = {createElement(){ pre(); return {getContext(){return ctx;}}; }};
  bakeGarden();
  warmed = true;
  const v={ c:ctx, preset:{weather:true}, vfx:{lite:false}, circle:finite, localGlow:finite };
  for (const portal of [OVERLAND_GATE,...Object.keys(doors).map(id=>({id,x:0,y:0,sprite:-8}))]) {
    const sample = time => {
      angles.length=0;
      drawLandmark(v,portal,time,{night:true,weather:"clear"});
      assert.equal(depth,0);
      return angles.slice();
    };
    v.vfx.lite=false;
    assert.notDeepEqual(sample(1),sample(2));
    v.vfx.lite=true;
    assert.deepEqual(sample(1),sample(2));
  }
  assert.deepEqual([...sources].sort(),["./art/estate.webp","./art/harvest.webp","./art/life.webp"]);
});

test("Returning from a direct estate link re-enters town by its shared sign and never warps the wild",()=>{
  const {game}=play();
  const {id,approach}=OVERLAND_GATE;
  for (const home of [...Object.values(doors),"pasture","yard"]) {
    game.seekHome();
    assert.ok(game.leaveHome(home));
    assert.equal(game.p.x,approach.x);
    assert.equal(game.p.y,approach.y);
    assert.equal(game.nearby()?.id,id);
    assert.equal(game.path.length,0);
  }
  game.load(1,0);
  const start={...game.p};
  assert.equal(game.leaveHome("farm"),false);
  assert.deepEqual(game.p,start);
});
