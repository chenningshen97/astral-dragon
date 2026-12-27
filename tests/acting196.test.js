import test from "node:test";
import assert from "node:assert/strict";
import {LumiRig,prepareLumi} from "../js/rig.js";

const actor=()=>({vx:0,vy:0,face:1,dir:{x:0,y:1},drawn:0,gait:{speed:0,phase:0,amplitude:0}});
function tick(r,p,n,hz=120){
  for(let i=0;i<n;i++)r.update(p,1/hz);
}

test("1.9.6 · 三个待机动作分离双袖和头部、闭眼，与移动和受击互斥",()=>{
  for(const hz of [30,60,120]){
    const r=new LumiRig(),p=actor();
    const poses=new Set();
    for(let i=0;i<hz*55;i++){
      tick(r,p,1,hz);
      poses.add(r.acting.kind);
    }
    for(const name of ["fixHair","stretch","touchHorn"]){
      assert.ok(poses.has(name),name+" appears during continuous rest");
      r.reset();r.triggerGesture(name);tick(r,p,Math.round(.82*hz),hz);
      assert.equal(r.acting.kind,name);
      assert.equal(r.sprite.index,7);
      assert.equal(r.acting.blink,1);
      assert.ok(r.acting.right<-1.2);
      if(name==="stretch"){
        assert.ok(r.acting.left<-1.7 && r.acting.nod<0 && r.wings.fold<0);
      }else{
        assert.ok(Math.abs(r.acting.left)<.3 && r.acting.nod>0);
        if(name==="touchHorn")assert.ok(r.acting.head>.3 && r.acting.nod>6);
      }
      p.gait.speed=.8;tick(r,p,1,hz);
      assert.equal(r.acting.kind,"");assert.equal(r.manualGesture,null);
      p.gait.speed=0;
    }
    r.triggerGesture("touchHorn");tick(r,p,hz/2,hz);
    p.hitTimer=.2;tick(r,p,1,hz);
    assert.equal(r.state,"Hit");assert.equal(r.acting.kind,"");
    assert.equal(r.manualGesture,null);
  }
});

test("1.9.6 · 起步反向和急停的惯性衰减，飞行在展翅和滑翔间过渡",()=>{
  for(const hz of [60,120]){
    const r=new LumiRig(),p=actor();
    tick(r,p,hz*2,hz);
    assert.ok(r.wings.calm>.9 && r.wings.fold>.20);
    p.vx=250;p.face=1;p.gait.speed=1;tick(r,p,hz,hz);
    assert.ok(r.springs.hair.value<-.2);
    p.vx=-250;p.face=-1;tick(r,p,1,hz);
    assert.ok(r.acting.turn>0 && r.acting.pivot>.75);
    p.vx=0;p.gait.speed=0;p.brake=.1;tick(r,p,1,hz);
    assert.ok(r.acting.brake>.8 && r.sprite.squashY<.94);
    p.brake=0;tick(r,p,hz,hz);
    assert.ok(r.acting.brake<.001 && Math.abs(r.acting.pivot)<.001);
    p.vy=240;p.gait.speed=1;p.flying=true;
    tick(r,p,hz,hz);assert.ok(r.wings.glide<.01);
    tick(r,p,hz*1.7,hz);assert.ok(r.wings.glide>.95 && r.wings.fold<-.12);
    p.flying=false;tick(r,p,hz,hz);assert.ok(r.wings.glide<.003);
    r.reset();assert.equal(r.wings.glide,0);
  }
});

test("1.9.6 · 试衣仅在外观改变时播放，低血量喘息平滑恢复，收剑不改变战斗计时",()=>{
  const r=new LumiRig(),p=actor(),a=r.acting;
  a.setOutfit({hair:0,dress:1,wings:2,weapon:1});
  assert.equal(a.reveal,0);
  a.setOutfit({hair:0,dress:1,wings:2,weapon:0});
  assert.equal(a.reveal,0,"new weapon stays visible");
  a.setOutfit({hair:0,dress:3,wings:2,weapon:0});
  tick(r,p,76);
  assert.equal(a.kind,"dress");
  const t=a.reveal;
  a.setOutfit({hair:0,dress:3,wings:2,weapon:0});
  assert.equal(a.reveal,t);
  tick(r,p,150);assert.equal(a.reveal,0);
  r.dressReveal();assert.ok(a.reveal>1.4);
  r.reset();a.wind=true;
  tick(r,p,120);assert.ok(a.fatigue>.97 && a.nod>0);
  a.wind=false;tick(r,p,180);assert.ok(a.fatigue<.01);
  p.drawn=.88;p.peace=3.02;
  tick(r,p,1);assert.ok(a.recoil>.75);
  assert.equal(p.drawn,.88);assert.equal(p.peace,3.02);
  p.attack=.2;p.combo=1;p.total=.29;tick(r,p,1);
  assert.equal(a.swordPhase,0);
  assert.equal(a.recoil,0);
  r.reset();assert.equal(a.fatigue,0);assert.equal(a.appearance,-1);
});

test("1.9.6 · 图层、三向衣发和收剑预烘焙，减弱特效跳过分层",t=>{
  const old={document:globalThis.document,Path2D:globalThis.Path2D};
  t.after(()=>{
    for(const [key,value] of Object.entries(old)){
      if(value===undefined)delete globalThis[key];
      else globalThis[key]=value;
    }
  });
  let sealed=false,depth=0;
  const empty=()=>{},draws=[];
  const gradient=()=>{assert.ok(!sealed,"no dynamic gradients");return {addColorStop:empty};};
  const context=canvas=>new Proxy({
    canvas,globalAlpha:1,
    save(){depth++;},restore(){depth--;},
    rotate(angle){assert.ok(Number.isFinite(angle));},drawImage(img){draws.push(img);},
    createLinearGradient:gradient,createRadialGradient:gradient,
    getImageData:()=>({data:new Uint8ClampedArray(16)})
  },{get:(obj,k)=>obj[k]??empty});
  globalThis.document={createElement(){
    assert.ok(!sealed,"no dynamic canvas");
    const cv={getContext:()=>context(cv)};
    return cv;
  }};
  globalThis.Path2D=class{constructor(){assert.ok(!sealed,"no dynamic cutouts");}};
  const atlas={lumi:{width:1254,height:1254}};
  prepareLumi(atlas);
  sealed=true;
  const c=context(null),r=new LumiRig(),p=actor();
  const opts={player:p,atlas,lite:false,preview:false};
  function render(){
    draws.length=0;
    r.draw(c,0,0,opts);
    assert.equal(depth,0);
    return draws.filter(img=>img===atlas.lumi).length;
  }
  for(const name of ["stretch","touchHorn","fixHair"]){
    r.triggerGesture(name);tick(r,p,90);
    assert.equal(render(),0,"sleeves come from the fitted plates alone");
    opts.lite=true;assert.ok(render()>0);opts.lite=false;
  }
  for(const [vx,vy] of [[225,0],[0,225],[0,-225],[-225,0]]){
    p.vx=vx;p.vy=vy;p.gait.speed=.8;
    tick(r,p,32);
    const full=render();
    opts.lite=true;
    assert.equal(full-render(),r.sprite.row==="front"?4:3,"hair, tail, hem and the front curl");
    opts.lite=false;
  }
  p.vx=p.vy=p.gait.speed=0;
  p.peace=3.12;p.drawn=.35;tick(r,p,100);
  assert.ok(render()>0);
  opts.preview=true;r.dressReveal();tick(r,p,64);
  assert.equal(render(),0);
  assert.equal(p.drawn,.35);
});
