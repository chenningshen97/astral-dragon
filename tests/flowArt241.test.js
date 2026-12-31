import {test} from "node:test";
import assert from "node:assert/strict";
import {drawFlow241,flowPose241} from "../js/flowArt241.js";
import {flowCell241} from "../js/flowPose241.js";
import {skills241} from "../js/flowData241.js";

// Also exercises the asset-free / reduced renderer in headless environments.
function rig(){
 let n=0,stamp=0;
 const stack=[];
 const c={globalAlpha:1,globalCompositeOperation:"source-over",
  save(){stack.push([this.globalAlpha,this.globalCompositeOperation]);},
  restore(){assert.ok(stack.length);[this.globalAlpha,this.globalCompositeOperation]=stack.pop();},
  tally(){assert.equal(stack.length,0);assert.equal(this.globalAlpha,1);assert.equal(this.globalCompositeOperation,"source-over");return n;},
  signature(){return stamp;}
 };
 for(const method of ["translate","rotate","scale","beginPath","closePath","rect","moveTo","lineTo",
  "arc","ellipse","quadraticCurveTo","bezierCurveTo","stroke","fill","clip","drawImage"]){
  c[method]=function(...args){
   n++;
   assert.ok(this.globalAlpha>=0&&this.globalAlpha<=1);
   if(method==="arc"||method==="ellipse")assert.ok(args[2]>=0);
   if(method==="ellipse")assert.ok(args[3]>=0);
   stamp=Math.imul(stamp,31)+method.length|0;
   for(const v of args)if(typeof v==="number"){
    assert.ok(Number.isFinite(v),method);
    stamp=Math.imul(stamp,31)+Math.round(v*100)|0;
   }
  };
 }
 return c;
}
function state(id,u,branch=0){
 const q=skills241[id];
 return {weapon:q.w,cast:{...q,beats:id===3&&branch===2?[.62]:q.hits,hits:q.hits.filter(v=>v<=u).length,
  u,x:100,y:380,tx:302,ty:360,dx:.94,dy:-.34,charge:1,held:1.2,age:q.duration*u,
  stage:3,holding:false,empowered:branch!==0,branch,parried:2}};
}
function sample(c,f,lite){
 for(const front of [false,true])drawFlow241(c,f,147,290,1.75,lite,front,1.2);
}
test("24 distinct techniques draw deterministic, scoped layers without advancing gameplay",()=>{
 const signatures=new Set();
 for(const skill of skills241){
  const c=rig(),replay=rig(),low=rig();
  for(let frame=0;frame<=30;frame++){
   const f=state(skill.id,frame/30);
   Object.freeze(f.cast);Object.freeze(f);
   sample(c,f,false);sample(replay,f,false);sample(low,f,true);
  }
  assert.equal(c.signature(),replay.signature());signatures.add(c.signature());
  assert.ok(low.tally()>12);assert.ok(c.tally()>low.tally(),skill.name);
 }
 assert.equal(signatures.size,24);
});
test("weapon sockets, lift, and follow-through remain finite for every cel in either arena",()=>{
 const cue={},c=rig(),atlas={width:1256,height:1256};
 for(const skill of skills241)for(let i=0;i<=120;i++){
  const f=state(skill.id,i/120);
  assert.equal(flowPose241(f,1.2,cue),cue);
  assert.ok(Number.isInteger(cue.index)&&cue.index>=0&&cue.index<16);
  assert.ok(cue.rise>=0&&cue.rise<96&&cue.sy>.8&&cue.sx<1.23);
  for(const v of Object.values(cue))assert.ok(Number.isFinite(v));
  if(i===120)assert.equal(cue.rise,0);
  flowCell241(c,atlas,cue,f,cue,false);
 }
 assert.equal(flowPose241(null,0,cue).index,-1);assert.ok(c.tally()>0);
});
test("charge, advanced branches, impacts, lingering summons and storm outlive a pose safely",()=>{
 const c=rig(),cue={};
 for(const id of [3,7,11,15,19,23])for(const branch of [1,2]){
  for(const u of [.07,.21,.52,.625,.82,.99]){
   const f=state(id,u,branch);
   f.flash=.15;f.hitX=297;f.hitY=319;
   if(id===23){
    f.cast.holding=true;
    assert.equal(flowPose241(f,4,cue).index,8);
    sample(c,f,true);
    f.cast.holding=false;
   }
   sample(c,f,false);
   f.echo=f.cast;f.echo.age=f.cast.duration+.13;f.echo.u=1;f.cast=null;
   Object.assign(f,{blades:3,orbits:4,clone:3,cloneWait:.11,storm:2,stormX:294,stormY:310});
   sample(c,f,true);
  }
 }
 assert.ok(c.tally()>2000);
});
