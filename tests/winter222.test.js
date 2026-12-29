import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave,preserveOriginal,backupKey,needsMigration} from "../js/story.js";
import {snowState,visitLand,unlocked,stepStory,goals,currentEvent,sites,roll,finishEvent,nextSeason,claim,memory,count,noteStep,hasIce} from "../js/winter222.js";
import {canEve,stepEve222} from "../js/iceAlly222.js";
import {SnowWalk} from "../js/snow222.js";
const again=s=>parseSave(JSON.stringify(s));

test("pre-2.2.2 migration backs up an occupied slot once and keeps all other fields",()=>{
 const s=fresh();
 s.level=61;s.coins=5400;s.garden221.inside=true;s.wyrm221.wins=2;
 delete s.den222;delete s.snow222;delete s.frost222;
 const raw=JSON.stringify(s),items=new Map([[backupKey(3),"kept"]]);
 const storage={getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v)};
 assert.ok(needsMigration(raw));
 preserveOriginal(storage,3,raw);preserveOriginal(storage,3,raw);
 assert.equal(items.get(backupKey(3)),"kept");
 assert.equal(items.get(backupKey(3)+".pre222"),raw);assert.equal(items.size,2);
 const loaded=parseSave(raw);
 assert.equal(loaded.coins,s.coins);assert.equal(loaded.wyrm221.wins,2);assert.equal(loaded.garden221.inside,true);
 assert.equal(loaded.den222.rooms.length,5);assert.deepEqual(loaded.snow222,snowState());
 assert.ok(!needsMigration(JSON.stringify(loaded)));
});
test("journey milestones survive every reload, including the hidden door and homecoming",()=>{
 let s=fresh();assert.equal(visitLand(s.snow222,5),false);
 for(let j=0;j<10;j++){
  const [room,k]=goals[j],a=s.snow222;
  assert.ok(visitLand(a,room));assert.equal(visitLand(a,unlocked(j)+1),false);
  assert.equal(stepStory(s,"fake"),false);
  if(j===6){a.night=true;assert.equal(hasIce(a),false);}
  if(j===7)assert.ok(hasIce(a));
  if(j===8){assert.equal(stepStory(s,k),false);s.frost222.wins=1;}
  assert.ok(stepStory(s,k));assert.equal(stepStory(s,k),false);
  s=again(s);assert.equal(s.snow222.step,j+1);assert.equal(s.snow222.room,room);
 }
 assert.equal(s.snow222.opened,63);assert.equal(s.snow222.bond,50);
 assert.equal(s.snow222.rescued,true);assert.ok(claim(s,0));assert.ok(!claim(s,0));
 assert.equal(stepStory(s,"eve"),false);
});
test("invalid state cannot teleport or unlock a prize",()=>{
 const a=snowState({inside:1,step:0,room:4,opened:63,fish:-1,prize:250,visits:7,track:13,night:1});
 assert.deepEqual(a,snowState());
 assert.equal(visitLand(a,NaN),false);assert.equal(count(255),8);
 assert.equal([2,0,1,2].reduce(noteStep,0),4);assert.equal([2,1].reduce(noteStep,0),0);
});
test("encounters respect sites, currency, polar night, and one-time display rewards",()=>{
 const s=fresh(),a=s.snow222;a.step=9;
 assert.equal(finishEvent(s,1),"");assert.equal(a.shop,false);
 s.isles.tokens=4;
 for(let i=0;i<8;i++){
  visitLand(a,sites[i]);a.track=i;
  assert.equal(roll(a,a.room,()=>.3),i);assert.equal(currentEvent(a),i);
  if(i===5){assert.equal(finishEvent(s,i),"");a.night=true;}
  assert.ok(finishEvent(s,i));assert.equal(finishEvent(s,i),"");
 }
 assert.equal(a.stamp,255);assert.ok(a.shop&&a.rescued);assert.ok(claim(s,1));
 assert.ok(nextSeason(a));assert.ok(!nextSeason(a));assert.equal(a.stamp,0);
 assert.equal(again(s).snow222.relics,255);assert.ok(!claim(s,1));
});
test("shared memories are gated, replayable and award affection once",()=>{
 const s=fresh();assert.equal(memory(s,0),"");stepStory(s,"eve");
 for(let i=0;i<3;i++){assert.ok(memory(s,i));assert.equal(memory(s,i),"");}
 assert.equal(s.snow222.bond,56);assert.ok(claim(s,2));assert.ok(!claim(s,3));
 s.snow222.found=63;s.snow222.animals=15;s.snow222.fish=7;assert.ok(claim(s,3));
 assert.equal(again(s).snow222.visits,7);
});
test("Evelyn does not interfere with peaceful town, duels or practice",()=>{
 const g={s:fresh(),p:{x:525,y:551,face:1},mobs:[]};g.s.hp=22;
 stepStory(g.s,"eve");assert.ok(!canEve(g));g.s.zone=1;
 stepEve222(g,{atk:10,power:1},1/120);assert.ok(g.eveMate);
 for(const k of ["arena","duel","trial","ko"]){g[k]=true;assert.ok(!canEve(g));g[k]=false;}
 g.s.snow222.companion=false;stepEve222(g,{},1/120);assert.equal(g.eveMate,null);
});
test("wind eyes require the right sequence, failed pulses do not advance",()=>{
 const o=Object.create(SnowWalk.prototype);
 o.note={};o.trial={m:0,i:0,time:0,lock:0};o.p={x:12,y:42};o.mount={id:-1};o.say=o.sound=()=>{};
 o.dust=Array.from({length:36},()=>({}));o.nextDust=0;
 o.pulse("ArrowLeft");assert.equal(o.trial.i,0);
 o.pulse("ArrowUp");assert.equal(o.trial.i,1);
 o.pulse("ArrowRight");assert.equal(o.trial.i,1);
 o.trial.lock=0;o.pulse("ArrowRight");assert.equal(o.trial.i,2);
 o.trial={m:1,i:0,time:.6,lock:0};o.pulse("KeyF");assert.equal(o.trial.i,0);
});
