import { circle, hero, fit, sprite, glint, glow, label, starfield, TAU, mobArt } from './art.js'
import { xpNeed, tiers } from './data/tiers.js'
import { modes } from './roguelike.js'

export function clock(seconds) {
  return [Math.floor(seconds / 60), Math.floor(seconds % 60)]
    .map((x) => String(x).padStart(2, '0'))
    .join(':')
}
function effect(c, f) {
  const k = 1 - f.left / f.time
  c.save()
  c.translate(f.x, f.y)
  c.globalAlpha = 1 - k * k
  switch (f.type) {
    case 'label':
    case 'number':
      label(c, f.str, 0, (f.type === 'label' ? -63 : -15) - 40 * k, f.col, f.type === 'label' ? 18 : 12)
      break
    case 'ring':
      circle(c, 0, 0, f.r * k, f.col + '21')
      circle(c, 0, 0, f.r * k, f.col, 4 * (1 - k) + 0.2)
      break
    case 'burst':
      for (let i = 0; i < 7; i++)
        glint(c, Math.cos(i * 2) * k * f.r, Math.sin(i * 2) * k * f.r, 7 * (1 - k), f.col)
      break
    case 'bolt':
      sprite(c, 'wp_lightning', 0, 0, f.r * (1 + k))
      break
    case 'arc':
      c.beginPath()
      c.arc(0, 0, f.r * (0.7 + 0.3 * k), f.a - 2.36, f.a + 2.36)
      c.lineWidth = 7
      c.strokeStyle = f.col
      c.stroke()
      sprite(
        c,
        'wp_scythe',
        Math.cos(f.a - 2.36 + k * 4.72) * f.r,
        Math.sin(f.a - 2.36 + k * 4.72) * f.r,
        62,
        f.a + 1 + k * 4,
      )
      break
    case 'meteor':
      sprite(c, 'wp_flame', 30 * (1 - k), -85 * (1 - k), f.r * 1.8, 2)
      break
    case 'ray':
      c.strokeStyle = f.col
      c.lineWidth = 3
      c.beginPath()
      c.moveTo(0, 0)
      for (let i = 1; i < 7; i++)
        c.lineTo(
          ((f.tx - f.x) * i) / 7 + Math.sin(i * 13 + k) * 11,
          ((f.ty - f.y) * i) / 7 + Math.cos(i * 5) * 9,
        )
      c.lineTo(f.tx - f.x, f.ty - f.y)
      c.stroke()
      break
  }
  c.restore()
}
export function renderGame(canvas, g, joy) {
  const { c, w, h } = fit(canvas)
  const zoom = Math.min(1.35, Math.max(0.58, Math.min(w / 380, h / 575)))
  g.w = w / zoom
  g.h = h / zoom
  c.fillStyle = '#07071ca6'
  c.fillRect(0, 0, w, h)
  starfield(c, w, h, g.elapsed)
  c.scale(zoom, zoom)
  c.translate(g.w / 2 - g.x, g.h / 2 - g.y)
  for (let i = Math.floor((g.x - g.w / 2) / 90); i < (g.x + g.w / 2) / 90; i++)
    for (let j = Math.floor((g.y - g.h / 2) / 90); j < (g.y + g.h / 2) / 90; j++)
      glint(c, i * 90, j * 90, 4, '#dfc6ff69')
  for (const b of g.drops) {
    glint(c, b.x, b.y, 7, '#89ffe2')
    if (b.gem || b.coin) sprite(c, b.gem ? 'ui_gem' : 'ui_dust', b.x + 6, b.y + 4, 15)
  }
  for (const z of g.zones) {
    if (z.kind === 'gravity') sprite(c, 'wp_orb', z.x, z.y, z.r * 2, g.elapsed * 3, 0.79)
    else {
      circle(c, z.x, z.y, z.r, '#ff925026')
      circle(c, z.x, z.y, z.r, '#ffa98486', 1)
    }
  }
  for (const m of g.mobs) {
    if (m.elite) glow(c, m.x, m.y, m.r * 2, '#ff6766')
    else if (m.i === 1 || m.boss) glow(c, m.x, m.y, m.r * 1.75, '#b488ffa1')
    if (m.aim) {
      circle(c, m.aim.x, m.aim.y, 73, '#ff363653')
      circle(c, m.aim.x, m.aim.y, 73, '#ff516f', 2)
    }
    if (m.stun > 0) glint(c, m.x, m.y - m.r, 8, '#ffe96b')
    sprite(
      c,
      m.boss ? 'mob_boss' : mobArt[m.i],
      m.x,
      m.y,
      m.r * (m.boss ? 3.35 : 2.85),
      0.08 * Math.sin(g.elapsed * 6 + m.x),
      m.hit > 0 ? 0.58 : 1,
    )
    if (m.elite || m.boss) {
      c.fillStyle = '#200e30'
      c.fillRect(m.x - m.r, m.y - m.r - 10, m.r * 2, 5)
      c.fillStyle = '#ff6e8d'
      c.fillRect(m.x - m.r, m.y - m.r - 10, (m.r * 2 * m.hp) / m.max, 5)
    }
  }
  if (g.ult > 0 || g.shield > 0) {
    glow(c, g.x, g.y, 94, '#cc87ff')
    circle(c, g.x, g.y, 42, '#ffe99d', 2)
  }
  if (g.ult > 0) circle(c, g.x, g.y, 40 + (g.ult % 1) * 130, '#f3d6ff99', 2)
  for (const b of g.shots) {
    if (b.key === 'wp_moon' || b.key === 'wp_flame')
      sprite(c, b.key, b.x, b.y, 3 * b.r, b.key === 'wp_moon' ? g.elapsed * 9 : b.a)
    else {
      c.save()
      c.translate(b.x, b.y)
      c.rotate(b.a)
      c.fillStyle = b.key === 'fire' ? '#ff873d' : b.key === 'arrow' ? '#ffce79' : '#d695ff'
      c.beginPath()
      c.moveTo(-30, 0)
      c.lineTo(0, -4)
      c.lineTo(b.r, 0)
      c.lineTo(0, 4)
      c.fill()
      glint(c, 0, 0, b.r, 'white')
      c.restore()
    }
  }
  for (const pos of g.blades()) {
    const a = Math.atan2(pos.y - g.y, pos.x - g.x) + 1.57
    if (g.levels.wp_sword === 5) {
      for (const n of [1, 2])
        sprite(
          c,
          'wp_sword',
          pos.x - Math.cos(a) * n * 11,
          pos.y - Math.sin(a) * n * 11,
          52,
          a - 0.1 * n,
          0.32 / n,
        )
    }
    sprite(c, 'wp_sword', pos.x, pos.y, 52, a)
  }
  hero(
    c,
    g.tier,
    g.x,
    g.y + Math.sin(g.elapsed * 5) * 2,
    64 * g.scale,
    g.elapsed,
    g.tier === 1
      ? g.ult > 0
        ? 'hero_awaken'
        : g.hurt > 0
          ? 'hero_hurt'
          : g.cast > 0
            ? 'hero_cast'
            : null
      : null,
  )
  g.s.petTeam.forEach((id, i) => {
    const a = g.elapsed * 1.6 + i * Math.PI,
      cat = id === 'pet_cat' && g.cat?.left > 0
    const r = id === 'pet_fatfish' ? 50 + Math.max(0, (g.cd[id] || 0) - 7.5) * 160 : 49
    sprite(c, id, cat ? g.cat.x : g.x + Math.cos(a) * r, cat ? g.cat.y : g.y + Math.sin(a) * r, 39)
  })
  for (const f of g.fx) effect(c, f)
  c.translate(g.x - g.w / 2, g.y - g.h / 2)
  c.scale(1 / zoom, 1 / zoom)
  if (g.flash > 0) {
    c.fillStyle = 'rgba(255,230,255,' + g.flash * 0.7 + ')'
    c.fillRect(0, 0, w, h)
  }
  if (joy) {
    circle(c, joy.x, joy.y, 45, '#efe1ff55')
    circle(c, joy.x, joy.y, 45, '#ffe6b9', 1)
    circle(c, joy.x + joy.dx, joy.y + joy.dy, 19, '#ffffffe0')
  }
}
export function hud(g) {
  const boss = g.mobs.find((m) => m.boss)
  return (
    '<div class="row"><b>' +
    modes[g.mode] +
    '</b><strong>' +
    clock(g.duel ? Math.ceil(30 - g.elapsed) : g.elapsed) +
    '</strong><b>' +
    (g.duel ? tiers[g.tier - 1].name : '击杀 ' + g.kills) +
    '</b></div>' +
    '<div class="bar"><i style="width:' +
    (100 * g.hp) / g.p.hp +
    '%"></i><span>生命 ' +
    Math.ceil(g.hp) +
    ' / ' +
    g.p.hp +
    (g.shield > 0 ? '　护盾 ' + Math.ceil(g.shield) : '') +
    '</span></div>' +
    (g.duel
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
    (boss
      ? '<div class="bar boss"><i style="width:' +
        (100 * boss.hp) / boss.max +
        '%"></i><span>深渊星龙王 · ' +
        Math.ceil(boss.hp) +
        '</span></div>'
      : '')
  )
}
