import test from "node:test";
import assert from "node:assert/strict";
import {Path240} from "../js/path240.js";
function path(id){
 const claims=[],q=new Path240(id,{finish:ok=>claims.push(ok)});
 const tap=code=>{q.key(code,true);q.key(code,false);};
 const tick=n=>{for(let i=0;i<n;i++)q.step(1/120);};
 return {q,tap,tick,claims};
}
const keys=["KeyW","KeyA","KeyS","KeyD"];
test("six paths can be played from start to chest without directly changing progression",()=>{
 for(let i=0;i<6;i++){
  const {q,tap,tick,claims}=path(i);
  for(let n=0;n<775&&!q.done;n++){
   if(i===1&&(!q.jump||q.canLand)||i===2&&!q.jump&&q.cold(q.progress+1))tap("Space");
   else if(i===5&&!q.echo&&!q.kick&&q.answer<q.sequence.length)tap(keys[q.sequence[q.answer]]);
   else if((i===0||i===3||i===4)&&!q.target&&(i!==4||q.wind<1.83))tap("KeyF");
   tick(15);
  }
  assert.equal(q.progress,q.goal,"path "+i);
  assert.deepEqual(claims,[]);
  tap("KeyF");tap("Space");tick(515);q.pointer(1200,753);tick(120);
  assert.deepEqual(claims,[true],"single chest reward per visit");
 }
});
test("lantern navigation supports mouse, relinquishes steering on blur, and requires the next lamp",()=>{
 const {q,tick}=path(0);
 const {x,y}=q.nodes[2];
 q.pointer(x,y);tick(280);assert.equal(q.progress,0);
 q.pointer(q.next.x-q.cam,q.next.y);tick(180);assert.equal(q.progress,1);
 q.key("KeyD",true);tick(8);q.blur();
 const pos=q.p.x;
 tick(43);assert.equal(q.p.x,pos);
});
test("vine release requires the gold window and failed swings restore the third marker",()=>{
 const {q,tap,tick}=path(1);
 for(let i=0;i<4;i++){
  tap("Space");tick(125);assert.equal(q.canLand,true);tap("Space");tick(40);
 }
 assert.equal(q.progress,4);assert.equal(q.checkpoint,3);
 tap("Space");tick(21);tap("Space");assert.ok(q.fall);
 tick(80);assert.equal(q.progress,3);assert.equal(q.p.x,q.nodes[3].x);
 tap("Space");tick(255);assert.equal(q.progress,3);assert.equal(q.jump,null);
});
test("hot stone is unsafe at takeoff unless Xuanwu seals it, and freezing has a cooldown",()=>{
 const {q,tap,tick}=path(2);
 tick(115);assert.equal(q.cold(1),false);
 tap("Space");tick(88);assert.ok(q.fall);
 tick(165);assert.equal(q.progress,0);assert.equal(q.cold(1),false);
 tap("KeyF");assert.equal(q.cold(1),true);
 tick(14);const cd=q.cool;tap("KeyF");assert.equal(q.cool,cd);
 tap("Space");tick(85);assert.equal(q.progress,1);
});
test("mirror reflects vertical movement and both plates must be occupied",()=>{
 const {q,tap,tick}=path(3);
 const y=q.shade.y;
 q.key("KeyW",true);tick(10);q.key("KeyW",false);assert.ok(q.shade.y>y);
 tap("Space");tick(150);assert.ok(q.shade.frozen);
 const {x}=q.shade;
 q.key("KeyD",true);tick(12);q.key("KeyD",false);assert.equal(q.shade.x,x);
 tap("Space");assert.equal(q.shade.frozen,false);assert.equal(q.progress,0);
 tap("Space");tick(130);tap("KeyF");tick(225);assert.equal(q.progress,1);
});
test("sandstorm shelter is safe while walking into the wind restarts the crossing",()=>{
 const {q,tick}=path(4);
 tick(410);assert.equal(q.danger,true);assert.ok(q.shelter);
 q.key("KeyD",true);tick(45);assert.ok(q.fall);
 tick(68);assert.equal(q.p.x,q.nodes[0].x);
});
test("star memory uses visible order, rejects input while listening and recovers from rapid mistakes",()=>{
 const {q,tap,tick}=path(5);
 const flashes=[];
 tap(keys[q.sequence[0]]);assert.equal(q.answer,0);
 while(q.echo>0){
  if(q.lit>=0&&flashes.at(-1)!==q.lit)flashes.push(q.lit);
  tick(1);
 }
 assert.deepEqual(flashes,q.sequence);
 tap(keys[flashes[0]]);assert.ok(q.kick);
 tap(keys[(flashes[1]+1)%4]);assert.equal(q.answer,0);
 assert.ok(q.echo);assert.equal(q.kick,0);assert.equal(q.rune,-1);
});
