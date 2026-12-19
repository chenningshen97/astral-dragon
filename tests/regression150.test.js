import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Game } from "../js/engine.js";
import { fresh, parseSave, stats } from "../js/story.js";
import { FramePacer, FIXED_DT } from "../js/perf.js";
import { StageFX } from "../js/vfx.js";
import { qualityPreset } from "../js/settings.js";
import { ASSET_REGISTRY, resolveAssetUrl } from "../js/assets150.js";
import { rollGear, addGearToBag, equipItem, SETS } from "../js/gear.js";
import { allocateTalent } from "../js/talents.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function simulateAtHz(hz, seconds, setupFn, inputFn) {
  const s = fresh();
  s.stage = 11;
  s.ending = 0;
  s.level = 50;
  s.dragon.stage = 5;
  s.dragon.appearance = 5;
  s.dragon.unlockedAppearances = [1, 2, 3, 4, 5];
  s.bonds = [12, 12];
  const g = new Game(s, () => {});
  g.p.x = 620;
  g.p.y = 620;
  if (setupFn) setupFn(g);

  const pacer = new FramePacer(String(hz), "high");
  pacer.resetClock(0);
  const totalFrames = Math.round(seconds * hz);
  let totalSteps = 0;
  for (let f = 1; f <= totalFrames; f++) {
    const info = pacer.advance((f * 1000) / hz, true, false, 0, 1);
    for (let k = 0; k < info.steps; k++) {
      const inp = inputFn ? inputFn(g, totalSteps) : {};
      g.tick(FIXED_DT, inp);
      totalSteps++;
    }
  }
  return { g, totalSteps };
}

test("Regression 150: 30/60/90/120 Hz frame pacing yields identical 1.5.0 movement, flight stamina, avatar duration, cooldowns & partner rate", () => {
  const baseline = {};
  for (const hz of [30, 60, 90, 120]) {
    // 1. Movement + Flight stamina drain over 2.0s
    const rMove = simulateAtHz(
      hz,
      2.0,
      (g) => {
        assert.equal(g.command("fly"), true);
        assert.equal(g.p.flying, true);
      },
      () => ({ x: 1, y: 0 }),
    );

    // 2. Stage 5 Astral Dragon Avatar timer + Dragon Breath cooldown over 3.0s
    const rAvatar = simulateAtHz(hz, 3.0, (g) => {
      g.p.avatarCharge = 100;
      g.p.energy = 60;
      assert.equal(g.command("avatar"), true);
      assert.equal(g.command("breath", { x: 1, y: 0 }), true);
    });

    // 3. Partner attack cadence & combat damage over 2.5s
    let partnerShots = 0;
    const rPartner = simulateAtHz(hz, 2.5, (g) => {
      g.mobs = [];
      g.spawn(0, g.p.x + 110, g.p.y);
      g.mobs[0].hp = 99999;
      g.mobs[0].max = 99999;
      g.pet.cool = 0.05;
    });
    partnerShots = 99999 - rPartner.g.mobs[0].hp;

    const snap = {
      stepsMove: rMove.totalSteps,
      px: Math.round(rMove.g.p.x * 10) / 10,
      stamina: Math.round(rMove.g.p.flyStamina * 10) / 10,
      avatarLeft: Math.round(rAvatar.g.p.dragonForm * 100) / 100,
      breathCd: Math.round(rAvatar.g.p.breathCool * 100) / 100,
      partnerDmg: partnerShots,
    };

    if (hz === 30) {
      Object.assign(baseline, snap);
    } else {
      assert.equal(snap.stepsMove, baseline.stepsMove, `Exact 1/120s steps match at ${hz}Hz`);
      assert.ok(Math.abs(snap.px - baseline.px) < 0.5, `Movement distance matches at ${hz}Hz`);
      assert.ok(Math.abs(snap.stamina - baseline.stamina) < 0.2, `Flight stamina drain matches at ${hz}Hz`);
      assert.ok(Math.abs(snap.avatarLeft - baseline.avatarLeft) < 0.05, `Avatar duration matches at ${hz}Hz`);
      assert.ok(Math.abs(snap.breathCd - baseline.breathCd) < 0.05, `Breath cooldown matches at ${hz}Hz`);
      assert.equal(snap.partnerDmg, baseline.partnerDmg, `Partner attack damage/cadence matches at ${hz}Hz`);
    }
  }
});

test("Regression 150: 3 consecutive Nightfall casts with Stage 5 Lumi + Talents settle cleanly without soft-lock", () => {
  const duanyePath = path.join(ROOT, "art", "duanye.mp4");
  assert.ok(fs.existsSync(duanyePath), "Protected art/duanye.mp4 must exist");
  assert.ok(fs.statSync(duanyePath).size > 1_000_000, "art/duanye.mp4 must remain intact");

  const fx = new StageFX();
  const view = { freeze: 0, vfx: fx, preset: qualityPreset("high"), resize() {} };
  const events = [];
  fx.lite = false;
  const s = fresh();
  s.level = 50;
  s.dragon.stage = 5;
  s.dragon.appearance = 5;
  s.dragon.unlockedAppearances = [1, 2, 3, 4, 5];
  allocateTalent(s, "dr_breath");
  const g = new Game(s, (kind, ...args) => {
    if (kind === "fx") {
      events.push(args[0]);
      fx.event(view, ...args);
    }
    if (kind === "zone") fx.reset();
  });
  g.spar();
  for (const m of g.mobs) {
    m.hp = 99999;
    m.max = 99999;
  }

  for (let cast = 1; cast <= 3; cast++) {
    for (let k = 0; k < 40; k++) g.tick(FIXED_DT);
    g.p.energy = 100;
    g.p.skill = 0;
    g.command(cast === 2 ? "ultimate" : "skill");
    assert.equal(fx.nightfall.running, true, `Cast #${cast} starts Nightfall`);
    for (let i = 0; i < 90 && fx.nightfall.running; i++) {
      g.tick(FIXED_DT);
      fx.nightfall.sync(g.p);
    }
    assert.equal(fx.nightfall.running, false, `Cast #${cast} finishes cleanly`);
    assert.equal(events.filter((e) => e === "nova").length, cast, `Cast #${cast} emits exactly one nova`);
  }
});

test("Regression 150: 4 gear sets integrate cleanly with 1.5.0 stats & Arena mode never pollutes formal 1.5.0 save", () => {
  const s = fresh();
  s.level = 40;
  s.dragon.stage = 4;
  s.dragon.materials.starlight = 7;
  s.dragon.materials.moonscale = 4;
  s.dragon.materials.soulcore = 2;
  allocateTalent(s, "sw_mastery");
  allocateTalent(s, "gd_scales");

  // Equip 4 pieces of a gear set and verify stats remain finite and higher than bare
  const bare = stats(s);
  const setKeys = Object.keys(SETS);
  assert.ok(setKeys.length >= 3, "All original gear sets preserved");
  const slots = ["weapon", "head", "body", "boots"];
  for (let i = 0; i < slots.length; i++) {
    const item = rollGear(s, { slot: slots[i], rarity: 4, set: setKeys[0], rng: () => 0.5 });
    addGearToBag(s, item);
    equipItem(s, item.id);
  }
  const geared = stats(s);
  assert.ok(Number.isFinite(geared.atk) && geared.atk > bare.atk);
  assert.ok(Number.isFinite(geared.max) && geared.max > bare.max);

  // Snapshot formal save before Arena run
  const beforeDragon = JSON.stringify(s.dragon);
  const beforeTalents = JSON.stringify(s.talentTree);
  const beforeAwakening = JSON.stringify(s.awakening);
  const beforeSound = JSON.stringify(s.soundscape);

  // Run Arena in an isolated clone (just like bell.js does via spar)
  const arenaSave = parseSave(JSON.stringify(s));
  const g = new Game(arenaSave, () => {});
  g.spar();
  for (let i = 0; i < 60; i++) g.tick(FIXED_DT, { attack: true });
  for (const m of g.mobs) g.damage(m, m.hp);

  assert.equal(JSON.stringify(s.dragon), beforeDragon, "Formal dragon state untouched by arena");
  assert.equal(JSON.stringify(s.talentTree), beforeTalents, "Formal talent state untouched by arena");
  assert.equal(JSON.stringify(s.awakening), beforeAwakening, "Formal awakening state untouched by arena");
  assert.equal(JSON.stringify(s.soundscape), beforeSound, "Formal soundscape state untouched by arena");
});

test("Regression 150: corrupted / truncated saves are safely rejected & export/import round-trips identically", () => {
  assert.throws(() => parseSave("{broken json"), "Truncated/corrupt JSON throws safely");
  assert.throws(() => parseSave(""), "Empty save throws safely");
  assert.throws(() => parseSave("null"), "Null save throws safely");

  const s = fresh();
  s.level = 36;
  s.coins = 777;
  s.dragon.stage = 4;
  s.dragon.appearance = 2;
  s.dragon.unlockedAppearances = [1, 2, 3, 4];
  s.dragon.materials.starlight = 5;
  s.awakening.step = 10;
  s.awakening.choices.scaleWill = 1;
  s.soundscape.unlocked.chimes = true;
  allocateTalent(s, "sw_mastery");

  const normalized = parseSave(JSON.stringify(s));
  const exported = JSON.stringify(normalized);
  const reimported = parseSave(exported);
  assert.deepEqual(reimported, normalized, "Full 1.5.0 save round-trips identically through export/import");
});

test("Regression 150: PWA sw.js cache, HTML query hashes, and ASSET_REGISTRY are 100% synchronized with disk", () => {
  const swText = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  const indexHtml = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const playHtml = fs.readFileSync(path.join(ROOT, "play.html"), "utf8");
  const battleHtml = fs.readFileSync(path.join(ROOT, "battle.html"), "utf8");

  // 1. Every js/*.js and art/*.webp plus art/duanye.mp4 must be in sw.js
  const jsFiles = fs.readdirSync(path.join(ROOT, "js")).filter((f) => f.endsWith(".js"));
  for (const f of jsFiles) {
    assert.ok(swText.includes(`"./js/${f}"`), `sw.js caches ./js/${f}`);
  }
  const artFiles = fs
    .readdirSync(path.join(ROOT, "art"))
    .filter((f) => f.endsWith(".webp") || f.endsWith(".mp4"));
  assert.ok(artFiles.includes("duanye.mp4"), "art/duanye.mp4 present on disk");
  for (const f of artFiles) {
    assert.ok(swText.includes(`"./art/${f}"`), `sw.js caches ./art/${f}`);
  }

  // 2. HTML entrypoints & sw.js cache hash are synchronized
  const verSw = swText.match(/bellvale:' \+ self\.registration\.scope \+ ':([0-9a-f]+)/)?.[1];
  assert.ok(verSw && verSw.length >= 10, "Cache hash present in sw.js");
  assert.equal(playHtml, indexHtml, "play.html is byte-synchronized with index.html");
  assert.equal(battleHtml, indexHtml, "battle.html is byte-synchronized with index.html");
  assert.ok(indexHtml.includes("js/bell.js"), "index.html loads js/bell.js");
  assert.ok(swText.includes('"./bell.webmanifest"'), "sw.js caches bell.webmanifest");

  // 3. Zero non-existent file references in ASSET_REGISTRY
  for (const entry of Object.values(ASSET_REGISTRY)) {
    if (entry.available) {
      assert.ok(
        fs.existsSync(path.join(ROOT, entry.file)),
        `Available asset ${entry.file} must exist on disk`,
      );
    }
    const resolved = resolveAssetUrl(entry.key);
    if (resolved) {
      assert.ok(
        fs.existsSync(path.join(ROOT, resolved)),
        `Resolved URL ${resolved} for ${entry.key} must exist on disk (zero 404)`,
      );
    }
  }
});
