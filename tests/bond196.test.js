import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave,preserveOriginal,backupKey,needsMigration} from "../js/story.js";
import {Game} from "../js/engine.js";
import {followCub} from "../js/nianArt.js";
import {feedCub,finishNian,stageOf} from "../js/nian.js";
import {careState,care,travelCare,pairMult,feeling} from "../js/cubCare.js";
import {PAIR_CD,PAIR_RANGE,PAIR_RADIUS,tickBuddy} from "../js/bond.js";
import {duoFrame,mountFrame,tintCloth,drawRide} from "../js/bondArt.js";
import {FIXED_DT as dt} from "../js/perf.js";

const joined=(bond=90)=>{
  const s=fresh();
  finishNian(s,{won:true,elapsed:32.5});
  s.nian.bond=bond;
  return s;
};
function step(g,n,input={}){
  for(let i=0;i<n;i++){g.tick(dt,input);followCub(g,dt);}
}
const dry={weather:"clear"};

test("1.9.5 自动备份一次，原战绩、亲密和名字完整，旧快照不改写",()=>{
  const s=joined(64),a=s.nian,root=backupKey(2);
  Object.assign(a,{fed:3,name:4,parades:7,best:9,trail:2105,follow:false});
  for(const key of Object.keys(careState({}))) delete a[key];
  const raw=JSON.stringify(s);
  assert.equal(needsMigration(raw),true);
  const db=new Map([[root,"first"],[root+".pre195","previous"]]);
  const store={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
  preserveOriginal(store,2,raw);
  a.bond=85;
  preserveOriginal(store,2,JSON.stringify(s));
  assert.equal(db.get(root+".pre196"),raw);
  assert.equal(db.get(root),"first");
  assert.equal(db.get(root+".pre195"),"previous");
  const saved=parseSave(raw);
  assert.deepEqual(saved.nian,{...careState({}),...a,bond:64});
  assert.equal(needsMigration(JSON.stringify(saved)),false);
  assert.deepEqual(careState({fullness:-1,mood:125,pairCd:Infinity,touchCd:-8,trait:1.5,harvestStep:9}),careState({}));
  assert.equal(fresh().nian.wins,0);
});

test("三种性格有不同偏好，拥抱防连点，外出才消耗饱腹，健康度影响合击",()=>{
  const a=joined().nian,b={...a,trait:1},c={...a,trait:2};
  assert.ok(care(a,"hug")>care(b,"hug"));
  const mood=a.mood;
  care(a,"pet");
  assert.equal(a.mood,mood);
  b.mood=c.mood=55;
  assert.ok(care(b,"play")>care(c,"play"));
  a.fullness=c.fullness=10;
  assert.equal(feeling(a),"肚子咕咕叫");
  care(a,"meal");care(c,"meal");
  assert.ok(c.fullness>a.fullness);
  const low=pairMult(a);
  a.follow=false;
  const safe=a.fullness;
  travelCare(a,3400,true,false);
  assert.equal(a.fullness,safe);
  a.follow=true;
  travelCare(a,20,true,true);
  assert.ok(a.fullness<safe);
  care(a,"treat");care(a,"hug");
  assert.ok(pairMult(a)>low);
  const loaded=parseSave(JSON.stringify({...joined(),nian:a}));
  assert.deepEqual(loaded.nian,a);
  travelCare(a,1e6,true,false);
  assert.equal(a.fullness,0);
  assert.equal(a.mood,0);
});

test("最爱食物解锁知心，满亲密仍能补餐，饱了不误扣仓库",()=>{
  const s=joined(18),a=s.nian,p=s.cottage.pantry;
  p.berry=p.pumpkin=2;
  assert.equal(feedCub(s,0),12);
  assert.equal(stageOf(a),1);
  a.bond=90;a.fullness=40;
  assert.equal(feedCub(s,1),0);
  assert.equal(p.pumpkin,1);
  assert.equal(a.fullness,86);
  feedCub(s,0);
  assert.equal(p.berry,0);
  assert.equal(a.fullness,100);
  feedCub(s,1);
  assert.equal(p.pumpkin,1);
  assert.equal(a.fed,3);
});

test("主动抱抱接触后才算，首次亲密封顶，雨中自动展翼，移动和近敌都能中断",()=>{
  const g=new Game(joined(89)),b=g.p.buddy;
  step(g,1);
  assert.ok(g.cub);
  assert.ok(g.command("cuddle"));
  step(g,65);
  assert.equal(g.cub,null);
  step(g,1,{x:1,y:0});
  assert.equal(b.pose,"");
  assert.equal(g.s.nian.bond,89);
  step(g,100);
  assert.ok(g.command("cuddle"));
  step(g,110);
  assert.equal(g.s.nian.bond,90);
  assert.ok(g.s.nian.petted);
  step(g,410);
  assert.equal(b.pose,"");
  const rain=new Game(joined());
  rain.s.clock=66;
  step(rain,270);
  assert.equal(rain.p.buddy.pose,"");
  step(rain,15);
  assert.equal(rain.p.buddy.pose,"cover");
  const m=rain.spawn(0,rain.p.x+155,rain.p.y);
  step(rain,1);
  assert.equal(rain.p.buddy.pose,"");
  assert.equal(rain.command("cuddle"),false);
  m.hp=0;
  rain.s.clock=2;
  step(rain,350);
  assert.equal(rain.p.buddy.pose,"");
});

test("骑乘按亲密和出战解锁，冲刺与攻击立即下骑，试剑和年兽活动禁用",()=>{
  const g=new Game(joined(89)),other=new Game(joined());
  const x=g.p.x;
  assert.equal(g.command("ride"),false);
  g.s.nian.bond=90;
  g.s.nian.follow=false;
  assert.equal(g.command("ride"),false);
  g.s.nian.follow=true;
  for(const key of ["arena","nian","parade","trial","evoTrial"]){
    g[key]={};
    for(const op of ["ride","pair","cuddle"])assert.equal(g.command(op),false);
    g[key]=null;
  }
  assert.ok(g.command("ride"));
  g.command("chargeCancel");
  assert.equal(g.p.mounted,true);
  step(g,50,{x:1,y:0});step(other,50,{x:1,y:0});
  assert.ok(g.p.x-x>(other.p.x-x)*1.2);
  assert.ok(g.p.buddy.pace>.5);
  assert.equal(g.cub,null);
  g.command("attack",{x:1,y:0});
  assert.equal(g.p.mounted,false);
  assert.ok(other.command("ride"));
  other.command("dash",{x:1,y:0});
  assert.equal(other.p.mounted,false);
  assert.ok(other.p.dash);
});

test("铃火同心在两次落爪时分段命中，保护期、射程、范围、跨图和冷却正确",()=>{
  const g=new Game(joined(29)),p=g.p,a=g.s.nian;
  const enemy=d=>({x:p.x+d,y:p.y,hp:1000,phaseInv:0});
  const near=enemy(83),ring=enemy(83+PAIR_RADIUS-1),far=enemy(83+PAIR_RADIUS+1);
  const shield={...near,phaseInv:1},hidden={...near,spawnInv:1};
  g.mobs=[near];
  assert.equal(g.command("pair"),false);
  a.bond=30;
  g.mobs=[enemy(PAIR_RANGE+1),shield,hidden];
  assert.equal(g.command("pair"),false);
  assert.equal(a.pairCd,0);
  g.mobs.push(near,ring,far);
  const hits=[];
  g.damage=(m,d,crit,src)=>{hits.push(m);assert.equal(src,"pet");assert.ok(d>0);};
  assert.ok(g.command("pair"));
  assert.equal(a.pairCd,PAIR_CD);
  assert.equal(g.command("pair"),false);
  const run=n=>{for(let i=0;i<n;i++)tickBuddy(g,dt,{},dry);};
  run(39);assert.equal(hits.length,0);
  run(1);assert.deepEqual(hits,[near]);
  run(37);assert.deepEqual(hits,[near,ring,near]);
  assert.equal(hits[0],near);
  assert.equal(hits[1],ring);
  const restored=new Game(parseSave(JSON.stringify(g.s)));
  restored.mobs.push(near);
  assert.equal(restored.command("pair"),false);
  assert.equal(restored.p.buddy.burst,null);
  run(150);assert.equal(hits.length,3);
  assert.equal(p.buddy.burst,null);
  run(2150);assert.equal(a.pairCd,0);
  assert.ok(g.command("pair"));
  g.load(1);
  assert.equal(g.p.buddy.burst,null);
  assert.equal(a.pairCd,PAIR_CD);
});

test("双人接触与抬高时点、骑乘方向及足步一致，正背面尾巴不在半步时跳边",()=>{
  assert.deepEqual([0,.9,2,3.7].map(t=>duoFrame("hug",t)),[0,1,2,1]);
  assert.equal(duoFrame("lift",1),5);
  assert.equal(duoFrame("cover",1),4);
  const p=new Game(joined()).p;
  p.buddy.ride=.2;
  assert.equal(mountFrame(p),5);
  p.buddy.ride=1;p.buddy.pace=1;p.dir.y=0;
  const frame=f=>{p.buddy.step=f;return mountFrame(p);};
  assert.deepEqual([.04,.5,.8].map(frame),[2,1,0]);
  const flips=[];
  const c={save(){},restore(){},beginPath(){},ellipse(){},fill(){},rotate(){},translate(){},drawImage(){},scale(x){flips.push(Math.sign(x));}};
  for(const d of [1,-1]){
    p.dir.y=d;
    for(const v of [.49,.51]){
      assert.equal(frame(v),d===1?3:4);
      drawRide(c,{},p,0,true);
    }
  }
  assert.deepEqual(flips,[1,1,1,1]);
  const d=new Uint8ClampedArray([202,187,227,255,254,145,107,255]);
  tintCloth(d,0,3);tintCloth(d,4,3);
  assert.ok(d[0]>d[1]);
  assert.deepEqual(Array.from(d.slice(4)),[254,145,107,255]);
});
