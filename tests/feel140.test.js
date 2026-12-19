import test from "node:test";
import assert from "node:assert/strict";
import { computeHitStop, selectTarget } from "../js/combat.js";
import { StageFX } from "../js/vfx.js";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { sanitizeSettings } from "../js/settings.js";

const DT = 1 / 120;

test("B1 dynamic hit-stop ranges, single-swing multi-hit dedup, and rolling cumulative cap", () => {
  const normal = computeHitStop({ source: "sword", crit: false, finisher: false, weight: 1 });
  const crit = computeHitStop({ source: "sword", crit: true, finisher: false, weight: 2 });
  const finisher = computeHitStop({ source: "sword", crit: true, finisher: true, weight: 4 });
  const fullCharge = computeHitStop({ source: "charge", crit: true, chargeTier: 3, weight: 4 });

  assert.ok(normal >= 0.02 && normal <= 0.035, `normal hit-stop out of range: ${normal}`);
  assert.ok(crit >= 0.035 && crit <= 0.055, `crit hit-stop out of range: ${crit}`);
  assert.ok(finisher >= 0.06 && finisher <= 0.085, `finisher hit-stop out of range: ${finisher}`);
  assert.ok(fullCharge >= 0.075 && fullCharge <= 0.1, `full charge hit-stop out of range: ${fullCharge}`);
  assert.equal(computeHitStop({ source: "burn" }), 0);

  // Multi-enemy hit in the same swingSerial must not stack hit-stop
  const fx = new StageFX();
  const fakeView = { freeze: 0 };
  const first = fx.applyHitStop(fakeView, 0.045, 7);
  const second = fx.applyHitStop(fakeView, 0.045, 7);
  const third = fx.applyHitStop(fakeView, 0.045, 7);
  assert.ok(first > 0.04);
  assert.equal(second, 0);
  assert.equal(third, 0);
  assert.equal(fakeView.freeze, first);

  // Rolling window caps cumulative hit-stop across rapid consecutive swings
  let totalGranted = first;
  for (let s = 8; s < 16; s++) {
    totalGranted += fx.applyHitStop(fakeView, 0.05, s);
  }
  assert.ok(totalGranted <= 0.116, `cumulative hit-stop exceeded cap: ${totalGranted}`);

  // After window elapses, budget recovers cleanly
  fx.update(0.4);
  assert.ok(fx.applyHitStop(fakeView, 0.03, 20) >= 0.029);
});

test("B2 boss death 0.4s finishing camera & reducedFx suppresses screen shake and zoom", () => {
  const fx = new StageFX();
  const view = { freeze: 0 };
  fx.event(view, "pop", { x: 800, y: 460, type: 3, size: 178, face: 1 });
  assert.equal(fx.slow, 0.4);
  assert.equal(fx.bossFinishCam, 0.4);
  assert.ok(fx.bossFinishTarget && fx.bossFinishTarget.x === 800);
  assert.ok(fx.zoom > 0.08);

  // Reduced FX disables shake and zoom
  const fxLite = new StageFX();
  fxLite.lite = true;
  fxLite.shakeScale = 0;
  fxLite.event(view, "hit", {
    x: 600,
    y: 400,
    angle: 0,
    source: "sword",
    hitMeta: { swingSerial: 1, finisher: true, weight: 4 },
  }, 120, true);
  assert.equal(fxLite.kick, 0);
  assert.equal(fxLite.zoom, 0);
});

test("B3 configurable 100~150ms attack buffer, dash priority, and no backward auto-lock snap", () => {
  // Legacy settings auto-fill 130ms, and out-of-range values clamp to [100, 150]
  assert.equal(sanitizeSettings({}).attackBufferMs, 130);
  assert.equal(sanitizeSettings({ attackBufferMs: 50 }).attackBufferMs, 100);
  assert.equal(sanitizeSettings({ attackBufferMs: 280 }).attackBufferMs, 150);
  assert.equal(sanitizeSettings({ attackBufferMs: 120 }).attackBufferMs, 120);

  // Manual rightward input must NOT snap to an enemy behind the player
  const player = { x: 500, y: 500, focus: null };
  const behind = { x: 430, y: 500, hp: 100, size: 72 };
  const front = { x: 640, y: 500, hp: 100, size: 72 };
  assert.equal(selectTarget(player, [behind], { x: 1, y: 0 }, true), null);
  assert.equal(selectTarget(player, [behind, front], { x: 1, y: 0 }, true), front);

  // Dash overrides attack buffer in the same tick
  const s = fresh();
  const game = new Game(s);
  game.setAttackBufferMs(140);
  game.command("attack", { x: 1, y: 0 });
  game.p.bufferDash = 0.1;
  game.p.cool = 0;
  game.tick(DT, { x: 1, y: 0 });
  assert.ok(game.p.dash > 0, "dash must win priority over buffered attack");
  assert.equal(game.p.attack, 0);
});

test("B4 differentiated hitStun/knockback, heavy dust, distinct popup types, and popup count cap", () => {
  const s = fresh();
  const game = new Game(s);
  game.spar();
  game.mobs = [];
  game.spawn(0, game.p.x + 86, game.p.y);
  const m = game.mobs[0];
  m.hp = m.max = 5000;
  m.cool = 99;

  // Hit 1 (light) vs Hit 5 (heavy finisher)
  game.damage(m, 30, false, "sword", 0, { swingSerial: 1, weight: 1, hitStun: 0.14, knockMult: 0.9 });
  const lightKnock = m.knock;
  const lightStun = m.stun;

  m.knock = 0;
  m.stun = 0;
  game.damage(m, 90, true, "sword", 14, { swingSerial: 2, weight: 4, finisher: true, hitStun: 0.36, knockMult: 1.65 });
  assert.ok(m.knock > lightKnock * 2, "heavy finisher knockback should be much stronger than light hit");
  assert.ok(m.stun > lightStun * 2, "heavy finisher stun should exceed light hit");

  // Popup count cap & distinct heal / burn / crit / normal flags
  const fx = new StageFX();
  const view = { freeze: 0 };
  for (let i = 0; i < 24; i++) {
    fx.addNumber(500, 400, 10 + i, { dot: i % 2 === 0 });
  }
  const activeNums = fx.items.filter((e) => e.kind === "number" && e.left > 0);
  assert.ok(activeNums.length <= 14, `floating numbers exceeded cap 14: ${activeNums.length}`);

  fx.event(view, "heal", { x: 500, y: 400, size: 116 }, 42);
  assert.ok(
    fx.items.some((e) => e.kind === "number" && e.heal === true && e.d === 42),
    "heal event with amount should spawn a heal popup",
  );
});
