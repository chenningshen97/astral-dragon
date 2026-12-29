import test from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {FIXED_DT as dt} from "../js/perf.js";
import {fresh,parseSave,stats,backupKey,needsMigration,preserveOriginal} from "../js/story.js";
import {spiritState,spiritAction,advanceTravel} from "../js/spirits217.js";
import {visitSpirit,spiritStep,castSpirit} from "../js/spiritAI217.js";
import {wear,gainBond,protect,defend,beginFusion,UNIONS} from "../js/pact218.js";
import {shore218,impulse218,Field218} from "../js/field218.js";

function play(id=0){
 const s=fresh(),g=new Game(s);
 s.stage=4;g.load(1);spiritAction(s,id,"pact");
 s.spirits.auto=false;
 const m=g.mobs[0];g.mobs.length=1;
 m.hp=m.max=100000;m.x=g.p.x+90;m.y=g.p.y;m.stun=5;
 spiritStep(g,dt,{weather:"clear"},stats(s));
 return g;
}

test("2.1.7 migration keeps XP, HP, previous backup, per-slot progression and all new defaults",()=>{
 const g=play(2),s=g.s;
 s.spirits.pack[2].xp=191;
 delete s.spirits.gear;delete s.ancient;delete s.cottage.refuge;delete s.sky.battle.eclipse;
 delete s.spirits.pack[2].mood;delete s.spirits.pack[2].gear;
 const raw=JSON.stringify(s),name=backupKey(1),kv=new Map([[name,"older"]]);
 const db={getItem:k=>kv.get(k)??null,setItem:(k,v)=>kv.set(k,v)};
 assert.ok(needsMigration(raw));preserveOriginal(db,1,raw);preserveOriginal(db,1,raw);
 assert.equal(kv.size,2);assert.equal(kv.get(name),"older");assert.equal(kv.get(name+".pre218"),raw);
 const v=parseSave(raw);
 assert.equal(v.spirits.active,2);assert.equal(v.spirits.pack[2].xp,191);assert.equal(v.spirits.pack[2].mood,3);
 assert.equal(v.hp,s.hp);assert.equal(v.ancient.caches,0);assert.equal(v.cottage.refuge.beds.length,4);
 assert.equal(v.sky.battle.eclipse.scales,0);assert.equal(needsMigration(JSON.stringify(v)),false);
});
test("Imported loadout cannot enable unearned pieces or out-of-range resonance",()=>{
 const q=spiritState({pack:[{owned:true,gear:15,mood:7},{gear:15}],gear:[true,1,false,true],active:9,resonance:900,ward:Infinity});
 assert.equal(q.pack[0].gear,9);assert.equal(q.pack[1].gear,0);
 assert.equal(q.pack[0].mood,3);assert.equal(q.resonance,100);assert.equal(q.active,-1);assert.equal(q.ward,0);
});
test("One collar purchase, free re-equips and shared unlocks with separate loadouts",()=>{
 const g=play(),s=g.s,q=s.spirits;
 s.ore=7;wear(s,0,1);assert.equal(s.ore,7);assert.equal(q.pack[0].gear,1);
 s.ore=19;wear(s,0,1);wear(s,0,1);wear(s,0,1);
 assert.equal(s.ore,11);assert.equal(q.pack[0].gear,3);
 assert.ok(castSpirit(g,true));assert.equal(q.cd,8.1);
 s.sky.battle.eclipse.scales=1;wear(s,0,3);assert.equal(s.sky.battle.eclipse.scales,0);
 q.pack[0].xp=102;spiritAction(s,1,"pact");wear(s,1,1);assert.equal(s.ore,11);
 assert.equal(q.pack[1].gear,3);assert.equal(q.pack[0].gear,11);
 assert.deepEqual(parseSave(JSON.stringify(s)).spirits,q);
});
test("Charge rejects passive ticks and simultaneous hits, rewards evasions, and stops at 100",()=>{
 const g=play(),q=g.s.spirits;
 gainBond(g,"burn");assert.equal(q.resonance,0);
 gainBond(g,"sword");gainBond(g,"sword");assert.equal(q.resonance,9);
 gainBond(g,"perfect");assert.equal(q.resonance,31);
 for(let i=0;i<18;i++)g.tick(dt);
 gainBond(g,"sword",true);assert.equal(q.resonance,43);
 for(let i=0;i<5;i++)gainBond(g,"parry");
 assert.equal(q.resonance,100);
});
test("Bond is not spent while airborne, at an invulnerable target, out of range or in a trial",()=>{
 const g=play(),q=g.s.spirits,st=stats(g.s),m=g.mobs[0];
 q.resonance=100;
 g.p.flying=true;assert.equal(beginFusion(g,st),false);g.p.flying=false;
 m.phaseInv=1;assert.equal(beginFusion(g,st),false);m.phaseInv=0;
 m.x=g.p.x+500;assert.equal(beginFusion(g,st),false);m.x=g.p.x-128;
 g.trial=true;assert.equal(beginFusion(g,st),false);g.trial=null;
 assert.equal(q.resonance,100);assert.ok(beginFusion(g,st));assert.equal(g.fusion218.dir,-1);
 assert.equal(beginFusion(g,st),false);assert.equal(q.resonance,0);
});
for(const [i,u] of UNIONS.entries())test(u.name+" full / short cut share exact hit order, effect and freeze semantics",()=>{
 function run(short){
  const g=play(i),s=g.s,q=s.spirits,m=g.mobs[0],st=stats(s);
  const distant={...m,x:m.x+u.radius+1};
  g.mobs.push(distant);
  s.hp=Math.floor(st.max*.6);const hp=s.hp;q.resonance=100;
  const logs=[],hits=[];
  g.emit=(k,...a)=>{if(k==="duet218")logs.push(a[1]);};
  const damage=g.damage.bind(g);
  g.damage=(o,d,c,src,l,meta)=>{hits.push(meta.spiritForce);return damage(o,d,c,src,l,meta);};
  const start=g.time;
  assert.ok(beginFusion(g,st,short));assert.equal(g.command("dash"),false);
  let n=0;
  while(g.fusion218&&n<390){g.tick(dt,{x:1});n++;}
  assert.equal(g.fusion218,null);assert.ok(Math.abs(n*dt-(short?1.03:2.55))<=dt+.00001);
  assert.equal(g.time,start);assert.equal(m.stun,5);assert.equal(q.resonance,0);
  assert.deepEqual(logs,[-1,...u.hits.map((_,k)=>k)]);
  assert.deepEqual(hits,u.hits.map(()=>i===1?24:8));
  assert.equal(distant.hp,distant.max);assert.ok(m.hp<m.max);
  if(i===0)assert.ok(m.slow>2);
  if(i===2)assert.equal(s.hp-hp,Math.round(st.max*.09));
  if(i===3){assert.equal(g.guard218,8);assert.equal(g.shield218,Math.round(st.max*.26));}
  assert.ok(g.p.inv>=.25);
  return m.max-m.hp;
 }
 assert.equal(run(false),run(true));
});
test("Low HP rescue absorbs damage only once, survives reload as a cooldown, never revives a KO",()=>{
 const g=play(),s=g.s,q=s.spirits;
 const st={max:1000};s.hp=320;protect(g,st);assert.equal(q.ward,0);
 q.pack[0].gear=4;s.hp=319;protect(g,st);assert.equal(q.ward,40);
 assert.equal(defend(g,75),0);assert.equal(defend(g,120),5);
 protect(g,st);assert.equal(defend(g,120),120);
 assert.equal(parseSave(JSON.stringify(s)).spirits.ward,40);
 advanceTravel(s,40,0);s.hp=0;protect(g,st);assert.equal(q.ward,0);
});
test("Treasure and mood change follower behaviour. No warps credited as walking XP",()=>{
 const w={s:play().s,p:{x:310,y:445,face:1},sky:{weather:"clear",night:false}};
 const v=w.s.spirits.pack[0];
 v.mood=3;for(let i=0;i<180;i++)visitSpirit(w,dt,1);
 assert.equal(w.spirit.kind,"stroke");
 w.treasure218={x:100,y:445};visitSpirit(w,dt,1);assert.equal(w.spirit.kind,"find");
 w.treasure218=null;v.mood=2;for(let i=0;i<300;i++)visitSpirit(w,dt,1);
 assert.equal(w.spirit.kind,"watch");
 w.p.x=1031;visitSpirit(w,dt,1);assert.equal(v.travel,0);
});
test("Motion and water joints are distance based, reject teleports and respect dry piers",()=>{
 assert.equal(shore218(3,1000,430),false);assert.equal(shore218(3,1000,600),true);
 const j={lagX:0,lagY:0},p={x:90,y:22,face:1,vx:350,vy:0};
 impulse218(j,p,dt);assert.ok(j.dragX<0);
 for(let i=0;i<120;i++)impulse218(j,p,dt);
 p.vx=0;impulse218(j,p,dt);assert.ok(j.dragX>.8);
 const f=new Field218(),pool=f.rings;
 f.step(3,p,true,dt);p.x+=500;f.step(3,p,true,dt);assert.equal(f.slot,0);
 for(let i=0;i<30;i++){p.x++;f.step(3,p,true,dt);}
 assert.equal(f.slot,1);assert.ok(pool[2]>.6);
 f.step(0,p,false,dt);assert.equal(f.rings,pool);assert.equal(pool[2],0);
});
