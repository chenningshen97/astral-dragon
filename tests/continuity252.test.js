import test from "node:test";
import assert from "node:assert/strict";
import {FramePacer} from "../js/perf.js";
import {View} from "../js/view.js";
import {spearStrike} from "../js/spearStorm250.js";
import {drawAscend250} from "../js/ascendArt250.js";

function feed(p, hz, seconds){
 const start=p.lastRafMs??0;
 for(let n=1;n<=hz*seconds;n++)p.advance(start+n*1000/hz);
}

test("120 帧调度不把主动等待下一次刷新或稳定的屏幕限频判作超载",()=>{
 for(const mode of ["120","auto"])for(const hz of [60,90,120,144,165,175,180,240]){
  const p=new FramePacer(mode,"high");
  p.resetClock(0);
  feed(p,hz,10);
  assert.equal(p.effectiveQuality,"high",mode+" @ "+hz);
  assert.equal(p.effectiveTarget,120);
  if(hz>=120)assert.ok(p.stats.drawFps>=117);
 }
});

test("持续超载仍能降档，恢复到目标帧率后逐档回升，不超过玩家选择",()=>{
 for(const hz of [120,165]){
  const p=new FramePacer("120","high");
  p.resetClock(0);
  feed(p,70,6);
  assert.equal(p.effectiveQuality,"low");
  feed(p,hz,2);
  assert.equal(p.effectiveQuality,"low");
  feed(p,hz,6);
  assert.equal(p.effectiveQuality,"medium");
  feed(p,hz,14);
  assert.equal(p.effectiveQuality,"high");
  assert.equal(p.stats.degradedReason,"");
 }
 const low=new FramePacer("auto","low");
 feed(low,165,15);
 assert.equal(low.effectiveQuality,"low");
});

test("六武前后景、角色刀光与余辉共用画质，减弱特效优先，换招后允许降档",()=>{
 const v=Object.create(View.prototype);
 v.vfx={lite:false,adaptive221:false};
 for(let weapon=0;weapon<6;weapon++){
  v.preset={id:"high"};
  const p={ars:{skill:{life:0}}},hit={life:.18};
  const f={weapon,cast:{serial:1},extreme:{fx:[hit]}};
  const read=()=>v.weaponLite(f,p);
  assert.equal(read(),false);
  v.vfx.adaptive221=true;
  assert.equal(read(),false);
  v.preset.id="low";
  assert.equal(read(),false);
  f.echo=f.cast;f.cast=null;
  assert.equal(read(),false);
  f.echo=null;
  assert.equal(read(),false);
  hit.life=0;
  assert.equal(read(),true);
  f.cast={serial:2};
  assert.equal(read(),true);
  v.preset.id="high";
  assert.equal(read(),true);
  f.cast.serial++;
  assert.equal(read(),false);
  v.vfx.lite=true;
  assert.equal(read(),true);
  v.vfx.lite=v.vfx.adaptive221=false;
  assert.equal(read(),false);
  f.cast=null;p.ars.skill.life=.4;
  v.preset.id="low";
  assert.equal(read(),false);
  p.ars.skill.life=0;
  assert.equal(read(),true);
 }
});

function probe(){
 const stack=[],c={globalAlpha:1,paths:[],rings:[],trace:[],
  save(){stack.push(this.globalAlpha);},
  restore(){this.globalAlpha=stack.pop();},
  beginPath(){this.path=[];},
  moveTo(x,y){this.path.push([x,y]);},
  lineTo(x,y){
   this.path.push([x,y]);
   if(y===-1090)this.spine=this.path;
  },
  stroke(){this.paths.push(this.path);},
  ellipse(x,y,r){this.rings.push([r,this.globalAlpha]);}
 };
 for(const k of ["translate","scale","rotate","arc","closePath","fill","drawImage","quadraticCurveTo","bezierCurveTo"])
  c[k]=(...args)=>c.trace.push([k,...args]);
 return c;
}

test("长枪重雷、连刺追雷在精简档保留分叉与原有雷芯，群攻余电沿同一路径淡出",()=>{
 for(const n of [0,1])for(const seed of [1,4,42,119]){
  const draw=(lite,crowded=false)=>{
   const c=probe();
   spearStrike(c,{n,seed},.042/.34,lite,crowded);
   assert.equal(c.globalAlpha,1);
   return c;
  };
  const high=draw(false),low=draw(true),old=draw(true,true);
  assert.ok(high.spine?.length);
  assert.deepEqual(low.spine,high.spine);
  assert.deepEqual(old.spine,high.spine.filter((_,i)=>i%4===0));
  assert.ok(new Set(low.paths.filter(path=>path[0][1]<0&&path.length>=7)).size>=2);
  assert.ok(low.trace.length<high.trace.length);
 }
});

test("百连结算后莲纹保留到终舞收势，不跳回五十连法阵",()=>{
 for(const lite of [false,true]){
  const f={weapon:1,ascend:{moon:10},weave:{count:100}};
  function draw(){
   const c=probe();
   drawAscend250(c,f,0,0,.2,lite,false,1);
   return c;
  }
  const armed=draw();
  f.weave.count=0;
  assert.notDeepEqual(draw().trace,armed.trace);
  f.cast={bank243:100,u:.53};
  assert.deepEqual(draw().trace,armed.trace);
  f.cast.u=.93;
  assert.ok(draw().rings[0][1]<armed.rings[0][1]);
 }
});
