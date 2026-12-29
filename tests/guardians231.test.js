import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {guardians,sheets231,model231,portrait231,patchBounds,pose231,projectMouth,prepareGuardians,drawAnimal} from "../js/guardian231.js";
import {portrait217} from "../js/spiritArt217.js";

test("三套透明无损图集与十二组独立动作的裁切、眼睛和挂件注册点逐一对应",()=>{
 assert.equal(guardians.length,12);
 for(const name of sheets231){
   const b=readFileSync(new URL("../art/"+name+".webp",import.meta.url));
   assert.equal(b.toString("ascii",12,16),"VP8L");
   const dims=b.readUInt32LE(21);
   assert.deepEqual([1+(dims&16383),1+((dims>>>14)&16383),dims>>>28],[1254,1254,1]);
 }
 for(let i=0;i<4;i++)for(let tier=0;tier<3;tier++){
   const m=model231(i,tier),r=portrait231(i,tier),[x,y,w,h]=r;
   assert.equal(portrait217(i,tier),r);
   assert.ok(x>=0&&y>=0&&w>490&&h>450&&x+w<=1254&&y+h<=1254);
   assert.deepEqual([x+w*.5>627,y+h*.5>627],[i%2===1,i>=2]);
   assert.equal(m.joints[0][0],"head");
   for(const [u,v] of [...m.eyes,m.gem])assert.ok(u>=x&&v>=y&&u<x+w&&v<y+h);
   for(const [name,px,py,path] of m.joints){
     const [u,v,a,b]=patchBounds(path,r);
     assert.ok(u>=x&&v>=y&&u+a<=x+w&&v+b<=y+h&&a>0&&b>0);
     assert.ok(px>=u&&py>=v&&px<=u+a&&py<=v+b,i+" "+tier+" "+name);
   }
 }
});

test("步态按路程循环，蓄力与回落连续，受抚、缩头、休息及简化模式各自生效",()=>{
 for(let i=0;i<4;i++){
   const sample=(time,phase,gesture="",age=-1,lite=false)=>pose231({},i,time,lite,1,phase,gesture,age,0,1);
   const a=sample(1,0),b=sample(1,1);
   assert.ok(Math.abs(a.reach-b.reach)<1e-9&&Math.abs(a.wing-b.wing)<1e-9);
   assert.ok(a.reach*sample(1,.5).reach<0);
   assert.ok(sample(1,.33,"nap").blink);
   assert.ok(sample(1,0,"retreat").hx<0);
   assert.ok(sample(1,0,"stroke").blink);
   assert.deepEqual(a,sample(1,0,"",1.04));
   assert.deepEqual(sample(1,0,"",-1,true),sample(2,.2,"",.4,true));
   assert.ok(sample(1,0,"",.4).lift>a.lift);
   assert.ok(sample(1,0,"",.1).sy<a.sy);
   let last=a;
   for(let n=0;n<=125;n++){
     const v=sample(1,0,"",n/120);
     for(const k of Object.keys(v))if(k!=="blink"){
       assert.ok(Number.isFinite(v[k]));
       assert.ok(Math.abs(v[k]-last[k])<.4,k);
     }
     last=v;
   }
 }
});

test("青龙雷束起点随外观和转身对称，飞跃时跟随头颈而不漂浮",()=>{
 for(let j=0;j<3;j++){
   const p=pose231({},0,.4,false,0,0,"",.37,0,0);
   const l={},r={},idle={};
   projectMouth(l,j,p,500,538,450,-1);projectMouth(r,j,p,500,538,450,1);
   projectMouth(idle,j,pose231({},0,.4,false,0,0,"",-1,0,0),500,538,450,1);
   assert.ok(r.mouthX>640&&r.mouthX<745&&r.mouthY<idle.mouthY);
   assert.ok(Math.abs(l.mouthX+r.mouthX-1000)<1e-6);
   assert.equal(l.mouthY,r.mouthY);
 }
});

test("互动、饰品、转向和攻击共享画布与关节缓存，渲染时不分配贴图和渐变",()=>{
 const {document,Path2D}=globalThis;
 let alloc=0,depth=0,painted=0;
 function numbers(...args){for(const a of args)if(typeof a==="number")assert.ok(Number.isFinite(a));}
 function ramp(){alloc++;return {addColorStop(){}};}
 const c=new Proxy({
   save(){depth++;},restore(){assert.ok(depth-->0);},drawImage(img,...args){assert.ok(img);numbers(...args);painted++;},
   createRadialGradient:ramp,createLinearGradient:ramp
 },{get:(target,key)=>key in target?target[key]:numbers});
 try{
  globalThis.document={createElement(){alloc++;return {getContext:()=>c};}};
  globalThis.Path2D=class{constructor(){alloc++;}};
  prepareGuardians(Object.fromEntries(sheets231.map(k=>[k,{}])));
  const before=alloc;
  assert.equal(depth,0);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)for(const lite of [false,true]){
   for(const gesture of ["nap","alert","preen","lick","peek","perch","stroke","stretch","shoulder","chase","cast"]){
     const age=gesture==="cast"?.4:-1;
     painted=0;
     drawAnimal(c,i,j,500,610,500,i%2?1:-1,1.7,lite,.83,.33,gesture,age,true,15,.5,.22,{});
     assert.ok(painted>6);assert.equal(depth,0);
   }
  }
  assert.equal(alloc,before);
 }finally{
  if(document===undefined)delete globalThis.document;else globalThis.document=document;
  if(Path2D===undefined)delete globalThis.Path2D;else globalThis.Path2D=Path2D;
 }
});
