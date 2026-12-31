import test from "node:test";
import assert from "node:assert/strict";
import {Hunt240,QUARRY,rites,danger240} from "../js/hunt240.js";
import {DUETS,duetIndex} from "../js/huntUnion240.js";
const dt=1/120;
function fight(i=0,k=0,pair=[0,1],hatched=1,difficulty="adventure"){
 const outcomes=[],api={s:{level:13,hp:72,forge217:{hits:[0,0,0,0,0,0]}},d:{pair,blade:k,hatched},
 difficulty,finish:ok=>outcomes.push(ok),outcomes};
 return new Hunt240(i,api);
}
function tick(w,n=1){for(let i=0;i<n;i++)w.step(dt);}
function tap(w,k){w.key(k,true);w.key(k,false);}
test("六场狩猎 · 预警与判伤共用锁定区域，破翼会收窄俯冲范围",()=>{
 const cues=new Set();
 for(let i=0;i<6;i++){
  const w=fight(i);
  for(let stage=1;stage<=w.gate;stage++){
   w.stage=stage;
   for(let n=0;n<6;n++){
    w.windup();cues.add(w.cue);
    assert.ok(w.zones>0&&w.zones<=w.masks.length);
    for(let j=0;j<w.zones;j++){
     const m=w.masks[j];
     assert.equal(danger240(m,{x:m.x+(!m.beam?m.inner+1:0),y:m.y}),true);
     assert.equal(danger240(m,{x:-9000,y:-9000}),false);
     if(m.inner)assert.equal(danger240(m,m),false);
    }
   }
  }
 }
 assert.equal(QUARRY.length,6);assert.equal(cues.size,12);
 const w=fight(2);w.cycle=1;w.windup();const r=w.masks[0].r;
 w.limbs[1].hp=0;w.cycle=1;w.windup();assert.equal(w.cue,"dive");assert.ok(r>w.masks[0].r);
});
test("闪避、格挡、星反、受伤间隔与退战保护主线生命",()=>{
 const w=fight(0,4);w.p.x=763;w.next=90;tap(w,"KeyI");w.hurt(20);tick(w,18);
 assert.equal(w.blocks,1);assert.ok(w.counter&&w.hp<w.max&&w.energy>58);
 assert.equal(w.life,w.vitality);assert.equal(w.guard,0);tick(w,64);
 tap(w,"Space");w.hurt(21);assert.equal(w.life,w.vitality);
 tick(w,40);w.hurt(37);w.hurt(37);assert.equal(w.life,w.vitality-37);
 tick(w,61);w.hurt(999);tick(w,500);assert.deepEqual(w.api.outcomes,[false]);assert.equal(w.api.s.hp,72);
});
test("六兵觉醒 · 共享冷却和受击时点，命中计入精通，闪避能取消",()=>{
 for(let i=0;i<6;i++){
  const w=fight(3,i);w.p.x=750;w.p.y=470;w.next=90;tap(w,"KeyK");
  assert.equal(w.art.k,i);assert.equal(w.cool,rites[i].cd);
  tick(w,227);assert.equal(w.hits,rites[i].hits.length);assert.equal(w.api.s.forge217.hits[i],w.hits);
  tap(w,"Digit"+((i+1)%6+1));tap(w,"KeyK");assert.equal(w.art,null);
  const a=fight(4,i);a.p.x=722;tap(a,"KeyK");tap(a,"Space");tick(a,14);
  assert.equal(a.art,null);assert.equal(a.hits,0);assert.ok(a.cool>0);
 }
});
test("六式合鸣 · 双向成对、锁住敌方倒计时、一次消耗，终式命中后退场",()=>{
 for(let i=0;i<6;i++){
  const d=DUETS[i],w=fight(5,0,[d.b,d.a]);
  assert.equal(w.combo,i);assert.equal(duetIndex(d.a,d.b),i);
  tap(w,"KeyR");assert.equal(w.union,null);
  w.energy=100;tap(w,"KeyR");assert.equal(w.energy,100);tick(w);assert.equal(w.energy,0);tick(w,40);
  assert.equal(w.next,1.24);assert.equal(w.hp,w.max);
  tick(w,230);assert.equal(w.union,null);assert.ok(w.hp<w.max);
  if(i===4)assert.ok(w.shield);
  if(i===2)assert.ok(w.pause);
 }
 const low=fight(),awakened=fight(5,1,[1,3],3);
 tap(low,"KeyV");assert.equal(low.domain,0);
 tap(awakened,"KeyV");assert.equal(awakened.domain,0);
 for(const w of [low,awakened]){
  w.windup();w.timer=.18;tap(w,"Space");tick(w,31);
 }
 assert.equal(low.domain,0);assert.ok(awakened.domain>0);
 tick(awakened,8);assert.ok(awakened.hp<awakened.max);
});
test("部位破坏、处决范围、四阶段锁血，结算仅一次",()=>{
 const w=fight(5);w.strike(999999);
 assert.equal(w.stage,2);assert.equal(w.hp,Math.round(.75*w.max));assert.ok(w.down);
 tick(w,78);tap(w,"KeyF");assert.equal(w.finisher,0);
 w.p.x=w.b.x;w.p.y=w.b.y;tap(w,"KeyF");tick(w,121);assert.equal(w.executions,1);
 w.strike(999999);tick(w,90);assert.equal(w.stage,3);
 w.strike(999999);tick(w,90);assert.equal(w.stage,4);
 w.strike(999999);tick(w,300);assert.deepEqual(w.api.outcomes,[true]);
});
test("真实固定步长 · 进入六次狩猎，点击追敌、武器招式、预警闪避与处决，困难模式可通关",()=>{
 for(let i=0;i<6;i++){
  const w=fight(i,i,[i%4,(i+1)%4],3,"hard");
  w.pointer(w.b.x,w.b.y-135);
  const phases=new Set();
  const slots=new Set();
  for(let k=0;k<95000&&!w.ended;k++){
   const f=w.flow241;
   if(k%12===0&&!w.union){
    if(w.cue&&w.timer<.2)tap(w,"Space");
    else if(w.down)tap(w,"KeyY");
    else if(!w.cue&&!w.art&&!f.cast&&!w.dodge){
     if(!w.cool)tap(w,"KeyK");
     if(!w.art){
      const slot=[0,1,2,3].find(j=>!f.cd[i*4+j]);
      if(slot!==undefined)tap(w,"Key"+"UIOL"[slot]);
     }
    }
   }
   if(f.cast)slots.add(f.cast.slot);
   phases.add(w.stage);tick(w);
  }
  assert.equal(slots.size,4);
  assert.equal(phases.size,w.gate);assert.deepEqual(w.api.outcomes,[true]);
  assert.ok(w.hits>5&&w.broken>0);assert.equal(w.api.s.hp,72);
 }
});
