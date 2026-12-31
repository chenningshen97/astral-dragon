import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh, parseSave } from "../js/story.js";
import { FIXED_DT as dt } from "../js/perf.js";
import { finishNian } from "../js/nian.js";
import { WEAPONS, arsenalState, ringGapHalf } from "../js/arsenal.js";
import { sampleSword } from "../js/swordMotion.js";
import { planCombatAudio } from "../js/audio.js";
import { disciplineHit } from "../js/forms.js";

function tick(g,n){
  for(let j=0;j<n;j++)g.tick(dt,{});
}
function training(w,distance=89){
  const hits=[];
  const g=new Game(fresh(),(event,type,m,dmg)=>{
    if(event==="fx"&&type==="hit")hits.push({m,dmg,source:m.hitMeta.source,passive:m.hitMeta.passive242});
  });
  g.spar("dummy");
  const p=g.p,m=g.mobs[0];
  p.energy=0;
  m.x=p.x+distance;m.y=p.y;
  if(w)assert.ok(g.command("weapon"+w));
  return {g,p,m,hits};
}

test("旧档回填星剑，换武选择进入存档而试剑、技能和飞弹不落盘",()=>{
  const s=fresh();
  delete s.arsenal;
  const g=new Game(parseSave(JSON.stringify(s)));
  assert.equal(g.p.ars.weapon,0);
  assert.ok(g.command("weapon3"));
  g.p.ars.evolve=10;
  g.p.ars.bolts[0].life=1;
  const copy=parseSave(JSON.stringify(g.s));
  assert.deepEqual(copy.arsenal,{weapon:3});
  g.spar("dummy");
  assert.ok(g.command("weapon2"));
  assert.equal(g.p.ars.weapon,2);
  assert.equal(g.s.arsenal.weapon,3);
  const restored=new Game(copy);
  assert.equal(restored.p.ars.weapon,3);
  assert.ok(restored.p.ars.bolts.every(b=>b.life===0));
  assert.equal(restored.p.ars.evolve,0);
  for(const weapon of [null,-1,1.2,"2",6,Infinity]){
    assert.deepEqual(arsenalState({weapon}),{weapon:0});
  }
  assert.equal(WEAPONS.length,6);
});

test("绯蝶双刀两次命中只蓄一次龙息，短刃不命中远方木桩",()=>{
  const {g,p,hits}=training(1);
  g.command("attack");
  tick(g,41);
  assert.deepEqual(hits.map(h=>h.source),["sword","echo"]);
  assert.ok(hits[0].dmg>hits[1].dmg);
  assert.equal(p.energy,12);
  const far=training(1,280);
  far.g.command("attack");
  tick(far.g,41);
  assert.equal(far.hits.length,0);
});

test("苍龙枪贯穿直线目标，枪尖附伤，侧方不误判",()=>{
  const {g,p,m,hits}=training(2,110);
  const rear=g.spawn(9,p.x+219,p.y,{mode:"dummy",noMutate:true});
  const side=g.spawn(9,p.x+168,p.y+127,{mode:"dummy",noMutate:true});
  g.command("attack",{x:1,y:0});
  tick(g,46);
  assert.equal(hits.length,2);
  assert.ok(hits.find(h=>h.m===m).dmg<hits.find(h=>h.m===rear).dmg);
  assert.equal(hits.some(h=>h.m===side),false);
});

test("织星杖远程追击存在飞行时间，转场清空发射中和待发的弹体",()=>{
  const {g,p,hits}=training(3,348);
  g.command("attack");
  tick(g,20);
  assert.equal(hits.length,0);
  assert.ok(p.ars.bolts.some(b=>b.life>0));
  tick(g,48);
  assert.equal(hits.length,1);
  g.command("attack");tick(g,20);
  assert.ok(p.ars.bolts.some(b=>b.life>0));
  g.setArenaMode("normal");
  assert.ok(p.ars.bolts.every(b=>!b.life));
  assert.equal(p.ars.skill.life,0);
});

test("三武技各有独立打点、范围和命中属性，换武不能绕过冷却",()=>{
  for(const [w,n,src] of [[1,3,"spell"],[2,1,"pierce"],[3,4,"spell"]]){
    const {g,p,m,hits}=training(w,w===3?310:126);
    assert.equal(g.command("skill"),true);
    assert.equal(g.command("skill"),false);
    tick(g,5);
    assert.equal(hits.length,0);
    tick(g,202);
    // A spear charge still crosses the target exactly once. Its separate
    // lightning contact must not cause another primary strike or reset K.
    const main=hits.filter(h=>!h.passive);
    assert.equal(main.length,n);
    assert.ok(main.every(h=>h.source===src));
    assert.deepEqual(hits.map(h=>h.source),w===2?["pierce","spell"]:Array(n).fill(src));
    if(w===2)assert.ok(hits[1].passive&&hits[1].dmg>0);
    if(w===3)assert.ok(m.slow>0);
    assert.ok(p.skill>0);
    assert.ok(g.command("weapon"+(w%3+1)));
    assert.equal(g.command("skill"),false);
  }
});

test("切武缓存等待命中并保留衔接，星反与连携仅同一击叠加一次",()=>{
  const {g,p,m}=training(1);
  g.swing();
  assert.equal(g.command("weapon2"),true);
  assert.equal(p.ars.weapon,1);
  tick(g,40);
  assert.equal(p.ars.weapon,2);
  assert.ok(p.ars.link>0);
  p.inv=0;p.energy=50;
  assert.ok(g.command("guard"));
  g.hurt(1,m);
  assert.ok(p.ars.guard>0);
  const beat={swingSerial:42};
  assert.equal(disciplineHit(g,m,"sword",100,beat),170);
  assert.equal(p.ars.link+p.ars.guard,0);
  assert.equal(disciplineHit(g,m,"sword",100,beat),170);
  assert.equal(disciplineHit(g,m,"sword",100,{swingSerial:43}),100);
});

test("空中换武保留追击窗口，双刀连斩、长枪下坠和法杖减速各有分工",()=>{
  const {g,p,m}=training(0);
  p.follow="air";p.attack=.3;p.airLift=50;
  assert.ok(g.command("weapon1"));
  assert.equal(p.follow,"air");
  assert.equal(p.airLift,50);
  assert.ok(p.ars.link>0);
  const dmg=(src,k)=>disciplineHit(g,m,src,100,{swingSerial:k});
  assert.ok(dmg("aircut",1)>135);
  assert.equal(dmg("aircut",2),135);
  p.ars.switchCd=0;
  assert.ok(g.command("weapon2"));
  assert.ok(dmg("plunge",3)>143);
  p.ars.switchCd=0;
  assert.ok(g.command("weapon3"));
  dmg("aircut",4);
  assert.ok(m.slow>=2);
});

test("星龙与镜渊首领部位独立，断角改变预警和弹道，碎甲增加伤害",()=>{
  for(const type of [3,8]){
    const {g,p}=training(0);
    const boss=g.spawn(type,p.x+116,p.y,{noMutate:true});
    boss.hp=boss.max=100000;
    const emit=()=>{
      g.shots=[];
      g.fireGappedRing(boss,200);
      return {count:g.shots.length,angle:ringGapHalf(boss),speed:Math.hypot(g.shots[0].vx,g.shots[0].vy)};
    };
    const before=emit();
    boss.phaseInv=1;g.damage(boss,4,false,"parry");
    assert.equal(boss.parts.horn,6);
    boss.phaseInv=0;
    for(let i=0;i<9;i++)g.damage(boss,1,false,"sword");
    assert.deepEqual(boss.parts,{mail:0,horn:6});
    for(let i=0;i<2;i++)g.damage(boss,2,true,"parry");
    assert.equal(boss.parts.horn,0);
    const after=emit();
    assert.ok(after.angle>before.angle&&after.count<before.count&&after.speed<before.speed);
    const hp=boss.hp;
    boss.stun=0;
    g.damage(boss,100,false,"sword");
    assert.equal(hp-boss.hp,118);
  }
});

test("小年兽亲密 90 合击后追焰十秒，骑乘 K 自动落地冲刺并维持骑乘",()=>{
  function together(bond){
    const s=fresh();
    finishNian(s,{won:true,elapsed:33});s.nian.bond=bond;
    const hits=[];
    const g=new Game(s,(event,type,m)=>{if(event==="fx"&&type==="hit"&&m.hitMeta.source==="pet")hits.push(m);});
    g.spawn(9,g.p.x+109,g.p.y,{mode:"dummy",noMutate:true});
    return {g,p:g.p,hits};
  }
  const young=together(44);
  assert.ok(young.g.command("pair"));
  assert.equal(young.p.ars.evolve,0);
  const pair=together(90);
  assert.ok(pair.g.command("pair"));
  assert.equal(pair.p.ars.evolve,10);
  tick(pair.g,235);
  assert.equal(pair.hits.length,3);
  tick(pair.g,970);
  assert.equal(pair.p.ars.evolve,0);
  const {g,p,hits}=together(90),x=p.x;
  assert.ok(g.command("ride"));
  p.buddy.air=1;
  assert.ok(g.command("skill",{x:1,y:0}));
  assert.equal(p.buddy.air,0);
  tick(g,51);
  assert.equal(p.mounted,true);
  assert.ok(p.x>x+130);
  assert.equal(hits.length,1);
  g.command("attack");assert.equal(p.mounted,false);
});

test("四套终结纹样在爆发帧生成，武器动作和音效依照手持武器分派",()=>{
  const peaks=new Set(),layers=new Set();
  for(let w=0;w<=3;w++){
    const {g,p}=training(w);
    p.energy=100;g.command("ultimate");
    tick(g,47);
    assert.equal(p.ars.blooms.some(b=>b.kind===9),false);
    tick(g,35);
    assert.ok(p.ars.blooms.some(b=>b.kind===9&&b.weapon===w&&b.life>0));
    if(!w)continue;
    const sp={};
    p.attack=.71;p.total=1;p.hit=false;p.combo=0;
    sampleSword(sp,p,"Attack1");
    peaks.add(sp.index+","+sp.shift);
    const plan=planCombatAudio("formCut",p);
    assert.ok(plan.layers.every(l=>l.gain>0&&l.gain<=1));
    layers.add(plan.layers[0].cat);
  }
  assert.equal(peaks.size,3);
  assert.equal(layers.size,3);
});

test("三种武技与断夜逐拍驱动角色动作，所有手腕与刀尖采样有效",()=>{
  for(const w of [0,1,2,3]){
    const {g,p}=training(w);
    if(!w)p.energy=100;
    g.command("skill");
    const frames=new Set();
    const pose={};
    while(p.cast>0){
      sampleSword(pose,p,"Cast");
      assert.ok(Number.isFinite(pose.hx+pose.hy+pose.tx+pose.ty+pose.lift+pose.tilt));
      frames.add(pose.sheet+pose.index);
      tick(g,1);
    }
    assert.ok(frames.size>=5);
  }
});
