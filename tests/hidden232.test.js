import test from "node:test";
import assert from "node:assert/strict";
import {Hidden232} from "../js/hidden232.js";
import {bridge,stairs,stairX,newVisit232,turnVane,greetWisp,lightLamp,walk232,
 reward232,challenge232,threatened232,pulse232,strike232} from "../js/hiddenState232.js";
import {FIXED_DT} from "../js/perf.js";

test("隐境奖励要求开门、首通、开箱，三个地图独立且重访不可重复领取",()=>{
 const s={veil232:{opened:0,cleared:0,relics:0},coins:0,ore:0};
 for(const id of [-1,0,1,2,3])assert.equal(reward232(s,id),"");
 for(const id of [2,0,1]){
  s.veil232.opened|=1<<id;
  assert.equal(reward232(s,id,true),"");
  assert.ok(reward232(s,id));assert.equal(reward232(s,id),"");
  assert.ok(reward232(s,id,true));assert.equal(reward232(s,id,true),"");
  assert.ok(newVisit232(id,JSON.parse(JSON.stringify(s.veil232))).ready);
 }
 assert.equal(s.coins,780);assert.equal(s.ore,52);assert.equal(s.veil232.relics,7);
});
test("水轮锁定且不会重复计数，冰桥完全凝结后才能从正确高度通行",()=>{
 const v=newVisit232(0,{}),p={x:bridge.west,y:bridge.y};
 for(const i of [0,1,1,2,2])assert.ok(turnVane(v,i));
 assert.equal(v.count,3);assert.equal(turnVane(v,2),false);
 v.bridge=.97;walk232(v,p,p.x+6,bridge.y);assert.equal(p.x,bridge.west);
 v.bridge=1;p.y=bridge.y+100;walk232(v,p,p.x+6,p.y);assert.equal(p.x,bridge.west);
 p.y=bridge.y;walk232(v,p,p.x+6,p.y+100);assert.equal(p.x,bridge.west+6);
 assert.equal(p.y,bridge.y+bridge.half);
});
test("白虎发现过的叶精灵才能回应，从树桥底部上行会顺着阶梯斜向登顶",()=>{
 const v=newVisit232(1,{}),p={x:120,y:stairs.base};
 assert.equal(greetWisp(v,0),false);
 v.seen=7;assert.equal(greetWisp(v,2),false);
 for(let i=0;i<3;i++)assert.ok(greetWisp(v,i));
 assert.equal(greetWisp(v,2),false);
 walk232(v,p,120,450);assert.equal(p.y,stairs.base);
 p.x=stairs.start;
 for(let y=stairs.base-1;y>=stairs.top;y--)walk232(v,p,p.x,y);
 assert.equal(p.x,stairX(stairs.top));
});
test("朱雀按日星月点灯，次序失误只熄灭前一盏，已亮的灯无法重复触发",()=>{
 const q=newVisit232(2,{});
 assert.equal(lightLamp(q,0),false);assert.ok(lightLamp(q,1));assert.equal(lightLamp(q,1),false);
 assert.equal(lightLamp(q,0),false);assert.equal(q.lit,0);
 for(const i of [1,2,0])assert.ok(lightLamp(q,i));
 assert.equal(q.count,3);assert.equal(q.lit,7);
});
test("星使三阶段前摇锁定目标，预警判定包含边缘，闪避穿过后不重复扣心",()=>{
 const f=challenge232(),p={x:752,y:530,dash:0};
 for(let i=0;i<3;i++){
  f.hp=104-i*35;f.next=0;
  assert.equal(pulse232(f,p,FIXED_DT),"wind");assert.equal(f.kind,i);
  const x=f.cx,y=f.cy;
  assert.equal(threatened232(f,{x,y:y+f.r}),true);
  assert.equal(threatened232(f,{x,y:y+f.r+1}),false);
  if(i===2)assert.equal(threatened232(f,{x,y}),false);
  f.cast=.001;f.ward=0;p.dash=i===1?.1:0;
  assert.equal(pulse232(f,p,FIXED_DT),i===0?"hit":"safe");
  assert.equal(pulse232(f,p,FIXED_DT),"");
  assert.equal(f.hearts,4);
 }
 const before=f.hp;p.x=107;
 assert.equal(strike232(f,p),-1);assert.equal(f.hp,before);
 assert.equal(strike232(f,p,true),14);assert.equal(strike232(f,p,true),0);
});

// The controller is tested through the same command methods the road delegates
// to. No browser timers or canvas operations run in the simulation.
function boot(id){
 const blank=()=>({style:{},dataset:{},appendChild(){},getContext(){},querySelector:blank});
 const s={coins:0,ore:0,life:{outfit:{}},cottage:{offset:0},veil232:{opened:7,cleared:0,relics:0}};
 const w={s,p:{},env:{sound(){}},root:blank(),keys:{},lite:true,saves:0,save(){this.saves++;},leaveHidden232(i){this.left=i;}};
 const doc=globalThis.document;
 globalThis.document={createElement:blank};
 try{return new Hidden232(w,id);}
 finally{if(doc)globalThis.document=doc;else delete globalThis.document;}
}
function run(h,n){
 for(let i=0;i<n&&!h.closed;i++)h.step(FIXED_DT);
}
function command(h,k="KeyF"){
 h.key(k);
 for(let i=0;i<1300&&h.target&&!h.closed;i++)h.step(FIXED_DT);
 assert.ok(!h.target,"navigation did not finish in "+h.id+" at "+h.p.x+","+h.p.y);
 run(h,85);
}
test("自动前往会穿过冰桥、往返树梯，三地均可通关、拾取宝箱、由出口返回",()=>{
 for(let i=0;i<3;i++){
  const h=boot(i);
  if(!i){
   assert.equal(h.pet.id,0);
   for(let j=0;j<6;j++)command(h);
   assert.equal(h.pet.id,3);
   run(h,100);
   assert.equal(h.q.bridge,1);
  }else if(i===1){
   for(let j=0;j<3;j++){command(h,"KeyK");command(h);}
   assert.ok(h.p.y<stairs.base);
  }else{
   for(let j=0;j<3;j++)command(h,"KeyK");
   command(h);
   assert.ok(h.fight);
   h.key("KeyJ");
   for(let j=0;j<1800&&h.fight;j++){
    if(h.fight.cast>0&&h.fight.cast<.09&&!h.cool)h.key("Space");
    h.step(FIXED_DT);
   }
   assert.equal(h.fight,null);
  }
  command(h);
  assert.ok(h.cleared,"not complete in "+i);
  assert.ok(h.claimed,"unclaimed in "+i);
  assert.equal(h.world.saves,2);
  command(h);
  assert.equal(h.world.left,i);
 }
});
