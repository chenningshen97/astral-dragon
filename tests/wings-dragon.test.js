import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh, stats } from "../js/story.js";
import { LumiRig } from "../js/rig.js";
import { breathShelter, dragonEncounter, echoRing } from "../js/starDragon.js";
import { dist, walk } from "../js/world.js";
import { selectTarget } from "../js/combat.js";

function pose(vx, vy, flying = false, stage = 5, hz = 120) {
  const rig = new LumiRig();
  const player = {
    vx,
    vy,
    face: vx < 0 ? -1 : 1,
    dir: { x: vx, y: vy },
    flying,
    gait: { speed: vx || vy ? 1 : 0, phase: 0, amplitude: 0.8 },
  };
  for (let i = 0; i < hz; i++) rig.update(player, 1 / hz, stage);
  return rig;
}

test("Wing rig projects left, right, front and back during both flight and running", () => {
  for (const flying of [false, true])
    for (let stage = 1; stage <= 5; stage++) {
      const r = pose(250, 0, flying, stage),
        l = pose(-250, 0, flying, stage);
      assert.equal(r.sprite.face, 1);
      assert.equal(l.sprite.face, -1);
      for (const side of ["left", "right"]) {
        assert.ok(r.wings[side].joints[2] < -25);
        assert.ok(l.wings[side].joints[2] > 25);
      }
      assert.ok(r.wings.left.front && !r.wings.right.front);
      assert.ok(!l.wings.left.front && l.wings.right.front);
      const up = pose(0, -250, flying, stage),
        down = pose(0, 250, flying, stage);
      assert.equal(up.sprite.row, "back");
      assert.equal(down.sprite.row, "front");
      assert.ok(up.wings.left.front && up.wings.right.front);
      assert.ok(!down.wings.left.front && !down.wings.right.front);
      assert.ok(up.wings.right.joints[3] > down.wings.right.joints[3] + 6);
    }
});

test("Wing tips trail the wrist, retain joint buffers and settle across rendering rates", () => {
  const rig = pose(0, 250, true),
    w = rig.wings,
    q = w.left.joints;
  const p = {
    flying: true,
    vx: 0,
    vy: 240,
    gait: { speed: 1, phase: 0, amplitude: 0.8 },
  };
  let min = 0,
    max = -200,
    lag = 0;
  for (let i = 0; i < 120; i++) {
    rig.update(p, 1 / 120, 5);
    assert.equal(w.left.joints, q);
    assert.ok(q.every(Number.isFinite));
    min = Math.min(min, q[3]);
    max = Math.max(max, q[3]);
    lag = Math.max(lag, Math.abs(w.shoulder - w.tip));
  }
  assert.ok(max - min > 25 && lag > 0.08);
  const a = pose(250, 0, false, 4, 60).wings,
    b = pose(250, 0, false, 4, 120).wings;
  assert.ok(Math.abs(a.left.joints[3] - b.left.joints[3]) < 4);
  rig.reset();
  assert.equal(w.air, 0);
  assert.equal(w.tip, 0);
});

function trial(tier = 1) {
  const s = Object.assign(fresh(), {
    zone: 2,
    stage: 11,
    trial: tier - 1,
    level: 12,
  });
  s.hp = stats(s).max;
  const g = new Game(s);
  g.trial = true;
  const boss = g.spawn(3, 751, 455);
  return { g, boss, s };
}

test("Trial locks burst at the three cores, then opens a real first breath and ends once", () => {
  const { g, boss, s } = trial();
  g.damage(boss, 1e8, true, "nova");
  assert.equal(boss.phase, 2);
  assert.equal(boss.coresLeft, 3);
  assert.equal(g.goal().type, 7);
  boss.phaseInv = 0;
  g.damage(boss, 1e8, true, "nova");
  assert.equal(boss.phase, 2);
  assert.ok(boss.hp > boss.max * 0.35);
  const core = g.goal();
  assert.equal(selectTarget(core, g.mobs, null), core);
  for (const m of g.mobs.filter((m) => m.type === 7)) {
    g.damage(m, m.max);
    g.damage(m, 1);
  }
  assert.equal(boss.coresLeft, 0);
  assert.ok(boss.stun && !boss.coreShield);
  g.damage(boss, 1e8);
  assert.ok(boss.phase === 3 && boss.nightSeal);
  for (let i = 0; i < 85; i++) g.enemy(boss, 1 / 120);
  assert.equal(boss.mode, "breath");
  g.damage(boss, 1e8);
  assert.ok(boss.hp > 0);
  const hp = s.hp;
  Object.assign(g.p, { x: boss.safeZone.x, y: boss.safeZone.y });
  for (let i = 0; i < 160; i++) g.enemy(boss, 1 / 120);
  assert.ok(!boss.nightSeal && boss.breathPunish > 0);
  assert.equal(s.hp, hp);
  g.damage(boss, 1e8);
  g.damage(boss, 1e8);
  assert.equal(s.trial, 1);
  assert.equal(g.darkNight, false);
  assert.equal(g.hazards.length, 0);
});

test("Trial punishes camping and rewards flanking the locked telegraph", () => {
  const { g, boss } = trial();
  boss.cool = 5;
  for (let i = 0; i < 205; i++) g.enemy(boss, 1 / 120);
  const mark = g.hazards.find((h) => h.kind === "brand");
  assert.ok(mark);
  g.p.x += 140;
  assert.notEqual(mark.x, g.p.x);
  boss.aim = { x: 1, y: 0 };
  boss.wind = 0.6;
  const hp = boss.hp;
  g.p.x = boss.x + 75;
  g.damage(boss, 100);
  assert.equal(hp - boss.hp, 56);
  g.p.x = boss.x - 75;
  g.damage(boss, 100);
  assert.equal(hp - boss.hp, 191);
});

test("A charge clears old marks and keeps the inner refuge free of new hazards", () => {
  const { g, boss } = trial();
  g.hazards.push({ kind: "brand" }, { kind: "meteor" });
  boss.anchorTime = 1.64;
  boss.cool = 0;
  g.enemy(boss, 1 / 120);
  assert.equal(boss.mode, "rush");
  assert.equal(g.hazards.length, 0);
  for (let i = 0; i < 150; i++) g.enemy(boss, 1 / 120);
  assert.deepEqual(g.hazards.map(h => h.kind), ["echoRing"]);
});

test("Rush echo has safe inner and outer zones, with damage only on the red band", () => {
  for (const [delta, dmg] of [
    [55, false],
    [145, true],
    [285, false],
  ]) {
    const { g, boss, s } = trial();
    boss.cool = 3;
    boss.rush = 0.001;
    boss.aim = { x: 1, y: 0 };
    g.enemy(boss, 1 / 120);
    assert.deepEqual(g.hazards[0], echoRing(boss));
    g.hazards[0].delay = 0.001;
    g.p.x = boss.x + delta;
    g.p.y = boss.y;
    const hp = s.hp;
    g.tick(1 / 120);
    assert.equal(s.hp < hp, dmg);
  }
});

test("Breath shelter is reachable across the palace, even from its corners", () => {
  const boss = { x: 750, y: 450, challenge: true };
  for (let x = 100; x < 1500; x += 56)
    for (let y = 210; y < 900; y += 63) {
      if (!walk(2, x, y)) continue;
      const p = { x, y },
        pt = breathShelter(2, p, boss);
      assert.ok(dist(p, pt) <= 170 && dist(p, pt) > pt.r);
      for (let i = 1; i <= 14; i++)
        assert.ok(
          walk(2, x + ((pt.x - x) * i) / 14, y + ((pt.y - y) * i) / 14),
        );
    }
});

test("Scaling is bounded, repeat trials and evolution have distinct difficulty from story", () => {
  const hero = stats(fresh());
  const story = dragonEncounter(hero, 0, false);
  const first = dragonEncounter(hero, 1, false);
  const last = dragonEncounter(hero, 12, false);
  assert.ok(
    story.max < first.max && first.max < last.max && first.dmg < last.dmg,
  );
  assert.ok(dragonEncounter(hero, 0, true).challenge);
  assert.deepEqual(dragonEncounter(hero, 9999, false), last);
});

test("Remote claw marks a fixed point so a sidestep avoids the strike", () => {
  for (const dodge of [false, true]) {
    const { g, boss, s } = trial();
    boss.cycle = 0;
    boss.cool = 0;
    g.enemy(boss, 1 / 120);
    assert.ok(boss.remoteClaw);
    const hp = s.hp;
    if (dodge) g.p.x += 130;
    for (let i = 0; i < 102; i++) g.enemy(boss, 1 / 120);
    assert.equal(s.hp === hp, dodge);
  }
});
