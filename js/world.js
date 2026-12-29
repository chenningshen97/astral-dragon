import { skyPlaces } from "./sky2.js";
import { roadSites } from "./travel.js";
import { addWildSites } from "./wild.js";
import { ECHOES, echoVisible } from "./encounters.js";
export const W = 1536,
  H = 1024;
export const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
export const unit = (x, y) => {
  const d = Math.hypot(x, y) || 1;
  return { x: x / d, y: y / d };
};
export const toward = (a, b) => unit(b.x - a.x, b.y - a.y);
export const pos = (x, y) => ({ x, y });
export const clamp = (x, l, h) => Math.min(h, Math.max(l, x));
export const spawns = [
  pos(746, 560),
  pos(204, 533),
  pos(768, 715),
  pos(300, 481),
  pos(746,772),pos(746,772),pos(746,772),
  ...Array.from({length:6},()=>pos(765,765)),
];
const paths = [
  [
    [32, 487],
    [310, 451],
    // The short spur reaches the doorstep, not the flower boxes to its left.
    [349, 372],
    [311, 311],
    [348, 294],
    [391, 345],
    [585, 265],
    [734, 212],
    [909, 217],
    [1185, 403],
    [1270, 437],
    [1506, 397],
    [1506, 447],
    [1260, 520],
    [1148, 601],
    [1032, 698],
    [867, 783],
    [819, 964],
    [672, 964],
    [648, 799],
    [495, 661],
    [371, 550],
    [32, 535],
  ],
  [
    [45, 435],
    [290, 310],
    [535, 265],
    [807, 214],
    [1108, 300],
    [1250, 439],
    [1496, 476],
    [1496, 510],
    [1290, 568],
    [1196, 730],
    [897, 868],
    [645, 828],
    [384, 870],
    [235, 675],
    [46, 470],
  ],
  [
    [105, 464],
    [234, 341],
    [511, 235],
    [986, 228],
    [1250, 288],
    [1424, 459],
    [1344, 682],
    [1152, 830],
    [877, 902],
    [555, 891],
    [261, 759],
    [108, 602],
  ],
  [
    [70, 405],
    [294, 376],
    [513, 280],
    [753, 188],
    [993, 219],
    [876, 368],
    [648, 417],
    [621, 472],
    [1300, 369],
    [1440, 414],
    [1390, 441],
    [1282, 414],
    [653, 506],
    [611, 489],
    [588, 550],
    [732, 592],
    [665, 690],
    [430, 781],
    [335, 671],
    [326, 559],
    [112, 492],
  ],
];

// The mountain paths have broad central arenas and narrower north and south thresholds.
for(const edge of [0,12,22]) paths.push([
  [98+edge,508],[207,351],[380,269],[620,224],[912,222],[1210,270],
  [1344,375],[1442-edge,495],[1310,665],[1110,785],[862,854],
  [826,949],[686,949],[637,841],[361,767],[212,654]
]);

// Foreground canopies/arches that automatically fade when Lumi passes behind them.
export const occluders = [
  [
    { x: 430, y: 390, r: 90, kind: "tree", hue: "#2c5a4d" },
    { x: 1090, y: 420, r: 95, kind: "tree", hue: "#336355" },
  ],
  [
    { x: 410, y: 460, r: 105, kind: "canopy", hue: "#1d3852" },
    { x: 960, y: 520, r: 110, kind: "canopy", hue: "#233c59" },
  ],
  [
    { x: 380, y: 440, r: 85, kind: "pillar", hue: "#323862" },
    { x: 1140, y: 440, r: 85, kind: "pillar", hue: "#323862" },
  ],
  [{ x: 520, y: 340, r: 85, kind: "tree", hue: "#2d605b" }],
];

// Grass/foliage patches that rustle when Lumi walks through them.
export const grassPatches = [
  [
    { x: 640, y: 650, r: 65 },
    { x: 890, y: 610, r: 70 },
    { x: 510, y: 540, r: 58 },
  ],
  [
    { x: 520, y: 560, r: 80 },
    { x: 840, y: 690, r: 85 },
    { x: 1080, y: 480, r: 75 },
  ],
  [],
  [
    { x: 450, y: 470, r: 62 },
    { x: 690, y: 270, r: 65 },
  ],
];

// Interruptible gentle patrol waypoints for Mira in Bellvale Town.
export const miraPatrol = [
  pos(579, 415),
  pos(640, 445),
  pos(618, 392),
  pos(552, 430),
];

export const birdPatrol = [
  pos(352, 395),
  pos(296, 418),
  pos(340, 466),
  pos(391, 432),
];

// After sunset, Mira tends the garden lane and Blue keeps watch on the bank.
export const miraEvening = [pos(529, 463), pos(483, 545), pos(457, 482), pos(579, 365)];
export const birdEvening = [pos(337, 451), pos(394, 505), pos(464, 493), pos(420, 431)];

export const explorationDefs = {
  secret0: {
    zone: 0,
    x: 1080,
    y: 520,
    label: "风铃暗箱",
    kind: "secret",
    toast: "发现隐藏宝箱 · 风铃暗箱！",
    coins: 65,
    xp: 22,
    ore: 2,
    rarity: 2,
  },
  secret1: {
    zone: 1,
    x: 420,
    y: 740,
    label: "月影暗箱",
    kind: "secret",
    toast: "发现隐藏宝箱 · 月影暗箱！",
    coins: 90,
    xp: 35,
    ore: 3,
    rarity: 3,
  },
  secret2: {
    zone: 2,
    x: 1210,
    y: 560,
    label: "星廊秘箱",
    kind: "secret",
    toast: "发现隐藏宝箱 · 星廊秘箱！",
    coins: 120,
    xp: 48,
    ore: 4,
    rarity: 4,
  },
  secret3: {
    zone: 3,
    x: 740,
    y: 260,
    label: "潮汐暗礁箱",
    kind: "secret",
    toast: "发现隐藏宝箱 · 潮汐暗礁箱！",
    coins: 75,
    xp: 26,
    ore: 2,
    rarity: 2,
  },
  landmark0: {
    zone: 0,
    x: 690,
    y: 355,
    label: "星钟铭碑",
    kind: "landmark",
    toast: "发现地标 · 星钟铭碑",
    lore: "石碑刻着百年前的誓言：『星钟响起时，守夜人永不独行。』",
    coins: 35,
    xp: 18,
  },
  landmark1: {
    zone: 1,
    x: 960,
    y: 440,
    label: "月林古泉",
    kind: "landmark",
    toast: "发现地标 · 月林古泉（生命恢复）",
    lore: "清冽的泉水映出紫色的星光，轻啜一口便觉疲惫散去。",
    coins: 40,
    xp: 24,
    heal: true,
  },
  landmark2: {
    zone: 2,
    x: 510,
    y: 550,
    label: "古观星台",
    kind: "landmark",
    toast: "发现地标 · 古观星台",
    lore: "星盘仍微微转动，指向沉睡于钟楼之上的龙影。",
    coins: 55,
    xp: 32,
  },
  landmark3: {
    zone: 3,
    x: 465,
    y: 695,
    label: "海湾旧灯塔",
    kind: "landmark",
    toast: "发现地标 · 海湾旧灯塔",
    lore: "风铃声随潮汐回荡，曾为迷航的渔船点亮归途。",
    coins: 40,
    xp: 20,
  },
  shrine0: {
    zone: 0,
    x: 748,
    y: 895,
    label: "南丘密径石",
    kind: "shrine",
    toast: "发现秘密石径 · 南丘密径石！",
    lore: "花田南端的古石藏着星霜余韵，赐予你一件旅途装备。",
    coins: 50,
    xp: 25,
    rarity: 2,
  },
  event1: {
    zone: 1,
    x: 720,
    y: 620,
    label: "迷路星灵",
    kind: "event",
    toast: "触发奇遇 · 护送迷路星灵！",
    lore: "星灵朝你绕行三圈，留下一缕星尘与闪耀的谢礼后融入月光。",
    coins: 60,
    xp: 30,
    ore: 1,
    rarity: 3,
    cooldownMs: 120000,
  },
};

// Stage 3 (Moonwing) flight-unlocked elevated secret chests (all verified inside walkable bounds).
export const skySecretDefs = {
  sky0: {
    zone: 0,
    x: 910,
    y: 290,
    label: "高阁星翼秘箱",
    toast: "御风发现天空秘境 · 高阁星翼秘箱！",
    coins: 120,
    xp: 65,
    ore: 3,
    starlight: 2,
    moonscale: 1,
    rarity: 3,
  },
  sky1: {
    zone: 1,
    x: 1120,
    y: 380,
    label: "树冠月华秘箱",
    toast: "御风发现天空秘境 · 树冠月华秘箱！",
    coins: 150,
    xp: 85,
    ore: 4,
    starlight: 2,
    moonscale: 2,
    rarity: 4,
  },
  sky2: {
    zone: 2,
    x: 1240,
    y: 360,
    label: "穹顶星辰秘箱",
    toast: "御风发现天空秘境 · 穹顶星辰秘箱！",
    coins: 200,
    xp: 120,
    ore: 5,
    moonscale: 2,
    soulcore: 1,
    rarity: 4,
  },
  sky3: {
    zone: 3,
    x: 880,
    y: 255,
    label: "海崖风铃秘箱",
    toast: "御风发现天空秘境 · 海崖风铃秘箱！",
    coins: 140,
    xp: 75,
    ore: 3,
    moonscale: 2,
    rarity: 3,
  },
};

// Trace the same collision contour when a temporary arena replaces the ground.
export function groundOutline(z,c){
  c.beginPath();
  if(z>=7 && z<=12)c.ellipse(768,546,660,352,0,0,Math.PI*2);
  else for(const [x,y] of paths[z])c.lineTo(x,y);
  c.closePath();
}
export function walk(z, x, y) {
  if (z>=7 && z<=12) return ((x-768)/660)**2+((y-546)/352)**2<=1;
  const a = paths[z];
  let ok = false;
  for (let i = 0, j = a.length - 1; i < a.length; j = i++) {
    const [xi, yi] = a[i],
      [xj, yj] = a[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
      ok = !ok;
  }
  return ok;
}

// Strict flight boundary guard: flying stays strictly inside the current zone's
// validated boundary so Lumi can never bypass locked areas, story barriers, or get stuck landing.
export function canFlyAt(z, x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  if (x < 36 || x > W - 36 || y < 170 || y > H - 48) return false;
  return walk(z, x, y);
}

// Surface type lookup for terrain-aware footsteps (grass, stone, snow/starlight, water).
export function getSurfaceType(z, x, y) {
  if(z>=7)return ["stone","grass","water","snow","grass","stone"][z-7];
  if(z>=4)return z===5?"snow":z===6?"stone":"grass";
  if (z === 3) {
    return x > 620 || y > 620 ? "water" : "stone";
  }
  if (z === 2) {
    return y < 480 ? "snow" : "stone";
  }
  if (z === 1) {
    const patches = grassPatches[1] || [];
    if (patches.some((gp) => Math.hypot(x - gp.x, y - gp.y) < gp.r + 36)) {
      return "grass";
    }
    return y < 440 && x > 860 ? "water" : "grass";
  }
  // Zone 0: town plaza is stone, outskirts & flower field are grass
  if (y > 680 || x < 420 || x > 1060) return "grass";
  return "stone";
}
export function move(z, p, dx, dy) {
  if (walk(z, p.x + dx, p.y + dy)) {
    p.x += dx;
    p.y += dy;
    return true;
  }
  if (dx && walk(z, p.x + dx, p.y)) {
    p.x += dx;
    return true;
  }
  if (dy && walk(z, p.x, p.y + dy)) {
    p.y += dy;
    return true;
  }
  return false;
}
function straight(z, a, b) {
  const n = Math.ceil(dist(a, b) / 2);
  for (let i = 1; i <= n; i++)
    if (!walk(z, a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n))
      return false;
  return true;
}
export function route(z, a, b) {
  if (straight(z, a, b)) return [b];
  const grid = z === 3 ? 11 : 23;
  const q = [{ x: a.x, y: a.y }],
    seen = new Set();
  let best = q[0];
  for (let k = 0; k < q.length; k++) {
    const t = q[k];
    if (dist(t, b) < dist(best, b)) best = t;
    if (dist(t, b) < 32 && straight(z, t, b)) {
      best = { x: b.x, y: b.y, prev: t };
      break;
    }
    for (const [i, j] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const x = t.x + i * grid,
        y = t.y + j * grid,
        key = Math.round(y) * 2000 + Math.round(x);
      if (
        !seen.has(key) &&
        walk(z, x, y) &&
        (z !== 3 || straight(z, t, { x, y }))
      ) {
        seen.add(key);
        q.push({ x, y, prev: t });
      }
    }
  }
  const r = [];
  while (best.prev) {
    r.unshift(pos(best.x, best.y));
    best = best.prev;
  }
  while (r.length > 1 && straight(z, a, r[1])) r.shift();
  return r;
}
// Aim the pointer at the artwork, but stop the traveller on the path in front.
// "garden" remains the crop quest at the south end of the square.
function threshold(id, home, label, x, y, size, px, py) {
  const approach = Object.freeze(pos(px,py));
  return Object.freeze({ id, home, label, x, y, size, sprite:-8, approach });
}
// The New Year booth shares pointer hit tests and walk routing with doors,
// while remaining independent of the estate and its exit positions.
export const SPRING_FAIR = Object.freeze({
  id:"spring", label:"新春年集", x:914, y:486, size:133, sprite:-11,
  approach:Object.freeze(pos(875,549)),
});
// Only the south road now leads out to the estate. The sign is east of
// the quest field and below the seasonal wishing stone, clear of both.
export const OVERLAND_GATE = threshold("overland", "zone0", "铃谷原野", 846,838,96, 796,848);
export const HOME_PORTALS = Object.freeze([OVERLAND_GATE]);

// A return sign has two destinations at one physical point. The main
// interaction takes the traveller to this area's landing on the chart.
// Keep the original site intact for quest navigation and the local shortcut.
function withTrailExit(zone,list) {
  if (!zone) return list;
  const gate=list.find(o=>o.id===exitToward(zone,0));
  if (gate) gate.trail={ id:"trailExit", zone, x:gate.x, y:gate.y,
    label:zone>=7?"云海六境":"铃谷原野" };
  return list;
}

export function places(s, now = Date.now()) {
  const z = s.zone,
    list = [];
  function add(id, x, y, label, sprite, size = 72) {
    list.push({ id, x, y, label, sprite, size });
  }
  if(z>=7)return withTrailExit(z,skyPlaces(s));
  if(s.odyssey)roadSites(s,list);
  if(z===0&&s.sky)list.push({id:"cloudPort",sky:"port",x:1300,y:480,sprite:-13,size:86,label:"云上铃都"});
  if(z>=4)return withTrailExit(z,list);
  if (z === 0) {
    add("bay", 102, 508, "风铃海湾", -1);
    add("mira", 579, 415, "米菈", 0, 108);
    if (s.stage < 3) add("fox", 1150, 492, "小满", 1, 76);
    add("forest", 1438, 430, "萤火月林", -1);
    add("bed", 803, 267, "旅店", -1);
    list.push(...HOME_PORTALS);
    if (s.spring?.decor !== false) list.push(SPRING_FAIR);
    if (s.stage >= 11) add("board", 720, 420, "委托板", -4);
    add(
      "garden",
      705,
      828,
      !s.garden ? "铃花田" : s.garden > now ? "生长中" : "可收获",
      -2,
    );
  } else if (z === 1) {
    add("town", 120, 466, "铃兰小镇", -1);
    if (s.stage >= 7 && s.pet === 0) add("blue", 352, 395, "青羽", 2, 76);
    add(
      "gate",
      795,
      279,
      s.stage < 7 ? "月之门" : "沉星王庭",
      s.stage < 7 ? 2 : -1,
      80,
    );
  } else if (z === 3) {
    add("town", 131, 450, "铃兰小镇", -1);
    add("fish0", 600, 677, "浅滩", -3);
    add("tidegate",690,591,"月光浅滩",-1);
    add("fish1", 861, 461, "长堤", -3);
    add("fish2", 1287, 390, "深湾", -3);
  } else {
    add("back", 763, 870, "萤火月林", -1);
    if (s.stage !== 8)
      add("dragon", 751, 455, s.stage === 9 ? "晚安" : "星龙试炼（自选）", 6, 155);
  }
  if (echoVisible(s)) {
    const d = ECHOES[z];
    add("echo" + z, d.x, d.y, d.anchor, -9, [81, 72, 86, 129][z]);
  }
  if (z === 3 && s.side?.tide.step === 1) add("shell", 1090, 424, "回音螺", -4);
  if (z === 1 && s.bounties?.active?.id === "lost" && s.bounties.active.status === "active")
    add("bounty_lost", 940, 520, "遗失乐谱", -4);
  if (z === 1 && s.side?.vigil.step === 2)
    add("lantern", 628, 310, "守夜灯", -4);
  if (z === 2 && s.side?.vigil.step >= 3)
    add("watch", 992, 555, s.side.vigil.step === 4 ? "长明灯" : "交班灯", -4);
  if (z < 3 && !s.pages[z]) {
    const [x, y] = [
      [250, 493],
      [1134, 697],
      [385, 689],
    ][z];
    add("chest", x, y, "", 7, 67);
  }

  // 1.2.0 exploration points: hidden chests, landmarks, secret paths, and random world events.
  const explored = s.explored || {};
  const events = s.events || {};
  for (const [id, def] of Object.entries(explorationDefs)) {
    if (def.zone !== z) continue;
    if (def.kind === "secret") {
      if (!explored[id]) add(id, def.x, def.y, "", 7, 62);
    } else if (def.kind === "shrine") {
      if (!explored[id]) add(id, def.x, def.y, def.label, -4, 68);
    } else if (def.kind === "landmark") {
      add(id, def.x, def.y, def.label, -5, 68);
    } else if (def.kind === "event") {
      if (!(events[id] > now)) add(id, def.x, def.y, def.label, -6, 66);
    }
  }

  // Stage 3 (Moonwing) flight-unlocked elevated secret chests
  if ((s.dragon?.stage || 1) >= 3) {
    const skyDone = s.dragon?.skyChests || {};
    for (const [id, def] of Object.entries(skySecretDefs)) {
      if (def.zone === z && !skyDone[id]) {
        add(id, def.x, def.y, def.label, -7, 66);
      }
    }
  }

  // Awakening Storyline & Side Quest interactive markers (only when active/unlocked)
  const aw = s.awakening;
  if (aw && s.stage >= 11) {
    if (z === 1 && (aw.step === 3 || aw.step === 5)) {
      add("aw_foxmark", 640, 480, "狐火星痕", -4, 68);
    }
    if (z === 1 && aw.step === 7 && !aw.puzzleDone) {
      add("aw_puzzle", 860, 390, "四方星盘", -5, 72);
    }
    if (z === 1 && aw.step === 8) {
      add("aw_ruin", 900, 340, "星界遗碑", -5, 72);
    }
    if (z === 3 && (aw.step === 9 || aw.step === 11)) {
      add("aw_scale_shore", 680, 390, "月华星痕", -4, 68);
    }
    if (z === 1 && (aw.step === 12 || aw.step === 13)) {
      add("aw_feather_tree", 495, 360, "月林古树", -5, 72);
    }
    if (z === 2 && (aw.step === 16 || aw.step === 17 || aw.step >= 22)) {
      add(
        "aw_altar",
        760,
        595,
        aw.step >= 22 ? "镜渊试炼法阵" : "龙魂觉醒法阵",
        -6,
        74,
      );
    }
  }
  if (z === 3 && aw?.sides?.star_pastry === 1) {
    add("aw_starsand", 560, 620, "星砂海滩", -4, 66);
  }

  const nodes = [
    [
      [971, 335],
      [489, 633],
      [921, 698],
      [366, 495],
    ],
    [
      [465, 327],
      [936, 762],
      [292, 612],
      [1182, 465],
    ],
    [
      [1162, 382],
      [465, 365],
    ],
    [
      [483, 386],
      [401, 598],
      [792, 276],
    ],
  ][z];
  nodes.forEach(([x, y], i) => {
    const id = "flower" + z + i;
    if (!(s.harvest[id] > now)) add(id, x, y, "", 8, 59);
  });
  addWildSites(s, list);
  return withTrailExit(z,list);
}

// Only traverse exits connected to the current map, including the bay detour.
export function exitToward(zone, dest) {
  if(zone>=4)return dest<4?"road-home":dest>zone?"road-east":"road-west";
  if(zone===0&&dest>=4)return "road-east";
  if (zone === 0) return dest === 3 ? "bay" : "forest";
  if (zone === 1) return dest === 2 ? "gate" : "town";
  return zone === 2 ? "back" : "town";
}
