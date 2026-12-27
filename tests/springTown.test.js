import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { FIXED_DT } from "../js/perf.js";
import { places, SPRING_FAIR as booth, dist, walk } from "../js/world.js";
import { bakeSpring, drawFair, springEstate, springTown } from "../js/springTown.js";

test("Town fair is reachable from spawn without stealing the nearest door prompt",()=>{
  const s=fresh(), panels=[];
  s.spring={decor:true};
  for(const z of [1,2,3]) assert.ok(!places({...s,zone:z}).includes(booth));
  assert.ok(walk(0,booth.x,booth.y) && walk(0,booth.approach.x,booth.approach.y));
  assert.ok(dist(booth,booth.approach)<96);
  for(const o of places(s)) if(o!==booth) {
    assert.ok(dist(o,booth)>110,o.id);
    assert.ok(dist(o,booth.approach)>dist(booth,booth.approach)+16,o.id);
  }
  const g=new Game(s,(event,id)=>{if(event==="panel") panels.push(id);});
  g.go(booth);
  for(let i=0;i<1600 && g.path.length;i++) g.tick(FIXED_DT);
  assert.equal(g.nearby(),booth);
  assert.deepEqual(panels,["spring"]);
  g.interact();
  assert.deepEqual(panels,["spring","spring"]);
  g.trial=true;
  g.interact();
  g.trial=false;
  s.spring.decor=false;
  g.refresh();
  assert.ok(!g.objects.includes(booth));
  g.interact(booth); // stale pointer target
  assert.equal(panels.length,2);
});

test("New Year paintings only bake off-loop, freeze with reduced effects, and display the earned paper blessing", t=>{
  let ready=false,depth=0,fireworks=0,stamps=0;
  const angles=[];
  const pre=()=>assert.equal(ready,false);
  const finite=(...args)=>{
    for(const n of args) if(typeof n==="number") assert.ok(Number.isFinite(n));
  };
  const gradient=()=>{pre(); return {addColorStop(){}};};
  const c={
    globalAlpha:1,
    save(){ depth++; },restore(){assert.ok(--depth>=0);},
    createLinearGradient:gradient,createRadialGradient:gradient,
    translate:finite,scale:finite,rotate(a){angles.push(a);},
    drawImage(i,...args){finite(...args);if(i.width===156) stamps++;},
    fillRect(...args){finite(...args);fireworks++;},
    moveTo:finite,lineTo:finite,quadraticCurveTo:finite,ellipse:finite,
    fillText(){pre();},fill(){},stroke(){},beginPath(){},
  };
  const keep=["document","Path2D"].map(k=>[k,globalThis[k]]);
  t.after(()=>{for(const [k,v] of keep) if(v===undefined) delete globalThis[k];else globalThis[k]=v;});
  globalThis.Path2D=class { constructor(){pre();} };
  globalThis.document={createElement(){pre();return {getContext:()=>c};}};
  bakeSpring(); ready=true;
  const sky={night:true,weather:"clear"},v={c,x:0,y:0,w:1200,h:720,inView:()=>true,vfx:{lite:false},preset:{id:"high"}};
  function render(time,lite,fu=false){
    v.vfx.lite=lite;fireworks=stamps=angles.length=0;
    springTown(v,time,sky);
    drawFair(v,booth,time,sky,booth.approach);
    for(const area of ["flowers","room","farm"]) springEstate(c,area,time,lite,sky,fu);
    assert.equal(depth,0);
    assert.equal(stamps,fu?3:0);
    assert.equal(fireworks>0,!lite&&sky.weather==="clear");
    return [...angles];
  }
  assert.deepEqual(render(.5,true),render(1,true,true));
  assert.notDeepEqual(render(.5,false),render(1,false,true));
  sky.weather="storm";
  render(.6,false,true);
});

test("Widescreen framing reveals both Spring Festival verses and follows the player to the south exit",async()=>{
  const {Estate}=await import("../js/estate.js");
  for (const [width,height] of [[1440,900],[1920,1080],[2560,1440],[3440,1440]]) {
    const s=fresh(), p={x:450,y:465};
    s.spring={decor:true};
    const exit={o:{id:"to:field",x:450,y:588,h:36},b:{style:{}}};
    const e=Object.assign(Object.create(Estate.prototype),{
      s,p,width,height,area:"room",scale:Math.max(width/900,height/600),labels:[exit],
    });
    e.pan(true);
    if(width/height<=16/9) assert.ok(e.camY<22);
    assert.equal(exit.b.hidden,false);
    for(const y of [270,562]) {
      p.y=y;
      e.pan();
      if(y===270) assert.ok(e.camY<22);
      assert.ok(y-e.camY>=128 && y-e.camY<=height/e.scale-37.9);
      assert.equal(exit.b.hidden,false);
    }
    s.spring.decor=false;
    p.y=465;e.pan();
    assert.ok(e.camY>22);
  }
});
