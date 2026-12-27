import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { FIXED_DT } from "../js/perf.js";
import { StageFX } from "../js/vfx.js";
import { paintContact } from "../js/impact212.js";
import { styles } from "../js/gear.js";

function hit(fx, form, source = "sword", extra = {}, blade = styles[0]) {
  const o = { x: 88, y: 190, angle: -.63, size: 100, source, blade,
    hitMeta: { form, swingSerial: 31, beat: 0, ...extra } };
  fx.event({ freeze: 0 }, "hit", o, 32, false);
  return fx.items.findLast(e => e.kind === "impact");
}

// Compare paint geometry independently of colour. A recolour of one
// silhouette must not satisfy the six-discipline or four-material checks.
function trace(e, t, detail = 1) {
  let depth = 0, halos = 0;
  const ops = [];
  const c = new Proxy({ globalAlpha: 1 }, {
    get(target, key) {
      if (key in target) return target[key];
      return (...args) => {
        if (key === "save") depth++;
        if (key === "restore") assert.ok(--depth >= 0);
        if (key === "arc") assert.ok(args[2] >= 0);
        assert.doesNotMatch(key, /Gradient|Pattern/);
        for (const x of args) if (typeof x === "number") assert.ok(Number.isFinite(x));
        ops.push([key, ...args]);
      };
    }
  });
  paintContact({ c, localGlow() { halos++; } }, e, t, detail);
  assert.equal(depth, 0);
  assert.deepEqual(ops[0], ["rotate", e.angle]);
  return { ops, halos };
}

test("命中轮廓随武器、星剑材质与命中时间变化，减弱档保留方向并省去光晕", () => {
  const silhouettes = new Set();
  for (let form = 0; form <= 5; form++) {
    for (const blade of form ? [styles[0]] : styles) {
      const fx = new StageFX(), e = hit(fx, form, "sword", {}, blade);
      assert.equal(e.angle, -.63);
      assert.equal(e.style, blade);
      assert.equal(fx.items.filter(x => x.kind === "impact").length, 1);
      const normal = trace(e, .31), reduced = trace(e, .31, .26);
      assert.ok(normal.ops.length > reduced.ops.length);
      assert.equal(reduced.halos, 0);
      assert.notDeepEqual(normal.ops, trace(e, .81).ops);
      silhouettes.add(JSON.stringify(normal.ops));
      for (const t of [0, .12, .44, .99]) trace(e, t);
      assert.equal(fx.pool.filter(p => p.left > 0).length, 0);
    }
  }
  assert.equal(silhouettes.size, 9);
});

test("多目标同一击压低副目标亮度，下一段恢复，弱化不影响原武器属性", () => {
  const fx = new StageFX();
  const main = hit(fx, 3, "spell"), side = hit(fx, 3, "spell");
  assert.ok(main.strongHit && side.secondaryHit && !main.secondaryHit);
  assert.equal(trace(side, .2).halos, 0);
  assert.ok(trace(main, .2).ops.length > trace(side, .2).ops.length);
  fx.paint({ c: { save() {}, restore() {} } }, {}, .065, { p: {} }, true);
  assert.equal(hit(fx, 3, "spell").secondaryHit, false);
  fx.reset();
  for (const form of [0, 4, 5]) {
    const base = hit(fx, form);
    const heavy = hit(fx, form, "charge", { swingSerial: 32, chargeTier: 3, finisher: true });
    assert.ok(heavy.strongHit && heavy.life > base.life);
    assert.equal(heavy.chargeTier, 3);
    assert.notDeepEqual(trace(base, .25).ops, trace(heavy, .25).ops);
    fx.reset();
  }
});

test("双刀回刃沿用原招式，换武器后仍无星剑冰裂，铃谷细剑的回响不受影响", () => {
  const fx = new StageFX();
  let returned;
  const game = new Game(fresh(), (type, kind, o, d, crit) => {
    if (type !== "fx" || kind !== "hit") return;
    fx.event({ freeze: 0 }, kind, o, d, crit);
    if (o.source === "echo") returned = fx.items.findLast(e => e.kind === "impact");
  });
  game.spar("dummy");
  assert.ok(game.command("weapon1"));
  const m = game.mobs[0], p = game.p;
  p.energy = 0;
  m.x = p.x + 92;
  m.y = p.y;
  game.command("attack", { x: 1, y: 0 });
  for (let i = 0; i < 30 && !returned; i++) {
    game.tick(FIXED_DT, {});
    if (p.ars.deferred.some(b => b.left > 0)) p.ars.weapon = 2;
  }
  assert.equal(p.ars.weapon, 2);
  assert.ok(returned?.returnEdge && returned.pet);
  assert.equal(returned.form, 1);
  assert.ok(!fx.items.some(e => e.kind === "iceCrack"));
  assert.notDeepEqual(trace(returned, .25).ops, trace(fx.items.find(e => e.kind === "impact"), .25).ops);
  assert.equal(hit(fx, 0, "echo", { beat: -1 }, styles[1]).closeHit, false);
});

test("反复复用特效槽不会让受击、格挡、星灵或剑气继承武器命中演出", () => {
  const fx = new StageFX();
  for (let i = 0; i < 140; i++) hit(fx, 4, "charge", { swingSerial: i, chargeTier: 3 });
  assert.equal(fx.items.length + fx.free.length, 110);
  assert.equal(hit(fx, 4, "sword", { blocked: true }).closeHit, false);
  assert.equal(hit(fx, 4, "pet").closeHit, false);
  const wave = hit(fx, 4, "swordwave", { waveAngle: 1, waveStyle: styles[3] });
  assert.equal(wave.closeHit, false);
  assert.equal(wave.style, styles[3]);
  fx.event({ freeze: 0 }, "hurt", { x: 40, y: 60 }, 9, false);
  assert.equal(fx.items.findLast(e => e.kind === "impact").closeHit, false);
  assert.equal(fx.pool.length, 320);
  assert.equal(fx.items.length + fx.free.length, 110);
});
