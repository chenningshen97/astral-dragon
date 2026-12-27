import test from "node:test";
import assert from "node:assert/strict";
import {prepareRelics,spearTip,lotus,castComet} from "../js/comet212.js";

const plates=[];
const plate=(w,h)=>{
  const canvas={w,h};
  plates.push(canvas);
  return {canvas};
};
function nop(){}
prepareRelics(plate,nop,nop);

// Record the actual rendering inputs without depending on a browser.
function recorder(){
  const images=[],translations=[],scales=[];
  const c={images,translations,scales,globalAlpha:1,
    translate:(x,y)=>translations.push([x,y]),
    scale:(x,y)=>scales.push([x,y]),
    drawImage:(img,...args)=>{
      assert.ok(plates.includes(img));
      assert.ok(args.every(Number.isFinite));
      images.push(img);
    }
  };
  return new Proxy(c,{get:(obj,k)=>obj[k]??nop});
}

test("法杖四次彗星在各自命中前抵达同一锚点，末拍放大，间隔不残留",()=>{
  let previousSize=0;
  for(const [index,end] of [.16,.59,1.02,1.45].entries()){
    const c=recorder();
    castComet(c,{index,age:end-.161},nop,nop);
    assert.equal(c.images.length,0);
    castComet(c,{index,age:end-1e-7},nop,nop);
    assert.equal(c.images.length,1);
    const [x,y]=c.translations[0];
    assert.ok(Math.abs(x)<.001&&Math.abs(y-47)<.001);
    const size=c.scales[0][0];
    if(index===3)assert.ok(size>previousSize);
    previousSize=size;
    castComet(c,{index,age:end+.001},nop,nop);
    assert.equal(c.images.length,1);
  }
});

test("长枪左右发力时龙首保持正向，普攻末段和武技唤龙，首段仅绘锋尖",()=>{
  function thrust(beat,pulse,angle){
    const c=recorder();
    spearTip(c,{beat,pulse,angle},.33,.74,258,true,nop,nop);
    return c;
  }
  const common=thrust(0,0,0),finish=thrust(4,0,0);
  const right=thrust(0,1,0),left=thrust(0,1,Math.PI);
  assert.notEqual(common.images[0],finish.images[0]);
  assert.equal(right.images[0],finish.images[0]);
  assert.equal(left.images[0],right.images[0]);
  assert.equal(left.scales[0][0],right.scales[0][0]);
  assert.equal(left.scales[0][1],-right.scales[0][1]);
});

test("星莲在减弱特效时保留花瓣和落点，重复预热不增建画布",()=>{
  const count=plates.length;
  prepareRelics(plate,nop,nop);
  assert.equal(plates.length,count);
  const full=recorder(),lite=recorder(),j=recorder();
  for(const c of [full,lite,j]){
    lotus(c,{pulse:c===j?0:4,beat:0,size:1},.31,.64,c===lite,nop,nop);
    assert.ok(c.images.length>0);
  }
  assert.ok(full.images.length>lite.images.length);
  assert.deepEqual(lite.translations,[]);
  assert.ok(j.translations[0][0]>0);
});
