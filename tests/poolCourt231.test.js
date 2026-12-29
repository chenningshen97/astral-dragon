import test from "node:test";
import assert from "node:assert/strict";
import {PoolCourt231} from "../js/poolCourt231.js";

test("灵兽庭倒影同帧镜像、贴地且不越界，交互水波随时收束，低画质减少采样",()=>{
 const {document}=globalThis,images=[],stack=[];
 let allocations=0,rings=0;
 function gradient(){allocations++;return {addColorStop(){}};}
 function finite(...args){
  for(const n of args)if(typeof n==="number")assert.ok(Number.isFinite(n));
 }
 function context(canvas){
  return new Proxy({
   canvas,globalAlpha:1,
   createLinearGradient:gradient,createRadialGradient:gradient,
   save(){stack.push(this.globalAlpha);},
   restore(){assert.ok(stack.length);this.globalAlpha=stack.pop();},
   ellipse(...args){finite(...args);rings++;},
   drawImage(...a){finite(...a);images.push(a);}
  },{get:(target,key)=>key in target?target[key]:finite});
 }
 globalThis.document={createElement(name){
  allocations++;assert.equal(name,"canvas");
  return {getContext(){return context(this);}};
 }};
 try{
  const c=context({}),pool=new PoolCourt231(),before=allocations,actor=pool.begin();
  assert.deepEqual([actor.canvas.width,actor.canvas.height],[1000,800]);
  function frame(lite,t,care=false){
   rings=images.length=0;
   assert.equal(pool.begin(),actor);
   pool.compose(c,t,514,512,.32,"#fff",lite,care);
   assert.equal(stack.length,0);assert.equal(c.globalAlpha,1);
   const samples=images.filter(a=>a.length===9);
   let height=0;
   for(const [image,sx,sy,sw,sh,dx,dy,dw,dh] of samples){
    assert.equal(image,actor.canvas);
    assert.equal(-dy-dh,height);height+=dh;
    assert.ok(sy>=0&&sy+sh<=800&&sw===1000&&dw===1000);
   }
   assert.equal(height,care?175:166);
   assert.deepEqual(images.at(-1),[actor.canvas,0,0]);
   return samples.length;
  }
  pool.touch=2;
  const full=frame(false,2.5),lite=frame(true,2.5,true);
  assert.ok(full>lite&&lite>0);assert.ok(rings>0);
  frame(true,4);assert.equal(rings,0);
  assert.equal(allocations,before);
 }finally{
  if(document===undefined)delete globalThis.document;
  else globalThis.document=document;
 }
});
