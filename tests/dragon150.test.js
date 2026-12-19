import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh, stats } from "../js/story.js";
import { FIXED_DT } from "../js/perf.js";
import {
  FLY_MAX_STAMINA,
  AVATAR_BASE_DURATION,
  AVATAR_MAX_CHARGE,
  grantMaterial,
  completeEvolutionTrial,
} from "../js/dragon.js";
import { walk, canFlyAt, skySecretDefs, spawns, route, dist } from "../js/world.js";
import { rollGear, addGearToBag, equipItem } from "../js/gear.js";

function run(g, seconds, input = {}) {
  for (let n = Math.round(seconds * 120); n > 0; n--) g.tick(FIXED_DT, input);
}

test("Stage 2: Double-dash charging & Perfect-dodge Starlight Afterimage", () => {
  const s = fresh();
  s.dragon.stage = 2;
  const fx = [];
  const g = new Game(s, (ev, ...args) => {
    if (ev === "fx") fx.push(args[0]);
  });
  assert.equal(g.p.dashCharges, 2);

  // First dash leaves 1 charge immediately usable
  g.command("dash", { x: 1, y: 0 });
  assert.equal(g.p.dashCharges, 1);
  assert.equal(g.p.cool, 0);

  // Spawn an enemy nearby and dash a second time right into an attack -> triggers Starlight Afterimage
  g.spawn(0, g.p.x + 90, g.p.y);
  g.mobs[0].hp = 500;
  g.mobs[0].speed = 0;
  run(g, 0.2); // finish first dash
  g.command("dash", { x: 1, y: 0 });
  assert.equal(g.p.dashCharges, 0);
  assert.ok(g.p.cool > 0);

  // Trigger perfect dodge while dash > 0
  g.hurt(20);
  assert.ok(fx.includes("starAfterimage"), "Stage 2 perfect dodge emits starAfterimage");
  assert.ok(g.mobs[0].hp < 500, "Starlight Afterimage deals AoE damage");

  // Recharges back to 2 full charges over time
  run(g, 2.2);
  assert.equal(g.p.dashCharges, 2);
  assert.equal(g.p.cool, 0);
});

test("Stage 3: Flight stamina drain/recovery, strict boundary check, Aerial Raid, and Sky Secrets", () => {
  // Verify all 4 sky secret chests are inside walkable/flyable bounds and path-reachable
  for (const [id, def] of Object.entries(skySecretDefs)) {
    assert.ok(walk(def.zone, def.x, def.y), `sky chest ${id} walkable`);
    assert.ok(canFlyAt(def.zone, def.x, def.y), `sky chest ${id} flyable`);
    const path = route(def.zone, spawns[def.zone], def);
    assert.equal(dist(path.at(-1), def), 0, `sky chest ${id} reachable`);
  }

  const s = fresh();
  s.dragon.stage = 3;
  s.stage = 2; // Moon Grove still locked by story!
  const g = new Game(s);

  // Take off
  assert.equal(g.command("fly"), true);
  assert.equal(g.p.flying, true);
  run(g, 1.5, { x: 1, y: 0 });
  assert.ok(g.p.flyHeight > 20);
  assert.ok(g.p.flyStamina < FLY_MAX_STAMINA - 20);
  assert.ok(walk(0, g.p.x, g.p.y), "Flight stays strictly inside walkable zone boundary");

  // Cannot bypass locked Moon Grove while flying
  g.change(1);
  assert.equal(s.zone, 0, "Flight cannot bypass story-locked zone");

  // Fly straight against map edge for 3s -> never exits walkable boundary
  run(g, 3.0, { x: 0, y: -1 });
  assert.ok(walk(0, g.p.x, g.p.y), "Pushing edge while flying never clips out of bounds");

  // Step until stamina exhausts and auto-lands
  let safety = 0;
  while (g.p.flying && safety++ < 1200) g.tick(FIXED_DT);
  assert.equal(g.p.flying, false, "Auto-lands when stamina depletes");
  const lowStam = g.p.flyStamina;
  assert.ok(lowStam < 5, "Stamina reached empty on auto-land");
  run(g, 2.0);
  assert.ok(g.p.flyStamina > lowStam + 40, "Stamina recovers on ground");

  // Aerial Raid dives & hits enemies
  g.p.flyStamina = 100;
  g.spawn(0, g.p.x + 110, g.p.y);
  g.mobs[0].hp = 500;
  g.mobs[0].speed = 0;
  assert.equal(g.command("fly"), true);
  run(g, 0.2);
  assert.equal(g.command("attack"), true);
  assert.equal(g.p.flying, false, "Aerial Raid lands smoothly");
  assert.ok(g.mobs[0].hp < 500, "Aerial Raid deals AoE dive damage");
  assert.ok(walk(0, g.p.x, g.p.y), "Aerial Raid landing point is walkable");

  // Sky secret chest unlocked at Stage 3 & one-time claimable
  g.refresh();
  const sky0 = g.objects.find((o) => o.id === "sky0");
  assert.ok(sky0, "Stage 3 reveals sky0 secret chest");
  g.p.x = sky0.x;
  g.p.y = sky0.y;
  g.interact(sky0);
  assert.equal(s.dragon.skyChests.sky0, true);
  assert.ok(s.dragon.materials.moonscale >= 1);
});

test("Stage 4: Dragon Breath + Star Domain, Enhanced Weapon Passives (8 Star Swords), Dragon Counter", () => {
  const s = fresh();
  s.dragon.stage = 4;
  const fx = [];
  const g = new Game(s, (ev, ...args) => {
    if (ev === "fx") fx.push(args[0]);
  });
  g.spawn(0, g.p.x + 130, g.p.y);
  g.mobs[0].hp = 2000;
  g.mobs[0].speed = 0;
  g.mobs[0].cool = 99;
  g.p.energy = 60;

  // Dragon Breath + Star Domain
  assert.equal(g.command("breath", { x: 1, y: 0 }), true);
  assert.ok(g.p.breathCool > 0);
  const hpAfterBreath = g.mobs[0].hp;
  assert.ok(hpAfterBreath < 2000, "Dragon Breath deals immediate directional damage");
  assert.equal(g.domains.length, 1, "Deploys persistent Star Domain");
  run(g, 2.0);
  assert.ok(g.mobs[0].hp < hpAfterBreath, "Star Domain ticks persistent damage");

  // Stage 4 Enhanced Night Sword allows 8 Star Swords instead of 6
  const nightWep = rollGear(s, { slot: "weapon", rarity: 4, name: "守夜星剑·星穹" });
  addGearToBag(s, nightWep);
  equipItem(s, nightWep.id);
  g.onWeaponChange();
  g.p.starSwords = 6;
  g.command("guard");
  run(g, 0.05);
  g.hurt(30); // Perfect guard parry -> +2 star swords (reaches 8!) + Dragon Counter
  assert.equal(g.p.starSwords, 8, "Stage 4 enhanced Night passive raises cap to 8 Star Swords");
  assert.ok(fx.includes("dragonCounter"), "Stage 4 perfect guard triggers dragonCounter");
});

test("Stage 5: Timed Astral Dragon Avatar (10s duration, no infinite recharge, 3 dragon attacks)", () => {
  const s = fresh();
  s.dragon.stage = 5;
  const fx = [];
  const g = new Game(s, (ev, ...args) => {
    if (ev === "fx") fx.push(args[0]);
  });
  g.spawn(0, g.p.x + 120, g.p.y);
  g.mobs[0].hp = 5000;
  g.mobs[0].speed = 0;
  g.mobs[0].cool = 99;

  // Cannot activate without full charge
  assert.equal(g.command("avatar"), false);

  // Charge via combat hits
  g.p.avatarCharge = AVATAR_MAX_CHARGE;
  assert.equal(g.command("avatar"), true);
  assert.equal(g.p.avatarCharge, 0);
  assert.ok(Math.abs(g.p.dragonForm - AVATAR_BASE_DURATION) < 0.01);
  assert.ok(fx.includes("avatarTransform"));

  // Execute all 3 independent Dragon Avatar attacks (dragon_claw -> dragon_tail -> dragon_breath)
  const hp0 = g.mobs[0].hp;
  run(g, 1.6, { attack: true });
  assert.ok(g.mobs[0].hp < hp0, "Dragon Avatar attacks damage enemies");
  assert.ok(fx.includes("dragonClaw"), "Executes dragonClaw");
  assert.ok(fx.includes("dragonTail"), "Executes dragonTail");
  assert.ok(fx.includes("dragonBeam"), "Executes dragonBeam");
  assert.equal(g.p.avatarCharge, 0, "Avatar charge never refills during active transformation");

  // Wait until duration expires -> returns cleanly to normal form
  run(g, 9.0);
  assert.equal(g.p.dragonForm, 0);
});

test("Evolution Trial & Game.evolve() full flow", () => {
  const s = fresh();
  s.level = 10;
  s.coins = 500;
  s.ore = 10;
  grantMaterial(s, "starlight", 3);
  const g = new Game(s);
  assert.equal(g.startEvolutionTrial(2), true);
  assert.ok(g.mobs.length >= 2);
  // Defeat all trial enemies
  for (const m of [...g.mobs]) g.damage(m, 99999, true, "sword");
  assert.equal(s.dragon.trials.trial_starlight, true);
  const res = g.evolve();
  assert.equal(res.ok, true);
  assert.equal(s.dragon.stage, 2);
  assert.equal(s.hp, stats(s).max);
});
