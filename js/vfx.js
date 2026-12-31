import {lootFlight218} from "./field218.js";
import {paintRelic217} from "./forgeArt217.js";
import { silk, bakeSilk } from "./silk212.js";
import {Lens242,tuning242,impactTime242} from "./tempo242.js";
import { contactDuration, paintContact, linkSpark242, flourish242 } from "./impact212.js";
import { starfall, tintFor } from "./bladeLight.js";
import { bakeNightfall, paintRelease } from "./nightfall215.js";
import { WEAPONS } from "./arsenal.js";
import { IMPACT } from "./nightfallFilm.js";
import { Nightfall, drawNightfall } from "./nightfall.js";
import { clamp } from "./world.js";
import { arts, strikes, computeHitStop } from "./combat.js";
import { RARITIES, styles, weaponTier } from "./gear.js";
import { WEAPON_VISUAL_SPECS } from "./swordMotion.js";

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
  if (!img) return;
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
let shade, focalMask, edgeVignette, windRing, moonEdge, ward, goldWard, bellPetal;
function surface(w, h) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  return cv.getContext("2d");
}

// All gradients (including weapon palettes, armor-block sparks, loot, burst and cut-in effects) are baked once at preload.
export function bakeEffects() {
  if (shade) return;
  bakeSilk();
  bakeNightfall();
  const colorSet = new Set([
    "#eafcff",
    "#9983ff",
    "#fe9bff",
    "#ffbe36",
    "#fda7ff",
    "#ffc54c",
    "#ffc35b",
    "#92faff",
    "#ff88bf",
    "#fff4be",
    "#ffaa44",
    "#ffe896",
    "#b782ff",
    "#ffdf8c",
    "#d9c2ff",
    "#ffe27a",
    "#ffffff",
  ]);
  for (const w of styles) {
    colorSet.add(w.hue);
    colorSet.add(w.edge);
    const variants = [];
    for (let rank = 0; rank < RARITIES.length; rank++) {
      const g = surface(272, 460),
        tier = weaponTier(rank);
      g.translate(35, 230);
      const grad = g.createLinearGradient(0, -213, 0, 206);
      grad.addColorStop(0, w.hue + (rank ? "00" : "77"));
      grad.addColorStop(0.45, w.hue + "dc");
      grad.addColorStop(0.84, rank >= 5 ? w.edge : w.hue);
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
  for (const spec of Object.values(WEAPON_VISUAL_SPECS)) {
    colorSet.add(spec.core);
    colorSet.add(spec.primary);
    colorSet.add(spec.secondary);
    colorSet.add(spec.shear);
  }
  for (const rgb of colorSet) {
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
  // Reusable, soft-edged local vignette. Keep the focal point transparent.
  const mask = surface(384, 384);
  mask.translate(192, 192);
  mask.lineWidth = 6;
  for (let i = 0; i < 32; i++) {
    mask.beginPath();
    mask.arc(0, 0, i * 6 + 3, 0, tau);
    mask.strokeStyle = "rgba(27,9,53," + (0.75 * Math.sin(Math.PI * (i + 0.5) / 32) ** 2) + ")";
    mask.stroke();
  }
  focalMask = mask.canvas;
  // Pre-baked screen-edge vignette for Boss poise-break emphasis (zero per-frame gradient).
  const vig = surface(256, 256);
  const vg = typeof vig.createRadialGradient === "function"
    ? vig.createRadialGradient(128, 128, 66, 128, 128, 168)
    : null;
  if (vg) {
    vg.addColorStop(0, "rgba(10, 6, 28, 0)");
    vg.addColorStop(0.68, "rgba(12, 8, 34, 0.22)");
    vg.addColorStop(1, "rgba(6, 4, 20, 0.82)");
    vig.fillStyle = vg;
    vig.fillRect(0, 0, 256, 256);
  } else {
    vig.translate(128, 128);
    vig.lineWidth = 8;
    for (let i = 10; i < 22; i++) {
      vig.beginPath();
      vig.arc(0, 0, i * 8, 0, tau);
      vig.strokeStyle = "rgba(8,5,24," + ((i - 9) / 14 * 0.65).toFixed(3) + ")";
      vig.stroke();
    }
  }
  edgeVignette = vig.canvas;

  const ring = surface(108, 124);
  ring.translate(54, 64);
  ring.lineJoin = "round";
  for (let i = 0; i < 2; i++) {
    ring.strokeStyle = i ? "#deffff" : "#147892";
    ring.lineWidth = i ? 5 : 10;
    ring.beginPath();
    ring.ellipse(0, 9, 38, 11, -0.32, 0.55, tau);
    ring.stroke();
    ring.beginPath();
    ring.moveTo(-17, -17);
    ring.lineTo(0, -39);
    ring.lineTo(17, -17);
    ring.moveTo(0, -38);
    ring.lineTo(0, 29);
    ring.stroke();
  }
  windRing = ring.canvas;

}
export function bakeMoon() {
  if (moonEdge) return;
  // The diving slash sweeps from above the shoulder to the point of impact.
  const moon = surface(440,640);
  const enamel = moon.createLinearGradient(0,24,0,619);
  enamel.addColorStop(0,"#c2bbff00");
  enamel.addColorStop(.26,"#9166ef9a");
  enamel.addColorStop(.55,"#4230ae");
  enamel.addColorStop(.77,"#91eeff");
  enamel.addColorStop(1,"#fffce1");
  moon.fillStyle=enamel;
  moon.fill(new Path2D("M42 14C442 40 556 426 105 627C445 381 336 84 42 14Z"));
  moon.fillStyle="#8b6cff88";
  moon.fill(new Path2D("M220 113Q406 299 166 517Q379 275 220 113"));
  moon.fillStyle="#fff7cd";
  moon.shadowColor="#ffa455";moon.shadowBlur=12;
  moon.fill(new Path2D("M42 14C442 40 556 426 105 627C537 414 433 52 42 14Z"));
  moon.fillStyle="#ffffff";moon.shadowColor="#4bdfff";
  moon.fill(new Path2D("M207 80Q534 323 192 561Q495 311 207 80 M88 621Q455 425 381 206Q466 418 88 621"));
  moonEdge=moon.canvas;
  // Separate facets keep the active parry window golden even on the lowest preset.
  for (const gold of [false, true]) {
    const s = surface(192, 76);
    const enamel = s.createLinearGradient(0, 0, 0, 74);
    enamel.addColorStop(0, gold ? "#ffa369" : "#7fffea");
    enamel.addColorStop(.5, gold ? "#fff8c6" : "#a6fdff");
    enamel.addColorStop(1, gold ? "#e2831910" : "#12568910");
    s.fillStyle = enamel;
    s.fill(new Path2D("M4 35Q96 -9 188 35L147 71L96 45L45 71Z"));
    s.fillStyle = gold ? "#d56430" : "#2a819c";
    s.fill(new Path2D("M96 2L119 20L96 57L73 20Z"));
    s.fillStyle = "#fff8d6";
    s.fill(new Path2D("M96 0L106 16L160 20L108 24L96 50L84 24L32 20L86 16Z"));
    s.fillStyle = gold ? "#f99c35" : "#37bdc5";
    s.fill(new Path2D("M96 8L102 21L96 35L90 21Z"));
    if (gold) goldWard = s.canvas;
    else ward = s.canvas;
  }
  const petal = surface(68, 34);
  petal.fillStyle = "#ffcbe8";
  petal.fill(new Path2D("M0 19Q26 -11 65 6L55 12L66 17Q44 47 0 19Z"));
  petal.fillStyle = "#fff6e6";
  petal.fill(new Path2D("M0 19Q30 -12 65 6Q34 1 0 19"));
  bellPetal = petal.canvas;
}

const skyInk250=["#b782ff","#ff88bf","#92faff","#fe9bff","#d9c2ff","#ffaa44"];
function beam(c, x, y, len, width, angle, rgb) {
  const img = beams.get(rgb) || beams.get("#ffbe36");
  if (!img || !(len > 0) || !(width > 0)) return;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.drawImage(img, -len / 2, -width, len, width * 2);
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

// Measured sprite bounds rather than equal quarters; leave room for shard tips.
// Columns are frost, bell, flame, night (same ordering as gear.styles).
const cells = {
  frost: [0, 0, 624, 593],
  bell: [631, 0, 623, 593],
  flame: [0, 597, 624, 650],
  night: [625, 597, 629, 650],
};
function element(c, sheet, w, size, aspect = 1) {
  if (!sheet) return;
  const cell = cells[w.id];
  if (!cell) return;
  const s = sheet.width / 1254;
  c.drawImage(
    sheet,
    cell[0] * s,
    cell[1] * s,
    cell[2] * s,
    cell[3] * s,
    -size / 2,
    (-size * aspect) / 2,
    size,
    size * aspect,
  );
}

// One continuous blade surface, sampled once per swing per frame. All layers
// share the same silhouette so the highlight can't slip off the cutting edge.
const samples = 48;
const edgeX = new Float32Array(samples + 1), edgeY = new Float32Array(samples + 1);
const dx = new Float32Array(samples + 1), dy = new Float32Array(samples + 1);
const enamel = {
  frost: ["#2542cb","#198cff","#94fcff"],
  bell: ["#066781","#10cda6","#bdfff7"],
  flame: ["#701597","#f33851","#ffd269"],
  night: ["#130b52","#6045ef","#9caaff"],
};

function facet(c, color, alpha, outer, inner, start = 0, end = samples) {
  c.fillStyle = color;
  c.globalAlpha = alpha;
  c.beginPath();
  for (let i = start; i <= end; ++i)
    c.lineTo(edgeX[i] + dx[i] * outer, edgeY[i] + dy[i] * outer);
  for (let i = end; i >= start; --i) {
    // Feather the ends of partial facets to a point.
    const f = outer + (inner - outer) * Math.min(1, (end-i)/5, (i-start)/6);
    c.lineTo(edgeX[i] + dx[i] * f, edgeY[i] + dy[i] * f);
  }
  c.fill();
}

function drawBlade(v, e, t, q, detail) {
  const c = v.c, k = e.k, thrust = k === 2, spin = k === 3;
  const rank = e.tier?.rank || 0, lite = detail < 0.45;
  const w = WEAPON_VISUAL_SPECS[e.style?.id] || WEAPON_VISUAL_SPECS.frost;
  const colors = enamel[w.id], alpha = c.globalAlpha;
  const boost = e.chargeTier ? 0.93 + 0.14 * e.chargeTier : 1;
  // Let the arc follow the longer point without changing melee reach.
  const radius = 1.10 * strikes[k].reach * (0.86 + 0.013 * rank) * boost * (0.63 + 0.43*q);
  const width = 1.08 * (thrust ? 12 : k === 4 ? 32 : spin ? 24 : 21) * w.widthMult *
    boost * (0.86 + rank * 0.065) * (1 - 0.64*t*t);
  const head = -0.34 + (spin ? 3.32 : 1.93) * q;
  const sweep = (spin ? 5.35 : k === 4 ? 2.98 : 2.62) *
    (0.55 + 0.45*q) * (1 - 0.68*t*t*t);
  c.rotate(e.a);
  c.scale(1, (k === 1 || e.reverse ? -1 : 1) *
    (spin ? 0.49 : k === 0 ? 0.75 : k === 4 ? 1.09 : 1));
  for (let i = 0; i <= samples; ++i) {
    const u = i/samples;
    const a = head - sweep * (1-u);
    const nx = thrust ? 0 : Math.cos(a), ny = thrust ? 1 : Math.sin(a);
    const r = radius * (spin ? 0.86 + 0.14*u : 0.54 + 0.46*u);
    const taper = thrust ? Math.min(u/0.68, (1-u)/0.32)
      : Math.sin(Math.PI*u) * (0.48 + u);
    edgeX[i] = thrust ? radius * (0.1 + 0.935*u + 0.42*t*t*(1-u)) : nx*r;
    edgeY[i] = thrust ? 0 : ny*r;
    dx[i] = width*taper*nx;
    dy[i] = width*taper*ny;
  }
  if (!lite) {
    silk(c, w.id, edgeX, edgeY, dx, dy, t, alpha, Math.round((2+rank)*detail));
    return;
  }
  // One non-additive bevel and a white point on reduced FX.
  c.globalCompositeOperation = "source-over";
  facet(c, colors[0], alpha*.83, .28, -.96);
  facet(c, colors[1], alpha*.84, .19, -.66);
  facet(c, colors[2], alpha*.9, .18, -.23);
  facet(c, w.core, alpha, .11, -.06);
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
    this.adaptive221=false;this.pressure221=0;
    this.shakeScale = 1.0;
    this.lens242=new Lens242();
    this.stops = new Float64Array(32 * 3);
    this.nightfall = new Nightfall();
    this.reset();
  }

  reset() {
    this.adaptive221=false;this.pressure221=0;
    while (this.items.length) {
      const item=this.items.pop();item.target245=null;this.free.push(item);
    }
    this.kick = 0;
    this.kickDir = { x: 1, y: 0 };
    this.zoom = 0;
    this.light = 0;
    this.dark = 0;
    this.nightfall.stop();
    this.castForm = null;
    this.frost = 0;
    this.bossKillSlow = 0;
    this.breakSlow = 0;
    this.dodgeSlow = 0;
    this.ascendSlow = 0;
    this._manualSlow = 0;
    this.breakVignette = 0;
    this.breakBanner = null;
    this.refract = 0;
    this.stopCount = this.stopHead = this.hitStopAccum = 0;
    this.lens242.reset();
    this.lastCamSwing = -1;
    this.clock = 0;
    this.parryLeft = this.parryFrames = 0;
    this.parryX = this.parryY = 0;
    this.bossFinishCam = 0;
    this.bossFinishTarget = null;
    this.execCam = 0;
    this.execTarget = null;
    this.focus220=this.aimX220=this.aimY220=this.panX220=this.panY220=0;
    this.final220=false;
    this.styleRank = -1;
    this.lowQuality = false;
    this.dragonSpirit = {
      mode: "none",
      timer: 0,
      max: 0.8,
      cooldown: 0,
      x: 0,
      y: 0,
      angle: 0,
      face: 1,
      ambientAlpha: 0,
      lastRank: -1,
    };
    for (const p of this.pool) p.left = 0;
    for (const o of this.orbs) o.left = 0;
  }

  // Track style awakening visual state (purely cosmetic, zero combat modifiers).
  syncStyleRank(rank, p, dt, lowQuality = false, dead = false) {
    this.styleRank = rank;
    this.lowQuality = !!lowQuality;
    const ds = this.dragonSpirit;
    ds.cooldown = Math.max(0, ds.cooldown - dt);
    const eligible = rank >= 5 && !lowQuality && !dead && p && !(p.dragonForm > 0);
    if (!eligible) {
      if (ds.mode !== "none") {
        ds.timer = Math.max(0, Math.min(ds.timer, 0.14) - dt);
        if (ds.timer <= 0) ds.mode = "none";
      }
      ds.ambientAlpha = Math.max(0, ds.ambientAlpha - dt * 4.5);
      ds.lastRank = rank;
      return;
    }
    // Entering SSS: manifest the Astral Dragon Spirit behind Lumi for ~0.8s.
    if (ds.lastRank < 5) {
      ds.mode = "summon";
      ds.timer = ds.max = 0.8;
      ds.face = p.face || 1;
      ds.x = p.x;
      ds.y = p.y - 68;
      ds.angle = 0;
    }
    ds.lastRank = rank;
    if (ds.mode !== "none") {
      ds.timer = Math.max(0, ds.timer - dt);
      if (ds.mode === "summon") {
        ds.x = p.x;
        ds.y = p.y - 68 - (p.airLift || 0);
        ds.face = p.face || 1;
      }
      if (ds.timer <= 0) ds.mode = "none";
      ds.ambientAlpha = Math.max(0, ds.ambientAlpha - dt * 3);
    } else {
      ds.ambientAlpha = Math.min(1, ds.ambientAlpha + dt * 2.2);
    }
  }

  // Trigger directional dragon-spirit sweep on SSS 5th hit, counter, or execute (>= 1.2s throttle).
  triggerDragonSweep(x, y, angle = 0) {
    const ds = this.dragonSpirit;
    if (this.styleRank < 5 || this.lite || this.lowQuality || ds.cooldown > 0) return false;
    ds.mode = "sweep";
    ds.timer = ds.max = 0.54;
    ds.cooldown = 1.25;
    ds.x = x;
    ds.y = y;
    ds.angle = angle;
    ds.face = Math.cos(angle) < 0 ? -1 : 1;
    this.scatter(x, y, 10, "#e2c2ff", angle, 280, "night");
    return true;
  }

  // Drawn behind Lumi so the astral dragon never obscures her face or enemy telegraphs.
  drawDragonSpirit(v, art, p) {
    if (this.lowQuality || !p || p.dragonForm > 0) return;
    const ds = this.dragonSpirit;
    const c = v.c;
    const img = art.dragon_spirit || art.lumi_dragon;
    if (ds.mode !== "none" && ds.timer > 0) {
      const u = clamp(1 - ds.timer / Math.max(0.05, ds.max), 0, 1);
      const enter = clamp(u / 0.2, 0, 1);
      const exit = clamp((1 - u) / 0.34, 0, 1);
      const alpha = Math.min(enter, exit) * (this.lite ? 0.34 : 0.72);
      if (alpha > 0.01 && img && img.width > 0) {
        c.save();
        if (ds.mode === "summon") {
          const rise = (1 - fade(enter)) * 22 + Math.sin(v.t * 4.5) * 4;
          const sc = 0.92 + 0.1 * fade(enter);
          c.translate(ds.x - ds.face * 22, ds.y - 36 - rise);
          c.scale(ds.face * sc, sc);
          c.globalAlpha = alpha;
          c.drawImage(img, -145, -86, 290, 172);
        } else {
          // Sweep along actual attack direction, gracefully elongating and dissipating
          const travel = -48 + fade(u) * 188;
          const sx = ds.x + Math.cos(ds.angle) * travel;
          const sy = ds.y + Math.sin(ds.angle) * travel;
          const flipY = Math.cos(ds.angle) < 0 ? -1 : 1;
          c.translate(sx, sy);
          c.rotate(ds.angle);
          c.scale(1.06 + u * 0.12, flipY * (0.96 - u * 0.14));
          c.globalAlpha = alpha * 0.88;
          c.drawImage(img, -138, -82, 276, 164);
        }
        c.restore();
      }
    }
    // Low-intensity ambient stardust accompaniment while SSS holds
    if (ds.ambientAlpha > 0.04 && !this.lite) {
      c.save();
      c.globalCompositeOperation = "lighter";
      const baseX = p.x;
      const baseY = p.y - 64 - (p.airLift || 0);
      for (let i = 0; i < 5; i++) {
        const a = v.t * 1.9 + (i * tau) / 5;
        const ox = Math.cos(a) * (44 + (i % 2) * 12);
        const oy = Math.sin(a * 1.3) * 24 - 10;
        c.globalAlpha = ds.ambientAlpha * (0.35 + 0.35 * Math.sin(v.t * 4 + i * 1.7));
        crystal(c, baseX + ox, baseY + oy, i % 2 ? 3.4 : 2.5, i % 2 ? "#ffe8a3" : "#d4a8ff");
      }
      c.restore();
    }
  }

  get slow() {
    return Math.max(
      this.bossKillSlow,
      this.breakSlow,
      this.dodgeSlow,
      this.ascendSlow,
      this._manualSlow,
    );
  }

  set slow(v) {
    const val = Math.max(0, Number(v) || 0);
    if (val === 0) {
      this.bossKillSlow = this.breakSlow = this.dodgeSlow = this.ascendSlow = this._manualSlow = 0;
    } else {
      this._manualSlow = val;
    }
  }

  // Prioritized time-scale stack so concurrent slow-mo sources never overwrite or strand recovery:
  // 1. Nightfall video cut-in -> 2. Boss kill cam -> 3. Boss poise break -> 4. Perfect dodge
  // -> 5. Execute launch -> 6. Nightfall illustrated fallback -> 7. Normal (1.0).
  get timeScale() {
    if (this.nightfall.running && this.nightfall.film.active)
      return this.nightfall.duration / IMPACT;
    if (!tuning242.slow) return this.nightfall.running ? .42 : 1;
    if (this.bossKillSlow > 0) return 0.25;
    if (this.breakSlow > 0) return 0.34;
    if (this.dodgeSlow > 0) {
      // 210 ms of focus followed by a continuous return to normal time.
      const t=Math.max(0,1-this.dodgeSlow/.115);
      return .36+.64*t*t*(3-2*t);
    }
    if (this.ascendSlow > 0) return 0.36;
    if (this._manualSlow > 0) return this.bossFinishCam > 0 ? 0.25 : 0.36;
    return this.nightfall.running ? 0.42 : 1;
  }

  get detail() {
    return (this.lite ? .26 : this.particleScale * (this.adaptive221 ? .70 : 1))*tuning242.fx;
  }

  add(kind, x, y, life, data) {
    const e = this.free.pop() || this.items.shift();
    e.kind = kind;
    e.target245 = null;
    e.form = 0;
    e.blocked = false;
    e.chargeTier = 0;
    e.reverse = e.heal = e.dot = e.closeHit = e.bolt244 = false;
    e.x = x;
    e.y = y;
    e.life = e.left = life;
    e.hue = e.style = e.tier = e.sheet = null;
    e.pet = e.crit = e.hurt = e.violet = false;
    if (data) Object.assign(e, data);
    this.items.push(e);
    return e;
  }

  applyHitStop(view, sec, swingSerial = -1) {
    if (!(sec > 0)) return 0;
    // Deduplicate even when on-hit effects interleave targets. Reserve a
    // distinct key for the return edge. A grant is >4ms, so 32 slots suffice.
    if (swingSerial >= 0) {
      for (let i = 0; i < this.stopCount; i++) {
        if (this.stops[((this.stopHead + i) % 32) * 3 + 2] === swingSerial) return 0;
      }
    }
    // A fully-charged impact may use all 15 ticks on a clean window.
    // Rapid hits still share a single 115 ms budget.
    const cap=sec>=.125&&this.stopCount===0?.125:.115;
    const grant = Math.min(sec*tuning242.stop, cap - this.hitStopAccum);
    if (grant <= 0.004) return 0;
    const slot = ((this.stopHead + this.stopCount++) % 32) * 3;
    this.stops[slot] = this.clock + 0.36;
    this.stops[slot + 1] = grant;
    this.stops[slot + 2] = swingSerial;
    this.hitStopAccum += grant;
    view.freeze = Math.max(view.freeze, grant);
    return grant;
  }

  addNumber(x, y, d, opts = {}) {
    if (this.showHits===false && !opts.hurt && !opts.heal) return;
    // Cap simultaneous floating numbers to keep characters readable.
    const MAX_NUMBERS = 14;
    let count = 0;
    let oldest = null;
    for (const e of this.items) {
      if (e.kind !== "number" || e.left <= 0) continue;
      count++;
      if (!e.crit && !e.hurt && (!oldest || e.left < oldest.left)) oldest = e;
    }
    if (count >= MAX_NUMBERS && oldest) {
      oldest.left = 0;
    }
    let lane = 0;
    for (const e of this.items) {
      if (
        e.kind === "number" &&
        Math.abs(e.x - x) < 42 &&
        Math.abs(e.y - y) < 88 &&
        e.left > 0.2
      )
        lane++;
    }
    const spreadX = (lane % 2 ? -1 : 1) * (22 + (lane > 1 ? 13 : 0)) + (opts.dot ? 16 : 0);
    const spreadY = -48 - 27 * Math.floor((lane % 4) / 2);
    return this.add("number", x + spreadX, y + spreadY, opts.dot ? 0.52 : 0.66, {
      d,
      crit: !!opts.crit,
      hurt: !!opts.hurt,
      pet: !!opts.pet,
      heal: !!opts.heal,
      dot: !!opts.dot,
    });
  }

  // A single flurry reads as one rising subtotal. Match the victim AND swing
  // so two overlapping enemies never share a number. Keep all combat events.
  weaveNumber245(o,y,d,crit,serial) {
    if(this.showHits===false)return;
    let side=0;
    for(let i=this.items.length-1;i>=0;i--){
      const e=this.items[i];
      if(e.kind!=="number"||e.target245!==o||e.left<=0)continue;
      if(e.serial245===serial){
        e.d+=d;e.crit ||= crit;
        return e;
      }
      if(!side)side=-e.side245;
    }
    const e=this.addNumber(o.x,y,d,{crit});
    e.serial245=serial;e.target245=o;e.side245=side||1;
    e.life=e.left=.46;
    e.x=o.x+e.side245*53;e.y=y-88;
    return e;
  }

  scatter(x, y, n, hue, angle = null, force = 430, shape = "", linger = 0) {
    let count = Math.round(n * tuning242.fx * this.particleScale * (this.lite ? 0.5 : 1) * (this.adaptive221?.63:1));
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
    const contact = type === "hit" ? Math.min(23, (o.size || 70) * 0.16) : 0;
    const x = o.x - contact * Math.cos(o.angle || 0),
      y = o.y - (o.size || 116) * 0.45 - (o.lift || o.airLift || 0)
        - contact * Math.sin(o.angle || 0);
    switch (type) {
      case "focus242":
        if(!this.lite&&tuning242.slow)this._manualSlow=Math.max(this._manualSlow,.166);
        this.lens242.follow(x,y,.23);
        break;
      case "step": {
        const surface = crit || (d === 3 ? "water" : d === 2 ? "snow" : d === 1 ? "grass" : "stone");
        const foot = this.add(
          "foot",
          x + (Math.floor(o.gait.phase) % 2 ? 8 : -8),
          o.y - 2,
          0.38,
        );
        foot.zone = d;
        foot.surface = surface;
        foot.size = o.gait.amplitude;
        if (this.detail >= 0.5) {
          const col =
            surface === "water"
              ? "#a4f5ff"
              : surface === "grass"
                ? "#93ffc4"
                : surface === "snow"
                  ? "#e6e2ff"
                  : "#efe2be";
          const shape =
            surface === "water"
              ? "frost"
              : surface === "grass"
                ? "bell"
                : "dust";
          this.scatter(foot.x, foot.y, surface === "water" ? 4 : 3, col, -1.55, 86, shape);
        }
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
          view.freeze = Math.max(view.freeze, 0.076*tuning242.stop);
          if (!this.lite) {
            this.parryLeft = 0.024;
            this.parryFrames = 2;
            this.parryX = x + (o.face || 1) * 34;
            this.parryY = y;
          }
          this.add("cross", x, y, 0.22, { a: 0, size: 115 });
          if(!this.lite){
            const direction=Math.atan2(o.aim?.y||0,o.aim?.x??o.face??1);
            this.kickDir.x=Math.cos(direction);
            this.kickDir.y=Math.sin(direction);
            this.zoom=Math.max(this.zoom,.022);
            this.scatter(x,y,7,"#b8fff2",direction,485,"shard");
          }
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
      case "windup": {
        if (this.detail < 0.5) break;
        // Brief, narrow anticipation glint. No contact burst until the actual hit.
        const a = Math.atan2(o.aim.y, o.aim.x);
        this.add("glint", x, y, strikes[o.combo].hit / (o.atkSpeed || 1), {
          a,
          style: o.style,
          k: o.combo,
        });
        break;
      }
      case "cut":
      case "reverse":
      case "followCut": {
        if (o.bossDive) break;
        if(type==="followCut"&&o.follow==="execute"&&o.ars)break;
        if (type === "followCut" && o.follow === "air" && d === 3) {
          this.add("foot", x, o.y, .31, {zone:0, size:1.55});
          this.add("ring", x, o.y, .26, {r:128, hue:"#f3dca5"});
          this.scatter(x, o.y-3, 11, "#edd9c5", -1.57, 227, "dust");
        }
        const a = Math.atan2(o.aim.y, o.aim.x);
        const k = type === "reverse" ? 3 : type === "cut" ? o.combo
          : o.follow === "execute" ? 2 : d === 3 ? 4 : d;
        const dur = type === "cut" ? strikes[k].span * 0.64 / (o.atkSpeed || 1)
          : k === 4 ? 0.25 : 0.13;
        this.add("slash", x, y, dur, {
          a,
          k,
          reverse: type === "reverse",
          style: o.style || styles[0],
          tier: o.tier || weaponTier(0),
        });
        if (type === "cut" && k === 4) {
          this.triggerDragonSweep(x, y - 16, a);
        }
        break;
      }
      case "unsheathe":
      case "sheathe":
        if (type === "sheathe" && o.attack > 0) break;
        this.scatter(x + (o.face||1)*23,y,7,"#cab1ff",-1.57,113,"night");
        this.scatter(x + (o.face||1)*23,y,4,"#ffe3a0",-1.42,83,"bell");
        break;
      case "ascend":
        this.form250=o.ars?.weapon||0;
        if (!this.lite) this.ascendSlow = Math.max(this.ascendSlow, 0.14);
        this.add("ring", x, o.y, 0.34, { r: 112, hue: "#d9c2ff" });
        if (!this.lite) this.add("ring", x, o.y, 0.24, { r: 68, hue: "#fff3c4" });
        this.scatter(x, o.y - 4, 16, "#dfc0ff", -1.57, 270, "night");
        this.scatter(x, o.y - 2, 8, "#ffe79b", -1.57, 210, "bell");
        break;
      case "diveImpact":
        if(this.form250>0){
          const ink=skyInk250[this.form250];
          this.add("ring",x,o.y,.32,{r:145,hue:ink});
          this.scatter(x,o.y-8,this.lite?4:13,ink,-1.57,320,"shard",.1);
          break;
        }
        this.add("lunar", x, o.y, 0.235, { face: d });
        this.add("cross", x, o.y - 38, 0.24, { a: d < 0 ? 0.32 : -0.32, size: 225 });
        this.add("ring", x, o.y, 0.42, { r: 192, hue: "#c9a6ff" });
        this.add("ring", x, o.y, 0.28, { r: 124, hue: "#ffe7aa" });
        this.add("crack", x, o.y, 0.64, { a: d < 0 ? Math.PI : 0, hue: "#ffe1a0", vertical: true });
        this.scatter(x, o.y - 8, 16, "#cab5ab", -1.57, 340, "stone");
        this.scatter(x, o.y - 16, 16, "#e8d6ff", -1.57, 426, "night");
        // The confirmed execution hit supplies the weapon-specific finishing stroke.
        break;
      case "pursue":
        this.scatter(x, o.y, 10, "#a7eeff", -1.57, 178, "bell");
        break;
      case "wall":
      case "touchdown":
        this.add("foot", x, o.y, 0.3, { zone: 0, size: type === "wall" ? 1.35 : 1.05 });
        this.scatter(x, o.y - 4, type === "wall" ? 16 : 6, "#d7c3a2", -1.57, type === "wall" ? 245 : 140, type === "wall" ? "stone" : "dust");
        if (type === "wall") {
          if (this.detail > 0.45) this.add("crack", x, o.y, 0.38, { a: o.angle || 0, hue: "#e6cfa4" });
          this.kick = Math.max(this.kick, 2.6 * this.shakeScale);
        }
        break;
      case "rupture": {
        const isBoss = o.type === 3 || o.type === 8;
        if (!this.lite) this.add("crack", x, o.y, isBoss ? 0.56 : 0.44, { a: o.angle || 0, hue: "#ffdd93" });
        const fans=!this.lite&&this.detail>.45;
        if(fans){
          // Two fans of armour chips peel away from the fracture.
          const a=o.angle||0,ink=skyInk250[o.hitMeta?.form]||"#fff6cc";
          for(let side=-1;side<=1;side+=2)this.scatter(x,y,4,ink,a+side*1.15,315,"shard",.09);
        }
        if (isBoss) {
          this.lens242.follow(x,y,.44);
          // Boss poise-break cinematic beat: single-trigger 0.19s slow-mo (~34% speed),
          // ground golden burst, 16 directional crystal shards, subtle edge vignette & gold emblem.
          this.breakSlow = Math.max(this.breakSlow, 0.19);
          this.breakVignette = this.lite ? 0.08 : 0.32;
          this.breakBanner = { timer: 0.78, max: 0.78 };
          this.add("ring", x, o.y, 0.42, { r: 172, hue: "#ffe27a" });
          this.add("ring", x, o.y, 0.28, { r: 96, hue: "#fff6cc" });
          this.add("cross", x, y, 0.26, { a: -0.68, size: 174 });
          this.scatter(x, y, fans?8:16, "#ffe896", o.angle != null ? o.angle : 0, 470, "shard", 0.14);
          this.scatter(x, o.y - 10, 14, "#fff2b5", -1.57, 290, "bell");
          this.kick = Math.max(this.kick, 6.2 * this.shakeScale);
        } else {
          this.add("ring", x, y, 0.28, { r: 108, hue: "#ffe7a3" });
          this.add("cross", x, y, 0.24, { a: -0.72, size: 152 });
          this.scatter(x, y, 22, "#ffcf69", null, 410, "armor");
          this.scatter(x, y, 10, "#fff5cc", null, 340, "frost");
          this.kick = Math.max(this.kick, 4.4 * this.shakeScale);
        }
        break;
      }
      case "hurt":
      case "hit": {
        const hurt = type === "hurt",
          pet = !hurt && (o.source === "pet" || o.source === "starsword" ||
            o.source === "echo" || o.source === "enchant"),
          dot = o.source === "burn" && !hurt;
        const meta = o.hitMeta || {};
        const isExec = !hurt && o.source === "execute";
        const isPlunge = !hurt && o.source === "plunge";
        const heavyHit =
          !hurt &&
          !pet &&
          !dot &&
          (meta.finisher || meta.chargeTier >= 2 || isExec || isPlunge);
        if(meta.linked242&&!hurt)this.add("link242",x,y,.305);
        if (!pet && !dot && !meta.passive242 && !(meta.slot241!=null&&!meta.accent241)) {
          // Deduplicate primary camera kick/zoom when one swing hits multiple targets
          const camSerial =
            !hurt && meta.swingSerial != null
              ? meta.swingSerial + (o.source === "return" ? 0.5 : meta.accent241===2?.25:0)
              : -1;
          const camFresh = hurt || camSerial < 0 || camSerial !== this.lastCamSwing;
          if (camFresh && !hurt && camSerial >= 0) this.lastCamSwing = camSerial;

          if (camFresh) {
            // Phase 7 camera restraint: zero shake on normal light hits; directional micro-kick on crit;
            // crisp brief impulse on heavy finishers / charges / executes.
            const kickAmt = meta.blocked
              ? 0
              : hurt
                ? 6.8
                : isExec
                  ? 6.4
                  : meta.chargeTier >= 3
                    ? 7.2
                    : meta.finisher || isPlunge
                      ? 5.8
                      : meta.weight===4 ? 3.4 : crit || meta.counter
                        ? 2.6
                        : 0;
            if(!hurt&&meta.direct242&&!this.lite&&!kickAmt)this.lens242.tap(o.angle||0,meta.form);
            if (kickAmt > 0) this.kick = Math.max(this.kick, kickAmt * this.shakeScale * (meta.weave245?.46:1));
            if (o.angle != null) {
              this.kickDir.x = Math.cos(o.angle);
              this.kickDir.y = Math.sin(o.angle);
            }
            const zoomAmt = meta.blocked
              ? 0
              : hurt
                ? 0.018
                : isExec
                  ? 0.048
                  : meta.chargeTier >= 3
                    ? 0.058
                    : meta.finisher || isPlunge
                      ? 0.044
                      : meta.weight===4 ? .018 : crit || meta.counter
                        ? 0.016
                        : 0;
            if (zoomAmt > 0) this.zoom = Math.max(this.zoom, this.lite ? 0 : zoomAmt*(meta.weave245?.4:1));
            if(!hurt&&!meta.blocked&&!this.lite&&!this.lowQuality&&this.shakeScale>0&&
               (isExec||crit&&!meta.weave245&&!this.focus220)){
              this.focus220=isExec?.42:.205;this.final220=isExec;
              this.aimX220=x;this.aimY220=y;
            }
            if (isExec && !this.lite) {
              this.execCam = 0.24;
              this.execTarget = { x: o.x, y: o.y - 36 };
            }
          }
          if (hurt) {
            this.applyHitStop(view, 0.038, -1);
          } else {
            // Give only the first and closing contacts of a flurry weight. The
            // existing per-swing and 360 ms guards deduplicate multi-target hits.
            const fallback = meta.slot241!=null ? flowStop241(meta,o.source) : computeHitStop({
              source: o.source || "sword",
              crit,
              finisher: !!meta.finisher,
              chargeTier: meta.chargeTier || 0,
              beat: meta.beat,
              counter: !meta.blocked && meta.counter,
              weight: meta.weight || 1,
              heavyBlade: !!meta.heavyBlade,
            });
            const stopSec=impactTime242(meta,o.source,crit,fallback);
            this.applyHitStop(
              view,
              meta.blocked?stopSec:Math.max(stopSec,meta.edgeCue===3?.063:
                meta.crestBreak?.069:o.source==="sword"&&meta.form===5?.049:meta.edgeCue===1?.034:0),
              meta.swingSerial != null
                ? meta.swingSerial + (o.source === "return" ? 0.5 : meta.accent241===2?.25:0)
                : -1,
            );
            if (stopSec >= 0.066 && !meta.blocked && view.freeze > 0 && !this.lite) {
              o.hitJitter = view.freeze;
              o.jitterAngle = o.angle || 0;
            }
          }
        }
        if (hurt) this.frost = 0.28;
        const w = hurt ? null : o.blade;
        // Piercing hits borrow only the elemental artwork, never melee procs or sounds.
        const wave = !hurt && o.source === "swordwave" && meta.waveStyle;
        const impactAngle = wave ? meta.waveAngle : o.angle;
        // The delayed twin-blade cut shares "echo" with Bell's passive,
        // but only the former carries the original combo beat.
        const returnEdge = o.source === "echo" && meta.form === 1 && meta.beat >= 0;
        const weaponHit = !hurt && !meta.blocked &&
          (returnEdge || o.source === "sword" || o.source === "charge" || o.source === "pierce" ||
           o.source === "spell" || o.source === "aircut" || isPlunge || o.source === "return");
        const form = weaponHit ? meta.form || 0 : 0;
        // A sweep gets a single full-strength accent. Later pulses from the
        // same cast may reuse the serial, so gate on age as well as identity.
        let secondaryHit = false;
        if (weaponHit && meta.swingSerial != null) {
          for (let i = this.items.length - 1; i >= 0; i--) {
            const prev = this.items[i];
            if (prev.kind !== "impact" || !prev.closeHit) continue;
            if (prev.life - prev.left > .035) break;
            if (prev.hitSerial === meta.swingSerial) {
              secondaryHit = true;
              break;
            }
          }
        }
        const groundHit = !secondaryHit && (!form || form === 5 || isPlunge);
        // Armor / frontal block sparks (metallic orange-white shower)
        if (meta.blocked && !hurt) {
          this.scatter(x, y, 16, "#fff0b2", (o.angle || 0) + Math.PI, 440, "armor");
          this.scatter(x, y, 8, "#ff9f43", (o.angle || 0) + Math.PI, 360, "");
        }
        if(isExec&&meta.form){
          // A lethal strike already emits this mark on defeat.
          if(o.hp>0&&!meta.blocked){
            const seal=this.add("flourish242",x,y,.44);
            seal.size=o.size||100;seal.form=meta.form;seal.angle=o.angle||0;
            seal.element242=meta.element242;seal.grand242=true;
          }
          const hue=WEAPONS[meta.form]?.color||"#ffe39b";
          this.scatter(x,y,meta.form===5?17:11,hue,o.angle||0,420,"shard",.09);
          if(meta.form===5)this.add("crack",x,o.y,.48,{a:o.angle||0,hue,vertical:true});
        }else if (isExec) {
          const line = this.add("iaido", x, y, 0.22);
          line.a = Math.cos(o.angle || 0) < 0 ? 0.43 : -0.43;
          line.d = d;
          if (!this.lite && o.duel?.boss) {
            this.add("ring",x,o.y,.43,{r:172,hue:o.duel.hue});
            this.scatter(x,y,17,o.duel.hue,line.a,530,"shard",.12);
            this.scatter(x,y,11,"#fff2bd",Math.PI+line.a,420,"bell",.08);
          }
          this.triggerDragonSweep(x, y, o.angle || 0);
        } else if (meta.counter) {
          this.add("cross", x, y, 0.26, { a: (o.angle || 0) - 0.42, size: 228 });
          this.add("precision", x, y, 0.16).a = (o.angle || 0) + 0.36;
          this.scatter(x, y, 14, "#ffe9a6", o.angle || 0, 385, "bell");
          this.scatter(x, y, 8, "#d8a2ff", (o.angle || 0) + Math.PI * 0.15, 340, "shard");
          this.triggerDragonSweep(x, y, o.angle || 0);
        }
        if (heavyHit && !secondaryHit && !meta.blocked && this.styleRank >= 4 && !this.lite) {
          this.add("starArc", x, y, 0.28, { a: o.angle || 0, r: isExec ? 110 : 84 });
        }
        if (meta.precise && !meta.blocked) {
          this.add("precision", x, y, 0.135).a = (o.angle || 0) - 0.51;
        }
        if (heavyHit && !meta.blocked) {
          this.dark = Math.max(this.dark, 0.12 * this.detail);
          if (!isExec && groundHit && (meta.finisher || isPlunge || meta.chargeTier >= 2)) {
            const fall = isPlunge ? clamp((meta.height || 0) / 85, 0, 1) : 0;
            this.add("ring", x, o.y, 0.3, {
              r: 102 + 20 * (meta.chargeTier || 0) + 28 * fall,
              hue: w?.edge || "#ddbaff",
            });
            if (this.detail > 0.45) {
              this.add("crack", x, o.y, 0.52, { a: o.angle || 0, hue: w?.hue || "#ffb443", vertical: meta.finisher || isPlunge });
              this.scatter(o.x, o.y - 6, 12 + 6 * fall, "#d8c5a3", -1.57, 290 + 50 * fall, "stone");
            }
          }
        }
        // Weapon-specific local contact accents (clean & restrained, zero full-screen white-out on normal hits)
        if (!form && !secondaryHit && w && !isExec && !meta.blocked && !dot && this.detail >= 0.45) {
          if (w.id === "frost") {
            this.add("iceCrack", x, y, 0.28, { a: o.angle || 0, r: crit || heavyHit ? 34 : 22 });
          } else if (w.id === "bell") {
            this.add("ring", x, y, 0.22, { r: crit ? 48 : 34, hue: "#ffdcf1" });
          } else if (w.id === "night" && (crit || heavyHit || (o.tier?.rank || 0) >= 4)) {
            this.add("cross", x, y, 0.2, { a: (o.angle || 0) + 0.35, size: heavyHit ? 115 : 74 });
          }
        }
        if (!form && !secondaryHit && w && !isExec && o.tier && !meta.blocked) {
          if ((o.tier.sigil || meta.chargeTier === 3) && this.detail > 0.45)
            this.add("sigil", x, o.y, heavyHit ? 0.42 : 0.3, { r: heavyHit ? 94 : 62, hue: w.edge });
          if (o.tier.aurora && heavyHit && this.detail > 0.6) {
            this.add("plume", x, y, 0.46, { a: o.angle, hue: w.hue, style: w });
          }
          if (o.tier.shock && (crit || heavyHit)) this.add("ring", x, y, 0.26, { r: 68, hue: w.hue });
        }
        if (!dot && !isExec) {
          const life = meta.weave245 ? (meta.passive242?.076:returnEdge?.094:.116)
            : weaponHit ? (returnEdge ? .13 : contactDuration(form, meta)) : .16;
          const impact = this.add("impact", x, y, life);
          impact.form = form;
          impact.closeHit = weaponHit;
          impact.crit = crit;
          impact.pet = pet;
          impact.blocked = !!meta.blocked;
          impact.angle = impactAngle ?? (weaponHit ? 0 : Math.random() * 3);
          impact.style = wave || w;
          if (weaponHit) {
            impact.returnEdge = returnEdge;
            impact.hitSerial = meta.swingSerial;
            impact.hitSide = ((meta.beat >= 0 ? meta.beat : meta.swingSerial) & 1) ? -1 : 1;
            impact.strongHit = heavyHit || meta.counter || meta.precise ||
              o.source === "spell" || o.source === "pierce";
            impact.chargeTier = meta.chargeTier || 0;
            impact.secondaryHit = secondaryHit || !!(meta.weave245 && meta.passive242);
          }
        }
        if (groundHit && heavyHit && !isExec && !meta.blocked && this.detail >= 0.45) {
          this.add("foot", o.x, o.y - 2, 0.34, { zone: 0, size: 1.3 });
          this.scatter(o.x, o.y - 6, 8, "#e6d2ad", -1.57, 220, "dust");
        }
        if(isExec){
          // Frost recycles its slash into a popup at release. The other
          // five forms already have a silhouette from the depth pass.
          if(meta.form)this.addNumber(o.x,y,d,{crit:true});
          break;
        }
        // A short flurry shows its lightning subtotal in its own lane.
        // The individual primary hits and the combat log stay untouched.
        if(!hurt&&meta.passive242&&meta.form===2){
          if(this.showHits!==false){
            let last=null;
            for(let i=this.items.length-1;i>=0;i--){
              const item=this.items[i];
              if(item.bolt244===o&&item.left>.31){last=item;break;}
            }
            if(last&&Math.abs(last.x-o.x)<136)last.d+=d;
            else this.add("number",o.x+79,y-67,.59,{d,bolt244:o});
          }
          break;
        }
        if(!hurt&&meta.weave245)this.weaveNumber245(o,y,d,crit,meta.swingSerial);
        else this.addNumber(o.x, y, d, { crit, hurt, pet, dot });
        if (!weaponHit && !dot && !meta.blocked) {
          this.scatter(
            x,
            y,
            w && o.tier ? Math.max(4, Math.round(o.tier.sparks * 0.72)) : pet ? 4 : crit ? 18 : 9,
            wave ? wave.hue : w ? w.edge : hurt ? "#ff687e" : crit ? "#ffd357" : "#90ffff",
            impactAngle,
            crit ? 560 : 410,
            wave ? wave.id : w && (o.tier?.rank >= 2 || crit) ? w.id : "",
          );
        } else if (dot && this.detail >= 0.45) {
          this.scatter(x, y, 4, "#ff9c4a", -1.57, 150, "flame");
        }
        break;
      }
      case "pop": {
        const boss=o.type===3||o.type===8, h=o.hitMeta;
        const specific=h&&(h.direct242||o.source==="echo"&&h.beat>=0||o.source==="swordwave"||h.passive242);
        if (boss) {
          view.freeze = Math.max(view.freeze, 0.12*tuning242.stop);
          this.bossKillSlow = 0.4;
          this.bossFinishCam = 0.4;
          this.bossFinishTarget = { x: o.x, y: o.y - 40 };
          this.zoom = this.lite ? 0 : 0.082;
          this.dark = this.lite ? 0.09 : 0.40;
          if(!this.lite&&h){
            this.lens242.follow(x,y,.36);
            this.scatter(x,y,15,skyInk250[h.form]||"#ffe896",o.angle,410,"shard",.12);
          }
          this.add("finish", x, y, 0.89, { size: o.size, face: o.face, mirror: o.type === 8 });
          this.scatter(x, y, 64, "#ffdd7a", null, 530);
        } else if(!specific) {
          const id = o.deathStyle || o.blade?.id || "night";
          const w = styles.find(s => s.id === id) || styles[3];
          if (id === "frost") {
            this.add("iceCrack", x,y,.31,{a:o.angle||0,r:o.size*.53});
            this.scatter(x,y,19,"#a1edff",null,335,"shard",.12);
          } else if (id === "flame") {
            this.scatter(x,y+20,22,"#ff994a",-1.57,268,"flame",.32);
            this.scatter(x,y,8,"#ffdb80",null,184,"dust",.16);
          } else if (id === "bell") {
            this.add("ring",x,y,.43,{r:83,hue:w.hue});
            this.scatter(x,y,19,"#ffcbf0",null,210,"petal",.35);
          } else {
            this.add("cross",x,y,.28,{a:-.55,size:o.size*1.36});
            this.scatter(x,y,15,"#a4afff",null,302,"night",.16);
          }
        }
        if(!boss){
          const e=this.add("death",x,y,specific?.39:.48);
          e.size=o.size;e.sprite=o.sprite;e.face=o.face||1;e.style=specific?null:o.deathStyle;
          e.exit242=specific?h.form:-1;e.angle=o.angle||0;
        }
        if(specific){
          const grand=boss||!!o.elite||!!o.isElite||!!o.affixes?.length||o.type===5;
          const e=this.add("flourish242",x,y,grand?.69:h.form===4?.46:.35);
          e.size=o.size||100;e.form=h.form;e.angle=o.angle||0;
          e.element242=h.element242;e.grand242=grand;
          if(h.form===5&&!this.lite)this.add("crack",x,o.y,.49,{a:e.angle,hue:"#ffa455"});
        }
        break;
      }
      case "orb":
        this.spawnOrbs(o, d, o.type === 3 ? 12 : 5);
        break;
      case "drop": {
        const rar = Math.min(6, Math.max(0, d || 0));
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
        // Snapshot the actor (including trial-only forms) even when the player
        // has disabled movies. Never select a release from the last decoded MP4.
        this.castForm = WEAPONS[o.ars?.weapon] ? o.ars.weapon : 0;
        if (!this.lite) this.nightfall.start(o);
        this.dark = 0.66;
        this.zoom = 0.075;
        if (this.castForm) this.add("sigil", x, o.y, .62, { r: 244, hue: WEAPONS[this.castForm].color });
        else this.add("seal", x, o.y, 0.97, { size: 700 });
        break;
      case "gather":
        this.add("seal", x, o.y, 0.59, { size: 514 });
        this.dark = 0.4;
        break;
      case "nova":
      case "spell": {
        const full = type === "nova";
        const form = full ? this.castForm ?? (WEAPONS[o.ars?.weapon] ? o.ars.weapon : 0) : 0;
        if (full) {
          this.castForm = null;
          this.nightfall.finish();
          if (form) {
            this.add("release", x, y, WEAPONS[form].release, {
              form, face: o.face === -1 ? -1 : 1,
            });
          } else this.add("dragon", x, y, WEAPONS[0].release, { r: 370 });
          if (!this.lite) this.dark = Math.max(this.dark, 0.57);
        } else this.add("bloom", x, y, 0.61, { size: 510 });
        this.add("ring", x, o.y, 0.45, {
          r: full ? 370 : 260,
          hue: form ? WEAPONS[form].color : full ? "#f4a4ff" : "#98e4ff",
        });
        this.kick = (full ? 15 : 9) * this.shakeScale;
        this.zoom = 0.082;
        this.light = this.lite ? 0 : full ? .085 : .045;
        view.freeze = (full ? 0.064 : 0.032)*tuning242.stop;
        this.scatter(x, y, form ? 38 : full ? 76 : 17, form ? WEAPONS[form].color : "#ffd883", null, 880);
        break;
      }
      case "level":
      case "heal":
        this.add("seal", x, o.y, 0.66, { size: type === "level" ? 288 : 160 });
        this.scatter(x, y, 20, type === "heal" ? "#7dffb3" : "#ffec9e", -1.57);
        if (type === "heal" && d > 0) this.addNumber(x, y, d, { heal: true });
        break;
      case "perfect": {
        this.dodgeSlow = Math.max(this.dodgeSlow, .325+(o.timeBonus220||0));
        this.zoom = this.lite ? 0 : .033;
        this.dark = this.lite ? 0 : .053;
        this.refract = 0;
        // Brief purple residual silhouette left at Lumi's graze origin
        this.add("ghost", o.x, o.y, 0.32, {
          face: o.face || 1,
          id: 12,
          sheet: "combat",
          style: o.style,
          hue: "#c98eff",
          violet: true,
        });
        // Localized spatial refraction wave at graze point (disabled on low quality / reduced FX)
        if (!this.lite && !this.lowQuality) {
          this.add("refractWave", x, y, 0.34, { r: 138 });
        }
        // 2-3 directional luminous filaments aligned along dodge vector
        const dodgeAng = Math.atan2(o.leap?.y || 0, o.leap?.x ?? o.face ?? 1);
        const filCount = this.lite ? 2 : 3;
        for (let i = 0; i < filCount; i++) {
          const offset = (i - (filCount - 1) * 0.5) * 18;
          this.add("filament", x - Math.sin(dodgeAng) * offset, y + Math.cos(dodgeAng) * offset, 0.26 + i * 0.03, {
            a: dodgeAng + (i - 1) * 0.08,
            len: 92 + i * 24,
            hue: i === 1 ? "#fff4cc" : "#d49eff",
          });
        }
        this.add("ring", x, o.y, 0.32, { r: 148, hue: "#d19cff" });
        this.scatter(x, y, 18, "#c796ff", dodgeAng, 340);
        break;
      }
      case "warp": {
        const n = !d || this.lite ? 1 : this.detail > 0.7 ? 3 : 2;
        for (let i = 0; i < n; i++) {
          const u = i / n;
          const e = this.add("ghost", o.x + (d ? d.x - o.x : 0) * u, o.y + (d ? d.y - o.y : 0) * u, 0.15 + i * 0.037);
          e.face = d && d.x !== o.x ? Math.sign(d.x - o.x) : o.face || 1;
          e.id = 12;
          e.style = o.style;
          e.violet = true;
        }
        if (d) {
          // Fading violet-gold blade trail connecting warp origin to counter landing point
          this.add("warpTrail", o.x, o.y - 46, 0.28, { tx: d.x, ty: d.y - 46 });
        }
        this.add("ring", o.x, o.y, 0.24, { r: 95, hue: "#d49eff" });
        this.scatter(o.x, o.y - 36, 16, "#cf9bff", d ? Math.atan2(d.y - o.y, d.x - o.x) : null, 340);
        break;
      }
      case "dash": {
        const backAng = Math.atan2(-o.leap.y, -o.leap.x);
        this.scatter(x, y, 15, "#b7a2ff", backAng);
        // SS-rank+: two crisp brief crystal afterimages along dash origin
        if ((o.rating?.rank ?? this.styleRank) >= 4 && !this.lite) {
          const lx = o.leap?.x || o.face || 1;
          const ly = o.leap?.y || 0;
          for (let i = 0; i < 2; i++) {
            const g = this.add("ghost", o.x - lx * (12 + i * 20), o.y - ly * (12 + i * 20), 0.13 + i * 0.05);
            g.face = o.face || 1;
            g.id = 12;
            g.style = o.style;
            g.hue = "#e6b8ff";
            g.violet = true;
          }
          this.scatter(x, y, 6, "#f2d8ff", backAng, 260, "shard");
        }
        break;
      }
      case "rustle":
        this.scatter(o.x, o.y - 12, 6, "#a6eb9c", -1.57, 130);
        break;
      case "strike":
      case "rush":
        this.add("impact", x, o.y - 15, 0.24, { crit: true, angle: 2 });
        this.scatter(x, o.y, 18, "#ff5434");
        break;
      case "freeze":
        this.add("ring", x, o.y, 0.34, { r: (o.size || 88) * 0.9, hue: "#7be8ff" });
        this.scatter(x, y, 16, "#b8f7ff", null, 320, "frost");
        break;
      case "shatter":
        this.add("ring", x, o.y, 0.36, { r: 158, hue: "#88ecff" });
        this.add("impact", x, y, 0.22, { crit: true, angle: 0.4, style: styles[0] });
        this.scatter(x, y, 30, "#a8f4ff", null, 560, "frost");
        view.freeze = Math.max(view.freeze, 0.042*tuning242.stop);
        this.kick = Math.max(this.kick, 6.5 * this.shakeScale);
        this.zoom = Math.max(this.zoom, 0.036);
        break;
      case "shieldBreak":
        this.add("ring", x, o.y, 0.36, { r: 118, hue: "#7ceeff" });
        this.add("impact", x, y, 0.22, { crit: true, angle: 0.9 });
        this.scatter(x, y, 26, "#8df4ff", null, 480, "frost");
        view.freeze = Math.max(view.freeze, 0.045*tuning242.stop);
        this.kick = Math.max(this.kick, 6 * this.shakeScale);
        break;
      case "interrupt":
        this.add("ring", x, o.y, 0.28, { r: 96, hue: "#c48aff" });
        this.scatter(x, y, 16, "#d9b4ff", null, 340);
        break;
      case "bossPhase2":
        this.add("ring", x, o.y, 0.52, { r: 240, hue: "#82d8ff" });
        this.dark = Math.max(this.dark, 0.36);
        this.kick = Math.max(this.kick, 8 * this.shakeScale);
        this.scatter(x, y, 34, "#8be8ff", null, 520);
        break;
      case "bossPhase3":
        this.add("ring", x, o.y, 0.6, { r: 300, hue: "#a96bff" });
        this.dark = Math.max(this.dark, 0.56);
        this.zoom = Math.max(this.zoom, this.lite ? 0 : 0.065);
        this.kick = Math.max(this.kick, 10 * this.shakeScale);
        this.scatter(x, y, 42, "#c688ff", null, 600);
        break;
      case "coreDestroy":
        this.add("ring", x, o.y, 0.32, { r: 105, hue: "#8cf6ff" });
        this.scatter(x, y, 20, "#a8f4ff", null, 420);
        break;
      case "coreBreak":
        this.add("ring", x, o.y, 0.5, { r: 230, hue: "#ffe27a" });
        this.light = Math.max(this.light, this.lite ? 0 : .046);
        this.kick = Math.max(this.kick, 9 * this.shakeScale);
        this.scatter(x, y, 38, "#ffe47c", null, 580);
        break;
      case "breath":
        this.add("ring", x, o.y, 0.58, { r: 420, hue: "#ff4874" });
        this.kick = Math.max(this.kick, 11 * this.shakeScale);
        this.scatter(x, y, 48, "#ff688b", null, 680);
        break;
      case "bossPunish":
      case "finisherReady":
        this.add("seal", x, o.y, 0.58, { size: 220 });
        this.add("ring", x, o.y, 0.42, { r: 175, hue: "#ffe174" });
        this.scatter(x, y, 22, "#ffec8c", null, 380);
        break;
      case "finisherInterrupt":
        this.add("seal", x, o.y, 0.62, { size: 240 });
        this.add("ring", x, o.y, 0.48, { r: 220, hue: "#ffe174" });
        this.add("ring", x, o.y, 0.36, { r: 145, hue: "#a96bff" });
        this.scatter(x, y, 34, "#ffec8c", null, 520);
        view.freeze = Math.max(view.freeze, 0.055*tuning242.stop);
        this.zoom = Math.max(this.zoom, this.lite ? 0 : 0.055);
        this.kick = Math.max(this.kick, 8.5 * this.shakeScale);
        break;
      case "abyssFinisher":
        this.add("ring", x, o.y, 0.65, { r: 360, hue: "#a96bff" });
        this.add("ring", x, o.y, 0.5, { r: 240, hue: "#ff4874" });
        this.dark = Math.max(this.dark, 0.42);
        this.kick = Math.max(this.kick, 12 * this.shakeScale);
        this.scatter(x, y, 48, "#c688ff", null, 680);
        break;
      case "meteorHit":
      case "sigilHit":
      case "lightningHit":
        this.add("ring", o.x, o.y, 0.34, {
          r: o.r || 74,
          hue: type === "meteorHit" ? "#ff7b4a" : type === "lightningHit" ? "#8cf6ff" : "#c778ff",
        });
        this.scatter(
          o.x,
          o.y - 10,
          18,
          type === "meteorHit" ? "#ff9457" : type === "lightningHit" ? "#ffe47c" : "#d89aff",
          -1.57,
          360,
        );
        this.kick = Math.max(this.kick, 4.5 * this.shakeScale);
        break;
      case "split":
        this.add("ring", x, o.y, 0.34, { r: 86, hue: "#c778ff" });
        this.scatter(x, y, 18, "#d89aff", null, 340);
        break;
      case "echo": {
        const tx = d ? d.x : x + (o.face || 1) * 48;
        const ty = d ? d.y - (d.size || 88) * 0.45 : y;
        this.add("ghost", (x + tx) * 0.5, o.y, 0.16, {
          face: o.face || 1,
          id: 2,
          style: o.style,
          hue: "#60f5cf",
        });
        this.add("impact", tx, ty, 0.15, { crit: false, angle: 0.7, style: styles[1] });
        this.scatter(tx, ty, 10, "#ffdcf1", null, 340, "bell");
        break;
      }
      case "bellDance":
        this.add("ring", x, o.y, 0.42, { r: 130, hue: "#60f5cf" });
        this.add("sigil", x, o.y, 0.45, { r: 105, hue: "#ffdcf1" });
        this.scatter(x, y, 20, "#ffdcf1", -1.57, 260, "bell");
        break;
      case "chargeStart":
        this.scatter(x, y, 8, tintFor[o.ars?.weapon] || "#ffb443", -1.57, 160, o.ars?.weapon === 4 ? "shard" : "flame");
        break;
      case "chargeStage": {
        const tier = Math.min(3, Math.max(1, d || 1));
        const sword = o.ars?.weapon;
        const hue = tier === 3 ? "#ffe58e" : tintFor[sword] || "#ffb443";
        this.add("ring", x, o.y, 0.28, {
          r: 68 + tier * 24,
          hue,
        });
        this.scatter(
          x,
          y,
          6 + tier * 3,
          hue,
          null,
          240 + tier * 60,
          sword === 4 ? "shard" : "flame",
        );
        break;
      }
      case "chargeRelease": {
        const tier = Math.min(3, Math.max(1, d || 1));
        const a = Math.atan2(o.aim?.y || 0, o.aim?.x ?? o.face ?? 1);
        const w = styles[2];
        const tObj = weaponTier(Math.max(o.tier?.rank || 0, tier + 2));
        this.add("slash", x, y, 0.25 + tier * 0.05, {
          a,
          k: 4,
          chargeTier: tier,
          style: w,
          tier: tObj,
        });
        this.scatter(x, y, 8 + tier * 5, tier === 3 ? "#e582ff" : "#ffb443", a, 310 + tier * 70, "flame");
        break;
      }
      case "starGain":
        this.scatter(x, y, 6, "#86a8ff", -1.57, 210, "night");
        break;
      case "starLaunch":
        this.add("ring", x, o.y, 0.32, { r: 120, hue: "#6086ff" });
        this.scatter(x, y, 14 + (d || 1) * 3, "#eceeff", null, 420, "night");
        break;
      case "starHit":
        this.add("impact", x, y, 0.16, { crit: false, angle: 1.2, style: styles[3] });
        this.scatter(x, y, 10, "#eceeff", null, 380, "night");
        break;
      case "evolve":
        this.evolutionBanner = { title: d || "龙魂觉醒", timer: 2.6, max: 2.6 };
        this.zoom = Math.max(this.zoom, this.lite ? 0 : 0.11);
        this.dark = Math.max(this.dark, 0.55);
        this.light = Math.max(this.light, this.lite ? 0 : .088);
        this.add("seal", x, o.y, 1.4, { size: 460 });
        this.add("ring", x, o.y, 0.72, { r: 320, hue: "#e09cff" });
        this.scatter(x, y, 60, "#ffe48f", -1.57, 540);
        break;
      case "starAfterimage":
        this.add("ghost", o.x, o.y, 0.3, { face: o.face || 1, id: 12, style: o.style, hue: "#d19cff", violet: true });
        this.add("ring", o.x, o.y, 0.34, { r: 155, hue: "#d6a4ff" });
        this.scatter(x, y, 22, "#e8c4ff", null, 440, "night");
        break;
      case "flyTakeoff":
      case "flyLand":
        this.add("ring", o.x, o.y, 0.28, { r: 84, hue: "#a7dcff" });
        this.scatter(o.x, o.y - 10, 12, "#cceeff", -1.57, 220);
        break;
      case "airRaid":
        this.scatter(x, y, 12, "#e5b8ff", null, 320);
        break;
      case "dragonBreath":
      case "dragonBeam":
        this.add("ring", x, o.y, 0.48, { r: 240, hue: "#c584ff" });
        this.add("sigil", x, o.y, 0.62, { r: 175, hue: "#ffd980" });
        this.kick = Math.max(this.kick, 8 * this.shakeScale);
        this.scatter(x, y, 38, "#d498ff", Math.atan2(o.dir?.y || 0, o.dir?.x || o.face || 1), 620);
        break;
      case "dragonCounter":
        this.add("ring", x, o.y, 0.44, { r: 230, hue: "#ffdf7c" });
        this.add("sigil", x, o.y, 0.48, { r: 200, hue: "#d39aff" });
        this.kick = Math.max(this.kick, 7.5 * this.shakeScale);
        this.scatter(x, y, 32, "#ffe38e", null, 540);
        break;
      case "avatarTransform":
        this.zoom = Math.max(this.zoom, this.lite ? 0 : 0.095);
        this.dark = Math.max(this.dark, 0.5);
        this.light = Math.max(this.light, this.lite ? 0 : .08);
        this.add("seal", x, o.y, 0.9, { size: 380 });
        this.add("ring", x, o.y, 0.56, { r: 290, hue: "#c688ff" });
        this.scatter(x, y, 52, "#e8baff", null, 620);
        break;
      case "dragonClaw":
      case "dragonTail":
        this.add("ring", x, o.y, 0.32, { r: type === "dragonTail" ? 215 : 185, hue: "#cfa0ff" });
        this.kick = Math.max(this.kick, 5.5 * this.shakeScale);
        this.scatter(x, y, 24, "#ffd98c", null, 480);
        break;
      case "foxCombo":
        this.zoom = Math.max(this.zoom, this.lite ? 0 : 0.07);
        this.dark = Math.max(this.dark, 0.35);
        this.add("ring", x, o.y, 0.55, { r: 310, hue: "#ff9b42" });
        this.add("sigil", x, o.y, 0.65, { r: 250, hue: "#ffda70" });
        this.kick = Math.max(this.kick, 9 * this.shakeScale);
        this.scatter(x, y, 48, "#ffb347", null, 680, "flame");
        break;
      case "featherCombo":
        this.zoom = Math.max(this.zoom, this.lite ? 0 : 0.055);
        this.add("ring", x, o.y, 0.55, { r: 290, hue: "#7ef3ff" });
        this.add("seal", x, o.y, 0.72, { size: 340 });
        this.scatter(x, y, 42, "#9ff8ff", -1.57, 480, "frost");
        break;
      case "aegis":
      case "immortal":
        this.add("seal", x, o.y, 0.72, { size: 280 });
        this.add("ring", x, o.y, 0.46, { r: 220, hue: "#ffe284" });
        this.kick = Math.max(this.kick, (type === "immortal" ? 9 : 5) * this.shakeScale);
        this.scatter(x, y, 36, "#ffea99", null, 520);
        break;
      case "myriad":
      case "astralDescent":
        this.add("sigil", x, o.y, 0.5, { r: 165, hue: "#b48aff" });
        this.scatter(x, y, 22, "#d8b8ff", null, 460, "night");
        break;
      case "soundRestore":
        this.add("ring", x, o.y, 0.65, { r: 260, hue: "#ffe494" });
        this.scatter(x, y, 30, "#fff0a8", -1.57, 360, "bell");
        break;
      case "loot":
        this.scatter(x, y, 22, "#ffc453", -1.57, 335);
        break;
    }
  }

  update(dt) {
    // The quality pacer handles sustained load. On a sudden FX burst
    // spare headroom for hit cues before the fixed pools can overflow.
    if(dt>0&&dt<.12){
      const busy=this.items.length>=72||(this.items.length>=35&&dt>.019);
      this.pressure221=clamp(this.pressure221+dt*(busy?5:-1),0,1);
      if(this.pressure221>=.65)this.adaptive221=true;
      else if(this.pressure221<.08)this.adaptive221=false;
    }
    this.focus220 = Math.max(0,(this.focus220||0)-dt);
    for (const k of ["zoom", "kick", "light", "dark", "frost", "refract", "breakVignette"])
      this[k] *= Math.exp(-dt * (k === "dark" ? 5 : k === "breakVignette" ? 4.2 : 12));

    this.bossKillSlow = Math.max(0, this.bossKillSlow - dt);
    this.breakSlow = Math.max(0, this.breakSlow - dt);
    this.dodgeSlow = Math.max(0, this.dodgeSlow - dt);
    this.ascendSlow = Math.max(0, this.ascendSlow - dt);
    this._manualSlow = Math.max(0, this._manualSlow - dt);
    if (this.breakBanner) {
      this.breakBanner.timer -= dt;
      if (this.breakBanner.timer <= 0) this.breakBanner = null;
    }
    this.clock += dt;
    while (this.stopCount && this.stops[3 * this.stopHead] <= this.clock) {
      this.hitStopAccum -= this.stops[3 * this.stopHead + 1];
      this.stopHead = (this.stopHead + 1) % 32;
      this.stopCount--;
    }
    if (this.bossFinishCam > 0) {
      this.bossFinishCam = Math.max(0, this.bossFinishCam - dt);
      if (this.bossFinishCam === 0) this.bossFinishTarget = null;
    }
    if (this.execCam > 0) {
      this.execCam = Math.max(0, this.execCam - dt);
      if (this.execCam === 0) this.execTarget = null;
    }
    if (this.evolutionBanner) {
      this.evolutionBanner.timer -= dt;
      if (this.evolutionBanner.timer <= 0) this.evolutionBanner = null;
    }
  }

  ground(v, img, game) {
    const c = v.c;
    if (game.arena || this.dark > 0.003 || this.nightfall.running) {
      c.fillStyle =
        "rgba(8,8,46," +
        ((game.arena ? 0.29 : 0) +
          Math.max(this.nightfall.running ? 0.35 : 0, this.dark) *
            (this.lite ? 0.13 : 0.78)) +
        ")";
      c.fillRect(v.x - 40, v.y - 40, v.w + 80, v.h + 80);
    }
    if (game.arena) {
      stamp(c, img, 2, 760, 502, 850, 684, v.t * 0.04, 0.25);
    }
    for (const e of this.items) {
      if (e.left <= 0 || !(e.life > 0)) continue;
      if (e.kind === "foot") {
        const u = clamp(e.left / e.life, 0, 1),
          r = (4 + (1 - u) * 17) * (0.6 + 0.4 * (e.size || 1));
        c.save();
        c.globalAlpha = u * Math.min(1, this.detail);
        if (e.surface === "water" || e.zone === 3) {
          v.circle(e.x, e.y, r, null, "#d5fcff", 1.8, r * 0.42);
          v.circle(e.x, e.y, r * 0.6, null, "#84eaff", 1, r * 0.25);
        } else if (e.surface === "snow") {
          v.circle(e.x, e.y, r * 0.9, "#e8ecff66", "#ffffff99", 1.1, r * 0.36);
        } else if (e.surface === "grass") {
          v.circle(e.x, e.y, r * 0.88, "#93f8b852", "", 0, r * 0.34);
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
        const u = clamp(e.left / e.life, 0, 1),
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
        const t = clamp(1 - e.left / e.life, 0, 1);
        c.save();
        c.translate(e.x, e.y);
        c.rotate(e.a);
        c.globalAlpha = clamp((1 - t) * 0.78, 0, 0.62);
        // Vertical plunge cleave gouge for Hit 5 / Plunge
        if (e.vertical) {
          c.strokeStyle = "#ffffff";
          c.lineWidth = 2.4 * (1 - t * 0.4);
          c.beginPath();
          c.moveTo(-14, 0);
          c.lineTo(68, 0);
          c.stroke();
        }
        c.strokeStyle = e.hue || "#ffbe73";
        c.lineWidth = 2.8;
        for (let i = -2; i <= 2; i++) {
          const ang = i * 0.45;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(Math.cos(ang) * 42, Math.sin(ang) * 24);
          c.lineTo(Math.cos(ang + 0.14) * 84, Math.sin(ang + 0.14) * 44);
          c.stroke();
        }
        c.restore();
        continue;
      }
      if (e.kind === "ring") {
        const t = clamp(1 - e.left / e.life, 0, 1),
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
        c.globalAlpha = (1-t) * (this.lite ? .21 : .43);
        v.localGlow(0, 0, r * .6, "#862dffd3");
        starfall(c, t, q, e.size, this.lite);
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

  // Render the broad crescent before the actors. Only the contact flash
  // and narrow edge effects cross the silhouette. paint() owns all timers.
  behind(v, art, dt) {
    const c = v.c;
    for (const e of this.items) {
      if (e.left <= dt || !(e.life > 0)) continue;
      if (e.kind === "release") {
        paintRelease(v, art, e, 1 - (e.left - dt) / e.life, false, this.detail, this.lite);
        continue;
      }
      if (e.kind !== "slash" && e.kind !== "ghost") continue;
      const t = clamp(1 - (e.left - dt) / e.life, 0, 1);
      c.save();
      c.translate(e.x, e.y);
      c.globalAlpha = Math.min(1, 1.6 * (1 - t)) * (this.lite ? 0.56 : 0.94);
      if (e.kind === "slash") drawBlade(v, e, t, fade(t), this.detail);
      else {
        c.globalAlpha *= e.violet ? 0.5 : 0.25;
        if (e.hue) v.localGlow(0, -62, 65, e.hue);
        if (e.violet) v.localGlow(0, -45, 58, "#c27dffaa");
        v.sprite(e.sheet || "combat", e.id, 0, 0, 130, e.face, 0, 1, e.style);
      }
      c.restore();
    }
  }

  bladeDelta(dt, stopped) {
    return dt - Math.min(stopped, dt) * 0.85;
  }

  airCue(c, x, y) {
    if (!windRing) return;
    const lift = this.lite ? 0 : 4 * Math.sin(this.clock * 16);
    c.drawImage(windRing, x - 24, y - 28 - lift, 48, 56);
  }

  parryFlash(c, dt, covered) {
    if (this.lite || covered) this.parryLeft = this.parryFrames = 0;
    if (this.parryLeft <= 0 || !this.parryFrames || !dt) return;
    c.save();
    c.translate(this.parryX, this.parryY);
    c.globalAlpha = this.parryFrames === 2 ? 0.95 : 0.57;
    if (focalMask) c.drawImage(focalMask, -92, -92, 184, 184);
    for (let i = 0; i < 10; i++) {
      c.rotate(tau / 10);
      beam(c, 49, 0, 45 + (i % 2) * 37, 1.9, 0, "#ffe896");
    }
    beam(c, 0, 0, 167, 10, -0.32, "#ffc54c");
    beam(c, 0, 0, 110, 5, 1.25, "#fff4be");
    c.restore();
    this.parryLeft = Math.max(0, this.parryLeft - dt);
    if (--this.parryFrames === 0) this.parryLeft = 0;
  }

  drawDive(c, p) {
    if (!p.bossDive || !moonEdge || p.followStep) return;
    const m = p.followTarget,
      t = p.followAge;
    const power = clamp((t - 0.06) / 0.28, 0, 1),
      fall = clamp((t - 0.34) / 0.16, 0, 1);
    const face = p.face || 1,w=p.ars?.weapon||0,ink=skyInk250[w];
    // 1. Aerial hover purple-gold weapon convergence right around Lumi's elevated blade grip.
    if (!this.lite && power > 0.05 && fall < 0.85) {
      const charge = power * (1 - fall * 0.72);
      const wx = p.x + face * 24;
      const wy = p.y - (p.airLift || 0) - 62;
      c.save();
      c.translate(wx, wy);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.72 * charge;
      beam(c, 0, 0, 74 * charge, 6.5, -0.55 * face, ink);
      beam(c, 0, 0, 56 * charge, 3.6, 0.95 * face, "#ffdf8c");
      for (let j = 0; j < 6; j++) {
        const a = j * 1.047 + t * 5.2;
        const distR = 46 * (1 - charge * 0.55) + 8;
        crystal(
          c,
          Math.cos(a) * distR,
          Math.sin(a) * distR * 0.65,
          3.2 + (j % 2) * 1.6,
          j % 2 ? "#ffe896" : ink,
        );
      }
      c.restore();
    }
    // Converging contrails follow the falling weapon, leaving the tip visible.
    if(w){
      c.save();c.translate(m.x-face*22,m.y-41);c.scale(face,1);
      c.globalAlpha*=power*(this.lite?.28:.73);
      const lanes=w===1?2:w===3?3:1;
      const angle=w===4?.63:w===2?-.22:.04;
      c.rotate(angle);
      for(let i=0;i<lanes;i++){
        c.save();
        c.rotate((i-(lanes-1)*.5)*(w===1?.92:.54));
        const height=125*(1-fall)+18;
        beam(c,0,-height-54,115+70*fall,w===5?19:9,Math.PI/2,ink);
        beam(c,0,-height-38,86+60*fall,2.3,Math.PI/2,"#ffffff");
        crystal(c,0,-height,7+5*fall,ink);
        c.restore();
      }
      c.restore();return;
    }
    // 2. Plunge vertical fading purple-gold slash streak + refined lunar cleave.
    c.save();
    c.translate(m.x, m.y);
    c.scale(face, 1);
    if (fall > 0.05) {
      const plungeAlpha = fall * (this.lite ? 0.45 : 0.92);
      const streakH = 210 * fall;
      c.save();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = plungeAlpha * 0.76;
      beam(c, -22, -streakH * 0.58, streakH, 16 * (0.4 + 0.6 * fall), Math.PI / 2, "#b782ff");
      c.globalAlpha = plungeAlpha * 0.86;
      beam(c, -22, -streakH * 0.54, streakH * 0.86, 7.5, Math.PI / 2, "#ffdf8c");
      c.globalAlpha = plungeAlpha;
      beam(c, -22, -streakH * 0.5, streakH * 0.72, 2.6, Math.PI / 2, "#ffffff");
      c.restore();
    } else if (!this.lite) {
      c.globalAlpha = 0.52 * power;
      beam(c, -21, -150, 128, 6, Math.PI / 2, "#9983ff");
      beam(c, -21, -182, 76, 3.2, 0, "#ffe896");
    }
    c.globalAlpha = power * (this.lite ? 0.36 : 0.86);
    c.translate(-25, -124);
    c.rotate(-1.2 * (1 - fall));
    c.scale(0.38 + fall * 0.62, 0.48 + fall * 0.52);
    c.drawImage(moonEdge, -89, -154, 202, 285);
    c.restore();
  }

  paint(v, art, dt, game, covered = false, wallDt = dt) {
    const c = v.c,
      img = art.flare;
    for (const e of this.items) {
      if (e.kind === "iaido") {
        // Wall clock, including hit-stop. Reuse the same slot so a crowded
        // pool cannot evict another effect or change the array during paint.
        e.left -= wallDt;
        if (e.left <= 0) {
          this.scatter(e.x, e.y, 24, "#eafcff", null, 490, "frost");
          e.kind = "number";
          e.left = e.life = 0.66;
          e.crit = true;
          e.y -= 48;
        }
      } else {
        e.left -= e.kind === "seal" && this.nightfall.running ? wallDt * this.timeScale : dt;
      }
      if (
        covered ||
        e.left <= 0 ||
        e.kind === "slash" ||
        e.kind === "bloom" ||
        e.kind === "ghost" ||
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
      if (e.kind === "release") {
        paintRelease(v, art, e, t, true, this.detail, this.lite);
        continue;
      }
      c.save();
      c.translate(e.x, e.y);
      c.globalAlpha = Math.min(1, 1.6 * (1 - t)) * (this.lite ? 0.66 : 1);
      if(e.kind==="flourish242"){
        c.globalAlpha*=Math.min(1,tuning242.fx);
        flourish242(c,e,t,this.lite||this.detail<.55||this.items.length>62);
      }else if(e.kind==="link242"){
        linkSpark242(c,t);
      }else if (e.kind === "iaido" || e.kind === "precision") {
        const finish = e.kind === "iaido";
        const len = (finish ? 310 : 166) * Math.min(1, (1 - t) * 4.5);
        if (finish && focalMask && !this.lite) {
          c.save();
          c.globalAlpha *= 0.25;
          c.drawImage(focalMask, -163, -128, 326, 256);
          for (let i = 0; i < 14; i++) {
            c.rotate(tau / 14);
            beam(c, 87 - 30 * t, 0, 35 + 12 * (i % 3), 1.05, 0, "#eafcff");
          }
          c.restore();
          beam(c, 0, 0, len, 8.2 * (1 - t), e.a, "#5f9aec");
        }
        beam(c, 0, 0, len, 4, e.a, finish ? "#8eeafe" : "#ffc54c");
        beam(c, 0, -1.6, len * 0.88, 1.4, e.a, "#eafcff");
      } else if (e.kind === "glint") {
        c.rotate(e.a);
        const sign = e.k === 1 ? -1 : 1;
        const y = e.k === 2 ? 0 : -sign * 46;
        beam(
          c,
          43 + 15 * t,
          y,
          44 * t,
          3.5,
          e.k === 2 ? 0 : -0.64 * sign,
          e.style.hue,
        );
        beam(c, 43 + 15 * t, y, 21 * t, 2, 1.15, e.style.edge);
      } else if (e.kind === "drive") {
        c.rotate(e.a);
        beam(c, 100, 0, 250, 19 * (1 - t), 0, "#ff88bf");
        if (this.detail > 0.5) beam(c, 100, -12, 230, 5, 0, "#ffb443");
      } else if (e.kind === "plume" && this.detail > 0.6) {
        c.rotate(e.a);
        c.globalAlpha *= 0.63 * Math.sin(t * Math.PI);
        for (let i = -3; i <= 3; i++) {
          if (!i) continue;
          c.save();
          c.translate(q * 64 - Math.abs(i) * 9, i * (6 + q * 16));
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
        if (pillars[e.rar]) c.drawImage(pillars[e.rar], -w / 2, -h, w, h);
        v.circle(0, 0, w * 1.3, e.hue + "55", e.hue, 2, w * 0.45);
        paintRelic217(c,e,t,this.lite);
        lootFlight218(c,e,t,game?.p,this.lite);
      } else if (e.kind === "iceCrack") {
        // Local frost fracture lines on Frost sword impact
        c.rotate(e.a);
        c.globalAlpha *= (1 - t) * 0.9;
        c.strokeStyle = "#dbfbff";
        c.lineWidth = 1.8 * (1 - t * 0.5);
        const rad = (e.r || 24) * (0.55 + 0.6 * q);
        for (let i = 0; i < 6; i++) {
          const ang = (i * tau) / 6 + 0.2;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(Math.cos(ang) * rad * 0.55, Math.sin(ang) * rad * 0.55);
          c.lineTo(Math.cos(ang + 0.18) * rad, Math.sin(ang + 0.18) * rad);
          c.stroke();
        }
      } else if (e.kind === "impact" && e.closeHit) {
        paintContact(v, e, t, this.detail);
      } else if (e.kind === "impact") {
        const r = (e.pet ? 38 : e.blocked ? 56 : e.crit ? 96 : 62) * (0.42 + 0.62 * q);
        c.globalAlpha *= 1 - t * 0.52;
        const size = r * Math.min(1, 0.42 + this.detail * 0.58);
        if (e.blocked) {
          beam(c, 0, 0, size * 1.1, 3.6 * (1 - t), e.angle + 0.5, "#fff4be");
          beam(c, 0, 0, size * 0.9, 2.8 * (1 - t), e.angle - 0.5, "#ffaa44");
        } else if (e.style) {
          c.save();
          c.rotate(
            e.style.id === "flame"
              ? 0.12 * q - 0.15
              : e.angle * 0.38 + q * 0.42,
          );
          element(c, art.impacts, e.style, size * (0.82 + 0.22 * q));
          c.restore();
          beam(c, 0, 0, size * 0.92, 4.2 * (1 - t), e.angle, e.style.hue);
        } else stamp(c, img, 3, 0, 0, size, size, e.angle);
        beam(
          c,
          0,
          0,
          size * 1.05,
          3.8 * (1 - t),
          -0.4,
          e.blocked ? "#ffe896" : e.style?.edge || "#ffbe36",
        );
      } else if (e.kind === "dragon") {
        const u = Math.min(1, t * 2.23);
        const size =
          Math.min(e.r * 2, v.w * 0.985, v.h * 1.04) * (0.39 + 0.61 * fade(u));
        const a = this.lite ? 0 : -1.4 + 1.47 * fade(u) + t * 0.5;
        // Fit the dragon to portrait screens. The ground ring still uses
        // the actual strike radius regardless of camera framing.
        if (t < 0.4 && !this.lite) {
          const flash = 1 - t / 0.4;
          beam(
            c,
            0,
            0,
            Math.max(v.w * 2, 900),
            44 * flash,
            -Math.atan(0.28),
            "#9983ff",
          );
          beam(c, 0, 0, 860 * flash, 12 * flash, -Math.atan(0.28), "#fe9bff");
        }
        c.save();
        c.rotate(a);
        c.scale(1, 0.84);
        c.drawImage(art.astral, -size / 2, -size / 2, size, size);
        c.restore();
        if (this.detail > 0.48) {
          c.save();
          c.globalAlpha *= Math.max(0, 1 - 2.45 * t);
          element(c, art.impacts, styles[3], size * 0.68);
          c.restore();
        }
      } else if (e.kind === "cross") {
        const len = e.size * Math.min(1, t * 8 + 0.24);
        const width = (1 - t) * 10;
        beam(c, 0, 0, len, width, e.a + 0.68, "#fda7ff");
        beam(c, 0, 0, len, width, e.a - 0.68, "#ffc54c");
        crystal(c, 0, 0, 12 * (1 - t), "#fff7c5");
      } else if (e.kind === "starArc") {
        // SS-rank+ heavy-hit star-orbit arc (purely visual, zero allocations)
        const rad = (e.r || 84) * (0.68 + 0.38 * q);
        c.rotate(e.a);
        c.scale(1, 0.56);
        c.globalCompositeOperation = "lighter";
        c.strokeStyle = "#d9a6ff";
        c.lineWidth = 3.2 * (1 - t);
        c.beginPath();
        c.arc(0, 0, rad, -1.45 + t * 0.7, 1.35 + t * 0.7);
        c.stroke();
        c.strokeStyle = "#ffe596";
        c.lineWidth = 1.5 * (1 - t);
        c.beginPath();
        c.arc(0, 0, rad * 0.86, -1.1 + t * 0.9, 1.05 + t * 0.9);
        c.stroke();
        const tipA = 1.35 + t * 0.7;
        crystal(c, Math.cos(tipA) * rad, Math.sin(tipA) * rad, 6.5 * (1 - t), "#fff5cc");
      } else if (e.kind === "refractWave") {
        // Localized perfect-dodge spatial refraction ripple (no full-screen tint)
        const r = (e.r || 138) * (0.28 + 0.78 * q);
        c.globalCompositeOperation = "lighter";
        c.lineWidth = Math.max(1, 4.4 * (1 - t));
        c.strokeStyle = "#c992ff";
        c.globalAlpha *= (1 - t) * 0.85;
        c.beginPath();
        c.ellipse(0, 0, r, r * 0.86, 0.2, 0, tau);
        c.stroke();
        c.lineWidth = Math.max(0.8, 2.2 * (1 - t));
        c.strokeStyle = "#a8f2ff";
        c.beginPath();
        c.ellipse(3 * (1 - t), -2 * (1 - t), r * 0.88, r * 0.76, -0.15, 0, tau);
        c.stroke();
        c.strokeStyle = "#ffffff";
        c.lineWidth = 1.2 * (1 - t);
        c.beginPath();
        c.arc(0, 0, r * 0.94, -0.7 + t * 1.4, 0.5 + t * 1.4);
        c.stroke();
      } else if (e.kind === "filament") {
        // Directional luminous thread emitted on perfect dodge graze
        const len = (e.len || 100) * (0.45 + 0.75 * q);
        c.rotate(e.a);
        c.globalCompositeOperation = "lighter";
        c.globalAlpha *= 1 - t;
        c.strokeStyle = e.hue || "#d49eff";
        c.lineWidth = 2.6 * (1 - t) + 0.5;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(-len * 0.4, 0);
        c.quadraticCurveTo(len * 0.1, -7 * Math.sin(t * Math.PI), len * 0.65, 0);
        c.stroke();
        c.strokeStyle = "#ffffff";
        c.lineWidth = 1.1 * (1 - t);
        c.stroke();
      } else if (e.kind === "warpTrail") {
        // Fading counter-warp blade scar from origin (0,0) to landing point (dx,dy)
        const wx = (e.tx ?? e.x) - e.x;
        const wy = (e.ty ?? e.y) - e.y;
        const distW = Math.hypot(wx, wy);
        if (distW > 4) {
          const ang = Math.atan2(wy, wx);
          c.globalCompositeOperation = "lighter";
          c.globalAlpha *= (1 - t) * (this.lite ? 0.58 : 0.95);
          beam(c, wx * 0.5, wy * 0.5, distW * 1.06, (1 - t) * 14 + 2, ang, "#b782ff");
          beam(c, wx * 0.5, wy * 0.5, distW * 0.96, (1 - t) * 6 + 1, ang, "#ffdf8c");
          c.strokeStyle = "#ffffff";
          c.lineWidth = Math.max(0.8, 2.2 * (1 - t));
          c.beginPath();
          c.moveTo(wx * t * 0.35, wy * t * 0.35);
          c.lineTo(wx, wy);
          c.stroke();
          if (!this.lite) {
            crystal(c, wx * 0.35, wy * 0.35, 5.5 * (1 - t), "#e8ccff");
            crystal(c, wx * 0.72, wy * 0.72, 6.5 * (1 - t), "#fff2b8");
          }
        }
      } else if (e.kind === "finish") {
        const r = e.size;
        if (t < 0.7) {
          c.save();
          c.globalAlpha = 1 - t / 0.7;
          if (e.mirror && art.boss_mirror)
            c.drawImage(art.boss_mirror, -r/2, -r/2 + 24*t, r, r);
          else v.sprite(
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
      } else if (e.kind === "lunar" && moonEdge) {
        c.scale(e.face,1);
        c.rotate(.3*q);
        c.drawImage(moonEdge,-114,-278,202,285);
        beam(c,0,-56,221,9,1.8,"#fff4be");
      } else if (e.kind === "death") {
        // Brief staggered dissolution fade + crisp light burst
        if (e.sprite != null && e.sprite >= 0 && t < 0.65) {
          c.save();
          c.globalAlpha = (1 - t / 0.65) * 0.72;
          if(!this.lite){
            const u=t/.65,fall=e.exit242===4?Math.max(0,(u-.34)*1.5):Math.min(1,u*1.72);
            if(e.exit242===2)c.translate(Math.cos(e.angle)*e.size*fall*.71,Math.sin(e.angle)*e.size*fall*.71);
            if(e.exit242===5)c.scale(1+.13*fall,1-.48*fall);
            const side=-(e.face||1),impact=Math.sin(Math.PI*fall);
            c.translate(side*e.size*.32*fall,e.size*(.18*fall*fall-.17*impact));
            c.rotate(side*(.47*fall-.09*impact));
            c.scale(1+.08*fall,1-.24*fall*fall);
          }
          if (e.style === "flame") {
            // Burn away in staggered vertical strips, from the ground up.
            c.beginPath();
            for(let j=0;j<9;j++) {
              const h = e.size * (1.2 - t*(1.5+.36*Math.sin(j*8)));
              c.rect(e.size*(j/9-.5),-.57*e.size,e.size/9+.2,h);
            }
            c.clip();
          }
          v.sprite("folk", e.sprite, 0, e.size * 0.45 + t * 8, e.size * (1 - t * 0.12), e.face || 1, -(e.face || 1) * t * 0.48);
          c.restore();
        }
        if (e.style === "night") {
          c.save();
          c.rotate(-.6);
          c.strokeStyle="#e5ddff"; c.lineWidth=1.8;
          for(let i=0;i<3;i++){
            c.rotate(tau/3);
            c.beginPath();
            c.moveTo(0,0); c.lineTo(e.size*.23*q,7); c.lineTo(e.size*.37*q,1);
            c.lineTo(e.size*.65*q,11);c.stroke();
          }
          c.restore();
        }
        c.globalAlpha *= e.exit242>=0?.14:e.style ? .39 : .75;
        stamp(c, img, 3, 0, 0, e.size * (0.85 + 0.75 * q), e.size * (0.85 + 0.75 * q), q * 0.33);
      }
      c.restore();
    }

    const p = game.p;
    if (!covered && p.shield > 0) {
      const parry = p.shield > (p.shieldStart || arts.guard.duration) - arts.guard.parry + 1e-9;
      c.save();
      c.translate(p.x, p.y - 57);
      c.rotate(v.t * .78);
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
        if (ward) c.drawImage(parry ? goldWard : ward, -31, -72, 62, 25);
        else crystal(c, 0, 63, parry ? 12 : 7, "#96ffe4");
      }
      c.restore();
    }
    if (!covered && p.wave > 0) {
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
    if (!covered && p.bellDance > 0) {
      c.save();
      c.translate(p.x, p.y - 44);
      c.globalAlpha = Math.min(0.85, 0.35 + this.detail * 0.45);
      c.rotate(-.18 + .14 * Math.sin(v.t * 1.8));
      const count = this.detail >= .45 ? 5 : 3;
      for (let i = 0; i < count; i++) {
        const a = v.t * 3.8 + (i * tau) / count;
        c.save();
        const z = Math.sin(a);
        c.globalAlpha *= .8 + .2 * z;
        c.scale(1, .39);
        c.strokeStyle = i % 2 ? "#ffe3b3" : "#9efff6";
        c.lineWidth = 2;
        c.beginPath();
        c.arc(0, 0, 72, a - .89, a);
        c.stroke();
        c.restore();
        if (bellPetal) {
          c.save();
          c.translate(Math.cos(a) * 72, z * 28);
          c.rotate(a + v.t);
          c.drawImage(bellPetal, -8, -4, 16, 8);
          c.restore();
        }
      }
      c.restore();
    }
    if (!covered && p.charging) {
      const pct = Math.min(1, p.charge / 1.2);
      const tier = p.chargeTier || 0;
      const col = tier >= 3 ? "#ffe58e" : tintFor[p.ars?.weapon] || "#ff9238";
      c.save();
      c.translate(p.x, p.y + 3);
      c.globalAlpha = this.lite ? .52 : .82;
      c.beginPath();
      c.strokeStyle = "#412761a3";
      c.lineWidth = 5;
      c.ellipse(0,0,59,31,0,0,tau);
      c.stroke();
      c.beginPath();
      c.strokeStyle = col;
      c.lineWidth = 2.5;
      c.ellipse(0,0,59,31,0,-Math.PI / 2,-Math.PI / 2 + tau*pct);
      c.stroke();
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
      if (covered || !v.inView(o.x, o.y, 32)) continue;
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
      if (covered || !v.inView(p.x, p.y, 40)) continue;
      c.globalAlpha = t * (this.lite ? 0.48 : 1);
      if (p.shape === "shard" || p.shape === "petal") {
        c.save();
        c.translate(p.x,p.y);
        c.rotate(p.width*2+t*6);
        if(p.shape==="shard") {
          crystal(c,0,0,p.width*4.8*Math.sqrt(t),p.hue);
        } else {
          c.scale(p.width*Math.sqrt(t),p.width*Math.sqrt(t)*(.55+.4*Math.sin(t*11)));
          c.fillStyle=p.hue;
          c.beginPath();c.moveTo(-3,0);
          c.quadraticCurveTo(-1,-3,3,-1);c.lineTo(2,0);c.lineTo(3,1);
          c.quadraticCurveTo(-1,3,-3,0);c.fill();
        }
        c.restore();
        continue;
      }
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
      if (p.shape === "stone" || p.shape === "armor") {
        c.save();
        c.translate(p.x, p.y);
        c.rotate(t * 9 + p.width * 3);
        const s = (p.shape === "armor" ? 2.6 : 2.9) * p.width * Math.max(0.35, t);
        c.fillStyle = p.hue;
        c.beginPath();
        c.moveTo(-s, -s * 0.45);
        c.lineTo(s * 0.65, -s * 0.8);
        c.lineTo(s, s * 0.5);
        c.lineTo(-s * 0.45, s * 0.75);
        c.closePath();
        c.fill();
        c.restore();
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

    this.parryFlash(c, wallDt, covered);

    // Damage popups
    for (const e of this.items) {
      if (covered || e.kind !== "number" || e.left <= 0 || (this.showHits===false && !e.hurt && !e.heal) || !v.inView(e.x, e.y, 120)) continue;
      const t = 1 - e.left / e.life;
      c.save();
      c.translate(e.x, e.y - 54 * Math.sqrt(t));
      c.globalAlpha = Math.min(1, (1 - t) * 3);
      c.rotate(-0.095);
      const elastic = e.crit
        ? 1 + 0.56 * Math.sin(t * 18) * Math.exp(-5.5 * t)
        : 1 + 0.22 * Math.sin(t * 12) * Math.exp(-7 * t);
      const baseSz = e.target245 ? (e.crit?25:21) : e.bolt244 ? 20 : e.crit
        ? 30
        : e.heal
          ? 23
          : e.dot
            ? 18
            : e.pet
              ? 17
              : 24;
      const sz = baseSz * elastic;
      c.font = "italic 1000 " + sz + "px Georgia,serif";
      c.textAlign = "center";
      c.lineWidth = e.crit ? 4.5 : 3.5;
      c.lineJoin = "round";
      c.strokeStyle = e.heal ? "#123b2c" : "#271738";
      const str = (e.bolt244 ? "ϟ" : e.hurt ? "−" : e.heal ? "+" : "") + e.d + (e.crit ? "!" : "");
      c.strokeText(str, 0, 0);
      c.fillStyle = e.bolt244 ? "#82fbff" : e.hurt
        ? "#ff718f"
        : e.heal
          ? "#7dffb3"
          : e.dot
            ? "#ff9c4a"
            : e.crit
              ? "#ffdf72"
              : e.pet
                ? "#ffe6a8"
                : "#ffffff";
      c.fillText(str, 0, 0);
      c.restore();
    }
    let alive = 0;
    for (const e of this.items) {
      if (e.left > 0) this.items[alive++] = e;
      else {e.target245=null;this.free.push(e);}
    }
    this.items.length = alive;
  }

  overlay(v, art) {
    const c = v.c,
      w = v.w,
      h = v.h;
    c.save();
    c.translate(v.x, v.y);
    if (this.breakVignette > 0.01 && edgeVignette) {
      c.save();
      c.globalAlpha = Math.min(0.65, this.breakVignette);
      c.drawImage(edgeVignette, 0, 0, w, h);
      c.restore();
    }
    if (this.breakBanner && this.breakBanner.timer > 0) {
      const b = this.breakBanner;
      const p = clamp(1 - b.timer / b.max, 0, 1);
      const enter = clamp(p / 0.16, 0, 1);
      const exit = clamp((1 - p) / 0.28, 0, 1);
      const alpha = Math.min(enter, exit);
      const scale = this.lite ? 1 : 0.86 + 0.14 * fade(enter) + (1 - enter) * 0.16;
      const cx = w * 0.5;
      const cy = Math.max(108, h * 0.24);
      c.save();
      c.translate(cx, cy);
      c.scale(scale, scale);
      c.globalAlpha = alpha;
      // Ornate golden hairline wings & diamond emblem
      const wingW = 78 * enter;
      c.strokeStyle = "#ffe28a";
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-wingW - 36, 0);
      c.lineTo(-38, 0);
      c.moveTo(38, 0);
      c.lineTo(wingW + 36, 0);
      c.stroke();
      c.fillStyle = "#fff5cc";
      for (const sx of [-42, 42]) {
        c.beginPath();
        c.moveTo(sx, -5);
        c.lineTo(sx + 5, 0);
        c.lineTo(sx, 5);
        c.lineTo(sx - 5, 0);
        c.closePath();
        c.fill();
      }
      c.font = '900 26px "Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.lineWidth = 4.2;
      c.lineJoin = "round";
      c.strokeStyle = "#2b163e";
      c.strokeText("破 韧", 0, 0);
      c.fillStyle = "#ffecaa";
      c.fillText("破 韧", 0, 0);
      c.restore();
    }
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
    c.restore();
    if (this.nightfall.running)
      drawNightfall(v, art, beam, shade, this.nightfall.t);
  }
}

const endStops241=[.037,.027,.045,.023,.052,.064];
export function flowStop241(meta,source){
 if(!meta.accent241||meta.blocked)return 0;
 if(source==="parry")return .068;
 if(meta.chargeTier===3&&meta.accent241===1)return .078;
 if(meta.accent241===2)return endStops241[meta.form]*(meta.finisher?1:.65);
 return meta.form===5?.032:meta.form===1?.011:.016;
}
