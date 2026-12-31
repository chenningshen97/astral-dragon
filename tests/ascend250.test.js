import {test} from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {fresh} from "../js/story.js";
import {FIXED_DT} from "../js/perf.js";
import {Hunt240} from "../js/hunt240.js";
import {sampleSword} from "../js/swordMotion.js";
import {hint250,executions250} from "../js/ascend250.js";
import {factor250,drain250,ward250,armour250} from "../js/combat250.js";
import {guide250} from "../js/guide250.js";
import {record244} from "../js/academyData244.js";

function field(w,mode="dummy"){
 const g=new Game(fresh());g.spar(mode);g.command("weapon"+w);
 const f=g.flow241,p=g.p,m=g.mobs[0],a=f.ascend;
 const strikes=[],extra=f.extra.bind(f);
 f.extra=(...args)=>{if(args[6])strikes.push(args[0]);return extra(...args);};
 const step=n=>{for(let i=0;i<n;i++)g.tick(FIXED_DT,{});};
 const press=(k,n=0)=>{g.command(k==="J"?"attack":"flow"+"UIOL".indexOf(k));step(n);};
 return {g,p,m,f,a,strikes,step,press};
}
test("星剑 · 剑匣按命中蓄满，分批飞出十二剑，命中不再回充",()=>{
 const {a,f,strikes,step,press}=field(0);
 for(const k of "UJJ")press(k,60);
 assert.equal(a.stock,12);assert.match(hint250(f),/满/);
 press("L",60);
 assert.equal(a.stock,0);assert.ok(strikes.length<12);
 step(180);assert.equal(strikes.length,12);assert.equal(a.stock,0);
 assert.equal(a.timers.filter(q=>q.left).length,0);
});
test("星剑 · 离场、切武撤销在途追击，旧敌不会隔图受伤",()=>{
 for(const map of [false,true]){
  const {a,f,g,step,press,strikes}=field(0);
  press("U",61);press("L",56);assert.ok(a.timers.some(q=>q.left));
  if(map)g.mobs=[];else{g.p.ars.weapon=2;f.sync();}
  const n=strikes.length;step(180);
  assert.equal(n,strikes.length);assert.ok(a.fx.every(e=>!e.life&&!e.target));
 }
});
test("绯刃 · 连舞百接仍有 1.2 秒宽限，五十接血月，百接终舞绽放一次，记录跨局保留",()=>{
 const {f,a,g,step,press}=field(1),d=f.weave;
 press("U",58);
 for(let i=1;i<=100;i++){
  press("JUI"[d.next+1],52);
  assert.equal(d.count,i);assert.ok(Math.abs(d.duration*(1-d.gate)-1.2)<1e-7);
  assert.equal(a.moon>0,i>=50);
 }
 assert.equal(factor250(f,1,false,false,false),1.10);
 record244(g.s,1,f.extreme.stats[1]);
 assert.match(guide250(g.s,1,(_,key)=>key.slice(3)),/百接达成/);
 press("L",126);assert.equal(a.fx.filter(e=>e.kind==="coda").length,1);
 step(80);assert.equal(a.moon,0);assert.equal(d.count,0);
});
test("长枪 · 龙贯只打路径内目标，附带伤害不能无限触发天雷",()=>{
 const {a,f,g,p,m,press,step,strikes}=field(2);
 press("L",105);press("O",65);step(85);
 assert.equal(f.extreme.bolts,10);assert.equal(strikes.length,1);
 assert.equal(strikes[0],m);
 const line=g.spawn(0,p.x+225,p.y),off=g.spawn(0,p.x+145,p.y+185);
 a.pulse(f,[line,off],{w:2,x:p.x,y:p.y,tx:p.x+165,ty:p.y,power:1,r:88});
 assert.deepEqual(strikes.slice(1),[line]);
});
test("法杖 · 三系禁咒各有独立次数，超载机会只消费一次",()=>{
 for(const [seq,n,ticks] of [["UUU",2,3],["III",0,4],["OOO",1,6]]){
  const {a,f,press,step,strikes}=field(3);
  for(const k of seq)press(k,16);
  step(46);assert.ok(f.extreme.over>0);
  press("J",3);press("J",3);step(165);
  assert.equal(a.fx.filter(q=>q.kind==="art"&&q.n===n).length,1);
  assert.equal(strikes.length,ticks);assert.equal(f.extreme.over,0);
 }
});
test("太刀 · 架刀与完美闪避提供三秒无念，一次追刀后三斩，过期无追加",()=>{
 for(const parry of [false,true]){
  const {m,f,a,press,step,strikes}=field(4);
  if(parry){press("I",6);assert.equal(f.defend(150,m),0);}
  else f.dodge();
  assert.equal(a.focus,3);assert.ok(a.still>0);
  step(62);press("J",80);assert.equal(strikes.length,3);assert.equal(a.focus,0);
  f.dodge();step(370);press("J",85);assert.equal(strikes.length,3);
 }
});
test("巨剑 · 轻放不裂地，长按有霸体但承伤，蓄满追加两波",()=>{
 const {f,g,p,m,press,step,strikes}=field(5);
 press("L",75);
 assert.ok(armour250(f));p.inv=0;
 const before=g.s.hp;g.hurt(30,m);
 assert.ok(g.s.hp<before);assert.ok(f.cast.holding&&!p.hitTimer&&!p.knockbackTimer);
 step(260);assert.equal(strikes.length,2);assert.ok(!armour250(f));
 const early=field(5);early.press("L",23);early.f.release(3);early.step(150);
 assert.equal(early.strikes.length,0);
});
test("六武 · 受击点和处决动作同步，地面与星穹斩各有六条轨迹，不改判定时刻",()=>{
 for(const sky of [false,true]){
  const tracks=new Set();
  for(let w=0;w<6;w++){
   const {g,p,f,a,step}=field(w,"waves");g.mobs.length=0;
   const m=g.spawn(sky?3:5,p.x+82,p.y);m.max=m.hp=60000;m.speed=0;m.cool=999;
   m.broken=3;m.poise=0;
   g.command("execute");assert.equal(p.follow,"execute");
   const sp={},seq=[];
   for(let i=0;i<(sky?61:15);i++){
    sampleSword(sp,p,"Attack");seq.push(sp.index,sp.shift,sp.squashY);
    assert.ok(Number.isFinite(sp.lift+sp.shift+sp.tilt));
    step(1);
   }
   assert.ok(m.hp<60000);assert.equal(f.reaction,executions250[w]);
   assert.equal(a.fx[0].kind,sky?"sky":"execute");tracks.add(seq.join());
  }
  assert.equal(tracks.size,6);
 }
});
test("星轨猎场 · 处决停手与战斗结束仅播放余波，不再结算伤害",()=>{
 const h=new Hunt240(2,{s:fresh(),d:{blade:2,pair:[0,1],hatched:0},difficulty:"hard"});
 h.finisher=.40;h.hold=0;h.step(FIXED_DT);
 const e=h.flow241.ascend.fx[0];assert.equal(e.kind,"sky");
 const life=e.life,hp=h.hp;
 for(let i=0;i<10;i++)h.step(FIXED_DT);
 assert.ok(e.life<life);assert.equal(h.hp,hp);
 h.end(true);for(let i=0;i<120;i++)h.step(FIXED_DT);
 assert.equal(e.life,0);assert.equal(h.hp,hp);
});
test("神兵 · 六件共鸣仅强化对应攻击，共鸣吸血保留小数，切武清空余量",()=>{
 for(let w=0;w<6;w++){
  const {g,f}=field(w),r=g.s.relic250;
  r.bag=Array.from({length:6},(_,slot)=>({...r.bag[0],form:w,id:slot+1,slot}));
  for(const item of r.bag)r.worn[item.slot]=item.id;
  g.s.relic250={...r};
  const base=factor250(f,w,false,false,false);
  assert.equal(base,1.18);
  if(w===1){assert.equal(drain250(f,w,19),0);assert.equal(drain250(f,w,7),1);g.p.ars.weapon=2;f.sync();assert.equal(f.ascend.leech,0);}
  else if(w===5)assert.equal(ward250(f),.8);
  else assert.equal(factor250(f,w,false,true,false,true),base*1.35);
 }
});

test("冒险掉落 · 野外保底只结算一次，分裂体和训练都不能刷神兵",()=>{
 const g=new Game(fresh()),r=g.s.relic250;
 g.s.stage=7;g.s.zone=1;r.miss=6;
 const spawn=()=>{
  const m=g.spawn(0,g.p.x+53,g.p.y);m.hp=1;m.affixes=[];return m;
 };
 const child=spawn();child.isSplitChild=true;g.damage(child,100);
 assert.equal(r.miss,6);assert.equal(r.bag.length,2);
 const enemy=spawn();g.damage(enemy,100);g.damage(enemy,100);
 assert.equal(r.miss,0);assert.equal(r.bag.length,3);
 g.spar("waves");r.miss=6;
 g.damage(spawn(),100);assert.equal(r.miss,6);assert.equal(r.bag.length,3);
});
test("星轨猎场 · 神兵属性进入猎场，战斗不会改写故事生命",()=>{
 const s=fresh(),r=s.relic250;
 const hunt=()=>new Hunt240(2,{s,d:{blade:0,pair:[0,1],hatched:0},difficulty:"hard"});
 const hp=s.hp,before=hunt();
 s.relic250={...r,worn:[r.bag[0].id,r.bag[1].id,0,0,0,0,0,0,0,0]};
 const after=hunt();
 assert.ok(after.vitality>before.vitality);
 for(const a of [before,after])a.strike(120,a.b,false,true);
 assert.ok(after.hp<before.hp);
 assert.equal(s.hp,hp);
});
