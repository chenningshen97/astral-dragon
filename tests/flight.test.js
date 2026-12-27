import test from "node:test";
import assert from "node:assert/strict";
import { Flight, FLIGHT_ROUTES } from "../js/flight.js";
import { drawFlight, prepareFlightArt } from "../js/flightArt.js";

const still={x:0,y:0,dash:false};
function run(f,n,keys=still) {
  for(let i=0;i<n;i++) f.step(keys);
}
function events(f) {
  const log=[];
  f.onEvent=kind=>log.push(kind);
  return log;
}

// Follow the visible trail with ordinary directional keys and 200 ms
// reaction time. No knowledge of offscreen objects or state mutations.
function follow(f,branch=-1) {
  const keys={x:0,y:0,dash:false};
  for(let tick=0;tick<=f.duration*120 && !f.done;tick++) {
    if(tick%24===0) {
      keys.y=0;
      for(let i=f.first;i<f.last;i++) {
        const o=f.points[i];
        if(o.kind==="thorn" || o.kind==="wind" || o.branch===-branch ||
          o.x<f.x+f.speed*.1 || o.x>1280) continue;
        if(Math.abs(o.y-f.y)>20) keys.y=Math.sign(o.y-f.y);
        break;
      }
    }
    f.step(keys);
  }
}

test("Night flight is deterministic and each seeded course has a safe, readable keyboard route",()=>{
  for(const [i,route] of FLIGHT_ROUTES.entries()) {
    for(const seed of [1,2,8381,0xffffffff]) {
      const f=new Flight(i,0,seed);
      assert.deepEqual(f.points,new Flight(i,0,seed).points);
      const log=events(f);
      follow(f);
      assert.ok(f.done && f.won);
      assert.equal(f.tick,120*route.duration);
      assert.equal(f.t,route.duration);
      assert.equal(f.hearts,route.hearts);
      assert.equal(f.rank,"S");
      assert.ok(f.stars>=route.goal && f.bestCombo>=24);
      assert.equal(log.filter(k=>k==="goal").length,1);
      assert.equal(log.at(-1),"win");
      const final=[f.tick,f.stars,f.score,f.hearts,log.length];
      run(f,300,{x:1,y:-1,dash:true});
      assert.deepEqual([f.tick,f.stars,f.score,f.hearts,log.length],final);
    }
  }
});

test("Health fork and high-value fork give different reasons to take each route",()=>{
  const a=new Flight(0),b=new Flight(0);
  a.hearts--;b.hearts--;
  const high=events(a),low=events(b);
  follow(a,-1);follow(b,1);
  assert.ok(a.won && b.won);
  assert.ok(a.score>b.score && a.stars>b.stars);
  assert.equal(a.hearts,a.maxHearts-1);
  assert.equal(b.hearts,b.maxHearts);
  assert.equal(b.rank,"A");
  assert.ok(high.includes("double") && !low.includes("double"));
  assert.ok(low.includes("heal") && !high.includes("heal"));
});

test("Failing to steer cannot clear the course, and reaching the end alone is not a win",()=>{
  for(let i=0;i<3;i++) {
    const f=new Flight(i);
    const log=events(f);
    run(f,f.duration*120);
    assert.ok(f.done && !f.won && f.hearts===0);
    assert.equal(log.filter(k=>k==="hit").length,f.maxHearts);
    assert.equal(log.filter(k=>k==="lose").length,1);
    assert.equal(f.rank,"C");
  }
  const f=new Flight(0);
  run(f,f.duration*120,{x:0,y:-1,dash:false});
  assert.equal(f.t,f.duration);
  assert.ok(f.done && !f.won && f.hearts>0 && f.stars<f.goal);
});

test("Food effects are independent, and course wind and oscillation increase in stages",()=>{
  for(let i=0;i<3;i++) {
    const f=new Flight(i),shield=new Flight(i,1),magnet=new Flight(i,2);
    assert.equal(shield.hearts,f.hearts+1);
    assert.equal(shield.radius,f.radius);
    assert.equal(magnet.maxHearts,f.maxHearts);
    assert.ok(magnet.radius>f.radius);
    assert.equal(f.points.some(o=>o.kind==="wind"),i>0);
    assert.equal(f.points.some(o=>o.drift),i>1);
    run(f,120*7);
    if(i) assert.ok(Math.abs(f.wind)>80);
    else assert.equal(f.wind,0);
  }
  const f=new Flight(19,91);
  assert.equal(f.course,0);
  assert.equal(f.boost,0);
  const magnet=new Flight(0,2);
  const sign=Math.sign(f.points[1].base-360);
  f.y=magnet.y=360-sign*65;
  run(f,190);run(magnet,190);
  assert.equal(f.stars,0);
  assert.equal(magnet.stars,1);
});

test("Dash has a real edge, buffered input, steering and an exact 150-tick cooldown",()=>{
  const f=new Flight();
  const log=events(f),held={dash:true,y:-1,x:0};
  f.step(held);
  assert.equal(f.dashCd,f.dashCdMax);
  assert.ok(f.dashing && f.x>300 && f.y<360);
  run(f,32,held);
  assert.equal(f.dashing,0);
  run(f,116,held);
  assert.ok(f.dashCd>0);
  f.step(still);
  f.step(still);
  assert.equal(f.dashCd,0);
  assert.deepEqual(log,["dash"]);
  f.step(held);
  run(f,142,still);
  f.step(held);
  assert.equal(log.filter(x=>x==="dash").length,2);
  run(f,7);
  assert.equal(log.filter(x=>x==="dash").length,3);
  run(f,200,held);
  assert.equal(log.filter(x=>x==="dash").length,3);
  assert.ok(f.x>=133 && f.x<=610 && f.y>=143 && f.y<=591);
});

test("Thorns break once on a timed dash, otherwise cut the chain and give a recovery window",()=>{
  const f=new Flight(), b=new Flight();
  const th=f.points.find(o=>o.kind==="thorn");
  const start=Math.round((th.at-.32)*120);
  const dash=events(f),hit=events(b);
  run(f,start);run(b,start);
  run(f,40,{x:0,y:0,dash:true});run(b,40);
  assert.equal(f.hearts,f.maxHearts);
  assert.equal(f.breaks,1);
  assert.equal(dash.filter(k=>k==="break").length,1);
  assert.equal(b.hearts,b.maxHearts-1);
  assert.ok(b.invulnerable>0);
  assert.equal(hit.filter(k=>k==="hit").length,1);
  assert.equal(b.combo,0);
  run(b,160);
  assert.equal(b.invulnerable,0);
});

test("Canvas frames are read-only and need no new surfaces or gradients after preload",t=>{
  const prior=Object.getOwnPropertyDescriptor(globalThis,"document");
  t.after(()=>prior ? Object.defineProperty(globalThis,"document",prior) : delete globalThis.document);
  let depth=0,surfaces=0,gradients=0,sprites=0;
  const noop=()=>{};
  const gradient=()=>{gradients++;return {addColorStop:noop};};
  const c=new Proxy({
    save:()=>depth++,restore:()=>depth--,drawImage:()=>sprites++,
    createLinearGradient:gradient,createRadialGradient:gradient,globalAlpha:1,
  },{get:(a,k)=>a[k]??noop});
  globalThis.document={createElement(){surfaces++;return {getContext:()=>c};}};
  prepareFlightArt();
  const count=[surfaces,gradients];
  const f=new Flight(2);
  for(let i=0;i<1380;i+=12) {
    run(f,12);
    const before=JSON.stringify(f);
    drawFlight(c,f,false,false);
    drawFlight(c,f,true,true);
    assert.equal(depth,0);
    assert.equal(JSON.stringify(f),before);
  }
  assert.ok(sprites>100);
  assert.deepEqual([surfaces,gradients],count);
});
