// Each row describes the destination of a breakthrough.
export const tiers = [
  ['启星幼龙', 1, 1, 0, 0, 0, 0, '五连锻造 · 星灵槽 +1', 'hero_run'],
  ['萌芽星使', 5, 1.14, 600, 1800, 45, 15, '神器槽 +1', 'stage1b'],
  ['苍星魔导', 10, 1.3, 2400, 5500, 110, 25, '星灵槽 +1', 'stage2'],
  ['霜月剑姬', 15, 1.48, 8000, 16000, 240, 40, '升级为十连锻造', 'stage2b'],
  ['紫霄龙姬', 20, 1.68, 24000, 48000, 520, 60, '神器槽 +1', 'stage3'],
  ['炽星圣女', 25, 1.9, 72000, 135000, 1150, 85, '星灵槽 +1', 'stage3b'],
  ['星穹龙皇', 30, 2.12, 210000, 380000, 2500, 120, '全伤害 +20%', 'stage4'],
  ['创世星神·太初龙帝', 35, 2.4, 650000, 1100000, 5600, 200, '太初光环', 'stage5'],
].map(([name, lv, scale, exp, hp, atk, crystals, reward, art]) => ({
  name,
  lv,
  scale,
  exp,
  hp,
  atk,
  crystals,
  reward,
  art,
}))
export const tierAt = (lv) => tiers.filter((t) => t.lv <= lv).length
export function scaleAt(lv) {
  const i = tierAt(lv),
    prev = tiers[i - 1],
    next = tiers[i]
  return next
    ? prev.scale + ((next.scale - prev.scale) * (lv - prev.lv)) / (next.lv - prev.lv)
    : prev.scale
}
export const weaponSlots = (t) => 1 + Number(t >= 2) + Number(t >= 5)
export const petSlots = (t) => 1 + Number(t >= 3) + Number(t >= 6)
export const xpNeed = (lv) => Math.round(16 + lv * 10 + Math.pow(lv, 1.35) * 3.2)
export const mobLimit = (elapsed) => Math.min(85, 18 + Math.floor(elapsed * 0.48))
export const hpScale = (elapsed, bossKills) => 1 + (elapsed / 60) * 0.72 + bossKills * 0.5
