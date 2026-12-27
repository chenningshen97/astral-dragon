import test from "node:test";
import assert from "node:assert/strict";
import { DrumRound, LionGame, LION_CHARTS } from "../js/lion.js";
import { FIXED_DT } from "../js/perf.js";

function go(r,target) {
  while(r.t<target && !r.done) r.step();
}

test("Lion dance • both drum charts have distinct, reachable windows and finish under 27 s",()=>{
  for(const [i,chart] of LION_CHARTS.entries()) {
    assert.equal(chart.notes.length,i?48:30);
    assert.ok(chart.end*FIXED_DT<27);
    const r=new DrumRound(i);
    let previous=0;
    for(const {at,side} of chart.notes) {
      assert.ok(at-previous>2*chart.good);
      previous=at;
      go(r,at);
      assert.equal(r.strike(side),"绝妙");
    }
    assert.equal(r.report(),null);
    go(r,chart.end);
    assert.deepEqual(r.report(),{score:10000,combo:chart.notes.length,rank:"S",won:true});
    r.step();
    r.strike(0);
    assert.equal(r.score,10000);
    assert.equal(r.t,chart.end);
  }
});

test("Lion dance • inclusive early / late windows, silent practice and no double scoring",()=>{
  for(const i of [0,1]) {
    for(const dir of [-1,1]) {
      for(const window of ["good","perfect"]) {
        const r=new DrumRound(i), {at,side}=r.next;
        assert.equal(r.strike(side),undefined);
        assert.equal(r.stray,0);
        go(r,at+dir*r.chart[window]);
        assert.equal(r.strike(side),window==="good"?"合拍":"绝妙");
        assert.equal(r.chain,1);
        const before=r.score;
        r.strike(side);
        assert.equal(r.index,1);
        assert.ok(r.score<before);
        assert.equal(r.combo,1);
      }
    }
  }
});

test("Lion dance • wrong drum keeps the note playable, a missed beat resets streak but keeps record",()=>{
  const r=new DrumRound(1);
  go(r,r.next.at);
  assert.equal(r.strike(1-r.next.side),"换鼓");
  assert.equal(r.stray,1);
  assert.equal(r.score,0);
  assert.equal(r.index,0);
  r.strike(r.next.side);
  go(r,r.next.at);
  r.strike(r.next.side);
  go(r,r.next.at+r.chart.good);
  assert.equal(r.chain,2);
  assert.equal(r.step(),"漏拍");
  assert.equal(r.miss,1);
  assert.equal(r.chain,0);
  assert.equal(r.combo,2);
  go(r,r.chart.end);
  assert.equal(r.report().won,false);
  assert.equal(r.report().rank,"C");
  assert.equal(r.miss,46);
});

test("Lion dance • score thresholds and absence of free points",()=>{
  for(const [n,score,rank] of [[0,0,"C"],[17,5667,"C"],[18,6000,"B"],[23,7667,"A"],[27,9000,"S"]]) {
    const r=new DrumRound(0);
    for(let i=0;i<n;i++){
      go(r,r.next.at);
      r.strike(r.next.side);
    }
    go(r,r.chart.end);
    assert.deepEqual(r.report(),{score,combo:n,won:score>=6000,rank});
    assert.equal(r.miss,30-n);
  }
});

// Production keyboard and accumulator, with only the browser surfaces stubbed.
function booth(){
  const value={style:{},classList:{add(){},remove(){}}};
  const v=Object.assign(Object.create(LionGame.prototype),{
    mode:"menu",difficulty:0,keys:new Set(), reports:[],root:{dataset:{},remove(){}},
    display:{querySelector:()=>value,querySelectorAll:()=>[value,value]},
    stage:{last:[-1,-1],step(){},draw(){},cue(){},reset(){}},
    onFinish(r){this.reports.push(r);return "结算完成";},
    onExit(){this.destroy();}
  });
  return v;
}

test("Lion dance • held keys, blur, abandon/retry and once-only dispatch for losses and wins",()=>{
  const v=booth();
  const press=code=>{v.key(code);v.release(code);};
  const play=()=>{for(let i=0;i<800;i++)v.tick(6*FIXED_DT);};
  press("Enter");
  go(v.round,v.round.next.at);
  v.key("KeyF");v.key("KeyF");
  assert.equal(v.round.perfect,1);
  assert.equal(v.round.stray,0);
  v.blur();
  const t=v.round.t;
  play();
  assert.equal(v.round.t,t);
  assert.equal(v.mode,"pause");
  press("Escape");
  assert.equal(v.mode,"play");
  press("Escape");
  v.act("menu");
  assert.equal(v.reports.length,0);
  press("ArrowRight");
  press("Enter");
  play();
  assert.equal(v.mode,"result");
  v.complete();
  assert.equal(v.reports.length,1);
  assert.equal(v.reports[0].won,false);
  press("Enter");
  while(v.round.next) {
    go(v.round,v.round.next.at);
    press(v.round.next.side?"KeyJ":"KeyF");
  }
  play();
  assert.equal(v.reports.length,2);
  assert.deepEqual(v.reports[1],{score:10000,combo:48,won:true,rank:"S"});
  press("Escape");
  assert.equal(v.mode,"closed");
  play();
  assert.equal(v.reports.length,2);
});
