import test from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {fresh,parseSave,stats} from "../js/story.js";
import {walk} from "../js/world.js";
import {startSun,retreatSun,tickDuel,duelAI,abandonDuel} from "../js/duel2.js";
import {cancelCasts,insideCast,tickCasts} from "../js/duel2Lords.js";
import {sunAction,sunState,sunZone,sunPanel,sunLabel} from "../js/sunBoss220.js";
import {sunAllowed} from "../js/sunBoss220Ally.js";
import {tideFollow,roadAlly} from "../js/tideAlly219.js";
const dt=1/120;
function scene(zone=0){
 const s=fresh(),events=[],g=new Game(s,(...a)=>events.push(a));
 g.load(zone);g.queue.push({at:g.time+7});
 const {p,mobs,queue}=g,{x,y}=p;
 s.sea.ride=zone%4;
 assert.equal(startSun(g),false);
 s.isles.open=s.isles.room=6;
 assert.ok(startSun(g));assert.equal(startSun(g),false);
 const m=g.duel.lord;
 return {s,g,m,p,x,y,events,mobs,queue,b:s.sky.battle.sun,d:m.duel};
}
function fire({g,m,d},step){
 cancelCasts(g,m);
 m.phaseInv=m.stun=m.broken=0;d.step=step;d.timer=0;
 duelAI(g,m,dt);return g.echo2.casts.filter(q=>q.life>0);
}
function strike({g,m}){
 m.phaseInv=m.stun=m.broken=0;
 g.damage(m,1e8,false,"burn");
}
function convoy(a){
 const {m,g,d,p,s}=a;
 assert.equal(m.phase,3);assert.ok(sunZone(g));
 assert.equal(d.mount.id,s.sea.ride);
 const hp=m.hp;
 strike(a);assert.equal(m.hp,hp);
 for(let i=0;i<3;i++){
   assert.ok(walk(s.zone,d.toX,d.toY));
   p.x=d.toX;p.y=d.toY;
   for(let j=0;j<190&&d.gates===i;j++)duelAI(g,m,dt);
   assert.equal(d.gates,i+1);
 }
 assert.equal(m.phase,4);assert.ok(walk(s.zone,m.x,m.y));
}
test("天穹王座 · 旧档迁移不赠送奖励，可在暂离后再做选择",()=>{
 const s=fresh();delete s.sky.battle.sun;
 const old=parseSave(JSON.stringify(s));
 assert.deepEqual(old.sky.battle.sun,sunState());
 assert.deepEqual(sunState({wins:0,choice:1,follow:true,truce:true,recruited:true}),sunState());
 assert.equal(sunAction(old,"stay"),false);
 old.sky.battle.sun.wins=1;
 const save=parseSave(JSON.stringify(old));
 assert.match(sunPanel(save),/邀请她下凡/);
 assert.ok(sunAction(save,"stay"));assert.equal(sunAction(save,"sky"),false);
 assert.equal(sunAction(save,"truce"),false);
 const s2=parseSave(JSON.stringify(save));assert.ok(s2.sky.battle.sun.recruited&&s2.sky.battle.sun.follow);
 assert.ok(sunAction(s2,"follow"));assert.equal(s2.sky.battle.sun.follow,false);
});
test("曦羽 · 13 个旧地图坐标均可完成骑乘追逐和安全撤退",()=>{
 for(let z=0;z<13;z++){
   const a=scene(z),{g,m,p,b,mobs,queue,x,y}=a;
   assert.ok(walk(z,p.x,p.y)&&walk(z,m.x,m.y));
   for(let j=0;j<57;j++)g.tick(dt,{});
   strike(a);strike(a);convoy(a);
   assert.ok(abandonDuel(g));assert.equal(retreatSun(g),false);
   assert.deepEqual([p.x,p.y],[x,y]);assert.equal(g.queue,queue);assert.equal(g.mobs,mobs);
   assert.ok(Math.abs(g.queue.at(-1).at-g.time-7)<1e-5);
   assert.deepEqual(b,sunState());assert.equal(g.duel,null);
 }
});
test("曦羽 · 枪尖止于预警，三次光羽按节拍重新锁定玩家，挥扫有内圈",()=>{
 const a=scene(),{m,p,g,d}=a;
 const [line]=fire(a,0);assert.ok(insideCast(line,p));
 const x=p.x,y=p.y;p.x+=170;p.y-=194;
 for(let i=0;i<111;i++)duelAI(g,m,dt);
 assert.ok(Math.hypot(m.x-x,m.y-y)<118);
 const [feather]=fire(a,1);assert.equal(feather.x,p.x);
 const initial=feather.x;
 for(let j=0;j<2;j++){
   p.x+=75;
   for(let i=0;i<43;i++)duelAI(g,m,dt);
 }
 assert.deepEqual(g.echo2.casts.filter(q=>q.life).map(q=>q.x),[initial,initial+75,initial+150]);
 const [sweep,outer]=fire(a,2);
 assert.ok(insideCast(sweep,m)&&!insideCast(outer,m));
 g.damage(m,1,false,"parry");assert.equal(d.cast,0);assert.equal(g.echo2.casts.some(q=>q.life),false);
});
test("曦羽 · 六翼羽阵、光轮封锁和日蚀神核的安全区与预警一致",()=>{
 const a=scene(),{m,g,p,s,d}=a;strike(a);
 const fan=fire(a,0);assert.equal(fan.length,7);
 assert.ok(fan.some(q=>insideCast(q,p)));
 assert.ok(fan.every(q=>!insideCast(q,{x:p.x+65,y:p.y})));
 const cage=fire(a,1);
 assert.deepEqual(cage.map(q=>q.radius),[314,201,88]);assert.ok(!insideCast(cage[0],p));
 assert.equal(fire(a,2).length,3);
 strike(a);assert.match(sunLabel(m),/0 \/ 3/);
 convoy(a);const [moon]=fire(a,0);
 assert.ok(!insideCast(moon,m));p.x=m.x+206;p.y=m.y;p.inv=0;
 const hp=s.hp;tickCasts(g,d.span+dt);assert.ok(s.hp<hp);
 assert.equal(fire(a,1).length,4);assert.ok(insideCast(fire(a,2)[0],m));
});
test("曦羽 · 巨额伤害不跳幕，破核首胜解锁云羽与寄信，重战不给第二份首胜礼",()=>{
 const a=scene(),{s,b,g,events}=a;
 const start=s.isles.tokens;
 for(let i=1;i<=2;i++){
  strike(a);assert.equal(a.m.phase,2);strike(a);convoy(a);
  strike(a);tickDuel(g,.52);
  assert.equal(g.duel,null);assert.equal(b.wins,i);
  assert.equal(s.isles.tokens,start+12);assert.ok(s.isles.delivered);
  assert.equal(startSun(g),false);
  const r=events.filter(e=>e[0]==="sun220").at(-1)[1];
  assert.equal(r.first,i===1);
  if(i===1){
   assert.match(sunPanel(s,r),/云羽/);
   assert.ok(sunAction(s,"sky"));assert.equal(b.recruited,false);
   assert.ok(startSun(g));a.m=g.duel.lord;a.d=a.m.duel;
  }else assert.ok(sunAction(s,"stay"));
 }
 assert.equal(s.sky.battle.sun.follow,true);
});
test("天穹王座 · 失败回到战前，未发放奖励",()=>{
 const a=scene(),{s,b,g,events}=a;
 g.ko=true;s.hp=0;assert.ok(retreatSun(g));
 assert.equal(events.at(-1)[1].outcome,"loss");assert.equal(s.hp,stats(s).max);
 assert.equal(b.wins,0);assert.equal(s.isles.delivered,false);assert.ok(startSun(g));
});
test("海天同行 · 必须两位伙伴均已解锁，野外合击、离队、追随、退出副本",()=>{
 const s=fresh(),g=new Game(s,()=>{});g.load(1);g.mobs.length=0;
 g.p.x=752;g.p.y=480;g.p.energy=0;s.sky.battle.sun.wins=1;
 assert.ok(sunAction(s,"stay"));assert.ok(sunAllowed(g));
 const st=stats(s),m=g.spawn(0,815,502,{noMutate:true}),q=g.spawn(0,874,503,{noMutate:true});
 m.hp=m.max=q.hp=q.max=3500;
 const tick=n=>{for(let i=0;i<n;i++){g.time+=dt;tideFollow(g,dt,st);}};
 tick(248);assert.ok(m.hp<3500&&!g.sunAlly.joint);assert.equal(q.hp,3500);
 Object.assign(s.sky.battle.tide,{wins:1,choice:1,recruited:true});
 assert.match(sunPanel(s),/递出两枚海螺/);assert.ok(sunAction(s,"truce"));
 tick(754);assert.ok(g.sunAlly.joint);assert.ok(q.hp<3500);assert.equal(g.p.energy,12);
 assert.ok(sunAction(s,"pair"));tick(1);assert.equal(g.sunAlly,null);assert.equal(g.tideAlly,null);
 assert.ok(sunAction(s,"pair"));tick(1);assert.ok(g.sunAlly&&g.tideAlly);
 g.duel={};tick(1);assert.equal(g.sunAlly,null);assert.equal(g.tideAlly,null);
 const w={s,p:{x:490,y:604,face:1,layer:1}};
 roadAlly(w,dt);assert.ok(w.sunAlly&&w.tideAlly);
 assert.notEqual(w.sunAlly.x,w.tideAlly.x);
});
test("天穹王座 · 120Hz 固定步长，仅用战斗指令和移动通关四幕",t=>{
 let seed=220;
 t.mock.method(Math,"random",()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296));
 const s=fresh();s.isles.open=s.isles.room=6;
 const g=new Game(s);g.load(0);assert.ok(startSun(g));
 const {lord:m}=g.duel,p=g.p,moves=new Set();
 const low=stats(s).max*.5;
 for(let i=0;i<120*120&&!g.ko&&g.duel;i++){
   const d=m.duel,riding=m.phase===3;
   const dx=(riding?d.toX:m.x)-p.x,dy=(riding?d.toY:m.y)-p.y,n=Math.hypot(dx,dy)||1;
   const dir={x:n>65?dx/n:0,y:n>65?dy/n:0,attack:!riding};
   if(i%6===0){
     const warn=g.echo2.casts.some(q=>q.life>0&&q.life<.10&&q.delay<=0&&!q.done&&insideCast(q,p));
     if(warn&&p.inv<=0&&!p.shield){if(!g.command("guard"))g.command("dash",dir);}
     else if(s.hp<low&&s.potions)g.command("heal");
     else if(!riding&&m.broken)g.command("execute");
     else if(!riding&&(!p.skill||p.energy>=100))g.command("skill",dir);
   }
   g.tick(dt,dir);
   if(d.move)moves.add(d.move);
 }
 assert.equal(s.sky.battle.sun.wins,1,JSON.stringify([m.phase,m.hp,s.hp,...moves]));
 assert.ok(s.hp>0&&!g.ko);
 for(const key of ["lance","pin","sweep","storm","cage","fan","pursuit","eclipse","flare","corona"])assert.ok(moves.has(key),key);
});
