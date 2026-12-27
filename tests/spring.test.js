import test from "node:test";
import assert from "node:assert/strict";
import {fresh, parseSave, needsMigration, preserveOriginal, backupKey} from "../js/story.js";
import {springState, trySuit, seals, solve, serve, dance, claimSpring, riddles, dishes, wearing} from "../js/spring.js";
import {River, signature} from "../js/river.js";
import {SpringView} from "../js/springView.js";
import {FIXED_DT} from "../js/perf.js";

const reload = s => parseSave(JSON.stringify(s));

test("1.8 检出旧档，保留历次备份和夜航进度，每个槽独立",()=>{
  const old=fresh();
  old.coins=917;
  old.festival.medals=["S","B","A"];
  old.festival.wish=2;
  old.life.outfit.wings=2;
  delete old.spring;
  const raw=JSON.stringify(old), data=new Map(), k=backupKey(2);
  const storage={getItem:key=>data.get(key)??null,setItem:(key,v)=>data.set(key,v)};
  assert.equal(needsMigration(raw),true);
  data.set(k,"initial");data.set(k+".pre180","older");
  preserveOriginal(storage,2,raw);
  preserveOriginal(storage,2,raw);
  assert.equal(data.size,3);
  assert.equal(data.get(k+".pre190"),raw);
  assert.equal(data.get(k+".pre180"),"older");
  assert.equal(data.get(k),"initial");
  assert.equal(data.has(backupKey(1)),false);
  const s=parseSave(raw);
  assert.equal(needsMigration(JSON.stringify(s)),false);
  assert.deepEqual(s.spring,springState());
  assert.equal(s.coins,917);
  assert.equal(s.festival.wish,2);
  assert.equal(s.life.outfit.wings,2);
  old.coins+=8;
  preserveOriginal(storage,2,JSON.stringify(old));
  assert.equal(data.get(k+".pre190.1"),JSON.stringify(old));
  assert.equal(data.get(k+".pre190"),raw);
});

test("损坏的年集字段不能解锁红包或覆盖装备",()=>{
  const s=fresh();
  s.spring={decor:false,dressed:1,fu:"是",puzzles:13,dinners:-1,combo:49,shows:"3",best:10001,claimed:true};
  assert.deepEqual(reload(s).spring,{...springState(),decor:false});
  assert.equal(seals(springState(null)),0);
});
test("连换两套新衣、重新读档再换回原混搭，保留福印且不影响战力装备",()=>{
  const s=fresh(), gear=JSON.stringify(s.gear);
  const look={hair:2,dress:0,wings:1,weapon:2};
  Object.assign(s.life.outfit,look);
  assert.equal(trySuit(s,0),false);
  assert.equal(trySuit(s,3),true);
  assert.equal(wearing(s.life.outfit),3);
  assert.equal(trySuit(s,null),false);
  assert.equal(trySuit(s,4),true);
  assert.equal(wearing(s.life.outfit),4);
  assert.equal(JSON.stringify(s.gear),gear);
  const again=reload(s);
  assert.deepEqual(again.spring.prior,look);
  assert.equal(trySuit(again,0),true);
  assert.deepEqual(again.life.outfit,look);
  assert.equal(again.spring.prior,null);
  assert.equal(seals(again.spring),1);
  assert.equal(seals(fresh().spring),0);
});

test("灯谜逐盏推进，答错或重温不消耗、不重复发奖",()=>{
  const s=fresh(),{coins,ore}=s;
  assert.equal(solve(s,2,riddles[2][3]),false);
  for(const [i,r] of riddles.entries()){
    assert.equal(solve(s,i,(r[3]+1)%3),false);
    assert.equal(solve(s,i,r[3]),true);
    assert.equal(solve(s,i,r[3]),false);
    assert.equal(seals(s.spring),Number(i>=2));
  }
  assert.equal(s.coins-coins,144);
  assert.equal(s.ore-ore,4);
  assert.equal(solve(reload(s),0,riddles[0][3]),false);
});

test("年饭食材可免费，选自种食材时仅在上桌扣一份，失败与重温均无副作用",()=>{
  const s=fresh(),p=s.cottage.pantry,{coins,ore}=s,{berry,mint}=p;
  assert.equal(serve(s,0,"mint",true),false);
  assert.equal(serve(s,1,"mint",true),false);
  assert.equal(serve(s,0,"berry",true),true);
  assert.equal(serve(s,0,"berry",true),false);
  assert.equal(serve(s,1,"mint"),true);
  assert.equal(serve(s,2,"pumpkin",true),false);
  assert.equal(serve(s,2,"pumpkin"),true);
  assert.equal(serve(s,3,undefined),false);
  assert.equal(p.berry,berry-1);
  assert.equal(p.mint,mint);
  assert.equal(p.pumpkin,0);
  assert.equal(s.ore-ore,2);
  assert.equal(s.coins-coins,54);
  assert.equal(seals(s.spring),1);
});

test("完成舞狮即可盖章，达标另得一次星矿，五福红包每槽限领一次",()=>{
  const s=fresh();
  trySuit(s,3);
  s.spring.fu=true;
  for(let i=0;i<3;i++){
    serve(s,i,dishes[i][2]);
    solve(s,i,riddles[i][3]);
  }
  assert.equal(claimSpring(s),false);
  const {coins,ore}=s;
  assert.equal(dance(s,{score:10001,combo:30}),"");
  assert.equal(dance(s,{score:3000,combo:-1}),"");
  assert.equal(seals(s.spring),4);
  dance(s,{score:0,combo:0});
  assert.equal(seals(s.spring),5);
  assert.equal(s.coins,coins+36);
  assert.equal(claimSpring(s),true);
  assert.equal(s.coins,coins+36+188);
  assert.equal(s.ore,ore+8);
  dance(s,{score:6000,combo:13});
  dance(s,{score:10000,combo:48});
  dance(s,{score:2500,combo:5});
  const loaded=reload(s);
  assert.equal(loaded.spring.best,10000);
  assert.equal(loaded.spring.combo,48);
  assert.equal(loaded.ore,ore+8+3);
  assert.equal(claimSpring(loaded),false);
  assert.equal(loaded.coins,s.coins);
});

test("烟花按 120Hz 推进，复用物件，减弱特效默认不连发，定格后整幅静止",t=>{
  let gradients=0;
  const context={createRadialGradient(){gradients++;return {addColorStop(){}};},fillRect(){}};
  const canvas={getContext:()=>context};
  const {Image,document}=globalThis;
  t.after(()=>{globalThis.Image=Image;globalThis.document=document;});
  globalThis.Image=class {};
  globalThis.document={createElement:()=>canvas};
  const r=new River(canvas,false,true,false), bakery=gradients, pool=[...r.pool], head=r.head;
  assert.equal(r.auto,false);
  r.launch(150,50,3);
  assert.equal(r.head,head);
  r.launch(700,300,0);
  assert.notEqual(r.head,head);
  const start=r.elapsed;
  r.tick(FIXED_DT*2);
  assert.ok(Math.abs(r.elapsed-start-FIXED_DT*2)<1e-8);
  r.frozen=true;
  r.bg.naturalWidth=1600;
  r.tick(FIXED_DT);
  assert.ok(Math.abs(r.elapsed-start-FIXED_DT*2)<1e-8);
  for(let i=0;i<60;i++)r.burst(700,200,i%4);
  assert.ok(pool.every((p,i)=>p===r.pool[i] && Number.isFinite(p.vx+p.vy)));
  assert.equal(r.pool.length,pool.length);
  assert.equal(gradients,bakery);
});
test("落款清除控制符，最多八字且不会拆开扩展汉字",()=>{
  assert.equal(signature(" 露 弥\n 与\u200b小满 "),"露弥与小满");
  assert.equal(signature("𠮷星高照岁岁平安愿望成真"),"𠮷星高照岁岁平安");
  assert.equal(signature(),"");
});

test("来回切换工坊与贺卡后可以从第一笔写起，十三笔只结算一次",()=>{
  let commits=0;
  const ui=Object.create(SpringView.prototype);
  const target={firstElementChild:{},getBoundingClientRect:()=>({left:0,top:0,width:200,height:200})};
  ui.root={dataset:{},classList:{remove(){}},querySelector:()=>target};
  ui.commit=()=>commits++;
  ui.a=springState();
  ui.byline={value:"小满"};
  ui.brush();
  assert.equal(ui.byline,null);
  ui.writeAt({clientX:0,clientY:0,target:{matches:()=>false}});
  assert.equal(ui.strokeCount,0);
  const hit={clientX:0,clientY:0,target:{matches:()=>true}};
  ui.writeAt(hit);
  for(let i=0;i<11;i++)ui.key("Space");
  assert.equal(ui.strokeCount,12);
  assert.equal(ui.a.fu,false);
  ui.key("Space");
  ui.key("Space");
  assert.equal(ui.a.fu,true);
  assert.equal(commits,1);
  ui.brush();
  for(let i=0;i<13;i++)ui.key("Space");
  assert.equal(commits,1);
});
