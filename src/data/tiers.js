// Each row describes the destination. Costs are computed from the departing realm.
const names = [
  '启星幼龙',
  '萌芽星使',
  '苍星魔导',
  '霜月剑姬',
  '紫霄龙姬',
  '炽星圣女',
  '星穹龙皇',
  '太初龙帝',
]
const base = ['hero_run', 'stage1b', 'stage2', 'stage2b', 'stage3', 'stage3b', 'stage4', 'stage5']
const titles =
  '星露见习 微光龙芽 流萤星侍 星纱舞姬 秘法星咏 星盘大贤 银月剑舞 寒星剑圣 雷霆龙爵 九霄雷姬 日冕龙女 焚天炽凰 银河女帝 永夜星主 鸿蒙神龙 万界星神'.split(
    ' ',
  )
const scales = [
  1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.32, 1.38, 1.44, 1.52, 1.58, 1.65, 1.74, 1.82, 1.9, 1.98, 2.06,
  2.14, 2.24, 2.32, 2.4, 2.48, 2.56, 2.65,
]
const gates = { 3: 3, 6: 6, 9: 10, 12: 14, 15: 18, 18: 22, 21: 26, 23: 30 }
export const expNeed = (n) => Math.round(450 * Math.pow(1.48, n - 1))
export const coreNeed = (n) => gates[n] || 0
export const baseScale = (n) => Math.pow(2.15, (n - 1) / 3)
export const tiers = scales.map((scale, i) => {
  const major = Math.floor(i / 3),
    rank = i % 3,
    alias = rank ? titles[major * 2 + rank - 1] : ''
  const gift = {
    forgeEssence: 10 + 5 * i,
    reforgeStones: coreNeed(i) ? 3 : 1,
    petTickets: 1 + major,
  }
  const unlock = {
    0: '五连锻造 · 星灵槽 +1',
    1: '神器槽 +1',
    2: '星灵槽 +1',
    3: '十连极速锻造',
    4: '神器槽 +1',
    5: '星灵槽 +1',
    18: '全伤害 +20%',
    23: '创世星轨',
  }[i]
  return {
    name: i === 23 ? '太初创世·万界星神' : names[major] + '·' + ['初阶', '中阶', '圆满'][rank],
    alias,
    scale,
    lv: 1 + Math.round((i * 34) / 23),
    layers: rank + 1,
    art: rank ? 'realm_' + String(i + 1).padStart(2, '0') : base[major],
    exp: i ? expNeed(i) : 0,
    cores: coreNeed(i),
    gift,
    hp: Math.round((4000 + 1450 * i) * baseScale(Math.max(1, i))),
    atk: Math.round((115 + 20 * i) * baseScale(Math.max(1, i))),
    reward:
      (i
        ? '精华 +' +
          gift.forgeEssence +
          ' · 重铸石 +' +
          gift.reforgeStones +
          ' · 星灵券 +' +
          gift.petTickets
        : '') + (unlock ? ' ' + unlock : ''),
  }
})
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
