import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";

function step(game, sec, input = {}) {
  const dt = 1 / 60;
  const n = Math.ceil(sec / dt);
  for (let i = 0; i < n; i++) game.tick(dt, input);
}

test("C1: Moonshadow Wolf flanks, performs charged pounce, and suffers whiff stun", () => {
  const s = fresh();
  s.zone = 2;
  const game = new Game(s);
  game.mobs = [];
  const wolf = game.spawn(4, game.p.x + 170, game.p.y);
  wolf.cool = 1.0;

  // Mid-range lateral flanking movement
  const startY = wolf.y;
  step(game, 0.35);
  assert.ok(
    Math.abs(wolf.y - startY) > 12,
    `expected wolf to flank laterally, deltaY=${Math.abs(wolf.y - startY)}`,
  );

  // Trigger charged pounce and dodge sideways so wolf whiffs
  wolf.cool = 0;
  step(game, 0.05);
  assert.equal(wolf.mode, "pounce");
  assert.ok(wolf.wind > 0);

  // Move player out of the pounce lane before wolf launches
  game.p.y += 140;
  step(game, 1.05);
  assert.ok(
    wolf.whiffStun > 0 && wolf.stun > 0,
    "expected whiffed pounce to leave wolf in punish stun",
  );
});

test("C2: Crystal Guard blocks front, takes back weakness bonus, and breaks on heavy/parry", () => {
  const s = fresh();
  s.zone = 2;
  const events = [];
  const game = new Game(s, (t, ...a) => events.push([t, a[0]]));
  game.mobs = [];
  const guard = game.spawn(5, game.p.x + 100, game.p.y);
  guard.hp = guard.max = 500;
  // Guard faces left toward player (-1, 0)
  guard.guardDir = { x: -1, y: 0 };

  // Frontal light attack -> blocked (25% dmg)
  const hp0 = guard.hp;
  game.damage(guard, 40, false, "sword");
  const frontDmg = hp0 - guard.hp;
  assert.equal(frontDmg, 10, `expected frontal block 25% (10), got ${frontDmg}`);
  assert.ok(events.some(([t, k]) => t === "fx" && k === "block"));

  // Move behind guard -> back weakness (1.55x dmg)
  game.p.x = guard.x + 90;
  const hp1 = guard.hp;
  game.damage(guard, 40, false, "sword");
  const backDmg = hp1 - guard.hp;
  assert.equal(backDmg, 62, `expected back weakness 1.55x (62), got ${backDmg}`);

  // Move back to front and hit with heavy/parry -> shield break & vulnerability
  game.p.x = guard.x - 90;
  game.damage(guard, 40, true, "parry");
  assert.equal(guard.shieldUp, false);
  assert.ok(guard.guardBroken > 0);
  assert.ok(guard.stun > 0);
  assert.ok(events.some(([t, k]) => t === "fx" && k === "shieldBreak"));

  // Vulnerable damage while shield is broken (1.45x)
  const hp2 = guard.hp;
  game.damage(guard, 40, false, "sword");
  assert.equal(hp2 - guard.hp, 58);

  // Shield recovers after guardBroken expires
  step(game, 2.8);
  assert.equal(guard.shieldUp, true);
});

test("C3: Eclipse Mage retreats, fires homing bolts & blast sigils, and is interruptible", () => {
  const s = fresh();
  s.zone = 2;
  const events = [];
  const game = new Game(s, (t, ...a) => events.push([t, a[0]]));
  game.mobs = [];
  const mage = game.spawn(6, game.p.x + 100, game.p.y);
  mage.hp = mage.max = 300;
  mage.cool = 2.0;

  // Close range triggers short retreat away from player
  const x0 = mage.x;
  step(game, 0.25);
  assert.ok(mage.x > x0 + 30, "expected mage to retreat away when player is close");

  // Trigger bolt cast -> homing shots
  mage.x = game.p.x + 240;
  mage.cool = 0;
  mage.cycle = 0;
  step(game, 0.85);
  assert.ok(
    game.shots.some((b) => b.kind === "homing"),
    "expected eclipse mage to launch homing star bolts",
  );

  // Trigger sigil cast -> delayed blast hazard
  mage.cool = 0;
  mage.cycle = 1;
  step(game, 0.9);
  assert.ok(
    game.hazards.some((h) => h.kind === "sigil"),
    "expected eclipse mage to create delayed blast sigil",
  );

  // Interruptible channel: hitting mage while winding up cancels windup & stuns
  mage.cool = 0;
  step(game, 0.1);
  assert.ok(mage.wind > 0);
  game.damage(mage, 20, false, "sword");
  assert.equal(mage.wind, 0);
  assert.ok(mage.stun >= 0.7);
  assert.ok(events.some(([t, k]) => t === "fx" && k === "interrupt"));
});

test("C4: Boss 3-phase evolution (cores, meteors, dark night breath safe zone, finisher)", () => {
  const s = fresh();
  s.stage = 8;
  s.zone = 2;
  const events = [];
  const game = new Game(s, (t, ...a) => events.push([t, a[0]]));
  const boss = game.mobs.find((m) => m.type === 3);
  assert.ok(boss, "story Boss should spawn in zone 2 at stage 8");
  assert.equal(boss.phase, 1);

  // Phase 1 cycles claw -> rush -> tail
  const seenP1 = new Set();
  for (let i = 0; i < 3; i++) {
    boss.cool = 0;
    boss.wind = 0;
    boss.rush = 0;
    boss.stun = 0;
    game.enemy(boss, 1 / 60);
    seenP1.add(boss.mode);
  }
  assert.deepEqual([...seenP1].sort(), ["claw", "rush", "tail"]);

  // Drop HP below 70% -> Phase 2 triggers once, summons 3 Star Cores with damage reduction shield
  boss.wind = 0;
  boss.rush = 0;
  boss.hp = Math.round(boss.max * 0.72);
  game.damage(boss, Math.round(boss.max * 0.06), false, "sword");
  assert.equal(boss.phase, 2);
  assert.equal(boss.phase2Done, true);
  assert.equal(boss.coreShield, true);
  const cores = game.mobs.filter((m) => m.type === 7 && m.hp > 0);
  assert.equal(cores.length, 3, "expected 3 Star Cores in Phase 2");

  // Wait for brief phaseInv (0.65s) to expire — never permanently invulnerable
  step(game, 0.75);
  assert.equal(boss.phaseInv, 0);

  // Core shield reduces damage to 45%
  const shieldedHp = boss.hp;
  game.damage(boss, 100, false, "sword");
  assert.equal(shieldedHp - boss.hp, 45);

  // Destroy all 3 Star Cores -> Boss shield breaks & stunned
  for (const c of cores) game.damage(c, c.max + 10, true, "sword");
  assert.equal(boss.coreShield, false);
  assert.ok(boss.stun >= 2.0, "destroying all 3 cores should stun Boss");
  assert.ok(events.some(([t, k]) => t === "fx" && k === "coreBreak"));

  // Phase 2 meteors spawn with dodgeable spacing
  boss.stun = 0;
  boss.wind = 0;
  boss.rush = 0;
  boss.meteorCool = 0;
  game.enemy(boss, 1 / 60);
  assert.ok(
    game.hazards.some((h) => h.kind === "meteor"),
    "expected Phase 2 meteors",
  );

  // Drop HP below 35% -> Phase 3 Dark Night + bossPhase3 event
  boss.hp = Math.round(boss.max * 0.36);
  game.damage(boss, Math.round(boss.max * 0.05), false, "sword");
  assert.equal(boss.phase, 3);
  assert.equal(boss.phase3Done, true);
  assert.equal(game.darkNight, true);
  assert.ok(events.some(([t, k]) => t === "fx" && k === "bossPhase3"));

  // Phase 3 breath attack creates Safe Zone; standing inside grants punish window
  step(game, 0.75);
  boss.cool = 0;
  boss.cycle = 0;
  game.enemy(boss, 1 / 60);
  assert.equal(boss.mode, "breath");
  assert.ok(boss.safeZone && boss.safeZone.r >= 80);

  const playerHpBefore = s.hp;
  game.p.x = boss.safeZone.x;
  game.p.y = boss.safeZone.y;
  step(game, 1.55);
  assert.equal(s.hp, playerHpBefore, "player inside Safe Zone takes no breath damage");
  assert.ok(boss.breathPunish > 0 && boss.stun > 0, "evading breath opens punish window");

  // Low HP (<=16%) triggers finisherReady prompt
  boss.stun = 0;
  boss.hp = Math.round(boss.max * 0.17);
  game.damage(boss, Math.round(boss.max * 0.05), false, "sword");
  assert.equal(boss.finisherReady, true);
  assert.ok(events.some(([t, k]) => t === "fx" && k === "finisherReady"));

  // Defeating story Boss clears darkNight and unlocks stage 9 & dual endings
  game.damage(boss, boss.hp + 50, true, "nova");
  assert.equal(game.darkNight, false);
  assert.equal(s.stage, 9);
  game.wish(1);
  assert.equal(s.stage, 10);
  assert.equal(s.ending, 1);
});

test("C5: High-damage phase skip transitions directly to Phase 3 once without permanent invuln", () => {
  const s = fresh();
  s.stage = 8;
  s.zone = 2;
  const game = new Game(s);
  const boss = game.mobs.find((m) => m.type === 3);
  assert.equal(boss.phase, 1);

  // Massive single blow drops Boss from 100% directly to 25%
  game.damage(boss, Math.round(boss.max * 0.75), true, "nova");
  assert.equal(boss.phase, 3);
  assert.equal(boss.phase2Done, true);
  assert.equal(boss.phase3Done, true);
  assert.equal(game.mobs.filter((m) => m.type === 7 && m.hp > 0).length, 0);

  // Brief transition invulnerability clears reliably
  step(game, 0.75);
  assert.equal(boss.phaseInv, 0);
  const hpBefore = boss.hp;
  game.damage(boss, 50, false, "sword");
  assert.ok(boss.hp < hpBefore, "Boss must remain damageable after phase skip");
});
