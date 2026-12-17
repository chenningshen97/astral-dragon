import test from "node:test";
import assert from "node:assert/strict";
import { drawNightfall, shotAt } from "../js/nightfall.js";
import { StageFX } from "../js/vfx.js";
import { View } from "../js/view.js";
import { qualityPreset } from "../js/settings.js";
import { FramePacer, FIXED_DT } from "../js/perf.js";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { styles, weaponTier } from "../js/gear.js";

function spar() {
  const fx = new StageFX(),
    view = { freeze: 0, vfx: fx, preset: qualityPreset("high"), resize() {} },
    events = [];
  fx.lite = false;
  const game = new Game(fresh(), (kind, ...args) => {
    if (kind === "fx") {
      events.push(args[0]);
      fx.event(view, ...args);
    }
    if (kind === "zone") fx.reset();
  });
  game.spar();
  return { game, fx, events, view };
}

test("Both cast keys play the same 10 shots with exactly one damage pulse on the original tick", () => {
  for (const hz of [30, 60, 90, 120]) {
    const { game, fx, events } = spar();
    const timer = new FramePacer(String(hz));
    timer.resetClock(0);
    game.command(hz < 80 ? "skill" : "ultimate");
    assert.equal(game.p.energy, 0);
    assert.ok(fx.nightfall.running);
    const shots = new Set(),
      cues = [];
    let ticks = 0,
      frame = 0;
    while (fx.nightfall.running && frame < 2 * hz) {
      frame++;
      const info = timer.advance(
        (frame * 1000) / hz,
        true,
        false,
        0,
        fx.timeScale,
      );
      for (let n = 0; n < info.steps; n++) {
        game.tick(FIXED_DT);
        ticks++;
        if (!fx.nightfall.running) break;
        assert.equal(events.includes("nova"), false);
      }
      const cue = fx.nightfall.sync(game.p, info.alpha * FIXED_DT);
      if (cue) cues.push(cue);
      if (fx.nightfall.running) shots.add(shotAt(fx.nightfall.t));
    }
    assert.deepEqual([...shots], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    assert.deepEqual(cues, ["awaken", "cleave", "rift"]);
    assert.equal(ticks, Math.ceil(0.59 / FIXED_DT));
    assert.ok(frame / hz >= 1.39 && frame / hz < 1.46);
    assert.equal(fx.timeScale, 1);
    assert.equal(events.filter((x) => x === "nova").length, 1);
    assert.equal(events.filter((x) => x === "hit").length, 3);
    assert.equal(fx.items.filter((x) => x.kind === "dragon").length, 1);
    assert.equal(fx.items.find((x) => x.kind === "ring").r, 370);
  }
});

test("Automatic quality drops cannot cut off a shot or suppress the next charged cast", () => {
  const { game, fx, view, events } = spar();
  const timer = new FramePacer("auto", "high");
  timer.resetClock(0);
  for (let i = 1; i <= 200; i++) timer.advance((i * 1000) / 30);
  assert.equal(timer.stats.quality, "low");

  for (let cast = 1; cast <= 3; cast++) {
    for (let i = 0; i < 1200 && game.p.energy < 100; i++)
      game.tick(FIXED_DT, { attack: true });
    assert.equal(game.p.energy, 100);
    game.command(cast === 2 ? "ultimate" : "skill");
    assert.ok(fx.nightfall.running);
    assert.equal(fx.nightfall.t, 0);
    const shots = new Set();
    for (let i = 0; i < 75; i++) {
      if (cast === 1 && i === 20) {
        View.prototype.applyQuality.call(view, timer.stats.quality);
        assert.ok(fx.detail < 0.5);
      }
      game.tick(FIXED_DT);
      fx.nightfall.sync(game.p);
      if (fx.nightfall.running) shots.add(shotAt(fx.nightfall.t));
    }
    assert.equal(shots.size, 10);
    assert.equal(fx.nightfall.running, false);
    assert.equal(events.filter((e) => e === "nova").length, cast);
  }
});

test("A wave change waits for an already paid Nightfall to detonate once", () => {
  const { game, fx, events } = spar();
  for (const m of game.mobs) game.damage(m, m.hp);
  for (let i = 0; i < 110; i++) game.tick(FIXED_DT);
  assert.ok(game.arena.interval > 0 && game.arena.interval < 0.2);
  game.command("skill");
  assert.equal(game.p.energy, 0);
  for (let i = 0; i < 70; i++) {
    game.tick(FIXED_DT);
    fx.nightfall.sync(game.p);
    assert.ok(fx.nightfall.running);
  }
  game.tick(FIXED_DT);
  assert.equal(fx.nightfall.running, false);
  assert.equal(events.filter((e) => e === "nova").length, 1);
  game.tick(FIXED_DT);
  assert.equal(game.arena.wave, 2);
  assert.ok(game.mobs.every((m) => m.hp === m.max));
});

test("Reduced effects, invalid casts and regular starfall skip the cinematic", () => {
  for (const mode of ["lite", "regular", "invalid"]) {
    const { game, fx, events, view } = spar();
    View.prototype.applyQuality.call(view, "low", mode === "lite");
    if (mode === "regular" || mode === "invalid") game.p.energy = 90;
    game.command(mode === "regular" ? "skill" : "ultimate");
    assert.equal(fx.nightfall.running, false);
    assert.equal(fx.timeScale, 1);
    for (let i = 0; i < 75; i++) game.tick(FIXED_DT);
    assert.equal(events.includes("nova"), mode === "lite");
    assert.equal(events.includes("spell"), mode === "regular");
  }
});

test("Freezes, zone changes and interrupted casts never restart the cut-in or leave slow motion", () => {
  const { fx, game } = spar();
  game.command("ultimate");
  const shot = fx.nightfall;
  game.p.pulse *= 0.6;
  assert.equal(shot.sync(game.p), "awaken");
  const before = shot.t;
  assert.equal(shot.sync(game.p), undefined);
  assert.equal(shot.t, before);
  game.p.pulse = 0;
  shot.sync(game.p);
  assert.equal(fx.timeScale, 1);
  shot.start({ enhanced: true, pulse: 0.59 });
  fx.reset();
  assert.equal(shot.running, false);
  assert.equal(shot.t, 0);
  assert.equal(fx.free.length, 110);
});

test("Every keyframe including the final full-width close-up samples within its own sheet", () => {
  const noop = () => {};
  const sheet = (w, h = w) => ({ width: w, height: h });
  const art = {
    awaken: sheet(1254),
    cleave: sheet(1254),
    oath: sheet(1774, 887),
    flare: sheet(1254),
  };
  const sampled = new Set();
  let depth = 0;
  const c = new Proxy(
    {
      save() {
        depth++;
      },
      restore() {
        depth--;
      },
      drawImage(img, ...args) {
        assert.ok(args.every(Number.isFinite));
        if (args.length !== 8 || img === art.flare) return;
        const [x, y, w, h, , , dw, dh] = args;
        assert.ok(
          x >= 0 && y >= 0 && x + w <= img.width && y + h <= img.height,
        );
        assert.ok(Math.abs(dw / dh - w / h) < 1e-8);
        sampled.add([img.width, x, y, w, h].join("-"));
      },
    },
    { get: (obj, k) => obj[k] ?? noop },
  );
  for (const [w, h] of [
    [320, 568],
    [430, 930],
    [844, 390],
    [1366, 768],
  ]) {
    sampled.clear();
    const v = {
      w,
      h,
      c,
      canvas: sheet(w, h),
      vfx: { detail: 1 },
      localGlow: noop,
    };
    for (let i = 1; i <= 120; i++)
      drawNightfall(v, art, noop, sheet(256, 8), i / 120);
    assert.equal(depth, 0);
    assert.equal(sampled.size, 10);
  }
});

test("All four weapons carry their own contact texture through each hit and reuse the bounded pool", () => {
  const fx = new StageFX(),
    view = { freeze: 0 };
  for (const style of styles)
    for (let k = 0; k < 5; k++)
      for (let rank = 0; rank <= 5; rank++) {
        const o = {
          x: 0,
          y: 100,
          aim: { x: 1, y: 0 },
          combo: k,
          style,
          blade: style,
          tier: weaponTier(rank),
          source: "sword",
        };
        fx.event(view, "windup", o);
        fx.event(view, "cut", o);
        fx.event(view, "hit", o, 40, true);
        const cut = fx.items.findLast((e) => e.kind === "slash");
        assert.equal(cut.style, style);
        assert.equal(cut.k, k);
        assert.equal(cut.tier.rank, rank);
        assert.equal(
          fx.items.findLast((e) => e.kind === "impact").style,
          style,
        );
      }
  assert.equal(fx.items.length + fx.free.length, 110);
  assert.equal(fx.pool.length, 320);
});

test("Offscreen effects age and return to the pool without drawing over the cut-in", () => {
  const { game, fx } = spar();
  game.command("ultimate");
  const scene = fx.nightfall;
  assert.equal(scene.coversWorld, false);
  game.p.pulse *= 0.5;
  scene.sync(game.p);
  assert.equal(scene.coversWorld, true);
  fx.add("number", 10, 10, 0.1, { d: 100 });
  fx.scatter(0, 0, 5, "#fff");
  fx.spawnOrbs(game.p, game.p);
  const noDraw = { c: { save() {}, restore() {} } };
  for (let i = 0; i < 145; i++) fx.paint(noDraw, {}, FIXED_DT, game, true);
  assert.deepEqual(
    fx.items.map((x) => x.kind),
    ["seal"],
  );
  assert.equal(fx.free.length, 109);
  assert.ok(fx.pool.every((p) => p.left <= 0));
  assert.ok(fx.orbs.every((p) => p.left <= 0));
  game.p.pulse = 0.02;
  scene.sync(game.p);
  assert.equal(scene.coversWorld, false);
});
