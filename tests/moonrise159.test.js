import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { FIXED_DT } from "../js/perf.js";
import { BOSS_IMPACT, BOSS_EXECUTE } from "../js/impact.js";
import { sampleBossBones } from "../js/actors.js";
import { cutInPhase, drawCutIn } from "../js/moonrise.js";
import { Showcase, LENGTH, STRIKE, reelAge, reelLift } from "../js/showcase.js";
import { Streamer } from "../js/silk.js";
import { sampleLumiFrame, usesWingRig } from "../js/rig.js";
import { readyCanvasAssetEntries } from "../js/assets150.js";

test("1.5.9 • boss cut-in observes one real execution and ends before the hit", () => {
  const events = [];
  const g = new Game(fresh(), (type, key) => {
    if (type === "fx") events.push(key);
  });
  g.spar();
  g.mobs.length = 0;
  const m = g.spawn(3, g.p.x + 82, g.p.y);
  m.max = m.hp = 60000;
  m.speed = 0;
  m.cool = 999;
  m.poise = 1;
  g.damage(m, 5, false, "sword");
  g.command("execute");
  let last = -1,
    count = 0;
  const joystick = { x: 0, y: 0, attack: false };
  for (let i = 0; i < 120; i++) {
    g.tick(FIXED_DT, joystick);
    const phase = cutInPhase(g.p);
    if (phase < 0) continue;
    assert.ok(phase > last && phase < 1);
    assert.ok(g.p.followAge < BOSS_IMPACT - 0.07);
    assert.equal(events.includes("diveImpact"), false);
    count++;
    last = phase;
  }
  assert.ok(count > 30);
  assert.equal(events.filter((e) => e === "diveImpact").length, 1);
  assert.equal(cutInPhase(g.p), -1);
});
test("1.5.9 • no portrait for normal hits, air chains, low FX or interrupted attacks", () => {
  const p = {
    follow: "execute",
    bossDive: true,
    attack: 0.54,
    followAge: 0.28,
  };
  assert.ok(cutInPhase(p) > 0);
  for (const overrides of [
    { follow: "air" },
    { bossDive: false },
    { attack: 0 },
    { followAge: 0.43 },
    { followAge: 0.5 },
  ]) {
    assert.equal(cutInPhase({ ...p, ...overrides }), -1);
  }
  assert.equal(cutInPhase(p, true), -1);
  assert.equal(cutInPhase(p, false, true), -1);
  assert.equal(cutInPhase(p, false, false, true), -1);
  assert.doesNotThrow(() => drawCutIn(null, null, 320, 568, 0.5, 1));
});
test("1.5.9 • one pair of wings for all cels, empty hands on braking, turning and yawning", () => {
  for (let frame = 0; frame < 16; frame++) {
    assert.equal(usesWingRig("combat", frame), false);
    assert.equal(usesWingRig("follow", frame), false);
    assert.equal(usesWingRig("lumi", frame), frame < 12 || frame === 15);
  }
  for (const face of [-1, 1]) {
    for (const state of ["Turn", "Stop", "Interact"]) {
      const pose = sampleLumiFrame(
        state,
        { face, vx: face * 190, drawn: 0 },
        0.05,
        { gesture: "yawn" },
      );
      assert.equal(pose.sheet, "lumi");
      assert.ok(pose.index < 12);
    }
  }
});
test("1.5.9 • silk trails a turn, reuses buffers and settles across frame rates", () => {
  const sample = (hz) => {
    const s = new Streamer(1),
      p = { vx: 260 },
      sp = { face: 1, lift: 0, motion: -1 };
    const { angle, rate, edges } = s;
    for (let i = 0; i < hz * 2; i++) s.update(p, sp, i / hz, 1 / hz);
    assert.ok(angle.at(-1) < -1);
    p.vx = -260;
    s.update(p, sp, 2, 1 / hz);
    assert.ok(angle.at(-1) < 0);
    for (let i = 1; i < 2 * hz; i++) s.update(p, sp, 2 + i / hz, 1 / hz);
    assert.ok(angle.at(-1) > 1);
    const end = angle.at(-1);
    s.update(p, sp, 5, 0);
    assert.equal(end, angle.at(-1));
    s.reset();
    assert.equal(angle, s.angle);
    assert.equal(edges, s.edges);
    assert.equal(rate, s.rate);
    assert.ok(rate.every((x) => x === 0));
    return end;
  };
  const base = sample(120);
  for (const hz of [30, 60, 90, 144])
    assert.ok(Math.abs(base - sample(hz)) < 0.035);
});
test("1.5.9 • charged, rushing and broken dragon poses are distinct and read-only", () => {
  const mob = Object.freeze({ wind: 0.04, duration: 0.8 });
  const out = {};
  assert.equal(sampleBossBones(out, mob, 1), out);
  const rest = sampleBossBones({}, {}, 1);
  const rush = sampleBossBones({}, { rush: 0.16 }, 1);
  const broken = sampleBossBones({}, { broken: 1 }, 1);
  assert.ok(out.fold < rest.fold && rest.fold < rush.fold);
  assert.ok(out.head > rest.head && broken.head < rest.head);
  assert.ok(out.heat > rest.heat && broken.heat === 0);
  assert.notEqual(rest.tail, sampleBossBones({}, {}, 1.2).tail);
  assert.deepEqual(out, sampleBossBones({}, mob, 1));
});
test("1.5.9 • anchored airborne pose, impact hold and recovery at 30/60/120 Hz", () => {
  for (const hz of [30, 60, 120]) {
    let last = 0;
    for (let i = 0; i < hz * 6; i++) {
      const age = reelAge(i / hz),
        lift = reelLift(age);
      assert.ok(age >= last && age <= BOSS_EXECUTE);
      assert.ok(lift >= 0 && lift <= 109);
      last = age;
    }
    assert.equal(last, BOSS_EXECUTE);
  }
  assert.equal(reelLift(reelAge(2.5)), 109);
  assert.equal(reelAge(STRIKE), BOSS_IMPACT);
  assert.equal(reelAge(STRIKE + 0.14), BOSS_IMPACT);
  assert.equal(reelLift(BOSS_IMPACT), 0);
});

function mockStage(t, reduced = false) {
  const noop = () => {};
  const ctx = new Proxy(
    {
      createRadialGradient: () => assert.fail("frame gradient"),
      createLinearGradient: () => assert.fail("frame gradient"),
    },
    { get: (o, k) => o[k] ?? noop },
  );
  const canvas = { getContext: () => ctx };
  const root = {
    querySelector: (q) => (q === "#moon-reel" ? canvas : { style: {} }),
  };
  const sound = [];
  const old = [];
  for (const [key, val] of Object.entries({
    innerWidth: 390,
    innerHeight: 844,
    devicePixelRatio: 2,
  })) {
    old.push([key, globalThis[key]]);
    globalThis[key] = val;
  }
  t.after(() => {
    for (const [key, val] of old)
      if (val === undefined) delete globalThis[key];
      else globalThis[key] = val;
  });
  const reel = new Showcase(
    root,
    { moonrise: {}, follow: {} },
    1,
    null,
    false,
    reduced,
    (cue) => sound.push(cue),
  );
  return { reel, sound, canvas };
}
test("1.5.9 • pause, rotate, resume and replay never duplicate cues", (t) => {
  const { reel, sound, canvas } = mockStage(t);
  for (let i = 0; i < 133; i++) reel.tick(1 / 60);
  reel.pause();
  const mark = reel.t;
  globalThis.innerWidth = 844;
  globalThis.innerHeight = 390;
  reel.tick(0.05);
  assert.equal(reel.t, mark);
  assert.equal(canvas.width, 1688);
  reel.pause();
  const cues = ["invoke", "ascend", "nova", "loot"];
  for (let i = 0; i < 300; i++) reel.tick(1 / 60);
  assert.equal(reel.t, LENGTH);
  assert.deepEqual(sound, cues);
  reel.replay();
  for (let i = 0; i < 750; i++) reel.tick(FIXED_DT);
  assert.deepEqual(sound, [...cues, ...cues]);
});
test("1.5.9 • reduced motion uses a still with no sound cues or staging", (t) => {
  const { reel, sound } = mockStage(t, true);
  reel.arena = () => assert.fail("arena in still mode");
  for (let i = 0; i < 240; i++) reel.tick(1 / 30);
  assert.deepEqual(sound, []);
  const files = readyCanvasAssetEntries().map((e) => e.file);
  assert.ok(
    files.includes("art/moonrise.webp") && files.includes("art/bg_hero.webp"),
  );
});

test("星穹斩收势留在星台，剑渐隐，重播还原，旧特写只在开场出现", (t) => {
  const { reel } = mockStage(t);
  let portraits = 0;
  reel.c.drawImage = img => { if (img === reel.assets.moonrise) portraits++; };
  function reach(seconds) {
    while (reel.t < seconds - 1e-8) reel.tick(Math.min(1 / 60, seconds - reel.t));
  }
  reach(1.5);
  assert.ok(portraits > 0);
  const initial = portraits;
  reach(STRIKE);
  assert.equal(reel.player.drawn, 1);
  assert.ok(Math.abs(reel.player.airLift) < 1e-8);
  reach(4.75);
  assert.ok(reel.player.drawn > 0 && reel.player.drawn < 1);
  reach(LENGTH);
  assert.equal(reel.player.drawn, 0);
  assert.equal(reel.player.attack, 0);
  assert.equal(portraits, initial);
  reel.replay();
  assert.equal(reel.player.drawn, 1);
  reach(0.2);
  assert.ok(portraits > initial);
});
