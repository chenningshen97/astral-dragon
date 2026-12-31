import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {Game} from "../js/engine.js";
import {fresh,parseSave,stats,backupKey,preserveOriginal,needsMigration} from "../js/story.js";
import {skills241,rank241,level241,branch241,choose241,school241} from "../js/flowData241.js";
import {flowStop241} from "../js/vfx.js";
import {book241} from "../js/flowHud241.js";
import {weaponKeys241 as keys} from "../js/input.js";
import {FIXED_DT as dt} from "../js/perf.js";
const idle={x:0,y:0,attack:false};
function step(g,n){for(let j=0;j<n;j++)g.tick(dt,idle);}
function trial(w=0){
 const g=new Game(fresh());g.spar("dummy");
 if(w)g.command("weapon"+w);
 return g;
}
function use(g,letter,n){
 g.command(keys["Key"+letter]);
 step(g,n);
}
test("U I O L / J K Y layout, 24 different arts actually hit, cool independently and do not award mastery in practice",()=>{
 const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
 assert.equal(new Set(skills241.map(q=>q.name)).size,24);
 assert.deepEqual([..."UIOLJKY"].map(l=>keys["Key"+l]),["flow0","flow1","flow2","flow3","attack","skill","execute"]);
 for(const k of ["G","X","N","R"])assert.equal(keys["Key"+k],undefined);
 assert.doesNotMatch(html,/data-game="(guard|frost|pierce|avatar|breath|partnerCombo)"/);
 const img=readFileSync(new URL("../art/arts241.webp",import.meta.url));
 assert.equal(img.toString("ascii",8,12),"WEBP");
 assert.ok(img.length>200000);
 for(const q of skills241){
  const g=trial(q.w),f=g.flow241,saved=JSON.stringify(g.s.forge217);
  assert.match(book241(g.s,q.w,(_,k)=>k,true),new RegExp(q.name));
  const name="flow"+q.slot;
  assert.ok(g.command(name),q.name);
  assert.equal(f.cast.id,q.id);
  assert.equal(f.cd[q.id],q.cd);
  assert.equal(f.cd.filter(x=>x>0).length,1);
  assert.equal(g.command(name),false);
  step(g,Math.ceil((q.duration+(q.id===23?1.41:0))/dt)+3);
  assert.ok(g.arena.stats.totalDamage>0,q.name);
  assert.equal(f.cast,null,q.name);
  assert.equal(f.echo?.hits,q.hits.length);
  assert.ok(f.cd[q.id]>0);
  assert.equal(JSON.stringify(g.s.forge217),saved);
 }
});
test("switching weapons cannot erase cooldowns or a transferred burn",()=>{
 const g=trial(3);
 use(g,"U",59);
 const f=g.flow241,before=g.arena.stats.totalDamage;
 g.command("weapon5");step(g,76);
 assert.equal(g.p.ars.weapon,5);
 assert.ok(g.arena.stats.totalDamage>before);
 assert.ok(f.cd[12]>0&&f.cd[20]===0);
 g.command("weapon3");
 assert.equal(g.command("flow0"),false);
 step(g,240);
 assert.equal(g.command("flow0"),true);
 g.resetArenaPosition();
 assert.equal(g.flow241.cast,null);
 assert.ok(g.flow241.cd.every(t=>!t));
});
test("K across six forms retains normal/full casts, 15% longer cooldown, 35% stronger initial strike and shared lock",()=>{
 for(let w=0;w<6;w++){
  const g=trial(w),s=stats(g.s);
  g.p.energy=0;g.command("skill");
  assert.ok(Math.abs(g.p.skill-1.15*s.cool)<1e-9);
  if(w)assert.equal(g.p.ars.skill.dmg,1.35*s.atk*s.power);
  else{step(g,20);assert.equal(g.arena.stats.totalDamage,Math.round(s.atk*1.35*4.8*s.power));}
  const h=new Game(fresh());h.command("weapon"+w);h.p.energy=100;
  let dmg=0;
  h.mobs=[{x:h.p.x+33,y:h.p.y,hp:999}];h.damage=(_,d)=>{dmg=d};
  h.command("skill");assert.ok(h.p.enhanced);assert.equal(h.p.energy,0);
  h.detonate();assert.equal(dmg,Math.round(s.atk*1.35*8.4*s.power));
  h.p.cast=0;h.p.energy=100;
  assert.equal(h.command("skill"),false);
  h.mobs=[];step(h,Math.ceil(1.15*s.cool/dt)+1);
  assert.equal(h.kLock241,0);
  h.command("skill");assert.equal(h.p.energy,0);
 }
});
test("cast buffer, early commitment, dash recovery and release of queued charged L",()=>{
 let g=trial(0),f=g.flow241;
 use(g,"O",5);g.command("dash",{x:1,y:0});assert.ok(f.cast);
 step(g,20);g.command("dash",{x:1,y:0});assert.ok(!f.cast&&g.p.dash>0);
 g=trial(5);f=g.flow241;use(g,"U",49);
 assert.equal(g.command("flow3"),true);g.command("flowRelease");step(g,20);
 assert.equal(f.cast.id,23);assert.equal(f.cast.holding,false);assert.equal(f.cast.stage,1);
 for(const [ticks,stage] of [[8,1],[84,2],[144,3]]){
  const x=trial(5);use(x,"L",ticks);
  assert.equal(x.arena.stats.totalDamage,0);
  x.command("flowRelease");assert.equal(x.flow241.cast.stage,stage);
 }
 const h=trial(5);use(h,"L",50);h.command("flowAbort");step(h,210);
 assert.equal(h.arena.stats.totalDamage,0);
});
test("spear I opens J air route, boss retains grounded poise instead",()=>{
 const g=trial(2);use(g,"I",40);
 assert.ok(g.mobs[0].launch>0);g.command("attack");assert.equal(g.p.follow,"air");
 const h=trial(2);h.setArenaMode("boss");
 const m=h.mobs[0];m.x=h.p.x+99;m.y=h.p.y;
 use(h,"I",55);
 assert.ok(!(m.launch>0)&&!h.p.follow);
});
test("katana counter credits mirror once, giant sword guard mitigates and powers up",()=>{
 const g=trial();g.startLesson("mirror");assert.equal(g.p.ars.weapon,4);
 g.p.inv=0;use(g,"I",7);g.hurt(20,g.mobs[0]);step(g,15);
 assert.equal(g.arena.lesson.parries,1);assert.equal(g.flow241.meter,2);
 const h=trial(5);use(h,"I",3);
 assert.equal(h.flow241.defend(100,h.mobs[0]),18);
 assert.equal(h.flow241.meter,2);
 assert.ok(flowStop241({form:5,accent241:1,chargeTier:3})>flowStop241({form:1,accent241:1}));
 assert.equal(flowStop241({form:5,accent241:0}),0);
});
test("staff creates three marks on one enemy, consumes them and leaves a storm",()=>{
 const g=trial(3);use(g,"I",80);use(g,"O",114);use(g,"U",60);
 assert.equal(g.flow241.meter,3);assert.equal(g.flow241.markMask,7);
 use(g,"L",79);assert.ok(g.flow241.storm>0);
 assert.equal(g.flow241.meter,0);
});
test("migration preserves history and distinct slots; mastery gates and sanitizes branch selection",()=>{
 const old=fresh();delete old.school241;old.forge217.hits[5]=421;
 const raw=JSON.stringify(old),store=new Map();
 assert.ok(needsMigration(raw));
 const adapter={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 for(let n=1;n<=3;n++){
  store.set(backupKey(n),"older");
  preserveOriginal(adapter,n,raw);
  assert.equal(store.get(backupKey(n)),"older");
  assert.equal(store.get(backupKey(n)+".pre241"),raw);
 }
 const a=parseSave(raw),b=parseSave(raw);
 assert.deepEqual(a.school241,school241());assert.equal(level241(a,5),30);
 assert.equal(choose241(a,0,0,1),false);
 for(let i=0;i<3;i++){
  a.forge217.hits[0]=Math.ceil((rank241[i]-1)**2/2);
  assert.equal(level241(a,0),rank241[i]);
  assert.equal(choose241(a,0,i,2),true);
  assert.equal(branch241(a,0,i),2);assert.equal(branch241(b,0,i),0);
 }
 assert.equal(parseSave(JSON.stringify(a)).school241.paths[0][2],2);
 assert.equal(needsMigration(JSON.stringify(a)),false);
 assert.deepEqual(school241({paths:[[99,"1",-1]]}),school241());
});
test("weapon level 20 spec changes timing and geometry, other slots stay independent",()=>{
 for(let w=0;w<6;w++)for(const v of [1,2]){
  const g=trial(w);g.s.forge217.hits[w]=200;
  choose241(g.s,w,0,1);choose241(g.s,w,1,1);choose241(g.s,w,2,v);
  g.command("flow3");const c=g.flow241.cast;
  assert.equal(c.branch,v);assert.equal(g.flow241.level,21);
  if(!w)assert.equal(c.beats.length,v===1?12:1);
  assert.equal(g.s.school241.paths[(w+1)%6][2],0);
 }
});
