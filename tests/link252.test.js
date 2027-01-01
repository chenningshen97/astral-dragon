import test from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {fresh,stats} from "../js/story.js";
import {FIXED_DT as dt} from "../js/perf.js";

function trial(w){
 const g=new Game(fresh());g.spar("dummy");
 if(w)g.command("weapon"+w);
 return g;
}
function step(g,n=1){for(let i=0;i<n;i++)g.tick(dt,{});}
function advance(g,u){
 for(let i=0;i<240&&g.flow241.cast?.u<u;i++)step(g);
 assert.ok(g.flow241.cast?.u>=u);
}
// Cast objects are recycled. Observe scheduled beats before the next skill
// overwrites them, independently of any passive or bonus damage.
function watch(g,slot){
 const f=g.flow241,beat=f.beat,seen=[];
 assert.ok(g.command("flow"+slot));
 const id=f.cast.id,total=f.cast.beats.length;
 f.beat=function(c){if(c.id===id)seen.push(c.hits);return beat.call(this,c);};
 return ()=>{
  for(let i=0;i<90&&f.cast?.id===id;i++)step(g);
  assert.deepEqual(seen,Array.from({length:total},(_,i)=>i+1));
 };
}

test("I → O and O → L keep every late beat for both buffered and direct inputs",()=>{
 for(const w of [4,5])for(const slot of [1,2])for(const u of [.67,.78]){
  const g=trial(w),check=watch(g,slot);
  advance(g,u);
  assert.ok(g.command("flow"+(slot+1)));
  if(w===5&&slot===2)g.command("flowRelease");
  check();
  assert.equal(g.flow241.cast.id,4*w+slot+1);
  assert.equal(g.flow241.cast.holding,false);
 }
});

test("K after L waits for the sword rain, 100-chain coda and sheathe hit, then fires once",()=>{
 for(const w of [0,1,4]){
  const g=trial(w),f=g.flow241;
  if(w===1)Object.assign(f.weave,{count:100,open:true,next:-1});
  const check=watch(g,3);
  advance(g,.78);
  let keys=0;f.extreme.onInput=k=>{if(k===4)keys++;};
  g.p.energy=100;
  assert.ok(g.command("skill"));
  assert.equal(g.p.energy,100);
  assert.equal(g.p.cast,0);
  check();
  assert.equal(keys,1);
  assert.equal(f.cast,null);
  assert.equal(g.p.energy,0);
  assert.ok(g.p.enhanced&&g.p.pulse>0);
  assert.equal(g.kSpan241,stats(g.s).cool*1.15);
  if(w===1)assert.ok(f.ascend.fx.some(e=>e.kind==="coda"&&e.life>0));
 }
});

test("unavailable K preserves buffered cuts, the active dance and the ordinary cooldown buffer",()=>{
 const g=trial(1),d=g.flow241.weave;
 g.command("flow0");g.command("attack");
 assert.equal(g.command("skill"),false);
 assert.equal(d.buffered,1);
 step(g,40);
 assert.equal(d.count,1);
 g.kLock241=g.p.skill=3;
 g.command("skill");
 assert.equal(d.count,1);
 g.kLock241=g.p.energy=0;
 g.command("skill");
 assert.equal(d.count,1);
 g.p.skill=0;g.command("ultimate");
 assert.equal(d.count,1);
 g.p.skill=.11;g.command("skill");
 assert.ok(g.p.bufferSkill>0);
 step(g,18);
 assert.ok(g.p.ars.skill.life>0);
 assert.equal(d.count,0);
});

test("normal K rechecks availability, and dash or focus loss clears a queued K",()=>{
 for(const action of ["ready","locked","dash","flowAbort"]){
  const g=trial(4);
  g.command("flow3");advance(g,.78);g.p.energy=0;
  assert.ok(g.command("skill"));
  if(action==="locked")g.p.skill=g.kLock241=2;
  if(action==="dash"||action==="flowAbort")g.command(action);
  if(action==="dash")assert.ok(g.p.dash>0);
  step(g,40);
  assert.equal(g.p.ars.skill.life>0,action==="ready");
  assert.equal(g.flow241.queue,-1);
 }
});
