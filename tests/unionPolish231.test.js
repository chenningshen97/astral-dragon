import test from 'node:test';
import assert from 'node:assert/strict';
import {unionPose} from '../js/unionPolish231.js';
import {bakeUnions, showUnion, fusionWorld} from '../js/unionArt218.js';
import {UNIONS} from '../js/pact218.js';

test('灵契镜头走位连续、双方构图分离，四象有独立轨迹', () => {
  const poses=new Set();
  for(const id of UNIONS.keys()){
    const p={};
    for(let frame=0;frame<=240;frame++){
      const prev={...p};
      assert.equal(unionPose(id,frame/240,false,p),p);
      assert.ok(p.hx-p.x>=420);
      assert.ok(p.x-p.r/2>0 && p.hx+p.hero/2<1280);
      assert.ok(p.hy-p.hero/2>0 && p.hy+p.hero/2<650);
      if(frame)for(const k of Object.keys(p))assert.ok(Math.abs(p[k]-prev[k])<7);
      if(frame===90)poses.add([p.x,p.y].join());
    }
  }
  assert.equal(poses.size,4);
});

test('精简演出取消镜头位移与缩放', () => {
  for(const id of UNIONS.keys()){
    const start=unionPose(id,0,true,{});
    for(const t of [...UNIONS[id].hits,1])assert.deepEqual(unionPose(id,t,true,{}),start);
  }
});

test('四灵实战和预览全程复用预烘焙画布，镜像和低特效均恢复绘图状态', () => {
  let cache=0,draws=0;
  const stack=[];
  function draw(...args){
    for(const val of args)if(typeof val==='number')assert.ok(Number.isFinite(val));
    draws++;
  }
  function gradient(){cache++;return {addColorStop(){}};}
  const ctx=new Proxy({
    globalAlpha:1,createLinearGradient:gradient,createRadialGradient:gradient,
    save(){stack.push(this.globalAlpha);},
    restore(){assert.ok(stack.length);this.globalAlpha=stack.pop();}
  },{get:(target,k)=>k in target?target[k]:draw});
  const assets={ascend218:{},skyway218:{},sanctum218:{},grove218:{},crystal218:{},combat:{width:1024}};
  const {document,Path2D}=globalThis;
  try{
    globalThis.Path2D=class{constructor(){cache++;}};
    globalThis.document={createElement(){cache++;return {getContext:()=>ctx};}};
    bakeUnions(assets);
    const before=cache;
    assert.ok(before>0);
    for(const id of UNIONS.keys())for(const dir of [-1,1])for(const quick of [false,true]){
      for(const t of [.19,.33,.47,...UNIONS[id].hits,.81,.97]){
        const a=Object.freeze({id,dir,quick,t,duration:1,x:475,y:345});
        ctx.globalAlpha=.82;
        draws=0;
        showUnion(ctx,assets,a,1280,650,true,quick);
        assert.ok(draws>0);
        fusionWorld(ctx,{fusion218:a,p:{x:280,y:325},time:t,guard218:4,shield218:200},quick);
        assert.equal(stack.length,0);
        assert.equal(ctx.globalAlpha,.82);
        assert.equal(cache,before);
      }
    }
  }finally{
    if(document===undefined)delete globalThis.document;else globalThis.document=document;
    if(Path2D===undefined)delete globalThis.Path2D;else globalThis.Path2D=Path2D;
  }
});
