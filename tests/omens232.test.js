import test from "node:test";
import assert from "node:assert/strict";
import {Omens232,omenPlaces,omensState,omenReach} from "../js/omens232.js";
import {omensTales} from "../js/omensTales232.js";
import {tracks217,reach217} from "../js/wander217.js";
import {legends,tracks} from "../js/covenant232.js";
import {passages,gateRange} from "../js/cloudVault220.js";
import {snap211,ports,path211,STOPS,dist211} from "../js/roads211.js";
import {wayposts} from "../js/waypost232.js";
import {fresh,parseSave} from "../js/story.js";

function world(active=null){
 const s=fresh();
 s.veil232={omens:omensState({active})};
 return {s,p:{...ports.zone0},layer:0,t:1.5,zoom:2,saves:0,save(){this.saves++;}};
}
const totals=s=>[s.ore,s.flowers,s.coins,...Object.values(s.dragon.materials)];
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);

test("逐风 · old saves get an empty book; invalid claims and invented pins are not imported",()=>{
 assert.deepEqual(omensState(),{book:{},active:null});
 assert.deepEqual(omensState({book:{fox:3,dragon:7,cat:2,rabbit:3,snow:-1,tea:1},
  active:{key:"fox",site:"fir",fork:1}}),{book:{fox:3,cat:2},active:null});
 assert.equal(omensState({active:{key:"__proto__",site:"river"}}).active,null);
 assert.equal(omensState({active:{key:"fox",site:"ridge"}}).active,null);
 assert.deepEqual(omensState({active:{key:"fox",site:"fir",fork:9}}).active,{key:"fox",site:"fir",fork:0});
});

test("逐风 · chart positions are reachable on foot without sharing a door, trail or passage",()=>{
 const blocked=[...STOPS.map(p=>({...p,r:34})),...passages.map(p=>({...p,r:gateRange})),
  ...[...legends,...tracks].map(p=>({...p,r:31}))];
 for(const [i,row] of tracks217.entries())for(let j=1;j<row.length;j+=2)
  blocked.push({layer:+(i>=6),x:row[j],y:row[j+1],r:reach217});
 for(const p of Object.values(omenPlaces)){
  assert.ok(snap211(p.layer,p.x,p.y).offset<.01);
  const q=path211(ports.zone0,p).at(-1);
  assert.ok(q.layer===p.layer&&dist211(q,p)<.01);
  for(const b of blocked)if(p.layer===b.layer)assert.ok(dist211(b,p)>b.r+omenReach,p.name);
 }
 for(const t of omensTales)for(const place of t.places){
  const p=omenPlaces[place];assert.ok(p);
  for(const q of t.choices)if(q.to){
   const b=omenPlaces[q.to];assert.ok(b);
   assert.ok(p.layer!==b.layer||dist211(p,b)>2*omenReach,t.key);
  }
 }
});

test("逐风 · the watch and recent rainfall affect the draw; new weather never cancels a lead",()=>{
 const w=world(),counts=[];
 for(const clock of [0,180]){
  w.s.zone=0;w.s.clock=clock;w.s.cottage.offset=0;
  let hits=0;
  for(let seed=1;seed<=128;seed++){
   w.s.veil232.omens=omensState();
   const o=new Omens232(w,rng(seed));
   if(o.point().key==="rainbow")hits++;
  }
  counts.push(hits);
 }
 assert.ok(counts[1]>counts[0]);
 const before=new Omens232(w).point();
 w.s.clock+=1440;
 assert.deepEqual(new Omens232(w).point(),before);
});

test("逐风 · all 64 endings pay once; pending branches survive a round trip with no early reward",()=>{
 const outcomes=new Set();
 for(const t of omensTales)for(let k=0;k<2;k++){
  for(let i=0;i<(t.choices[k].to?2:1);i++){
   const w=world({key:t.key,site:t.places[0]});
   let o=new Omens232(w,rng(912));
   const initial=totals(w.s),start=o.point();
   assert.equal(o.prompt(),null);o.choose(k);assert.deepEqual(totals(w.s),initial);
   w.p={...start,layer:1-start.layer};assert.equal(o.near(),null);
   w.p={...start};assert.equal(o.prompt().choices.length,2);
   o.choose("0");o.choose(-1);o.choose(2);assert.equal(w.saves,0);
   o.choose(k);
   if(t.choices[k].to){
    assert.deepEqual(totals(w.s),initial);
    assert.equal(o.near(),null);
    const step=o.point();assert.equal(step.where,omenPlaces[t.choices[k].to].name);
    w.s=parseSave(JSON.stringify(w.s));
    const old=o;o=new Omens232(w);assert.deepEqual(o.point(),step);
    w.p={...o.point()};old.choose(i);assert.deepEqual(totals(w.s),initial);
    assert.equal(o.prompt().text,t.choices[k].text);
    o.choose(i);assert.equal(w.saves,2);
   }
   const paid=totals(w.s);assert.notDeepEqual(paid,initial);
   o.choose(i);assert.deepEqual(totals(w.s),paid);
   const record=o.records().filter(v=>v.done);
   assert.equal(record.length,1);
   outcomes.add(record[0].text);
  }
 }
 assert.equal(outcomes.size,64);
});

test("逐风 · a whole book can be finished in one watch, including one final core",()=>{
 const w=world(),o=new Omens232(w,rng(2026));
 const cores=w.s.dragon.materials.soulcore;
 for(let k=0;k<32;k++){
  assert.ok(o.point());
  w.p={...o.point()};
  o.choose(k%2);
  assert.equal(w.s.dragon.materials.soulcore,cores+(k===31?1:0));
 }
 assert.equal(o.point(),null);assert.equal(o.prompt(),null);assert.match(o.summary(),/24\/24/);
 const after=new Omens232(w);after.choose(0);assert.equal(after.point(),null);
 assert.equal(w.s.dragon.materials.soulcore,cores+1);
});

test("逐风 · all actors, markers and inset scenes draw without gradient allocation or leaking transforms",()=>{
 const w=world(),sheet={width:1536,height:1024};
 w.assets={folk2:sheet,pets2:sheet,sites2:sheet};
 let depth=0,draws=0;
 const check=(...xs)=>{for(const x of xs)if(typeof x==="number")assert.ok(Number.isFinite(x));};
 const c=new Proxy({canvas:{width:660,height:360},globalAlpha:1,save(){depth++;},restore(){depth--;},
  drawImage(...args){check(...args);draws++;},createRadialGradient(){assert.fail();},createLinearGradient(){assert.fail();}},
  {get:(q,k)=>q[k]??check});
 for(const t of omensTales){
  w.s.veil232.omens=omensState({active:{key:t.key,site:t.places[0]}});
  const o=new Omens232(w);w.p={...o.point()};w.layer=w.p.layer;
  for(const lite of [true,false]){
   const prior=draws;
   w.lite=lite;w.map=false;
   o.step(1/120);o.paint(c,false);o.paint(c,true);o.portrait(c);
   w.map=true;o.paint(c,false);
   assert.equal(depth,0);assert.ok(draws>prior,t.key);
  }
  o.choose(0);w.map=false;o.step(1/120);o.paint(c,false);assert.equal(depth,0);
 }
});

test("逐风 · travel scenery respects map, layer, camera, reduced motion and night",()=>{
 const sheet={width:1448,height:1086};
 const w={assets:{sites2:sheet,stalls21:sheet},cx:300,cy:540,W:1280,H:800,zoom:2,sky:{night:true}};
 let depth=0,count=0;const signs=[];
 const c=new Proxy({save(){depth++;},restore(){depth--;},drawImage(){count++;},
  createRadialGradient(){assert.fail();},createLinearGradient(){assert.fail();},
  fillText(name){signs.push(name);}},{get:(q,k)=>q[k]??(()=>{})});
 w.map=true;wayposts(c,w,2);assert.equal(count,0);
 w.map=false;w.cy=0;wayposts(c,w,2);assert.equal(count,0);
 w.cy=540;wayposts(c,w,2);
 assert.ok(count>0);assert.deepEqual(signs,["牧场","小屋","庭院","花园"]);
 w.layer=1;w.lite=true;wayposts(c,w,2);
 assert.deepEqual(signs.slice(-2),["神社","海岸"]);assert.equal(depth,0);
});
