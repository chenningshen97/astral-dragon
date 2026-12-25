import { drawBoss, glint } from "./actors.js";
import { ease, unit, portrait } from "./moonrise.js";
import { BOSS_IMPACT, BOSS_EXECUTE } from "./impact.js";
import { LumiRig } from "./rig.js";
import { SteelTrace } from "./swordMotion.js";
import { styles } from "./gear.js";

// A shot list in seconds. The suspended beat is longer than the descending
// slash. Reuse the execution rig; no Game, enemy AI, RNG, saves or rewards.
export const LENGTH = 5.6,
  STRIKE = 3.15;
const cues = [
  [0, "invoke"],
  [1.57, "ascend"],
  [STRIKE, "nova"],
  [4.54, "loot"],
];
export function reelAge(t) {
  if (t < 1.48) return 0;
  if (t < 2.28) return (0.28 * (t - 1.48)) / 0.8;
  if (t < 2.87) return 0.28 + (0.09 * (t - 2.28)) / 0.59;
  if (t < STRIKE)
    return 0.37 + ((BOSS_IMPACT - 0.37) * (t - 2.87)) / (STRIKE - 2.87);
  if (t < 3.32) return BOSS_IMPACT;
  return Math.min(BOSS_EXECUTE, BOSS_IMPACT + ((t - 3.32) * 0.32) / 1.03);
}
export function reelLift(age) {
  const up = unit((age - 0.045) / 0.235),
    down = unit((age - 0.355) / (BOSS_IMPACT - 0.355));
  return 109 * (1 - (1 - up) ** 3) * (1 - down * down);
}

export const reelHtml = `<section role="dialog" aria-label="露弥演武 · 星穹斩" class="reel">
  <canvas id="moon-reel" aria-hidden="true"></canvas>
  <div class="reel-top"><div><small>铃谷纪行　 /　 露弥</small><h2>星穹斩</h2></div>
  <button data-action="moonBack">‹　返回</button></div>
  <div class="reel-end">
    <div class="reel-cue">「让这片夜空，再响一次。」</div>
    <div class="reel-controls"><button data-action="moonHold">暂停</button>
       <div class="reel-track"><span></span></div>
       <button data-action="moonReplay">↻　重播</button></div>
  </div>
</section>`;
function flare(c, x, y, age, lite) {
  if (age < -0.058 || age > 0.31) return;
  const u = unit((age + 0.058) / 0.368);
  const open = ease(u * 6),
    fall = 1 - ease((u - 0.23) / 0.77);
  c.save();
  c.translate(x, y);
  c.globalCompositeOperation = "lighter";
  c.globalAlpha = fall * 0.88;
  c.save();
  c.rotate(0.88);
  c.scale(open, fall);
  for (let i = 0; i < 3; i++) {
    const r = i === 0 ? 12 : i === 1 ? 4 : 1.25;
    c.fillStyle = i === 0 ? "#af68fd56" : i === 1 ? "#ffd89ec9" : "#fffddc";
    c.beginPath();
    c.moveTo(-171, 0);
    c.quadraticCurveTo(0, -r * 1.8, 132, 0);
    c.quadraticCurveTo(0, r * 1.8, -171, 0);
    c.fill();
  }
  c.restore();
  glint(c, 0, 0, open * fall * 49, 0.11, 0.48);
  if (!lite) {
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4,
        r = (1 - (1 - u) ** 3) * (64 + ((i * 41) % 83));
      const dx = Math.cos(a),
        dy = Math.sin(a);
      const xx = dx * r,
        yy = dy * r * 0.64 + u * u * 65;
      const d = (2 + (i % 5)) * fall;
      c.beginPath();
      c.moveTo(xx, yy);
      c.lineTo(xx + dy * d * 0.4, yy - dx * d * 0.4);
      c.lineTo(xx + dx * d * 3, yy + dy * d * 3);
      c.fillStyle = i % 3 ? "#ffdb88" : "#bc98ff";
      c.fill();
    }
  }
  c.restore();
}

export class Showcase {
  constructor(root, assets, appearance, weaponStyle, low, reduced, sound) {
    this.canvas = root.querySelector("#moon-reel");
    this.c = this.canvas.getContext("2d");
    this.line = root.querySelector(".reel-track span");
    this.caption = root.querySelector(".reel-cue");
    this.button = root.querySelector('[data-action="moonHold"]');
    this.assets = assets;
    this.low = low;
    this.reduced = reduced;
    if (reduced) root.querySelector(".reel-controls").hidden = true;
    this.sound = sound;
    this.trace = new SteelTrace();
    this.player = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      dir: { x: 1, y: 0 },
      face: 1,
      drawn: 1,
      combo: 0,
      total: BOSS_EXECUTE,
    };
    this.boss = { type: 3, face: 1, duration: 1.7, wind: 0 };
    this.opts = {
      atlas: assets,
      player: this.player,
      weaponStyle: weaponStyle || styles[0],
      appearance,
      face: 1,
      styleRank: 4,
      lite: low,
      preview: true,
      drawShadow: false,
    };
    this.replay();
  }
  replay() {
    this.t = 0;
    this.next = 0;
    this.hold = false;
    this.dirty = true;
    this.trace.reset();
    this.rig = new LumiRig();
    this.rig.hasFollowAtlas = !!this.assets.follow;
    this.button.textContent = "暂停";
    this.caption.textContent = "「让这片夜空，再响一次。」";
  }
  pause() {
    if (this.t >= LENGTH) return this.replay();
    this.hold = !this.hold;
    this.button.textContent = this.hold ? "继续" : "暂停";
  }
  tick(dt) {
    const cv = this.canvas,
      c = this.c;
    const dpr = Math.min(
      devicePixelRatio || 1,
      this.low ? 1 : 2,
      2100 / Math.max(innerWidth, innerHeight),
    );
    const w = Math.max(1, Math.round(innerWidth * dpr)),
      h = Math.max(1, Math.round(innerHeight * dpr));
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
      this.dirty = true;
    }
    const frozen = this.hold || this.t >= LENGTH || this.reduced;
    if (frozen && !this.dirty) return;
    this.dirty = false;
    const step = frozen ? 0 : Math.min(0.05, Math.max(0, dt));
    const t = (this.t = Math.min(LENGTH, this.t + step));
    while (!frozen && this.next < cues.length && t >= cues[this.next][0]) {
      const cue = cues[this.next++][1];
      if (!this.reduced) this.sound(cue);
    }
    if (t >= LENGTH) this.button.textContent = "从头播放";
    this.line.style.transform = "scaleX(" + t / LENGTH + ")";
    this.caption.style.opacity = String(
      this.reduced ? 1 : 1 - ease((t - 0.83) / 0.38) + ease((t - 4.56) / 0.62),
    );
    if (
      t >= 4.56 &&
      !this.reduced &&
      this.caption.textContent !== "星钟听见了。"
    )
      this.caption.textContent = "星钟听见了。";
    const art = this.assets.moonrise;
    c.fillStyle = "#151128";
    c.fillRect(0, 0, w, h);
    if (this.reduced) {
      if (art) portrait(c, art, w, h, 0.5, false, true);
      else this.arena(c, w, h, 2.45, 0);
      return;
    }
    if (!art || (t > 1.03 && t < 4.69)) this.arena(c, w, h, t, step);
    if (art && t < 1.47) {
      c.save();
      const f = ease((t - 1.03) / 0.44),
        s = w * (1.22 - 1.44 * f);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(s, 0);
      c.lineTo(s - 0.22 * w, h);
      c.lineTo(0, h);
      c.closePath();
      c.clip();
      portrait(c, art, w, h, unit(t / 1.47));
      c.strokeStyle = "#ffeab7";
      c.lineWidth = 5;
      c.stroke();
      c.restore();
    }
    if (art && t >= 4.27) {
      c.save();
      c.globalAlpha = ease((t - 4.27) / 0.42);
      portrait(c, art, w, h, 0.48 + 0.52 * ease((t - 4.27) / 1.33));
      c.restore();
    }
  }
  arena(c, w, h, t, dt) {
    const a = this.assets,
      age = reelAge(t),
      since = t - STRIKE;
    const p = this.player;
    const strike = t >= 1.48 && age < BOSS_EXECUTE;
    p.follow = strike ? "execute" : "";
    p.followAge = age;
    p.attack = strike ? BOSS_EXECUTE - age : 0;
    p.bossDive = strike;
    p.airLift = reelLift(age);
    p.x =
      -99 +
      42 * ease(age / 0.32) +
      69 * ease((age - 0.36) / 0.155) -
      16 * ease((age - 0.53) / 0.25);
    p.vx = age > 0.36 && age < 0.5 ? 250 : age < 0.3 && strike ? 85 : 0;
    this.rig.update(p, dt, this.opts.appearance);
    if (dt > 0) this.trace.record(this.rig.sprite, p, dt);
    const punch = ease(since / 0.1) * (1 - ease((since - 0.12) / 0.35));
    const zoom = 1 + 0.09 * ease((t - 1.5) / 1.36) + 0.09 * punch;
    const pan = ease((t - 1.3) / 1.58) - ease((t - 3.1) / 0.72);
    const bg = a.bg_hero;
    if (bg) {
      const k = Math.max(w / bg.width, h / bg.height) * (1.07 + pan * 0.04);
      c.drawImage(
        bg,
        (w - bg.width * k) * 0.5 - pan * w * 0.018,
        (h - bg.height * k) * 0.5 + pan * h * 0.025,
        bg.width * k,
        bg.height * k,
      );
    }
    c.save();
    const scale = Math.min(w / 380, h / 364) * zoom;
    c.translate(
      w * 0.5 + scale * (pan * 19 - 12 * punch),
      h * (w < h ? 0.619 : 0.728) + scale * pan * 15,
    );
    c.scale(scale, scale);
    if (!this.low) {
      for (let i = 0; i < 24; i++) {
        const x = ((134 * i + 38 * t) % 720) - 360,
          y = 89 - ((61 * i + 24 * t) % 426);
        glint(
          c,
          x,
          y,
          (1.2 + 0.73 * Math.sin(i + 4 * t)) * (1 + (i % 3)),
          t * 0.35,
        );
      }
      // A dragon answers Lumi at the suspended beat. Keep it well behind
      // the silhouette and off the opponent's face until the plunge.
      const summon = ease((t - 1.98) / 0.53) * (1 - ease((t - 2.82) / 0.35));
      if (a.dragon_spirit && summon > 0) {
        const cross = ease((t - 2.68) / 0.55);
        c.save();
        c.globalAlpha = 0.52 * summon;
        c.globalCompositeOperation = "lighter";
        c.translate(-46 + cross * 107, -161 + cross * 96);
        c.rotate(-0.16 + 0.56 * cross);
        c.drawImage(a.dragon_spirit, -130, -64, 260, 152);
        c.restore();
      }
      if (a.magic_circle) {
        c.save();
        c.translate(-2, 0);
        c.scale(1, 0.215);
        c.rotate(t * 0.42);
        c.globalAlpha = 0.38 + punch * 0.42;
        c.globalCompositeOperation = "lighter";
        c.drawImage(a.magic_circle, -146, -146, 292, 292);
        c.restore();
      }
    }
    const recoil = ease(since / 0.23) * (1 - ease((since - 0.26) / 0.9));
    this.boss.wind = 1.7 * unit((STRIKE - t) / 1.7);
    this.boss.broken = 0.22 * ease(since / 0.09);
    const bx = 84 + 28 * recoil;
    c.fillStyle = "#0c0a2e77";
    c.beginPath();
    c.ellipse(bx - 10, -8, 68, 13, 0, 0, Math.PI * 2);
    c.fill();
    drawBoss(c, this.boss, bx, 18, 183, t, 0.13 * recoil);
    c.fillStyle = "#10093188";
    c.beginPath();
    c.ellipse(p.x, 0, 34 - p.airLift * 0.073, 6, 0, 0, Math.PI * 2);
    c.fill();
    const sp = this.rig.sprite;
    if (strike) {
      this.trace.draw(
        c,
        this.opts.weaponStyle,
        this.low,
        null,
        null,
        null,
        1,
        dt,
        4,
      );
      glint(
        c,
        p.x + sp.shift + sp.tx,
        -sp.lift + sp.ty,
        Math.sin(Math.PI * unit(age / 0.5)) * 17,
        t,
        0.32,
      );
    }
    this.rig.draw(c, p.x, 0, this.opts);
    flare(c, 59, -72, age - BOSS_IMPACT, this.low);
    c.restore();
  }
}
