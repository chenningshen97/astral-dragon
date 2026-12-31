import test from "node:test";
import assert from "node:assert/strict";
import {Hunt240,huntHotkey,hudKeys241,rites} from "../js/hunt240.js";
import {skills241,codes241} from "../js/flowData241.js";

function duel(blade=0,region=0){
 const w=new Hunt240(region,{
  s:{level:13,hp:78,forge217:{hits:[0,0,0,0,0,0]}},d:{blade,pair:[0,1],hatched:1},
  difficulty:"hard"
 });
 w.p.x=723;w.p.y=455;w.next=99;w.petTimer=99;w.target();
 return w;
}
function tick(w,n=1){for(let i=0;i<n;i++)w.step(1/120);}
function tap(w,k){w.key(k,true);w.key(k,false);}

test("猎场 · 六兵的 U I O L 分别命中同一个首领，按武器记熟练度，施法锁换武",()=>{
 for(const skill of skills241){
  const {id,w:weapon,slot}=skill,w=duel(weapon),f=w.flow241;
  tap(w,codes241[slot]);
  assert.equal(f.cast?.id,id);
  assert.equal(f.cd[id],skill.cd);
  tap(w,"Digit"+(1+(weapon+1)%6));assert.equal(w.blade,weapon);
  tick(w,201);
  assert.equal(f.cast,null);assert.ok(w.hits>0&&w.hp<w.max,skill.name);
  assert.equal(w.api.s.forge217.hits[weapon],w.hits);
  assert.ok(w.api.s.forge217.hits.every((n,j)=>!n||j===weapon));
  assert.ok(f.cd[id]>0&&f.cd[id]<skill.cd);
 }
});
test("猎场 · 绘制位置与交互热区一致，鼠标长按 L 蓄力，松开挥砍，窗口失焦放开按键",()=>{
 const w=duel(5);
 for(let i=0;i<hudKeys241.length;i++){
  const x=384+138*i;
  assert.equal(huntHotkey(x,734),hudKeys241[i]);
  w.hover(x,734);assert.equal(w.hoverId,i);
 }
 w.hover(500,300);assert.equal(w.hoverId,-1);
 w.pointer(936,734);tick(w,140);
 assert.equal(w.flow241.cast.holding,true);assert.equal(w.hits,0);
 w.pointer(550,540,false);assert.equal(w.flow241.cast.stage,3);
 tick(w,161);assert.equal(w.hits,2);
 const v=duel(5);v.pointer(936,734);v.blur();
 assert.equal(v.flow241.cast.holding,false);assert.equal(v.keys.KeyL,undefined);
 const a=duel(0);a.pointer(24+5*46,746);assert.equal(a.blade,5);
 a.pointer(384,734);tick(a,25);a.pointer(0,0,false);assert.equal(a.keys.KeyJ,false);
});
test("猎场 · 切换武器不刷新专属技，旧 R/V 不再手动唤出神兽，K 增伤并延长冷却",()=>{
 const w=duel(0),f=w.flow241;
 tap(w,"KeyU");tick(w,81);const cd=f.cd[0];assert.ok(cd>0);
 tap(w,"Digit2");assert.equal(f.weapon,1);assert.equal(f.cd[4],0);
 tick(w,49);tap(w,"Digit1");assert.equal(f.weapon,0);
 tap(w,"KeyU");assert.equal(f.cast,null);assert.ok(f.cd[0]<cd&&f.cd[0]>0);
 w.energy=100;w.qilin=true;tap(w,"KeyV");tap(w,"KeyR");
 assert.equal(w.union,null);assert.equal(w.domain,0);
 tick(w);assert.ok(w.union);tick(w,285);assert.equal(w.union,null);
 w.energy=100;tick(w);assert.equal(w.union,null);assert.ok(w.duetCD>0);
 for(const [i,r] of rites.entries()){
  assert.ok(Math.abs(r.cd-[5,4.5,4.9,5.8,4.4,5.3][i]*1.15)<1e-6);
  assert.equal(r.power,[41,38,244,47,223,263][i]*1.35);
 }
});
test("猎场 · 法杖标记跨部位保留，元素引爆后印记清空并留下风暴",()=>{
 const w=duel(3),f=w.flow241;
 tap(w,"KeyU");tick(w,86);
 assert.equal(f.marked(w.mark),1);
 const before=w.aim;
 w.p.x=1111;w.target();assert.notEqual(w.aim,before);
 tap(w,"KeyI");tick(w,95);assert.equal(f.marked(w.mark),3);assert.ok(w.slow>0);
 tap(w,"KeyO");tick(w,129);assert.equal(f.marked(w.mark),7);assert.equal(f.meter,3);
 tap(w,"KeyL");tick(w,110);assert.equal(f.marked(w.mark),0);assert.ok(f.storm>0);
});
test("猎场 · 吸血只在确实命中时回复，完闪、居合与巨剑防御可阻断，未受伤不会扣主线血量",()=>{
 for(const action of ["","evade","parry","block","walk"]){
  const w=duel(action==="block"?5:4,1);
  w.cycle=1;w.hp-=5000;w.windup();w.timer=.15;
  assert.equal(w.cue,"bloom");const hp=w.hp;
  if(action==="walk")w.p.x=171;
  if(action==="evade")tap(w,"Space");
  if(action==="parry"||action==="block")tap(w,"KeyI");
  tick(w,24);
  if(action===""){assert.ok(w.hp>hp);assert.ok(w.life<w.vitality);}
  else{
   assert.ok(w.hp<=hp);
   if(action==="block")assert.ok(w.life<w.vitality&&w.life>w.vitality-10);
   else assert.equal(w.life,w.vitality);
  }
  assert.equal(w.api.s.hp,78);
 }
});

test("猎场 · 突进不在途中切换打击部位，换武收回飞剑与分身，已经命中的破甲继续生效",()=>{
 const star=duel(0),limb=star.aim;
 tap(star,"KeyU");tick(star,54);
 assert.equal(star.hits,2);assert.ok(limb.hp<limb.max);assert.equal(star.limbs[1].hp,star.limbs[1].max);
 tap(star,"KeyI");tick(star,85);
 assert.ok(star.flow241.blades>0);tap(star,"Digit2");assert.equal(star.flow241.blades,0);
 tap(star,"KeyO");tick(star,72);
 assert.ok(star.flow241.clone>0);tap(star,"Digit6");assert.equal(star.flow241.clone,0);
 const hammer=duel(5),reference=duel(0);
 tap(hammer,"KeyU");tick(hammer,102);assert.ok(hammer.flow241.exposed(hammer.mark));
 tap(hammer,"Digit1");assert.equal(hammer.blade,0);
 const hp=hammer.hp;
 for(const w of [reference,hammer]){tap(w,"KeyJ");tick(w,42);}
 assert.ok(hp-hammer.hp>reference.max-reference.hp);
 tick(hammer,535);assert.equal(hammer.flow241.exposed(hammer.mark),false);
});
test("猎场 · 法杖元素风暴与灼烧在换武后继续，后续命中归于施法武器",()=>{
 const w=duel(3),f=w.flow241;
 for(const key of ["KeyI","KeyO","KeyU","KeyL"]){
  tap(w,key);let n=0;
  while(f.cast&&n++<220)tick(w);
  assert.equal(f.cast,null);
 }
 assert.ok(f.storm>0&&w.mark.burnUntil241>f.clock);
 const before=w.api.s.forge217.hits[3];
 tap(w,"Digit5");assert.equal(f.weapon,4);
 tick(w,75);
 assert.ok(w.api.s.forge217.hits[3]>before);
 assert.equal(w.api.s.forge217.hits[4],0);
});
