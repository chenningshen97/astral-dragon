import { pose, frameTime } from './motion.js'
import { ParticlePool } from './particles.js'
import { tiers, baseScale } from './data/tiers.js'
import { weapons } from './data/weapons.js'
import { pets } from './data/pets.js'
import { patrolLoot, bump } from './save.js'
import { stats } from './data/items.js'

export const images = {}
export const TAU = Math.PI * 2
export const mobArt = ['mob_slime', 'mob_bat', 'mob_eye']
export function artKey(n) {
  for (let delta = 0; delta < tiers.length; delta++) {
    const left = tiers[n - 1 - delta]?.art,
      right = tiers[n - 1 + delta]?.art
    if (images[left]) return left
    if (images[right]) return right
  }
  return 'hero_run'
}
export function loadImages() {
  const keys = [
    ...tiers.map((t) => t.art),
    ...weapons.map((w) => w.id),
    ...pets.map((p) => p.id),
    ...mobArt,
    'mob_boss',
    'mob_golem',
    'mob_phantom',
    'mob_boss_void',
    'ui_tower',
    'ui_reforge',
    'ui_essence',
    'crystal',
    'ui_armor',
    'ui_forge',
    'ui_ticket',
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
            if (key.startsWith('mob_') || key === 'crystal') {
              const mask = document.createElement('canvas')
              mask.width = mask.height = 224
              const c = mask.getContext('2d')
              c.drawImage(im, 0, 0, 224, 224)
              c.globalCompositeOperation = 'source-in'
              c.fillStyle = 'white'
              c.fillRect(0, 0, 224, 224)
              images[key + '_hit'] = mask
              if (key === 'mob_slime') {
                const gold = document.createElement('canvas')
                gold.width = gold.height = 224
                const tone = gold.getContext('2d')
                tone.drawImage(im, 0, 0, 224, 224)
                tone.globalCompositeOperation = 'source-atop'
                tone.fillStyle = '#ffb400bb'
                tone.fillRect(0, 0, 224, 224)
                tone.globalCompositeOperation = 'multiply'
                tone.drawImage(im, 0, 0, 224, 224)
                tone.globalCompositeOperation = 'source-atop'
                tone.fillStyle = '#ffb80088'
                tone.fillRect(0, 0, 224, 224)
                images.gold = gold
              }
            }
            resolve()
          }
          im.onerror = () => resolve()
          im.src = './assets/' + key + '.webp'
        }),
    ),
  )
}
export function fit(canvas) {
  frameTime(performance.now())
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
  c.drawImage(pose(im, key, size), -size / 2, -size / 2, size, size)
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
  c.quadraticCurveTo(x + r * 0.1, y - r * 0.1, x + r * 0.72, y)
  c.quadraticCurveTo(x + r * 0.1, y + r * 0.1, x, y + r)
  c.quadraticCurveTo(x - r * 0.1, y + r * 0.1, x - r * 0.72, y)
  c.quadraticCurveTo(x - r * 0.1, y - r * 0.1, x, y - r)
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
  const layers = tiers[n - 1].layers
  const color = ['#b7c7ff', '#d390ff', '#ffd480'][layers - 1]
  c.save()
  c.translate(x, y)
  glow(c, 0, 0, size * 0.65, color + ['28', '4a', '66'][layers - 1])
  for (let i = 0; i < layers; i++) {
    c.save()
    c.rotate((i - 1) * 0.68 + t * (i % 2 === 0 ? 0.23 : -0.29))
    const r = size * (0.455 + 0.047 * i)
    c.beginPath()
    c.ellipse(0, 0, r, r * 0.65, 0, 0, TAU)
    c.lineWidth = Math.max(0.8, size / 190)
    c.strokeStyle = color + '90'
    c.stroke()
    const a = t * 1.6 + (TAU * i) / layers
    glint(c, r * Math.cos(a), r * 0.65 * Math.sin(a), Math.max(3, size * 0.04), color)
    c.restore()
  }
  c.restore()
  sprite(c, special || key, x, y, size)
}
const sparks = Array.from({ length: 95 }, () => [Math.random(), Math.random(), Math.random()])
export function starfield(c, w, h, t) {
  for (const [a, b, v] of sparks) {
    const y = (b * h + h - ((t * (6 + v * 6)) % h)) % h
    glint(
      c,
      w * a,
      y,
      1 + v * 4,
      'rgba(255,237,202,' + (0.5 + 0.4 * Math.sin(t * 2 + a * 19)) + ')',
    )
  }
}

const dust = Array.from({ length: 230 }, (_, i) => [
  Math.sin(i * 388.13) * 0.5 + 0.5,
  (i * 0.61803398875) % 1,
  (i * 0.817) % 1,
])
export function deepSpace(c, w, h, g, zoom) {
  const t = g.elapsed
  c.save()
  c.fillStyle = '#090922c9'
  c.fillRect(0, 0, w, h)
  if (g.tint) glow(c, w * 0.5, h * 0.42, Math.max(w, h) * 0.62, g.tint + '66')
  c.translate(w * 0.5 - ((g.x * zoom * 0.035) % w), h * 0.46 - ((g.y * zoom * 0.035) % h))
  c.rotate(-0.28)
  const radius = Math.hypot(w, h) * 2
  for (let i = 90; i < radius; i += 123) {
    c.strokeStyle = i % 2 ? '#a291ee16' : '#b4b5ff0e'
    c.beginPath()
    c.ellipse(0, 0, i, i * 0.73, 0, 0, TAU)
    c.stroke()
  }
  for (let i = 0; i < 16; i++) {
    c.rotate(TAU / 16)
    c.beginPath()
    c.moveTo(0, 64)
    c.lineTo(0, radius)
    c.strokeStyle = '#c1bbff09'
    c.stroke()
  }
  c.restore()
  c.save()
  for (let i = 0; i < dust.length; i++) {
    const p = dust[i],
      near = i > 155,
      par = near ? 0.43 : 0.14
    const x = (((p[0] * w - g.x * par) % w) + w) % w,
      y = (((p[1] * h - g.y * par - t * par * 5) % h) + h) % h
    const r = (near ? 1.5 : 1) * (0.45 + p[2])
    c.globalAlpha = (near ? 0.55 : 0.32) * (0.78 + 0.22 * Math.sin(t * 1.6 + i * 5))
    c.fillStyle = near ? '#ffe7be' : '#b4b2ff'
    c.fillRect(x, y, r, r)
  }
  c.restore()
}
const motes = {
  wp_wand: ['#eab0ff', 'star'],
  wp_sword: ['#aea6ff', 'spark'],
  wp_moon: ['#ffe5ad', 'ring'],
  wp_lightning: ['#9ab7ff', 'spark'],
  wp_flame: ['#ff9766', 'ember'],
  wp_scythe: ['#d586fe', 'star'],
  wp_orb: ['#9d77ff', 'orb'],
  wp_chain: ['#ef78ff', 'spark'],
  wp_bow: ['#ffdb78', 'spark'],
  wp_book: ['#ff7e84', 'ember'],
  pet_owl: ['#85deff', 'ring'],
  pet_starfox: ['#ff97d7', 'orb'],
  pet_cat: ['#fce5a8', 'star'],
  pet_fatfish: ['#6effce', 'orb'],
  pet_phoenix: ['#ff832e', 'ember'],
  pet_dragonlet: ['#f0a4ff', 'spark'],
}
function patrolShot(c, pool, src, f, mx, my, size) {
  const [col, shape] = motes[src.key]
  const x = src.x + (mx - src.x) * f,
    y = src.y + (my - src.y) * f - size * 0.18 * Math.sin(Math.PI * f)
  const dir = Math.atan2(my - src.y - size * 0.18 * Math.PI * Math.cos(Math.PI * f), mx - src.x)
  const lightning = src.key === 'wp_lightning' || src.key === 'wp_chain'
  c.save()
  c.globalCompositeOperation = 'lighter'
  if (lightning) {
    c.beginPath()
    c.moveTo(src.x, src.y)
    for (let k = 1; k < 9; k++)
      c.lineTo(
        src.x + ((x - src.x) * k) / 9,
        src.y + ((y - src.y) * k) / 9 + Math.sin(k * 3 + f * 18) * 7,
      )
    c.lineTo(x, y)
    c.strokeStyle = col
    c.lineWidth = 1.6
    c.stroke()
  }
  const n = src.key === 'pet_starfox' ? 3 : 1
  for (let k = 0; k < n; k++) {
    const py = y + (k - (n - 1) * 0.5) * 15 * Math.sin(Math.PI * f)
    glow(c, x, py, 17, col)
    if (src.key === 'wp_sword' || src.key === 'wp_moon' || src.key === 'wp_scythe')
      sprite(c, src.key, x, py, 32, src.key === 'wp_sword' ? dir + Math.PI / 2 : f * 8)
    else if (src.key === 'wp_flame' || src.key === 'pet_dragonlet')
      sprite(c, 'wp_flame', x, py, 58, dir)
    else glint(c, x, py, 9, '#fff9cf')
    pool.emit(
      x,
      py,
      -Math.cos(dir) * 45,
      -Math.sin(dir) * 45,
      shape,
      shape === 'ring' ? 2 : 4,
      shape === 'ring' ? 10 : 0.1,
      '#fff8da',
      col,
      0.23,
      3,
    )
  }
  c.restore()
}
// Patrol runs on visible time only. The save layer accounts for hidden time.
export function patrol(canvas, s, onDrop) {
  const particles = new ParticlePool(),
    center = { x: 0, y: 0 }
  let last = -1,
    index = 0,
    afterKill = -1,
    mob = 0,
    hp = 1,
    prevHit = 0,
    loot,
    petAt = {}
  let push = 0,
    chain = 0
  function draw(t, dt = 1 / 60) {
    particles.step(dt)
    const { c, w, h } = fit(canvas),
      x = w / 2,
      y = h * 0.475 + Math.sin(t * 2) * 4
    const narrow = w < 750,
      size =
        Math.min(h * 0.87, w * (narrow ? 0.69 : 0.39), 492) *
        (1 + 0.072 * (tiers[s.tier - 1].scale - 1))
    center.x = x
    center.y = y
    starfield(c, w, h, t)
    const r = Math.min(size * 0.52, h * 0.45),
      spread = Math.min(w * (narrow ? 0.3 : 0.195), r * 1.3)
    glow(c, x, y, r * 1.6, '#e79aff99')
    halo(c, x, y, r * 0.88, t)
    halo(c, x, Math.min(h * 0.88, h * 0.47 + size * 0.5), r * 1.14, -t * 1.5, 0.18)
    glow(c, x, Math.min(h * 0.88, h * 0.47 + size * 0.5), r * 0.61, '#bda0ff80')
    const mx = x + spread * (0.94 + 0.06 * Math.cos(t)),
      my =
        (narrow ? Math.max(h < 200 ? 39 : 58, h * 0.48 - size * 0.46) : h * 0.25) +
        Math.sin(t * 2.5) * 6
    const enemySize = Math.min(narrow ? 60 : 89, size * 0.34)
    if (chain) {
      particles.spray(mx, my, 8 + chain * 4, '#ffe887', 195, 'star')
      particles.ring(x, y, size * 0.61, '#fff2af', 0.4)
      particles.ring(mx, my, 42, '#ffdd6c', 0.27)
      if (chain === 3) particles.ring(x, y, size * 0.82, '#ff89de', 0.56)
      push = 0.31
      chain = 0
    }
    push = Math.max(0, push - dt)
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
    if (t - last >= 0.6 && t - last < 0.96 && now > 0.85 && pts.length)
      patrolShot(c, particles, pts[(index + 1) % pts.length], (t - last - 0.6) / 0.36, mx, my, size)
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
      particles.spray(mx, my, 7, motes[src][0], 135)
      hp = Math.max(0, hp - Math.max(0.25, damage / (180 * baseScale(s.tier))))
      if (hp <= 0) {
        particles.spray(mx, my, 28, '#ffd877', 148, 'star', center)
        particles.spray(mx, my, 12, '#bc93ff', 105, 'orb', center)
        particles.ring(mx, my, 42, '#ffd891')
        loot = patrolLoot(s.tier)
        s.exp += loot.exp
        s.stardust += loot.stardust
        if (Math.random() < 0.001 * p.drop) s.crystals++
        bump(s, 'patrol')
        onDrop()
        hp = 1
        afterKill = t
        mob = (mob + 1) % 3
      }
    }
    const since = t - last
    if (since < 0.76 && prevHit && t - afterKill > 0.85)
      label(c, '−' + prevHit, mx, my - enemySize * 0.42 - since * 20, '#fff1a6', 14)
    const force = push / 0.31
    if (push > 0) {
      c.save()
      c.globalAlpha = force
      c.globalCompositeOperation = 'lighter'
      c.strokeStyle = '#fff1a8'
      c.lineWidth = 6 * force
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x + spread * 0.7, y + 20, mx, my)
      c.stroke()
      c.restore()
    }
    hero(
      c,
      s.tier,
      x + force * 9,
      y - force * 5,
      size * (1 + 0.065 * Math.sin(force * Math.PI)),
      t,
      s.tier === 1 && push > 0.1 ? 'hero_cast' : null,
    )
    pts.forEach(({ x: px, y: py, key }) => {
      const p = pets.find((z) => z.id === key)
      if (p) {
        petAt[key] ??= t
        if (t - petAt[key] > p.cd) petAt[key] = t
        const f = t - petAt[key]
        if (f < 0.55) {
          if (key === 'pet_cat' || key === 'pet_fatfish')
            px += (mx - px) * Math.sin((f / 0.55) * Math.PI)
          if (key === 'pet_owl' && f < dt) particles.ring(mx, my, enemySize, '#9adeff')
          if (key === 'pet_fatfish' && f < dt) particles.ring(x, y, r, '#7affd9')
          if (key === 'pet_phoenix')
            for (let i = 0; i < 6; i++)
              glint(c, mx + (i - 2) * 15, my - h * 0.5 + f * h, 12, '#ffbf59')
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
    particles.draw(c)
  }
  draw.pulse = (n) => {
    chain = n
  }
  return draw
}
