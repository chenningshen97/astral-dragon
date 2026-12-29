import test from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {fresh,parseSave} from "../js/story.js";
import {SOUND_IDS} from "../js/soundscape.js";
import {mirrorReady,mirrorLink,mirrorPanel,recordMirror,MOONSTRIKE} from "../js/mirror217.js";
import {abandonDuel,startGlass,tickDuel,duelAI} from "../js/duel2.js";
import {cancelCasts,insideCast,tickCasts} from "../js/duel2Lords.js";
import {walk} from "../js/world.js";

const dt=1/120;
function play(z=0,events=[]){
  const g=new Game(fresh(),(k,v)=>events.push([k,v]));
  g.load(z);
  for(const id of SOUND_IDS)g.s.soundscape.unlocked[id]=true;
  return g;
}
function advance(g){
  const m=g.duel.lord;
  m.phaseInv=m.broken=m.stun=0;
  g.damage(m,1e7,false,"charge");
}
function cast(g){
  const m=g.duel.lord;
  cancelCasts(g,m);
  m.duel.timer=0;m.phaseInv=m.stun=m.broken=0;
  duelAI(g,m,dt);
  return g.echo2.casts.filter(q=>q.life>0);
}

test("第七声 · 旧存档无缺省报错，恢复全部六处才可进入，不能伪造残缺的换装记录",()=>{
  const g=play(),s=g.s,empty={wins:0,best:0,counters:0,worn:false};
  delete s.soundscape.mirror;
  assert.deepEqual(parseSave(JSON.stringify(s)).soundscape.mirror,empty);
  s.soundscape.mirror={wins:1,worn:true,best:-8,counters:"20"};
  assert.deepEqual(parseSave(JSON.stringify(s)).soundscape.mirror,{wins:1,worn:true,best:0,counters:0});
  delete s.soundscape.unlocked[SOUND_IDS[0]];
  assert.equal(mirrorReady(s),false);
  assert.equal(startGlass(g),false);
  assert.deepEqual(parseSave(JSON.stringify(s)).soundscape.mirror,empty);
  assert.match(mirrorLink(s),/集齐六声/);
  assert.doesNotMatch(mirrorPanel(s,2),/mirror:start/);
});
test("第七声 · 三幕剧情，镜前落点和退场完整保留，海湾不会落水",()=>{
  for(const z of [0,1,3,4,7,11]){
    const g=play(z),{s,p,mobs,queue}=g;
    g.mobs.length=0;
    const x=p.x,y=p.y;
    assert.match(mirrorLink(s),/mirror:enter/);
    assert.match(mirrorPanel(s),/小年兽/);
    assert.match(mirrorPanel(s,1),/镜影露弥/);
    assert.match(mirrorPanel(s,2),/mirror:start/);
    assert.doesNotMatch(mirrorPanel(s,3),/mirror:wear/);
    g.queue.push({at:g.time+9});
    assert.equal(startGlass(g),true);
    assert.equal(startGlass(g),false);
    assert.equal(g.s.zone,z);
    const m=g.duel.lord;
    assert.ok(walk(z,m.x,m.y)&&walk(z,p.x,p.y));
    assert.ok(Math.hypot(p.x-m.x,p.y-m.y)>160);
    for(let i=0;i<10;i++)g.tick(dt,{});
    assert.equal(abandonDuel(g),true);
    assert.equal(g.mobs,mobs);assert.equal(g.queue,queue);
    assert.ok(Math.abs(g.queue[0].at-g.time-9)<1e-6);
    assert.deepEqual([p.x,p.y],[x,y]);
    assert.equal(s.soundscape.mirror.wins,0);
  }
});
test("镜影露弥 · 六兵器预警形状与实际命中一致，切换兵器不重定向已锁定的招式",()=>{
  const g=play();assert.ok(startGlass(g));
  const m=g.duel.lord;
  for(let w=0;w<6;w++){
    g.p.ars.weapon=w;
    const hits=cast(g);
    assert.equal(m.duel.weapon,w);
    assert.equal(hits.length,[1,2,1,3,1,1][w]);
    assert.equal(hits[0].shape,["disk","line","line","disk","line","disk"][w]);
    assert.ok(hits.some(q=>insideCast(q,g.p)));
    assert.ok(hits.every(q=>!insideCast(q,{x:-200,y:-200})));
    const x=hits[0].x;
    g.p.x++;g.p.ars.weapon=(w+1)%6;
    duelAI(g,m,dt);
    assert.equal(m.duel.weapon,w);assert.equal(hits[0].x,x);
  }
});
test("镜影露弥 · 复制最后三种主动命中，不复制宠物、灼烧或一次挥刀的重复伤害",()=>{
  const g=play();startGlass(g);
  const m=g.duel.lord;
  recordMirror(g,m,"sword",{form:1});
  recordMirror(g,m,"frost",{form:2});
  recordMirror(g,m,"frost",{form:2});
  recordMirror(g,m,"pet");recordMirror(g,m,"burn");
  recordMirror(g,m,"pierce",{form:3});
  assert.deepEqual(m.duel.bank.map(f=>f.action),["cut","frost","pierce"]);
  advance(g);
  assert.equal(m.phase,2);
  assert.deepEqual(m.duel.take.map(f=>f.action),["frost","pierce","charge"]);
  const ring=cast(g);
  assert.equal(ring[0].inner,53);
  assert.equal(insideCast(ring[0],g.p),false);
  assert.ok(ring[1].delay>0);
  assert.equal(cast(g).length,3);
  assert.equal(m.duel.weapon,3);
  assert.equal(cast(g).length,2);
  assert.match(m.duel.windName,/蓄力斩/);
});
test("镜影露弥 · 分身和纵斩均可躲避，只有闪避无敌帧触发反击，免伤本身不会触发",()=>{
  for(const mode of ["dodge","walk","inv","hit"]){
    const g=play();startGlass(g);const m=g.duel.lord;
    advance(g);advance(g);assert.equal(m.phase,3);
    const [q]=cast(g);
    assert.equal(q.fx,MOONSTRIKE);
    assert.equal(q.angle,Math.PI/2);
    assert.ok(q.span>1);assert.ok(m.duel.clones[0].x<m.duel.clones[1].x);
    const hp=g.s.hp,bossHp=m.hp;
    g.p.inv=mode==="inv"||mode==="dodge"?.3:0;
    g.p.dash=mode==="dodge"?.2:0;g.p.buff=0;
    if(mode==="walk")g.p.x+=q.half+1;
    tickCasts(g,q.span+.001);
    assert.equal(g.s.hp<hp,mode==="hit");
    assert.equal(g.duel.counters,Number(mode==="dodge"));
    assert.equal(m.hp<bossHp,mode==="dodge");
    if(mode==="dodge")assert.ok(m.broken>=1&&m.duel.riposte>0);
    const pair=cast(g);
    assert.equal(pair.filter(q=>q.shape==="line").length,2);
  }
});
test("镜影露弥 · 战胜后仅发一次结算，装备与最佳时间独立保存，重玩无重复外观覆盖",()=>{
  const events=[],g=play(0,events),s=g.s;
  for(const span of [30.52,44.32,21.89]){
    assert.equal(startGlass(g),true);
    advance(g);advance(g);advance(g);
    assert.equal(tickDuel(g,span),true);
    assert.equal(tickDuel(g,dt),false);
    assert.equal(g.duel,null);
    assert.match(mirrorPanel(s,3),/镜夜星纱/);
    assert.match(mirrorPanel(s,3),/镜面龙翼/);
    assert.match(mirrorPanel(s,3),/mirror:wear/);
    s.soundscape.mirror.worn=true;
  }
  assert.equal(events.filter(([k])=>k==="mirror217").length,3);
  assert.equal(events.filter(([k,v])=>k==="fx"&&v==="soundRestore").length,3);
  assert.equal(events.some(([k,v])=>k==="fx"&&v==="evolve"),false);
  assert.deepEqual(parseSave(JSON.stringify(s)).soundscape.mirror,{wins:3,best:2189,counters:0,worn:true});
  assert.equal(s.sky.battle.bosses,0);
});
