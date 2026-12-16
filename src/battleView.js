import { grades, rank } from './campaign.js'
import { supplyNames } from './encounters.js'
import { circle, hero, fit, sprite, glint, glow, label, deepSpace, TAU, mobArt } from './art.js'
import { xpNeed, tiers } from './data/tiers.js'
import { modes } from './roguelike.js'

export function clock(seconds) {
  return [Math.floor(seconds / 60), Math.floor(seconds % 60)]
    .map((x) => String(x).padStart(2, '0'))
    .join(':')
}
const dash = [10, 6, 2, 6]
function field(c, x, y, r, t, color) {
  c.save()
  c.translate(x, y)
  c.globalCompositeOperation = 'lighter'
  const field = c.createRadialGradient(0, 0, 0, 0, 0, r)
  field.addColorStop(0, color + '43')
  field.addColorStop(0.64, color + '0d')
  field.addColorStop(0.94, color + '33')
  field.addColorStop(1, color + '00')
  circle(c, 0, 0, r, field)
  c.rotate(t * 0.66)
  c.setLineDash(dash)
  circle(c, 0, 0, r * 0.94, color + 'bd', 1.45)
  c.rotate(-t * 1.23)
  circle(c, 0, 0, r * 0.8, color + '80', 0.85)
  c.setLineDash([])
  for (let i = 0; i < 8; i++) {
    c.rotate(TAU / 8)
    c.beginPath()
    c.moveTo(-4, r * 0.89)
    c.lineTo(0, r * 0.97)
    c.lineTo(4, r * 0.89)
    c.lineTo(0, r * 0.81)
    c.closePath()
    c.lineWidth = 0.85
    c.strokeStyle = color
    c.stroke()
    if (i % 2 === 0) glint(c, 0, r * 0.89, 4, '#fff4d4')
  }
  c.restore()
}
function radiant(c, id, x, y, size, rot, color, alpha = 1) {
  c.save()
  c.globalCompositeOperation = 'lighter'
  c.globalAlpha *= alpha
  glow(c, x, y, size * 0.66, color)
  sprite(c, id, x, y, size, rot)
  c.restore()
}
function effect(c, f) {
  const k = 1 - f.left / f.time
  c.save()
  c.translate(f.x, f.y)
  c.globalAlpha = 1 - k * k
  switch (f.type) {
    case 'label':
    case 'number': {
      c.translate(0, (f.type === 'label' ? -63 : -15) - 40 * k)
      if (f.crit) {
        const scale = 1 - Math.exp(-8 * k) * Math.cos(18 * k)
        c.scale(scale, scale)
      }
      label(c, f.str, 0, 0, f.col, f.type === 'label' || f.crit ? 18 : 12)
      break
    }
    case 'bolt':
      radiant(c, 'wp_lightning', 0, 0, f.r * (1 + k), k * 0.4, '#8d52ff4d')
      break
    case 'arc': {
      c.globalCompositeOperation = 'lighter'
      const head = f.a - 2.36 + 4.72 * k
      const sweep = Math.min(3.45, 4.72 * k + 0.13)
      c.lineCap = 'round'
      for (let i = 0; i < 34; i++) {
        const v = (i + 1) / 34
        c.globalAlpha = (1 - k * k) * v * v
        c.beginPath()
        c.arc(0, 0, f.r, head - sweep * (1 - i / 34), head - sweep * (1 - v) + 0.006)
        c.lineWidth = 0.3 + v * v * 11
        c.strokeStyle = '#b572f0'
        c.stroke()
        c.lineWidth = 0.4 + v * 3
        c.strokeStyle = '#fff1cd'
        c.stroke()
      }
      sprite(c, 'wp_scythe', Math.cos(head) * f.r, Math.sin(head) * f.r, 59, head + 1)
      break
    }
    case 'ray': {
      c.globalCompositeOperation = 'lighter'
      c.lineJoin = 'round'
      c.lineCap = 'round'
      const dx = f.tx - f.x,
        dy = f.ty - f.y
      c.beginPath()
      c.moveTo(0, 0)
      for (let i = 1; i < 8; i++)
        c.lineTo(
          (dx * i) / 8 + Math.sin(i * 14 + k * 16) * 8,
          (dy * i) / 8 + Math.cos(i * 4 + k * 28) * 9,
        )
      c.lineTo(dx, dy)
      c.strokeStyle = '#a062ff99'
      c.lineWidth = 7
      c.stroke()
      c.strokeStyle = '#ffffff'
      c.lineWidth = 2
      c.stroke()
      glint(c, dx, dy, 13, '#faf1ff')
      break
    }
  }
  c.restore()
}
function telegraph(c, m, t) {
  const a = m.telegraph
  if (!a) return
  c.save()
  c.translate(m.x, m.y)
  c.strokeStyle = '#ff4964'
  if (a.type === 'rush') {
    const dx = a.x - m.x,
      dy = a.y - m.y,
      d = Math.hypot(dx, dy)
    c.rotate(Math.atan2(dy, dx))
    c.fillStyle = '#f32a454f'
    c.fillRect(0, -43, d, 86)
    circle(c, d, 0, 43, '#e31e4345')
    c.lineWidth = 1.6
    c.beginPath()
    c.moveTo(0, -43)
    c.lineTo(d, -43)
    c.arc(d, 0, 43, -Math.PI / 2, Math.PI / 2)
    c.lineTo(0, 43)
    c.stroke()
    c.strokeStyle = '#ff847e'
    c.lineWidth = 3
    for (let i = (t * 85) % 37; i < d; i += 37) {
      c.beginPath()
      c.moveTo(i - 9, -11)
      c.lineTo(i, 0)
      c.lineTo(i - 9, 11)
      c.stroke()
    }
  } else {
    c.rotate(a.angle)
    for (let i = 0; i < 16; i++) {
      const gap = i === 0 || i === 1 || i === 15 || i === 8
      c.fillStyle = gap ? '#7bedbc40' : '#ff718d40'
      c.fillRect(48, -1, 125, 2)
      if (!gap) glint(c, 70, 0, 9, '#ff687c')
      c.rotate(TAU / 16)
    }
  }
  c.restore()
}
function drawEnemy(c, m, t, boss) {
  const size = m.r * (m.boss ? 3.35 : 2.85),
    rot = 0.08 * Math.sin(t * 6 + m.x)
  const key = m.art || (m.boss ? 'mob_boss' : m.kind === 'crystal' ? 'crystal' : mobArt[m.i])
  if (m.kind === 'crystal') {
    if (boss && boss.shielded) {
      c.save()
      c.strokeStyle = '#62ffc8ad'
      c.lineWidth = 3
      c.beginPath()
      c.moveTo(m.x, m.y)
      c.lineTo(boss.x, boss.y)
      c.stroke()
      const f = (t * 1.8) % 1
      glint(c, m.x + (boss.x - m.x) * f, m.y + (boss.y - m.y) * f, 8, '#b9ffde')
      c.restore()
    }
    field(c, m.x, m.y, 33, t, m.amplifier ? '#ffbf57' : '#45ffd3')
    glow(c, m.x, m.y, 36, m.amplifier ? '#ffb344' : '#34ffa6')
    if (m.amplifier) label(c, '增幅', m.x, m.y - 41, '#ffd573', 13)
  } else if (m.kind === 'gold' || m.kind === 'siege') {
    circle(c, m.x, m.y, m.r + 4, '#ffcf72', 1.4)
    if (m.kind === 'gold') {
      glow(c, m.x, m.y, 42, '#ffc400cc')
      label(c, '黄金史莱姆', m.x, m.y - 35, '#ffde64', 12)
    }
  } else if (m.elite) glow(c, m.x, m.y, m.r * 2, '#ff6766')
  else if (m.i === 1 || m.boss) glow(c, m.x, m.y, m.r * 1.75, '#b488ffa1')
  if (m.aim) {
    field(c, m.aim.x, m.aim.y, 76, t * 3, '#ff264e')
    if (m.guardian) circle(c, m.aim.x, m.aim.y, Math.max(2, (74 * m.aim.left) / 0.9), '#ffb1a0', 2)
  }
  sprite(c, m.kind === 'gold' ? 'gold' : key, m.x, m.y, size, rot)
  if (m.hit > 0) sprite(c, key + '_hit', m.x, m.y, size, rot, Math.min(0.91, m.hit * 10))
  if (m.stun > 0) glint(c, m.x, m.y - m.r, 8, '#ffe96b')
  if (m.seal || m.elite || m.boss || m.kind === 'crystal' || m.kind === 'gold') {
    c.fillStyle = '#200e30'
    c.fillRect(m.x - m.r, m.y - m.r - 10, m.r * 2, 5)
    c.fillStyle = m.kind === 'crystal' ? '#62ffcb' : m.kind === 'gold' ? '#ffdf74' : '#ff6e8d'
    c.fillRect(m.x - m.r, m.y - m.r - 10, (m.r * 2 * Math.max(0, m.hp)) / m.max, 5)
  }
}
const supplyIcons = { heal: 'ui_armor', magnet: 'ui_gem', bomb: 'wp_orb' }
const shotColors = {
  fire: '#ff9243',
  arrow: '#ffdc72',
  wp_flame: '#ff739f',
  wp_moon: '#dba2ff',
  spike: '#77ffd4',
}
function focusRing(c, g) {
  const q = g.pursuit,
    m = g.markTarget()
  if (!m || g.down > 0 || q.next > g.elapsed) return
  const r = Math.max(23 / g.camera.scale, m.r + 9),
    cue = g.onBeat
  const delta = Math.max(0, (1.77 - g.beat) / 1.77)
  c.save()
  c.translate(m.x, m.y)
  c.shadowBlur = 3
  c.shadowColor = '#281435'
  circle(c, 0, 0, r, '#351739b0', 4)
  circle(c, 0, 0, r, cue ? '#fff9bd' : '#ffda81dd', cue ? 3 : 1.5)
  c.globalAlpha = cue ? 1 : 0.72
  circle(c, 0, 0, r + delta * 28, '#fff9dc', 1.4)
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2)
    glint(c, 0, r, cue ? 9 : 5, cue ? '#fff4b6' : '#ffd561')
  }
  c.globalAlpha = 1
  for (let j = -1; j <= 1; j++) {
    const active = g.elapsed - q.last < 4.8 && j + 1 < q.chain % 3
    circle(c, j * 10, r + 10, 3.7, '#33143c')
    circle(c, j * 10, r + 10, 2.6, active ? '#ffdc72' : '#fff5dc88')
  }
  if (cue || m.seal)
    label(
      c,
      m.telegraph || m.aim ? '打断！' : m.seal ? (cue ? '破印！' : '星印') : '追击！',
      0,
      -r - 17,
      '#fff39d',
      14,
    )
  c.restore()
}
export function renderGame(canvas, g, joy) {
  const { c, w, h } = fit(canvas),
    t = g.elapsed
  if (!w || !h) return
  const zoom = g.fixed
    ? Math.min(1.5, w / 404, h / 555)
    : Math.min(1.35, Math.max(0.47, Math.min(w / 380, h / 575)))
  g.w = w / zoom
  g.h = h / zoom
  deepSpace(c, w, h, g, zoom)
  c.save()
  const reduced = document.documentElement.classList.contains('quiet')
  const shake = reduced ? 0 : g.shake * 17
  const cx = w / 2 + Math.sin(180 * t) * shake,
    cy = h * (g.fixed ? 0.55 : 0.5) + Math.cos(204 * t) * shake
  g.camera = {
    x: cx - (g.fixed ? 0 : g.x * zoom),
    y: cy - (g.fixed ? 0 : g.y * zoom),
    scale: zoom,
    w,
    h,
    top: Math.min(80, h * 0.16),
  }
  c.translate(cx, cy)
  c.scale(zoom, zoom)
  if (!g.fixed) c.translate(-g.x, -g.y)
  else {
    c.strokeStyle = '#ecc1ff48'
    c.lineWidth = 1.5
    c.strokeRect(-175, -205, 350, 410)
    c.save()
    c.translate(0, 0)
    c.rotate(t * 0.07)
    circle(c, 0, 0, 156, '#edcbfd1e', 1)
    for (let i = 0; i < 12; i++) {
      c.rotate(TAU / 12)
      glint(c, 0, 156, 6, '#edcbfd64')
    }
    c.restore()
  }
  for (const b of g.drops) {
    if (b.supply) {
      field(c, b.x, b.y, 30, t, '#ffdf70')
      sprite(c, supplyIcons[b.supply], b.x, b.y, 31)
      label(c, supplyNames[b.supply], b.x, b.y - 29, '#ffdf93', 12)
    } else {
      glint(c, b.x, b.y, 6, '#89ffe2')
      if (b.gem || b.coin) sprite(c, b.gem ? 'ui_gem' : 'ui_dust', b.x + 6, b.y + 4, 15)
    }
  }
  for (const z of g.zones) {
    c.save()
    c.globalAlpha = Math.min(1, z.left * 3)
    field(c, z.x, z.y, z.r, t, z.kind === 'gravity' ? '#bb71ff' : '#ff8437')
    if (z.kind === 'gravity') radiant(c, 'wp_orb', z.x, z.y, z.r * 1.45, t * 2, '#8919ef43', 0.64)
    c.restore()
  }
  if (g.parry > 0) {
    field(c, g.x, g.y, 63, t * 4, '#ffd152')
    circle(c, g.x, g.y, 47, '#eac1ff', 3)
    glow(c, g.x, g.y, 62, '#cb96ff77')
  }
  if (g.ult > 0 || g.shield > 0 || g.rage > 0)
    field(c, g.x, g.y, g.ult > 0 ? 107 : 54, t * 1.6, g.rage > 0 ? '#ff714b' : '#ffd886')
  if (g.slow > 0 || g.petGlow > 0)
    field(c, g.x, g.y, g.petGlow > 0 ? 165 : 188, -t, g.petGlow > 0 ? '#57ffc1' : '#88dfff')
  const boss = g.mobs.find((m) => m.boss || m.guardian)
  if (boss) telegraph(c, boss, t)
  if (boss?.ritual)
    for (const point of boss.ritual.points) {
      field(c, point.x, point.y, 24 + boss.ritual.left * 26, t * 4, '#52ffbc')
      glint(c, point.x, point.y, 18 * (1 - boss.ritual.left), '#84ffda')
    }
  for (const m of g.mobs) drawEnemy(c, m, t, boss)
  for (const b of g.shots) {
    const col = shotColors[b.key] || '#e2a5ff'
    b.trail.draw(c, b.x, b.y, col, Math.min(12, b.r))
    if (b.key === 'wp_moon') sprite(c, b.key, b.x, b.y, 3 * b.r, t * 9)
    else if (b.key === 'wp_flame') radiant(c, b.key, b.x, b.y, 3.1 * b.r, b.a, '#ff437747')
    else {
      c.save()
      c.translate(b.x, b.y)
      c.rotate(b.a)
      c.globalCompositeOperation = 'lighter'
      glow(c, 0, 0, 14, col + '77')
      c.fillStyle = col
      c.beginPath()
      c.moveTo(-16, 0)
      c.lineTo(0, -3)
      c.lineTo(b.r, 0)
      c.lineTo(0, 3)
      c.fill()
      glint(c, 0, 0, b.r * 0.78, '#fffaee')
      c.restore()
    }
  }
  const blades = g.blades()
  for (let i = 0; i < blades.length; i++) {
    const pos = blades[i],
      a = Math.atan2(pos.y - g.y, pos.x - g.x),
      r = Math.hypot(pos.x - g.x, pos.y - g.y)
    c.save()
    c.globalCompositeOperation = 'lighter'
    for (let n = 0; n < 3; n++) {
      c.strokeStyle = ['#cb9aff87', '#bc82ff51', '#bc82ff26'][n]
      c.lineWidth = 3 - n
      c.beginPath()
      c.arc(g.x, g.y, r, a - (n + 1) * 0.17, a)
      c.stroke()
    }
    c.restore()
    g.swordTrails[i].draw(c, pos.x, pos.y, '#d29eff', 6)
    sprite(c, 'wp_sword', pos.x, pos.y, 52, a + Math.PI)
  }
  hero(
    c,
    g.tier,
    g.x,
    g.y + Math.sin(t * 5) * 2,
    77 * g.scale,
    t,
    g.tier !== 1
      ? null
      : g.ult > 0
        ? 'hero_awaken'
        : g.hurt > 0
          ? 'hero_hurt'
          : g.cast > 0
            ? 'hero_cast'
            : null,
  )
  for (let i = 0; i < g.s.petTeam.length; i++) {
    const id = g.s.petTeam[i],
      a = t * 1.6 + (i * TAU) / g.s.petTeam.length,
      cat = id === 'pet_cat' && g.cat?.left > 0
    const r = id === 'pet_fatfish' ? 50 + Math.max(0, (g.cd[id] || 0) - 7.5) * 160 : 49
    sprite(c, id, cat ? g.cat.x : g.x + Math.cos(a) * r, cat ? g.cat.y : g.y + Math.sin(a) * r, 39)
  }
  for (const m of g.meteors) {
    const f = m.left / 0.34
    radiant(c, 'wp_flame', m.x + 52 * f, m.y - 178 * f, m.r * 1.65, 1.86, '#ff6f314d')
    circle(c, m.x, m.y, 10, '#ffce8699', 1)
  }
  focusRing(c, g)
  g.particles.draw(c)
  for (const f of g.fx) effect(c, f)
  for (const b of g.hostile) {
    b.trail.draw(c, b.x, b.y, '#ff4060', 7)
    glow(c, b.x, b.y, 18, '#ff163d')
    circle(c, b.x, b.y, 7, '#ed194d')
    glint(c, b.x, b.y, 8, '#fff5cf')
  }
  c.restore()
  if (!reduced && g.flash > 0) {
    c.save()
    c.globalCompositeOperation = 'lighter'
    c.globalAlpha = Math.min(0.58, g.flash)
    glow(c, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.8, '#ffdeff')
    c.restore()
  }
  if (joy?.drag) {
    circle(c, joy.x, joy.y, 45, '#efe1ff55')
    circle(c, joy.x, joy.y, 45, '#ffe6b9', 1)
    circle(c, joy.x + joy.dx, joy.y + joy.dy, 19, '#ffffffe0')
  }
}
function battleStatus(g, boss) {
  const buffs = []
  if (boss?.parryWeak > 0) buffs.push('易伤 +50%')
  if (g.amplify > 0) buffs.push('增幅 +60% · ' + Math.ceil(g.amplify) + 's')
  if (g.critTime > 0) buffs.push('必定暴击')
  if (g.bloodTime > 0) buffs.push('嗜血加速')
  if (g.streak >= 5) buffs.push(g.streak + ' 连杀')
  if (g.comboBuff > 0) buffs.push('连杀增益 ' + Math.ceil(g.comboBuff) + 's')
  if (g.frenzy > 0) buffs.push('狂热 ' + Math.ceil(g.frenzy) + 's')
  if (g.levels.turret && g.still >= 1) buffs.push('炮台')
  if (g.siege) buffs.push('围城余 ' + g.siege)
  if (boss?.shielded) buffs.push('优先击碎回血星晶')
  if (boss?.exposed > 0) buffs.push('龙王易伤 ' + Math.ceil(boss.exposed) + 's')
  const alert = boss?.telegraph
  const info = g.notice?.left > 0 ? g.notice : null
  return (
    (buffs.length ? '<div class="buffs">' + buffs.join(' · ') + '</div>' : '') +
    (alert
      ? '<div class="notice danger-alert">' +
        (alert.type === 'rush' ? '冲锋 · 离开红线' : '星弹 · 穿过绿色缺口') +
        '</div>'
      : info
        ? '<div class="notice">' + info.name + '<small>' + info.tip + '</small></div>'
        : '')
  )
}
export function hud(g) {
  const boss = g.mobs.find((m) => m.boss || m.guardian)
  return (
    '<div class="row"><b>' +
    (modes[g.mode] + (g.round?.number ? ' ' + g.round.number : '')) +
    '</b><strong>' +
    clock(
      g.adventure
        ? Math.max(0, Math.ceil(g.limit - g.elapsed))
        : g.duel
          ? Math.ceil(30 - g.elapsed)
          : g.elapsed,
    ) +
    '</strong><b>' +
    (g.raid
      ? '评级 ' + grades[rank(g.totalDamage)]
      : g.duel
        ? tiers[g.tier - 1].name
        : '击杀 ' + g.kills + (g.speedFloor ? '/60' : '')) +
    '</b></div>' +
    '<div class="bar"><i style="width:' +
    (100 * g.hp) / g.p.hp +
    '%"></i><span>生命 ' +
    Math.ceil(g.hp) +
    ' / ' +
    g.p.hp +
    (g.shield > 0 ? '　护盾 ' + Math.ceil(g.shield) : '') +
    '</span></div>' +
    (g.fixed
      ? ''
      : '<div class="bar xp"><i style="width:' +
        Math.min(100, (100 * g.xp) / xpNeed(g.lv)) +
        '%"></i><span>Lv.' +
        g.lv +
        '　' +
        tiers[g.tier - 1].name +
        '　' +
        g.scale.toFixed(2) +
        '×</span></div>') +
    (g.raid
      ? '<div class="raid-score">总伤害　' +
        Math.floor(g.totalDamage).toLocaleString('en-US') +
        '</div>'
      : boss
        ? '<div class="bar boss"><i style="width:' +
          (100 * boss.hp) / boss.max +
          '%"></i><span>' +
          (boss.art === 'mob_boss_void' ? '虚空吞星巨鲲' : boss.boss ? '深渊星龙王' : '守关精英') +
          ' · ' +
          Math.ceil(boss.hp) +
          '</span></div>'
        : '') +
    battleStatus(g, boss)
  )
}
