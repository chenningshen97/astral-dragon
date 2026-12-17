// Delays are seconds. Each strike has distinct anticipation, reach and recovery.
export const strikes = [
  { span: 0.255, hit: 0.052, reach: 131, step: 52, power: 1, buffer: 0.112 },
  { span: 0.305, hit: 0.083, reach: 143, step: 64, power: 1.17, buffer: 0.113 },
  { span: 0.435, hit: 0.155, reach: 176, step: 74, power: 1.94, buffer: 0.145 },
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
  });
}
export function markHit(p, amount) {
  p.comboHits = p.streak ? p.comboHits + 1 : 1;
  p.streak = 2.15;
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
    if (d > 256 + o.size * 0.16) continue;
    const bias = dir ? (x * dir.x + y * dir.y) / (d || 1) : 0;
    const q = d - 47 * bias - (o === p.focus ? 39 : 0);
    if (q < score) {
      score = q;
      best = o;
    }
  }
  return best;
}
export function attackFrame(p) {
  if (p.dash) return p.dash > 0.115 ? 12 : 13;
  if (p.cast) return p.pulse ? 14 : 15;
  const t = p.total - p.attack;
  const r = strikes[p.combo];
  return (
    p.combo * 4 +
    (t < r.hit * 0.64
      ? 0
      : t < r.hit
        ? 1
        : t < r.hit + (r.span - r.hit) * 0.54
          ? 2
          : 3)
  );
}
