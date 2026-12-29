import {test} from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {fresh,parseSave,stats} from "../js/story.js";
import {collect} from "../js/cloudPlay2.js";
import {tickSky} from "../js/sky2.js";
import {cloudPose,paintCloudPet,paceCloud} from "../js/cloudCompanion217.js";

function group(id){
 const g=new Game(fresh());
 g.change(7);
 g.s.sky.pet=id;g.s.sky.tame[id]=3;
 tickSky(g,1/120,{});
 return g;
}
test("云岛六宠保持原有资源、治疗、减速、双采与飞行恢复，技能表现只在生效时触发",()=>{
 for(let i=0;i<6;i++){
  const g=group(i),s=g.s,u=g.visit2,p=g.p;
  const ore=s.ore,coins=s.coins,hp=stats(s).max;
  p.run=true;p.flying=i===5;p.flyStamina=42;
  s.hp=hp-2;
  g.mobs=[{x:p.x+169,y:p.y,hp:1},{x:p.x+171,y:p.y,hp:1}];
  u.petTime=10.01;
  tickSky(g,1/120,{});
  if(i===4){s.clock=360;collect(g,"gather");assert.equal(s.sky.goods[0],2);}
  assert.equal(s.ore-ore,i===0?1:i===4?4:0);
  assert.equal(s.coins-coins,i===3?5:0);
  assert.equal(s.hp,hp-(i===2?0:2));
  if(i===1){assert.equal(g.mobs[0].slow,1.6);assert.equal(g.mobs[1].slow,undefined);}
  assert.equal(p.flyStamina,42+(i===5?1.5/120:0));
  assert.equal(u.cloudSkill,i);
  assert.ok(u.cloudLife>0);
  if(i===2)assert.equal(u.cloudLabel,"生命 +2");
  assert.equal(parseSave(JSON.stringify(s)).sky.pet,i);
  assert.equal(JSON.stringify(s).includes("cloudLife"),false);
 }
 const g=group(2);g.s.hp=stats(g.s).max;g.visit2.petTime=10.01;
 tickSky(g,1/120,{});assert.equal(g.visit2.cloudLife,0);
});
test("图集三列两行各取一格，每只拥有独立的脚步、翼耳活动与尾部节奏",()=>{
 const seen=new Set();
 for(let i=0;i<6;i++){
  let cuts=0;
  const ctx=new Proxy({drawImage(_,x,y){
   cuts++;assert.equal(x,(i%3)*512+1);assert.equal(y,Math.floor(i/3)*512+1);
  }},{get:(o,k)=>o[k]||(()=>{})});
  paintCloudPet(ctx,{width:1536,height:1024},i,0,0,78,1);
  assert.ok(cuts>0);
  const a=cloudPose(i,1,.1,1,.4,false,{}),b=cloudPose(i,1,1.5,1,.4,false,{});
  assert.notEqual(a.foot,b.foot);
  assert.notEqual(a.tail,b.tail);
  assert.notEqual(a.ear,b.ear);
  assert.ok(Object.values(a).every(Number.isFinite));
  seen.add(a.lift);
  assert.ok(cloudPose(i,1,.1,1,.4,true,{}).lift<=a.lift);
 }
 assert.equal(seen.size,6);
});
test("云宠停驻时避开正前神兽，转向平滑、脱队消退，传送后追上",()=>{
 for(let i=0;i<6;i++){
  const u={time:0},p={x:450,y:450,face:1};
  paceCloud(u,p,i,1/120);
  assert.ok(Math.hypot(u.u-p.x-105,u.v-p.y+16)>78);
  p.face=-1;
  const old=u.u;
  paceCloud(u,p,i,1/120);
  assert.ok(u.u<old&&u.u>p.x);
  for(let j=0;j<180;j++){u.time+=1/120;paceCloud(u,p,i,1/120);}
  assert.ok(u.u<p.x-115);
  p.x+=710;paceCloud(u,p,i,1/120);
  assert.ok(Math.abs(u.u-p.x)<200);
  paceCloud(u,p,-1,1/120);assert.equal(u.cloudId,-1);
 }
});
