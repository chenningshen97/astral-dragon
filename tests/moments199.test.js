import test from "node:test";
import assert from "node:assert/strict";
import { fresh, parseSave } from "../js/story.js";
import { Game } from "../js/engine.js";
import { momentsState, playTogether, travelWarmth } from "../js/moments.js";
import { followCub } from "../js/nianArt.js";
import { findStar, soak } from "../js/onsen.js";
import { LumiRig } from "../js/rig.js";

const frames=(g,n=1)=>{for(let i=0;i<n;i++)followCub(g,1/120);};
function start(){
  const s=fresh();
  Object.assign(s.nian,{wins:1,follow:true,bond:24});
  const g=new Game(s);
  g.objects=[];
  frames(g);
  return g;
}
test("旅途小事 · 旧档默认值、脏数据清理和独立存档",()=>{
  const s=fresh();
  delete s.moments;
  const migrated=parseSave(JSON.stringify(s));
  assert.deepEqual(migrated.moments,momentsState());
  assert.deepEqual(momentsState({stars:-5,ball:1.5,baths:"4",warmth:301,chase:1e10}),momentsState());
  soak(migrated);
  const saved=parseSave(JSON.stringify(migrated));
  assert.equal(saved.moments.baths,1);
  assert.equal(saved.moments.warmth,300);
  assert.deepEqual(fresh().moments,momentsState());
  assert.equal(saved.nian.wins,0);
});
test("月隐温泉 · 三颗星按顺序掬取，暖意不叠加，在试炼中暂停",()=>{
  const g=start(),m=g.s.moments;
  assert.equal(findStar(m,0,.865,.871),false);
  assert.equal(findStar(m,0,.193,.87),true);
  assert.equal(findStar(m,1,.865,.868),true);
  assert.equal(m.stars,0);
  assert.equal(findStar(m,2,.527,.94),true);
  assert.equal(findStar(m,3,.527,.94),false);
  assert.equal(m.stars,1);
  soak(g.s);soak(g.s);
  assert.equal(m.warmth,300);
  assert.equal(g.s.nian.mood,84);
  g.trial={};
  travelWarmth(g,1);
  assert.equal(m.warmth,300);
  g.trial=null;
  travelWarmth(g,1);
  assert.equal(m.warmth,299);
  travelWarmth(g,300);
  assert.equal(m.warmth,0);
});
test("小年兽 · 迎接、蹭腿、邀请、低血量安慰与雷雨反应",()=>{
  const g=start(),q=g.cub.play;
  assert.equal(q.mode,"hello");
  frames(g,690);
  assert.equal(q.mode,"nuzzle");
  assert.equal(g.cub.moodGesture,"shy");
  frames(g,850);
  assert.equal(q.mode,"invite");
  g.p.run=true;frames(g);
  assert.equal(q.mode,"idle");
  g.p.run=false;g.s.hp=1;frames(g);
  assert.equal(q.mode,"worried");
  const storm=start();
  storm.s.clock=126;frames(storm,234);
  assert.equal(storm.cub.play.mode,"scared");
});
test("小年兽 · 遇见野生动物会靠近，找到宝箱时带路且不自动开启",()=>{
  for(const o of [{id:"fox"},{id:"chest",sprite:7}]){
    const g=start(),q=g.cub.play;
    g.objects=[{...o,x:g.p.x+145,y:g.p.y}];
    frames(g,235);
    assert.equal(q.mode,o.sprite===7?"treasure":"visit");
    assert.ok(q.tx>g.p.x&&q.tx<g.p.x+145);
    g.objects=g.objects.map(x=>({...x}));
    frames(g,36);
    assert.equal(q.target?.id,o.id);
    g.objects=[];frames(g);
    assert.equal(q.mode,"idle");
  }
});
test("绣球 · 接球窗口不可连点刷分，三次接球结算一次，错过后清场",()=>{
  const g=start(),q=g.cub.play;
  assert.ok(playTogether(g,9));
  for(let i=0;i<3;i++){
    assert.equal(playTogether(g,9),false);
    frames(g,167);
    assert.equal(q.ballWindow,1);
    assert.ok(playTogether(g,9));
  }
  assert.equal(q.mode,"happy");
  assert.equal(g.s.moments.ball,1);
  assert.equal(g.s.nian.bond,31);
  assert.ok(playTogether(g,9));
  frames(g,252);
  assert.equal(q.mode,"idle");
  assert.equal(g.s.nian.bond,31);
  assert.equal(g.s.moments.ball,1);
  assert.deepEqual(parseSave(JSON.stringify(g.s)).moments,g.s.moments);
});
test("追逐 · 引导连续三段可达跑道，靠近敌人中断，骑乘时无法开启",()=>{
  const g=start(),q=g.cub.play;
  assert.ok(playTogether(g,8));
  for(let i=0;i<3;i++){
    assert.ok(Math.hypot(g.p.x-q.tx,g.p.y-q.ty)>110);
    frames(g,102);
    assert.equal(q.round,i);
    g.p.x=q.tx;g.p.y=q.ty;
    frames(g);
  }
  assert.equal(q.mode,"happy");
  assert.equal(g.s.moments.chase,1);
  assert.equal(g.s.nian.bond,29);
  assert.ok(playTogether(g,8));
  g.spawn(0,g.p.x+130,g.p.y);
  frames(g);
  assert.equal(q.mode,"idle");
  assert.equal(playTogether(g,9),false);
  g.mobs=[];g.p.mounted=true;frames(g);
  assert.equal(playTogether(g,8),false);
  assert.equal(g.s.moments.chase,1);
});

function actor(){
  const r=new LumiRig(),p={face:1,vx:0,vy:0,drawn:0,gait:{speed:0}};
  const tick=(n,weather="clear")=>{for(let j=0;j<n;j++)r.update(p,1/120,1,false,-1,false,{weather});};
  return {r,p,tick,a:r.acting};
}
test("角色演出 · 眼神先于转头，离开范围放松，低血量优先表达疲惫",()=>{
  const {r,a,tick}=actor();
  r.lookAt(-80,65);tick(12);
  assert.ok(a.eyeX<a.trackX&&a.trackX<0);
  assert.ok(a.eyeY>a.trackY&&a.trackY>0);
  r.lookAt(600,600);tick(120);
  assert.ok(Math.abs(a.trackX)<.01);
  r.setFeel(false,"happy");tick(70);
  assert.equal(a.emotion,"happy");
  r.setFeel(true,"happy");tick(160);
  assert.ok(a.fatigue>.9);
  assert.equal(a.emotion,"sad");
});
test("角色演出 · 接雪、久站揉眼和坐下都可由移动打断",()=>{
  for(const kind of ["catchDrop","rubEyes","sit"]){
    const {r,a,p,tick}=actor();
    assert.equal(r.triggerGesture(kind),kind);tick(104,"snow");
    assert.equal(a.kind,kind);
    assert.ok(kind==="sit"?a.sit>.9:kind==="catchDrop"?a.rise>.9:a.blink>.9);
    p.vx=160;p.gait.speed=.84;tick(4);
    assert.equal(a.kind,"");
    assert.equal(a.sit,0);
    assert.equal(a.rise,0);
  }
});
