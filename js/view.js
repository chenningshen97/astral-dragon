import { W, H, clamp, pos, dist } from "./world.js";
export const assets = {};
export const maps = ["village", "grove", "palace", "bay"];
export async function preload() {
  await Promise.all(
    [...maps, "items", "portrait", "lumi", "folk"].map(async (key) => {
      const img = new Image();
      img.src = "./art/" + key + ".webp";
      await img.decode();
      assets[key] = img;
    }),
  );
}
const tau = Math.PI * 2;
export class View {
  constructor(canvas) {
    this.canvas = canvas;
    this.c = canvas.getContext("2d", { alpha: false });
    this.t = 0;
    this.reset();
    this.resize();
  }
  reset() {
    this.center = null;
    this.effects = [];
    this.shake = 0;
    this.freeze = 0;
    this.ghost = 0;
  }
  resize() {
    let w = innerWidth,
      h = innerHeight,
      dpr = Math.min(devicePixelRatio, 2);
    this.dpr = dpr;
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.scale = Math.max(
      w / W,
      h / H,
      Math.min(
        1.65,
        w < h ? Math.max(w / 530, h / 1018) : Math.max(w / 1120, h / 790),
      ),
    );
    this.w = w / this.scale;
    this.h = h / this.scale;
  }
  screen(x, y) {
    return pos(x / this.scale + this.x, y / this.scale + this.y);
  }
  sprite(img, id, x, y, size, flip = 1, angle = 0) {
    const c = this.c,
      n = img === "folk" ? 3 : 4,
      a = assets[img],
      u = a.width / n;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(flip, 1);
    c.drawImage(
      a,
      u * (id % n) + 2,
      u * Math.floor(id / n) + 2,
      u - 4,
      u - 4,
      -size / 2,
      -size,
      size,
      size,
    );
    c.restore();
  }
  circle(x, y, r, color, stroke = "", line = 2, ry = r) {
    const c = this.c;
    c.beginPath();
    c.ellipse(x, y, r, ry, 0, 0, tau);
    if (color) {
      c.fillStyle = color;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = line;
      c.stroke();
    }
  }
  glow(x, y, r, hex) {
    const g = this.c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, hex);
    g.addColorStop(1, hex.slice(0, 7) + "00");
    this.circle(x, y, r, g);
  }
  text(str, x, y, size = 16, col = "#fff8dc") {
    const c = this.c;
    c.textAlign = "center";
    c.font = "bold " + size + "px system-ui, sans-serif";
    c.lineJoin = "round";
    c.lineWidth = 4;
    c.strokeStyle = "#261b35c9";
    c.strokeText(str, x, y);
    c.fillStyle = col;
    c.fillText(str, x, y);
  }
  push(type, x, y, life, data = {}) {
    if (this.effects.length > 260) this.effects.shift();
    this.effects.push({ type, x, y, life, max: life, ...data });
  }
  burst(x, y, color, n = 14, v = 155) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * tau,
        s = v * (0.4 + Math.random());
      this.push("star", x, y, 0.24 + Math.random() * 0.38, {
        vx: s * Math.cos(a),
        vy: s * Math.sin(a),
        color,
      });
    }
  }
  fx(type, o, d, crit) {
    const x = o.x,
      y = o.y - 38;
    switch (type) {
      case "cut":
        this.push("arc", x, y, 0.235, {
          angle: Math.atan2(o.aim.y, o.aim.x),
          combo: o.combo,
        });
        break;
      case "hurt":
      case "hit":
        this.shake = type === "hurt" ? 7 : crit ? 6 : 2;
        this.freeze = crit ? 0.065 : 0.033;
        this.push("text", x + Math.random() * 42 - 21, y - 39, 0.69, {
          str: (type === "hurt" ? "−" : "") + d + (crit ? "!" : ""),
          color: type === "hurt" ? "#ff8c9a" : crit ? "#ffe160" : "#fff",
          big: crit,
        });
        this.burst(
          x,
          y,
          type === "hurt" ? "#ff587b" : "#ffedab",
          crit ? 20 : 8,
        );
        break;
      case "pop":
        this.burst(x, y, "#adfbff", 25);
        this.push("text", x, y - 12, 0.92, {
          str: o.type === 3 ? "+130 EXP" : "+1 星矿",
          color: "#91f6ff",
        });
        break;
      case "dash":
        this.burst(x, y, "#c8ffff", 11, 75);
        break;
      case "spell":
      case "level":
      case "perfect":
        this.shake = 4;
        this.push("aura", x, y, 0.58, {
          r: type === "spell" ? 268 : 146,
          color: type === "spell" ? "#ad84ff" : "#ffd26d",
        });
        this.burst(x, y, "#fdfaff", 46, 450);
        break;
      case "strike":
      case "rush":
        this.push("aura", x, o.y, 0.3, { r: 92, color: "#fc486b" });
        break;
      default:
        this.burst(x, y, "#fbe37b");
    }
  }
  effectsLayer(dt) {
    const c = this.c;
    for (const e of this.effects) {
      e.life -= dt;
      if (e.life <= 0) continue;
      const t = 1 - e.life / e.max;
      c.save();
      c.translate(e.x, e.y);
      c.globalAlpha = Math.min(1, 2 - 2 * t);
      if (e.type === "text")
        this.text(
          e.str,
          0,
          10 - Math.sqrt(t) * 65,
          (e.big ? 34 : 21) * (1 + 0.35 * Math.sin(t * 6) * Math.exp(-4 * t)),
          e.color,
        );
      else if (e.type === "ghost") {
        c.globalAlpha *= 0.48;
        this.sprite("lumi", 2, 0, 0, 119, e.face);
      } else if (e.type === "star") {
        c.globalCompositeOperation = "lighter";
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.vy += dt * 190;
        c.rotate(t * 6);
        c.fillStyle = e.color;
        c.fillRect(-1.5, -6, 3, 12);
        c.fillRect(-5, -1.5, 10, 3);
      } else if (e.type === "aura") {
        const r = e.r * (1 - (1 - t) ** 3);
        this.glow(0, 0, r, e.color + "ae");
        this.circle(0, 0, r, null, e.color, 7 * (1 - t));
        this.circle(0, 0, r * 0.85, null, "#fff6c5", 2);
        c.rotate(t * 2);
        c.setLineDash([13, 14]);
        this.circle(0, 0, r * 0.95, null, "white", 3);
      } else {
        const r = e.combo === 2 ? 154 : 125;
        c.rotate(e.angle);
        if (e.combo === 1) c.scale(1, -1);
        const a = (e.combo === 2 ? 6.28 : 3.1) * (t - 0.48),
          len = e.combo === 2 ? 4.2 : 2.8;
        c.shadowColor = "#8a4cff";
        c.shadowBlur = 12;
        for (let i = 0; i < 24; i++) {
          c.globalAlpha = ((1 - t * t) * (i + 1)) / 24;
          c.beginPath();
          c.arc(
            0,
            0,
            r,
            a - len * (1 - i / 24) + 1,
            a - len * (1 - (i + 1) / 24) + 1.03,
          );
          c.lineWidth = 2 + i * 0.64;
          c.strokeStyle = e.combo === 2 ? "#ffe393" : "#a6faff";
          c.stroke();
          c.lineWidth = 1 + i * 0.33;
          c.strokeStyle = "white";
          c.stroke();
        }
      }
      c.restore();
    }
    this.effects = this.effects.filter((e) => e.life > 0);
  }
  warning(o) {
    if (!(o.wind > 0)) return;
    const c = this.c,
      k = 1 - o.wind / o.duration;
    c.save();
    if (o.mode === "rush") {
      c.translate(o.x, o.y);
      c.rotate(Math.atan2(o.aim.y, o.aim.x));
      c.fillStyle = "#df003d4d";
      c.fillRect(0, -73, 390, 146);
      c.fillStyle = "#f31243a4";
      c.fillRect(0, -73, 390 * k, 146);
      c.strokeStyle = "#ffdcce";
      c.lineWidth = 3;
      c.strokeRect(0, -73, 390, 146);
    } else {
      const { x, y } = o.mode === "nova" ? o : o.mark,
        r = o.mode === "nova" ? 164 : o.radius;
      this.circle(x, y, r, "#eb063d44", "#ff4454", 4);
      this.circle(x, y, r * k, "#ed104958", "#fff1e1", 2);
    }
    c.restore();
  }
  draw(game, dt) {
    if (!assets.lumi) return;
    this.t += dt;
    const c = this.c,
      t = this.t,
      { p, s, pet } = game,
      z = s.zone;
    const bossCam = game.mobs.find((m) => m.type === 3);
    const lead = bossCam ? clamp((bossCam.y - p.y) * 0.44, -118, 70) : 0;
    if (!this.center) this.center = { x: p.x, y: p.y - 46 + lead };
    const a = 1 - Math.exp(-11 * dt);
    this.center.x += (p.x - this.center.x) * a;
    this.center.y += (p.y - 46 + lead - this.center.y) * a;
    this.x = clamp(this.center.x - this.w / 2, 0, W - this.w);
    this.y = clamp(this.center.y - this.h / 2, 0, H - this.h);
    const f = this.dpr * this.scale;
    this.shake *= Math.exp(-dt * 16);
    c.setTransform(
      f,
      0,
      0,
      f,
      f * (-this.x + (Math.random() - 0.5) * this.shake),
      f * (-this.y + (Math.random() - 0.5) * this.shake),
    );
    c.drawImage(assets[maps[z]], 0, 0, W, H);
    if (z === 3) {
      for (let j = 0; j < 30; j++)
        this.circle(
          1240 + 200 * Math.sin(j * 134),
          520 + 370 * Math.cos(j * 55),
          6 + 4 * Math.sin(t * 2 + j),
          "#fff9cdad",
          "",
          0,
          1.3,
        );
    }
    if (z === 1) this.glow(790, 170, 120 + Math.sin(t * 2) * 19, "#67efff80");
    const goal = game.goal(),
      path = game.path,
      sz = Math.max(16, 13 / this.scale);
    if (path.length) {
      const q = path.at(-1);
      this.circle(
        q.x,
        q.y,
        22 + Math.sin(t * 7) * 4,
        "#fffabb5e",
        "#ffffea",
        3,
        10,
      );
      c.save();
      c.beginPath();
      c.moveTo(p.x, p.y);
      for (let i of path) c.lineTo(i.x, i.y);
      c.setLineDash([3, 13]);
      c.lineDashOffset = -t * 45;
      c.strokeStyle = "#fffeec";
      c.lineWidth = 4;
      c.stroke();
      c.restore();
    }
    for (const o of game.mobs) this.warning(o);
    const people = [...game.objects, ...game.mobs, p];
    if (s.stage >= 3) people.push(pet);
    for (const o of people.sort((a, b) => a.y - b.y)) {
      const { x, y } = o,
        bob = Math.sin(t * 3 + x * 0.02) * 3;
      if (o.sprite >= 0 || o === p || o === pet)
        this.circle(
          x,
          y,
          (o.size || (o === pet ? 60 : 99)) * 0.32,
          "#28183745",
          "",
          0,
          10,
        );
      if (o === p) {
        let frame = 4,
          flip = 1,
          jump = 0,
          angle = 0;
        if (p.dash) {
          frame = 2;
          flip = p.face;
          jump = 12;
          angle = 0.08 * flip;
          if (t > this.ghost) {
            this.push("ghost", x, y - jump, 0.18, { face: flip });
            this.ghost = t + 0.026;
          }
        } else if (p.cast > 0) {
          frame = 15;
          flip = p.face;
          jump = Math.sin((p.cast / 0.43) * Math.PI) * 35;
        } else if (p.attack) {
          const u = 1 - p.attack / p.total;
          frame = [12, 13, 14, 15][
            [0, 1, 2, 2, 1, 0, 1, 0, 1, 2, 2, 1, 0, 3, 3, 2, 2, 1][
              p.combo * 6 + Math.min(5, Math.floor(u * 6))
            ]
          ];
          flip = p.face;
          jump = Math.sin(u * Math.PI) * (p.combo === 2 ? 30 : 7);
          angle = Math.sin((u - 0.32) * Math.PI) * 0.12 * flip;
        } else if (p.run) {
          let base = Math.abs(p.dir.x) > 0.55 ? 0 : p.dir.y > 0 ? 4 : 8;
          flip = base === 0 ? p.face : 1;
          frame = base + (Math.floor(p.travel / 19) % 4);
          jump = 3 * Math.abs(Math.sin((p.travel * Math.PI) / 38));
          if (t > this.ghost) {
            this.push("star", x, y, 0.21, {
              vx: (Math.random() - 0.5) * 80,
              vy: -83,
              color: "#fff3c7",
            });
            this.ghost = t + 0.093;
          }
        } else jump = Math.sin(t * 2.9) * 1.8;
        if (s.sword >= 3) {
          this.circle(
            x,
            y,
            41,
            null,
            s.sword >= 6 ? "#ffd07c" : "#fff3b4",
            1.8,
            12,
          );
          for (let i = 0; i < 6; i++)
            this.circle(
              x + 41 * Math.cos(t * 2 + (i * tau) / 6),
              y + 12 * Math.sin(t * 2 + (i * tau) / 6),
              2,
              "#fffbd2",
            );
        }
        if (p.buff) this.glow(x, y - 57, 100, "#fff075bf");
        if (p.flash > 0.04) c.globalAlpha = 0.55;
        this.sprite(
          "lumi",
          frame,
          x,
          y - jump,
          frame >= 12 ? 126 : 119,
          flip,
          angle,
        );
        c.globalAlpha = 1;
      } else if (o === pet) {
        const bond = s.bonds[s.pet];
        if (bond >= 5)
          this.glow(x, y - 39, 58, s.pet ? "#68f5ffc5" : "#ffc754ce");
        this.sprite(
          "folk",
          1 + s.pet,
          x,
          y + bob * 1.5 - (s.pet ? 17 : 0),
          64 + bond * 1.7,
          pet.x < p.x ? -1 : 1,
          bob * 0.018,
        );
        if (bond >= 10) this.text("✦", x, y - 89 + bob, 18, "#ffec74");
      } else if (o.type !== undefined) {
        const flying = o.type === 1 || o.type === 2;
        if (o.flash) c.filter = "brightness(2.5)";
        this.sprite(
          "folk",
          o.sprite,
          x,
          y + (flying ? bob * 2 - 10 : bob),
          o.size,
          o.face,
          o.rush ? 0.16 * o.face : bob * 0.009,
        );
        c.filter = "none";
        if (o.type !== 3) {
          c.fillStyle = "#301d32";
          c.fillRect(x - 28, y - o.size - 13, 56, 8);
          c.fillStyle = "#fa5971";
          c.fillRect(x - 26, y - o.size - 11, (52 * o.hp) / o.max, 4);
        } else if (o.stun) this.text("虚弱", x, y - o.size, 22, "#ffe058");
      } else {
        if (o.sprite < 0) {
          this.glow(x, y - 35, 55, "#fffab8bb");
          if (o.sprite === -3) {
            this.circle(x, y - 29, 17, "#3685a5", "#ffe299", 2);
            c.fillStyle = "#fff8db";
            c.beginPath();
            c.moveTo(x - 13, y - 37);
            c.lineTo(x - 13, y - 21);
            c.lineTo(x - 4, y - 29);
            c.fill();
            this.circle(x + 3, y - 29, 10, "#fff8db", "", 0, 6);
            this.circle(x + 7, y - 30, 1.8, "#2f5464");
          } else
            this.sprite(
              "items",
              o.sprite === -2
                ? 14
                : o.id === "bed"
                  ? 12
                  : o.id?.startsWith("fish")
                    ? 3
                    : 11,
              x,
              y + bob,
              48,
            );
        } else {
          if (o.id === "chest" || o.sprite === 8) {
            this.glow(x, y - 30, 46 + bob, "#ffdb4890");
            this.text("✦", x + 17, y - o.size - bob * 2, 21, "#fff9a0");
          }
          this.sprite(
            "folk",
            o.sprite,
            x,
            y + (o.sprite === 8 ? 6 : 0),
            o.size + bob * 0.59,
            1,
            o.sprite === 0 ? bob * 0.007 : 0,
          );
        }
        if (o.label && y - o.size - this.y > 28)
          this.text(o.label, x, y - o.size - 7, sz);
      }
      if (goal && goal.id && goal.id === o.id) {
        const cy = y - o.size - (o.label ? 54 : 32) + bob * 1.6;
        this.glow(x, cy, 46, "#fff882c9");
        c.save();
        c.translate(x, cy);
        c.rotate(Math.PI / 4);
        c.fillStyle = "#f8a71a";
        c.strokeStyle = "#fff8c7";
        c.lineWidth = 3;
        c.shadowBlur = 7;
        c.shadowColor = "#7e3b0a";
        c.fillRect(-14, -14, 28, 28);
        c.strokeRect(-14, -14, 28, 28);
        c.restore();
        this.text("!", x, cy + 8, 24, "white");
      }
    }
    for (const b of game.shots) {
      const color = b.target ? "#ffb03d" : "#fa245a";
      this.glow(b.x, b.y - 24, 28, color + "fa");
      this.circle(b.x, b.y - 24, 10, color, "white");
    }
    this.effectsLayer(dt);
    for (let i = 0; i < 72; i++) {
      const x = (37 + i * 211 + t * 12) % W,
        y = H - ((i * 376.28 + t * 16) % H);
      c.globalAlpha = 0.6 + Math.sin(i + t * 2) * 0.35;
      if (i % 4 === 0) this.glow(x, y, 11, "#ffea8ea8");
      this.circle(x, y, i % 4 === 0 ? 2.8 : 1.7, "#fffccd");
    }
    c.globalAlpha = 1;
  }
}
