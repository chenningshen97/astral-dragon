import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { rollGear, addGearToBag, equipItem, styles } from "../js/gear.js";
import {
  CHARGE_STAGES,
  STAR_SWORD_MAX,
  BELL_DANCE_SEC,
  chargeTierFor,
} from "../js/combat.js";
import { MultiTouchController } from "../js/input.js";

const DT = 1 / 120;

function step(game, sec, input = {}) {
  const n = Math.round(sec / DT);
  for (let i = 0; i < n; i++) game.tick(DT, input);
}

function makeArena(styleId, rarity = 3) {
  const s = fresh();
  s.level = 5;
  const events = [];
  const game = new Game(s, (ev, ...args) => events.push([ev, ...args]));
  game.spar();
  game.arena.preview = { vfxStyle: styleId, rarity };
  game.onWeaponChange();
  game.mobs = [];
  game.shots = [];
  return { game, s, events };
}

function addDummy(game, x, y, hp = 5000, type = 0) {
  game.spawn(type, x, y);
  const m = game.mobs.at(-1);
  m.hp = m.max = hp;
  m.cool = 99; // Keep passive unless test triggers attack
  return m;
}

test("A1 frost: stacks to 5, freezes normal mob, heavy hit triggers non-recursive AoE shatter; Boss poise-breaks with immunity", () => {
  const { game, events } = makeArena("frost", 3);
  const m1 = addDummy(game, game.p.x + 88, game.p.y, 4000, 0);
  const m2 = addDummy(game, game.p.x + 170, game.p.y + 20, 4000, 0);

  // 4 regular hits -> 4 frost stacks, not frozen yet
  for (let i = 0; i < 4; i++) {
    game.p.combo = 0;
    game.p.chain = 0;
    game.p.attack = 0;
    game.command("attack");
    step(game, 0.25);
  }
  assert.equal(m1.frostStacks, 4);
  assert.equal(m1.frozen, 0);

  // 5th hit freezes m1 for ~1.5s
  game.p.combo = 0;
  game.p.chain = 0;
  game.p.attack = 0;
  game.command("attack");
  step(game, 0.1);
  assert.equal(m1.frostStacks, 5);
  assert.ok(m1.frozen > 1.2, `expected frozen > 1.2, got ${m1.frozen}`);

  // Frozen enemy cannot voluntarily move or wind up attacks during freeze
  m1.knock = 0;
  const fx = m1.x;
  m1.cool = 0;
  step(game, 0.2);
  assert.equal(m1.x, fx);
  assert.equal(m1.wind, 0);

  // Heavy finisher triggers shatter AoE hitting m2, consumes freeze, and does not recurse
  const m2HpBefore = m2.hp;
  game.p.attack = 0;
  game.p.combo = 3; // Next swing is combo 4 (finisher)
  game.p.chain = 0.5;
  game.command("attack");
  step(game, 0.25);

  const shatterFx = events.filter(([ev, kind]) => ev === "fx" && kind === "shatter");
  assert.equal(shatterFx.length, 1, "shatter should trigger exactly once (no recursion)");
  assert.equal(m1.frozen, 0, "freeze should be consumed by shatter");
  assert.ok(m2.hp < m2HpBefore, "shatter AoE should damage nearby enemy m2");

  // Boss frost poise-break & immunity
  game.mobs = [];
  const boss = addDummy(game, game.p.x + 110, game.p.y, 12000, 3);
  for (let i = 0; i < 5; i++) {
    game.p.combo = 0;
    game.p.chain = 0;
    game.p.attack = 0;
    game.command("attack");
    step(game, 0.25);
  }
  assert.equal(boss.frozen, 0, "Boss must not be frozen");
  assert.ok(boss.stun > 0.8, "Boss should enter poise-break stun");
  assert.ok(boss.frostImmune > 1.5, "Boss should gain frost immunity window");

  // Next hit during frostImmune must not stack frost
  game.p.combo = 0;
  game.p.chain = 0;
  game.p.attack = 0;
  game.command("attack");
  step(game, 0.25);
  assert.equal(boss.frostStacks, 0);
});

test("A2 bell: 20% faster strikes, precise timing spawns non-recursive echo, 3x precise enters Bell Dance, perfect dodge grants grace", () => {
  // Compare 1st strike duration: frost vs bell
  const aFrost = makeArena("frost", 3);
  const aBell = makeArena("bell", 3);
  aFrost.game.command("attack");
  step(aFrost.game, DT * 2);
  aBell.game.command("attack");
  step(aBell.game, DT * 2);
  assert.ok(
    aBell.game.p.total < aFrost.game.p.total * 0.86,
    `bell strike (${aBell.game.p.total}) should be ~20% faster than frost (${aFrost.game.p.total})`,
  );

  // Trigger 3 consecutive precise timings via timed flag / perfect dodge grace
  const { game, events } = makeArena("bell", 3);
  const mob = addDummy(game, game.p.x + 92, game.p.y, 6000, 0);

  // Perfect dodge grants bellGrace
  game.command("dash");
  step(game, 0.02);
  game.hurt(10);
  assert.equal(game.p.bellGrace, true, "perfect dodge should grant bellGrace");
  step(game, 0.2);

  // Strike 1 uses bellGrace -> precise + echo + streak 1
  game.command("attack");
  step(game, 0.25);
  assert.equal(game.p.bellGrace, false);
  assert.equal(game.p.bellStreak, 1);
  assert.equal(
    events.filter(([ev, k]) => ev === "fx" && k === "echo").length,
    1,
    "precise strike should spawn exactly 1 echo",
  );

  // Strikes 2 and 3 with timed precise input -> Bell Dance!
  for (let i = 0; i < 2; i++) {
    game.p.timed = true;
    game.p.chain = 0.5;
    game.p.attack = 0;
    game.command("attack");
    step(game, 0.25);
  }
  assert.ok(
    game.p.bellDance > BELL_DANCE_SEC - 0.4,
    `expected Bell Dance active, got ${game.p.bellDance}`,
  );
  assert.ok(
    events.some(([ev, k]) => ev === "fx" && k === "bellDance"),
    "bellDance fx should fire",
  );
  assert.ok(mob.hp < 6000);
});

test("A3 flame: 3 charge tiers (0.35/0.75/1.2s), slow move, dodge cancel, release burn DoT, and mobile upward drag input", () => {
  assert.equal(chargeTierFor(0.2), 0);
  assert.equal(chargeTierFor(CHARGE_STAGES[0]), 1);
  assert.equal(chargeTierFor(CHARGE_STAGES[1]), 2);
  assert.equal(chargeTierFor(CHARGE_STAGES[2]), 3);

  const { game, events } = makeArena("flame", 4);
  const mob = addDummy(game, game.p.x + 150, game.p.y, 8000, 0);

  // Charge + slow move + dodge cancel
  assert.equal(game.command("chargeStart"), true);
  const x0 = game.p.x;
  step(game, 0.4, { x: 1, y: 0 });
  assert.ok(game.p.x > x0, "player can move slowly while charging");
  assert.equal(game.p.chargeTier, 1);
  game.command("dash", { x: 1, y: 0 });
  assert.equal(game.p.charging, false, "dash cancels charge");
  assert.equal(game.p.charge, 0);
  step(game, 0.35);

  // Full tier-3 charge -> release -> damage + burn DoT
  game.p.x = mob.x - 140;
  game.p.y = mob.y;
  game.command("chargeStart");
  step(game, 1.25);
  assert.equal(game.p.chargeTier, 3);
  assert.equal(game.command("chargeRelease", { x: 1, y: 0 }), true);
  const hpAfterHit = mob.hp;
  assert.ok(hpAfterHit < 8000, "full charge release must deal damage");
  assert.ok(mob.burnTimer > 3.5, "charge release applies burn");
  assert.ok(
    events.some(([ev, k, , tier]) => ev === "fx" && k === "chargeRelease" && tier === 3),
  );

  // Burn ticks deal damage over time without triggering recursion
  step(game, 1.1);
  assert.ok(mob.hp < hpAfterHit, "burn DoT must tick and reduce HP");

  // Mobile upward drag on #attack triggers chargeStart -> chargeRelease / chargeCancel without breaking normal hold
  const cmds = [];
  const fakeBtn = {
    id: "attack",
    classList: {
      set: new Set(),
      add(c) { this.set.add(c); },
      remove(...cs) { cs.forEach((c) => this.set.delete(c)); },
    },
    setPointerCapture() {},
    addEventListener() {},
  };
  const ctrl = new MultiTouchController({
    buttons: [fakeBtn],
    getSettings: () => ({ stickMode: "floating", stickSize: 1, btnSize: 1, deadzone: 0.05, sensitivity: 1 }),
    isBlocked: () => false,
    canCharge: () => true,
    onCommand: (c) => cmds.push(c),
  });
  // Drag up >= 26px -> chargeStart, release -> chargeRelease
  ctrl.onButtonDown(fakeBtn, { pointerId: 1, clientY: 500 });
  assert.equal(ctrl.holdingAttack, true);
  ctrl.onButtonMove(fakeBtn, { pointerId: 1, clientY: 468 });
  assert.equal(ctrl.holdingAttack, false);
  assert.ok(cmds.includes("chargeStart"));
  ctrl.onButtonUp(fakeBtn, { pointerId: 1, clientY: 468 }, false);
  assert.ok(cmds.includes("chargeRelease"));

  // pointercancel cancels cleanly
  cmds.length = 0;
  ctrl.onButtonDown(fakeBtn, { pointerId: 2, clientY: 500 });
  ctrl.onButtonMove(fakeBtn, { pointerId: 2, clientY: 460 });
  ctrl.onButtonUp(fakeBtn, { pointerId: 2, clientY: 460 }, true);
  assert.deepEqual(cmds, ["attack", "chargeStart", "chargeCancel"]);
});

test("A4 night: 1 star sword per swing (cap 6), parry +2, 5th combo launches, retains if no target, safely handles dead targets", () => {
  const { game } = makeArena("night", 3);
  const m1 = addDummy(game, game.p.x + 85, game.p.y, 5000, 0);
  const m2 = addDummy(game, game.p.x + 95, game.p.y + 12, 5000, 0);

  // Single swing hitting 2 mobs still grants at most 1 star sword
  game.command("attack");
  step(game, 0.25);
  assert.equal(game.p.starSwords, 1, "one swing hitting multiple mobs should grant max 1 star sword");

  // Perfect guard parry immediately adds +2 star swords
  game.p.inv = 0;
  game.command("guard");
  step(game, 0.02);
  game.hurt(20);
  assert.equal(game.p.starSwords, 3, "perfect guard should add +2 star swords");

  // Cap at STAR_SWORD_MAX (6)
  game.p.starSwords = STAR_SWORD_MAX;
  game.p.attack = 0;
  game.p.combo = 0;
  game.p.chain = 0;
  game.command("attack");
  step(game, 0.25);
  assert.equal(game.p.starSwords, STAR_SWORD_MAX);

  // Retain star swords on 5th strike when no live targets exist
  game.mobs = [];
  game.p.attack = 0;
  game.p.combo = 3; // Next swing is 5th finisher
  game.p.chain = 0.5;
  game.command("attack");
  step(game, 0.35);
  assert.equal(game.p.starSwords, STAR_SWORD_MAX, "star swords must be retained when no targets exist");

  // Launch when targets exist, and verify dead target does not get double-hit
  const fragile = addDummy(game, game.p.x + 120, game.p.y, 1, 0);
  const tank = addDummy(game, game.p.x + 180, game.p.y, 5000, 0);
  game.p.attack = 0;
  game.p.combo = 3;
  game.p.chain = 0.5;
  game.command("attack");
  step(game, 0.22);
  assert.equal(game.p.starSwords, 0, "all accumulated star swords should launch on 5th strike");
  // Kill fragile manually before shots land; star swords must retarget tank or dissipate without hitting dead target
  fragile.hp = 0;
  const tankBefore = tank.hp;
  step(game, 0.8);
  assert.ok(tank.hp < tankBefore, "retargeted star swords should damage live tank");
  assert.equal(fragile.hp, 0, "dead target must not be damaged again");
  assert.equal(game.p.starSwords, 0, "star sword hits must not recursively generate new star swords");
});

test("A5 state cleanup on weapon switch / map change / arena isolation & balanced 10s DPS across all 4 weapons", () => {
  // 1. State cleanup on weapon switch & map change & arena isolation
  const storySave = fresh();
  const wFrost = rollGear(storySave, { slot: "weapon", rarity: 3, name: "星霜短剑" });
  addGearToBag(storySave, wFrost);
  equipItem(storySave, wFrost.id);
  const snapshot = JSON.stringify(storySave);

  const arenaGame = new Game(JSON.parse(snapshot));
  arenaGame.spar();
  arenaGame.arena.preview = { vfxStyle: "night", rarity: 4 };
  arenaGame.onWeaponChange();
  arenaGame.p.starSwords = 5;
  arenaGame.p.bellDance = 4;
  arenaGame.p.charging = true;
  arenaGame.p.charge = 0.9;

  // Switching weapon clears all temporary weapon states
  arenaGame.arena.preview = { vfxStyle: "bell", rarity: 4 };
  arenaGame.onWeaponChange();
  assert.equal(arenaGame.p.starSwords, 0);
  assert.equal(arenaGame.p.bellDance, 0);
  assert.equal(arenaGame.p.charging, false);
  assert.equal(arenaGame.p.charge, 0);

  // Story save untouched by arena weapon switching
  assert.equal(JSON.stringify(storySave), snapshot);

  // 2. 10-second sustained DPS comparison with identical stats
  const totals = {};
  for (const w of styles) {
    const { game } = makeArena(w.id, 3);
    const dummy = addDummy(game, game.p.x + 88, game.p.y, 100000, 0);
    // Disable random gear crit variance by keeping base stats identical
    game.s.gear.equipped.ring = null;
    if (w.id === "flame") {
      // Alternate tier-2 charge + quick combo for flame
      for (let cycle = 0; cycle < 4; cycle++) {
        game.command("chargeStart");
        step(game, 0.8);
        game.command("chargeRelease", { x: 1, y: 0 });
        step(game, 1.7, { attack: true });
      }
    } else if (w.id === "bell") {
      // Hold attack with occasional rhythmic taps
      for (let t = 0; t < 10; t += 0.25) {
        if (Math.round(t * 4) % 3 === 0) game.p.timed = true;
        step(game, 0.25, { attack: true });
      }
    } else {
      step(game, 10, { attack: true });
    }
    totals[w.id] = 100000 - dummy.hp;
  }
  const vals = Object.values(totals);
  const minDps = Math.min(...vals);
  const maxDps = Math.max(...vals);
  assert.ok(minDps > 400, `all weapons must deal solid DPS, got ${JSON.stringify(totals)}`);
  assert.ok(
    maxDps / minDps < 2.2,
    `weapon DPS should stay balanced without one crushing others: ${JSON.stringify(totals)}`,
  );
});
