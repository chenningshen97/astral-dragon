// Three-route Talent Tree (24 genuinely active combat talents + 3 loadouts + legacy migration).
// Strict point conservation: spent + s.points never drifts, never negative, never double-counted.

export const TALENT_TREES = Object.freeze([
  {
    id: "sword",
    name: "剑术系",
    subtitle: "连斩 · 破甲 · 追击",
    color: "#7be8ff",
    iconArt: "art/talent_sword.webp",
  },
  {
    id: "dragon",
    name: "龙魂系",
    subtitle: "元素 · 爆发 · 领域",
    color: "#d18eff",
    iconArt: "art/talent_dragon.webp",
  },
  {
    id: "guard",
    name: "守护系",
    subtitle: "格挡 · 生存 · 协同",
    color: "#ffd97d",
    iconArt: "art/talent_guard.webp",
  },
]);

export const TALENT_NODES = Object.freeze([
  // ========== 剑术系 (8 nodes) ==========
  {
    id: "sw_mastery",
    tree: "sword",
    tier: 1,
    col: 1,
    parent: null,
    name: "剑术精通",
    maxRank: 5,
    desc: (r) => `基础攻击 +${r * 4}`,
    nextDesc: (r) => `基础攻击 +${(r + 1) * 4}`,
  },
  {
    id: "sw_swift",
    tree: "sword",
    tier: 2,
    col: 0,
    parent: "sw_mastery",
    name: "迅捷连斩",
    maxRank: 3,
    desc: (r) => `普攻速度 +${r * 6}%，精准衔接窗口 +${r * 20}ms`,
    nextDesc: (r) => `普攻速度 +${(r + 1) * 6}%，精准衔接窗口 +${(r + 1) * 20}ms`,
  },
  {
    id: "sw_sunder",
    tree: "sword",
    tier: 2,
    col: 2,
    parent: "sw_mastery",
    name: "破甲之刃",
    maxRank: 3,
    desc: (r) => `普攻叠加破甲，令目标受到伤害 +${r * 6}%（无视部分格挡）`,
    nextDesc: (r) => `普攻叠加破甲，令目标受到伤害 +${(r + 1) * 6}%`,
  },
  {
    id: "sw_precision",
    tree: "sword",
    tier: 3,
    col: 1,
    parent: "sw_swift",
    name: "精准打击",
    maxRank: 3,
    desc: (r) => `暴击率 +${r * 5}%，暴击伤害倍率 +${r * 10}%`,
    nextDesc: (r) => `暴击率 +${(r + 1) * 5}%，暴击伤害倍率 +${(r + 1) * 10}%`,
  },
  {
    id: "sw_afterimage",
    tree: "sword",
    tier: 4,
    col: 0,
    parent: "sw_precision",
    name: "残影追击",
    maxRank: 3,
    desc: (r) => `完美闪避或精准斩击生成星剑残影，追加 ${Math.round((0.35 + r * 0.15) * 100)}% 攻击追伤`,
    nextDesc: (r) => `追加 ${Math.round((0.35 + (r + 1) * 0.15) * 100)}% 攻击残影追伤`,
  },
  {
    id: "sw_finisher",
    tree: "sword",
    tier: 4,
    col: 2,
    parent: "sw_sunder",
    name: "终结强化",
    maxRank: 3,
    desc: (r) => `五段重斩与蓄力重击伤害 +${r * 14}%，命中额外回复 ${r * 4} 龙息`,
    nextDesc: (r) => `终结重击伤害 +${(r + 1) * 14}%，额外回复 ${(r + 1) * 4} 龙息`,
  },
  {
    id: "sw_wave",
    tree: "sword",
    tier: 5,
    col: 1,
    parent: "sw_afterimage",
    name: "剑气扩散",
    maxRank: 3,
    desc: (r) => `3/4/5 段斩击发射穿透星霜剑气，造成 ${Math.round((0.4 + r * 0.2) * 100)}% 攻击远程伤害`,
    nextDesc: (r) => `穿透剑气伤害提升至 ${Math.round((0.4 + (r + 1) * 0.2) * 100)}% 攻击`,
  },
  {
    id: "sw_myriad",
    tree: "sword",
    tier: 6,
    col: 1,
    parent: "sw_wave",
    isCapstone: true,
    name: "万剑归星",
    maxRank: 1,
    desc: () => "终极质变：完成五段连斩或精准终结时，召唤 3 柄自动追踪星剑齐射并引爆星印冲击",
    nextDesc: () => "解锁终极机制：五段连斩召唤 3 柄追踪星剑齐射引爆星印",
  },

  // ========== 龙魂系 (8 nodes) ==========
  {
    id: "dr_breath",
    tree: "dragon",
    tier: 1,
    col: 1,
    parent: null,
    name: "龙息凝聚",
    maxRank: 5,
    desc: (r) => `星落冷却 -${(r * 0.6).toFixed(1)} 秒，龙息获取 +${r * 8}%`,
    nextDesc: (r) => `星落冷却 -${((r + 1) * 0.6).toFixed(1)} 秒，龙息获取 +${(r + 1) * 8}%`,
  },
  {
    id: "dr_reflow",
    tree: "dragon",
    tier: 2,
    col: 0,
    parent: "dr_breath",
    name: "星力回流",
    maxRank: 3,
    desc: (r) => `施放战技/星落后返还 ${r * 6} 点龙息并缩减全战技冷却 ${r * 8}%`,
    nextDesc: (r) => `返还 ${(r + 1) * 6} 点龙息，战技冷却 -${(r + 1) * 8}%`,
  },
  {
    id: "dr_resonance",
    tree: "dragon",
    tier: 2,
    col: 2,
    parent: "dr_breath",
    name: "元素共鸣",
    maxRank: 3,
    desc: (r) => `技能伤害 +${r * 10}%，碎冰与灼烧元素效果 +${r * 18}%`,
    nextDesc: (r) => `技能伤害 +${(r + 1) * 10}%，元素效果 +${(r + 1) * 18}%`,
  },
  {
    id: "dr_enchant",
    tree: "dragon",
    tier: 3,
    col: 1,
    parent: "dr_reflow",
    name: "龙焰附魔",
    maxRank: 3,
    desc: (r) => `施放任意技能后 6 秒，普攻附带 ${r * 18}% 紫金龙焰附加伤害并点燃目标`,
    nextDesc: (r) => `龙焰附魔附加伤害提升至 ${(r + 1) * 18}% 并延长点燃`,
  },
  {
    id: "dr_starburst",
    tree: "dragon",
    tier: 4,
    col: 0,
    parent: "dr_enchant",
    name: "星核爆裂",
    maxRank: 3,
    desc: (r) => `星落/寒霜新星/龙息命中引爆二次星核爆裂（范围 ${110 + r * 20}，+${r * 28}% 攻击）`,
    nextDesc: (r) => `二次星核爆裂伤害提升至 +${(r + 1) * 28}% 攻击`,
  },
  {
    id: "dr_extend",
    tree: "dragon",
    tier: 4,
    col: 2,
    parent: "dr_resonance",
    name: "觉醒延长",
    maxRank: 3,
    desc: (r) => `星龙化身持续时间 +${(r * 0.7).toFixed(1)} 秒，化身蓄能速度 +${r * 15}%`,
    nextDesc: (r) => `星龙化身持续 +${((r + 1) * 0.7).toFixed(1)} 秒，蓄能 +${(r + 1) * 15}%`,
  },
  {
    id: "dr_harmony",
    tree: "dragon",
    tier: 5,
    col: 1,
    parent: "dr_starburst",
    name: "龙魂共振",
    maxRank: 3,
    desc: (r) => `龙息吐息、断夜与伙伴合击伤害 +${r * 14}%，领域范围 +${r * 12}%`,
    nextDesc: (r) => `龙息/断夜/合击伤害 +${(r + 1) * 14}%，领域范围 +${(r + 1) * 12}%`,
  },
  {
    id: "dr_descent",
    tree: "dragon",
    tier: 6,
    col: 1,
    parent: "dr_harmony",
    isCapstone: true,
    name: "星穹降临",
    maxRank: 1,
    desc: () => "终极质变：施放星落或龙息时召唤 5 秒「星穹坠落域」，持续降下自动索敌星陨轰击敌人",
    nextDesc: () => "解锁终极机制：技能召唤持续 5 秒的自动索敌星陨领域",
  },

  // ========== 守护系 (8 nodes) ==========
  {
    id: "gd_vitality",
    tree: "guard",
    tier: 1,
    col: 1,
    parent: null,
    name: "生命成长",
    maxRank: 5,
    desc: (r) => `生命上限 +${r * 25}`,
    nextDesc: (r) => `生命上限 +${(r + 1) * 25}`,
  },
  {
    id: "gd_scale",
    tree: "guard",
    tier: 2,
    col: 0,
    parent: "gd_vitality",
    name: "坚韧龙鳞",
    maxRank: 3,
    desc: (r) => `受到的所有伤害降低 ${r * 6}%，生命上限额外 +${r * 5}%`,
    nextDesc: (r) => `所受伤害降低 ${(r + 1) * 6}%，生命上限 +${(r + 1) * 5}%`,
  },
  {
    id: "gd_shield",
    tree: "guard",
    tier: 2,
    col: 2,
    parent: "gd_vitality",
    name: "护盾强化",
    maxRank: 3,
    desc: (r) => `星辉护盾持续 +${(r * 0.35).toFixed(2)} 秒，开启时获得 ${r * 12}% 最大生命吸收盾`,
    nextDesc: (r) => `护盾持续 +${((r + 1) * 0.35).toFixed(2)} 秒，吸收盾 ${(r + 1) * 12}%`,
  },
  {
    id: "gd_rebound",
    tree: "guard",
    tier: 3,
    col: 1,
    parent: "gd_scale",
    name: "完美反震",
    maxRank: 3,
    desc: (r) => `星反冲击波范围 +${r * 25}、伤害 +${r * 30}%，并回复 ${r * 6}% 最大生命`,
    nextDesc: (r) => `星反伤害 +${(r + 1) * 30}%，并回复 ${(r + 1) * 6}% 生命`,
  },
  {
    id: "gd_heal",
    tree: "guard",
    tier: 4,
    col: 0,
    parent: "gd_rebound",
    name: "治愈共鸣",
    maxRank: 3,
    desc: (r) => `药水与伙伴治疗效果 +${r * 15}%，闪避冷却 -${r * 5}%`,
    nextDesc: (r) => `所有治疗效果 +${(r + 1) * 15}%，闪避冷却 -${(r + 1) * 5}%`,
  },
  {
    id: "gd_assist",
    tree: "guard",
    tier: 4,
    col: 2,
    parent: "gd_shield",
    name: "伙伴支援",
    maxRank: 3,
    desc: (r) => `伙伴攻速/治疗频率 +${r * 12}%，合击蓄能速度 +${r * 18}%`,
    nextDesc: (r) => `伙伴协同频率 +${(r + 1) * 12}%，合击蓄能 +${(r + 1) * 18}%`,
  },
  {
    id: "gd_aegis",
    tree: "guard",
    tier: 5,
    col: 1,
    parent: "gd_heal",
    name: "濒死守护",
    maxRank: 3,
    desc: (r) => `生命低于 25% 自动触发不屈星盾，回复 ${15 + r * 8}% 生命并获 2.5 秒减伤（45 秒冷却）`,
    nextDesc: (r) => `濒死星盾回复提升至 ${15 + (r + 1) * 8}% 最大生命`,
  },
  {
    id: "gd_immortal",
    tree: "guard",
    tier: 6,
    col: 1,
    parent: "gd_aegis",
    isCapstone: true,
    name: "不灭龙心",
    maxRank: 1,
    desc: () => "终极质变：承受致命一击时免死并引爆「龙心复苏」震退眩晕周身敌人，瞬间回复 40% 生命与 50 龙息（90 秒冷却）",
    nextDesc: () => "解锁终极机制：抵挡一次致命伤害并爆发复苏冲击波",
  },
]);

export const TALENT_MAP = Object.freeze(
  Object.fromEntries(TALENT_NODES.map((n) => [n.id, n])),
);
export const TALENT_IDS = Object.freeze(TALENT_NODES.map((n) => n.id));
export const PRESET_COUNT = 3;

export function createTalentState() {
  return {
    nodes: {},
    activePreset: 0,
    presets: [
      { name: "剑舞爆发", nodes: {} },
      { name: "龙魂星域", nodes: {} },
      { name: "圣鳞守护", nodes: {} },
    ],
    migratedLegacy: true,
  };
}

function cleanNodeMap(rawNodes) {
  const out = {};
  if (!rawNodes || typeof rawNodes !== "object" || Array.isArray(rawNodes)) {
    return out;
  }
  for (const node of TALENT_NODES) {
    const v = rawNodes[node.id];
    if (Number.isInteger(v) && v > 0) {
      out[node.id] = Math.min(node.maxRank, v);
    }
  }
  // Enforce parent unlock invariants (topological order matches TALENT_NODES tier order)
  for (const node of TALENT_NODES) {
    if (out[node.id] > 0 && node.parent && !(out[node.parent] > 0)) {
      delete out[node.id];
    }
  }
  return out;
}

export function countSpentPoints(nodes) {
  let sum = 0;
  if (!nodes || typeof nodes !== "object") return 0;
  for (const id of TALENT_IDS) {
    const v = nodes[id];
    if (Number.isInteger(v) && v > 0) sum += v;
  }
  return sum;
}

export function sanitizeTalentState(raw, saveCtx = null) {
  const base = createTalentState();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    // Migrate legacy v1.1~1.4 spent talents [t0, t1, t2] cleanly without double-counting.
    if (saveCtx && Array.isArray(saveCtx.talents)) {
      const [t0, t1, t2] = saveCtx.talents;
      if (Number.isInteger(t0) && t0 > 0) base.nodes.sw_mastery = Math.min(5, t0);
      if (Number.isInteger(t1) && t1 > 0) base.nodes.gd_vitality = Math.min(5, t1);
      if (Number.isInteger(t2) && t2 > 0) base.nodes.dr_breath = Math.min(5, t2);
      base.presets[0].nodes = { ...base.nodes };
    }
    return base;
  }

  base.nodes = cleanNodeMap(raw.nodes);
  base.activePreset =
    Number.isInteger(raw.activePreset) &&
    raw.activePreset >= 0 &&
    raw.activePreset < PRESET_COUNT
      ? raw.activePreset
      : 0;
  if (Array.isArray(raw.presets)) {
    for (let i = 0; i < PRESET_COUNT; i++) {
      const src = raw.presets[i];
      if (!src || typeof src !== "object") continue;
      if (typeof src.name === "string" && src.name.trim()) {
        base.presets[i].name = src.name.trim().slice(0, 12);
      }
      base.presets[i].nodes = cleanNodeMap(src.nodes);
    }
  }
  base.presets[base.activePreset].nodes = { ...base.nodes };
  base.migratedLegacy = true;
  return base;
}

export function ensureTalentTree(s) {
  if (!s.talentTree) s.talentTree = createTalentState();
  return s.talentTree;
}

export function talentRank(s, nodeId) {
  return s?.talentTree?.nodes?.[nodeId] || 0;
}

export function canAllocateTalent(s, nodeId) {
  const node = TALENT_MAP[nodeId];
  if (!node) return { ok: false, reason: "未知天赋节点" };
  const tt = ensureTalentTree(s);
  const cur = tt.nodes[nodeId] || 0;
  if (cur >= node.maxRank) return { ok: false, reason: "该天赋已满级" };
  if ((s.points || 0) < 1) return { ok: false, reason: "可用天赋点不足" };
  // Root nodes (tier 1) are always available for basic progression & legacy compat;
  // tier >= 2 nodes unlock at Dragon Stage 2 (星辉觉醒) OR if player already invested in parent.
  if (node.parent) {
    if (!(tt.nodes[node.parent] > 0)) {
      const pName = TALENT_MAP[node.parent]?.name || node.parent;
      return { ok: false, reason: `需先点亮前置天赋「${pName}」` };
    }
    if ((s.dragon?.stage || 1) < 2 && node.tier >= 2) {
      return { ok: false, reason: "需进化至二阶「星辉觉醒」解锁进阶天赋树" };
    }
  }
  return { ok: true, node, cur };
}

export function allocateTalent(s, nodeId) {
  const check = canAllocateTalent(s, nodeId);
  if (!check.ok) return check;
  const tt = ensureTalentTree(s);
  s.points = Math.max(0, (s.points || 0) - 1);
  tt.nodes[nodeId] = (tt.nodes[nodeId] || 0) + 1;
  tt.presets[tt.activePreset].nodes = { ...tt.nodes };
  return { ok: true, node: check.node, rank: tt.nodes[nodeId] };
}

export function resetTalents(s) {
  const tt = ensureTalentTree(s);
  const spent = countSpentPoints(tt.nodes);
  if (spent <= 0) return { ok: false, refunded: 0, reason: "尚未分配任何天赋点" };
  tt.nodes = {};
  tt.presets[tt.activePreset].nodes = {};
  s.points = (s.points || 0) + spent;
  return { ok: true, refunded: spent };
}

export function saveTalentPreset(s, idx, name) {
  const tt = ensureTalentTree(s);
  if (!Number.isInteger(idx) || idx < 0 || idx >= PRESET_COUNT) return false;
  tt.presets[idx].nodes = { ...tt.nodes };
  if (typeof name === "string" && name.trim()) {
    tt.presets[idx].name = name.trim().slice(0, 12);
  }
  return true;
}

export function switchTalentPreset(s, idx) {
  const tt = ensureTalentTree(s);
  if (!Number.isInteger(idx) || idx < 0 || idx >= PRESET_COUNT) {
    return { ok: false, reason: "无效天赋方案" };
  }
  if (idx === tt.activePreset) {
    return { ok: true, activePreset: idx, spent: countSpentPoints(tt.nodes) };
  }
  // Save current preset before switching
  tt.presets[tt.activePreset].nodes = { ...tt.nodes };

  const totalPool = (s.points || 0) + countSpentPoints(tt.nodes);
  const targetClean = cleanNodeMap(tt.presets[idx].nodes);
  const applied = {};
  let remaining = totalPool;

  // Apply target nodes in topological order respecting total point conservation
  for (const node of TALENT_NODES) {
    const want = targetClean[node.id] || 0;
    if (want <= 0) continue;
    if (node.parent && !(applied[node.parent] > 0)) continue;
    if (node.tier >= 2 && (s.dragon?.stage || 1) < 2) continue;
    const take = Math.min(want, remaining, node.maxRank);
    if (take > 0) {
      applied[node.id] = take;
      remaining -= take;
    }
  }

  tt.activePreset = idx;
  tt.nodes = applied;
  tt.presets[idx].nodes = { ...applied };
  s.points = remaining;
  return {
    ok: true,
    activePreset: idx,
    spent: totalPool - remaining,
    remaining,
  };
}

export function talentPointSummary(s) {
  const tt = ensureTalentTree(s);
  const spent = countSpentPoints(tt.nodes);
  const available = s.points || 0;
  return {
    available,
    spent,
    total: available + spent,
    fromLevel: Math.max(0, (s.level || 1) - 1),
    fromDragon: s.dragon?.bonusPoints || 0,
    fromAwakening: s.awakening?.bonusPoints || 0,
    fromSoundscape: s.soundscape?.bonusPoints || 0,
  };
}

// Compute aggregated combat & stat bonuses from all 24 active talent nodes.
export function talentBonuses(s) {
  const n = s?.talentTree?.nodes || {};
  const r = (id) => n[id] || 0;
  return {
    // Sword tree
    atkFlat: r("sw_mastery") * 4,
    atkSpeedBonus: r("sw_swift") * 0.06,
    preciseWinBonus: r("sw_swift") * 0.02,
    sunderBonus: r("sw_sunder") * 0.06,
    critRate: r("sw_precision") * 0.05,
    critMultBonus: r("sw_precision") * 0.1,
    afterimageMult: r("sw_afterimage") > 0 ? 0.35 + r("sw_afterimage") * 0.15 : 0,
    finisherDmgBonus: r("sw_finisher") * 0.14,
    finisherEnergy: r("sw_finisher") * 4,
    swordWaveMult: r("sw_wave") > 0 ? 0.4 + r("sw_wave") * 0.2 : 0,
    myriadSwords: r("sw_myriad") > 0,

    // Dragon Soul tree
    skillCoolFlat: r("dr_breath") * 0.6,
    energyGainMult: 1 + r("dr_breath") * 0.08,
    reflowEnergy: r("dr_reflow") * 6,
    artCdrPct: r("dr_reflow") * 0.08,
    skillPowerPct: r("dr_resonance") * 0.1,
    elementMult: 1 + r("dr_resonance") * 0.18,
    enchantMult: r("dr_enchant") * 0.18,
    starburstRank: r("dr_starburst"),
    avatarExtendSec: r("dr_extend") * 0.7,
    avatarChargeMult: 1 + r("dr_extend") * 0.15,
    harmonyDmgBonus: r("dr_harmony") * 0.14,
    domainRangeMult: 1 + r("dr_harmony") * 0.12,
    astralDescent: r("dr_descent") > 0,

    // Guard tree
    hpFlat: r("gd_vitality") * 25,
    damageReducePct: Math.min(0.4, r("gd_scale") * 0.06),
    hpPct: r("gd_scale") * 0.05,
    shieldDurBonus: r("gd_shield") * 0.35,
    shieldAbsorbPct: r("gd_shield") * 0.12,
    parryRangeBonus: r("gd_rebound") * 25,
    parryDmgBonus: r("gd_rebound") * 0.3,
    parryHealPct: r("gd_rebound") * 0.06,
    healMult: 1 + r("gd_heal") * 0.15,
    dashCdrPct: r("gd_heal") * 0.05,
    petRateMult: 1 + r("gd_assist") * 0.12,
    comboChargeMult: 1 + r("gd_assist") * 0.18,
    aegisRank: r("gd_aegis"),
    immortalHeart: r("gd_immortal") > 0,
  };
}
