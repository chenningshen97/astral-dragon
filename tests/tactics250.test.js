import test from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {fresh} from "../js/story.js";
import {FIXED_DT as dt} from "../js/perf.js";
import {dojo241 as dojo} from "../js/dojo241.js";
import {clearBreak} from "../js/impact.js";
import {read250,tactics250,paint250} from "../js/tactics250.js";
const commands={J:"attack",U:"flow0",I:"flow1",O:"flow2",L:"flow3"};
function practice(mode,weapon=0,tier=0){
 const g=new Game(fresh(),()=>{});
 g.spar("dummy");
 const act=s=>assert.ok(dojo.action(g,s),s);
 act("trial");act("weapon"+weapon);act("tier"+tier);act(mode);
 function step(n=1){
  for(let i=0;i<n&&!g.arena.finished;i++){dojo.step(g);g.tick(dt,{});}
 }
 const tap=(k,n=0)=>{g.command(commands[k]);step(n);};
 return {g,step,tap,act,d:g.arena.dojo241,t:g.arena.dojo241.trial250};
}

test("250 · 四档围猎生命与威胁递增，精英保持可浮空，重开不更换词缀",()=>{
 let hp=0,dmg=0,cadence=Infinity;
 for(let i=0;i<4;i++){
  const {g,act}=practice("squad",2,i);
  const [guard,wolf,mage,ghost]=g.mobs;
  assert.deepEqual(g.mobs.map(m=>m.type),[5,4,6,1]);
  assert.ok(guard.hp>hp&&guard.dmg>dmg&&guard.cadence<cadence);
  hp=guard.hp;dmg=guard.dmg;cadence=guard.cadence;
  assert.ok(wolf.isElite&&wolf.hp>2*guard.hp&&mage.pack250&&ghost.pack250);
  const affixes=wolf.affixes;
  act("reset");
  assert.deepEqual(g.mobs[1].affixes,affixes);
  assert.equal(g.mobs[1].hp,wolf.hp);
  act("dummy");
  assert.equal(g.arena.dojo241.trial250.mode,"");
  assert.equal(g.mobs[0].pack250,undefined);
 }
});

test("250 · 治疗可打断，护卫卡位，单目标最多回两次，幽灵先预警再绕后",()=>{
 const {g}=practice("squad");
 const [guard,,mage,ghost]=g.mobs;
 const turn=m=>g.enemy(m,dt);
 guard.hp=30;mage.cool=0;
 turn(mage);assert.equal(mage.mend250,guard);
 const x=guard.x;turn(guard);assert.ok(guard.cover250>g.time&&guard.x!==x);
 mage.hp--;g.time+=1;turn(mage);
 assert.equal(mage.mend250,null);assert.equal(guard.hp,30);
 for(let i=0;i<2;i++){
  g.time+=10;mage.cool=0;
  turn(mage);assert.equal(mage.mend250,guard);
  g.time+=1.001;turn(mage);
  assert.equal(guard.hp,30+(i+1)*Math.round(guard.max*.1));
 }
 g.time+=10;mage.cool=0;turn(mage);assert.ok(!mage.mend250);
 ghost.cool=ghost.blinkCool=0;
 turn(ghost);
 assert.equal(ghost.mode,"blink");assert.ok(ghost.wind>.7&&ghost.veil250>g.time);
 assert.ok(ghost.mark.x<g.p.x&&ghost.x>g.p.x);
});

test("250 · 受伤后撤，法师引导与影步绘制复用辉光，减弱模式不改战斗",()=>{
 const {g}=practice("squad");
 const [guard,wolf,mage,ghost]=g.mobs;
 guard.x=g.p.x-80;guard.y=g.p.y-25;guard.wind=.4;
 wolf.x=g.p.x-184;wolf.y=g.p.y;
 assert.ok(tactics250(g,wolf,dt,{x:1,y:0},184,1));
 assert.ok(wolf.y>g.p.y,"副攻从主攻者的相反一侧接近");
 guard.x=g.p.x-140;guard.wind=0;
 wolf.hp=10;wolf.x=g.p.x+106;wolf.y=g.p.y;
 g.enemy(wolf,dt);const x=wolf.x;g.enemy(wolf,dt);assert.ok(wolf.x>x);
 guard.hp=30;mage.cool=0;g.enemy(mage,dt);
 ghost.cool=ghost.blinkCool=0;g.enemy(ghost,dt);
 let draw=0,stack=0;
 const count=()=>{draw++;};
 const v={c:{beginPath(){},save(){stack++;},restore(){stack--;},moveTo(){},lineTo(){},stroke(){},fill(){},quadraticCurveTo(){},closePath(){}},glow:count,text:count,circle:count};
 const hp=mage.mend250.hp;
 for(const lite of [false,true])for(const m of g.mobs)paint250(v,m,g,lite);
 assert.ok(draw>10);assert.equal(stack,0);assert.equal(mage.mend250.hp,hp);
});

test("250 · 新手保护与脚本隔离，龙王保留开幕与终结，断翼变招，两处破坏仅倒地一次",()=>{
 const g=new Game(fresh(),()=>{});
 g.load(2);g.mobs=[];g.difficulty="hard";
 assert.ok(!g.spawn(3,720,480).dragon250);
 g.s.level=20;g.s.stage=13;
 const safe=g.spawn(6,820,480,{storyFixed:true});
 assert.equal(tactics250(g,safe,dt,{x:1,y:0},140,1),false);
 const b=g.spawn(3,820,480);
 b.cycle=1;
 assert.equal(read250(g,b,"rush",70),"rush");
 b.cycle=2;assert.equal(read250(g,b,"rush",70),"claw");
 g.time+=6;b.wing221=0;b.phase=3;b.frenzy=true;
 assert.equal(read250(g,b,"abyssFinisher",388),"abyssFinisher");
 assert.equal(read250(g,b,"rush",388),"ringBarrage");
 b.parts.horn=1;g.damage(b,3,false,"parry");
 assert.ok(b.fell250&&b.stun>=2&&b.broken>=2);
 clearBreak(b);b.stun=0;g.damage(b,3,false,"sword");
 assert.ok(!b.stun&&!b.broken);
});

test("250 · 三场连战在原试剑内换敌，血量回满、统计累计、成绩与再战匹配",()=>{
 const {g,d,t,step}=practice("rush",4,2);
 const life=g.s.hp,stats=g.arena.stats;
 for(const [i,types] of [[8],[3],[3,5]].entries()){
  assert.deepEqual(g.mobs.map(m=>m.type),types);
  assert.equal(g.s.hp,life);assert.equal(t.index,i);
  g.s.hp=4;
  const total=stats.totalDamage;
  for(const m of g.mobs){m.hp=1;g.damage(m,1e5);}
  step(170);
  assert.equal(g.arena.stats,stats);assert.ok(stats.totalDamage>total);
  assert.equal(d.total,stats.totalDamage);
 }
 assert.ok(g.arena.finished&&g.arena.won);
 assert.match(dojo.result(g),/极夜.*首领连战.*通过/);
 assert.ok(g.restartArena());
 assert.equal(t.mode,"rush");assert.equal(t.level,2);
 assert.equal(t.index,0);assert.equal(g.mobs[0].type,8);assert.equal(d.total,0);
 dojo.action(g,"tier0");assert.equal(t.level,2);
 dojo.action(g,"reset");assert.equal(t.level,0);
});

test("250 · 只存挑战偏好，损坏或禁用本地存储不会影响战斗",()=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,"localStorage");
 let data='{';
 try{
  Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{
   getItem:()=>data,setItem:(k,v)=>{assert.equal(k,"bellvale.dojo.250");data=v;}
  }});
  const {g}=practice("squad",2,3);
  assert.deepEqual(JSON.parse(data),{mode:"squad",weapon:2,tier:3});
  assert.ok(!JSON.stringify(g.arena).includes("trial250"));
  const b=new Game(fresh(),()=>{});b.spar("dummy");
  assert.ok(dojo.action(b,"last250"));
  assert.equal(b.p.ars.weapon,2);assert.equal(b.arena.dojo241.trial250.level,3);
  Object.defineProperty(globalThis,"localStorage",{configurable:true,get(){throw new Error("blocked");}});
  assert.equal(practice("rush").t.mode,"rush");
 }finally{if(old)Object.defineProperty(globalThis,"localStorage",old);else delete globalThis.localStorage;}
});

test("250 · 专武考核要求真实命中，空挥、辅助、换武器不会通关",()=>{
 const {g,act,tap,step,t,d}=practice("arts");
 act("free");assert.equal(d.unlimited,false);
 g.mobs[0].x+=790;tap("U",80);tap("J",65);assert.equal(t.progress,0);
 act("weapon1");step(24);
 assert.ok(!t.mode&&!g.arena.finished);
});

for(let w=0;w<6;w++)test("250 · 天穹专武考核按实际战斗输入通关 · "+"星剑 双刀 长枪 法杖 太刀 巨剑".split(" ")[w],()=>{
 const {g,tap,step,t,d}=practice("arts",w,3);
 if(w===0){tap("U",68);for(const k of "JJJJJJL")tap(k,64);}
 if(w===1){
  for(const k of "UJIJUJIJUJIJU"){
   tap(k);
   for(let i=0;i<95&&!g.flow241.weave.open;i++)step();
  }
 }
 if(w===2){tap("L",130);tap("O",223);}
 if(w===3)for(const seq of ["UIO","OUI","IOU"]){for(const k of seq)tap(k,6);step(40);tap("J",192);}
 if(w===4){
  const sentry=g.mobs[0].watch242;
  for(let i=0;i<1300;i++){
   if(sentry.wind>0&&sentry.wind<.23)tap("I");
   step();
   if(sentry.perfect===3){step(45);tap("J");break;}
  }
 }
 if(w===5)for(let i=0;i<3;i++)tap("L",299);
 step(370);
 assert.ok(g.arena.won&&t.progress>=t.goal);
 if(w!==1)assert.ok(t.advanced&&d.summary().some(r=>r.name==="专武进阶"&&r.amount>0));
 assert.equal(d.summary().reduce((n,r)=>n+r.amount,0),d.total);
 assert.ok(g.restartArena());assert.equal(t.progress,0);
});
