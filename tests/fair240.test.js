import test from "node:test";
import assert from "node:assert/strict";
import {Fair240} from "../js/fair240.js";
import {fairNames,fairState,fairReward} from "../js/fairState240.js";
function fair(i){
 const d={fair:fairState(),tickets:4,days:8};
 const a={d,sound(){},finish(){this.done=true;},save(){this.saves++;},saves:0,hour:17,rain:true};
 return new Fair240(i,a);
}
function wait(f,t){for(let j=0;j<Math.ceil(t*120);j++)f.step(1/120);}
test("Station fairs: assignments survive roundtrip and never share references",()=>{
 const d={fair:fairState(),tickets:50};
 assert.equal(d.fair.locals.length,fairNames.length);
 for(const k of [-1,6,1.9,null])assert.equal(fairReward(d,k,0,1),null);
 assert.equal(fairReward(d,0,1,0),null);
 assert.equal(fairReward(d,0,2,1),null);
 assert.equal(d.tickets,50);
 assert.equal(fairReward(d,0,1,2).tickets,12);
 assert.equal(fairReward(d,0,1,3).tickets,0);
 assert.equal(fairReward(d,0,0,1).tickets,12);
 assert.equal(d.fair.locals[0].best,3);
 assert.equal(d.fair.locals[0].choices,3);
 assert.equal(d.tickets,74);assert.equal(d.fair.locals[1].bond,0);
 assert.deepEqual(fairState(JSON.parse(JSON.stringify(d.fair))),d.fair);
 assert.deepEqual(fairState({locals:[{choices:-1,bond:Infinity,last:10,best:"3"}]}),fairState());
});
test("Lantern market: pointer follows visible lantern pattern; both endings remembered without repeat ticket farming",()=>{
 const f=fair(0);
 for(let j=0;j<3;j++){
  for(const k of f.order)f.pointer(777+151*k,374,true);
  assert.equal(f.state,"choose");
  f.pointer(1003,j===1?528:448,true);f.choose(0);
  assert.equal(f.state,"after");assert.equal(f.api.saves,j+1);
  assert.equal(f.local.last,j===1?1:0);
  f.key("Enter",true);
 }
 assert.equal(f.local.choices,3);
 assert.equal(f.api.d.tickets,28);assert.ok(f.local.bond>=24);
 f.pointer(1341,48,true);assert.equal(f.api.done,true);
});
test("Wind chimes: no premature inputs during demonstration, replay identical, miss offers visual aid",()=>{
 const f=fair(1);f.act(f.order[0]);assert.equal(f.progress,0);
 wait(f,3.5);f.act(f.order[0]);assert.equal(f.progress,1);
 const seq=f.order.slice();f.key("KeyR",true);wait(f,3.5);
 f.act((seq[0]+1)%4);assert.equal(f.misses,1);
 for(const k of seq)f.key("Digit"+(k+1),true);
 assert.equal(f.state,"choose");assert.equal(f.score,2);
});
test("Forge: hammer cooldown and three timed strikes within the heat window",()=>{
 const f=fair(2);f.key("Space",true);f.key("Space",true);
 assert.equal(f.misses,1);
 for(let j=0;j<1200&&f.state==="play";j++){
  f.step(1/120);
  if(Math.abs(f.shuttle-f.hot)<.097)f.pointer(1000,535,true);
 }
 assert.equal(f.state,"choose");assert.equal(f.progress,3);
});
test("Fishing: release on blur, break and retry, then balance line tension with key up",()=>{
 const f=fair(3);wait(f,3);f.pointer(1003,535,true);wait(f,.6);
 assert.ok(f.reel>0);f.blur();assert.equal(f.hold,false);
 f.key("Space",true);wait(f,3);assert.equal(f.reel,0);
 assert.equal(f.misses,1);wait(f,2);
 for(let j=0;j<1800&&f.state==="play";j++){
  if(f.tension<.28)f.key("Space",true);
  if(f.tension>.74)f.key("Space",false);
  f.step(1/120);
 }
 assert.equal(f.hold,false);assert.equal(f.state,"choose");
});
test("Archaeology: sherds leave adjacency after discovery and repeated tiles award no progress",()=>{
 const f=fair(4);assert.equal(new Set(f.sites).size,3);
 f.sites=[0,1,9];assert.equal(f.count(5),3);
 for(const id of f.sites){
  const n=f.progress;f.pointer(811+id%4*127,278+Math.floor(id/4)*96,true);
  if(f.state==="play")f.act(id);assert.equal(f.progress,n+1);
 }
 assert.equal(f.count(5),0);assert.equal(f.state,"choose");
});
test("Stargazing: correct sky coordinates and shuffled keys lead to the same constellation",()=>{
 const a=fair(5),b=fair(5);
 for(let j=0;j<6;j++){
  a.pointer(a.chart[j*2],a.chart[j*2+1],true);
  b.key("Digit"+(b.orderStars[j]+1),true);
 }
 assert.equal(a.state,"choose");assert.equal(b.state,"choose");
 assert.equal(a.score,b.score);
});
