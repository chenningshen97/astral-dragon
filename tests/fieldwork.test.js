import test from "node:test";
import assert from "node:assert/strict";
import { Fieldwork, drawOrders } from "../js/fieldwork.js";

const plot={x:447,y:453};
const actor=()=>({
  t:20,area:"farm",sky:{weather:"rain"},
  p:{x:502,y:455,face:-1,gait:{phase:2},dir:{x:1,y:0}},
  s:{life:{terrace:{flowers:[{type:0}]}}},
  camX:0,camY:29,width:1440,height:900,scale:1.6,
});

test("Sowing and water use independent clocks. Only the intended soil and roots change.",()=>{
  const a=actor(),fx=new Fieldwork(false,false);
  fx.work(a,plot,"plant",7);
  assert.equal(fx.sprout(7,0,a.t),0);
  assert.equal(fx.sprout(6,0,a.t),1);
  a.t+=.06;
  fx.work(a,plot,"water",7);
  assert.equal(fx.wetness(7,a.t+.1),0);
  assert.ok(fx.sprout(7,3,a.t+.2)>fx.sprout(7,0,a.t+.2));
  assert.equal(fx.wetness(6,a.t),1);
  let prev=0;
  for(let i=0;i<=125;i++) {
    const t=a.t+i/120,wet=fx.wetness(7,t);
    assert.ok(prev<=wet && wet<=1);
    prev=wet;
    for(let j=0;j<6;j++) {
      const k=fx.sprout(7,j,t);
      assert.ok(k>=0 && k<1.11);
    }
  }
  assert.equal(prev,1);
  assert.equal(fx.sprout(7,0,a.t+1),1);
  a.t+=.13;
  assert.ok(fx.lean(a)>0);
  a.p.x+=12;
  assert.equal(fx.lean(a),0,"steering immediately exits the pose");
});

test("Steps and casts reuse bounded slots, and leaving the scene clears all transient data",()=>{
  const a=actor(),fx=new Fieldwork(false,false);
  const before=[...fx.casts,...fx.steps];
  for(let i=0;i<230;i++) {
    a.t+=.21;
    fx.work(a,plot,"plant",i%9);
    fx.foot(a);
  }
  assert.deepEqual([...fx.casts,...fx.steps],before);
  for(const effect of [...fx.casts,...fx.steps]) assert.ok(before.includes(effect));
  fx.clear();
  assert.equal(fx.active,null);
  assert.equal(fx.lean(a),0);
  assert.equal(fx.sprout(4,2,a.t),1);
  assert.ok(before.every(record=>record.at<0));
});

function recorder() {
  let depth=0,calls=0;
  const c=new Proxy({
    globalAlpha:1,
    save(){depth++;},
    restore(){assert.ok(depth>0);depth--;},
  },{
    get(o,k) {
      if(k in o) return o[k];
      return (...args)=>{
        assert.doesNotMatch(String(k),/Gradient/);
        for(const n of args) if(typeof n==="number") assert.ok(Number.isFinite(n));
        calls++;
      };
    },
  });
  return {c,depth:()=>depth,count:()=>calls};
}
test("Drops, flower presses and gathering use bounded canvas operations. Reduced FX keeps order badges",()=>{
  function run(low,reduced) {
    const a=actor(),fx=new Fieldwork(low,reduced);
    const {c,count,depth}=recorder();
    for(const kind of ["plant","water","harvest","press"]) {
      if(kind==="press") a.area="flowers";
      fx.work(a,plot,kind,kind==="press"?0:7,"carrot");
      fx.foot(a);
      for(let frame=0;frame<85;frame++) {
        fx.ground(c,a);
        fx.draw(c,a,false);
        fx.draw(c,a,true);
        a.t+=1/60;
        assert.equal(depth(),0);
      }
    }
    const total=count();
    drawOrders(c,[{o:plot,crop:"carrot",kind:"plant"}],a.t);
    assert.ok(count()>total);
    assert.equal(depth(),0);
    return total;
  }
  const full=run(false,false),low=run(true,false);
  assert.ok(full>low && low>0);
  assert.equal(run(true,true),0);
});
