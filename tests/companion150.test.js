import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh, stats } from "../js/story.js";
import { FIXED_DT } from "../js/perf.js";
import { BOND_MAX, COMBO_COOLDOWN } from "../js/companions.js";

function run(g, seconds, input = {}) {
  for (let n = Math.round(seconds * 120); n > 0; n--) g.tick(FIXED_DT, input);
}

test("Stage 5 Fox: treasure radar, foxfire burn, and Starfire Fox Howl dual combo", () => {
  const s = fresh();
  s.stage = 3;
  s.pet = 0;
  s.bonds[0] = 8;
  s.companion.comboUnlocked[0] = true;
  const fx = [];
  const g = new Game(s, (ev, ...args) => {
    if (ev === "fx") fx.push(args[0]);
  });

  // Move near secret0 chest in zone 0 -> Fox detects it
  const secret = g.objects.find((o) => o.id === "secret0");
  assert.ok(secret);
  g.p.x = secret.x - 120;
  g.p.y = secret.y;
  g.pet.scanCool = 0;
  run(g, 0.05);
  assert.ok(g.petHint && g.petHint.isChest, "Fox detects nearby hidden chest");

  // Foxfire hits enemy and ignites burn
  g.spawn(0, g.p.x + 110, g.p.y);
  g.mobs[0].hp = 2000;
  g.mobs[0].speed = 0;
  g.mobs[0].cool = 99;
  run(g, 1.8);
  assert.ok(g.mobs[0].hp < 2000, "Fox shoots foxfire");
  assert.ok(g.mobs[0].burnTimer > 0, "Foxfire ignites enemy");

  // Dual Combo: 星火狐鸣
  g.p.comboCharge = 100;
  const hpBefore = g.mobs[0].hp;
  assert.equal(g.command("partnerCombo"), true);
  assert.ok(fx.includes("foxCombo"));
  assert.ok(g.mobs[0].hp < hpBefore - stats(s).atk * 3, "Starfire Fox Howl deals massive AoE damage");
  assert.ok(g.p.comboCool >= COMBO_COOLDOWN - 0.5, "Combo enters cooldown");
  assert.equal(g.command("partnerCombo"), false, "Cannot double-trigger during cooldown");
});

test("Stage 5 Bluebird: danger shield, crowd control, and Moonfeather Sanctuary dual combo", () => {
  const s = fresh();
  s.stage = 7;
  s.pet = 1;
  s.bonds[1] = 10;
  s.companion.comboUnlocked[1] = true;
  const fx = [];
  const g = new Game(s, (ev, ...args) => {
    if (ev === "fx") fx.push(args[0]);
  });
  const st = stats(s);
  g.spawn(0, g.p.x + 110, g.p.y);
  g.mobs[0].hp = 2000;
  g.mobs[0].speed = 0;
  g.mobs[0].cool = 99;

  // Bluebird combat pulse heals & applies slow/stun CC
  s.hp = Math.round(st.max * 0.7);
  run(g, 2.0);
  assert.ok(g.mobs[0].slow > 0, "Bluebird applies slow CC to nearby enemy");

  // Dropping below 40% HP triggers Bluebird automatic danger barrier
  s.hp = Math.round(st.max * 0.38);
  g.p.inv = 0;
  g.p.absorbShield = 0;
  g.hurt(10);
  assert.ok(g.p.absorbShield > 0, "Bluebird deploys protective shield in danger");

  // Dual Combo: 月羽圣域 (heals, deals periodic star-feather damage, grants 35% DR inside)
  g.p.comboCharge = 100;
  g.p.comboCool = 0;
  s.hp = Math.round(st.max * 0.5);
  const hpBefore = s.hp;
  const mobBefore = g.mobs[0].hp;
  assert.equal(g.command("partnerCombo"), true);
  assert.ok(fx.includes("featherCombo"));
  assert.ok(g.domains.some((d) => d.kind === "featherSanctuary"));
  run(g, 2.0);
  assert.ok(s.hp > hpBefore, "Moonfeather Sanctuary continuously heals Lumi");
  assert.ok(g.mobs[0].hp < mobBefore, "Moonfeather Sanctuary damages enemies inside");

  // Verify 35% DR while inside Sanctuary
  g.p.inv = 0;
  g.p.absorbShield = 0;
  const hpPreHit = s.hp;
  g.hurt(100);
  assert.equal(hpPreHit - s.hp, 65, "Sanctuary reduces incoming damage by 35%");
});

test("Stage 5 Gifts & Dynamic Banter: gift consumption, bond growth to 20, and non-spam cooldowns", () => {
  const s = fresh();
  s.stage = 7;
  s.coins = 200;
  const g = new Game(s);
  assert.equal(g.buyGift("honey_cake").ok, true);
  const countBefore = s.companion.gifts.honey_cake;
  const res = g.giveGift(0, "honey_cake");
  assert.equal(res.ok, true);
  assert.equal(s.companion.gifts.honey_cake, countBefore - 1);
  assert.equal(s.bonds[0], 2);

  // Banter respects cooldown (no spam)
  const l1 = g.sayBanter("rain");
  assert.ok(typeof l1 === "string" && l1.length > 0);
  const l2 = g.sayBanter("night");
  assert.equal(l2, null, "Global banter cooldown prevents spamming");
  assert.equal(BOND_MAX, 20);
});
