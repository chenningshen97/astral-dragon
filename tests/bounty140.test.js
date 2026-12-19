import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import {
  fresh,
  objectives,
  tales,
  postGameSide,
  needsMigration,
  parseSave,
} from "../js/story.js";
import {
  BOUNTY_DEFS,
  BOUNTY_REFRESH_PLAYTIME_SEC,
  canRefreshBounties,
} from "../js/bounty.js";

test("D1: Post-game shows Free Exploration, prioritizes unfinished side quests, and opens Bounty Board", () => {
  assert.equal(objectives[11], "自由探索");
  const s = fresh();
  s.stage = 10;
  const g0 = new Game(s);
  assert.equal(g0.acceptBounty("elite").ok, false);

  // Complete main story -> stage 11 in Bellvale Town (zone 0)
  s.stage = 11;
  s.zone = 0;
  const g = new Game(s);
  assert.ok(g.objects.some((o) => o.id === "board"), "Bounty Board should appear in zone 0 at stage 11");

  // Unfinished side quest (tide) takes priority over dragon
  assert.equal(postGameSide(s), "tide");
  assert.equal(g.goal()?.id, "bay", "goal in zone 0 should route toward unfinished tide side quest, not dragon");

  // Complete both side quests -> goal points to Bounty Board in town (never forces dragon)
  s.side.tide.step = tales.tide.steps.length;
  s.side.vigil.step = tales.vigil.steps.length;
  assert.equal(postGameSide(s), null);
  assert.equal(g.goal()?.id, "board");
});

test("D2: All 6 bounty types track real objectives, support cancel/retry, and grant one-time rewards", () => {
  assert.equal(BOUNTY_DEFS.length, 6);
  const s = fresh();
  s.stage = 11;
  s.zone = 0;
  const g = new Game(s);

  // Free accept & cancel
  assert.equal(g.acceptBounty("elite").ok, true);
  assert.equal(g.cancelBounty(), true);
  assert.equal(s.bounties.active, null);

  // 1. Elite Hunt (3 kills of types 4/5/6)
  assert.equal(g.acceptBounty("elite").ok, true);
  g.change(1);
  const ore0 = s.ore,
    coins0 = s.coins,
    bond0 = s.bonds[s.pet],
    bag0 = s.gear.bag.length;
  for (const t of [4, 5, 6]) {
    const m = g.spawn(t, g.p.x + 60, g.p.y);
    g.damage(m, m.max + 50, true, "nova");
  }
  assert.equal(s.bounties.active.status, "done");
  const c1 = g.claimBounty("elite");
  assert.ok(c1);
  assert.ok(s.ore >= ore0 + 4);
  assert.ok(s.coins >= coins0 + 120);
  assert.equal(s.bonds[s.pet], Math.min(10, bond0 + 1));
  assert.ok(s.gear.bag.length > bag0);
  // One-time claim: cannot claim again or re-accept in same epoch
  assert.equal(g.claimBounty("elite"), null);
  assert.equal(g.acceptBounty("elite").ok, false);

  // 2. Zone Exploration (landmark1)
  assert.equal(g.acceptBounty("explore").ok, true);
  const lm = g.objects.find((o) => o.id === "landmark1");
  assert.ok(lm);
  g.p.x = lm.x;
  g.p.y = lm.y;
  g.interact(lm);
  assert.equal(s.bounties.active.status, "done");
  assert.ok(g.claimBounty("explore"));

  // 3. Rare Fish Catch (2 catches with i >= 2)
  assert.equal(g.acceptBounty("fish").ok, true);
  assert.equal(g.onFishCatch({ i: 0 }), false); // common fish does not count
  assert.equal(g.onFishCatch({ i: 2 }), true);
  assert.equal(g.onFishCatch({ i: 4 }), true);
  assert.equal(s.bounties.active.status, "done");
  assert.ok(g.claimBounty("fish"));

  // 4. Lost Item Search (bounty_lost spawns dynamically in zone 1)
  assert.equal(g.acceptBounty("lost").ok, true);
  g.load(1);
  const lostObj = g.objects.find((o) => o.id === "bounty_lost");
  assert.ok(lostObj, "lost item should spawn in zone 1 when lost bounty is active");
  g.p.x = lostObj.x;
  g.p.y = lostObj.y;
  g.interact(lostObj);
  assert.equal(s.bounties.active.status, "done");
  assert.ok(g.claimBounty("lost"));

  // 5. Material Gathering (flowers / ore)
  assert.equal(g.acceptBounty("gather").ok, true);
  g.change(0);
  const flower = g.objects.find((o) => o.id.startsWith("flower"));
  assert.ok(flower);
  g.p.x = flower.x;
  g.p.y = flower.y;
  g.interact(flower);
  // Also gather via garden harvest
  s.garden = Date.now() - 1000;
  const garden = g.objects.find((o) => o.id === "garden");
  g.p.x = garden.x;
  g.p.y = garden.y;
  g.interact(garden);
  assert.equal(s.bounties.active.status, "done");
  assert.ok(g.claimBounty("gather"));

  // 6. Timed Combat Challenge: timeout fails, retry succeeds within time limit
  assert.equal(g.acceptBounty("timed").ok, true);
  for (let i = 0; i < 61 * 10; i++) g.tick(0.1);
  assert.equal(s.bounties.active.status, "failed");
  assert.equal(g.claimBounty("timed"), null);
  // Retry & complete within 60s
  assert.equal(g.acceptBounty("timed").ok, true);
  assert.equal(s.bounties.active.status, "active");
  g.change(1);
  for (let i = 0; i < 4; i++) {
    const m = g.spawn(0, g.p.x + 50, g.p.y);
    g.damage(m, m.max + 20, true, "nova");
  }
  assert.equal(s.bounties.active.status, "done");
  assert.ok(g.claimBounty("timed"));
  assert.equal(s.bounties.completedCount, 6);
});

test("D3: System clock tampering cannot reset or double-claim rewards; legacy saves migrate cleanly", () => {
  const s = fresh();
  s.stage = 11;
  const g = new Game(s);
  assert.equal(g.acceptBounty("explore").ok, true);
  s.bounties.active.progress = 1;
  s.bounties.active.status = "done";
  assert.ok(g.claimBounty("explore"));

  // Tamper Date.now() +10 years forward -> still cannot re-accept or refresh without playtime
  const realNow = Date.now;
  try {
    Date.now = () => realNow() + 10 * 365 * 86400 * 1000;
    assert.equal(g.acceptBounty("explore").ok, false);
    assert.equal(canRefreshBounties(s).ok, false);
    assert.equal(g.refreshBounties(), false);
  } finally {
    Date.now = realNow;
  }

  // Legitimate in-game playtime (>= BOUNTY_REFRESH_PLAYTIME_SEC) unlocks next epoch
  s.clock += BOUNTY_REFRESH_PLAYTIME_SEC + 1;
  assert.equal(canRefreshBounties(s).ok, true);
  assert.equal(g.refreshBounties(), true);
  assert.equal(s.bounties.epoch, 2);

  // Legacy save without `bounties` field auto-migrates cleanly
  const legacy = fresh();
  delete legacy.bounties;
  legacy.stage = 11;
  legacy.ore = 42;
  const raw = JSON.stringify(legacy);
  assert.equal(needsMigration(raw), true);
  const migrated = parseSave(raw);
  assert.equal(migrated.ore, 42);
  assert.equal(migrated.bounties.epoch, 1);
  assert.equal(migrated.bounties.active, null);
  assert.deepEqual(migrated.bounties.claimed, {});
});
