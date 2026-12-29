import test from "node:test";
import assert from "node:assert/strict";
import {fresh,stats,parseSave} from "../js/story.js";
import {Game} from "../js/engine.js";
import {FIXED_DT} from "../js/perf.js";
import {rollGear,equipItem,addGearToBag,gearBonuses,depthState,gearModelSvg,weaponTier,RARITIES,BAG_LIMIT} from "../js/gear.js";
import {awaken219,chance219,dragonLoot219,eliteLoot219,spawnHunter219,depthHit,seaGift,guide219,detail219} from "../js/depth219.js";
import {executable} from "../js/impact.js";
import {walk} from "../js/world.js";

function run(g,n,input={}){
  for(let j=0;j<n;j++)g.tick(FIXED_DT,input);
}
function battle(emit){
  const s=fresh();s.stage=7;
  const g=new Game(s,emit);
  g.load(1);
  const p=g.p;
  g.mobs.length=0;
  const m=g.spawn(0,p.x+74,p.y,{noMutate:true});
  m.hp=m.max=999999;m.stun=6;
  return {g,p,m,s};
}

test("219 · 旧档补潮痕，非法词条、伪造觉醒和负材料不被采纳",()=>{
  const s=fresh();
  delete s.gear.depth;
  const item=rollGear(s,{rarity:4,slot:"head"});
  item.special="constructor";item.wake=true;
  addGearToBag(s,item);
  const copy=parseSave(JSON.stringify(s));
  assert.deepEqual(copy.gear.depth,depthState());
  assert.equal(copy.gear.bag[0].special,undefined);
  assert.equal(copy.gear.bag[0].wake,undefined);
  assert.deepEqual(depthState({scales:-1,dry:Infinity}),depthState());
  assert.equal(RARITIES[6].name,"太古");
  assert.ok(weaponTier(6).scale>weaponTier(5).scale);
});

test("219 · 龙姬首胜遗梦、太古存档、满包寄存与共享十二次保底",()=>{
  const s=fresh();
  for(let i=0;i<BAG_LIMIT;i++)addGearToBag(s,rollGear(s,{rarity:0}));
  const miss=()=>.97;
  assert.match(seaGift(s,miss),/沧海遗梦.*寄存/);
  const it=s.gear.mailbox[0];
  assert.equal(it.rarity,6);assert.equal(it.wake,true);assert.equal(it.locked,true);
  assert.ok(it.special);
  assert.match(gearModelSvg(it),/tideblade219.webp/);
  assert.match(detail219(s,it),/星鲸/);
  for(let i=1;i<=11;i++){
    assert.ok(chance219(i)>chance219(i-1));
    seaGift(s,miss);
    assert.equal(s.gear.depth.dry,i);
  }
  const copy=parseSave(JSON.stringify(s));
  assert.deepEqual(copy.gear.mailbox[0],it);
  assert.match(seaGift(copy,miss),/沧海遗梦/);
  assert.equal(copy.gear.depth.dry,0);
  assert.equal(copy.gear.mailbox.length,2);
});

test("219 · 实战部件击破只结算一次，潮醒按武器实体独立，训练无奖励",()=>{
  const {g,s,m}=battle();
  m.parts={horn:0,mail:0};
  assert.match(dragonLoot219(g,m,()=>.95),/断角.*裂甲.*×3/);
  assert.equal(dragonLoot219(g,m),null);
  assert.equal(s.gear.depth.dry,1);
  const a=rollGear(s,{slot:"weapon",rarity:3}),b=rollGear(s,{slot:"weapon",rarity:4});
  for(const item of [a,b])addGearToBag(s,item);
  assert.ok(awaken219(s,a.id));assert.ok(a.locked);
  assert.equal(awaken219(s,a.id),false);assert.equal(awaken219(s,b.id),false);
  assert.equal(s.gear.depth.scales,0);
  assert.equal(parseSave(JSON.stringify(s)).gear.bag[0].wake,true);
  g.spar("boss");assert.equal(dragonLoot219(g,g.mobs[0]),null);
  assert.equal(s.gear.depth.dry,1);
});

test("219 · 白虎接力不重置灵技，主动挑飞切巨剑完成落岳，冷却与空中衔接",()=>{
  const {g,p,m,s}=battle();s.spirits.active=1;s.spirits.pack[1].owned=true;s.spirits.auto=false;
  s.spirits.cd=5;run(g,4);
  g.command("weapon4");
  assert.equal(g.command("rise"),true);assert.equal(g.command("rise"),false);
  run(g,31);
  assert.ok(m.launch>0&&m.lift>0);
  assert.equal(g.spirit.cast.chain[0],m);assert.ok(s.spirits.cd<5&&s.spirits.cd>4);
  assert.ok(g.command("attack"));assert.equal(p.follow,"air");
  assert.ok(g.command("weapon5"));
  run(g,95);
  assert.ok(g.depth219.events.some(e=>e.label==="落岳"));
  assert.equal(m.lift,0);assert.equal(p.follow,null);
  assert.equal(g.command("rise"),false);
});

test("219 · 镜返仅作用于精准格挡者，不会跳过护盾或赋予破韧",()=>{
  const {g,m,p}=battle();
  p.shield=1.4;g.hurt(30,m);
  assert.equal(executable(g),m);
  m.coreShield=true;assert.equal(executable(g),null);
  m.coreShield=false;
  assert.ok(g.command("execute"));assert.ok(p.riposte219);
  const before=m.hp;run(g,35);
  assert.ok(m.hp<before);assert.ok(!m.executionReserved&&!m.broken);
  assert.ok(g.depth219.events.some(e=>e.label==="镜返"));
  assert.equal(p.reflection219,0);
  const b=battle();
  b.p.shield=1.4;b.g.hurt(30,b.m);b.g.time+=.9;
  assert.equal(executable(b.g),null);
});

test("219 · 六系反应三段封顶，延迟命中尊重出手形态，遮挡不挂印记",()=>{
  const {g,m,p,s}=battle();
  const hit=(form,blocked=false)=>depthHit(g,m,100,"sword",{form},blocked);
  assert.equal(hit(1,true),100);assert.equal(m.element219,undefined);
  for(let i=0;i<6;i++)assert.equal(hit(i),100+10*Math.min(3,i));
  assert.equal(hit(5),100);g.time+=3.25;
  assert.equal(hit(2),100);
  p.tags219.tide=true;p.wake219=true;
  assert.equal(hit(0),122);g.time+=4;
  assert.equal(hit(3),132);
  for(const slot of ["head","body","ring","boots"]){
    const item=rollGear(s,{slot,set:"foam",rarity:5});
    addGearToBag(s,item);equipItem(s,item.id);
  }
  assert.ok(gearBonuses(s).activeSets.includes("foam:4"));
  assert.match(guide219(s),/3\.2 秒/);
});

test("219 · 游猎在空旷区域选择可行走出生点，护甲逐段碎裂，装备奖励唯一",()=>{
  const {g,p,s}=battle();
  g.load(3);g.mobs=[];
  const m=spawnHunter219(g,()=>.3);
  assert.ok(m?.world219);assert.ok(walk(3,m.x,m.y));
  assert.equal(spawnHunter219(g),undefined);
  for(let j=2;j>=0;j--){
    depthHit(g,m,100,"sword",{},false);assert.equal(m.plates219,j);
  }
  assert.equal(depthHit(g,m,100,"sword",{},false),108);
  eliteLoot219(g,m);eliteLoot219(g,m);
  assert.equal(s.gear.depth.scales,2);assert.equal(s.gear.bag.length,1);
  assert.equal(s.gear.bag[0].set,"foam");
});

test("219 · 鲸影与残血反馈使用同一时钟，事件池有界，离场即清",()=>{
  const sound=[];
  const {g,p,s,m}=battle((key,id)=>{if(key==="depth219")sound.push(id);});
  seaGift(s);equipItem(s,s.gear.bag[0].id);g.onWeaponChange();
  assert.ok(p.relic219);
  s.hp=Math.round(stats(s).max*.18);run(g,1);assert.ok(sound.includes("heart219"));
  g.damage(m,11,false,"sword");assert.ok(sound.includes("surf219"));
  for(let j=0;j<180;j++)depthHit(g,m,50,"sword",{form:j%6},false);
  assert.equal(g.depth219.events.length,32);
  g.load(0);assert.ok(g.depth219.events.every(e=>!e.end));
});

test("219 · 沧海遗梦空挥只有鲸浪，不凭空造成伤害，改幻化后尊重试剑选择",()=>{
  const g=new Game(fresh()),s=g.s;
  seaGift(s);equipItem(s,s.gear.bag[0].id);g.onWeaponChange();
  g.spar("dummy");
  const m=g.mobs[0];m.x=g.p.x+440;
  g.command("attack",{x:1,y:0});run(g,31);
  assert.equal(g.arena.stats.totalDamage,0);
  assert.ok(g.depth219.events.some(e=>e.kind==="whale"));
  g.arena.preview.vfxStyle="night";g.onWeaponChange();assert.equal(g.p.relic219,false);
  g.arena.preview.vfxStyle="frost";g.onWeaponChange();assert.equal(g.p.relic219,true);
});
