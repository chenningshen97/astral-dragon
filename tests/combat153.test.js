import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  COMBAT_AUDIO_MANIFEST,
  MAX_VOICES,
  SUPPORT_VOICE_LIMIT,
  PITCH_MIN,
  PITCH_MAX,
  pickVariant,
  randomPitch,
  randomGainFactor,
  computeStereoPan,
  planCombatAudio,
  setMusicVolume,
  setSfxVolume,
  getMusicVolume,
  getSfxVolume,
} from "../js/audio.js";
import {
  sampleSword,
  SteelTrace,
  WEAPON_VISUAL_SPECS,
  RARITY_VISUAL_SPECS,
  getBladeVisualConfig,
} from "../js/swordMotion.js";
import { computeHitStop, strikes } from "../js/combat.js";
import { StageFX, bakeEffects } from "../js/vfx.js";
import { Game } from "../js/engine.js";
import { fresh, parseSave } from "../js/story.js";
import { sanitizeSettings } from "../js/settings.js";
import { FramePacer, FIXED_DT } from "../js/perf.js";
import { styles, weaponTier } from "../js/gear.js";
import { actionable } from "../js/impact.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function makeMockCtx() {
  const calls = [];
  return {
    calls,
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineCap: "butt",
    lineJoin: "miter",
    save() { calls.push("save"); },
    restore() { calls.push("restore"); },
    beginPath() {},
    closePath() {},
    moveTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); },
    lineTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); },
    fill() { calls.push("fill"); },
    stroke() { calls.push("stroke"); },
  };
}

test("1.5.3 • 67 CC0 MP3 combat audio files exist on disk, stay compact, and sync with sw.js", () => {
  const requiredMin = {
    whoosh_light: 5,
    slash_mid: 4,
    whoosh_heavy: 4,
    thrust: 3,
    spin: 3,
    hit_normal: 5,
    hit_crit: 4,
    hit_armor: 4,
    hit_scale: 4,
    hit_slime: 3,
    fx_ice: 3,
    fx_flame: 3,
    fx_dodge: 2,
    fx_parry: 3,
    fx_rupture: 3,
    fx_air: 3,
    fx_slam: 3,
    fx_execute: 2,
    fx_sheathe: 2,
  };
  const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  let totalBytes = 0;
  let totalFiles = 0;
  for (const [cat, minCount] of Object.entries(requiredMin)) {
    const list = COMBAT_AUDIO_MANIFEST[cat];
    assert.ok(Array.isArray(list) && list.length >= minCount, `${cat} must have >= ${minCount} clips`);
    for (const file of list) {
      const full = path.join(ROOT, "art", "audio", file);
      assert.ok(fs.existsSync(full), `Missing audio asset art/audio/${file}`);
      const st = fs.statSync(full);
      assert.ok(st.size > 800, `Audio asset ${file} too small (${st.size}B)`);
      totalBytes += st.size;
      totalFiles++;
      assert.ok(sw.includes(`"./art/audio/${file}"`), `sw.js must cache art/audio/${file}`);
    }
  }
  assert.ok(totalFiles >= 63, `Expected >= 63 combat audio clips, got ${totalFiles}`);
  assert.ok(totalBytes < 700_000, `Audio bank should remain lightweight for GitHub Pages (${totalBytes}B)`);
  assert.ok(fs.existsSync(path.join(ROOT, "art", "audio", "AUDIO_CREDITS.md")), "AUDIO_CREDITS.md present");
});

test("1.5.3 • audio layering, anti-repeat rotation, pitch/gain bounds, stereo pan, ducking & non-preemption", () => {
  // Non-repeating random rotation across 60 draws
  let prev = null;
  for (let i = 0; i < 60; i++) {
    const picked = pickVariant("whoosh_light");
    assert.notEqual(picked, prev, "Consecutive pickVariant must not repeat");
    prev = picked;
  }

  // Pitch 0.96~1.04 and gain ±6%
  for (let i = 0; i < 100; i++) {
    const p = randomPitch();
    const g = randomGainFactor();
    assert.ok(p >= PITCH_MIN && p <= PITCH_MAX, `Pitch ${p} out of 0.96~1.04`);
    assert.ok(g >= 0.939 && g <= 1.061, `Gain factor ${g} out of ±6%`);
  }

  // Stereo pan left/right & clamping
  assert.ok(computeStereoPan(200, 500) < -0.5);
  assert.ok(computeStereoPan(800, 500) > 0.5);
  assert.equal(computeStereoPan(500, 500), 0);
  assert.equal(computeStereoPan(5000, 0), 0.65);
  assert.equal(computeStereoPan(-5000, 0), -0.65);

  // Whiff plays air/blade ONLY — zero impact layers
  const whiff = planCombatAudio("cut", { combo: 0, x: 500, style: styles[0] }, 0, false, 500);
  assert.ok(whiff.layers.some((l) => l.cat === "whoosh_light"));
  assert.ok(!whiff.layers.some((l) => l.cat.startsWith("hit_") || l.cat === "fx_slam"));

  // Contact routes exact material sounds (slime / armor / scale / normal) & ducks on heavy/crit/execute
  const hitSlime = planCombatAudio("hit", { type: 0, x: 600, source: "sword", blade: styles[0], hitMeta: {} }, 25, false, 500);
  assert.ok(hitSlime.layers.some((l) => l.cat === "hit_slime"));
  assert.ok(hitSlime.pan > 0);
  assert.equal(hitSlime.duck, null);

  const hitArmor = planCombatAudio("hit", { type: 5, x: 400, source: "sword", hitMeta: { blocked: true } }, 10, false, 500);
  assert.ok(hitArmor.layers.some((l) => l.cat === "hit_armor"));
  assert.ok(hitArmor.pan < 0);

  const hitDragon = planCombatAudio("hit", { type: 3, x: 500, source: "sword", blade: styles[2], hitMeta: { finisher: true } }, 180, true, 500);
  assert.ok(hitDragon.layers.some((l) => l.cat === "hit_scale"));
  assert.ok(hitDragon.layers.some((l) => l.cat === "fx_slam"));
  assert.ok(hitDragon.duck && hitDragon.duck.depth < 0.7);

  // Pet & DoT never preempt primary voices
  const petHit = planCombatAudio("hit", { type: 1, x: 520, source: "pet", hitMeta: {} }, 12, false, 500);
  assert.ok(petHit.layers.every((l) => l.priority === 0));
  const burnHit = planCombatAudio("hit", { type: 1, x: 520, source: "burn", hitMeta: {} }, 6, false, 500);
  assert.equal(burnHit.layers.length, 0);
  assert.ok(SUPPORT_VOICE_LIMIT < MAX_VOICES);

  // Independent music & SFX volume controls + settings migration
  setMusicVolume(0.6);
  setSfxVolume(0.95);
  assert.equal(getMusicVolume(), 0.6);
  assert.equal(getSfxVolume(), 0.95);
  const cfg = sanitizeSettings({ masterVolume: 0.7 });
  assert.equal(cfg.masterVolume, 0.7);
  assert.ok(cfg.musicVolume > 0 && cfg.sfxVolume > 0);
});

test("1.5.3 • real-blade Catmull-Rom trail continuity, diagonal aim, tail taper, teleport/turn reset & reduced FX", () => {
  const trace = new SteelTrace();
  const baseBuf = trace.points;
  const subBuf = trace.subTipX;
  const sp = {};
  const p = {
    x: 400,
    y: 400,
    face: 1,
    combo: 0,
    attack: 0.23,
    total: 0.23,
    hit: true,
    aim: { x: 0.707, y: -0.707 }, // diagonal upward-right slash
  };

  for (let i = 0; i < 16; i++) {
    p.attack = Math.max(0.01, 0.23 - i * 0.012);
    p.hit = i < 4;
    sampleSword(sp, p, "Attack1");
    trace.record(sp, p, FIXED_DT * 2);
  }
  assert.ok(trace.count >= 3, "Recorded blade trajectory samples");
  const subN = trace.buildMesh(1.0);
  assert.ok(subN >= 6, "Catmull-Rom subdivides into smooth ribbon mesh");
  assert.equal(trace.points, baseBuf, "Zero reallocation of ring TypedArray");
  assert.equal(trace.subTipX, subBuf, "Zero reallocation of mesh TypedArray");

  // Tail must taper narrower than head
  const headWidth = Math.hypot(
    trace.subTipX[0] - trace.subHiltX[0],
    trace.subTipY[0] - trace.subHiltY[0],
  );
  const tailWidth = Math.hypot(
    trace.subTipX[subN - 1] - trace.subHiltX[subN - 1],
    trace.subTipY[subN - 1] - trace.subHiltY[subN - 1],
  );
  assert.ok(tailWidth < headWidth, `Tail (${tailWidth}) must taper narrower than head (${headWidth})`);

  // Draws cleanly in both full and reduced FX modes without throwing or NaN
  const ctxFull = makeMockCtx();
  trace.draw(ctxFull, styles[2], false, weaponTier(5), null, null, 1.0, FIXED_DT);
  assert.ok(ctxFull.calls.includes("fill") && ctxFull.calls.includes("stroke"));

  const ctxLite = makeMockCtx();
  trace.draw(ctxLite, styles[0], true, weaponTier(0), null, null, 0.26, FIXED_DT);
  assert.ok(ctxLite.calls.includes("stroke"), "Reduced FX still renders clear Layer 1 attack direction");

  // Teleport resets old trail cleanly (no giant cross-screen triangle)
  p.x += 220;
  sampleSword(sp, p, "Attack1");
  trace.record(sp, p, FIXED_DT);
  assert.equal(trace.count, 1, "Teleport resets blade ribbon cleanly");
});

test("1.5.3 • 5-hit hit-stop tuning, sheathe cue, weapon & 6-rarity visual progression", () => {
  assert.equal(computeHitStop({ source: "sword", beat: 0 }), 0.02);
  assert.equal(computeHitStop({ source: "sword", beat: 1 }), 0.025);
  assert.equal(computeHitStop({ source: "sword", beat: 2 }), 0.03);
  assert.equal(computeHitStop({ source: "sword", beat: 3 }), 0.01);
  assert.equal(computeHitStop({ source: "return", beat: 3 }), 0.012);
  const hit5 = computeHitStop({ source: "sword", beat: 4, finisher: true });
  assert.ok(hit5 >= 0.065 && hit5 <= 0.085, `5th hit-stop ${hit5} must be 65~85ms`);

  // Weapon visual differentiation
  assert.ok(WEAPON_VISUAL_SPECS.bell.widthMult < WEAPON_VISUAL_SPECS.frost.widthMult);
  assert.ok(WEAPON_VISUAL_SPECS.frost.widthMult < WEAPON_VISUAL_SPECS.night.widthMult);
  assert.ok(WEAPON_VISUAL_SPECS.night.widthMult < WEAPON_VISUAL_SPECS.flame.widthMult);
  assert.equal(RARITY_VISUAL_SPECS.length, 7);
  assert.ok(getBladeVisualConfig("frost",6).rarity.coreBoost>getBladeVisualConfig("frost",5).rarity.coreBoost);
  const common = getBladeVisualConfig("frost", 0);
  const mythic = getBladeVisualConfig("flame", 5);
  assert.equal(common.rarity.dualRibbon, false);
  assert.equal(mythic.rarity.mythicDualTone, true);
  assert.ok(mythic.rarity.debrisRate > common.rarity.debrisRate);

  // 5th finisher triggers graceful sheathe cue in late recovery
  const fxEvents = [];
  const g = new Game(fresh(), (ev, kind) => {
    if (ev === "fx") fxEvents.push(kind);
  });
  g.spar();
  g.mobs = [];
  g.p.combo = 3;
  g.p.chain = 0.5;
  g.swing();
  for (let i = 0; i < 60; i++) g.tick(FIXED_DT);
  assert.ok(fxEvents.includes("sheathe"), "5th finisher recovery emits sheathe audio cue");
});

test("1.5.3 • directional recoil, slime jelly, giant boss tremor, camera restraint & single-swing multi-hit dedup", () => {
  const s = fresh();
  const fx = new StageFX();
  const view = { freeze: 0 };
  const g = new Game(s, (ev, ...args) => {
    if (ev === "fx") fx.event(view, ...args);
  });
  g.spar();
  g.mobs = [];

  // Slime elastic jelly deformation & directional push
  const slime = g.spawn(0, g.p.x + 80, g.p.y);
  slime.hp = slime.max = 5000;
  slime.cool = 99;
  g.damage(slime, 30, false, "sword", 0, { swingSerial: 101, weight: 1, beat: 0 });
  assert.ok(slime.pushX > 0.9, "Push vector matches rightward strike");
  assert.ok(slime.jellyAmp > 0.1, "Slime exhibits elastic jelly wobble");
  assert.equal(fx.kick, 0, "Normal light basic hit produces ZERO screen shake");
  assert.equal(fx.light, 0, "Normal basic hit produces ZERO full-screen white flash");

  // Giant Star Dragon takes localized tremor without lightweight knockback slide
  const dragon = g.spawn(3, g.p.x + 110, g.p.y);
  dragon.hp = dragon.max = 20000;
  dragon.cool = 99;
  g.damage(dragon, 50, false, "sword", 12, { swingSerial: 102, weight: 2, beat: 2 });
  assert.ok(dragon.tremor > 0.05, "Giant Boss expresses local tremor");
  assert.equal(dragon.knock || 0, 0, "Giant Boss is not knocked flying by basic strike");

  // Multi-enemy hit in ONE swingSerial triggers primary camera impulse ONLY ONCE
  fx.reset();
  const m1 = g.spawn(1, g.p.x + 70, g.p.y);
  const m2 = g.spawn(1, g.p.x + 90, g.p.y + 15);
  m1.hp = m1.max = m2.hp = m2.max = 5000;
  g.damage(m1, 80, true, "sword", 0, { swingSerial: 205, weight: 4, finisher: true, beat: 4 });
  const kickAfterFirst = fx.kick;
  assert.ok(kickAfterFirst > 4, "Finisher triggers snappy camera kick");
  fx.kick = 0;
  g.damage(m2, 80, true, "sword", 0, { swingSerial: 205, weight: 4, finisher: true, beat: 4 });
  assert.equal(fx.kick, 0, "Second target hit by same swingSerial must not stack camera kick");
});

test("1.5.3 • 30/60/90/120 Hz combat pacing parity, poise-break execute, air chase & legacy save compat", () => {
  const snapshots = [];
  for (const hz of [30, 60, 90, 120]) {
    const g = new Game(fresh(), () => {});
    g.spar();
    g.mobs = [];
    const m = g.spawn(2, g.p.x + 82, g.p.y);
    m.hp = m.max = 8000;
    m.cool = 999;

    const pacer = new FramePacer(String(hz), "high");
    pacer.resetClock(0);
    const frames = Math.round(1.4 * hz);
    for (let f = 1; f <= frames; f++) {
      const info = pacer.advance((f * 1000) / hz, true, false, 0, 1);
      for (let k = 0; k < info.steps; k++) g.tick(FIXED_DT, { x: 0, y: 0, attack: true });
    }
    snapshots.push({ hz, comboHits: g.p.comboHits, hpLeft: m.hp, poise: Math.round(m.poise) });
  }
  for (let i = 1; i < snapshots.length; i++) {
    assert.equal(snapshots[i].comboHits, snapshots[0].comboHits, `Combo hits parity at ${snapshots[i].hz}Hz`);
    assert.equal(snapshots[i].hpLeft, snapshots[0].hpLeft, `Damage parity at ${snapshots[i].hz}Hz`);
    assert.equal(snapshots[i].poise, snapshots[0].poise, `Poise break parity at ${snapshots[i].hz}Hz`);
  }

  // Legacy 1.4.0 save still migrates cleanly without losing progression
  const legacyRaw = JSON.stringify({
    version: 1, zone: 0, level: 16, xp: 10, coins: 900, hp: 180,
    potions: 3, flowers: 2, ore: 9, sword: 4, points: 2, talents: [1, 1, 0],
    stage: 11, kills: 4, pages: [true, true, false], pet: 0, bonds: [8, 6],
    garden: 1, harvest: {}, trial: 1, ending: 0, clock: 400,
    fish: [1, 0, 0, 0, 0], meals: 1,
  });
  const migrated = parseSave(legacyRaw);
  assert.equal(migrated.level, 16);
  assert.equal(migrated.coins, 900);
  assert.ok(migrated.dragon && migrated.talentTree && migrated.soundscape);
});

test("1.5.3 • StageFX ground/behind/paint render pipeline never passes undefined to drawImage across all 4 weapons × 6 rarities × 5 beats × armor block", () => {
  const prevDoc = globalThis.document;
  function makeCanvasMock(w = 128, h = 128) {
    const cv = { width: w, height: h };
    const ctx = {
      canvas: cv,
      globalAlpha: 1,
      globalCompositeOperation: "source-over",
      fillStyle: "",
      strokeStyle: "",
      lineWidth: 1,
      lineCap: "butt",
      lineJoin: "miter",
      font: "",
      textAlign: "left",
      shadowColor: "",
      shadowBlur: 0,
      saveDepth: 0,
      drawImageCalls: 0,
      save() { this.saveDepth++; },
      restore() {
        this.saveDepth--;
        assert.ok(this.saveDepth >= 0, "Canvas restore underflow");
      },
      translate() {},
      rotate() {},
      scale() {},
      beginPath() {},
      closePath() {},
      moveTo() {},
      lineTo() {},
      arc() {},
      ellipse() {},
      fill() {},
      stroke() {},
      fillRect() {},
      strokeRect() {},
      strokeText() {},
      fillText() {},
      createLinearGradient() {
        return { addColorStop() {} };
      },
      drawImage(img) {
        assert.ok(img && typeof img === "object", "drawImage must never receive undefined/null image");
        this.drawImageCalls++;
      },
    };
    cv.getContext = () => ctx;
    return { cv, ctx };
  }
  globalThis.document = {
    createElement(tag) {
      assert.equal(tag, "canvas");
      return makeCanvasMock().cv;
    },
  };
  try {
    bakeEffects();
    const { ctx } = makeCanvasMock(1280, 720);
    const fakeArtImg = { width: 1254, height: 1254 };
    const art = {
      flare: fakeArtImg,
      impacts: fakeArtImg,
      astral: fakeArtImg,
      boss_mirror: fakeArtImg,
    };
    const fakeView = {
      c: ctx,
      x: 0,
      y: 0,
      w: 1280,
      h: 720,
      t: 1.5,
      freeze: 0,
      inView: () => true,
      circle() {},
      localGlow() {},
      sprite() {},
    };
    const fx = new StageFX();
    fx.lite = false;
    fx.particleScale = 1.0;

    const fakeGame = {
      arena: null,
      p: { x: 640, y: 360, shield: 0, wave: 0, bellDance: 0, charging: false, starSwords: 2, starAngle: 0 },
    };

    // Exercise ALL 4 weapons × ALL 6 rarities × ALL 5 beats (including Beat 5 heavy) + charge tiers 1..3 + armor block
    // Run weapon-by-weapon so all items fit within StageFX's 110-slot pool and every single one renders!
    for (const w of styles) {
      for (let rank = 0; rank <= 5; rank++) {
        const tier = weaponTier(rank);
        for (let k = 0; k < 5; k++) {
          fx.add("slash", 640, 360, 0.2, { a: 0.4, k, style: w, tier });
        }
        for (let ct = 1; ct <= 3; ct++) {
          fx.add("slash", 640, 360, 0.25, { a: -0.3, k: 4, chargeTier: ct, style: w, tier });
        }
        fx.add("impact", 640, 360, 0.16, { crit: true, blocked: true, angle: 0.5, style: w });
        fx.add("impact", 640, 360, 0.16, { crit: true, blocked: false, angle: 0.5, style: w });
      }
      for (let step = 0; step < 25; step++) {
        fx.ground(fakeView, art.flare, fakeGame);
        fx.behind(fakeView, art, 0.016);
        fx.paint(fakeView, art, 0.016, fakeGame);
        assert.equal(ctx.saveDepth, 0, `Canvas save/restore unbalanced for ${w.id} at frame ${step}`);
      }
      assert.equal(fx.items.length, 0, `All expired VFX recycled for ${w.id}`);
    }

    // Exercise iceCrack, snow foot (including negative-left safeguard), crack, pillar, death
    fx.add("iceCrack", 640, 360, 0.28, { a: 0.2, r: 30 });
    fx.add("foot", 640, 360, 0.3, { zone: 2, surface: "snow", size: 1.2 });
    fx.add("crack", 640, 360, 0.3, { a: 0.1, hue: "#6086ff", vertical: true });
    fx.add("pillar", 640, 360, 0.3, { hue: "#ff5c8a", rar: 5 });
    fx.add("death", 640, 360, 0.3, { size: 80, sprite: 3, face: 1, hue: "#d4b1ff" });
    fx.add("foot", 300, 200, 0.2, { zone: 2, surface: "snow", size: 1.0 });
    fx.items[fx.items.length - 1].left = -5;

    for (let step = 0; step < 30; step++) {
      fx.ground(fakeView, art.flare, fakeGame);
      fx.behind(fakeView, art, 0.016);
      fx.paint(fakeView, art, 0.016, fakeGame);
      assert.equal(ctx.saveDepth, 0, `Canvas save/restore unbalanced at cleanup frame ${step}`);
    }
    assert.ok(ctx.drawImageCalls > 0, "Real prebaked beams/stamps were drawn");
    assert.equal(fx.items.length, 0, "All expired VFX items were cleanly recycled");
  } finally {
    globalThis.document = prevDoc;
  }
});
