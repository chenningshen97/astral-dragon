import {test} from "node:test";
import {SOUND_IDS} from "../js/soundscape.js";
import assert from "node:assert/strict";
import {fresh,parseSave,stats,needsMigration} from "../js/story.js";
import {Game} from "../js/engine.js";
import {FIXED_DT} from "../js/perf.js";
import {sampleLumiFrame} from "../js/rig.js";
import {canInlay,forgeStage,forgeState,setStand,setInlay,FINISH_AT} from "../js/forge217.js";
import {sampleSword} from "../js/swordMotion.js";
import {strikes} from "../js/combat.js";
import {compareTip217,forgePanel217,standControls217} from "../js/forgePanel217.js";
import {exhibit} from "../js/homeVisits2.js";
import {paintRelic217} from "../js/forgeArt217.js";

test("旧档补六兵器记录，异常熟练度、展台和未获得的幻化无法混入",()=>{
  const s=fresh();
  delete s.forge217;
  const raw=JSON.stringify(s);
  assert.equal(needsMigration(raw),true);
  const copy=parseSave(raw);
  assert.deepEqual(copy.forge217,forgeState());
  assert.equal(needsMigration(JSON.stringify(copy)),false);
  copy.forge217.hits[0]=10;
  assert.equal(fresh().forge217.hits[0],0);
  assert.deepEqual(forgeState({hits:[-1,2.5,1e20,2,"12",1000001],skins:[5,6,1,2,4,3],stands:[{form:-1,skin:5}]}),
    {hits:[0,0,0,2,0,999999],skins:[0,0,1,2,4,3],stands:forgeState().stands});
});

test("六种实战普攻含双刀、长枪群攻和飞行星弹，每次挥击只算一次；木桩不计",()=>{
  for(let w=0;w<6;w++){
    const g=new Game(fresh());
    g.load(1);
    const p=g.p;
    for(const [j,m] of g.mobs.slice(0,2).entries()){
      m.x=p.x+83+9*j;m.y=p.y;m.hp=m.max=9999999;m.stun=4;
    }
    if(w)g.command("weapon"+w);
    g.command("attack",{x:1,y:0});
    for(let j=0;j<65;j++)g.tick(FIXED_DT,{});
    const expected=[0,0,0,0,0,0];
    expected[w]=1;
    assert.deepEqual(g.s.forge217.hits,expected);
    g.spar("dummy");
    g.damage(g.mobs[0],6,false,"sword",0,{form:w,swingSerial:4});
    assert.deepEqual(g.s.forge217.hits,expected);
  }
});

test("蓄力实战命中计入对应兵器，迟到的星弹仍归法杖，连续伤害和伙伴不叠加",()=>{
  const g=new Game(fresh());g.s.stage=4;g.load(1);
  const m=g.mobs[0];m.max=m.hp=999999;
  for(const serial of [1,4,5,3,4,3])g.damage(m,3,false,"sword",0,{form:3,swingSerial:serial});
  g.damage(m,3,false,"pet",0,{form:3,swingSerial:6});
  g.damage(m,5,false,"burn",0,{form:3,swingSerial:7});
  g.damage(m,3,false,"charge",0,{form:4,swingSerial:8});
  assert.deepEqual(g.s.forge217.hits,[0,0,0,4,1,0]);
  assert.deepEqual(parseSave(JSON.stringify(g.s)).forge217.hits,g.s.forge217.hits);
});

test("每把兵器独立解锁第五式镜头，不影响其余段和其他兵器",()=>{
  const p={face:1,combo:4,ars:{weapon:0},hit:true,total:1,forge217:forgeState()};
  function pose(w,mastery,combo=4){
    p.ars.weapon=w;p.forge217.hits[w]=mastery;p.combo=combo;
    return [.10,.31,.52,.7,.92].map(u=>{
      p.attack=1-u;p.hit=u<.45;
      const frame=sampleLumiFrame("Attack"+(combo+1),p);
      assert.ok(Number.isFinite(frame.lift)&&Number.isFinite(frame.tilt));
      return frame.sheet+"-"+frame.index;
    }).join(",");
  }
  const seen=new Set();
  for(let w=0;w<6;w++){
    const before=pose(w,FINISH_AT-1);
    assert.equal(before,pose(w,0));
    const after=pose(w,FINISH_AT);
    assert.notEqual(before,after);
    seen.add(after);
    assert.equal(pose(w,0,2),pose(w,FINISH_AT,2));
  }
  assert.equal(seen.size,6);
});

test("铭纹、晶簇、流光随强化升降，换武同步。幻化只改外观，不改数值",()=>{
  const g=new Game(fresh()),s=g.s;
  const item=g.grantGear({slot:"weapon",rarity:5});
  s.gear.equipped.weapon=item.id;
  for(const [n,l] of [[0,0],[2,0],[3,1],[7,1],[8,2],[14,2],[15,3]]){
    item.enhance=n;
    g.syncWeaponStyle();
    assert.equal(g.p.tempering,l);
    assert.equal(forgeStage(n),l);
  }
  assert.equal(canInlay(s,0),true);
  assert.equal(canInlay(s,1),true);
  assert.equal(setInlay(s,7,1),false);
  assert.equal(setInlay(s,0,5),false);
  for(const [skin,goal] of [[2,10],[3,24],[4,60]]){
    s.forge217.hits[3]=goal-1;
    assert.equal(canInlay(s,skin),false);
    s.forge217.hits[3]=goal;
    assert.equal(setInlay(s,2,skin),true);
  }
  const gear=JSON.stringify(s.gear),st=stats(s);
  for(const sound of SOUND_IDS)s.soundscape.unlocked[sound]=true;
  s.soundscape.mirror.wins=1;
  assert.equal(setInlay(s,0,5),true);
  assert.equal(g.p.forge217.skins[0],5);
  assert.deepEqual(stats(s),st);
  assert.equal(JSON.stringify(s.gear),gear);
  assert.deepEqual(parseSave(JSON.stringify(s)).forge217.skins,[5,0,4,0,0,0]);
  s.gear.equipped.weapon=null;
  g.onWeaponChange();assert.equal(g.p.tempering,0);
});

test("三座展台保留独立配置，不复制真品，未解锁外观只可预览",()=>{
  const g=new Game(fresh()),s=g.s;
  const item=g.grantGear({slot:"weapon",rarity:4});
  const raw=JSON.stringify(s);
  assert.match(forgePanel217(s,3,5),/预览 · 战胜镜影露弥/);
  assert.match(standControls217(s,1),/home:stand217:0:5[^>]*disabled/);
  assert.equal(setStand(s,1,3,5),false);
  assert.equal(setStand(s,4,3,1),false);
  assert.equal(JSON.stringify(s),raw);
  assert.equal(setStand(s,2,4,1),true);
  assert.equal(exhibit(s,2,item.id),true);
  assert.equal(exhibit(s,0,item.id),true);
  const loaded=parseSave(JSON.stringify(s));
  assert.deepEqual(loaded.decor.arms,[item.id,"",""]);
  assert.deepEqual(loaded.forge217.stands,[{form:0,skin:0},{form:0,skin:0},{form:4,skin:1}]);
  assert.equal(loaded.gear.bag.length,1);
  assert.equal(loaded.forge217.skins[4],0);
});

test("传奇与神话掉落有独立宝石光环，精简档保留轮廓并减少绘制",()=>{
  const count=(rar,lite)=>{
    let n=0;
    const c=new Proxy({globalAlpha:1},{get:(target,k)=>k in target?target[k]:()=>n++});
    paintRelic217(c,{rar,hue:"#ffffdd"},.5,lite);
    return n;
  };
  assert.equal(count(3),0);
  assert.ok(count(4,true)>0);
  assert.ok(count(4,true)<count(4,false));
  assert.ok(count(5,false)>count(4,false));
});

test("完整动作图集的六套第五击分别走 18 帧，左右对称且碰撞帧同步，不覆盖必杀演出",()=>{
  const arcs=new Set(),s=fresh();
  s.forge217.hits.fill(FINISH_AT);
  for(let w=0;w<6;w++){
    const p={ars:{weapon:w,skill:{}},forge217:s.forge217,total:strikes[4].span,combo:4};
    const poses=new Set(),angles=[];
    for(let step=0;step<122;step++){
      const elapsed=step===121?strikes[4].hit:step/120*p.total;
      p.attack=p.total-elapsed;p.hit=elapsed<strikes[4].hit;
      const a={},b={};
      p.face=1;sampleSword(a,p,"Attack5");
      p.face=-1;sampleSword(b,p,"Attack5");
      assert.ok(Math.abs(a.tx+b.tx)<.001&&Math.abs(a.ty-b.ty)<.001);
      assert.equal(a.frame,b.frame);
      if(step===121)assert.equal(a.frame,8);
      poses.add(a.frame);angles.push(a.tx);
    }
    assert.equal(poses.size,18);
    arcs.add(angles.join(","));
    p.enhanced=true;p.cast=.63;
    const actual={},base={};
    sampleSword(actual,p,"Cast");delete p.forge217;sampleSword(base,p,"Cast");
    assert.deepEqual(actual,base);
  }
  assert.equal(arcs.size,6);
});

test("悬停比较同槽穿戴品，强化与精炼计入差值，冷却缩减为正向属性，无穿戴也可看",()=>{
  const g=new Game(fresh()),s=g.s;
  const [a,b]=[1,2].map(()=>g.grantGear({slot:"weapon",rarity:3}));
  Object.assign(a,{name:"<星霜>",base:{atk:10},enhance:5,affixes:[]});
  Object.assign(b,{base:{atk:12},enhance:0,refine:2,affixes:[{key:"cdr",val:3}]});
  const esc=name=>name.replaceAll("<","&lt;");
  assert.match(compareTip217(s,b,esc),/空栏/);
  s.gear.equipped.weapon=a.id;
  assert.equal(compareTip217(s,a,esc),"");
  const tip=compareTip217(s,b,esc);
  assert.match(tip,/&lt;星霜> \+5/);
  assert.match(tip,/class="loss">攻击 -4/);
  assert.match(tip,/class="gain">冷却缩减 \+3\.9%/);
});
