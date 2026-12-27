import test from "node:test";
import assert from "node:assert/strict";
import { fresh, parseSave, needsMigration } from "../js/story.js";
import { Game } from "../js/engine.js";
import { places, walk, route, spawns, dist } from "../js/world.js";
import { FIXED_DT } from "../js/perf.js";
import { catchFish } from "../js/fishing.js";
import {
  WILD_SITES, hasShower, createWild, sanitizeWild, renderWild, wildPanel, wildTarget,
} from "../js/wild.js";

function player(data) {
  const s = Object.assign(fresh(), data);
  const panels = [];
  const g = new Game(s,(event, what) => {
    if (event === "panel") panels.push(what);
  });
  function finish() {
    for (let i=0;i<3600 && g.path.length;i++) g.tick(FIXED_DT);
    assert.equal(g.path.length, 0);
  }
  function seek(id) {
    const goal = wildTarget(s,id), start = panels.length;
    assert.ok(goal);
    assert.equal(g.wildAction("wild:go:" + id), "travel");
    finish();
    assert.equal(s.zone, goal.zone);
    assert.deepEqual(panels.slice(start),["wild"]);
    assert.equal(g.wildScene.key,goal.wild);
    assert.ok(dist(g.p, goal) < 110);
    return goal.wild;
  }
  function tap(key) {
    const id = "wild:" + key;
    const html = wildPanel(g);
    assert.ok(html.includes('data-action="' + id + '"'), key + " missing in " + html);
    return g.wildAction(id);
  }
  return {s, g, w:s.life.wild, seek, tap, finish};
}

test("Previous slots migrate independently. Stale and inconsistent wild data cannot grant gifts", () => {
  const legacy = fresh();
  delete legacy.life;
  const raw = JSON.stringify(legacy);
  assert.ok(needsMigration(raw));
  const one = parseSave(raw), two = parseSave(raw);
  assert.deepEqual(one.life.wild,createWild());
  one.life.wild.cat.bond = 1;
  assert.equal(two.life.wild.cat.bond,0);
  const rawWild = { cat:{ adopted:true }, fox:{bond:-1}, wish:6, mask:7, next:Infinity, wishes:-1, shards:91 };
  assert.deepEqual(sanitizeWild(rawWild),createWild());
  assert.deepEqual(sanitizeWild(null),createWild());
  assert.equal(sanitizeWild({wish:1,mask:7}).mask,0);
  const html = renderWild(two);
  for (const id of ["star","cat","fox"]) assert.ok(html.includes("wild:go:" + id));
});

test("All eight precise collection points are walkable and reachable; no trial or boss triggers", () => {
  for (const p of Object.values(WILD_SITES)) {
    assert.ok(walk(p.zone,p.x,p.y), p.place);
    assert.equal(dist(route(p.zone,spawns[p.zone],p).at(-1),p),0);
  }
  const {g, s} = player();
  assert.equal(g.wildAction("wild:go:cat"),"travel");
  assert.equal(g.target.id,"bay");
  g.tick(FIXED_DT,{x:1});
  assert.equal(g.target,null);
  const before=JSON.stringify(s);
  for (const lock of ["ko","arena","trial","evoTrial"]) {
    g[lock]=true;
    assert.equal(g.wildAction("wild:go:star"),undefined);
    g[lock]=null;
  }
  assert.equal(JSON.stringify(s),before);
  const boss=player({zone:2,stage:8});
  assert.equal(boss.g.wildAction("wild:go:fox"),undefined);
  assert.equal(boss.g.target,null);
});

test("Meteor showers come naturally or by waiting. The latter leaves the actual clock untouched", () => {
  const {g, s} = player();
  assert.equal(hasShower(s), false);
  assert.ok(!places(s).some(o=>o.wild==="star"));
  s.clock = 900;
  assert.ok(hasShower(s));
  assert.ok(places(s).some(o=>o.wild==="star"));
  s.clock = 959.9;
  const before = JSON.stringify([s.clock, s.cottage.dragon, s.bounties, s.garden]);
  assert.equal(g.wildAction("wild:go:star"), "travel");
  assert.equal(JSON.stringify([s.clock,s.cottage.dragon,s.bounties,s.garden]),before);
  assert.ok(hasShower(s));
  assert.equal(g.wildAction("wild:star:wish:1"),undefined);
  assert.equal(s.life.wild.wish,-1);
});

test("All wishes route across two maps, persist at daybreak, and pay exactly once", () => {
  for (let i=0;i<3;i++) {
    let run = player({zone:3});
    assert.equal(run.seek("star"),"star");
    run.tap("star:wish:"+i);
    assert.equal(run.w.wish,i);
    assert.equal(run.g.wildAction("wild:star:wish:0"),undefined);
    run.s.clock += 60;
    assert.ok(!hasShower(run.s));
    for (let j=0;j<3;j++) {
      assert.equal(run.seek("star"),"gem"+j);
      const before=run.w.shards;
      run.tap("gem"+j+":pick");
      assert.equal(run.w.shards,before+1);
      assert.equal(run.g.wildAction("wild:gem"+j+":pick"),undefined);
      const save = parseSave(JSON.stringify(run.s));
      assert.deepEqual(save.life.wild,run.w);
      if (j<2) run=player(save);
    }
    assert.equal(run.w.shards,3);
    assert.equal(run.w.wishes,1);
    assert.equal(run.w.wish,-1);
    assert.equal(run.s.dragon.materials.starlight, i===0 ? 2 : 0);
    assert.equal(run.s.dragon.materials.moonscale, i===1 ? 1 : 0);
    assert.equal(run.s.ore,i===2 ? 5 : 0);
    assert.match(wildPanel(run.g),/星愿达成/);
    assert.equal(run.g.wildAction("wild:go:star"),"cottage");
    run.s.clock += 241;
    assert.equal(run.seek("star"),"star");
  }
});

test("Fox follows two encounters. A correct response, food and affection earn a permanent home", () => {
  const run = player();
  const {g, s, w, seek, tap}=run;
  assert.equal(seek("fox"),"fox");
  tap("fox:hello");
  assert.equal(w.fox.bond,1);
  assert.equal(g.wildAction("wild:fox:hello"),undefined);
  assert.equal(seek("fox"),"fox2");
  assert.equal(g.wildAction("wild:fox2:adopt"),undefined);
  tap("fox2:play:1");
  assert.equal(g.wildScene.result,"retry");
  assert.equal(w.fox.bond,1);
  tap("fox2:play:0");
  tap("fox2:cuddle");
  tap("fox2:feed");
  assert.equal(g.wildAction("wild:fox2:feed"),undefined);
  assert.equal(s.cottage.pantry.berry,1);
  assert.equal(w.fox.bond,4);
  tap("fox2:adopt");
  assert.equal(w.fox.adopted,true);
  assert.deepEqual(parseSave(JSON.stringify(s)).life.wild,w);
  assert.equal(g.wildAction("wild:go:fox"),"cottage");
  assert.ok(!places(s).some(o=>o.wild?.startsWith("fox")));
  assert.equal(s.pet,0);
});

test("Flower scent carries over to the cat. A meal is consumed without reducing the fishing record", () => {
  const {g, s, w, seek, tap}=player();
  s.life.terrace.album[0]=true;
  seek("cat");
  tap("cat:hello");
  assert.equal(w.cat.bond,2);
  assert.equal(seek("cat"),"cat2");
  tap("cat2:play:1");
  assert.equal(g.wildAction("wild:cat2:cuddle"),undefined);
  assert.equal(g.wildAction("wild:cat2:feed"),undefined);
  assert.ok(wildPanel(g).includes("wild:fish"));
  catchFish(s,1,50);
  tap("cat2:feed");
  assert.equal(s.meals,0);
  assert.equal(s.fish[4],1);
  tap("cat2:adopt");
  assert.equal(w.cat.adopted,true);
  assert.deepEqual(parseSave(JSON.stringify(s)).life.wild,w);
  assert.equal(w.fox.adopted,false);
});

test("Star trails obey weather and trials, keep transforms balanced and skip particle glows on lite", async () => {
  const { drawShower, drawWild } = await import("../js/wildArt.js");
  const { g, s } = player();
  let depth = 0, lines = 0, glows = 0;
  const finite = (...args) => assert.ok(args.every(Number.isFinite));
  const view = {
    x: 510, y: 185, w: 440, h: 770, vfx: { lite: false }, preset: { weather: true },
    c: {
      save() { depth++; }, restore() { assert.ok(--depth >= 0); },
      translate: finite, scale: finite, rotate: finite,
      beginPath() {}, lineTo: finite, moveTo: finite, quadraticCurveTo: finite,
      fill() { lines++; },
    },
    circle(x,y,r) { finite(x,y,r); },
    localGlow(x,y,r) { finite(x,y,r); glows++; },
    glow(x,y,r) { finite(x,y,r); glows++; },
  };
  drawShower(view,2,g);
  s.clock = 900;
  g.trial = true;
  drawShower(view,2,g);
  assert.equal(lines, 0);
  g.trial = null;
  view.vfx.lite = true;
  drawShower(view,2,g);
  assert.ok(lines > 0);
  assert.equal(glows,0);
  view.vfx.lite = false;
  drawShower(view,2,g);
  assert.ok(glows > 0);
  for (const point of Object.values(WILD_SITES)) drawWild(view,point,2,g);
  assert.equal(depth,0);
});
