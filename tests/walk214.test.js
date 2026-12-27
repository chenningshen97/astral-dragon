import test from "node:test";
import assert from "node:assert/strict";
import { LumiRig } from "../js/rig.js";
import { FIXED_DT as h } from "../js/perf.js";
import { fresh } from "../js/story.js";
import { resetTravel, stepTravel, behindLumi } from "../js/motion.js";
import { step21, enter21, stepCompanion, near21, go21 } from "../js/riverWalk21.js";

function world() {
  const p={x:888,y:696,face:1,drawn:0};
  resetTravel(p);
  const rig=new LumiRig();
  rig.hasFollowAtlas=true;
  return {p,rig,s:fresh(),room:-1,scene:"walk",quiet:0,t:0,keys:{},
    cub:{x:790,y:705,dir:1,phase:0},backX:p.x,backY:p.y};
}

function tick(w,frames,seen) {
  for (let j=0;j<frames;j++) {
    w.t+=h;
    step21(w,h);
    stepCompanion(w,h);
    w.rig.update(w.p,h,5,true,w.cub.x<w.p.x?-1:1);
    if(w.rig.sprite.fx==="run")seen?.add(w.rig.sprite.index);
  }
}

test("花火长街和八家店铺 · 实际位移驱动正侧背四帧循环和八向转身",()=>{
  const keys=[["D"],["D","S"],["S"],["A","S"],["A"],["A","W"],["W"],["D","W"]];
  for(let room=-1;room<8;room++) {
    for(let i=0;i<8;i++) {
      const w=world();
      enter21(w,room);w.p.y=696;
      for(const k of keys[i])w.keys["Key"+k]=true;
      const cels=new Set();
      tick(w,80,cels);
      const base=[0,4,4,4,0,8,8,8][i];
      assert.deepEqual([...cels].sort((a,b)=>a-b),[base,base+1,base+2,base+3]);
      assert.equal(w.rig.sprite.bearing,i);
      assert.equal(w.rig.sprite.face,keys[i].includes("A")?-1:1);
      assert.equal(w.rig.state,"Run");
      assert.ok(w.p.travel>180);
      w.keys={};tick(w,84);
      const phase=w.p.gait.phase;
      assert.equal(w.rig.state,"Idle");
      assert.equal(w.rig.sprite.lift,0,"五阶停步时不得突然上浮");
      tick(w,30);assert.equal(w.p.gait.phase,phase);
    }
  }
});

test("贴墙静止、沿墙滑行、两侧 Shift、对角限速和精准寻路",()=>{
  const w=world(),p=w.p;
  w.keys.KeyA=true;p.x=288;
  tick(w,61);
  assert.equal(p.run,false);assert.equal(p.vx,0);
  assert.equal(w.rig.state,"Idle");
  w.keys.KeyW=true;tick(w,40);
  assert.equal(w.rig.sprite.row,"back");assert.equal(p.dir.x,0);
  w.keys={KeyD:true,KeyS:true,ShiftRight:true};tick(w,56);
  assert.ok(Math.abs(Math.hypot(p.vx,p.vy)-420)<.01);
  const before=p.gait.phase;
  w.keys={KeyD:true,ShiftLeft:true};tick(w,80);
  assert.ok(Math.abs(p.vx-420)<.01);
  assert.ok(p.gait.phase-before<5,"疾跑不应让四帧腿部动作闪烁");
  w.keys={};go21(w,9);const [x,y]=w.aim;
  tick(w,260);
  assert.equal(w.aim,null);assert.equal(near21(w),9);
  assert.ok(Math.hypot(p.x-x,p.y-y)<1e-6);
  assert.equal(p.vx,0);assert.equal(p.vy,0);
  assert.equal(w.rig.state,"Idle");
});

test("开门、出店不带入上段步伐、惯性、旧指针或跟宠的跨图冲刺",()=>{
  const w=world();
  for(const room of [3,-1]){
    w.keys={KeyA:true};tick(w,57);w.aim=[816,850];w.keys={};
    enter21(w,room);
    assert.equal(w.p.gait.phase,0);assert.equal(w.p.travel,0);
    assert.equal(w.cub.phase,0);
    assert.ok(Math.abs(w.cub.x-w.p.x)<100);
    assert.equal(w.rig.state,"Idle");assert.equal(w.aim,null);
    const {x,y}=w.p;
    tick(w,26);assert.deepEqual([w.p.x,w.p.y],[x,y]);
  }
});

test("小年兽换边让开人物，远处正确按地面纵深遮挡",()=>{
  const w=world();
  w.keys.KeyD=true;tick(w,77);
  w.keys={KeyA:true};let crossed=false;
  for(let i=0;i<118;i++){
    tick(w,1);
    if(Math.abs(w.cub.x-w.p.x)<45) {
      crossed=true;
      assert.equal(behindLumi(w.cub,w.p,1.13),true);
    }
  }
  assert.ok(crossed && w.cub.x>w.p.x);
  for(const scale of [.49,.79,.89,1.13]){
    const p={x:0,y:0};
    assert.ok(behindLumi({x:13*scale,y:4*scale},p,scale));
    assert.ok(!behindLumi({x:0,y:90*scale},p,scale));
  }
});

test("不同场景缩放与帧率下走过相同距离，步数一致，侧向着地帧不漂浮",()=>{
  for(const hz of [30,60,120])for(const scale of [.49,.79,.89,1.13]){
    const p={face:1,drawn:0};resetTravel(p);
    const r=new LumiRig();let plants=0;
    for(let i=0;i<hz;i++) {
      if(stepTravel(p,240*scale/hz,0,1/hz,240*scale,scale))plants++;
      r.update(p,1/hz);
      if(r.sprite.index===1||r.sprite.index===3)assert.equal(r.sprite.lift,0);
    }
    assert.equal(plants,4);
    assert.ok(Math.abs(p.gait.phase-4.8)<1e-7);
    assert.ok(Math.abs(r.springs.hair.value)<1);
  }
});
