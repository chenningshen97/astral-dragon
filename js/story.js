import {relicState250,relicStats250} from "./relic250.js";
import {normalize244} from "./academyData244.js";
import {school241} from "./flowData241.js";
import {railState} from "./railState240.js";
import {covenantState} from "./covenant232.js";
import {omensState} from "./omens232.js";
function veilState(raw){return {...covenantState(raw),omens:omensState(raw?.omens)};}
import {journeyState} from "./journey230.js";
import {masteryState} from "./mastery230.js";
import {wildState} from "./wildState230.js";
import {hamletState} from "./hamletState230.js";
import {snowState} from "./winter222.js";
import {denState} from "./den222.js";
import {frostState} from "./frostBattle222.js";
import {nurseryState} from "./nursery221.js";
import {gardenState} from "./garden221.js";
import {flightState} from "./flight221.js";
import {wyrmState} from "./wyrmBattle221.js";
import {islandState} from "./isles220.js";
import {starState220} from "./stars220.js";
import {seaState} from "./sea219.js";
import {ancientState} from "./ancient218.js";
import {spiritState} from "./spirits217.js";
import {forgeState} from "./forge217.js";
import {trailState} from "./roads211.js";
import {summerState} from "./tides21.js";
import {skyState} from "./sky2.js";
import {CITIES as SKY_NAMES} from "./saga2Story.js";
import { arsenalState } from "./arsenal.js";
import { odysseyState } from "./travel.js";
import { momentsState } from "./moments.js";
import { decorState } from "./decor.js";
import { nianState } from "./nian.js";
import { springState } from "./spring.js";
import { festivalState } from "./festival.js";
import { normalizeOutfit } from "./wardrobe.js";
import { createTerrace, sanitizeTerrace } from "./terrace.js";
import { createWild, sanitizeWild } from "./wild.js";
import { CROPS, PLOT_COUNT, createCottage, sanitizeCottage } from "./cottage.js";
import { createEchoes, sanitizeEchoes } from "./encounters.js";
import { trialRecord } from "./trials.js";
import { catchFish, fullNet } from "./fishing.js";
import { createGearState, sanitizeGearState, gearBonuses } from "./gear.js";
import { createBountyState, sanitizeBountyState } from "./bounty.js";
import {
  createDragonState,
  sanitizeDragonState,
  dragonStatBonuses,
  dragonAbilities,
} from "./dragon.js";
import {
  createTalentState,
  sanitizeTalentState,
  allocateTalent,
  talentBonuses,
} from "./talents.js";
import {
  BOND_MAX,
  createCompanionState,
  sanitizeCompanionState,
  addBond,
} from "./companions.js";
import { createAwakeningState, sanitizeAwakeningState } from "./awakening.js";
import { createSoundscapeState, sanitizeSoundscapeState } from "./soundscape.js";

export const zones = ["铃兰小镇", "萤火月林", "沉星王庭", "风铃海湾", "青篁溪", "白鹿雪岭", "沉星地宫", ...SKY_NAMES];
export const chapters = [
  "没有声音的早晨",
  "林间的回响",
  "向黎明许愿",
  "风吹过铃谷",
];
export const objectives = [
  "和守钟人米菈交谈",
  "采集两株铃光花",
  "唤醒桥边的小狐狸",
  "穿过石桥，前往月林",
  "驱散四只梦魇",
  "调查月林深处的星门",
  "重奏星门的旋律",
  "进入沉星王庭",
  "击败噬音星龙",
  "决定最后一声钟鸣",
  "回镇告诉米菈",
  "自由探索",
];
export function chapter(n) {
  return n < 4 ? 0 : n < 7 ? 1 : n < 10 ? 2 : 3;
}
export const names = {
  m: "米菈",
  h: "露弥",
  f: "小满",
  b: "青羽",
  d: "守夜的星龙",
  n: "旧日回声",
};
export const scenes = {
  intro: [
    [
      "m",
      "米菈举起一块写满字的木板。「别紧张。不是你的耳朵坏了。今天早上，全镇的声音都不见了。」",
    ],
    [
      "h",
      "我试着摇动角上的小铃铛。什么声音也没有……只有桥边一团橘色的小毛球，朝我竖起了耳朵。",
    ],
    [
      "m",
      "「小满还听得见！可它守了一夜，已经饿得走不动了。摘两株金色的铃光花给它，好吗？」",
    ],
  ],
  fox: [
    ["f", "……阿嚏！终于有人听得到我了。我还以为，再也没机会开口讨一块花饼了。"],
    ["h", "你听见最后的钟声了吗？"],
    [
      "f",
      "嗯，一头龙把它叼进了月林。它哭得好伤心……带上我吧。我会帮你赶走那些黑乎乎的梦！",
    ],
  ],
  gate: [
    ["b", "你听过一千个人同时许愿的声音吗？我是青羽，那天我站在星龙的肩上。"],
    ["n", "「让冬天赶快过去。」「愿我的孩子平安。」「明天，让我勇敢一点吧。」"],
    [
      "b",
      "每敲一次钟，星龙就要醒来，替人们守一整夜。已经一百年了。它连自己的名字都忘了。",
    ],
    ["h", "所以它藏起了钟声……教我开门的旋律吧。我想亲口问问它。"],
  ],
  king: [
    ["d", "别再敲了……我真的，好困。"],
    ["h", "我不是来许愿的。让我帮你劈开这些噩梦！"],
    ["f", "看到红色预警就闪开，等它扑空再反击。它的鳞片会碎的！"],
  ],
  wish: [
    [
      "d",
      "我的名字……原来叫「晚安」。谢谢你，露弥。还剩最后一声钟鸣。你想把它送给谁？",
    ],
    ["h", "我把手放在星钟上。它的心跳隔着指尖传来，和我的一模一样。"],
  ],
  ending0: [
    [
      "m",
      "听！是面包出炉的铃声，小孩踩过水洼的声音……你真的把镇子的早晨带回来了！",
    ],
    [
      "h",
      "这一次，我们轮流守夜。轮到我的时候，小满已经在钟楼上铺好了两床被子。",
    ],
    ["n", "结局「一千零一个守夜人」  ·  解锁星龙试炼"],
  ],
  ending1: [
    [
      "m",
      "大家都听见了一首摇篮曲。钟楼安静下来的那一刻，所有人都想起了自己唱过的歌。",
    ],
    [
      "h",
      "星龙睡着了。镇民们约好，今后用自己的歌声唤醒清晨。只是小满唱得实在太响了。",
    ],
    ["n", "结局「晚安，好梦」  ·  解锁星龙试炼"],
  ],
  pages: [
    ["n", "手稿 Ⅰ　「钟舌是用第一场雪铸成的。敲响它，要用最轻的力气。」"],
    ["n", "手稿 Ⅱ　「若你听见了哭声，请把耳朵贴近龙角。那是它在梦里求救。」"],
    [
      "n",
      "手稿 Ⅲ　「我给它起名晚安。愿这个名字，有一天也能成为送给它的祝福。」",
    ],
  ],
  idle: [
    [
      "m",
      "你找到的乐谱残页是初代守钟人留下的。三处宝箱里各有一页。收齐时，我给你的星坠就会醒来。",
    ],
  ],
};
export const cardNames = ["龙牙", "龙鳞", "星翼"];
export const bonds = [
  [
    "小满",
    "我已经想起来了！钟声停下来的时候，你的脚步声还在。下次我会循着它找到你。",
    "你看，我的尾巴尖也在发光！以后不管你往哪边跑，我都能跟上。",
  ],
  [
    "青羽",
    "守钟人教我唱的第一首曲子，是在风里给迷路的人指方向。现在，我把它唱给你。",
    "你的铃铛和我的歌声，合起来刚好是一整个春天。",
  ],
];
export const petNames = ["小满", "青羽"];

export const HINT_KEYS = [
  "break",
  "air",
  "perfect",
  "rating",
  "rankS",
  "rankSSS",
];
export const HINT_TEXTS = {
  break: "敌人已破韧，点击星穹斩发动处决",
  air: "挑飞后松开普攻，再次点按即可追击",
  perfect: "闪避成功，立即普攻发动瞬反",
  rating: "交替使用不同招式，保持无伤可提升战斗评价",
  rankS: "龙吟觉醒，武器流光已激活",
  rankSSS: "永夜龙魂已觉醒",
};
export function createHintState() {
  return {
    break: false,
    air: false,
    perfect: false,
    rating: false,
    rankS: false,
    rankSSS: false,
  };
}
export function sanitizeHintState(raw) {
  const out = createHintState();
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    for (const k of HINT_KEYS) out[k] = !!raw[k];
  }
  return out;
}

export function fresh() {
  return {
    version: 1,
    side: sideState(),
    swordTrials: trialRecord(),
    fish: [0, 0, 0, 0, 0],
    meals: 0,
    zone: 0,
    level: 1,
    xp: 0,
    coins: 80,
    hp: 120,
    potions: 3,
    flowers: 0,
    ore: 0,
    sword: 1,
    points: 0,
    talents: [0, 0, 0],
    stage: 0,
    kills: 0,
    pages: [false, false, false],
    pet: 0,
    bonds: [0, 0],
    ending: null,
    garden: 0,
    harvest: {},
    trial: 0,
    clock: 0,
    gear: createGearState(),
    explored: {},
    events: {},
    bounties: createBountyState(),
    dragon: createDragonState(),
    talentTree: createTalentState(),
    companion: createCompanionState(),
    awakening: createAwakeningState(),
    soundscape: createSoundscapeState(),
    hints: createHintState(),
    cottage: createCottage(),
    echoes: createEchoes(),
    festival: festivalState(),
    spring: springState(),
    nian: nianState(), spirits:spiritState(), ancient:ancientState(), sea:seaState(), isles:islandState(),stars220:starState220(),
    relic250:relicState250(),
    academy244:normalize244(),school241:school241(),rail240:railState(),veil232:veilState(),journey230:journeyState(),mastery230:masteryState(),wild230:wildState(),hamlet230:hamletState(),
    snow222:snowState(),den222:denState(),frost222:frostState(),
    nursery221:nurseryState(),garden221:gardenState(),flight221:flightState(),wyrm221:wyrmState(),
    forge217: forgeState(),
    trail: trailState(), summer: summerState(), sky: skyState(), odyssey: odysseyState(), arsenal: arsenalState(), moments: momentsState(), decor: decorState(),
    life: {outfit:normalizeOutfit(), terrace:createTerrace(), wild:createWild()},
  };
}

export const stats = (s) => {
  const gb = gearBonuses(s),rb = relicStats250(s);
  const db = dragonStatBonuses(s);
  const tb = talentBonuses(s);
  const useLegacy = !s.talentTree;
  const baseMax =
    120 +
    (fullNet(s) ? 30 : 0) +
    14 * (s.level - 1) +
    (useLegacy ? 25 * (s.talents?.[1] || 0) : tb.hpFlat) +
    (s.ending === 1 ? 40 : 0) +
    gb.hpFlat +
    db.hpFlat;
  // Starfrost Sword forging (+6/lvl) integrates cleanly with equipped weapon, sets, dragon stage & talents without double-counting.
  const baseAtk =
    16 +
    3 * (s.level - 1) +
    6 * (s.sword - 1) +
    (useLegacy ? 4 * (s.talents?.[0] || 0) : tb.atkFlat) +
    (s.ending === 0 ? 6 : 0) +
    gb.atkFlat +
    db.atkFlat;
  const coolSub = useLegacy ? 0.6 * (s.talents?.[2] || 0) : tb.skillCoolFlat;
  const rawCool = (6 - coolSub) * (1 - gb.cdrPct - rb.cool);
  return {
    max: Math.round(baseMax * (1 + gb.hpPct + db.hpPct + tb.hpPct + rb.hp)),
    atk: Math.round(baseAtk * (1 + gb.atkPct + db.atkPct + rb.atk)),
    cool: Math.max(1.6, Math.round(rawCool * 100) / 100),
    next: 50 + 22 * (s.level - 1),
    power:
      (s.pages.every(Boolean) ? 1.35 : 1) *
      (1 + gb.skillPowerPct + tb.skillPowerPct + rb.skill),
    critRate: Math.min(0.95, gb.critRate + db.critRate + tb.critRate + rb.crit),
    critMult: 1.4 + tb.critMultBonus + rb.critical,
    speedMult: 1 + gb.speedPct + db.speedPct + rb.speed,
    dashCoolMult: Math.max(0.45, 1 - gb.cdrPct * 0.6 - tb.dashCdrPct),
    artCoolMult: Math.max(0.55, 1 - gb.cdrPct * 0.5 - tb.artCdrPct - rb.cool),
    damageReducePct: tb.damageReducePct,
    healMult: tb.healMult + rb.heal,
    energyGainMult: tb.energyGainMult,
    starfrost4: gb.starfrost4,
    moonwing4: gb.moonwing4,
    bellheart4: gb.bellheart4,
    talents: tb,
    dragon: dragonAbilities(s),
  };
};

// Reuse the unrounded ratio over a series of gear/talent swaps. A real
// hit, heal or other cap change starts a new series. Never persist this.
const buildHealth = new WeakMap();
export function changeBuild(s, change, ...args) {
  const previous = stats(s).max;
  const result = change(s, ...args);
  const next = stats(s).max;
  if (next === previous) return result;
  if (s.hp <= 0 || s.hp >= previous) {
    buildHealth.delete(s);
    if (s.hp > 0) s.hp = next;
  } else {
    let base = buildHealth.get(s);
    if (!base || base.lastHp !== s.hp || base.lastMax !== previous) {
      base = { hp: s.hp, max: previous };
      buildHealth.set(s, base);
    }
    s.hp = Math.max(1, Math.min(next - 1, Math.round(base.hp * next / base.max)));
    base.lastHp = s.hp;
    base.lastMax = next;
  }
  return result;
}

// Both fishing spots grant the permanent collection bonus only once.
export function reelFish(s, spot, position) {
  const previous = stats(s).max;
  const result = catchFish(s, spot, position);
  if (result?.first && fullNet(s) && s.hp > 0) {
    const next = stats(s).max;
    s.hp = Math.min(next, s.hp + next - previous);
  }
  return result;
}

export function gain(s, xp, coins) {
  s.coins += coins;
  s.xp += xp;
  const level = s.level;
  while (s.xp >= stats(s).next) {
    s.xp -= stats(s).next;
    s.level++;
    s.points++;
    s.hp = stats(s).max;
  }
  return s.level - level;
}

export function improve(s, id) {
  const pay = (gold, flowers = 0, ore = 0) => {
    if (s.coins < gold || s.flowers < flowers || s.ore < ore) return false;
    s.coins -= gold;
    s.flowers -= flowers;
    s.ore -= ore;
    return true;
  };
  if (id === "sword" && s.sword < 10 && pay(s.sword * 45, 0, s.sword))
    s.sword++;
  else if (id === "brew" && pay(0, 2)) s.potions++;
  else if (
    id === "meal" &&
    s.meals > 0 &&
    s.stage >= 3 &&
    s.bonds[s.pet] < BOND_MAX
  ) {
    addBond(s, s.pet, 2);
    s.meals--;
  } else if (id === "feed" && s.stage >= 3 && s.bonds[s.pet] < BOND_MAX && pay(15, 1))
    addBond(s, s.pet, 1);
  else if (id === "heal" && s.potions > 0 && s.hp < stats(s).max) {
    const st = stats(s);
    s.potions--;
    s.hp = Math.min(st.max, s.hp + Math.round(st.max * 0.55 * st.healMult));
  } else if (/^t[012]$/.test(id) && s.points > 0) {
    const nodeId = ["sw_mastery", "gd_vitality", "dr_breath"][+id[1]];
    const res = changeBuild(s, allocateTalent, nodeId);
    if (!res.ok) return false;
  } else return false;
  return true;
}

// This game owns only these save keys. Never read, import or erase data belonging to other games on this origin.
export const key = (i) => "bellvale.story.1." + i;
export const backupKey = (i) => "bellvale.backup.1." + i;

// A rollback can leave the newer life block intact while reducing the
// cottage to three beds. Protect this slot before expanding it again.
function needsLifeUpgrade(x) {
  const c = x.cottage;
  return !x.life?.outfit || !x.life.terrace || !x.life.wild ||
    !Array.isArray(c?.plots) || c.plots.length !== PLOT_COUNT ||
    !c.pantry || CROPS.some(({id}) => !Object.hasOwn(c.pantry,id));
}

// Preserve every distinct pre-upgrade save, including after a downgrade.
// Let storage errors propagate so start() never writes over an unbacked slot.
export function preserveOriginal(storage, slot, raw) {
  const root = backupKey(slot);
  const previous = storage.getItem(root);
  if (previous === null) return storage.setItem(root, raw);
  if (previous === raw) return;
  const old = JSON.parse(raw);
  let suffix;
  if (!old.cottage || !old.echoes) suffix = ".pre170";
  else if (needsLifeUpgrade(old)) suffix = ".pre175";
  else if (!old.festival) suffix = ".pre180";
  else if (!old.spring) suffix = ".pre190";
  else if (!old.nian) suffix = ".pre195";
  else if (!Number.isFinite(old.nian.fullness)) suffix = ".pre196";
  else if (!old.odyssey || !old.arsenal || !old.decor || !old.moments) suffix = ".pre199";
  else if (!old.sky) suffix = ".pre200";
  else if (!old.summer) suffix = ".pre210";
  else if (!old.trail) suffix = ".pre211";
  else if(!old.spirits) suffix=".pre217";
  else if(!old.ancient||!old.spirits.gear) suffix=".pre218";
  else if(!old.sea) suffix=".pre219";
  else if(!old.isles||!old.stars220) suffix=".pre220";
  else if(!old.garden221||!old.flight221||!old.wyrm221||!old.nursery221) suffix=".pre221";
  else if(!old.den222||!old.frost222||!old.snow222) suffix=".pre222";
  else if(!old.journey230||!old.mastery230||!old.wild230||!old.hamlet230) suffix=".pre230";
  else if(!old.veil232?.omens) suffix=".pre232";
  else if(!old.rail240) suffix=".pre240";
  else if(!old.school241) suffix=".pre241";
  else if(!old.academy244) suffix=".pre244";
  else if(!old.relic250) suffix=".pre250";
  else {
    for (const ver of ["150","130","157","158"]) {
      const name = root + ".pre" + ver;
      const value = storage.getItem(name);
      if (value === raw) return;
      if (value === null) return storage.setItem(name, raw);
    }
    suffix = ".pre175";
  }
  for (let i=0; ;i++) {
    const name = root + suffix + (i ? "." + i : "");
    const value = storage.getItem(name);
    if (value === raw) return;
    if (value === null) return storage.setItem(name, raw);
  }
}

export function needsMigration(raw) {
  try {
    const x = JSON.parse(raw);
    return !!(
      x &&
      x.version === 1 &&
      (!x.side ||
        !x.gear ||
        !x.explored ||
        !x.events ||
        !x.bounties ||
        !x.dragon ||
        !x.talentTree ||
        !x.companion ||
        !x.awakening ||
        !x.swordTrials ||
        !x.forge217 ||
        !x.soundscape ||
        !x.hints || !x.cottage || !x.echoes || needsLifeUpgrade(x) || !x.spirits?.gear || !x.ancient || !x.sea || !x.isles || !x.stars220 || !x.wyrm221 || !x.flight221 || !x.garden221 || !x.nursery221 || !x.journey230 || !x.mastery230 || !x.wild230 || !x.hamlet230 || !x.rail240 || !x.school241 || !x.academy244 || !x.relic250 || !x.veil232?.omens || !x.den222 || !x.frost222 || !x.snow222 || !x.cottage?.refuge || !x.festival || !x.spring || !Number.isFinite(x.nian?.fullness) || !x.odyssey || !x.arsenal || !x.decor || !x.moments || !x.sky || !x.summer || !x.trail)
    );
  } catch {
    return false;
  }
}

export function parseSave(raw) {
  const x = JSON.parse(raw);
  if (!x || x.version !== 1) throw Error("存档版本不符");
  const s = fresh();
  for (const k in s) {
    if (
      typeof s[k] === "number" &&
      (!Number.isFinite(x[k]) || x[k] < 0 || x[k] > 1e14)
    )
      throw Error("存档数值异常");
  }
  for (const [k, max] of Object.entries({
    zone: 12,
    pet: 1,
    stage: 11,
    level: 100000,
    sword: 10,
    xp: 3000000,
    trial: 10000,
  })) {
    if (!Number.isInteger(x[k]) || x[k] > max) throw Error("存档进度异常");
  }
  if (
    !Array.isArray(x.fish) ||
    x.fish.length !== 5 ||
    x.fish.some((n) => !Number.isSafeInteger(n) || n < 0)
  )
    throw Error("无效图鉴");
  if (
    (x.zone >= 7 && !(skyState(x.sky).visited & (1<<(x.zone-7)))) ||
    (x.zone >= 4 && x.zone < 7 && !(odysseyState(x.odyssey).visited & (1<<(x.zone-4)))) ||
    (x.stage < 4 && x.zone === 1) ||
    (x.stage < 8 && x.zone === 2) ||
    (x.pet && x.stage < 7)
  )
    throw Error("地图尚未开放");
  if (
    !x.level ||
    !x.sword ||
    ![null, 0, 1].includes(x.ending) ||
    !x.harvest ||
    typeof x.harvest !== "object"
  )
    throw Error("无效存档");
  for (const k of ["pages", "talents", "bonds"]) {
    // Very early 1.x saves predate these arrays. Preserve every existing field and
    // seed only a missing array with the fresh defaults; present-but-corrupt arrays
    // are still rejected so damaged/tampered saves cannot silently reset progress.
    if (!(k in x)) {
      x[k] = [...s[k]];
      continue;
    }
    if (
      !Array.isArray(x[k]) ||
      x[k].length !== s[k].length ||
      x[k].some((v) =>
        k === "pages"
          ? typeof v !== "boolean"
          : !Number.isInteger(v) || v < 0 || v > (k === "bonds" ? BOND_MAX : 5),
      )
    )
      throw Error("无效天赋");
  }
  // Safe additive migration for 1.1.0 -> 1.5.0 saves: fill missing new fields before returning.
  x.side = sideState(x.side);
  x.swordTrials = trialRecord(x.swordTrials);
  x.gear = sanitizeGearState(x.gear);
  x.explored =
    x.explored && typeof x.explored === "object" && !Array.isArray(x.explored)
      ? x.explored
      : {};
  x.events =
    x.events && typeof x.events === "object" && !Array.isArray(x.events)
      ? x.events
      : {};
  x.bounties = sanitizeBountyState(x.bounties);
  const hadTalentTree = !!x.talentTree;
  x.dragon = sanitizeDragonState(x.dragon, x);
  x.talentTree = sanitizeTalentState(x.talentTree, x);
  if (!hadTalentTree) {
    // Clear legacy talent slots after clean migration into talentTree to prevent double-counting.
    x.talents = [0, 0, 0];
  }
  x.companion = sanitizeCompanionState(x.companion, x);
  x.awakening = sanitizeAwakeningState(x.awakening);
  x.soundscape = sanitizeSoundscapeState(x.soundscape, x);
  x.hints = sanitizeHintState(x.hints);
  x.cottage = sanitizeCottage(x.cottage, x);
  x.echoes = sanitizeEchoes(x.echoes);
  x.festival=festivalState(x.festival);
  x.spring=springState(x.spring);
  x.nian=nianState(x.nian);
  x.spirits=spiritState(x.spirits);x.ancient=ancientState(x.ancient);x.sea=seaState(x.sea);
  x.journey230=journeyState(x.journey230,x.clock);
  x.mastery230=masteryState(x.mastery230);
  x.wild230=wildState(x.wild230);
  if(!x.school241&&x.spirits)x.spirits.auto=true; // Retired the manual spirit attack key.
  x.school241=school241(x.school241);
  x.academy244=normalize244(x.academy244);
  x.rail240=railState(x.rail240);
  x.veil232=veilState(x.veil232);
  x.hamlet230=hamletState(x.hamlet230);
  x.den222=denState(x.den222);x.snow222=snowState(x.snow222);x.frost222=frostState(x.frost222);
  x.nursery221=nurseryState(x.nursery221);x.garden221=gardenState(x.garden221);
  x.flight221=flightState(x.flight221);x.wyrm221=wyrmState(x.wyrm221);
  x.isles=islandState(x.isles);x.stars220=starState220(x.stars220,x.level);
  x.sky=skyState(x.sky);
  x.summer=summerState(x.summer);
  x.trail=trailState(x.trail,x.sea.ride);
  x.odyssey=odysseyState(x.odyssey);
  x.arsenal=arsenalState(x.arsenal);
  x.relic250=relicState250(x.relic250,x.arsenal.weapon);
  x.forge217=forgeState(x.forge217,x);
  x.moments=momentsState(x.moments);
  x.decor=decorState(x.decor);
  const life=x.life;
  x.life={
    outfit:normalizeOutfit(life?.outfit),
    wild:sanitizeWild(life?.wild),
    terrace:sanitizeTerrace(life?.terrace,x),
  };
  return x;
}

// Index is the next interaction. A completed story has step === steps.length.
// Choice-dependent dialogue is derived from the save, never from the UI.
export const tales = {
  tide: {
    title: "潮声回信",
    unlock: 3,
    hint: "小满加入后开放",
    steps: [
      [
        3,
        "landmark3",
        "听旧灯塔的潮声",
        [
          [
            "f",
            "这座灯塔的灯早就熄了。可你听，每隔七个浪头，里面就有人敲三下。",
          ],
          [
            "n",
            "灯芯下压着一张皱巴巴的航海图。最远的地方，画了一扇亮着灯的窗。",
          ],
          ["h", "长堤上也有个一模一样的记号。走，小满，去看看谁在等回音。"],
        ],
      ],
      [
        3,
        "shell",
        "在长堤拾起回音螺",
        [
          ["f", "一枚用蓝线缠住的海螺！上面刻着……给米菈。"],
          [
            "n",
            "「小铃铛，别等爸爸的船。看见北边第三颗星，就当我给你点了灯。」",
          ],
          ["h", "蓝线还没褪色。把它带给米菈吧。"],
        ],
      ],
      [
        0,
        "mira",
        "把回音螺交给米菈",
        [
          [
            "m",
            "米菈在木板上写道：「父亲总把海螺当信封。我寄了好多封，他一封也没收到。」",
          ],
          ["h", "海螺里还有一小段空白。要我帮你捎句话吗？"],
        ],
        ["告诉他，家里的灯还亮着", "录下米菈的三声轻敲"],
      ],
      [
        3,
        "landmark3",
        "把回信送回灯塔",
        (s) => [
          [
            "h",
            s.side.tide.choice
              ? "我把海螺贴上塔壁，轻轻敲了三下。像她刚刚教我的那样。"
              : "「家里的灯还亮着。」我让每一阵风都带上这句话。",
          ],
          [
            "n",
            s.side.tide.choice
              ? "第七个浪头过后，海面回了四声。多的那一声，像一句「晚安」。"
              : "远处一盏灯亮了起来。接着又是一盏。一条小小的光路，通往镇子的方向。",
          ],
          ["f", "露弥，船不在的时候，灯塔也能给岸上的人指路呀。"],
        ],
      ],
    ],
    reward: {
      xp: 85,
      coins: 160,
      ore: 4,
      name: "铃谷细剑·潮笺",
      rarity: 3,
      set: "moonwing",
    },
    feedback: [
      "回信后，每晚都有渔船替我点亮那条光路。",
      "昨晚又多了一声轻敲。这回，是我先跟他说了晚安。",
    ],
  },
  vigil: {
    title: "星钟残章",
    unlock: 11,
    hint: "任一结局后开放",
    steps: [
      [
        2,
        "landmark2",
        "查阅古观星台的值夜簿",
        (s) => [
          [
            "b",
            s.ending
              ? "大家的摇篮曲唱完了。可星盘上还有一颗星，不肯睡。"
              : "轮值的第一夜，星盘转回了一百年前。",
          ],
          [
            "n",
            "值夜簿翻到最后一页。「守夜人：晚安。接班人：　　　　。」墨渍边有一片干枯的月林叶。",
          ],
          ["h", "有人把名字擦掉了。青羽，古泉还能照出从前的事吗？"],
        ],
      ],
      [
        1,
        "landmark1",
        "用古泉显出旧墨",
        [
          ["n", "纸页碰到泉水。密密麻麻的名字交叠在一起，竟有一整座镇子的人。"],
          ["b", "他们都来过。是晚安趁每个人睡着的时候，偷偷把名字抹掉了。"],
          ["h", "泉边那盏旧灯还亮着。我们该在新的值夜簿上写什么？"],
        ],
        ["写下自己的名字", "把笔交给大家"],
      ],
      [
        1,
        "lantern",
        "取回林间守夜灯",
        (s) => [
          [
            "b",
            s.side.vigil.choice
              ? "看，小满已经在第一格按上爪印了。第二格，是我的羽毛。"
              : "露弥，你的名字刚落笔，就有一颗星落在了灯芯上。",
          ],
          [
            "f",
            "灯底刻着一句话。「守夜的人也可以叫醒朋友。」这回得让晚安看清楚。",
          ],
        ],
      ],
      [
        2,
        "watch",
        "在王庭点亮交班灯",
        (s) => [
          ["d", "我记得这盏灯。那时我好怕，一叫醒他们，他们的美梦就断了。"],
          [
            "h",
            s.side.vigil.choice
              ? "那就让大家轮流来。你看，今晚排到一只会打呼噜的小狐狸。"
              : "今晚我来守。要是我困了，我就叫醒朋友。你也可以。",
          ],
          ["d", "原来，晚安之后，还有一句……明天见。"],
          [
            "n",
            "星盘上最后一颗星合上眼睛。值夜簿的空白处，浮出一枚小小的龙爪印。",
          ],
        ],
      ],
    ],
    reward: {
      xp: 180,
      coins: 320,
      ore: 8,
      name: "守夜星剑·明见",
      rarity: 5,
      set: "bellheart",
    },
    feedback: [
      "守夜灯一直亮着。今晚你若困了，就来敲我的窗。",
      "小满排了新班表。你猜怎么着？它给晚安排了一百天假。",
    ],
  },
};
export const taleKeys = Object.keys(tales);
export function sideState(raw) {
  const side = { track: "main" };
  for (const key of taleKeys) {
    const old = raw?.[key],
      count = tales[key].steps.length;
    const step =
      Number.isInteger(old?.step) && old.step >= 0 && old.step <= count
        ? old.step
        : 0;
    side[key] = { step, choice: old?.choice === 1 ? 1 : 0 };
    if (raw?.track === key && step < count) side.track = key;
  }
  return side;
}

export function activeTale(s) {
  const key = s.side.track;
  return key !== "main" && s.stage >= tales[key].unlock ? key : null;
}

export function postGameSide(s) {
  if (s.stage < 11) return null;
  for (const key of taleKeys) {
    if (s.stage >= tales[key].unlock && s.side[key].step < tales[key].steps.length) {
      return key;
    }
  }
  return null;
}
