import test from "node:test";
import assert from "node:assert/strict";
import { StageFX } from "../js/vfx.js";

test("vertical charge aims straight up, pooled slashes forget charge and reverse", () => {
  const fx = new StageFX();
  fx.event({}, "chargeRelease", {x:0,y:0,aim:{x:0,y:-1},face:1}, 3);
  const old = fx.items[0];
  assert.equal(old.a, -Math.PI/2);
  assert.equal(old.chargeTier, 3);
  fx.reset();
  old.reverse = true;
  const next = fx.add("slash", 0, 0, 1);
  assert.equal(old, next);
  assert.equal(next.chargeTier, 0);
  assert.equal(next.reverse, false);
});

function render(k, reverse, lite, id, t) {
  const fx = new StageFX();
  fx.lite = lite;
  fx.add("slash",0,0,1,{k,a:0,reverse,style:{id},tier:{rank:5}});
  const points = [], colors = [];
  let scale;
  const c = {
    save(){},restore(){},translate(){},rotate(){},beginPath(){},
    scale(x,y){scale=y;},
    moveTo(x,y){points.push(x,y);},lineTo(x,y){points.push(x,y);},
    fill(){colors.push(this.fillStyle);}
  };
  fx.behind({c,localGlow(){}},null,t);
  assert.ok(points.length && points.every(Number.isFinite));
  assert.ok(colors.length && colors.every(Boolean));
  return {scale,colors,points};
}

test("rising cut and return sweep mirror once, thrust stays linear", () => {
  const frame = (k,reverse=false)=>render(k,reverse,false,"bell",0.28);
  assert.ok(frame(0).scale>0 && frame(1).scale<0);
  assert.equal(frame(3).scale,-frame(3,true).scale);
  const {points}=frame(2);
  assert.equal(points[1],0);
  assert.equal(points[97],0);
  assert.ok(points[96]>points[0]);
});

test("blade surfaces animate, have distinct pigments and reduce layers in lite mode", () => {
  const pigments = new Set();
  for (const id of ["bell","night","frost","flame"]) {
    for (let k=0;k<5;k++) {
      const early=render(k,false,false,id,0.05);
      pigments.add(early.colors[0]);
      assert.notDeepEqual(early.points,render(k,false,false,id,0.85).points);
      assert.ok(render(k,false,true,id,0.05).colors.length<early.colors.length);
    }
  }
  assert.equal(pigments.size,4);
});
