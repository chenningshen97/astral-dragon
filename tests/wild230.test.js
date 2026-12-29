import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave} from "../js/story.js";
import {nurseryState,stage} from "../js/nursery221.js";
import {Wild230,tunes230} from "../js/wild230.js";
import {wildState,remember,memoryLine,anniversary,moon,moonCamp,pass230,travel230,train230,event230,
 treasure230,finish230,duel230,command230,pulse230} from "../js/wildState230.js";

function setup(){
 const s=fresh();
 s.nursery221=nurseryState({pack:[{id:1},{id:3},{id:0,xp:67},{id:0,frost:true,xp:23},{id:2}]});
 return [s,s.nursery221.pack];
}
const round=s=>parseSave(JSON.stringify(s));

test("旧档补出秘境单独数据，存档校验过滤非法进度与重复记忆",()=>{
 const s=fresh();delete s.wild230;
 assert.deepEqual(round(s).wild230,wildState());
 const w=wildState({site:5,seen:27,inside:"false",marks:[1,99,null,2],solved:4,spared:14,
  records:[false,{},null,{id:2},{id:2},{id:3,bonds:1023}]});
 assert.equal(w.site,-1);assert.equal(w.inside,false);assert.equal(w.seen,4);assert.equal(w.spared,4);
 assert.deepEqual(w.marks,[1,0,3,2]);assert.equal(w.records.length,2);assert.equal(w.records[1].bonds,0);
 assert.deepEqual(w,wildState(w));
});
test("营地只等到下一个满月夜，首次跟萤，重访不丢入口，单人可出发",()=>{
 const [s]=setup();
 for(let j=0;j<80;j++){
  s.cottage.offset=j*36;
  const from=s.cottage.offset;
  moonCamp(s);
  assert.equal(moon(s),true);
  const now=s.cottage.offset;assert.ok(now>=from&&now-from<961);
  moonCamp(s);assert.equal(s.cottage.offset,now);
 }
 s.cottage.offset=0;
 assert.equal(travel230(s,0),false);
 moonCamp(s);assert.equal(travel230(s,0),true);
 s.cottage.offset=0;assert.equal(travel230(s,0),true);
 assert.ok(!pass230(s,4));
});
test("每只幼崽独立记录生日、初访与相伴回忆，重排和读档不串号",()=>{
 const [s,[tiger,turtle]]=setup(),m=remember(s,tiger,true);
 assert.match(memoryLine(s,tiger),/生日/);assert.match(memoryLine(s,turtle),/相伴纪念/);
 assert.ok(!anniversary(s,m));s.cottage.offset+=240*28;assert.ok(anniversary(s,m));
 assert.ok(!travel230(s,1,tiger));
 assert.ok(travel230(s,1,turtle));assert.equal(turtle.xp,4);
 assert.ok(travel230(s,1,turtle));assert.equal(turtle.xp,4);
 s.nursery221.pack.reverse();const copy=round(s);
 assert.deepEqual(remember(copy,tiger),m);
 assert.equal(remember(copy,turtle).places,2);
});
test("青龙成年与月冰龙成长的门槛不混淆，成年统计只增长一次",()=>{
 const [s,[tiger,turtle,dragon,ice]]=setup();
 for(const p of [tiger,turtle,dragon,ice])for(const i of [2,3])assert.equal(pass230(s,i,p),false);
 train230(s,dragon,1,5);assert.equal(dragon.stage,stage(68));
 assert.ok(pass230(s,2,dragon));assert.ok(!pass230(s,3,dragon));
 train230(s,ice,1,3);assert.ok(pass230(s,3,ice));train230(s,ice,156,300);
 assert.equal(ice.love,100);assert.equal(ice.xp,142);
 assert.ok(!pass230(s,2,ice));train230(s,dragon,30,7);assert.equal(s.nursery221.raised,2);
});
test("行商、救助、篝火逐日保存，拒绝不收费，跨日重访才更新",()=>{
 const [s,[t]]=setup();moonCamp(s);
 travel230(s,0,t,()=>0);s.coins=64;
 assert.match(event230(s,0,t),/65/);assert.equal(s.coins,64);
 s.coins=100;event230(s,0,t);assert.equal(s.coins,35);
 travel230(s,0,t,()=>.8);assert.equal(s.wild230.events[0],0);
 assert.equal(event230(round(s),0,t),"");
 s.cottage.offset+=240;travel230(s,0,t,()=>.5);assert.match(event230(s,0,t),/幼崽/);
 assert.equal(remember(s,t).help,1);assert.equal(event230(s,0,t),"");
 s.cottage.offset+=240;travel230(s,0,t,()=>.91);assert.match(event230(s,0,t),/甜薯/);
});
test("四个秘境均有不同的解铃顺序，秘匣和结局奖励只发一次，不能绕过前置",()=>{
 const [s,pack]=setup(),a=s.wild230;moonCamp(s);assert.equal(new Set(tunes230.map(String)).size,4);
 for(let i=0;i<4;i++){
  const p=pack[i];train230(s,p,100,10);
  assert.equal(finish230(s,i,p,true),"");assert.ok(travel230(s,i,p));
  assert.equal(finish230(s,i,p,true),"");assert.ok(treasure230(s,i,p));
  assert.equal(treasure230(s,i,p),"");
  a.marks[i]=3;
  assert.match(finish230(s,i,p,i%2),/蛋/);const saved=round(s);
  assert.equal(finish230(saved,i,p,false),"");assert.equal(saved.coins,s.coins);
  assert.equal(saved.wild230.hearts[i],i%2?3:1);
 }
 assert.equal(a.solved,15);assert.equal(a.spared,10);assert.equal(a.chest,15);
 assert.equal(round(s).wild230.solved,15);
});
test("灵影试炼按伙伴种类计算追击、破甲反击、重生、潮盾、冻结与射程冷却",()=>{
 const a=duel230(3);
 assert.equal(command230(a,0,690),"再靠近些");assert.equal(a.cd,0);
 assert.match(command230(a,0,500),/挑空/);assert.equal(command230(a,0,300),"");
 a.cd=0;assert.match(command230(a,0,290),/追雷/);
 const tiger=duel230(1);command230(tiger,1,300);
 assert.ok(tiger.crack);assert.match(pulse230(tiger,1,80),/反击/);
 const fire=duel230(2);fire.hp=1;pulse230(fire,2,140);assert.equal(fire.hp,1);
 assert.match(pulse230(fire,2,20),/重生/);fire.hp=1;pulse230(fire,2,20);assert.equal(fire.hp,0);
 const tide=duel230(1);command230(tide,3,400);assert.match(pulse230(tide,3,100),/反震/);assert.equal(tide.hp,3);
 const moon=duel230(3);command230(moon,4,440);assert.ok(moon.freeze);
});
test("防误触：错误顺序、海潮涨起、没按冲刺时不能穿过风眼，冰晶收集不可重复触发",()=>{
 const [s,pack]=setup();
 const z=Object.assign(Object.create(Wild230.prototype),{a:s.wild230,s,pool:Array.from({length:128},()=>({})),next:0,
  sound(){},say(){},save(){},p:{dash:0},guide:{x:337,y:406}});
 for(let i=0;i<4;i++){
  z.pet=pack[i];z.t=.6;z.p.dash=0;z.a.site=i;
  const o={id:0,x:328,y:469};
  z.use({...o,id:2});assert.equal(z.a.marks[i],0);
  if(i===1||i===2){z.use(o);assert.equal(z.a.marks[i],0);}
  z.t=1.28;z.p.dash=.16;z.use(o);z.use(o);assert.equal(z.a.marks[i],1);
 }
});
