import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh,parseSave } from "../js/story.js";
import { FIXED_DT as dt } from "../js/perf.js";
import { sampleSword } from "../js/swordMotion.js";
import { planCombatAudio } from "../js/audio.js";
import { battleState, WORLD21, startDuel, tickDuel, abandonDuel, drawLord, drawDuel,
         duelPanel, handleDuel, duelHit } from "../js/duel2.js";
import { encounterHit21 } from "../js/duel2Lords.js";

const ticks=(g,n)=>{for(let j=0;j<n;j++)g.tick(dt,{});};
function trial(w,range=124){
  const hits=[];
  const g=new Game(fresh(),(event,type,m,dmg)=>{
    if(event==="fx"&&type==="hit")hits.push({...m.hitMeta,dmg});
  });
  g.spar("dummy");
  const p=g.p,m=g.mobs[0];
  p.energy=p.inv=0;m.x=p.x+range;m.y=p.y;
  if(w)assert.ok(g.command("weapon"+w));
  return {g,p,m,hits};
}
function encounter(i,rank=0){
  const g=new Game(fresh());
  g.load(7);g.s.sky.battle.rank=rank;
  assert.ok(startDuel(g,"world",i));
  return {g,p:g.p,m:g.duel.lord,d:g.duel.lord.duel,b:g.s.sky.battle};
}
test("2.0 旧武器、流派与锻造不变，新武器和世界战绩严格限定范围",()=>{
  const s=fresh();
  s.sky.battle={bosses:143,forge:15,relic:3,patterns:[4,3,2,1],ranks:[2,3,0,1],path:[1,0,1,0]};
  s.arsenal={weapon:2};
  const copy=parseSave(JSON.stringify(s)),b=copy.sky.battle;
  assert.equal(copy.arsenal.weapon,2);
  assert.equal(b.bosses,143);assert.equal(b.relic,3);assert.equal(b.forge,15);
  assert.deepEqual(b.patterns,[4,3,2,1,0,0]);assert.deepEqual(b.path,[1,0,1,0,0,0]);
  assert.deepEqual(b.ranks,[2,3,0,1,0,0,0,0,0,0,0,0]);
  for(const k of ["worldWins","worldMarks","worldBest"])assert.deepEqual(b[k],[0,0,0,0]);
  assert.deepEqual(battleState({worldMarks:[16,-1,1.5,15,3]}).worldMarks,[0,0,0,15]);
  for(const w of [4,5]){
    const g=new Game(copy);
    assert.ok(g.command("weapon"+w));assert.equal(parseSave(JSON.stringify(g.s)).arsenal.weapon,w);
  }
});
test("太刀迎击仅在纳刀时成立，二段拔刀时点准确，侧向范围外不命中",()=>{
  const {g,p,m,hits}=trial(4,205);
  const flank=g.spawn(9,p.x+140,p.y+134,{mode:"dummy",noMutate:true});
  const before=g.s.hp;
  assert.ok(g.command("skill",{x:1,y:0}));
  ticks(g,15);g.hurt(8,m);
  assert.equal(g.s.hp,before);assert.equal(p.ars.skill.counter,1);
  const count=()=>hits.filter(hit=>hit.source==="pierce").length;
  ticks(g,9);assert.equal(count(),0);
  ticks(g,1);assert.equal(count(),1);
  ticks(g,16);assert.equal(count(),2);
  assert.ok(hits.some(hit=>hit.counter&&hit.form===4));
  assert.notEqual(flank.hitMeta?.source,"pierce");
  assert.ok(p.skill>0);assert.equal(g.command("skill"),false);
  const late=trial(4);
  late.g.command("skill");ticks(late.g,22);
  late.p.inv=0;late.g.hurt(8,late.m);
  assert.equal(late.p.ars.skill.counter,0);
});
test("巨剑踏进蓄势，内圈砸击与外圈震波分开结算，破甲可用",()=>{
  const {g,p,m,hits}=trial(5,180);
  const core=g.spawn(9,p.x+79,p.y,{mode:"dummy",noMutate:true});
  const far=g.spawn(9,p.x+354,p.y,{mode:"dummy",noMutate:true});
  assert.ok(g.command("skill"));
  ticks(g,50);assert.equal(hits.length,0);
  ticks(g,1);assert.equal(hits.length,2);
  assert.equal(m.sunderAmp,.22);assert.ok(core.sunder>0);
  ticks(g,22);assert.equal(hits.length,3);
  assert.ok(hits.every(hit=>hit.weight===4&&hit.form===5));
  assert.equal(far.hitMeta?.source,undefined);assert.ok(p.skill>0);
});
test("蓄力有取消、精准拔刀追击与巨剑防护，蓄力期间不可换武",()=>{
  for(const w of [4,5]){
    const {g,p,hits}=trial(w);
    assert.ok(g.command("chargeStart"));
    assert.equal(g.command("weapon1"),false);
    g.command("chargeCancel");assert.equal(p.charging,false);
    assert.ok(g.command("chargeStart"));ticks(g,149);
    assert.ok(g.command("chargeRelease",{x:1,y:0}));
    assert.ok(p.exactCharge);
    assert.ok(hits.some(h=>h.source==="charge"&&h.chargeTier===3&&h.form===w));
    ticks(g,45);assert.equal(hits.some(h=>h.source==="echo"),w===4);
  }
  const suffered=[4,5].map(w=>{
    const {g,m}=trial(w);const hp=g.s.hp;
    g.command("chargeStart");g.hurt(30,m);
    return hp-g.s.hp;
  });
  assert.ok(suffered[1]>0&&suffered[1]<suffered[0]);
});
test("六武切换、攻击和武技动作的腕点、剑尖及音色不越界",()=>{
  const tones=new Set();
  for(let w=0;w<6;w++){
    const {g,p,hits}=trial(w,94);
    const seen=new Set();
    g.command("attack");ticks(g,99);
    assert.ok(hits.length);
    p.energy=0;g.command("skill");
    for(let i=0;i<80&&p.cast>0;i++){
      const sp={};sampleSword(sp,p,"Cast");
      if(w){
        seen.add(sp.index);
        for(const key of ["lift","hx","hy","tx","ty","tilt","shift"])assert.ok(Number.isFinite(sp[key]),w+key);
      }
      ticks(g,1);
    }
    if(w){
      assert.ok(seen.size>=5);
      const layers=planCombatAudio("formBeat",p,w).layers;
      assert.ok(layers.length>=2);
      tones.add(layers.map(l=>l.cat).join("/"));
    }
  }
  assert.equal(tones.size,5);
  assert.ok(planCombatAudio("hit",{type:8,matter2:"ward"},24).layers.some(l=>l.cat==="fx_void"));
});
test("U 远程弹反认出弹道反向的施法者，近身反震不重复结算",()=>{
  for(const r of [80,360]){
    const {g,p,m,hits}=trial(0,r);
    p.energy=50;
    assert.ok(g.command("guard"));
    g.hurt(9,{vx:-210,vy:0});
    assert.equal(hits.filter(h=>h.source==="parry").length,1);
    assert.equal(m.hitMeta.source,"parry");
  }
});
test("四大世界首领经历三阶段，四个难度独立记录且不篡改主线八相",()=>{
  assert.equal(WORLD21.length,4);
  for(let i=0;i<4;i++)for(let rank=0;rank<4;rank++){
    const {g,m,d,b}=encounter(i,rank);
    assert.equal(d.id,i+8);
    assert.equal(m.displayName,WORLD21[i][0]);
    assert.equal(typeof planCombatAudio("lordGather",m).layers[0].cat,"string");
    for(let phase=1;phase<=3;phase++){
      assert.equal(m.phase,phase);
      m.phaseInv=0;d.timer=0;d.cast=0;d.step=phase-1;
      ticks(g,10);
      assert.ok(g.echo2.casts.some(q=>q.owner===m&&q.life>0));
      g.damage(m,1e8,true,"charge");
    }
    tickDuel(g,.6);
    assert.equal(b.worldWins[i],1);assert.ok(b.worldBest[i]>0);
    assert.equal(b.worldMarks[i],1<<rank);assert.equal(b.patterns[4+i%2],1);
    assert.equal(b.bosses,0);assert.equal(b.wins[i],0);
    const restore=parseSave(JSON.stringify(g.s));
    assert.deepEqual(restore.sky.battle.worldMarks,b.worldMarks);
  }
});
test("世界首领专属解法可中止预警，剑圣反制有明确反应时间",()=>{
  {
    const {g,m,d}=encounter(0);ticks(g,130);
    assert.ok(d.high>.35);
    assert.ok(encounterHit21(g,m,100,"sword",{form:0})<encounterHit21(g,m,100,"sword",{form:3}));
    for(let i=0;i<3;i++){g.swingSerial++;encounterHit21(g,m,100,"charge");}
    assert.equal(d.armour,0);assert.ok(d.expose>2);assert.equal(d.high,0);
  }
  {
    const {g,m,d}=encounter(1);ticks(g,95);
    assert.ok(d.echo>0&&d.clones.length>=2);
    d.charm=1;
    encounterHit21(g,m,100,"sword");
    assert.equal(d.echo,0);assert.equal(d.charm,0);assert.ok(d.expose>0);
  }
  {
    const {g,p,d}=encounter(2);ticks(g,95);
    assert.ok(d.dream>0);p.x=d.eyeX;p.y=d.eyeY;ticks(g,2);
    assert.equal(d.dream,0);assert.ok(d.expose>0);
    assert.ok(g.echo2.casts.every(q=>!q.life));
  }
  {
    const {g,m,p,d}=encounter(3);
    for(let i=0;i<3;i++){g.swingSerial++;encounterHit21(g,m,100,"sword");}
    assert.ok(d.read>0&&d.counter>0);
    assert.ok(g.echo2.casts.some(q=>q.life>=.55&&q.delay>0));
    p.y=m.y-50;assert.equal(encounterHit21(g,m,100,"sword"),100);
  }
});
test("撤退无奖励，武殿可开启新战与锻造两把传说武器",()=>{
  const {g,b}=encounter(1);
  ticks(g,110);abandonDuel(g);
  assert.ok(b.worldWins.every(x=>!x));assert.ok(b.patterns.every(x=>!x));
  assert.ok(!startDuel(g,"world",4));
  assert.match(duelPanel(g),/梦境蝶后/);
  for(const i of [4,5]){
    b.patterns[i]=1;g.s.ore=15;g.s.coins=300;
    handleDuel(g,"duel2:forge:"+i);
    assert.ok(b.forge&(1<<i));assert.equal(b.relic,i+1);
    const m=g.spawn(9,g.p.x+100,g.p.y,{mode:"dummy",noMutate:true});
    m.broken=1;
    const power=duelHit(g,m,100,"charge",{form:i});
    if(i===5)assert.ok(power>=160);
    else assert.ok(g.echo2.delayed.some(h=>h.life>0));
  }
});
test("世界首领的精简与高画质绘制可在无 Path2D 环境无损降级",()=>{
  let saved=0;
  const c=new Proxy({save(){saved++;},restore(){saved--;}},
    {get(a,k){return a[k]??((...args)=>{for(const v of args)if(typeof v==="number")assert.ok(Number.isFinite(v),String(k));});}});
  const v={c,vfx:{lite:false},preset:{id:"high"},sprite(){},text(){},circle(){},glow(){}};
  const assets={war21:{width:1254,height:1254}};
  for(let i=0;i<4;i++){
    const {g,m}=encounter(i);ticks(g,94);
    for(let f=0;f<16;f++){
      v.vfx.lite=f%2===1;
      assert.ok(drawLord(v,m,m.x,m.y,f*.12,assets));
      drawDuel(v,g,f*.12,assets);ticks(g,9);
      assert.equal(saved,0);
    }
  }
});

test("太刀与巨剑前摇可闪避取消，未落地的蓄势不产生空中伤害",()=>{
  for(const w of [4,5]){
    const {g,p,hits}=trial(w);
    g.command("skill");ticks(g,12);
    g.command("dash",{x:0,y:-1});ticks(g,2);
    assert.equal(p.cast,0);assert.equal(p.ars.skill.life,0);assert.ok(p.dash>0);
    ticks(g,96);
    assert.ok(!hits.some(h=>h.source==="spell"||h.source==="pierce"));
  }
});
test("关闭伤害数字不生成敌人飘字，保留自身受伤和回复，重新开启即时生效", async()=>{
  const {StageFX}=await import("../js/vfx.js");
  const fx=new StageFX();
  fx.showHits=false;
  fx.addNumber(10,10,44,{crit:true});assert.equal(fx.items.length,0);
  fx.addNumber(10,10,8,{hurt:true});fx.addNumber(10,10,8,{heal:true});
  assert.equal(fx.items.length,2);
  fx.showHits=true;fx.addNumber(10,10,18);
  assert.equal(fx.items.length,3);
});
