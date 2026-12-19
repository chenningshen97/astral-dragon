import test from "node:test";
import assert from "node:assert/strict";
import { fresh } from "../js/story.js";
import {
  BAG_LIMIT,
  GEAR_SLOTS,
  SLOT_IDS,
  styles,
  rollGear,
  addGearToBag,
  claimMailboxItem,
  equipItem,
  toggleLock,
  saveLoadout,
  salvageValue,
  salvageBatch,
  salvageByRarity,
  listSalvageableByRarity,
  itemBaseStatDetails,
  itemAffixDetails,
  filterGear,
  gearModelSvg,
  emptySlotSvg,
} from "../js/gear.js";

function seededRng(seed = 42) {
  let x = seed >>> 0;
  return () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

test("1.4.0 Gear: BAG_LIMIT raised to 200 and overflow routes to mailbox with dynamic limit message", () => {
  assert.equal(BAG_LIMIT, 200);
  const s = fresh();
  const rng = seededRng(101);
  for (let i = 0; i < BAG_LIMIT; i++) {
    const res = addGearToBag(s, rollGear(s, { rarity: 1, rng }));
    assert.equal(res.status, "bag");
  }
  assert.equal(s.gear.bag.length, 200);

  const overflow = addGearToBag(s, rollGear(s, { rarity: 4, rng }));
  assert.equal(overflow.status, "mailbox");
  assert.equal(s.gear.mailbox.length, 1);

  const failClaim = claimMailboxItem(s, overflow.item.id);
  assert.equal(failClaim.ok, false);
  assert.match(failClaim.reason, /200\/200/);
});

test("1.4.0 Gear: every equipment slot and all 4 weapon styles generate distinct valid SVG models", () => {
  const s = fresh();
  const rng = seededRng(202);

  // Check all 4 weapon styles produce distinct SVGs
  const weaponSvgs = new Set();
  for (const st of styles) {
    const w = rollGear(s, { slot: "weapon", rarity: 4, name: st.name, rng });
    const svg = gearModelSvg(w, 48);
    assert.ok(svg.startsWith("<svg") && svg.includes("</svg>"));
    weaponSvgs.add(svg);
  }
  assert.equal(weaponSvgs.size, 4, "all 4 weapon styles should render distinct SVG models");

  // Check all 8 slots produce distinct SVGs
  const slotSvgs = new Set();
  for (const slot of SLOT_IDS) {
    const item = rollGear(s, { slot, rarity: 3, rng });
    const svg = gearModelSvg(item, 44);
    assert.ok(svg.includes("viewBox=\"0 0 64 64\""));
    slotSvgs.add(svg);
    const empty = emptySlotSvg(slot, 38);
    assert.ok(empty.includes("gear-svg-empty"));
  }
  assert.equal(slotSvgs.size, GEAR_SLOTS.length);
});

test("1.4.0 Gear: itemBaseStatDetails and itemAffixDetails accurately reflect enhance/refine scaling", () => {
  const s = fresh();
  const item = rollGear(s, { slot: "weapon", rarity: 4, rng: seededRng(303) });
  item.enhance = 5;
  item.refine = 2;

  const base = itemBaseStatDetails(item);
  assert.equal(base.length, 1);
  assert.equal(base[0].key, "atk");
  assert.equal(
    base[0].value,
    Math.round(item.base.atk * (1 + 5 * 0.12) * 10) / 10,
  );

  const affixes = itemAffixDetails(item);
  assert.equal(affixes.length, item.affixes.length);
  assert.ok(affixes.length >= 3);
  for (let i = 0; i < affixes.length; i++) {
    const expected = Math.round(item.affixes[i].val * (1 + 2 * 0.15) * 10) / 10;
    assert.equal(affixes[i].value, expected);
    assert.ok(affixes[i].text.includes(affixes[i].label));
  }
});

test("1.4.0 Gear: batch salvage & salvageByRarity sum rewards and strictly protect equipped/locked/loadout items", () => {
  const s = fresh();
  const rng = seededRng(404);
  s.coins = 0;

  const eqItem = rollGear(s, { slot: "weapon", rarity: 1, rng });
  const lockedItem = rollGear(s, { slot: "head", rarity: 1, rng });
  const loadoutItem = rollGear(s, { slot: "ring", rarity: 1, rng });
  const free1 = rollGear(s, { slot: "boots", rarity: 0, rng });
  const free2 = rollGear(s, { slot: "body", rarity: 1, rng });
  const epicFree = rollGear(s, { slot: "neck", rarity: 3, rng });

  for (const it of [eqItem, lockedItem, loadoutItem, free1, free2, epicFree]) {
    addGearToBag(s, it);
  }
  equipItem(s, loadoutItem.id);
  saveLoadout(s, 0);
  equipItem(s, eqItem.id);
  // unequip ring while loadout 0 still references loadoutItem
  s.gear.equipped.ring = null;
  toggleLock(s, lockedItem.id);

  assert.equal(listSalvageableByRarity(s, 1).length, 2);

  const expectedDust = salvageValue(free1).dust + salvageValue(free2).dust;
  const expectedCoins = salvageValue(free1).coins + salvageValue(free2).coins;

  const res = salvageByRarity(s, 1);
  assert.equal(res.ok, true);
  assert.equal(res.count, 2);
  assert.equal(res.skipped, 3);
  assert.equal(res.dust, expectedDust);
  assert.equal(res.coins, expectedCoins);
  assert.equal(s.gear.dust, expectedDust);
  assert.equal(s.coins, expectedCoins);

  // Protected items and epic item remain intact
  const remainingIds = new Set(s.gear.bag.map((i) => i.id));
  assert.ok(remainingIds.has(eqItem.id));
  assert.ok(remainingIds.has(lockedItem.id));
  assert.ok(remainingIds.has(loadoutItem.id));
  assert.ok(remainingIds.has(epicFree.id));
  assert.ok(!remainingIds.has(free1.id));
  assert.ok(!remainingIds.has(free2.id));

  // Explicit salvageBatch on epicFree + lockedItem salvages only epicFree
  const res2 = salvageBatch(s, [epicFree.id, lockedItem.id, epicFree.id]);
  assert.equal(res2.ok, true);
  assert.equal(res2.count, 1);
  assert.equal(res2.skipped, 1);
  assert.ok(!s.gear.bag.some((i) => i.id === epicFree.id));
  assert.ok(s.gear.bag.some((i) => i.id === lockedItem.id));
});

test("1.4.0 Gear: filterGear filters by slot, rarity, affix, set, onlySalvageable, and sorts cleanly", () => {
  const s = fresh();
  const rng = seededRng(505);

  const a = rollGear(s, { slot: "weapon", rarity: 4, rng });
  a.set = "starfrost";
  a.affixes = [{ key: "crit", label: "暴击", val: 6, unit: "%" }];
  a.enhance = 2;

  const b = rollGear(s, { slot: "ring", rarity: 2, rng });
  b.set = null;
  b.affixes = [{ key: "cdr", label: "冷却", val: 4, unit: "%" }];
  b.enhance = 8;

  const c = rollGear(s, { slot: "weapon", rarity: 3, rng });
  c.set = "bellheart";
  c.affixes = [{ key: "speed", label: "移速", val: 5, unit: "%" }];
  c.enhance = 1;

  for (const it of [a, b, c]) addGearToBag(s, it);
  a.locked = true;
  b.locked = false;
  c.locked = false;

  assert.equal(filterGear(s.gear.bag, { slot: "weapon" }, s).length, 2);
  assert.equal(filterGear(s.gear.bag, { rarity: 3 }, s).length, 1);
  // crit matches weapon a (sub-affix) and ring b (ring baseStat is crit)
  const critHits = filterGear(s.gear.bag, { affix: "crit" }, s);
  assert.deepEqual(
    critHits.map((i) => i.id).sort(),
    [a.id, b.id].sort(),
  );
  assert.deepEqual(
    filterGear(s.gear.bag, { affix: "cdr" }, s).map((i) => i.id),
    [b.id],
  );
  assert.equal(filterGear(s.gear.bag, { set: "any" }, s).length, 2);
  assert.deepEqual(
    filterGear(s.gear.bag, { set: "bellheart" }, s).map((i) => i.id),
    [c.id],
  );
  assert.equal(
    filterGear(s.gear.bag, { onlySalvageable: true }, s).length,
    2,
  );
  const byEnh = filterGear(s.gear.bag, { sort: "enhance" }, s);
  assert.equal(byEnh[0].id, b.id);
});
