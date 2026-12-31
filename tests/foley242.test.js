import {test} from "node:test";
import assert from "node:assert/strict";
import {planFoley242,KEYS242,VARIANTS242,bake242,RATE242} from "../js/foley242.js";

test("六套武器的挥空只有破风层，实际命中取出招时的武器和材质",()=>{
  const air=new Set(), strikes=new Set(), heavy=new Set();
  for(let w=0;w<6;w++){
    const p={ars:{weapon:w},face:1,attack:.19,combo:0};
    const motion=planFoley242("windup",p);
    air.add(motion.key);
    assert.equal(motion.surface,undefined);
    assert.equal(motion.heavy,undefined);
    assert.ok(motion.pan<0&&motion.endPan>0);
    p.face=-1;
    assert.equal(planFoley242("windup",p).pan,-motion.pan);
    const o={ars:{weapon:(w+1)%6},source:"sword",hitMeta:{beat:0,form:w},type:5};
    const sharp=planFoley242("hit",o,12,false,-.2);
    strikes.add(sharp.key);
    assert.equal(sharp.pan,-.2);
    assert.equal(sharp.surface,"hit_armor");
    assert.equal(planFoley242("strike242",w,1,false).key,sharp.key);
    o.hitMeta.finisher=true;
    const last=planFoley242("hit",o,55,true);
    heavy.add(last.key);
    assert.ok(last.gain>sharp.gain);
    assert.equal(last.key,planFoley242("strike242",w,0,true).key);
    assert.equal(last.detail,"spark");
    o.hitMeta.blocked=true;
    assert.equal(planFoley242("hit",o,10,true).key,"guard");
  }
  assert.equal(new Set([...air,...strikes,...heavy]).size,18);
  for(const source of ["pet","burn","echo","enchant","starsword","wall"]){
    assert.equal(planFoley242("hit",{source,hitMeta:{form:0}}),null);
  }
});

test("四技、完美衔接、蓄力与居合收刀准确分段",()=>{
  const staff=new Set();
  for(let id=0;id<24;id++){
    const start=planFoley242("flowCast",id);
    assert.ok(KEYS242.includes(start.key)&&!start.heavy&&!start.surface);
    const touch=planFoley242("flowHit",id);
    assert.ok(KEYS242.includes(touch.key));
    if(id>>2===3)staff.add(touch.key);
  }
  assert.equal(staff.size,4);
  const target={source:"spell",hitMeta:{form:4,slot241:3,accent241:1}};
  assert.equal(planFoley242("hit",target,10,false).detail,null);
  target.hitMeta.finisher=true;
  const end=planFoley242("hit",target,10,true);
  assert.ok(end.delay>=.025&&end.delay<=.06);
  assert.equal(end.detail,"sheath");
  assert.equal(planFoley242("flowHeavy",19).detail,"sheath");
  assert.equal(planFoley242("link242",4).key,"link");
  assert.ok(planFoley242("tier242",3).pitch>planFoley242("tier242",2).pitch);
  assert.equal(planFoley242("release242",23).key,"air5");
  assert.equal(planFoley242("flowHeavy",23).key,"heavy5");
});

test("武器声部可离线烘焙，每个变体独立，首尾零交越，峰值和容量有界",()=>{
  let bytes=0;
  for(const key of KEYS242){
    const variants=new Set();
    for(let i=0;i<VARIANTS242;i++){
      const samples=bake242(key,i);
      bytes+=samples.byteLength;
      assert.ok(samples.length<RATE242);
      assert.ok(Math.abs(samples.at(-1))<1e-5&&Math.abs(samples[0])<1e-5);
      let peak=0;
      for(let j=0;j<samples.length;j++)peak=Math.max(peak,Math.abs(samples[j]));
      assert.ok(peak>.12&&peak<.9,key+" "+peak);
      variants.add(samples[511]);
    }
    assert.equal(variants.size,VARIANTS242,key);
  }
  assert.ok(bytes<8*1024*1024);
  assert.deepEqual(bake242("heavy5",1),bake242("heavy5",1));
});

test("同帧多目标和重复回调只出一声，复用现有总线、音量与并发限制",async()=>{
  const names=["document","window","AudioContext","fetch","Worker"];
  const previous=names.map(k=>globalThis[k]);
  let ctx;const starts=[],routes=[];
  const node=()=>({connect(dest){routes.push(dest);},disconnect(){}});
  const gain=()=>({value:1,setValueAtTime(){},cancelScheduledValues(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
  try {
    globalThis.document={hidden:false};
    globalThis.fetch=async()=>({ok:false,status:404});
    globalThis.Worker=class {
      constructor(){
        queueMicrotask(()=>{
          this.onmessage({data:KEYS242.flatMap(key=>Array.from({length:4},(_,v)=>({key,v,pcm:new Float32Array(1024)})))});
          this.onmessage({data:null});
        });
      }
      terminate(){}
    };
    globalThis.AudioContext=class {
      constructor(){this.currentTime=0;ctx=this;}
      createGain(){return {...node(),gain:gain()};}
      createBuffer(){return {duration:.3,copyToChannel(){}};}
      createStereoPanner(){return {...node(),pan:gain()};}
      createDynamicsCompressor(){return {...node(),threshold:{},knee:{},ratio:{},attack:{},release:{}};}
      createBufferSource(){return {...node(),playbackRate:{},start(t){starts.push(this);this.t=t;}};}
      createOscillator(){throw Error("No oscillator on the primary strike path");}
    };
    globalThis.window={AudioContext};
    const mod=await import("../js/audio.js?foley242");
    mod.awaken();await Promise.resolve();
    assert.equal(mod.getAudioStats().weaponStems,KEYS242.length*VARIANTS242);
    const target={type:5,source:"sword",hitMeta:{form:0,slot241:0,accent241:1}};
    for(let i=0;i<10;i++)mod.fxAudio("hit",target,10,false);
    mod.fxAudio("flowHit",0);
    assert.equal(starts.length,1);
    assert.ok(routes.some(n=>n?.gain?.value===mod.getSfxVolume()));
    for(let i=0;i<30;i++){
      ctx.currentTime+=.11;
      mod.fxAudio("hit",target,10,false);
    }
    assert.equal(starts.length,mod.MAX_VOICES);
    for(let i=1;i<starts.length;i++)assert.notEqual(starts[i].buffer,starts[i-1].buffer);
    for(const s of starts)s.onended();
    assert.equal(mod.getAudioStats().activeVoices,0);
    document.hidden=true;ctx.currentTime+=1;
    mod.fxAudio("link242",4);
    assert.equal(mod.getAudioStats().activeVoices,0);
  } finally {
    names.forEach((key,i)=>previous[i]===undefined?delete globalThis[key]:globalThis[key]=previous[i]);
  }
});
