import test from "node:test";
import assert from "node:assert/strict";
import {exchangeState,fare,purchase,lot,onDuty,serve,order,tale,restorative,offer} from "../js/exchangeState240.js";
import {Exchange240,paintLanterns240} from "../js/exchange240.js";

function market(place="shop",city=5){
 const animals=Array.from({length:5},()=>({mood:37,bond:31}));
 const d={area:0,city,tickets:50,supply:1,visited:1,exchange:exchangeState(),pack:{animals},hatched:0};
 const s={coins:150},e=d.exchange;
 let saves=0,backs=0;
 const api={d,s,img(){return null;},hero(){},pet(){},finish(){backs++;},save(){saves++;},sound(){}};
 const w=new Exchange240(place,api);
 const tap=k=>{w.key(k,true);w.key(k,false);};
 return {d,s,w,e,tap,api,saves:()=>saves,backs:()=>backs};
}
test("古城 · 复兴错层、越区、坏档、透支不会损失票券",()=>{
 const {w,d,e,s,tap}=market("shop",2);
 assert.equal(purchase(d,0),false);assert.equal(tale(s,d,0,1),false);tap("Digit1");
 assert.equal(d.tickets,50);assert.equal(w.count,0);
 d.city=3;d.area=1;assert.equal(purchase(d,1),false);d.area=0;
 const old=fare(d,1);d.visited|=2;
 assert.equal(fare(d,1),old-2);
 d.tickets=old-3;assert.equal(purchase(d,1),false);assert.equal(e.stock[1],0);
 const safe=exchangeState({stock:[-5,120,2],tales:[33,1,0,-2],orders:-42,lights:64});
 assert.deepEqual(safe.stock,[0,0,2,0,0,0]);assert.equal(safe.lights,0);assert.equal(safe.tales[0],0);
});
test("商行 · 空手月台帮工，凭货单结算一次，送货需要备齐两样货品",()=>{
 const {s,d,e,w,tap}=market();
 d.tickets=0;tap("Tab");tap("Tab");tap("KeyF");
 assert.ok(w.preview);assert.equal(d.tickets,0);tap("KeyF");
 const codes=lot(d),stamp=e.shifts;
 tap("Digit"+((codes[0]+1)%6+1));assert.equal(w.preview,true);assert.equal(e.shifts,0);
 tap("KeyF");for(const k of codes)tap("Digit"+(k+1));
 assert.equal(d.tickets,4*codes.length);assert.equal(e.shifts,1);
 assert.equal(onDuty(d,stamp,codes),false);assert.equal(d.tickets,4*codes.length);
 tap("Tab");const [x,y]=order(d);
 tap("Digit"+(x+1));assert.equal(serve(s,d,0),false);
 tap("Digit"+(y+1));tap("Tab");tap("KeyF");assert.equal(s.coins,275);
 assert.equal(e.orders,1);assert.equal(d.supply,2);assert.equal(e.stock[x],0);
 assert.equal(serve(s,d,0),false);
});
test("八段夜话与诊疗有分支，重看不重领，调养只消耗一份树脂",()=>{
 for(let choice=0;choice<2;choice++){
  const {s,d,e}=market();
  for(let j=0;j<8;j++){
   assert.equal(tale(s,d,j,choice),true);assert.equal(tale(s,d,j,1-choice),false);
   assert.equal(e.tales[j],choice+1);
  }
  assert.equal(s.coins,438);assert.deepEqual(exchangeState(e),e);
  assert.equal(d.pack.animals[0].bond,choice?36:33);
  e.stock[1]=1;assert.equal(restorative(d,4),false);d.hatched=1;
  assert.ok(restorative(d,4));assert.equal(d.pack.animals[4].mood,100);assert.equal(e.stock[1],0);
  assert.equal(restorative(d,1),false);
 }
});
test("星辰灯会 · 失败和离场不扣特产，三次对准后挂灯，六盏完成只领取一次",()=>{
 const {d,w,e,tap,saves,backs}=market("festival");
 e.stock.fill(2);tap("Digit1");tap("KeyF");assert.equal(w.score,0);tap("Escape");
 assert.equal(e.stock[0],2);assert.equal(e.lights,0);
 for(let i=0;i<6;i++){
  tap("Digit"+(i+1));
  for(let k=0;k<3;k++){
   for(let j=0;j<700&&(w.cool>0||Math.abs(w.pos-w.goal)>.08);j++)w.step(1/120);
   tap("KeyF");
  }
  assert.equal(e.lights,(2<<i)-1);assert.equal(e.stock[i],1);
  assert.equal(offer(d,i),false);
  tap("Digit"+(i+1));assert.equal(e.stock[i],1);
 }
 assert.equal(d.tickets,95);assert.equal(saves(),6);
 assert.deepEqual(exchangeState(e),e);tap("Escape");tap("Escape");assert.equal(backs(),1);
});
test("站区 · 键鼠同路，画布菜单和灯阵无动态渐变，焦点丢失时清除按键",()=>{
 let depth=0;
 const c=new Proxy({save(){depth++;},restore(){depth--;assert.ok(depth>=0);},
  createRadialGradient(){assert.fail();},createLinearGradient(){assert.fail();}
 },{get:(o,k)=>o[k]??((...args)=>{for(const x of args)if(typeof x==="number")assert.ok(Number.isFinite(x));})});
 for(const place of ["shop","inn","vet","festival"]){
  const {w,api,e,tap}=market(place);
  e.stock.fill(1);e.lights=54;w.draw(c);
  const item=w.hit.find(q=>q.op==="act"&&q.id===0);
  w.pointer(item.x+4,item.y+5,true);w.draw(c);
  if(place==="shop")assert.equal(e.stock[0],2);
  if(place==="inn"||place==="vet"){tap("Digit1");w.draw(c);}
  w.key("ArrowRight",true);w.blur();assert.equal(w.keys.size,0);
  tap("Tab");w.draw(c);paintLanterns240(c,api,56,89,531);
  assert.equal(depth,0);
 }
});
