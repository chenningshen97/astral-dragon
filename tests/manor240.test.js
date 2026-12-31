import test from "node:test";
import assert from "node:assert/strict";
import {manorState,MANOR_ART,Manor240} from "../js/manor240.js";
import {place,tend,enlist,growth,ripeOdd,cook,trade,petAnimal,decors,plants,products,price,fav} from "../js/manorState240.js";

function harness(){
 let saves=0,backs=0;
 const a=manorState(),s={coins:25},d={manor:a,pair:[1,0],hatched:1,pack:{animals:[{mood:25},{mood:97}]}};
 const w=new Manor240({s,d,hero(){},pet(){},img(){return null;},finish(){backs++;},save(){saves++;},sound(){},lite:true});
 const tap=code=>{w.key(code,true);w.key(code,false);};
 const wait=n=>{for(let j=0;j<n;j++)w.step(1/120);};
 const click=(x,y)=>{w.pointer(x,y,true);w.pointer(x,y,false);wait(500);};
 return {a,s,w,d,tap,wait,click,saves:()=>saves,backs:()=>backs};
}
const round=a=>manorState(JSON.parse(JSON.stringify(a)));
test("庄园 · 坏档归一，旧档有初始摆设，100 件家具均为独立图格",()=>{
 const a=manorState({guest:18,seed:27,buyer:-1,items:[null,{zone:15,x:360,y:11},{zone:1,x:2e18,y:14,r:-1}],
  bins:[-1,34,Infinity],herd:[{love:104,due:-21}],beds:[{id:24,wet:true,level:8}]});
 assert.equal(a.guest,-1);assert.equal(a.seed,0);assert.equal(a.buyer,0);
 assert.deepEqual(a.bins.slice(0,3),[0,34,0]);assert.equal(a.items[1],null);
 assert.deepEqual(a.items[2],{zone:1,x:1332,y:378,r:0});assert.equal(a.beds[0].id,-1);assert.equal(a.beds[0].wet,false);
 assert.equal(a.herd[0].due,0);assert.deepEqual(round(a),a);
 assert.ok(manorState().items.some(Boolean));
 assert.equal(decors.length,100);
 assert.equal(new Set(decors.map(o=>o.sheet+"/"+o.id)).size,100);
 for(const o of decors)assert.ok(MANOR_ART.includes(o.sheet)&&o.id>=0&&o.id<o.cols*o.rows);
});
test("庄园 · 搬动、取消、收纳与四个摆放方向跨楼层独立保存",()=>{
 const {a,w,tap,wait}=harness();
 assert.equal(place(a,208,1,250,460,0),false);
 assert.equal(place(a,3,0,NaN,99,0),false);
 w.enter(1);tap("KeyB");tap("Digit2");const saved=a.items[1];
 assert.equal(w.edit.id,1);tap("KeyR");tap("Escape");assert.equal(w.mode,"catalog");assert.deepEqual(a.items[1],saved);
 tap("Escape");w.enter(2);tap("KeyB");tap("Digit2");tap("KeyR");
 w.key("ArrowLeft",true);wait(36);w.key("ArrowLeft",false);tap("KeyF");
 assert.ok(a.items[1].x<w.p.x);assert.equal(a.items[1].r,(saved.r+1)%4);assert.equal(a.items[1].zone,2);
 assert.deepEqual(round(a),a);tap("KeyB");tap("Digit2");tap("KeyX");
 assert.equal(round(a).items[1],null);
 tap("KeyB");tap("BracketLeft");assert.equal(w.page,3);w.choose(99);w.pointer(970,483,true);w.pointer(860,543,false);
 tap("KeyF");assert.deepEqual(a.items[99],{zone:2,x:860,y:543,r:0});
});
test("庄园 · 24 种新作物均经历六个不同阶段，温室加速，果树多季结果",()=>{
 assert.equal(new Set(plants).size,24);
 for(let id=0;id<24;id++){
  const a=manorState();a.seed=id;a.bins.fill(0);
  const t=1e6;tend(a,0,t,"act",.8);tend(a,4,t,"act",.8);
  const b=a.beds[0];
  assert.ok(b.end>a.beds[4].end);
  for(let n=0;n<=5;n++)assert.equal(growth(b,t+Math.ceil(n*(b.end-t)/5)),n);
  const before=b.end;
  tend(a,0,before);assert.equal(a.harvests,1);assert.equal(a.bins[id],1);assert.equal(b.id,id<18?-1:id);
  assert.deepEqual(round(a),a);tend(a,0,before);assert.equal(a.harvests,1);
 }
});
test("庄园 · 浇水、施肥、神兽协作不倒生长，不重复加速或领取变异果",()=>{
 const a=manorState(),t=1e6;a.seed=0;
 tend(a,0,t,"act",.28);tend(a,4,t,"act",.28);
 assert.equal(enlist(a,2,t+1),1);assert.equal(a.beds[0].blessing,0);assert.equal(a.beds[4].blessing,4);
 const end=a.beds[4].end;assert.equal(enlist(a,2,t+2),0);assert.equal(a.beds[4].end,end);
 const n=t+9400,b=a.beds[0],old=growth(b,n);assert.equal(ripeOdd(b),false);
 assert.equal(enlist(a,0,n),2);assert.equal(enlist(a,0,n),0);
 assert.ok(growth(b,n)>=old);assert.equal(enlist(a,1,n),2);assert.equal(enlist(a,3,n),2);
 assert.equal(ripeOdd(b),true);assert.ok(tend(a,0,n,"fertilize"));
 assert.equal(a.soil,5);assert.equal(tend(a,0,n,"fertilize"),"");
 const u=round(a);tend(u,0,u.beds[0].end);
 assert.equal(u.bins[36],1);assert.equal(u.odd,1);assert.equal(u.harvests,1);assert.equal(u.bins[0],4);
});
test("庄园 · 动物产物一次一份，厨房按配方扣料，客人按喜好付款",()=>{
 const {a,s}=harness();a.bins.fill(0);const t=1e6;
 for(let i=0;i<4;i++){
  assert.ok(petAnimal(a,i,t));assert.equal(petAnimal(a,i,t+12000),"");assert.equal(a.bins[24+i],0);
  assert.ok(petAnimal(a,i,t+17000));assert.ok(petAnimal(a,i,t+17000));assert.equal(a.bins[24+i],1);
 }
 assert.equal(cook(a,1),false);assert.equal(a.bins[27],1);
 a.bins[6]=1;assert.ok(cook(a,1));assert.equal(a.bins[6],0);assert.equal(a.bins[27],0);
 assert.equal(fav(a,0),true);const cost=price(a,29);
 assert.equal(trade(s,a,29),cost);assert.equal(a.buyer,1);assert.equal(s.coins,25+cost);
 assert.equal(trade(s,a,29),0);assert.equal(a.sales,1);assert.equal(s.coins,25+cost);
 assert.deepEqual(round(a),a);
});
test("庄园 · 点击和键盘能到达客厅、二楼、浴室、花房与庭院，邀请、赠礼、退场各自提交一次",()=>{
 const {w,a,tap,click,backs,saves,d}=harness();
 click(409,242);assert.equal(w.zone,1);
 click(212,589);assert.equal(w.mode,"invite");tap("Digit3");assert.equal(a.guest,2);
 click(860,574);assert.equal(w.mode,"gift");tap("Digit1");assert.equal(a.bins[0],0);assert.ok(a.goodwill[2]>0);
 click(1279,312);assert.equal(w.zone,2);click(1127,607);assert.equal(w.zone,5);
 click(701,342);assert.equal(d.pack.animals[1].mood,100);
 for(const z of [2,1,0]){tap("Escape");assert.equal(w.zone,z);}
 click(632,213);assert.equal(w.zone,7);
 tap("KeyQ");tap("ArrowLeft");tap("KeyF");assert.equal(a.seed,23);
 click(347,475);assert.equal(a.beds[4].id,23);tap("KeyF");assert.equal(a.beds[4].wet,true);
 tap("KeyX");assert.equal(a.beds[4].id,23);tap("KeyX");assert.equal(a.beds[4].id,-1);
 tap("Escape");assert.equal(w.zone,0);assert.equal(backs(),0);
 tap("Escape");tap("Escape");assert.equal(backs(),1);assert.ok(saves()>=8);
});
test("庄园 · 每间房、每页图册与菜单的绘制变换平衡，无动态渐变与异常坐标",()=>{
 const {w,a,tap,wait}=harness();a.bins.fill(2);
 let depth=0;
 const c=new Proxy({
  save(){depth++;},restore(){depth--;assert.ok(depth>=0);},
  createRadialGradient(){assert.fail("no gradients");},createLinearGradient(){assert.fail("no gradients");}
 },{get:(o,k)=>o[k]??((...args)=>{for(const n of args)if(typeof n==="number")assert.ok(Number.isFinite(n));})});
 for(let i=0;i<10;i++){w.enter(i);wait(20);w.draw(c);}
 w.a.guest=1;
 for(const mode of ["stock","mill","cook","gift","invite","catalog","market","seed","beast","diary"]){
  w.open(mode);
  for(let i=0;i<5;i++){w.draw(c);w.flip(1);}
 }
 w.enter(9);w.use(w.nodes[0]);w.draw(c);assert.equal(w.mode,"fishing");tap("KeyF");assert.equal(a.bins[37],2);
 wait(94);tap("KeyF");assert.equal(a.bins[37],3);w.use(w.nodes[0]);assert.equal(w.mode,"");
 assert.equal(depth,0);assert.equal(products.length,a.bins.length);
});
