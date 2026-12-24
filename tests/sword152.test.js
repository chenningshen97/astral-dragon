import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { LumiRig } from "../js/rig.js";
import { StageFX } from "../js/vfx.js";
import { actionable, executable, updateReaction, EXECUTE_TIME } from "../js/impact.js";
import { sampleSword, frameCounts, SteelTrace } from "../js/swordMotion.js";
import { strikes, computeCounterWarp, computeHitStop } from "../js/combat.js";
import { impactVoice } from "../js/audio.js";
import { sanitizeSettings } from "../js/settings.js";
import { walk } from "../js/world.js";

const dt = 1 / 120;
function setup(type = 0, gap = 82) {
  const hits = [],
    events = [];
  const g = new Game(fresh(), (event, kind, obj, amount) => {
    if (event !== "fx") return;
    events.push(kind);
    if (kind === "hit")
      hits.push({
        src: obj.source,
        amount,
        beat: obj.hitMeta.beat,
        crit: obj.hitMeta.counter,
      });
  });
  g.spar();
  g.mobs.length = 0;
  const m = g.spawn(type, g.p.x + gap, g.p.y);
  m.max = m.hp = 5000;
  m.cool = 999;
  g.p.energy = 0;
  function step(n = 1, attack = false) {
    for (let i = 0; i < n; i++) g.tick(dt, { x: 0, y: 0, attack });
  }
  return { g, p: g.p, m, hits, events, step };
}

test("1.5.2 • sword timeline, sockets and fifth impact stay locked at different attack speeds", () => {
  assert.deepEqual(frameCounts, [8, 10, 10, 14, 18, 16, 10, 12, 14, 10]);
  assert.equal(
    frameCounts.reduce((a, b) => a + b),
    122,
  );
  const rig = new LumiRig();
  rig.hasFollowAtlas = true;
  for (const speed of [0.9, 1, 1.35]) {
    const { g, p, step, hits } = setup();
    p.combo = 3;
    p.chain = 0.5;
    g.swing();
    p.atkSpeed = speed;
    p.total = p.attack = strikes[4].span / speed;
    const before = Math.ceil(0.2 / dt / speed - 1e-8) - 2;
    step(before);
    rig.update(p, dt, 1, true, -1);
    assert.equal(hits.length, 0);
    assert.equal(rig.sprite.motion, 4);
    assert.ok(rig.sprite.lift > 0);
    step();
    rig.update(p, dt, 1, true, -1);
    assert.equal(hits.length, 1);
    assert.equal(hits[0].beat, 4);
    assert.equal(rig.sprite.frame, 8);
    assert.equal(rig.sprite.lift, 0);
  }
});
test("1.5.2 • mirrored sockets stay finite; trails reuse their buffer and reset on turn", () => {
  const sp = {},
    p = {
      attack: 0.12,
      total: 0.23,
      face: 1,
      combo: 0,
      hit: false,
      x: 16,
      y: 42,
    };
  const trace = new SteelTrace(),
    buffer = trace.points;
  for (let i = 0; i < 240; i++) {
    p.combo = i % 5;
    p.attack = 0.22 - (i % 22) * 0.01;
    sampleSword(sp, p, "Attack1");
    for (const k of [
      "hx",
      "hy",
      "tx",
      "ty",
      "shift",
      "tilt",
      "lift",
      "squashY",
    ])
      assert.ok(Number.isFinite(sp[k]));
    trace.record(sp, p, dt);
  }
  const x = sp.tx;
  p.face = -1;
  sampleSword(sp, p, "Attack5");
  trace.record(sp, p, dt);
  assert.equal(sp.tx, -x);
  assert.equal(trace.count, 1);
  assert.equal(trace.points, buffer);
  sampleSword(sp, p, "Idle");
  trace.record(sp, p, dt);
  assert.equal(trace.count, 0);
});
test("1.5.2 • holding attack retains all five beats with a second pass on the spin", () => {
  const { step, hits, p } = setup();
  step(168, true);
  assert.deepEqual(
    hits.map((h) => h.src),
    ["sword", "sword", "sword", "sword", "return", "sword"],
  );
  assert.deepEqual(
    hits.map((h) => h.beat),
    [0, 1, 2, 3, 3, 4],
  );
  assert.equal(p.comboHits, 5);
  assert.equal(p.energy, 66);
  assert.equal(p.follow, null);
});
test("1.5.2 • a new press after the launcher pursues with three cuts and one grounding slam", () => {
  const { step, hits, g, m, p } = setup();
  step(40, true);
  assert.equal(actionable(g), m);
  assert.equal(g.command("attack"), true);
  step(24);
  assert.ok(p.airLift > 50 && m.lift > 30);
  step(76);
  assert.deepEqual(
    hits.slice(2).map((h) => h.src),
    ["aircut", "aircut", "aircut", "plunge"],
  );
  assert.equal(m.lift, 0);
  assert.equal(p.airLift, 0);
  assert.equal(p.follow, null);
  assert.equal(actionable(g), null);
});
test("1.5.2 • cancelling pursuit or spin with dash discards delayed hits", () => {
  for (const spin of [true, false]) {
    const { step, hits, g, p } = setup();
    if (spin) {
      p.combo = 2;
      p.chain = 0.45;
      g.swing();
      step(14);
      assert.ok(p.returnPending);
    } else {
      step(40, true);
      g.command("attack");
      step(15);
      assert.ok(p.airLift > 0);
    }
    const n = hits.length;
    g.command("dash", { x: -1, y: 0 });
    step(90);
    assert.equal(hits.length, n);
    assert.equal(p.follow, null);
    assert.equal(p.airLift, 0);
    assert.equal(p.returnPending, false);
  }
});
test("1.5.2 • breaking an elite allows one execution on the last tick, with recovery immunity", () => {
  const { step, hits, g, m, p, events } = setup(2);
  g.damage(m, 2, true, "parry");
  assert.ok(m.poise > 0);
  g.damage(m, 2, true, "parry");
  assert.ok(m.broken > 0);
  assert.ok(events.includes("rupture"));
  m.knock = 0;
  m.broken = dt;
  assert.equal(actionable(g), null);
  assert.equal(executable(g), m);
  g.command("execute");
  assert.equal(p.follow, "execute");
  step(Math.floor(EXECUTE_TIME / dt) - 1);
  assert.equal(m.broken > 0, true);
  step(6);
  assert.equal(m.broken, 0);
  assert.ok(m.resist > 0);
  assert.equal(m.poise, m.poiseMax);
  g.damage(m, 2, true, "parry");
  assert.equal(m.poise, m.poiseMax);
  assert.equal(hits.filter((h) => h.src === "execute").length, 1);
  assert.equal(executable(g), null);
  step(300);
  assert.equal(m.resist, 0);
});
test("1.5.2 • an execution cannot pierce a new boss phase, shield or breath seal", () => {
  for (const key of ["phaseInv", "coreShield", "nightSeal"]) {
    const { g, hits, m, step } = setup(3);
    m.poise = 1;
    g.damage(m, 2, false, "sword", 18);
    assert.equal(m.liftV, 0);
    assert.equal(executable(g), m);
    g.command("execute");
    m[key] = 1;
    assert.equal(executable(g), null);
    step(21);
    assert.equal(m.broken, 0);
    assert.equal(hits.filter((h) => h.src === "execute").length, 0);
  }
});
test("1.5.2 • counter crosses to the rear only across a clear path, and only hits once", () => {
  const { g, p, m, step, hits } = setup(2, 60);
  const base = p.x;
  const dest = computeCounterWarp(p, m, 2, walk);
  assert.ok(dest.x > m.x);
  const safe = computeCounterWarp(
    p,
    m,
    2,
    (_, x) => x < base + 32 || x > base + 52,
  );
  assert.ok(!safe || safe.x < base + 32);
  p.buff = 2;
  g.command("attack");
  step(15);
  assert.ok(p.x > m.x && p.face === -1);
  assert.equal(p.buff, 0);
  assert.equal(hits.filter((h) => h.crit).length, 1);
});
test("1.5.2 • a hard wall impact cannot recursively deal damage or award a combo", () => {
  const { g, p, m, hits } = setup();
  while (walk(g.s.zone, m.x + 1, m.y)) m.x++;
  m.force = { x: 1, y: 0 };
  m.knock = 560;
  m.lastImpact = 100;
  updateReaction(g, m, dt);
  updateReaction(g, m, dt);
  assert.equal(m.knock, 0);
  assert.equal(hits[0].amount, 18);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].src, "wall");
  assert.ok(!p.comboHits);
});
test("1.5.2 • whiffs and charge releases have no contact freeze, impact, shake or dimming", () => {
  const fx = new StageFX(),
    view = { freeze: 0 };
  const { p, g } = setup();
  p.combo = 3;
  p.chain = 0.5;
  g.swing();
  for (const cue of ["windup", "cut", "chargeRelease", "airRaid"])
    fx.event(view, cue, p, 3);
  assert.equal(view.freeze + fx.zoom + fx.kick + fx.dark, 0);
  assert.ok(
    !fx.items.some((e) =>
      ["impact", "crack", "sigil", "ring"].includes(e.kind),
    ),
  );
  assert.equal(computeHitStop({ beat: 3 }), 0.01);
  assert.equal(computeHitStop({ source: "parry" }), 0.076);
  fx.event(view, "pop", { type: 8, x: 0, y: 0, size: 190, face: 1 });
  assert.equal(view.freeze, 0.12);
  assert.equal(fx.timeScale, 0.25);
});
test("1.5.2 • rolling impact budget recovers even during continuous hits", () => {
  const fx = new StageFX(),
    v = { freeze: 0 };
  fx.applyHitStop(v, 0.055, 1);
  fx.update(0.2);
  fx.applyHitStop(v, 0.06, 2);
  assert.equal(fx.applyHitStop(v, 0.02, 1), 0);
  fx.update(0.17);
  assert.ok(fx.applyHitStop(v, 0.06, 3) > 0.05);
  assert.equal(fx.applyHitStop(v, 0.01, 2), 0);
  fx.update(0.4);
  assert.ok(Math.abs(fx.hitStopAccum) < 1e-6);
});
test("1.5.2 • eight PCM slots, material mapping and independent haptic preferences", () => {
  const buf = readFileSync(new URL("../art/impacts.wav", import.meta.url));
  assert.equal(buf.toString("ascii", 0, 4), "RIFF");
  assert.equal(buf.readUInt32LE(24), 24000);
  assert.equal(buf.readUInt32LE(40), 24000 * 8);
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => impactVoice(i, false)),
    [0, 1, 2, 3, 1, 2, 1, 4, 3],
  );
  assert.equal(impactVoice(3, true), 2);
  assert.equal(sanitizeSettings({}).haptics, true);
  assert.equal(sanitizeSettings({ haptics: false }).haptics, false);
});
