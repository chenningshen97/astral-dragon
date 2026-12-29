import test from "node:test";
import assert from "node:assert/strict";
import {fresh,stats} from "../js/story.js";
import {Game} from "../js/engine.js";
import {FIXED_DT as dt} from "../js/perf.js";
import {mount219,rideAction220,bondRide221,stepRide219} from "../js/ride219.js";
import {behind222,edge222,contact222,COUNTER222} from "../js/melee222.js";
import {stance222,grip222,impactPose222} from "../js/meleeArt222.js";
import {sampleSword} from "../js/swordMotion.js";
import {planCombatAudio} from "../js/audio.js";
import {StageFX} from "../js/vfx.js";
function room(type=4,extra={noMutate:true}){
 const s=fresh();s.level=24;s.stage=9;s.zone=1;s.hp=stats(s).max;
 const g=new Game(s),p=g.p;
 p.x=760;p.y=520;p.dir={x:1,y:0};p.face=1;g.mobs.length=0;
 const m=g.spawn(type,835,520,extra);m.hp=m.max=999999;m.cool=m.stun=3;
 return {g,p,m,run(n){for(let i=0;i<n;i++)g.tick(dt,{});},
  events:k=>g.depth219.events.filter(e=>e.kind===k)};
}
test("222 · 四灵在原地登鞍、急转、刹停、回望、下鞍，重置时不会越过场景保留动作",()=>{
 for(let i=0;i<4;i++){
  const m=mount219(),p={x:20,y:20,face:1};
  const run=(n,id=i)=>{for(let f=0;f<n;f++)stepRide219(m,p,dt,id);};
  stepRide219(m,p,0,-1);stepRide219(m,p,0,i);assert.equal(m.dawn.swap,1);
  run(28);assert.ok(m.dawn.step>.45&&m.dawn.step<.51);
  run(30);assert.equal(m.dawn.swap,0);
  for(let f=0;f<40;f++){p.x+=4;run(1);}
  p.x-=4;run(1);assert.ok(m.turn>0&&Math.abs(m.saddle.turnKick)>1);
  run(2);assert.ok(m.dawn.settle>.5);
  run(245);assert.ok(m.dawn.gaze>.95);
  const x=p.x;p.x-=6;run(1);run(32);assert.ok(m.dawn.gaze<.02);assert.equal(p.x,x-6);
  stepRide219(m,p,0,-1);assert.equal(m.dawn.swap,-1);
  assert.equal(m.dawn.previous,i);run(59,-1);assert.equal(m.dawn.swap,0);
  p.y+=290;run(1);assert.equal(m.dawn.swap,0);
  assert.equal(m.dawn.gaze,0);assert.equal(m.saddle.kind,"");
  run(1,(i+1)%4);assert.equal(m.dawn.swap,2);
  run(46,(i+1)%4);assert.equal(m.dawn.swap,0);
  assert.ok(m.dawn.flakePhase>=0&&m.dawn.flakePhase<1);
 }
});
test("222 · 飞跃命中时间不受登鞍影响，旧档无霜鞍，获胜且装备后出现",()=>{
 const m=mount219(),p={x:120,y:100,face:1};
 const s=fresh();delete s.frost222;
 stepRide219(m,p,dt,-1);stepRide219(m,p,dt,0);bondRide221(m,s);assert.equal(m.frost,false);
 s.frost222={wins:0,saddle:true};bondRide221(m,s);assert.equal(m.frost,false);
 s.frost222.wins=2;bondRide221(m,s);assert.equal(m.frost,true);
 s.frost222.saddle=false;bondRide221(m,s);assert.equal(m.frost,false);
 assert.ok(rideAction220(m,"dive",0,-1));
 for(let f=0;f<38;f++)stepRide219(m,p,dt,0);
 assert.equal(m.dawn.swap,0);assert.equal(m.saddle.impact,0);
 stepRide219(m,p,dt,0);assert.equal(m.saddle.impact,1);
 for(let f=0;f<41;f++)stepRide219(m,p,dt,0);
 assert.equal(m.saddle.kind,"");assert.equal(m.saddle.dive,0);
});
test("222 · 六类武器走完整冲刺输入，各触发一次背袭，双刀回刀不重算",()=>{
 for(let w=0;w<6;w++){
  const {g,p,m,run,events}=room();
  p.ars.weapon=w;
  g.command("dash",{x:1,y:0});run(22);
  assert.equal(behind222(g),true);
  m.face=-1; // Turning while the dodge finishes does not undo the cross.
  g.command("attack");run(52);
  const cuts=events("edge222");assert.equal(cuts.length,1);
  assert.equal(cuts[0].id,w);assert.equal(cuts[0].label,"穿身 · 背袭");
  assert.equal(p.rear222,null);assert.equal(p.face,-1);
  assert.equal(edge222(g,m,100,"sword",{swingSerial:g.swingSerial}),100);
 }
 const {g,p,m,run,events}=room();
 g.command("dash",{x:1,y:0});run(46);
 assert.equal(p.dashSlashTimer,0);g.command("attack");run(50);
 assert.ok(!events("edge222").some(e=>e.label==="穿身 · 背袭"));
 p.rushSerial222=g.swingSerial;p.rear222=m;
 m.coreShield=true;
 assert.equal(edge222(g,m,100,"sword",{swingSerial:g.swingSerial}),100);
 m.coreShield=false;
 assert.equal(edge222(g,m,100,"pet",{swingSerial:g.swingSerial}),100);
 assert.equal(edge222(g,m,100,"sword",{swingSerial:g.swingSerial}),128);
});
test("222 · 精英晶徽只响应真实接触，破碎后 3.6 秒增伤，星龙断角会额外失衡",()=>{
 const {g,p,m,events}=room(2,{affixes:["thunder"]});
 assert.equal(m.crest222,3);
 g.damage(m,30,false,"pet");assert.equal(m.crest222,3);
 const meta={weight:2,precise:true,swingSerial:++g.swingSerial};
 g.damage(m,30,false,"sword",0,meta);assert.equal(m.crest222,2);
 contact222(g,m,"sword",meta);assert.equal(m.crest222,2);
 g.damage(m,30,true,"sword",0,{counter:true,swingSerial:++g.swingSerial});
 assert.equal(m.crest222,0);assert.equal(events("prism222").length,1);
 assert.equal(edge222(g,m,100,"charge",{}),115);assert.equal(edge222(g,m,100,"pet",{}),100);
 g.time+=3.601;assert.equal(edge222(g,m,100,"charge",{}),100);
 const art=room(2,{affixes:["thunder"]});
 art.g.damage(art.m,12,true,"parry");assert.equal(art.m.crest222,1);
 art.g.artSerial++;art.g.damage(art.m,12,true,"pierce");
 assert.equal(art.m.crest222,0);assert.equal(art.m.hitMeta.crestBreak,true);
 const boss=room(3);boss.m.poise=50;
 for(let i=0;i<3;i++){
  boss.m.poise=50;
  boss.g.damage(boss.m,10,true,"charge",0,{chargeTier:2,swingSerial:++boss.g.swingSerial});
 }
 assert.equal(boss.m.parts.horn,0);assert.equal(boss.m.shedHorn222,boss.g.time);
 assert.ok(boss.m.broken>0);
});
test("222 · 六套独立待机与收招挂点，空手、跑动不留剑，受击方向反向",()=>{
 const rests=new Set(),returns=new Set();
 for(let weapon=0;weapon<6;weapon++){
  const p={ars:{weapon},drawn:1,starAngle:2.8,peace:0,face:1};
  const sp={sheet:"lumi",row:"front",face:1,tilt:0,squashY:1,lift:0};
  stance222(p,sp,1,true,false);rests.add(sp.tilt);
  assert.ok(Number.isFinite(grip222(p,weapon,"lumi",7)));
  p.starAngle=Math.PI*2-1e-6;
  const wrapped=grip222(p,weapon,"lumi",7);
  p.starAngle=0;assert.ok(Math.abs(wrapped-grip222(p,weapon,"lumi",7))<1e-5);
  p.drawn=0;assert.equal(grip222(p,weapon,"lumi",7),0);
  p.drawn=1;p.run=true;assert.equal(grip222(p,weapon,"lumi",7),0);
  p.run=false;p.salute=.18;sampleSword(sp,p,"Idle");
  returns.add([sp.index,sp.shift,sp.lift,sp.tilt].join(","));
 }
 assert.equal(rests.size,6);assert.equal(returns.size,6);assert.equal(new Set(COUNTER222).size,6);
 const shear=[],c={transform(a,b,x){shear.push(x);}};
 for(const dir of [1,-1])impactPose222(c,{contact222:0,pushX:dir},.05,false,false);
 assert.ok(shear[0]!==0&&shear[0]===-shear[1]);
});
test("222 · 六类武器完美闪避后首击各有独立返刃，穿身时不叠加背袭",()=>{
 for(let w=0;w<6;w++){
  const {g,p,m,run,events}=room();p.ars.weapon=w;
  g.command("dash",{x:1,y:0});run(6);g.hurt(10,m);run(16);
  assert.ok(p.perfect>0);
  g.command("attack");run(50);
  assert.equal(events("edge222").length,1);
  assert.equal(events("edge222")[0].label,COUNTER222[w]);
  assert.equal(events("flash221").length,1);
 }
});
test("222 · 完美闪避平滑退出慢时，晶、金属、鳞甲的余响走战斗混音",()=>{
 const fx=new StageFX();
 fx.event({freeze:0},"perfect",{x:4,y:1,face:1,leap:{x:1,y:0}});
 assert.equal(fx.timeScale,.36);fx.update(.26);assert.ok(fx.timeScale>.36&&fx.timeScale<1);
 fx.update(.08);assert.equal(fx.timeScale,1);
 for(const [matter2,tail] of [["ice","fx_ice"],["iron","fx_sheathe"],["scale","hit_scale"]]){
  const o={x:0,type:2,matter2,source:"sword",hitMeta:{edgeCue:3,weight:3}};
  const plan=planCombatAudio("hit",o,100,false);
  assert.ok(plan.layers.some(l=>l.delay>.03&&l.cat===tail));
 }
});
