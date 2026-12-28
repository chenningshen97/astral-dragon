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
// The performance has its own clock. The impact pose holds for 170 ms,
// but the light, fragments and camera keep moving through that hold.
const TAU = Math.PI * 2;
const track = (t, a, b) => ease((t-a)/(b-a));

function meridian(c, dial, t, low) {
  const charge = track(t,1.77,2.52) * (1-track(t,3.03,3.38));
  const bell = track(t,3.78,4.75);
  const u = charge + bell;
  if (u <= 0) return;
  const r = 73 + 45*u - 34*bell + 22*track(t,3.06,3.32)*charge;
  c.save();
  c.translate(-60+53*bell,-146+88*bell);
  c.globalCompositeOperation = "lighter";
  if (dial) {
    c.save();
    c.rotate(-.32*t);
    c.globalAlpha = charge*.32+bell*.19;
    c.drawImage(dial,-r,-r,2*r,2*r);
    c.restore();
  }
  // Two tilted, counter-rotating orbital planes and six points of light.
  c.globalAlpha = u*(.84-.25*bell);
  for(let j=0; j<2; j++){
    c.save();
    c.rotate(j ? -.52 : .24);
    c.strokeStyle = j ? "#cca8ff9b" : "#ffd6989b";
    c.lineWidth = j ? .7 : .45;
    const rx=r*(j?1.62:1.35), ry=r*(j ? .31 : .83);
    c.beginPath();
    c.ellipse(0,0,rx,ry,0,0,TAU);
    c.stroke();
    for(let i=0;i<3;i++){
      const a=i*TAU/3 + t*(j?-.68:.47);
      glint(c,rx*Math.cos(a),ry*Math.sin(a),i===1?10:5,-.23,low?0:.6);
    }
    c.restore();
  }
  c.restore();
}

// A single long diagonal stroke. The leading edge crosses the dragon's
// breastplate at STRIKE. Two thin edges peel away along the same plane.
function splitSky(c, since, low) {
  if(since < -.13 || since > .89) return;
  const front=track(since,-.098,.102);
  const strength=track(since,-.13,-.008)*(1-track(since,.07,.89));
  const breakOpen = track(since,0,.67);
  c.save();
  c.translate(74,-74);
  c.rotate(.70);
  c.globalCompositeOperation="lighter";
  const start=-341 + 113*breakOpen;
  const tip=-330 + 681*front;
  for(let i=low?2:0;i<4;i++){
    const thickness = (i===0?22:i===1?8:i===2?3.7:1.1) * strength;
    c.fillStyle = i===0?"#6d44ea48":i===1?"#b77cff94":i===2?"#ffddbd":"#ffffff";
    c.beginPath();
    c.moveTo(start,0);
    c.quadraticCurveTo(10,-2*thickness,tip,0);
    c.quadraticCurveTo(0,thickness*1.4,start,0);
    c.fill();
  }
  if(!low && since>0){
    for(let sign=-1; sign<=1; sign+=2) {
      const offset=sign*(3+47*breakOpen);
      c.globalAlpha=strength*.83;
      c.strokeStyle=sign>0?"#85cfff":"#ffc88a";
      c.lineWidth=1.15;
      c.beginPath();
      c.moveTo(-260,offset);
      c.quadraticCurveTo(-20,offset*.07,249,offset*.77);
      c.stroke();
    }
  }
  c.globalAlpha=strength;
  glint(c,tip,0,20,.1,.46);
  glint(c,0,0,48*track(since,-.04,.02)*(1-track(since,.02,.33)),-.7,.68);
  c.restore();
}

// Reproducible ballistic sparks, then slow ascending pieces of the broken
// crown. Sample in place so pause, resize and replay never accumulate objects.
function splinters(c, t, low) {
  if (t<=0) return;
  c.save();
  c.globalCompositeOperation="lighter";
  const count=low?16:58;
  for(let i=0;i<count;i++){
    const drift=i%2===0, delay=drift ? .21+(i*17%19)*.032 : 0;
    const age=t-delay;
    if(age<=0) continue;
    const u=unit(age/(drift?2.28:.84));
    const a=(i+1)*2.4;
    const power=(69+i*27%135)*(1-(1-u)**3);
    const x=drift ? 106 + 35*Math.cos(a)-u*(170+90*Math.sin(a)) : 74+power*Math.cos(a);
    const y=drift ? -55-30*Math.sin(a)-u*(165+39*Math.cos(a)) : -72+power*Math.sin(a)*.82+u*u*92;
    const k=drift?Math.sin(Math.PI*u)**.65:1-u;
    if(k<.01)continue;
    c.globalAlpha=k;
    if(drift && i%4===0){
      glint(c,x,y,3+(i*17%8),u+a,.38);
      continue;
    }
    c.save();
    c.translate(x,y);
    c.rotate(a+u*(drift?6:2));
    c.fillStyle=i%3?"#ffd992":"#c199ff";
    const r=(2+(i*37%7))*k;
    c.beginPath();
    c.moveTo(-r,0); c.lineTo(0,-r*.29); c.lineTo(r,0); c.lineTo(0,r*.29);
    c.fill();
    c.restore();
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
    this.player.drawn = 1;
    this.player.peace = 0;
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
    if (!art || t > 1.03) this.arena(c, w, h, t, step);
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
    p.drawn = 1-track(t,4.44,5.09);
    p.peace = t>=4.44 ? 3 : 0;
    p.airLift = reelLift(age);
    p.x =
      -99 +
      42 * ease(age / 0.32) +
      69 * ease((age - 0.36) / 0.155) -
      16 * ease((age - 0.53) / 0.25);
    p.vx = age > 0.36 && age < 0.5 ? 250 : age < 0.3 && strike ? 85 : 0;
    this.rig.update(p, dt, this.opts.appearance);
    if (dt > 0 && since < 0) this.trace.record(this.rig.sprite, p, dt);
    const punch = ease(since / 0.1) * (1 - ease((since - 0.12) / 0.35));
    const rest = track(t,3.86,5.49);
    const zoom = 1 + .12*track(t,1.5,2.72) + .08*punch + .32*rest;
    const pan = ease((t - 1.3) / 1.58) - ease((t - 3.1) / 0.72);
    const bg = a.bg_hero;
    if (bg) {
      const k = Math.max(w / bg.width, h / bg.height) * (1.07 + pan * 0.04 + rest * 0.12);
      c.drawImage(
        bg,
        (w - bg.width * k) * 0.5 - pan * w * 0.018,
        (h - bg.height * k) * 0.5 + pan * h * 0.025,
        bg.width * k,
        bg.height * k,
      );
    }
    c.save();
    c.fillStyle = "#080426";
    c.globalAlpha = .46*track(t,1.75,2.7)*(1-track(t,3.16,3.68));
    c.fillRect(0,0,w,h);
    c.globalAlpha = 1;
    const scale = Math.min(w / 380, h / 364) * zoom;
    c.translate(
      w * 0.5 + scale * (pan * 19 - 12 * punch),
      h * (w < h ? 0.619 : 0.728) + scale * (pan * 25 - rest * 6),
    );
    c.scale(scale, scale);
    c.rotate(-.059 * pan);
    meridian(c, a.magic_circle, t, this.low);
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
      if (a.magic_circle) {
        c.save();
        c.translate(-2, 0);
        c.scale(1, 0.215);
        c.rotate(t * 0.42);
        c.globalAlpha = 0.28 + punch * 0.42 - rest * .16;
        c.globalCompositeOperation = "lighter";
        c.drawImage(a.magic_circle, -146, -146, 292, 292);
        c.restore();
      }
    }
    const recoil = 1 - (1 - unit(since/.46))**3;
    this.boss.wind = 1.7 * unit((STRIKE - t) / 1.7);
    this.boss.broken = 0.22 * ease(since / 0.09);
    const bx = 84 + 46 * recoil;
    if (since < 1.06) {
      c.save();
      c.globalAlpha = 1 - track(since,.24,1.06);
      c.fillStyle = "#0c0a2e77";
      c.beginPath();
      c.ellipse(bx - 10, -8, 68, 13, 0, 0, TAU);
      c.fill();
      drawBoss(c, this.boss, bx, 18-20*recoil, 183, t, 0.19*recoil);
      c.restore();
    }
    splinters(c,since,this.low);
    c.fillStyle = "#10093188";
    c.beginPath();
    c.ellipse(p.x, 0, 34 - p.airLift * 0.073, 6, 0, 0, Math.PI * 2);
    c.fill();
    const sp = this.rig.sprite;
    if (strike && since < 0) {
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
    // Keep the cut on the enemy plane, behind the face and the physical blade.
    splitSky(c, since, this.low);
    this.rig.draw(c, p.x, 0, this.opts);
    c.restore();
  }
}
