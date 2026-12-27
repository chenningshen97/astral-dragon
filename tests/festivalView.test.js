import test from "node:test";
import assert from "node:assert/strict";
import { fresh } from "../js/story.js";
import { FestivalView } from "../js/festivalView.js";
import { FIXED_DT } from "../js/perf.js";

// Use the production controller and flight loop, stubbing just the display.
// Wall-clock pauses, key release and downloads must never grant rewards.
function controller(t) {
  const previous=Object.getOwnPropertyDescriptor(globalThis,"Image");
  globalThis.Image=class {};
  t.after(()=>previous?Object.defineProperty(globalThis,"Image",previous):delete globalThis.Image);
  const v=Object.create(FestivalView.prototype);
  const classList={add(){},remove(){},toggle(){}};
  Object.assign(v,{
    s:fresh(), keys:new Set(), input:{}, i:0,boost:0,saves:0,
    deck:{classList},ui:{},hud:{
      course:{},flash:{},seq:{querySelector:()=>({})},hearts:{setAttribute(){}},
      stars:{classList},points:{},dash:{classList},time:{},progress:{style:{}},
    },
    sky:{select(){},step(){},paint(){}},save(){this.saves++;},
  });
  v.menu();
  return v;
}

test("Pausing and canceling the preview costs nothing, and selection is locked after takeoff",t=>{
  const v=controller(t),bag=v.s.cottage.pantry;
  v.key("Digit2");
  v.key("Enter");
  v.tick(.03);
  v.blur();
  assert.equal(v.mode,"pause");
  v.act("menu");
  assert.equal(bag.berry,2);
  v.key("Enter");
  for(let j=0;j<154;j++) v.tick(2*FIXED_DT);
  assert.equal(v.mode,"flying");
  v.act("play");
  assert.equal(bag.berry,1);
  assert.equal(v.saves,1);
  v.key("ArrowDown");
  v.key("Space");
  v.release("Space");
  v.tick(FIXED_DT);
  assert.ok(v.f.dashing>0 && v.f.vy>0);
  v.blur();
  const tick=v.f.tick;
  v.tick(4);
  assert.equal(v.f.tick,tick);
  assert.equal(v.keys.size,0);
  v.key("Escape");
  v.tick(FIXED_DT);
  assert.equal(v.input.y,0);
  v.act("pause");
  v.act("menu");
  assert.equal(v.boost,0);
  assert.equal(v.saves,1);
  assert.equal(v.s.festival.clears,0);
});

test("Skips, revisiting illustrations and navigating back cannot re-award the landing",t=>{
  const v=controller(t);
  v.act("gallery");
  assert.equal(v.mode,"menu");
  v.countdown();
  v.takeOff();
  Object.assign(v.f,{done:true,won:true,rank:"B",stars:44,score:538});
  v.finish();
  assert.equal(v.mode,"arrival");
  assert.equal(v.saves,1);
  const paid=v.s.coins;
  v.key("Enter");
  assert.equal(v.mode,"result");
  v.act("gallery");
  v.key("ArrowRight");
  assert.equal(v.slide,0);
  assert.ok(v.ui.innerHTML.includes(new URL("../art/starlit1.webp",import.meta.url).href));
  assert.doesNotMatch(v.ui.innerHTML,/starlit2.webp/);
  v.key("Escape");
  assert.equal(v.mode,"result");
  v.key("Enter");
  assert.equal(v.i,1);
  assert.equal(v.s.coins,paid);
  assert.equal(v.saves,1);
  assert.equal(v.s.festival.clears,1);
});

test("Reduced effects skip fireworks but keep awards and artwork. Failed retries always start light",t=>{
  const v=controller(t);
  v.sky.reduced=true;
  v.countdown();
  v.takeOff();
  Object.assign(v.f,{done:true,won:true,rank:"B",score:700,stars:37});
  v.finish();
  assert.equal(v.mode,"result");
  assert.match(v.ui.innerHTML,/starlit1.webp/);
  v.act("next");
  v.key("Digit3");
  v.countdown();
  v.takeOff();
  assert.equal(v.f.boost,2);
  v.key("KeyS");
  for(let n=0;n<6500 && v.mode==="flying";n++) v.step();
  assert.equal(v.mode,"result");
  assert.equal(v.f.won,false);
  v.key("Enter");
  assert.equal(v.f.boost,0);
  assert.equal(v.s.cottage.pantry.mint,0);
  assert.equal(v.s.festival.clears,1);
});
