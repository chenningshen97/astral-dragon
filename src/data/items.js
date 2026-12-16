import { bondLevel } from '../starlink.js'
import { baseScale } from './tiers.js'
import { addAuras } from './pets.js'
export const slots = [
  '龙角饰',
  '星翼羽',
  '星纱袍',
  '星穹戒',
  '龙鳞护符',
  '流光靴',
  '龙尾环',
  '星芒坠',
  '星皇冠',
  '本命星印',
]
export const traits = {
  crit: '暴击',
  combo: '连击',
  lifesteal: '吸血',
  dodge: '闪避',
  counter: '反击',
  stun: '击晕',
}
export const keys = Object.keys(traits)
export const sets = [
  [
    '苍星魔导',
    '技能冷却 -12%',
    '范围 +25%，施法附带星爆',
    '星砂尖角 蓝焰羽翎 雾海法衣 秘法指环 星盘符文 踏云之履 流星尾扣 苍穹泪滴 大贤者之冠 天书烙印',
  ],
  [
    '紫霄雷鸣',
    '击晕 +12%',
    '攻击有 25% 概率触发连锁紫雷',
    '天雷犄角 闪电鸢羽 紫电长衫 落雷之戒 极光龙鳞 奔雷战靴 电弧尾环 风暴之心 雷王冕 九霄雷印',
  ],
  [
    '炽星龙炎',
    '暴击 +15%',
    '暴伤 +65%，暴击灼烧',
    '熔岩双角 凤凰火羽 赤霞舞衣 余烬红戒 逆火护符 流焰之履 金乌尾饰 太阳石坠 烈阳宝冠 焚天龙印',
  ],
  [
    '蚀月嗜血',
    '连击 +15%',
    '吸血 +14%，溢出治疗转为护盾',
    '血月弯角 暮色蝠翼 朔夜斗篷 猩红契约 夜魇之鳞 无声步履 噬魂银环 绯月吊坠 暗夜王冠 蚀月咒印',
  ],
  [
    '不朽龙鳞',
    '闪避 +14%',
    '受击或闪避触发 180% 攻击反击星爆',
    '玄铁战角 秘银翼盾 不动鳞甲 坚壁重戒 龙骨圣符 山岳重靴 守御尾铠 生命之石 永恒之盔 龙魂印记',
  ],
  [
    '太初创世',
    '基础属性 +18%',
    '局内体型 +15%，全伤害 +30%',
    '鸿蒙玉角 创世之翼 万象星袍 无垠之戒 混沌灵符 时空旅靴 轮回金环 命运星链 起源帝冕 太初神印',
  ],
].map(([name, two, four, names]) => ({ name: name + '套', two, four, names: names.split(' ') }))
export const items = sets.flatMap((set, i) =>
  set.names.map((name, slot) => ({ name, slot, set: i })),
)
export const rarities = [
  ['凡品', '#b8b5c8', 1, 0, 0],
  ['灵品', '#5ce6a0', 1.35, 1, 1],
  ['珍品', '#62b8ff', 1.85, 1, 2],
  ['史诗', '#c57dff', 2.6, 2, 2],
  ['传说', '#ffd366', 3.8, 3, 3],
  ['神话', '#ff5a84', 5.6, 3, 4],
  ['太初星穹', '#fff1bd', 8.5, 4, 4],
].map(([name, color, mul, min, max]) => ({ name, color, mul, min, max }))
const odds = {
  1: [55, 30, 12, 2.8, 0.2, 0, 0],
  5: [24, 34, 26, 12, 3.6, 0.4, 0],
  10: [5, 18, 32, 28, 13, 3.6, 0.4],
  15: [0, 4, 18, 34, 28, 13, 3],
  20: [0, 0, 6, 24, 36, 24, 10],
}
export function forgeOdds(lv) {
  if (odds[lv]) return odds[lv]
  const b = Math.ceil(lv / 5) * 5,
    a = Math.max(1, b - 5)
  return odds[a].map((x, i) => x + ((odds[b][i] - x) * (lv - a)) / (b - a))
}
export const forgeCost = (lv) => Math.round(120 * Math.pow(1.58, lv - 1))
export const uniqueEffects = {
  meteor_call: ['星陨天降', '每 5 秒向随机敌人降下星陨，造成 220% 范围伤害'],
  dodge_crit: ['影舞反噬', '闪避或完美弹反后，3 秒内必定暴击'],
  dragon_aegis: ['不屈龙盾', '生命低于 35% 时获得 25% 最大生命护盾，反弹 120% 伤害，冷却 18 秒'],
  blood_frenzy: ['嗜血狂潮', '暴击回复 3% 生命，2 秒内移速 +25%'],
  chain_nova: ['紫霄余震', '击杀有 25% 概率引发紫雷波'],
  giant_might: ['巨龙威压', '体型每增长 0.2×，全伤害 +8%'],
  double_cast: ['双星共鸣', '每攻击 4 次追加一次双倍威力齐射'],
  execute_edge: ['斩星锋刃', '斩杀生命低于 25% 的普通或精英怪，获得双倍经验'],
}
export const fxIds = Object.keys(uniqueEffects)
export const targetNames = ['魔导', '雷鸣', '龙炎', '嗜血', '龙鳞', '创世'].map((n) => n + '星晶')
export function rerollBase(tier, q, rng = Math.random) {
  const base = 18 * baseScale(tier) * rarities[q].mul
  const val = (k) => Math.round(base * k * (0.9 + rng() * 0.2))
  return { tier, atk: val(1), hp: val(4), def: val(0.62) }
}
export function rollItem(s, rng = Math.random, target = -1, precision = false) {
  let r = rng() * 100
  let q = forgeOdds(s.forgeLv).findIndex((p) => (r -= p) < 0)
  if (q < 0) q = 6
  if (precision && q < 4) q++
  const spec = rarities[q],
    n = spec.min + Math.floor(rng() * (1 + spec.max - spec.min))
  const id = target < 0 ? Math.floor(rng() * items.length) : 10 * target + Math.floor(rng() * 10)
  const item = { id, q, ...rerollBase(s.tier, q, rng), affixes: {} }
  if (q >= 5) item.uniqueFx = fxIds[Math.floor(rng() * fxIds.length)]
  const pool = keys.slice()
  for (let i = 0; i < n; i++) {
    const key = pool.splice(Math.floor(rng() * pool.length), 1)[0]
    item.affixes[key] = q === 6 ? 0.1 : Math.round((1 + q * 0.68 + rng() * q * 0.68) * 10) / 1000
  }
  return item
}
export const power = (p) =>
  Math.round(p.atk * 4.5 + p.hp * 0.9 + p.def * 3 + keys.reduce((sum, k) => sum + p[k], 0) * 280)
export function stats(s, replace = null) {
  const k = baseScale(s.tier),
    p = {
      atk: 22 * k,
      hp: 240 * k,
      def: 6 * k,
      crit: 0.05,
      combo: 0,
      lifesteal: 0,
      dodge: 0,
      counter: 0,
      stun: 0,
      cd: 1,
      range: 1,
      critDmg: 2,
      dmg: s.tier >= 19 ? 1.2 : 1,
      drop: 1,
      speed: 1,
      scale: 1,
      effects: new Set(),
      sets: sets.map(() => 0),
    }
  const gear = { ...s.equipped }
  if (replace) gear[items[replace.id].slot] = replace
  for (const x of Object.values(gear)) {
    if (!x) continue
    p.sets[items[x.id].set]++
    if (x.q >= 5 && x.uniqueFx) p.effects.add(x.uniqueFx)
    const resonance = 1 + 0.04 * s.slotEnhances[items[x.id].slot]
    for (const a of ['atk', 'hp', 'def']) p[a] += x[a] * resonance
    for (const [a, v] of Object.entries(x.affixes)) p[a] += v
  }
  const [a, b, c, d, e, f] = p.sets
  if (a >= 2) p.cd *= 0.88
  if (a >= 4) p.range += 0.25
  if (b >= 2) p.stun += 0.12
  if (c >= 2) p.crit += 0.15
  if (c >= 4) p.critDmg += 0.65
  if (d >= 2) p.combo += 0.15
  if (d >= 4) p.lifesteal += 0.14
  if (e >= 2) p.dodge += 0.14
  if (f >= 4) {
    p.scale = 1.15
    p.dmg *= 1.3
  }
  addAuras(p, s)
  const bond = s.voyage.bond.map(bondLevel)
  p.crit += 0.01 * bond[0]
  p.atk += Math.max(bond[1], p.atk * 0.02 * bond[1])
  p.hp *= 1 + 0.03 * bond[2]
  const mul = (1 + s.collection.length * 0.003) * (f >= 2 ? 1.18 : 1)
  for (const a of ['atk', 'hp', 'def']) p[a] = Math.round(p[a] * mul)
  p.power = power(p)
  return p
}
