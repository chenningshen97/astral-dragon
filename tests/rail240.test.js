import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {fresh,parseSave,backupKey,needsMigration,preserveOriginal} from "../js/story.js";
import {preview,slots} from "../js/slots230.js";
import {chapters,zones,errands,endings} from "../js/book240.js";
import {railState,accept,handIn,build,narrate,decide,hidden,prize,puzzles,remap,shortcuts,nextGate,count} from "../js/railState240.js";
import {stations} from "../js/rail240.js";
import {PACK_ART} from "../js/pd240.js";
import {MANOR_ART} from "../js/manor240.js";

test("six independent pre-240 slots retain older backups and get complete defaults",()=>{
 const map=new Map(),store={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 for(const id of slots){
  const f=fresh();delete f.rail240;f.coins=6000+id;
  const raw=JSON.stringify(f),k=backupKey(id);
  assert.ok(needsMigration(raw));map.set(k,"older"+id);
  preserveOriginal(store,id,raw);preserveOriginal(store,id,raw);
  assert.equal(map.get(k),"older"+id);
  assert.equal(map.get(k+".pre240"),raw);
  assert.ok(!map.has(k+".pre240.1"));
  const g=parseSave(raw);
  assert.equal(g.coins,f.coins);
  assert.deepEqual(g.rail240,railState());
  assert.ok(!needsMigration(JSON.stringify(g)));
  g.journey230.intro=0;g.rail240.inside=true;g.rail240.area=id-1;
  const slot=preview(JSON.stringify(g),id);
  assert.ok(!slot.prologue&&slot.place.includes(zones[id-1][0]));
 }
 assert.equal(map.size,12);
});
test("chapter, city, relic and ending rewards cannot be collected twice, including after restore",()=>{
 let s=fresh(),d=s.rail240;
 assert.equal(chapters.length,15);assert.equal(endings.length,4);
 assert.ok(!decide(d,1));assert.ok(!build(d));
 for(let n=0;n<chapters.length;n++){
  const [area,task]=chapters[n];
  d.area=(area+1)%6;assert.ok(!narrate(s,n,0));
  d.area=area;
  if(task==="seal"){
   assert.ok(!prize(s,"clears"));assert.ok(prize(s,"signs"));assert.ok(!prize(s,"signs"));
  }else if(task==="boss"){
   assert.ok(!prize(s,"chests"));assert.ok(prize(s,"clears"));
   assert.ok(!prize(s,"clears"));assert.ok(prize(s,"chests"));assert.ok(!prize(s,"chests"));
  }else if(task==="works"){
   assert.ok(!narrate(s,n));assert.ok(build(d));assert.ok(build(d));
  }
  if(n===14)assert.ok(!narrate(s,n,3));
  assert.ok(narrate(s,n,0));assert.ok(!narrate(s,n,0));
  s=parseSave(JSON.stringify(s));d=s.rail240;assert.equal(d.chapter,n+1);
 }
 assert.equal(d.chests,63);assert.equal(d.city,2);assert.ok(!build(d));
 assert.ok(!hidden(d));d.area=0;
 for(let i=0;i<3;i++)assert.ok(build(d));
 assert.ok(!build(d));assert.ok(!decide(d,3));
 d.hatched=3;d.area=5;assert.ok(hidden(d));
 const before=[s.coins,d.supply,d.tickets];
 for(let i=0;i<4;i++)assert.ok(decide(d,i));
 assert.equal(count(d.endings),4);assert.deepEqual([s.coins,d.supply,d.tickets],before);
 assert.equal(parseSave(JSON.stringify(s)).rail240.endings,15);
});
test("capped materials and tickets survive a reload after all three types of reward",()=>{
 const s=fresh(),d=s.rail240;d.supply=9999;d.tickets=99999;
 assert.ok(narrate(s,0));assert.ok(prize(s,"signs"));
 assert.ok(accept(d,0));assert.ok(!handIn(s,0,0));d.parcel=7;
 assert.ok(handIn(s,0,0));assert.ok(!handIn(s,0,0));
 const f=parseSave(JSON.stringify(s)).rail240;
 assert.equal(f.supply,9999);assert.equal(f.tickets,99999);
});
test("malformed nested rail fields recover, while valid remapped keys persist and never shadow one another",()=>{
 const d=railState({chapter:19,job:34,area:-1,pack:null,manor:null,pair:[1,1],x:Infinity,y:-45,bind:{map:"Space"}});
 assert.equal(d.chapter,0);assert.equal(d.job,-1);assert.equal(d.area,0);
 assert.notEqual(d.pair[0],d.pair[1]);assert.equal(d.bind.map,shortcuts.map);
 assert.ok(!remap(d,"guide","KeyF"));assert.ok(remap(d,"guide","KeyM"));assert.equal(d.bind.map,"KeyQ");
 assert.ok(remap(d,"care","KeyI"));assert.ok(remap(d,"pack","KeyT"));
 assert.deepEqual(railState(d).bind,d.bind);
 assert.equal(new Set(Object.values(d.bind)).size,Object.keys(shortcuts).length);
});
test("all six stops can be reached from both directions, quest objects are not buried in another hit box",()=>{
 assert.equal(6,zones.length);assert.equal(errands.length,30);
 for(let i=0;i<6;i++){
  const labels=puzzles[i][2].split(" ");assert.ok(puzzles[i][3].every(n=>labels[n]));
  for(let j=0;j<6;j++){
   let area=i;for(let k=0;k<3&&area!==j;k++)area=(area+nextGate(area,j)+6)%6;
   assert.equal(area,j);
  }
  for(let k=0;k<4;k++){
   const nodes=stations(railState({area:i,city:5,clears:63,job:i*5+k}));
   for(const a of nodes.filter(n=>/^(cargo|pose|nest|listen)/.test(n.kind)))for(const b of nodes){
    if(a!==b)assert.ok(Math.abs(a.x-b.x)>Math.max(61,b.size*.43)||a.y-21<b.y-b.size-39||a.y-21>b.y+24,[i,a.kind,b.kind].join("/"));
   }
  }
 }
});
test("all expedition scene, cast and homestead WebPs are real assets in the offline manifest",()=>{
 const manifest=readFileSync(new URL("../sw.js",import.meta.url),"utf8");
 const files=new Set([...PACK_ART,...MANOR_ART,...zones.map(z=>z[1]),"folk240","post240","express240","story240","coach240","blade240","boss240"]);
 assert.equal([...files].filter(k=>k.endsWith("240")).length,18);
 for(const k of files){
  const path="art/"+k+".webp";
  assert.ok(manifest.includes('"./'+path+'"'),path);
  const buf=readFileSync(new URL("../"+path,import.meta.url));
  assert.equal(buf.toString("ascii",8,12),"WEBP",k);
 }
});
