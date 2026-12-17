import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh, stats, improve, parseSave, key } from "../js/story.js";
import { walk, route, places, spawns, dist } from "../js/world.js";
function build(data = {}) {
  const s = Object.assign(fresh(), data);
  let after = null;
  const g = new Game(s, (ev, ...args) => {
    if (ev === "talk") after = args[1];
  });
  const wait = (steps, input = {}) => {
    for (let i = 0; i < steps; i++) g.tick(1 / 60, input);
  };
  function go(o = g.goal()) {
    assert.ok(o, "expected goal for " + s.stage);
    g.go(o);
    for (let i = 0; i < 500 && g.path.length; i++) g.tick(1 / 60);
    assert.equal(g.path.length, 0, "reached " + o.id);
    if (after) {
      const fn = after;
      after = null;
      fn();
    }
  }
  return { s, g, wait, go };
}
test("all areas and all pickups are walkable, paths connect to spawn", () => {
  for (const [zone, p] of spawns.entries()) {
    assert.ok(walk(zone, p.x, p.y));
    for (const o of places({ ...fresh(), zone })) {
      assert.ok(walk(zone, o.x, o.y), o.id);
      assert.equal(dist(route(zone, p, o).at(-1), o), 0, o.id);
    }
  }
});
test("new profile, garden, inventory and lock rules", () => {
  const { s, g, go } = build();
  g.change(2);
  assert.equal(s.zone, 0);
  go(g.objects.find((o) => o.id === "garden"));
  assert.ok(s.garden > Date.now());
  s.garden = Date.now() - 1;
  go(g.objects.find((o) => o.id === "garden"));
  assert.equal(s.flowers, 5);
  assert.ok(improve(s, "brew"));
  assert.equal(s.potions, 4);
  go();
  assert.equal(s.stage, 2);
  g.use("brew");
  assert.equal(s.flowers, 3);
});
test("complete both endings, combat and new trial", () => {
  for (const choice of [0, 1]) {
    const { s, g, go, wait } = build();
    go();
    assert.equal(s.stage, 1);
    go();
    go();
    assert.equal(s.stage, 2);
    go();
    assert.equal(s.stage, 3);
    go();
    assert.equal(s.stage, 4);
    for (let i = 0; i < 4 && s.stage === 4; i++) {
      go();
      wait(91, { attack: true });
      if (s.hp < 70) g.use("heal");
    }
    assert.equal(s.stage, 5);
    go();
    assert.equal(s.stage, 6);
    g.tune(1);
    assert.equal(g.seq, 0);
    [0, 2, 1, 2].forEach((n) => g.tune(n));
    assert.equal(s.stage, 7);
    assert.ok(g.use("sword"));
    assert.ok(g.use("t0"));
    go();
    assert.equal(s.stage, 8);
    assert.equal(s.zone, 2);
    for (let i = 0; i < 25 && s.stage === 8; i++) {
      go();
      g.command("skill");
      wait(68, { attack: true });
      if (s.hp < 80) g.use("heal");
    }
    assert.ok(!g.ko);
    assert.equal(s.stage, 9);
    go();
    g.wish(choice);
    assert.equal(s.stage, 10);
    go();
    go();
    go();
    assert.equal(s.stage, 11);
    assert.equal(s.ending, choice);
    g.change(2);
    go();
    assert.ok(g.trial);
    assert.equal(g.mobs.length, 1);
    assert.ok(g.mobs[0].max > 1200);
  }
});
test("dodge, counter, death and revival", () => {
  const { s, g, wait } = build({ stage: 8, zone: 2 });
  g.command("dash");
  g.hurt(30);
  assert.ok(g.p.buff > 0);
  assert.equal(s.hp, 120);
  wait(23);
  g.hurt(125);
  assert.ok(g.ko);
  g.revive();
  assert.equal(s.hp, stats(s).max);
  assert.equal(s.zone, 0);
});
test("independent save validation, bad imports rejected", () => {
  const s = fresh();
  s.level = 5;
  s.flowers = 8;
  s.stage = 4;
  s.harvest.flower00 = Date.now() + 45000;
  assert.deepEqual(parseSave(JSON.stringify(s)), s);
  assert.notEqual(key(1), key(2));
  assert.throws(() => parseSave("{}"));
  for (const wrong of [
    { stage: -1 },
    { version: 2 },
    { zone: 6 },
    { level: 0 },
    { pages: null },
    { coins: "500" },
  ])
    assert.throws(() => parseSave(JSON.stringify({ ...s, ...wrong })));
});
import { catchFish, fullNet } from "../js/fishing.js";
test("three piers, five species, meal and both bond thresholds", () => {
  const { s, g } = build({ stage: 3 });
  assert.equal(catchFish(s, 1, 10), null);
  const max = stats(s).max;
  for (const [pier, x] of [
    [0, 36],
    [0, 43],
    [1, 43],
    [2, 42],
    [1, 50],
  ])
    assert.ok(catchFish(s, pier, x));
  assert.equal(fullNet(s), true);
  assert.equal(stats(s).max, max + 30);
  assert.deepEqual(s.fish, [1, 1, 1, 1, 1]);
  assert.deepEqual(
    [1, 2, 3, 4, 5].map(() => g.use("meal")),
    [true, true, 5, true, 10],
  );
  assert.equal(s.meals, 0);
  assert.equal(s.bonds[0], 10);
});
test("fast travel to shore and return to objective, harvest cooldown", () => {
  const { s, g, go } = build();
  g.change(3);
  assert.equal(g.goal().id, "town");
  go();
  assert.equal(s.zone, 0);
  const f = g.objects.find((o) => o.id === "flower00");
  go(f);
  assert.equal(s.flowers, 1);
  g.interact(f);
  assert.equal(s.flowers, 1);
  s.harvest[f.id] = 1;
  g.refresh();
  g.interact(f);
  assert.equal(s.flowers, 2);
});
test("chests cannot be farmed, progress persists across reload", () => {
  const { s, g, go } = build();
  go(g.objects.find((o) => o.id === "chest"));
  const r = new Game(parseSave(JSON.stringify(s)));
  assert.equal(r.s.ore, 3);
  assert.ok(!r.objects.some((o) => o.id === "chest"));
});
