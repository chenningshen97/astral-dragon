import test from "node:test";
import assert from "node:assert/strict";
import {fresh,stats} from "../js/story.js";
import {Game} from "../js/engine.js";
import {startFollow,cancelFollow} from "../js/impact.js";
import {crownHit} from "../js/forms.js";
import {starHit220} from "../js/starBattle220.js";
import {FIXED_DT} from "../js/perf.js";
import {StageFX} from "../js/vfx.js";
import {nurseryState} from "../js/nursery221.js";
import {FINISH221,read221,step221} from "../js/ground221.js";
import {LumiRig} from "../js/rig.js";

function arena(type=0){
 const s=fresh();s.level=24;s.stage=9;s.zone=1;s.hp=stats(s).max;
 const g=new Game(s),p=g.p;
 p.x=760;p.y=520;p.face=1;g.mobs.length=0;
 function mob(n,x,y){
  const o=g.spawn(n,x,y,{noMutate:true});
  o.hp=o.max=999999;o.cool=3;return o;
 }
 const m=mob(type,835,520);
 const run=n=>{for(let i=0;i<n;i++)g.tick(FIXED_DT,{});};
 const events=k=>g.depth219.events.filter(e=>e.kind===k);
 return {g,p,m,s,mob,run,events};
}
test("221 · 六兵器处决只在真实命中出现，换阶段中断不播放",()=>{
 const names=new Set();
 for(let i=0;i<6;i++){
  const {p,m,run,g,events}=arena();
  p.ars.weapon=i;m.broken=m.stun=1;
  g.command("execute");run(10);
  assert.equal(events("execute221").length,0);
  run(19);const events221=events("execute221");
  assert.equal(events221.length,1);assert.equal(events221[0].id,i);
  assert.equal(events221[0].label,FINISH221[i]);
  names.add(events221[0].label);
 }
 assert.equal(names.size,6);
 const {g,m,run,events}=arena(3);
 m.broken=m.stun=1;
 g.command("execute");m.phaseInv=1;run(75);
 assert.equal(events("execute221").length,0);
});
test("221 · 闪避命中窗以按下 J 时为准，返刃只结算一次",()=>{
 for(const early of [true,false]){
  const {g,m,p,run,events}=arena();
  p.dash=.12;p.inv=.23;g.hurt(10,m);
  p.dash=0;m.stun=3;
  assert.equal(p.counterTarget,m);
  run(early?72:82);
  g.command("attack");run(35);
  assert.ok(m.hp<m.max);
  assert.equal(events("flash221").length,early?1:0);
  g.damage(m,41,false,"sword");
  assert.equal(events("flash221").length,early?1:0);
 }
});
test("221 · 追空消耗 15 龙息，可切目标、拒绝无敌和巨型目标，坠击正常收势",()=>{
 const {g,p,m,mob,run}=arena();m.launch=.45;
 const boss=mob(3,760,620),blocked=mob(4,760,652),other=mob(0,729,674);
 blocked.coreShield=true;boss.stun=2;
 assert.ok(startFollow(g,m,false));
 p.energy=14;const down={x:0,y:1};
 assert.equal(g.command("skill",down),false);
 p.energy=40;
 assert.ok(g.command("skill",down));
 assert.equal(p.energy,25);assert.equal(p.followTarget,other);
 assert.equal(other.lift,32);assert.equal(p.airExtra,1);
 assert.equal(g.command("skill",down),false);
 run(126);assert.ok(other.hp<other.max);assert.ok(!p.follow);assert.ok(!p.vault221);
 m.launch=.4;startFollow(g,m,false);
 p.airDive=true;assert.equal(g.command("skill"),false);
 cancelFollow(p);assert.equal(p.vault221,false);
});
test("221 · 战斗幼崽延迟追击一次，青龙传雷、白虎减速、朱雀溅射、玄武护主",()=>{
 for(let id=0;id<4;id++){
  const {s,g,p,m,mob}=arena(),near=mob(0,870,581),far=mob(0,1061,629);
  s.nursery221=nurseryState({battle:0,pack:[{id,xp:142,talent:id,quality:2}]});
  s.hp=Math.round(stats(s).max/2);
  const hp=s.hp;
  g.damage(m,10,false,"sword");
  const afterFirst=m.hp;
  assert.equal(p.assist221.target,m);
  const st=stats(s);
  g.time+=.29;step221(g,st);assert.equal(m.hp,afterFirst);
  g.time+=.03;step221(g,st);assert.ok(m.hp<afterFirst);
  if(id===0||id===2)assert.ok(near.hp<near.max);else assert.equal(near.hp,near.max);
  if(id===1)assert.ok(m.slow>1);
  assert.equal(far.hp,far.max);
  assert.equal(s.hp>hp,id===3);
  const last=m.hp;
  g.time+=.13;step221(g,st);assert.equal(m.hp,last);
  g.time+=.6;step221(g,st);g.damage(m,14,false,"sword");
  assert.equal(p.assist221.target,null);
 }
});
test("221 · 年幼未出战、场景换人、守护状态不会被追击误伤",()=>{
 const {s,p,g,m}=arena();const st=stats(s);
 s.nursery221=nurseryState({battle:0,pack:[{id:1,xp:45}]});
 g.damage(m,10,false,"sword");assert.ok(!p.assist221);
 s.nursery221=nurseryState({battle:0,pack:[{id:1,xp:98}]});
 g.damage(m,5,false,"sword");assert.equal(p.assist221.target,m);
 m.coreShield=true;const hp=m.hp;g.time+=.34;step221(g,st);
 assert.equal(p.assist221.target,null);assert.equal(m.hp,hp);
 g.time+=8;m.coreShield=false;g.damage(m,5,false,"sword");g.mobs.length=0;
 g.time+=.34;step221(g,st);assert.equal(p.assist221.target,null);
});
test("221 · 侧后重击撕裂星龙翼，保留角甲原结构，处决获得额外倍率",()=>{
 const {g,p,m}=arena(3);
 m.face=1;p.y=m.y-116;p.x=m.x-12;
 for(let i=0;i<3;i++)crownHit(g,m,100,"charge",{});
 assert.equal(m.wing221,0);
 assert.equal(m.parts.mail,9);
 const d=starHit220(g,m,100,"execute",{},false,false);
 assert.ok(d>=112);
});
test("221 · 连击后格挡反扑与侧闪，休闲、低等级、剧情必杀不受干扰",()=>{
 for(const type of [0,4]){
  const {g,m}=arena(type);
  const train=()=>{
    m.repeat221=2;m.memory221=g.time+2;
    g.enemy(m,FIXED_DT);
  };
  g.difficulty="casual";train();assert.ok(!m.rest221);
  g.difficulty="hard";g.s.level=5;train();assert.ok(!m.rest221);
  g.s.level=24;train();assert.ok(m.rest221>g.time);
  if(type===0){
   g.damage(m,12,false,"sword");assert.equal(m.hitMeta.blocked,true);
   g.time+=.57;g.enemy(m,FIXED_DT);
   assert.equal(m.mode,"smash");assert.ok(m.wind>.5);
  }else{
   const y=m.y;g.enemy(m,FIXED_DT);assert.notEqual(y,m.y);
  }
 }
 const {g,m}=arena(3);m.memory221=g.time+2;m.repeat221=5;
 assert.equal(read221(g,m,"abyssFinisher",64),"abyssFinisher");
 assert.equal(read221(g,m,"rush",64),"tail");
 assert.equal(read221(g,m,"rush",64),"rush");
});
test("221 · 短时过载只软降装饰量，清空后恢复，不改变逻辑步长",()=>{
 const fx=new StageFX(),saved=fx.particleScale;
 for(let i=0;i<74;i++)fx.add("ring",0,0,1);
 for(let j=0;j<30;j++)fx.update(1/120);
 assert.equal(fx.adaptive221,true);
 assert.ok(fx.detail<saved);assert.equal(fx.particleScale,saved);
 fx.free.push(...fx.items.splice(0));
 for(let j=0;j<150;j++)fx.update(1/120);
 assert.equal(fx.adaptive221,false);
 assert.equal(fx.detail,saved);assert.equal(FIXED_DT,1/120);
});
test("221 · 夜晚等候时露弥会用手接星，起步即中断",()=>{
 const {p}=arena(),rig=new LumiRig(),weather={weather:"clear",night:true};
 p.drawn=0;p.peace=9;rig.nextIdleAt=.25;rig.acting.variant=0;
 for(let i=0;i<135;i++)rig.update(p,FIXED_DT,1,false,-1,false,weather);
 assert.equal(rig.idleAction,"chaseStar");
 assert.ok(rig.acting.right<-.2);
 p.vx=210;p.run=true;p.gait.speed=.96;
 for(let i=0;i<25;i++)rig.update(p,FIXED_DT,1,false,-1,false,weather);
 assert.notEqual(rig.idleAction,"chaseStar");
});
test("221 · 六次处决仅各结算一次飘字，原兵器沿用冻结后浮现",()=>{
 for(let form=0;form<6;form++){
  const fx=new StageFX();
  fx.event({freeze:0},"hit",{x:10,y:32,size:52,source:"execute",hitMeta:{form}},123,true);
  const popup=fx.items.filter(v=>v.kind==="iaido"||v.kind==="number");
  assert.equal(popup.length,1);assert.equal(popup[0].d,123);
  assert.equal(popup[0].kind,form?"number":"iaido");
 }
});
test("221 · 绕后与重击可以打破格挡，伙伴追击与灼烧不会替代主角破防",()=>{
 const {g,p,m}=arena();m.repeat221=2;m.memory221=1;
 g.enemy(m,FIXED_DT);
 assert.ok(m.brace221>g.time);
 p.x=m.x+37;
 g.damage(m,1,false,"burn");g.damage(m,1,false,"pet");
 assert.ok(m.brace221>g.time);
 g.damage(m,1,false,"sword");
 assert.equal(m.brace221,0);assert.ok(!m.hitMeta.blocked);assert.ok(m.stun>0);
 m.stun=0;m.brace221=1;p.x=m.x-32;
 g.damage(m,1,false,"charge");
 assert.equal(m.brace221,0);assert.ok(!m.retort221);assert.ok(!m.hitMeta.blocked);
});
test("221 · 悬空后发动踏空会平滑提身，不改变落地时刻以外的战斗时钟",()=>{
 const {g,p,m,run}=arena();
 m.launch=.5;startFollow(g,m,false);run(32);
 const old=p.airLift;p.energy=40;assert.ok(g.command("skill"));
 run(1);assert.ok(p.airLift>old&&p.airLift-old<1.5);
 run(15);assert.equal(p.airLift,77);run(66);assert.equal(p.airLift,0);
});
