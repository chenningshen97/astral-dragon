import { tiers, tierAt, scaleAt, xpNeed, hpScale, mobLimit } from './data/tiers.js'
import { stats, keys } from './data/items.js'
import { weapons, weapon, resonance } from './data/weapons.js'
import { pet } from './data/pets.js'
import { dateKey, bump } from './save.js'
import { TAU } from './art.js'
import { play } from './audio.js'
export const modes = { rush: '星渊速通', endless: '无尽星渊', daily: '每日词缀秘境', duel: '渡劫突破' }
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
  return [list.splice(Math.floor(next() * list.length), 1)[0], list[Math.floor(next() * list.length)]]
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
  if (g.settled || g.duel) return
  g.settled = true
  const gain = rewards(g)
  gain.crystals += g.gems
  gain.stardust += g.coins
  for (const [k, v] of Object.entries(gain)) s[k] += v
  const best = s.rogueBest[g.mode]
  for (const k of ['lv', 'kills', 'scale', 'elapsed'])
    best[k] = Math.max(
      best[k],
      k === 'scale' ? +(scaleAt(g.lv) * g.p.scale).toFixed(2) : Math.floor(g[k]),
    )
  bump(s, 'runs')
  bump(s, 'kills', g.kills)
  if (g.won) bump(s, 'wins')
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
export const skillName = (id, n) => passives[id] || (n >= 5 ? weapon(id).superName : weapon(id).name)
const origin = (p, a, d) => ({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d })
export class Game {
  constructor(s, mode, w = 420, h = 720) {
    this.mode = mode
    this.duel = mode === 'duel'
    this.w = w
    this.h = h
    this.s = s
    this.p = this.duel ? stats(s) : carry(s)
    this.mods = mode === 'daily' ? dailyMods() : []
    if (this.mods.includes(1)) this.p.critDmg = 3
    if (this.mods.includes(2)) this.p.speed *= 1.4
    if (this.mods.includes(4)) this.p.cd *= 0.8
    this.x = 0
    this.y = 0
    this.hp = this.p.hp
    this.shield = 0
    this.elapsed = 0
    this.lv = 1
    this.xp = 0
    this.kills = 0
    this.bossKills = 0
    this.coins = 0
    this.gems = 0
    this.tier = this.duel ? s.tier : 1
    this.scale = this.duel ? tiers[s.tier - 1].scale : this.p.scale
    this.mobs = []
    this.shots = []
    this.drops = []
    this.fx = []
    this.zones = []
    this.levels = Object.fromEntries(s.escort.map((id) => [id, this.duel ? s.weapons[id] : 1]))
    this.cd = {}
    this.ult = 0
    this.charge = 0
    this.inv = 0
    this.spawnIn = 0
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
    const t = tiers[this.s.tier],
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
    if (this.mobs.length >= mobLimit(this.elapsed)) {
      if (!boss && !elite) return
      const slot = this.mobs.findIndex((e) => !e.boss && !e.elite)
      if (slot < 0) return
      this.mobs.splice(slot, 1)
    }
    this.mobs.push(m)
  }
  nearest(p = this, exclude = null) {
    let found,
      best = Infinity
    for (const m of this.mobs) {
      if (m.hp <= 0 || exclude?.has(m)) continue
      const d = (p.x - m.x) ** 2 + (p.y - m.y) ** 2
      if (d < best) {
        found = m
        best = d
      }
    }
    return found
  }
  effect(type, p, r, col, time = 0.38, extra = {}) {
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
  damage(m, amount, proc = true, execute = false) {
    if (m.hp <= 0) return
    const p = this.p,
      crit = execute || Math.random() < p.crit
    let amountDone = amount * p.dmg * (crit ? p.critDmg : 1) * (m.weak > 0 ? 1.35 : 1)
    if (proc && Math.random() < p.combo) amountDone *= 2
    if (crit && p.sets[2] >= 4 && proc) m.burn = 2
    if (proc && Math.random() < p.stun) m.stun = 0.8
    if (proc && p.lifesteal) this.heal(Math.min(m.hp, amountDone) * p.lifesteal)
    if (m.hit <= 0 && this.fx.length < 85)
      this.effect('number', m, 0, crit ? '#ffdb68' : '#fff', 0.45, {
        str: (crit ? '✦' : '') + Math.round(amountDone),
      })
    m.hp -= amountDone
    m.hit = 0.09
    if (proc && p.sets[1] >= 4 && Math.random() < 0.25) this.chain(m, 3, p.atk * 0.8, false)
  }
  aoe(p, r, dmg, col = '#bf92ff', stun = 0, proc = true) {
    this.effect('ring', p, r, col)
    for (const m of this.mobs)
      if (dist(p, m) < r + m.r) {
        this.damage(m, dmg, proc)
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
    if (this.inv > 0 || this.ult > 0) return
    const p = this.p,
      dodge = Math.random() < p.dodge
    this.inv = 0.64
    if (!dodge) {
      let n = Math.max(m.atk * 0.16, m.atk - p.def * 0.57)
      const absorb = Math.min(n, this.shield)
      this.shield -= absorb
      n -= absorb
      this.hp -= n
      this.hurt = 0.22
      play('hurt')
    } else this.text('闪避', this, '#78ffc8')
    if (p.sets[4] >= 4 || Math.random() < p.counter) this.aoe(this, 165, 1.8 * p.atk, '#ffcb6c')
  }
  awaken() {
    if (this.charge > 0 || this.state !== 'playing') return
    this.ult = 6.5
    this.charge = 28
    this.flash = 0.45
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
  zone(kind, at, r, dmg, duration, echo = false) {
    this.zones.push({ kind, x: at.x, y: at.y, r, dmg, left: duration, tick: 0, echo })
  }
  castWeapon(id, n) {
    const target = this.nearest()
    if (!target) return
    const p = this.p,
      ref = this.s.refines[id],
      buff = (k) => (ref?.type === k ? ref.value / 100 : 0)
    const d = p.atk * (1 + (n - 1) * 0.33) * (1 + buff(0)) * (1 + 0.09 * (this.s.weapons[id] || 0))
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
        if (pair) for (let i = 0; i < 6; i++) this.shot('arrow', a + (i * TAU) / 6, d, { homing: true })
        break
      case 'wp_book':
        for (let i = 0; i < (max ? 10 : n + 1); i++) {
          const m = pick(this.mobs)
          this.effect('meteor', m, 65, '#ffa76e')
          this.aoe(m, 68 * range, d * 1.3, '#ff984a')
          this.zone('fire', m, 58 * range, d * 0.27, max ? 3 : 1.5)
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
    if (!n) return []
    const pair = resonance(this.levels, 'wp_sword'),
      count = n === 5 ? 8 : n + 1
    const ref = this.s.refines.wp_sword
    const r = (pair ? 125 : 81) * this.p.range * (ref?.type === 2 ? 1 + ref.value * 0.01 : 1)
    return Array.from({ length: count }, (_, i) => origin(this, this.orbit + (i * TAU) / count, r))
  }
  petAction(id) {
    const d = this.p.atk * (0.85 + 0.22 * this.s.pets[id]),
      m = this.nearest()
    this.cd[id] = pet(id).cd
    if (id === 'pet_fatfish') {
      this.heal(this.p.hp * 0.08)
      this.aoe(this, 165, d, '#76ffdc')
      for (const e of this.mobs) if (dist(this, e) < 165) Object.assign(e, origin(e, angle(this, e), 65))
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
        this.effect('meteor', e, 32, '#ffb34c')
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
    const spawned = this.shots.length
    for (let i = 0; i < spawned; i++) {
      const b = this.shots[i]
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
          Object.assign(b, origin(b, b.a, b.speed * dt))
        }
        if (b.age >= 0.62 && !b.returned) {
          b.returned = true
          b.seen.clear()
        }
      } else Object.assign(b, origin(b, b.a, b.speed * dt))
      for (const m of this.mobs) {
        if (m.hp <= 0 || b.seen.has(m) || dist(m, b) > m.r + b.r) continue
        b.seen.add(m)
        this.damage(m, b.dmg)
        if (b.blast) this.aoe(m, 55, b.dmg * 0.45, '#ffaee4')
        if (b.echo && b.key === 'wp_wand' && Math.random() < 0.38) {
          this.effect('meteor', m, 40, '#ffc668')
          this.aoe(m, 80, b.dmg * 1.5, '#ffc668')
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
        if (z.kind === 'gravity')
          Object.assign(m, origin(m, angle(m, z), Math.min(d, dt * (m.boss ? 40 : 170))))
        if (z.tick <= 0) this.damage(m, z.dmg)
      }
      if (z.tick <= 0) z.tick = 0.28
      if (z.left <= 0 && z.echo) this.aoe(z, z.r * 1.25, z.dmg * 10, '#ff8838')
    }
    this.zones = this.zones.filter((z) => z.left > 0)
  }
  waveStep(dt) {
    if (this.duel) return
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
      if (m.burn > 0) {
        m.hp -= this.p.atk * 0.7 * dt
        m.burn -= dt
      }
      if (m.hp <= 0) {
        this.kills++
        this.effect('burst', m, m.r * 1.5, '#f3aef5')
        if (m.boss) this.bossKills++
        if (this.duel) {
          this.finish(true)
          return false
        }
        const gem = Math.random() < 0.009 * this.p.drop
        const drop = {
          x: m.x,
          y: m.y,
          xp: Math.round((12 + this.elapsed * 0.028) * (m.elite ? 4 : 1)),
          coin: Math.random() < 0.23 ? 4 : 0,
          gem: gem ? (this.mods.includes(0) ? 2 : 1) : 0,
          pull: this.kills <= 5 || m.elite,
        }
        this.drops.push(drop)
        if (this.drops.length > 230) this.collect(this.drops.shift())
        if (m.boss || m.elite) this.chests.push(m.boss ? 'boss' : 'elite')
        return false
      }
      const d = dist(this, m),
        a = angle(m, this),
        stop = m.stun > 0
      if (d > Math.hypot(this.w, this.h) * 0.93 && !m.boss && !m.elite) return false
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
    this.xp += b.xp * (this.mods.includes(3) ? 1.5 : 1)
    this.gems += b.gem
    this.coins += b.coin
    if (b.gem) this.text('星晶 +' + b.gem, b, '#73faff')
  }
  dropsStep(dt) {
    this.drops = this.drops.filter((b) => {
      const d = dist(b, this)
      if (d < 16) {
        this.collect(b)
        return false
      }
      if (this.ult > 0 || d < this.magnet || b.pull) {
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
    const pool = [...available, ...Object.keys(passives)].filter((id) => !opts.includes(id))
    while (opts.length < 3) opts.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
    return opts
  }
  upgrade(id) {
    const n = (this.levels[id] || 0) + 1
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
    for (const key of ['inv', 'ult', 'charge', 'slow', 'flash', 'hurt', 'cast'])
      this[key] = Math.max(0, this[key] - dt)
    if (this.cat) this.cat.left -= dt
    this.fx = this.fx.filter((f) => (f.left -= dt) > 0)
    const speed = 166 * this.p.speed * dt
    this.x += this.move.x * speed
    this.y += this.move.y * speed
    if (this.duel) {
      this.x = Math.max(-155, Math.min(155, this.x))
      this.y = Math.max(-185, Math.min(185, this.y))
    }
    this.orbit += dt * (resonance(this.levels, 'wp_sword') ? 6 : 3.2)
    this.waveStep(dt)
    for (const id in this.cd) this.cd[id] -= dt * (id.startsWith('wp_') && this.ult > 0 ? 1.6 : 1)
    for (const id of Object.keys(this.levels))
      if (id.startsWith('wp_') && !(this.cd[id] > 0)) this.castWeapon(id, this.levels[id])
    for (const id of this.s.petTeam) if (id !== 'pet_dragonlet' && !(this.cd[id] > 0)) this.petAction(id)
    this.moveShots(dt)
    this.enemies(dt)
    if (this.state === 'over') return
    if (this.hp <= 0 || (this.duel && this.elapsed >= 30)) {
      this.finish()
      return
    }
    if (this.duel) return
    this.dropsStep(dt)
    if (this.chests.length) this.openChest()
    else if (this.xp >= xpNeed(this.lv)) {
      this.xp -= xpNeed(this.lv)
      this.lv++
      if (this.tier !== tierAt(this.lv)) {
        this.tier = tierAt(this.lv)
        this.flash = 0.75
        this.text('进化 · ' + tiers[this.tier - 1].name)
      }
      this.choices = this.options()
      this.state = 'choice'
      play('star')
    }
    this.scale += (scaleAt(this.lv) * this.p.scale - this.scale) * Math.min(1, dt * 5)
  }
}
