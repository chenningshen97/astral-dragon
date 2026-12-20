// Take one snapshot at spawn. Partial, capped scaling leaves room to outgrow the
// story encounter. The repeatable challenge has a higher floor and a faster tempo.
import { BOSS_PHASE2_HP, BOSS_PHASE3_HP, BOSS_FINISHER_HP } from "./combat.js";
import { walk } from "./world.js";

export function dragonEncounter(stats, tier, evolution) {
  const challenge = tier > 0 || evolution;
  const rank = Math.min(12, tier);
  const power = Math.min(520, stats.atk * Math.sqrt(stats.power));
  const vitality = Math.min(1800, stats.max);
  return {
    challenge,
    max: challenge
      ? Math.round((3100 + 56 * power) * (1 + rank * 0.077))
      : Math.round(1980 + Math.min(5000, 27 * power)),
    dmg: challenge
      ? Math.round((33 + vitality * 0.105) * (1 + rank * 0.042))
      : Math.round(26 + Math.min(32, vitality * 0.035)),
    speed: challenge ? 150 + rank * 3 : 122,
    cadence: challenge ? 0.83 - rank * 0.014 : 0.94,
  };
}

// In the story, allow a powerful strike to skip the cores but never the final phase.
// In trials, force a core break before nightfall. The opening breath can be
// interrupted by frost, parried, dodged or survived. No damage threshold persists
// after the matching mechanic resolves.
export function dragonDamageLimit(o) {
  if (o.challenge && o.phase === 1)
    return o.hp - Math.floor(o.max * BOSS_PHASE2_HP);
  if (o.challenge && o.coreShield)
    return o.hp - Math.floor(o.max * BOSS_PHASE3_HP) - 1;
  if (o.phase < 3) return o.hp - Math.floor(o.max * BOSS_PHASE3_HP);
  if (o.nightSeal) return o.hp - Math.floor(o.max * BOSS_FINISHER_HP) - 1;
  return o.hp;
}

export function breathShelter(zone, player, boss) {
  const angle = Math.atan2(player.y - boss.y, player.x - boss.x);
  // Search out from the player instead of the dragon. A clear walking line
  // makes the refuge reachable even if the cast starts at maximum range.
  const r = boss.challenge ? 70 : 88;
  for (const reach of [168, 124, 98]) {
    for (const turn of [1.94, -1.94, 2.58, -2.58, Math.PI, 1.26, -1.26, 0]) {
      const dx = Math.cos(angle + turn) * reach;
      const dy = Math.sin(angle + turn) * reach;
      let clear = true;
      for (let i = 1; i <= 14; i++) {
        if (!walk(zone, player.x + (dx * i) / 14, player.y + (dy * i) / 14)) {
          clear = false;
          break;
        }
      }
      if (clear) return { x: player.x + dx, y: player.y + dy, r };
    }
  }
  return { x: player.x, y: player.y, r };
}

export function echoRing(boss) {
  return {
    kind: "echoRing",
    x: boss.x,
    y: boss.y,
    inner: 92,
    r: 262,
    delay: 1.06,
    maxDelay: 1.06,
    dmg: Math.round(boss.dmg * 1.15),
  };
}
