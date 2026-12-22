import test from "node:test";
import assert from "node:assert/strict";
import { strikes } from "../js/combat.js";
import { bladePose } from "../js/heldBlade.js";
import { sampleSword } from "../js/swordMotion.js";
import { StageFX } from "../js/vfx.js";

test("all armed cells use a finite guard-to-tip transform; victory stays empty-handed", () => {
  for (const sheet of ["lumi", "combat", "follow"]) {
    for (let i = 0; i < 16; i++) {
      const b = bladePose(sheet, i);
      if (sheet === "combat" && i === 15) {
        assert.equal(b, null);
        continue;
      }
      assert.ok(b.length > 70 && b.length < 150);
      assert.ok(Math.abs(b.x + b.length * Math.cos(b.angle) - b.tx) < 1e-6);
      assert.ok(Math.abs(b.y + b.length * Math.sin(b.angle) - b.ty) < 1e-6);
      assert.equal(b.curved, sheet === "lumi" && i === 15);
    }
  }
});

test("mirrored five-hit trail follows the resized blade and keeps the guard fixed", () => {
  for (let k = 0; k < 5; k++) {
    const { span, hit } = strikes[k];
    for (let frame = 0; frame < 100; frame++) {
      const elapsed = (span * frame) / 100;
      for (const face of [-1, 1]) {
        const sp = {};
        sampleSword(
          sp,
          {
            face,
            combo: k,
            attack: span - elapsed,
            total: span,
            hit: elapsed < hit,
          },
          "Attack" + (k + 1),
        );
        const pose = bladePose(sp.sheet, sp.index);
        for (const [x, y, px, py] of [
          [pose.x, pose.y, sp.hx, sp.hy],
          [pose.tx, pose.ty, sp.tx, sp.ty],
        ]) {
          const dx = ((x - sp.ax) * face * 128) / 314,
            dy = ((y - sp.ay) * sp.squashY * 128) / 314;
          const co = Math.cos(sp.tilt),
            si = Math.sin(sp.tilt);
          assert.ok(Math.abs(px - (co * dx - si * dy)) < 1e-6);
          assert.ok(Math.abs(py - (si * dx + co * dy)) < 1e-6);
        }
      }
    }
  }
});

test("larger blade glow stays close to melee reach, including the fifth strike", () => {
  const fx = new StageFX();
  for (let k = 0; k < 5; k++) {
    fx.reset();
    fx.add("slash", 0, 0, 1, {
      a: 0,
      k,
      tier: { rank: 5 },
      style: { id: "frost" },
    });
    let tip = 0;
    const c = {
      save() {},
      restore() {},
      translate() {},
      scale() {},
      rotate() {},
      fill() {},
      beginPath() {},
      moveTo() {},
      lineTo(x, y) {
        tip = Math.max(tip, Math.hypot(x, y));
      },
    };
    fx.lite = true;
    fx.behind({ c }, null, 0.5);
    const ratio = tip / strikes[k].reach;
    assert.ok(ratio > 0.93 && ratio < 1.13);
  }
});
