import { baseScale } from './data/tiers.js'
import { dateKey, checkDay } from './save.js'
import { banner } from './encounters.js'

export const domains = [
  '星露原野',
  '流萤花海',
  '苍蓝浮岛',
  '霜月之巅',
  '寂灭星河',
  '绯焰王庭',
  '星镜长桥',
  '龙眠圣堂',
  '太初回廊',
  '虚空尽头',
]
export const floors = [
  ['幽影刺客', '敌人有 38% 概率闪避直击，连击、范围攻击可穿透'],
  ['狂暴战神', '敌人攻击翻倍，推荐吸血、护盾与反击'],
  ['极速割草', '40 秒消灭 60 只魔物，推荐范围暴击'],
  ['星陨重装', '敌人减伤 35%，反弹直击伤害，推荐范围与吸血'],
  ['霜封星野', '移动速度降低 30%，推荐远程、击晕与冲刺'],
]
export const campaignInfo = (n) => ({
  number: n,
  domain: domains[Math.floor((n - 1) / 10)],
  boss: n % 10 === 0,
  void: n === 50 || n === 100,
  level: 1 + Math.floor(((n - 1) * 23) / 99),
})
export function floorInfo(n) {
  // Rotate each block of five so bosses can carry different affixes.
  const index = (n - 1 + Math.floor((n - 1) / 5)) % 5
  const [name, desc] = floors[index]
  return { number: n, index, name, desc, boss: n % 5 === 0, level: 1 + Math.floor((n - 1) / 3) }
}
export const grades = ['C', 'B', 'A', 'S', 'SS', 'SSS']
export const thresholds = [0, 5000, 30000, 250000, 3000000, 30000000]
export const rank = (d) => thresholds.filter((x) => x <= d).length - 1
export const raidReward = (d) => {
  const i = rank(d)
  return {
    crystals: 5 + 2 * i,
    reforgeStones: 1 + Math.floor(i / 2),
    petTickets: 1 + i,
    forgeEssence: 12 + 10 * i,
    tribulationCores: 1 + Math.floor(i / 2),
  }
}
export function reserveRaid(s) {
  checkDay(s)
  if (!s.raidLeft) return false
  s.raidDate = dateKey()
  s.raidLeft--
  return true
}
export const adventures = ['campaign', 'tower', 'raid']
export function setup(g) {
  g.raid = g.mode === 'raid'
  g.totalDamage = 0
  g.amplify = 0
  g.nextShard = 15
  g.autoPilot = g.s.autoPilot
  g.limit = g.raid ? 60 : g.mode === 'tower' ? 40 : 45
  g.round =
    g.mode === 'campaign'
      ? campaignInfo(g.s.campaignStage)
      : g.raid
        ? { boss: true, level: g.s.tier }
        : floorInfo(g.s.towerFloor)
  g.affix = g.round.index
  g.speedFloor = g.affix === 2
  if (g.affix === 4) g.p.speed *= 0.7
  g.nextWave = 0
  g.guardianAt = g.raid ? 0 : g.mode === 'campaign' ? 30 : g.speedFloor ? 18 : 22
  g.tint =
    g.mode === 'campaign'
      ? [
          '#4822a2',
          '#0b8779',
          '#0c5ca7',
          '#3474b3',
          '#771997',
          '#aa3847',
          '#70449b',
          '#966544',
          '#4236bf',
          '#8a105b',
        ][Math.floor((g.round.number - 1) / 10)]
      : g.raid
        ? '#911e57'
        : '#4c40ad'
  g.roundScale =
    baseScale(Math.min(24, g.round.level)) * (1 + Math.max(0, g.round.level - 24) * 0.23) ** 2
  if (g.raid) guardian(g)
  else
    banner(
      g,
      g.round.name || g.round.domain,
      g.speedFloor
        ? '40 秒击败 60 只' + (g.round.boss ? '，击败守塔首领' : '')
        : '清理魔物，击破守关者',
    )
}
function monster(g, elite = false) {
  const m = g.spawn(elite ? 'elite' : 'normal')
  if (!m) return
  const a = Math.random() * Math.PI * 2
  m.x = Math.cos(a) * 166
  m.y = Math.sin(a) * 184
  const level = g.round.level
  const heavy = g.affix === 3 || (elite && g.affix !== 0)
  if (heavy) m.art = 'mob_golem'
  else if (g.affix === 0 || g.kills % 4 === 2) {
    m.art = 'mob_phantom'
    m.speed *= 1.6
  }
  m.hp = m.max = Math.ceil(
    g.roundScale * (14 + 9 * (level - 1)) * (elite ? 5 : 1) * (g.speedFloor ? 0.65 : 1),
  )
  m.atk = (15 + level * 5) * g.roundScale * (elite ? 1.75 : 1) * (g.affix === 1 ? 2 : 1)
}
function guardian(g) {
  const m = g.spawn(g.round.boss ? 'boss' : 'elite')
  if (!m) return
  g.guardian = m
  m.guardian = true
  m.x = 0
  m.y = -128
  m.r = g.raid ? 61 : g.round.boss ? 48 : 32
  m.art = g.round.void
    ? 'mob_boss_void'
    : m.boss
      ? 'mob_boss'
      : g.affix === 0
        ? 'mob_phantom'
        : 'mob_golem'
  m.hp = m.max = g.raid
    ? 1e15
    : Math.ceil(
        g.roundScale *
          (245 + g.round.level ** 1.4 * 640) *
          (m.boss ? 1.6 : 1) *
          (g.speedFloor ? 0.45 : 1),
      )
  m.atk = g.roundScale * (48 + g.round.level * 16) * (g.affix === 1 ? 2 : 1)
  m.stun = 0
  m.attack = 0.65
  m.nextRing = 2.5
  banner(
    g,
    g.raid ? '深渊讨伐' : g.round.void ? '虚空吞星巨鲲' : m.boss ? '守关龙王' : '守关精英',
    g.raid ? '击破金色晶石，获取增幅' : '看准预警，冲刺弹反',
  )
}
export function waves(g) {
  if (g.raid) {
    if (g.elapsed >= g.nextShard && g.nextShard < 60) {
      const m = g.spawn('crystal')
      g.nextShard += 15
      if (!m) return
      m.x = g.x > 0 ? -72 : 72
      m.y = g.y > 0 ? -64 : 64
      m.hp = m.max = g.p.atk * 2.5
      m.amplifier = true
      m.atk = m.speed = 0
      m.r = 19
      banner(g, '星界增幅晶石', '优先击碎，8 秒全伤 +60%')
    }
    return
  }
  if (!g.guardian && g.elapsed >= g.guardianAt && (g.round.boss || !g.speedFloor)) guardian(g)
  if (g.elapsed >= g.nextWave && (g.speedFloor || !g.guardian)) {
    const wave = g.nextWave
    g.nextWave += g.speedFloor ? 1.5 : 4.5
    const count = g.speedFloor ? 4 : 3 + Math.floor(wave / 10)
    for (let i = 0; i < count; i++) monster(g, !g.speedFloor && wave > 8 && i === 0)
  }
}
export function afterRoundStep(g) {
  if (g.raid) {
    // A knockdown forfeits two seconds of attacks, never a paid attempt's score.
    if (g.hp <= 0) {
      g.hp = g.p.hp
      g.inv = 3
      g.down = 2
      banner(g, '星魂复苏', '2 秒后恢复攻击')
    }
    if (g.elapsed >= 60) g.finish(true)
    return
  }
  if (g.hp <= 0) return g.finish()
  const clear = g.speedFloor
    ? g.kills >= 60 && (!g.round.boss || g.bossKills > 0)
    : g.guardian?.hp <= 0
  if (clear || g.elapsed >= g.limit) g.finish(!!clear)
}
export function settleAdventure(s, g) {
  if (!g.won) return {}
  let reward
  if (g.raid) {
    const damage = Math.floor(g.totalDamage)
    reward = raidReward(damage)
    s.raidBest = Math.max(s.raidBest, damage)
    s.raidHistory.push({ date: g.raidDay || dateKey(), damage })
    s.raidHistory.sort((a, b) => b.damage - a.damage)
    s.raidHistory.length = Math.min(10, s.raidHistory.length)
  } else if (g.mode === 'campaign') {
    if (s.campaignStage !== g.round.number || s.campaignStage > 100) return {}
    s.campaignStage++
    reward = g.round.boss
      ? { crystals: 20, tribulationCores: 4, reforgeStones: 3 }
      : { crystals: 8, tribulationCores: 1, reforgeStones: 1 }
  } else {
    if (s.towerFloor !== g.round.number) return {}
    s.towerFloor++
    reward = { crystals: g.round.boss ? 12 : 4, forgeEssence: 10 + g.round.level }
    if (g.round.boss) {
      reward.tribulationCores = 4
      g.target = (g.round.number / 5 - 1) % 6
      s.targetedCrystals[g.target]++
    }
  }
  for (const [k, v] of Object.entries(reward)) s[k] += v
  return reward
}
export function pilot(g) {
  if (!g.autoPilot || g.move.x || g.move.y) return g.move
  const m = g.nearest()
  if (!m) return g.move
  let a = Math.atan2(m.y - g.y, m.x - g.x)
  const d = Math.hypot(m.x - g.x, m.y - g.y)
  const close = g.levels.wp_sword || g.levels.wp_scythe || g.levels.wp_lightning
  a += d < (close ? 85 : 133) ? 1.97 : d > (close ? 120 : 162) ? 0.4 : 1.56
  let x = Math.cos(a),
    y = Math.sin(a)
  if (Math.abs(g.x) > 119 && x * g.x > 0) x *= -1
  if (Math.abs(g.y) > 145 && y * g.y > 0) y *= -1
  return { x, y }
}
