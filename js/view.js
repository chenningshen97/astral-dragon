import { attackFrame } from "./combat.js";
import { StageFX, bake } from "./vfx.js";
import { W, H, clamp, pos, dist } from "./world.js";
export const assets = {};
export const maps = ["village", "grove", "palace", "bay"];
export async function preload() {
  await Promise.all(
    [
      ...maps,
      "items",
      "portrait",
      "lumi",
      "folk",
      "oath",
      "combat",
      "flare",
    ].map(async (key) => {
      const img = new Image();
      img.src = "./art/" + key + ".webp";
      await img.decode();
      assets[key] = key === "flare" ? bake(img) : img;
    }),
  );
}
const tau = Math.PI * 2;
export class View {
  constructor(canvas) {
    this.canvas = canvas;
    this.c = canvas.getContext("2d", { alpha: false });
    this.t = 0;
    this.vfx = new StageFX();
    this.reset();
    this.resize();
  }
  reset() {
    this.center = null;
    this.vfx.reset();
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
    this.scale = this.baseScale = Math.max(
      w / W,
      h / H,
      Math.min(
        1.65,
        w < h ? Math.max(w / 530, h / 1018) : Math.max(w / 1030, h / 790),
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
  fx(...args) {
    this.vfx.event(this, ...args);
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
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        let pos = (i * 80 + k * 160) % 357;
        c.moveTo(pos, -20);
        c.lineTo(pos + 20, 0);
        c.lineTo(pos, 20);
        c.lineWidth = 5;
        c.strokeStyle = "#fff8ce";
        c.stroke();
      }
      c.strokeStyle = "#ffdcce";
      c.lineWidth = 3;
      c.strokeRect(0, -73, 390, 146);
    } else {
      const { x, y } = o.mode === "nova" ? o : o.mark,
        r = o.mode === "nova" ? 164 : o.radius;
      this.circle(x, y, r, "#eb063d44", "#ff4454", 4);
      this.circle(x, y, r * k, "#ed104958", "#fff1e1", 2);
      c.translate(x, y);
      c.rotate(k * 1.54);
      c.setLineDash([12, 9]);
      this.circle(0, 0, r - 7, null, "#fff3ce", 2);
      c.setLineDash([]);
      c.rotate(-k * 1.54);
      if (o.mode === "nova") {
        const n = o.hp < o.max * 0.5 ? 18 : 12;
        for (let j = 0; j < n; j++)
          if (j % 6 !== 0) {
            const a = (j * tau) / n + o.cycle;
            this.circle(
              Math.cos(a) * 143,
              Math.sin(a) * 143,
              7,
              "#ff114b",
              "white",
            );
          }
      }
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
    const fx = this.vfx;
    fx.update(dt);
    this.scale = this.baseScale * (1 + (fx.lite ? 0 : fx.zoom));
    this.w = innerWidth / this.scale;
    this.h = innerHeight / this.scale;
    const bossCam = game.mobs.find((m) => m.type === 3);
    const lead = bossCam ? clamp((bossCam.y - p.y) * 0.44, -118, 70) : 0;
    if (!this.center) this.center = { x: p.x, y: p.y - 46 + lead };
    const a = 1 - Math.exp(-14 * dt);
    this.center.x += (p.x - this.center.x) * a;
    this.center.y += (p.y - 46 + lead - this.center.y) * a;
    this.x = clamp(this.center.x - this.w / 2, 0, W - this.w);
    this.y = clamp(this.center.y - this.h / 2, 0, H - this.h);
    const f = this.dpr * this.scale;
    this.shake = fx.lite ? 0 : fx.kick;
    c.setTransform(
      f,
      0,
      0,
      f,
      f * (-this.x + Math.cos(this.t * 119) * this.shake * 0.7),
      f * (-this.y + Math.sin(this.t * 107) * this.shake * 0.65),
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
    fx.ground(this, assets.flare, game);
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
        const combat = !!(p.dash || p.cast || p.attack);
        if (combat) {
          frame = attackFrame(p);
          flip = p.face;
          if (p.dash) jump = 10;
          else if (p.cast)
            jump =
              Math.sin((p.cast / (p.enhanced ? 0.84 : 0.415)) * Math.PI) * 34;
          else {
            const u = 1 - p.attack / p.total;
            jump = Math.sin(u * Math.PI) * [4, 14, 27][p.combo];
            angle = flip * Math.sin(u * Math.PI * 2) * 0.052;
          }
          if ((p.dash || (p.attack && p.hit)) && t > this.ghost) {
            fx.add("ghost", x, y - jump, 0.125, { face: flip, id: frame });
            this.ghost = t + 0.031;
          }
        } else if (p.run) {
          let base = Math.abs(p.dir.x) > 0.55 ? 0 : p.dir.y > 0 ? 4 : 8;
          flip = base === 0 ? p.face : 1;
          frame = base + (Math.floor(p.travel / 19) % 4);
          jump = 3 * Math.abs(Math.sin((p.travel * Math.PI) / 38));
          if (t > this.ghost) {
            fx.scatter(x, y, 2, "#fff0ad", -0.9, 80);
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
          combat ? "combat" : "lumi",
          frame,
          x,
          y - jump,
          combat ? 136 : 122,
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
        if (o === p.focus && p.chain)
          this.circle(x, y, o.size * 0.38, null, "#ffd574bc", 2, 12);
        if (o.flash) c.filter = "brightness(2.1)";
        const recoil = (o.recoil || 0) * 0.96;
        const wind = o.wind > 0 ? Math.sin((o.wind / o.duration) * Math.PI) : 0;
        this.sprite(
          "folk",
          o.sprite,
          x,
          y + (flying ? bob * 2 - 10 : bob),
          o.size * (1 + 0.064 * wind),
          o.face,
          o.rush
            ? 0.19 * o.face
            : (recoil - 0.091 * wind) * o.face + bob * 0.009,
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
      const angle = b.target
        ? Math.atan2(b.target.y - b.y, b.target.x - b.x)
        : Math.atan2(b.vy, b.vx);
      c.save();
      c.translate(b.x, b.y - 24);
      c.rotate(angle);
      const tail = c.createLinearGradient(-64, 0, 0, 0);
      tail.addColorStop(0, color + "00");
      tail.addColorStop(1, color + "e0");
      c.fillStyle = tail;
      c.beginPath();
      c.moveTo(-64, 0);
      c.lineTo(0, -10);
      c.lineTo(0, 10);
      c.fill();
      c.restore();
      this.glow(b.x, b.y - 24, 28, color + "fa");
      this.circle(b.x, b.y - 24, 10, color, "white");
      this.circle(b.x, b.y - 24, 4, "#fff8a7");
    }
    fx.paint(this, assets.flare, dt, game);
    for (let i = 0; i < 72; i++) {
      const x = (37 + i * 211 + t * 12) % W,
        y = H - ((i * 376.28 + t * 16) % H);
      c.globalAlpha = 0.6 + Math.sin(i + t * 2) * 0.35;
      if (i % 4 === 0) this.glow(x, y, 11, "#ffea8ea8");
      this.circle(x, y, i % 4 === 0 ? 2.8 : 1.7, "#fffccd");
    }
    c.globalAlpha = 1;
    fx.overlay(this, assets.oath, game);
  }
}
