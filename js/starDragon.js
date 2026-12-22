// Take one snapshot at spawn. Uses centralized 1.5.5 scaling without low power/vitality caps
// so high-level players cannot one-shot Bosses while keeping repeatable tier progression bounded.
import { BOSS_PHASE2_HP, BOSS_PHASE3_HP, BOSS_FINISHER_HP } from "./combat.js";
import { computeMobStats, DEFAULT_DIFFICULTY } from "./difficulty.js";
import { walk } from "./world.js";

export function dragonEncounter(stats, tier = 0, evolution = false, opts = null) {
  const rank = Math.min(12, Math.max(0, Number(tier) || 0));
  const inferredLevel =
    opts?.level ??
    (Number.isFinite(stats?.next)
      ? Math.max(1, Math.round((stats.next - 50) / 22) + 1)
      : 1);
  const mode = opts?.mode || (evolution ? "evoTrial" : rank > 0 ? "trialBoss" : "storyBoss");
  const snap = computeMobStats({
    type: opts?.type || 3,
    level: inferredLevel,
    heroStats: stats,
    difficultyId: opts?.difficultyId || DEFAULT_DIFFICULTY,
    mode,
    trialTier: rank,
    evoStage: opts?.evoStage || (evolution ? 4 : 0),
  });
  return {
    challenge: snap.challenge,
    max: snap.max,
    dmg: snap.dmg,
    speed: snap.speed,
    cadence: snap.cadence,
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
