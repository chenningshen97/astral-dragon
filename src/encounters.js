import { TAU } from './art.js'
import { Trail } from './particles.js'
import { mobLimit } from './data/tiers.js'

export const blessings = {
  nova: ['碎星暴击', '暴击令目标周围 90 范围的敌人受到星爆伤害', 'wp_orb'],
  turret: ['不动星台', '静止 1 秒后，神器攻速翻倍，移动后解除', 'ui_forge'],
  thorn: ['回响星刺', '每次吸收经验宝石，向敌人发射追踪星刺', 'wp_sword'],
  rage: ['逆鳞之怒', '首次跌至 30% 生命时，获得 3 秒无敌与双倍伤害', 'hero_awaken'],
  storm: ['二十星罚', '每击杀 20 只敌人，召唤一次范围天雷', 'wp_lightning'],
  comet: ['踏星流火', '每移动 90 距离，在身后留下灼烧地带', 'wp_flame'],
  frost: ['霜镜反击', '受伤时冻结周围的敌人 1.5 秒', 'wp_moon'],
  ward: ['月辉护佑', '每拾取 10 颗经验宝石，生成 6% 生命的护盾，上限 30%', 'ui_armor'],
  pulse: ['星界回潮', '每 12 秒牵引全场掉落并向八方发射穿透箭', 'wp_bow'],
  feast: ['龙心盛宴', '击杀精英或首领回复 25% 生命，并立即刷新觉醒', 'ui_gift'],
}
export function banner(g, name, tip = '', time = 2.5) {
  g.notice = { name, tip, left: time }
}
export function triggerEvent(g, n) {
  if (g.fixed) return
  if (n === 0) {
    const m = g.spawn('gold')
    if (!m) return
    const a = g.elapsed * 1.7
    Object.assign(m, {
      x: g.x + Math.cos(a) * 96,
      y: g.y + Math.sin(a) * 96,
      i: 0,
      r: 20,
      speed: 132,
      escape: 9,
    })
    m.hp = m.max = Math.max(100, Math.round(m.hp * 4))
    banner(g, '黄金史莱姆逃窜', '追上它，击杀赢取 15 枚星晶')
  } else if (n === 1) {
    const count = Math.min(16, mobLimit(g.elapsed) - g.mobs.filter((m) => m.elite || m.boss).length)
    g.siege = 0
    for (let i = 0; i < count; i++) {
      const m = g.spawn('siege')
      if (!m) continue
      const a = (i * TAU) / count,
        r = Math.min(174, g.w * 0.41, g.h * 0.41)
      m.x = g.x + Math.cos(a) * r
      m.y = g.y + Math.sin(a) * r
      m.speed = 53
      m.hp *= 1.25
      m.max = m.hp
      g.siege++
    }
    banner(g, '星界围城', '击破金环标记的包围圈，赢取宝箱')
  } else if (n === 2) {
    const type = ['magnet', 'bomb', 'heal'][Math.floor(Math.random() * 3)]
    const a = Math.random() * TAU,
      r = Math.min(136, g.w * 0.34, g.h * 0.35)
    g.drops.push({ x: g.x + Math.cos(a) * r, y: g.y + Math.sin(a) * r, supply: type, life: 18 })
    banner(g, '星界补给', '靠近拾取 · ' + supplyNames[type])
  } else {
    g.frenzy = 12
    banner(g, '狂热时刻', '12 秒内攻速 +40% · 经验翻倍')
  }
}
export const supplyNames = { magnet: '吸星磁铁', bomb: '星核炸弹', heal: '回血圣瓶' }
export function supply(g, type) {
  if (type === 'magnet') for (const drop of g.drops) if (!drop.supply) drop.pull = true
  if (type === 'heal') g.heal(g.p.hp * 0.45)
  if (type === 'bomb') {
    for (const m of g.mobs)
      if (Math.abs(m.x - g.x) <= g.w / 2 + m.r && Math.abs(m.y - g.y) <= g.h / 2 + m.r) {
        if (m.boss) g.damage(m, m.max * 0.12, false)
        else m.hp = 0
      }
    g.shake = 0.23
  }
  g.particles.flare(g.x, g.y, 210, type === 'heal' ? '#62ffc0' : '#ffbc78')
  g.text(supplyNames[type])
}
export function onKill(g, m) {
  g.streak = g.chainTime > 0 ? g.streak + 1 : 1
  g.bestStreak = Math.max(g.bestStreak, g.streak)
  g.chainTime = 3.5
  if (g.streak === 50 || g.streak === 100 || g.streak === 200) {
    g.comboBuff = 10
    g.comboPower = g.streak === 50 ? 0.1 : g.streak === 100 ? 0.15 : 0.2
    banner(g, g.streak + ' 连杀', '移速与暴击提升 ' + Math.round(g.comboPower * 100) + '% · 10 秒')
  }
  if (m.kind === 'siege' && --g.siege === 0) {
    g.chests.push('siege')
    g.text('围城突破')
  }
  if (m.kind === 'gold') {
    for (let i = 0; i < 15; i++)
      g.drops.push({
        x: m.x + Math.cos((i * TAU) / 15) * 40,
        y: m.y + Math.sin((i * TAU) / 15) * 40,
        gem: 1,
        coin: 0,
        xp: 0,
        pull: true,
      })
    g.particles.flare(m.x, m.y, 94, '#ffcd52')
  }
  if (g.levels.feast && (m.boss || m.elite)) {
    g.heal(g.p.hp * 0.25)
    g.charge = 0
  }
  if (g.levels.storm && g.kills % 20 === 0) {
    const t = g.nearest() || m
    g.effect('ray', { x: t.x + 45, y: t.y - 245 }, 0, '#c297ff', 0.32, { tx: t.x, ty: t.y })
    g.aoe(t, 145, g.p.atk * 5, '#c3aeff', 0.8, false)
  }
}
export function tickEvents(g, dt, travel) {
  if (g.notice) g.notice.left -= dt
  if (g.fixed) return
  if (g.elapsed >= g.nextEvent) {
    triggerEvent(g, Math.floor(g.nextEvent / 40 - 1) % 4)
    g.nextEvent += 40
  }
  if (g.chainTime <= 0) g.streak = 0
  g.still = travel > 0 ? 0 : g.still + dt
  if (g.levels.comet) {
    g.traveled += travel
    if (g.traveled >= 90) {
      g.traveled -= 90
      g.zone('fire', g, 48, g.p.atk * 0.48, 2)
    }
  }
  if (g.levels.pulse && (g.pulseTimer -= dt) <= 0) {
    g.pulseTimer = 12
    for (const b of g.drops) if (!b.supply) b.pull = true
    for (let i = 0; i < 8; i++)
      g.shot('arrow', (i * TAU) / 8, g.p.atk * 1.8, { pierce: 6, speed: 530 })
    g.particles.ring(g.x, g.y, 230, '#79dfff')
  }
}

const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
export function crystalPoints(m) {
  const cy = clamp(m.y + (m.y < 0 ? 68 : -68), -134, 134)
  return [-1, 1].map((dir) => ({ x: clamp(m.x * 0.5 + dir * 98, -134, 134), y: cy }))
}
export function summonCrystals(g, m) {
  m.summoned = true
  m.shielded = true
  m.attack = 1.5
  m.telegraph = null
  m.dash = null
  for (const point of m.ritual?.points || crystalPoints(m)) {
    const c = g.spawn('crystal')
    c.x = point.x
    c.y = point.y
    c.r = 16
    c.hp = c.max = Math.ceil(m.max * 0.049)
    c.speed = 0
    c.atk = 0
    g.particles.flare(c.x, c.y, 52, '#71ffdb')
  }
  m.ritual = null
  banner(g, '龙王汲取星能', '击碎两枚回血星晶，龙王将虚弱 6 秒')
}
export function duelBoss(g, m, dt) {
  if (m.ritual) return
  if (m.shielded) {
    const count = g.mobs.filter((c) => c.kind === 'crystal' && c.hp > 0).length
    if (!count) {
      m.shielded = false
      m.exposed = 6
      m.attack = 2
      g.particles.flare(m.x, m.y, 116, '#ffdf8f')
      banner(g, '星晶破碎', '龙王虚弱 · 受到双倍伤害')
    } else m.hp = Math.min(m.max, m.hp + count * m.max * 0.012 * dt)
  }
  if (m.exposed > 0) {
    m.exposed -= dt
    return
  }
  if (m.dash) {
    const d = m.dash,
      k = Math.min(1, dt / d.time)
    m.x += (d.x - m.x) * k
    m.y += (d.y - m.y) * k
    g.particles.emit(m.x, m.y, 0, 0, 'orb', 13, 1, '#ff715a', '#dc214d', 0.24)
    if (Math.hypot(m.x - g.x, m.y - g.y) < 43) g.hurtBy(m)
    if ((d.time -= dt) <= 0) {
      m.dash = null
      g.shake = 0.14
    }
    return
  }
  if (m.telegraph) {
    const t = m.telegraph
    if ((t.left -= dt) > 0) return
    m.telegraph = null
    if (t.type === 'rush') {
      m.dash = { x: t.x, y: t.y, time: 0.34 }
    } else {
      for (let i = 2; i <= 14; i++) {
        if (i === 8) continue
        const a = t.angle + (i * TAU) / 16
        g.hostile.push({
          x: m.x,
          y: m.y,
          vx: 85 * Math.cos(a),
          vy: 85 * Math.sin(a),
          life: 5,
          trail: new Trail(),
        })
      }
      g.particles.ring(m.x, m.y, 120, '#ff7588')
    }
    m.attack = 2.15
    return
  }
  if (m.stun > 0) return
  const d = Math.hypot(g.x - m.x, g.y - m.y),
    a = Math.atan2(g.y - m.y, g.x - m.x)
  if (d > 82) {
    m.x += Math.cos(a) * dt * 33
    m.y += Math.sin(a) * dt * 33
  }
  if (d < 43) g.hurtBy(m)
  if ((m.attack -= dt) <= 0) {
    m.volley = !m.volley
    if (m.volley) {
      const dx = Math.cos(a),
        dy = Math.sin(a)
      const reach = (pos, dir, max) =>
        Math.abs(dir) < 0.0001 ? Infinity : (Math.sign(dir) * max - pos) / dir
      const len = Math.max(0, Math.min(reach(m.x, dx, 155), reach(m.y, dy, 176)))
      m.telegraph = { type: 'rush', left: 1.1, x: m.x + dx * len, y: m.y + dy * len }
    } else m.telegraph = { type: 'stars', left: 1.15, angle: a + 0.55 }
  }
}
export function enemyShots(g, dt) {
  for (let i = g.hostile.length - 1; i >= 0; i--) {
    const b = g.hostile[i]
    b.trail.push(b.x, b.y)
    b.x += b.vx * dt
    b.y += b.vy * dt
    if (Math.hypot(b.x - g.x, b.y - g.y) < 19) {
      g.hurtBy(g.mobs.find((m) => m.boss || m.guardian))
      b.life = 0
    }
    if ((b.life -= dt) <= 0) g.hostile.splice(i, 1)
  }
}
