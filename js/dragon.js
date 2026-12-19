// Five-stage Dragon Evolution System: progression, materials, appearance separation,
// double dash, flight stamina, dragon breath/domain, and timed Astral Dragon Avatar.
import { resolveAssetUrl, stagePortraitUrl } from "./assets150.js";

export const DRAGON_MATERIALS = Object.freeze({
  starlight: {
    id: "starlight",
    name: "星辉结晶",
    rarity: 3,
    artKey: "mat_starlight",
    art: resolveAssetUrl("mat_starlight"),
    desc: "凝结了月林星辉的紫金晶石，用于激活龙角共鸣。",
    sources: "萤火月林精英怪（月影狼/晶甲守卫/星蚀法师）、隐藏宝箱、觉醒任务、委托板",
    trackZone: 1,
    trackId: "mob",
  },
  moonscale: {
    id: "moonscale",
    name: "月华龙鳞",
    rarity: 4,
    artKey: "mat_moonscale",
    art: resolveAssetUrl("mat_moonscale"),
    desc: "流淌着潮汐与月光的古龙鳞片，蕴含御风滑翔之力。",
    sources: "风铃海湾探索与宝箱、星龙试炼、觉醒剧情第四章、天空秘境",
    trackZone: 3,
    trackId: "landmark3",
  },
  soulcore: {
    id: "soulcore",
    name: "龙魂核心",
    rarity: 5,
    artKey: "mat_soulcore",
    art: resolveAssetUrl("mat_soulcore"),
    desc: "沉星王庭深处诞生的星界龙魂结晶，可唤醒永夜星神真身。",
    sources: "沉星王庭觉醒试炼 Boss「镜渊星影」、星龙试炼、世界声音恢复奖励",
    trackZone: 2,
    trackId: "dragon",
  },
});

export const MATERIAL_IDS = Object.freeze(Object.keys(DRAGON_MATERIALS));

export const DRAGON_STAGES = Object.freeze([
  {
    id: 1,
    key: "hatchling",
    name: "初生幼龙",
    title: "铃兰白龙",
    reqLevel: 1,
    portrait: stagePortraitUrl(1),
    desc: "刚苏醒于铃兰小镇的幼年龙娘，紫瞳柔和，小巧龙翼随呼吸轻颤。",
    visualDesc: "小巧紫翼 · 柔和紫瞳 · 轻柔呼吸与自然摆尾",
    abilitiesDesc: ["基础五段剑术", "轻羽闪避", "星落与星龙·断夜"],
    cost: { starlight: 0, moonscale: 0, soulcore: 0, ore: 0, coins: 0 },
    reqQuest: null,
    reqTrial: null,
    reqHint: "初始解锁",
    bonus: { atkFlat: 0, hpFlat: 0, atkPct: 0, hpPct: 0, critRate: 0, speedPct: 0 },
    rewardPoints: 0,
    storyLine: "银白长发间的龙角尚且稚嫩，但铃声已在心底悄然回响。",
  },
  {
    id: 2,
    key: "starlight",
    name: "星辉觉醒",
    title: "星辉龙裔",
    reqLevel: 10,
    portrait: stagePortraitUrl(2),
    desc: "龙角绽放微弱星光，紫色瞳孔点亮星芒高光，龙翼浮现璀璨星尘纹理。",
    visualDesc: "星光龙角 · 星形紫瞳 · 星尘龙翼 · 金饰幻想服",
    abilitiesDesc: [
      "解锁二段闪避充能",
      "完美闪避生成星辉残影反击",
      "解锁三系天赋树（剑术 / 龙魂 / 守护）",
    ],
    cost: { starlight: 3, moonscale: 0, soulcore: 0, ore: 4, coins: 180 },
    reqQuest: "aw_ch2",
    reqTrial: "trial_starlight",
    reqHint: "达到 Lv.10，收集星辉结晶 ×3，完成觉醒初章或通过星辉试炼",
    bonus: { atkFlat: 8, hpFlat: 45, atkPct: 0.06, hpPct: 0.06, critRate: 0.04, speedPct: 0.04 },
    rewardPoints: 2,
    storyLine: "第一缕星光落在角尖，失落的星界血脉开始回应你的呼唤。",
  },
  {
    id: 3,
    key: "moonwing",
    name: "月华翼龙",
    title: "月华翼姬",
    reqLevel: 20,
    portrait: stagePortraitUrl(3),
    desc: "银发梢晕染淡紫月华，晶莹星空羽翼舒展，龙尾缀以月晶，可御风滑翔。",
    visualDesc: "淡紫渐变发梢 · 成熟幻想战服 · 晶莹星空翼 · 晶体龙尾",
    abilitiesDesc: [
      "解锁低空飞行与滑翔（独立体力机制，V 键）",
      "解锁空中突袭（飞行中普攻俯冲重击）",
      "解锁四区域天空隐藏秘境宝箱",
    ],
    cost: { starlight: 5, moonscale: 3, soulcore: 0, ore: 8, coins: 420 },
    reqQuest: "aw_ch4",
    reqTrial: "trial_moonwing",
    reqHint: "达到 Lv.20，收集星辉结晶 ×5 与月华龙鳞 ×3，完成月华觉醒节点或试炼",
    bonus: { atkFlat: 18, hpFlat: 110, atkPct: 0.12, hpPct: 0.12, critRate: 0.07, speedPct: 0.08 },
    rewardPoints: 2,
    storyLine: "月光照彻羽翼，微风托起你的脚步，铃谷的每一处高崖都向你敞开。",
  },
  {
    id: 4,
    key: "astral_princess",
    name: "星穹龙姬",
    title: "星穹龙姬",
    reqLevel: 35,
    portrait: stagePortraitUrl(4),
    desc: "紫晶龙角与星穹战甲加身，背后悬浮流转星环，星辰羽翼华丽盛放。",
    visualDesc: "紫晶龙角 · 星穹战甲 · 悬浮星环 · 星辰羽翼与动态长摆",
    abilitiesDesc: [
      "解锁龙息吐息与范围星域（G 键）",
      "四种武器被动全面星穹强化",
      "完美格挡触发龙魂反击冲击波",
    ],
    cost: { starlight: 8, moonscale: 6, soulcore: 2, ore: 14, coins: 900 },
    reqQuest: "aw_ch7",
    reqTrial: "trial_astral",
    reqHint: "达到 Lv.35，收集星辉结晶 ×8、月华龙鳞 ×6、龙魂核心 ×2，击败镜渊星影",
    bonus: { atkFlat: 32, hpFlat: 210, atkPct: 0.2, hpPct: 0.2, critRate: 0.11, speedPct: 0.12 },
    rewardPoints: 3,
    storyLine: "星环在身后缓缓旋转，你不再只是倾听钟声的旅人，而是星穹本身。",
  },
  {
    id: 5,
    key: "eternal_star",
    name: "永夜星神",
    title: "永夜星神",
    reqLevel: 50,
    portrait: stagePortraitUrl(5),
    desc: "星河龙翼铺展天幕，神圣光环与星辰深瞳辉映，可化为星界神龙降临战场。",
    visualDesc: "原创星河龙翼 · 神圣光环 · 星辰瞳孔 · 多层神装与悬浮待机",
    abilitiesDesc: [
      "解锁限时「星龙化身」（持续 10 秒，独立蓄能，X 键）",
      "化身拥有独立真龙攻击动作（星爪 / 龙尾 / 星河吐息）",
      "展开龙魂领域并解锁最终觉醒剧情",
    ],
    cost: { starlight: 12, moonscale: 10, soulcore: 5, ore: 24, coins: 1800 },
    reqQuest: "aw_ch8",
    reqTrial: "trial_eternal",
    reqHint: "达到 Lv.50，收集完整星界材料，完成《龙角下的星光》终章觉醒",
    bonus: { atkFlat: 52, hpFlat: 360, atkPct: 0.3, hpPct: 0.3, critRate: 0.16, speedPct: 0.15 },
    rewardPoints: 3,
    storyLine: "星河与长夜为你加冕，千年的守夜终于迎来崭新的黎明。",
  },
]);

export const FLY_MAX_STAMINA = 100;
export const FLY_DRAIN_PER_SEC = 18;
export const FLY_RECOVER_PER_SEC = 26;
export const FLY_MIN_TAKEOFF = 18;
export const AVATAR_BASE_DURATION = 10.0; // Within 8~12s commercial tuning range
export const AVATAR_MAX_CHARGE = 100;

export function getDragonStageDef(stageId) {
  const idx = Math.max(1, Math.min(5, Number(stageId) || 1)) - 1;
  return DRAGON_STAGES[idx];
}

export function createDragonState() {
  return {
    stage: 1,
    appearance: 1,
    unlockedAppearances: [1],
    materials: { starlight: 0, moonscale: 0, soulcore: 0 },
    trials: {},
    claimedStages: { 1: true },
    bonusPoints: 0,
    skyChests: {},
  };
}

export function sanitizeDragonState(raw, saveCtx = null) {
  const base = createDragonState();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    // Veteran save migration: preserve earned progress & grant starter materials matching existing milestones.
    if (saveCtx && typeof saveCtx === "object") {
      if (saveCtx.stage >= 5) base.materials.starlight += 1;
      if (saveCtx.stage >= 11) {
        base.materials.starlight += 2;
        base.materials.moonscale += 1;
      }
      if ((saveCtx.trial || 0) >= 1) {
        base.materials.moonscale += Math.min(4, saveCtx.trial);
        base.materials.soulcore += Math.min(2, saveCtx.trial);
      }
    }
    return base;
  }
  const stage =
    Number.isInteger(raw.stage) && raw.stage >= 1 && raw.stage <= 5
      ? raw.stage
      : 1;
  const unlockedSet = new Set([1]);
  for (let i = 1; i <= stage; i++) unlockedSet.add(i);
  if (Array.isArray(raw.unlockedAppearances)) {
    for (const v of raw.unlockedAppearances) {
      if (Number.isInteger(v) && v >= 1 && v <= 5 && v <= stage) {
        unlockedSet.add(v);
      }
    }
  }
  const unlockedAppearances = Array.from(unlockedSet).sort((a, b) => a - b);
  const appearance =
    Number.isInteger(raw.appearance) && unlockedSet.has(raw.appearance)
      ? raw.appearance
      : stage;

  const materials = { starlight: 0, moonscale: 0, soulcore: 0 };
  if (raw.materials && typeof raw.materials === "object") {
    for (const id of MATERIAL_IDS) {
      const v = raw.materials[id];
      materials[id] =
        Number.isSafeInteger(v) && v >= 0 && v <= 99999 ? v : 0;
    }
  }

  const trials = {};
  if (raw.trials && typeof raw.trials === "object" && !Array.isArray(raw.trials)) {
    for (const [k, v] of Object.entries(raw.trials)) {
      if (v === true && /^trial_[a-z]+$/.test(k)) trials[k] = true;
    }
  }

  const claimedStages = { 1: true };
  for (let i = 1; i <= stage; i++) claimedStages[i] = true;
  if (
    raw.claimedStages &&
    typeof raw.claimedStages === "object" &&
    !Array.isArray(raw.claimedStages)
  ) {
    for (const [k, v] of Object.entries(raw.claimedStages)) {
      const n = Number(k);
      if (v === true && Number.isInteger(n) && n >= 1 && n <= stage) {
        claimedStages[n] = true;
      }
    }
  }

  const skyChests = {};
  if (
    raw.skyChests &&
    typeof raw.skyChests === "object" &&
    !Array.isArray(raw.skyChests)
  ) {
    for (const [k, v] of Object.entries(raw.skyChests)) {
      if (v === true && /^sky\d+$/.test(k)) skyChests[k] = true;
    }
  }

  let expectedBonus = 0;
  for (let i = 2; i <= stage; i++) {
    if (claimedStages[i]) expectedBonus += DRAGON_STAGES[i - 1].rewardPoints;
  }

  return {
    stage,
    appearance,
    unlockedAppearances,
    materials,
    trials,
    claimedStages,
    bonusPoints:
      Number.isInteger(raw.bonusPoints) &&
      raw.bonusPoints >= 0 &&
      raw.bonusPoints <= expectedBonus + 20
        ? raw.bonusPoints
        : expectedBonus,
    skyChests,
  };
}

export function ensureDragon(s) {
  if (!s.dragon) s.dragon = createDragonState();
  return s.dragon;
}

export function grantMaterial(s, id, amount = 1) {
  if (!MATERIAL_IDS.includes(id) || !(amount > 0)) return false;
  const d = ensureDragon(s);
  d.materials[id] = Math.min(99999, (d.materials[id] || 0) + Math.floor(amount));
  return true;
}

export function completeEvolutionTrial(s, trialId) {
  const d = ensureDragon(s);
  if (!/^trial_[a-z]+$/.test(String(trialId || ""))) return false;
  d.trials[trialId] = true;
  return true;
}

export function checkEvolutionStatus(s, targetStage = null) {
  const d = ensureDragon(s);
  const nextId = targetStage ?? d.stage + 1;
  if (nextId > 5) {
    return { ok: false, maxReached: true, reason: "已达最高进化阶段「永夜星神」", missing: [] };
  }
  if (nextId !== d.stage + 1) {
    return {
      ok: false,
      reason: nextId <= d.stage ? "该阶段已完成进化" : "需先完成前置阶段进化",
      missing: [],
    };
  }
  if (d.claimedStages?.[nextId]) {
    return { ok: false, reason: "该阶段进化奖励已领取，不可重复进化", missing: [] };
  }
  const def = getDragonStageDef(nextId);
  const missing = [];

  if ((s.level || 1) < def.reqLevel) {
    missing.push({
      kind: "level",
      label: `等级 Lv.${s.level || 1}/${def.reqLevel}`,
      need: def.reqLevel,
      have: s.level || 1,
    });
  }

  // Quest/Trial requirement: either matching awakening milestone OR completed evolution trial satisfies it.
  const awStep = s.awakening?.step || 0;
  const questThresholds = {
    aw_ch2: 6,
    aw_ch4: 12,
    aw_ch7: 20,
    aw_ch8: 22,
  };
  const questMet =
    !def.reqQuest ||
    awStep >= (questThresholds[def.reqQuest] || 999) ||
    !!d.trials?.[def.reqTrial];
  if (!questMet) {
    missing.push({
      kind: "trial",
      trialId: def.reqTrial,
      label: `完成觉醒剧情进度或通过「${def.name}试炼」`,
    });
  }

  for (const matId of MATERIAL_IDS) {
    const need = def.cost[matId] || 0;
    const have = d.materials[matId] || 0;
    if (have < need) {
      missing.push({
        kind: "material",
        id: matId,
        label: `${DRAGON_MATERIALS[matId].name} ${have}/${need}`,
        have,
        need,
        sources: DRAGON_MATERIALS[matId].sources,
        trackZone: DRAGON_MATERIALS[matId].trackZone,
        trackId: DRAGON_MATERIALS[matId].trackId,
      });
    }
  }
  if ((s.ore || 0) < (def.cost.ore || 0)) {
    missing.push({
      kind: "ore",
      label: `星矿 ${s.ore || 0}/${def.cost.ore}`,
      have: s.ore || 0,
      need: def.cost.ore,
    });
  }
  if ((s.coins || 0) < (def.cost.coins || 0)) {
    missing.push({
      kind: "coins",
      label: `金币 ${s.coins || 0}/${def.cost.coins}`,
      have: s.coins || 0,
      need: def.cost.coins,
    });
  }

  return {
    ok: missing.length === 0,
    nextStage: def,
    missing,
    reason: missing.length ? "条件未满足：" + missing[0].label : "",
  };
}

export function evolveDragon(s) {
  const check = checkEvolutionStatus(s);
  if (!check.ok) return { ok: false, reason: check.reason, missing: check.missing };
  const d = ensureDragon(s);
  const def = check.nextStage;

  // Atomically consume materials & currencies
  for (const matId of MATERIAL_IDS) {
    d.materials[matId] -= def.cost[matId] || 0;
  }
  s.ore -= def.cost.ore || 0;
  s.coins -= def.cost.coins || 0;

  d.stage = def.id;
  d.claimedStages[def.id] = true;
  if (!d.unlockedAppearances.includes(def.id)) {
    d.unlockedAppearances.push(def.id);
    d.unlockedAppearances.sort((a, b) => a - b);
  }
  d.appearance = def.id;

  // One-time evolution talent point grant
  if (def.rewardPoints > 0) {
    d.bonusPoints = (d.bonusPoints || 0) + def.rewardPoints;
    s.points = (s.points || 0) + def.rewardPoints;
  }

  return {
    ok: true,
    stage: def,
    rewardPoints: def.rewardPoints,
  };
}

// Appearance switching NEVER alters combat abilities or stat bonuses.
export function setDragonAppearance(s, appearanceId) {
  const d = ensureDragon(s);
  const id = Number(appearanceId);
  if (!Number.isInteger(id) || !d.unlockedAppearances.includes(id)) {
    return { ok: false, reason: "该形态外观尚未解锁" };
  }
  d.appearance = id;
  return { ok: true, appearance: id, def: getDragonStageDef(id) };
}

export function dragonStatBonuses(s) {
  const stage = s?.dragon?.stage || 1;
  const def = getDragonStageDef(stage);
  return { ...def.bonus };
}

// Abilities depend strictly on `dragon.stage`, NEVER on `dragon.appearance`.
export function dragonAbilities(s) {
  const stage = s?.dragon?.stage || 1;
  return {
    stage,
    maxDashCharges: stage >= 2 ? 2 : 1,
    starAfterimage: stage >= 2,
    talentTreeUnlocked: stage >= 2,
    canFly: stage >= 3,
    airRaid: stage >= 3,
    skySecretsUnlocked: stage >= 3,
    dragonBreath: stage >= 4,
    starDomain: stage >= 4,
    enhancedWeaponPassive: stage >= 4,
    dragonCounter: stage >= 4,
    dragonAvatar: stage >= 5,
    dragonDomain: stage >= 5,
    avatarDuration: AVATAR_BASE_DURATION,
  };
}
