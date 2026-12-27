import test from "node:test";
import assert from "node:assert/strict";
import { bakeSilk } from "../js/silk212.js";
import { StageFX } from "../js/vfx.js";
import { weaponTrail } from "../js/bladeLight.js";

// Test geometry without depending on the browser's antialiasing or palette.
function record(paint) {
  const ops=[], stack=[];
  const c=new Proxy({
    globalAlpha:1,globalCompositeOperation:"source-over",
    save(){stack.push([this.globalAlpha,this.globalCompositeOperation]);},
    restore(){
      assert.ok(stack.length);
      [this.globalAlpha,this.globalCompositeOperation]=stack.pop();
    },
  },{
    get(obj,key) {
      if(key in obj)return obj[key];
      return (...args)=>{
        assert.doesNotMatch(key,/Gradient|Pattern/);
        for(const n of args)if(typeof n==="number")assert.ok(Number.isFinite(n),key);
        ops.push([key,...args]);
      };
    }
  });
  paint(c);
  assert.equal(stack.length,0);
  assert.equal(c.globalAlpha,1);
  assert.equal(c.globalCompositeOperation,"source-over");
  return ops;
}

test("预烘焙后四种星剑的材质轮廓不同，同一帧重复绘制没有随机抖动",()=>{
  const doc=globalThis.document;
  let canvases=0;
  try{
    globalThis.document={createElement(){
      canvases++;
      return {getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})};
    }};
    bakeSilk();
    assert.ok(canvases>0);
    const count=canvases;
    bakeSilk();
    const fx=new StageFX();
    const outlines=new Set();
    for(const id of ["bell","flame","frost","night"]){
      for(let k=0;k<5;k++){
        fx.reset();
        fx.add("slash",0,0,1,{k,style:{id},tier:{rank:5},a:Math.PI/2});
        const paint=c=>fx.behind({c},null,.41);
        const ops=record(paint);
        assert.deepEqual(record(paint),ops);
        if(k===1)outlines.add(JSON.stringify(ops));
        fx.lite=true;
        const low=record(paint);
        assert.ok(low.length<ops.length);
        assert.ok(!low.some(op=>op[0]==="drawImage"));
        fx.lite=false;
      }
    }
    assert.equal(outlines.size,4);
    assert.equal(canvases,count);
  }finally{
    if(doc===undefined)delete globalThis.document;
    else globalThis.document=doc;
  }
});

test("双刀回刃镜像穿过原斩，太刀居合有二次反斩，巨剑和太刀的轮廓各异",()=>{
  const trail=(weapon,kind,pulse,beat=0,t=.37)=>record(c=>weaponTrail(c,{
    x:5,y:93,angle:0,weapon,kind,pulse,beat,rank:2,tier:0,size:1
  },t,true,false));
  for(let beat=0;beat<5;beat++){
    const direct=trail(1,1,0,beat),echo=trail(1,1,-1,beat);
    const scale=ops=>ops.find(op=>op[0]==="scale")[2];
    assert.equal(scale(direct),-scale(echo));
    assert.equal(scale(trail(5,10,1,beat)),-scale(trail(5,10,2,beat)));
    const lines=ops=>ops.filter(op=>op[0]==="lineTo").slice(0,43);
    assert.deepEqual(lines(direct),lines(echo));
    assert.notDeepEqual(lines(direct),lines(trail(5,5,0,beat)));
    assert.notDeepEqual(lines(trail(5,5,0,beat)),lines(trail(6,12,0,beat)));
    assert.notDeepEqual(lines(trail(6,12,0,beat)),lines(trail(6,12,0,beat,.89)));
  }
});
