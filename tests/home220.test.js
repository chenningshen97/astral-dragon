import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave} from "../js/story.js";
import {cottageAction} from "../js/cottage.js";
import {familyPage220,homeAction220,work220,greet220,finishDate220} from "../js/homeLife220.js";
import {household220,where220,duties220,meeting220,lodging220} from "../js/homeCalendar220.js";
const load=s=>parseSave(JSON.stringify(s));
function family(){
 const s=fresh();s.clock=65;s.sky.saga.bond.fill(91);s.sky.saga.house.fill(true);
 return s;
}
test("Lodging · legacy and invalid appointment fields, fresh arrays and round trip",()=>{
 const s=family();delete s.cottage.household;
 assert.deepEqual(load(s).cottage.household,household220());
 s.cottage.household={meeting:12,robes:-1,spoke:[5,-1,null],seen:[7,8]};
 const h=load(s).cottage.household;
 assert.deepEqual(h,{...household220(),spoke:[5,0,0,0],seen:[7,0,0,0]});
 assert.deepEqual(load({ ...s,cottage:{...s.cottage,household:h}}).cottage.household,h);
});
test("Lodging · four separate shifts, snow shelter and an appointment overriding work",()=>{
 const s=family();
 for(let i=0;i<4;i++){
  assert.equal(where220(s,i),duties220[i]);
  assert.equal(where220(s,i,23),lodging220[i]);
  assert.equal(where220(s,i,18,{weather:"snow"}),i%2?"pantry":"room");
 }
 assert.ok(homeAction220(s,"book:2:0"));
 assert.equal(where220(s,2,9),"pier");
 assert.equal(homeAction220(s,"book:1:1"),"");
 assert.equal(meeting220(load(s),2),0);
 assert.ok(homeAction220(s,"book:2:cancel"));
 assert.equal(where220(s,2),duties220[2]);
});
test("Lodging · daily gifts, conversation and friendship gates",()=>{
 const s=family(),b=s.sky.saga;
 b.bond[0]=72;
 assert.equal(homeAction220(s,"book:0:robe"),"");
 assert.ok(homeAction220(s,"book:0:treat"));
 assert.equal(homeAction220(s,"book:0:treat"),"");
 assert.equal(s.cottage.pantry.berry,1);
 greet220(s,0);greet220(s,0);
 assert.equal(b.bond[0],80);
 assert.ok(homeAction220(s,"book:0:robe"));
 assert.equal(homeAction220(s,"book:0:tale"),"");
 b.bond[0]=90;
 assert.ok(homeAction220(s,"book:0:tale"));
 assert.match(familyPage220(load(s)),/两只铃同时响了/);
 assert.equal(homeAction220(s,"book:0:3"),"");
});
test("Lodging · jobs check actual fields, spend no inventory and stop on vacation",()=>{
 const s=family(),a=s.cottage,now=10000;
 assert.equal(work220(s,1,"farm",now),"");
 assert.equal(work220(s,2,"park",now),"");
 s.spirits.pack[0].owned=true;
 assert.ok(cottageAction(s,"plant:0:berry",now).ok);
 assert.equal(work220(s,1,"farm",now,1),"");
 assert.ok(work220(s,1,"farm",now,0));
 assert.equal(a.plots[0].watered,true);
 assert.ok(work220(s,2,"park",now));
 assert.equal(s.spirits.pack[0].xp,4);
 assert.ok(homeAction220(s,"book:0:break"));
 assert.equal(work220(s,0,"flowers",now),"");
 assert.ok(homeAction220(s,"book:0:break"));
 assert.ok(work220(s,0,"flowers",now));assert.ok(work220(s,3,"glass",now));
 assert.equal(a.pantry.berry,3);assert.equal(a.pantry.mint,2);
 for(let i=0;i<4;i++)assert.equal(work220(load(s),i,duties220[i],now),"");
 s.clock+=240;
 assert.ok(work220(s,0,"flowers",now));
});
test("Lodging · real catch and exact watch required, replay scenes but never duplicate hearts",()=>{
 const s=family();s.sky.saga.bond[3]=60;
 for(let j=0;j<2;j++)for(let k=0;k<3;k++){
  s.clock=60;
  assert.ok(homeAction220(s,"book:3:"+k));
  assert.equal(finishDate220(s,3,"farm",true),"");
  assert.equal(finishDate220(s,3,k?"orchard":"pier"),"");
  s.clock=60*(k+1);
  assert.ok(finishDate220(s,3,k?"orchard":"pier",!k));
  assert.equal(meeting220(s,3),-1);
 }
 assert.equal(s.sky.saga.bond[3],78);
 assert.equal(load(s).cottage.household.seen[3],7);
});

import {makeSites} from "../js/estateMap.js";
import {EstateCub} from "../js/estateLife.js";
test("Lodging · Nian chases in the sun, comes back to nuzzle and yields to movement",()=>{
 const s=family();s.nian.wins=1;s.nian.follow=true;
 const e={s,p:{x:460,y:450,vx:0,vy:0},area:"yard",list:makeSites("yard",s),
   sky:{weather:"clear"},careRewards:{},picker:{hidden:true},orders:[],commit(){}};
 const a=new EstateCub(e);
 let chased=false;
 for(let i=0;i<120*20&&a.nuzzle<.2;i++){
  a.tick(e,1/120);
  if(a.state==="chase")chased=true;
 }
 assert.ok(chased);
 assert.ok(a.nuzzle>.1);
 e.p.vx=80;a.tick(e,1/120);
 assert.equal(a.nuzzle,0);
 assert.notEqual(a.state,"nuzzle");
});
