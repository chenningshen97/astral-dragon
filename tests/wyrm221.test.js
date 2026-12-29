import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave} from "../js/story.js";
import {BAG_LIMIT,rollGear} from "../js/gear.js";
import {grantEgg} from "../js/nursery221.js";
import {FIXED_DT} from "../js/perf.js";
import {makeHunt,danger,stepHunt,huntPrize,wyrmState} from "../js/wyrmBattle221.js";

const reload=s=>parseSave(JSON.stringify(s));

// No simulation state changes. Steer towards each lock, then dash through the warning.
function fly(ride=0,end=true){
 const keys={KeyJ:true,KeyK:true,KeyR:end,ShiftLeft:true};
 const w=makeHunt(ride),seen=[],patterns=new Set();
 for(let i=0;i<120*90&&w.state==="battle";i++){
  const o=w.aim;
  if(!seen.includes(w.phase))seen.push(w.phase);
  if(o){
   const dx=o.x-w.p.x,dy=o.y-w.p.y;
   keys.KeyA=dx<-30;keys.KeyD=dx>30;keys.KeyW=dy<-30;keys.KeyS=dy>30;
   if(w.phase===1&&Math.abs(dy)<285){keys.KeyS=dy<-245;keys.KeyW=dy>-183;}
   const a=w.hazard;
   if(a)patterns.add(a.kind);
   keys.Space=a&&a.age<a.lead&&a.age+.068>a.lead;
  }
  stepHunt(w,keys,FIXED_DT);
 }
 assert.deepEqual(seen,[1,2,3]);assert.equal(patterns.size,4);
 assert.equal(w.hp,0);assert.equal(w.hits,0);
 return w;
}

test("天龙旧档与损坏记录不会生成虚假首胜",()=>{
 const s=fresh();delete s.wyrm221;
 const none={wins:0,best:0,clean:false};
 assert.deepEqual(reload(s).wyrm221,none);
 assert.deepEqual(wyrmState({wins:-8,best:1,clean:true}),none);
 assert.deepEqual(wyrmState({wins:5,best:NaN,clean:"yes"}),{wins:5,best:0,clean:false});
});

test("龙息只覆盖前方，横扫有斜率，震波中心与落雷间隙安全",()=>{
 const h={kind:"beam",x:10,y:11,aim:0,span:86};
 assert.ok(danger(h,710,96));assert.ok(!danger(h,-10,11));assert.ok(!danger(h,710,98));
 h.kind="sweep";h.dir=1;h.span=102;
 assert.ok(danger(h,510,146));assert.ok(!danger(h,510,11));
 h.kind="shock";h.span=230;
 assert.ok(danger(h,10,241));assert.ok(!danger(h,10,11));assert.ok(!danger(h,10,345));
 h.kind="storm";h.span=126;
 assert.ok(danger(h,297,-54));assert.ok(danger(h,-277,76));assert.ok(!danger(h,155,11));
});

test("超出射程不攻击，冲刺可取消蓄力，站桩承伤会失败",()=>{
 const w=makeHunt(0);
 stepHunt(w,{KeyJ:true},FIXED_DT);
 assert.equal(w.reserve,null);
 for(let i=0;i<80;i++)stepHunt(w,{KeyW:true,KeyD:true},FIXED_DT);
 stepHunt(w,{KeyK:true},FIXED_DT);assert.ok(w.reserve);
 stepHunt(w,{Space:true},FIXED_DT);
 assert.equal(w.reserve,null);assert.ok(w.guard>0&&w.dash>0);
 for(let i=0;i<120*60;i++)stepHunt(w,{},FIXED_DT);
 assert.equal(w.hp,w.max);assert.equal(w.state,"lost");assert.equal(w.life,0);
 assert.equal(huntPrize(fresh(),w,grantEgg),"");
});

test("120 Hz 纯按键走完四骑三幕，R 由玩家手动终结",()=>{
 assert.equal(FIXED_DT,1/120);
 for(let i=0;i<4;i++){
  const w=fly(i);
  assert.equal(w.ride,i);assert.equal(w.state,"won");
  assert.ok(w.wings.every(o=>!o.hp)&&w.finish>=1.62);
 }
 const w=fly(0,false);
 assert.equal(w.state,"lost");assert.equal(w.lost,"坠入云海");assert.equal(w.left,0);
 assert.equal(huntPrize(fresh(),w,grantEgg),"");
});

test("首胜双保底、奖品防重、通关记录与重战追加掉落",()=>{
 const w=fly(),s=fresh(),ore=s.ore;
 const prize=huntPrize(s,w,grantEgg,()=>.98);
 assert.match(prize,/噬星龙牙/);assert.match(prize,/青龙蛋/);
 assert.equal(huntPrize(s,w,grantEgg),"");
 const a=reload(s);
 assert.deepEqual(a.wyrm221,{wins:1,best:Math.round(w.elapsed*100),clean:true});
 assert.equal(a.nursery221.eggs[3],1);assert.equal(a.gear.bag.length,1);
 const b=a.gear.bag[0];
 assert.equal(b.slot,"weapon");assert.equal(b.name,"噬星龙牙");assert.equal(b.rarity,6);
 assert.equal(b.special,"star");assert.equal(b.vfxStyle,"flame");
 assert.equal(a.isles.tokens,32);assert.equal(a.ore,ore+18);
 const next=fly(2);
 huntPrize(a,next,grantEgg,()=>.98);
 assert.equal(a.wyrm221.best,Math.round(Math.min(next.elapsed,w.elapsed)*100));
 assert.equal(a.isles.tokens,40);assert.equal(a.nursery221.eggs[3],1);assert.equal(a.gear.bag.length,1);
 huntPrize(a,fly(3),grantEgg,()=>.04);
 assert.equal(a.wyrm221.wins,3);assert.equal(a.nursery221.eggs[3],2);assert.equal(a.gear.bag.length,2);
});

test("满行囊时龙牙进信箱，蛋可叠加且不占行囊",()=>{
 const s=fresh();
 for(let i=0;i<BAG_LIMIT;i++)s.gear.bag.push(rollGear(s,{rng:()=>.25}));
 grantEgg(s,0,3);
 assert.match(huntPrize(s,fly(),grantEgg),/信箱/);
 const a=reload(s);
 assert.equal(a.gear.bag.length,BAG_LIMIT);
 assert.equal(a.gear.mailbox[0].name,"噬星龙牙");assert.equal(a.nursery221.eggs[3],2);
});

test("龙息蓄力时翼心继续移动，口部始终对齐预警源",()=>{
 const w=makeHunt(0);
 for(let i=0;i<180;i++)stepHunt(w,{},FIXED_DT);
 const h=w.hazard,wing=w.wings[1].y;
 assert.equal(h.kind,"beam");
 for(let i=0;i<86;i++){
  stepHunt(w,{},FIXED_DT);
  assert.ok(Math.abs(h.x-w.x)<1e-6);
  assert.ok(Math.abs(h.y-(w.y-w.scale*139))<1e-6);
 }
 assert.ok(Math.abs(wing-w.wings[1].y)>1);
});
