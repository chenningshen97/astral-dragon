import test from "node:test";
import assert from "node:assert/strict";
import {packState,Pack240,packInfo,Caravan240,makeActors} from "../js/pd240.js";
import {canHatch,bond,join,rainBit,trailBit,favourite} from "../js/pdState240.js";

function api(){
 return {d:{chapter:0,pair:[0,1],pack:packState(),hatched:0},s:{},t:0,closed:false,saves:0,
  sound(){},save(){this.saves++;},img(){return null;},finish(){this.closed=true;}};
}
function steps(target,n){for(let j=0;j<n;j++)target.step(1/120);}
test("Star companions: corrupt slots recover independently without touching older saves",()=>{
 const bad={chosen:99,animals:[{temper:NaN,bond:-1,mood:Infinity,steps:"9",memories:-60},null,{last:3,mood:71,steps:701.3}]};
 const out=packState(bad);
 assert.equal(out.animals.length,5);assert.equal(out.chosen,4);
 assert.deepEqual(out.animals[0],packState().animals[0]);
 assert.equal(out.animals[2].last,3);
 out.animals[2].mood++;assert.equal(bad.animals[2].mood,71);
 assert.deepEqual(packState(JSON.parse(JSON.stringify(out))),out);
 assert.equal(out.animals[2].steps,701.3);
 assert.deepEqual(packState(null),packState({}));
});
test("Star companions: pair assignment swaps members and reserves the fifth seat for 归星",()=>{
 const {d}=api();
 assert.equal(join(d,4,0),false);assert.equal(join(d,0,2),false);assert.equal(join(d,2.4,0),false);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  join(d,i,0);join(d,j,1);assert.notEqual(...d.pair);assert.equal(d.pair[1],j);
 }
 join(d,2,0);join(d,3,1);join(d,2,1);
 assert.deepEqual(d.pair,[3,2]);
});
test("Star companions: gated egg, cub, adult and divine metamorphosis survive save/load",()=>{
 const {d}=api();
 assert.equal(bond(d,4,0),null);assert.equal(bond(d,3,8),null);
 d.chapter=1;assert.match(canHatch(d),/6/);
 assert.equal(bond(d,4,0).evolve,true);assert.equal(d.hatched,1);
 d.pack=packState(d.pack);
 for(let i=0;i<20;i++)bond(d,4,i%8);
 assert.equal(d.pack.animals[4].bond,100);assert.equal(d.hatched,1);
 d.chapter=5;bond(d,4,1);assert.equal(d.hatched,2);
 d.chapter=11;bond(d,4,1);assert.equal(d.hatched,2);
 d.chapter=12;bond(d,4,4);assert.equal(d.hatched,3);
 assert.equal(bond(d,4,4).evolve,false);assert.equal(d.hatched,3);
});
test("Star companions: six personalities prefer different care, repeated gestures have diminishing returns",()=>{
 for(let i=0;i<6;i++){
  const {d}=api();d.pack.animals[1].temper=i;
  const a=bond(d,1,favourite[i]),b=bond(d,1,favourite[i]),c=bond(d,1,(favourite[i]+1)%8);
  assert.ok(a.liked&&!c.liked&&a.gain>c.gain&&b.gain===1);
 }
});
test("Pack screen: interactions commit on completion once and keyboard/pointer locks agree",()=>{
 const a=api(),p=new Pack240(a);
 p.key("Digit5",true);assert.equal(p.i,0);
 a.d.chapter=1;p.pointer(62,591,true);assert.equal(p.i,4);
 p.pointer(212,710,true);p.key("Digit1",true);p.pointer(315,701,true);
 assert.equal(p.i,4);assert.equal(p.active,0);assert.equal(a.d.hatched,0);
 steps(p,370);assert.equal(a.d.hatched,1);assert.equal(p.active,-1);
 const n=a.saves;steps(p,500);assert.equal(a.saves,n);
 p.key("KeyB",true);assert.match(packInfo(p).text,/额头/);
 p.pointer(113,371,true);p.pointer(1346,577,true);assert.deepEqual(a.d.pair,[0,2]);
 for(const code of ["KeyA","KeyS","KeyD","KeyF","KeyZ","KeyX","KeyC","KeyV"]){
  p.key(code,true);steps(p,360);
 }
 assert.equal(a.d.pack.animals[2].memories,255);
 p.pointer(1321,54,true);assert.equal(a.closed,true);
});
test("Travelling companions: rain and walking memories are unique and mounting removes the duplicate",()=>{
 const a=api(),c=new Caravan240(a),animal=a.d.pack.animals[0];
 for(let j=0;j<330;j++)c.step(1/120,400+Math.abs(910-j*10%1820),600,1,true,true);
 assert.equal(animal.memories,rainBit|trailBit);assert.equal(animal.bond,6);
 assert.equal(c.slots[2].parked,true);
 a.d.chapter=2;a.d.hatched=1;
 for(let j=0;j<360;j++)c.step(1/120,1780,960,1,false,true,0);
 assert.equal(c.slots[0].parked,true);assert.equal(c.slots[2].parked,false);
 assert.ok(c.slots[2].x>1440&&c.slots[2].y>810);assert.equal(animal.bond,6);
});
test("Actor construction has no DOM dependency and does not mutate the gameplay save",()=>{
 const a=api(),before=JSON.stringify(a);
 const actors=makeActors(a);
 actors.pet(null,4,0,0,106);actors.hero(null,0,0,0);
 assert.equal(JSON.stringify(a),before);
});
