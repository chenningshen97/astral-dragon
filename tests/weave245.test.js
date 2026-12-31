import test from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {StageFX} from "../js/vfx.js";
import {fresh} from "../js/story.js";
import {Hunt240,rites} from "../js/hunt240.js";
import {bonus245,scale245} from "../js/weave243.js";
import {skills241} from "../js/flowData241.js";
import {formStrike} from "../js/forms.js";
import {FIXED_DT} from "../js/perf.js";
import {weaveCue243} from "../js/veil243.js";

function setup(){
 const g=new Game(fresh());
 g.spar("dummy");g.command("weapon1");
 const f=g.flow241,d=f.weave,m=g.mobs[0],p=g.p;
 const tap=(k,dir)=>g.command(k==="J"?"attack":"flow"+"UIOL".indexOf(k),dir);
 function wait(count,input={}){
  let frames=0;
  while((!d.open||d.count<count)&&frames++<140)g.tick(FIXED_DT,input);
  assert.equal(d.count,count,d.reason);
  assert.ok(d.open);
  return frames;
 }
 return {g,f,d,m,p,tap,wait};
}
test("绯刃 · 逐接递增，50 接封顶，仍能继续接",()=>{
 assert.deepEqual([0,1,4,10,20,30,50,51,99999].map(bonus245),[0,6.5,11,20,30,35,45,45,45]);
 for(let n=1;n<=50;n++)assert.ok(scale245(n)>scale245(n-1));
});
test("绯刃 · 按住原方向穿身，回斩仍对准目标，五键输入打足十一段",()=>{
 const {g,d,tap,wait,m}=setup(),dir={x:1,y:0},hits=[];
 const damage=g.damage.bind(g);
 g.damage=(...args)=>{hits.push(args[3]);return damage(...args);};
 for(const key of "UJIJU")tap(key,dir);
 assert.equal(d.count,0);
 // Sustain all five inputs and both return cuts in under one second.
 assert.ok(wait(4,dir)<120);
 assert.deepEqual(hits,["spell","spell","sword","echo","spell","spell","spell","sword","echo","spell","spell"]);
 assert.equal(d.victim245,m);
 assert.equal(d.stroke245,0);
 assert.ok(Number.isFinite(d.angle245));
 assert.equal(d.buffered,0);
});
test("绯刃 · 只修正连舞的近身追击，远离和普通反向普攻仍会落空",()=>{
 for(const action of ["普通","远离","无敌"]){
  const {g,d,tap,wait,m,p}=setup();
  if(action!=="普通"){
   tap("U");wait(0);
   if(action==="远离")m.x=p.x-285;
   else m.phaseInv=1;
  }else p.x=m.x+48;
  tap("J",{x:1,y:0});
  assert.notEqual(p.focus,m);
  for(let i=0;i<85;i++)g.tick(FIXED_DT,{});
  assert.equal(d.best,0);assert.equal(d.victim245,null);
 }
});
test("绯刃 · J 双刃共享出手倍率，后续普通 J 不继承",()=>{
 const {g,d,tap,wait,p}=setup();
 tap("U");wait(0);
 tap("J");
 const damage=g.damage.bind(g),raw=[];
 g.damage=(...args)=>{raw.push(args[1]);return damage(...args);};
 const st={atk:1000,power:1,critRate:0};
 formStrike(g,st);
 assert.equal(raw[0],Math.round(540*1.065));
 assert.equal(p.ars.deferred.find(v=>v.left).dmg,Math.round(540*1.065*.79));
 assert.equal(d.count,1);
 d.drop();
 assert.equal(d.boost245,1);
 formStrike(g,st);
 assert.equal(raw[1],540);
});
test("绯刃 · 回旋与穿身每招只叠一层，50 接终舞保留增伤，清算后归零",()=>{
 const {f,d,tap,wait}=setup();
 tap("U");wait(0);
 for(let i=1;i<=50;i++){
  const key="JUI"[d.next+1];
  tap(key);
  assert.equal(d.count,i-1);
  if(key==="J")assert.equal(d.boost245,scale245(i));
  else{
   const c=f.cast;
   assert.ok(Math.abs(c.power-skills241[c.id].power*(key==="U"?.82:.76)*scale245(i))<1e-8);
  }
  wait(i);
  assert.ok(Math.abs(d.duration*(1-d.gate)-1.2)<1e-8);
 }
 tap("L");
 assert.equal(f.cast.bank243,50);
 assert.equal(f.cast.power,skills241[7].power*1.45);
 assert.equal(d.count,0);assert.equal(d.boost245,1);
});
test("绯刃 · 猎场回旋边缘可以接 J，追步有上限且不改变普通攻击距离",()=>{
 function hunt(){
  const h=new Hunt240(2,{s:{level:13,hp:78,forge217:{hits:[0,0,0,0,0,0]}},d:{blade:1,pair:[0,1],hatched:0},difficulty:"hard"});
  h.p.x=620;h.p.y=455;h.next=h.petTimer=99;
  assert.ok(h.target()>rites[1].reach);
  return h;
 }
 const h=hunt(),control=hunt();
 control.attack();assert.equal(control.slash,null);
 for(const code of ["KeyI","KeyJ"]){h.key(code,true);h.key(code,false);}
 let boost,step;
 for(let i=0;i<140;i++){
  h.step(FIXED_DT);
  if(h.slash){boost=h.slash.boost245;step=h.slash.step245;}
 }
 assert.equal(h.hits,4);assert.equal(h.flow241.weave.count,1);
 assert.equal(boost,1.065);assert.ok(step>0&&step<=65);
});
test("绯刃 · 脚下提示按已命中接数计算，不把排队和终舞算成额外层",()=>{
 const texts=[];
 const c=new Proxy({fillText:s=>texts.push(s)},{get:(o,k)=>o[k]??(()=>{})});
 const {d,f,tap,wait}=setup();
 tap("I");wait(0);tap("J");wait(1);
 tap("U");tap("J");tap("I");tap("L");
 weaveCue243(c,f,0,0);
 assert.ok(texts.includes("增伤 +6.5%"));
 assert.equal(d.count,1);
});

test("绯刃 · 同一目标同招合并飘字，其他招和邻近敌人独立，池复用后不串数",()=>{
 const fx=new StageFX(),a={x:151},b={x:154};
 const n=fx.weaveNumber245(a,422,36,false,82);
 fx.weaveNumber245(b,422,12,false,82);
 const other=fx.weaveNumber245(a,422,51,false,83);
 fx.weaveNumber245(a,422,22,true,82);
 assert.equal(n.d,58);assert.equal(n.crit,true);
 assert.equal(fx.items.length,3);
 assert.equal(fx.items[1].d,12);assert.equal(other.d,51);
 assert.ok(n.x>a.x&&other.x<a.x);
 fx.reset();
 assert.ok(fx.free.every(e=>!e.target245));
 fx.showHits=false;fx.weaveNumber245(a,422,34,false,84);
 assert.equal(fx.items.length,0);
});
