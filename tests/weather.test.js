import test from "node:test";
import assert from "node:assert/strict";
import { skyTime, timeSkip, weatherAt, bakeWeather, paintWeather, weatherReaction } from "../js/weather.js";
import { bakeGarden, garden, drawLandmark } from "../js/garden.js";
import { LumiRig } from "../js/rig.js";
import { qualityPreset } from "../js/settings.js";

test("All 20 watches recur in 5 days, and resting skips to the first match in each zone", () => {
  for (let zone = 0; zone < 4; zone++) {
    const s = { zone, clock: 44.25, cottage: { offset: 84.5 } };
    const before = JSON.stringify(s);
    for (const phase of ["dawn", "day", "dusk", "night"]) {
      for (const weather of ["clear", "rain", "storm", "mist", "snow"]) {
        const n = timeSkip(s, phase, weather);
        assert.ok(n < 1200 && n >= 0);
        const w = weatherAt({ ...s, cottage: { offset: s.cottage.offset + n } });
        assert.equal(w.phase, phase);
        assert.equal(w.weather, weather);
        assert.equal(w.night, phase === "night");
        assert.ok(Object.isFrozen(w));
        assert.equal(weatherAt({ ...s, clock: s.clock + n + 1200 }), w);
        for (let j = 0; j < n; j += 60)
          assert.notEqual(weatherAt({ ...s, clock: s.clock + j }), w);
      }
    }
    assert.equal(JSON.stringify(s), before);
  }
});

test("First day, saved clock, legacy saves, fractional boundaries and optional phase", () => {
  assert.equal(weatherAt({zone: 0}).weather, "clear");
  assert.equal(weatherAt({zone: 1, clock: 120}).weather, "rain");
  assert.equal(weatherAt({zone: 2, clock: 0}).weather, "snow");
  assert.equal(weatherAt({zone: 3, clock: 180}).weather, "mist");
  const s = {zone: 3, clock: 0};
  assert.equal(timeSkip(s, null, "rain"), 120);
  assert.equal(timeSkip(s, "night"), 180);
  assert.equal(timeSkip(s, "dawn"), 0);
  assert.equal(timeSkip(s, "not-a-phase"), Infinity);
  for (let j=0; j<180*120; ++j) s.clock += 1 / 120;
  assert.equal(weatherAt(s).phase, "night");
  assert.equal(timeSkip(s, "night", "mist"), 0);
  assert.ok(Number.isFinite(skyTime({ clock: NaN, cottage: { offset: Infinity } })));
});

test("Rain shelters the idle pose using the existing wing joints and eases out on clearing", () => {
  const wet = new LumiRig(), dry = new LumiRig();
  const player = { face: 1, vx: 0, vy: 0 };
  const rain = weatherAt({ zone: 0, clock: 60 });
  const tip = wet.wings.left.joints;
  for (let i=0; i<120; ++i) {
    wet.update(player, 1/120, 5, false, -1, false, rain);
    dry.update(player, 1/120, 5);
  }
  assert.ok(wet.shelter > .95);
  assert.equal(wet.wings.left.joints, tip);
  assert.ok(tip[3] < dry.wings.left.joints[3]);
  assert.ok(wet.sprite.squashY < dry.sprite.squashY);
  wet.update(player, 1/120, 5);
  assert.ok(wet.shelter > .9);
  for (let i=0; i<120; ++i) wet.update(player, 1/120, 5);
  assert.ok(wet.shelter < .005);
  wet.reset();
  assert.equal(wet.shelter, 0);
});

test("Weather, crossfades, and five landmarks reuse baked canvases, gradients and paths", () => {
  let warmed = false, depth = 0, precipitation = 0, draws = 0;
  const baking = () => assert.equal(warmed, false, "Unexpected runtime bake");
  const gradient = () => { baking(); return { addColorStop() {} }; };
  const coords = (...args) => {
    for (const n of args) if (typeof n === "number") assert.ok(Number.isFinite(n));
  };
  const ctx = {
    save() { depth++; }, restore() { assert.ok(--depth >= 0); },
    createLinearGradient: gradient, createRadialGradient: gradient,
    drawImage(canvas, ...args) { assert.ok(canvas); coords(...args); draws++; },
    fillRect: coords, strokeRect: coords, scale: coords, transform: coords, translate: coords,
    rotate: coords, moveTo: coords, lineTo: coords, quadraticCurveTo: coords, ellipse: coords,
    arc(...args) { precipitation++; coords(...args); },
    beginPath() {}, fill() {}, closePath() {}, stroke() {},
  };
  const doc = globalThis.document, path = globalThis.Path2D;
  globalThis.document = {
    createElement(name) {
      baking();
      assert.equal(name, "canvas");
      return { getContext() { return { ...ctx, canvas: this }; } };
    },
  };
  globalThis.Path2D = class { constructor() { baking(); } };
  try {
    bakeWeather(); bakeGarden();
    warmed = true;
    bakeWeather(); bakeGarden();
    const view = { vfx:{lite:false}, preset:qualityPreset("high"), c:ctx, inView:()=>true,
      localGlow:coords, circle:coords, x:0, y:0, w:600, h:500 };
    const rig = new LumiRig(), p = { x:330, y:404, face:1, vx:0, vy:0 };
    for (let zone=0; zone<4; zone++) {
      for (let clock=58; clock<1200; clock+=60) {
        const s = { zone, clock }, sky = weatherAt(s);
        paintWeather(view,s,clock);
        garden(view,zone,clock,sky);
        rig.update(p,1/120,5,false,-1,false,sky);
        weatherReaction(view,p,rig,sky);
        const before = draws;
        drawLandmark(view,{sprite:-9,id:"echo"+zone,x:0,y:0},clock,sky);
        drawLandmark(view,{sprite:-8,id:"cottage",x:0,y:0},clock,sky);
        assert.ok(draws >= before+2);
        assert.equal(depth,0);
      }
    }
    assert.ok(precipitation > 0);
    precipitation = 0;
    view.vfx.lite = true;
    paintWeather(view, {zone:2,clock:1},1);
    view.vfx.lite = false;
    view.preset = qualityPreset("low");
    paintWeather(view, {zone:2,clock:1},1);
    assert.equal(precipitation,0);
  } finally {
    if (doc === undefined) delete globalThis.document;
    else globalThis.document = doc;
    if (path === undefined) delete globalThis.Path2D;
    else globalThis.Path2D = path;
  }
});
