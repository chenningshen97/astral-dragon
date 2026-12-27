import { test } from "node:test";
import assert from "node:assert/strict";
import { CROPS, RECIPES, PLOT_COUNT, cottageAction, cropStage, plotStatus } from "../js/cottage.js";
import { fresh, parseSave } from "../js/story.js";

const oldSeeds = ["berry", "wheat", "mint"];
const newSeeds = ["carrot", "pumpkin", "tomato", "corn", "eggplant", "melon"];
const load = s => parseSave(JSON.stringify(s));
const act = (s, cmd, now) => {
  const result = cottageAction(s, cmd, now);
  assert.equal(result.ok, true, cmd + " · " + result.msg);
};
const reject = (s, cmd, now) => {
  const before = JSON.stringify(s);
  assert.equal(cottageAction(s, cmd, now).ok, false, cmd);
  assert.equal(JSON.stringify(s), before, "Rejected action changed the save: " + cmd);
};

test("The three pre-expansion plots and every stock count survive adding six empty beds", () => {
  const old = fresh();
  const plots = [
    { crop: "berry", plantedAt: 1200, watered: true, readyAt: 25200 },
    null,
    { crop: "mint", plantedAt: 800, watered: false, readyAt: 84800 },
  ];
  const pantry = { berry: 16, wheat: 39, mint: 721 };
  old.cottage.plots = plots;
  old.cottage.pantry = pantry;
  old.cottage.offset = 1001;
  old.cottage.dragon = { level: 0, feeds: 0, startedAt: 0, warmedAt: 0, readyAt: 98000 };
  old.garden = 76111;
  const s = load(old);
  assert.equal(PLOT_COUNT, 9);
  assert.deepEqual(CROPS.map(c => c.id), [...oldSeeds, ...newSeeds]);
  assert.deepEqual(s.cottage.plots, [...plots, ...Array(6).fill(null)]);
  assert.deepEqual(s.cottage.pantry, { ...pantry, ...Object.fromEntries(newSeeds.map(id => [id, 0])) });
  assert.deepEqual(s.cottage.dragon, old.cottage.dragon);
  assert.equal(s.cottage.offset, old.cottage.offset);
  assert.equal(s.garden, old.garden);
  assert.equal(s.coins, old.coins);
  assert.deepEqual(load(s).cottage,s.cottage);
  act(s, "plant:8:melon", 25000);
  act(s, "harvest:0", 25200);
  assert.equal(s.cottage.pantry.berry, 18);
  assert.equal(s.cottage.dragon.readyAt, 93000);
  assert.equal(s.cottage.plots[8].crop, "melon");
  assert.deepEqual(s.cottage.plots[2], plots[2]);
});

test("Crop art advances at one and two thirds, matures at the actual deadline and never ages the save", () => {
  assert.equal(cropStage(null, 0), -1);
  assert.equal(cropStage(undefined, 10), -1);
  for (const { id, seconds } of CROPS) {
    const s = fresh();
    act(s, "plant:8:" + id, 9000);
    for (const watered of [false, true]) {
      if (watered) act(s,"water:8",9500);
      const plot = load(s).cottage.plots[8];
      const before = JSON.stringify(plot);
      const duration = seconds * 1000 * (watered ? 2/3 : 1);
      assert.equal(plot.readyAt - plot.plantedAt, duration);
      assert.equal(cropStage(plot, 0), 0);
      for (const stage of [1, 2, 3]) {
        const boundary = plot.plantedAt + Math.ceil(stage * duration / 3);
        assert.equal(cropStage(plot,boundary-1), stage-1, id);
        assert.equal(cropStage(plot,boundary), stage, id);
        assert.equal(plotStatus(plot,boundary).ready, stage === 3);
      }
      assert.equal(cropStage(plot, plot.readyAt + 86400000),3);
      assert.equal(JSON.stringify(plot),before);
    }
  }
});

test("Late watering can finish a ripe crop immediately, with one harvest and no early sale", () => {
  const s = fresh();
  act(s,"plant:8:melon",0);
  const t = 120000;
  reject(s,"sell:melon",t);
  reject(s,"harvest:8",t);
  act(s,"water:8",t);
  assert.equal(cropStage(s.cottage.plots[8],t),3);
  act(s,"harvest:8",t);
  reject(s,"harvest:8",t);
  assert.equal(s.cottage.pantry.melon,2);
});

test("Every crop pays its listed price for one or all; no stale resale or other inventory loss", () => {
  for (const crop of CROPS) {
    const s = fresh();
    s.cottage.pantry[crop.id] = 5;
    const pantry = { ...s.cottage.pantry };
    const coins = s.coins;
    assert.ok(Number.isInteger(crop.price) && crop.price > 0);
    act(s,"sell:" + crop.id);
    assert.deepEqual(s.cottage.pantry, { ...pantry, [crop.id]: 4 });
    assert.equal(s.coins, coins + crop.price);
    const saved = load(s);
    act(saved,"sellall:" + crop.id);
    assert.equal(saved.coins, coins + 5 * crop.price);
    assert.deepEqual(saved.cottage.pantry, { ...pantry, [crop.id]: 0 });
    reject(saved,"sell:" + crop.id);
    reject(saved,"sellall:" + crop.id);
  }
});

test("Bad market or plot inputs and full wallets cannot consume produce or a ready plant", () => {
  const s = fresh();
  for (const cmd of [
    "sell:", "sell:berry:2", "sellall:berry:1", "sellall:coins", "sell:toString",
    "sell:__proto__", "sell:constructor", "sellall:eggplant", "plant:09:corn", "plant:9:corn",
    "plant:-1:melon", "plant:8.0:carrot", "water:8:corn", "plant:8:corn:0",
  ]) reject(s,cmd,0);
  s.coins = 1e14 - 1;
  reject(s,"sellall:berry",0);
  act(s,"sell:berry",0);
  reject(s,"sell:berry",0);
  act(s,"plant:6:corn",0);
  reject(s,"harvest:6",200000);
  assert.deepEqual(load(s).cottage, s.cottage);
});

test("New ingredients have a recipe each; no use-up on missing ingredients or full gift inventory", () => {
  const used = new Set();
  for (const recipe of RECIPES.slice(3)) {
    const s = fresh();
    act(s,"warm",0);
    reject(s,"cook:" + recipe.id,1000);
    for (const [id, n] of Object.entries(recipe.needs)) {
      assert.ok(CROPS.some(c => c.id === id));
      used.add(id);
      s.cottage.pantry[id] = n;
    }
    const bag = recipe.output === "potions" ? s : s.companion.gifts;
    bag[recipe.output] = 999;
    reject(s,"cook:" + recipe.id,1000);
    bag[recipe.output] = 0;
    act(s,"cook:" + recipe.id,1000);
    assert.equal(bag[recipe.output],1);
    assert.equal(s.cottage.dragon.readyAt,112000);
    for (const id of Object.keys(recipe.needs)) assert.equal(s.cottage.pantry[id],0);
    reject(s,"cook:" + recipe.id,1000);
  }
  for (const id of newSeeds) assert.ok(used.has(id),id);
});
