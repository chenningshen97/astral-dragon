// Original 1.5.0 Awakening Storyline: 《龙角下的星光》
// 8 Chapters · 22 Quest Nodes · 3 Meaningful Choices · 2 Independent Side Quests
// · 1 Star-Disc Exploration Puzzle · 1 Companion Co-op Sequence · 1 Dedicated Awakening Boss

export const AWAKENING_CHAPTERS = Object.freeze([
  { id: 0, title: "第一章 · 夜空中的微光", recLevel: 10 },
  { id: 1, title: "第二章 · 不会熄灭的狐火", recLevel: 12 },
  { id: 2, title: "第三章 · 月林深处的遗迹", recLevel: 15 },
  { id: 3, title: "第四章 · 遗失的龙鳞", recLevel: 20 },
  { id: 4, title: "第五章 · 青羽的秘密", recLevel: 24 },
  { id: 5, title: "第六章 · 镜中的另一个自己", recLevel: 28 },
  { id: 6, title: "第七章 · 龙魂试炼", recLevel: 35 },
  { id: 7, title: "第八章 · 第一次觉醒", recLevel: 40 },
]);

export const PUZZLE_SEQUENCE = Object.freeze(["北极星", "晨曦铃", "月林泉", "潮汐星"]);

export const AWAKENING_NODES = Object.freeze([
  // 第一章：夜空中的微光 (0..2)
  {
    index: 0,
    chapter: 0,
    zone: 2,
    targetId: "dragon",
    title: "倾听晚安梦境中的龙角共鸣",
    recLevel: 10,
    reward: { xp: 90, coins: 120, starlight: 1 },
    lines: [
      ["d", "露弥……你的龙角，正在发出与我当年一样的星光。"],
      ["h", "刚才一瞬间，我听见云海之上有一座更古老的星钟在回应我……"],
      ["d", "那不是铃谷的钟声，而是失落已久的星界龙族。回小镇问问米菈，她保管着初代守钟人的星族残卷。"],
    ],
  },
  {
    index: 1,
    chapter: 0,
    zone: 0,
    targetId: "mira",
    title: "向米菈查阅星界龙族古卷",
    recLevel: 10,
    reward: { xp: 95, coins: 130 },
    lines: [
      ["m", "米菈翻开泛黄的星图：「初代守钟人记录过——每一只诞生于星尘的龙裔，都会在星辉初醒时听见星海的呼唤。」"],
      ["h", "龙角发烫的地方，正指向广场上的星钟铭碑！"],
      ["m", "「带上小满和青羽吧。星碑会在共鸣时映出第一枚星辉印记。」"],
    ],
  },
  {
    index: 2,
    chapter: 0,
    zone: 0,
    targetId: "landmark0",
    title: "在星钟铭碑感应第一缕星辉",
    recLevel: 10,
    reward: { xp: 110, coins: 150, starlight: 1, ore: 2 },
    lines: [
      ["n", "铭碑浮现淡紫色星纹，一缕温热的微光顺着露弥的发梢汇入龙角。"],
      ["h", "星光里……有一条通往萤火月林的小径在闪烁！"],
      ["f", "哇，我闻到一股熟悉又带着焦糖星尘的味道！快跟上，露弥！"],
    ],
  },

  // 第二章：不会熄灭的狐火 (3..5)
  {
    index: 3,
    chapter: 1,
    zone: 1,
    targetId: "aw_foxmark",
    title: "跟随小满调查月林星痕",
    recLevel: 12,
    reward: { xp: 110, coins: 140 },
    lines: [
      ["f", "就是这里！你看泥土上这圈淡金色的爪印——不对，这是残存的星火烙印！"],
      ["h", "好像有什么暗影正企图吞掉这片微弱的星光……"],
      ["f", "交给我吧！哪怕暴雨倾盆，小满的狐火也绝对不会熄灭！"],
    ],
  },
  {
    index: 4,
    chapter: 1,
    zone: 1,
    targetId: "mob",
    title: "与小满协力驱散月林暗影余烬（击败 2 名敌人）",
    recLevel: 12,
    needKills: 2,
    partnerCoop: "fox",
    reward: { xp: 130, coins: 170, starlight: 1, bond: [0, 1] },
    lines: [
      ["f", "嘿呀！狐火配合你的剑光，把这些黑雾统统照亮啦！"],
      ["h", "谢谢你，小满。感觉龙角里的力量变得更清晰了！"],
    ],
  },
  {
    index: 5,
    chapter: 1,
    zone: 1,
    targetId: "aw_foxmark",
    title: "点燃不会熄灭的狐火星灯（伙伴协作）",
    recLevel: 13,
    partnerCoop: "fox",
    unlockTrial: "trial_starlight",
    reward: { xp: 150, coins: 200, starlight: 2, points: 1, bond: [0, 1] },
    lines: [
      ["f", "我把一团最暖的狐火放进灯盏里，露弥，用你的龙角星光一起点亮它！"],
      ["n", "橘金狐火与淡紫星辉交融，照亮了隐藏在月林深处的星界遗迹坐标。"],
      ["h", "星辉觉醒的试炼已经回应我了！接下来去月林古泉深处看看。"],
    ],
  },

  // 第三章：月林深处的遗迹 (6..8)
  {
    index: 6,
    chapter: 2,
    zone: 1,
    targetId: "landmark1",
    title: "以古泉星水唤醒遗迹星纹",
    recLevel: 15,
    reward: { xp: 125, coins: 160 },
    lines: [
      ["b", "泉底沉睡着四座古老星盘石。只有在正确星序下共鸣，星族遗碑才会显现。"],
      ["h", "北极星指引方向，晨曦铃唤醒林间，月林泉映照星轨，潮汐星连接海湾……我记住了！"],
    ],
  },
  {
    index: 7,
    chapter: 2,
    zone: 1,
    targetId: "aw_puzzle",
    title: "探索解谜：按星序点亮四方星盘",
    recLevel: 16,
    puzzle: true,
    reward: { xp: 160, coins: 210, starlight: 1, moonscale: 1 },
    lines: [
      ["n", "四道星辉冲天而起，在月林树冠间织成一座微缩星穹。"],
      ["b", "遗迹石碑浮现了……上面刻着星界龙族离开前的最后一段铭文。"],
    ],
  },
  {
    index: 8,
    chapter: 2,
    zone: 1,
    targetId: "aw_ruin",
    title: "解读月林深处的星界遗碑",
    recLevel: 17,
    reward: { xp: 150, coins: 190, ore: 3 },
    lines: [
      ["n", "「星界倾覆之夜，幼龙随钟声坠落尘世。她的双翼曾封于海湾月潮，待星辉重聚时再临天穹。」"],
      ["h", "原来……我坠落到铃谷之前，曾有一片龙鳞遗落在了风铃海湾！"],
      ["f", "那还等什么？去镇西的海湾把你的鳞片找回来吧！"],
    ],
  },

  // 第四章：遗失的龙鳞 (9..11)
  {
    index: 9,
    chapter: 3,
    zone: 3,
    targetId: "aw_scale_shore",
    title: "沿风铃海湾海岸追踪月华微光",
    recLevel: 19,
    reward: { xp: 140, coins: 180, moonscale: 1 },
    lines: [
      ["h", "潮水退去的地方，沙滩上留下一道银紫色的荧光轨迹……"],
      ["f", "一直延伸到旧灯塔下面呢！海风里全是星辰的咸味。"],
    ],
  },
  {
    index: 10,
    chapter: 3,
    zone: 3,
    targetId: "landmark3",
    title: "在旧灯塔下寻回遗失的月华龙鳞",
    recLevel: 20,
    reward: { xp: 165, coins: 220, moonscale: 2 },
    lines: [
      ["n", "礁石缝隙中静静躺着一枚半透明的月华龙鳞，里面封存着星界崩落那夜的悲鸣。"],
      ["h", "好冷……可是里面也有好多星族同伴在呼喊着「活下去」的声音。"],
    ],
  },
  {
    index: 11,
    chapter: 3,
    zone: 3,
    targetId: "aw_scale_shore",
    title: "抉择 ①：回应月华龙鳞中的星界记忆",
    recLevel: 20,
    choiceKey: "scaleWill",
    choices: [
      "以龙魂承载这份悲伤，铭记星界过往",
      "将这份悲鸣化作温柔海风，祈愿新的黎明",
    ],
    unlockTrial: "trial_moonwing",
    reward: { xp: 190, coins: 260, moonscale: 2, points: 1 },
    lines: (aw) => [
      [
        "h",
        aw.choices.scaleWill === 1
          ? "不要再哭了。让海风替你们记住歌声，剩下的路，由我带着微笑走下去。"
          : "我不会忘记你们的名字。这份重量，就由我的龙角与羽翼一并背负。",
      ],
      ["n", "月华龙鳞化作璀璨星尘融入露弥的双翼，御风滑翔的契机已然苏醒！"],
    ],
  },

  // 第五章：青羽的秘密 (12..14)
  {
    index: 12,
    chapter: 4,
    zone: 1,
    targetId: "aw_feather_tree",
    title: "与青羽同赴月林古树",
    recLevel: 23,
    reward: { xp: 160, coins: 210, bond: [1, 1] },
    lines: [
      ["b", "露弥，有件事我隐瞒了很久。其实我并不是普通的林间青鸟……"],
      ["b", "百年前星界龙族消逝时，我是最后一只奉命护送你降落铃谷的「引路星羽」。"],
      ["h", "青羽……你一直陪在晚安和我的身边，就是为了等这一天吗？"],
    ],
  },
  {
    index: 13,
    chapter: 4,
    zone: 1,
    targetId: "aw_feather_tree",
    title: "寻回古树中封印的引路星羽",
    recLevel: 24,
    reward: { xp: 180, coins: 240, moonscale: 1, starlight: 2 },
    lines: [
      ["n", "树洞中飘出一枚淡青色光羽，映出幼年露弥沉睡在铃兰花丛中的画面。"],
      ["b", "我曾以为只要守到你平安长大，我的使命便算结束……可现在，我有些舍不得离开铃谷的清晨。"],
    ],
  },
  {
    index: 14,
    chapter: 4,
    zone: 0,
    targetId: "mira",
    title: "抉择 ②：回应青羽跨越百年的守望",
    recLevel: 25,
    choiceKey: "bluePromise",
    choices: [
      "「使命早就结束了，今后以朋友的身份并肩前行吧」",
      "「你随时可以飞向任何天空，铃谷永远为你留一扇窗」",
    ],
    reward: { xp: 200, coins: 280, bond: [1, 2], ore: 4 },
    lines: (aw) => [
      [
        "b",
        aw.choices.bluePromise === 1
          ? "……谢谢你把自由还给我。正因如此，我更想凭自己的心意留在你身旁。"
          : "嗯，不再是为了使命。作为露弥的伙伴，我想亲眼见证你的觉醒。",
      ],
      ["m", "米菈微笑着写下：「沉星王庭的观星台今夜星轨重叠，去那里看看你真正的倒影吧。」"],
    ],
  },

  // 第六章：镜中的另一个自己 (15..16)
  {
    index: 15,
    chapter: 5,
    zone: 2,
    targetId: "landmark2",
    title: "在沉星王庭观星台凝望镜渊",
    recLevel: 28,
    reward: { xp: 190, coins: 260, starlight: 2 },
    lines: [
      ["n", "星盘倒映出一道与露弥容貌相似、却披覆冰冷暗紫星甲的修长龙影。"],
      ["n", "镜渊星影：「软弱的幼龙，你贪恋凡尘的铃声，早已遗忘了星界神龙应有的威严。」"],
      ["h", "你不是星界真正的样子……你是孤单与执念凝成的倒影！"],
    ],
  },
  {
    index: 16,
    chapter: 5,
    zone: 2,
    targetId: "aw_altar",
    title: "回应宿命之影，踏入龙魂法阵",
    recLevel: 30,
    reward: { xp: 210, coins: 280, moonscale: 2 },
    lines: [
      ["n", "镜渊星影：「既然如此，便用你的剑、你的伙伴与你的龙魂，来证明温柔也能照亮永夜！」"],
      ["f", "露弥，我们都在你身后！"],
      ["b", "法阵已经展开，做好准备就迎战镜渊星影吧！"],
    ],
  },

  // 第七章：龙魂试炼 (17..19)
  {
    index: 17,
    chapter: 6,
    zone: 2,
    targetId: "aw_altar",
    title: "激活沉星王庭龙魂觉醒法阵",
    recLevel: 33,
    spawnBoss: true,
    reward: { xp: 200, coins: 260 },
    lines: [
      ["n", "紫金色龙魂法阵轰然绽放！专属觉醒试炼首领「镜渊星影」现身王庭！"],
      ["h", "来吧——另一个我！我会亲手跨越这道试炼！"],
    ],
  },
  {
    index: 18,
    chapter: 6,
    zone: 2,
    targetId: "boss_mirror",
    title: "击败专属觉醒 Boss「镜渊星影」",
    recLevel: 35,
    needBoss: true,
    unlockTrial: "trial_astral",
    reward: { xp: 340, coins: 460, soulcore: 3, starlight: 3, moonscale: 2, points: 1 },
    lines: [
      ["n", "镜渊星影在漫天星光中缓缓垂下长剑，冰冷的眼眸露出一丝久违的笑意。"],
      ["n", "「原来如此……你并非遗忘了星界，而是把星界带回了人间。这枚龙魂核心，归你了。」"],
    ],
  },
  {
    index: 19,
    chapter: 6,
    zone: 2,
    targetId: "dragon",
    title: "与晚安共鸣龙魂核心",
    recLevel: 36,
    reward: { xp: 240, coins: 320, soulcore: 2, ore: 6 },
    lines: [
      ["d", "恭喜你，露弥。镜中的迷惘散去，如今你的龙魂已如真正的星穹般清澈。"],
      ["h", "回铃兰小镇吧，我想在钟楼下完成最后的觉醒誓言。"],
    ],
  },

  // 第八章：第一次觉醒 (20..21)
  {
    index: 20,
    chapter: 7,
    zone: 0,
    targetId: "landmark0",
    title: "抉择 ③：立下星界龙魂的觉醒誓言",
    recLevel: 38,
    choiceKey: "oathWill",
    choices: [
      "「以龙魂守护铃谷每一道清晨的声响」",
      "「以星光化作灯塔，照亮世间每一片无尽长夜」",
    ],
    reward: { xp: 280, coins: 380, soulcore: 2 },
    lines: (aw) => [
      [
        "h",
        aw.choices.oathWill === 1
          ? "无论前路有多少长夜，我愿以永夜星神之翼，为迷途之人燃起星光！"
          : "我愿以星界龙魂起誓，守护铃兰小镇与每一段温暖的回响！",
      ],
      ["n", "星钟自鸣！全镇风铃与天幕星辰同时共鸣，耀眼的星辉法阵将露弥托向夜空。"],
    ],
  },
  {
    index: 21,
    chapter: 7,
    zone: 0,
    targetId: "mira",
    title: "向米菈与伙伴见证觉醒新篇",
    recLevel: 40,
    unlockTrial: "trial_eternal",
    reward: {
      xp: 380,
      coins: 520,
      starlight: 4,
      moonscale: 3,
      soulcore: 3,
      ore: 10,
      points: 2,
      gear: { slot: "soul", name: "永夜星神·初醒龙魂", rarity: 5, set: "bellheart" },
    },
    lines: [
      ["m", "米菈激动地拥抱了你，在木板上画了一颗闪亮的大星星：「欢迎真正醒来，铃谷的星龙姬！」"],
      ["f", "太棒啦！以后我们还能一起飞去更高更远的地方冒险！"],
      ["b", "《龙角下的星光》圆满落幕，但你的永夜星神之路才刚刚开启。"],
      ["n", "觉醒篇章「龙角下的星光」完成 · 解锁终阶进化试炼与镜渊星影再战！"],
    ],
  },
]);

// 2 Independent Awakening Side Quests
export const AWAKENING_SIDES = Object.freeze({
  star_pastry: {
    id: "star_pastry",
    title: "风铃与星砂",
    partner: 0,
    hint: "完成主线或小满羁绊 ≥ 3 后开放",
    unlockCheck: (s) => s.stage >= 3 && ((s.bonds?.[0] || 0) >= 3 || s.stage >= 11),
    steps: [
      {
        zone: 0,
        targetId: "garden",
        title: "在铃花田采摘晨露花蜜",
        lines: [
          ["f", "露弥！听说用铃花田的晨蜜加上风铃海湾的星砂，就能烤出传说中的星砂花饼！"],
          ["h", "真拿你没办法，先收集一点新鲜花蜜再去海湾吧。"],
        ],
      },
      {
        zone: 3,
        targetId: "aw_starsand",
        title: "在风铃海湾收集闪亮星砂",
        lines: [
          ["f", "哇！浪花退下去的时候，沙子真的像碎星星一样在闪！"],
          ["h", "装满一小瓶了，回镇上请米菈借用烤炉吧！"],
        ],
      },
      {
        zone: 0,
        targetId: "mira",
        title: "与米菈和小满分享星砂花饼",
        lines: [
          ["m", "米菈端出热气腾腾的金色花饼，香气飘满了半个广场。"],
          ["f", "唔姆唔姆——超级好吃！露弥，最大的一块留给你！"],
          ["n", "支线「风铃与星砂」完成 · 小满羁绊 +3 · 星辉结晶 +2 · 铃兰花蜜糕 +2"],
        ],
      },
    ],
    reward: { xp: 160, coins: 220, starlight: 2, bond: [0, 3], gift: ["honey_cake", 2] },
  },
  nameless_song: {
    id: "nameless_song",
    title: "无名歌者的乐谱",
    partner: 1,
    hint: "青羽入队后开放",
    unlockCheck: (s) => s.stage >= 7,
    steps: [
      {
        zone: 1,
        targetId: "landmark1",
        title: "在月林古泉听见残缺哼唱",
        lines: [
          ["b", "听，泉水回音里藏着半段百年前的旋律……那是无名星族歌者留下的曲子。"],
          ["h", "后半段似乎断在了沉星王庭的方向，我们一起把它补全吧。"],
        ],
      },
      {
        zone: 2,
        targetId: "landmark2",
        title: "在沉星王庭古观星台寻回后半乐章",
        lines: [
          ["n", "星盘缝隙中夹着一张银蓝羽笺，上面记录着「致明日清晨的守望者」。"],
          ["b", "原来那位歌者一直相信，终有一天铃谷会重获自由的歌声。"],
        ],
      },
      {
        zone: 0,
        targetId: "landmark0",
        title: "在星钟铭碑前与青羽合奏终曲",
        lines: [
          ["b", "风声、铃声与我的羽歌融在了一起……露弥，请收下这枚月华龙鳞作为谢礼。"],
          ["n", "支线「无名歌者的乐谱」完成 · 青羽羁绊 +3 · 月华龙鳞 +2 · 晨露星茶 +2"],
        ],
      },
    ],
    reward: { xp: 185, coins: 250, moonscale: 2, bond: [1, 3], gift: ["dew_tea", 2] },
  },
});

export const AWAKENING_SIDE_KEYS = Object.freeze(Object.keys(AWAKENING_SIDES));

export function createAwakeningState() {
  return {
    step: 0, // 0..22 (22 = completed all 8 chapters)
    tracked: false,
    trackedSide: null,
    kills: 0,
    bossDefeated: false,
    bossKills: 0,
    puzzleDone: false,
    choices: { scaleWill: 0, bluePromise: 0, oathWill: 0 },
    sides: { star_pastry: 0, nameless_song: 0 },
    claimedNodes: {},
    claimedSides: {},
    bonusPoints: 0,
  };
}

export function sanitizeAwakeningState(raw) {
  const base = createAwakeningState();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  const maxStep = AWAKENING_NODES.length;
  base.step =
    Number.isInteger(raw.step) && raw.step >= 0 && raw.step <= maxStep
      ? raw.step
      : 0;
  base.tracked = !!raw.tracked && base.step < maxStep;
  base.trackedSide =
    typeof raw.trackedSide === "string" && AWAKENING_SIDE_KEYS.includes(raw.trackedSide)
      ? raw.trackedSide
      : null;
  base.kills =
    Number.isInteger(raw.kills) && raw.kills >= 0 && raw.kills <= 999
      ? raw.kills
      : 0;
  base.bossDefeated = !!raw.bossDefeated || base.step > 18;
  base.bossKills =
    Number.isInteger(raw.bossKills) && raw.bossKills >= 0 && raw.bossKills <= 9999
      ? raw.bossKills
      : base.bossDefeated
        ? 1
        : 0;
  base.puzzleDone = !!raw.puzzleDone || base.step > 7;
  if (raw.choices && typeof raw.choices === "object") {
    for (const k of ["scaleWill", "bluePromise", "oathWill"]) {
      base.choices[k] = raw.choices[k] === 1 ? 1 : 0;
    }
  }
  if (raw.sides && typeof raw.sides === "object") {
    for (const k of AWAKENING_SIDE_KEYS) {
      const len = AWAKENING_SIDES[k].steps.length;
      const v = raw.sides[k];
      base.sides[k] = Number.isInteger(v) && v >= 0 && v <= len ? v : 0;
    }
  }
  if (base.trackedSide && base.sides[base.trackedSide] >= AWAKENING_SIDES[base.trackedSide].steps.length) {
    base.trackedSide = null;
  }
  if (raw.claimedNodes && typeof raw.claimedNodes === "object" && !Array.isArray(raw.claimedNodes)) {
    for (const [k, v] of Object.entries(raw.claimedNodes)) {
      const idx = Number(k);
      if (v === true && Number.isInteger(idx) && idx >= 0 && idx < maxStep) {
        base.claimedNodes[idx] = true;
      }
    }
  }
  if (raw.claimedSides && typeof raw.claimedSides === "object" && !Array.isArray(raw.claimedSides)) {
    for (const k of AWAKENING_SIDE_KEYS) {
      if (raw.claimedSides[k] === true) base.claimedSides[k] = true;
    }
  }
  base.bonusPoints =
    Number.isInteger(raw.bonusPoints) && raw.bonusPoints >= 0 && raw.bonusPoints <= 20
      ? raw.bonusPoints
      : 0;
  return base;
}

export function ensureAwakening(s) {
  if (!s.awakening) s.awakening = createAwakeningState();
  return s.awakening;
}

export function isAwakeningUnlocked(s) {
  return (s?.stage || 0) >= 11;
}

export function currentAwakeningNode(s) {
  const aw = ensureAwakening(s);
  if (!isAwakeningUnlocked(s) || aw.step >= AWAKENING_NODES.length) return null;
  return AWAKENING_NODES[aw.step];
}

export function awakeningChapterOf(step) {
  const idx = Math.min(AWAKENING_NODES.length - 1, Math.max(0, step || 0));
  return AWAKENING_CHAPTERS[AWAKENING_NODES[idx].chapter];
}
