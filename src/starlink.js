// Starlink is turn-based. Only completed moves enter the save, never touches or animation state.
import { expNeed } from './data/tiers.js'
export const companions = [
  {
    name: '铃羽',
    kind: '星辉幼龙',
    art: 'bond_drake',
    spell: '星河重绘',
    desc: '造成 44 伤害，点亮 3 枚万能星',
    passive: '暴击率',
  },
  {
    name: '绯焰',
    kind: '日冕灵狐',
    art: 'bond_fox',
    spell: '赤焰追猎',
    desc: '造成 68 伤害，回复 6 生命',
    passive: '攻击力',
  },
  {
    name: '汐音',
    kind: '沧海灵鲸',
    art: 'bond_whale',
    spell: '潮汐守望',
    desc: '造成 28 伤害，回复 24 生命，护盾 +12',
    passive: '最大生命',
  },
]
export const symbols = ['焰', '盾', '星', '虹']
export const boons = [
  ['灼心', '焰石每颗额外造成 4 点伤害', 'gem_flare'],
  ['棱镜', '护盾每吸收 1 点伤害，反弹 2 点', 'gem_guard'],
  ['祈愿', '每颗金星恢复 3 点生命', 'gem_sun'],
  ['双生', '每次连接至少 5 颗，多生成一枚万能星', 'gem_prism'],
  ['追光', '每次出手额外蓄能 3 点', 'ui_essence'],
  ['逆鳞', '生命不足一半时，连线伤害翻倍', 'wp_flame'],
  ['破晓', '成功打断时追加 25 伤害', 'wp_sword'],
  ['长虹', '连线达到 6 颗，追加 32 伤害', 'wp_moon'],
]
export const trials = [
  '烈焰日 · 焰石伤害 +30%',
  '潮汐日 · 每场初始护盾 +15',
  '星耀日 · 伙伴技蓄能上限 −3',
]
export const defaultVoyage = () => ({
  pet: 0,
  bond: [0, 0, 0],
  wins: 0,
  best: 0,
  hardWins: 0,
  longest: 0,
  breaks: 0,
  date: '',
  bonus: 0,
  dailyBest: 0,
  run: null,
})
const nat = (n, m = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= 0 && n <= m
const day = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
const list = (arr, len, m) =>
  Array.isArray(arr) && arr.length === len && arr.every((i) => nat(i, m))
export function validVoyage(v) {
  if (
    !v ||
    !nat(v.pet, 2) ||
    !list(v.bond, 3, Number.MAX_SAFE_INTEGER) ||
    !nat(v.longest, 25) ||
    !nat(v.bonus, 3) ||
    !(v.date === '' || day(v.date)) ||
    ![v.wins, v.hardWins, v.best, v.breaks, v.dailyBest].every((n) => nat(n))
  )
    return false
  const r = v.run
  if (r === null) return true
  return (
    !!r &&
    day(r.date) &&
    typeof r.hard === 'boolean' &&
    nat(r.seed, 4294967295) &&
    nat(r.pet, 2) &&
    nat(r.wing, 2) &&
    nat(r.wave, 2) &&
    nat(r.boost, 20) &&
    nat(r.trial, 2) &&
    nat(r.hp, 100) &&
    r.hp > 0 &&
    nat(r.guard, 45) &&
    nat(r.power, 12) &&
    nat(r.hits, 25) &&
    nat(r.turn) &&
    nat(r.tick, 2) &&
    nat(r.weak, 2) &&
    nat(r.score) &&
    nat(r.interrupts) &&
    nat(r.casts) &&
    nat(r.roundTurn) &&
    list(r.board, 25, 3) &&
    Array.isArray(r.picks) &&
    r.picks.length <= 2 &&
    r.picks.every((x) => nat(x, boons.length - 1)) &&
    Array.isArray(r.pool) &&
    r.pool.every((x) => nat(x, boons.length - 1)) &&
    r.pool.length === 3 &&
    new Set(r.pool).size === 3 &&
    r.power <= capacity(r) &&
    r.picks.length === Number(r.wave > 0) &&
    r.picks.every((k) => r.pool.includes(k)) &&
    r.pet === v.pet &&
    nat(r.enemy, maxHP(r)) &&
    ['play', 'choose', 'camp'].includes(r.phase) &&
    !!suggest(r.board).length &&
    (r.phase === 'play'
      ? r.enemy > 0 && r.tick > 0
      : r.enemy === 0 && r.wave === (r.phase === 'choose' ? 0 : 1))
  )
}
export const bondLevel = (n) => [1, 3, 6, 10, 15].filter((t) => n >= t).length
export function refreshVoyage(v, today) {
  if (v.date !== today) {
    v.date = today
    v.bonus = 0
    v.dailyBest = 0
  }
}
export const constellation = (d) => Number(d.replaceAll('-', ''))
function random(r, m) {
  r.seed = (Math.imul(1664525, r.seed) + 1013904223) >>> 0
  return Math.floor((r.seed / 4294967296) * m)
}
export function adjacent(a, b) {
  return (
    a !== b &&
    Math.abs((a % 5) - (b % 5)) <= 1 &&
    Math.abs(Math.floor(a / 5) - Math.floor(b / 5)) <= 1
  )
}
export function canLink(board, ids, i) {
  if (!nat(i, 24) || ids.includes(i) || (ids.length && !adjacent(ids.at(-1), i))) return false
  return board[i] === 3 || ids.every((j) => board[j] === 3 || board[j] === board[i])
}
export function suggest(board, desired = -1) {
  // A bounded depth-first search gives a useful hint without solving a board for the player.
  let best = [],
    value = 0
  function walk(ids) {
    const suit = ids.map((i) => board[i]).find((x) => x !== 3) ?? 0
    const n = ids.length,
      points = n + ((suit === desired || ids.every((i) => board[i] === 3)) && n >= 4 ? 5 : 0)
    if (n >= 3 && points > value) {
      value = points
      best = ids.slice()
    }
    if (n === 5 || value >= 10) return
    const head = ids[n - 1]
    for (let i = Math.max(0, head - 6); i <= Math.min(24, head + 6); i++)
      if (canLink(board, ids, i)) {
        ids.push(i)
        walk(ids)
        ids.pop()
      }
  }
  for (let i = 0; i < 25 && value < 10; i++) walk([i])
  return best
}
export const capacity = (r) => (r.hard && r.trial === 2 ? 9 : 12)
export const foe = (r) =>
  [
    [
      ['星砂软泥', 'mob_slime'],
      ['暮色夜蝠', 'mob_bat'],
      ['迷途魔瞳', 'mob_eye'],
    ][r.wing],
    [
      ['陨铁守卫', 'mob_golem'],
      ['幽影星刺', 'mob_phantom'],
      ['虚空巨鲲', 'mob_boss_void'],
    ][r.wing],
    ['蚀心龙 · 暮烬', 'bond_boss'],
  ][r.wave]
export const maxHP = (r) => Math.round([78, 135, 245][r.wave] * (r.hard ? 1.6 : 1))
export const danger = (r) =>
  [16, 24, 33][r.wave] + (r.hard ? 12 : 0) + Math.floor(r.roundTurn / 6) * 8
export const weaknessNeed = (r) => (r.hard ? 4 + r.wave : r.wave === 2 ? 5 : 4)
export const rule = (r) =>
  r.wave === 2
    ? '半血后每回合反击'
    : r.wave === 1
      ? ['重甲 · 短于 5 连的伤害 −30%', '疾袭 · 每回合反击', '吞星 · 被击中时损失 3 能量'][r.wing]
      : '每 2 回合反击'
function ready(r) {
  if (suggest(r.board).length) return
  const color = random(r, 3),
    i = random(r, 5) * 5 + random(r, 3)
  r.board.fill(color, i, i + 3)
}
function nextFoe(r) {
  r.enemy = maxHP(r)
  r.tick = r.wave === 1 && r.wing === 1 ? 1 : 2
  r.roundTurn = 0
  r.weak = random(r, 3)
  r.phase = 'play'
  if (r.hard && r.trial === 1) r.guard = Math.min(45, r.guard + 15)
}
export function embark(s, hard, today, seed = Math.floor(Math.random() * 4294967296)) {
  const v = s.voyage
  if (v.run || (hard && !v.wins)) return false
  refreshVoyage(v, today)
  const r = {
    pet: v.pet,
    hard: !!hard,
    date: today,
    seed: hard ? constellation(today) : seed,
    trial: constellation(today) % 3,
    wave: 0,
    turn: 0,
    guard: 0,
    hp: 100,
    power: 0,
    score: 0,
    hits: 0,
    interrupts: 0,
    casts: 0,
    picks: [],
    pool: [],
    // A modest equipment bonus, capped so late-game characters still need to play.
    boost: Math.min(
      20,
      Object.values(s.equipped).filter(Boolean).length +
        Math.floor(s.slotEnhances.reduce((a, b) => a + b, 0) / 50),
    ),
  }
  r.wing = random(r, 3)
  nextFoe(r)
  r.board = Array.from({ length: 25 }, () => random(r, 3))
  if (v.wins === 0) {
    r.wing = 0
    r.weak = 0
    r.tick = 1
    r.board = [1, 2, 2, 0, 1, 2, 1, 1, 2, 0, 0, 0, 3, 0, 0, 1, 2, 0, 1, 1, 2, 1, 2, 2, 1]
  }
  const all = boons.map((_, i) => i)
  while (r.pool.length < 3) r.pool.push(all.splice(random(r, all.length), 1)[0])
  ready(r)
  v.run = r
  return true
}
function prisms(r, n) {
  const idx = []
  r.board.forEach((value, i) => {
    if (value !== 3) idx.push(i)
  })
  while (n-- > 0 && idx.length) r.board[idx.splice(random(r, idx.length), 1)[0]] = 3
}
function refill(r, ids) {
  const sources = []
  for (let x = 0; x < 5; x++) {
    let end = 20 + x
    for (let y = 20 + x; y >= 0; y -= 5) {
      if (ids.includes(y)) continue
      sources[end] = y
      r.board[end] = r.board[y]
      end -= 5
    }
    for (; end >= 0; end -= 5) {
      r.board[end] = random(r, 3)
      sources[end] = -1
    }
  }
  if (ids.length >= 6) r.board[ids.at(-1)] = 3
  if (ids.length >= 5 && r.picks.includes(3)) prisms(r, 1)
  ready(r)
  return sources
}
// Draw from the turn, never the mutable refill RNG, so skill casts and reloading
// don't move the danger marks before the player can react.
export function sigil(r, k) {
  if (!r.hard) return ''
  const offset = (r.turn * 7 + r.trial * 13 + r.wave * 5) % 25
  const d = (25 + k - offset) % 25
  return d === 0 || d === 9 || d === 17 || d === 6 ? 'curse' : d === 13 || d === 21 ? 'comet' : ''
}
export function previewLink(r, ids) {
  if (
    r.phase !== 'play' ||
    ids.length < 3 ||
    ids.length > 25 ||
    !ids.every((x, i) => canLink(r.board, ids.slice(0, i), x))
  )
    return null
  const suit = ids.map((i) => r.board[i]).find((c) => c !== 3) ?? r.weak
  const n = ids.length,
    has = (i) => r.picks.includes(i)
  const interrupt = r.tick === 1 && suit === r.weak && n >= weaknessNeed(r)
  let damage = n * [7 + (has(0) ? 4 : 0), 4, 5][suit] + Math.max(0, n - 4) * 4
  if (r.wave === 1 && r.wing === 0 && n < 5) damage *= 0.7
  if (suit === 0 && r.hard && r.trial === 0) damage *= 1.3
  if (has(5) && r.hp < 50) damage *= 2
  damage = Math.round(
    (damage + (interrupt ? (has(6) ? 35 : 10) : 0) + (n >= 6 && has(7) ? 32 : 0)) *
      (1 + r.boost / 100),
  )
  const ward = Math.min(45 - r.guard, suit === 1 ? 5 * n : 0)
  const heal = suit === 2 && has(2) ? Math.min(100 - r.hp, n * 3) : 0
  const gain = Math.min(capacity(r) - r.power, n * (suit === 2 ? 2 : 1) + (has(4) ? 3 : 0))
  const seals = ids.filter((i) => sigil(r, i) === 'curse').length
  const purified = seals > 0 && (suit === 1 || interrupt)
  const backlash = purified ? 0 : seals * 18
  const comet = sigil(r, ids[n - 1]) === 'comet'
  if (comet) damage += 18
  return {
    n,
    suit,
    damage,
    ward,
    heal,
    gain,
    interrupt,
    loss: 0,
    reflection: 0,
    backlash,
    purified,
    comet,
  }
}
function postHit(r, e) {
  r.enemy = Math.max(0, r.enemy - e.damage)
  r.score += e.damage + (e.interrupt ? 65 : 0) + Math.max(0, e.n - 3) * 12
  if (!e.spell) {
    r.hits = Math.max(r.hits, e.n)
    r.turn++
    r.roundTurn++
    r.guard += e.ward
    r.hp = Math.max(0, r.hp + e.heal - e.backlash)
    r.power += e.gain
    if (e.interrupt) {
      r.tick = 2
      r.interrupts++
    } else if (r.enemy > 0 && --r.tick === 0) {
      const atk = danger({ ...r, roundTurn: r.roundTurn - 1 })
      const absorbed = Math.min(atk, r.guard)
      e.loss = atk - absorbed
      e.block = absorbed
      r.guard -= absorbed
      r.hp = Math.max(0, r.hp - e.loss)
      if (e.loss && r.wave === 1 && r.wing === 2) r.power = Math.max(0, r.power - 3)
      if (r.picks.includes(1)) {
        e.reflection = 2 * absorbed
        r.enemy = Math.max(0, r.enemy - e.reflection)
      }
      r.tick = 2
    }
    if (r.tick === 2) r.weak = (r.weak + 1 + random(r, 2)) % 3
  }
  if ((r.wave === 1 && r.wing === 1) || (r.wave === 2 && 2 * r.enemy <= maxHP(r))) r.tick = 1
  if (r.hp === 0) r.phase = 'lost'
  else if (!r.enemy) r.phase = ['choose', 'camp', 'won'][r.wave]
  return e
}
export function trace(r, ids) {
  const e = previewLink(r, ids)
  if (!e) return null
  e.sources = refill(r, ids)
  return postHit(r, e)
}
export function cast(r) {
  if (r.phase !== 'play' || r.power < capacity(r)) return null
  r.power = 0
  r.casts++
  if (r.pet === 0) prisms(r, 3)
  const heal = Math.min(100 - r.hp, [0, 6, 24][r.pet])
  r.hp += heal
  if (r.pet === 2) r.guard = Math.min(45, r.guard + 12)
  return postHit(r, { spell: true, n: 0, suit: 3, damage: [44, 68, 28][r.pet], heal, loss: 0 })
}
export function chooseBoon(r, k) {
  if (r.phase !== 'choose' || !r.pool.includes(k)) return false
  r.picks.push(k)
  r.wave++
  nextFoe(r)
  return true
}
export function proceed(r) {
  if (r.phase !== 'camp') return false
  r.wave++
  nextFoe(r)
  return true
}
export function payout(r, v, tier) {
  const clear = r.phase === 'won',
    bank = r.phase === 'camp',
    bonus = clear && v.bonus < 3
  const k = clear ? 1 : bank ? 0.55 : r.wave * 0.13
  const factor = r.hard ? 1.45 : 1
  const grade = r.interrupts + Number(r.hits >= 7) + Number(r.turn <= 14) + Number(r.hp > 65)
  const stars = clear ? 1 + Number(grade >= 3) + Number(grade >= 5 && r.hits >= 7) : 0
  return {
    stars,
    bonus,
    score: Math.round((r.score + r.hp * 4 + stars * 120 + Math.max(0, 18 - r.turn) * 30) * factor),
    exp:
      tier === 24
        ? 0
        : Math.round(expNeed(tier) * k * factor * (0.012 + (bonus ? 0.025 : 0) + stars * 0.002)),
    crystals: clear ? 2 + (r.hard ? 2 : 0) + (bonus ? 5 : 0) : bank ? 1 : 0,
    stardust: Math.round((100 + 10 * tier) * k * factor),
    forgeEssence: clear ? 3 + stars : bank ? 2 : 0,
    reforgeStones: bonus && stars === 3 ? 1 : 0,
  }
}
// Terminal states are consumed before the next paint. Re-entering a settled save cannot pay twice.
export function settleLink(s, today, bank = false) {
  const v = s.voyage,
    r = v.run
  if (!r || !(r.phase === 'won' || r.phase === 'lost' || (r.phase === 'camp' && bank))) return null
  refreshVoyage(v, today)
  const p = payout(r, v, s.tier)
  for (const key of ['exp', 'crystals', 'stardust', 'forgeEssence', 'reforgeStones'])
    s[key] += p[key]
  const prev = bondLevel(v.bond[r.pet])
  if (r.phase === 'won') {
    v.wins++
    v.bond[r.pet]++
    if (r.hard) v.hardWins++
    if (p.bonus) v.bonus++
    v.best = Math.max(v.best, p.score)
    if (r.hard && r.date === today) v.dailyBest = Math.max(v.dailyBest, p.score)
  }
  v.breaks += r.interrupts
  v.longest = Math.max(r.hits, v.longest)
  v.run = null
  return { ...p, rankUp: bondLevel(v.bond[r.pet]) > prev }
}
