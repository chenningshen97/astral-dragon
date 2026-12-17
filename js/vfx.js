import { clamp } from "./world.js";
import { arts } from "./combat.js";
import { RARITIES, styles, weaponTier } from "./gear.js";

const tau = 2 * Math.PI;
const fade = (t) => 1 - (1 - t) ** 3;
const atlas = [
  [0, 0, 618, 537],
  [631, 0, 623, 537],
  [0, 540, 620, 664],
  [627, 540, 627, 706],
];

// Recover coverage from the emissive atlas once so blades stay saturated on sand and marble.
export function bake(img) {
  const a = document.createElement("canvas");
  a.width = img.width;
  a.height = img.height;
  const c = a.getContext("2d");
  c.drawImage(img, 0, 0);
  const src = c.getImageData(0, 0, a.width, a.height),
    v = src.data;
  for (let i = 0; i < v.length; i += 4) {
    let k = clamp((Math.max(v[i], v[i + 1], v[i + 2]) - 10) / 207, 0, 1);
    if (k > 0) for (let j = 0; j < 3; j++) v[i + j] = v[i + j] / k;
    v[i + 3] = 255 * k;
  }
  c.putImageData(src, 0, 0);
  return a;
}

function stamp(c, img, id, x, y, w, h, angle, alpha = 1) {
  c.save();
  c.globalAlpha *= clamp(alpha, 0, 1);
  c.translate(x, y);
  c.rotate(angle);
  c.drawImage(img, ...atlas[id], -w / 2, -h / 2, w, h);
  c.restore();
}

const beams = new Map(),
  pillars = [],
  ribbons = new Map();
let shade;
function surface(w, h) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  return cv.getContext("2d");
}

// All gradients (including the old loot, burst and cut-in effects) are baked at preload.
export function bakeEffects() {
  if (shade) return;
  const colors = [
    "#9983ff",
    "#fe9bff",
    "#ffbe36",
    "#fda7ff",
    "#ffc54c",
    "#ffc35b",
    "#92faff",
    "#ff88bf",
  ];
  for (const w of styles) {
    colors.push(w.hue, w.edge);
    const variants = [];
    for (let rank = 0; rank <= 5; rank++) {
      const g = surface(272, 460),
        tier = weaponTier(rank);
      g.translate(35, 230);
      const grad = g.createLinearGradient(0, -213, 0, 206);
      grad.addColorStop(0, w.hue + (rank ? "00" : "77"));
      grad.addColorStop(0.45, w.hue + "dc");
      grad.addColorStop(0.84, rank === 5 ? w.edge : w.hue);
      grad.addColorStop(1, "#fffde8");
      const width = tier.width * (w.id === "bell" ? 1.15 : 2.55);
      g.beginPath();
      for (let i = 0; i <= 64; i++) {
        const angle = (i / 64 - 0.5) * 2.47;
        g.lineTo(Math.cos(angle) * 219, Math.sin(angle) * 219);
      }
      g.strokeStyle = rank ? "#f3ffff" : w.hue;
      g.lineWidth = rank ? 2.5 : 1;
      if (tier.shock) {
        g.shadowColor = w.hue;
        g.shadowBlur = 12;
      }
      g.stroke();
      for (let i = 64; i >= 0; i--) {
        const t = i / 64,
          angle = (t - 0.5) * 2.47;
        const r = 219 - Math.sin(Math.PI * t) * (0.35 + t) * width;
        g.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
      }
      g.fillStyle = grad;
      g.fill();
      variants.push(g.canvas);
    }
    ribbons.set(w.id, variants);
  }
  for (const rgb of colors) {
    const g = surface(256, 48);
    const grad = g.createLinearGradient(0, 0, 0, 48);
    grad.addColorStop(0, rgb + "00");
    grad.addColorStop(0.42, rgb + "d0");
    grad.addColorStop(0.5, "#fffaff");
    grad.addColorStop(0.58, rgb + "d0");
    grad.addColorStop(1, rgb + "00");
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, 24);
    g.lineTo(128, 0);
    g.lineTo(256, 24);
    g.lineTo(128, 48);
    g.fill();
    beams.set(rgb, g.canvas);
  }
  for (const r of RARITIES) {
    const g = surface(8, 256),
      grad = g.createLinearGradient(0, 256, 0, 0);
    grad.addColorStop(0, r.color + "cc");
    grad.addColorStop(1, r.color + "00");
    g.fillStyle = grad;
    g.fillRect(0, 0, 8, 256);
    pillars.push(g.canvas);
  }
  const g = surface(256, 8),
    grad = g.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, "#0b102ad9");
  grad.addColorStop(1, "#0b102a00");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 8);
  shade = g.canvas;
}

function beam(c, x, y, len, width, angle, rgb) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.drawImage(beams.get(rgb), -len / 2, -width, len, width * 2);
  c.restore();
}

function crystal(c, x, y, size, hue) {
  c.fillStyle = hue;
  c.beginPath();
  c.moveTo(x, y - size);
  c.lineTo(x + size * 0.46, y);
  c.lineTo(x, y + size);
  c.lineTo(x - size * 0.46, y);
  c.fill();
  c.fillStyle = "#ffffffdc";
  c.beginPath();
  c.moveTo(x, y - size);
  c.lineTo(x + size * 0.46, y);
  c.lineTo(x, y + size * 0.45);
  c.fill();
}

const reach = [132, 140, 168, 174, 192];
function drawBlade(v, e, t, q, detail) {
  const c = v.c,
    w = e.style,
    tier = e.tier,
    k = e.k;
  const radius = reach[k] * tier.scale * (0.8 + 0.25 * q);
  const rank = tier.rank;
  const layers =
    detail < 0.5 ? 1 : detail < 0.8 ? Math.min(2, tier.layers) : tier.layers;
  const turn = k === 1 ? -1 : 1;
  c.rotate(e.a);
  if (k === 2) {
    const len = radius * (0.86 + q * 0.55);
    beam(c, len * 0.44, 0, len, tier.width * 1.6, 0, w.hue);
    for (let i = 1; i < layers; i++)
      beam(c, len * 0.3, i % 2 ? 14 : -14, len * 0.78, 4, 0, w.edge);
    if (w.id === "bell") beam(c, len * 0.34, -7, len * 0.9, 3, 0, w.hue);
  } else {
    c.scale(1, turn * (k === 1 ? 1 : 0.79));
    c.rotate((q - 0.57) * (k >= 3 ? 3.1 : 1.35));
    const blade = ribbons.get(w.id)[rank];
    for (let i = 0; i < layers; i++) {
      const r = radius * (1 - i * 0.114);
      c.save();
      c.rotate(-i * 0.38);
      c.globalAlpha *= 1 - i * 0.21;
      c.drawImage(
        blade,
        (-r * 35) / 219,
        (-r * 230) / 219,
        (r * 272) / 219,
        (r * 460) / 219,
      );
      if (k >= 3) {
        c.rotate(Math.PI);
        c.drawImage(
          blade,
          (-r * 35) / 219,
          (-r * 230) / 219,
          (r * 272) / 219,
          (r * 460) / 219,
        );
      }
      c.restore();
    }
    if (tier.aurora && detail > 0.7) {
      c.globalAlpha *= 0.82;
      c.strokeStyle = w.edge;
      c.lineWidth = 4;
      c.beginPath();
      c.arc(0, 0, radius * 1.055, -1.4, 0.94);
      c.stroke();
      beam(c, radius * 0.7, radius * 0.69, radius, 9, -0.76, w.edge);
    }
  }
  const r = radius * (k === 2 ? 1.18 : 1);
  const count = 2 + Math.floor((rank + 3) * detail);
  if (w.id === "frost") {
    for (let i = 0; i < count; i++) {
      const a = (i / count - 0.5) * 1.94;
      const rr = r * (0.87 + (i % 3) * 0.085 + t * 0.14);
      crystal(
        c,
        Math.cos(a) * rr,
        Math.sin(a) * rr,
        (9 + rank * 2) * (1 - t * 0.75),
        w.hue,
      );
    }
  } else if (w.id === "bell") {
    c.strokeStyle = "#eaffff";
    c.lineWidth = 1.4;
    c.beginPath();
    c.arc(0, 0, r * 1.04, -0.56, 1.02);
    c.stroke();
    v.circle(r, 0, 4 + q * 11, null, w.hue, 2, 8 + q * 32);
    beam(c, r * 0.76, 0, r * 0.96, 5, 0, w.hue);
  } else if (w.id === "flame") {
    c.fillStyle = "#b940ecb0";
    c.beginPath();
    c.moveTo(r * 0.29, -r);
    c.quadraticCurveTo(r * 1.6, 0, r * 0.4, r);
    c.quadraticCurveTo(r * 1.39, 0, r * 0.29, -r);
    c.fill();
    for (let i = 0; i < count; i++) {
      const a = (i / count - 0.5) * 2.25;
      const rr = r * (0.92 + Math.sin(i * 5 + q * 7) * 0.08);
      beam(
        c,
        Math.cos(a) * rr,
        Math.sin(a) * rr,
        r * 0.47,
        6,
        a + 1.24,
        i % 2 ? w.edge : w.hue,
      );
    }
  } else {
    c.strokeStyle = "#243d99";
    c.lineWidth = 5;
    c.beginPath();
    for (let i = 0; i <= 6; i++) {
      const a = i * 0.38 - 1.14;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.stroke();
    c.lineWidth = 1.5;
    c.strokeStyle = w.edge;
    c.stroke();
    c.beginPath();
    for (let i = 0; i <= count * 2; i++) {
      const a = i / count - 1,
        rr = r * (0.82 + 0.09 * Math.sin(i * 4 + q * 9));
      c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    c.stroke();
    crystal(c, r, 0, 14, w.edge);
  }
}

export class StageFX {
  constructor() {
    this.pool = Array.from({ length: 320 }, () => ({ left: 0 }));
    this.orbs = Array.from({ length: 40 }, () => ({ left: 0 }));
    this.free = Array.from({ length: 110 }, () => ({}));
    this.items = [];
    this.cursor = 0;
    this.orbCursor = 0;
    this.lite =
      typeof window !== "undefined" &&
      !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    this.particleScale = 1.0;
    this.shakeScale = 1.0;
    this.allowCutin = true;
    this.reset();
  }

  reset() {
    while (this.items.length) this.free.push(this.items.pop());
    this.kick = 0;
    this.kickDir = { x: 1, y: 0 };
    this.zoom = 0;
    this.light = 0;
    this.dark = 0;
    this.title = 0;
    this.frost = 0;
    this.slow = 0;
    this.refract = 0;
    for (const p of this.pool) p.left = 0;
    for (const o of this.orbs) o.left = 0;
  }

  get detail() {
    return this.lite ? 0.26 : this.particleScale;
  }

  add(kind, x, y, life, data) {
    const e = this.free.pop() || this.items.shift();
    e.kind = kind;
    e.x = x;
    e.y = y;
    e.life = e.left = life;
    e.hue = e.style = e.tier = null;
    e.pet = e.crit = e.hurt = e.violet = false;
    if (data) Object.assign(e, data);
    this.items.push(e);
    return e;
  }

  scatter(x, y, n, hue, angle = null, force = 430, shape = "", linger = 0) {
    let count = Math.round(n * this.particleScale * (this.lite ? 0.5 : 1));
    if (count < 1 && n > 0) count = 1;
    for (let i = 0; i < count; i++) {
      const p = this.pool[this.cursor++ % this.pool.length],
        a =
          angle == null
            ? Math.random() * tau
            : angle + Math.random() * 2.4 - 1.2,
        v = (0.18 + Math.random()) * force;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(a) * v;
      p.vy = Math.sin(a) * v;
      p.left = p.life = 0.13 + Math.random() * 0.32 + linger;
      p.shape = shape;
      p.hue = hue;
      p.width = 1 + Math.random() * 2.6;
    }
  }

  spawnOrbs(from, target, count = 5) {
    const n = Math.max(2, Math.round(count * this.detail));
    for (let i = 0; i < n; i++) {
      const o = this.orbs[this.orbCursor++ % this.orbs.length];
      const a = Math.random() * tau;
      const spd = 80 + Math.random() * 140;
      o.x = from.x;
      o.y = from.y - 26;
      o.vx = Math.cos(a) * spd;
      o.vy = Math.sin(a) * spd - 60;
      o.target = target;
      o.left = o.life = 0.85 + Math.random() * 0.25;
      o.hue = i % 2 ? "#ffe484" : "#8ef7ff";
    }
  }

  event(view, type, o, d, crit) {
    const x = o.x,
      y = o.y - (o.size || 116) * 0.45;
    switch (type) {
      case "step": {
        const foot = this.add(
          "foot",
          x + (Math.floor(o.gait.phase) % 2 ? 8 : -8),
          o.y - 2,
          0.38,
        );
        foot.zone = d;
        foot.size = o.gait.amplitude;
        if (this.detail >= 0.5 && d !== 3)
          this.scatter(
            foot.x,
            foot.y,
            3,
            d === 0 ? "#ffcedf" : d === 1 ? "#93ffc4" : "#efe2be",
            -1.55,
            86,
            d === 0 ? "bell" : "dust",
          );
        break;
      }
      case "guard":
      case "block":
      case "parry": {
        const counter = type === "parry";
        this.add("ring", x, o.y, 0.32, {
          r: counter ? arts.guard.range : 68,
          hue: "#76ffd9",
        });
        this.scatter(x, y, counter ? 24 : 7, "#8cffe4", null, 300, "night");
        if (counter) {
          view.freeze = Math.max(view.freeze, 0.048);
          this.kick = Math.max(this.kick, 4 * this.shakeScale);
          this.add("sigil", x, o.y, 0.35, { r: 160, hue: "#83ffea" });
        }
        break;
      }
      case "chill":
        this.scatter(x, y, 8, "#e3ffff", -1.57, 180, "frost");
        break;
      case "frost":
        this.scatter(x, y, 30, "#7fdfff", null, 480, "frost");
        break;
      case "pierce":
        this.add("drive", x, y, 0.25, { a: Math.atan2(o.thrustY, o.thrustX) });
        this.scatter(
          x,
          y,
          14,
          "#ffb683",
          Math.atan2(-o.thrustY, -o.thrustX),
          265,
          "flame",
        );
        break;
      case "cut": {
        const a = Math.atan2(o.aim.y, o.aim.x),
          k = o.combo;
        const w = o.style || styles[0],
          tier = o.tier || weaponTier(0);
        const dur = [0.19, 0.22, 0.22, 0.28, 0.36][k];
        this.add("slash", x, y, dur, { a, k, style: w, tier });
        const cx = x + o.aim.x * 90,
          cy = y + o.aim.y * 90;
        if (tier.sigil && this.detail > 0.45) {
          this.add("crack", cx, cy + 36, 0.6, { a, hue: w.hue });
          this.add("sigil", cx, cy + 36, 0.52, { r: 112, hue: w.edge });
          this.scatter(cx, cy, 9, w.edge, -1.57, 150, w.id, 0.42);
        }
        if (tier.aurora && this.detail > 0.6) {
          this.add("plume", cx, cy, 0.55, { a, hue: w.hue, style: w });
          this.light = Math.max(this.light, 0.046);
        }
        if (o.precise)
          this.add("impact", cx, cy, 0.18, { angle: a, crit: true });
        this.scatter(
          cx,
          cy,
          tier.sparks + k,
          w.hue,
          a,
          k === 2 ? 490 : 300,
          tier.rank >= 2 ? w.id : "",
        );
        if (k === 4) this.kick = Math.max(this.kick, 5 * this.shakeScale);
        this.dark = Math.max(this.dark, (0.04 + k * 0.023) * this.detail);
        break;
      }
      case "hurt":
      case "hit": {
        const hurt = type === "hurt",
          pet = o.source === "pet" && !hurt;
        const magic = o.source === "nova" || o.source === "spell";
        if (!pet) {
          this.kick = Math.max(
            this.kick,
            (hurt ? 9 : crit ? 7 : 3) * this.shakeScale,
          );
          if (o.angle != null) {
            this.kickDir.x = Math.cos(o.angle);
            this.kickDir.y = Math.sin(o.angle);
          }
          this.zoom = Math.max(this.zoom, crit ? 0.041 : 0.014);
          if (!magic || hurt)
            view.freeze = Math.max(view.freeze, crit ? 0.045 : 0.016);
        }
        if (hurt) this.frost = 0.3;
        const w = hurt ? null : o.blade;
        if (w) {
          if (o.tier.shock) this.add("ring", x, y, 0.29, { r: 78, hue: w.hue });
          if (o.tier.aurora && this.detail > 0.5)
            this.add("sigil", x, y, 0.38, { r: 88, hue: w.edge });
        }
        this.add("impact", x, y, 0.18, {
          crit,
          pet,
          angle: Math.random() * 3,
          style: w,
        });
        let lane = 0;
        for (const e of this.items)
          if (
            e.kind === "number" &&
            Math.abs(e.x - x) < 45 &&
            Math.abs(e.y - y) < 105 &&
            e.left > 0.23
          )
            lane++;
        this.add(
          "number",
          x + (lane % 2 ? 34 : -16),
          y - 39 - 22 * (lane % 3),
          0.65,
          { d, crit, hurt, pet },
        );
        this.scatter(
          x,
          y,
          w ? o.tier.sparks : pet ? 5 : crit ? 22 : 11,
          w ? w.edge : hurt ? "#ff687e" : crit ? "#ffd357" : "#90ffff",
          o.angle,
          crit ? 650 : 460,
          w && o.tier.rank >= 2 ? w.id : "",
        );
        break;
      }
      case "pop":
        if (o.type === 3) {
          this.slow = 0.38;
          this.zoom = 0.089;
          this.dark = 0.6;
          this.add("finish", x, y, 0.89, { size: o.size, face: o.face });
          this.scatter(x, y, 64, "#ffdd7a", null, 530);
        } else this.scatter(x, y, 22, "#d4b1ff", null, 390);
        this.add("death", x, y, 0.46, { size: o.size });
        break;
      case "orb":
        this.spawnOrbs(o, d, o.type === 3 ? 12 : 5);
        break;
      case "drop": {
        const rar = Math.min(5, Math.max(0, d || 0));
        const col = RARITIES[rar]?.color || "#ffd86b";
        if (rar >= 2) {
          this.add("pillar", o.x, o.y, rar >= 4 ? 1.8 : 1.15, {
            hue: col,
            rar,
          });
        }
        this.scatter(o.x, o.y - 24, 14 + rar * 4, col, -1.57, 290);
        break;
      }
      case "oath":
        this.title = 0.585;
        this.dark = 0.66;
        this.zoom = 0.075;
        this.add("seal", x, o.y, 0.97, { size: 700 });
        break;
      case "gather":
        this.add("seal", x, o.y, 0.59, { size: 514 });
        this.dark = 0.4;
        break;
      case "nova":
      case "spell": {
        const full = type === "nova";
        this.add("bloom", x, y, 0.61, { size: full ? 735 : 510 });
        this.add("ring", x, o.y, 0.45, {
          r: full ? 370 : 260,
          hue: full ? "#f4a4ff" : "#98e4ff",
        });
        this.kick = (full ? 15 : 9) * this.shakeScale;
        this.zoom = 0.082;
        this.light = this.lite ? 0.06 : full ? 0.24 : 0.1;
        view.freeze = full ? 0.064 : 0.032;
        this.scatter(x, y, full ? 76 : 44, "#ffd883", null, 880);
        break;
      }
      case "level":
      case "heal":
        this.add("seal", x, o.y, 0.66, { size: type === "level" ? 288 : 160 });
        this.scatter(x, y, 20, "#ffec9e", -1.57);
        break;
      case "perfect":
        this.slow = 0.26;
        this.zoom = 0.062;
        this.dark = 0.42;
        this.refract = 0.35;
        this.add("seal", x, o.y, 0.55, { size: 245 });
        this.add("ring", x, o.y, 0.36, { r: 190, hue: "#d19cff" });
        this.scatter(x, y, 26, "#c796ff");
        break;
      case "warp":
        this.add("ghost", o.x, o.y, 0.24, {
          face: o.face || 1,
          id: 12,
          violet: true,
        });
        this.add("ring", o.x, o.y, 0.24, { r: 95, hue: "#d49eff" });
        this.scatter(o.x, o.y - 36, 16, "#cf9bff", null, 340);
        break;
      case "dash":
        this.scatter(x, y, 15, "#b7a2ff", Math.atan2(-o.leap.y, -o.leap.x));
        break;
      case "rustle":
        this.scatter(o.x, o.y - 12, 6, "#a6eb9c", -1.57, 130);
        break;
      case "strike":
      case "rush":
        this.add("impact", x, o.y - 15, 0.24, { crit: true, angle: 2 });
        this.scatter(x, o.y, 18, "#ff5434");
        break;
      case "loot":
        this.scatter(x, y, 22, "#ffc453", -1.57, 335);
        break;
    }
  }

  update(dt) {
    for (const k of ["zoom", "kick", "light", "dark", "frost", "refract"])
      this[k] *= Math.exp(-dt * (k === "dark" ? 5 : 12));
    this.title = Math.max(0, this.title - dt);
    this.slow = Math.max(0, this.slow - dt);
  }

  ground(v, img, game) {
    const c = v.c;
    if (game.arena || this.dark > 0.003 || this.title) {
      c.fillStyle =
        "rgba(8,8,46," +
        ((game.arena ? 0.29 : 0) +
          Math.max(this.title ? 0.35 : 0, this.dark) *
            (this.lite ? 0.13 : 0.78)) +
        ")";
      c.fillRect(v.x - 40, v.y - 40, v.w + 80, v.h + 80);
    }
    if (game.arena) {
      stamp(c, img, 2, 760, 502, 850, 684, v.t * 0.04, 0.25);
    }
    for (const e of this.items) {
      if (e.kind === "foot") {
        const u = e.left / e.life,
          r = (4 + (1 - u) * 17) * (0.6 + 0.4 * e.size);
        c.save();
        c.globalAlpha = u * Math.min(1, this.detail);
        if (e.zone === 3) {
          v.circle(e.x, e.y, r, null, "#d5fcff", 1.8, r * 0.42);
          v.circle(e.x, e.y, r * 0.6, null, "#84eaff", 1, r * 0.25);
        } else {
          v.circle(
            e.x,
            e.y,
            r,
            e.zone === 2 ? "#d7d6ff63" : "#ffe7af5e",
            "",
            0,
            r * 0.36,
          );
        }
        c.restore();
        continue;
      }
      if (e.kind === "sigil") {
        const u = e.left / e.life,
          r = e.r * (1 - u * u);
        c.save();
        c.translate(e.x, e.y);
        c.scale(1, 0.63);
        c.rotate(u * 0.7);
        c.globalAlpha = u * Math.min(1, this.detail);
        v.circle(0, 0, r, null, e.hue, 2);
        v.circle(0, 0, r * 0.84, null, e.hue, 1);
        for (let j = 0; j < 8; j++) {
          c.rotate(tau / 8);
          crystal(c, 0, r * 0.93, 9, e.hue);
        }
        c.restore();
        continue;
      }
      if (e.kind === "crack") {
        const t = 1 - e.left / e.life;
        c.save();
        c.translate(e.x, e.y);
        c.rotate(e.a);
        c.globalAlpha = clamp((1 - t) * 1.4, 0, 0.85);
        c.strokeStyle = e.hue || "#ffbe73";
        c.lineWidth = 3;
        for (let i = -2; i <= 2; i++) {
          const ang = i * 0.45;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(Math.cos(ang) * 42, Math.sin(ang) * 26);
          c.lineTo(Math.cos(ang + 0.14) * 86, Math.sin(ang + 0.14) * 48);
          c.stroke();
        }
        c.restore();
        continue;
      }
      if (e.kind === "ring") {
        const t = 1 - e.left / e.life,
          q = fade(t);
        c.save();
        c.globalAlpha = clamp((1 - t) * 1.2, 0, 0.9);
        v.circle(
          e.x,
          e.y,
          e.r * q,
          null,
          e.hue,
          4 * (1 - t) + 1,
          e.r * q * 0.46,
        );
        c.restore();
        continue;
      }
      if (e.kind === "bloom") {
        c.save();
        c.translate(e.x, e.y);
        const t = 1 - e.left / e.life,
          q = fade(t),
          r = e.size * (0.25 + 0.75 * q);
        c.globalAlpha = Math.min(0.91, (1 - t) * 1.45);
        v.localGlow(0, 0, r * 0.68, "#862dffd3");
        for (let i = -2; i <= 2; i++)
          beam(
            c,
            i * r * 0.18,
            -220,
            r * 1.5,
            (24 + 20 * Math.cos(i * 4)) * (1 - t),
            -1.31,
            "#9983ff",
          );
        stamp(c, img, 3, 0, 0, r, r, 0.28 * t, 0.79);
        beam(c, 0, 0, r * 1.75, 18 * (1 - t), 0, "#fe9bff");
        c.restore();
        continue;
      }
      if (e.kind !== "seal") continue;
      const t = 1 - e.left / e.life,
        r = e.size * fade(Math.min(1, t * 3));
      c.save();
      c.translate(e.x, e.y);
      c.scale(1, 0.78);
      v.localGlow(0, 0, r * 0.67, "#6b24fe91");
      stamp(c, img, 2, 0, 0, r, r, t * 1.65, Math.min(1, 3 - 3 * t));
      stamp(c, img, 2, 0, 0, r * 0.66, r * 0.66, -t * 2.1, (1 - t) * 0.75);
      c.restore();
    }
  }

  paint(v, img, dt, game) {
    const c = v.c;
    for (const e of this.items) {
      e.left -= dt;
      if (
        e.left <= 0 ||
        e.kind === "seal" ||
        e.kind === "foot" ||
        e.kind === "sigil" ||
        e.kind === "number" ||
        e.kind === "crack" ||
        e.kind === "ring"
      )
        continue;
      const t = 1 - e.left / e.life,
        q = fade(t);
      c.save();
      c.translate(e.x, e.y);
      c.globalAlpha = Math.min(1, 1.6 * (1 - t)) * (this.lite ? 0.66 : 1);
      if (e.kind === "slash") {
        drawBlade(v, e, t, q, this.detail);
      } else if (e.kind === "drive") {
        c.rotate(e.a);
        beam(c, 100, 0, 250, 19 * (1 - t), 0, "#ff88bf");
        if (this.detail > 0.5) beam(c, 100, -12, 230, 5, 0, "#ffb443");
      } else if (e.kind === "plume" && this.detail > 0.6) {
        c.rotate(e.a);
        for (let i = -3; i <= 3; i++) {
          c.save();
          c.translate(q * 64, i * (6 + q * 11));
          c.rotate(i * 0.21 - t * 0.7);
          v.circle(
            0,
            0,
            14 * (1 - t),
            i % 2 ? e.hue : e.style.edge,
            "",
            0,
            2.4,
          );
          c.restore();
        }
      } else if (e.kind === "pillar") {
        // High-rarity loot light pillar
        const h = (140 + e.rar * 42) * Math.min(1, t * 4);
        const w = (16 + e.rar * 4) * (1 - t * 0.45);
        c.drawImage(pillars[e.rar], -w / 2, -h, w, h);
        v.circle(0, 0, w * 1.3, e.hue + "55", e.hue, 2, w * 0.45);
      } else if (e.kind === "impact") {
        const r = (e.crit ? 200 : e.pet ? 66 : 128) * (0.46 + 0.68 * q);
        const size = r * Math.min(1, 0.4 + this.detail * 0.6);
        if (e.style) {
          v.localGlow(0, 0, size * 0.56, e.style.hue);
          beam(c, 0, 0, size, 8 * (1 - t), e.angle, e.style.hue);
          if (e.style.id === "frost")
            crystal(c, 0, 0, 18 * (1 - t), e.style.hue);
        } else stamp(c, img, 3, 0, 0, size, size, e.angle);
        beam(
          c,
          0,
          0,
          size * 1.3,
          6 * (1 - t),
          -0.4,
          e.style?.edge || "#ffbe36",
        );
      } else if (e.kind === "bloom") {
        const r = e.size * (0.25 + 0.75 * q);
        stamp(c, img, 0, 0, 0, r, r * 0.78, t * 3, 0.76);
        stamp(c, img, 1, 0, 0, r, r * 0.78, t * 3 + Math.PI, 0.76);
      } else if (e.kind === "finish") {
        const r = e.size;
        if (t < 0.7) {
          c.save();
          c.globalAlpha = 1 - t / 0.7;
          v.sprite(
            "folk",
            6,
            0,
            r * 0.44 + 24 * t,
            r,
            e.face,
            -e.face * t * 0.35,
          );
          c.restore();
        }
        beam(c, 0, 0, 750 * q, 24 * (1 - t), -0.22, "#fda7ff");
        beam(c, 0, 0, 650 * q, 14 * (1 - t), 0.82, "#ffc54c");
        if (t > 0.27) {
          const u = (t - 0.27) / 0.73;
          stamp(c, img, 2, 0, 0, r * 2 * q, r * 2 * q, u, 1 - u);
          for (let i = 0; i < 20; i++) {
            const angle = i * 2.4;
            beam(
              c,
              Math.cos(angle) * u * 244,
              Math.sin(angle) * u * 179,
              55 * (1 - u),
              4,
              angle,
              "#ffc35b",
            );
          }
        }
      } else if (e.kind === "death") {
        stamp(c, img, 3, 0, 0, e.size * (1 + q), e.size * (1 + q), q * 0.33);
      } else if (e.kind === "ghost") {
        c.globalAlpha *= e.violet ? 0.5 : 0.25;
        if (e.hue) v.localGlow(0, -62, 65, e.hue);
        if (e.violet) v.localGlow(0, -45, 58, "#c27dffaa");
        v.sprite("combat", e.id, 0, 0, 130, e.face);
      }
      c.restore();
    }

    const p = game.p;
    if (p.shield > 0) {
      const parry = p.shield > arts.guard.duration - arts.guard.parry;
      c.save();
      c.translate(p.x, p.y - 57);
      c.rotate(v.t * 1.6);
      v.circle(
        0,
        0,
        64,
        "#65ffd719",
        parry ? "#fff49a" : "#6dfbd9",
        parry ? 4 : 2,
      );
      for (let j = 0; j < 6; j++) {
        c.rotate(tau / 6);
        crystal(c, 0, 63, parry ? 12 : 7, "#96ffe4");
      }
      c.restore();
    }
    if (p.wave > 0) {
      const r = arts.frost.range * (1 - p.wave / arts.frost.duration);
      c.save();
      c.translate(p.waveX, p.waveY);
      c.globalAlpha = Math.min(1, 0.48 + this.detail * 0.5);
      v.circle(0, 0, r, "#75deff1f", "#a5f6ff", 3);
      const count = Math.round(5 + 12 * this.detail);
      for (let i = 0; i < count; i++) {
        c.rotate(tau / count);
        crystal(c, 0, r, 12, "#58cfff");
      }
      c.restore();
    }

    // Magnetic XP & loot orbs
    c.save();
    for (const o of this.orbs) {
      if (o.left <= 0) continue;
      o.left -= dt;
      const t = 1 - o.left / o.life;
      if (o.target && t > 0.2) {
        const dx = o.target.x - o.x;
        const dy = o.target.y - 36 - o.y;
        const d = Math.hypot(dx, dy) || 1;
        const pull = 780 * t;
        o.vx += ((dx / d) * pull - o.vx) * Math.min(1, dt * 10);
        o.vy += ((dy / d) * pull - o.vy) * Math.min(1, dt * 10);
        if (d < 22) o.left = 0;
      }
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      c.globalAlpha = clamp(o.left * 3, 0, 1);
      v.circle(o.x, o.y, 4.5, o.hue, "#ffffff", 1.2);
    }
    c.restore();

    // Pooled spark particles
    c.save();
    c.globalCompositeOperation = "lighter";
    c.lineCap = "round";
    for (const p of this.pool) {
      if (p.left <= 0) continue;
      p.left -= dt;
      const t = Math.max(0, p.left / p.life);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy +=
        (p.shape === "flame" ? -90 : p.shape === "night" ? 600 : 430) * dt;
      p.vx *= Math.exp(-4 * dt);
      if (!v.inView(p.x, p.y, 40)) continue;
      c.globalAlpha = t * (this.lite ? 0.48 : 1);
      if (p.shape === "frost" || p.shape === "night") {
        crystal(
          c,
          p.x,
          p.y,
          p.width * (p.shape === "night" ? 2 : 3) * t,
          p.hue,
        );
        continue;
      }
      if (p.shape === "bell" || p.shape === "dust") {
        c.save();
        c.translate(p.x, p.y);
        c.rotate(t * 5 + p.width);
        v.circle(0, 0, p.width * 2, p.hue, "", 0, p.width * 0.72);
        c.restore();
        continue;
      }
      c.strokeStyle = p.hue;
      c.lineWidth = p.width * t;
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
      c.stroke();
    }
    c.restore();

    // Damage popups
    for (const e of this.items) {
      if (e.kind !== "number" || e.left <= 0) continue;
      const t = 1 - e.left / e.life;
      c.save();
      c.translate(e.x, e.y - 54 * Math.sqrt(t));
      c.globalAlpha = Math.min(1, (1 - t) * 3);
      c.rotate(-0.095);
      const sz =
        (e.crit ? 36 : e.pet ? 17 : 24) *
        (1 + 0.44 * Math.sin(t * 14) * Math.exp(-6 * t));
      c.font = "italic 1000 " + sz + "px Georgia,serif";
      c.textAlign = "center";
      c.lineWidth = 4;
      c.lineJoin = "round";
      c.strokeStyle = "#271738";
      const str = (e.hurt ? "−" : "") + e.d + (e.crit ? "!" : "");
      c.strokeText(str, 0, 0);
      c.fillStyle = e.hurt
        ? "#ff718f"
        : e.crit
          ? "#ffdf72"
          : e.pet
            ? "#ffe6a8"
            : "white";
      c.fillText(str, 0, 0);
      c.restore();
    }
    let alive = 0;
    for (const e of this.items) {
      if (e.left > 0) this.items[alive++] = e;
      else this.free.push(e);
    }
    this.items.length = alive;
  }

  overlay(v, oath, game) {
    const c = v.c,
      w = v.w,
      h = v.h;
    c.save();
    c.translate(v.x, v.y);
    if (this.refract > 0.02 && !this.lite) {
      c.strokeStyle = `rgba(198,146,255,${this.refract * 0.7})`;
      c.lineWidth = 10;
      c.strokeRect(6, 6, w - 12, h - 12);
    }
    if (this.frost > 0.015 || this.light > 0.01) {
      c.globalAlpha = this.lite ? 0.26 : 1;
      c.fillStyle =
        this.frost > 0.015
          ? "rgba(196,18,55," + this.frost + ")"
          : "rgba(255,248,228," + this.light + ")";
      c.fillRect(0, 0, w, h);
    }
    if (this.title > 0 && !this.lite && this.allowCutin) {
      const t = 1 - this.title / 0.585,
        vis = Math.min(1, 6 * t, 6 * (1 - t)),
        hh = Math.min(h * 0.48, w * 0.48),
        mid = h * 0.43;
      c.globalAlpha = vis;
      c.beginPath();
      c.moveTo(0, mid - 0.42 * hh);
      c.lineTo(w, mid - 0.63 * hh);
      c.lineTo(w, mid + 0.4 * hh);
      c.lineTo(0, mid + 0.61 * hh);
      c.closePath();
      c.save();
      c.clip();
      const width = w * (1.26 - t * 0.18),
        height = width / 2;
      c.drawImage(oath, (w - width) * 0.6, mid - height * 0.48, width, height);
      c.drawImage(shade, 0, 0, w * 0.54, h);
      c.restore();
      c.strokeStyle = "#ffe6aa";
      c.lineWidth = 2;
      c.stroke();
      c.translate(w * (0.072 + 0.04 * t), mid + hh * 0.12);
      c.rotate(-0.074);
      c.textAlign = "left";
      c.font =
        "bold " + Math.min(58, w * 0.071) + 'px "Noto Serif CJK SC",serif';
      c.fillStyle = "white";
      c.fillText("星龙 · 断夜", 0, 0);
    }
    c.restore();
  }
}
