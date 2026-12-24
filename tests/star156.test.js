import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { arts } from "../js/combat.js";
import { walk } from "../js/world.js";
import { sampleSword } from "../js/swordMotion.js";
import {
  actionable,
  executable,
  updateReaction,
  BOSS_IMPACT,
  BOSS_EXECUTE,
} from "../js/impact.js";
import { updateFormation } from "../js/starBlades.js";
import {
  newRating,
  rate,
  ranks,
  tickRating,
  interruptRating,
  rewardStyle,
  tickWeapon,
} from "../js/resonance.js";

const dt = 1 / 120;
function arena(type = 0, distance = 82, style = "night") {
  const events = [],
    hits = [];
  const g = new Game(fresh(), (event, kind, obj) => {
    if (event !== "fx") return;
    events.push(kind);
    if (kind === "hit") hits.push(obj.source);
  });
  g.spar();
  g.arena.preview = { vfxStyle: style, rarity: 5 };
  g.onWeaponChange();
  g.mobs.length = 0;
  const p = g.p,
    m = g.spawn(type, p.x + distance, p.y);
  m.max = m.hp = 60000;
  m.speed = 0;
  m.cool = 999;
  p.inv = 0;
  return {
    p,
    m,
    g,
    hits,
    events,
    step(n = 1, attack = false) {
      for (let j = 0; j < n; j++) g.tick(dt, { x: 0, y: 0, attack });
    },
  };
}
function highGrade(r) {
  for (let i = 0; i < 12; i++) rate(r, i % 2 ? "parry" : "precision", i);
  assert.equal(r.rank, 5);
}
test("1.5.6 • eight persistent star sockets respond to running, flight, guard and dash", () => {
  const { p } = arena();
  const slots = p.blades.slice();
  p.starSwords = 8;
  function advance() {
    for (let j = 0; j < 60; j++) updateFormation(p, dt);
  }
  advance();
  assert.equal(new Set(slots.map((b) => b.x)).size, 8);
  assert.ok(slots[0].y < slots[6].y && slots[0].x < 0 && slots[1].x > 0);
  p.vx = 248;
  advance();
  assert.ok(slots.every((b) => b.x < 0 && b.light > 0.7));
  p.vx = -248;
  advance();
  assert.ok(slots.every((b) => b.x > 0));
  p.dash = 0.14;
  advance();
  assert.ok(slots.every((b) => b.light < 0.2));
  p.dash = 0;
  p.flying = true;
  p.flyHeight = 50;
  p.vx = 0;
  advance();
  assert.ok(slots.every((b) => b.y < -100));
  p.flying = false;
  p.starGuard = 1;
  advance();
  assert.ok(
    slots.some((b) => b.depth > 0.8) && slots.some((b) => b.depth < -0.8),
  );
  slots.forEach((b, i) => {
    assert.equal(p.blades[i], b);
    assert.ok(Number.isFinite(b.angle));
  });
});
test("1.5.6 • fifth-strike volley comes from the visible sockets, retargets and stops on weapon swap", () => {
  const { g, m, p, hits, step } = arena(9, 182);
  p.starSwords = 6;
  step(10);
  const st = { atk: 20, power: 1 };
  m.hp = 0;
  assert.equal(g.launchStarSwords(st), 0);
  assert.equal(p.starSwords, 6);
  m.hp = m.max;
  assert.equal(g.launchStarSwords(st), 6);
  assert.equal(p.starSwords, 0);
  const shots = g.shots.slice();
  assert.equal(shots.length, 6);
  shots.forEach((b, i) => {
    assert.equal(b.x, p.x + p.blades[i].x);
    assert.equal(b.y, p.y + p.blades[i].y + 36);
    if (i) assert.ok(b.delay > shots[i - 1].delay);
  });
  const before = shots.map((b) => b.x);
  const other = g.spawn(9, p.x + 195, p.y);
  m.hp = 0;
  step(9);
  assert.ok(shots.every((b) => b.target === other));
  assert.notEqual(shots[0].x, before[0]);
  assert.equal(shots[5].x, before[5]);
  step(120);
  assert.equal(hits.filter((id) => id === "starsword").length, 6);
  p.starSwords = 3;
  g.launchStarSwords(st);
  assert.ok(g.shots.length > 0);
  g.arena.preview.vfxStyle = "bell";
  g.onWeaponChange();
  assert.ok(!g.shots.some((b) => b.kind === "starsword"));
  assert.ok(p.blades.every((b) => !b.age));
});
test("1.5.6 • a real held five-hit chain discharges once, passive blades never boost rank", () => {
  const { g, p, step, events, hits } = arena(9);
  for (let n = 0; n < 350 && !events.includes("starLaunch"); n++) step(1, true);
  assert.equal(events.filter((e) => e === "starLaunch").length, 1);
  assert.equal(p.starSwords, 0);
  const pts = p.rating.points;
  step(90);
  assert.ok(hits.includes("starsword"));
  assert.equal(p.rating.points, pts);
  assert.ok(!g.shots.some((b) => b.kind === "starsword"));
});
test("1.5.6 • weapon retracts after three safe seconds and a short alert does not strand it halfway", () => {
  const { p, g, m, events } = arena();
  p.drawn = 0;
  tickWeapon(g, dt);
  m.x = p.x + 340;
  for (let i = 0; i < 355; i++) tickWeapon(g, dt);
  assert.equal(p.drawn, 1);
  for (let i = 0; i < 45; i++) tickWeapon(g, dt);
  assert.equal(p.drawn, 0);
  assert.deepEqual(
    events.filter((e) => e === "sheathe" || e === "unsheathe"),
    ["unsheathe", "sheathe"],
  );
  g.command("attack");
  g.tick(dt, { x: 0, y: 0, attack: false });
  assert.ok(p.attack > 0);
  assert.equal(p.drawn, 1);
});
test("1.5.6 • finishing flourish plays after the last enemy and yields to movement and attack", () => {
  const { p, g, m } = arena();
  p.drawn = 1;
  g.damage(m, 999999, true, "sword");
  tickWeapon(g, dt);
  assert.ok(p.salute > 0);
  const sp = {};
  sampleSword(sp, p, "Idle");
  assert.equal(sp.motion, 9);
  p.run = true;
  tickWeapon(g, dt);
  assert.equal(p.salute, 0);
  p.run = false;
  p.finishPose = true;
  tickWeapon(g, dt);
  g.swing();
  assert.equal(p.salute, 0);
  assert.ok(p.attack > 0);
});
test("1.5.6 • light enemies roll on launch and stagger on hard wall collision, bosses stay grounded", () => {
  const { p, g, m, events } = arena();
  g.damage(m, 1, false, "sword", 0, { beat: 0 });
  assert.ok(m.slashKick > 0);
  g.damage(m, 1, false, "sword", 18, { beat: 1 });
  assert.ok(m.rollDuration > 0);
  for (let i = 0; i < 88; i++) updateReaction(g, m, dt);
  assert.equal(m.rollDuration, 0);
  assert.equal(m.lift, 0);
  assert.ok(events.includes("touchdown"));
  while (walk(g.s.zone, m.x + 1, m.y)) m.x++;
  m.stun = 0;
  m.force = { x: 1, y: 0 };
  m.knock = 580;
  m.wind = 1;
  updateReaction(g, m, dt);
  assert.ok(m.stun >= 0.3 && !m.wind);
  const boss = g.spawn(3, p.x + 66, p.y);
  g.damage(boss, 2, false, "sword", 18, { beat: 1 });
  assert.equal(boss.rollDuration, 0);
  assert.equal(boss.liftV, 0);
});
test("1.5.6 • elemental defeat selects the weapon or the actual finishing element", () => {
  for (const style of ["frost", "bell", "flame", "night"]) {
    const { g, m } = arena(0, 82, style);
    g.damage(m, 999999, true, "sword");
    assert.equal(m.deathStyle, style);
  }
  for (const [src, id] of [
    ["starsword", "night"],
    ["shatter", "frost"],
    ["burn", "flame"],
  ]) {
    const { g, m } = arena(0, 82, "bell");
    g.damage(m, 999999, true, src);
    assert.equal(m.deathStyle, id);
  }
});
test("1.5.6 • a lethal nested frost shatter only awards one real-world kill and respawn", () => {
  const payouts = [],
    events = [];
  const g = new Game(fresh(), (event, kind) => {
    if (event === "fx") events.push(kind);
  });
  g.load(1);
  g.mobs.length = 0;
  const m = g.spawn(0, g.p.x + 75, g.p.y);
  m.hp = 5;
  m.frozen = 1;
  const ore = g.s.ore;
  g.reward = (...args) => payouts.push(args);
  g.damage(m, 1, true, "sword");
  assert.equal(m.source, "shatter");
  assert.equal(g.s.kills, 1);
  assert.equal(g.s.ore, ore + 1);
  assert.equal(g.queue.length, 1);
  assert.equal(payouts.length, 1);
  assert.equal(events.filter((k) => k === "pop").length, 1);
});
test("1.5.6 • rating counts one action across a crowd, ignores passives and blocks, and caps auto attacks", () => {
  const r = newRating();
  rate(r, "sword", 1, { blocked: true });
  rate(r, "pet", 2);
  rate(r, "starsword", 3);
  assert.equal(r.rank, -1);
  rate(r, "frost", 1);
  rate(r, "sword", 1);
  const n = r.points;
  rate(r, "sword", 1);
  rate(r, "frost", 1);
  assert.equal(r.points, n);
  for (let i = 2; i < 400; i++) rate(r, "sword", i);
  assert.equal(ranks[r.rank][0], "A");
  highGrade(r);
  interruptRating(r);
  assert.ok(r.rank < 5 && !r.clean);
  tickRating(r, 1.61);
  assert.equal(r.rank, -1);
  assert.equal(r.best, 5);
});
test("1.5.6 • real parry, precise strike and perfect dodge score once each and arena resets the record", () => {
  const { p, g, m, step } = arena();
  p.shield = arts.guard.duration;
  g.hurt(10, m);
  assert.equal(p.rating.points, 16);
  assert.equal(p.starSwords, 2);
  step();
  assert.ok(p.starGuard > 0 && p.starSwords === 3);
  p.dash = 0.1;
  p.inv = 0.2;
  g.hurt(10, m);
  assert.equal(p.rating.last, "perfect");
  g.damage(m, 5, false, "sword", 0, { precise: true, swingSerial: 35 });
  assert.equal(p.rating.last, "precision");
  assert.ok(p.rating.rank >= 2);
  g.resetArenaStats();
  assert.equal(p.rating.best, -1);
  assert.equal(g.s.rating, undefined);
});
test("1.5.6 • ranked XP and ore go only to eligible world kills", () => {
  const g = new Game(fresh());
  g.load(1);
  const m = g.mobs[0],
    ore = g.s.ore;
  for (const [index, bonus] of [
    [3, 5],
    [4, 9],
    [5, 12],
  ]) {
    g.p.rating.rank = index;
    g.p.rating.life = 2;
    assert.equal(rewardStyle(g, m, 100), 100 + bonus);
  }
  assert.equal(g.s.ore, ore + 6);
  for (const flag of ["isSplitChild", "isMirrorClone", "isDummy"])
    assert.equal(rewardStyle(g, { [flag]: true }, 100), 100);
  assert.equal(rewardStyle(g, { type: 7 }, 100), 100);
  assert.equal(g.s.ore, ore + 6);
  m.hp = 1;
  m.xpReward = 100;
  let paid;
  g.reward = (n) => {
    paid = n;
  };
  highGrade(g.p.rating);
  g.damage(m, 20, true, "sword");
  assert.equal(paid, 112);
  assert.equal(g.s.ore, ore + 10);
  g.spar();
  highGrade(g.p.rating);
  assert.equal(rewardStyle(g, m, 100), 100);
});
function dive(type = 3) {
  const a = arena(type);
  a.m.poise = 1;
  a.g.damage(a.m, 2, false, "sword");
  a.m.broken = dt;
  assert.equal(executable(a.g), a.m);
  a.g.command("execute");
  return a;
}
test("1.5.6 • both bosses: last-tick input launches, freezes at the apex, lands once, restores poise", () => {
  for (const type of [3, 8]) {
    const { m, p, step, hits, events } = dive(type);
    assert.ok(p.bossDive && m.executionReserved);
    assert.equal(p.total, BOSS_EXECUTE);
    const frames = new Set();
    for (let i = 0; i < Math.floor(BOSS_IMPACT / dt) - 1; i++) {
      step();
      if (i === 37) assert.ok(p.airLift > 105);
      const sp = {};
      sampleSword(sp, p, "Attack1");
      frames.add(sp.frame);
      assert.ok(Number.isFinite(sp.shift));
    }
    assert.ok(frames.size >= 10 && !hits.includes("execute"));
    step(3);
    assert.equal(p.airLift, 0);
    assert.equal(m.broken, 0);
    assert.ok(m.resist > 0);
    step(70);
    assert.ok(!p.bossDive && !p.follow);
    for (const fx of ["ascend", "diveImpact"])
      assert.equal(events.filter((k) => k === fx).length, 1);
    assert.equal(hits.filter((k) => k === "execute").length, 1);
  }
});
test("1.5.6 • dash, target removal and mid-air shields abort the plunge before damage", () => {
  for (const reason of [
    "dash",
    "removed",
    "coreShield",
    "phaseInv",
    "nightSeal",
  ]) {
    const { g, p, m, step, events, hits } = dive();
    step(26);
    if (reason === "dash") g.command("dash");
    else if (reason === "removed") g.mobs.length = 0;
    else m[reason] = 1;
    step(45);
    assert.ok(!p.bossDive && !p.airLift, reason);
    assert.ok(
      !events.includes("diveImpact") && !hits.includes("execute"),
      reason,
    );
  }
});
