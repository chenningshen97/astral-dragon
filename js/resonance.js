// Transient combat state only. No settings/save schema changes.
export const ranks = [
  ["C", "初鸣", 0],
  ["B", "星辉", 12],
  ["A", "月华", 29],
  ["S", "龙吟", 52],
  ["SS", "星穹", 80],
  ["SSS", "永夜神姬", 112],
];
const values = {
  sword: 4,
  precision: 9,
  counter: 13,
  perfect: 12,
  parry: 16,
  aircut: 5,
  plunge: 12,
  execute: 16,
  charge: 10,
  pierce: 9,
  frost: 8,
  spell: 8,
  nova: 10,
  airRaid: 12,
  breath: 9,
  foxCombo: 10,
  dragon_claw: 6,
  dragon_tail: 7,
  dragon_breath: 9,
};
export function newRating() {
  return {
    points: 0,
    rank: -1,
    best: -1,
    life: 0,
    last: "",
    repeats: 0,
    actions: Object.create(null),
    clean: 0,
    bonus: 0,
    ore: 0,
    bonusTime: 0,
  };
}
function setPoints(r, n) {
  r.points = Math.min(124, Math.max(0, n));
  let i = r.points ? 0 : -1;
  while (i >= 0 && i + 1 < ranks.length && r.points >= ranks[i + 1][2]) i++;
  r.rank = i;
  r.best = Math.max(r.best, i);
}
export function tickRating(r, dt) {
  r.bonusTime = Math.max(0, r.bonusTime - dt);
  if (r.rank < 0) return;
  r.life = Math.max(0, r.life - dt);
  if (r.life === 0) {
    setPoints(r, 0);
    r.clean = r.repeats = 0;
    r.last = "";
  }
}
export function interruptRating(r) {
  r.clean = 0;
  r.life = Math.min(r.life, 1.6);
  setPoints(r, r.points * 0.48);
}
export function rate(r, source, action, meta) {
  if (meta?.blocked || !values[source]) return;
  // One score per action, independent of targets struck and passive procs.
  if (r.actions[source] === action) return;
  r.actions[source] = action;
  const move =
    source === "sword" && meta?.counter
      ? "counter"
      : source === "sword" && meta?.precise
        ? "precision"
        : source;
  r.repeats = move === r.last ? r.repeats + 1 : 0;
  r.last = move;
  r.life = 3.4;
  r.clean++;
  const variety = !r.repeats && r.clean > 1 ? 2 : 0;
  const bonus = Math.min(1.3, 1 + Math.floor(r.clean / 5) * 0.1);
  const decay =
    move === "sword"
      ? Math.max(0.1, 1 - r.repeats * 0.2)
      : Math.max(0.45, 1 - r.repeats * 0.15);
  const earned = (values[move] + variety) * decay * bonus;
  // A held ground combo can maintain a high grade but cannot earn S by itself.
  setPoints(
    r,
    r.points +
      (move === "sword"
        ? Math.min(earned, Math.max(0, 40 - r.points))
        : earned),
  );
}
export function rewardStyle(g, m, xp) {
  const r = g.p.rating;
  if (
    r.rank < 3 ||
    !r.life ||
    g.arena ||
    g.evoTrial ||
    m.isMirrorClone ||
    m.isSplitChild ||
    m.isDummy ||
    m.type === 7 ||
    xp <= 0
  )
    return xp;
  r.ore = r.rank - 2;
  r.bonus = Math.max(
    1,
    Math.round(xp * (r.rank === 3 ? 0.05 : r.rank === 4 ? 0.09 : 0.12)),
  );
  r.bonusTime = 1.55;
  g.s.ore += r.ore;
  return xp + r.bonus;
}

// The weapon may retract only during free locomotion. Drawing never gates input.
export function tickWeapon(g, dt) {
  const p = g.p;
  let danger = false;
  for (const m of g.mobs) {
    if (m.hp <= 0 || m.type === 7) continue;
    const x = m.x - p.x,
      y = m.y - p.y;
    if (
      x * x + y * y < 260 * 260 ||
      ((m.wind || m.rush) && x * x + y * y < 510 * 510)
    ) {
      danger = true;
      break;
    }
  }
  const busy =
    p.attack ||
    p.cast ||
    p.art ||
    p.dash ||
    p.flying ||
    p.charging ||
    p.shield ||
    p.hitTimer ||
    p.dragonForm;
  if (danger || busy) {
    if (p.drawn < 0.01 && !p.dragonForm) g.emit("fx", "unsheathe", p);
    p.drawn = busy ? 1 : Math.min(1, p.drawn + dt / 0.15);
    p.peace = 0;
    if (danger || (busy && p.salute > 0)) {
      p.salute = 0;
      p.finishPose = false;
    }
    return;
  }
  // A finishing flourish waits for the current swing to finish. Moving cancels it.
  if (p.finishPose) {
    if (p.run || p.victory > 0) {
      p.finishPose = false;
      p.salute = 0;
    } else {
      p.salute += dt;
      if (p.salute < 0.42) return;
      p.finishPose = false;
      p.peace = p.salute;
      p.salute = 0;
    }
  }
  p.peace += dt;
  if (p.peace < 3 && p.drawn > 0 && p.drawn < 1) {
    p.drawn = Math.min(1, p.drawn + dt / 0.15);
  }
  if (p.peace >= 3 && p.drawn > 0) {
    if (p.drawn === 1) g.emit("fx", "sheathe", p);
    p.drawn = Math.max(0, p.drawn - dt / 0.22);
  }
}
