import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh, stats, parseSave, changeBuild, reelFish } from "../js/story.js";
import {
  rollGear, addGearToBag, equipItem, unequipSlot, enhanceItem, refineItem,
  saveLoadout, applyLoadout,
} from "../js/gear.js";
import { land } from "../js/homeVisits2.js";

const resume = s => parseSave(JSON.stringify(s));
const full = s => assert.equal(s.hp, stats(s).max);

function armour(s, slot, hp) {
  const item = rollGear(s, { slot, rarity: 5, set: "bellheart", rng: () => 0.42 });
  item.base.hp = hp;
  item.affixes = [];
  addGearToBag(s, item);
  return item;
}

test("小镇读档和回镇按当前上限补满，不覆盖野外存档的伤势", () => {
  const slot = fresh();
  slot.level = 63;
  slot.stage = 11;
  slot.dragon.stage = 5;
  for (const [part, hp] of [["head", 900], ["body", 963.5]]) {
    equipItem(slot, armour(slot, part, hp).id);
  }
  slot.hp = 3150;
  const s = resume(slot);
  assert.deepEqual([s.hp, stats(s).max], [3150, 4753]);
  const g = new Game(s);
  assert.equal(s.hp, 4753);
  assert.equal(slot.hp, 3150);
  g.change(1);
  g.hurt(1603);
  assert.equal(s.hp, 3150);
  const field = new Game(resume(s));
  assert.equal(field.s.hp, 3150);
  field.change(2);
  assert.equal(field.s.hp, 3150);
  field.change(0);
  full(field.s);
  assert.equal(field.s.potions, slot.potions);
  assert.equal(field.s.coins, slot.coins);
});

test("零生命存档仍需复苏，野外超上限存档只截断超出的生命", () => {
  const s = fresh();
  s.hp = 0;
  const g = new Game(resume(s));
  assert.equal(g.s.hp, 0);
  g.revive();
  full(g.s);
  Object.assign(s, { stage: 4, zone: 1, hp: 9999 });
  full(new Game(resume(s)).s);
});

test("试剑与守岁使用独立满血副本，场内受伤不影响冒险", () => {
  const s = fresh();
  Object.assign(s, { stage: 4, zone: 1, hp: 53 });
  const main = new Game(s);
  for (const method of ["spar", "startNian"]) {
    const challenge = new Game(resume(main.s));
    challenge[method]();
    full(challenge.s);
    challenge.p.inv = 0;
    challenge.hurt(10);
    assert.ok(challenge.s.hp < stats(challenge.s).max);
    assert.equal(main.s.hp, 53);
    assert.equal(main.s.zone, 1);
  }
});

test("穿脱、套装、强化、精炼和配装在满血时同步生命上限", () => {
  const s = fresh();
  s.coins = 500;
  s.gear.dust = 100;
  const head = armour(s, "head", 90);
  head.affixes.push({ key: "hp", val: 50 });
  const body = armour(s, "body", 70);
  saveLoadout(s, 0);
  for (const [action, id] of [
    [equipItem, head.id], [equipItem, body.id],
    [enhanceItem, head.id], [refineItem, head.id],
  ]) {
    const before = s.hp;
    changeBuild(s, action, id);
    assert.ok(s.hp > before);
    full(s);
  }
  saveLoadout(s, 1);
  changeBuild(s, unequipSlot, "head");
  full(s);
  changeBuild(s, applyLoadout, 0);
  assert.equal(s.hp, 120);
  changeBuild(s, applyLoadout, 1);
  full(s);
});

test("受伤后反复切换装备、重置天赋和切换方案不能刷血或复苏", () => {
  const s = fresh();
  Object.assign(s, { stage: 4, zone: 1, points: 2 });
  const g = new Game(s);
  const id = armour(s, "body", 180).id;
  changeBuild(s, equipItem, id);
  g.hurt(10);
  assert.equal(s.hp, 290);
  for (const hp of [299, 290, 71, 1, 0]) {
    s.hp = hp;
    for (let i = 0; i < 3; i++) {
      changeBuild(s, unequipSlot, "body");
      assert.equal(s.hp, hp ? Math.max(1, Math.min(119, Math.round(hp * 120 / 300))) : 0);
      changeBuild(s, equipItem, id);
      assert.equal(s.hp, hp);
      assert.equal(g.allocateTalent("gd_vitality").ok, true);
      assert.equal(g.switchTalentPreset(1).ok, true);
      assert.equal(g.switchTalentPreset(0).ok, true);
      assert.equal(g.resetTalents().ok, true);
      assert.equal(s.hp, hp);
    }
  }
});

test("连续换装按原比例取整，挨打和治疗后重新计算，缓存不进存档", () => {
  const s = fresh();
  Object.assign(s, { stage: 4, zone: 1 });
  const g = new Game(s);
  const id = armour(s, "body", 180).id;
  changeBuild(s, equipItem, id);
  s.hp = 299;
  changeBuild(s, unequipSlot, "body");
  assert.equal(s.hp, 119);
  changeBuild(s, equipItem, id);
  assert.equal(s.hp, 299);
  changeBuild(s, unequipSlot, "body");
  g.hurt(79);
  assert.equal(s.hp, 40);
  changeBuild(s, equipItem, id);
  assert.equal(s.hp, 100);
  assert.ok(g.use("heal"));
  assert.equal(s.hp, 265);
  changeBuild(s, unequipSlot, "body");
  assert.equal(s.hp, 106);
  assert.deepEqual(resume(s), s);
});

test("天赋方案与两处钓点都按含百分比加成的实际生命上限结算", () => {
  const s = fresh();
  s.dragon.stage = 5;
  s.points = 3;
  const g = new Game(s);
  assert.ok(g.use("t1"));
  full(s);
  assert.equal(g.allocateTalent("gd_scale").ok, true);
  full(s);
  for (const i of [1, 0]) {
    assert.equal(g.switchTalentPreset(i).ok, true);
    full(s);
  }
  s.fish = [1, 1, 1, 1, 0];
  const bay = resume(s);
  const before = s.hp;
  land({
    s, line: { spot: 0, start: 0, o: {} }, t: Math.PI / 2 / 2.05,
    commit() {}, find: () => ({}), say() {}, room: { rig: { triggerGesture() {} } },
  });
  full(s);
  assert.ok(s.hp > before + 30);
  bay.hp -= 10;
  assert.ok(reelFish(bay, 0, 50).first);
  assert.equal(bay.hp, s.hp - 10);
  assert.equal(reelFish(bay, 0, 50).first, false);
  assert.equal(bay.hp, s.hp - 10);
});
