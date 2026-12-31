import {test} from "node:test";
import assert from "node:assert/strict";
import {strikes} from "../js/combat.js";
import {sampleSword} from "../js/swordMotion.js";
import {LumiRig} from "../js/rig.js";
import {flowPose241} from "../js/flowPose241.js";
import {skills241} from "../js/flowData241.js";
import {strikePhase242,motion242,second242} from "../js/motion242.js";

function snapshot(k,n,face,u,at242){
 const s=strikes[n],hit=at242??s.hit/s.span;
 const p=Object.freeze({attack:s.span*(1-u),total:s.span,face,combo:n,hit:u<hit,
  ars:{weapon:k},at242});
 const sp={},out={};
 sampleSword(sp,p,"Attack"+(n+1));
 assert.equal(motion242(sp,p,out),true);
 return {sp,out};
}

test("J • every weapon mirrors the moving wrist and edge through all five strikes",()=>{
 const spans=new Set(),banks=new Set();
 for(let k=0;k<6;k++){
  for(let n=0;n<5;n++){
   const s=strikes[n],hit=s.hit/s.span;
   const {out,sp}=snapshot(k,n,1,hit);
   if(n===0){spans.add(out.length);banks.add(sp.tilt);}
   assert.ok(Math.abs(out.phase-.4)<1e-6);
   assert.equal(out.trail,1);
   if(k===1)assert.ok(second242(sp)||sp.index>5);
   for(let j=0;j<120;j++){
    const r=snapshot(k,n,1,j/120),l=snapshot(k,n,-1,j/120);
    for(const v of Object.values(r.out))assert.ok(Number.isFinite(v));
    for(const key of ["hx","tx","shift","tilt"])assert.ok(Math.abs(r.sp[key]+l.sp[key])<1e-6);
    for(const key of ["hy","ty","squashY","lift"])assert.ok(Math.abs(r.sp[key]-l.sp[key])<1e-6);
    assert.ok(r.sp.squashY>=.81);
    assert.ok(Math.hypot(r.sp.hx-r.sp.tx,r.sp.hy-r.sp.ty)>32);
    assert.deepEqual(r.out,l.out);
   }
  }
 }
 assert.equal(spans.size,6);
 assert.equal(banks.size,6);
});

test("hunt and world attacks meet their own damage beats, with no leaked technique into other states",()=>{
 for(const h of [.32,.51,...strikes.map(s=>s.hit/s.span)]){
  assert.equal(strikePhase242(h,h),.4);
  assert.equal(strikePhase242(0,h),0);
  assert.equal(strikePhase242(1,h),1);
  assert.ok(strikePhase242(h-.00001,h)<.4&&strikePhase242(h+.00001,h)>.4);
  assert.ok(Math.abs(snapshot(5,3,1,h,h).out.phase-.4)<1e-6);
 }
 const p={attack:.2,total:.33,combo:0,ars:{weapon:2}};
 const sp={};
 sampleSword(sp,p,"Attack1");
 for(const extra of [{charging:true},{cast:.65},{follow:"air"},{follow:"execute"},{attack:0},{dash:.1},{ars:null}]){
  assert.equal(motion242(Object.freeze(sp),{...p,...extra},{}),false);
 }
 for(const weapon of [0,4,5]){
  const release={attack:.26,total:.26,chargeRelease:.28,combo:4,ars:{weapon}};
  const r={},pose={};
  sampleSword(r,release,"ChargeAttack");
  assert.ok(motion242(r,release,pose));
  assert.equal(pose.phase,.4);
  assert.equal(pose.trail,1);
 }
 const rig=new LumiRig();
 rig.hasFollowAtlas=true;
 rig.update(p,1/120,1);
 assert.equal(rig.cutting242,true);
 rig.reset();
 assert.equal(rig.cutting242,false);
 rig.update({...p,attack:0},1/120,1);
 assert.equal(rig.cutting242,false);
});

test("techniques use live branch beats, release recoil, and settle at the end of each stroke",()=>{
 const cue={};
 for(const s of skills241){
  const cast={...s,u:.4,beats:[.4]};
  flowPose241({cast:Object.freeze(cast)},7,cue);
  assert.equal(cue.trail,1);
  flowPose241({cast:{...cast,beats:[.7]}},7,cue);
  assert.equal(cue.trail,0);
  flowPose241({cast:{...s,u:1}},7,cue);
  assert.equal(cue.trail,0);
  for(const v of Object.values(cue))assert.ok(Number.isFinite(v));
 }
 const held={...skills241[23],u:0,holding:true,held:.75,charge:.65};
 flowPose241({cast:held},4,cue);
 assert.equal(cue.index,8);
 assert.equal(cue.charge,.65);
 assert.equal(cue.trail,0);
 const full=flowPose241({cast:{...held,holding:false,u:.16,charge:1}},0,{});
 const tap=flowPose241({cast:{...held,holding:false,u:.16,charge:0}},0,{});
 assert.ok(full.rise>tap.rise&&full.pull<tap.pull);
});
