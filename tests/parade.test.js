import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { FIXED_DT } from "../js/perf.js";
import { fresh } from "../js/story.js";
import { nianState } from "../js/nian.js";
import { walk } from "../js/world.js";
import { LEG_SECONDS, Parade, STATIONS } from "../js/parade.js";

function join(game=new Game(fresh())) {
  game.s.nian??=nianState();
  const prizes=[];
  const q=game.parade=new Parade(game,result=>prizes.push(result));
  function stepUntil(check,time=7) {
    let ticks=0;
    while(!check() && ++ticks<=Math.round(time/FIXED_DT)) {
      game.tick(FIXED_DT);
      q.tick(FIXED_DT);
    }
    assert.ok(check(),q.stage.name+" at "+q.time);
  }
  function play(plums) {
    for(const lamp of q.stations) {
      assert.equal(q.stage,lamp);
      assert.ok(walk(0,lamp.x,lamp.y));
      if(plums && lamp.plum) {
        assert.ok(walk(0,lamp.plum.x,lamp.plum.y));
        assert.ok(q.pick({x:lamp.plum.x,y:lamp.plum.y-37}));
        stepUntil(()=>q.picked,LEG_SECONDS);
        assert.equal(q.pick(lamp.plum),false);
      }
      assert.ok(q.key("Enter"));
      stepUntil(()=>q.stage!==lamp||q.finish);
    }
    assert.equal(q.lamps,5);
    assert.equal(prizes.length,1);
    return prizes[0];
  }
  return {q,game,prizes,play,stepUntil};
}

test("Dragon parade: walk all ten stops, celebrate once and replay without losing the best haul",()=>{
  const {q,game,prizes,play,stepUntil}=join();
  const {s}=game,base=s.coins;
  const oldQ=JSON.stringify([s.festival,s.spring,s.gear,s.life]);
  const perfect=play(true);
  assert.deepEqual(perfect,{first:true,record:true,count:10,coins:108,ore:4});
  assert.equal(s.coins,base+108);
  assert.equal(s.ore,4);
  assert.equal(s.nian.bond,0);
  assert.equal(s.nian.parades,1);
  assert.equal(s.nian.best,10);
  assert.equal(q.pick(q.stage),false);
  q.award();
  stepUntil(()=>!game.parade);
  assert.equal(prizes.length,1);
  const next=join(game);
  assert.notDeepEqual(next.q.stage.plum,STATIONS[0].plum);
  q.cancel();
  q.tick(FIXED_DT);
  assert.equal(game.parade,next.q);
  const ordinary=next.play(false);
  assert.equal(ordinary.first,false);
  assert.equal(ordinary.record,false);
  assert.equal(ordinary.coins,10+next.q.flowers*4);
  assert.equal(s.nian.parades,2);
  assert.equal(s.nian.best,10);
  assert.equal(oldQ,JSON.stringify([s.festival,s.spring,s.gear,s.life]));
});

test("Missing plum petals never blocks a lamp. Off-route clicks and normal battle keys pass through",()=>{
  const {q,game,prizes,stepUntil}=join();
  stepUntil(()=>q.age>LEG_SECONDS+.5);
  assert.equal(q.index,0);
  assert.equal(q.flower,null);
  assert.equal(q.pick(q.stage.plum),false);
  assert.equal(q.pick({x:914,y:467}),false);
  assert.equal(q.key("KeyG"),false);
  assert.equal(q.key("KeyE"),false);
  assert.ok(q.pick(q.stage));
  stepUntil(()=>q.lamps===1);
  assert.equal(q.index,1);
  assert.equal(q.flowers,0);
  assert.ok(q.flower);
  q.key("Enter");
  assert.ok(game.path.length);
  assert.ok(q.key("Escape"));
  assert.equal(game.parade,null);
  assert.equal(game.path.length,0);
  assert.equal(prizes.length,0);
  assert.equal(game.s.nian.parades,0);
});

test("A stale parade cannot consume another path or award prizes after a slot switch, departure or trial",()=>{
  for(const change of [g=>g.s=fresh(),g=>g.s.zone=1,g=>g.trial=true,g=>g.arena={},g=>g.nian={},g=>g.ko=true]){
    const {game,q,prizes}=join();
    assert.ok(q.key("Enter"));
    game.go({x:705,y:600},false);
    const s=game.s;
    change(game);
    q.tick(FIXED_DT);
    assert.equal(game.parade,null);
    assert.ok(game.path.length);
    assert.equal(q.key("Enter"),false);
    assert.equal(q.pick(q.stage),false);
    assert.equal(prizes.length,0);
    assert.equal(s.nian.parades,0);
  }
});

test("All parade paints are pre-baked and reduced effects suppress fireworks",t=>{
  let started=false,depth=0,lines=0;
  const pre=()=>assert.ok(!started,"No canvas allocations in render");
  const gradient=()=>{pre();return {addColorStop(){}};};
  const finite=(...a)=>{for(const k of a) if(typeof k==="number")assert.ok(Number.isFinite(k));};
  const g={save(){depth++;},restore(){assert.ok(--depth>=0);},
    translate:finite,rotate:finite,scale:finite,drawImage:finite,moveTo:finite,lineTo:finite,
    fillRect:finite,fillText:finite,ellipse:finite,arc:finite,quadraticCurveTo(){lines++;},
    beginPath(){},stroke(){},fill(){},createLinearGradient:gradient,createRadialGradient:gradient};
  const keep=["document","Path2D"].map(k=>[k,globalThis[k]]);
  t.after(()=>{for(const [k,v] of keep) if(v===undefined) delete globalThis[k];else globalThis[k]=v;});
  const game=new Game(fresh());
  globalThis.Path2D=class { constructor(){pre();} ellipse(){pre();} };
  globalThis.document={createElement(){pre();return {getContext:()=>g};}};
  const {q,play}=join(game);
  started=true;
  const v={c:g,x:0,y:0,w:1030,h:580,inView:()=>true,preset:{id:"high"},vfx:{lite:false}};
  const assets={folk:{width:1254},paradeHead:{width:410}};
  q.tick(FIXED_DT);
  q.paint(v,assets);
  q.overlay(v);
  play(false);
  q.tick(FIXED_DT);
  q.paint(v,assets);
  q.overlay(v);
  assert.ok(lines>0);
  lines=0;v.vfx.lite=true;
  q.paint(v,assets);
  q.overlay(v);
  assert.equal(lines,0);
  assert.equal(depth,0);
});

test("The inner plum route can also be completed without changing time or exceeding the save caps",()=>{
  const s=fresh();
  s.nian=nianState({parades:3,best:6});
  s.coins=1e14-4;
  s.ore=1e14;
  const {play}=join(new Game(s));
  const result=play(true);
  assert.deepEqual(result,{count:10,coins:4,ore:0,first:false,record:true});
  assert.equal(s.coins,1e14);
  assert.equal(s.ore,1e14);
  assert.equal(s.nian.parades,4);
  assert.equal(s.nian.best,10);
});
