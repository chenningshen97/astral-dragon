// Read-only inspection of the actual fifth form. No save, Game or combat input.
import { LumiRig } from "./rig.js";
import { glint } from "./actors.js";
import { FIXED_DT as STEP, MAX_FRAME_DT } from "./perf.js";

const views = [
  ["正面", 0, 0], ["左飞", -240, 0], ["背面", 0, -240],
  ["右飞", 240, 0], ["悬停", 0, 0],
];
export const wingHtml = `<section class="reel wing-gallery" role="dialog" aria-label="永夜星神羽翼鉴赏">
  <canvas id="wing-stage" aria-hidden="true"></canvas>
  <div class="reel-top"><div><small>露弥　/　五阶羽翼鉴赏</small><h2>永夜星神</h2></div>
    <button data-action="moonBack">‹　返回</button></div>
  <div class="reel-end"><div class="wing-angles" role="group" aria-label="观看角度">
    ${views.map(([title], i) => `<button data-action="wing:${i}" aria-pressed="${!i}">${title}</button>`).join("")}
  </div></div>
</section>`;

export class WingGallery {
  constructor(root, assets, low, reduced) {
    this.canvas = root.querySelector("#wing-stage");
    this.ctx = this.canvas.getContext("2d");
    this.buttons = root.querySelectorAll(".wing-angles button");
    this.low = low;
    this.reduced = reduced;
    this.rig = new LumiRig();
    this.rig.nextIdleAt = Infinity;
    this.player = { drawn: 0, face: 1, gait: { speed: 0, phase: 0, amplitude: 0 } };
    this.opts = {
      atlas: assets, appearance: 5, player: this.player, face: 1,
      preview: true, lite: low || reduced, drawShadow: false,
    };
    this.time = this.offset = this.acc = 0;
    this.select(0);
  }
  select(index) {
    if (!views[index] || index === this.index) return;
    const [, x, y] = views[index];
    this.buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    this.player.vx = x;
    this.player.vy = y;
    this.player.face = this.opts.face = x < 0 ? -1 : 1;
    this.player.flying = index !== 0;
    this.player.gait.speed = x || y ? 1 : 0;
    this.index = index;
    this.dirty = true;
    if (this.reduced) {
      // One settled illustration per angle. Tapping still changes the view.
      this.rig.reset();
      for (let i = 0; i < 18; i++) this.rig.update(this.player, 1/30, 5);
      this.offset = this.player.vx / 8;
    }
  }
  tick(dt) {
    const c = this.ctx, cv = this.canvas;
    const dpr = Math.min(devicePixelRatio || 1, this.low ? 1 : 2.5, 2100 / Math.max(innerWidth, innerHeight));
    const w = Math.round(innerWidth*dpr), h = Math.round(innerHeight*dpr);
    if (!w || !h) return;
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
      this.dirty = true;
    }
    if (this.reduced && !this.dirty) return;
    this.dirty = false;
    if (!this.reduced) {
      this.acc += Math.min(MAX_FRAME_DT, dt);
      while (this.acc >= STEP) {
        this.time += STEP;
        this.rig.update(this.player, STEP, 5);
        this.offset += (this.player.vx / 8 - this.offset) * .072;
        this.acc -= STEP;
      }
    }
    const scale = Math.min(w/286, h/297);
    const ground = h*.5 + 86*scale;
    c.clearRect(0,0,w,h);
    if (!this.opts.lite) {
      c.save();
      for (let i=0; i<28; ++i) {
        const phase = (i*.38197 + this.time*.071) % 1;
        c.globalAlpha = Math.sin(phase*Math.PI)*.72;
        glint(c, w*((i*.618 + .03)%1) + Math.sin(this.time+i)*4*scale,
          h*(.86-.69*phase), (i%3+1)*scale, .4*i+this.time*.31, .34);
      }
      c.restore();
    }
    this.opts.scale = scale;
    this.rig.draw(c,w/2 + this.offset*scale,ground,this.opts);
  }
}
