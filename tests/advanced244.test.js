import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../js/engine.js';
import { Hunt240 } from '../js/hunt240.js';
import { fresh,parseSave,preserveOriginal,backupKey,needsMigration } from '../js/story.js';
import { FIXED_DT } from '../js/perf.js';
import { hint244,ready244,spells244 } from '../js/extreme244.js';
import { normalize244,record244 } from '../js/academyData244.js';
import { book241 } from '../js/flowHud241.js';
const keys={J:"attack",K:"skill",U:"flow0",I:"flow1",O:"flow2",L:"flow3",Y:"execute"};
function field(w=2,boss=false){
 const g=new Game(fresh());
 g.spar("dummy");g.command("weapon"+w);
 if(boss)g.setArenaMode("boss");
 const f=g.flow241,m=g.mobs[0],p=g.p;
 if(boss){m.x=p.x+99;m.y=p.y;}
 function step(n){for(let i=0;i<n;i++)g.tick(FIXED_DT,{});}
 return {g,f,m,p,e:f.extreme,step,press(k,n=0){g.command(keys[k]);step(n);}};
}

test("长枪 · 普通与满龙息 K、天龙坠都要命中才开启 6 秒天雷，命中普通敌人会挑空",()=>{
 for(const [key,energy] of [["K",0],["K",100],["L",0]]){
  const {e,p,m,press,step,f}=field();
  p.energy=energy;press(key);
  for(let i=0;i<240&&!e.bolts;i++)step(1);
  assert.equal(e.bolts,1);assert.equal(e.thunder,6);
  assert.ok(m.launch>0&&m.liftV>0);assert.equal(hint244(f),"天雷 6.0s");
  step(732);
  assert.equal(e.thunder,0);assert.equal(e.early,0);
  const bolts=e.bolts;press("J",66);
  assert.equal(e.bolts,bolts);
  const miss=field();miss.m.x=miss.p.x+760;miss.p.energy=energy;
  miss.press(key,204);
  assert.equal(miss.e.thunder,0);assert.equal(miss.e.bolts,0);
 }
});
test("长枪 · 提前和正常连刺均 2+8 雷击，追击有真实增伤，不递归、不阻挡视线",()=>{
 for(const delay of [18,130]){
  const {e,f,m,p,press,step,g}=field();
  press("L",delay);press("O",223);
  assert.equal(e.bolts,10);assert.equal(e.stats[2].peak,10);
  assert.equal(e.early,0);assert.ok(Math.abs(m.x-p.x)>55);
  assert.ok(!ready244(f,2));
  const prior=g.arena.stats.totalDamage;assert.ok(prior>300);
  press("J",57);assert.ok(e.bolts>10);
  const count=e.bolts;step(30);assert.equal(e.bolts,count);
  g.command("weapon4");assert.equal(f.weapon,4);assert.equal(e.thunder,0);
  assert.equal(e.stats[2].peak,count);
 }
});
test("长枪 · 每个空中招式只绕过一次冷却，强化坠击命中收尾，首领不离地",()=>{
 const {e,press,f}=field();
 for(const key of "LIUOL")press(key,112);
 assert.equal(e.airMask,15);assert.equal(e.stats[2].finish,1);
 assert.ok(f.cd[11]>7);assert.ok(e.bolts>=13);
 press("L",75);assert.equal(e.stats[2].casts,5);
 const fight=field(2,true);
 fight.press("L",110);
 assert.equal(fight.m.type,3);assert.ok(fight.e.bolts>0);
 assert.ok(!fight.m.launch&&!fight.m.liftV);
});
test("星轨猎场 · 贯虹与天龙坠共享引雷，额外雷击不重复回能和熟练度",()=>{
 for(const key of ["KeyK","KeyL"]){
  const s={level:13,hp:78,forge217:{hits:[0,0,0,0,0,0]}};
  const h=new Hunt240(0,{s,d:{blade:2,pair:[0,1],hatched:1},difficulty:"hard"});
  h.p.x=723;h.p.y=455;h.next=h.petTimer=99;h.target();
  const e=h.flow241.extreme;
  h.key(key,true);h.key(key,false);
  for(let i=0;i<165;i++)h.step(FIXED_DT);
  assert.ok(e.bolts>=1&&e.thunder>0);
  assert.equal(s.forge217.hits[2],e.bolts);assert.ok(!h.mark.launch);
 }
});
test("星剑 · 按普攻交错穿行，容许 1 秒以上间隔，六次追击解锁星河剑阵",()=>{
 const {p,m,press,step,e,f}=field(0);
 press("U",68);assert.equal(e.swords,6);
 for(let i=0;i<6;i++){
  const x=p.x-m.x;press("J",64);
  assert.ok((p.x-m.x)*x<0);assert.equal(e.chases,i+1);
  if(i===1)step(95);
 }
 assert.equal(hint244(f),"星河归宗");
 press("L",164);assert.equal(e.stats[0].finish,1);assert.equal(e.swords,0);
});
test("法杖 · 快速预输入、同键冷却组合和九式超载均有伤害，失手不会编织",()=>{
 for(const [index,[combo]] of spells244.entries()){
  const {f,e,press,step,g}=field(3);
  for(const k of combo)press(k,6);
  step(40);
  assert.equal(e.spell,index,combo);assert.ok(ready244(f,-1));
  const hp=g.arena.stats.totalDamage;
  press("J",192);
  assert.ok(g.arena.stats.totalDamage>hp);assert.equal(e.stats[3].extra,1);
  assert.ok(!ready244(f,-1));assert.equal(e.early,0);
 }
 const a=field(3);a.m.x+=910;
 for(const k of "UIO")a.press(k,8);
 a.step(99);assert.equal(a.e.spell,-1);assert.equal(a.e.runes,"");
});
test("太刀 · 连挡三次后 L 收鞘，受伤清空镜返",()=>{
 const {press,step,e,m,f}=field(4);
 for(let i=0;i<3;i++){
  press("I",15+i*10);assert.equal(f.defend(80,m),0);step(44);
 }
 assert.equal(e.parries,3);assert.equal(e.stats[4].special,3);
 press("L",179);assert.equal(e.stats[4].finish,1);assert.equal(e.parries,0);
 e.parries=2;e.hurt();assert.equal(e.parries,0);
});
test("巨剑 · 蓄力架剑化解一击，不必卡帧，三次自动重斩可接第四刀",()=>{
 const {press,step,e,f,m}=field(5);
 press("L",36);press("I",3);assert.equal(f.defend(100,m),0);
 assert.ok(f.cast.holding);assert.ok(f.defend(100,m)>0);
 step(270);assert.equal(e.heavy,1);
 for(let i=0;i<3;i++)press("L",299);
 assert.equal(e.stats[5].peak,3);assert.equal(e.stats[5].extra,1);
 assert.equal(e.stats[5].finish,1);assert.equal(e.heavy,0);
});
test("双刀 · 10/20/30/50 接演出不收窄 1.2 秒宽限，完美闪避续舞",()=>{
 const {press,step,f,e}=field(1);
 press("U");const d=f.weave;
 for(let n=0;n<=50;n++){
  for(let i=0;i<90&&!d.open;i++)step(1);
  assert.equal(d.count,n);assert.ok(d.open);
  assert.ok(Math.abs(d.duration*(1-d.gate)-1.2)<1e-6);
  if([10,20,30,50].includes(n))assert.ok(e.fx.some(x=>x.kind==="blood"&&x.n===n&&x.life>0));
  if(n===50)break;
  press(d.next===-1?"J":d.next?"I":"U");
 }
 e.storeDance(f);d.drop();f.dodge();assert.equal(d.count,50);
 assert.equal(e.stats[1].peak,50);
 press("L",145);assert.equal(e.stats[1].finish,1);
});
test("六武极境 · 三槽旧档先备份，修行记录互不串档，技能映射可直达",()=>{
 const s=fresh();delete s.academy244;s.gold=422;s.forge217.hits[2]=33;
 const raw=JSON.stringify(s),map=new Map();
 assert.ok(needsMigration(raw));
 for(let i=1;i<=3;i++){
  const key=backupKey(i);map.set(key,"older");
  preserveOriginal({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},i,raw);
  assert.equal(map.get(key),"older");assert.equal(map.get(key+".pre244"),raw);
 }
 const a=parseSave(raw),b=parseSave(raw);
 assert.deepEqual(a.academy244,normalize244());
 assert.equal(a.forge217.hits[2],33);
 record244(a,2,{hits:10,peak:10,special:10,extra:8});
 assert.equal(b.academy244.medals[2],0);
 assert.equal(parseSave(JSON.stringify(a)).academy244.medals[2],31);
 assert.equal(needsMigration(JSON.stringify(a)),false);
 assert.match(book241(a,2,(_,k)=>k,true),/academy244:2[\s\S]+5\/5/);
});
