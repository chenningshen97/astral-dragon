import test from "node:test";
import assert from "node:assert/strict";
import { styles } from "../js/gear.js";
import { bakeSwordWaves, drawSwordWave } from "../js/swordWave.js";

// Capture geometry rather than colours. A regression to four palette
// swaps should fail even if each weapon still has its own atlas texture.
test("sword wave silhouettes and time-driven wakes survive reduced effects", (t) => {
  const doc = globalThis.document, path = globalThis.Path2D;
  t.after(() => {
    if (doc) globalThis.document = doc;
    else delete globalThis.document;
    if (path) globalThis.Path2D = path;
    else delete globalThis.Path2D;
  });
  const noop = () => {};
  globalThis.Path2D = class {
    constructor(d) { this.d = d; }
  };
  globalThis.document = {
    createElement() {
      const shapes = [];
      return {
        shapes,
        getContext: () => ({
          scale: noop, translate: noop,
          fill: (p) => shapes.push(p.d),
          createLinearGradient: () => ({ addColorStop: noop }),
        }),
      };
    },
  };
  bakeSwordWaves();
  delete globalThis.document;
  delete globalThis.Path2D;

  function frame(id, life, lite = false, angle = 0, beat = 3) {
    const curves = [], stack = [];
    let blade, flip, glows = 0;
    const c = {
      globalAlpha: 0.8,
      globalCompositeOperation: "source-over",
      save() { stack.push([this.globalAlpha, this.globalCompositeOperation]); },
      restore() { [this.globalAlpha, this.globalCompositeOperation] = stack.pop(); },
      scale(x, y) { flip ??= Math.sign(y); },
      rotate: noop, translate: noop, fill: noop, beginPath: noop,
      lineTo: noop, moveTo: noop,
      bezierCurveTo(...coords) {
        assert.ok(coords.every(Number.isFinite));
        curves.push(coords);
      },
      drawImage(canvas) { blade = canvas; },
    };
    const view = { c, vfx: { detail: 1, lite }, localGlow() { glows++; } };
    const shot = Object.freeze({ x: 50, y: 48, waveStyle: { id }, waveRank: 5, waveAngle: angle, waveBeat: beat, life });
    drawSwordWave(view, shot);
    assert.equal(c.globalAlpha, 0.8);
    assert.equal(c.globalCompositeOperation, "source-over");
    assert.equal(stack.length, 0);
    return { blade, curves, glows, flip };
  }

  const heads = new Set(), wakes = new Set();
  for (const { id } of styles) {
    const full = frame(id, 0.4), lite = frame(id, 0.4, true);
    heads.add(full.blade.shapes[0]);
    wakes.add(JSON.stringify(lite.curves));
    assert.equal(lite.blade, full.blade);
    assert.equal(lite.glows, 0);
    assert.ok(full.glows > 0 && full.curves.length > lite.curves.length);
    assert.notDeepEqual(frame(id, 0.28, true).curves, lite.curves);
    assert.deepEqual(frame(id, 0.4).curves, full.curves);
    assert.equal(frame(id, 0).blade, undefined);
  }
  assert.equal(heads.size, styles.length);
  assert.equal(wakes.size, styles.length);
  assert.equal(frame("unknown", 0.4).blade, frame("frost", 0.4).blade);
  for (const beat of [2, 3, 4]) {
    assert.equal(frame("flame", 0.4, false, 0, beat).flip, 1);
    assert.equal(frame("flame", 0.4, false, Math.PI, beat).flip, -1);
  }
});
