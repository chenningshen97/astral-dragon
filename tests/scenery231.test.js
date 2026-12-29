import test from "node:test";
import assert from "node:assert/strict";
import {cubStep,riftOpen,drawCub,drawRift,drawThread,drawWolfLife} from "../js/prologueArt230.js";
import {guardian} from "../js/wildArt230.js";
import {duel230,command230} from "../js/wildState230.js";

test("奶糕退到露弥身后，再跳回身边。两次落地和星裂展开都平滑收尾",()=>{
 assert.equal(cubStep(2,1),0);
 assert.equal(cubStep(3,1),cubStep(4,0));
 for(const [fn,span] of [[t=>cubStep(3,t),.44],[t=>1-cubStep(4,t),.56],[riftOpen,.83]]){
  assert.equal(fn(-1),0);assert.equal(fn(span),1);assert.equal(fn(100),1);
  assert.equal(fn(.5*span),.5);
  for(let j=1;j<=120;j++){
   const delta=fn(span*j/120)-fn(span*(j-1)/120);
   assert.ok(delta>0&&delta<.013);
   if(j===1||j===120)assert.ok(delta<.0003);
  }
 }
});

// Fail if a frame allocates gradients, leaks a transform or passes NaN
// to a draw call. No DOM, OffscreenCanvas or browser assets are required.
function canvas(){
 const calls=[];
 let depth=0;
 const c=new Proxy({},{
  get(_,key){
   if(key==="measureText")return ()=>({width:100});
   if(key==="save")return ()=>++depth;
   if(key==="restore")return ()=>assert.ok(--depth>=0);
   assert.doesNotMatch(key,/create.*Gradient/);
   return (...args)=>{
    for(const v of args)if(typeof v==="number")assert.ok(Number.isFinite(v));
    calls.push([key,...args]);
   };
  }
 });
 return {c,calls,done:()=>assert.equal(depth,0)};
}

test("星裂和奶糕使用预烘焙素材，减弱特效保留关键演出",()=>{
 const kit={dial:{},bell:{},hour:{},sky:{},shadow:{},bar:{}};
 for(const lite of [true,false]){
  const {c,calls,done}=canvas();
  drawRift(c,kit,4,2,lite);drawThread(c,kit,4,2,lite);
  drawCub(c,kit,{},4,4,.3,true,lite);drawWolfLife(c,kit,2);done();
  const images=calls.filter(r=>r[0]==="drawImage").map(r=>r[1]);
  for(const key of ["dial","bell","shadow","bar","sky"])assert.ok(images.includes(kit[key]));
  assert.equal(images.includes(kit.hour),!lite);
 }
});

test("秘境切磋在五种伙伴招式及两档画质下保留 137 判定圈，绘制不改写战况",()=>{
 const img={width:140,height:137};
 for(const lite of [false,true])for(let kind=0;kind<5;kind++){
  const {c,calls,done}=canvas();
  const fight=duel230(0);
  command230(fight,kind,155);fight.clock=.37;fight.x=810;fight.y=608;
  const state={...fight};
  const kit={twinkle:Array(5).fill(img),pets:[[img,img,img,img]],shadow:img,
   den:{exhibits:Array(13).fill(img)}};
  guardian({c,kit,t:2,a:{site:0},fight,fx:556,fy:619,p:{x:770,y:613},
   pet:{id:kind%4,frost:kind===4},lite});
  assert.ok(calls.some(r=>r[0]==="arc"&&r[3]===137));
  done();assert.deepEqual(fight,state);
 }
});
