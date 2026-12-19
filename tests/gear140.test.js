import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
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
  gearArtUrl,
} from "../js/gear.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Slot id -> generated equipment icon file (neck uses eq_necklace.webp).
const EXPECTED_SLOT_ART = {
  weapon: "art/eq_weapon.webp",
  head: "art/eq_head.webp",
  body: "art/eq_body.webp",
  boots: "art/eq_boots.webp",
  neck: "art/eq_necklace.webp",
  ring: "art/eq_ring.webp",
  wings: "art/eq_wings.webp",
  soul: "art/eq_soul.webp",
};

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

test("1.5.0 Gear: every slot and all 4 weapon styles render distinct eq_*.webp <img> models with empty-slot fallback", () => {
  const s = fresh();
  const rng = seededRng(202);

  // All 4 weapon styles share eq_weapon.webp, so they must stay distinguishable
  // through the wrapper's data-style, style class, style label and colour ring.
  const weaponModels = new Set();
  const weaponMarkers = new Set();
  for (const st of styles) {
    const w = rollGear(s, { slot: "weapon", rarity: 4, name: st.name, rng });
    const html = gearModelSvg(w, 48);
    assert.ok(html.includes("<img"), "weapon model is rendered as an <img>");
    assert.ok(html.includes('class="gear-svg gear-art"'), "keeps gear-svg and adds gear-art");
    assert.ok(html.includes('src="art/eq_weapon.webp"'), "weapon uses art/eq_weapon.webp");
    assert.ok(html.includes(`data-style="${st.id}"`), `weapon style ${st.id} exposes data-style`);
    assert.ok(html.includes(`gear-style-${st.id}`), `weapon style ${st.id} exposes a style class`);
    assert.ok(html.includes(`data-style-label="${st.label}"`), `weapon style ${st.id} exposes its label`);
    assert.ok(html.includes("gear-style-gem"), "weapon style has a coloured gem marker");
    assert.ok(html.includes(`--gear-ring:${st.hue}`), "weapon style colour ring is injected");
    assert.ok(!html.includes("<svg"), "no legacy inline SVG glyph remains");
    assert.ok(
      fs.existsSync(path.join(ROOT, "art", "eq_weapon.webp")),
      "art/eq_weapon.webp exists on disk",
    );
    weaponModels.add(html);
    weaponMarkers.add(st.id);
  }
  assert.equal(weaponModels.size, 4, "all 4 weapon styles render distinct models");
  assert.equal(weaponMarkers.size, 4, "4 weapon styles expose 4 distinct data-style markers");

  // All 8 slots use their own eq_*.webp art (neck -> eq_necklace.webp); empty
  // slots reuse the same art at low opacity and keep the gear-svg-empty marker.
  const slotModels = new Set();
  for (const slot of SLOT_IDS) {
    const item = rollGear(s, { slot, rarity: 3, rng });
    const html = gearModelSvg(item, 44);
    const expected = EXPECTED_SLOT_ART[slot];
    assert.ok(expected, `expected art mapping for slot ${slot}`);
    assert.ok(html.includes(`src="${expected}"`), `${slot} uses ${expected}`);
    assert.ok(html.includes('width="44"') && html.includes('height="44"'), "size is carried on the <img>");
    assert.ok(html.includes(`data-slot="${slot}"`), `${slot} exposes its slot`);
    assert.equal(gearArtUrl(slot), expected, `gearArtUrl(${slot}) resolves to ${expected}`);
    assert.ok(fs.existsSync(path.join(ROOT, expected)), `${expected} exists on disk`);
    assert.ok(!html.includes("<svg"), "no legacy inline SVG glyph remains");
    slotModels.add(html);

    const empty = emptySlotSvg(slot, 38);
    assert.ok(empty.includes("gear-svg-empty"), "empty slot keeps the gear-svg-empty marker");
    assert.ok(empty.includes("gear-art-empty"), "empty slot wrapper is marked empty");
    assert.ok(empty.includes(`src="${expected}"`), "empty slot reuses the same eq_*.webp art");
    assert.ok(empty.includes('width="38"') && empty.includes('height="38"'), "empty size is carried on the <img>");
  }
  assert.equal(slotModels.size, GEAR_SLOTS.length, "all 8 slots render distinct models");
  assert.equal(
    new Set(SLOT_IDS.map((id) => gearArtUrl(id))).size,
    8,
    "8 distinct eq_*.webp files are referenced",
  );

  // Defensive fallbacks: null item and unknown slot still render a valid empty model.
  const nullFallback = gearModelSvg(null, 30);
  assert.ok(nullFallback.includes("gear-svg-empty") && nullFallback.includes("art/eq_weapon.webp"));
  const unknownEmpty = emptySlotSvg("unknown", 20);
  assert.ok(unknownEmpty.includes("gear-svg-empty") && unknownEmpty.includes("art/eq_weapon.webp"));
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
