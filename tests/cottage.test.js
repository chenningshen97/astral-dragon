import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ANCHORS, CROPS, FURNITURE, RECIPES,
  createCottage, sanitizeCottage, cottageAction,
  plotStatus, dragonStatus, canInvite, hasTrophy,
} from "../js/cottage.js";
import { fresh, improve, parseSave, needsMigration } from "../js/story.js";
import { giveCompanionGift } from "../js/companions.js";

function act(s, id, now = 0) {
  const result = cottageAction(s, id, now);
  assert.ok(result.ok, id + " · " + result.msg);
  assert.ok(result.msg.length);
}

function denied(s, id, now = 0) {
  const before = JSON.stringify(s);
  const result = cottageAction(s, id, now);
  assert.equal(result.ok, false, String(id));
  assert.ok(result.msg.length);
  assert.equal(JSON.stringify(s), before, "A failed action must be atomic: " + String(id));
}

test("Home state is private to its slot, including the storage chest, pantry, plots and hatchling", () => {
  const a = fresh(), b = fresh();
  act(a, "plant:0:berry");
  act(a, "cook:jam");
  act(a, "warm");
  act(a, "buy:desk");
  act(a, "place:desk:1");
  assert.deepEqual(b.cottage, createCottage());
  for (const raw of [undefined, null, false, [], "bad", {}])
    assert.deepEqual(sanitizeCottage(raw, b), b.cottage);
  assert.deepEqual(sanitizeCottage(a.cottage, a), a.cottage);
});

test("Corrupt nested fields cannot duplicate a placed item, introduce illegal crops or unlock guests", () => {
  const s = fresh();
  const raw = {
    offset: Infinity,
    plots: [
      { crop: "egg", plantedAt: 0 },
      { crop: "mint", plantedAt: -1 },
      { crop: "berry", watered: true, plantedAt: 100, readyAt: 1 },
      { crop: "wheat", plantedAt: 700 },
    ],
    pantry: { berry: "12", wheat: -1, mint: 2000, ore: 13 },
    owned: ["desk", "desk", "toString", "bad"],
    layout: ["desk", "desk", "pond", "lamp", "toString", "bad", null, null, "chair", "shelf"],
    guest: 1,
    dragon: { level: 1, feeds: 999 },
  };
  const c = sanitizeCottage(raw, s);
  assert.equal(c.offset, 0);
  assert.deepEqual(c.pantry, { ...s.cottage.pantry, berry: 0, wheat: 0, mint: 999 });
  assert.deepEqual(c.owned, ["lamp", "chair", "shelf", "desk"]);
  assert.deepEqual(c.layout, ["desk", null, null, "lamp", null, null, null, null, "chair"]);
  assert.deepEqual(c.plots, [
    null, null, { crop: "berry", watered: true, plantedAt: 100, readyAt: 24100 },
    { crop: "wheat", watered: false, plantedAt: 700, readyAt: 60700 },
    null, null, null, null, null,
  ]);
  assert.equal(c.guest, -1);
  assert.equal(c.dragon.feeds, 0);
  assert.equal(c.dragon.level, 1);
  s.stage = 7;
  assert.equal(sanitizeCottage(raw, s).guest, 1);
  raw.dragon = { level: 0, startedAt: 10, warmedAt: 11, readyAt: 9e15 };
  assert.equal(sanitizeCottage(raw, s).dragon.readyAt, 120010);
});

test("All nine crops grow offline with independent deadlines and a single watering", () => {
  const s = fresh();
  s.garden = 236400;
  const c = s.cottage;
  const before = { ...c.pantry };
  const purse = s.coins;
  assert.deepEqual(plotStatus(null, 0), { ready: false, remaining: 0, progress: 0 });
  for (const [i, crop] of CROPS.entries()) {
    act(s, "plant:" + i + ":" + crop.id, 5000);
    denied(s, "plant:" + i + ":berry", 5100);
    assert.equal(plotStatus(c.plots[i], 5000).remaining, crop.seconds);
    act(s, "water:" + i, 5200);
    denied(s, "water:" + i, 5300);
    assert.equal(c.plots[i].readyAt, 5000 + crop.seconds * 2000 / 3);
  }
  c.offset = 924.5;
  s.clock = 3e6;
  s.cottage = sanitizeCottage(JSON.parse(JSON.stringify(c)), s);
  assert.deepEqual(c, s.cottage);
  for (const [i, crop] of CROPS.entries()) {
    const plot = s.cottage.plots[i];
    const { readyAt } = plot;
    assert.equal(plotStatus(plot, 4990).progress, 0);
    assert.equal(plotStatus(plot, (5000 + readyAt) / 2).progress, 0.5);
    assert.equal(plotStatus(plot, readyAt - 1).remaining, 1);
    denied(s, "harvest:" + i, readyAt - 1);
    assert.deepEqual(plotStatus(plot, readyAt + 86400000), { progress: 1, ready: true, remaining: 0 });
    denied(s, "water:" + i, readyAt);
    act(s, "harvest:" + i, readyAt);
    denied(s, "harvest:" + i, readyAt);
    assert.equal(s.cottage.pantry[crop.id], before[crop.id] + 2);
  }
  assert.equal(s.coins, purse + 27);
  assert.equal(s.garden, 236400);
  assert.deepEqual(s.cottage.plots, Array(9).fill(null));
});

test("Kitchen products can actually heal and be gifted to companions with no extra charges", () => {
  const s = fresh();
  s.stage = 7;
  s.hp = 1;
  s.coins = 0;
  s.potions = 0;
  s.companion.gifts.honey_cake = s.companion.gifts.dew_tea = 0;
  const c = s.cottage;
  denied(s, "cook:bread");
  denied(s, "cook:tea");
  Object.assign(c.pantry, {
    berry: 4, wheat: 2, mint: 3, carrot: 2, pumpkin: 1, tomato: 2, corn: 2, eggplant: 1, melon: 1,
  });
  for (const recipe of RECIPES) act(s, "cook:" + recipe.id);
  assert.deepEqual(c.pantry, Object.fromEntries(CROPS.map(crop => [crop.id, 0])));
  assert.equal(s.potions, 3);
  assert.equal(s.companion.gifts.honey_cake, 2);
  assert.equal(s.companion.gifts.dew_tea, 2);
  assert.ok(improve(s, "heal"));
  assert.ok(s.hp > 1);
  assert.ok(giveCompanionGift(s, 0, "honey_cake").isFav);
  assert.ok(giveCompanionGift(s, 1, "dew_tea").isFav);
  assert.deepEqual(s.bonds, [2, 2]);
  assert.equal(s.coins, 0);
  denied(s, "cook:jam");
});

test("Full inventories prevent consumption and preserve ripe plants", () => {
  const s = fresh();
  s.cottage.pantry.berry = 998;
  s.cottage.pantry.wheat = 2;
  s.companion.gifts.honey_cake = 999;
  s.potions = 999;
  act(s, "plant:0:berry");
  denied(s, "harvest:0", 36000);
  denied(s, "cook:jam");
  denied(s, "cook:bread");
});

test("Egg can hatch after two minutes offline without spending resources or skipping via weather", () => {
  const s = fresh();
  denied(s, "hatch");
  denied(s, "feed:wheat");
  assert.equal(dragonStatus(s.cottage, 0).started, false);
  act(s, "warm", 0);
  assert.equal(dragonStatus(s.cottage, 0).remaining, 120);
  s.clock = 1e6;
  s.cottage.offset = 780;
  s.cottage = sanitizeCottage(JSON.parse(JSON.stringify(s.cottage)), s);
  denied(s, "hatch", 119999);
  assert.equal(dragonStatus(s.cottage, 120000).ready, true);
  denied(s, "warm", 120000);
  act(s, "hatch", 120000);
  assert.equal(s.cottage.dragon.level, 1);
  denied(s, "hatch", 120001);
  denied(s, "warm", 120001);
});

test("Harvesting, cooking, and timed warmth speed up incubation, with no cooldown bypass", () => {
  const s = fresh();
  act(s, "warm");
  act(s, "plant:0:berry");
  act(s, "water:0");
  act(s, "cook:jam");
  assert.equal(dragonStatus(s.cottage, 0).remaining, 112);
  denied(s, "warm", 19999);
  act(s, "warm", 20000);
  assert.equal(dragonStatus(s.cottage, 20000).warmIn, 20);
  act(s, "harvest:0", 24000);
  act(s, "cook:jam", 24000);
  assert.equal(dragonStatus(s.cottage, 24000).remaining, 63);
  s.cottage = sanitizeCottage(s.cottage, s);
  denied(s, "warm", 25000);
  assert.equal(s.cottage.dragon.readyAt, 87000);
  act(s, "warm", 86000);
  assert.equal(s.cottage.dragon.readyAt, 86000);
  act(s, "hatch", 86000);
});

test("Each growth milestone pays once, even across saves, with no further costs at max level", () => {
  const s = fresh();
  const purse = s.coins;
  act(s, "warm");
  act(s, "hatch", 120000);
  denied(s, "feed:toString", 120001);
  act(s, "feed:berry", 120001);
  act(s, "feed:mint", 120001);
  assert.equal(dragonStatus(s.cottage).progress, 2 / 3);
  s.cottage = sanitizeCottage(s.cottage, s);
  denied(s, "feed:mint", 120002);
  act(s, "feed:wheat", 120003);
  assert.equal(s.cottage.dragon.level, 2);
  assert.equal(s.coins, purse + 30);
  s.cottage.pantry.berry = 6;
  for (let i = 0; i < 5; i++) act(s, "feed:berry", 120004 + i);
  s.cottage = sanitizeCottage(s.cottage, s);
  assert.equal(s.cottage.dragon.level, 3);
  assert.equal(dragonStatus(s.cottage).progress, 1);
  assert.equal(s.dragon.materials.starlight, 1);
  assert.equal(s.coins, purse + 30);
  denied(s, "feed:berry", 120010);
  denied(s, "hatch", 120010);
});

test("Moving, swapping and storing all nine furnishings preserves ownership and coins", () => {
  const s = fresh();
  const c = s.cottage;
  s.coins = 0;
  denied(s, "buy:pond");
  denied(s, "store:pond");
  denied(s, "place:pond:1");
  s.coins = FURNITURE.reduce((sum, item) => sum + item.price, 0);
  for (const { id, price } of FURNITURE) {
    if (price) act(s, "buy:" + id);
    denied(s, "buy:" + id);
  }
  assert.equal(s.coins, 0);
  assert.equal(c.owned.length, ANCHORS.length);
  act(s, "place:lamp:0");
  assert.equal(c.layout[2], "shelf");
  act(s, "place:harp:0");
  assert.equal(c.layout[0], "harp");
  assert.ok(c.owned.includes("lamp") && !c.layout.includes("lamp"));
  act(s, "store:harp");
  denied(s, "store:harp");
  act(s, "store:chair");
  act(s, "store:shelf");
  assert.deepEqual(sanitizeCottage(c, s).layout, Array(9).fill(null));
  for (const [slot, id] of c.owned.entries()) act(s, "place:" + id + ":" + slot);
  assert.deepEqual(c.layout, c.owned);
  assert.deepEqual(sanitizeCottage(c, s), c);
  denied(s, "place:lamp:0");
});

test("Invitations track story progression, leave the active pet alone and reveal a boss trophy", () => {
  const s = fresh();
  assert.equal(canInvite(s, 0), false);
  denied(s, "invite:0");
  s.stage = 3;
  act(s, "invite:0");
  assert.equal(s.cottage.guest, 0);
  denied(s, "invite:1");
  s.stage = 7;
  act(s, "invite:1");
  assert.equal(s.cottage.guest, 1);
  assert.equal(s.pet, 0);
  assert.deepEqual(sanitizeCottage(s.cottage, s), s.cottage);
  act(s, "invite:-1");
  assert.equal(s.cottage.guest, -1);
  assert.equal(hasTrophy(s), false);
  s.stage = 9;
  assert.equal(hasTrophy(s), true);
});

test("Malformed actions cannot add pantry keys, corrupt the layout, or spend currency", () => {
  const s = fresh();
  for (const id of [
    null, true, 0, "plant:0:constructor", "cook:__proto__", "plant:9:berry",
    "plant::berry", "plant:01:berry", "water:0:extra", "harvest:99",
    "store:chair:1", "place:lamp:9", "place:lamp:NaN", "buy:toString",
    "warm:0", "invite:", "invite:2", "invite:1e0", "hatch:",
  ]) denied(s, id);
  denied(s, "warm", NaN);
  denied(s, "warm", -1);
});

test("A pre-1.7 save keeps currency, companions and the old garden; new state round-trips once", () => {
  const veteran = fresh();
  delete veteran.cottage;
  delete veteran.echoes;
  veteran.stage = 7;
  veteran.coins = 786;
  veteran.pet = 1;
  veteran.bonds = [4, 5];
  veteran.garden = 123456789;
  const legacy = JSON.stringify(veteran);
  assert.equal(needsMigration(legacy), true);
  const s = parseSave(legacy);
  assert.deepEqual(s.cottage, createCottage());
  assert.equal(s.coins, 786);
  assert.deepEqual(s.bonds, [4, 5]);
  assert.equal(s.garden, 123456789);

  act(s, "invite:0");
  act(s, "buy:bed");
  act(s, "place:bed:4");
  act(s, "warm");
  act(s, "cook:jam");
  act(s, "plant:1:wheat");
  act(s, "water:1");
  act(s, "warm", 20000);
  s.cottage.offset = 432.21;
  const raw = JSON.stringify(s);
  assert.equal(needsMigration(raw), false);
  const restored = parseSave(raw);
  assert.deepEqual(restored.cottage, s.cottage);
  assert.equal(restored.pet, 1);
  assert.equal(restored.garden, 123456789);
  assert.equal(restored.coins, 714);
  assert.equal(restored.potions, 4);
  act(restored, "harvest:1", 40000);
  act(restored, "hatch", 95000);
  denied(parseSave(JSON.stringify(restored)), "hatch", 95001);
});
