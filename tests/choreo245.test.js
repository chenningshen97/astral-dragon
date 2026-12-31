import {test} from "node:test";
import assert from "node:assert/strict";
import {skills241} from "../js/flowData241.js";
import {flowPose241} from "../js/flowPose241.js";
import {planFoley242,bake242,VARIANTS242,RATE242} from "../js/foley242.js";

function pose(id,u,count=8){
 const cast=Object.freeze({...skills241[id],u,dance243:!!count&&id!==7,
  bank243:id===7?count:0,special244:id===7&&count>=50});
 return flowPose241({cast},0,{});
}

test("连舞 U 低身穿过、I 回旋，左右刀在命中时交替，末刀可直接接普攻",()=>{
 for(const id of [4,5]){
  let prev=pose(id,0),peak=0;
  for(let i=1;i<=240;i++){
   const next=pose(id,i/240);
   assert.ok(Math.abs(next.swing-prev.swing)<.06);
   assert.ok(Math.abs(next.rise-prev.rise)<1);
   peak=Math.max(peak,next.rise);
   prev=next;
  }
  assert.ok(peak<= (id===4?5:13));
  assert.ok(peak<pose(id,id===4?.32:.41,0).rise);
  const beats=skills241[id].hits;
  for(const [i,beat] of beats.entries()){
   const stroke=pose(id,beat);
   assert.equal(stroke.trail,1);
   assert.equal(Math.sign(stroke.swing),i%2?1:-1);
  }
  assert.ok(pose(id,beats.at(-1)+.03).rise<=2);
  assert.equal(prev.rise,0);
  assert.equal(prev.dx,0);
  assert.equal(prev.swing,0);
 }
});

test("普通和血月终舞第六刀腾空，末刀准确落地，收势回到站姿",()=>{
 const hits=skills241[7].hits;
 for(const n of [4,50]){
  const rise=pose(7,hits.at(-2),n),land=pose(7,hits.at(-1),n),rest=pose(7,1,n);
  assert.ok(rise.rise>=35);
  assert.equal(land.rise,0);
  assert.ok(land.sy<.94&&land.trail===1);
  assert.equal(rest.rise,0);
  assert.equal(rest.sy,1);
  assert.equal(rest.sx,1);
 }
});

test("连舞门音让位于命中，连击音色交替渐厚，终舞瞬态集中低频",()=>{
 const beat=n=>planFoley242("beat243",n);
 assert.equal(planFoley242("step243",-1).minor,true);
 assert.ok(beat(1).pan*beat(2).pan<0);
 assert.ok(beat(49).gain>beat(1).gain&&beat(49).pitch<beat(1).pitch);
 assert.ok(beat(4).gain>beat(3).gain);
 assert.ok(beat(50).gain<beat(49).gain);
 const end=planFoley242("coda243",50);
 assert.ok(end.gain>planFoley242("coda243",4).gain&&end.gain<.8);
 for(let i=0;i<VARIANTS242;i++){
  // Compare the fraction of energy under a 260 Hz low pass.
  function low(cue){
   const pcm=bake242(cue.key,i);
   assert.ok(pcm.length/(cue.pitch*RATE242)<(cue===end?.21:.12));
   let bass=0,total=0,p=0;
   for(const x of pcm){p+=.066*(x-p);bass+=p*p;total+=x*x;}
   return bass/total;
  }
  assert.ok(low(end)>1.8*Math.max(low(beat(1)),low(beat(4))));
 }
});
