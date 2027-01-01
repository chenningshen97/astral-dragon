import {test} from "node:test";
import assert from "node:assert/strict";
import {ground241} from "../js/flowGround241.js";
import {Hunt240} from "../js/hunt240.js";
import {drawFlow241} from "../js/flowArt241.js";
import {flowPose241,carry244} from "../js/flowPose241.js";
import {skills241} from "../js/flowData241.js";
import {Ascend250} from "../js/ascend250.js";
import {Extreme244} from "../js/extreme244.js";
import {planFoley242,KEYS242} from "../js/foley242.js";

function field(w){
 const p={x:140,y:310};
 return {weapon:w,ascend:new Ascend250(),a:{player:()=>p}};
}
const target={x:329,y:283};
function render(f,lite=false,scale=1){
 let hash=17,operations=0;
 const anchors=[],stack=[];
 const c={globalAlpha:.86,globalCompositeOperation:"source-over",
  save(){stack.push([this.globalAlpha,this.globalCompositeOperation]);},
  restore(){assert.ok(stack.length);[this.globalAlpha,this.globalCompositeOperation]=stack.pop();}
 };
 for(const key of ["translate","rotate","scale","moveTo","lineTo","beginPath","closePath",
  "arc","ellipse","bezierCurveTo","quadraticCurveTo","stroke","fill","drawImage","rect","clip"]){
  c[key]=function(...args){
   operations++;hash=(Math.imul(31,hash)+key.length)|0;
   assert.ok(this.globalAlpha>=0&&this.globalAlpha<=1);
   if(key==="translate")anchors.push(args);
   if(key==="ellipse")assert.ok(args[2]>=0&&args[3]>=0);
   for(const arg of args)if(typeof arg==="number"){
    assert.ok(Number.isFinite(arg),key);
    hash=(Math.imul(31,hash)+Math.round(arg*1000))|0;
   }
  };
 }
 for(const front of [false,true]){
  drawFlow241(c,f,140,310,2.41,lite,front,scale);
  assert.equal(c.globalAlpha,.86);assert.equal(c.globalCompositeOperation,"source-over");
  assert.equal(stack.length,0);
 }
 return {hash,operations,anchors};
}
test("进阶、星穹斩和普通处决有十八套独立演出，猎场和原野锚点一致",()=>{
 const signatures=new Set();
 for(const kind of ["art","sky","execute"])for(let w=0;w<6;w++){
  const f=field(w),e=f.ascend.show(f,kind,target,w===3?1:3);
  let sig="",full=0,low=0;
  for(let j=0;j<24;j++){
   e.life=e.max*(1-j/24);
   const before={...e},a=render(f);
   assert.equal(render(f).hash,a.hash);
   assert.deepEqual(e,before);
   full+=a.operations;low+=render(f,true).operations;
   sig+="."+a.hash;
   if(j===5)for(const s of [1,1.20]){
    assert.ok(render(f,false,s).anchors.some(([x,y])=>x===target.x&&y===target.y));
   }
  }
  assert.ok(low<full,kind+" "+w);
  signatures.add(sig);
  e.life=0;assert.equal(render(f).operations,0);
 }
 assert.equal(signatures.size,18);
});

test("飞剑分十二路追踪，血月终舞、三种禁咒、完美闪避及待机印记互不串色",()=>{
 const paths=new Set(),f=field(0);
 for(let i=0;i<12;i++){
  const e=f.ascend.show(f,"flight",target,i);e.life*=.62;
  paths.add(render(f).hash);
  e.tx-=33;assert.ok(render(f,true,1.2).anchors.some(([x,y])=>x===target.x-33&&y===target.y));
  e.life=0;
 }
 assert.equal(paths.size,12);
 const seen=new Set();
 for(const [w,kind,n] of [[3,"art",0],[3,"art",1],[3,"art",2],[1,"art",50],[1,"coda",100],[4,"parry",0]]){
  const state=field(w);state.ascend.show(state,kind,target,n).life*=.62;
  seen.add(render(state).hash);
 }
 assert.equal(seen.size,6);
 f.ascend.stock=12;const twelve=render(f).hash;
 f.ascend.stock=1;assert.notEqual(render(f).hash,twelve);
 f.weapon=1;assert.equal(render(f).operations,0);
 f.ascend.moon=10;assert.ok(render(f).operations>0);
 f.ascend.reset();assert.equal(render(f).operations,0);
});

test("同一目标的高阶演出保留旧逻辑但不会重叠两个终结层",()=>{
 for(const [w,kind,n] of [[0,"galaxy",6],[1,"blood",50],[3,"overload",1],[4,"sakura",3],[5,"quake",3],[5,"rift",5]]){
  const f=field(w);f.extreme=new Extreme244();
  f.ascend.show(f,"art",target,w===3?1:n).life*=.77;
  const before=render(f).hash;
  f.extreme.show(f,kind,target,n);
  f.extreme.fx[0].life*=.77;
  assert.equal(render(f).hash,before);
  assert.ok(f.extreme.fx[0].life>0);
 }
});

test("进阶动作只影响身体重心与持剑姿势，收势复原，追击时不重复推高身体",()=>{
 for(let w=0;w<6;w++){
  const f=field(w),e=f.ascend.show(f,"art",target,1);
  f.cast={...skills241[w*4+3],u:.64};f.extreme=new Extreme244();
  const original=flowPose241({...f,ascend:null},0,{});
  e.life=e.max-.09;
  const contact=flowPose241(f,0,{});
  assert.equal(contact.index,original.index);
  for(const key of ["rise","swing","tilt","dx","pull","sy"])assert.ok(Number.isFinite(contact[key]));
  assert.notDeepEqual(contact,original);
  e.life=0;assert.deepEqual(flowPose241(f,0,{}),original);
  f.cast=null;
  f.ascend.show(f,"sky",target).life=.895;
  const sp={motion:0,lift:0,tilt:0,squashY:1};
  carry244(sp,f,{follow:"execute"},0,1,1,0);
  assert.equal(sp.lift,0);
  carry244(sp,f,{},0,1,1,0);
  assert.ok(sp.lift>0);
 }
});

test("六武进阶三段拟音沿用已烘焙音色，按命中时间错峰，处决与星穹斩有不同落点",()=>{
 for(const type of ["ascend250","execute250","sky250"]){
  const timbres=new Set();
  for(let w=0;w<6;w++){
   const q=planFoley242(type,w,0);
   for(const key of [q.key,q.layer,q.tail])assert.ok(KEYS242.includes(key));
   assert.ok(q.gain<1&&q.gain>q.mix&&q.mix>q.tailGain&&q.tailGain>0);
   assert.ok(q.offset>0&&q.tailOffset>q.offset);
   assert.ok(q.heavy&&q.pitch>.65&&q.pitch<1.45&&q.pan*q.endPan<0);
   if(type==="sky250")assert.ok(q.offset>planFoley242("execute250",w,0).offset);
   timbres.add(q.key+"."+q.layer);
  }
  assert.equal(timbres.size,6);
 }
 const cue=(w,n)=>planFoley242("ascend250",w,n);
 assert.equal(new Set([0,1,2].map(n=>cue(3,n).layer)).size,3);
 assert.notDeepEqual(cue(1,50),cue(1,100));
 assert.equal(cue(-1,0),null);assert.equal(cue(6,0),null);
});

test("原野与猎场将招式、武器和元素传给同一限幅通道，处决首帧就有打击声和受击光",async()=>{
 const keys=["document","window","AudioContext","fetch","Worker"];
 const original=keys.map(k=>globalThis[k]),plays=[];
 let ctx;
 const node=()=>({connect(){},disconnect(){}});
 const param=()=>({value:1,setValueAtTime(){},linearRampToValueAtTime(){}});
 try{
  globalThis.document={hidden:false};
  globalThis.fetch=async()=>({ok:false,status:404});
  globalThis.Worker=class{
   constructor(){
    queueMicrotask(()=>{
     this.onmessage({data:KEYS242.map(key=>({key,v:0,pcm:{key,length:800}}))});
     this.onmessage({data:null});
    });
   }
   terminate(){}
  };
  globalThis.AudioContext=class{
   constructor(){this.currentTime=0;ctx=this;}
   createGain(){return {...node(),gain:param()};}
   createDynamicsCompressor(){return {...node(),threshold:{},knee:{},ratio:{},attack:{},release:{}};}
   createBuffer(){return {duration:.3,copyToChannel(pcm){this.key=pcm.key;}};}
   createBufferSource(){return {...node(),playbackRate:{},start(t){this.at=t;plays.push(this);}};}
   createStereoPanner(){return {...node(),pan:param()};}
  };
  globalThis.window={AudioContext};
  const audio=await import("../js/audio.js?art250");
  audio.awaken();await Promise.resolve();
  for(let w=0;w<6;w++){
   const s={level:13,hp:78,forge217:{hits:[0,0,0,0,0,0]}};
   const ground=ground241({s,p:{x:140,y:310,ars:{weapon:w}},emit(event,...args){
    if(event==="flow241")audio.fxAudio(...args);
   }});
   const hunt=new Hunt240(0,{s,d:{blade:w,pair:[0,1],hatched:1},difficulty:"hard",sound:audio.fxAudio});
   for(const f of [ground,hunt.flow241])for(const kind of ["art","execute","sky"]){
    f.ascend.reset();ctx.currentTime+=1;
    const type=kind==="art"?"ascend250":kind+"250",cue=planFoley242(type,w,2);
    const e=f.ascend.show(f,kind,target,2);
    audio.fxAudio(type,w,2); // same quantum must not double the sound
    assert.deepEqual(plays.map(src=>src.buffer.key),[cue.key,cue.layer,cue.tail]);
    assert.equal(plays[0].at,ctx.currentTime);
    assert.equal(plays[1].at,ctx.currentTime+cue.offset);
    assert.equal(plays[2].at,ctx.currentTime+cue.tailOffset);
    if(kind!=="art"){
     const first=render(f);
     e.life=0;assert.notEqual(first.hash,render(f).hash);
    }
    for(const src of plays)src.onended();
    plays.length=0;
   }
  }
  assert.equal(audio.getAudioStats().activeVoices,0);
 }finally{
  keys.forEach((key,i)=>{if(original[i]===undefined)delete globalThis[key];else globalThis[key]=original[i];});
 }
});

test("六武流光 · 百连、三种禁咒及进阶技双向锚定，不消耗计时或改变战斗状态",()=>{
 const sets=[[1,"coda",100],[1,"art",50],[0,"art",12],[3,"art",0],[3,"art",1],[3,"art",2],
  [4,"art",1],[4,"parry",1],[5,"art",2],[5,"art",3]];
 const paths=new Set();
 for(const [w,kind,n] of sets){
  const f=field(w),e=f.ascend.show(f,kind,target,n);
  let full=0,low=0,trace="";
  for(const reverse of [false,true])for(let j=0;j<32;j++){
   e.tx=reverse?-111:target.x;
   e.life=e.max*(1-j/32);
   const before={...e},a=render(f,false,1.2),b=render(f,true,1.2);
   assert.deepEqual(e,before);
   assert.equal(render(f,false,1.2).hash,a.hash);
   assert.ok(a.anchors.some(([x,y])=>x===e.tx&&y===target.y));
   full+=a.operations;low+=b.operations;
   trace+=a.hash+".";
  }
  assert.ok(full>low,kind+" "+w+" / "+n);
  paths.add(trace);
  f.ascend.reset();assert.equal(render(f).operations,0);
 }
 assert.equal(paths.size,sets.length);
});

test("百连红莲 · 仅在百连触发新花阵，命中后的绽放不依赖存留的施法姿势",()=>{
 const f=field(1);f.ascend.moon=7;
 f.weave={count:50};const base=render(f).hash;
 f.weave.count=99;assert.equal(render(f).hash,base);
 f.weave.count=100;const bloom=render(f);
 assert.notEqual(bloom.hash,base);
 f.weave.count=1e6;assert.equal(render(f).operations,bloom.operations);
 f.weave.count=0;f.ascend.moon=0;
 const e=f.ascend.show(f,"coda",target,100);
 const start=render(f);e.life=e.max*.67;
 assert.notEqual(render(f).hash,start.hash);
 e.life=0;assert.equal(render(f).operations,0);
});

test("万剑归宗 · 十二条剑路相异，在追加伤害时到达同一目标",()=>{
 const f=field(0),starts=new Set(),ends=[];
 for(let n=0;n<12;n++){
  const e=f.ascend.show(f,"flight",target,n);
  e.life=e.max-.085;starts.add(render(f).hash);
  e.life=e.max-.255;
  const {anchors}=render(f);
  assert.ok(anchors.some(([x,y])=>Math.abs(x)<.01&&Math.abs(y+38)<.01));
  ends.push(e.life);e.life=0;
 }
 assert.equal(starts.size,12);assert.ok(ends.every(x=>x>0));
});
