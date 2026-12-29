import test from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {fresh,parseSave,stats} from "../js/story.js";
import {walk} from "../js/world.js";
import {prepareOutfit,setMirrorLook} from "../js/wardrobe.js";
import {aimHunt,huntZone,huntState,huntLabel,huntPanel,scaleTreat} from "../js/eclipse218.js";
import {startHunt,retreatHunt,tickDuel,duelAI,abandonDuel} from "../js/duel2.js";
import {cancelCasts,tickCasts,insideCast} from "../js/duel2Lords.js";
import {beginFusion,advanceFusion} from "../js/pact218.js";
const dt=1/120;
function hunt(zone=0){
 const events=[],s=fresh();
 const g=new Game(s,(type,...args)=>events.push([type,...args]));
 g.load(zone);g.mobs.length=0;g.queue.push({at:g.time+5});
 const mobs=g.mobs,queue=g.queue,x=g.p.x,y=g.p.y;
 assert.equal(startHunt(g),true);
 const m=g.duel.lord;
 return {s,g,m,d:m.duel,p:g.p,b:s.sky.battle.eclipse,events,mobs,queue,x,y};
}
function advance({g,m}){
 m.stun=m.phaseInv=m.broken=0;
 g.damage(m,1e8,false,"burn");
}
function issue({g,m},step=0){
 cancelCasts(g,m);
 Object.assign(m,{phaseInv:0,stun:0,broken:0});
 m.duel.step=step;m.duel.timer=0;
 duelAI(g,m,dt);
 return g.echo2.casts.filter(q=>q.life>0);
}
test("龙眠深渊 · 跨场景进出不丢居民、怪物与延迟队列，不结算未完成战斗",()=>{
 for(const z of [0,1,2,3,4,5,6,7,8,9,10,11,12]){
   const {g,s,m,b,p,x,y,mobs,queue}=hunt(z);
   assert.ok(huntZone(g));assert.equal(startHunt(g),false);
   assert.ok(walk(z,m.x,m.y)&&walk(z,p.x,p.y),String(z));
   assert.equal(s.zone,z);assert.equal(m.type,8);
   for(let i=0;i<100;i++)g.tick(dt,{});
   assert.ok(abandonDuel(g));assert.equal(retreatHunt(g),false);
   assert.deepEqual([p.x,p.y],[x,y]);
   assert.equal(g.mobs,mobs);assert.equal(g.queue,queue);
   assert.ok(Math.abs(g.queue[0].at-g.time-5)<1e-5);
   assert.deepEqual(b,huntState());assert.equal(g.duel,null);
 }
});
test("碎星咬、扫尾、扑袭使用实际锁点，破角缩短攻击范围，场外不扣血",()=>{
 const h=hunt(),{g,m,p,d}=h;
 Object.assign(p,{x:m.x-142,y:m.y,inv:0});
 const [fang]=issue(h);
 assert.equal(d.move,"bite");assert.ok(insideCast(fang,p));
 const reach=fang.radius,oldX=fang.x,hp=g.s.hp;
 p.y+=80;tickCasts(g,d.span+dt);
 assert.equal(p.x,m.x-142);assert.equal(fang.x,oldX);assert.equal(g.s.hp,hp);
 const [tail]=issue(h,1);
 assert.equal(d.move,"tail");assert.ok(!insideCast(tail,m)&&insideCast(tail,p));
 const [jump]=issue(h,2);assert.ok(insideCast(jump,p));
 for(let n=0;n<144;n++)duelAI(g,m,dt);
 assert.equal(d.height,0);assert.equal(m.x,p.x);assert.equal(m.y,p.y);
 g.damage(m,Math.ceil(m.max*.1),false,"charge");
 assert.equal(d.wounds[0],0);assert.equal(d.aim,1);
 assert.ok(issue(h)[0].radius<reach);
});
test("展翼与吞月两次锁血，折翼取消飞行及分裂龙息，破核后解除月蚀",()=>{
 const h=hunt(),{g,m,d}=h;
 advance(h);assert.equal(m.phase,2);assert.ok(m.hp>0);
 const hp=m.hp;g.damage(m,1e9,true,"pet");assert.equal(m.hp,hp);
 const rays=issue(h,0);assert.equal(rays.length,3);
 for(let n=0;n<95;n++)duelAI(g,m,dt);
 assert.ok(d.height>.7);
 assert.equal(aimHunt(m,2),false);
 assert.equal(d.aim,1);g.damage(m,Math.ceil(m.max*.1),false,"charge");
 assert.equal(d.wounds[1],0);assert.equal(d.cast,0);assert.equal(issue(h).length,1);
 issue(h,1);assert.equal(d.move,"lunge");
 advance(h);assert.equal(m.phase,3);assert.equal(d.aim,2);
 const [ring,pool]=issue(h);
 assert.equal(d.move,"umbra");
 assert.ok(!insideCast(ring,g.p));assert.ok(insideCast(pool,g.p));assert.ok(pool.delay>0);
 assert.ok(insideCast(ring,{x:g.p.x+240,y:g.p.y}));
 for(let i=0;i<132;i++)duelAI(g,m,dt);
 assert.ok(d.moon>.98);
 g.damage(m,Math.ceil(m.max*.1),false,"charge");
 assert.equal(d.wounds[2],0);
 for(let i=0;i<145;i++)duelAI(g,m,dt);
 assert.equal(d.moon,0);issue(h);assert.equal(d.move,"tail");
});
test("回月反击 · 只有完美闪避开启破坏窗口，伙伴追击不消耗它，普攻只触发一次",()=>{
 for(const mode of ["dash","walk","invincible","expire"]){
   const h=hunt(),{p,g,d,m}=h;
   Object.assign(p,{x:m.x-96,y:m.y,dash:mode==="invincible"?0:.15,inv:.24,buff:0});
   issue(h);
   if(mode==="walk")p.y+=132;
   tickCasts(g,d.span+dt);
   const good=mode==="dash"||mode==="expire";
   assert.equal(d.retaliate>0,good);
   if(good)assert.match(huntLabel(m),/回月/);
   g.damage(m,2,false,"pet");
   assert.equal(d.retaliate>0,good);
   if(mode==="expire")for(let i=0;i<212;i++)duelAI(g,m,dt);
   g.damage(m,1,false,"sword");g.damage(m,1,false,"sword");
   assert.equal(g.duel.counters,mode==="dash"?1:0);
   assert.equal(d.wounds[0]===0,mode==="dash");
 }
});
test("灵兽合体技与处决沿用古龙分幕保护，撤退不会在下一场触发残留伤害",()=>{
 const h=hunt(),{g,m,s}=h;
 const q=s.spirits;
 q.active=2;q.pack[2].owned=true;q.resonance=100;
 const st=stats(s);assert.ok(beginFusion(g,{...st,atk:1e8}));
 for(let i=0;i<320;i++)advanceFusion(g,dt);
 assert.equal(m.phase,2);assert.ok(m.hp>0);
 m.phaseInv=0;g.damage(m,1e7,true,"execute");
 assert.equal(m.phase,3);assert.ok(m.hp>0);
 g.shield218=500;g.guard218=6;
 assert.equal(abandonDuel(g),true);
 assert.equal(g.fusion218,null);assert.equal(g.shield218,0);
 assert.ok(g.echo2.casts.every(q=>!q.life));
});
test("古龙败北后可重试，奖品只结一次，月鳞能用于成长而不修改其他灵兽",()=>{
 const h=hunt(),{g,b,p,s,events}=h;
 p.inv=0;g.hurt(999999,h.m);
 assert.ok(g.ko);assert.equal(retreatHunt(g),true);assert.equal(b.wins,0);
 assert.equal(g.s.hp,stats(s).max);assert.ok(!g.ko);
 assert.equal(startHunt(g),true);
 const m=g.duel.lord;
 for(let i=0;i<3;i++){
   m.phaseInv=m.stun=m.broken=0;
   g.damage(m,1e9,true,"charge");
 }
 assert.equal(tickDuel(g,75.62),true);assert.equal(tickDuel(g,dt),false);
 assert.equal(b.wins,1);assert.equal(b.best,7562);assert.equal(b.scales,4);
 assert.ok(s.gear.bag.some(it=>it.rarity===5&&it.name==="蚀月龙心"&&it.locked));
 assert.deepEqual(events.filter(e=>e[0]==="eclipse218").map(e=>e[1].outcome),["loss","win"]);
 assert.equal(scaleTreat(s),false);
 s.spirits.active=1;Object.assign(s.spirits.pack[1],{owned:true,xp:38});
 assert.equal(scaleTreat(s),true);assert.equal(b.scales,3);assert.equal(s.spirits.pack[1].xp,58);
 b.worn=true;
 const restored=parseSave(JSON.stringify(s));
 assert.deepEqual(restored.sky.battle.eclipse,b);
 assert.match(huntPanel(restored),/收起月蚀龙翼/);
 setMirrorLook(null,restored);
 assert.equal(restored.sky.battle.eclipse.worn,true);
 prepareOutfit(null,restored.life.outfit,restored.sky);
 assert.equal(restored.sky.battle.eclipse.worn,false);
 delete s.sky.battle.eclipse;
 assert.deepEqual(parseSave(JSON.stringify(s)).sky.battle.eclipse,huntState());
 assert.deepEqual(huntState({wins:-1,worn:true,scales:1e50,best:15}),huntState());
});
test("持续追砍不会让古龙永远停在第一招，真实 120 Hz 步长下能施放扫尾与扑袭",()=>{
 const s=fresh();s.level=40;
 const g=new Game(s);
 g.load(0);assert.ok(startHunt(g));
 const {lord:m}=g.duel,seen=new Set();
 for(let i=0;i<14*120&&!g.ko;i++){
   const dx=m.x-g.p.x,dy=m.y-g.p.y,n=Math.hypot(dx,dy)||1;
   g.tick(dt,{x:n>89?dx/n:0,y:n>89?dy/n:0,attack:true});
   seen.add(m.duel.move);
 }
 assert.ok(m.hp<m.max);
 assert.ok(s.hp<stats(s).max);
 for(const key of ["bite","tail","lunge"])assert.ok(seen.has(key),key);
});
