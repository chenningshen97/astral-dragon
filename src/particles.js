// Slots live for the lifetime of a scene. No particle objects, vectors, color
// strings or gradients are constructed inside the animation loop.
const TAU = Math.PI * 2
const textureCache = new Map()
function stamp(color) {
  let img = textureCache.get(color)
  if (!img) {
    img = document.createElement('canvas')
    img.width = img.height = 64
    const c = img.getContext('2d'),
      g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, color)
    g.addColorStop(1, 'transparent')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
    textureCache.set(color, img)
  }
  return img
}
export class ParticlePool {
  constructor() {
    this.cells = Array.from({ length: 350 }, () => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      drag: 0,
      size: 0,
      endSize: 0,
      color: '',
      glowColor: '',
      life: 0,
      maxLife: 0,
      shape: '',
      additive: true,
      target: null,
    }))
    this.count = 0
    this.cursor = 0
    this.seed = 76123
  }
  rand() {
    this.seed = (Math.imul(1664525, this.seed) + 1013904223) >>> 0
    return this.seed / 4294967296
  }
  emit(
    x,
    y,
    vx,
    vy,
    shape,
    size,
    endSize,
    color,
    glowColor,
    life,
    drag = 3,
    additive = true,
    target = null,
  ) {
    const idx = this.count < 350 ? this.count++ : this.cursor++ % 350
    const p = this.cells[idx]
    p.x = x
    p.y = y
    p.vx = vx
    p.vy = vy
    p.drag = drag
    p.size = size
    p.endSize = endSize
    p.color = color
    p.glowColor = glowColor
    p.life = p.maxLife = life
    p.shape = shape
    p.additive = additive
    p.target = target
    return p
  }
  spray(x, y, n, color, speed = 180, shape = 'spark', target = null) {
    for (let i = 0; i < n; i++) {
      const angle = ((i + this.rand()) * TAU) / n,
        v = speed * (0.4 + 0.6 * this.rand())
      this.emit(
        x,
        y,
        Math.cos(angle) * v,
        Math.sin(angle) * v,
        shape,
        shape === 'spark' ? 1.2 + this.rand() * 1.3 : 2 + this.rand() * 4,
        0.2,
        i % 3 ? color : '#fff9df',
        color,
        target ? 0.8 + this.rand() * 0.27 : 0.23 + this.rand() * 0.28,
        3.8,
        true,
        target,
      )
    }
  }
  ring(x, y, r, col, time = 0.44) {
    this.emit(x, y, 0, 0, 'ring', 3, r, col, col, time)
  }
  flare(x, y, r, color) {
    this.ring(x, y, r, color, 0.55)
    this.ring(x, y, r * 0.7, '#fff0bd', 0.74)
    this.spray(x, y, 26, color, r * 2.4, 'star')
    this.spray(x, y, 18, '#fff0bd', r * 2)
  }
  rise(x, y, r, color) {
    const a = this.rand() * TAU,
      d = Math.sqrt(this.rand()) * r
    this.emit(
      x + Math.cos(a) * d,
      y + Math.sin(a) * d,
      10 * this.rand() - 5,
      -20 - this.rand() * 28,
      'ember',
      1 + this.rand() * 2.2,
      0.25,
      '#fff8de',
      color,
      0.55 + this.rand() * 0.45,
      1,
    )
  }
  step(dt) {
    for (let i = this.count - 1; i >= 0; i--) {
      const p = this.cells[i]
      p.life -= dt
      if (p.life <= 0) {
        p.target = null
        this.cells[i] = this.cells[--this.count]
        this.cells[this.count] = p
        continue
      }
      const drag = 1 / (1 + dt * p.drag)
      p.vx *= drag
      p.vy *= drag
      if (p.shape === 'ember') p.vy -= dt * 54
      if (p.target && p.life < p.maxLife * 0.78) {
        const k = Math.min(1, dt * 9)
        p.vx += ((p.target.x - p.x) * 8 - p.vx) * k
        p.vy += ((p.target.y - p.y) * 8 - p.vy) * k
      }
      p.x += p.vx * dt
      p.y += p.vy * dt
    }
  }
  draw(c) {
    c.save()
    c.lineCap = 'round'
    for (let pass = 0; pass < 2; pass++) {
      c.globalCompositeOperation = pass ? 'lighter' : 'source-over'
      for (let i = 0; i < this.count; i++) {
        const p = this.cells[i]
        if (+p.additive !== pass) continue
        const f = p.life / p.maxLife,
          x = p.x,
          y = p.y
        const r = p.endSize + (p.size - p.endSize) * (p.shape === 'ring' ? f * f : f)
        c.globalAlpha = Math.min(1, f * 1.6)
        if (p.shape === 'ring') {
          c.lineWidth = 1 + f * 1.8
          c.strokeStyle = p.color
          c.beginPath()
          c.arc(x, y, r, 0, TAU)
          c.stroke()
          c.globalAlpha = f * 0.18
          c.lineWidth = 4 + 10 * f
          c.strokeStyle = p.glowColor
          c.stroke()
          continue
        }
        const radius = r * (p.shape === 'orb' ? 2.9 : 3.1)
        c.drawImage(stamp(p.glowColor), x - radius, y - radius, 2 * radius, 2 * radius)
        c.fillStyle = p.color
        if (p.shape === 'spark') {
          c.lineWidth = r
          c.strokeStyle = p.color
          c.beginPath()
          c.moveTo(x, y)
          c.lineTo(x - p.vx * 0.045, y - p.vy * 0.045)
          c.stroke()
        } else if (p.shape === 'star') {
          c.beginPath()
          c.moveTo(x, y - r * 1.65)
          c.lineTo(x + r * 0.28, y - r * 0.25)
          c.lineTo(x + r, y)
          c.lineTo(x + r * 0.28, y + r * 0.25)
          c.lineTo(x, y + r * 1.65)
          c.lineTo(x - r * 0.28, y + r * 0.25)
          c.lineTo(x - r, y)
          c.lineTo(x - r * 0.28, y - r * 0.25)
          c.closePath()
          c.fill()
        } else {
          c.beginPath()
          c.arc(x, y, r * 0.68, 0, TAU)
          c.fill()
        }
      }
    }
    c.restore()
  }
}

export class Trail {
  constructor() {
    this.points = new Float32Array(10)
    this.n = 0
  }
  push(x, y) {
    const a = this.points
    for (let i = 9; i >= 2; i--) a[i] = a[i - 2]
    a[0] = x
    a[1] = y
    if (this.n < 5) this.n++
  }
  draw(c, x, y, color, size) {
    c.save()
    c.globalCompositeOperation = 'lighter'
    c.lineCap = 'round'
    c.strokeStyle = color
    const a = this.points
    for (let i = 0; i < this.n; i++) {
      const f = 1 - i / 5
      c.globalAlpha = 0.52 * f
      c.lineWidth = Math.max(0.7, f * size)
      c.beginPath()
      c.moveTo(x, y)
      x = a[i * 2]
      y = a[i * 2 + 1]
      c.lineTo(x, y)
      c.stroke()
    }
    c.restore()
  }
}
