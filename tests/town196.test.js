import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { dist, route, walk } from "../js/world.js";
import { FIXED_DT } from "../js/perf.js";
import { tickResidents, stepInSnow } from "../js/residents.js";
import { weatherAt } from "../js/weather.js";
import { bakeSeasons, paintSeasons, residentLantern } from "../js/seasons.js";

test("Residents walk the four watches, retire on reachable doorsteps and wake in place", () => {
  for (const zone of [0, 1]) {
    const s = Object.assign(fresh(), { zone, stage: zone === 1 ? 7 : 0 });
    const game = new Game(s);
    const residents = zone ? [game.bird] : [game.mira, game.fox];
    Object.assign(game.p, { x:900, y:700 });
    for (let i=0; i<240*120; i++) {
      s.clock = i * FIXED_DT;
      for (const o of residents) { o.lastX=o.x; o.lastY=o.y; }
      tickResidents(game,weatherAt(s),FIXED_DT);
      if (i%78===0) game.refresh();
      for (const o of residents) {
        assert.ok(walk(zone,o.x,o.y));
        assert.ok(Math.hypot(o.x-o.lastX, o.y-o.lastY) <= 60*FIXED_DT+1e-6);
        if (i>210*120) assert.ok(o.resting && o.gait.settle > .99);
      }
    }
    for (const o of residents) {
      assert.ok(game.objects.includes(o));
      const path=route(zone,game.p,o);
      assert.ok(dist(path.at(-1),o) < 4);
      assert.ok(o.gait.phase > 12);
    }
    s.clock=240;
    tickResidents(game,weatherAt(s),FIXED_DT);
    for (const o of residents) assert.ok(!o.resting && o.watch==="dawn");
  }
});

test("Guidance holds an NPC across sunset; night-time introduction, fox and ending remain reachable", () => {
  for (const [stage,id] of [[0,"mira"],[2,"fox"],[10,"mira"]]) {
    const lines=[];
    const s=Object.assign(fresh(),{clock:179.8,stage});
    const g=new Game(s,(kind,text)=>{if(kind==="talk") lines.push(text);});
    const actor=g[id];
    const start={ x:actor.x, y:actor.y };
    g.go(actor);
    for (let i=0;i<420 && !lines.length;i++) g.tick(FIXED_DT);
    assert.equal(lines.length,1,id);
    assert.equal(dist(actor,start),0);
    assert.equal(weatherAt(s).night,true);
    const night=new Game(s);
    assert.ok(night[id].resting);
    assert.ok(walk(0,night[id].x,night[id].y));
  }
});

test("Boot prints alternate, reuse a fixed ring, and cannot cross a zone boundary", () => {
  const game=new Game(Object.assign(fresh(),{clock:245}));
  for(let i=0;i<130;i++) game.tick(FIXED_DT,{x:1});
  const trail=game.snowTrail;
  assert.ok(trail.cursor>3);
  assert.equal(Math.abs(trail.marks[0].y-trail.marks[1].y),10);
  const marks=trail.marks.slice();
  for(let i=0;i<100;i++) stepInSnow(trail,game.p,245+i);
  for(let i=0;i<marks.length;i++) assert.equal(trail.marks[i],marks[i]);
  game.load(1);
  assert.ok(game.snowTrail.marks.every(m=>m.time===-Infinity));
  game.s.clock=75;
  for(let i=0;i<130;i++) game.tick(FIXED_DT,{x:1});
  assert.equal(game.snowTrail.cursor,0);
});

test("Shop lights, rain mirrors, shifting grass and snow use only warmed canvases and paths", () => {
  let warm=false,depth=0,reflections=0,draws=0;
  function onlyOnLoad() { assert.equal(warm,false); }
  function gradient() { onlyOnLoad(); return {addColorStop(){}}; }
  function image(w,h) { onlyOnLoad();return {data:new Uint8ClampedArray(w*h*4)}; }
  const ctx=new Proxy({
    save(){depth++;}, restore(){assert.ok(--depth>=0);},
    createRadialGradient:gradient, createLinearGradient:gradient,
    getImageData(x,y,w,h){return image(w,h);}, putImageData:onlyOnLoad, createImageData:image,
    drawImage(img,...coords){assert.ok(img);assert.ok(coords.every(Number.isFinite));draws++;},
    scale(x,y){if(y<0 && warm) reflections++;},
  },{get:(o,k)=>o[k]??(()=>{})});
  const doc=globalThis.document, path=globalThis.Path2D;
  globalThis.document={createElement(){onlyOnLoad();return {getContext(){ctx.canvas=this;return ctx;}};}};
  globalThis.Path2D=class {constructor(){onlyOnLoad();} moveTo(){} lineTo(){} closePath(){}};
  try {
    const maps=["village","grove","palace","bay"];
    const assets=Object.fromEntries([...maps,"lumi","folk"].map(k=>[k,{width:1254}]));
    const view={c:ctx,rig:{sprite:{sheet:"lumi",index:0,lift:0}},inView:()=>true,vfx:{lite:false},preset:{weather:true}};
    bakeSeasons(assets,maps);
    warm=true;
    bakeSeasons(assets,maps);
    for(const zone of [0,1,2,3]) {
      const g=new Game(Object.assign(fresh(),{zone,clock:188}));
      if(g.mira) residentLantern(view,g.mira,188);
      for(let t=58;t<1200;t+=60) {
        g.s.clock=t;
        const before=draws;
        paintSeasons(view,g,t,weatherAt(g.s),assets);
        assert.ok(draws>before);
        assert.equal(depth,0);
      }
    }
    assert.ok(reflections>0);
    const g=new Game(Object.assign(fresh(),{clock:71}));
    for(const reduced of [true,false]){
      view.vfx.lite=reduced;
      view.preset.weather=reduced;
      reflections=0;
      paintSeasons(view,g,71,weatherAt(g.s),assets);
      assert.equal(reflections,0);
    }
  } finally {
    if(doc===undefined) delete globalThis.document; else globalThis.document=doc;
    if(path===undefined) delete globalThis.Path2D; else globalThis.Path2D=path;
  }
});
