// 8-slot × 6-rarity equipment system, sets, loadouts (by entity ID), lock/salvage protection, and overflow mailbox.

export const GEAR_SLOTS = [
  { id: "weapon", label: "武器", icon: 8, baseStat: "atk" },
  { id: "head", label: "头饰", icon: 6, baseStat: "hp" },
  { id: "body", label: "衣服", icon: 14, baseStat: "hp" },
  { id: "boots", label: "鞋子", icon: 9, baseStat: "speed" },
  { id: "neck", label: "项链", icon: 15, baseStat: "power" },
  { id: "ring", label: "戒指", icon: 0, baseStat: "crit" },
  { id: "wings", label: "龙翼", icon: 10, baseStat: "cdr" },
  { id: "soul", label: "龙魂", icon: 1, baseStat: "atk" },
];

export const SLOT_IDS = GEAR_SLOTS.map((s) => s.id);
export const SLOT_MAP = Object.fromEntries(GEAR_SLOTS.map((s) => [s.id, s]));

// 6 rarities distinguished by color + geometric shape + Chinese text badge.
export const RARITIES = [
  {
    id: 0,
    name: "普通",
    badge: "○",
    color: "#d6dce6",
    mult: 1.0,
    affixes: 1,
    dust: 2,
  },
  {
    id: 1,
    name: "精良",
    badge: "◇",
    color: "#6be59d",
    mult: 1.28,
    affixes: 1,
    dust: 5,
  },
  {
    id: 2,
    name: "稀有",
    badge: "◆",
    color: "#6ecbff",
    mult: 1.62,
    affixes: 2,
    dust: 11,
  },
  {
    id: 3,
    name: "史诗",
    badge: "★",
    color: "#cf8dff",
    mult: 2.05,
    affixes: 3,
    dust: 22,
  },
  {
    id: 4,
    name: "传说",
    badge: "✦",
    color: "#ffd86b",
    mult: 2.6,
    affixes: 4,
    dust: 45,
  },
  {
    id: 5,
    name: "神话",
    badge: "♛",
    color: "#ff7e8f",
    mult: 3.3,
    affixes: 4,
    dust: 90,
  },
];

export const SETS = {
  starfrost: {
    id: "starfrost",
    name: "星霜守夜",
    desc2: "2件：攻击 +12%",
    desc4: "4件：普攻附加冰蓝星屑追伤，剑气增宽",
  },
  moonwing: {
    id: "moonwing",
    name: "月翼逐风",
    desc2: "2件：移速 +8%，闪避冷却 -12%",
    desc4: "4件：完美闪避额外 +15 龙息，紫翼疾影",
  },
  bellheart: {
    id: "bellheart",
    name: "星钟龙魂",
    desc2: "2件：生命上限 +18%",
    desc4: "4件：星落/断夜伤害 +25%，命中回复 3% 生命",
  },
};

export const SET_IDS = Object.keys(SETS);
export const BAG_LIMIT = 200;
export const LOADOUT_COUNT = 3;

const SLOT_NAMES = {
  weapon: ["星霜短剑", "铃谷细剑", "月华龙刃", "守夜星剑"],
  head: ["铃兰发带", "星辉龙冠", "月雾额饰", "晨钟花环"],
  body: ["白铃旅裙", "星穹礼袍", "月林轻甲", "守夜长衣"],
  boots: ["风铃轻靴", "踏月长靴", "流云短靴", "星尘羽靴"],
  neck: ["星钟吊坠", "霜露项圈", "晚安铭牌", "潮汐贝链"],
  ring: ["白铃指环", "星屑戒", "月影戒", "龙瞳戒"],
  wings: ["微光龙翼", "紫晶星翼", "流岚龙羽", "断夜苍翼"],
  soul: ["初醒龙魂", "铃音星核", "月魄龙晶", "守夜圣魂"],
};

const AFFIX_POOL = [
  { key: "atk", label: "攻击", base: 2, unit: "" },
  { key: "hp", label: "生命", base: 14, unit: "" },
  { key: "crit", label: "暴击", base: 2.5, unit: "%" },
  { key: "speed", label: "移速", base: 2.0, unit: "%" },
  { key: "cdr", label: "冷却", base: 2.2, unit: "%" },
  { key: "power", label: "技伤", base: 3.5, unit: "%" },
];

export const AFFIX_META = {
  atk: { key: "atk", label: "攻击", sign: "+", unit: "" },
  hp: { key: "hp", label: "生命", sign: "+", unit: "" },
  crit: { key: "crit", label: "暴击", sign: "+", unit: "%" },
  speed: { key: "speed", label: "移速", sign: "+", unit: "%" },
  cdr: { key: "cdr", label: "冷却", sign: "-", unit: "%" },
  power: { key: "power", label: "技伤", sign: "+", unit: "%" },
};

export const AFFIX_KEYS = Object.keys(AFFIX_META);

export function formatStatValue(key, val) {
  const m = AFFIX_META[key];
  if (!m) return String(val);
  const rounded = Math.round(val * 10) / 10;
  return `${m.label} ${m.sign}${rounded}${m.unit}`;
}

export function createGearState() {
  const equipped = {};
  for (const id of SLOT_IDS) equipped[id] = null;
  return {
    bag: [],
    equipped,
    loadouts: [
      { name: "配装一", slots: { ...equipped } },
      { name: "配装二", slots: { ...equipped } },
      { name: "配装三", slots: { ...equipped } },
    ],
    mailbox: [],
    dust: 0,
    nextId: 1,
  };
}

export function sanitizeGearState(raw) {
  const base = createGearState();
  if (!raw || typeof raw !== "object") return base;
  const validItem = (it) =>
    it &&
    typeof it === "object" &&
    typeof it.id === "string" &&
    SLOT_IDS.includes(it.slot) &&
    Number.isInteger(it.rarity) &&
    it.rarity >= 0 &&
    it.rarity <= 5 &&
    typeof it.name === "string" &&
    it.base &&
    typeof it.base === "object" &&
    Array.isArray(it.affixes);

  const seen = new Set();
  const cleanItem = (it) => ({
    id: it.id,
    slot: it.slot,
    rarity: it.rarity,
    name: it.name.slice(0, 32),
    ...(it.slot === "weapon" ? { vfxStyle: weaponStyle(it).id } : {}),
    set: SET_IDS.includes(it.set) ? it.set : null,
    enhance: Number.isInteger(it.enhance)
      ? Math.min(15, Math.max(0, it.enhance))
      : 0,
    refine: Number.isInteger(it.refine)
      ? Math.min(5, Math.max(0, it.refine))
      : 0,
    locked: !!it.locked,
    base: {
      atk: Number.isFinite(it.base.atk) ? it.base.atk : 0,
      hp: Number.isFinite(it.base.hp) ? it.base.hp : 0,
      crit: Number.isFinite(it.base.crit) ? it.base.crit : 0,
      speed: Number.isFinite(it.base.speed) ? it.base.speed : 0,
      cdr: Number.isFinite(it.base.cdr) ? it.base.cdr : 0,
      power: Number.isFinite(it.base.power) ? it.base.power : 0,
    },
    affixes: it.affixes
      .filter((a) => a && typeof a.key === "string" && Number.isFinite(a.val))
      .slice(0, 4)
      .map((a) => ({ key: a.key, val: a.val })),
  });

  if (Array.isArray(raw.bag)) {
    for (const it of raw.bag) {
      if (!validItem(it) || seen.has(it.id)) continue;
      seen.add(it.id);
      if (base.bag.length < BAG_LIMIT) base.bag.push(cleanItem(it));
      else base.mailbox.push(cleanItem(it));
    }
  }
  if (Array.isArray(raw.mailbox)) {
    for (const it of raw.mailbox) {
      if (!validItem(it) || seen.has(it.id)) continue;
      seen.add(it.id);
      base.mailbox.push(cleanItem(it));
    }
  }
  const bagIds = new Set(base.bag.map((i) => i.id));
  if (raw.equipped && typeof raw.equipped === "object") {
    for (const slot of SLOT_IDS) {
      const id = raw.equipped[slot];
      if (typeof id === "string" && bagIds.has(id)) {
        const item = base.bag.find((i) => i.id === id);
        if (item && item.slot === slot) base.equipped[slot] = id;
      }
    }
  }
  if (Array.isArray(raw.loadouts)) {
    for (let i = 0; i < LOADOUT_COUNT; i++) {
      const src = raw.loadouts[i];
      if (!src || typeof src !== "object") continue;
      if (typeof src.name === "string" && src.name.trim()) {
        base.loadouts[i].name = src.name.trim().slice(0, 16);
      }
      if (src.slots && typeof src.slots === "object") {
        for (const slot of SLOT_IDS) {
          const id = src.slots[slot];
          if (typeof id === "string" && bagIds.has(id)) {
            const item = base.bag.find((it) => it.id === id);
            if (item && item.slot === slot) base.loadouts[i].slots[slot] = id;
          }
        }
      }
    }
  }
  base.dust = Number.isSafeInteger(raw.dust) && raw.dust >= 0 ? raw.dust : 0;
  base.nextId =
    Number.isSafeInteger(raw.nextId) && raw.nextId > 0
      ? raw.nextId
      : base.bag.length + base.mailbox.length + 1;
  return base;
}

export function ensureGear(s) {
  if (!s.gear || typeof s.gear !== "object") s.gear = createGearState();
  return s.gear;
}

export function itemEffectiveStats(item) {
  const enhMult = 1 + (item.enhance || 0) * 0.12;
  const refMult = 1 + (item.refine || 0) * 0.15;
  const out = { atk: 0, hp: 0, crit: 0, speed: 0, cdr: 0, power: 0 };
  for (const k of Object.keys(out)) {
    if (item.base[k]) {
      out[k] += Math.round(item.base[k] * enhMult * 10) / 10;
    }
  }
  for (const af of item.affixes || []) {
    if (af.key in out) {
      out[af.key] += Math.round(af.val * refMult * 10) / 10;
    }
  }
  return out;
}

export function itemBaseStatDetails(item) {
  const enhMult = 1 + (item.enhance || 0) * 0.12;
  const list = [];
  for (const k of AFFIX_KEYS) {
    if (item.base && item.base[k]) {
      const value = Math.round(item.base[k] * enhMult * 10) / 10;
      list.push({
        key: k,
        label: AFFIX_META[k].label,
        value,
        text: formatStatValue(k, value),
      });
    }
  }
  return list;
}

export function itemAffixDetails(item) {
  const refMult = 1 + (item.refine || 0) * 0.15;
  const list = [];
  for (const af of item.affixes || []) {
    if (!(af.key in AFFIX_META)) continue;
    const value = Math.round(af.val * refMult * 10) / 10;
    list.push({
      key: af.key,
      label: AFFIX_META[af.key].label,
      value,
      text: formatStatValue(af.key, value),
    });
  }
  return list;
}

export function itemScore(item) {
  const st = itemEffectiveStats(item);
  return Math.round(
    st.atk * 4 +
      st.hp * 0.45 +
      st.crit * 3.5 +
      st.speed * 2.5 +
      st.cdr * 3 +
      st.power * 2.8 +
      item.rarity * 12,
  );
}

export function rollGear(s, opts = {}) {
  const g = ensureGear(s);
  const rand = opts.rng || Math.random;
  const slot =
    opts.slot && SLOT_IDS.includes(opts.slot)
      ? opts.slot
      : SLOT_IDS[Math.floor(rand() * SLOT_IDS.length)];

  let rarity = opts.rarity;
  if (!Number.isInteger(rarity)) {
    const roll = rand();
    const minR = opts.minRarity || 0;
    const bonus = opts.tierBonus || 0;
    const p = Math.min(0.999, roll + bonus);
    rarity =
      p > 0.985
        ? 5
        : p > 0.92
          ? 4
          : p > 0.78
            ? 3
            : p > 0.54
              ? 2
              : p > 0.25
                ? 1
                : 0;
    rarity = Math.max(minR, Math.min(5, rarity));
  }

  const rDef = RARITIES[rarity];
  const levelScale = 1 + Math.min(20, (s.level || 1) - 1) * 0.08;
  const names = SLOT_NAMES[slot];
  const name =
    opts.name ||
    names[Math.min(names.length - 1, Math.floor(rarity / 1.5))] +
      (rarity >= 4 ? "·极" : "");

  const base = { atk: 0, hp: 0, crit: 0, speed: 0, cdr: 0, power: 0 };
  const mainKey = SLOT_MAP[slot].baseStat;
  const baseAmt = {
    atk: 4,
    hp: 26,
    crit: 3.5,
    speed: 3.5,
    cdr: 3.2,
    power: 5.5,
  }[mainKey];
  base[mainKey] =
    Math.round(baseAmt * rDef.mult * levelScale * (0.9 + rand() * 0.22) * 10) /
    10;

  const affixes = [];
  const pool = AFFIX_POOL.slice();
  for (let i = 0; i < rDef.affixes && pool.length; i++) {
    const idx = Math.floor(rand() * pool.length);
    const pick = pool.splice(idx, 1)[0];
    const val =
      Math.round(pick.base * rDef.mult * (0.85 + rand() * 0.35) * 10) / 10;
    affixes.push({ key: pick.key, val });
  }

  let set = opts.set || null;
  if (!set && rarity >= 2 && (opts.forceSet || rand() < 0.55 + rarity * 0.08)) {
    set = SET_IDS[Math.floor(rand() * SET_IDS.length)];
  }

  const id = "g_" + g.nextId++;
  return {
    id,
    slot,
    rarity,
    name,
    ...(slot === "weapon"
      ? { vfxStyle: weaponStyle({ name, vfxStyle: opts.vfxStyle }).id }
      : {}),
    set,
    enhance: 0,
    refine: 0,
    locked: rarity >= 4,
    base,
    affixes,
  };
}

export function addGearToBag(s, item) {
  const g = ensureGear(s);
  if (
    g.bag.some((i) => i.id === item.id) ||
    g.mailbox.some((i) => i.id === item.id)
  ) {
    return { status: "duplicate", item };
  }
  if (g.bag.length < BAG_LIMIT) {
    g.bag.push(item);
    return { status: "bag", item };
  }
  g.mailbox.push(item);
  return { status: "mailbox", item };
}

export function claimMailboxItem(s, id) {
  const g = ensureGear(s);
  if (g.bag.length >= BAG_LIMIT)
    return { ok: false, reason: `行囊已满（${BAG_LIMIT}/${BAG_LIMIT}）` };
  const idx = g.mailbox.findIndex((i) => i.id === id);
  if (idx < 0) return { ok: false, reason: "待领取记录不存在" };
  const [item] = g.mailbox.splice(idx, 1);
  if (!g.bag.some((i) => i.id === item.id)) g.bag.push(item);
  return { ok: true, item };
}

export function findGear(s, id) {
  const g = ensureGear(s);
  return g.bag.find((i) => i.id === id) || null;
}

export function isEquipped(s, id) {
  const g = ensureGear(s);
  return Object.values(g.equipped).includes(id);
}

export function referencedByLoadouts(s, id) {
  const g = ensureGear(s);
  const hit = [];
  g.loadouts.forEach((l, i) => {
    if (Object.values(l.slots).includes(id)) hit.push(i);
  });
  return hit;
}

export function equipItem(s, id) {
  const g = ensureGear(s);
  const item = findGear(s, id);
  if (!item) return false;
  g.equipped[item.slot] = item.id;
  return true;
}

export function unequipSlot(s, slot) {
  const g = ensureGear(s);
  if (!SLOT_IDS.includes(slot)) return false;
  g.equipped[slot] = null;
  return true;
}

export function toggleLock(s, id) {
  const item = findGear(s, id);
  if (!item) return false;
  item.locked = !item.locked;
  return item.locked;
}

export function enhanceCost(item) {
  const lv = item.enhance || 0;
  return {
    coins: Math.round((30 + lv * 26) * (1 + item.rarity * 0.2)),
    ore: lv >= 3 ? Math.floor(lv / 2) : 0,
  };
}

export function enhanceItem(s, id) {
  const item = findGear(s, id);
  if (!item || item.enhance >= 15) return { ok: false, reason: "已强化至满级" };
  const cost = enhanceCost(item);
  if (s.coins < cost.coins || s.ore < cost.ore)
    return { ok: false, reason: "金币或星矿不足" };
  s.coins -= cost.coins;
  s.ore -= cost.ore;
  item.enhance++;
  return { ok: true, item };
}

export function refineCost(item) {
  const lv = item.refine || 0;
  return {
    dust: 8 + lv * 10 + item.rarity * 4,
    coins: 40 + lv * 35,
  };
}

export function refineItem(s, id) {
  const g = ensureGear(s);
  const item = findGear(s, id);
  if (!item || item.refine >= 5) return { ok: false, reason: "已精炼至满阶" };
  const cost = refineCost(item);
  if (g.dust < cost.dust || s.coins < cost.coins)
    return { ok: false, reason: "星尘或金币不足" };
  g.dust -= cost.dust;
  s.coins -= cost.coins;
  item.refine++;
  return { ok: true, item };
}

export function canSalvage(s, id) {
  const item = findGear(s, id);
  if (!item) return { ok: false, reason: "装备不存在" };
  if (isEquipped(s, id)) return { ok: false, reason: "已穿戴的装备不可分解" };
  if (item.locked) return { ok: false, reason: "已锁定的装备不可分解" };
  const refs = referencedByLoadouts(s, id);
  if (refs.length)
    return {
      ok: false,
      reason: `已被配装方案（${refs.map((i) => i + 1).join("/")}）引用，不可分解`,
    };
  return { ok: true };
}

export function salvageValue(item) {
  const r = RARITIES[item?.rarity] || RARITIES[0];
  const enh = item?.enhance || 0;
  return {
    dust: r.dust + enh * 2,
    coins: 15 + (item?.rarity || 0) * 18 + enh * 10,
  };
}

export function salvageItem(s, id) {
  const check = canSalvage(s, id);
  if (!check.ok) return check;
  const g = ensureGear(s);
  const idx = g.bag.findIndex((i) => i.id === id);
  const [item] = g.bag.splice(idx, 1);
  const { dust: dustGain, coins: coinGain } = salvageValue(item);
  g.dust += dustGain;
  s.coins += coinGain;
  return { ok: true, dust: dustGain, coins: coinGain, item };
}

export function listSalvageableByRarity(s, maxRarity) {
  const g = ensureGear(s);
  const cap = Number.isInteger(maxRarity) ? maxRarity : 0;
  return g.bag.filter(
    (item) => item.rarity <= cap && canSalvage(s, item.id).ok,
  );
}

export function salvageBatch(s, ids = []) {
  ensureGear(s);
  const seen = new Set();
  const salvaged = [];
  let skipped = 0;
  let dust = 0;
  let coins = 0;
  for (const id of ids) {
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const r = salvageItem(s, id);
    if (r.ok) {
      salvaged.push(id);
      dust += r.dust;
      coins += r.coins;
    } else {
      skipped++;
    }
  }
  if (!salvaged.length) {
    return {
      ok: false,
      count: 0,
      skipped,
      dust: 0,
      coins: 0,
      ids: [],
      reason: skipped ? "所选装备均已受保护（已穿戴/锁定/配装引用）" : "没有可分解的装备",
    };
  }
  return {
    ok: true,
    count: salvaged.length,
    skipped,
    dust,
    coins,
    ids: salvaged,
  };
}

export function salvageByRarity(s, maxRarity) {
  const g = ensureGear(s);
  const cap = Number.isInteger(maxRarity) ? maxRarity : 0;
  const candidates = g.bag.filter((i) => i.rarity <= cap).map((i) => i.id);
  return salvageBatch(s, candidates);
}

export function filterGear(items = [], criteria = {}, s = null) {
  const slot = criteria.slot || "all";
  const rarity =
    criteria.rarity === "all" || criteria.rarity === undefined || criteria.rarity === null
      ? "all"
      : Number(criteria.rarity);
  const affix = criteria.affix || "all";
  const setFilter = criteria.set || "all";
  const onlySalvageable = Boolean(criteria.onlySalvageable);
  const sort = criteria.sort || "rarity";

  const filtered = items.filter((item) => {
    if (slot !== "all" && item.slot !== slot) return false;
    if (rarity !== "all" && item.rarity !== rarity) return false;
    if (affix !== "all") {
      const hasAffix = (item.affixes || []).some((a) => a.key === affix);
      const hasBase = Boolean(item.base && item.base[affix] > 0);
      if (!hasAffix && !hasBase) return false;
    }
    if (setFilter === "any") {
      if (!item.set) return false;
    } else if (setFilter !== "all") {
      if (item.set !== setFilter) return false;
    }
    if (onlySalvageable && s && !canSalvage(s, item.id).ok) return false;
    return true;
  });

  filtered.sort((a, b) => {
    if (sort === "score") {
      return (
        itemScore(b) - itemScore(a) ||
        b.rarity - a.rarity ||
        (b.enhance || 0) - (a.enhance || 0)
      );
    }
    if (sort === "enhance") {
      return (
        (b.enhance || 0) - (a.enhance || 0) ||
        b.rarity - a.rarity ||
        itemScore(b) - itemScore(a)
      );
    }
    return (
      b.rarity - a.rarity ||
      (b.enhance || 0) - (a.enhance || 0) ||
      itemScore(b) - itemScore(a)
    );
  });

  return filtered;
}

export function saveLoadout(s, index) {
  const g = ensureGear(s);
  if (index < 0 || index >= LOADOUT_COUNT) return false;
  // Reference the exact same entity IDs — never clone or duplicate equipment objects.
  g.loadouts[index].slots = { ...g.equipped };
  return true;
}

export function applyLoadout(s, index) {
  const g = ensureGear(s);
  if (index < 0 || index >= LOADOUT_COUNT) return false;
  const slots = g.loadouts[index].slots;
  const bagIds = new Set(g.bag.map((i) => i.id));
  for (const slot of SLOT_IDS) {
    const id = slots[slot];
    g.equipped[slot] = id && bagIds.has(id) ? id : null;
  }
  return true;
}

export function compareItem(s, item) {
  const g = ensureGear(s);
  const curId = g.equipped[item.slot];
  const cur = curId ? findGear(s, curId) : null;
  const nextSt = itemEffectiveStats(item);
  const curSt = cur
    ? itemEffectiveStats(cur)
    : { atk: 0, hp: 0, crit: 0, speed: 0, cdr: 0, power: 0 };
  const diff = {};
  for (const k of Object.keys(nextSt)) {
    diff[k] = Math.round((nextSt[k] - curSt[k]) * 10) / 10;
  }
  diff.score = itemScore(item) - (cur ? itemScore(cur) : 0);
  return { current: cur, diff };
}

export function gearBonuses(s) {
  const out = {
    atkFlat: 0,
    atkPct: 0,
    hpFlat: 0,
    hpPct: 0,
    critRate: 0,
    speedPct: 0,
    cdrPct: 0,
    skillPowerPct: 0,
    setCounts: {},
    activeSets: [],
    starfrost4: false,
    moonwing4: false,
    bellheart4: false,
  };
  if (!s?.gear?.equipped) return out;
  const g = s.gear;
  for (const slot of SLOT_IDS) {
    const id = g.equipped[slot];
    if (!id) continue;
    const item = g.bag.find((i) => i.id === id);
    if (!item) continue;
    const st = itemEffectiveStats(item);
    out.atkFlat += st.atk;
    out.hpFlat += st.hp;
    out.critRate += st.crit / 100;
    out.speedPct += st.speed / 100;
    out.cdrPct += st.cdr / 100;
    out.skillPowerPct += st.power / 100;
    if (item.set) out.setCounts[item.set] = (out.setCounts[item.set] || 0) + 1;
  }
  if ((out.setCounts.starfrost || 0) >= 2) {
    out.atkPct += 0.12;
    out.activeSets.push("starfrost:2");
  }
  if ((out.setCounts.starfrost || 0) >= 4) {
    out.starfrost4 = true;
    out.activeSets.push("starfrost:4");
  }
  if ((out.setCounts.moonwing || 0) >= 2) {
    out.speedPct += 0.08;
    out.cdrPct += 0.12;
    out.activeSets.push("moonwing:2");
  }
  if ((out.setCounts.moonwing || 0) >= 4) {
    out.moonwing4 = true;
    out.activeSets.push("moonwing:4");
  }
  if ((out.setCounts.bellheart || 0) >= 2) {
    out.hpPct += 0.18;
    out.activeSets.push("bellheart:2");
  }
  if ((out.setCounts.bellheart || 0) >= 4) {
    out.skillPowerPct += 0.25;
    out.bellheart4 = true;
    out.activeSets.push("bellheart:4");
  }
  out.cdrPct = Math.min(0.45, out.cdrPct);
  out.speedPct = Math.min(0.35, out.speedPct);
  out.critRate = Math.min(0.65, out.critRate);
  return out;
}

export const styles = [
  {
    id: "frost",
    name: SLOT_NAMES.weapon[0],
    label: "碎冰菱光",
    hue: "#6cdfff",
    edge: "#dbfbff",
    passiveTitle: "寒霜碎冰（控场流）",
    passiveDesc:
      "普攻叠1层寒霜（4秒，上限5层），满层冻结普通怪1.5秒（Boss触发寒霜破韧）；重击引爆冻结造成范围碎冰伤害。",
    controlHint: "连斩叠满5层寒霜后，用五段重击或暴击/技能触发碎冰爆炸。",
  },
  {
    id: "bell",
    name: SLOT_NAMES.weapon[1],
    label: "铃音飞花",
    hue: "#60f5cf",
    edge: "#ffdcf1",
    passiveTitle: "铃舞残影（高速连击流）",
    passiveDesc:
      "普攻提速20%；精准衔接触发残影追击，连续3次精准衔接进入5秒「铃舞」（再提速并附加穿刺）；完美闪避赠1次精准衔接。",
    controlHint: "长按连斩，在剑钮亮起金边时轻点衔接节奏；闪避后接普攻必触发精准衔接。",
  },
  {
    id: "flame",
    name: SLOT_NAMES.weapon[2],
    label: "龙焰双月",
    hue: "#ffb443",
    edge: "#e582ff",
    passiveTitle: "龙焰蓄斩（蓄力爆发流）",
    passiveDesc:
      "普攻自带强力击退；蓄力0.35/0.75/1.2秒释放三阶龙焰剑气并附加持续燃烧，满蓄附带地面裂痕与爆裂冲击。",
    controlHint: "手机端按住普攻键向上拖动蓄力；电脑端按住 L 键蓄力，蓄力中可慢移或闪避取消。",
  },
  {
    id: "night",
    name: SLOT_NAMES.weapon[3],
    label: "星轨雷隙",
    hue: "#6086ff",
    edge: "#eceeff",
    passiveTitle: "悬浮星剑（魔剑召唤流）",
    passiveDesc:
      "普攻命中积攒环绕悬浮星剑（最多6把），完美格挡立即+2把；打出第五段攻击齐射全部星剑自动追敌。",
    controlHint: "普攻或星辉护盾完美格挡积攒星剑，打出五段终结斩发射追击星剑。",
  },
];
export function weaponStyle(item) {
  return (
    styles.find((w) => w.id === item?.vfxStyle) ||
    styles.find((w) => item?.name?.startsWith(w.name)) ||
    styles[0]
  );
}

const tiers = RARITIES.map(({ id: r }) =>
  Object.freeze({
    rank: r,
    width: 5 + r * 1.6,
    scale: 0.88 + 0.052 * r,
    sparks: 3 + 3 * r,
    layers: r < 2 ? 1 : r < 5 ? 2 : 3,
    ghosts: r < 3 ? 0 : r === 5 ? 3 : 1,
    shock: r >= 3,
    sigil: r >= 4,
    aurora: r === 5,
  }),
);
export function weaponTier(rank) {
  return tiers[rank] || tiers[0];
}

const SET_ACCENTS = {
  starfrost: "#7ee8ff",
  moonwing: "#76f6d4",
  bellheart: "#ffd878",
};

function slotGlyph(slot, primary, secondary, weaponId = "frost") {
  if (slot === "weapon") {
    if (weaponId === "bell") {
      return `
        <path d="M16 48 L49 15 L52 12 L48 16" stroke="${secondary}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M19 45 L51 13 L47 21 L23 45 Z" fill="${primary}" stroke="${secondary}" stroke-width="1.2"/>
        <path d="M14 42 C18 37, 26 45, 22 50 C18 53, 12 47, 14 42 Z" fill="none" stroke="${secondary}" stroke-width="2"/>
        <circle cx="15" cy="49" r="3" fill="${primary}" stroke="#fff6df" stroke-width="1.2"/>
        <path d="M29 36 C33 34, 36 37, 34 41" fill="none" stroke="#ffdcf1" stroke-width="1.5" stroke-linecap="round"/>
      `;
    }
    if (weaponId === "flame") {
      return `
        <path d="M16 49 C24 39, 36 22, 51 11 C49 23, 41 34, 26 46 Z" fill="${primary}" stroke="${secondary}" stroke-width="1.5"/>
        <path d="M26 39 C35 30, 42 22, 47 16" stroke="#fff4cc" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path d="M15 39 L26 49 L22 52 L12 43 Z" fill="${secondary}" stroke="#fff0c4" stroke-width="1"/>
        <path d="M14 49 L9 54" stroke="#f7cf86" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="19" cy="44" r="2.6" fill="#fff2b2"/>
      `;
    }
    if (weaponId === "night") {
      return `
        <path d="M18 47 L49 12 L52 15 L22 50 Z" fill="${primary}" stroke="${secondary}" stroke-width="1.5"/>
        <path d="M24 41 L46 17" stroke="#eef4ff" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M13 40 L25 52 L22 54 L11 43 Z" fill="#2c3e78" stroke="${secondary}" stroke-width="1.3"/>
        <path d="M15 49 L10 54" stroke="${secondary}" stroke-width="3" stroke-linecap="round"/>
        <path d="M40 16 L42 12 L44 16 L48 18 L44 20 L42 24 L40 20 L36 18 Z" fill="#fff5cc"/>
      `;
    }
    // frost dagger
    return `
      <path d="M21 44 L48 13 L51 16 L26 48 Z" fill="${primary}" stroke="${secondary}" stroke-width="1.4"/>
      <path d="M26 39 L46 17" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M16 38 L28 49 L25 52 L13 41 Z" fill="#1e4469" stroke="${secondary}" stroke-width="1.3"/>
      <path d="M17 47 L11 53" stroke="#d8f6ff" stroke-width="3" stroke-linecap="round"/>
      <polygon points="36,15 39,19 36,23 33,19" fill="#e6fbff" opacity="0.9"/>
    `;
  }
  if (slot === "head") {
    return `
      <path d="M12 40 C15 26, 24 22, 32 28 C40 22, 49 26, 52 40 C44 45, 20 45, 12 40 Z" fill="${primary}" stroke="${secondary}" stroke-width="1.6"/>
      <path d="M18 28 L14 15 L25 24 M46 28 L50 15 L39 24" fill="${secondary}" stroke="#fff5d8" stroke-width="1.2"/>
      <polygon points="32,20 37,29 32,37 27,29" fill="#fff7dc" stroke="${primary}" stroke-width="1.2"/>
    `;
  }
  if (slot === "body") {
    return `
      <path d="M21 14 L27 19 L37 19 L43 14 L51 22 L45 30 L47 50 L17 50 L19 30 L13 22 Z" fill="${primary}" stroke="${secondary}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M27 19 L32 32 L37 19" fill="none" stroke="#fff6db" stroke-width="1.6"/>
      <path d="M23 36 L41 36" stroke="${secondary}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="32" cy="27" r="3" fill="#fff4c8"/>
    `;
  }
  if (slot === "boots") {
    return `
      <path d="M22 16 L36 16 L37 36 L49 41 C52 43, 52 48, 47 49 L19 49 L21 36 Z" fill="${primary}" stroke="${secondary}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M19 44 L49 44" stroke="#fff4d0" stroke-width="1.5"/>
      <path d="M20 22 L12 18 L17 26 L11 26 L19 30" fill="${secondary}" stroke="#fff7df" stroke-width="1"/>
    `;
  }
  if (slot === "neck") {
    return `
      <path d="M15 17 C17 31, 24 37, 32 37 C40 37, 47 31, 49 17" fill="none" stroke="${secondary}" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="32" cy="38" r="3" fill="#fff4cc"/>
      <polygon points="32,39 40,48 32,55 24,48" fill="${primary}" stroke="${secondary}" stroke-width="1.5"/>
      <polygon points="32,42 35,48 32,52 29,48" fill="#ffffff" opacity="0.85"/>
    `;
  }
  if (slot === "ring") {
    return `
      <ellipse cx="32" cy="36" rx="15" ry="13" fill="none" stroke="${secondary}" stroke-width="4.2"/>
      <ellipse cx="32" cy="36" rx="15" ry="13" fill="none" stroke="#fff6db" stroke-width="1.2" opacity="0.8"/>
      <polygon points="32,12 40,21 32,29 24,21" fill="${primary}" stroke="#fff7de" stroke-width="1.4"/>
      <polygon points="32,15 36,21 32,25 28,21" fill="#ffffff" opacity="0.8"/>
    `;
  }
  if (slot === "wings") {
    return `
      <path d="M31 37 C23 22, 13 15, 9 18 C11 27, 13 33, 18 39 C14 40, 12 44, 15 47 C22 47, 27 43, 31 39 Z" fill="${primary}" stroke="${secondary}" stroke-width="1.4"/>
      <path d="M33 37 C41 22, 51 15, 55 18 C53 27, 51 33, 46 39 C50 40, 52 44, 49 47 C42 47, 37 43, 33 39 Z" fill="${primary}" stroke="${secondary}" stroke-width="1.4"/>
      <circle cx="32" cy="37" r="4" fill="#fff4cf" stroke="${secondary}" stroke-width="1.3"/>
    `;
  }
  // soul
  return `
    <ellipse cx="32" cy="32" rx="22" ry="9" transform="rotate(-28 32 32)" fill="none" stroke="${secondary}" stroke-width="1.7" opacity="0.9"/>
    <ellipse cx="32" cy="32" rx="22" ry="9" transform="rotate(28 32 32)" fill="none" stroke="${primary}" stroke-width="1.7" opacity="0.9"/>
    <circle cx="32" cy="32" r="10.5" fill="${primary}" stroke="#fff7de" stroke-width="1.6"/>
    <path d="M32 23 L34.5 29.5 L41 32 L34.5 34.5 L32 41 L29.5 34.5 L23 32 L29.5 29.5 Z" fill="#fff9e6"/>
  `;
}

export function gearModelSvg(item, size = 44) {
  if (!item) return emptySlotSvg("weapon", size);
  const rDef = RARITIES[item.rarity] || RARITIES[0];
  const st = item.slot === "weapon" ? weaponStyle(item) : null;
  const primary = st ? st.hue : rDef.color;
  const secondary = st
    ? st.edge
    : item.set && SET_ACCENTS[item.set]
      ? SET_ACCENTS[item.set]
      : "#fff0c8";
  const aura =
    item.rarity >= 4
      ? `<circle cx="32" cy="32" r="27" fill="none" stroke="${rDef.color}" stroke-width="1.4" stroke-dasharray="4 3" opacity="0.72"/>`
      : "";
  const sparkles =
    item.rarity >= 3
      ? `<circle cx="13" cy="14" r="1.8" fill="#fff7d6"/><circle cx="51" cy="50" r="1.6" fill="${secondary}"/>`
      : "";
  const mythCrown =
    item.rarity >= 5
      ? `<path d="M24 9 L28 5 L32 8 L36 5 L40 9" fill="none" stroke="#ffe58f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`
      : "";
  return `<svg class="gear-svg" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
    <rect x="3" y="3" width="58" height="58" rx="13" fill="#0f1c33" stroke="${rDef.color}" stroke-width="${item.rarity >= 4 ? 2.2 : 1.5}"/>
    <circle cx="32" cy="32" r="22" fill="${rDef.color}" opacity="${0.1 + item.rarity * 0.035}"/>
    ${aura}
    ${slotGlyph(item.slot, primary, secondary, st ? st.id : "frost")}
    ${sparkles}
    ${mythCrown}
  </svg>`;
}

export function emptySlotSvg(slotId, size = 38) {
  return `<svg class="gear-svg gear-svg-empty" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
    <rect x="3" y="3" width="58" height="58" rx="13" fill="#0d172b" stroke="#6f85a6" stroke-width="1.3" stroke-dasharray="4 3"/>
    <g opacity="0.34">${slotGlyph(slotId, "#8da2c2", "#c8d7ee", "frost")}</g>
  </svg>`;
}
