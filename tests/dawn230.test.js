import test from "node:test";
import assert from "node:assert/strict";
import {fresh,key,backupKey,needsMigration,preserveOriginal,parseSave} from "../js/story.js";
import {saveKey,slots,scan,preview,importEmpty,recoveries,recoveryKey,place} from "../js/slots230.js";
import {completeIntro} from "../js/prologue230.js";
import {collect,badges,hasBadge} from "../js/journey230.js";
import {journal230} from "../js/journal230.js";
import {padState} from "../js/pad230.js";
import {prepareRegion} from "../js/regions230.js";
import {loadSettings,saveSettings} from "../js/settings.js";

class Store extends Map{
 getItem(k){return this.get(k)??null;}
 setItem(k,v){this.set(k,String(v));}
 get length(){return this.size;}
 key(i){return [...this.keys()][i];}
}
function old(){
 const s=fresh();s.level=64;s.coins=91234;s.clock=6435;
 for(const k of ["journey230","wild230","hamlet230","mastery230"])delete s[k];
 return JSON.stringify(s);
}
test("the title discovers old slots without editing or normalizing them",()=>{
 const st=new Store();
 assert.equal(slots.length,6);
 assert.ok(scan(st).all.every(s=>s.empty));
 for(const i of slots.slice(0,3)){assert.equal(key(i),saveKey(i));st.setItem(key(i),old());}
 st.setItem("bellvale.current","3");
 const before=[...st],d=scan(st);
 assert.equal(d.resume.i,3);assert.equal(d.all[0].level,64);
 assert.equal(d.resume.played,"1 时 47 分");assert.equal(d.all.find(v=>v.empty).i,4);
 assert.deepEqual([...st],before);
});
test("pre-2.3 adventures skip the prologue, retain clocks and keep distinct backups",()=>{
 const raw=old(),st=new Store();
 st.setItem(backupKey(1),"previous");
 assert.equal(needsMigration(raw),true);
 preserveOriginal(st,1,raw);preserveOriginal(st,1,raw);
 assert.equal(st.size,2);
 assert.equal(st.getItem(backupKey(1)+".pre230"),raw);
 const v=parseSave(raw);
 assert.equal(needsMigration(JSON.stringify(v)),false);
 assert.deepEqual([v.journey230.intro,v.coins,v.journey230.seconds],[5,91234,6435]);
 assert.equal(completeIntro(v,2),false);assert.equal(v.nursery221.pack.length,0);
 assert.deepEqual(v.wild230.seen,0);assert.equal(v.hamlet230.built,0);
});
test("create and resume a second slot through every prologue checkpoint, choose once",()=>{
 const st=new Store([[key(1),old()]]);
 let s=fresh();
 for(let i=0;i<5;i++){
  s.journey230.intro=i;
  st.setItem(key(2),JSON.stringify(s));
  assert.equal(scan(st).all[1].prologue,true);
  s=parseSave(st.getItem(key(2)));assert.equal(s.journey230.intro,i);
 }
 assert.ok(completeIntro(s,2));
 s=parseSave(JSON.stringify(s));assert.equal(completeIntro(s,1),false);
 const [cub]=s.nursery221.pack;
 assert.equal(cub.id,1);assert.equal(cub.trait,3);assert.equal(s.nursery221.pack.length,1);
 assert.equal(s.wild230.records[0].id,cub.serial);assert.ok(s.wild230.records[0].born>0);
 assert.equal(st.getItem(key(1)),old());
});
test("broken, blank, future, full and externally changed slots cannot be overwritten on import",()=>{
 const st=new Store();
 for(const [i,raw] of ["","{","null",'{"version":9}'].entries()){
   st.setItem(key(i+1),raw);
   assert.ok(preview(raw,i+1).broken);
   assert.throws(()=>importEmpty(st,i+1,old(),parseSave));
   assert.equal(st.getItem(key(i+1)),raw);
 }
 assert.throws(()=>importEmpty(st,5,"{}",parseSave));
 assert.equal(st.has(key(5)),false);
 assert.throws(()=>importEmpty(st,5,old(),v=>{st.setItem(key(5),"changed");return parseSave(v);}));
 assert.equal(st.getItem(key(5)),"changed");
 importEmpty(st,6,old(),parseSave);
 assert.equal(scan(st).resume.i,6);assert.ok(!scan(st).all.some(x=>x.empty));
 assert.throws(()=>importEmpty(st,0,old(),parseSave));
});
test("restore from an isolated recovery point only into an empty slot",()=>{
 const st=new Store([[key(1),"broken"],[recoveryKey(1),old()],["other.backup.1.1",old()],["bellvale.backup.1.9",old()]]);
 const copies=recoveries(st);assert.equal(copies.length,1);
 importEmpty(st,2,copies[0].raw,parseSave);
 assert.equal(st.getItem(key(1)),"broken");assert.equal(st.getItem(recoveryKey(1)),old());
 assert.equal(scan(st).all[1].level,64);
});
test("location reflects nested destinations and falls back to normal terrain",()=>{
 const s=fresh();assert.equal(place(s),"铃兰小镇");
 s.isles.inside=true;s.garden221.inside=true;s.hamlet230.inside=true;
 assert.equal(place(s),"云麦牧场");s.wild230.inside=true;s.wild230.site=1;
 assert.equal(place(s),"深海龙宫");
});
test("each of five journal leaves renders ten persistent achievements, including bits 25 and 49",()=>{
 let s=fresh();
 assert.equal(badges.length,50);assert.equal(collect(s),-1);
 for(let i=0;i<5;i++)assert.equal(journal230(s,i).split("<article").length-1,10);
 assert.equal(journal230(s,30).split("<article").length-1,10);
 s.nursery221.pack=[{id:1,xp:142,stage:3,love:82,serial:1}];s.hamlet230.built=7;
 collect(s);s.hamlet230.built=0;s.nursery221.pack=[];
 s=parseSave(JSON.stringify(s));
 for(const i of [20,22,25,26,49])assert.ok(hasBadge(s.journey230,i),"badge "+i);
 assert.equal(collect(s),-1);
});
test("blocked browser storage cannot crash settings initialization",()=>{
 const denied={getItem(){throw Error();},setItem(){throw Error();}};
 assert.equal(saveSettings(loadSettings(denied),denied).fpsMode,"auto");
});
test("standard pad supports diagonals, button combinations, deadzone and disconnect",()=>{
 const p={buttons:[{pressed:true},{pressed:false},{pressed:true}],axes:[.1,-.2]};
 assert.equal(padState(p),5);p.axes=[-.7,.8];
 assert.equal(padState(p),5|1<<13|1<<14);assert.equal(padState(null),0);
});
test("region image requests deduplicate simultaneous entry and allow retry after decode failure",async()=>{
 let count=0;const oldImage=globalThis.Image;
 globalThis.Image=class{decode(){count++;return count===1?Promise.reject(Error()):Promise.resolve();}};
 try{
  const assets={};
  const result=await Promise.allSettled([prepareRegion(assets,"hunt"),prepareRegion(assets,"hunt")]);
  assert.equal(result[0].status,"rejected");assert.equal(result[1].status,"rejected");
  assert.equal(count,2);await prepareRegion(assets,"hunt");assert.equal(count,3);
  assert.equal(prepareRegion(assets,"hunt"),null);
 }finally{if(oldImage===undefined)delete globalThis.Image;else globalThis.Image=oldImage;}
});
