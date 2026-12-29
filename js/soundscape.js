// Original Feature: World Sound Restoration System ("铃谷回响")
// Restores 6 distinct ambient/musical sound layers as the player progresses,
// updating zone visuals, NPC commentary, audio layers, and one-time collection rewards.

export const WORLD_SOUNDS = Object.freeze([
  {
    id: "chimes",
    name: "小镇的风铃声",
    zone: 0,
    zoneName: "铃兰小镇",
    desc: "晨风拂过铃兰广场屋檐，清脆的银铃声重新苏醒。",
    unlockHint: "唤醒小满（主线阶段 ≥ 3）或探索「星钟铭碑」",
    visualEffect: "小镇暖金风铃微光与飘落花瓣增亮",
    npcLine: "米菈笑着指了指屋檐：「你听，风铃又替小镇报时啦。」",
    reward: { coins: 80, ore: 2, starlight: 1 },
    check: (s) => (s.stage || 0) >= 3 || !!s.explored?.landmark0,
  },
  {
    id: "birds",
    name: "森林的鸟鸣",
    zone: 1,
    zoneName: "萤火月林",
    desc: "驱散林间梦魇后，晨鸟与微风重新穿过月林树冠。",
    unlockHint: "驱散月林梦魇（主线阶段 ≥ 5）或发现「月林古泉」",
    visualEffect: "月林浮光音符与清泉晨雾流转",
    npcLine: "青羽展开双翼：「林间的伙伴们终于敢在枝头开口歌唱了。」",
    reward: { coins: 100, ore: 2, starlight: 1 },
    check: (s) => (s.stage || 0) >= 5 || !!s.explored?.landmark1,
  },
  {
    id: "waves",
    name: "海湾的浪潮",
    zone: 3,
    zoneName: "风铃海湾",
    desc: "潮汐拍打旧灯塔长堤，海风带来了远方的航船回音。",
    unlockHint: "探索「海湾旧灯塔」或在风铃海湾成功钓起任意鱼类",
    visualEffect: "海湾波光金影跃动与浪沫粒子",
    npcLine: "小满竖起耳朵：「海浪哗啦哗啦的，听起来像在给鱼儿伴奏！」",
    reward: { coins: 110, ore: 3, moonscale: 1 },
    check: (s) =>
      !!s.explored?.landmark3 ||
      (Array.isArray(s.fish) && s.fish.some((n) => n > 0)),
  },
  {
    id: "cicadas",
    name: "月林的虫鸣",
    zone: 1,
    zoneName: "萤火月林",
    desc: "萤火虫与夏夜星虫齐鸣，让月林的夜晚不再寂静孤单。",
    unlockHint: "重奏月之门旋律（主线阶段 ≥ 7）或开启「月影暗箱」",
    visualEffect: "月林金色萤火密度与星光律动提升",
    npcLine: "青羽轻语：「连夜虫都记起了百年之前的节拍。」",
    reward: { coins: 120, ore: 3, moonscale: 1 },
    check: (s) => (s.stage || 0) >= 7 || !!s.explored?.secret1,
  },
  {
    id: "melody",
    name: "伙伴的特殊旋律",
    zone: -1,
    zoneName: "全区域同行",
    desc: "小满的铃鼓节拍与青羽的银笛羽歌，织成专属于你们的旅途旋律。",
    unlockHint: "任意伙伴羁绊达到 5 级，或完成任意一条伙伴专属支线",
    visualEffect: "同行伙伴身畔浮现柔和星光音符",
    npcLine: "小满与青羽齐声应和：「这是只属于露弥的专属二重奏！」",
    reward: { coins: 150, ore: 4, starlight: 2, points: 1 },
    check: (s) =>
      (s.bonds?.[0] || 0) >= 5 ||
      (s.bonds?.[1] || 0) >= 5 ||
      !!s.awakening?.claimedSides?.star_pastry ||
      !!s.awakening?.claimedSides?.nameless_song,
  },
  {
    id: "anthem",
    name: "星钟的完整主题曲",
    zone: 2,
    zoneName: "沉星王庭 · 全铃谷",
    desc: "百年的守夜画上温柔休止符，完整的星钟交响回荡于整片铃谷与星穹。",
    unlockHint: "达成主线任一结局（阶段 ≥ 11）或完成觉醒篇章",
    visualEffect: "全地图微光星尘与沉星王庭星辉共鸣",
    npcLine: "晚安轻声叹息：「原来完整的钟声，是这么温暖的旋律呀。」",
    reward: { coins: 220, ore: 6, soulcore: 2, points: 1 },
    check: (s) => (s.stage || 0) >= 11 || (s.awakening?.step || 0) >= 22,
  },
]);

export const SOUND_IDS = Object.freeze(WORLD_SOUNDS.map((w) => w.id));
export const SOUND_MAP = Object.freeze(
  Object.fromEntries(WORLD_SOUNDS.map((w) => [w.id, w])),
);

export const GRAND_ECHO_REWARD = Object.freeze({
  coins: 360,
  ore: 8,
  starlight: 2,
  moonscale: 2,
  soulcore: 2,
  points: 1,
  title: "星钟共鸣者",
});

export function createSoundscapeState() {
  return {
    unlocked: {},
    claimed: {},
    grandClaimed: false,
    bonusPoints: 0,
    mirror:{wins:0,best:0,counters:0,worn:false},
  };
}

export function sanitizeSoundscapeState(raw, saveCtx = null) {
  const base = createSoundscapeState();
  const isLegacyMigration = !raw || typeof raw !== "object" || Array.isArray(raw);
  if (!isLegacyMigration) {
    if (raw.unlocked && typeof raw.unlocked === "object") {
      for (const id of SOUND_IDS) {
        if (raw.unlocked[id] === true) base.unlocked[id] = true;
      }
    }
    if (raw.claimed && typeof raw.claimed === "object") {
      for (const id of SOUND_IDS) {
        if (raw.claimed[id] === true && base.unlocked[id]) base.claimed[id] = true;
      }
    }
    base.grandClaimed = !!raw.grandClaimed && SOUND_IDS.every((id) => base.unlocked[id]);
    base.bonusPoints =
      Number.isInteger(raw.bonusPoints) && raw.bonusPoints >= 0 && raw.bonusPoints <= 10
        ? raw.bonusPoints
        : 0;
  } else if (saveCtx && typeof saveCtx === "object") {
    // Retroactively inherit unlocked world sounds only when migrating pre-1.5.0 saves.
    for (const def of WORLD_SOUNDS) {
      if (def.check(saveCtx)) base.unlocked[def.id] = true;
    }
  }
  const m=raw?.mirror;
  if(m && SOUND_IDS.every(id=>base.unlocked[id]) && Number.isSafeInteger(m.wins) && m.wins>0){
    base.mirror={
      wins:Math.min(9999999,m.wins),worn:m.worn===true,
      best:Number.isSafeInteger(m.best)&&m.best>0?Math.min(99999999,m.best):0,
      counters:Number.isSafeInteger(m.counters)&&m.counters>0?Math.min(9999999,m.counters):0
    };
  }
  return base;
}

export function ensureSoundscape(s) {
  if (!s.soundscape) s.soundscape = createSoundscapeState();
  return s.soundscape;
}

export function syncSoundscape(s) {
  const sc = ensureSoundscape(s);
  const newlyUnlocked = [];
  for (const def of WORLD_SOUNDS) {
    if (!sc.unlocked[def.id] && def.check(s)) {
      sc.unlocked[def.id] = true;
      newlyUnlocked.push(def);
    }
  }
  return newlyUnlocked;
}

export function soundscapeProgress(s) {
  const sc = ensureSoundscape(s);
  const count = SOUND_IDS.filter((id) => sc.unlocked[id]).length;
  return {
    count,
    total: SOUND_IDS.length,
    pct: Math.round((count / SOUND_IDS.length) * 100),
    complete: count >= SOUND_IDS.length,
  };
}

export function claimSoundReward(s, id) {
  const sc = ensureSoundscape(s);
  if (id === "grand") {
    if (sc.grandClaimed) return null;
    if (!SOUND_IDS.every((sid) => sc.unlocked[sid])) return null;
    sc.grandClaimed = true;
    if (GRAND_ECHO_REWARD.points) {
      sc.bonusPoints = (sc.bonusPoints || 0) + GRAND_ECHO_REWARD.points;
      s.points = (s.points || 0) + GRAND_ECHO_REWARD.points;
    }
    return { kind: "grand", reward: GRAND_ECHO_REWARD };
  }
  const def = SOUND_MAP[id];
  if (!def || !sc.unlocked[id] || sc.claimed[id]) return null;
  sc.claimed[id] = true;
  if (def.reward.points) {
    sc.bonusPoints = (sc.bonusPoints || 0) + def.reward.points;
    s.points = (s.points || 0) + def.reward.points;
  }
  return { kind: "sound", def, reward: def.reward };
}
