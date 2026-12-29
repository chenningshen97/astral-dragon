import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave,needsMigration} from "../js/story.js";
import {hatch,tend} from "../js/nursery221.js";
import {remember} from "../js/wildState230.js";
import {skyTime} from "../js/weather.js";
import {day21} from "../js/calendar21.js";
import {hamletState,ship,cultivate,cropStage,herdAction,cook,picnic,rebuild,sell,price,rank} from "../js/hamletState230.js";
const restore=s=>parseSave(JSON.stringify(s));
const cub=s=>{
 const a=s.nursery221;a.incubating=5;a.heat=100;
 const p=hatch(a,()=>.33);remember(s,p,true);return p;
};

test("云麦 · 旧存档单独迁移，田地、动物和收成逐档保存",()=>{
 const s=fresh();delete s.hamlet230;
 assert.ok(needsMigration(JSON.stringify(s)));
 const first=restore(s),other=restore(s);
 assert.deepEqual(first.hamlet230,hamletState());
 first.hamlet230.inside=true;
 first.garden221.inside=true;
 cultivate(first,1);herdAction(first,0,"feed");
 assert.deepEqual(restore(first).hamlet230,first.hamlet230);
 assert.deepEqual(other.hamlet230,hamletState());
 const broken=hamletState({seed:9,stock:[-4,2.5,Infinity],crops:[null,{id:-1}],flock:[{due:-20}]});
 assert.equal(broken.stock.length,14);assert.ok(broken.stock.every(n=>n===0));
 assert.equal(broken.crops[1],null);assert.equal(broken.flock[0].due,0);
});

test("云麦 · 四季种植，生长三次转段，珍品以种下时节判定",()=>{
 const s=fresh(),a=s.hamlet230,p=cub(s);
 for(let i=0;i<4;i++){
  s.cottage.offset=(i+1)*1680-8;
  a.seed=i;cultivate(s,i);
  const c=a.crops[i];
  if(!c.water)cultivate(s,i);
  assert.equal(c.season,i);
  assert.equal(cropStage(a,c,skyTime(s)),0);
  for(let j=1;j<=3;j++){
   s.cottage.offset+=9;
   assert.equal(cropStage(a,c,skyTime(s)),j);
  }
  const qty=a.stock[i];
  cultivate(s,i);assert.equal(a.stock[i],qty+2);
  assert.equal(a.stock[7+i],1);assert.equal(a.crops[i],null);
 }
 assert.equal(a.album,15);assert.equal(p.keeps,8);
 s.cottage.offset+=5;a.seed=1;cultivate(s,2);s.cottage.offset+=65;cultivate(s,2);
 assert.equal(a.stock[8],1);
});

test("云麦 · 产物不会因跨多天重复积累，领养和改建均只扣一次",()=>{
 const s=fresh(),a=s.hamlet230;s.coins=400;
 assert.equal(herdAction(s,1,"feed"),"");
 assert.ok(herdAction(s,1,"adopt"));
 assert.equal(herdAction(s,1,"adopt"),"");assert.equal(s.coins,340);
 assert.ok(herdAction(s,0,"pet"));assert.equal(herdAction(s,0,"pet"),"");
 assert.ok(herdAction(s,0,"feed"));assert.equal(herdAction(s,0,"take"),"");
 s.cottage.offset+=2400;
 assert.ok(herdAction(s,0,"take"));assert.equal(herdAction(s,0,"take"),"");
 assert.equal(a.stock[4],1);assert.ok(rebuild(s,0));assert.equal(rebuild(s,0),"");
 assert.equal(s.coins,255);assert.equal(a.stock[4],0);
 herdAction(s,1,"feed");s.cottage.offset+=18;assert.ok(herdAction(s,1,"take"));
 assert.ok(cook(s,1));assert.equal(a.stock[5],0);assert.equal(a.stock[12],1);
});

test("云麦 · 茶会遵守邀请条件、菜品扣除、日限与 28 日纪念",()=>{
 const s=fresh(),p=cub(s),a=s.hamlet230;
 tend(s,0,0);tend(s,0,2);
 assert.equal(p.keeps,33);
 assert.ok(cook(s,0));assert.equal(cook(s,0),"");
 assert.equal(picnic(s,1,0),"");assert.equal(a.stock[11],1);
 const before=s.isles.tokens;
 assert.ok(picnic(s,0,0));assert.equal(s.isles.tokens,before+3);
 assert.equal(a.friends[0].cakes,1);assert.equal(p.keeps,37);
 a.stock[11]=2;
 assert.equal(picnic(s,0,0),"");assert.equal(a.stock[11],2);
 s.cottage.offset+=28*240;
 assert.ok(picnic(s,0,0));assert.equal(p.party,day21(s));
 assert.equal(p.keeps,39);
 const save=restore(s);assert.equal(save.nursery221.pack[0].keeps,39);
 assert.deepEqual(save.hamlet230,a);
});

test("云麦 · 当日订单溢价只发一次，升星改变后续售价",()=>{
 const s=fresh(),a=s.hamlet230,p=cub(s);
 a.stock[11]=19;
 const before=s.coins,bonus=price(s,11);
 assert.ok(sell(s,11));assert.equal(s.coins,before+bonus);
 assert.equal(price(s,11),bonus-30);assert.equal(p.keeps,16);
 for(let i=1;i<18;i++)sell(s,11);
 assert.equal(rank(a),4);assert.equal(price(s,11),bonus-24);
 assert.equal(sell(s,20),"");assert.equal(sell(s,-1),"");
 assert.ok(sell(s,11));assert.equal(sell(s,11),"");
});

test("云麦 · 谷地与云上交换一份实物，不共用仓库也不能重复领取",()=>{
 const s=fresh(),a=s.hamlet230;
 assert.equal(ship(s,4,true),"");
 a.stock[4]=1;
 assert.ok(ship(s,4,false));assert.equal(a.stock[4],0);
 assert.equal(ship(s,4,false),"");
 const next=restore(s);
 assert.equal(next.cottage.pantry.wool,1);
 assert.ok(ship(next,4,true));assert.equal(next.cottage.pantry.wool,0);
 assert.equal(next.hamlet230.stock[4],1);
 next.cottage.pantry.wool=999;
 assert.equal(ship(next,4,false),"");assert.equal(next.hamlet230.stock[4],1);
});
