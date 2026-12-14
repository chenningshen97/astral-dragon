import { tiers } from './data/tiers.js'
import { weapons } from './data/weapons.js'
import { pets } from './data/pets.js'
import { patrolLoot, bump } from './save.js'
import { stats } from './data/items.js'

export const images = {}
export const TAU = Math.PI * 2
export const mobArt = ['mob_slime', 'mob_bat', 'mob_eye']
export function artKey(n) {
  const possible = [...tiers.slice(n - 1), ...tiers.slice(0, n - 1).reverse()]
  return possible.find((x) => images[x.art])?.art || 'hero_run'
}
export function loadImages() {
  const keys = [
    ...tiers.map((t) => t.art),
    ...weapons.map((w) => w.id),
    ...pets.map((p) => p.id),
    ...mobArt,
    'mob_boss',
    'hero_cast',
    'hero_hurt',
    'hero_awaken',
    'ui_gem',
    'ui_dust',
    'ui_chest',
  ]
  return Promise.all(
    keys.map(
      (key) =>
        new Promise((resolve) => {
          const im = new Image()
          im.onload = () => {
            images[key] = im
            resolve()
          }
          im.onerror = () => resolve()
          im.src = './assets/' + key + '.webp'
        }),
    ),
  )
}
export function fit(canvas) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    d = Math.min(window.devicePixelRatio || 1, 2)
  if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
    canvas.width = Math.round(w * d)
    canvas.height = Math.round(h * d)
  }
  const c = canvas.getContext('2d')
  c.setTransform(d, 0, 0, d, 0, 0)
  c.clearRect(0, 0, w, h)
  return { c, w, h }
}
export function sprite(c, key, x, y, size, rot = 0, opacity = 1) {
  const im = images[key]
  if (!im) return
  c.save()
  c.translate(x, y)
  if (rot) c.rotate(rot)
  c.globalAlpha *= opacity
  c.drawImage(im, -size / 2, -size / 2, size, size)
  c.restore()
}
export function circle(c, x, y, r, color, line = 0) {
  c.beginPath()
  c.arc(x, y, Math.max(0, r), 0, TAU)
  if (line) {
    c.strokeStyle = color
    c.lineWidth = line
    c.stroke()
  } else {
    c.fillStyle = color
    c.fill()
  }
}
export function label(c, str, x, y, col = '#fff4b4', size = 15) {
  c.font = 'bold ' + size + 'px sans-serif'
  c.lineWidth = 3
  c.textAlign = 'center'
  c.strokeStyle = '#271041c9'
  c.strokeText(str, x, y)
  c.fillStyle = col
  c.fillText(str, x, y)
}
export function glint(c, x, y, r, col) {
  c.fillStyle = col
  c.beginPath()
  c.moveTo(x, y - r)
  for (const [a, b, d, e] of [
    [0.1, -0.1, 0.72, 0],
    [0.1, 0.1, 0, 1],
    [-0.1, 0.1, -0.72, 0],
    [-0.1, -0.1, 0, -1],
  ])
    c.quadraticCurveTo(x + r * a, y + r * b, x + r * d, y + r * e)
  c.fill()
}
export function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, 'transparent')
  circle(c, x, y, r, g)
}
function halo(c, x, y, r, t, scale = 1) {
  c.save()
  c.translate(x, y)
  c.scale(1, scale)
  c.rotate(t * 0.13)
  circle(c, 0, 0, r, '#f7ce9285', 1)
  circle(c, 0, 0, r * 0.95, '#fedbff88', 1)
  circle(c, 0, 0, r * 0.77, '#ecc7ff99', 1)
  for (let i = 0; i < 72; i++) {
    c.rotate(TAU / 72)
    c.fillStyle = '#ffe7b5ae'
    c.fillRect(0, r * 0.95, 1, i % 3 ? 2 : 6)
    if (i % 9 === 0) {
      c.strokeStyle = '#ffe7b5a8'
      c.lineWidth = 1
      c.beginPath()
      c.moveTo(0, r * 0.95)
      c.lineTo(-r * 0.67, r * 0.67)
      c.stroke()
      glint(c, 0, r, r * 0.08, '#fff1c4')
    }
  }
  c.restore()
}
export function hero(c, n, x, y, size, t, special = null) {
  const key = artKey(n)
  if (key !== tiers[n - 1].art || n === 8) {
    halo(c, x, y, size * (0.34 + 0.02 * n), t * n * 0.4)
    if (key !== tiers[n - 1].art)
      for (const dir of [-1, 1]) sprite(c, key, x + dir * size * 0.14, y, size, dir * 0.28, 0.22)
    for (let j = 0; j < n; j++)
      glint(
        c,
        x + (j - (n - 1) / 2) * size * 0.058,
        y - size * (0.38 + Math.sin(t + j) * 0.035),
        size * 0.055,
        '#ffcc63',
      )
  }
  sprite(c, special || key, x, y, size)
}
const sparks = Array.from({ length: 95 }, () => [Math.random(), Math.random(), Math.random()])
export function starfield(c, w, h, t) {
  for (const [a, b, v] of sparks) {
    const y = (b * h + h - ((t * (6 + v * 6)) % h)) % h
    glint(c, w * a, y, 1 + v * 4, 'rgba(255,237,202,' + (0.5 + 0.4 * Math.sin(t * 2 + a * 19)) + ')')
  }
}
// Patrol runs on visible time only. The save layer accounts for hidden time.
export function patrol(canvas, s, onDrop) {
  let last = -1,
    index = 0,
    afterKill = -1,
    mob = 0,
    hp = 1,
    prevHit = 0,
    loot,
    petAt = {}
  return function draw(t) {
    const { c, w, h } = fit(canvas),
      x = w / 2,
      y = h * 0.475 + Math.sin(t * 2) * 4
    const narrow = w < 600,
      size = Math.min(h * 0.84, w * 0.585, 360) * (1 + 0.025 * (s.tier - 1))
    starfield(c, w, h, t)
    const r = Math.min(size * 0.51, h * 0.42),
      spread = Math.min(w * 0.282, r * 1.56)
    glow(c, x, y, r * 1.6, '#e79aff99')
    halo(c, x, y, r * 0.88, t)
    halo(c, x, Math.min(h * 0.88, h * 0.47 + size * 0.5), r * 1.14, -t * 1.5, 0.18)
    glow(c, x, Math.min(h * 0.88, h * 0.47 + size * 0.5), r * 0.61, '#bda0ff80')
    const mx = x + spread * (0.94 + 0.06 * Math.cos(t)),
      my = (narrow ? Math.max(39, h * 0.48 - size * 0.46) : h * 0.48) + Math.sin(t * 2.5) * 6
    const enemySize = Math.min(narrow ? 60 : 89, size * 0.34)
    const now = t - afterKill
    if (now > 0.85) {
      sprite(c, mobArt[mob], mx, my, enemySize, Math.sin(t * 3) * 0.09)
      const width = enemySize * 0.56
      c.fillStyle = '#190621a6'
      c.fillRect(mx - width / 2, my + enemySize * 0.48, width, 4)
      c.fillStyle = '#ff779f'
      c.fillRect(mx - width / 2, my + enemySize * 0.48, width * hp, 3)
    } else if (loot) {
      label(c, '修为 +' + loot.exp, mx, my - now * 25, '#cbb7ff', w < 600 ? 11 : 15)
      label(c, '星尘 +' + loot.stardust, mx, my + 18 - now * 25, '#ffde82', w < 600 ? 11 : 15)
    }
    const actors = [...s.escort, ...s.petTeam],
      pts = actors.map((key, i) => {
        const a = t * 0.7 + (i * TAU) / actors.length
        const pos = { x: x + Math.cos(a) * size * 0.5, y: y + Math.sin(a) * size * 0.28, key }
        if (narrow) {
          pos.x = x + Math.cos(a) * Math.min(size * 0.5, w * 0.285)
          pos.y = y + Math.sin(a) * Math.min(size * 0.48, h * 0.32)
        }
        if (actors.length === 1) {
          pos.x = x - size * 0.51 + Math.sin(t) * size * 0.05
          pos.y = y + Math.cos(t) * size * 0.18
        }
        return pos
      })
    if (last < 0) last = t
    if (t - last >= 0.96 && now > 0.85 && pts.length) {
      last = t
      index = (index + 1) % pts.length
      const p = stats(s),
        src = pts[index].key
      const bonus = s.weapons[src] || s.pets[src] || 1
      const ref = s.refines[src]
      const amp = ref?.type === 0 ? 1 + ref.value / 100 : 1
      const damage = Math.round(
        p.atk * p.dmg * amp * (0.8 + bonus * 0.2) * (Math.random() < p.crit ? p.critDmg : 1),
      )
      prevHit = damage
      hp = Math.max(0, hp - Math.max(0.25, damage / (180 * 2.15 ** (s.tier - 1))))
      if (hp <= 0) {
        loot = patrolLoot(s.tier)
        s.exp += loot.exp
        s.stardust += loot.stardust
        if (Math.random() < 0.025 * p.drop) s.crystals++
        bump(s, 'patrol')
        onDrop()
        hp = 1
        afterKill = t
        mob = (mob + 1) % 3
      }
    }
    const since = t - last
    if (since < 0.34 && pts[index]) {
      const pos = pts[index],
        f = since / 0.34
      c.save()
      c.globalAlpha = 1 - f
      c.strokeStyle = '#ffd9ff'
      c.shadowBlur = 10
      c.shadowColor = '#ff8dfb'
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(pos.x, pos.y)
      c.quadraticCurveTo(x, y - size * 0.47, mx, my)
      c.stroke()
      glint(c, mx, my, enemySize * 0.6 * f, '#ffe6ab')
      c.restore()
    }
    if (since < 0.76 && prevHit && now > 0.85)
      label(c, '−' + prevHit, mx, my - enemySize * 0.42 - since * 20, '#fff1a6', 14)
    hero(c, s.tier, x, y, size, t)
    pts.forEach(({ x: px, y: py, key }) => {
      const p = pets.find((z) => z.id === key)
      if (p) {
        petAt[key] ??= t
        if (t - petAt[key] > p.cd) petAt[key] = t
        const f = t - petAt[key]
        if (f < 0.55) {
          if (key === 'pet_cat' || key === 'pet_fatfish')
            px += (mx - px) * Math.sin((f / 0.55) * Math.PI)
          if (key === 'pet_owl') circle(c, mx, my, enemySize * f * 2, '#9adeff', 2)
          if (key === 'pet_fatfish') circle(c, x, y, r * f, '#7affd9', 2)
          if (key === 'pet_phoenix')
            for (let i = 0; i < 6; i++) glint(c, mx + (i - 2) * 15, my - h * 0.5 + f * h, 12, '#ffbf59')
          if (key === 'pet_dragonlet') sprite(c, 'wp_flame', (mx + px) / 2, my, enemySize)
          if (key === 'pet_starfox')
            for (let i = -1; i <= 1; i++)
              circle(c, px + (mx - px) * f * 1.8, py + (my - py) * f * 1.8 + i * 8, 4, '#ff9bec')
        }
      }
      sprite(
        c,
        key,
        px,
        py,
        size * (p ? 0.285 : 0.26) * (actors.length >= 3 ? 0.78 : 1),
        Math.sin(t * 2) * 0.15,
      )
    })
  }
}
