// Companion Bond System (Cap 20), Gifts, Stories, Exploration Assists,
// Dynamic Contextual Banter, and Dual Combo Ultimates (星火狐鸣 & 月羽圣域).

export const BOND_MAX = 20;
export const COMBO_UNLOCK_BOND = 8;
export const COMBO_COOLDOWN = 18;

export const COMPANION_PROFILES = Object.freeze([
  {
    id: 0,
    key: "fox",
    name: "小满",
    title: "寻宝狐火使",
    role: "探索寻宝 · 狐火点燃 · 爆发合击",
    sprite: 1,
    hue: "#ffb047",
    likes: ["honey_cake", "star_berry", "fish_meal"],
    exploreSkill: "嗅觉寻宝：靠近隐藏宝箱或稀有采集物时高亮指引",
    combatSkill: "炽焰狐火：自动追踪敌人并概率附加持续点燃灼烧",
    combo: {
      id: "fox_storm",
      name: "星火狐鸣",
      unlockBond: COMBO_UNLOCK_BOND,
      desc: "小满召唤 8 团炽热狐火环绕，露弥挥剑将其引爆为星火风暴，造成大范围爆发并点燃全敌。",
      power: 5.4,
      radius: 310,
      burnSec: 5.0,
    },
    stories: [
      {
        bond: 1,
        title: "桥边的守夜团子",
        text: "钟声消失那夜，小满守着石桥一整晚。它其实听不见远处的钟楼，只是记住了一串轻快的银铃脚步声。",
      },
      {
        bond: 5,
        title: "发光的尾巴尖",
        text: "「我的尾巴尖一遇到好吃的和亮晶晶的宝箱就会发烫！」为了不跟丢露弥，它练出了双倍狐火。",
      },
      {
        bond: 10,
        title: "不会熄灭的约定",
        text: "小满把偷藏的半块花饼分给了晚安。它说，就算星星睡着了，狐火也会替大家把路照得暖暖的。",
      },
      {
        bond: 15,
        title: "星砂花饼的秘方",
        text: "在风铃海湾与月林之间奔跑百次后，小满发现最甜的味道不是蜜糖，而是并肩走过晴雨的清晨。",
      },
      {
        bond: 20,
        title: "永不走散的同行者",
        text: "「不管你飞得多高、变成多厉害的大龙，我都会叼着花饼跳到你背上一起看星星！」",
      },
    ],
  },
  {
    id: 1,
    key: "bird",
    name: "青羽",
    title: "星林守望者",
    role: "治疗护盾 · 控场引路 · 圣域合击",
    sprite: 2,
    hue: "#7ef3ff",
    likes: ["dew_tea", "bell_feather", "fish_meal"],
    exploreSkill: "秘径感知：靠近隐藏石径、地标或天空秘境时浮现青光指引",
    combatSkill: "月羽守护：持续治疗露弥，危急时展开短暂护盾并释放星羽束缚敌人",
    combo: {
      id: "feather_sanctuary",
      name: "月羽圣域",
      unlockBond: COMBO_UNLOCK_BOND,
      desc: "展开持续 6 秒的星羽圣域，持续治疗露弥并提供 35% 减伤，同时降下星羽光刃连击范围内敌人。",
      duration: 6.0,
      radius: 290,
      tickPower: 1.35,
      healPct: 0.07,
      drPct: 0.35,
    },
    stories: [
      {
        bond: 1,
        title: "星龙肩上的候鸟",
        text: "青羽曾停在星龙肩头听过一百年人们许下的心愿。她记得每一句微小的祈祷，唯独没人问过龙是否疲惫。",
      },
      {
        bond: 5,
        title: "风里的引路歌",
        text: "她教会露弥的第一段旋律，其实不是开门的咒语，而是古代星界龙族用来呼唤归巢幼龙的摇篮曲。",
      },
      {
        bond: 10,
        title: "合奏的春天",
        text: "当露弥的龙角铃铛与青羽的歌声重叠时，月林沉寂百年的夜虫也第一次轻轻应和。",
      },
      {
        bond: 15,
        title: "失落歌者的羽笺",
        text: "青羽翅下藏着一片星界羽毛。她说，真正的守护不是替人承受一切，而是把重新飞翔的勇气交给彼此。",
      },
      {
        bond: 20,
        title: "跨越长夜的羽翼",
        text: "「从前我守着一头忘了名字的星龙；如今，我想陪着你去听见整个世界的声音。」",
      },
    ],
  },
]);

export const GIFT_DEFS = Object.freeze([
  {
    id: "honey_cake",
    name: "铃兰花蜜糕",
    desc: "温热松软的小镇点心，小满最爱的甜点。",
    price: 35,
    bondGain: 1,
    favPet: 0,
    favBonus: 1,
    icon: 3,
  },
  {
    id: "dew_tea",
    name: "晨露星茶",
    desc: "采自月林古泉的清冽茶露，青羽尤为喜爱。",
    price: 35,
    bondGain: 1,
    favPet: 1,
    favBonus: 1,
    icon: 2,
  },
  {
    id: "star_berry",
    name: "星辉蜜果",
    desc: "泛着淡金星辉的林间珍果，富含温暖星力。",
    price: 75,
    bondGain: 2,
    favPet: 0,
    favBonus: 1,
    icon: 14,
  },
  {
    id: "bell_feather",
    name: "风铃星羽",
    desc: "随海风飘落的银蓝风铃羽饰，轻摇会发出清音。",
    price: 75,
    bondGain: 2,
    favPet: 1,
    favBonus: 1,
    icon: 9,
  },
  {
    id: "fish_meal",
    name: "海湾鲜鱼餐",
    desc: "使用风铃海湾现钓鲜鱼烹制，小满与青羽都非常喜欢。",
    useMeal: true,
    price: 0,
    bondGain: 2,
    favPet: -1,
    favBonus: 1,
    icon: 13,
  },
]);

export const GIFT_MAP = Object.freeze(
  Object.fromEntries(GIFT_DEFS.map((g) => [g.id, g])),
);

export const BANTER_LINES = Object.freeze({
  0: {
    rain: [
      "哇，下雨啦！我的尾巴毛要变成炸毛球了！",
      "雨点打在铃光花上叮叮咚咚的，好好听！",
    ],
    night: [
      "天黑啦，跟着我尾巴尖的狐火走就不会迷路！",
      "晚上的星光好亮，像撒了一整碗糖霜！",
    ],
    chest: [
      "嗅嗅……附近藏着亮晶晶的宝箱！快跟我找找！",
      "尾巴发烫啦！这附近绝对有没打开的好东西！",
    ],
    elite: [
      "哇啊，大家伙来了！看我用狐火烧它的胡子！",
      "这家伙气息好重，露弥小心红圈预警！",
    ],
    lowHp: [
      "露弥撑住！快喝口绯红药水，别吓我呀！",
      "呜哇血量好低！先闪开喘口气吧！",
    ],
    newZone: [
      "新风景！闻起来有风铃和甜甜的味道！",
      "这里我也来过梦里！快四处转转看！",
    ],
    bossKill: [
      "赢啦赢啦！露弥你刚才那一剑简直帅呆了！",
      "大胜利！今晚一定要加餐两份花蜜糕！",
    ],
    rareGear: [
      "哇！这件装备在发光，一看就很值钱！",
      "好耀眼的宝物！露弥的手气真是绝了！",
    ],
    idleLong: [
      "唔……发呆的时候，能偷偷吃半块花饼吗？",
      "露弥在听风吗？那我也趴在旁边打个盹好啦。",
    ],
  },
  1: {
    rain: [
      "细雨打湿了羽翼，却也让钟谷的尘埃安静下来。",
      "雨幕里视野变浅，我会替你留意前方的动静。",
    ],
    night: [
      "星夜降临了。龙角上的微光在夜里格外温柔。",
      "不必畏惧长夜，我的星羽会一直护在你身侧。",
    ],
    chest: [
      "前方有隐秘的星力微光，或许藏着旧时代的秘宝。",
      "树影与礁石之间，有一处容易被忽略的藏宝点。",
    ],
    elite: [
      "强敌当前，把握好星辉护盾的反震时机。",
      "气息凝重……我会随时为你展开守护之羽。",
    ],
    lowHp: [
      "你的气息很虚弱，交给我来为你稳定伤势！",
      "退后半步，让我为你展开星羽护盾。",
    ],
    newZone: [
      "风向变了，这里回荡着不一样的旧日记忆。",
      "踏入新域了，放慢脚步听听四周的回响吧。",
    ],
    bossKill: [
      "惊艳的剑技，连星海都为之澄明。",
      "这场试炼，你已远远超越从前的自己。",
    ],
    rareGear: [
      "星芒凝聚的珍品，与你如今的龙魂十分相衬。",
      "稀世之光……请妥善佩带它吧。",
    ],
    idleLong: [
      "偶尔这样停下来吹吹风，也不错呢。",
      "你若累了，我可以轻声哼一段星林的摇篮曲。",
    ],
  },
});

export function createCompanionState() {
  return {
    gifts: { honey_cake: 1, dew_tea: 1, star_berry: 0, bell_feather: 0 },
    giftCount: [0, 0],
    comboUnlocked: [false, false],
    storiesRead: {},
    petQuestsDone: {},
  };
}

export function sanitizeCompanionState(raw, saveCtx = null) {
  const base = createCompanionState();
  const bonds = Array.isArray(saveCtx?.bonds) ? saveCtx.bonds : [0, 0];
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    base.comboUnlocked = [
      (bonds[0] || 0) >= COMBO_UNLOCK_BOND,
      (bonds[1] || 0) >= COMBO_UNLOCK_BOND,
    ];
    return base;
  }
  const gifts = { honey_cake: 0, dew_tea: 0, star_berry: 0, bell_feather: 0 };
  if (raw.gifts && typeof raw.gifts === "object") {
    for (const k of Object.keys(gifts)) {
      const v = raw.gifts[k];
      gifts[k] = Number.isSafeInteger(v) && v >= 0 && v <= 999 ? v : 0;
    }
  }
  const giftCount = [0, 0];
  if (Array.isArray(raw.giftCount) && raw.giftCount.length === 2) {
    giftCount[0] =
      Number.isSafeInteger(raw.giftCount[0]) && raw.giftCount[0] >= 0
        ? raw.giftCount[0]
        : 0;
    giftCount[1] =
      Number.isSafeInteger(raw.giftCount[1]) && raw.giftCount[1] >= 0
        ? raw.giftCount[1]
        : 0;
  }
  const comboUnlocked = [
    !!(raw.comboUnlocked?.[0] || (bonds[0] || 0) >= COMBO_UNLOCK_BOND),
    !!(raw.comboUnlocked?.[1] || (bonds[1] || 0) >= COMBO_UNLOCK_BOND),
  ];
  const storiesRead = {};
  if (raw.storiesRead && typeof raw.storiesRead === "object" && !Array.isArray(raw.storiesRead)) {
    for (const [k, v] of Object.entries(raw.storiesRead)) {
      if (v === true && /^[01]:\d+$/.test(k)) storiesRead[k] = true;
    }
  }
  const petQuestsDone = {};
  if (raw.petQuestsDone && typeof raw.petQuestsDone === "object" && !Array.isArray(raw.petQuestsDone)) {
    for (const [k, v] of Object.entries(raw.petQuestsDone)) {
      if (v === true) petQuestsDone[k] = true;
    }
  }
  return { gifts, giftCount, comboUnlocked, storiesRead, petQuestsDone };
}

export function ensureCompanion(s) {
  if (!s.companion) s.companion = createCompanionState();
  return s.companion;
}

export function isCompanionUnlocked(s, petIdx) {
  return petIdx === 0 ? s.stage >= 3 : s.stage >= 7;
}

export function addBond(s, petIdx, amount) {
  if ((petIdx !== 0 && petIdx !== 1) || !(amount > 0)) return { gained: 0, level: s.bonds[petIdx] || 0 };
  const prev = s.bonds[petIdx] || 0;
  const next = Math.min(BOND_MAX, prev + Math.floor(amount));
  s.bonds[petIdx] = next;
  const comp = ensureCompanion(s);
  const newlyUnlockedCombo = !comp.comboUnlocked[petIdx] && next >= COMBO_UNLOCK_BOND;
  if (next >= COMBO_UNLOCK_BOND) comp.comboUnlocked[petIdx] = true;
  return {
    prev,
    level: next,
    gained: next - prev,
    newlyUnlockedCombo,
  };
}

export function buyGift(s, giftId) {
  const def = GIFT_MAP[giftId];
  if (!def || def.useMeal) return { ok: false, reason: "该礼物无法购买" };
  if ((s.coins || 0) < def.price) return { ok: false, reason: `金币不足（需要 ${def.price}）` };
  s.coins -= def.price;
  const comp = ensureCompanion(s);
  comp.gifts[giftId] = (comp.gifts[giftId] || 0) + 1;
  return { ok: true, count: comp.gifts[giftId], gift: def };
}

export function giveCompanionGift(s, petIdx, giftId) {
  if (petIdx !== 0 && petIdx !== 1) return { ok: false, reason: "未知伙伴" };
  if (!isCompanionUnlocked(s, petIdx)) return { ok: false, reason: "该伙伴尚未加入队伍" };
  if ((s.bonds[petIdx] || 0) >= BOND_MAX) return { ok: false, reason: "羁绊已达最高 20 级" };
  const def = GIFT_MAP[giftId];
  if (!def) return { ok: false, reason: "未知礼物" };
  const comp = ensureCompanion(s);

  if (def.useMeal) {
    if ((s.meals || 0) <= 0) return { ok: false, reason: "没有鲜鱼餐，请去风铃海湾垂钓" };
    s.meals--;
  } else {
    const owned = comp.gifts[giftId] || 0;
    if (owned > 0) {
      comp.gifts[giftId] = owned - 1;
    } else if ((s.coins || 0) >= def.price) {
      s.coins -= def.price;
    } else {
      return { ok: false, reason: `库存不足且金币不够（需要 ${def.price} 金币）` };
    }
  }

  const isFav = def.favPet === -1 || def.favPet === petIdx;
  const gainAmt = def.bondGain + (isFav ? def.favBonus : 0);
  const res = addBond(s, petIdx, gainAmt);
  comp.giftCount[petIdx] = (comp.giftCount[petIdx] || 0) + 1;

  return {
    ok: true,
    isFav,
    ...res,
    reaction: isFav
      ? petIdx === 0
        ? `小满开心地晃起尾巴！「太好吃啦，羁绊 +${res.gained}！」`
        : `青羽轻声微笑：「这份心意很温暖，羁绊 +${res.gained}。」`
      : `收到礼物，羁绊 +${res.gained}。`,
  };
}

export function isComboUnlocked(s, petIdx = s.pet) {
  if (!isCompanionUnlocked(s, petIdx)) return false;
  return (s.bonds?.[petIdx] || 0) >= COMBO_UNLOCK_BOND || !!s.companion?.comboUnlocked?.[petIdx];
}

export function createBanterState() {
  return {
    cooldown: 0,
    catCooldowns: {},
    recent: [],
    activeText: "",
    activePet: 0,
    activeTimer: 0,
  };
}

export function triggerBanter(banter, petIdx, category, nowSec) {
  if (!banter) return null;
  if (nowSec < (banter.cooldown || 0)) return null;
  if (nowSec < (banter.catCooldowns[category] || 0)) return null;
  const pool = BANTER_LINES[petIdx]?.[category];
  if (!pool || !pool.length) return null;
  const candidates = pool.filter((l) => !banter.recent.includes(l));
  const list = candidates.length ? candidates : pool;
  const line = list[Math.floor(Math.random() * list.length)];
  banter.recent.push(line);
  if (banter.recent.length > 6) banter.recent.shift();
  banter.cooldown = nowSec + 11;
  banter.catCooldowns[category] = nowSec + (category === "lowHp" ? 18 : 32);
  banter.activeText = line;
  banter.activePet = petIdx;
  banter.activeTimer = 4.2;
  return line;
}
