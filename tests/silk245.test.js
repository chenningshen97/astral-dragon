import {test} from "node:test";
import assert from "node:assert/strict";
import {drawFlow241} from "../js/flowArt241.js";
import {skills241} from "../js/flowData241.js";
import {weaveSilk243} from "../js/veil243.js";

// No gradient methods: a per-frame gradient is a test failure. Capture a
// geometry signature without depending on the native canvas implementation.
function frame(count,stroke245,angle245,lite=false,weapon=1,u=.58){
 let ops=0,hash=0;
 const stack=[];
 const c={globalAlpha:.91,globalCompositeOperation:"source-over",
  save(){stack.push([this.globalAlpha,this.globalCompositeOperation]);},
  restore(){[this.globalAlpha,this.globalCompositeOperation]=stack.pop();}
 };
 for(const op of ["translate","rotate","scale","beginPath","closePath","rect","moveTo","lineTo",
  "arc","ellipse","quadraticCurveTo","bezierCurveTo","stroke","fill","clip","drawImage"]){
  c[op]=(...args)=>{
   assert.ok(c.globalAlpha>=0&&c.globalAlpha<=1);
   ops++;
   hash=Math.imul(hash,31)+op.length|0;
   for(const v of args)if(typeof v==="number"){
    assert.ok(Number.isFinite(v),op);
    hash=Math.imul(hash,31)+Math.round(v*100)|0;
   }
  };
 }
 const end=stroke245===3,q=stroke245<0?null:skills241[4+stroke245];
 const weave=Object.freeze({count:end?0:count,last:count,flash:!end&&count?.13:0,
  end:end?.6*(1-u):0,phase:0,stroke245,angle245,side:0});
 const cast=q?Object.freeze({...q,u,age:q.duration*u,bank243:end?count:0,dance243:!end,
  beats:q.hits,hits:1,x:90,y:300,tx:370,ty:280,dx:1,dy:0}):null;
 const f=Object.freeze({clock:2.05+u,weapon,weave,cast});
 weaveSilk243(c,f,210,290,lite);
 for(const front of [false,true])drawFlow241(c,f,210,290,f.clock,lite,front,1.2);
 assert.equal(stack.length,0);assert.equal(c.globalAlpha,.91);assert.equal(c.globalCompositeOperation,"source-over");
 return {ops,hash};
}

test("绯影 · 刀尖跟随确认的攻击方向，脱离连舞后不残留",()=>{
 assert.equal(frame(0,-1,0).ops,0);
 assert.equal(frame(30,-1,0,false,2).ops,0);
 assert.notEqual(frame(6,-1,.4).hash,frame(6,-1,-.4).hash);
 assert.notEqual(frame(6,-1,0).hash,frame(6,-1,Math.PI).hash);
});
test("绯影 · 连舞与终舞可重复绘制，减弱特效减少工作量，长链开销封顶",()=>{
 for(const key of [-1,0,1,3]){
  for(const u of [.15,.5,.81,.97]){
   const high=frame(50,key,.67,false,1,u);
   assert.deepEqual(frame(50,key,.67,false,1,u),high);
   assert.deepEqual(frame(100000,key,.67,false,1,u),high);
   assert.ok(high.ops>frame(50,key,.67,true,1,u).ops);
  }
  assert.notEqual(frame(4,key,0).hash,frame(30,key,0).hash);
 }
});
