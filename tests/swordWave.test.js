import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { allocateTalent } from "../js/talents.js";
import { FIXED_DT } from "../js/perf.js";
import { StageFX } from "../js/vfx.js";
import { bakeSwordWaves, drawSwordWave } from "../js/swordWave.js";

function arena(id, beat, emit = () => {}) {
  const s = fresh();
  s.dragon.stage = 5;
  s.points = 60;
  for (const key of [
    "sw_mastery",
    "sw_swift",
    "sw_precision",
    "sw_afterimage",
    "sw_wave",
  ])
    assert.ok(allocateTalent(s, key).ok, key);
  const g = new Game(s, emit);
  g.spar();
  g.arena.preview = { vfxStyle: id, rarity: 4 };
  g.mobs.length = 0;
  g.spawn(2, 350, 540).cool = 99;
  g.p.combo = beat - 1;
  g.p.chain = beat ? 0.5 : 0;
  g.swing({ x: 1, y: 0 });
  for (let i = 0; i < 50 && !g.shots.length; i++) g.tick(FIXED_DT);
  return g;
}

test("剑气扩散 only emits on the last three beats and keeps the original motion", () => {
  for (const id of ["frost", "bell", "night", "flame"]) {
    for (let k = 0; k < 5; k++) {
      const g = arena(id, k);
      const b = g.shots.find((shot) => shot.kind === "swordwave");
      if (k < 2) {
        assert.equal(b, undefined);
        continue;
      }
      assert.equal(b.waveStyle.id, id);
      assert.equal(b.waveRank, 4);
      assert.equal(b.waveBeat, k);
      assert.equal(b.waveAngle, 0);
      assert.equal(b.vx, 460);
      assert.equal(b.vy, 0);
      assert.ok(Math.abs(b.life + FIXED_DT - 0.72) < 1e-8);
    }
  }
});

test("piercing wave hits each target once with the release style even after switching", () => {
  const fx = new StageFX(),
    hits = [];
  const g = arena("flame", 2, (ev, type, m, d, crit) => {
    if (ev === "fx" && type === "hit" && m.source === "swordwave") {
      fx.event({ freeze: 0 }, type, m, d, crit);
      hits.push([m, d, m.hitMeta.waveStyle.id, m.blade]);
    }
  });
  const b = g.shots[0];
  g.arena.preview = { vfxStyle: "bell", rarity: 0 };
  g.onWeaponChange();
  const targets = [155, 265].map((dx) => {
    const m = g.spawn(0, b.x + dx, b.y);
    m.hp = 5000;
    m.cool = 99;
    m.speed = 0;
    return m;
  });
  for (let i = 0; i < 90; i++) g.tick(FIXED_DT);
  assert.ok(!g.shots.includes(b));
  assert.equal(b.hitIds.size, 2);
  assert.deepEqual(
    hits,
    targets.map((m) => [m, b.d, "flame", null]),
  );
  assert.deepEqual(
    fx.items.filter((e) => e.kind === "impact").map((e) => e.style.id),
    ["flame", "flame"],
  );
  assert.equal(fx.pool[0].shape, "flame");
});

test("wave art is baked once, fades on approach to expiry, and respects reduced FX", (t) => {
  const origDoc = globalThis.document,
    origPath = globalThis.Path2D;
  t.after(() => {
    if (origDoc) globalThis.document = origDoc;
    else delete globalThis.document;
    if (origPath) globalThis.Path2D = origPath;
    else delete globalThis.Path2D;
  });
  let made = 0,
    glows = 0,
    ribbons = 0,
    depth = 0,
    alpha = 0;
  const c = {
    globalAlpha: 1,
    save() {
      depth++;
    },
    restore() {
      depth--;
    },
    translate() {},
    scale() {},
    rotate() {},
    createLinearGradient() {
      return { addColorStop() {} };
    },
    beginPath() {},
    moveTo() {},
    lineTo() {},
    bezierCurveTo() {
      ribbons++;
    },
    fill() {},
    drawImage() {
      alpha = this.globalAlpha;
    },
  };
  globalThis.Path2D = class {};
  globalThis.document = {
    createElement() {
      made++;
      return { getContext: () => c };
    },
  };
  bakeSwordWaves();
  bakeSwordWaves();
  assert.equal(made, 4);
  c.createLinearGradient = () => assert.fail("no gradients during flight");
  const v = {
    c,
    vfx: { detail: 1 },
    localGlow() {
      glows++;
    },
  };
  const b = {
    x: 10,
    y: 20,
    vx: 0,
    vy: 460,
    life: 0.4,
    waveStyle: { id: "bell" },
  };
  drawSwordWave(v, b);
  assert.equal(alpha, 1);
  assert.equal(glows, 1);
  const full = ribbons;
  ribbons = 0;
  c.globalAlpha = 1;
  c.rotate = (a) => assert.equal(a, Math.PI / 2);
  v.vfx.detail = 0.26;
  b.life = 0.03;
  drawSwordWave(v, b);
  assert.ok(alpha > 0 && alpha < 0.5);
  assert.ok(ribbons < full);
  assert.equal(glows, 1);
  assert.equal(made, 4);
  assert.equal(depth, 0);
});
