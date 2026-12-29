import test from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {fresh,parseSave,stats} from "../js/story.js";
import {walk} from "../js/world.js";
import {prepareOutfit,setMirrorLook} from "../js/wardrobe.js";
import {tideAction,tideState,tideZone,tideLabel,tidePanel} from "../js/tideBoss219.js";
import {startTide,retreatTide,tickDuel,duelAI,abandonDuel} from "../js/duel2.js";
import {cancelCasts,tickCasts,insideCast} from "../js/duel2Lords.js";
const dt=1/120;
function scene(zone=0){
 const s=fresh(),evt=[],g=new Game(s,(...a)=>evt.push(a));
 g.load(zone);g.queue.push({at:g.time+7});
 const {mobs,queue,p}=g,{x,y}=p;
 assert.equal(startTide(g),false);
 s.sea.open=4;
 assert.ok(startTide(g));
 const m=g.duel.lord;
 return {s,g,m,p,evt,x,y,mobs,queue,b:s.sky.battle.tide,d:m.duel};
}
function advance({g,m}){
 m.phaseInv=m.stun=m.broken=0;
 g.damage(m,1e8,false,"burn");
}
function issue({g,m},step=0){
 cancelCasts(g,m);
 Object.assign(m,{phaseInv:m.phase===4?9999:0,stun:0,broken:0});
 m.duel.step=step;m.duel.timer=0;
 duelAI(g,m,dt);return g.echo2.casts.filter(q=>q.life>0);
}
test("潮声祭坛 · 存档迁移、同行开关与危机中断后的选择",()=>{
 const s=fresh();delete s.sky.battle.tide;
 const old=parseSave(JSON.stringify(s));
 assert.deepEqual(old.sky.battle.tide,tideState());
 assert.deepEqual(tideState({wins:-1,recruited:true,follow:true,worn:true,choice:1}),tideState());
 assert.equal(tideAction(old,"rescue"),false);assert.equal(tideAction(old,"wear"),false);
 old.sky.battle.tide.wins=1;
 const c=parseSave(JSON.stringify(old));assert.match(tidePanel(c),/伸手救下她/);
 assert.ok(tideAction(c,"rescue"));assert.equal(tideAction(c,"rest"),false);
 const d=parseSave(JSON.stringify(c));
 assert.ok(d.sky.battle.tide.recruited&&d.sky.battle.tide.follow);
 assert.ok(tideAction(d,"follow"));assert.equal(d.sky.battle.tide.follow,false);
 d.sky.battle.eclipse.worn=true;d.soundscape.mirror.worn=true;
 assert.ok(tideAction(d,"wear"));
 assert.equal(d.sky.battle.eclipse.worn||d.soundscape.mirror.worn,false);
 setMirrorLook({},d);assert.ok(d.sky.battle.tide.worn);
 prepareOutfit({},d.life.outfit,d.sky);assert.equal(d.sky.battle.tide.worn,false);
});
test("沧海龙姬 · 原野任意入口均可达四柱，撤退不丢原地图和队列",()=>{
 for(let z=0;z<13;z++){
   const q=scene(z),{g,m,p,b,mobs,queue,x,y}=q;
   assert.ok(tideZone(g));assert.equal(startTide(g),false);
   assert.ok(walk(z,m.x,m.y)&&walk(z,p.x,p.y),String(z));
   for(let i=0;i<90;i++)g.tick(dt,{});
   for(let i=0;i<3;i++)advance(q);
   assert.equal(m.phase,4);assert.equal(m.duel.links,4);
   for(const o of g.mobs)assert.ok(walk(z,o.x,o.y),[z,o.x,o.y].join("/"));
   assert.ok(abandonDuel(g));assert.equal(retreatTide(g),false);
   assert.deepEqual([p.x,p.y],[x,y]);
   assert.equal(g.mobs,mobs);assert.equal(g.queue,queue);
   assert.ok(Math.abs(g.queue.at(-1).at-g.time-7)<1e-5);
   assert.deepEqual(b,tideState());assert.equal(g.duel,null);
 }
});
test("龙姬 · 三联斩、水镜与位移取锁定点，真实碰撞和预警一致",()=>{
 const q=scene(),{g,m,d,p}=q;
 assert.equal(issue(q).length,3);
 const mirror=issue(q,1);
 assert.equal(mirror.length,3);assert.equal(d.shadows.length,3);
 assert.ok(mirror.every(r=>insideCast(r,p)));
 const [dash]=issue(q,2);
 assert.equal(d.shadows.length,0);assert.ok(insideCast(dash,p));
 const [x,y]=[p.x,p.y];p.x+=300;p.y+=300;
 for(let i=0;i<100;i++)duelAI(g,m,dt);
 assert.ok(Math.hypot(m.x-x,m.y-y)<105);assert.ok(walk(0,m.x,m.y));
 assert.equal(p.x,x+300);assert.equal(p.y,y+300);
});
test("龙姬 · 海啸分段，冰晶减速，召兽有上限，海眼随涨潮收缩",()=>{
 const q=scene(),{m,g,p,d,s}=q;advance(q);
 assert.deepEqual(issue(q).map(x=>x.delay),[0,.25,.5,.75,1]);
 const [prison,shell]=issue(q,1);
 assert.ok(insideCast(prison,p));assert.equal(insideCast(shell,p),false);
 p.inv=0;const hp=s.hp;tickCasts(g,d.span+dt);
 assert.ok(s.hp<hp&&p.slow>0);
 issue(q,2);issue(q,2);
 const calves=g.mobs.filter(o=>o.duel?.beast219);assert.equal(calves.length,2);
 advance(q);assert.ok(calves.every(o=>o.hp===0));
 const [flood]=issue(q);assert.ok(!insideCast(flood,m));
 const limit=flood.inner;
 for(let j=0;j<1500;j++)duelAI(g,m,dt);
 assert.equal(d.water,1);assert.ok(issue(q)[0].inner<limit);
 assert.match(tideLabel(m),/贴近龙身/);
});
test("龙姬 · 巨额伤害不跳幕，四柱尽碎才结算一次，暂离可重选结局",()=>{
 const q=scene(),{g,b,m,s,d,evt}=q;
 for(let i=0;i<3;i++){advance(q);assert.equal(m.phase,i+2);}
 const hp=m.hp;g.damage(m,1e8,false,"burn");assert.equal(hp,m.hp);
 const posts=g.mobs.filter(o=>o.duel?.seal219);assert.equal(posts.length,4);
 for(let i=0;i<4;i++){
   g.damage(posts[i],1e8,false,"burn");g.damage(posts[i],1e8,false,"burn");
   assert.equal(d.links,3-i);
   tickDuel(g,.5);assert.equal(b.wins,i===3?1:0);
 }
 assert.equal(g.duel,null);assert.equal(s.hp,stats(s).max);
 assert.equal(s.gear.depth.wins,1);assert.equal(s.gear.depth.scales,3);
 const report=evt.find(a=>a[0]==="tide219")[1];assert.match(report.loot,/沧海遗梦/);
 assert.match(tidePanel(s,report),/海神礼装/);
 assert.equal(startTide(g),false);assert.ok(tideAction(s,"rest"));
 assert.equal(b.recruited,false);assert.ok(startTide(g));
 assert.equal(b.choice,2);assert.ok(retreatTide(g));assert.equal(b.wins,1);
});

import {tideFollow,roadAlly,allyAllowed} from "../js/tideAlly219.js";
function recruit(){
 const s=fresh(),g=new Game(s,()=>{});
 g.load(1);g.mobs.length=0;
 g.p.x=752;g.p.y=480;
 const m=g.spawn(0,815,502,{noMutate:true});m.hp=m.max=800;
 const st=stats(s),b=s.sky.battle.tide;b.wins=1;
 const advance=n=>{for(let i=0;i<n;i++){g.time+=dt;tideFollow(g,dt,st);}};
 assert.ok(tideAction(s,"rescue"));
 return {s,g,b,st,m,advance};
}
test("龙姬同行 · 回潮剑命中、鲛珠救急，守住冷却且不可越界攻击",()=>{
 const {g,s,m,advance,st}=recruit();
 advance(91);assert.equal(g.tideAlly.target,m);
 const hp=m.hp;advance(80);assert.ok(m.hp<hp&&m.slow>0);
 const hit=m.hp;advance(429);assert.equal(m.hp,hit);
 s.hp=15;
 advance(120);assert.equal(s.hp,15+Math.round(st.max*.08));
 advance(444);assert.equal(s.hp,15+Math.round(st.max*.08));
 m.x=-12;const last=m.hp;
 advance(850);assert.equal(m.hp,last);
});
test("龙姬同行 · 突然切图、关闭、进入挑战不残留攻击，传送重置位置",()=>{
 const {g,s,b,m,advance}=recruit();
 advance(97);assert.ok(g.tideAlly.cast>0);
 const hp=m.hp;
 g.duel={};advance(110);assert.equal(g.tideAlly,null);assert.equal(m.hp,hp);
 g.duel=null;
 for(const k of ["arena","trial","nian","run199","evoTrial","room2","traverse2","parade","ko"]){
   g[k]=true;assert.equal(allyAllowed(g),false,k);g[k]=null;
 }
 assert.ok(allyAllowed(g));
 const w={s,p:{x:310,y:570,face:1,layer:0}};
 roadAlly(w,dt);const a=w.tideAlly;
 w.p.x=1392;w.p.layer=1;
 roadAlly(w,dt);assert.notEqual(w.tideAlly,a);assert.equal(w.tideAlly.layer,1);
 b.follow=false;roadAlly(w,dt);advance(60);
 assert.equal(w.tideAlly,null);assert.equal(g.tideAlly,null);
});
test("龙姬 · 海眼内侧安全区获得回潮反击，外圈承伤且无反击",()=>{
 const q=scene(),{g,m,p,d,s}=q;
 advance(q);advance(q);
 const [flood]=issue(q,0);
 p.x=flood.x;p.y=flood.y;p.inv=p.energy=0;
 const hp=s.hp;
 tickCasts(g,d.span+dt);assert.equal(s.hp,hp);assert.equal(p.energy,16);
 assert.ok(m.finisherWindow>1);assert.ok(d.timer>=m.finisherWindow);
 m.finisherWindow=0;issue(q,2);
 p.x+=230;p.inv=0;
 tickCasts(g,d.span+dt);assert.ok(s.hp<hp);assert.equal(m.finisherWindow,0);
});
test("沧海龙姬 · 实际 120 Hz 步长，仅战斗指令可过四幕并看见全部九式",t=>{
 let seed=219;
 t.mock.method(Math,"random",()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296));
 const s=fresh();s.sea.open=4;
 const g=new Game(s);
 g.load(0);assert.ok(startTide(g));
 const {lord:m}=g.duel,p=g.p,moves=new Set();
 const low=stats(s).max*.5;
 for(let i=0;i<120*120&&!g.ko&&g.duel;i++){
   const o=(m.phase===4?g.goal():m)||m;
   const dx=o.x-p.x,dy=o.y-p.y,n=Math.hypot(dx,dy)||1;
   const dir={x:n>69?dx/n:0,y:n>69?dy/n:0,attack:true};
   if(i%6===0){
     const warn=g.echo2.casts.some(q=>q.life>0&&q.life<.10&&q.delay<=0&&!q.done&&insideCast(q,p));
     if(warn&&p.inv<=0&&!p.shield){if(!g.command("guard"))g.command("dash",dir);}
     else if(s.hp<low&&s.potions)g.command("heal");
     else if(m.broken)g.command("execute");
     else if(!p.skill||p.energy>=100)g.command("skill",dir);
   }
   g.tick(dt,dir);
   if(m.duel.move)moves.add(m.duel.move);
 }
 assert.equal(s.sky.battle.tide.wins,1);assert.ok(s.hp>0&&!g.ko);
 for(const key of ["blade","mirror","dart","tsunami","ice","beasts","flood","breath","chains"])assert.ok(moves.has(key),key);
});
