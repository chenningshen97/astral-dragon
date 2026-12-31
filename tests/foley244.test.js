import {test} from "node:test";
import assert from "node:assert/strict";
import {KEYS242,VARIANTS242,planFoley242,bake242,RATE242} from "../js/foley242.js";
import {carry244,flowPose241} from "../js/flowPose241.js";
import {skills241} from "../js/flowData241.js";

const cue=(kind,n)=>planFoley242("extreme244",kind,n);

test("极境招式沿用音效库，追斩声像交替，六种终结有各自的音色",()=>{
 const end=new Set();
 for(const name of ["galaxy","moon","plunge","magic","sakura","rift"])end.add(cue(name,3).key);
 assert.equal(end.size,6);
 for(const kind of ["sword","galaxy","blood","moon","plunge","thunder","air","magic","overload","parry","sakura","guard","quake","rift"]){
  const a=cue(kind,3);
  assert.ok(KEYS242.includes(a.key),kind);
  assert.ok(a.gap>=.05&&a.gain>0&&a.gain<1&&a.pitch>.65&&a.pitch<1.45);
 }
 for(let i=2;i<=6;i++){
  assert.ok(cue("sword",i).pitch>cue("sword",i-1).pitch);
  assert.equal(cue("sword",i).pan,-cue("sword",i-1).pan);
 }
 assert.ok(cue("parry",3).gain>cue("parry",1).gain);
 assert.ok(cue("quake",5).pitch<cue("quake",4).pitch);
 assert.equal(cue("missing",0),null);
});

test("长枪首击共享一个雷鸣，追击只有短脉冲，能量快速衰减",()=>{
 const main=cue("plunge",2),echo=cue("thunder",1),follow=cue("thunder",0);
 assert.deepEqual(main,echo);
 assert.notEqual(follow.tag,main.tag);
 assert.ok(follow.gain<main.gain&&follow.gap<=.065);
 const energy=(pcm,start)=>{
  let total=0;
  for(let i=Math.floor(start*RATE242);i<pcm.length;i++)total+=pcm[i]**2;
  return total;
 };
 for(let v=0;v<VARIANTS242;v++){
  const big=bake242(main.key,v),small=bake242(follow.key,v);
  assert.ok(big.length>.6*RATE242&&small.length<.26*RATE242);
  assert.ok(energy(small,.16)<energy(small,0)*.05);
  assert.ok(energy(big,.16)>energy(big,0)*.05);
 }
});

test("法杖九种配方均有专属主音、错时细节和抬手弧线",()=>{
 const pairs=new Set(),hands=new Set();
 for(let i=0;i<9;i++){
  const spell=cue("magic",i),overload=cue("overload",i);
  assert.ok(KEYS242.includes(spell.layer));
  assert.ok(spell.offset>.01&&spell.offset<.11&&spell.mix<spell.gain);
  assert.ok(overload.gain>spell.gain&&overload.mix>spell.mix);
  pairs.add(spell.key+"."+spell.layer);
  const hand=flowPose241({cast:{...skills241[14],u:.33},extreme:{spell:i,over:1.69}},0,{});
  hands.add([hand.rise,hand.swing,hand.pull].join());
 }
 assert.equal(pairs.size,9);
 assert.equal(hands.size,9);
 assert.equal(cue("magic",9),null);
});

test("六武极境演出沿用既有攻击时钟，收势落地，不改战斗数据",()=>{
 for(const id of [0,3,7,8,9,10,11,19,23]){
  let altered=0;
  const out={};
  for(let i=0;i<=120;i++){
   const cast={...skills241[id],u:i/120,bank243:50,charge:1};
   const plain=flowPose241({cast},0,{});
   const enhanced=Object.freeze({...cast,pursuit244:id===0,special244:cast.slot===3,aerial244:cast.w===2,fromAir244:id===11});
   const flow=Object.freeze({cast:enhanced,extreme:Object.freeze({thunder:6})});
   assert.equal(flowPose241(flow,0,out),out);
   assert.ok(Object.values(out).every(Number.isFinite));
   assert.ok(out.index>=0&&out.index<=15&&out.rise>=0&&out.rise<96);
   assert.ok(out.sy>.8&&out.sy<1.1);
   assert.equal(out.trail,plain.trail);
   if(out.tilt!==plain.tilt||out.swing!==plain.swing)altered++;
   if(i===120)assert.equal(out.rise,0);
  }
  assert.ok(altered>35,"skill "+id);
 }
 const impact=flowPose241({cast:{...skills241[11],aerial244:true,u:.57}},0,{});
 assert.ok(impact.rise<1e-6);
 const start=fromAir244=>flowPose241({cast:{...skills241[11],aerial244:true,fromAir244,u:0}},0,{});
 assert.equal(start(false).rise,0);
 assert.equal(start(true).rise,34);
});

test("长枪追空平滑升降，衔接连刺不重跳，K 与 L 的落地各自独立",()=>{
 const f={weapon:2,clock:1,extreme:{airStart:1,air:1.45}};
 const body=()=>({lift:0,tilt:0,squashY:1,motion:0});
 const testPose=p=>{
  const sp=body();carry244(sp,f,p,0,1,1,0);return sp.lift;
 };
 assert.equal(testPose(),0);
 f.clock=1.078;assert.ok(Math.abs(testPose()-17)<.01);
 f.clock=1.38;assert.equal(testPose(),34);
 f.cast={id:10};assert.equal(testPose(),34);
 f.cast={id:11};assert.equal(testPose(),0);
 f.cast=null;f.extreme.air=.12;assert.ok(testPose()>0&&testPose()<34);
 f.extreme.air=0;assert.equal(testPose(),0);
 const p={ars:{weapon:2,skill:{weapon:2,life:.3,age:.11}},cast:.28};
 assert.equal(testPose(p),29);
 p.ars.skill.age=.188;assert.equal(testPose(p),0);
 p.enhanced=true;p.cast=.51;assert.ok(testPose(p)>75);
 p.cast=.24;assert.equal(testPose(p),0);
});

test("极境外观六种待机重心，动作或未解锁时不改变站姿",()=>{
 const f={extreme:{cosmetic:true}},bank=new Set();
 for(let w=0;w<6;w++){
  f.weapon=w;
  const sp={motion:-1,lift:0,squashY:1,tilt:0};
  const wing=carry244(sp,f,null,2,1,1,1);
  assert.ok(wing>0&&wing<.2&&Math.abs(sp.tilt)<.04);
  bank.add(sp.tilt);sp.motion=0;
  const initial={...sp};
  assert.equal(carry244(sp,f,null,2,1,1,1),0);assert.deepEqual(sp,initial);
 }
 assert.equal(bank.size,6);
 f.extreme.cosmetic=false;
 const sp={motion:-1,tilt:0,squashY:1,lift:0};
 assert.equal(carry244(sp,f,null,0,1,1,1),0);
 assert.equal(sp.tilt,0);
});

test("真实音效入口合并同帧群体落雷，八刺各有电响，魔法双层均走并发限制",async()=>{
 const keys=["document","window","AudioContext","fetch","Worker"];
 const old=keys.map(k=>globalThis[k]);
 const plays=[];
 let context;
 const node=()=>({connect(){},disconnect(){}});
 const param=()=>({value:1,setValueAtTime(){},linearRampToValueAtTime(){}});
 try{
  globalThis.document={hidden:false};
  globalThis.fetch=async()=>({ok:false,status:404});
  globalThis.Worker=class{
   constructor(){
    queueMicrotask(()=>{
     const data=KEYS242.map(key=>({key,v:0,pcm:{key,length:800}}));
     this.onmessage({data});this.onmessage({data:null});
    });
   }
   terminate(){}
  };
  globalThis.AudioContext=class{
   constructor(){this.currentTime=0;context=this;}
   createGain(){return {...node(),gain:param()};}
   createDynamicsCompressor(){return {...node(),threshold:{},knee:{},ratio:{},attack:{},release:{}};}
   createBuffer(){return {duration:.3,copyToChannel(pcm){this.key=pcm.key;}};}
   createBufferSource(){return {...node(),playbackRate:{},start(t){this.at=t;plays.push(this);}};}
   createStereoPanner(){return {...node(),pan:param()};}
  };
  globalThis.window={AudioContext};
  const audio=await import("../js/audio.js?extreme244");
  audio.awaken();await Promise.resolve();
  const play=(kind,i)=>audio.fxAudio("extreme244",kind,i);
  for(let m=0;m<20;m++){play("plunge",2);play("thunder",1);}
  assert.deepEqual(plays.map(s=>s.buffer.key),["plunge"]);
  for(let i=0;i<8;i++){
   context.currentTime+=.067;
   for(let m=0;m<7;m++)play("thunder",0);
  }
  assert.deepEqual(plays.slice(1).map(s=>s.buffer.key),Array(8).fill("bolt"));
  for(const source of plays)source.onended();
  plays.length=0;
  for(let spell=0;spell<9;spell++){
   context.currentTime+=.24;
   play("magic",spell);
   const plan=cue("magic",spell);
   assert.deepEqual(plays.map(s=>s.buffer.key),[plan.key,plan.layer]);
   assert.ok(Math.abs(plays[1].at-plays[0].at-plan.offset)<1e-6);
   for(const source of plays)source.onended();
   plays.length=0;
  }
  for(let i=0;i<100;i++){context.currentTime+=.24;play("overload",i%9);}
  assert.equal(plays.length,audio.MAX_VOICES);
  for(const source of plays)source.onended();
  assert.equal(audio.getAudioStats().activeVoices,0);
 }finally{
  keys.forEach((k,i)=>{if(old[i]===undefined)delete globalThis[k];else globalThis[k]=old[i];});
 }
});
