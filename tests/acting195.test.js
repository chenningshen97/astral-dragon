import test from "node:test";
import assert from "node:assert/strict";
import {LumiRig, prepareLumi, resolveMoveDirection, sampleLumiFrame} from "../js/rig.js";
import {blinkEnvelope} from "../js/expression.js";
import {drawDrops} from "../js/wardrobe.js";
import {newGait, advanceGait} from "../js/motion.js";
import {sampleSword} from "../js/swordMotion.js";

const dt=1/120;
function actor() {
  return {vx:0,vy:0,dir:{x:0,y:1},face:1,gait:newGait(),drawn:0};
}
function tick(rig,p,n) {
  for(let i=0;i<n;i++) rig.update(p,dt);
}

test("1.9.5 · 自然眨眼有闭合停顿、舒缓睁眼，长时间待机保留动作间隔",()=>{
  assert.equal(blinkEnvelope(0),0);
  assert.equal(blinkEnvelope(.18),0);
  assert.equal(blinkEnvelope(.18*.36),1);
  assert.equal(blinkEnvelope(.18*.49),1);
  assert.ok(blinkEnvelope(.04)>blinkEnvelope(.14));
  for(const hz of [30,60,120]) {
    const p=actor(),r=new LumiRig();
    let previous=null, gap=0, gestures=0, blinks=0;
    for(let i=0;i<hz*45;i++) {
      // Simulate both fresh preview actors and a long-idle world actor.
      if(hz===120) p.idleSec=600+i/hz;
      r.update(p,1/hz);
      if(!r.idleAction) {
        gap+=1/hz;
        assert.equal(r.sprite.index,7);
        assert.equal(r.sprite.lift,0);
        if(r.blinkAmount===1) blinks++;
      } else if(r.idleAction!==previous) {
        assert.ok(gap>=3,"a gesture never restarts on the previous gesture's final tick");
        assert.notEqual(r.idleAction,"lookPet");
        gestures++;
        gap=0;
      }
      previous=r.idleAction;
    }
    assert.ok(gestures>=5 && gestures<=9);
    assert.ok(blinks>=3);
    r.reset();
    assert.equal(r.stillTime,0);
    assert.equal(r.blinkAmount,0);
    assert.equal(r.blinkTimer,2.6);
  }
});

test("1.9.5 · 步态重心和方向同步，后退停步先侧转再面向镜头",()=>{
  const left=actor(),right=actor();
  for(const p of [left,right]) {
    p.vx=p===left?-258:258;
    for(let i=0;i<20;i++) advanceGait(p.gait,p.vx*dt,0,dt);
  }
  const l=sampleLumiFrame("Run",left,.2),r=sampleLumiFrame("Run",right,.2);
  assert.ok(l.tilt<0 && r.tilt>0);
  assert.equal(l.tilt,-r.tilt);
  assert.equal(l.lift,r.lift);
  const out={};
  assert.equal(resolveMoveDirection(right,out),out);
  const p=actor(),rig=new LumiRig();
  rig.triggerGesture("lookAround");
  tick(rig,p,10);
  p.dir.y=-1;p.vy=-250;
  p.gait.speed=.9; p.gait.shadow=.85;
  tick(rig,p,60);
  assert.equal(rig.state,"Run");
  assert.equal(rig.manualGesture,null);
  assert.equal(rig.sprite.row,"back");
  assert.ok(rig.contact<.9);
  p.vy=0;p.gait.speed=0;
  tick(rig,p,12);
  assert.equal(rig.sprite.row,"back");
  assert.equal(rig.sprite.blink,false);
  assert.ok(rig.wings.left.front && rig.wings.right.front);
  tick(rig,p,12);
  assert.equal(rig.sprite.row,"side");
  tick(rig,p,35);
  assert.equal(rig.sprite.row,"front");
  assert.ok(!rig.wings.left.front && !rig.wings.right.front);
  assert.ok(rig.contact>.999);
});

test("1.9.5 · 连斩披帛会随位移甩动，不偏移剑尖和判定姿态",()=>{
  for(const face of [-1,1]) {
    const p=Object.assign(actor(),{face,total:.29,combo:2,drawn:1});
    const r=new LumiRig();
    r.hasFollowAtlas=true;
    const out={};
    let peak=0;
    for(let i=0;i<33;i++) {
      p.attack=p.total-i*dt;
      r.update(p,dt);
      sampleSword(out,p,"Attack3");
      for(const k of ["tx","ty","hx","hy","shift","tilt","squashY"])
        assert.equal(r.sprite[k],out[k]);
      assert.equal(r.sprite.blink,false);
      peak=Math.max(peak,Math.abs(r.silkLeft.impulse));
    }
    assert.ok(peak>.1);
    p.attack=0;
    tick(r,p,200);
    assert.ok(Math.abs(r.silkLeft.impulse)<1e-5);
  }
});

test("1.9.5 · 五套头饰在全部图集姿势中都有锚点，切换、表情与战斗帧复用贴图",t=>{
  const old={document:globalThis.document,Path2D:globalThis.Path2D};
  t.after(()=>{
    for(const [key,value] of Object.entries(old))
      if(value===undefined) delete globalThis[key]; else globalThis[key]=value;
  });
  let sealed=false,depth=0;
  const empty=()=>{},draws=[],angles=[];
  const gradient=()=>{
    assert.ok(!sealed,"no gradient in draw");
    return {addColorStop:empty};
  };
  const context=canvas=>new Proxy({
    canvas,globalAlpha:1,
    save:()=>depth++,restore:()=>depth--,
    rotate:a=>angles.push(a),drawImage:img=>draws.push(img),
    createLinearGradient:gradient,createRadialGradient:gradient,
    getImageData:()=>({data:new Uint8ClampedArray(16)}),
  },{get:(obj,key)=>obj[key]??empty});
  globalThis.document={createElement(){
    assert.ok(!sealed,"no runtime canvas");
    const cv={getContext:()=>context(cv)};
    return cv;
  }};
  globalThis.Path2D=class{constructor(){assert.ok(!sealed,"no runtime Path2D");}};
  prepareLumi({});
  sealed=true;
  const c=context(null), unique=new Set();
  for(const sheet of ["lumi","combat","follow"])
    for(let index=0;index<16;index++)
      for(let hair=0;hair<5;hair++) {
        draws.length=angles.length=0;
        drawDrops(c,{sheet,index},hair,.6,.7);
        assert.equal(draws.length,hair>=3?2:1);
        assert.ok(angles.every(Number.isFinite));
        const a=angles.at(-1);
        draws.forEach(tex=>unique.add(tex));
        drawDrops(c,{sheet,index},hair,-.6,-.7);
        assert.notEqual(angles.at(-1),a);
        assert.equal(depth,0);
      }
  assert.equal(unique.size,7);
  const atlas={};
  for(const sheet of ["lumi","combat","follow"]) atlas[sheet]={width:1254,height:1254};
  const rig=new LumiRig(),p=actor();
  rig.hasFollowAtlas=true;
  for(let i=0;i<5;i++) {
    const outfit={hair:i,dress:i,wings:i,weapon:i};
    rig.reset();
    p.attack=0;
    tick(rig,p,40);
    rig.blinkProgress=.10;
    rig.update(p,dt);
    rig.draw(c,0,0,{player:p,atlas,outfit});
    p.total=.23;p.attack=.12;p.combo=i;
    rig.update(p,dt);
    rig.draw(c,0,0,{player:p,atlas,outfit});
    assert.equal(depth,0);
  }
});
