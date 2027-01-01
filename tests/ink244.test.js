import {test} from "node:test";
import assert from "node:assert/strict";
import {drawFlow241} from "../js/flowArt241.js";
import {Extreme244,spells244} from "../js/extreme244.js";

function canvas(){
 const stack=[];
 const c={globalAlpha:1,ops:0,signature:0,bolts:0,anchors:[],
  save(){stack.push(this.globalAlpha);},
  restore(){assert.ok(stack.length);this.globalAlpha=stack.pop();},
  verify(){assert.equal(stack.length,0);assert.equal(this.globalAlpha,1);return this.signature;}
 };
 for(const method of ["translate","rotate","scale","beginPath","closePath","moveTo","lineTo","arc","ellipse",
  "quadraticCurveTo","bezierCurveTo","stroke","fill","drawImage"]){
  c[method]=function(...values){
   assert.ok(this.globalAlpha>=0&&this.globalAlpha<=1);
   this.ops++;
   if(method==="arc"||method==="ellipse")assert.ok(values[2]>=0);
   if(method==="ellipse")assert.ok(values[3]>=0);
   if(method==="translate")this.anchors.push(values);
   if(method==="lineTo"&&values[1]===-1090){this.bolts++;this.skyAlpha=this.globalAlpha;}
   for(const v of values)if(typeof v==="number"){
    assert.ok(Number.isFinite(v),method);
    this.signature=(Math.imul(31,this.signature)+Math.round(v*100))|0;
   }
  };
 }
 return c;
}
function rig(w){
 const p={x:95,y:382};
 return {weapon:w,extreme:new Extreme244(),a:{player:()=>p}};
}
function render(c,f,lite,scale=1){
 for(const front of [false,true])drawFlow241(c,f,95,382,2.05,lite,front,scale);
}
test("Every spear contact discharges from sky to the original world-space target in both arenas",()=>{
 for(const scale of [1,1.2]){
  const f=rig(2),c=canvas();
  for(const x of [256,449,612])f.extreme.show(f,"thunder",{x,y:313});
  render(c,f,false,scale);
  assert.equal(c.bolts,3);
  for(const x of [256,449,612])assert.ok(c.anchors.some(([dx,dy])=>dx===x&&dy===313));
  c.verify();
  f.extreme.reset();
  const empty=canvas();render(empty,f,false,scale);
  assert.equal(empty.ops,0);
 }
});
test("The nine rune orders have distinct geometry, including their overcharged versions",()=>{
 const signatures=new Set();
 for(const kind of ["magic","overload"])for(let n=0;n<spells244.length;n++){
  const f=rig(3),c=canvas();
  f.extreme.show(f,kind,{x:330,y:440},n);
  f.extreme.fx[0].life*=.64;render(c,f,false);signatures.add(c.verify());
 }
 assert.equal(signatures.size,18);
});
test("Six masteries render deterministic, scoped layers throughout each effect on the asset-free path",()=>{
 const effects=[
  ["sword",6,0],["galaxy",6,0],["blood",10,1],["blood",30,1],["moon",50,1],["thunder",1,2],
  ["plunge",1,2],["plunge",2,2],["plunge",3,2],["air",1,2],["parry",1,4],["sakura",3,4],["guard",1,5],["quake",4,5],["rift",5,5]
 ];
 for(let i=0;i<spells244.length;i++)effects.push(["magic",i,3],["overload",i,3]);
 for(const [kind,n,w] of effects){
  const c=canvas(),low=canvas(),replay=canvas();
  for(let tick=0;tick<20;tick++){
   const f=rig(w),e=f.extreme;
   Object.assign(e,{cosmetic:true,thunder:.4,swords:6,runes:"IO",parries:3,heavy:3});
   e.show(f,kind,{x:342,y:451},n);
   e.fx[0].life*=1-tick/20;
   Object.freeze(e.fx[0]);Object.freeze(e);Object.freeze(f);
   render(c,f,false);render(replay,f,false);render(low,f,true);
  }
  assert.equal(c.verify(),replay.verify());low.verify();
  assert.ok(c.ops>low.ops&&low.ops>0,kind+" "+n);
 }
});
test("Repeated hits reuse all 48 slots and keep every trunk while shedding secondary filaments",()=>{
 const f=rig(2),pool=f.extreme.fx,original=pool.slice(),high=canvas(),lite=canvas();
 for(let i=0;i<72;i++)f.extreme.show(f,"thunder",{x:111+i,y:241});
 assert.equal(pool.length,48);
 for(let i=0;i<48;i++)assert.equal(pool[i],original[i]);
 render(high,f,false);render(lite,f,true);
 high.verify();lite.verify();
 assert.equal(high.bolts,48);assert.equal(lite.bolts,48);
 assert.ok(high.ops>lite.ops);
 assert.ok(!high.anchors.some(([x,y])=>x===111&&y===241));
 assert.ok(high.anchors.some(([x,y])=>x===182&&y===241));
});

test("长枪落雷 · 白芯对齐延迟伤害，只有完整重雷保留回闪",()=>{
 function frame(n,age,lite=false){
  const f=rig(2),c=canvas();
  f.extreme.show(f,"thunder",{x:409,y:301},n);
  const hit=f.extreme.fx[0];
  hit.life-=age;
  Object.freeze(hit);
  render(c,f,lite);
  c.verify();
  assert.equal(c.bolts,1);
  return c;
 }
 const leader=frame(1,0),main=frame(1,.042),low=frame(1,.095),echo=frame(1,.133);
 assert.ok(main.skyAlpha>leader.skyAlpha&&main.skyAlpha>echo.skyAlpha);
 assert.ok(echo.skyAlpha>low.skyAlpha);
 assert.ok(frame(0,.133).skyAlpha<frame(0,.095).skyAlpha);
 assert.ok(frame(1,.133,true).skyAlpha<=frame(1,.095,true).skyAlpha);
 assert.ok(frame(1,.042,true).ops<main.ops/2);
 assert.equal(frame(1,.042).signature,main.signature);
});

test("长枪落雷 · 连刺保留每个落点，让较早的电光平滑退场",()=>{
 const f=rig(2),c=canvas(),powers=[];
 const draw=c.lineTo;
 c.lineTo=function(x,y){
  if(y===-1090)powers.push(this.globalAlpha);
  draw.call(this,x,y);
 };
 for(let i=0;i<3;i++){
  f.extreme.show(f,"thunder",{x:210+i*5,y:190});
  f.extreme.fx[i].life*=1-(.25-.05*i);
 }
 render(c,f,false);
 c.verify();
 assert.equal(c.bolts,3);
 assert.ok(powers[0]<powers[1]&&powers[1]<powers[2]);
});
