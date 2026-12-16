// Draw in a 400-unit artboard. Each articulated region has its own pivot,
// amplitude and phase. Draw the far side first and cover its root at the joint.
const tau = 2 * Math.PI
const parts = {
  hero_run: [
    [
      102,
      168,
      0.148,
      0,
      'M15 124H87L102 141 94 152 94 173 106 186 92 190 82 182 70 181 50 187 23 161Z',
    ],
    [
      261,
      155,
      -0.14,
      0,
      'M251 172L262 148 262 120 336 78 380 100 378 139 321 146 316 168 292 174 273 169 262 178Z',
    ],
    [
      331,
      225,
      0.075,
      -1,
      'M317 203L319 161 335 130 399 145 397 202 359 206 346 231 329 220 329 213Z',
    ],
  ],
  mob_bat: [
    [119, 188, 0.125, 0, 'M0 0H124L111 111 118 136 135 166 130 198 113 224 108 254 110 348H0Z'],
    [249, 188, -0.125, 0, 'M241 0H400V350H298L292 256 273 233 242 210 234 179 248 151Z'],
  ],
  mob_boss: [
    [
      270,
      214,
      -0.073,
      0,
      'M216 14H400V205L334 199 315 204 305 217 298 253 290 250 281 225 262 218 245 212 233 205 248 194 256 176 253 143 216 136Z',
    ],
  ],
  pet_phoenix: [
    [
      150,
      184,
      0.11,
      0.2,
      'M0 0H99V94L113 127 147 147 175 159 186 180 168 202 146 216 94 218 28 220 0 213Z',
    ],
    [
      258,
      177,
      -0.13,
      0.2,
      'M257 0H400V200L360 201 347 199 307 214 257 217 241 196 253 173 250 150 272 126Z',
    ],
  ],
  bond_drake: [
    [
      138,
      221,
      0.075,
      0,
      'M6 153L132 166 149 184 141 196 146 215 162 232 186 240 198 259 175 266 144 272 129 276 105 240 84 236 56 236 31 241 0 237Z',
    ],
    [
      297,
      226,
      -0.08,
      0,
      'M305 172L357 172 400 221 384 280 301 296 278 265 269 242 285 226 298 209Z',
    ],
  ],
  stage1b: [
    [
      145,
      154,
      0.068,
      0,
      'M40 94H153L151 122 160 138 156 152 162 159 149 160 145 161 132 171 134 178 117 178 90 186 50 194Z',
    ],
    [
      291,
      157,
      -0.068,
      0,
      'M305 91H391V213L362 210 318 187 307 186 312 174 294 169 275 171 270 159 293 147Z',
    ],
  ],
  stage2: [
    [
      260,
      177,
      -0.1,
      0,
      'M280 87H395V214L334 216 298 210 284 210 273 197 252 198 242 185 258 178 272 153Z',
    ],
  ],
  stage2b: [
    [318, 173, -0.075, 0, 'M314 143L342 133 391 173 396 247 329 239 315 207 293 193 308 178Z'],
    [90, 177, 0.07, 0, 'M76 138L95 148 107 183 107 197 75 226 59 253 19 256 8 142Z'],
  ],
  pet_dragonlet: [
    [
      244,
      205,
      -0.066,
      0,
      'M260 165L286 128 269 84 400 80V282L359 274 313 233 280 220 250 229 223 225 221 205Z',
    ],
  ],
  pet_owl: [
    [115, 211, 0.13, 0, 'M0 61H56L82 151 105 176 133 196 139 213 121 245 89 263 62 277 7 280Z'],
    [323, 218, -0.135, 0, 'M349 89H400V275L346 276 318 266 316 248 322 220 322 193 338 151Z'],
  ],
  bond_whale: [
    [90, 197, 0.093, 0, 'M0 40H116L103 134 112 175 101 198 90 214 98 255 79 258 40 255 0 211Z'],
    [
      290,
      214,
      -0.084,
      0,
      'M317 139L343 111 398 132 381 290 329 304 279 277 287 258 293 228 284 201Z',
    ],
  ],
  mob_golem: [
    [
      113,
      103,
      0.07,
      0,
      'M0 0H168L137 41 123 84 143 105 112 100 94 111 81 124 56 138 60 169 0 195Z',
    ],
    [275, 109, -0.07, 0, 'M239 0H400V199L343 161 327 133 299 107 273 102 250 113 270 78Z'],
  ],
  hero_awaken: [
    [120, 160, 0.058, 0, 'M0 0H138L139 124 141 154 112 155 76 161 21 172 0 182Z'],
    [275, 155, -0.058, 0, 'M255 0H400V162L337 152 293 165 271 160 260 126Z'],
  ],
}
const masks = new Map(),
  seeds = new Map()
export function seed(key) {
  if (!seeds.has(key)) {
    let n = 7
    for (const ch of key) n = (31 * n + ch.charCodeAt(0)) % 1009
    seeds.set(key, n)
  }
  return seeds.get(key)
}
function rig(c, im, key, a) {
  if (!masks.has(key)) {
    const cut = new Path2D()
    cut.rect(-30, -30, 460, 460)
    const wings = parts[key].map(([x, y, b, p, path]) => {
      const mask = new Path2D(path)
      cut.addPath(mask)
      return { x, y, b, p, mask }
    })
    masks.set(key, { cut, wings })
  }
  const { cut, wings } = masks.get(key)
  for (const { x, y, b, p, mask } of wings) {
    c.save()
    c.translate(x, y)
    c.rotate(b * Math.sin(a + p))
    c.scale(1.01, 1.01)
    c.translate(-x, -y)
    c.clip(mask)
    c.drawImage(im, 0, 0, 400, 400)
    c.restore()
  }
  // Keep small root caps in front to cover the seam at peak downstroke.
  for (const { x, y } of wings) {
    c.save()
    c.beginPath()
    c.arc(x, y, key === 'stage1b' ? 24 : key === 'bond_drake' ? 21 : 14, 0, tau)
    c.clip()
    c.drawImage(im, 0, 0, 400, 400)
    c.restore()
  }
  c.save()
  c.clip(cut, 'evenodd')
  c.drawImage(im, 0, 0, 400, 400)
  c.restore()
}
function light(c, x, y, r, col, angle = 0) {
  if (r < 0.2) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.globalCompositeOperation = 'lighter'
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.6)
  g.addColorStop(0, '#fffef5')
  g.addColorStop(0.34, col + '9a')
  g.addColorStop(1, col + '00')
  c.fillStyle = g
  c.fillRect(-2 * r, -2 * r, 4 * r, 4 * r)
  c.fillStyle = '#fff8dd'
  c.beginPath()
  c.moveTo(0, -r * 1.25)
  for (let i = 0; i < 4; i++) {
    c.quadraticCurveTo(0, 0, r * 1.25, 0)
    c.rotate(Math.PI / 2)
  }
  c.fill()
  c.restore()
}
export const actor = (key) => /^(hero|realm|stage|mob|bond|pet|gold)/.test(key)
export function drawPose(c, im, key, phase) {
  const a = phase * tau,
    b = seed(key)
  const shade = ['#ffd36c', '#9bdcff', '#fa8eff', '#bec5ff'][b % 4]
  if (!actor(key)) {
    c.drawImage(im, 0, 0, 400, 400)
    const sky = key.startsWith('sky') && key !== 'sky_title'
    const flash = Math.sin(a * 0.5) ** 2
    const x = sky ? 98 + (b % 220) : 147 + (b % 82)
    const y = sky ? 36 + (b % 75) : 124 + (b % 96)
    if (sky) {
      light(c, x + 26 * phase, y - 9 * phase, 6 * flash, shade, a / 6)
      light(c, x - 7, y + 9, 2.8 * flash, '#fff4cc')
    } else {
      c.save()
      c.globalCompositeOperation = 'source-atop'
      const xc = x + phase * 114 - 55
      const g = c.createLinearGradient(xc - 36, y - 10, xc + 36, y + 10)
      g.addColorStop(0, '#ffffee00')
      g.addColorStop(0.5, '#fffbe4c4')
      g.addColorStop(1, '#fff9ff00')
      c.globalAlpha = flash * 0.65
      c.fillStyle = g
      c.beginPath()
      c.ellipse(x, y, 76, 70, 0, 0, tau)
      c.fill()
      c.restore()
      light(c, x + 30 * phase, y - 15 * phase, flash * 23, shade, a * 0.18)
    }
    return
  }
  c.save()
  const wave = Math.sin(a),
    lift = key === 'mob_slime' ? 0 : 4 * wave
  c.translate(200, 275 + lift)
  if (key === 'mob_slime') {
    const spring = Math.sin(a + 0.18) * 0.046
    c.scale(1 + spring, 1 - spring)
  } else c.rotate(0.014 * Math.cos(a + 0.3))
  c.translate(-200, -275)
  if (parts[key]) rig(c, im, key, a)
  else c.drawImage(im, 0, 0, 400, 400)
  if (key === 'hero_run') {
    for (const [x, y] of [
      [155, 178],
      [192, 168],
    ]) {
      c.save()
      c.translate(x, y)
      c.rotate(-0.235)
      const lid = Math.max(0, 1 - Math.abs(phase - 0.625) * 16)
      if (lid > 0) {
        c.fillStyle = '#ffe5de'
        c.beginPath()
        c.ellipse(0, -10 + 9 * lid, 12.5, 11 * lid, 0, 0, tau)
        c.fill()
        c.lineWidth = 2.8
        c.strokeStyle = '#4b2947'
        c.beginPath()
        c.moveTo(-12, -9 + 10 * lid)
        c.quadraticCurveTo(1, -12 + 22 * lid, 12, -9 + 10 * lid)
        c.stroke()
      } else light(c, 1, -4, 1.7 + wave, '#eeeeff')
      c.restore()
    }
  }
  if (key === 'mob_golem') light(c, 180, 179, 15 + wave * 7, '#fc75fc', a / 4)
  if (key === 'stage2') light(c, 94, 166, 13 + wave * 10, '#ffd666', a / 4)
  if (key === 'stage2b') {
    light(c, 99, 94, 12 + 8 * wave, '#b596ff', -a / 4)
    light(c, 316, 94, 12 + 8 * wave, '#fff3b1', a / 4)
  }
  if (key === 'pet_dragonlet') light(c, 61, 158 + wave * 6, 17 + wave * 6, '#fca052')
  if (key === 'mob_eye') light(c, 184 + 7 * wave, 210, 16 + wave * 6, '#f91476', a / 4)
  if (key === 'mob_boss') light(c, 141, 201, 9 + wave * 5, '#ff2488')
  if (key === 'bond_boss') light(c, 195, 204, 17 + 10 * wave, '#ff3748')
  if (!key.startsWith('mob') && key !== 'gold') {
    const t = a + b
    for (let j = 0; j < 3; j++) {
      const p = t + j * 2.094
      light(
        c,
        202 + 151 * Math.cos(p),
        211 + 51 * Math.sin(p) - 0.18 * 151 * Math.cos(p),
        4.6 + 4 * Math.sin(p),
        j === 1 ? '#ffe8a6' : shade,
        0.4 * Math.cos(p),
      )
    }
  }
  c.restore()
}
const frames = new Map()
let tick = 0
export function frameTime(time) {
  tick = Math.floor(time / 50)
}
// Only animate visible types. All enemies of one kind share one frame buffer.
export function pose(im, key, size) {
  if (!tick || key.endsWith('_hit') || document.documentElement.classList.contains('quiet'))
    return im
  const res = size <= 110 ? 144 : 400
  const id = key + res
  let f = frames.get(id)
  if (!f) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = res
    const c = canvas.getContext('2d')
    c.scale(res / 400, res / 400)
    frames.set(id, (f = { canvas, c, stamp: -1 }))
  }
  if (f.stamp !== tick) {
    f.c.clearRect(0, 0, 400, 400)
    const duration = key === 'mob_bat' ? 15 : key === 'hero_run' ? 44 : 24 + (seed(key) % 16)
    drawPose(f.c, im, key, ((tick + seed(key)) % duration) / duration)
    f.stamp = tick
  }
  return f.canvas
}
