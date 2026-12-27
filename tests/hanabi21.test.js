import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fresh,parseSave,needsMigration,preserveOriginal,backupKey} from '../js/story.js';
import {day21,season21,minutes21,wait21,sleep21,hour21} from '../js/calendar21.js';
import {weatherAt} from '../js/weather.js';
import {summerState,PLACES,STORY,TALES,mission,finish21,repeat21,cuddle,temperament,resolveErrand,nightMarket} from '../js/tides21.js';
import {chronicle,diaryPage} from '../js/album21.js';
import {coords,go21,near21,enter21,step21,trial21,ignite21,trialTick21} from '../js/riverWalk21.js';

test("all 2.0 slots migrate independently without displacing older backups",()=>{
 const data=new Map(),db={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 for(const i of [1,2,3]){
  const s=fresh();s.coins=i*821;s.sky.saga.chapter=i;s.sky.battle.floor=27;
  delete s.summer;const raw=JSON.stringify(s);
  const root=backupKey(i);db.setItem(root,"preexisting");
  assert.equal(needsMigration(raw),true);
  preserveOriginal(db,i,raw);preserveOriginal(db,i,raw);
  assert.equal(db.getItem(root),"preexisting");assert.equal(db.getItem(root+".pre210"),raw);
  const val=parseSave(raw);
  assert.equal(needsMigration(JSON.stringify(val)),false);
  assert.equal(val.sky.battle.floor,27);assert.equal(val.coins,821*i);
  assert.equal(val.sky.saga.chapter,i);assert.equal(val.summer.side.length,20);
 }
 const a=summerState({diary:[null,{id:0,day:1},{id:0,day:2},{id:-1,day:5}],step:250,track:8,choices:[-1]});
 assert.equal(a.step,0);assert.equal(a.track,-1);assert.equal(a.diary.length,1);
});
test("festival time respects dawn, dusk and night watch; sleeping cannot fast forward combat",()=>{
 const s=fresh();
 for(const h of [9,12,17,19,23,2,6,12]){
  wait21(s,h);assert.equal(hour21(s),h);assert.equal(minutes21(s),h*60);
  assert.equal(weatherAt(s).night,h>=19||h===2);
  assert.equal(nightMarket(s),h>=19||h===2);
 }
 while(day21(s)<29){
  const d=day21(s);
  assert.equal(season21(s),Math.floor((d-1)/7)%4);
  assert.ok(resolveErrand(s,1));assert.ok(!resolveErrand(s,1));
  sleep21(s);assert.equal(hour21(s),7);assert.equal(day21(s),d+1);
 }
 assert.equal(s.clock,0);assert.equal(season21(s),0);
});
test("all 20 landmarks and every shop counter can be walked to and left using the main step",()=>{
 assert.equal(PLACES.length,coords.length);
 assert.deepEqual(PLACES.slice(13),["花火台","点焰鼓","夜市","橘猫","货箱","笛声","谜灯"]);
 for(const [i,label] of [[0,"橘猫"],[4,"货箱"],[7,"笛声"],[8,"谜灯"],[17,"橘猫"]])assert.equal(PLACES[TALES[i][2]],label);
 const w={keys:{},room:-1,p:{x:900,y:745,face:1,vx:0,vy:0,travel:0},cub:{},quiet:0};
 const arrive=i=>{
  go21(w,i);
  for(let t=0;t<1400;t++)step21(w,1/120);
  assert.equal(near21(w),i);
 };
 for(let i=0;i<coords.length;i++){
  arrive(i);
  if(i>=8)continue;
  w.backX=w.p.x;w.backY=w.p.y;enter21(w,i);
  arrive(i);arrive(-2);enter21(w,-1);assert.equal(near21(w),i);
 }
});
test("8 chapters, all optional letters, reload between nodes and three independently recorded endings",()=>{
 let s=fresh();s.summer.visited=true;
 assert.equal(STORY.length,24);
 for(let round=0;round<3;round++){
  if(round===2)for(let i=0;i<TALES.length;i++){
   const a=s.summer;
   a.side[i]=1;a.track=i;assert.equal(mission(a).site,TALES[i][2]);
   const before=s.coins;
   assert.ok(finish21(s,'t'+i));assert.ok(!finish21(s,'t'+i));assert.equal(s.coins,before+80);
  }
  const coins=s.coins;
  for(let i=0;i<24;i++){
   assert.equal(mission(s.summer).site,STORY[i][0]);
   if(STORY[i][6])assert.equal(finish21(s,'s'+i,20),false);
   assert.ok(finish21(s,'s'+i,i===21?round%2:0));
   assert.ok(!finish21(s,'s'+i));
   chronicle(s);s=parseSave(JSON.stringify(s));
  }
  assert.equal(s.summer.ending,round);assert.equal(s.coins,coins+(round?0:960));
  if(round!==2)assert.ok(repeat21(s.summer));
 }
 assert.equal(s.summer.ends,7);assert.equal(mission(s.summer),null);
 const count=s.summer.diary.length;chronicle(s);
 assert.equal(s.summer.diary.length,count);assert.ok(count>=12);
 assert.doesNotMatch(diaryPage(s.summer,0),/NaN|undefined/);
});
test("earning the secret ending first leaves both other routes available",()=>{
 const s=fresh(),a=s.summer;
 a.side.fill(2);
 for(const ending of [2,1,0]){
  for(let j=0;j<24;j++)assert.ok(finish21(s,"s"+j,j===21?ending%2:0));
  assert.equal(a.ending,ending);assert.ok(repeat21(a));
 }
 assert.equal(a.ends,7);
});
test("goldfish, fireworks and lanterns really require timing or steering",()=>{
 for(const k of ["fish","spark"]){
  const m=trial21(k);
  for(let i=0;i<2100&&!m.won;i++){
   trialTick21(m,1/120,{});
   if(i===0)assert.equal(ignite21(m),false);
   if(Math.abs(m.pos-(k==="fish"?0:.38))<.025)ignite21(m);
  }
  assert.ok(m.won);assert.equal(m.life,2);
 }
 for(const steer of [true,false]){
  const m=trial21("lantern");
  for(let i=0;i<900;i++){
   const dx=[.55,-.59,.17][m.n]-m.pos;
   trialTick21(m,1/120,{KeyD:steer&&dx>.02,KeyA:steer&&dx<-.02});
  }
  assert.equal(m.won,steer);
 }
});
test("cub personality responds to care without unlimited ticket farming",()=>{
 const s=fresh();
 for(let i=0;i<12;i++)cuddle(s,8);
 assert.equal(temperament(s.summer),3);assert.equal(s.summer.tickets,8);
 for(let j=0;j<13;j++)cuddle(s,5);
 assert.equal(temperament(s.summer),1);assert.equal(s.summer.tickets,11);
});
