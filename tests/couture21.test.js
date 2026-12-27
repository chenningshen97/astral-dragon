import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave,stats} from "../js/story.js";
import {cloudAction} from "../js/cloud2.js";
import {unlocked} from "../js/cloudPlay2.js";
import {fittingSlots,fit21,seasonLooks} from "../js/couture21.js";
import {resolveMoveDirection,LumiRig,prepareLumi} from "../js/rig.js";
import {prepareOutfit} from "../js/wardrobe.js";
import {advanceGait,newGait} from "../js/motion.js";

const actor=()=>({vx:0,vy:0,face:1,dir:{x:0,y:1},drawn:0,gait:newGait()});
function advance(r,p,seconds=1,hz=120,weather="clear",phase="day"){
  const climate={weather,phase};
  for(let n=0;n<seconds*hz;n++)r.update(p,1/hz,1,false,1,false,climate);
}
const fit=(s,k,id)=>fit21(s,k,id,unlocked);
const snapshot=s=>({outfit:{...s.life.outfit},ornament:s.sky.ornament,cape:s.sky.cape,suit:s.sky.suit});

test("2.1 · 旧衣装原样迁移，三套方案独立跨存档，损坏字段回退",()=>{
  const old=fresh();
  delete old.sky.fittings;
  old.sky.saga.chapter=9;
  fit(old,"suit",7);
  const s=parseSave(JSON.stringify(old));
  assert.deepEqual(s.sky.fittings,[null,null,null]);
  assert.deepEqual(snapshot(s),snapshot(old));
  const saved=[];
  for(let i=0;i<3;i++){
    fit(s,"suit",[12,16,19][i]);
    for(const k of ["ornament","cape","weapon","hair"])fit(s,"prev",k);
    fit(s,"remember",i);
    saved.push(snapshot(s));
  }
  fit(s,"suit",-1);
  const restored=parseSave(JSON.stringify(s));
  for(let i=0;i<3;i++){
    fit(restored,"recall",i);
    assert.deepEqual(snapshot(restored),saved[i]);
    fit(restored,"suit",-1);
  }
  assert.deepEqual(restored.sky.fittings,saved);
  assert.deepEqual(fittingSlots([{},null,{suit:20,cape:-7,ornament:"4",outfit:{dress:-1,hair:4,weapon:77}}]),
    [null,null,{suit:-1,cape:0,ornament:0,outfit:{dress:0,hair:4,wings:0,weapon:0}}]);
});

test("2.1 · 手记衣橱可直接穿八套、逐件混搭，不改变装备属性或绕过剧情衣装",()=>{
  const s=fresh(),initial=stats(s);
  let html="",commits=0;
  const env={g:{s,stop(){}},show(k,h){assert.equal(k,"sky");html=h;},note(){},save(){commits++;}};
  const go=id=>cloudAction(env,"sky:"+id);
  go("silk");
  assert.match(html,/id="hero-stage"/);
  assert.equal(seasonLooks.length,8);
  for(let i=12;i<=19;i++){
    assert.ok(html.includes(seasonLooks[i-12]));
    go("suit:"+i);
    assert.equal(s.sky.suit,i);
    assert.equal(s.sky.cape,i-6);assert.equal(s.sky.ornament,i-7);
    assert.deepEqual(stats(s),initial);
  }
  go("remember:0");const before=snapshot(s);
  for(const key of ["hair","ornament","weapon","dress","cape","wings"]){
    go("piece:"+key);
    assert.notDeepEqual(snapshot(s),before);
    go("prev:"+key);
    // The last choice restores ordinary fitted wings, releasing the wing-shaped mantle.
    if(key!=="wings")assert.deepEqual(snapshot(s),before);
  }
  assert.equal(s.sky.cape,0);
  go("recall:0");assert.deepEqual(snapshot(s),before);
  const count=commits;
  for(const op of ["suit:9","suit:20","piece:coins","prev:missing","recall:1","remember:4"])go(op);
  assert.equal(commits,count);assert.deepEqual(snapshot(s),before);
  for(let i=0;i<42;i++){
    go("prev:dress");
    const j=s.sky.suit;
    assert.ok(j>=12||j<0||unlocked(s,j));
  }
});

test("2.1 · 八向落脚、斜向扭转和脚踝滚动跟随位移，刹停不累积",()=>{
  const seen=new Set();
  for(let i=0;i<8;i++){
    const r=new LumiRig(),p=actor();
    p.vx=245*Math.cos(i*Math.PI/4);p.vy=245*Math.sin(i*Math.PI/4);
    const actual=resolveMoveDirection(p);
    assert.equal(actual.bearing,i);
    let lo=0,hi=0;
    for(let j=0;j<120;j++){
      advanceGait(p.gait,p.vx/120,p.vy/120,1/120);
      r.update(p,1/120);
      lo=Math.min(lo,r.acting.ankle);hi=Math.max(hi,r.acting.ankle);
    }
    assert.ok(lo<-.07&&hi>.07);seen.add(r.sprite.bearing);
    assert.equal(r.sprite.bearing,i);
    assert.equal(Math.abs(r.turnBank)>.8,i%2===1);
    p.vx=p.vy=p.gait.speed=0;advance(r,p,.9);
    assert.ok(Math.abs(r.turnBank)<.001&&Math.abs(r.acting.ankle)<.001);
    assert.equal(r.sprite.bearing,null);
  }
  assert.equal(seen.size,8);
});

test("2.1 · 伞、扇和搓手只在空手待机出现，出刀、受击、起步立即停",()=>{
  for(const hz of [30,60,120]){
    for(const [weather,prop] of [["rain","shade"],["storm","shade"],["snow","chill"],["clear","warm"]]){
      const r=new LumiRig(),p=actor();
      advance(r,p,1.3,hz,weather);assert.ok(r.acting[prop]>.9,weather);
      p.drawn=1;advance(r,p,.05,hz,weather);assert.equal(r.acting[prop],0);
      p.drawn=0;advance(r,p,1.3,hz,weather);assert.ok(r.acting[prop]>.9);
      p.hitTimer=.12;advance(r,p,.05,hz,weather);assert.equal(r.acting[prop],0);
      p.hitTimer=0;advance(r,p,1.3,hz,weather);
      p.vx=212;p.gait.speed=.8;advance(r,p,.05,hz,weather);
      assert.equal(r.acting[prop],0);
    }
    const r=new LumiRig(),p=actor();
    advance(r,p,1.3,hz,"clear","night");assert.equal(r.acting.warm,0);
    r.lookAt(48,24);advance(r,p,.6,hz);
    assert.equal(r.acting.emotion,"shy");assert.ok(r.acting.eyeX>.52&&r.acting.eyeY>.24);
    r.lookAt(500,0);advance(r,p,.5,hz);assert.ok(Math.abs(r.acting.eyeX)<.001);
    assert.ok(Number.isFinite(r.acting.bangs)&&Math.abs(r.acting.bangs)<=.102);
  }
});

test("2.1 · 八套服装的站姿、跑跳、侧身和战斗绘制复用裁片，帧内不建画布和渐变",t=>{
  const globals={document:globalThis.document,Path2D:globalThis.Path2D};
  t.after(()=>{for(const [id,v] of Object.entries(globals))if(v===undefined)delete globalThis[id];else globalThis[id]=v;});
  let sealed=false,depth=0,blits=0;
  const noop=()=>{},gradient=()=>{assert.equal(sealed,false);return {addColorStop:noop};};
  const ctx=new Proxy({
    globalAlpha:1,
    save(){depth++;},restore(){depth--;},
    rotate(x){assert.ok(Number.isFinite(x));},
    translate(x,y){assert.ok(Number.isFinite(x+y));},
    drawImage(img,...args){assert.ok(img);assert.ok(args.every(Number.isFinite));blits++;},
    createLinearGradient:gradient,createRadialGradient:gradient,
    getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(Math.min(512*512,w*h)*4)})},
    {get:(o,k)=>o[k]??noop});
  globalThis.document={createElement(){
    assert.equal(sealed,false);return {getContext:()=>ctx};
  }};
  globalThis.Path2D=class{constructor(){assert.equal(sealed,false);}};
  const atlas={lumi:{width:92,height:92},combat:{width:92,height:92},couture21:{width:1774,height:887}};
  const s=fresh(),r=new LumiRig();prepareLumi(atlas);
  for(let i=12;i<20;i++){
    sealed=false;fit(s,"suit",i);prepareOutfit(atlas,s.life.outfit,s.sky);sealed=true;
    for(const [vx,vy,attack,flying] of [[0,0],[220,0],[-150,150],[0,-200],[0,0,.15],[120,0,0,true]]){
      r.reset();const p=actor();Object.assign(p,{vx,vy,attack,flying,total:.34,combo:i%5});
      p.gait.speed=vx||vy?.9:0;p.gait.phase=.26;
      advance(r,p,1.1,60,"rain");
      const before=blits;
      r.draw(ctx,0,0,{player:p,outfit:s.life.outfit,atlas});
      assert.equal(depth,0);assert.ok(blits>before);
    }
  }
});
