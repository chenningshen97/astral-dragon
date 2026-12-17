import { clamp } from "./world.js";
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
function beam(c, x, y, len, width, angle, rgb) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const grad = c.createLinearGradient(0, -width, 0, width);
  grad.addColorStop(0, rgb + "00");
  grad.addColorStop(0.42, rgb + "d0");
  grad.addColorStop(0.5, "#fffaff");
  grad.addColorStop(0.58, rgb + "d0");
  grad.addColorStop(1, rgb + "00");
  c.fillStyle = grad;
  c.beginPath();
  c.moveTo(-len / 2, 0);
  c.lineTo(0, -width);
  c.lineTo(len / 2, 0);
  c.lineTo(0, width);
  c.fill();
  c.restore();
}
export class StageFX {
  constructor() {
    this.pool = Array.from({ length: 260 }, () => ({ left: 0 }));
    this.cursor = 0;
    this.lite = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.reset();
  }
  reset() {
    this.items = [];
    this.kick = 0;
    this.zoom = 0;
    this.light = 0;
    this.dark = 0;
    this.title = 0;
    this.frost = 0;
    this.slow = 0;
    for (const p of this.pool) p.left = 0;
  }
  add(kind, x, y, life, data = {}) {
    this.items.push({ kind, x, y, life, left: life, ...data });
  }
  scatter(x, y, n, hue, angle = null, force = 430) {
    if (this.lite) n >>= 1;
    for (let i = 0; i < n; i++) {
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
      p.left = p.life = 0.13 + Math.random() * 0.32;
      p.hue = hue;
      p.width = 1 + Math.random() * 2.6;
    }
  }
  event(view, type, o, d, crit) {
    const x = o.x,
      y = o.y - (o.size || 116) * 0.45;
    switch (type) {
      case "cut": {
        const a = Math.atan2(o.aim.y, o.aim.x),
          k = o.combo;
        this.add("slash", x, y, [0.202, 0.232, 0.32][k], { a, k });
        if (o.precise)
          this.add("impact", x + 100 * o.aim.x, y + 100 * o.aim.y, 0.28, {
            angle: a,
            crit: true,
          });
        this.scatter(
          x + Math.cos(a) * 95,
          y + Math.sin(a) * 95,
          13,
          k === 1 ? "#ffc3ff" : "#94faff",
          a,
          330,
        );
        this.dark = Math.max(this.dark, k === 2 ? 0.25 : 0.13);
        break;
      }
      case "hurt":
      case "hit": {
        const hurt = type === "hurt",
          pet = o.source === "pet" && !hurt;
        const magic = o.source === "nova" || o.source === "spell";
        if (!pet) {
          this.kick = Math.max(this.kick, hurt ? 9 : crit ? 7 : 3);
          this.zoom = Math.max(this.zoom, crit ? 0.041 : 0.014);
          if (!magic || hurt)
            view.freeze = Math.max(view.freeze, crit ? 0.049 : 0.018);
        }
        if (hurt) this.frost = 0.32;
        this.add("impact", x, y, 0.18, { crit, pet, angle: Math.random() * 3 });
        const lane = this.items.filter(
          (e) =>
            e.kind === "number" &&
            Math.abs(e.x - x) < 45 &&
            Math.abs(e.y - y) < 105 &&
            e.left > 0.23,
        ).length;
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
          pet ? 5 : crit ? 23 : 12,
          hurt ? "#ff687e" : crit ? "#ffd357" : "#90ffff",
          o.angle,
          crit ? 665 : 480,
        );
        break;
      }
      case "pop":
        if (o.type === 3) {
          this.slow = 0.38;
          this.zoom = 0.089;
          this.dark = 0.6;
          this.add("finish", x, y, 0.89, { size: o.size, face: o.face });
          this.scatter(x, y, 70, "#ffdd7a", null, 530);
        } else this.scatter(x, y, 23, "#d4b1ff", null, 390);
        this.add("death", x, y, 0.46, { size: o.size });
        break;
      case "oath":
        this.title = 0.585;
        this.dark = 0.69;
        this.add("seal", x, o.y, 0.97, { size: 700 });
        break;
      case "gather":
        this.add("seal", x, o.y, 0.59, { size: 514 });
        this.dark = 0.42;
        break;
      case "nova":
      case "spell": {
        const full = type === "nova";
        this.add("bloom", x, y, 0.61, { size: full ? 735 : 510 });
        this.kick = full ? 16 : 10;
        this.zoom = 0.085;
        this.light = full ? 0.32 : 0.12;
        view.freeze = full ? 0.068 : 0.035;
        this.scatter(x, y, full ? 85 : 50, "#ffd883", null, 900);
        break;
      }
      case "level":
      case "heal":
        this.add("seal", x, o.y, 0.66, { size: type === "level" ? 288 : 160 });
        this.scatter(x, y, 22, "#ffec9e", -1.57);
        break;
      case "perfect":
        this.slow = 0.23;
        this.zoom = 0.06;
        this.dark = 0.44;
        this.add("seal", x, o.y, 0.55, { size: 245 });
        this.scatter(x, y, 26, "#71ffff");
        break;
      case "dash":
        this.scatter(x, y, 16, "#98ffff", Math.atan2(-o.leap.y, -o.leap.x));
        break;
      case "strike":
      case "rush":
        this.add("impact", x, o.y - 15, 0.24, { crit: true, angle: 2 });
        this.scatter(x, o.y, 18, "#ff5434");
        break;
      case "loot":
        this.scatter(x, y, 24, "#ffc453", -1.57, 335);
        break;
    }
  }
  update(dt) {
    for (const k of ["zoom", "kick", "light", "dark", "frost"])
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
          Math.max(this.title ? 0.35 : 0, this.dark) * 0.82) +
        ")";
      c.fillRect(0, 0, 1536, 1024);
    }
    if (game.arena) {
      stamp(c, img, 2, 760, 502, 850, 684, v.t * 0.04, 0.25);
    }
    for (const e of this.items) {
      if (e.kind === "bloom") {
        c.save();
        c.translate(e.x, e.y);
        const t = 1 - e.left / e.life,
          q = fade(t),
          r = e.size * (0.25 + 0.75 * q);
        c.globalAlpha = Math.min(0.91, (1 - t) * 1.45);
        v.glow(0, 0, r * 0.68, "#862dffd3");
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
      }
      if (e.kind !== "seal") continue;
      const t = 1 - e.left / e.life,
        r = e.size * fade(Math.min(1, t * 3));
      c.save();
      c.translate(e.x, e.y);
      c.scale(1, 0.78);
      v.glow(0, 0, r * 0.67, "#6b24fe91");
      stamp(c, img, 2, 0, 0, r, r, t * 1.65, Math.min(1, 3 - 3 * t));
      stamp(c, img, 2, 0, 0, r * 0.66, r * 0.66, -t * 2.1, (1 - t) * 0.75);
      c.restore();
    }
  }
  paint(v, img, dt, game) {
    const c = v.c;
    for (const e of this.items) {
      e.left -= dt;
      if (e.left <= 0 || e.kind === "seal" || e.kind === "number") continue;
      const t = 1 - e.left / e.life,
        q = fade(t);
      c.save();
      c.translate(e.x, e.y);
      c.globalAlpha = Math.min(1, 1.6 * (1 - t));
      if (e.kind === "slash") {
        const k = e.k,
          d = k === 1 ? -1 : 1;
        c.rotate(e.a + d * (q - 0.65) * (k === 2 ? 3.1 : 1.25));
        const r = [135, 144, 178][k] * (0.79 + 0.23 * q);
        c.scale(1, k === 1 ? 1 : 0.76);
        stamp(c, img, k === 1 ? 1 : 0, 17, 0, r * 1.85, r * 2, Math.PI);
        if (k === 2) stamp(c, img, 1, -17, 0, r * 1.85, r * 2, 0);
        c.globalCompositeOperation = "lighter";
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.arc(0, 0, r * (0.87 + 0.064 * i), -0.96 + i * 0.17, 1.15 - i * 0.2);
          c.strokeStyle = ["#73c1ff8c", "#fffde3ce", "#ffc8ff77"][i];
          c.lineWidth = i === 1 ? 2 : 1;
          c.stroke();
        }
      } else if (e.kind === "impact") {
        const r = (e.crit ? 200 : e.pet ? 66 : 128) * (0.46 + 0.68 * q);
        stamp(c, img, 3, 0, 0, r, r, e.angle);
        beam(c, 0, 0, r * 1.7, 6 * (1 - t), -0.4, "#ffbe36");
      } else if (e.kind === "bloom") {
        const r = e.size * (0.25 + 0.75 * q);
        stamp(c, img, 0, 0, 0, r, r * 0.78, t * 3, 0.76);
        stamp(c, img, 1, 0, 0, r, r * 0.78, t * 3 + Math.PI, 0.76);
      } else if (e.kind === "finish") {
        const r = e.size;
        if (t < 0.7) {
          c.save();
          c.globalAlpha = 1 - t / 0.7;
          if (t < 0.19) c.filter = "brightness(1.9)";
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
          for (let i = 0; i < 24; i++) {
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
        c.globalAlpha *= 0.25;
        v.sprite("combat", e.id, 0, 0, 130, e.face);
      }
      c.restore();
    }
    c.save();
    c.globalCompositeOperation = "lighter";
    c.lineCap = "round";
    for (const p of this.pool) {
      if (p.left <= 0) continue;
      p.left -= dt;
      const t = Math.max(0, p.left / p.life);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 430 * dt;
      p.vx *= Math.exp(-4 * dt);
      c.globalAlpha = t;
      c.strokeStyle = p.hue;
      c.lineWidth = p.width * t;
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
      c.stroke();
    }
    c.restore();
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
    this.items = this.items.filter((e) => e.left > 0);
  }
  overlay(v, oath, game) {
    const c = v.c,
      w = v.w,
      h = v.h;
    c.save();
    c.translate(v.x, v.y);
    if (game.arena || game.mobs.length) {
      const vgn = c.createRadialGradient(
        w * 0.5,
        h * 0.48,
        Math.min(w, h) * 0.33,
        w * 0.5,
        h * 0.48,
        Math.hypot(w, h) * 0.52,
      );
      vgn.addColorStop(0, "#120c3300");
      vgn.addColorStop(1, "#090c3270");
      c.fillStyle = vgn;
      c.fillRect(0, 0, w, h);
    }
    if (this.frost > 0.015 || this.light > 0.01) {
      c.fillStyle =
        this.frost > 0.015
          ? "rgba(196,18,55," + this.frost + ")"
          : "rgba(255,248,228," + this.light + ")";
      c.fillRect(0, 0, w, h);
    }
    if (this.title > 0 && !this.lite) {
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
      const g = c.createLinearGradient(0, 0, w * 0.54, 0);
      g.addColorStop(0, "#0b102ad9");
      g.addColorStop(1, "#0b102a00");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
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
      c.shadowColor = "#471393";
      c.shadowBlur = 10;
      c.fillText("星龙 · 断夜", 0, 0);
    }
    c.restore();
  }
}
