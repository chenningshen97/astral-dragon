import {starPanel220} from "./stars220.js";
import {mirrorLink} from "./mirror217.js";
// Commercial Japanese-Fantasy RPG UI renderers for v1.5.0 "龙魂觉醒"
// Covers: Hero Showcase Hub, 5-Stage Evolution Preview, Visual SVG 3-Route Talent Tree,
// Companion Bond/Gifts/Stories/Combos, Awakening Story Journal + Puzzle/Choices, Bellvale Echoes.

import { stats, zones, chapters, chapter, objectives, scenes, tales, taleKeys } from "./story.js";
import {
  DRAGON_STAGES,
  DRAGON_MATERIALS,
  MATERIAL_IDS,
  getDragonStageDef,
  checkEvolutionStatus,
  ensureDragon,
} from "./dragon.js";
import {
  TALENT_TREES,
  TALENT_NODES,
  TALENT_MAP,
  canAllocateTalent,
  talentRank,
  talentPointSummary,
  ensureTalentTree,
} from "./talents.js";
import {
  BOND_MAX,
  COMPANION_PROFILES,
  GIFT_DEFS,
  ensureCompanion,
  isCompanionUnlocked,
  isComboUnlocked,
} from "./companions.js";
import {
  AWAKENING_CHAPTERS,
  AWAKENING_NODES,
  AWAKENING_SIDES,
  AWAKENING_SIDE_KEYS,
  PUZZLE_SEQUENCE,
  ensureAwakening,
  isAwakeningUnlocked,
  currentAwakeningNode,
  awakeningChapterOf,
} from "./awakening.js";
import {
  WORLD_SOUNDS,
  GRAND_ECHO_REWARD,
  ensureSoundscape,
  soundscapeProgress,
} from "./soundscape.js";
import { GEAR_SLOTS, RARITIES, findGear, gearModelSvg, emptySlotSvg } from "./gear.js";
import { stagePortraitUrl, stageAvatarUrl, assetIconHtml } from "./assets150.js";

const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const btn = (act, label, primary = false, disabled = false, cls = "") =>
  `<button class="btn ${primary ? "primary" : ""} ${cls}" data-action="${esc(act)}" ${disabled ? "disabled" : ""}>${label}</button>`;

export function stagePortraitSrc(stageId) {
  return stagePortraitUrl(stageId);
}

// HUD avatar source. Stages 3-5 use dedicated face crops (art/lumi_face3/4/5.webp,
// 256×256) so the face fills the circular frame; stages 1-2 keep the legacy
// portrait/stage-2 art + CSS crop in the HUD.
export function stageAvatarSrc(stageId) {
  return stageAvatarUrl(stageId);
}

const ROMAN = ["Ⅰ", "Ⅱ", "Ⅲ", "Ⅳ", "Ⅴ"];
const portraitFallback = "art/portrait.webp";
const stageImg = (stageId, cls = "") =>
  `<img${cls ? ` class="${cls}"` : ""} src="${stagePortraitSrc(stageId)}" onerror="this.onerror=null;this.src='${portraitFallback}'" alt="" draggable="false">`;

// Shared five-stage appearance selector. Locked stages stay visible but disabled;
// unlocked stages can be switched freely without touching combat stats/abilities.
function appearancePillsHtml(d) {
  return DRAGON_STAGES.map((stDef) => {
    const unlocked = d.unlockedAppearances.includes(stDef.id);
    const active = d.appearance === stDef.id;
    return `<button class="rpg-pill rpg-app-pill${active ? " active" : ""}${unlocked ? "" : " locked"}" data-action="${unlocked ? "app:" + stDef.id : ""}" data-appearance="${stDef.id}" aria-pressed="${active}" title="${unlocked ? `切换为「${stDef.name}」外观（不改变战斗能力）` : `进化至 ${ROMAN[stDef.id - 1]} 阶后解锁`}" ${unlocked ? "" : "disabled"}>${ROMAN[stDef.id - 1]} ${stDef.name}</button>`;
  }).join("");
}

export function renderHeroHub(s, uiState) {
  const tab = uiState.heroTab || "overview";
  const st = stats(s);
  const d = ensureDragon(s);
  const stageDef = getDragonStageDef(d.stage);
  const appDef = getDragonStageDef(d.appearance);
  const evoCheck = checkEvolutionStatus(s);
  const soundProg = soundscapeProgress(s);
  const ptSum = talentPointSummary(s);

  const tabs = [
    ["overview", "角色总览"],
    ["evolve", `龙族进化${evoCheck.ok ? " ✦" : ""}`],
    ["talents", `三系天赋${ptSum.available ? ` (${ptSum.available})` : ""}`],
    ["stars220", "星座命盘"],
    ["echoes", `铃谷回响 ${soundProg.count}/${soundProg.total}`],
  ];

  const tabBar = `<div class="rpg-tabs">${tabs
    .map(
      ([id, label]) =>
        `<button class="rpg-tab${tab === id ? " active" : ""}" data-action="htab:${id}">${label}</button>`,
    )
    .join("")}</div>`;

  if (tab === "evolve") return tabBar + renderEvolutionTab(s, st, d, evoCheck);
  if (tab === "talents") return tabBar + renderTalentTab(s, uiState);
  if (tab === "stars220") return tabBar + starPanel220(s, uiState);
  if (tab === "echoes") return tabBar + renderEchoesTab(s);

  // ========== Overview Tab ==========
  const choices = ["一千零一个守夜人", "晚安，好梦"];
  const titleTag = s.soundscape?.grandClaimed
    ? "星钟共鸣者"
    : s.ending != null
      ? choices[s.ending]
      : "白铃旅人";
  const xpPct = Math.min(100, Math.round((s.xp / st.next) * 100));
  const hpPct = Math.min(100, Math.round((s.hp / st.max) * 100));
  // Poke dialogue only survives while the same appearance is displayed.
  const pokeLine =
    uiState.pokeAppearance === d.appearance && uiState.pokeLine
      ? uiState.pokeLine
      : appDef.storyLine;

  const eqMini = GEAR_SLOTS.slice(0, 4)
    .map((sl) => {
      const it = findGear(s, s.gear?.equipped?.[sl.id]);
      const r = it ? RARITIES[it.rarity] : null;
      return `<div class="hero-gear-chip" style="${r ? `border-color:${r.color}88` : ""}" data-action="gear">
        ${it ? gearModelSvg(it, 28) : emptySlotSvg(sl.id, 24)}
        <span><small>${sl.label}</small><b style="color:${r ? r.color : "#8ea4c4"}">${it ? esc(it.name) : "未穿戴"}</b></span>
      </div>`;
    })
    .join("");

  return (
    tabBar +
    `<div class="rpg-hero-layout">
      <div class="rpg-stage-card" data-action="heroPoke" data-appearance="${d.appearance}" title="轻触露弥触发互动动作">
        <div class="rpg-stage-badge"><span class="rpg-stage-dot"></span>${ROMAN[d.appearance - 1]} 阶外观 · ${appDef.name}</div>
        <canvas id="hero-stage" aria-label="露弥动态展示"></canvas>
        <div class="rpg-stage-sub" data-line="${esc(pokeLine)}" aria-live="polite">${esc(pokeLine)}</div>
        <small class="rpg-stage-tip">✦ 点击露弥可触发随机互动姿态</small>
        <button type="button" class="reel-start" data-action="moonrise" title="观看露弥演武"><span>星穹斩 · 演武</span></button>
      </div>
      <div class="rpg-hero-info">
        <div class="rpg-name-head">
          <div>
            <h3>露弥 · ${appDef.title}</h3>
            <div class="rpg-crest-row">
              <span class="rpg-crest">${titleTag}</span>
              <span class="rpg-crest gold">进化阶位 ${ROMAN[d.stage - 1]} · ${stageDef.name}</span>
            </div>
          </div>
          <div class="rpg-lv-badge">Lv.${s.level}</div>
        </div>
        <div class="rpg-meter">
          <div class="rpg-meter-label"><span>生命</span><b>${s.hp} / ${st.max}</b></div>
          <div class="rpg-bar hp"><i style="width:${hpPct}%"></i></div>
        </div>
        <div class="rpg-meter">
          <div class="rpg-meter-label"><span>经验</span><b>${s.xp} / ${st.next}</b></div>
          <div class="rpg-bar xp"><i style="width:${xpPct}%"></i></div>
        </div>
        <div class="rpg-sec-title">外观切换 · 当前「${appDef.name}」<button type="button" class="wing-open" data-action="closet">衣橱 ›</button><button type="button" class="wing-open" data-action="wings">羽翼鉴赏 ›</button></div>
        <div class="rpg-pill-row">${appearancePillsHtml(d)}</div>
        <small class="rpg-app-hint">已解锁 ${d.unlockedAppearances.length}/5 形态 · 切换外观不改变战斗能力，立绘、头像与对白立即更新。</small>
        <div class="rpg-stat-grid">
          <div class="stat-box"><small>攻击</small><b>${st.atk}</b></div>
          <div class="stat-box"><small>暴击率</small><b>${Math.round(st.critRate * 100)}%</b></div>
          <div class="stat-box"><small>暴击伤害</small><b>${Math.round((st.critMult || 1.4) * 100)}%</b></div>
          <div class="stat-box"><small>移速</small><b>${Math.round(st.speedMult * 100)}%</b></div>
          <div class="stat-box"><small>技能倍率</small><b>${Math.round(st.power * 100)}%</b></div>
          <div class="stat-box"><small>伤害减免</small><b>${Math.round((st.damageReducePct || 0) * 100)}%</b></div>
        </div>
      </div>
    </div>
    <div class="rpg-sec-title">核心装备速览 · 星霜剑 +${s.sword - 1}</div>
    <div class="hero-gear-row">${eqMini}</div>
    <div class="rpg-quick-entries">
      ${btn("htab:evolve", evoCheck.ok ? "✦ 立即进化" : "龙族进化", evoCheck.ok)}
      ${btn("htab:talents", `三系天赋${ptSum.available ? ` (+${ptSum.available})` : ""}`, ptSum.available > 0)}
      ${btn("gear", "龙裔装备")}
      ${btn("pet", "旅途伙伴")}
      ${btn("bag", "锻造行囊")}
    </div>`
  );
}

function renderEvolutionTab(s, st, d, evoCheck) {
  const curDef = getDragonStageDef(d.stage);
  const appDef = getDragonStageDef(d.appearance);
  const nextDef = d.stage < 5 ? getDragonStageDef(d.stage + 1) : null;

  // Five-stage thumbnail rail. Every unlocked stage is also a quick appearance
  // switch, so the five unlocked forms can be swapped freely right from this tab.
  const trackHtml =
    `<div class="evo-track">${DRAGON_STAGES.map((stDef) => {
      const isStage = stDef.id === d.stage;
      const isApp = stDef.id === d.appearance;
      const isUnlocked = d.unlockedAppearances.includes(stDef.id);
      const cls =
        stDef.id < d.stage
          ? "done"
          : isStage
            ? "current"
            : stDef.id === d.stage + 1
              ? "next"
              : "locked";
      const tag = isStage && isApp ? "当前" : isStage ? "阶位" : isApp ? "外观" : "";
      const label = isUnlocked
        ? `切换为「${stDef.name}」外观（不改变战斗能力）`
        : `进化至 ${ROMAN[stDef.id - 1]} 阶后解锁`;
      return `<button class="evo-step ${cls}${isApp ? " is-app" : ""}" data-action="${isUnlocked ? "app:" + stDef.id : ""}" data-appearance="${stDef.id}" aria-pressed="${isApp}" title="${label}" ${isUnlocked ? "" : "disabled"}>
        <span class="evo-num">${isUnlocked && !isStage && !isApp ? "✓" : ROMAN[stDef.id - 1]}</span>${tag ? `<span class="evo-step-tag">${tag}</span>` : ""}
        ${stageImg(stDef.id, "evo-step-thumb")}
        <b>${stDef.name}</b>
        <small>Lv.${stDef.reqLevel}</small>
      </button>`;
    }).join("")}</div>` +
    `<small class="evo-track-hint">✦ 点击已解锁阶位切换外观 · 当前「${appDef.name}」· 属性与战斗能力始终按最高进化阶位结算</small>`;

  if (!nextDef) {
    // Max stage: the five-stage rail above is already the appearance switcher
    // (every unlocked step is a button), so no duplicate pill card is needed and
    // the final awakening card fits the first screen even with the inline note.
    return (
      trackHtml +
      `<div class="rpg-card evo-max">
        <div class="evo-portrait-wrap">${stageImg(5)}</div>
        <div class="evo-max-body">
          <h3>✦ ${curDef.name} · 终极觉醒达成</h3>
          <p>${curDef.desc}</p>
          <p class="evo-story">「${curDef.storyLine}」</p>
          <div class="evo-ability-list">${curDef.abilitiesDesc.map((a) => `<span>✦ ${a}</span>`).join("")}</div>
        </div>
      </div>
      <small class="evo-max-hint">✦ 已解锁 ${d.unlockedAppearances.length}/5 形态 · 当前外观「${appDef.name}」· 点击上方阶位可随时切换，能力与属性始终按最高阶结算。</small>`
    );
  }

  const statDiff = [
    ["攻击", `+${nextDef.bonus.atkFlat - curDef.bonus.atkFlat} / +${Math.round((nextDef.bonus.atkPct - curDef.bonus.atkPct) * 100)}%`],
    ["生命", `+${nextDef.bonus.hpFlat - curDef.bonus.hpFlat} / +${Math.round((nextDef.bonus.hpPct - curDef.bonus.hpPct) * 100)}%`],
    ["暴击", `+${Math.round((nextDef.bonus.critRate - curDef.bonus.critRate) * 100)}%`],
    ["移速", `+${Math.round((nextDef.bonus.speedPct - curDef.bonus.speedPct) * 100)}%`],
    ["赠予天赋点", `+${nextDef.rewardPoints}`],
  ];

  const matsHtml = MATERIAL_IDS.filter((id) => (nextDef.cost[id] || 0) > 0)
    .map((id) => {
      const mDef = DRAGON_MATERIALS[id];
      const have = d.materials[id] || 0;
      const need = nextDef.cost[id];
      const ok = have >= need;
      return `<div class="mat-card${ok ? " ok" : " lack"}">
        ${assetIconHtml(mDef.artKey || "mat_" + id, 36, "mat-img")}
        <div>
          <b>${mDef.name} <span class="${ok ? "diff-up" : "diff-dn"}">${have}/${need}</span></b>
          <small>${mDef.sources}</small>
        </div>
        ${ok ? `<span class="mat-ok" title="材料已备齐">✓ 已足</span>` : btn("trackMat:" + id, "追踪", false, false, "sm")}
      </div>`;
    })
    .join("");

  const trialMissing = evoCheck.missing?.find((m) => m.kind === "trial");

  return (
    trackHtml +
    `<div class="evo-compare">
      <div class="evo-col">
        <span class="rpg-crest">当前阶位</span>
        ${stageImg(curDef.id, "evo-thumb")}
        <h4>${curDef.name}</h4>
        <small>${curDef.visualDesc}</small>
        <small class="evo-col-note">${d.appearance === curDef.id ? "当前展示此形态" : `当前外观：${ROMAN[d.appearance - 1]} ${appDef.name}`}</small>
      </div>
      <div class="evo-arrow">✦ ➜</div>
      <div class="evo-col highlight">
        <span class="rpg-crest gold">下一阶预览</span>
        ${stageImg(nextDef.id, "evo-thumb")}
        <h4>${nextDef.name}</h4>
        <small>${nextDef.visualDesc}</small>
        <small class="evo-col-note">进化后解锁 ${ROMAN[nextDef.id - 1]} 阶外观与专属演出</small>
      </div>
    </div>
    <div class="rpg-card">
      <div class="rpg-sec-title">进化属性飞跃与解锁能力</div>
      <div class="rpg-pill-row">${statDiff.map(([k, v]) => `<span class="affix-pill">${k} ${v}</span>`).join("")}</div>
      <div class="evo-ability-list">${nextDef.abilitiesDesc.map((a) => `<span>✦ ${a}</span>`).join("")}</div>
    </div>
    <div class="rpg-card">
      <div class="rpg-sec-title">进化条件与材料（材料不足时可点击「追踪」）</div>
      <div class="evo-req-row">
        <span class="evo-req ${(s.level || 1) >= nextDef.reqLevel ? "ok" : "lack"}">等级 Lv.${s.level}/${nextDef.reqLevel}</span>
        <span class="evo-req ${(s.ore || 0) >= nextDef.cost.ore ? "ok" : "lack"}">星矿 ${s.ore}/${nextDef.cost.ore}</span>
        <span class="evo-req ${(s.coins || 0) >= nextDef.cost.coins ? "ok" : "lack"}">金币 ${s.coins}/${nextDef.cost.coins}</span>
        <span class="evo-req ${!trialMissing ? "ok" : "lack"}">${!trialMissing ? "✓ 觉醒剧情 / 试炼已达成" : `需完成觉醒剧情或${nextDef.name}试炼`}</span>
      </div>
      <div class="mat-list">${matsHtml}</div>
    </div>
    <div class="options evo-options">
      ${trialMissing ? btn("evoTrial:" + nextDef.id, `挑战「${nextDef.name}试炼」`, true) : ""}
      ${btn("doEvolve", evoCheck.ok ? `✦ 进化为「${nextDef.name}」` : evoCheck.reason || "条件未满", evoCheck.ok, !evoCheck.ok)}
    </div>`
  );
}

function renderTalentTab(s, uiState) {
  const treeId = uiState.talentTreeTab || "sword";
  const tt = ensureTalentTree(s);
  const sum = talentPointSummary(s);
  const treeMeta = TALENT_TREES.find((t) => t.id === treeId) || TALENT_TREES[0];
  const nodes = TALENT_NODES.filter((n) => n.tree === treeId);
  const unlockedTier2 = (s.dragon?.stage || 1) >= 2;

  const presetRow = `<div class="talent-bar">
    <div class="chip-row">
      ${tt.presets
        .map((pr, i) => btn("tpreset:" + i, `${i + 1}. ${esc(pr.name)}`, tt.activePreset === i, false, "sm"))
        .join("")}
      ${btn("treset", "重置天赋", false, sum.spent <= 0, "sm")}
    </div>
    <small>可用天赋点 <b style="color:#ffe58c">${sum.available}</b>（已用 ${sum.spent} / 总计 ${sum.total}：等级+${sum.fromLevel} 进化+${sum.fromDragon} 觉醒+${sum.fromAwakening} 回响+${sum.fromSoundscape}）</small>
  </div>`;

  const routeTabs = `<div class="rpg-pill-row talent-route-tabs">${TALENT_TREES.map(
    (tr) =>
      `<button class="rpg-pill rpg-talent-tab${tr.id === treeId ? " active" : ""}" style="border-color:${tr.color}99;--tr-color:${tr.color}" data-action="ttree:${tr.id}" title="${tr.name} · ${tr.subtitle}">${assetIconHtml("talent_" + tr.id, 18, "talent-tab-icon")}<span class="tt-label"><b style="color:${tr.color}">${tr.name}</b><small>${tr.subtitle}</small></span></button>`,
  ).join("")}</div>`;

  // Compute SVG connector lines between parent & child nodes in the 3-col × 6-row grid.
  // Rows are 52px with 10px gaps (total 362px) so percentages map to exact row centres.
  const nodePos = (n) => ({
    x: n.col === 0 ? 16.5 : n.col === 1 ? 50 : 83.5,
    y: (((n.tier - 1) * 62 + 26) / 362) * 100,
  });
  const linesSvg = nodes
    .filter((n) => n.parent && TALENT_MAP[n.parent])
    .map((n) => {
      const p = nodePos(TALENT_MAP[n.parent]);
      const c = nodePos(n);
      const active = talentRank(s, n.parent) > 0;
      return `<line x1="${p.x}%" y1="${p.y}%" x2="${c.x}%" y2="${c.y}%" stroke="${active ? treeMeta.color : "#475a7d"}" stroke-width="${active ? 2.6 : 1.5}" stroke-dasharray="${active ? "" : "4 4"}" opacity="${active ? 0.9 : 0.45}"/>`;
    })
    .join("");

  const selId = uiState.selectedTalent || nodes[0]?.id;
  const selNode = TALENT_MAP[selId] || nodes[0];
  const selRank = talentRank(s, selNode.id);
  const selCheck = canAllocateTalent(s, selNode.id);

  const cellsHtml = nodes
    .map((n) => {
      const rk = talentRank(s, n.id);
      const ck = canAllocateTalent(s, n.id);
      const cls =
        rk >= n.maxRank
          ? "maxed"
          : rk > 0
            ? "lit"
            : ck.ok
              ? "avail"
              : "locked";
      return `<button class="tnode ${cls}${n.isCapstone ? " capstone" : ""}${selNode.id === n.id ? " selected" : ""}"
        style="grid-column:${n.col + 1};grid-row:${n.tier};--tc:${treeMeta.color}"
        data-action="tselect:${n.id}">
        <span class="tnode-name">${n.isCapstone ? "✦ " : ""}${n.name}</span>
        <span class="tnode-rank">${rk}/${n.maxRank}</span>
      </button>`;
    })
    .join("");

  const detailCard = `<div class="rpg-card talent-detail" style="border-color:${treeMeta.color}88">
    <div class="talent-detail-head">
      <div>
        <b style="color:${treeMeta.color}">${selNode.isCapstone ? "✦ 终极天赋 · " : ""}${selNode.name}</b>
        <span class="rpg-crest">等级 ${selRank}/${selNode.maxRank}</span>
      </div>
      ${btn("talloc:" + selNode.id, selRank >= selNode.maxRank ? "已满级" : "加点 +1", selCheck.ok, !selCheck.ok, "sm")}
    </div>
    <small style="color:#eaf2ff"><b>当前效果：</b>${selRank > 0 ? selNode.desc(selRank) : "未激活"}</small>
    ${selRank < selNode.maxRank ? `<small style="color:#9ef2ff"><b>下一级：</b>${selNode.nextDesc(selRank)}</small>` : ""}
    ${!selCheck.ok && selRank < selNode.maxRank ? `<small style="color:#ffbc9c">${selCheck.reason}</small>` : ""}
  </div>`;

  return (
    presetRow +
    routeTabs +
    (!unlockedTier2
      ? `<div class="rpg-notice">提示：第 1 层基础天赋可立即学习；进化至二阶「星辉觉醒」后全面解锁全部 24 个高阶天赋节点！</div>`
      : "") +
    `<div class="talent-tree-stage">
      <svg class="talent-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${linesSvg}</svg>
      <div class="talent-grid">${cellsHtml}</div>
    </div>` +
    detailCard
  );
}

// The field journal in the cottage uses its own .echo-card flex rows.
// These are illustrated pages, with separate text and reward areas.
const soundViews = {
  chimes: ["village", 30], birds: ["grove", 24], waves: ["bay", 43],
  cicadas: ["nightGorge", 83], melody: ["starlit1", 26], anthem: ["nightTower", 91],
};
function rewardList(r) {
  const rewards = [
    ["金币", r.coins], ["星矿", r.ore], ["星辉结晶", r.starlight],
    ["月华龙鳞", r.moonscale], ["龙魂核心", r.soulcore], ["天赋点", r.points],
  ];
  return rewards.filter(([,n]) => n).map(([name,n]) =>
    `<span>${name} <b>+${n}</b></span>`).join("");
}

function renderEchoesTab(s) {
  const sc = ensureSoundscape(s);
  const prog = soundscapeProgress(s);
  const cards = WORLD_SOUNDS.map((w) => {
    const on = !!sc.unlocked[w.id];
    const claimed = !!sc.claimed[w.id];
    const [art, horizon] = soundViews[w.id];
    const status = !on ? "沉寂中" : claimed ? "已领取" : "领取奖励";
    const action = on && !claimed
      ? btn("soundClaim:" + w.id, status, true, false, "sm")
      : `<span class="chime-status">${claimed ? "✓ " : ""}${status}</span>`;
    return `<article class="chime-page${on ? "" : " dormant"}" aria-labelledby="sound-${w.id}">
      <div class="chime-scene" style="--scenery:url('art/${art}.webp');--horizon:${horizon}%">
        <span>${on ? "♫" : "♪"}　${w.zoneName}${on ? "　·　已恢复" : ""}</span>
        <h3 id="sound-${w.id}">${w.name}</h3>
      </div>
      <div class="chime-story">${on
        ? `<div>${w.desc}</div><div class="chime-change">场景变化　${w.visualEffect}</div><div class="chime-voice">${w.npcLine}</div>`
        : `<div>解锁条件　${w.unlockHint}</div>`}</div>
      <div class="chime-foot">
        <div class="chime-rewards" aria-label="收藏奖励">${rewardList(w.reward)}</div>
        ${action}
      </div>
    </article>`;
  }).join("");

  const grandReady = prog.complete && !sc.grandClaimed;
  return `<section class="chime-book" aria-label="铃谷回响">
    <div class="chime-progress">
      <div class="rpg-meter-label"><span>世界之声 · 恢复进度</span><b>${prog.count} / ${prog.total}（${prog.pct}%）</b></div>
      <div class="rpg-bar xp"><i style="width:${prog.pct}%"></i></div>
      <small>每找回一种声音，当地就会响起新的旋律。回去看看风景的变化，也听听伙伴怎么说。</small>
    </div>
    ${mirrorLink(s)}
    <div class="chime-pages">${cards}</div>
    <div class="chime-grand">
      <div>
        <strong>✦　集齐 ${prog.total} 处回响 · 称号「${GRAND_ECHO_REWARD.title}」</strong>
        <div class="chime-rewards">${rewardList(GRAND_ECHO_REWARD)}</div>
      </div>
      ${sc.grandClaimed ? `<span class="chime-status">✓ 已达成</span>` : btn("soundClaim:grand", grandReady ? "领取终极奖励" : "尚未集齐", grandReady, !grandReady, "sm")}
    </div>
  </section>`;
}

export function renderCompanionHub(s, uiState) {
  const comp = ensureCompanion(s);
  const viewIdx = uiState.petTab ?? s.pet ?? 0;
  const prof = COMPANION_PROFILES[viewIdx] || COMPANION_PROFILES[0];
  const unlocked = isCompanionUnlocked(s, viewIdx);
  const bond = s.bonds[viewIdx] || 0;
  const bondPct = Math.round((bond / BOND_MAX) * 100);
  const comboReady = isComboUnlocked(s, viewIdx);

  const switcher = `<div class="rpg-tabs">${COMPANION_PROFILES.map((p) => {
    const lk = !isCompanionUnlocked(s, p.id);
    return `<button class="rpg-tab${viewIdx === p.id ? " active" : ""}" data-action="ptab:${p.id}">${p.name} ${lk ? "🔒" : `Lv.${s.bonds[p.id] || 0}`}</button>`;
  }).join("")}</div>`;

  const sideId = viewIdx === 0 ? "star_pastry" : "nameless_song";
  const sideDef = AWAKENING_SIDES[sideId];
  const sideStep = s.awakening?.sides?.[sideId] || 0;
  const sideDone = sideStep >= sideDef.steps.length;

  const giftsHtml = GIFT_DEFS.map((g) => {
    const isFav = g.favPet === -1 || g.favPet === viewIdx;
    const owned = g.useMeal ? s.meals || 0 : comp.gifts[g.id] || 0;
    const label = owned > 0 ? `赠送 (${owned})` : g.useMeal ? "需海钓" : `${g.price}金赠礼`;
    const dis = !unlocked || bond >= BOND_MAX || (g.useMeal && owned <= 0);
    return `<div class="gift-card${isFav ? " fav" : ""}">
      <div class="gift-copy">
        <b>${g.name}${isFav ? ` <span class="fav-tag">♥ 最爱 +${g.bondGain + g.favBonus}</span>` : ` <small class="gift-gain">+${g.bondGain}</small>`}</b>
        <small>${g.desc}</small>
      </div>
      ${btn(`gift:${viewIdx}:${g.id}`, label, isFav && !dis, dis, "sm gift-btn")}
    </div>`;
  }).join("");

  const storiesHtml = prof.stories
    .map((st) => {
      const open = unlocked && bond >= st.bond;
      return `<div class="story-card${open ? "" : " locked"}">
        <b>${open ? "✦" : "🔒"} ${st.title} <small>羁绊 Lv.${st.bond}</small></b>
        <small>${open ? st.text : `将${prof.name}羁绊提升至 ${st.bond} 级解锁回忆`}</small>
      </div>`;
    })
    .join("");

  return (
    switcher +
    `<div class="rpg-card pet-hero" style="border-color:${prof.hue}88">
      <div class="pet-portrait"><i class="folk" style="background-position:${(prof.sprite % 3) * 50}% ${Math.floor(prof.sprite / 3) * 50}%"></i></div>
      <div class="pet-hero-body">
        <div class="rpg-name-head pet-head">
          <div>
            <h3 style="color:${prof.hue}">${prof.name} · ${prof.title}</h3>
            <small>${prof.role}</small>
          </div>
          ${unlocked ? btn("pet" + viewIdx, s.pet === viewIdx ? "同行出战中" : "切换出战", s.pet !== viewIdx, s.pet === viewIdx, "sm pet-switch") : `<span class="rpg-crest">未入队</span>`}
        </div>
        <div class="rpg-meter" style="margin-top:8px">
          <div class="rpg-meter-label"><span>羁绊等级</span><b>Lv.${bond} / ${BOND_MAX}</b></div>
          <div class="rpg-bar hp"><i style="width:${bondPct}%;background:linear-gradient(90deg,${prof.hue},#ffe894)"></i></div>
        </div>
        <div class="pet-skills">
          <small class="pet-skill"><b>探索能力：</b>${prof.exploreSkill}</small>
          <small class="pet-skill"><b>战斗能力：</b>${prof.combatSkill}</small>
        </div>
      </div>
    </div>
    <div class="rpg-card combo-preview" style="border-color:${prof.hue}99">
      <div class="combo-preview-row">
        ${assetIconHtml("combo_icons", 48, "combo-crest-img")}
        <div class="combo-copy">
          <div class="echo-head">
            <b style="color:${prof.hue}">✦ 双人合击 · ${prof.combo.name}</b>
            <span class="rpg-crest ${comboReady ? "gold" : ""}">${comboReady ? "已解锁 · N 键释放" : `羁绊 Lv.${prof.combo.unlockBond} 解锁`}</span>
          </div>
          <small>${prof.combo.desc}</small>
        </div>
      </div>
    </div>
    <div class="rpg-sec-title">赠送礼物（金币 ${s.coins} · 鲜鱼餐 ${s.meals} · 铃光花 ${s.flowers}）</div>
    <div class="gift-grid">${giftsHtml}</div>
    <div class="rpg-sec-title">专属伙伴任务 · ${sideDef.title}</div>
    <div class="rpg-card echo-foot">
      <div>
        <b>${sideDef.title} · ${sideDone ? "已完成" : `${sideStep}/${sideDef.steps.length}`}</b>
        <small>${sideDone ? "已圆满完成并获得专属奖励" : sideDef.unlockCheck(s) ? sideDef.steps[sideStep].title : sideDef.hint}</small>
      </div>
      ${!sideDone && sideDef.unlockCheck(s) ? btn("awSide:" + sideId, "追踪任务", true, false, "sm") : ""}
    </div>
    <div class="rpg-sec-title">${prof.name}的羁绊故事（上限 20 级）</div>
    <div class="story-list">${storiesHtml}</div>
    <div class="options">
      ${btn("feed", "铃光花喂食 (+1)", false, !unlocked || bond >= BOND_MAX, "sm")}
      ${btn("album", "海湾鱼类图鉴", false, false, "sm")}
    </div>`
  );
}

export function renderAwakeningJournal(s, mainJournalHtml) {
  const aw = ensureAwakening(s);
  const unlocked = isAwakeningUnlocked(s);
  const node = currentAwakeningNode(s);
  const chap = awakeningChapterOf(aw.step);
  const pct = Math.round((aw.step / AWAKENING_NODES.length) * 100);

  let awCard = "";
  if (!unlocked) {
    awCard = `<div class="rpg-card">
      <div class="echo-head"><b>✦ 觉醒篇章 ·《龙角下的星光》</b><span class="rpg-crest">主线结局后解锁</span></div>
      <small>包含 8 章 22 个剧情节点、3 次抉择、四方星盘解谜与专属觉醒 Boss「镜渊星影」。完成主线任一结局即可无缝开启！</small>
    </div>`;
  } else if (!node) {
    awCard = `<div class="rpg-card echo-grand">
      <div>
        <b>✦《龙角下的星光》全 8 章已圆满完成（22/22）</b>
        <small>你已在沉星王庭击败镜渊星影 ${aw.bossKills || 1} 次。可随时前往沉星王庭龙魂法阵再战镜渊星影获取龙魂核心！</small>
      </div>
      ${btn("warp2", "再战镜渊", true, false, "sm")}
    </div>`;
  } else {
    const rew = node.reward || {};
    const rewParts = [
      rew.xp ? `经验+${rew.xp}` : "",
      rew.coins ? `金币+${rew.coins}` : "",
      rew.starlight ? `星辉结晶+${rew.starlight}` : "",
      rew.moonscale ? `月华龙鳞+${rew.moonscale}` : "",
      rew.soulcore ? `龙魂核心+${rew.soulcore}` : "",
      rew.points ? `天赋点+${rew.points}` : "",
      rew.gear ? `神话装备` : "",
    ]
      .filter(Boolean)
      .join(" · ");
    awCard = `<div class="rpg-card" style="border-color:#d49cffaa">
      <div class="echo-head">
        <b style="color:#ebd2ff">✦《龙角下的星光》· ${chap.title}</b>
        <span class="rpg-crest gold">推荐 Lv.${node.recLevel} · ${aw.step}/${AWAKENING_NODES.length}</span>
      </div>
      <div class="rpg-bar xp" style="margin:6px 0"><i style="width:${pct}%"></i></div>
      <p style="margin:6px 0"><b>当前目标：</b>${zones[node.zone]} · ${node.title}</p>
      <small style="color:#ffe4a6">奖励预览：${rewParts || "剧情推进"}</small>
      <div class="options" style="justify-content:flex-start;margin-top:8px">
        ${btn("awTrack", aw.tracked ? "✦ 自动寻路中" : "追踪并寻路", true, false, "sm")}
        ${btn("htab:evolve", "查看龙族进化", false, false, "sm")}
      </div>
    </div>`;
  }

  const sidesHtml = AWAKENING_SIDE_KEYS.map((id) => {
    const def = AWAKENING_SIDES[id];
    const step = aw.sides?.[id] || 0;
    const open = def.unlockCheck(s);
    const done = step >= def.steps.length;
    return `<div class="rpg-card echo-foot">
      <div>
        <b>伙伴支线 · ${def.title}（${done ? "已完成" : `${step}/${def.steps.length}`}）</b>
        <small>${done ? "已领取伙伴羁绊与进化材料奖励" : open ? `${zones[def.steps[step].zone]} · ${def.steps[step].title}` : def.hint}</small>
      </div>
      ${open && !done ? btn("awSide:" + id, aw.trackedSide === id ? "寻路" : "追踪", true, false, "sm") : ""}
    </div>`;
  }).join("");

  const doneNodes = AWAKENING_NODES.slice(0, aw.step);
  const historyHtml = doneNodes.length
    ? `<details class="rpg-details"><summary>已完成觉醒节点回顾（${doneNodes.length}/22）</summary><div class="done-list">${doneNodes
        .map((n) => `<small>✓ [${AWAKENING_CHAPTERS[n.chapter].title}] ${n.title}</small>`)
        .join("")}</div></details>`
    : "";

  const n = s.stage;
  const target =
    objectives[n] +
    (n === 4 ? " " + s.kills + "/4" : n === 1 ? " " + s.flowers + "/2" : "");
  const pages = s.pages.filter(Boolean).length;

  return (
    awCard +
    sidesHtml +
    historyHtml +
    `<div class="rpg-sec-title">铃谷主线与经典支线</div>` +
    `<div class="rpg-card echo-foot">
      <div>
        <b>${n === 11 ? "自由探索" : "主线"} · ${chapters[chapter(n)]}</b>
        <small>${n === 11 ? "主线已完成 · 星龙试炼为自选挑战，优先探索觉醒篇章与委托板" : target}</small>
      </div>
      ${n === 11 ? btn("bounty", "委托板", true, false, "sm") : btn("track:main", "寻路", true, false, "sm")}
    </div>` +
    mainJournalHtml +
    `<div class="rpg-sec-title">失落的乐谱（${pages}/3）</div>` +
    s.pages
      .map((p, i) => `<small style="display:block;margin:4px 0">${zones[i]} · ${p ? scenes.pages[i][1] : "尚未找到"}</small>`)
      .join("") +
    `<div class="options">${btn("help", "操作指南")}${btn("htab:echoes", "铃谷回响")}</div>`
  );
}

export function renderAwakeningPuzzle(game) {
  const seq = game.puzzleSeq || 0;
  return `<p>按月林古泉映出的星界顺序，依次共鸣四座星盘石：</p>
    <div class="puzzle-progress">${PUZZLE_SEQUENCE.map(
      (name, i) => `<span class="rpg-crest ${i < seq ? "gold" : ""}">${i < seq ? "✦ " + name : `星位 ${i + 1}`}</span>`,
    ).join("")}</div>
    <p><small>提示：北极星指引方向 → 晨曦铃唤醒林间 → 月林泉映照星轨 → 潮汐星连接海湾。</small></p>
    <div class="options">${PUZZLE_SEQUENCE.map((name, i) =>
      btn("awPuz:" + i, `✦ ${name}`, i === seq, i < seq),
    ).join("")}</div>`;
}

export function renderAwakeningChoice(s, stepIdx) {
  const node = AWAKENING_NODES[stepIdx];
  if (!node || !node.choices) return "<p>剧情抉择已结束。</p>";
  return `<p><b>${node.title}</b></p>
    <p>露弥的心意将铭刻于星界龙魂之中，请选择你的回应：</p>
    <div class="options" style="flex-direction:column;align-items:stretch">
      ${node.choices.map((c, j) => btn(`awAns:${stepIdx}:${j}`, `✦ ${c}`, true)).join("")}
    </div>`;
}
