import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave} from "../js/story.js";
import {FIXED_DT as h} from "../js/perf.js";
import {snap211,ground211,trailState} from "../js/roads211.js";
import {mount219,moveRide219,stepRide219,cycle219,clearTrial219,rideSpeed219,routeRide219,rideName219,leap219,advanceLeap219} from "../js/ride219.js";
import {onRoad,visitSpirit} from "../js/spiritAI217.js";
import {refreshPark,tickPark} from "../js/homePark218.js";

test("219 · free trials cycle independently of the active bond and never unlock a beast",()=>{
 const s=fresh();delete s.sea;
 const u=parseSave(JSON.stringify(s));
 assert.equal(u.sea.ride,-1);
 for(const [id,name] of ["青龙","白虎","朱雀","玄武"].entries()){
   assert.match(cycle219(u,true),new RegExp(name));assert.equal(u.sea.ride,id);
   assert.ok(rideSpeed219(id)>1);assert.equal(u.spirits.active,-1);
   assert.ok(!u.spirits.pack[id].owned);
 }
 cycle219(u);assert.equal(u.sea.ride,-1);
 cycle219(u,true);clearTrial219(u);assert.equal(u.sea.ride,-1);
 u.spirits.pack[0].owned=true;cycle219(u);clearTrial219(u);
 assert.equal(u.sea.ride,0);assert.equal(rideName219(u),"青龙");
 assert.equal(parseSave(JSON.stringify(u)).sea.ride,0);
});
test("219 · movement chooses side/front/back cels, keeps idle gaze and clears the footprint ring on teleport",()=>{
 const m=mount219(),p={x:650,y:465,face:1},buf=m.trail;
 stepRide219(m,p,h,0);
 for(let i=0;i<120;i++){p.x-=1;stepRide219(m,p,h,0);}
 assert.equal(m.face,-1);assert.equal(m.facing,0);assert.equal(m.samples*3,buf.length);
 p.y++;stepRide219(m,p,h,0);assert.equal(m.facing,1);
 p.y--;stepRide219(m,p,h,0);assert.equal(m.facing,-1);
 for(let i=0;i<120;i++)stepRide219(m,p,h,0);
 assert.equal(m.facing,-1);assert.ok(m.pace<.001);
 p.x+=180;stepRide219(m,p,h,0);assert.equal(m.samples,0);assert.equal(m.trail,buf);
});
test("219 · flight crosses valleys, turtle can surf, tiger must find a legal landing before the next leap",()=>{
 const m=mount219(),p={x:796,y:614,layer:0,face:1},out={};
 for(const id of [0,2]){
   const q=moveRide219(m,p,-10,1200,id,out);
   assert.ok(q.x>0&&q.y<1024);assert.equal(moveRide219(m,p,100,100,id,out).x,100);
 }
 assert.equal(moveRide219(m,p,120,717,3,out).x,120);
 assert.notEqual(moveRide219(m,p,120,717,1,out).x,120);
 assert.equal(moveRide219(m,p,129,782,3,out).y,780);
 stepRide219(m,p,h,1);assert.ok(leap219(m,p,1,0,out));
 assert.equal(leap219(m,p,0,-1,out),false);
 let peak=0;
 for(let i=0;i<54;i++){advanceLeap219(m,p,h);stepRide219(m,p,h,1);peak=Math.max(peak,m.jump);}
 assert.ok(peak>.98&&m.jump===0);assert.ok(p.x>796);
 assert.ok(snap211(0,p.x,p.y).offset<=24.01);
 assert.equal(leap219(m,p,0,-1,out),false);
 p.x=100;p.y=717;
 assert.ok(leap219(m,p,0,0,out,true));
 for(let i=0;i<90;i++)advanceLeap219(m,p,h);
 assert.ok(trailState({position:p}).position);
 assert.ok(trailState({position:ground211(1,101,107,out)}).position);
});
test("219 · dragon direct flight keeps the ferry between layers, phoenix builds and releases a tailwind",()=>{
 const p={x:796,y:614,layer:0,face:1},to={x:1401,y:584,layer:0};
 const direct=routeRide219(0,p,to);
 assert.equal(direct.length,2);assert.ok(routeRide219(1,p,to).length>2);
 to.layer=1;assert.ok(routeRide219(0,p,to).length>2);
 assert.equal(direct[1].layer,0);
 const m=mount219();stepRide219(m,p,h,2);
 for(let k=0;k<240;k++){p.x++;stepRide219(m,p,h,2);}
 assert.ok(rideSpeed219(2,m)>rideSpeed219(1));
 for(let k=0;k<120;k++)stepRide219(m,p,h,2);
 assert.equal(rideSpeed219(2,m),rideSpeed219(2));
});
test("219 · a ridden guardian gets one share of travel credit, a trial receives none",()=>{
 const s=fresh(),p={x:330,y:200},w={s,p,mount:{id:1},sky:{}};
 const q=s.spirits;q.active=0;q.pack[0].owned=true;
 for(let i=0;i<135;i++)onRoad(w,h,1);
 assert.equal(q.pack[0].xp,1);assert.equal(q.pack[1].xp,0);
 q.pack[1].owned=true;
 for(let i=0;i<135;i++)onRoad(w,h,1);
 assert.equal(q.pack[0].xp,1);assert.equal(q.pack[1].xp,1);
});
test("219 · four idle routines, movement interrupt and sleep",()=>{
 const acts=[["orbit","shoulder"],["stretch","lick","chase"],["perch","preen"],["retreat","peek"]];
 for(let i=0;i<4;i++){
   const s=fresh(),v=s.spirits.pack[i],w={s,p:{x:395,y:308,face:1},sky:{night:false}};
   s.spirits.active=i;v.owned=true;
   const seen=new Set();
   for(let k=0;k<2060;k++){visitSpirit(w,h,1);seen.add(w.spirit.kind);}
   for(const action of [...acts[i],"stroke"])assert.ok(seen.has(action),action);
   w.p.x++;visitSpirit(w,h,1);assert.equal(w.spirit.idle,0);
   w.sky.night=true;
   for(let k=0;k<890;k++)visitSpirit(w,h,1);
   assert.equal(w.spirit.kind,"nap");
 }
});
test("219 · residents choose a pair, nuzzle, nap, rotate partners and break for food or night",()=>{
 const s=fresh(),e={s,p:{x:408,y:409},sky:{}};
 for(const v of s.spirits.pack)v.owned=true;
 refreshPark(e);
 const advance=seconds=>{for(let i=0;i<seconds*120;i++)tickPark(e,h);};
 advance(6);assert.equal(e.pack218[0].partner219,1);assert.equal(e.pack218[1].partner219,0);
 advance(9);assert.equal(e.pack218[0].gesture219,"stroke");assert.ok(e.pack218[0].heart>0);
 advance(4);assert.ok(e.pack218.every(a=>a.nap));
 advance(16);assert.equal(e.pack218[0].partner219,3);
 e.pack218[3].action=1;advance(.2);assert.equal(e.pack218[0].partner219,-1);
 e.sky.night=true;advance(1);assert.ok(e.pack218.every(a=>a.partner219===-1));
});
