import { adventures, setup, waves, afterRoundStep, settleAdventure, pilot } from './campaign.js'
import { sets } from './data/items.js'
import { ParticlePool, Trail } from './particles.js'
import {
  blessings,
  tickEvents,
  onKill,
  supply,
  banner,
  duelBoss,
  summonCrystals,
  crystalPoints,
  enemyShots,
} from './encounters.js'
import { tiers, tierAt, scaleAt, xpNeed, hpScale, mobLimit } from './data/tiers.js'
import { stats, keys } from './data/items.js'
import { weapons, weapon, resonance } from './data/weapons.js'
import { pet } from './data/pets.js'
import { dateKey, bump } from './save.js'
import { TAU } from './art.js'
import { play } from './audio.js'
export const modes = {
  rush: '星渊速通',
  endless: '无尽星渊',
  daily: '每日词缀秘境',
  duel: '渡劫突破',
  campaign: '星界主线',
  tower: '无尽镇魔塔',
  raid: '深渊讨伐',
  ...Object.fromEntries(sets.map((set, i) => ['target' + i, set.name.slice(0, -1) + '星域'])),
}
export const modifiers = [
  '双倍魔物与星晶掉落',
  '暴击伤害 300%',
  '移速 +40%',
  '经验 +50%',
  '冷却缩短 20%',
  '敌方移速 +25%',
]
export function dailyMods(day = dateKey()) {
  let seed = Number(day.replaceAll('-', ''))
  seed = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b) >>> 0
  const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32
  const list = modifiers.map((_, i) => i)
  return [
    list.splice(Math.floor(next() * list.length), 1)[0],
    list[Math.floor(next() * list.length)],
  ]
}
export function carry(s) {
  const p = stats(s)
  const atk = 1 + Math.min(2.5, Math.log10(1 + p.power / 800) * 0.85)
  const hp = 100 + Math.floor(Math.sqrt(p.hp) * 3.2)
  for (const k of keys) p[k] *= 0.6
  return { ...p, hp, atk: 19 * atk, mult: atk, def: 0 }
}
export function rewards({ kills, elapsed, bossKills, lv }) {
  const n = Math.max(1, Math.floor(lv / 3) + bossKills * 3)
  return {
    crystals: Math.min(35, 3 + Math.floor(kills / 18) + bossKills * 6),
    stardust: Math.floor(kills * 4 + elapsed * 2 + bossKills * 180),
    cores: n,
    essence: n,
  }
}
export function settle(s, g) {
  if (g.s !== s || g.settled || g.duel || g.state !== 'over') return
  g.settled = true
  if (g.adventure) return settleAdventure(s, g)
  if (!g.won && g.elapsed < 10) {
    bump(s, 'runs')
    return {}
  }
  const gain = rewards(g)
  if (g.won || g.bossKills) gain.tribulationCores = 2 + g.bossKills
  if (g.won && g.target >= 0) {
    s.targetWins[g.target]++
    s.targetedCrystals[g.target]++
  }
  gain.crystals += g.gems
  gain.stardust += g.coins
  for (const [k, v] of Object.entries(gain)) s[k] += v
  const best = s.rogueBest[g.mode] || {}
  for (const k of ['lv', 'kills', 'scale', 'elapsed'])
    best[k] = Math.max(
      best[k],
      k === 'scale' ? +(scaleAt(g.lv) * g.p.scale).toFixed(2) : Math.floor(g[k]),
    )
  bump(s, 'runs')
  bump(s, 'kills', g.kills)
  if (g.won) bump(s, 'wins')
  if (g.won && g.mode === 'rush') s.rushWins++
  return gain
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x)
const pick = (a) => a[Math.floor(Math.random() * a.length)]
const passives = { power: '星力涌动', haste: '时光回响', vital: '龙血复苏', magnet: '万象引力' }
export const passiveDesc = {
  power: '攻击提升 15%',
  haste: '冷却时间缩短 8%',
  vital: '最大生命 +20%，回复 35% 生命',
  magnet: '拾取范围增加 45',
}
export const skillName = (id, n) =>
  blessings[id]?.[0] || passives[id] || (n >= 5 ? weapon(id).superName : weapon(id).name)
const origin = (p, a, d) => ({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d })
export class Game {
  constructor(s, mode, w = 420, h = 720) {
    this.mode = mode
    this.duel = mode === 'duel'
    this.adventure = adventures.includes(mode)
    this.fixed = this.duel || this.adventure
    this.target = /^target[0-5]$/.test(mode) ? Number(mode.slice(-1)) : -1
    if (this.target >= 0)
      this.tint = ['#1f79da', '#7822d0', '#dc502b', '#ba234d', '#287881', '#d08b42'][this.target]
    this.raidDay = dateKey()
    this.dashCD =
      this.parry =
      this.critTime =
      this.bloodTime =
      this.aegisCD =
      this.casts =
      this.down =
        0
    this.amplify = 0
    this.nextMeteor = 5
    this.w = w
    this.h = h
    this.s = s
    this.p = this.fixed ? stats(s) : carry(s)
    this.mods = mode === 'daily' ? dailyMods() : []
    if (this.mods.includes(1)) this.p.critDmg = 3
    if (this.mods.includes(2)) this.p.speed *= 1.4
    if (this.mods.includes(4)) this.p.cd *= 0.8
    this.x = 0
    this.y = 0
    this.hp = this.p.hp
    this.shield = 0
    this.elapsed = 0
    this.pursuit = {
      next: 0,
      count: 0,
      perfect: 0,
      chain: 0,
      best: 0,
      last: -Infinity,
      stop: 0,
      lock: null,
    }
    this.lv = 1
    this.xp = 0
    this.pickAfter = mode === 'rush' ? 3.2 : 0
    this.kills = 0
    this.bossKills = 0
    this.coins = 0
    this.gems = 0
    this.tier = this.fixed ? s.tier : 1
    this.scale = this.fixed ? tiers[s.tier - 1].scale * this.p.scale : this.p.scale
    this.mobs = []
    this.shots = []
    this.drops = []
    this.fx = []
    this.particles = new ParticlePool()
    this.swordPoints = Array.from({ length: 8 }, () => ({ x: 0, y: 0 }))
    this.swordPositions = []
    this.swordTrails = Array.from({ length: 8 }, () => new Trail())
    this.hostile = []
    this.meteors = []
    this.shake = 0
    this.petGlow = 0
    this.siege = 0
    this.frenzy = 0
    this.nextEvent = 40
    this.streak = this.bestStreak = this.comboPower = this.comboBuff = this.chainTime = 0
    this.still = this.traveled = this.rage = this.absorbed = 0
    this.pulseTimer = 12
    this.raged = false
    this.emission = 0
    this.zones = []
    this.levels = Object.fromEntries(s.escort.map((id) => [id, this.fixed ? s.weapons[id] : 1]))
    this.cd = {}
    this.ult = 0
    this.charge = 0
    this.inv = 0
    this.spawnIn = 0
    this.nextSeal = mode === 'rush' ? 0 : Infinity
    this.slow = 0
    this.magnet = 95
    this.state = 'playing'
    this.nextElite = 35
    this.nextBoss = 180
    this.wave = false
    this.chests = []
    this.move = { x: 0, y: 0 }
    this.direction = 0
    this.orbit = 0
    this.hurt = 0
    this.flash = 0
    this.cast = 0
    if (this.adventure) setup(this)
    if (this.duel) this.spawn('boss')
  }
  spawn(kind = 'normal') {
    const a = Math.random() * TAU,
      elite = kind === 'elite',
      boss = kind === 'boss',
      i = Math.floor(Math.random() * 3)
    const r = boss ? 42 : elite ? 27 : 14
    const spawn = this.duel
      ? { x: 0, y: -Math.min(168, this.h * 0.26) }
      : origin(
          this,
          a,
          Math.min(
            this.w / Math.max(0.01, Math.abs(Math.cos(a))),
            this.h / Math.max(0.01, Math.abs(Math.sin(a))),
          ) *
            0.5 +
            r,
        )
    const t = tiers[this.s.tier] || tiers[tiers.length - 1],
      k = hpScale(this.elapsed, this.bossKills)
    const hp = this.duel
      ? t.hp
      : Math.round((boss ? 4800 : elite ? 295 : [22, 16, 31][i]) * k * (1 + this.elapsed / 460))
    const m = {
      ...spawn,
      kind,
      i,
      hp,
      max: hp,
      r,
      boss,
      elite,
      stun: 0,
      burn: 0,
      slow: 0,
      hit: 0,
      weak: 0,
      attack: 1.6,
      atk: this.duel ? t.atk : (boss ? 32 : elite ? 20 : 9) * Math.sqrt(k),
      speed:
        (boss ? 49 : elite ? 60 : [45, 73, 51][i]) *
        (this.mods.includes(5) ? 1.25 : 1) *
        (1 + Math.min(1.8, this.elapsed / 340)),
    }
    // Targeted domains keep the rush timeline while featuring their own enemies.
    if (this.target >= 0 && !boss && kind !== 'crystal' && kind !== 'gold') {
      const picks = ['mob_eye', 'mob_phantom', 'mob_bat', 'mob_phantom', 'mob_golem', 'mob_slime']
      if (elite || i === 0) m.art = picks[this.target]
    }
    if (this.mobs.length >= mobLimit(this.elapsed)) {
      if (kind === 'normal') return
      let slot = this.mobs.findIndex((e) => e.kind === 'normal')
      if (slot < 0 && boss) slot = this.mobs.findIndex((e) => !e.boss)
      if (slot < 0) return
      this.mobs.splice(slot, 1)
    }
    this.mobs.push(m)
    return m
  }
  nearest(p = this, exclude = null) {
    let found,
      best = Infinity
    for (const m of this.mobs) {
      if (m.hp <= 0 || exclude?.has(m)) continue
      const d = (p.x - m.x) ** 2 + (p.y - m.y) ** 2 - (this.fixed && m.kind === 'crystal' ? 1e7 : 0)
      if (d < best) {
        found = m
        best = d
      }
    }
    return found
  }
  effect(type, p, r, col, time = 0.38, extra = {}) {
    if (type === 'ring') {
      this.particles.ring(p.x, p.y, r, col, time)
      return
    }
    if (type === 'ray') this.particles.spray(extra.tx, extra.ty, 7, '#dbc2ff', 170)
    if (this.fx.length >= 145) this.fx.shift()
    this.fx.push({ type, x: p.x, y: p.y, r, col, time, left: time, ...extra })
  }
  text(str, p = this, col = '#ffe5a8') {
    this.effect('label', p, 0, col, 0.85, { str })
  }
  heal(n) {
    if (this.p.sets[3] >= 4)
      this.shield = Math.min(this.p.hp * 0.6, this.shield + Math.max(0, this.hp + n - this.p.hp))
    this.hp = Math.min(this.p.hp, this.hp + n)
  }
  has(id) {
    return this.p.effects.has(id)
  }
  // One shared clock follows the player even when an automatic attack kills the marked enemy.
  // A target change never consumes the current timing window.
  get beat() {
    return this.elapsed % 2.2
  }
  get onBeat() {
    return Math.abs(this.beat - 1.77) <= 0.245
  }
  markTarget() {
    const view = this.camera
    const q = this.pursuit
    let best = Infinity,
      found = null
    for (const m of this.mobs) {
      if (m.hp <= 0 || m.ritual) continue
      if (view) {
        const x = view.x + m.x * view.scale,
          y = view.y + m.y * view.scale
        if (
          x < 21 ||
          x > view.w - 21 ||
          y < view.top ||
          y > view.h - 33 ||
          (x > view.w - 200 && y > view.h - 108) ||
          (x > view.w - 100 && y > view.h - 195)
        )
          continue
      }
      const rank =
        m.kind === 'crystal'
          ? 0
          : m.boss || m.guardian || m.seal
            ? 1
            : m.elite || m.kind === 'gold'
              ? 2
              : 3
      const score = rank * 10000 + (m === q.lock ? -1 : dist(this, m))
      if (score < best) {
        found = m
        best = score
      }
    }
    return (q.lock = found)
  }
  pursue(x, y) {
    const q = this.pursuit
    if (this.state !== 'playing' || this.down > 0 || this.elapsed < q.next) return false
    const mark = this.markTarget()
    if (!mark) return false
    const reach = (m) => m.r + 30 / (this.camera?.scale || 1)
    let target = mark
    if (x !== undefined && Math.hypot(mark.x - x, mark.y - y) > reach(mark)) {
      let best = Infinity
      target = null
      for (const m of this.mobs) {
        const d = Math.hypot(m.x - x, m.y - y)
        if (m.hp > 0 && !m.ritual && d <= reach(m) && d < best) {
          target = m
          best = d
        }
      }
      if (!target) return false
    }
    const perfect = target === mark && this.onBeat
    q.next = this.elapsed + 1.14
    q.count++
    q.chain = perfect ? (this.elapsed - q.last < 4.8 ? q.chain : 0) + 1 : 0
    q.best = Math.max(q.best, q.chain)
    q.last = this.elapsed
    const burst = perfect && q.chain % 3 === 0
    const cancel = perfect && !!(target.telegraph || target.aim)
    if (perfect && target.seal) {
      target.seal = false
      this.frenzy = Math.max(this.frenzy, 5)
      this.particles.flare(target.x, target.y, 110, '#ffd06b')
      this.aoe(target, 150, this.p.atk * 2.4, '#ffce62', 0.25, false)
      banner(this, '星印击破', '狂热 5 秒 · 攻速提升，经验翻倍')
    }
    if (cancel) {
      target.telegraph = null
      target.aim = null
      target.attack = 2.15
      target.weak = 1.5
    }
    if (perfect) {
      q.perfect++
      q.stop = burst ? 0.068 : 0.041
      this.shake = Math.max(this.shake, burst ? 0.22 : 0.1)
      this.charge = Math.max(0, this.charge - (burst ? 4 : 1))
      this.aoe(target, burst ? 146 : 68, this.p.atk * (burst ? 2.1 : 0.62), '#ffdf88', 0.18, false)
    }
    this.cast = 0.18
    this.effect('ray', this, 0, '#ffdf96', 0.19, { tx: target.x, ty: target.y })
    this.damage(target, this.p.atk * (perfect ? 2.25 : 1.12), false)
    this.particles.spray(
      target.x,
      target.y,
      burst ? 26 : perfect ? 12 : 6,
      perfect ? '#ffdc79' : '#bfb1ff',
      180,
      'star',
    )
    const tag = cancel ? '打断！' : burst ? '星爆！' : perfect ? '完美' : '追击'
    this.text(
      tag + (perfect ? ' ×' + q.chain : ''),
      { x: target.x, y: target.y - target.r - 16 },
      perfect ? '#ffec92' : '#e1d4ff',
    )
    play(perfect ? 'star' : 'hit')
    return true
  }
  dash() {
    if (this.state !== 'playing' || this.dashCD > 0 || this.down > 0) return false
    this.dashCD = 4.5
    this.parry = 0.45
    this.parried = false
    const target = this.nearest()
    const a =
      this.move.x || this.move.y
        ? Math.atan2(this.move.y, this.move.x)
        : target
          ? angle(target, this)
          : this.direction
    for (let i = 0; i < 7; i++) {
      this.particles.spray(this.x, this.y, 3, '#dfbcff', 90, 'star')
      this.x += Math.cos(a) * 10
      this.y += Math.sin(a) * 10
    }
    this.bound()
    this.particles.ring(this.x, this.y, 54, '#ffe69a', 0.45)
    play('skill')
    return true
  }
  bound() {
    if (!this.fixed) return
    this.x = Math.max(-155, Math.min(155, this.x))
    this.y = Math.max(-185, Math.min(185, this.y))
  }
  battleMultiplier(m) {
    const size = this.has('giant_might') ? 1 + 0.08 * Math.floor((this.scale - 1 + 1e-6) / 0.2) : 1
    return size * (this.amplify > 0 ? 1.6 : 1) * (m.parryWeak > 0 ? 1.5 : 1)
  }
  damage(m, amount, proc = true, execute = false, area = false) {
    if (m.hp <= 0 || m.ritual) return
    const p = this.p,
      crit =
        this.critTime > 0 ||
        execute ||
        Math.random() < p.crit + (this.comboBuff > 0 ? this.comboPower : 0)
    let amountDone = amount * p.dmg * (crit ? p.critDmg : 1) * (m.weak > 0 ? 1.35 : 1)
    if (this.affix === 0 && !area && proc && Math.random() < 0.38 * (1 - Math.min(1, p.combo))) {
      this.text('幽影闪避', m)
      return
    }
    if (this.affix === 3) {
      amountDone *= 0.65
    }
    amountDone *= this.battleMultiplier(m)
    if (this.rage > 0 || m.exposed > 0) amountDone *= 2
    if (m.shielded) amountDone *= 0.12
    if (proc && Math.random() < p.combo) amountDone *= 2
    if (this.has('execute_edge') && !m.boss && m.kind !== 'crystal' && m.hp < m.max * 0.25) {
      amountDone = Math.max(m.hp, amountDone)
      m.executed = true
    }
    if (crit && p.sets[2] >= 4 && proc) m.burn = 2
    if (proc && Math.random() < p.stun) m.stun = 0.8
    if (proc && p.lifesteal) this.heal(Math.max(0, Math.min(m.hp, amountDone)) * p.lifesteal)
    if ((crit || m.hit <= 0) && this.fx.length < 85)
      this.effect('number', m, 0, crit ? '#ffdb68' : '#fff', 0.45, {
        crit,
        str: (crit ? '✦' : '') + Math.round(amountDone),
      })
    if (this.raid && m.boss) this.totalDamage += amountDone
    else m.hp -= amountDone
    if (
      this.has('execute_edge') &&
      !m.boss &&
      m.kind !== 'crystal' &&
      m.hp > 0 &&
      m.hp < m.max * 0.25
    ) {
      m.hp = 0
      m.executed = true
    }
    if (this.duel && m.boss && !m.summoned && m.hp <= m.max * 0.5) m.hp = m.max * 0.5
    const dir = angle(this, m)
    if (!m.boss && m.kind !== 'crystal') {
      m.pushX = Math.cos(dir) * 68
      m.pushY = Math.sin(dir) * 68
    }
    this.particles.spray(m.x, m.y, 4, crit ? '#ffcb63' : '#ebcaff', 115)
    if (crit) {
      if (this.has('blood_frenzy')) {
        this.heal(p.hp * 0.03)
        this.bloodTime = 2
      }
      this.shake = Math.max(this.shake, 0.075)
      if (proc && this.levels.nova) this.aoe(m, 90, p.atk * 1.25, '#ffbd76', 0, false)
    }
    // Reflect only after applying damage: a counter can kill this same enemy.
    if (this.affix === 3 && !area && proc && this.inv <= 0 && this.parry <= 0)
      this.hurtBy({ atk: Math.min(p.hp * 0.035, amountDone * 0.08) })
    m.hit = 0.09
    if (proc && p.sets[1] >= 4 && Math.random() < 0.25) this.chain(m, 3, p.atk * 0.8, false)
  }
  aoe(p, r, dmg, col = '#bf92ff', stun = 0, proc = true) {
    this.effect('ring', p, r, col)
    for (const m of this.mobs)
      if (dist(p, m) < r + m.r) {
        this.damage(m, dmg, proc, false, true)
        if (stun) m.stun = stun
      }
  }
  chain(start, n, dmg, echo) {
    const seen = new Set([start])
    let from = start
    for (let i = 0; i < n; i++) {
      const to = this.nearest(from, seen)
      if (!to || dist(to, from) > 310) break
      seen.add(to)
      this.effect('ray', from, 0, '#dc9aff', 0.25, { tx: to.x, ty: to.y })
      this.damage(to, dmg, false)
      to.weak = 2
      to.slow = 2
      if (echo) this.aoe(to, 72, dmg * 0.7, '#9acbff', 0.35, false)
      from = to
    }
  }
  hurtBy(m) {
    if (!m) return
    if (this.parry > 0) {
      if (!this.parried) {
        this.parried = true
        this.inv = Math.max(this.inv, 0.64)
        if (this.has('dodge_crit')) this.critTime = 3
        const boss = this.mobs.find((x) => x.boss || x.guardian)
        if (boss) boss.parryWeak = 2.5
        this.shake = 0.26
        this.flash = 0.55
        this.particles.flare(this.x, this.y, 132, '#ffce57')
        this.particles.ring(this.x, this.y, 178, '#b074ff', 0.5)
        banner(this, '完美弹反', boss ? '守关者易伤 +50% · 2.5 秒' : '星盾抵消伤害', 1.1)
        play('star')
      }
      return
    }
    if (this.inv > 0 || this.ult > 0) return
    const p = this.p,
      dodge = Math.random() < p.dodge
    this.inv = 0.64
    if (!dodge) {
      let n = Math.max(m.atk * 0.16, m.atk - p.def * 0.57)
      const trigger =
        this.has('dragon_aegis') &&
        this.aegisCD <= 0 &&
        this.hp - Math.max(0, n - this.shield) < p.hp * 0.35
      if (trigger) {
        this.aegisCD = 18
        this.shield += p.hp * 0.25
        this.text('不屈龙盾')
      }
      if (this.has('dragon_aegis') && this.shield > 0 && this.aegisCD > 0 && m.hp > 0)
        this.damage(m, n * 1.2, false)
      const absorb = Math.min(n, this.shield)
      this.shield -= absorb
      n -= absorb
      this.hp -= n
      this.hurt = 0.22
      if (this.levels.frost) this.aoe(this, 170, p.atk, '#85d9ff', 1.5, false)
      if (this.levels.rage && !this.raged && this.hp <= p.hp * 0.3) {
        this.raged = true
        this.hp = Math.max(1, this.hp)
        this.inv = this.rage = 3
        this.particles.flare(this.x, this.y, 146, '#ff675f')
        banner(this, '逆鳞之怒', '无敌 · 双倍伤害', 2)
      }
      play('hurt')
    } else {
      this.text('闪避', this, '#78ffc8')
      if (this.has('dodge_crit')) this.critTime = 3
    }
    if (p.sets[4] >= 4 || Math.random() < p.counter) this.aoe(this, 165, 1.8 * p.atk, '#ffcb6c')
  }
  awaken() {
    if (this.down > 0 || this.charge > 0 || this.state !== 'playing') return
    this.ult = 6.5
    this.charge = 28
    this.flash = 0.45
    this.particles.flare(this.x, this.y, Math.hypot(this.w, this.h) * 0.52, '#ffbcf4')
    this.shake = 0.18
    this.aoe(this, Math.hypot(this.w, this.h) * 0.6, this.p.atk * 4, '#ffd77d', 1.5)
    this.text('星界觉醒')
    play('skill')
  }
  shot(key, a, dmg, opt = {}, source = this) {
    if (this.shots.length >= 170) return
    this.shots.push({
      x: source.x,
      y: source.y,
      key,
      trail: new Trail(),
      a,
      dmg,
      speed: 400,
      r: 9,
      pierce: 1,
      age: 0,
      duration: 1.75,
      seen: new Set(),
      ...opt,
    })
  }
  meteor(p, r, dmg, fire = 0) {
    this.meteors.push({ x: p.x, y: p.y, r, dmg, fire, left: 0.34 })
  }
  moveMeteors(dt) {
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i]
      m.left -= dt
      if (m.left > 0) {
        const t = m.left / 0.34
        this.particles.emit(
          m.x + 52 * t,
          m.y - 178 * t,
          this.particles.rand() * 60,
          -90,
          'spark',
          2.5,
          0,
          '#ffe784',
          '#ff7132',
          0.22,
        )
        continue
      }
      this.meteors.splice(i, 1)
      this.aoe(m, m.r, m.dmg, '#ffa04b')
      this.particles.ring(m.x, m.y, m.r * 1.42, '#ffe2ac', 0.55)
      this.particles.spray(m.x, m.y, 18, '#ff9645', 250)
      this.shake = Math.max(this.shake, 0.145)
      if (m.fire) this.zone('fire', m, m.r * 0.85, m.dmg * 0.21, m.fire)
    }
  }
  zone(kind, at, r, dmg, duration, echo = false) {
    this.zones.push({ kind, x: at.x, y: at.y, r, dmg, left: duration, tick: 0, echo })
  }
  castWeapon(id, n) {
    if (!this.nearest()) return
    this.volley(id, n, 1)
    if (this.has('double_cast') && ++this.casts % 4 === 0) {
      this.volley(id, n, 2)
      this.particles.ring(this.x, this.y, 88, '#ffea88')
    }
  }
  volley(id, n, strength) {
    const target = this.nearest()
    if (!target) return
    const p = this.p,
      ref = this.s.refines[id],
      buff = (k) => (ref?.type === k ? ref.value / 100 : 0)
    const d =
      p.atk *
      strength *
      (1 + (n - 1) * 0.33) *
      (1 + buff(0)) *
      (1 + 0.09 * (this.s.weapons[id] || 0))
    const range = p.range * (1 + buff(2)),
      a = angle(this, target),
      max = n === 5,
      pair = !!resonance(this.levels, id)
    this.cd[id] = weapon(id).cd * (1 - buff(1)) * p.cd * (1 - 0.04 * (n - 1))
    this.direction = a
    if (id !== 'wp_sword') {
      this.cast = 0.12
      if (p.sets[0] >= 4) this.aoe(this, 115 * range, d * 0.45)
    }
    // Trigger on the first escort's cast, including a sword-only loadout.
    if (id === this.s.escort[0] && this.s.petTeam.includes('pet_dragonlet')) {
      const breath = d * (0.34 + this.s.pets.pet_dragonlet * 0.06)
      this.shot('wp_flame', a, breath, { r: 14, homing: true, pierce: 4 })
    }
    switch (id) {
      case 'wp_wand': {
        const count = max ? 5 : Math.ceil(n / 2)
        for (let i = 0; i < count; i++)
          this.shot(id, a + (i - (count - 1) / 2) * 0.24, d, {
            homing: true,
            pierce: max ? 5 : 1,
            blast: max,
            echo: pair,
            r: (max ? 11 : 7) * range,
          })
        break
      }
      case 'wp_sword': {
        for (const pos of this.blades())
          for (const m of this.mobs) if (dist(m, pos) < m.r + 24 * range) this.damage(m, d * 0.86)
        break
      }
      case 'wp_lightning':
        this.aoe(this, (110 + 14 * n) * range, d * 1.8, '#b78aff', max ? 1.5 : 0.35)
        this.effect('bolt', this, 190 * range, '#bb8cff')
        if (max) this.aoe(target, 155 * range, d * 1.4, '#dcbcff', 1)
        break
      case 'wp_flame':
        for (const off of max ? [-0.36, 0.36] : [0])
          this.shot(id, a + off, d * 2.4, {
            homing: max,
            pierce: 12,
            r: 33 * range,
            speed: 270,
            blast: true,
          })
        break
      case 'wp_moon':
        for (const off of max ? [-0.55, 0, 0.55] : [0])
          this.shot(id, a + off, d * 1.4, {
            pierce: 90,
            r: (max ? 35 : 23) * range,
            speed: 305,
            echo: pair,
            duration: 1.3,
          })
        break
      case 'wp_scythe':
        this.effect('arc', this, 150 * range, '#f8a6ff', 0.35, { a })
        for (const m of this.mobs)
          if (dist(this, m) < 150 * range + m.r && Math.cos(angle(this, m) - a) >= -0.7072) {
            const fin = m.hp / m.max < 0.28
            this.damage(m, fin && !m.boss ? Math.max(d * 2, m.hp) : d * (max ? 3 : 1.8), true, fin)
          }
        if (pair)
          for (let i = 0; i < 6; i++) this.shot('arrow', a + (i * TAU) / 6, d, { homing: true })
        break
      case 'wp_book':
        for (let i = 0; i < (max ? 10 : n + 1); i++) {
          const m = pick(this.mobs)
          this.meteor(m, 68 * range, d * 1.3, max ? 3 : 1.5)
        }
        break
      case 'wp_bow':
        for (let i = -Math.ceil(n / 2); i <= Math.ceil(n / 2); i++)
          this.shot('arrow', a + i * 0.18, d, { pierce: 5, split: max, r: 9 * range, speed: 560 })
        break
      case 'wp_chain':
        this.chain(this, 2 + n * 2, d * 1.5, pair)
        break
      case 'wp_orb':
        this.zone('gravity', target, (96 + n * 14) * range, d * 0.43, max ? 3.2 : 2.4, pair)
        break
    }
  }
  blades() {
    const n = this.levels.wp_sword
    if (!n) {
      this.swordPositions.length = 0
      return this.swordPositions
    }
    const pair = resonance(this.levels, 'wp_sword'),
      count = n === 5 ? 8 : n + 1
    const ref = this.s.refines.wp_sword
    const r = (pair ? 125 : 81) * this.p.range * (ref?.type === 2 ? 1 + ref.value * 0.01 : 1)
    this.swordPositions.length = count
    for (let i = 0; i < count; i++) {
      const point = this.swordPoints[i],
        a = this.orbit + (i * TAU) / count
      point.x = this.x + Math.cos(a) * r
      point.y = this.y + Math.sin(a) * r
      this.swordPositions[i] = point
    }
    return this.swordPositions
  }
  petAction(id) {
    const d = this.p.atk * (0.85 + 0.22 * this.s.pets[id]),
      m = this.nearest()
    this.cd[id] = pet(id).cd
    if (id === 'pet_fatfish') {
      this.heal(this.p.hp * 0.08)
      this.petGlow = 0.9
      this.aoe(this, 165, d, '#76ffdc')
      for (const e of this.mobs)
        if (dist(this, e) < 165 && !(this.fixed && (e.boss || e.kind === 'crystal')))
          Object.assign(e, origin(e, angle(this, e), 65))
      this.text('生命 +8%', this, '#74ffc0')
    }
    if (id === 'pet_starfox' && m)
      for (const off of [0, -0.45, 0.45])
        this.shot('fire', angle(this, m) + off, d * 1.6, { homing: true, r: 12 })
    if (id === 'pet_owl') {
      this.slow = 4
      this.effect('ring', this, 340, '#8fdbff', 1)
    }
    if (id === 'pet_phoenix')
      for (const e of this.mobs) {
        this.damage(e, d * 2)
        e.burn = 3
        this.particles.spray(e.x, e.y, 4, '#ffbf6b', 105, 'ember')
      }
    if (id === 'pet_cat') {
      const drop = this.drops.find((b) => dist(this, b) < 345)
      if (drop) {
        this.cat = { x: drop.x, y: drop.y, left: 0.48 }
        for (const b of this.drops) if (dist(drop, b) < 120) b.pull = true
      }
    }
  }
  moveShots(dt) {
    this.moveMeteors(dt)
    const spawned = this.shots.length
    for (let i = 0; i < spawned; i++) {
      const b = this.shots[i]
      b.trail.push(b.x, b.y)
      b.age += dt
      if (b.homing) {
        const m = this.nearest(b, b.seen)
        if (m) {
          const diff = angle(b, m) - b.a
          b.a += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, dt * 11)
        }
      }
      if (b.key === 'wp_moon') {
        if (b.echo) Object.assign(b, origin(this, this.orbit + b.a, 125 * this.p.range))
        else {
          if (b.age > 0.62) {
            b.a = angle(b, this)
            b.speed = 350
          }
          {
            b.x += Math.cos(b.a) * b.speed * dt
            b.y += Math.sin(b.a) * b.speed * dt
          }
        }
        if (b.age >= 0.62 && !b.returned) {
          b.returned = true
          b.seen.clear()
        }
      } else {
        b.x += Math.cos(b.a) * b.speed * dt
        b.y += Math.sin(b.a) * b.speed * dt
      }
      for (const m of this.mobs) {
        if (m.hp <= 0 || b.seen.has(m) || dist(m, b) > m.r + b.r) continue
        b.seen.add(m)
        this.damage(m, b.dmg)
        if (b.blast) this.aoe(m, 55, b.dmg * 0.45, '#ffaee4')
        if (b.echo && b.key === 'wp_wand' && Math.random() < 0.38) {
          this.meteor(m, 80, b.dmg * 1.5)
        }
        if (b.split) {
          b.split = false
          for (const off of [-0.42, 0, 0.42])
            this.shot('arrow', b.a + off, b.dmg * 0.7, { pierce: 3, seen: new Set([m]) }, b)
        }
        if (--b.pierce <= 0) break
      }
    }
    this.shots = this.shots.filter((b) => b.age < b.duration && b.pierce > 0)
    for (const z of this.zones) {
      z.left -= dt
      z.tick -= dt
      for (const m of this.mobs) {
        const d = dist(z, m)
        if (d > z.r + m.r) continue
        if (z.kind === 'gravity' && m.kind !== 'crystal' && !(this.fixed && m.boss))
          Object.assign(m, origin(m, angle(m, z), Math.min(d, dt * (m.boss ? 40 : 170))))
        if (z.tick <= 0) this.damage(m, z.dmg, true, false, true)
      }
      if (z.tick <= 0) z.tick = 0.28
      if (z.left <= 0 && z.echo) this.aoe(z, z.r * 1.25, z.dmg * 10, '#ff8838')
    }
    this.zones = this.zones.filter((z) => z.left > 0)
  }
  waveStep(dt) {
    if (this.adventure) return waves(this)
    if (this.duel) return
    // A compact formation gives rush players a concrete opening move. Each seal
    // can be cracked once. Missing the timing never locks out normal damage.
    if (this.elapsed >= this.nextSeal && this.nextSeal < 160) {
      const lead = this.spawn()
      if (lead) {
        this.nextSeal += 32
        const hp = Math.round(this.p.atk * 10)
        Object.assign(lead, {
          x: this.x,
          y: this.y - 166,
          r: 27,
          art: 'mob_golem',
          hp,
          max: hp,
          speed: 18,
          seal: true,
        })
        for (const side of [-1, 1]) {
          const wing = this.spawn()
          if (wing)
            Object.assign(wing, { x: this.x + side * 110, y: this.y - 114, speed: 24, i: 1 })
        }
      }
    }
    this.spawnIn -= dt
    if (this.spawnIn <= 0) {
      const n = (1 + Math.floor(this.elapsed / 65)) * (this.mods.includes(0) ? 2 : 1)
      for (let i = 0; i < n; i++) this.spawn()
      this.spawnIn = Math.max(0.14, 0.55 - this.elapsed * 0.002)
    }
    if (this.elapsed >= this.nextElite) {
      this.spawn('elite')
      this.nextElite += 55
    }
    if (!this.wave && this.elapsed >= 90) {
      this.wave = true
      this.text('精英狂潮')
      for (let i = 0; i < 4; i++) this.spawn('elite')
    }
    if (this.elapsed >= this.nextBoss) {
      this.nextBoss = this.mode === 'endless' ? this.nextBoss + 120 : Infinity
      this.spawn('boss')
      this.text('深渊星龙王降临')
    }
  }
  enemies(dt) {
    this.mobs = this.mobs.filter((m) => {
      m.stun -= dt
      m.hit -= dt
      m.slow -= dt
      m.weak -= dt
      if (m.parryWeak > 0) m.parryWeak -= dt
      if (m.burn > 0 && !m.ritual && m.hp > 0) {
        const burn = this.p.atk * 0.7 * dt * this.battleMultiplier(m)
        if (this.raid && m.boss) this.totalDamage += burn
        else m.hp -= burn
        if (this.duel && m.boss && !m.summoned) m.hp = Math.max(m.max * 0.5, m.hp)
        m.burn -= dt
      }
      if (m.hp <= 0) {
        this.kills++
        this.particles.spray(
          m.x,
          m.y,
          m.boss ? 25 : 9,
          m.kind === 'crystal' ? '#82ffde' : '#f3aef5',
          192,
          'star',
        )
        this.particles.ring(m.x, m.y, m.r * 1.9, '#f4beff', 0.3)
        if (m.boss) this.bossKills++
        if (this.has('chain_nova') && Math.random() < 0.25) {
          this.effect('bolt', m, 118, '#c69bff')
          this.aoe(m, 118, this.p.atk * 1.6, '#c69bff', 0.3, false)
        }
        if (this.adventure) {
          if (m.amplifier) {
            this.amplify = 8
            this.particles.flare(m.x, m.y, 122, '#ffc961')
            banner(this, '星界增幅', '全伤 +60% · 8 秒')
          }
          return false
        }
        if (this.duel) {
          if (m.boss) this.finish(true)
          return false
        }
        onKill(this, m)
        const gem = Math.random() < 0.009 * this.p.drop
        const drop = {
          x: m.x,
          y: m.y,
          xp: (m.executed ? 2 : 1) * Math.round((12 + this.elapsed * 0.028) * (m.elite ? 4 : 1)),
          coin: Math.random() < 0.23 ? 4 : 0,
          gem: gem ? (this.mods.includes(0) ? 2 : 1) : 0,
          pull: this.kills <= 5 || m.elite,
        }
        this.drops.push(drop)
        if (this.drops.length > 230) this.collect(this.drops.shift())
        if (m.boss || m.elite) this.chests.push(m.boss ? 'boss' : 'elite')
        return false
      }
      if (m.kind === 'crystal') return true
      if (m.guardian) {
        if (m.aim) {
          if ((m.aim.left -= dt) <= 0) {
            if (dist(this, m.aim) < 74) this.hurtBy(m)
            this.effect('ring', m.aim, 74, '#ff536e')
            m.aim = null
          }
        } else if ((m.nextRing -= dt) <= 0 && !m.telegraph && !m.dash) {
          m.aim = { x: this.x, y: this.y, left: 0.9 }
          m.nextRing = 5
        }
      }
      if ((this.duel && m.boss) || m.guardian) {
        duelBoss(this, m, dt)
        return true
      }
      if (m.pushX || m.pushY) {
        m.x += m.pushX * dt
        m.y += m.pushY * dt
        m.pushX *= Math.max(0, 1 - 13 * dt)
        m.pushY *= Math.max(0, 1 - 13 * dt)
      }
      const d = dist(this, m),
        a = angle(m, this),
        stop = m.stun > 0
      if (m.kind === 'gold') {
        if ((m.escape -= dt) <= 0 || d > Math.hypot(this.w, this.h)) return false
        if (!stop) {
          const dir = a + Math.PI + Math.sin(this.elapsed * 5) * 0.7
          m.x += Math.cos(dir) * m.speed * dt
          m.y += Math.sin(dir) * m.speed * dt
        }
        return true
      }
      if (d > Math.hypot(this.w, this.h) * 0.93 && m.kind === 'normal') return false
      if (m.kind === 'siege' && d > Math.hypot(this.w, this.h) * 0.72)
        Object.assign(m, origin(this, a + Math.PI, 166))
      if (!stop) {
        if (d > m.r + 7)
          Object.assign(m, origin(m, a, m.speed * dt * (m.slow > 0 || this.slow > 0 ? 0.55 : 1)))
        if (d < m.r + 12) this.hurtBy(m)
        if (m.boss) {
          m.attack -= dt
          if (m.attack < 0.74 && !m.aim) m.aim = { x: this.x, y: this.y }
          if (m.attack <= 0) {
            if (dist(this, m.aim) < 73) this.hurtBy(m)
            this.effect('ring', m.aim, 78, '#ff5f76')
            m.attack = 2.1
            m.aim = null
          }
        }
      }
      return true
    })
  }
  collect(b) {
    if (b.supply) {
      supply(this, b.supply)
      return
    }
    this.xp += b.xp * (this.mods.includes(3) ? 1.5 : 1) * (this.frenzy > 0 ? 2 : 1)
    if (b.xp > 0) {
      this.absorbed++
      const m = this.nearest()
      if (this.levels.thorn && m)
        this.shot('spike', angle(this, m), this.p.atk * 0.7, { homing: true, speed: 470, r: 6 })
      if (this.levels.ward && this.absorbed % 10 === 0)
        this.shield = Math.max(
          this.shield,
          Math.min(this.p.hp * 0.3, this.shield + this.p.hp * 0.06),
        )
    }
    this.particles.spray(this.x, this.y, 2, '#59feca', 79, 'orb')
    this.gems += b.gem
    this.coins += b.coin
    if (b.gem) this.text('星晶 +' + b.gem, b, '#73faff')
  }
  dropsStep(dt) {
    this.drops = this.drops.filter((b) => {
      const d = dist(b, this)
      if (b.supply && (b.life -= dt) <= 0) return false
      if (d < (b.supply ? 30 : 16)) {
        this.collect(b)
        return false
      }
      if (this.ult > 0 || d < (b.supply ? 54 : this.magnet) || b.pull) {
        if (this.emitNow)
          this.particles.emit(b.x, b.y, 0, 0, 'orb', 3, 0, '#a2ffe9', '#53ced1', 0.16)
        b.pull = true
        Object.assign(b, origin(b, angle(b, this), Math.min(d, dt * (this.ult > 0 ? 910 : 480))))
      }
      return true
    })
  }
  options() {
    const available = weapons.map((w) => w.id).filter((k) => !this.levels[k] || this.levels[k] < 5)
    const opts = [],
      owned = available.filter((id) => this.levels[id])
    if (owned.length) opts.push(pick(owned))
    const pool = [
      ...available,
      ...Object.keys(passives),
      ...Object.keys(blessings).filter((id) => !this.levels[id]),
    ].filter((id) => !opts.includes(id))
    while (opts.length < 3) opts.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
    return opts
  }
  upgrade(id) {
    const n = (this.levels[id] || 0) + 1
    if (blessings[id]) {
      if (n > 1) return
      this.levels[id] = 1
      return '✦ 秘法祝福 · ' + blessings[id][0]
    }
    if (id === 'power') this.p.atk *= 1.15
    else if (id === 'haste') this.p.cd = Math.max(0.26, this.p.cd * 0.92)
    else if (id === 'magnet') this.magnet += 45
    else if (id === 'vital') {
      this.p.hp = Math.round(this.p.hp * 1.2)
      this.heal(this.p.hp * 0.35)
    } else if (!weapon(id) || n > 5) return
    this.levels[id] = n
    if (weapon(id) && n === 5) {
      const pair = resonance(this.levels, id)
      this.text(pair ? '共鸣 · ' + pair[2] : '超武 · ' + weapon(id).superName)
      this.flash = 0.48
      this.particles.flare(this.x, this.y, 208, '#ffe1a3')
    }
    return skillName(id, n) + ' Lv.' + n
  }
  choose(i) {
    if (this.state !== 'choice' || !this.choices[i]) return
    this.upgrade(this.choices[i])
    this.state = 'playing'
    play('loot')
  }
  openChest() {
    const boss = this.chests.shift() === 'boss'
    this.state = 'chest'
    this.chest = { boss, bonus: boss ? 8 : 1 + Math.floor(Math.random() * 3), list: [] }
    const n = boss ? 3 : 1 + Math.floor(Math.random() * 3)
    for (let i = 0; i < n; i++) {
      const id = pick(this.options())
      this.chest.list.push({ id, name: this.upgrade(id) })
    }
    this.gems += this.chest.bonus
    play('chest')
  }
  closeChest() {
    if (this.state !== 'chest') return
    if (this.chest.boss && this.mode !== 'endless') this.finish(true)
    else this.state = 'playing'
  }
  finish(win = false) {
    this.won = win
    this.state = 'over'
  }
  step(dt) {
    if (this.state !== 'playing') return
    this.elapsed += dt
    this.particles.step(dt)
    this.emission -= dt
    this.emitNow = this.emission <= 0
    if (this.emitNow) {
      this.emission = 0.045
      for (const z of this.zones)
        this.particles.rise(z.x, z.y, z.r, z.kind === 'gravity' ? '#c79aff' : '#ffa366')
      if (this.ult > 0 || this.rage > 0 || this.petGlow > 0 || this.slow > 0)
        this.particles.rise(this.x, this.y, 85, '#ffe7ab')
      for (const e of this.fx)
        if (e.type === 'arc') {
          const a = e.a - 2.36 + 4.72 * (1 - e.left / e.time)
          this.particles.spray(
            e.x + Math.cos(a) * e.r,
            e.y + Math.sin(a) * e.r,
            3,
            e.left > 0.15 ? '#cd85ff' : '#ffc96d',
            95,
            'star',
          )
        }
    }
    for (const key of [
      'inv',
      'dashCD',
      'parry',
      'critTime',
      'aegisCD',
      'bloodTime',
      'amplify',
      'down',
      'ult',
      'charge',
      'slow',
      'flash',
      'hurt',
      'cast',
      'shake',
      'rage',
      'frenzy',
      'chainTime',
      'comboBuff',
      'petGlow',
    ])
      this[key] = Math.max(0, this[key] - dt)
    if (this.cat) this.cat.left -= dt
    let alive = 0
    for (const fx of this.fx) if ((fx.left -= dt) > 0) this.fx[alive++] = fx
    this.fx.length = alive
    const speed =
      166 *
      this.p.speed *
      (this.bloodTime > 0 ? 1.25 : 1) *
      dt *
      (1 + (this.comboBuff > 0 ? this.comboPower : 0))
    if (this.levels.wp_sword) {
      const positions = this.blades()
      for (let i = 0; i < positions.length; i++)
        this.swordTrails[i].push(positions[i].x, positions[i].y)
    }
    const movement = pilot(this)
    this.x += movement.x * speed
    this.y += movement.y * speed
    this.bound()
    this.orbit += dt * (resonance(this.levels, 'wp_sword') ? 6 : 3.2)
    tickEvents(this, dt, Math.hypot(this.move.x, this.move.y) * speed)
    this.waveStep(dt)
    if (this.down <= 0) {
      if (this.has('meteor_call') && this.elapsed >= this.nextMeteor && this.mobs.length) {
        this.meteor(pick(this.mobs), 109, this.p.atk * 2.2)
        this.nextMeteor = this.elapsed + 5
      }
      const haste =
        (this.ult > 0 ? 1.6 : 1) *
        (this.frenzy > 0 ? 1.4 : 1) *
        (this.levels.turret && this.still >= 1 ? 2 : 1)
      for (const id in this.cd) this.cd[id] -= dt * (id.startsWith('wp_') ? haste : 1)
      for (const id of Object.keys(this.levels))
        if (id.startsWith('wp_') && !(this.cd[id] > 0)) this.castWeapon(id, this.levels[id])
      for (const id of this.s.petTeam)
        if (id !== 'pet_dragonlet' && !(this.cd[id] > 0)) this.petAction(id)
    }
    this.moveShots(dt)
    if (this.adventure) enemyShots(this, dt)
    if (this.duel) {
      const boss = this.mobs.find((m) => m.boss)
      if (boss && boss.hp > 0 && !boss.summoned && boss.hp <= boss.max * 0.5) {
        if (!boss.ritual) {
          boss.telegraph = null
          boss.dash = null
          boss.ritual = { left: 0.85, points: crystalPoints(boss) }
          banner(this, '星晶即将降临', '靠近绿色符文，击碎星晶', 0.85)
        }
        if ((boss.ritual.left -= dt) <= 0) summonCrystals(this, boss)
      }
      enemyShots(this, dt)
    }
    this.enemies(dt)
    if (this.adventure) return afterRoundStep(this)
    if (this.state === 'over') return
    if (this.hp <= 0 || (this.duel && this.elapsed >= 30)) {
      this.finish()
      return
    }
    if (this.duel) return
    this.dropsStep(dt)
    if (this.chests.length) this.openChest()
    else if (this.xp >= xpNeed(this.lv) && this.elapsed >= this.pickAfter) {
      if (this.mode === 'rush' && this.lv <= 4) this.pickAfter = this.elapsed + 1.4
      this.xp -= xpNeed(this.lv)
      this.lv++
      this.flash = 0.23
      this.particles.flare(this.x, this.y, Math.hypot(this.w, this.h) * 0.44, '#9beaff')
      if (this.tier !== tierAt(this.lv)) {
        this.tier = tierAt(this.lv)
        this.flash = 0.75
        this.particles.flare(this.x, this.y, Math.hypot(this.w, this.h) * 0.6, '#ffe9ad')
        this.text('进化 · ' + tiers[this.tier - 1].name)
      }
      this.choices = this.options()
      this.state = 'choice'
      play('star')
    }
    this.scale += (scaleAt(this.lv) * this.p.scale - this.scale) * Math.min(1, dt * 5)
  }
}
