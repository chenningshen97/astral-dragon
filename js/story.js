import { fullNet } from "./fishing.js";
import { createGearState, sanitizeGearState, gearBonuses } from "./gear.js";

export const zones = ["铃兰小镇", "萤火月林", "沉星王庭", "风铃海湾"];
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
  "再次挑战星龙",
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

export function fresh() {
  return {
    version: 1,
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
  };
}

export const stats = (s) => {
  const gb = gearBonuses(s);
  const baseMax =
    120 +
    (fullNet(s) ? 30 : 0) +
    14 * (s.level - 1) +
    25 * s.talents[1] +
    (s.ending === 1 ? 40 : 0) +
    gb.hpFlat;
  // Starfrost Sword forging (+6/lvl) integrates cleanly with equipped weapon & sets without double-counting.
  const baseAtk =
    16 +
    3 * (s.level - 1) +
    6 * (s.sword - 1) +
    4 * s.talents[0] +
    (s.ending === 0 ? 6 : 0) +
    gb.atkFlat;
  const rawCool = (6 - 0.6 * s.talents[2]) * (1 - gb.cdrPct);
  return {
    max: Math.round(baseMax * (1 + gb.hpPct)),
    atk: Math.round(baseAtk * (1 + gb.atkPct)),
    cool: Math.max(1.8, Math.round(rawCool * 100) / 100),
    next: 50 + 22 * (s.level - 1),
    power: (s.pages.every(Boolean) ? 1.35 : 1) * (1 + gb.skillPowerPct),
    critRate: gb.critRate,
    speedMult: 1 + gb.speedPct,
    dashCoolMult: 1 - gb.cdrPct * 0.6,
    starfrost4: gb.starfrost4,
    moonwing4: gb.moonwing4,
    bellheart4: gb.bellheart4,
  };
};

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
    s.bonds[s.pet] < 10
  ) {
    s.bonds[s.pet] = Math.min(10, s.bonds[s.pet] + 2);
    s.meals--;
  } else if (id === "feed" && s.stage >= 3 && s.bonds[s.pet] < 10 && pay(15, 1))
    s.bonds[s.pet]++;
  else if (id === "heal" && s.potions > 0 && s.hp < stats(s).max) {
    s.potions--;
    s.hp = Math.min(stats(s).max, s.hp + Math.round(stats(s).max * 0.55));
  } else if (/^t[012]$/.test(id) && s.points > 0 && s.talents[+id[1]] < 5) {
    s.points--;
    s.talents[+id[1]]++;
    if (id === "t1") s.hp += 25;
  } else return false;
  return true;
}

// This game owns only these save keys. Never read, import or erase data belonging to other games on this origin.
export const key = (i) => "bellvale.story.1." + i;
export const backupKey = (i) => "bellvale.backup.1." + i;

export function needsMigration(raw) {
  try {
    const x = JSON.parse(raw);
    return !!(x && x.version === 1 && (!x.gear || !x.explored || !x.events));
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
    zone: 3,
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
    if (
      !Array.isArray(x[k]) ||
      x[k].length !== s[k].length ||
      x[k].some((v) =>
        k === "pages"
          ? typeof v !== "boolean"
          : !Number.isInteger(v) || v < 0 || v > (k === "bonds" ? 10 : 5),
      )
    )
      throw Error("无效天赋");
  }
  // Safe additive migration for 1.1.0 -> 1.2.0 saves: fill missing new fields before returning.
  x.gear = sanitizeGearState(x.gear);
  x.explored =
    x.explored && typeof x.explored === "object" && !Array.isArray(x.explored)
      ? x.explored
      : {};
  x.events =
    x.events && typeof x.events === "object" && !Array.isArray(x.events)
      ? x.events
      : {};
  return x;
}
