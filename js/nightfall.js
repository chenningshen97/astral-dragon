// 断夜. Drive the camera from the actual cast, including hit-stop and menu pauses.
// No secondary timer, animation loop, or delayed damage callback.
import { clamp } from "./world.js";
import { WEAPONS } from "./arsenal.js";
import { FIXED_DT } from "./perf.js";
import { NightfallFilm, IMPACT } from "./nightfallFilm.js";

const phase = (t, start, end) => clamp((t - start) / (end - start), 0, 1);
const ease = (t) => t * t * (3 - 2 * t);

const openEnd = 0.116,
  closeStart = 0.896;

// First three frames are the eye close-up. Accelerate through the swing, then
// hold the illustrated follow-through. Anchors are local to each source cell.
const beats = [
  0, 0.206, 0.292, 0.433, 0.51, 0.576, 0.673, 0.72, 0.778, 0.843, 1,
];
const focusX = [
  0.505, 0.505, 0.505, 0.5, 0.626, 0.531, 0.432, 0.454, 0.661, 0.692,
];
const focusY = [0.54, 0.48, 0.46, 0.455, 0.46, 0.466, 0.53, 0.48, 0.513, 0.523];
export function shotAt(t) {
  let i = 0;
  while (i < beats.length - 2 && t >= beats[i + 1]) i++;
  return i;
}

export class Nightfall {
  constructor() {
    this.film = new NightfallFilm();
    this.stop();
  }
  get coversWorld() {
    if (this.film.active) return this.running && this.film.time >= 0.07;
    return this.running && this.t >= openEnd && this.t <= closeStart;
  }
  stop() {
    this.film.stop();
    this.finish();
  }
  // Detonation ends the action, but lets the film's short afterglow play out.
  finish() {
    this.running = false;
    this.t = 0;
  }
  start(p) {
    this.form = WEAPONS[p.ars?.weapon] ? p.ars.weapon : 0;
    this.duration = p.pulse;
    this.running = !!(p.enhanced && this.duration > 0);
    this.t = 0;
    if (this.running) this.film.start(this.form);
  }
  // Return the time still owed since the last fixed step, including its
  // fractional remainder. Only Game.tick can detonate or deal damage.
  budget(p) {
    if (!this.running || !this.film.active) return null;
    const ticks = Math.ceil(this.duration / FIXED_DT);
    const target = Math.min(1, this.film.time / IMPACT) * ticks * FIXED_DT;
    return Math.max(0, target - (this.duration - p.pulse));
  }
  // Only advance the soundtrack when its matching drawing actually appears.
  sync(p, remainder = 0) {
    if (!this.running) return;
    if (!p.enhanced || !(p.pulse > 0)) return this.stop();
    const prev = this.t;
    this.t = Math.max(
      prev,
      1 - Math.max(0, p.pulse - remainder) / this.duration,
    );
    if (this.film.active) {
      if (this.film.audible) return;
      if (prev < 46 / 140 && this.t >= 46 / 140) return "awaken";
      if (prev < 119 / 140 && this.t >= 119 / 140) return "cleave";
      return;
    }
    if (prev < beats[2] && this.t >= beats[2]) return "awaken";
    if (prev < beats[6] && this.t >= beats[6]) return "cleave";
    if (prev < 0.906 && this.t >= 0.906) return "rift";
  }
}

// Diagonal shutter: in portrait, the scene is framed inside an astrolabe
// instead of stretching a landscape illustration over the full phone.
function shutter(c, w, mid, half, slant) {
  c.beginPath();
  c.moveTo(0, mid - half + slant);
  c.lineTo(w, mid - half - slant);
  c.lineTo(w, mid + half - slant);
  c.lineTo(0, mid + half + slant);
  c.closePath();
  c.clip();
}

function glint(c, beam, x, y, r, a = 0) {
  if (r < 0.01) return;
  beam(c, x, y, r * 2, r * 0.14, a, "#ffbe36");
  beam(c, x, y, r * 1.35, r * 0.11, a + Math.PI * 0.5, "#fe9bff");
}

// Each drawn key pose has its own framing. Never interpolate limbs or
// distort a character to fit a different screen ratio.
function character(v, art, beam, t, i, mid, height) {
  const c = v.c,
    w = v.w;
  const close = i < 3,
    finish = i === 9;
  const sheet = close ? art.awaken : finish ? art.oath : art.cleave;
  const frame = finish ? 0 : close ? i : i - 3;
  const cols = close || finish ? 1 : 2;
  const sw = sheet.width / cols,
    sh = sheet.height / (finish ? 1 : 3);
  const u = phase(t, beats[i], beats[i + 1]);
  const zoom = close
    ? 1.01 + 0.11 * ease(phase(t, 0, 0.43)) + 0.025 * phase(t, 0.29, 0.43)
    : finish
      ? 1.02 + 0.16 * (1 - (1 - u) ** 3)
      : 1.02 + 0.045 * u;
  const scale = Math.max(w / (sw - 6), height / (sh - 6)) * zoom;
  const dw = (sw - 6) * scale,
    dh = (sh - 6) * scale;
  const x = clamp(w * 0.5 - focusX[i] * dw, w - dw, 0);
  const y = clamp(
    mid - focusY[i] * dh,
    mid + height / 2 - dh,
    mid - height / 2,
  );
  c.drawImage(
    sheet,
    (frame % cols) * sw + 3,
    Math.floor(frame / cols) * sh + 3,
    sw - 6,
    sh - 6,
    x,
    y,
    dw,
    dh,
  );
  c.save();
  c.globalCompositeOperation = "lighter";
  if (close) {
    const sx = x + dw * 0.361,
      sy = y + dh * (0.92 - 0.78 * phase(t, 0.04, 0.35));
    v.localGlow(sx, sy, dh * 0.16, "#c79bffcc");
    glint(c, beam, sx, sy, dh * (0.06 + 0.12 * phase(t, 0.08, 0.31)), t * 2);
    if (i === 2) {
      const eyes = y + dh * 0.456;
      const k = 1 - u;
      c.globalAlpha = 0.58;
      beam(
        c,
        x + dw * 0.52,
        eyes,
        dw * 0.69,
        dh * 0.035 * k,
        -0.035,
        "#fe9bff",
      );
      glint(c, beam, x + dw * 0.46, eyes + dh * 0.013, dh * 0.17 * k);
      glint(c, beam, x + dw * 0.586, eyes - dh * 0.012, dh * 0.17 * k);
    }
  } else if (finish) {
    glint(
      c,
      beam,
      x + dw * 0.466,
      y + dh * 0.763,
      dh * (0.13 + 0.09 * u),
      u * 0.65,
    );
    beam(
      c,
      x + dw * 0.28,
      y + dh * 0.684,
      dw * 0.72,
      dh * 0.048,
      0.264,
      "#92faff",
    );
  }
  c.restore();
}

function constellation(v, art, t, mid, r) {
  const c = v.c;
  c.fillStyle = "#070720";
  c.fillRect(0, 0, v.w, v.h);
  c.save();
  c.translate(v.w * 0.5, mid);
  c.rotate(-0.27 * t);
  c.globalAlpha = 0.46;
  c.drawImage(art.flare, 3, 545, 613, 656, -r, -r, r * 2, r * 2);
  c.globalAlpha = 0.8;
  v.localGlow(0, 0, r * 1.2, "#6b24fe91");
  c.restore();
}

// Stable stars and foreshortened speed lines. Closed-form trajectories keep
// them continuous when the screen turns without allocating particle objects.
function sparks(v, beam, t, mid) {
  const c = v.c,
    w = v.w,
    h = v.h,
    s = Math.min(w, h);
  const rush = ease(phase(t, 0.55, 0.76));
  c.save();
  c.globalCompositeOperation = "lighter";
  const n = Math.round(v.vfx.detail * 46);
  for (let j = 0; j < n; j++) {
    const seed = (j * 0.618034) % 1;
    const a = j * 2.39996,
      k = (seed + t * (0.55 + seed * 0.63) + rush * 0.46) % 1;
    const r = 0.18 + k * 0.62;
    const x = w * (0.5 + r * Math.cos(a)),
      y = mid + h * r * Math.sin(a);
    const len = s * (0.003 + seed * 0.012 + rush * k * k * 0.18);
    c.globalAlpha = (0.37 + 0.55 * seed) * Math.sin(k * Math.PI);
    if (j % 5 === 0 && rush < 0.5) glint(c, beam, x, y, len, a);
    else
      beam(
        c,
        x,
        y,
        len * 2,
        s * (0.0015 + 0.002 * seed),
        Math.atan2(y - mid, x - w * 0.5),
        j % 3 ? "#ffc35b" : "#fe9bff",
      );
  }
  c.restore();
}

function title(v, shade, beam, t, portrait, mid, half) {
  const c = v.c,
    w = v.w,
    h = v.h,
    show = ease(phase(t, 0.085, 0.22)) * (1 - ease(phase(t, 0.782, 0.908)));
  if (!show) return;
  const em = Math.min(w * 0.092, h * 0.095, 70),
    x = portrait ? w * 0.5 : em * 2.98;
  const y = portrait ? Math.min(h * 0.85, mid + half + em * 1.52) : h * 0.794;
  c.save();
  c.globalAlpha = show;
  if (!portrait) {
    c.globalAlpha *= 0.78;
    c.drawImage(shade, 0, 0, Math.min(w * 0.52, em * 7.3), h);
    c.globalAlpha = show;
  }
  c.translate(x, y + (1 - show) * em * 0.28);
  c.transform(1, 0, -0.105, 1, 0, 0);
  c.font =
    "900 " + em + 'px "STKaiti","Kaiti SC","KaiTi","Noto Serif CJK SC",serif';
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineWidth = em * 0.063;
  c.lineJoin = "round";
  c.strokeStyle = "#26164f";
  const name = (WEAPONS[v.vfx.nightfall?.form] || WEAPONS[0]).ultimate;
  c.strokeText(name, 0, 0);
  c.fillStyle = "#ffe6aa";
  c.fillText(name, 0, em * 0.026);
  c.fillStyle = "#fffaf1";
  c.fillText(name, 0, 0);
  const u = em * 0.76;
  beam(c, 0, u, em * 5.22 * show, em * 0.046, 0, "#ffbe36");
  glint(c, beam, 0, u, em * 0.37, t * 0.72);
  c.restore();
}

// The MP4 is a native layer above this canvas. Frame its unused margins
// with the same star chart as the in-world seal, without cropping the wings.
function filmBackdrop(v, art, beam, shade, t) {
  const { c, w, h, canvas } = v;
  const portrait = w <= h;
  const mid = h * (portrait ? 0.44 : 0.5);
  const half = Math.min((w * 2) / 7, h / 2);
  c.save();
  c.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  constellation(
    v,
    art,
    t,
    mid,
    portrait ? Math.min(w * 0.86, h * 0.57) : w * 0.61,
  );
  sparks(v, beam, t, mid);
  if (portrait) {
    for (let j = -1; j <= 1; j += 2) {
      const y = mid + j * (half + 1);
      beam(c, w * 0.5, y, w * 1.5, w * 0.008, 0, "#ffbe36");
      glint(c, beam, w * (j === 1 ? t : 1 - t), y, w * 0.047);
    }
    title(v, shade, beam, t, true, mid, half);
  } else if (w / h > 1.79) {
    for (let j = -1; j <= 1; j += 2) {
      const x = w * 0.5 + j * (h * 0.875 + 1);
      beam(c, x, mid, h * 1.5, h * 0.008, Math.PI / 2, "#ffbe36");
      glint(c, beam, x, h * (j === 1 ? t : 1 - t), h * 0.047);
    }
  }
  c.restore();
}

export function drawNightfall(v, art, beam, shade, t) {
  if (v.vfx.nightfall?.film?.active)
    return filmBackdrop(v, art, beam, shade, t);
  const c = v.c,
    w = v.w,
    h = v.h,
    s = Math.min(w, h);
  const portrait = w / h < 1.12,
    mid = h * (portrait ? 0.436 : 0.5);
  const open = ease(phase(t, 0, openEnd)),
    split = ease(phase(t, closeStart, 0.995));
  const half = Math.min(h * (portrait ? 0.368 : 0.454), w * 0.554) * open;
  const slant = Math.min(s * 0.103, half * 0.26) * (1 - open * 0.875);
  const i = shotAt(t);
  c.save();
  // Screen-anchored despite world camera zoom or a simultaneous hit.
  c.setTransform(v.canvas.width / w, 0, 0, v.canvas.height / h, 0, 0);
  if (open < 1 || split > 0) {
    c.save();
    shutter(c, w, h * 0.5, (h * 0.5 + w * 0.14) * open * (1 - split), w * 0.14);
  }
  constellation(v, art, t, mid, Math.max(w * 0.75, h * 0.5));
  if (half > 0) {
    c.save();
    shutter(c, w, mid, half, slant);
    character(v, art, beam, t, i, mid, 2 * (half + slant));
    c.restore();
    for (let j = -1; j <= 1; j += 2) {
      beam(
        c,
        w * 0.5,
        mid + j * half,
        w * 1.83,
        s * 0.0038,
        -Math.atan2(2 * slant, w),
        "#ffc35b",
      );
      glint(
        c,
        beam,
        w * (j === 1 ? t : 1 - t),
        mid + j * (half + (1 - 2 * t) * slant),
        s * 0.04,
      );
    }
  }
  sparks(v, beam, t, mid);
  title(v, shade, beam, t, portrait, mid, half);
  if (open < 1 || split > 0) c.restore();
  if (t > 0.88) {
    const q = phase(t, 0.88, 1),
      a = -Math.atan(0.28);
    c.globalAlpha = Math.sin(q * Math.PI);
    beam(c, w * 0.5, h * 0.5, w * 2.3, s * 0.105 * q, a, "#9983ff");
    beam(c, w * 0.5, h * 0.5, w * 2.3, s * 0.031, a, "#fe9bff");
    glint(c, beam, w * (1 - q), h * 0.5 + (q - 0.5) * w * 0.28, s * 0.3);
  }
  c.restore();
}
