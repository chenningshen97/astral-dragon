import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave,needsMigration,preserveOriginal,backupKey} from "../js/story.js";
import {stage,goals,maxCubs,nurseryState,grantEgg,incubate,nurseryStep,warmEgg,hatch,tend,assign,pair,battleCub,sanctuary,activeBeast} from "../js/nursery221.js";
import {allowed,starter,gardenState,owned,arrange,visitor,visitReward} from "../js/garden221.js";
import {bondRide221,mount219,clearTrial219} from "../js/ride219.js";

const restore=s=>parseSave(JSON.stringify(s));
const frame=(a,count)=>{for(let i=0;i<count;i++)nurseryStep(a);};
function adopt(s,id,grade=2,random=()=>.6){
 const a=s.nursery221;
 grantEgg(s,id,grade);
 assert.equal(incubate(s,id*4+grade),true);
 frame(a,3600);return hatch(a,random);
}
function raise(s,id){
 const p=adopt(s,id);
 for(let i=0;p.stage!==3&&i<30;i++)tend(s,s.nursery221.picked,i%5);
 assert.equal(p.stage,3);
 return p;
}

test("三档从 2.2.0 升级，保留第一次备份以及各自的原始进度",()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 for(const i of [1,2,3]){
  const s=fresh(),k=backupKey(i);
  s.isles.tokens=i*9;s.level=50+i;s.coins=i*46;s.sea.ride=i;
  for(const key of ["nursery221","flight221","garden221","wyrm221"])delete s[key];
  const raw=JSON.stringify(s);assert.equal(needsMigration(raw),true);
  map.set(k,"legacy");preserveOriginal(storage,i,raw);preserveOriginal(storage,i,raw);
  assert.equal(map.get(k),"legacy");assert.equal(map.get(k+".pre221"),raw);
  const now=parseSave(raw);
  assert.equal(now.isles.tokens,i*9);assert.equal(now.level,50+i);assert.equal(now.coins,i*46);
  assert.equal(now.sea.ride,i);assert.deepEqual(now.gear,s.gear);
  assert.deepEqual(now.nursery221,nurseryState());assert.equal(now.flight221.found,0);
  assert.equal(now.wyrm221.wins,0);assert.deepEqual(now.garden221,gardenState());
  assert.equal(needsMigration(JSON.stringify(now)),false);
  assert.equal(incubate(now,5),true);assert.equal(restore(now).nursery221.eggs[5],0);
 }
 assert.equal(map.size,6);
});

test("暖巢按 120 Hz 计时，读档保留温度和抚摸冷却，禁止重复孵化",()=>{
 const s=fresh(),a=s.nursery221;
 assert.equal(incubate(s,-1),false);assert.equal(incubate(s,5),true);
 assert.equal(incubate(s,5),false);assert.equal(warmEgg(a),true);assert.equal(warmEgg(a),false);
 frame(a,167);assert.equal(warmEgg(a),false);
 const b=restore(s).nursery221;assert.deepEqual(b,a);frame(b,1);
 assert.equal(warmEgg(b),true);assert.equal(hatch(b),null);
 frame(b,3600);assert.equal(b.heat,100);
 const p=hatch(b,()=>0);assert.equal(p.id,1);assert.equal(p.quality,1);assert.equal(p.shiny,true);
 assert.equal(hatch(b),null);assert.equal(b.eggs[5],0);assert.equal(b.births,1);
 frame(a,36*(100-17)-168);assert.equal(a.heat,99);frame(a,1);assert.equal(a.heat,100);
});
test("成长阶梯、个性偏好、连续重复与训练体力规则",()=>{
 const s=fresh(),a=s.nursery221,p=adopt(s,0,0,()=>.01);
 assert.equal(p.shiny,false);
 assert.deepEqual(goals.map(stage),[0,1,2,3]);
 assert.equal(assign(s,0,"ride"),"");assert.equal(a.ride,-1);
 tend(s,0,0);assert.equal(p.love,9);const xp=p.xp;
 tend(s,0,0);assert.equal(p.xp,xp);
 p.hunger=15;assert.match(tend(s,0,3),/肚子/);
 tend(s,0,1);p.clean=0;assert.match(tend(s,0,3),/洗个澡/);
 tend(s,0,2);tend(s,0,3);assert.equal(p.hunger,71);assert.equal(p.clean,73);
 for(let i=0;i<50;i++)tend(s,0,i%5);
 assert.equal(p.love,100);assert.equal(p.xp,142);assert.equal(p.stage,3);assert.equal(a.raised,1);
 assert.deepEqual(restore(s).nursery221,a);
});
test("四象异色几率按品质变化，满员不扣蛋，已有暖巢不会再赠送起始蛋",()=>{
 for(let i=0;i<4;i++){
  const s=fresh();assert.equal(adopt(s,i,0,()=>.009).shiny,false);
  assert.equal(adopt(s,i,3,()=>.009).shiny,true);
  const p=s.nursery221.pack[0];s.nursery221.pack=Array(maxCubs).fill(p);
  grantEgg(s,i,2);assert.equal(incubate(s,i*4+2),false);
  assert.equal(s.nursery221.eggs[i*4+2],1);
  assert.equal(grantEgg(s,-1,0),"");assert.equal(grantEgg(s,1,4),"");
 }
});
test("分别指定坐骑与援护，异色觉醒体生效，保护区移除时修正索引",()=>{
 const s=fresh(),a=s.nursery221;
 adopt(s,0);const p=raise(s,2),q=raise(s,3);
 p.shiny=true;
 assign(s,1,"ride");assign(s,2,"battle");assert.equal(s.sea.ride,2);
 assert.equal(activeBeast(s,2),p);assert.equal(activeBeast(s,1),null);assert.equal(battleCub(s),q);
 assert.equal(sanctuary(a,1),false);assert.equal(sanctuary(a,2),false);assert.equal(sanctuary(a,0),true);
 assert.equal(a.ride,0);assert.equal(a.battle,1);
 const saved=restore(s),m=mount219();m.id=2;bondRide221(m,saved);
 assert.deepEqual([m.variant,m.bright],[1,1]);assert.ok(m.swiftness>0&&m.strength>0);
 clearTrial219(saved);assert.equal(saved.sea.ride,2);
 assign(saved,0,"ride");bondRide221(m,saved);assert.deepEqual([m.variant,m.bright],[0,0]);
});
test("繁育继承物种与另一方天赋，冷却一分钟且双亲保留",()=>{
 const s=fresh(),a=s.nursery221,p=raise(s,2),q=raise(s,3);p.talent=2;q.talent=1;
 assert.equal(pair(s,0,1),false);s.isles.tokens=12;assert.equal(pair(s,0,0),false);
 assert.equal(pair(s,0,1,()=>0),true);assert.equal(a.pack.length,2);assert.equal(s.isles.tokens,8);
 const saved=restore(s);assert.equal(saved.nursery221.lineage,1);
 frame(a,3600);const cub=hatch(a,()=>.9);
 assert.deepEqual([cub.id,cub.quality,cub.talent],[2,3,1]);
 frame(a,3599);assert.equal(pair(s,0,1),false);assert.equal(s.isles.tokens,8);
 frame(a,1);assert.equal(pair(s,0,1,()=>.8),true);assert.equal(a.lineage,2);
});
test("家园地契、移动与镜像、禁放与唯一物件保护，保存后可完整恢复",()=>{
 const s=fresh(),a=s.garden221.items;assert.equal(a.length,starter.length);
 assert.equal(owned(s),false);assert.match(arrange(s,2,750,610),/地契/);
 s.sky.battle.sun.wins=1;assert.ok(owned(s));assert.equal(arrange(s,2,750,610),"");
 const j=a.length-1;assert.ok(arrange(s,2,790,724));assert.ok(arrange(s,9,750,610));
 assert.equal(arrange(s,2,790,724,j,true),"");assert.equal(a[j][3],1);
 assert.ok(allowed(a,7,500,10));assert.ok(allowed(a,7,NaN,670));
 for(const id of [0,1,13])assert.ok(arrange(s,-1,0,0,a.findIndex(o=>o[0]===id)));
 assert.deepEqual(restore(s).garden221.items,a);assert.equal(arrange(s,-1,0,0,j),"");
 assert.equal(a.length,starter.length);
});
test("家园相约、寻珠与收获每日只发一次，伙伴入队后开放",()=>{
 const s=fresh(),h=s.garden221;assert.equal(visitor(s,0),false);
 assert.equal(visitReward(s,1,"sun"),"");h.found=7;assert.equal(visitReward(s,1,"treasure"),"");
 s.sky.battle.tide.recruited=s.sky.battle.sun.recruited=true;
 h.found=6;assert.equal(visitReward(s,1,"treasure"),"");h.found=7;
 for(const id of ["sun","night","treasure","interlude","fruit","herbs"]){
  assert.ok(visitReward(s,1,id));assert.equal(visitReward(s,1,id),"");
 }
 assert.equal(s.isles.tokens,11);assert.equal(s.ore,8);assert.equal(s.flowers,3);
 assert.equal(visitReward(restore(s),1,"fruit"),"");assert.ok(visitReward(s,2,"fruit"));
});
test("异常数据不产生超阶神兽、污染座位或吞掉关键建筑",()=>{
 const a=nurseryState({eggs:[-9,2.4],pack:[{id:3,xp:155},{id:-1},{id:1,xp:0,stage:3}],incubating:99,lineage:4,ride:1,battle:0});
 assert.deepEqual([a.pack.length,a.ride,a.battle,a.heat,a.incubating,a.picked],[2,-1,-1,0,-1,0]);
 assert.equal(a.pack[1].stage,0);assert.equal(a.eggs[0],0);
 assert.deepEqual(gardenState({items:[[1,654,500],[13,NaN,0],[]]}),gardenState());
});
