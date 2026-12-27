import test from "node:test";
import assert from "node:assert/strict";
import { fresh, parseSave, needsMigration, preserveOriginal, backupKey } from "../js/story.js";
import { styleChoice, hearthHtml } from "../js/hearth.js";
import { cameraRect, frames, photoHtml } from "../js/photo.js";
import { terraceAction } from "../js/terrace.js";

test("1.7.0 migration preserves the fish album, home, echoes and all other slot data", () => {
  const s=fresh();
  s.fish=[3,0,2,0,1];
  s.stage=4;
  s.echoes.step[1]=5;
  s.echoes.choice[1]=1;
  s.echoes.won[1]=true;
  s.coins=543;
  s.cottage.plots[2]={crop:"mint",plantedAt:800,watered:false,readyAt:84800};
  s.cottage.pantry.mint=6;
  delete s.life;
  const {berry,wheat,mint}=s.cottage.pantry;
  const raw=JSON.stringify({...s,cottage:{
    ...s.cottage,plots:s.cottage.plots.slice(0,3),pantry:{berry,wheat,mint},
  }});
  assert.equal(needsMigration(raw),true);
  const a=parseSave(raw),b=parseSave(raw);
  assert.deepEqual(a.life,fresh().life);
  assert.equal(needsMigration(JSON.stringify(a)),false);
  const {life,...rest}=a;
  assert.deepEqual(rest,s);
  assert.ok(terraceAction(a,"stock:4",1000).ok);
  styleChoice(a.life.outfit,"suit:2");
  assert.deepEqual(b.life,fresh().life);
  assert.deepEqual(parseSave(JSON.stringify(a)),a);
});

test("Re-upgrades never overwrite existing originals or duplicate identical saves",()=>{
  const m=new Map();
  const storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
  const root=backupKey(2);
  const s=fresh();
  delete s.life;
  const raw=JSON.stringify(s);
  m.set(root,"first");
  m.set(root+".pre175","earlier");
  preserveOriginal(storage,2,raw);
  preserveOriginal(storage,2,raw);
  assert.equal(m.size,3);
  assert.equal(m.get(root+".pre175.1"),raw);
  assert.equal(m.get(root+".pre175"),"earlier");
  assert.equal(m.get(root),"first");
  delete s.cottage;
  const legacy=JSON.stringify(s);
  preserveOriginal(storage,2,legacy);
  assert.equal(m.get(root+".pre170"),legacy);
  assert.throws(()=>preserveOriginal({...storage,setItem:()=>{throw Error("quota");}},3,raw),/quota/);
});

test("Closet presets and per-slot choices are independent and cannot write other fields",()=>{
  const o=fresh().life.outfit;
  assert.ok(styleChoice(o,"suit:1"));
  assert.ok(styleChoice(o,"wear:wings:2"));
  assert.ok(styleChoice(o,"wear:hair:0"));
  for(const cmd of ["wear:weapon:99","suit:5","wear:__proto__:1","wear:hair:1:0"]) {
    assert.equal(styleChoice(o,cmd),false);
  }
  assert.deepEqual(o,{hair:0,dress:1,wings:2,weapon:1});
  assert.doesNotMatch(hearthHtml,/home:tab:|hearth-tabs/);
  assert.ok(photoHtml.includes("photo:snap"));
});

test("Camera can reach every edge and preserves the exact output ratio at both zoom stops",()=>{
  for(const [w,h] of frames) for(const [sw,sh] of [[900,600],[1536,1024]]) {
    for(const z of [0,1,1.4,2,3.6,8]) {
      const a=cameraRect(sw,sh,w/h,z,-500,-500);
      assert.equal(a.x,0); assert.equal(a.y,0);
      assert.ok(Math.abs(a.w/a.h-w/h)<1e-10);
      assert.ok(a.w<=sw && a.h<=sh);
      const b=cameraRect(sw,sh,w/h,z,5000,5000);
      assert.equal(b.x+b.w,sw); assert.equal(b.y+b.h,sh);
      const mid=cameraRect(sw,sh,w/h,z,sw/2,sh/2);
      assert.equal(mid.x+mid.w/2,sw/2);
      assert.ok(Math.abs(mid.y+mid.h/2-sh/2)<1e-9);
    }
  }
});
