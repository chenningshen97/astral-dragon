import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { FIXED_DT as dt } from "../js/perf.js";
import { bakeArsenal, drawArms, drawResonance } from "../js/arsenalArt.js";
import { strikeAccent, tintFor, starfall } from "../js/bladeLight.js";
import { StageFX } from "../js/vfx.js";

function trial(w,x=111){
  const g=new Game(fresh());
  g.spar("dummy");
  const p=g.p,m=g.mobs[0];
  p.energy=p.inv=0;
  if(w)assert.ok(g.command("weapon"+w));
  m.x=p.x+x;m.y=p.y;
  return g;
}
function tick(g,n){for(let j=0;j<n;j++)g.tick(dt,{});}
const dir={x:1,y:0};

test("双刀回刃继承首次命中的角度和段次，切换武器不会改变旧刀光",()=>{
  const g=trial(1),a=g.p.ars;
  g.command("attack",dir);
  tick(g,18);
  const first=a.blooms.find(v=>v.kind===1&&v.pulse===0);
  const echo=a.blooms.find(v=>v.kind===1&&v.pulse===-1);
  assert.ok(first&&echo);
  assert.equal(first.angle,echo.angle);
  assert.equal(first.beat,echo.beat);
  const snapshot={...first};
  g.p.combo=4;g.p.aim={x:0,y:-1};g.command("weapon2");
  assert.deepEqual(first,snapshot);
});

test("法杖星弹缓存最近十二个物理步的坐标，命中后短暂保留尾迹，换场清空",()=>{
  const g=trial(3,395),a=g.p.ars,b=a.bolts[0],buffer=b.trail;
  g.command("attack",dir);
  tick(g,32);
  assert.ok(b.life>0);
  assert.equal(b.samples,12);
  assert.equal(b.trail,buffer);
  assert.ok(b.trail.every(Number.isFinite));
  assert.ok(b.x>b.trail[2*((b.head+11)%12)]);
  for(let i=0;i<80&&b.life>0;i++)tick(g,1);
  assert.ok(b.life<=0&&b.tail>0);
  tick(g,12);assert.equal(b.tail,0);
  g.spar("dummy");
  assert.ok(g.p.ars.bolts.every(v=>!v.tail&&!v.life&&!v.samples));
});

test("武技每一拍都与结算和实际锚点同步，不继承蓄力状态",()=>{
  for(const [w,times] of [[1,[9,24,42]],[2,[23]],[3,[20,71,123,175]],[4,[25,41]],[5,[51,73]]]){
    const g=trial(w),a=g.p.ars;
    assert.ok(g.command("skill",dir));
    let elapsed=0;
    for(const [index,frame] of times.entries()){
      tick(g,frame-elapsed-1);
      assert.equal(a.skill.index,index);
      tick(g,1);
      assert.equal(a.skill.index,index+1);
      const v=a.blooms.find(v=>v.pulse===index+1&&v.life===v.span);
      assert.ok(v,"K "+w+" #"+index);
      assert.equal(v.x,a.skill.x);
      assert.equal(v.y,a.skill.y);
      assert.equal(v.tier,0);
      assert.equal(v.weapon,w>=4?w+1:w);
      elapsed=frame;
    }
  }
});

test("蓄力释放记录精确窗口，晚放仅保留三级强度",()=>{
  for(const w of [4,5])for(const n of [149,183]){
    const g=trial(w);
    assert.ok(g.command("chargeStart"));tick(g,n);
    assert.ok(g.command("chargeRelease",dir));
    const v=g.p.ars.blooms.find(v=>v.tier===3);
    assert.ok(v);
    assert.equal(v.precise,n===149);
    assert.equal(v.kind,w===4?10:11);
  }
});

test("五类武器的命中指纹互异，格挡和宠物不继承流派，星剑基础元素仍生效",()=>{
  assert.equal(new Set(tintFor.slice(1)).size,5);
  for(let w=0;w<6;w++){
    for(const source of ["sword","spell","pierce","charge","pet"]){
      for(const blocked of [true,false]){
        const fx=new StageFX();
        fx.event({freeze:0},"hit",{x:0,y:0,size:86,source,angle:.3,hitMeta:{form:w,blocked},
          blade:{id:"frost",hue:"#33ffff",edge:"#aaeaff"}},99,false);
        const impact=fx.items.find(v=>v.kind==="impact");
        assert.equal(impact.form,blocked||source==="pet"?0:w);
        assert.equal(impact.blocked,blocked);
        if(!blocked&&source==="sword")assert.equal(fx.items.some(v=>v.kind==="iceCrack"),w===0);
      }
    }
  }
});

test("连续渲染无需新增画布或渐变，减弱模式减少绘制，所有变换成对还原",()=>{
  const beforePath=globalThis.Path2D,beforeDoc=globalThis.document;
  let frame=false,depth=0,calls=0;
  const gradient=()=>{assert.ok(!frame);return {addColorStop(){}};};
  function check(...args){calls++;for(const value of args)if(typeof value==="number")assert.ok(Number.isFinite(value));}
  function canvas(){
    assert.ok(!frame);
    const el={},ctx=new Proxy({
      canvas:el,globalAlpha:1,save(){depth++;},restore(){assert.ok(depth>0);depth--;},
      createLinearGradient:gradient,createRadialGradient:gradient,
      drawImage(image,...args){assert.ok(image);check(...args);}
    },{get(obj,key){return obj[key]??check;}});
    el.getContext=()=>ctx;
    return el;
  }
  try{
    globalThis.Path2D=class {};
    globalThis.document={createElement:canvas};
    bakeArsenal();
    const c=canvas().getContext();
    frame=true;
    function draw(p,lite){
      calls=0;
      drawResonance(c,p,.47,null,lite);
      drawArms(c,p,lite,true);
      drawArms(c,p,lite,false);
      assert.equal(depth,0);
      return calls;
    }
    for(let w=1;w<=5;w++){
      const g=trial(w,w===3?272:111),p=g.p;
      g.command("attack",dir);tick(g,[0,17,19,25,17,25][w]);
      assert.ok(draw(p,false)>draw(p,true),"J "+w);
      tick(g,97);p.energy=0;assert.ok(g.command("skill",dir));
      tick(g,5);draw(p,false);
      tick(g,[0,21,29,20,27,61][w]);
      assert.ok(draw(p,false)>draw(p,true),"K "+w);
      strikeAccent(c,w,.4,52);
      if(w>=4){
        tick(g,218);g.command("chargeStart");tick(g,149);
        assert.ok(draw(p,false)>draw(p,true));
        g.command("chargeRelease",dir);tick(g,13);
        assert.ok(draw(p,false)>draw(p,true));
      }
    }
    starfall(c,.24,.51,510,false);
    assert.equal(depth,0);
  } finally {
    globalThis.Path2D=beforePath;
    globalThis.document=beforeDoc;
  }
});
