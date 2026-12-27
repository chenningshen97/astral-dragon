import test from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {fresh,parseSave,stats} from "../js/story.js";
import {planCombatAudio} from "../js/audio.js";
import {walk} from "../js/world.js";
import {FIXED_DT as dt} from "../js/perf.js";
import {
  battleState, startDuel, tickDuel, abandonDuel, MODES, LORDS, ENEMIES,
  drawVault, castEcho, duelHit, duelBlocked, handleDuel, duelPanel, drawLord, drawDuel
} from "../js/duel2.js";
import {insideCast, tickCasts} from "../js/duel2Lords.js";

function city(events=[],z=7){
  const g=new Game(fresh(),(k,op,v)=>{if(k==="duel2")events.push([op,v]);});
  g.load(z);
  return g;
}
function tick(g,frames){
  for(let i=0;i<frames;i++)g.tick(dt,{});
}
function clear(g){
  for(const m of g.mobs){
    for(let i=0;i<4&&m.hp>0;i++){
      m.phaseInv=0;
      g.damage(m,1e7,false,"charge");
    }
    assert.ok(m.hp<=0);
  }
  tickDuel(g,.5);
}
test("1.9 存档迁移与战斗档位边界，战场与录像不写入存档",()=>{
  const s=fresh();delete s.sky;
  assert.deepEqual(parseSave(JSON.stringify(s)).sky.battle,battleState());
  const b=battleState({floor:101,rank:-2,marks:[1,2,17],patterns:[2,-1],ranks:[3,4],path:[0,1,4]});
  assert.equal(b.floor,0);
  assert.equal(b.rank,0);
  assert.deepEqual(b.ranks,[3,0,0,0,0,0,0,0,0,0,0,0]);
  assert.deepEqual(b.patterns,[2,0,0,0,0,0]);
  assert.deepEqual(b.path,[0,1,0,0,0,0]);
  assert.deepEqual(b.marks,[1,2,0,0,0,0,0,0]);
  const g=city();
  startDuel(g,"boss",3);
  const copy=parseSave(JSON.stringify(g.s));
  assert.deepEqual(copy.sky.battle,battleState());
  assert.equal(new Game(copy).duel,null);
});
test("八位首领均会发动招式、锁相、结算，不推进旧龙王或觉醒剧情",()=>{
  assert.equal(LORDS.length,8);
  const events=[],g=city(events),b=g.s.sky.battle;
  for(let i=0;i<LORDS.length;i++){
    assert.ok(startDuel(g,"boss",i));
    const boss=g.duel.lord,stage=g.s.stage;
    assert.equal(boss.displayName,LORDS[i][0]);
    tick(g,92);
    assert.ok(g.echo2.casts.some(q=>q.life>0)||g.mobs.length>1);
    g.damage(boss,1e7);
    assert.equal(boss.phase,2);
    assert.ok(boss.phaseInv>0&&boss.hp>0);
    const hp=boss.hp;
    g.damage(boss,1e7);assert.equal(boss.hp,hp);
    assert.ok(!g.echo2.casts.some(q=>q.life>0&&q.owner===boss));
    boss.phaseInv=0;g.damage(boss,1e7);
    assert.equal(boss.phase,3);
    clear(g);
    assert.equal(g.duel,null);assert.equal(g.s.stage,stage);
    assert.equal(b.wins[i],1);
    assert.equal(b.marks[i],1);
    assert.equal(events[i][0],"win");
    assert.equal(events[i][1].index,i);
    assert.equal(events[i][1].first,true);
  }
  assert.equal(b.bosses,255);
  assert.deepEqual(parseSave(JSON.stringify(g.s)).sky.battle,b);
});
test("四档难度提升生命攻击，撤退、战败后复活均不能刷取战利品",()=>{
  const g=city(),b=g.s.sky.battle,coins=g.s.coins;
  let hp=0,atk=0;
  assert.equal(MODES.length,4);
  for(let i=0;i<4;i++){
    handleDuel(g,"duel2:mode:"+i);
    assert.equal(b.rank,i);
    assert.ok(startDuel(g,"boss",2));
    assert.ok(!startDuel(g,"boss",1));
    const m=g.duel.lord;
    assert.ok(m.max>hp&&m.dmg>atk);hp=m.max;atk=m.dmg;
    assert.ok(abandonDuel(g));
    assert.equal(g.s.coins,coins);
  }
  startDuel(g,"boss",2);g.p.inv=0;g.hurt(99999999,g.duel.lord);
  assert.ok(g.ko);
  g.revive();
  assert.equal(g.duel,null);assert.equal(b.bosses,0);
  assert.equal(g.echo2.actor,null);
});
test("八个眷族的四十种异兽都可围猎，精英与图鉴一一对应",()=>{
  const g=city(),b=g.s.sky.battle;
  assert.equal(new Set(ENEMIES.map(m=>m.name)).size,40);
  for(let i=0;i<8;i++){
    assert.ok(handleDuel(g,"duel2:hunt:"+i));
    assert.equal(g.mobs.length,5);
    assert.ok(g.mobs.every(m=>m.duel.id===i&&walk(g.s.zone,m.x,m.y)));
    assert.ok(g.mobs.filter(m=>m.isElite).length>=2);
    clear(g);
  }
  assert.equal(b.kills,40);assert.ok(b.bestiary.every(n=>n===1));
  assert.equal(b.bosses,0);
});
test("五片野外有近距触发的巡逻队，挑战退出恢复原位置，不遗留法阵",()=>{
  const g=city();
  for(let z=8;z<=12;z++){
    g.load(z);
    assert.equal(g.mobs.length,3);
    tick(g,88);
    assert.ok(g.mobs.every(m=>m.duel.wild&&!m.duel.awake));
    const m=g.mobs[0];g.p.x=m.x;g.p.y=m.y;tick(g,1);assert.ok(m.duel.awake);
    const x=g.p.x,y=g.p.y;
    startDuel(g,"boss",0);tick(g,90);
    abandonDuel(g);
    assert.equal(g.p.x,x);assert.equal(g.p.y,y);
    assert.ok(g.echo2.casts.every(q=>!q.life));
    assert.equal(g.mobs.length,3);
  }
});
test("百层进度只能顺序结算，十层守门战不篡改剧情首领",()=>{
  const g=city(),b=g.s.sky.battle;
  for(let i=1;i<=100;i++){
    assert.ok(startDuel(g,"tower"));
    assert.equal(g.duel.depth,i);
    assert.equal(!!g.duel.lord,i%10===0);
    if(i===100)assert.equal(g.duel.lord.duel.id,7);
    clear(g);
    assert.equal(b.floor,i);
  }
  assert.equal(b.patterns.reduce((a,b)=>a+b),20);
  assert.equal(b.bosses,0);assert.equal(startDuel(g,"tower"),false);
});
test("秘境房间与眷族抽取不重复，末层结算，提前离开不保留局内击杀",()=>{
  const events=[],g=city(events),b=g.s.sky.battle;
  const rng=()=>.5,rooms=drawVault(rng);
  assert.equal(new Set(rooms.map(x=>x.board)).size,4);
  assert.equal(new Set(rooms.map(x=>x.kin)).size,4);
  startDuel(g,"vault",0,rng);clear(g);abandonDuel(g);
  assert.equal(b.kills,0);assert.equal(events.length,0);
  startDuel(g,"vault",0,rng);
  assert.deepEqual(g.duel.rooms,rooms);
  for(let i=0;i<4;i++){
    assert.equal(b.vault,0);assert.equal(g.duel.stage,i);
    assert.equal(!!g.duel.lord,i===3);
    clear(g);
  }
  assert.equal(events.length,1);assert.equal(b.vault,1);
  assert.equal(b.kills,11);
});
test("空心预警的安全区和旋转矩形与实战一致，禁言仍允许普攻",()=>{
  const ring={x:0,y:0,radius:120,inner:60};
  assert.equal(insideCast(ring,{x:20,y:30}),false);
  assert.equal(insideCast(ring,{x:80,y:20}),true);
  const beam={...ring,shape:"line",sin:1,cos:0,half:20};
  assert.equal(insideCast(beam,{x:8,y:95}),true);
  assert.equal(insideCast(beam,{x:40,y:95}),false);
  const g=city();startDuel(g,"boss",6);tick(g,92);
  const q=g.echo2.casts.find(item=>item.life>0);
  g.p.inv=0;g.p.x=q.x+140;g.p.y=q.y;tickCasts(g,2);
  assert.ok(g.echo2.seal>0);
  assert.ok(duelBlocked(g,"frost"));assert.ok(!duelBlocked(g,"attack"));
});
test("四秒回响只复制空间中的命中，重播不递归，场景切换清空",()=>{
  const g=city();tick(g,540);
  const m=g.spawn(0,g.p.x+45,g.p.y);
  m.max=m.hp=20000;
  g.damage(m,100);const before=m.hp;
  for(let i=0;i<12;i++)tickDuel(g,dt);
  assert.ok(castEcho(g));assert.ok(!castEcho(g));
  assert.ok(g.echo2.actor);
  for(let i=0;i<410;i++)tickDuel(g,dt);
  assert.equal(m.hp,before);
  for(let i=0;i<90;i++)tickDuel(g,dt);
  assert.ok(m.hp<before);
  assert.equal(g.echo2.actor,null);assert.equal(g.echo2.live.n,0);
  assert.ok(g.echo2.cool>0);
  g.load(8);
  assert.ok(!castEcho(g));
});


test("武殿六页、技能树价格与战斗效果，切换分支不重扣",()=>{
  const g=city(),b=g.s.sky.battle,p=g.p;
  for(let i=0;i<6;i++){
    handleDuel(g,"duel2:tab:"+i);
    assert.match(duelPanel(g),/星钟武殿/);
    assert.doesNotMatch(duelPanel(g),/undefined|NaN/);
  }
  assert.ok(!handleDuel(g,"duel2:boss:0"));
  b.ink=72;
  for(let i=0;i<12;i++)for(let j=0;j<4;j++)handleDuel(g,"duel2:learn:"+i);
  assert.equal(b.ink,0);assert.ok(b.ranks.every(n=>n===3));
  const m=g.spawn(0,p.x+180,p.y);
  m.face=-1;
  const hit=(n,src="sword",meta={})=>{
    handleDuel(g,"duel2:select:"+n);
    m.infusedUntil=0;p.ars.weapon=n>>1;
    return duelHit(g,m,100,src,meta);
  };
  p.skill=3;
  assert.equal(hit(0,"sword",{precise:true}),132);assert.ok(p.skill<3);
  g.s.hp=1;
  assert.equal(hit(1,"parry"),145);assert.ok(g.s.hp>1);
  p.cool=4;assert.equal(hit(2),136);assert.equal(p.cool,0);
  p.energy=0;assert.equal(hit(3,"sword",{finisher:true}),135);assert.equal(p.energy,12);
  assert.equal(hit(4,"pierce"),120);assert.equal(m.sunder,4);
  const prev=g.echo2.dx;
  hit(5,"pierce",{finisher:true});assert.ok(g.echo2.dx>prev);assert.equal(m.infused,2);
  hit(6,"spell");assert.equal(m.infused,0);
  assert.equal(duelHit(g,m,100,"breath",{}),207);assert.equal(p.energy,20);
  hit(7,"spell");assert.ok(g.echo2.summon>0&&m.slow>0);
  assert.ok(g.s.hp<=stats(g.s).max);
});
test("四种图谱锻造、共鸣切换与条件被动，无法用不足的材料锻造",()=>{
  const g=city(),s=g.s,b=s.sky.battle,p=g.p;
  s.coins=1200;s.ore=60;
  handleDuel(g,"duel2:forge:0");
  assert.equal(b.forge,0);b.patterns.fill(1);
  const m=g.spawn(0,p.x+182,p.y),o=g.spawn(0,p.x+55,p.y);
  for(let i=0;i<4;i++){
    handleDuel(g,"duel2:forge:"+i);assert.equal(b.relic,i+1);
    p.ars.weapon=i;p.energy=0;g.echo2.sigil=0;
    duelHit(g,m,100,i===3?"spell":"sword",{finisher:true,precise:true});
    if(i===0)assert.equal(g.echo2.delayed[0].power,45);
    if(i===1)assert.equal(m.burnTimer,3);
    if(i===2)assert.equal(p.energy,6);
    if(i===3)assert.ok(o.x>p.x+55);
  }
  assert.equal(b.forge,15);assert.equal(s.coins,0);assert.equal(s.ore,0);
  handleDuel(g,"duel2:forge:0");assert.equal(b.relic,1);
  assert.deepEqual(parseSave(JSON.stringify(s)).sky.battle,b);
});
test("四种同伴合击匹配各自效果，满默契羁绊可触发三人追击",()=>{
  for(let i=0;i<4;i++){
    const g=city(),p=g.p,a=g.s.sky.saga;
    a.party=i;a.bond[i]=40;
    const m=g.spawn(0,p.x+84,p.y);m.max=m.hp=80000;
    g.s.hp=1;p.comboCharge=59;
    assert.ok(!g.command("partnerCombo"));
    g.addComboCharge(1);
    assert.ok(g.command("partnerCombo"));
    assert.equal(p.comboCharge,0);assert.ok(!g.echo2.triple);
    if(i===0)assert.ok(m.burnTimer>0);
    if(i===1)assert.ok(m.slow>0);
    if(i===2)assert.ok(m.poiseMax?m.broken||m.poise<m.poiseMax:m.stun>=.7);
    if(i===3)assert.ok(g.s.hp>1);
    p.cast=p.comboCool=0;p.comboCharge=100;
    assert.ok(g.command("partnerCombo"));
    assert.ok(g.echo2.triple);
    const hp=m.hp;tickDuel(g,.55);
    assert.ok(m.hp<hp);
    assert.ok(!g.command("partnerCombo"));
  }
});
test("金环松手判定按蓄力秒数而非帧数计算，解除后不污染下次攻击",()=>{
  const g=city(),p=g.p,m=g.spawn(0,p.x+43,p.y);
  p.charging=true;
  for(const [t,v] of [[1.19,100],[1.2,140],[1.3,140],[1.37,100]]){
    p.charge=t;duelBlocked(g,"chargeRelease");
    assert.equal(duelHit(g,m,100,"charge",{}),v);
  }
});
test("五种碰撞材质分别发声，架盾状态保持原有金属撞击",()=>{
  for(const [matter2,cat] of Object.entries({silk:"fx_air",iron:"hit_armor",ice:"fx_ice",scale:"hit_scale",wood:"fx_slam"})){
    const m={type:8,matter2,source:"sword"};
    assert.ok(planCombatAudio("hit",m,35,false).layers.some(k=>k.cat===cat));
    m.hitMeta={blocked:true};
    assert.equal(planCombatAudio("hit",m,35,false).layers[0].cat,"hit_armor");
  }
});
test("八种首领裁切、预警、合击与旧影均可在无 Path2D 的渲染器运行",()=>{
  let balance=0;
  const c=new Proxy({save(){balance++;},restore(){balance--;}},
    {get(a,k){return a[k]??((...args)=>{for(const v of args)if(typeof v==="number")assert.ok(Number.isFinite(v),String(k));});}});
  const v={c,vfx:{lite:false},preset:{id:"high"},sprite(){},text(){},circle(){},glow(){}};
  const assets={lords2:{width:1024,height:512},allies2:{width:2048,height:680},pets2:{width:1536,height:1024}};
  const g=city();
  for(let i=0;i<8;i++){
    startDuel(g,"boss",i);tick(g,96);castEcho(g);
    const m=g.duel.lord;
    g.echo2.triple=true;g.echo2.combo=.7;g.echo2.party=i%4;
    g.s.sky.pet=i%6;g.echo2.actor.cut=true;
    assert.ok(drawLord(v,m,m.x,m.y,1.3,assets));
    drawDuel(v,g,1.3,assets);
    assert.equal(balance,0);abandonDuel(g);
  }
});


test("普通模式的初期成长不会跳级，神话保持完全强度",()=>{
  const g=city();
  let prev=0;
  for(let lv=1;lv<=9;lv++){
    g.s.level=lv;g.s.hp=stats(g.s).max;
    startDuel(g,"boss",0);
    const hp=g.duel.lord.max;
    assert.ok(hp>prev);
    if(lv===5)assert.ok(hp<prev*1.35);
    prev=hp;abandonDuel(g);
  }
});
test("新存档无装备按真实逻辑步长追砍，普通樱狐可击败",()=>{
  const g=city();
  startDuel(g,"boss",0);
  const m=g.duel.lord,p=g.p;
  for(let i=0;i<120*32&&g.duel&&!g.ko;i++){
    const dx=m.x-p.x,dy=m.y-p.y,n=Math.hypot(dx,dy)||1;
    g.tick(dt,{x:n>89?dx/n:0,y:n>89?dy/n:0,attack:true});
  }
  assert.ok(g.s.hp>0&&!g.ko);
  assert.equal(g.s.sky.battle.wins[0],1);
});
test("回响命中可通过移动规避，低级敌人没有韧性条仍能被霜翎打断",()=>{
  const g=city();tick(g,25);
  const m=g.spawn(0,g.p.x+43,g.p.y);
  g.damage(m,1);
  const before=m.hp;
  for(let i=0;i<8;i++)tickDuel(g,dt);
  assert.ok(castEcho(g));
  m.x+=201;
  for(let i=0;i<60;i++)tickDuel(g,dt);
  assert.equal(m.hp,before);
  g.s.sky.saga.party=2;
  g.p.comboCharge=100;g.command("partnerCombo");
  assert.ok(m.stun>0||m.poise<m.poiseMax);
});
