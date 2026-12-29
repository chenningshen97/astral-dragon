import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave,stats} from "../js/story.js";
import {Game} from "../js/engine.js";
import {FIXED_DT} from "../js/perf.js";
import {free220,rank220,starState220,starAction220,starPanel220,earnStar220} from "../js/stars220.js";
import {starHit220,relay220} from "../js/starBattle220.js";
import {computeMobStats} from "../js/difficulty.js";
import {renderHeroHub} from "../js/ui150.js";

function run(g,frames,input={}){
  for(let n=0;n<frames;n++)g.tick(FIXED_DT,input);
}
function prep(dx=78,mob=0){
  const s=fresh();s.stage=9;s.level=24;s.zone=1;s.hp=stats(s).max;
  const g=new Game(s);
  g.mobs.length=0;g.p.x=760;g.p.y=520;g.p.face=1;
  const m=g.spawn(mob,g.p.x+dx,g.p.y,{noMutate:true});
  m.hp=m.max=999999;m.stun=50;m.cool=50;
  return {g,s,m,p:g.p};
}
const right={x:1,y:0};
test("220 · 命盘兼容空档和损坏资料，超额星数按页回收，原有存档仍可读取",()=>{
  const s=fresh();delete s.stars220;
  const old=parseSave(JSON.stringify(s));
  assert.deepEqual(old.stars220,starState220());
  const bad=starState220({active:"__proto__",marks:-3,decks:[[9,4,1,2],[-1,"3",1.5,5],null]},1);
  assert.equal(bad.active,0);assert.equal(bad.marks,0);
  assert.deepEqual(bad.decks[0],[0,3,0,0,0]);
  assert.deepEqual(bad.decks[1],[0,0,0,3,0]);
  assert.equal(free220(sWith(48,30)),14);
  function sWith(level,marks){return {level,stars220:starState220({marks},level)};}
});
test("220 · 五套独立命盘真实保存、换页、重置、返还与脱战限制",()=>{
  const s=fresh(),g=new Game(s),ui={heroTab:"stars220"};
  s.level=24;
  const action=k=>starAction220(g,ui,"star220:"+k);
  assert.match(renderHeroHub(s,ui),/htab:stars220/);
  for(let i=0;i<5;i++){
    assert.ok(action("set:"+i));
    assert.ok(action("focus:"+i));assert.equal(rank220(s,i),5);
    assert.equal(free220(s),1);
    assert.ok(action("plus:"+((i+1)%5)));
    assert.equal(action("plus:2"),false);
  }
  const copy=parseSave(JSON.stringify(s));
  assert.deepEqual(copy.stars220,s.stars220);
  assert.ok(action("minus:4"));assert.equal(free220(s),1);
  assert.ok(action("clear:0"));assert.equal(free220(s),6);
  assert.ok(action("set:1"));assert.equal(rank220(s,1),5);
  assert.match(starPanel220(s,ui),/不熄心焰/);
  g.p.charging=true;
  assert.equal(action("clear:0"),false);assert.equal(action("set:2"),false);
  assert.equal(rank220(s,1),5);assert.equal(action("pick:2"),true);
  assert.equal(action("plus:99"),false);
});
test("220 · 星辉只奖励真实击破，训练、分裂子体与未完成的挑战无收益",()=>{
  const {g,s,m}=prep();
  m.hp=1;m.isElite=true;
  g.damage(m,9,false,"sword");assert.equal(s.stars220.marks,1);
  earnStar220(g,m);assert.equal(s.stars220.marks,1);
  earnStar220(g,{hp:0,isElite:true,isSplitChild:true});
  earnStar220(g,{hp:1,type:3});
  g.arena={};earnStar220(g,{hp:0,type:3});g.arena=null;
  g.duel={};earnStar220(g,{hp:0,isElite:true});g.duel=null;
  assert.equal(s.stars220.marks,1);
  const before=free220(s);
  for(let i=0;i<2;i++)earnStar220(g,{hp:0,type:3});
  assert.equal(s.stars220.marks,7);assert.equal(free220(s),before+1);
});
test("220 · 六兵器蓄力的取消、松手、方向派生与术式命中",()=>{
  for(let i=0;i<6;i++){
    const {g,p,m}=prep();if(i)assert.ok(g.command("weapon"+i));
    assert.ok(g.command("chargeStart"));run(g,28);
    assert.ok(g.command("chargeCancel"));assert.equal(m.hp,m.max);
    assert.ok(g.command("chargeStart"));run(g,149);
    assert.equal(p.chargeTier,3);assert.ok(g.command("chargeRelease",right));
    assert.ok(m.hp<m.max,"form "+i);
    assert.equal(p.ars.branch220,1);
    assert.equal(m.hitMeta.chargeTier,3);
    assert.ok(!p.charging&&p.chargeRelease>0);
    run(g,50);assert.equal(p.chargeRelease,0);
  }
});
test("220 · 退步回身与侧滑瞄向目标，位移按步长逐帧施放",()=>{
  for(const dir of [{x:-1,y:0},{x:0,y:1}]){
    const {g,p,m}=prep(),x=p.x,y=p.y;
    g.command("chargeStart");run(g,52);
    assert.ok(g.command("chargeRelease",dir));
    assert.equal(p.ars.branch220,dir.y?2:-1);
    assert.equal(p.x,x);assert.equal(p.y,y);assert.ok(m.hp<m.max);
    run(g,1);const mid=Math.hypot(x-p.x,y-p.y);assert.ok(mid>0&&mid<13);
    run(g,29);assert.ok(dir.y?p.y>y+32:p.x<x-42);
    assert.equal(p.ars.step220,0);
  }
});
test("220 · 精准格挡改变原飞弹所有权，经过飞行后仅命中施法者一次",()=>{
  const {g,p,m,s}=prep(296);
  const b={x:p.x+5,y:p.y,vx:-175,vy:0,d:29,life:1,kind:"homing",owner:m};
  g.shots.push(b);p.shield=1.4;const hp=s.hp;
  run(g,1);assert.equal(m.hp,m.max);assert.equal(b.kind,"return220");assert.equal(b.target,m);
  assert.ok(b.vx>0);assert.equal(s.hp,hp);
  run(g,60);assert.ok(m.hp<m.max);assert.equal(g.shots.length,0);
  const amount=m.hp;run(g,30);assert.equal(m.hp,amount);assert.equal(s.hp,hp);
  const other=prep(305);
  other.p.shield=1.4;other.g.shots.push({...b,kind:"homing",owner:other.m,target:null,x:other.p.x+5,y:other.p.y,vx:-195,d:24,life:1});
  run(other.g,1);other.m.phaseInv=3;run(other.g,60);
  assert.equal(other.m.hp,other.m.max);
});
test("220 · 六兵器只对切换后首次命中触发一次，过期和迟到弹不抢连携",()=>{
  for(let i=0;i<6;i++){
    const {g,m,p}=prep();
    p.ars.weapon=(i+1)%6;
    g.damage(m,20,false,"sword",0,{swingSerial:++g.swingSerial});
    assert.ok(g.command("weapon"+i));
    const meta={swingSerial:++g.swingSerial,form:i};
    g.damage(m,20,false,"sword",0,meta);
    g.damage(m,20,false,"sword",0,meta);
    assert.equal(g.depth219.events.filter(o=>o.kind==="link220").length,1);
  }
  const {g,m,p}=prep();
  p.ars.linkWindow=.8;g.command("weapon2");
  g.damage(m,12,false,"sword",0,{form:3,swingSerial:++g.swingSerial});
  assert.ok(p.ars.link>0);
  assert.equal(p.ars.linkWindow,0);
  g.time+=2;
  g.damage(m,12,false,"sword",0,{form:2,swingSerial:++g.swingSerial});
  assert.equal(g.depth219.events.filter(o=>o.kind==="link220").length,0);
});
test("220 · 星龙断角碎甲逐级提高倒地处决伤害，镜返不重复受益",()=>{
  const {g,m,p}=prep(93,3);
  m.parts={horn:2,mail:4};
  const execute=()=>starHit220(g,m,100,"execute",null,false,false);
  assert.equal(execute(),100);m.parts.horn=0;
  assert.equal(execute(),112);m.parts.mail=0;
  assert.equal(execute(),124);
  p.riposte219=true;assert.equal(execute(),100);
});
test("220 · 剑神四击追星与龙血反震不递归，生命回复受限",()=>{
  const {g,s,p,m}=prep();
  const d=s.stars220.decks[0];d[0]=5;
  for(let i=0;i<4;i++){
    const meta={form:0,swingSerial:++g.swingSerial};
    assert.equal(starHit220(g,m,100,"sword",meta,true,false),125);
    starHit220(g,m,100,"sword",meta,true,false);
  }
  assert.equal(g.echo2.delayed.filter(v=>v.life>0).length,1);
  run(g,30);assert.ok(m.hp<m.max);
  assert.equal(g.echo2.delayed.filter(v=>v.life>0).length,0);
  d[0]=0;d[1]=5;s.hp=60;
  const before=m.hp;
  assert.equal(starHit220(g,m,9000,"sword",null,false,false),11250);
  const cap=s.hp;assert.ok(cap>60&&cap<=60+stats(s).max*.02);
  starHit220(g,m,8000,"sword",null,false,false);assert.equal(s.hp,cap);
  p.inv=0;g.hurt(10,m);run(g,24);assert.ok(m.hp<before);
});
test("220 · 元素脉冲只扩散到近处其他目标，时空完闪加速武技回转",()=>{
  const {g,m,p,s}=prep();
  const d=s.stars220.decks[0];d[2]=5;
  const other=g.spawn(0,m.x+45,m.y,{noMutate:true}),far=g.spawn(0,m.x+360,m.y,{noMutate:true});
  other.stun=far.stun=5;
  g.damage(m,100,false,"sword",0,{form:0,swingSerial:++g.swingSerial});
  assert.equal(m.elementSpan219,4.2);
  g.damage(m,100,false,"sword",0,{form:1,swingSerial:++g.swingSerial});
  run(g,27);assert.ok(other.hp<other.max&&other.slow>0);
  assert.equal(far.hp,far.max);
  d[2]=0;d[4]=5;p.inv=.15;p.dash=.14;p.skill=8;p.ars.skillCd=4;p.dashCharges=0;
  g.hurt(20,m);assert.equal(p.timeBonus220,.3);assert.equal(p.skill,3.5);
  assert.equal(p.ars.skillCd,2.5);assert.ok(p.dashCharges>0);
  assert.equal(starHit220(g,m,100,"sword",null,false,false),125);
});
test("220 · 四灵接力共享间隔，不会清空原有冷却，驭兽加成实际生效",()=>{
  for(let i=0;i<4;i++){
    const {g,s,m,p}=prep();
    s.stars220.decks[0][3]=5;
    s.spirits.active=i;s.spirits.pack[i].owned=true;s.spirits.auto=false;
    s.spirits.cd=8;run(g,4);const cd=s.spirits.cd;
    assert.ok(relay220(g,m,i));assert.equal(s.spirits.cd,cd);
    assert.equal(relay220(g,m,i),false);
    assert.equal(g.spirit.cast.chain[0],i===3?p:m);
    assert.ok(s.spirits.resonance>=8);
    assert.equal(starHit220(g,m,100,"pet",null,false,false),135);
  }
});
test("220 · 真实命中按动作唤出青龙、白虎、朱雀、玄武，不在过场偷打",()=>{
  for(let id=0;id<4;id++){
    const {g,s,m,p}=prep();
    s.spirits.active=id;s.spirits.pack[id].owned=true;s.spirits.auto=false;
    run(g,2);
    const swing=()=>g.damage(m,13,false,["sword","sword","aircut","charge"][id],0,
      {beat:1,form:p.ars.weapon,swingSerial:++g.swingSerial});
    if(id===0){p.ars.linkWindow=.4;g.command("weapon1");}
    m.phaseInv=1;swing();assert.ok(!g.spirit.cast);
    m.phaseInv=0;swing();assert.ok(g.spirit.cast,"spirit "+id);
    assert.equal(g.spirit.cast.chain[0],id===3?p:m);
  }
});
test("220 · 长枪贯穿同轴目标，法杖扇状命中，双刀回旋命中身后，单兵不会串招",()=>{
  for(let w=0;w<4;w++){
    const {g,p,m}=prep(105);
    if(w)g.command("weapon"+w);
    const side=g.spawn(0,p.x+153,p.y+90,{noMutate:true});
    const behind=g.spawn(0,p.x-89,p.y,{noMutate:true});
    const far=g.spawn(0,p.x+312,p.y,{noMutate:true});
    g.command("chargeStart");p.charge=1.22;g.command("chargeRelease",right);
    assert.ok(m.hp<m.max);
    assert.equal(side.hp<side.max,w===0||w===3);
    assert.equal(behind.hp<behind.max,w===1);
    assert.equal(far.hp<far.max,w===2||w===3);
  }
});
test("220 · 极高面板的野怪出场耐久托底，未改变低等级和休闲模式",()=>{
  const params={type:0,level:54,difficultyId:"hard",mode:"wild"};
  const flat={atk:2100,power:1,critRate:0,critMult:1.4};
  const end={...flat,critMult:1.8,critRate:.82};
  const hp=(x,y)=>computeMobStats({...x,heroStats:y}).max;
  assert.ok(hp(params,end)>hp(params,flat));
  for(const p of [{...params,level:5},{...params,difficultyId:"casual"},{...params,mode:"arena"}])assert.equal(hp(p,end),hp(p,flat));
});

import {lens220,harbor220,groundLight220} from "../js/starlight220.js";
test("220 · 暴击、处决镜头进退连续，远程目标位移封顶，减弱特效或关闭震动立即归中",()=>{
  const p={x:100,y:90};
  for(const final220 of [true,false]){
    const f={final220,aimX220:1500,aimY220:880,shakeScale:1};
    f.focus220=final220?.42:.205;
    assert.equal(lens220(f,p,false),0);
    f.focus220*=.5;
    assert.equal(lens220(f,p,false),final220?.035:.009);
    assert.ok(Math.abs(Math.hypot(f.panX220,f.panY220)-(final220?16:8))<1e-6);
    f.lite=true;
    assert.equal(lens220(f,p,false),0);assert.equal(f.panX220,0);
    f.lite=false;assert.equal(lens220(f,p,true),0);
    f.shakeScale=0;assert.equal(lens220(f,p,false),0);
    f.shakeScale=1;f.focus220=0;assert.equal(lens220(f,p,false),0);
    assert.equal(f.panY220,0);
  }
});
test("220 · 码头景物采样无越界，浪影根据时间移动，低画质或减弱特效不绘制额外效果",()=>{
  let paints=0,balance=0,x=0;
  const img={width:1536,height:1024};
  const c={save(){balance++;},restore(){balance--;},stroke(){},ellipse(){},lineTo(){},moveTo(){},translate(){},scale(){},beginPath(){},
    drawImage(_,sx,sy,sw,sh,dx){
      assert.ok(sx>=0&&sy>=0&&sx+sw<=img.width&&sy+sh<=img.height);
      paints++;x+=dx;
    }};
  const v={c,preset:{id:"high",shadows:true},vfx:{},inView:()=>true,localGlow(){},y:0,h:1024};
  harbor220(v,img,1,{});assert.equal(paints,60);
  const before=x;x=0;
  harbor220(v,img,2,{});assert.equal(paints,120);assert.notEqual(before,x);
  v.vfx.lite=true;harbor220(v,img,2,{});assert.equal(paints,120);
  v.vfx.lite=false;v.preset.id="low";
  harbor220(v,img,3,{});assert.equal(paints,120);
  const enemy={x:1060,y:570,sprite:5,size:80};const g={s:{zone:3},p:{}};
  groundLight220(v,g,enemy,img,{},1);assert.equal(paints,120);
  v.preset.id="high";groundLight220(v,g,enemy,img,{},2);assert.equal(paints,130);
  assert.equal(balance,0);
});
