// 5-hit sword combo timing, reach, lunge, cancel windows, and perfect-dodge counter-warp.
export const strikes = [
  // 1: 冰蓝快速横斩
  {
    span: 0.23,
    hit: 0.05,
    reach: 132,
    step: 48,
    power: 1.0,
    buffer: 0.11,
    cancel: 0.085,
    style: "ice",
    aoe: false,
    lift: 0,
    pierce: false,
    finisher: false,
  },
  // 2: 紫色月牙反向上挑 + 轻浮空
  {
    span: 0.27,
    hit: 0.075,
    reach: 140,
    step: 56,
    power: 1.15,
    buffer: 0.12,
    cancel: 0.105,
    style: "moon",
    aoe: false,
    lift: 18,
    pierce: false,
    finisher: false,
  },
  // 3: 细长贯穿突刺 + 速度线
  {
    span: 0.29,
    hit: 0.085,
    reach: 168,
    step: 68,
    power: 1.32,
    buffer: 0.13,
    cancel: 0.12,
    style: "thrust",
    aoe: false,
    lift: 0,
    pierce: true,
    finisher: false,
  },
  // 4: 双层环形回旋斩（群体）
  {
    span: 0.34,
    hit: 0.105,
    reach: 174,
    step: 58,
    power: 1.52,
    buffer: 0.145,
    cancel: 0.14,
    style: "spin",
    aoe: true,
    lift: 6,
    pierce: false,
    finisher: false,
  },
  // 5: 龙翼重斩 + 龙焰 + 地面裂纹 + 冲击波
  {
    span: 0.44,
    hit: 0.155,
    reach: 192,
    step: 74,
    power: 2.15,
    buffer: 0.16,
    cancel: 0.18,
    style: "dragon",
    aoe: true,
    lift: 14,
    pierce: false,
    finisher: true,
  },
];

export const waves = [
  [
    [0, -176, -94],
    [0, 152, -100],
    [1, 190, 84],
  ],
  [
    [1, 162, -82],
    [2, -194, 12],
    [0, 76, 155],
    [1, -75, -170],
  ],
  [[3, 0, -166]],
];

export function initFighter(p) {
  Object.assign(p, {
    cast: 0,
    art: null,
    artTime: 0,
    shield: 0,
    wave: 0,
    waveX: 0,
    waveY: 0,
    cooldowns: { guard: 0, frost: 0, pierce: 0 },
    thrustX: 0,
    thrustY: 0,
    comboHits: 0,
    maxCombo: 0,
    streak: 0,
    energy: 0,
    enhanced: false,
    perfect: 0,
    pulse: 0,
    focus: null,
    bufferDash: 0,
    bufferSkill: 0,
    counterWarp: 0,
    victory: 0,
    brake: 0,
  });
}

export function markHit(p, amount) {
  p.comboHits = p.streak ? p.comboHits + 1 : 1;
  p.streak = 2.25;
  p.maxCombo = Math.max(p.maxCombo, p.comboHits);
  p.energy = Math.min(100, p.energy + amount);
}

export function selectTarget(p, mobs, dir) {
  let best = null,
    score = Infinity;
  for (const o of mobs) {
    if (o.hp <= 0) continue;
    const x = o.x - p.x,
      y = o.y - p.y,
      d = Math.hypot(x, y);
    if (d > 268 + o.size * 0.16) continue;
    const bias = dir ? (x * dir.x + y * dir.y) / (d || 1) : 0;
    const q = d - 52 * bias - (o === p.focus ? 42 : 0);
    if (q < score) {
      score = q;
      best = o;
    }
  }
  return best;
}

// Validate a safe landing point for perfect-dodge counter-warp so Lumi never clips into obstacles or through enemies.
export function computeCounterWarp(p, target, zone, walkFn) {
  if (!target || target.hp <= 0) return null;
  const dx = target.x - p.x;
  const dy = target.y - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 85 || d > 250) return null;
  const ux = dx / d;
  const uy = dy / d;
  const standOff = 68 + target.size * 0.16;
  const cand = [
    { x: target.x - ux * standOff, y: target.y - uy * standOff },
    { x: target.x + uy * standOff, y: target.y - ux * standOff },
    { x: target.x - uy * standOff, y: target.y + ux * standOff },
  ];
  for (const pt of cand) {
    if (!walkFn(zone, pt.x, pt.y)) continue;
    // Check midpoint to avoid warping straight through solid walls.
    const mx = (p.x + pt.x) * 0.5;
    const my = (p.y + pt.y) * 0.5;
    if (walkFn(zone, mx, my)) return pt;
  }
  return null;
}

// Map 5-hit combo cleanly onto the 4x4 combat.webp atlas (frames 0-11 strikes, 12-13 dash, 14-15 cast).
const COMBO_ROW = [0, 1, 0, 1, 2];
export function attackFrame(p) {
  if (p.dash) return p.dash > 0.115 ? 12 : 13;
  if (p.art === "pierce")
    return p.artTime < arts.pierce.wind ? 0 : p.artTime < 0.225 ? 13 : 3;
  if (p.art) return p.artTime < arts[p.art].wind || p.art === "guard" ? 14 : 15;
  if (p.cast) return p.pulse ? 14 : 15;
  const t = p.total - p.attack;
  const idx = Math.min(strikes.length - 1, Math.max(0, p.combo || 0));
  const r = strikes[idx];
  const row = COMBO_ROW[idx];
  return (
    row * 4 +
    (t < r.hit * 0.64
      ? 0
      : t < r.hit
        ? 1
        : t < r.hit + (r.span - r.hit) * 0.54
          ? 2
          : 3)
  );
}

// Timings are seconds. Dodge always wins; an already released wave is independent.
export const arts = {
  guard: {
    label: "星辉护盾",
    key: "U",
    cd: 6,
    cost: 0,
    range: 160,
    wind: 0,
    active: 0,
    recovery: 0.12,
    duration: 1.4,
    parry: 0.2,
    power: 1.8,
  },
  frost: {
    label: "寒霜新星",
    key: "I",
    cd: 7,
    cost: 25,
    range: 225,
    wind: 0.15,
    active: 0,
    recovery: 0.22,
    duration: 0.25,
    power: 2.5,
  },
  pierce: {
    label: "龙影突袭",
    key: "O",
    cd: 4.5,
    cost: 15,
    range: 210,
    wind: 0.075,
    active: 0.15,
    recovery: 0.14,
    width: 48,
    power: 2.1,
  },
};
export const artIds = Object.keys(arts);

export function canUseArt(p, name) {
  const art = arts[name];
  return (
    !!art &&
    !p.dash &&
    !p.cast &&
    !p.art &&
    !p.cooldowns[name] &&
    p.energy >= art.cost &&
    (!p.attack ||
      name === "guard" ||
      p.total - p.attack >= strikes[p.combo].cancel)
  );
}
