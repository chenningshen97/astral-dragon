import test from "node:test";
import assert from "node:assert/strict";
import { paintAurora } from "../js/aurora.js";
import { WingGallery } from "../js/wingGallery.js";
import { FIXED_DT } from "../js/perf.js";
import { WingRig, bakeWings, wingsReady } from "../js/wings.js";

function step(rig, direction, dt = FIXED_DT, stage = 5) {
  const p = { vx: direction * 258, vy: 0, flying: !!direction };
  const sp = { row: direction ? "side" : "front", face: direction, squashY: 1 };
  rig.update(p, sp, direction ? "Fly" : "Idle", dt, 0, stage);
}

test("Stage five pendants mirror each other, trail a reversal and settle after landing", () => {
  const a = new WingRig(), b = new WingRig();
  const second = Math.round(1 / FIXED_DT);
  for (let i = 0; i < 3 * second; i++) {
    const direction = i < second ? 1 : i < 2 * second ? -1 : 0;
    step(a, direction);
    step(b, -direction);
    assert.ok(Math.abs(a.left.swing + b.right.swing) < 1e-8);
    assert.ok(Math.abs(a.right.swing + b.left.swing) < 1e-8);
    if (i === second) {
      assert.ok(Math.abs(a.left.swing - a.right.swing) > 0.1, "independent wingbeat response");
    }
    for (const wing of [a.left, a.right]) {
      assert.ok(Math.abs(wing.swing) <= 0.87);
      if (i === second) assert.ok(wing.swing < 0, "inertia on the first reversed frame");
      if (i === 1.5 * second) assert.ok(wing.swing > 0, "trails the new heading");
    }
  }
  for (const wing of [a.left, a.right]) {
    assert.ok(Math.abs(wing.swing) < 0.08);
    assert.ok(Math.abs(wing.swingVelocity) < 0.3);
  }
  a.reset();
  for (let i = 0; i < second; i++) step(a, 1, FIXED_DT, 4);
  for (const wing of [a.left, a.right]) {
    assert.equal(wing.swing, 0);
    assert.equal(wing.swingVelocity, 0);
  }
});

test("Stage five tips and pendants stay close at 60 and 120 Hz through a turn", () => {
  const a = new WingRig(), b = new WingRig();
  for (let i = 0; i < 180; i++) {
    const direction = i < 60 ? 1 : i < 120 ? -1 : 0;
    step(a, direction, 1 / 60);
    step(b, direction, 1 / 120);
    step(b, direction, 1 / 120);
    for (const side of ["left", "right"]) {
      assert.ok(Math.abs(a[side].swing - b[side].swing) < 0.1);
      assert.ok(Math.abs(a[side].joints[3] - b[side].joints[3]) < 5);
    }
  }
});

const empty = () => {};
const context = (methods) => new Proxy(
  { globalAlpha: 1, ...methods },
  { get: (obj, key) => obj[key] ?? empty },
);

test("The painted pendant hangs from the necklace midpoint in full and lite modes", () => {
  const rig = new WingRig();
  step(rig, 0);
  const textures = { quills: [], drop: {}, star: {} };
  for (const wing of [rig.left, rig.right]) {
    wing.swing = wing.sign * 0.5;
    for (const lite of [false, true]) {
      let start, midpoint, pivot, angle, drops = 0, stars = 0;
      const c = context({
        moveTo(x, y) { start = [x, y]; },
        quadraticCurveTo(cx, cy, x, y) {
          // Evaluate the actual path independently of the renderer's sampler.
          midpoint = [(start[0] + 2 * cx + x) / 4, (start[1] + 2 * cy + y) / 4];
          assert.ok(midpoint[1] < cy, "control point lies below the chain");
          const drift = midpoint[0] - (start[0] + x) / 2;
          assert.ok(lite ? Math.abs(drift) < 1e-8 : drift * wing.swing > 0);
        },
        translate(x, y) { pivot = [x, y]; },
        rotate(radians) { angle = radians; },
        drawImage(img, x, y, width) {
          if (img === textures.star) stars++;
          if (img !== textures.drop) return;
          drops++;
          assert.ok(midpoint);
          assert.deepEqual(pivot, midpoint);
          assert.equal(x + width / 2, 0);
          assert.equal(y, 0);
          assert.ok(Math.abs(angle + (lite ? 0 : wing.swing)) < 1e-8);
        },
      });
      paintAurora(c, wing, textures, lite, 0.25, 4);
      assert.equal(drops, 1);
      assert.equal(stars > 0, !lite);
    }
  }
});

test("WingRig reuses baked stage five canvases, paths and gradients in both modes", (t) => {
  const original = { document: globalThis.document, Path2D: globalThis.Path2D };
  t.after(() => {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  });
  const canvases = new Set();
  let baked = false;
  function gradient() {
    assert.ok(!baked, "gradient allocated after baking");
    return { addColorStop: empty };
  }
  const gradients = {
    createLinearGradient: gradient,
    createRadialGradient: gradient,
    createConicGradient: gradient,
  };
  globalThis.Path2D = class {
    constructor() { assert.ok(!baked, "path allocated after baking"); }
  };
  globalThis.document = {
    createElement(tag) {
      assert.equal(tag, "canvas");
      assert.ok(!baked, "canvas allocated after baking");
      const canvas = { getContext: () => context({ canvas, ...gradients }) };
      canvases.add(canvas);
      return canvas;
    },
  };
  const assets = { lumi_aura_stage5: { width: 1024, height: 1024 } };
  bakeWings(assets);
  assert.ok(wingsReady(5));
  baked = true;
  bakeWings(assets);
  const rig = new WingRig();
  for (const lite of [false, true]) {
    const alphas = [];
    let draws = 0;
    const c = context({
      ...gradients,
      save() { alphas.push(this.globalAlpha); },
      restore() {
        assert.ok(alphas.length);
        this.globalAlpha = alphas.pop();
      },
      drawImage(img) {
        assert.ok(canvases.has(img));
        if (this.globalAlpha > 0) draws++;
      },
    });
    for (let i = 0; i < 120; i++) {
      step(rig, i < 60 ? 1 : -1);
      const before = draws;
      for (const front of [false, true]) rig.draw(c, 5, front, lite, i * FIXED_DT, 4);
      assert.ok(draws > before);
      assert.equal(alphas.length, 0);
      assert.equal(c.globalAlpha, 1);
    }
  }
});

test("The gallery uses an isolated fifth form and reduced motion redraws only on changes", (t) => {
  for (const [key, value] of Object.entries({ innerWidth: 360, innerHeight: 720, devicePixelRatio: 2 })) {
    const before = globalThis[key];
    t.after(() => {
      if (before === undefined) delete globalThis[key];
      else globalThis[key] = before;
    });
    globalThis[key] = value;
  }
  const canvas = { getContext: () => ({ clearRect: empty }) };
  const buttons = Array.from({ length: 5 }, () => ({
    setAttribute(k, v) { this[k] = v; },
  }));
  const root = { querySelector: () => canvas, querySelectorAll: () => buttons };
  const gallery = new WingGallery(root, {}, true, true);
  const frames = [];
  gallery.rig.draw = (c, x, y, opts) => {
    assert.equal(opts.appearance, 5);
    assert.ok(opts.preview && opts.lite);
    frames.push([opts.player.vx, opts.player.vy, opts.player.flying]);
  };
  for (let i = 0; i < 5; i++) {
    gallery.select(i);
    assert.deepEqual(buttons.filter(b => b["aria-pressed"] === "true"), [buttons[i]]);
    for (let n = 0; n < 10; n++) gallery.tick(FIXED_DT);
  }
  assert.deepEqual(frames, [[0,0,false], [-240,0,true], [0,-240,true], [240,0,true], [0,0,true]]);
  assert.equal(canvas.width, 360);
  globalThis.innerWidth = 600;
  gallery.tick(FIXED_DT);
  assert.equal(frames.length, 6);
  assert.equal(canvas.width, 600);
});
