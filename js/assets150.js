// Centralized v1.5.0 original art asset registry & zero-404 drop-in replacement interface.
// Rules:
// - Never request non-existent asset files at runtime (avoids 404 console errors & broken icons).
// - When additional WebP files listed in ASSET_REQUIREMENTS.md are placed under ./art/,
//   flip `available: true` on the matching entry and run `python scripts/cache.py` to activate them.

export const ASSET_REGISTRY = Object.freeze({
  // === Generated & Verified WebP Assets ===
  lumi_stage2: {
    key: "lumi_stage2",
    file: "art/lumi_stage2.webp",
    available: true,
    fallback: "art/portrait.webp",
    canvasPreload: true,
    transparent: true,
    size: "510×512",
    purpose: "露弥二阶「星辉觉醒」角色立绘与头像",
  },
  combo_icons: {
    key: "combo_icons",
    file: "art/combo_icons.webp",
    available: true,
    fallback: null,
    canvasPreload: false,
    transparent: true,
    size: "255×256",
    purpose: "伙伴双人合击（星火狐鸣 / 月羽圣域）徽章",
  },
  moonrise: {
    key: "moonrise",
    file: "art/moonrise.webp",
    available: true,
    fallback: null,
    canvasPreload: true,
    transparent: false,
    size: "1672×941",
    purpose: "露弥 · 星穹斩眼神特写与演武",
  },
  bg_hero: {
    key: "bg_hero",
    file: "art/bg_hero.webp",
    available: true,
    fallback: null,
    canvasPreload: true,
    transparent: false,
    size: "1280×720",
    purpose: "角色养成页面日系幻想星穹露台背景",
  },

  // === Five-stage showcase portraits (3-5 are the 2026-12-19 Doubao-generated full illustrations) ===
  lumi_stage3: {
    key: "lumi_stage3",
    file: "art/lumi_stage3.webp",
    available: true,
    fallback: "art/lumi_stage2.webp",
    canvasPreload: true,
    transparent: true,
    size: "700×700",
    purpose: "露弥三阶「月华翼龙」角色立绘（冷蓝月华水晶龙翼、弯月与水晶星屑；豆包生成成稿）",
  },
  lumi_stage4: {
    key: "lumi_stage4",
    file: "art/lumi_stage4.webp",
    available: true,
    fallback: "art/lumi_stage2.webp",
    canvasPreload: true,
    transparent: true,
    size: "700×700",
    purpose: "露弥四阶「星穹龙姬」角色立绘（紫金星穹龙翼、星盘金环与星尘；豆包生成成稿）",
  },
  lumi_stage5: {
    key: "lumi_stage5",
    file: "art/lumi_stage5.webp",
    available: true,
    fallback: "art/lumi_stage2.webp",
    canvasPreload: true,
    transparent: true,
    size: "700×700",
    purpose: "露弥五阶「永夜星神」角色立绘（银河龙翼、神圣光环与永夜星海；豆包生成成稿）",
  },
  // === Stage 3-5 dynamic wing aura overlays (generated art; drawn behind the atlas character) ===
  lumi_aura_stage3: {
    key: "lumi_aura_stage3",
    file: "art/lumi_aura_stage3.webp",
    available: true,
    fallback: null,
    canvasPreload: true,
    transparent: true,
    size: "900×700",
    purpose: "三阶「月华翼龙」动态展示/战场背后的月华晶翼氛围层",
  },
  lumi_aura_stage4: {
    key: "lumi_aura_stage4",
    file: "art/lumi_aura_stage4.webp",
    available: true,
    fallback: null,
    canvasPreload: true,
    transparent: true,
    size: "900×700",
    purpose: "四阶「星穹龙姬」动态展示/战场背后的星穹翼光氛围层",
  },
  lumi_aura_stage5: {
    key: "lumi_aura_stage5",
    file: "art/lumi_aura_stage5.webp",
    available: true,
    fallback: null,
    canvasPreload: true,
    transparent: true,
    size: "900×700",
    purpose: "五阶「永夜星神」动态展示/战场背后的银河翼光氛围层",
  },
  // === Dedicated HUD avatar face crops for stages 3-5 ===
  lumi_face3: {
    key: "lumi_face3",
    file: "art/lumi_face3.webp",
    available: true,
    fallback: "art/lumi_stage3.webp",
    canvasPreload: false,
    transparent: true,
    size: "256×256",
    purpose: "三阶「月华翼龙」顶部头像脸部特写裁切",
  },
  lumi_face4: {
    key: "lumi_face4",
    file: "art/lumi_face4.webp",
    available: true,
    fallback: "art/lumi_stage4.webp",
    canvasPreload: false,
    transparent: true,
    size: "256×256",
    purpose: "四阶「星穹龙姬」顶部头像脸部特写裁切",
  },
  lumi_face5: {
    key: "lumi_face5",
    file: "art/lumi_face5.webp",
    available: true,
    fallback: "art/lumi_stage5.webp",
    canvasPreload: false,
    transparent: true,
    size: "256×256",
    purpose: "五阶「永夜星神」顶部头像脸部特写裁切",
  },
  // === Drop-in Ready Slots (Safe Fallback Active — See ASSET_REQUIREMENTS.md) ===
  lumi_dragon: {
    key: "lumi_dragon",
    file: "art/lumi_dragon.webp",
    available: true,
    fallback: null,
    canvasPreload: true,
    transparent: true,
    size: "560×440",
    purpose: "五阶限时「星龙化身」星界巨龙形态（独立透明真龙立绘；缺失时回退 rig.js 程序化真龙）",
  },
  dragon_spirit: {
    key: "dragon_spirit",
    file: "art/dragon_spirit.webp",
    available: true,
    fallback: "art/lumi_dragon.webp",
    canvasPreload: true,
    transparent: true,
    size: "600×352",
    purpose: "SSS 级「永夜龙魂」半透明东方星龙虚影（纯视觉表现）",
  },
  boss_mirror: {
    key: "boss_mirror",
    file: "art/boss_mirror.webp",
    available: true,
    fallback: null,
    canvasPreload: true,
    transparent: true,
    size: "480×480",
    purpose: "觉醒试炼 Boss「镜渊星影」立绘与战场精灵（独立透明 Boss 立绘；缺失时回退镜渊星阵）",
  },
  magic_circle: {
    key: "magic_circle",
    file: "art/magic_circle.webp",
    available: true,
    fallback: null,
    canvasPreload: true,
    transparent: true,
    size: "512×512",
    purpose: "龙魂觉醒进化演出旋转星辰法阵（独立透明星界法阵贴图；缺失时回退 Canvas 法阵）",
  },
  mat_starlight: {
    key: "mat_starlight",
    file: "art/mat_starlight.webp",
    available: true,
    fallback: null,
    canvasPreload: false,
    transparent: true,
    size: "256×256",
    purpose: "进化材料「星辉结晶」图标",
  },
  mat_moonscale: {
    key: "mat_moonscale",
    file: "art/mat_moonscale.webp",
    available: true,
    fallback: null,
    canvasPreload: false,
    transparent: true,
    size: "256×256",
    purpose: "进化材料「月华龙鳞」图标",
  },
  mat_soulcore: {
    key: "mat_soulcore",
    file: "art/mat_soulcore.webp",
    available: true,
    fallback: null,
    canvasPreload: false,
    transparent: true,
    size: "256×256",
    purpose: "进化材料「龙魂核心」图标",
  },
  talent_sword: {
    key: "talent_sword",
    file: "art/talent_sword.webp",
    available: true,
    fallback: null,
    canvasPreload: false,
    transparent: true,
    size: "256×256",
    purpose: "剑术系天赋徽章图标",
  },
  talent_dragon: {
    key: "talent_dragon",
    file: "art/talent_dragon.webp",
    available: true,
    fallback: null,
    canvasPreload: false,
    transparent: true,
    size: "256×256",
    purpose: "龙魂系天赋徽章图标",
  },
  talent_guard: {
    key: "talent_guard",
    file: "art/talent_guard.webp",
    available: true,
    fallback: null,
    canvasPreload: false,
    transparent: true,
    size: "256×256",
    purpose: "守护系天赋徽章图标",
  },
  bg_evolve: {
    key: "bg_evolve",
    file: "art/bg_evolve.webp",
    available: true,
    fallback: "art/bg_hero.webp",
    canvasPreload: false,
    transparent: false,
    size: "1280×720",
    purpose: "进化页面与进化演出星空背景",
  },

  // === HUD skill icons (P2-1) ===
  icon_fly: { key: "icon_fly", file: "art/icon_fly.webp", available: true, fallback: null, canvasPreload: false, transparent: true, size: "160×160", purpose: "HUD 低空飞行技能图标" },
  icon_breath: { key: "icon_breath", file: "art/icon_breath.webp", available: true, fallback: null, canvasPreload: false, transparent: true, size: "160×160", purpose: "HUD 龙息吐息技能图标" },
  icon_avatar: { key: "icon_avatar", file: "art/icon_avatar.webp", available: true, fallback: null, canvasPreload: false, transparent: true, size: "160×160", purpose: "HUD 星龙化身技能图标" },
  icon_combo: { key: "icon_combo", file: "art/icon_combo.webp", available: true, fallback: null, canvasPreload: false, transparent: true, size: "160×160", purpose: "HUD 伙伴合击技能图标" },
  icon_guard: { key: "icon_guard", file: "art/icon_guard.webp", available: true, fallback: null, canvasPreload: false, transparent: true, size: "160×160", purpose: "HUD 星辉护盾技能图标" },
  icon_frost: { key: "icon_frost", file: "art/icon_frost.webp", available: true, fallback: null, canvasPreload: false, transparent: true, size: "160×160", purpose: "HUD 寒霜新星技能图标" },
  icon_pierce: { key: "icon_pierce", file: "art/icon_pierce.webp", available: true, fallback: null, canvasPreload: false, transparent: true, size: "160×160", purpose: "HUD 龙影突袭技能图标" },

  // === Equipment item icons (P2-2) ===
  eq_weapon: { key: "eq_weapon", file: "art/eq_weapon.webp", available: true, fallback: null, canvasPreload: false, transparent: true, size: "160×160", purpose: "装备图标 · 武器" },
  eq_head: { key: "eq_head", file: "art/eq_head.webp", available: true, fallback: null, canvasPreload: false, transparent: true, size: "160×160", purpose: "装备图标 · 头冠" },
  eq_body: { key: "eq_body", file: "art/eq_body.webp", available: true, fallback: null, canvasPreload: false, transparent: true, size: "160×160", purpose: "装备图标 · 礼服轻甲" },
  eq_boots: { key: "eq_boots", file: "art/eq_boots.webp", available: true, fallback: null, canvasPreload: false, transparent: true, size: "160×160", purpose: "装备图标 · 长靴" },
  eq_necklace: { key: "eq_necklace", file: "art/eq_necklace.webp", available: true, fallback: null, canvasPreload: false, transparent: true, size: "160×160", purpose: "装备图标 · 项链" },
  eq_ring: { key: "eq_ring", file: "art/eq_ring.webp", available: true, fallback: null, canvasPreload: false, transparent: true, size: "160×160", purpose: "装备图标 · 戒指" },
  eq_wings: { key: "eq_wings", file: "art/eq_wings.webp", available: true, fallback: null, canvasPreload: false, transparent: true, size: "160×160", purpose: "装备图标 · 龙翼徽记" },
  eq_soul: { key: "eq_soul", file: "art/eq_soul.webp", available: true, fallback: null, canvasPreload: false, transparent: true, size: "160×160", purpose: "装备图标 · 龙魂星核" },
});

export function resolveAssetUrl(key) {
  const entry = ASSET_REGISTRY[key];
  if (!entry) return null;
  return entry.available ? entry.file : entry.fallback;
}

export function readyCanvasAssetEntries() {
  return Object.values(ASSET_REGISTRY).filter((e) => e.available && e.canvasPreload);
}

export function stagePortraitUrl(stageId) {
  const n = Math.max(1, Math.min(5, Number(stageId) || 1));
  if (n === 1) return "art/portrait.webp";
  return resolveAssetUrl(`lumi_stage${n}`) || "art/portrait.webp";
}

// HUD avatar source: stages 3-5 use dedicated face crops so the eyes stay large,
// centred and fully inside the circular frame; stages 1-2 keep the original
// portrait/stage-2 art with the legacy CSS face-focused crop.
export function stageAvatarUrl(stageId) {
  const n = Math.max(1, Math.min(5, Number(stageId) || 1));
  if (n >= 3) {
    return resolveAssetUrl(`lumi_face${n}`) || stagePortraitUrl(n);
  }
  return stagePortraitUrl(n);
}

const FALLBACK_SVGS = {
  mat_starlight: `<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="msl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffe999"/><stop offset="50%" stop-color="#c988ff"/><stop offset="100%" stop-color="#5d38b8"/></linearGradient></defs><polygon points="24,4 36,18 32,42 16,42 12,18" fill="url(#msl)" stroke="#fff2c2" stroke-width="2"/><polygon points="24,4 30,22 24,42 18,22" fill="#ffffff55"/><path d="M24 10 L26 17 L33 19 L26 21 L24 28 L22 21 L15 19 L22 17 Z" fill="#fffbe0"/></svg>`,
  mat_moonscale: `<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="mms" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bdf6ff"/><stop offset="55%" stop-color="#879aff"/><stop offset="100%" stop-color="#4d3a9e"/></linearGradient></defs><path d="M24 5 C36 10 41 24 24 43 C7 24 12 10 24 5 Z" fill="url(#mms)" stroke="#e6f8ff" stroke-width="2"/><path d="M24 11 C31 15 33 24 24 36 C15 24 17 15 24 11 Z" fill="#ffffff38"/><path d="M27 16 A7 7 0 1 0 27 28 A5.2 5.2 0 1 1 27 16 Z" fill="#fff8d6"/></svg>`,
  mat_soulcore: `<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><defs><radialGradient id="msc" cx="45%" cy="40%" r="55%"><stop offset="0%" stop-color="#fff8c8"/><stop offset="45%" stop-color="#d880ff"/><stop offset="100%" stop-color="#3c1b86"/></radialGradient></defs><circle cx="24" cy="24" r="18" fill="none" stroke="#ffe188" stroke-width="2" stroke-dasharray="5 3"/><circle cx="24" cy="24" r="13" fill="url(#msc)" stroke="#f6e0ff" stroke-width="1.8"/><path d="M24 12 L27 21 L36 24 L27 27 L24 36 L21 27 L12 24 L21 21 Z" fill="#fffbe6"/></svg>`,
  talent_sword: `<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#132544" stroke="#8deeff" stroke-width="2"/><path d="M34 10 L38 14 L21 31 L17 27 Z" fill="#dffbff" stroke="#7de8ff" stroke-width="1.4"/><path d="M14 25 L23 34" stroke="#ffe18c" stroke-width="3" stroke-linecap="round"/><path d="M16 32 L11 37" stroke="#c89eff" stroke-width="3.2" stroke-linecap="round"/></svg>`,
  talent_dragon: `<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#271449" stroke="#d594ff" stroke-width="2"/><path d="M15 33 C11 24 14 14 24 11 C34 14 37 24 33 33 C29 27 19 27 15 33 Z" fill="#b77cff" stroke="#ffe599" stroke-width="1.6"/><path d="M24 14 L26.5 21 L33 23.5 L26.5 26 L24 33 L21.5 26 L15 23.5 L21.5 21 Z" fill="#fff7cc"/></svg>`,
  talent_guard: `<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#163038" stroke="#7ff0be" stroke-width="2"/><path d="M24 9 L36 14 V25 C36 32 30 37 24 40 C18 37 12 32 12 25 V14 Z" fill="#2c6f6c" stroke="#ffe492" stroke-width="2"/><path d="M24 16 L24 32 M17 24 L31 24" stroke="#d8fff0" stroke-width="2.6" stroke-linecap="round"/></svg>`,
};

export function assetIconHtml(key, size = 34, cls = "asset-icon") {
  const url = resolveAssetUrl(key);
  if (url) {
    return `<img class="${cls}" src="${url}" width="${size}" height="${size}" alt="" draggable="false">`;
  }
  const svg = FALLBACK_SVGS[key];
  if (svg) {
    return `<span class="${cls} svg-fallback" style="width:${size}px;height:${size}px;display:inline-flex;align-items:center;justify-content:center;flex:none">${svg}</span>`;
  }
  return "";
}
