import { attackFrame } from "./combat.js";
import { styles } from "./gear.js";
import { StageFX, bake, bakeEffects } from "./vfx.js";
import { W, H, clamp, pos } from "./world.js";
import { qualityPreset } from "./settings.js";
import { stats } from "./story.js";

export const assets = {};
export const maps = ["village", "grove", "palace", "bay"];

export async function preload() {
  bakeEffects();
  for (const w of styles) getPrebakedGlow(w.hue);
  for (const hex of [
    "#67efff80",
    "#8cf6ff55",
    "#c79bffcc",
    "#93eaffbb",
    "#fffab8bb",
    "#cf8dffaa",
    "#ffdb4890",
    "#fff882c9",
    "#ffea8ea8",
    "#fff075bf",
    "#68f5ffc5",
    "#ffc754ce",
    "#ffffffb0",
    "#ffb03ddd",
    "#fa245add",
    "#862dffd3",
    "#6b24fe91",
    "#c27dffaa",
  ])
    getPrebakedGlow(hex);
  await Promise.all(
    [
      ...maps,
      "items",
      "portrait",
      "lumi",
      "folk",
      "oath",
      "awaken",
      "cleave",
      "blades",
      "thrust",
      "impacts",
      "astral",
      "combat",
      "flare",
    ].map(async (key) => {
      const img = new Image();
      img.src = "./art/" + key + ".webp";
      await img.decode();
      assets[key] = ["flare", "blades", "impacts", "astral", "thrust"].includes(
        key,
      )
        ? bake(img)
        : img;
    }),
  );
}

const tau = Math.PI * 2;
const glowCache = new Map();

function getPrebakedGlow(hex) {
  let cv = glowCache.get(hex);
  if (cv) return cv;
  cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const g = cv.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, hex);
  grad.addColorStop(1, hex.slice(0, 7) + "00");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  glowCache.set(hex, cv);
  return cv;
}

export class View {
  constructor(canvas) {
    this.canvas = canvas;
    this.c = canvas.getContext("2d", { alpha: false });
    this.t = 0;
    this.vfx = new StageFX();
    this.preset = qualityPreset("high");
    this.reset();
    this.resize();
  }

  applyQuality(presetId, reducedFx = false, shakeScale = 1.0) {
    const next = qualityPreset(presetId);
    const dprChanged = next.dprCap !== this.preset.dprCap;
    this.preset = next;
    this.vfx.lite = !!reducedFx;
    this.vfx.particleScale = next.particleScale;
    this.vfx.shakeScale = reducedFx
      ? 0
      : shakeScale * Math.min(1, next.particleScale);
    // Adaptive quality can change mid-cast. Only reduced motion skips the scene.
    if (this.vfx.lite) this.vfx.nightfall.stop();
    if (dprChanged) this.resize();
  }

  reset() {
    this.center = null;
    this.vfx.reset();
    this.shake = 0;
    this.freeze = 0;
    this.ghost = 0;
    this.people = [];
  }

  resize() {
    const w = innerWidth,
      h = innerHeight,
      dpr = Math.min(devicePixelRatio || 1, this.preset.dprCap || 2);
    this.dpr = dpr;
    this.canvas.width = Math.max(1, Math.round(w * dpr));
    this.canvas.height = Math.max(1, Math.round(h * dpr));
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

  inView(x, y, pad = 160) {
    return (
      x >= this.x - pad &&
      x <= this.x + this.w + pad &&
      y >= this.y - pad &&
      y <= this.y + this.h + pad
    );
  }

  screen(x, y) {
    return pos(x / this.scale + this.x, y / this.scale + this.y);
  }

  sprite(img, id, x, y, size, flip = 1, angle = 0, scaleY = 1) {
    const c = this.c,
      n = img === "folk" ? 3 : 4,
      a = assets[img],
      u = a.width / n;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(flip, scaleY);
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

  // Fast prebaked radial glow sprite (no per-frame gradient allocation).
  glow(x, y, r, hex) {
    if (!this.preset.glow || !this.inView(x, y, r + 40)) return;
    this.localGlow(x, y, r, hex);
  }

  localGlow(x, y, r, hex) {
    const cv = glowCache.get(hex);
    if (!cv || !this.preset.glow || this.vfx.lite) return;
    this.c.drawImage(cv, x - r, y - r, r * 2, r * 2);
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

  // Always render enemy warnings at all quality presets (readability invariant).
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
        const posX = (i * 80 + k * 160) % 357;
        c.moveTo(posX, -20);
        c.lineTo(posX + 20, 0);
        c.lineTo(posX, 20);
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

  drawEnvironment(z, t, clock) {
    const c = this.c;
    // Animated water / bay waves / waterfall shimmer
    if (z === 3) {
      for (let j = 0; j < 32; j++) {
        const wx = 1240 + 210 * Math.sin(j * 134 + t * 0.35);
        const wy = 520 + 370 * Math.cos(j * 55);
        if (!this.inView(wx, wy, 40)) continue;
        this.circle(
          wx,
          wy,
          6 + 4 * Math.sin(t * 2.2 + j),
          "#fff9cd9c",
          "",
          0,
          1.4,
        );
      }
    } else if (z === 1) {
      // Moon Grove glowing spring & waterfall mist
      this.glow(790, 170, 120 + Math.sin(t * 2) * 19, "#67efff80");
      this.glow(960, 440, 68 + Math.sin(t * 2.5) * 8, "#8cf6ff55");
    }

    // Subtle day/night & weather cycle driven by game clock (smooth, non-intrusive)
    if (!this.preset.weather) return;
    const phase = (clock % 240) / 240; // 4-minute full day/dusk/night/dawn cycle
    let tint = "";
    if (phase > 0.35 && phase < 0.55) {
      tint = "rgba(255,172,96,0.06)"; // golden dusk
    } else if (phase >= 0.55 && phase < 0.85) {
      tint = "rgba(18,28,74,0.12)"; // starry night
    }
    if (tint) {
      c.fillStyle = tint;
      c.fillRect(this.x, this.y, this.w, this.h);
    }

    // Weather cycles: clear / gentle rain (grove/bay) / soft mist
    const weatherSlot = Math.floor(clock / 90) % 3;
    if (weatherSlot === 1 && (z === 1 || z === 3)) {
      c.save();
      c.strokeStyle = "rgba(190,230,255,0.28)";
      c.lineWidth = 1.2;
      c.beginPath();
      for (let i = 0; i < 32; i++) {
        const rx = this.x + ((i * 193 + t * 140) % this.w);
        const ry = this.y + ((i * 277 + t * 520) % this.h);
        c.moveTo(rx, ry);
        c.lineTo(rx - 7, ry + 18);
      }
      c.stroke();
      c.restore();
    } else if (weatherSlot === 2 && z !== 2) {
      c.fillStyle = "rgba(210,230,255,0.05)";
      c.fillRect(this.x, this.y, this.w, this.h);
    }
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
    const sx =
      (Math.cos(this.t * 119) * 0.55 + (fx.kickDir?.x || 0) * 0.45) *
      this.shake *
      0.7;
    const sy =
      (Math.sin(this.t * 107) * 0.55 + (fx.kickDir?.y || 0) * 0.45) *
      this.shake *
      0.65;
    c.setTransform(f, 0, 0, f, f * (-this.x + sx), f * (-this.y + sy));
    // The middle of the cut-in is opaque. Advance existing effects, but skip
    // map, character and particle draws that would immediately be covered.
    if (fx.nightfall.coversWorld) {
      fx.paint(this, assets, dt, game, true);
      fx.overlay(this, assets);
      return;
    }
    c.drawImage(assets[maps[z]], 0, 0, W, H);

    this.drawEnvironment(z, t, s.clock || 0);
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
      for (const i of path) c.lineTo(i.x, i.y);
      c.setLineDash([3, 13]);
      c.lineDashOffset = -t * 45;
      c.strokeStyle = "#fffeec";
      c.lineWidth = 4;
      c.stroke();
      c.restore();
    }

    for (const o of game.mobs) this.warning(o);

    const people = this.people;
    people.length = 0;
    for (const o of game.objects) people.push(o);
    for (const o of game.mobs) people.push(o);
    people.push(p);
    if (s.stage >= 3) people.push(pet);
    const maxHp = stats(s).max;
    const lowHp = s.hp > 0 && s.hp / maxHp < 0.25;

    for (const o of people.sort((a, b) => a.y - b.y)) {
      const { x, y } = o;
      if (o !== p && !this.inView(x, y, 160)) continue;
      const bob = Math.sin(t * 3 + x * 0.02) * 3;
      if (this.preset.shadows && (o.sprite >= 0 || o === p || o === pet))
        this.circle(
          x,
          y,
          (o.size || (o === pet ? 60 : 99)) * 0.32 * (o.gait?.shadow ?? 1),
          "#28183745",
          "",
          0,
          10,
        );
      if (o === p) {
        let frame = 4,
          flip = 1,
          jump = 0,
          angle = 0,
          scaleY = 1 + Math.sin(t * (lowHp ? 4.8 : 2.6)) * 0.018;
        const combat = !!(p.dash || p.cast || p.attack || p.art);
        if (combat) {
          frame = attackFrame(p);
          flip = p.face;
          if (p.dash) {
            jump = 11;
            angle = flip * 0.12;
          } else if (p.art) {
            if (p.art === "pierce") angle = flip * 0.14;
            if (p.art === "frost") jump = Math.sin(p.artTime * 8.48) * 17;
          } else if (p.cast)
            jump =
              Math.sin((p.cast / (p.enhanced ? 0.84 : 0.415)) * Math.PI) * 34;
          else {
            const u = 1 - p.attack / p.total;
            const k = Math.min(4, Math.max(0, p.combo || 0));
            jump = Math.sin(u * Math.PI) * [4, 15, 8, 22, 32][k];
            angle =
              flip *
              Math.sin(u * Math.PI * 2) *
              [0.05, 0.07, 0.09, 0.12, 0.14][k];
          }
          const rushing = p.dash || p.art === "pierce";
          const ghosts = rushing ? 3 : p.attack ? p.tier.ghosts : 0;
          if (
            ghosts &&
            !fx.lite &&
            fx.detail >= 0.5 &&
            t >= this.ghost &&
            dt > 0
          ) {
            const echo = fx.add("ghost", x, y - jump, 0.096 + ghosts * 0.016);
            echo.face = flip;
            echo.id = frame;
            echo.hue = p.style?.hue;
            echo.violet = p.buff > 0 || p.perfect > 0;
            this.ghost =
              t + (rushing ? 0.038 : p.total / ghosts) / Math.min(1, fx.detail);
          }
        } else {
          const g = p.gait;
          const base = Math.abs(p.dir.x) > 0.55 ? 0 : p.dir.y > 0 ? 4 : 8;
          flip = base === 0 ? p.face : 1;
          frame = base + (p.run ? Math.floor(g.phase * 2) % 4 : 0);
          const idle = 1 - Math.min(g.amplitude, 1);
          jump = g.bob + idle * Math.sin(t * 2.9) * 1.2;
          angle =
            g.lean +
            g.face * g.rebound * 0.115 +
            g.turn * 0.05 +
            Math.sin(g.phase * Math.PI) * 0.027 * g.amplitude +
            idle * Math.sin(t * 1.7) * 0.012;
          scaleY = g.stretch + (scaleY - 1) * idle;
          if (p.victory > 0) jump = Math.abs(Math.sin(t * 9)) * 12;
        }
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
          scaleY,
        );
        c.globalAlpha = 1;
        if (lowHp && Math.sin(t * 4) > 0.4) {
          this.text("…", x + p.face * 26, y - 108, 16, "#ffd2d8");
        }
        if (p.victory > 0) {
          this.text("✦", x, y - 122 - Math.sin(t * 8) * 6, 20, "#ffe880");
        }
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
        const recoil = (o.recoil || 0) * 0.96;
        const wind = o.wind > 0 ? Math.sin((o.wind / o.duration) * Math.PI) : 0;
        const liftY = o.lift || 0;
        // Avoid expensive per-frame CSS canvas filter on low/medium quality; use subtle alpha flash.
        if (o.flash && this.preset.id === "ultra") c.filter = "brightness(2.0)";
        this.sprite(
          "folk",
          o.sprite,
          x,
          y - liftY + (flying ? bob * 2 - 10 : bob),
          o.size * (1 + 0.064 * wind),
          o.face,
          o.rush
            ? 0.19 * o.face
            : (recoil - 0.091 * wind) * o.face + bob * 0.009,
        );
        if (o.flash && this.preset.id === "ultra") c.filter = "none";
        else if (o.flash)
          this.glow(x, y - o.size * 0.5, o.size * 0.48, "#ffffffb0");
        if (o.slow > 0) {
          this.circle(x, y, o.size * 0.42, "#82eaffe0", "#dbfeff", 1, 4);
          this.text("❄", x, y - o.size - 26, 16, "#a7ffff");
        }
        if (o.type !== 3) {
          c.fillStyle = "#301d32";
          c.fillRect(x - 28, y - o.size - 13 - liftY, 56, 8);
          c.fillStyle = "#fa5971";
          c.fillRect(x - 26, y - o.size - 11 - liftY, (52 * o.hp) / o.max, 4);
        } else if (o.stun) this.text("虚弱", x, y - o.size, 22, "#ffe058");
      } else {
        if (o.sprite < 0) {
          this.glow(
            x,
            y - 35,
            55,
            o.sprite === -6
              ? "#c79bffcc"
              : o.sprite === -5
                ? "#93eaffbb"
                : "#fffab8bb",
          );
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
          } else if (o.sprite === -4 || o.sprite === -5 || o.sprite === -6) {
            // Shrine / Landmark / Random World Event markers
            const col =
              o.sprite === -6
                ? "#d89eff"
                : o.sprite === -5
                  ? "#7ce8ff"
                  : "#ffe184";
            this.circle(x, y - 28 + bob, 16, "#1a2844cc", col, 2.2);
            this.text(
              o.sprite === -6 ? "★" : o.sprite === -5 ? "❖" : "✦",
              x,
              y - 22 + bob,
              18,
              col,
            );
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
          if (
            o.id === "chest" ||
            o.id?.startsWith("secret") ||
            o.sprite === 8
          ) {
            this.glow(
              x,
              y - 30,
              46 + bob,
              o.id?.startsWith("secret") ? "#cf8dffaa" : "#ffdb4890",
            );
            this.text(
              "✦",
              x + 17,
              y - o.size - bob * 2,
              21,
              o.id?.startsWith("secret") ? "#e8c2ff" : "#fff9a0",
            );
          }
          if (o.gait) {
            const g = o.gait;
            this.sprite(
              "folk",
              o.sprite,
              x,
              y - g.bob - (o.id === "blue" ? 12 + bob : 0),
              o.size,
              g.face,
              g.lean + g.turn * 0.04 + g.rebound * g.face * 0.1 + bob * 0.004,
              g.stretch + bob * 0.005,
            );
          } else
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
        c.fillRect(-14, -14, 28, 28);
        c.strokeRect(-14, -14, 28, 28);
        c.restore();
        this.text("!", x, cy + 8, 24, "white");
      }
    }

    for (const b of game.shots) {
      if (!this.inView(b.x, b.y, 80)) continue;
      const color = b.target ? "#ffb03d" : "#fa245a";
      const angle = b.target
        ? Math.atan2(b.target.y - b.y, b.target.x - b.x)
        : Math.atan2(b.vy, b.vx);
      c.save();
      c.translate(b.x, b.y - 24);
      c.rotate(angle);
      c.fillStyle = color + "c8";
      c.beginPath();
      c.moveTo(-54, 0);
      c.lineTo(0, -8);
      c.lineTo(0, 8);
      c.fill();
      c.restore();
      this.glow(b.x, b.y - 24, 26, color + "dd");
      this.circle(b.x, b.y - 24, 10, color, "white");
      this.circle(b.x, b.y - 24, 4, "#fff8a7");
    }

    fx.paint(this, assets, dt, game);

    // Ambient fireflies & drifting petals (time-driven, scaled by quality preset, culled to viewport)
    const amb = fx.lite ? 10 : this.preset.ambientCount;
    for (let i = 0; i < amb; i++) {
      const x = (37 + i * 211 + t * 14) % W,
        y = z === 0 ? (i * 197 + t * 18) % H : H - ((i * 376.28 + t * 16) % H);
      if (!this.inView(x, y, 24)) continue;
      c.globalAlpha = 0.55 + Math.sin(i + t * 2.2) * 0.35;
      if (z === 0 && i % 3 === 0) {
        this.circle(x, y, 3.2, "#ffd9ec", "", 0, 1.8);
      } else {
        if (i % 4 === 0) this.glow(x, y, 11, "#ffea8ea8");
        this.circle(x, y, i % 4 === 0 ? 2.8 : 1.7, "#fffccd");
      }
    }
    c.globalAlpha = 1;
    fx.overlay(this, assets);
  }
}
