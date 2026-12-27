import test from "node:test";
import assert from "node:assert/strict";
import { CROPS } from "../js/cottage.js";
import { prepareHarvest, drawCrop, cropIcon } from "../js/harvest.js";

test("田园 · 每种作物有四幅成长图，成熟图与种子栏一致，低画质固定根部", t => {
  const previous = globalThis.Image;
  t.after(() => {
    if (previous === undefined) delete globalThis.Image;
    else globalThis.Image = previous;
  });
  let instances = 0;
  globalThis.Image = class {
    constructor() { instances++; this.naturalWidth = 0; }
  };
  const atlas = prepareHarvest();
  assert.equal(prepareHarvest(), atlas);
  assert.equal(instances, 1);
  assert.equal(atlas.src, "./art/harvest.webp");
  let draw;
  const ctx = { drawImage(...args) { draw = args; } };
  drawCrop(ctx, "berry", 0, 30, 60, 44, 0, true);
  assert.equal(draw, undefined, "do not draw an unloaded image");
  atlas.naturalWidth = 1254;
  const mature = new Set(), all = new Set();
  for (const {id} of CROPS) {
    const frames = new Set();
    let last = 0;
    for (let stage=0;stage<4;stage++) {
      draw = null;
      drawCrop(ctx, id, stage, 30, 60, 44, 120, true);
      const [image,sx,sy,sw,sh,x,y,w,h] = draw;
      assert.equal(image,atlas);
      assert.ok(sx >= 0 && sy >= 0 && sx+sw <= 1254 && sy+sh <= 1254);
      assert.ok(Math.abs(x+w/2-30) < 1e-6 && Math.abs(y+h-60) < 1e-6);
      assert.ok(Math.max(w,h) > last);
      last = Math.max(w,h);
      const bounds = [sx,sy,sw,sh].join(" ");
      frames.add(bounds);
      all.add(bounds);
      if (stage === 3) {
        mature.add(bounds);
        assert.ok(Math.abs(last-44) < 1e-6);
        assert.ok(cropIcon(id).includes(`viewBox="${bounds}"`));
      }
    }
    assert.equal(frames.size,4);
  }
  assert.equal(mature.size,9);
  assert.equal(all.size,16);
  assert.equal(cropIcon("unknown"),"");
  const angles = [];
  let depth = 0;
  const wind = {
    save(){ depth++; }, restore(){ depth--; },
    translate(x,y){ assert.equal(x,30); assert.equal(y,60); },
    rotate(a){ angles.push(a); }, drawImage:ctx.drawImage,
  };
  for (const time of [0,1]) {
    drawCrop(wind, "wheat", 1, 30, 60, 44, time);
    assert.equal(depth,0);
    assert.equal(draw[5]+draw[7]/2,0);
    assert.equal(draw[6]+draw[8],0);
  }
  assert.notEqual(angles[0],angles[1]);
  assert.ok(angles.every(angle => Math.abs(angle) < .15));
});
