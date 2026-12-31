// 1.5.5「深渊觉醒」Centralized Monster Scaling, World Difficulty & Elite Affix System.
// All monster attributes are computed once at spawn and locked (never recalculated mid-fight).

export const DIFFICULTY_IDS = Object.freeze(["casual", "adventure", "hard", "nightmare"]);
export const DEFAULT_DIFFICULTY = "hard";

export const WORLD_DIFFICULTIES = Object.freeze({
  casual: Object.freeze({
    id: "casual",
    name: "休闲",
    desc: "轻松体验剧情与养成，适合初次上手动作战斗",
    hpMult: 0.75,
    atkMult: 0.7,
    rewardMult: 0.85,
    poiseMult: 0.88,
    cadenceMult: 1.08,
    eliteChance: 0.1,
    nightmareAI: false,
  }),
  adventure: Object.freeze({
    id: "adventure",
    name: "冒险",
    desc: "标准成长与攻防节奏，兼顾探索流畅度与连招操作",
    hpMult: 1.0,
    atkMult: 1.0,
    rewardMult: 1.0,
    poiseMult: 1.0,
    cadenceMult: 1.0,
    eliteChance: 0.13,
    nightmareAI: false,
  }),
  hard: Object.freeze({
    id: "hard",
    name: "困难",
    desc: "默认推荐：充分施展五连斩、挑空追击、星反与破韧处决",
    hpMult: 1.35,
    atkMult: 1.2,
    rewardMult: 1.35,
    poiseMult: 1.1,
    cadenceMult: 0.94,
    eliteChance: 0.15,
    nightmareAI: false,
  }),
  nightmare: Object.freeze({
    id: "nightmare",
    name: "噩梦",
    desc: "深渊极限挑战：更强敌人连携与高频技能组合，丰厚高阶奖励",
    hpMult: 1.75,
    atkMult: 1.4,
    rewardMult: 1.7,
    poiseMult: 1.24,
    cadenceMult: 0.84,
    eliteChance: 0.22,
    nightmareAI: true,
  }),
});

export function getDifficultyPreset(id) {
  return WORLD_DIFFICULTIES[id] || WORLD_DIFFICULTIES[DEFAULT_DIFFICULTY];
}

// Base monster roles, names, referenceAtk HP multipliers (Adventure 1.0x baseline)
// and referenceHp damage ratios (Adventure 1.0x baseline — fixed numeric damage, never % HP).
export const MOB_PROFILES = Object.freeze({
  0: Object.freeze({
    type: 0,
    name: "梦魇史莱姆",
    tier: "normal",
    hpMult: 7.8, // 6.5 ~ 8x
    dmgRatio: 0.068, // Hard (1.2x) -> ~6.2%~8.2% max HP
    basePoise: 0,
    baseXp: 18,
    baseCoins: 14,
  }),
  1: Object.freeze({
    type: 1,
    name: "梦魇幽灵",
    tier: "normal",
    hpMult: 8.8, // 7 ~ 9x
    dmgRatio: 0.074, // Hard (1.2x) -> ~6.8%~8.8% max HP
    basePoise: 0,
    baseXp: 24,
    baseCoins: 20,
  }),
  2: Object.freeze({
    type: 2,
    name: "梦魇重影",
    tier: "elite",
    hpMult: 17.8, // 14 ~ 18x
    dmgRatio: 0.118, // Hard (1.2x) -> ~11%~14.5% max HP
    basePoise: 64,
    baseXp: 36,
    baseCoins: 26,
  }),
  3: Object.freeze({
    type: 3,
    name: "噬音星龙",
    tier: "boss",
    hpMult: 310, // Story Boss calibrated for 60~90s
    dmgRatio: 0.175, // Hard (1.2x) -> ~15%~19% normal, ~28%~35% heavy, ~45%~54% finisher
    basePoise: 135,
    baseXp: 130,
    baseCoins: 180,
  }),
  4: Object.freeze({
    type: 4,
    name: "月影狼",
    tier: "normal",
    hpMult: 11.6, // 9 ~ 12x
    dmgRatio: 0.084, // Hard (1.2x) -> ~7.5%~9.2% max HP
    basePoise: 52,
    baseXp: 32,
    baseCoins: 24,
  }),
  5: Object.freeze({
    type: 5,
    name: "晶甲守卫",
    tier: "elite",
    hpMult: 23.5, // 18 ~ 24x
    dmgRatio: 0.132, // Hard (1.2x) -> ~12%~16% max HP
    basePoise: 74,
    baseXp: 42,
    baseCoins: 32,
  }),
  6: Object.freeze({
    type: 6,
    name: "星蚀法师",
    tier: "normal",
    hpMult: 10.6, // 8 ~ 11x
    dmgRatio: 0.078, // Hard (1.2x) -> ~7%~9% max HP
    basePoise: 54,
    baseXp: 38,
    baseCoins: 28,
  }),
  7: Object.freeze({
    type: 7,
    name: "噬音星核",
    tier: "core",
    hpMult: 14.0,
    dmgRatio: 0,
    basePoise: 0,
    baseXp: 0,
    baseCoins: 0,
  }),
  8: Object.freeze({
    type: 8,
    name: "镜渊星影",
    tier: "boss",
    hpMult: 435, // Awakening Boss calibrated for 90~150s
    dmgRatio: 0.182,
    basePoise: 120,
    baseXp: 220,
    baseCoins: 280,
  }),
  9: Object.freeze({
    type: 9,
    name: "星庭木桩",
    tier: "dummy",
    hpMult: 9999,
    dmgRatio: 0,
    basePoise: 85,
    baseXp: 0,
    baseCoins: 0,
  }),
});

// Elite mutation system (Lv.8+ wild normal mobs, 15% default chance, 1~2 affixes).
export const ELITE_MIN_LEVEL = 8;
export const ELITE_AFFIX_IDS = Object.freeze([
  "frenzy",
  "ironclad",
  "thunder",
  "frostbite",
  "split",
  "starfire",
]);

export const ELITE_AFFIXES = Object.freeze({
  frenzy: Object.freeze({
    id: "frenzy",
    name: "狂暴",
    icon: "⚡",
    color: "#ff5c72",
    desc: "低血量时攻击速度与移速大幅加快",
  }),
  ironclad: Object.freeze({
    id: "ironclad",
    name: "坚甲",
    icon: "🛡",
    color: "#ffd06b",
    desc: "韧性上限提升，更耐轻击打断",
  }),
  thunder: Object.freeze({
    id: "thunder",
    name: "雷鸣",
    icon: "✦",
    color: "#a28cff",
    desc: "攻击时在目标位置落下延迟星雷",
  }),
  frostbite: Object.freeze({
    id: "frostbite",
    name: "冰霜",
    icon: "❄",
    color: "#7be8ff",
    desc: "命中后使主角短暂减速",
  }),
  split: Object.freeze({
    id: "split",
    name: "分裂",
    icon: "❖",
    color: "#7effc6",
    desc: "倒下时分裂为两只弱化分身（不再变异或重复发奖）",
  }),
  starfire: Object.freeze({
    id: "starfire",
    name: "星火",
    icon: "🔥",
    color: "#ff9b42",
    desc: "移动路径留下短暂燃烧星火区域",
  }),
});

// Novice protection ramp: gentle for Lv.1~4 novice tutorial, full scaling from Lv.5 onward.
export function noviceScale(level) {
  const lv = Math.max(1, Number(level) || 1);
  if (lv >= 5) return 1.0;
  return [0.36, 0.46, 0.62, 0.8][lv - 1];
}

export function noviceDmgScale(level) {
  const lv = Math.max(1, Number(level) || 1);
  if (lv >= 5) return 1.0;
  return 0.62 + (lv - 1) * 0.095; // Lv.1=0.62 -> Lv.5=1.0
}

// Primary growth anchor: level-driven with 45% damped gear/talent contribution.
// Better gear ALWAYS outpaces monster HP growth so progression feels rewarding.
export function computeLevelAtk(level) {
  const lv = Math.max(1, Number(level) || 1);
  return 16 + 3 * (lv - 1);
}

export function computeReferenceAtk(level, actualAtk) {
  const lvAtk = computeLevelAtk(level);
  const atk = Math.max(lvAtk, Number(actualAtk) || lvAtk);
  return lvAtk + (atk - lvAtk) * 0.45;
}

export function computeLevelHp(level) {
  const lv = Math.max(1, Number(level) || 1);
  return 120 + 14 * (lv - 1);
}

export function computeReferenceHp(level, actualHp) {
  const lvHp = computeLevelHp(level);
  const hp = Math.max(lvHp, Number(actualHp) || lvHp);
  return lvHp + (hp - lvHp) * 0.4;
}

// Effective player power factor (damped) for Boss calibration — no hard 520 cap so
// Lv.50~100 players keep meaningful Boss encounters without one-shotting.
export function computeBossReferenceAtk(level, heroStats) {
  const refAtk = computeReferenceAtk(level, heroStats?.atk);
  const critRate = Math.min(0.95, Math.max(0, heroStats?.critRate || 0));
  const critMult = Math.max(1.4, heroStats?.critMult || 1.4);
  const critAvg = 1 + critRate * (critMult - 1);
  const skillPow = Math.max(1, heroStats?.power || 1);
  // Dampen secondary multipliers so gear/talents still noticeably speed up kills
  const secondaryBoost = 1 + (critAvg * Math.sqrt(skillPow) - 1) * 0.38;
  return refAtk * secondaryBoost;
}

export function computePoiseMax(type, level, difficultyId = DEFAULT_DIFFICULTY, affixes = null, isElite = false) {
  const profile = MOB_PROFILES[type];
  if (!profile) return 0;
  const basePoise = profile.basePoise || (isElite ? 48 : 0);
  if (!basePoise) return 0;
  const lv = Math.max(1, Number(level) || 1);
  const diff = getDifficultyPreset(difficultyId);
  const isBoss = profile.tier === "boss";
  // At Lv.1 basePoise is preserved cleanly for early gameplay & existing tests
  const lvFactor =
    lv <= 1
      ? 1.0
      : isBoss
        ? 1 + Math.min(0.95, (lv - 1) * 0.014)
        : 1 + Math.min(0.65, (lv - 1) * 0.011);
  const diffFactor = lv <= 1 && !isElite ? 1.0 : diff.poiseMult;
  let poise = basePoise * lvFactor * diffFactor;
  if (isElite) poise *= 1.32;
  if (Array.isArray(affixes) && affixes.includes("ironclad")) poise *= 1.45;
  return Math.round(poise);
}

// Roll 1~2 distinct affixes for wild Lv.8+ elite mutation.
export function rollEliteMutation({
  type,
  level,
  difficultyId = DEFAULT_DIFFICULTY,
  allowMutation = false,
  rng = Math.random,
  forceElite = false,
} = {}) {
  const profile = MOB_PROFILES[type];
  if (!profile || (profile.tier !== "normal" && type !== 2 && type !== 5)) {
    return { isElite: false, affixes: [] };
  }
  if (!forceElite) {
    if (!allowMutation || (Number(level) || 1) < ELITE_MIN_LEVEL) {
      return { isElite: false, affixes: [] };
    }
    const diff = getDifficultyPreset(difficultyId);
    if (rng() >= diff.eliteChance) return { isElite: false, affixes: [] };
  }
  const count = rng() < 0.42 ? 2 : 1;
  const pool = [...ELITE_AFFIX_IDS];
  const picked = [];
  for (let i = 0; i < count && pool.length; i++) {
    const idx = Math.floor(rng() * pool.length);
    picked.push(pool.splice(idx, 1)[0]);
  }
  return { isElite: true, affixes: picked };
}

// Compute a locked-at-spawn stat snapshot for ANY monster type (0..9).
// Single source of truth: prevents stacking arena/trial/difficulty multipliers twice.
export function computeMobStats({
  type,
  level = 1,
  heroStats = null,
  difficultyId = DEFAULT_DIFFICULTY,
  mode = "wild", // "wild" | "arena" | "storyBoss" | "trialBoss" | "evoTrial" | "awakeningBoss" | "splitChild" | "dummy"
  trialTier = 0,
  evoStage = 0,
  isElite = false,
  affixes = [],
  baseSpeed = 90,
} = {}) {
  const lv = Math.max(1, Number(level) || 1);
  const diff = getDifficultyPreset(difficultyId);
  const profile = MOB_PROFILES[type] || MOB_PROFILES[0];
  const st = heroStats || { atk: computeLevelAtk(lv), max: computeLevelHp(lv), power: 1, critRate: 0, critMult: 1.4 };

  if (type === 9 || mode === "dummy") {
    return {
      max: 9999999,
      hp: 9999999,
      dmg: 0,
      speed: 0,
      poiseMax: computePoiseMax(9, lv, difficultyId),
      xp: 0,
      coins: 0,
      difficultyId: diff.id,
      rewardMult: 0,
      isDummy: true,
      isElite: false,
      affixes: [],
      displayName: profile.name,
      cadence: 1,
      lockedLevel: lv,
    };
  }

  const refAtk = computeReferenceAtk(lv, st.atk);
  const refHp = computeReferenceHp(lv, st.max);
  const novHp = noviceScale(lv);
  const novDmg = noviceDmgScale(lv);

  // Boss modes (type 3 噬音星龙, type 8 镜渊星影)
  if (type === 3 || type === 8) {
    const bossRefAtk = computeBossReferenceAtk(lv, st);
    const rank = Math.min(12, Math.max(0, Number(trialTier) || 0));
    const isAwaken = type === 8 || mode === "awakeningBoss";
    const isEvo = mode === "evoTrial";
    const isTrial = mode === "trialBoss" || rank > 0;
    const isArenaBoss = mode === "arena";
    const challenge = isTrial || isEvo || isAwaken;

    let hpMult;
    let dmgFactor;
    let speed;
    let cadence;

    if (isArenaBoss) {
      // Practice Wave 3 / Boss challenge Star Dragon: solid 45~65s test fight
      hpMult = 185;
      dmgFactor = 0.155;
      speed = 132;
      cadence = 0.92;
    } else if (isAwaken) {
      // 镜渊星影: 90~150s target
      hpMult = 435;
      dmgFactor = 0.182;
      speed = 138;
      cadence = 0.88;
    } else if (isEvo) {
      // Dragon Evolution Trial (Stage 4/5): 90~150s target
      const stageScale = evoStage >= 5 ? 1.12 : 0.92;
      hpMult = 445 * stageScale;
      dmgFactor = 0.178 * (evoStage >= 5 ? 1.06 : 0.96);
      speed = 148 + (evoStage >= 5 ? 8 : 0);
      cadence = 0.84;
    } else if (isTrial) {
      // Repeatable High-Tier Star Dragon Challenge: 120~180s target, bounded by rank <= 12
      hpMult = 500 + rank * 28;
      dmgFactor = 0.182 * (1 + rank * 0.03);
      speed = 150 + rank * 3;
      cadence = Math.max(0.64, 0.83 - rank * 0.014);
    } else {
      // Story Star Dragon: 60~90s target
      hpMult = 310;
      dmgFactor = 0.172;
      speed = 124;
      cadence = 0.94;
    }

    const storyNovice = !challenge && !isArenaBoss && lv < 5 ? 0.34 : 1.0;
    const minHp = isTrial ? 1800 + rank * 160 : isEvo || isAwaken ? 1600 : 1200;
    const minDmg = isTrial ? 28 + rank * 2 : isEvo || isAwaken ? 26 : 24;
    // Keep timed evolution trials, training and casual encounters on their old budgets.
    const curve241=diff.id==="casual"||isArenaBoss||isEvo||isAwaken?0:Math.min(1,Math.max(0,(lv-4)/20));
    const endure=1+curve241*(isTrial?1.05:.87);
    const hp = Math.max(minHp, Math.round(bossRefAtk * hpMult * diff.hpMult * novHp * storyNovice * endure));
    const dmg = Math.max(minDmg, Math.round(refHp * dmgFactor * diff.atkMult * novDmg * (storyNovice < 1 ? 0.85 : 1)));
    const poiseMax = computePoiseMax(type, lv, diff.id);
    const rewardScale = diff.rewardMult * (1 + rank * 0.08);
    return {
      max: hp,
      hp,
      dmg,
      speed,
      cadence: Math.max(0.58, Number((cadence * diff.cadenceMult).toFixed(3))),
      challenge,
      poiseMax,
      xp: Math.round(profile.baseXp * rewardScale),
      coins: Math.round(profile.baseCoins * rewardScale),
      difficultyId: diff.id,
      rewardMult: diff.rewardMult,
      isElite: false,
      affixes: [],
      displayName: profile.name,
      lockedLevel: lv,
    };
  }

  // Normal & Elite mobs (0, 1, 2, 4, 5, 6) + Star Cores (7)
  if (type === 7) {
    const coreHp = Math.max(85, Math.round(refAtk * 12 * diff.hpMult * novHp));
    return {
      max: coreHp,
      hp: coreHp,
      dmg: 0,
      speed: 0,
      poiseMax: 0,
      xp: 0,
      coins: 0,
      difficultyId: diff.id,
      rewardMult: 0,
      isElite: false,
      affixes: [],
      displayName: profile.name,
      cadence: 1,
      lockedLevel: lv,
    };
  }

  const splitScale = mode === "splitChild" ? 0.42 : 1.0;
  const eliteHpBonus = isElite ? 1.55 + (affixes.length >= 2 ? 0.2 : 0) : 1.0;
  const eliteDmgBonus = isElite ? 1.24 : 1.0;
  const eliteRewardBonus = isElite ? (affixes.length >= 2 ? 2.8 : 2.3) : 1.0;
  const arenaBonus = mode === "arena" ? 0.95 : 1.0;

  const rawHp = refAtk * profile.hpMult * novHp * diff.hpMult * eliteHpBonus * splitScale * arenaBonus;
  const rawDmg = refHp * profile.dmgRatio * novDmg * diff.atkMult * eliteDmgBonus * (mode === "splitChild" ? 0.72 : 1.0);

  // Wild late-game monsters should allow a launcher + pursuit even with
  // several multiplicative talents. Only the excess over the level curve
  // contributes, and only at spawn. Training, split spawns and story
  // encounters retain their original tuning.
  const ramp=mode==="wild" && lv>=8 && diff.id!=="casual"?Math.min(1,(lv-7)/18):0;
  const expectedCrit=Math.min(.4,Math.max(0,((st.critMult||1.4)-1)*(st.critRate||0)));
  const opening=Math.max(1,st.atk||1)*(1+expectedCrit);
  const reserve=(isElite?5.3:3.9)*opening*diff.hpMult*ramp;
  const sustain=1+(isElite?1.34:.54)*ramp;
  const hp = Math.max(36, Math.round(Math.max(rawHp,Math.min(rawHp*1.48,reserve))*sustain));
  const dmg = Math.max(6, Math.round(rawDmg));
  const poiseMax = computePoiseMax(type, lv, diff.id, affixes, isElite);

  const affixPrefix =
    isElite && affixes.length
      ? affixes.map((id) => ELITE_AFFIXES[id]?.name).filter(Boolean).join("·") + " "
      : "";
  const displayName =
    mode === "splitChild"
      ? `${profile.name}·分身`
      : isElite
        ? `精英·${affixPrefix}${profile.name}`
        : profile.name;

  return {
    max: hp,
    hp,
    dmg,
    speed: Math.round(baseSpeed * (isElite ? 1.06 : 1) * (diff.nightmareAI ? 1.06 : 1)),
    cadence: diff.cadenceMult,
    poiseMax,
    xp: mode === "splitChild" ? 0 : Math.round(profile.baseXp * diff.rewardMult * eliteRewardBonus),
    coins: mode === "splitChild" ? 0 : Math.round(profile.baseCoins * diff.rewardMult * eliteRewardBonus),
    difficultyId: diff.id,
    rewardMult: diff.rewardMult,
    isElite: !!isElite,
    affixes: isElite ? [...affixes] : [],
    displayName,
    lockedLevel: lv,
  };
}
