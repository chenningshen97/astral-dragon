import { visible } from "./impact.js";

export const SWORD_WAVE_LIFE = 0.72;
export const SWORD_WAVE_SPEED = 460;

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
    weight: 1,
    hitStun: 0.14,
    knockMult: 0.9,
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
    weight: 1,
    hitStun: 0.16,
    knockMult: 1.0,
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
    weight: 2,
    hitStun: 0.19,
    knockMult: 1.15,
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
    weight: 2,
    hitStun: 0.23,
    knockMult: 1.25,
  },
  // 5: 龙翼重斩 + 龙焰 + 地面裂纹 + 冲击波
  {
    span: 0.44,
    hit: 0.2,
    reach: 192,
    step: 74,
    power: 2.15,
    buffer: 0.16,
    cancel: 0.225,
    style: "dragon",
    aoe: true,
    lift: 14,
    pierce: false,
    finisher: true,
    weight: 4,
    hitStun: 0.36,
    knockMult: 1.65,
  },
];

export const waves = [
  [
    [4, -176, -94],
    [0, 152, -100],
    [1, 190, 84],
  ],
  [
    [6, 162, -82],
    [2, -194, 12],
    [4, 76, 155],
    [1, -75, -170],
  ],
  [[3, 0, -166]],
];

export const BOSS_PHASE2_HP = 0.7;
export const BOSS_PHASE3_HP = 0.35;
export const BOSS_FINISHER_HP = 0.16;

// Module A: Weapon-specific combat constants and pure helpers.
export const FROST_MAX_STACKS = 5;
export const FROST_DURATION = 4.0;
export const FROST_FREEZE_SEC = 1.5;
export const FROST_BOSS_IMMUNE_SEC = 2.5;
export const FROST_SHATTER_RADIUS = 152;

export const BELL_SPEED_MULT = 1.2;
export const BELL_DANCE_SPEED_MULT = 1.38;
export const BELL_DANCE_SEC = 5.0;
export const BELL_STREAK_NEED = 3;

export const CHARGE_STAGES = Object.freeze([0.35, 0.75, 1.2]);
export const CHARGE_MULT = Object.freeze([0, 1.85, 2.85, 4.25]);
export const CHARGE_REACH = Object.freeze([0, 212, 254, 302]);

export const STAR_SWORD_MAX = 6;

// Independent 3-hit Astral Dragon Avatar combo (Stage 5 playable dragon form).
export const dragonStrikes = Object.freeze([
  {
    id: "dragon_claw",
    label: "星爪撕裂",
    span: 0.34,
    hit: 0.09,
    reach: 235,
    step: 62,
    power: 2.25,
    aoe: true,
    weight: 3,
    hitStun: 0.24,
    knockMult: 1.25,
  },
  {
    id: "dragon_tail",
    label: "龙尾横扫",
    span: 0.38,
    hit: 0.11,
    reach: 215,
    step: 46,
    power: 2.65,
    aoe: true,
    fullCircle: true,
    weight: 4,
    hitStun: 0.3,
    knockMult: 1.6,
  },
  {
    id: "dragon_breath",
    label: "星河吐息",
    span: 0.48,
    hit: 0.14,
    reach: 345,
    step: 28,
    power: 3.75,
    aoe: true,
    line: true,
    weight: 5,
    hitStun: 0.4,
    knockMult: 1.45,
  },
]);

export function chargeTierFor(sec) {
  if (sec >= CHARGE_STAGES[2]) return 3;
  if (sec >= CHARGE_STAGES[1]) return 2;
  if (sec >= CHARGE_STAGES[0]) return 1;
  return 0;
}

export function weaponSpeedScale(styleId, bellDance = 0) {
  if (styleId !== "bell") return 1;
  return bellDance > 0 ? BELL_DANCE_SPEED_MULT : BELL_SPEED_MULT;
}

// Dynamic hit-stop (seconds) scaled by attack beat & weight (v1.5.3「剑影交响」):
// hit1: 20ms, hit2: 25ms, hit3: 30ms, hit4 spin: 10ms / 12ms, hit5 plunge: 74ms,
// crit: 44~50ms, full charge: 88ms, parry: 76ms, execute: 90ms.
export function computeHitStop({
  source = "sword",
  crit = false,
  finisher = false,
  chargeTier = 0,
  weight = 1,
  heavyBlade = false,
  beat = -1,
  counter = false,
} = {}) {
  if (
    source === "pet" ||
    source === "burn" ||
    source === "starsword" ||
    source === "nova" ||
    source === "spell"
  )
    return 0;
  if (source === "charge") {
    if (chargeTier >= 3) return 0.088;
    if (chargeTier === 2) return 0.054;
    return 0.034;
  }
  if (source === "shatter") return 0.044;
  if (source === "parry") return 0.076;
  if (source === "execute") return 0.09;
  if (source === "plunge") return 0.074;
  if (source === "sword" && counter) return 0.062;
  if (source === "aircut") return 0.01;
  if (source === "return") return 0.012;
  if (source === "sword" && beat === 3) return 0.01;
  if (source === "wall") return 0;
  if (source === "echo") return 0.02;
  if (finisher || beat === 4) return 0.074;
  if (crit) return heavyBlade ? 0.05 : 0.044;
  if (source === "sword" && beat === 0) return 0.02;
  if (source === "sword" && beat === 1) return 0.025;
  if (source === "sword" && beat === 2) return 0.03;
  const base = 0.021 + Math.min(3, Math.max(0, weight - 1)) * 0.009;
  return Math.min(0.035, base + (heavyBlade ? 0.004 : 0));
}

export const sweetSpot = (target) => (target.size || 88) * 0.34 + 46;

// Amount of forward travel before contact. No world mutation or frame-time input.
export function computeLungeStep(p, target, strike, zone = p.zone, manual = null) {
  if (!target || target.hp <= 0) return strike.step * 0.22;
  const dx = target.x - p.x, dy = target.y - p.y;
  const d = Math.hypot(dx, dy);
  if (manual && dx * manual.x + dy * manual.y < -0.25 * d) return 0;
  if (zone != null && !visible(zone, p, target)) return 0;
  if (d > strike.reach + 65) return strike.step * 0.22;
  const gap = Math.max(0, d - sweetSpot(target));
  // Smoothly join the short close-range step to a full stride without a snap.
  return Math.min(strike.step * 1.45, Math.hypot(strike.step * 0.15, gap));
}

export function clearDodge(p) {
  p.dodgeCombo = -1;
  p.dodgeComboTimer = p.dashSlashTimer = 0;
  p.dashSlashQueued = p.dashEligible = false;
  p.preciseFlash = 0;
  p.preciseReady = false;
}

export function resetWeaponState(p) {
  if (!p) return;
  clearDodge(p);
  p.pendingStar = p.quickCharge = p.starGuard = p.starPulse = 0;
  if (p.blades) for (const b of p.blades) b.age = 0;
  p.quickCharging = false;
  p.bellDance = 0;
  p.bellStreak = 0;
  p.bellGrace = false;
  p.charging = false;
  p.charge = 0;
  p.chargeTier = 0;
  p.starSwords = 0;
  p.starSwordSwingSerial = 0;
}

export function initFighter(p) {
  resetWeaponState(p);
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
    weaponId: null,
    atkSpeed: 1,
    bellDance: 0,
    bellStreak: 0,
    bellGrace: false,
    charging: false,
    charge: 0,
    chargeTier: 0,
    starSwords: 0,
    starAngle: 0,
    starSwordSwingSerial: 0,
    attackBufferSec: 0.13,
    // 1.5.0 Dragon Evolution, Talents, Companion Combo & Rig Animation state
    dashCharges: 1,
    dashRecharge: 0,
    flying: false,
    flyStamina: 100,
    flyHeight: 0,
    landTimer: 0,
    breathCool: 0,
    avatarCharge: 0,
    dragonForm: 0,
    dragonCombo: 0,
    dragonDomainTick: 0,
    enchantTimer: 0,
    absorbShield: 0,
    aegisCool: 0,
    aegisBuff: 0,
    immortalCool: 0,
    comboCharge: 0,
    comboCool: 0,
    hitTimer: 0,
    knockbackTimer: 0,
    counterAnim: 0,
    restTimer: 0,
    idleSec: 0,
  });
}

export function markHit(p, amount) {
  p.comboHits = p.streak ? p.comboHits + 1 : 1;
  p.streak = 2.25;
  p.maxCombo = Math.max(p.maxCombo, p.comboHits);
  p.energy = Math.min(100, p.energy + amount);
}

export function selectTarget(p, mobs, dir, manualInput = false) {
  let best = null,
    score = Infinity;
  const dirLen = dir ? Math.hypot(dir.x, dir.y) : 0;
  const hasDir = dirLen > 0.15;
  const dx = hasDir ? dir.x / dirLen : 0;
  const dy = hasDir ? dir.y / dirLen : 0;
  for (const o of mobs) {
    if (o.hp <= 0) continue;
    const x = o.x - p.x,
      y = o.y - p.y,
      d = Math.hypot(x, y);
    if (d > 268 + o.size * 0.16) continue;
    const bias = hasDir ? (x * dx + y * dy) / (d || 1) : 0;
    // Prevent auto-lock from snapping backward against explicit player movement input.
    if (manualInput && hasDir && bias < -0.25) continue;
    const dirWeight = manualInput ? 118 : 64;
    const q = d - dirWeight * bias - (o === p.focus ? 38 : 0)
      - (o.type === 7 && o.bossRef?.coreShield ? 148 : 0);
    if (q < score) {
      score = q;
      best = o;
    }
  }
  return best;
}

// Validate a safe landing point for perfect-dodge counter-warp so Lumi never clips into obstacles or through enemies.
export function computeCounterWarp(p, target, zone, walkFn, mobs) {
  if (!target || target.hp <= 0) return null;
  const dx = target.x - p.x;
  const dy = target.y - p.y;
  const d = Math.hypot(dx, dy);
  if (d > 250) return null;
  // A perfect dodge and the dragon's afterimage knockback can finish on
  // the same pixel. Continue along the dodge instead of aiming at noise.
  const heading = d < 1 ? Math.hypot(p.dir?.x || 0, p.dir?.y || 0) : 0;
  const ux = d >= 1 ? dx / d : heading ? p.dir.x / heading : (p.face || 1);
  const uy = d >= 1 ? dy / d : heading ? p.dir.y / heading : 0;
  const standOff = 68 + target.size * 0.16;
  const cand = [
    { x: target.x + ux * standOff, y: target.y + uy * standOff },
    { x: target.x - ux * standOff, y: target.y - uy * standOff },
    { x: target.x + uy * standOff, y: target.y - ux * standOff },
    { x: target.x - uy * standOff, y: target.y + ux * standOff },
  ];
  for (const pt of cand) {
    if (!walkFn(zone, pt.x, pt.y)) continue;
    if (mobs && mobs.some(other => other !== target && other.hp > 0 &&
        Math.hypot(other.x - pt.x, other.y - pt.y) < 12 + other.size * .19)) continue;
    const steps = Math.ceil(Math.hypot(pt.x-p.x, pt.y-p.y)/5);
    let clear = true;
    for(let i=1;i<steps;i++) {
      if(!walkFn(zone,p.x+(pt.x-p.x)*i/steps,p.y+(pt.y-p.y)*i/steps)) {clear=false;break;}
    }
    if(clear) return pt;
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
  if (p.charging) return 14;
  const spd = p.atkSpeed || 1;
  const t = (p.total - p.attack) * spd;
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
      (p.total - p.attack) * (p.atkSpeed || 1) >= strikes[p.combo].cancel)
  );
}
