import assert from "node:assert/strict";
import test from "node:test";
import {fresh} from "../js/story.js";
import {book241} from "../js/flowHud241.js";
import {ready243,weaveKeys243,weaveCue243,weaveSilk243} from "../js/veil243.js";

function probe(){
 const labels=[],stack=[];
 const check=(...args)=>{
  for(const n of args)if(typeof n==="number")assert.ok(Number.isFinite(n));
 };
 const c=new Proxy({
  globalAlpha:1,
  fillText(s,...args){labels.push(s);check(...args);},
  save(){stack.push(c.globalAlpha);},
  restore(){assert.ok(stack.length);c.globalAlpha=stack.pop();},
  createLinearGradient:assert.fail,createRadialGradient:assert.fail
 },{get:(o,k)=>o[k]??check});
 return {c,labels,stack};
}
test("绯影连舞 · 提前按和亮金后都只放行指定接招和已冷却的终舞",()=>{
 const f={weapon:1,cd:Array(8).fill(5),weave:{count:5,next:1,open:false}};
 assert.ok(ready243(f,1));
 f.weave.open=true;
 assert.ok(ready243(f,1));
 assert.ok(!ready243(f,-1)&&!ready243(f,0)&&!ready243(f,3));
 f.cd[7]=0;
 assert.ok(ready243(f,3));
 f.weave.count=3;
 assert.ok(!ready243(f,3));
 f.weapon=0;
 assert.ok(!ready243(f,1));
});
test("绯影连舞 · 首击前与预输入后提示下一个手动按键，队列已满只可接终舞",()=>{
 const a={open:false,count:0,next:-2,prompt:-1,canEnd:false,buffered:0};
 const f={weapon:1,cd:Array(8).fill(0),weave:a};
 const {c,labels}=probe();
 weaveCue243(c,f,0,0);
 assert.ok(labels.includes("J")&&labels.includes("可按")&&ready243(f,-1));
 a.next=-1;a.prompt=1;a.buffered=1;labels.length=0;
 weaveCue243(c,f,0,0);
 assert.ok(labels.includes("I")&&!labels.includes("J"));
 assert.ok(!ready243(f,-1)&&ready243(f,1));
 a.buffered=4;a.prompt=-2;a.canEnd=true;labels.length=0;
 weaveCue243(c,f,0,0);
 assert.ok(labels.includes("L 可收尾")&&ready243(f,3)&&!ready243(f,-1));
 a.canEnd=false;a.buffered++;labels.length=0;
 weaveCue243(c,f,0,0);
 assert.ok(labels.includes("已预输入")&&!ready243(f,3));
});
test("绯影连舞 · 武学谱与地面指引读改键，猎场沿用固定键位",()=>{
 const s=fresh(),label=(_,k)=>({KeyJ:"B",KeyU:"C",KeyI:"D",KeyL:"V"})[k]||k.slice(3);
 const book=book241(s,1,label,false);
 assert.match(book,/绯影连舞.*<kbd>C.*<kbd>B.*<kbd>D.*<kbd>B.*<kbd>C.*<kbd>V.*绯影终舞/);
 assert.match(book,/提前按.*1\.2 秒/);
 assert.doesNotMatch(book241(s,0,label,false),/绯影连舞/);
 const {c,labels}=probe(),a={open:true,count:4,next:-1,gate:.5,phase:.8};
 const f={weapon:1,cd:Array(8).fill(0),weave:a};
 weaveKeys243(s,label);weaveCue243(c,f,0,0,true);
 assert.ok(labels.includes("B")&&labels.includes("V 终"));
 labels.length=0;weaveCue243(c,f,0,0);
 assert.ok(labels.includes("J")&&labels.includes("L 终"));
});
test("绯影连舞 · 预告、收刀与失误画面不改计时，不分配渐变",()=>{
 const {c,labels,stack}=probe();
 for(const lite of [false,true])for(let i=0;i<=50;i++){
  const t=i/50;
  for(const a of [
   {open:t>=.53,phase:t,gate:.53,count:6,flash:(1-t)*.19,next:1},
   {count:0,next:-2,end:.6*t,last:9},
   {count:0,next:-2,last:7,fade:.8*t,reason:"慢了"}
  ]){
   const f=Object.freeze({weave:Object.freeze(a),clock:t,weapon:1,cd:Array(8).fill(0)});
   weaveSilk243(c,f,10,10,lite);weaveCue243(c,f,10,10);
   assert.equal(c.globalAlpha,1);assert.equal(stack.length,0);
  }
 }
 assert.ok(labels.some(s=>s.includes("绯影终舞"))&&labels.some(s=>s.includes("慢了")));
});
