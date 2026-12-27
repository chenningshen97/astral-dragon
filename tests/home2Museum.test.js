import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave} from "../js/story.js";
import {achievements,museumAction,museumPanel,title2} from "../js/museum2.js";
import {ALL_CROPS} from "../js/cottage.js";
import {pieces} from "../js/decor.js";
const btn=(id,label)=>id+" "+label;

test("The museum has 150 unique stable badges, all locked at the start",()=>{
  const s=fresh();
  assert.equal(achievements.length,150);
  assert.equal(new Set(achievements.map(a=>a.title)).size,150);
  achievements.forEach((a,i)=>{
    assert.equal(a.id,i);
    assert.ok(a.read(s)<a.goal);
    assert.equal(a.read(s)>=0,true);
  });
  for(const cmd of ["sky:award:0","sky:title:0","sky:award:150","sky:award:0:1","sky:award:NaN","sky:title:-1","sky:title:__proto__"]){
    museumAction(s,cmd);
    assert.equal(title2(s),"");
    assert.equal(s.coins,80);
    assert.equal(s.sky.awards.some(Boolean),false);
  }
});
test("Every trophy can be redeemed once and worn from the same save, including across saga replays",()=>{
  const s=fresh(),a=s.sky,b=a.battle,j=a.saga;
  j.album=7;j.chapter=0;j.side.fill(3);j.house.fill(true);j.bond.fill(100);
  a.visited=63;a.find.fill(31);a.tame.fill(3);
  b.wins.fill(1);b.marks.fill(8);b.floor=100;b.bestiary.fill(1);b.ranks.fill(3);b.vault=12;
  s.fish.fill(1);
  s.cottage.owned=pieces.map(p=>p.id);
  s.decor.placed=pieces.slice(3,33).map(p=>({area:"room",id:p.id,x:300,y:401,turn:0}));
  for(const p of ALL_CROPS)s.cottage.pantry[p.id]=0;
  Object.assign(s.cottage.pantry,{egg:0,honey:0});
  s.cottage.ranch.catches=30;
  Object.assign(s.cottage.ranch.schedule,{apple:1,pear:1,peach:1});
  s.moments.baths=15;
  for(const badge of achievements){
    const old=s.coins,key="sky:award:"+badge.id;
    assert.ok(badge.read(s)>=badge.goal,badge.title);
    museumAction(s,key);
    museumAction(s,key);
    assert.equal(s.coins,old+badge.reward);
    museumAction(s,"sky:title:"+badge.id);
    assert.equal(title2(s),badge.title);
  }
  const restored=parseSave(JSON.stringify(s));
  assert.equal(restored.sky.awards.filter(Boolean).length,150);
  assert.equal(title2(restored),title2(s));
  museumAction(restored,"sky:title:off");
  assert.equal(title2(restored),"");
});
test("Viewing any museum gallery or achievement group never edits the story or another slot's view",()=>{
  const a=fresh(),b=fresh(),raw=JSON.stringify(a),first=museumPanel(b,btn);
  for(let i=0;i<7;i++){
    museumAction(a,"sky:museum:0:"+i);
    assert.match(museumPanel(a,btn),/sky:award:/);
  }
  for(let i=1;i<=5;i++){
    museumAction(a,"sky:museum:"+i);
    assert.ok(museumPanel(a,btn).includes(["","隐藏称号","珊瑚鲷","星矿","遗珍","九尾樱狐"][i]));
  }
  assert.equal(museumPanel(b,btn),first);
  assert.equal(JSON.stringify(a),raw);
});
