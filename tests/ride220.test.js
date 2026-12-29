import test from "node:test";
import assert from "node:assert/strict";
import {mount219,stepRide219,rideAction220,drawRide219} from "../js/ride219.js";
import {wingBeat220} from "../js/rideMotion220.js";
import {FIXED_DT as h} from "../js/perf.js";

function saddle(id){
 const m=mount219(),p={x:455,y:375,face:1};
 stepRide219(m,p,0,id);
 return {m,p,step(count,x=0,y=0){
  for(let i=0;i<count;i++){
   p.x+=x;p.y+=y;stepRide219(m,p,h,id,true);
  }
 }};
}
test("220 · turning travels down the spine after the reins, braking decays without moving the actor",()=>{
 const {m,p,step}=saddle(0),a=m.saddle;
 step(58,3);step(5,0,3);
 assert.ok(a.roll>.01&&a.tail<a.roll);
 const first=a.tail;
 step(19,0,3);assert.ok(a.tail>first);
 const x=p.x,y=p.y;
 step(4);assert.ok(a.brake>.7);
 step(208);assert.ok(a.brake<.001&&Math.abs(a.tail)<.001);
 assert.equal(p.x,x);assert.equal(p.y,y);
});
test("220 · action timing, orientation, dive contact and cancellation stay on the fixed clock",()=>{
 const {m,step}=saddle(2),a=m.saddle;
 assert.ok(rideAction220(m,"skill",0,-2));step(10);
 assert.equal(a.facing,-1);assert.ok(a.charge>.9);assert.equal(a.flash,0);
 step(12);assert.ok(a.flash>.9);step(60);assert.equal(a.kind,"");
 rideAction220(m,"dash");step(12);assert.ok(a.dash>.9);
 rideAction220(m,"dive");assert.equal(a.dash,0);step(20);assert.ok(a.dive>.99);step(19);
 assert.ok(a.impact>.99);assert.equal(a.dive,0);
 rideAction220(m,"attack",-2,.01);step(10);
 assert.equal(a.face,-1);assert.equal(a.facing,0);assert.ok(a.flash>.89);
 step(45);assert.equal(a.kind,"");assert.equal(a.thrust,0);
});
test("220 · mount changes and warp clear wind, action and posture, preserving all reusable buffers",()=>{
 const {m,p,step}=saddle(1),s=m.saddle,buf=m.trail;
 step(20,1,1);rideAction220(m,"skill");step(12);
 assert.ok(s.charge>0);
 stepRide219(m,p,0,2);
 assert.equal(s.kind,"");assert.equal(s.charge,0);assert.equal(m.wind,0);
 rideAction220(m,"dash");p.y+=128;
 stepRide219(m,p,h,2);assert.equal(s.dash,0);assert.equal(m.samples,0);
 stepRide219(m,p,0,-1);assert.equal(rideAction220(m,"attack"),false);
 assert.equal(s,m.saddle);assert.equal(buf,m.trail);
});
test("220 · speed and direction changes do not accumulate pose errors at full zoom and low FX",()=>{
 // Exercise the drawing path without DOM sprites; any new per-frame gradient
 // or unbounded geometry call will fail here.
 let saves=0,count=0;
 const c=new Proxy({}, {get:(o,k)=>k==="save"?()=>saves++:k==="restore"?()=>saves--:
    k==="createRadialGradient"?()=>assert.fail("no gradient here"):(...args)=>{
     count++;assert.ok(args.every(x=>Number.isFinite(x)||typeof x==="boolean"));
    }});
 for(let id=0;id<4;id++){
  const {m,step}=saddle(id),buf=m.trail;
  assert.equal(rideAction220(m,"constructor"),false);
  for(let i=0;i<480;i++){
   if(i%120===0)rideAction220(m,["attack","skill","dive","dash"][i/120],1,-1);
   step(1,Math.cos(i*.08)*4,Math.sin(i*.08)*4);
   assert.ok(Math.abs(wingBeat220(m))<=1);
   if(i%8===0)drawRide219(c,m,m.x,m.y,1.96,i%3===0,i%2===0,i%5===0);
  }
  assert.equal(m.trail,buf);
  assert.ok(Object.values(m.saddle).every(v=>typeof v==="string"||Number.isFinite(v)));
 }
 assert.ok(count>300);assert.equal(saves,0);
});
