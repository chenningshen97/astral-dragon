import test from 'node:test';
import assert from 'node:assert/strict';
import {bakeSpiritSkills,spiritEffects} from '../js/spiritSkills231.js';

test('四灵招式保持命中节拍、二段火羽与护盾，预览及战斗不逐帧建画布或渐变', () => {
 const {document,Path2D}=globalThis;
 const state=[];
 let cache=0,glints=0,stamps=0;
 function gradient(){cache++;return {addColorStop(){}};}
 function draw(...args){
  for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n));
 }
 const c=new Proxy({
  createLinearGradient:gradient,createRadialGradient:gradient,globalAlpha:.77,
  drawImage(...a){draw(...a);stamps++;},
  save(){state.push(this.globalAlpha);},
  restore(){assert.ok(state.length);this.globalAlpha=state.pop();}
 },{get:(target,k)=>k in target?target[k]:draw});
 const p=Object.freeze({x:407,y:311});
 function frame(id,age,level=2,preview=false,lite=false,dir=1,shield=1){
  const chain=[p,p,{x:495,y:371}].slice(0,level+1);
  const cast=age==null?null:Object.freeze({age,x:407,y:311,dir,chain,level});
  const o=Object.freeze({id,cast,preview,x:407,y:311,t:3,face:dir,brace:id===3?1:0,shield});
  stamps=glints=0;
  spiritEffects(c,o,p,lite,()=>glints++);
  assert.equal(state.length,0);assert.equal(c.globalAlpha,.77);
 }
 try{
  globalThis.document={createElement(){cache++;return {getContext:()=>c};}};
  globalThis.Path2D=class {constructor(){cache++;}};
  bakeSpiritSkills();
  const before=cache;
  bakeSpiritSkills();
  assert.ok(before>0);
  for(const id of [0,1,2,3])for(const preview of [true,false])for(const lite of [false,true]){
   for(const age of [0,.125,.265,.43,.55,.62,.79,.886,1.02,1.04]){
    frame(id,age,2,preview,lite,-1);
    if(lite)assert.equal(glints,0);
   }
  }
  frame(0,.32);assert.equal(glints,1); // charging at the mouth
  frame(0,.4);assert.equal(glints,2);
  frame(0,.54);assert.equal(glints,3);
  frame(0,.65);assert.equal(glints,4);
  frame(1,.41);assert.equal(glints,3);
  frame(2,.855,1);const singles=stamps;
  frame(2,.855,2);assert.ok(stamps>singles);
  frame(3,null);assert.equal(stamps,1);
  frame(3,null,2,false,false,1,0);assert.equal(stamps,0);
  assert.equal(cache,before);
 }finally{
  if(document===undefined)delete globalThis.document;else globalThis.document=document;
  if(Path2D===undefined)delete globalThis.Path2D;else globalThis.Path2D=Path2D;
 }
});
