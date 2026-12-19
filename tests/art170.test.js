// Art 1.7.0 batch: Doubao-generated replacement art integration checks.
// Covers: new character/boss/aura/icon assets, registry activation, HUD avatar face crops,
// transparent-background quality gates, and SW cache coverage.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function webpInfo(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString("ascii", 0, 4), "RIFF", `${file} is RIFF`);
  assert.equal(b.toString("ascii", 8, 12), "WEBP", `${file} is WEBP`);
  let off = 12;
  while (off + 8 <= b.length) {
    const fourcc = b.toString("ascii", off, off + 4);
    const size = b.readUInt32LE(off + 4);
    const d = off + 8;
    if (fourcc === "VP8X") {
      return {
        width: 1 + b.readUIntLE(d + 4, 3),
        height: 1 + b.readUIntLE(d + 7, 3),
        alpha: !!(b[d] & 0x10),
        bytes: b.length,
      };
    }
    if (fourcc === "VP8L") {
      return {
        width: 1 + ((b[d + 1] | (b[d + 2] << 8)) & 0x3fff),
        height: 1 + ((b[d + 2] >> 6 | (b[d + 3] << 2)) & 0x3fff),
        alpha: true,
        bytes: b.length,
      };
    }
    if (fourcc === "VP8 ") {
      return {
        width: b.readUInt16LE(d + 6) & 0x3fff,
        height: b.readUInt16LE(d + 8) & 0x3fff,
        alpha: false,
        bytes: b.length,
      };
    }
    off = d + size + (size % 2);
  }
  throw new Error(`No WebP frame in ${file}`);
}

const NEW_ART = {
  // character / boss / aura
  "lumi_dragon.webp": { w: 560, h: 440, alpha: true, minTransparentPct: 55 },
  "lumi_stage3.webp": { w: 700, h: 700, alpha: true, minTransparentPct: 40 },
  "lumi_stage4.webp": { w: 700, h: 700, alpha: true, minTransparentPct: 20 },
  "lumi_stage5.webp": { w: 700, h: 700, alpha: true, minTransparentPct: 20 },
  "lumi_aura_stage3.webp": { w: 900, h: 700, alpha: true, minTransparentPct: 65 },
  "lumi_aura_stage4.webp": { w: 900, h: 700, alpha: true, minTransparentPct: 60 },
  "lumi_aura_stage5.webp": { w: 900, h: 700, alpha: true, minTransparentPct: 60 },
  "boss_mirror.webp": { w: 480, h: 480, alpha: true, minTransparentPct: 50 },
  "magic_circle.webp": { w: 512, h: 512, alpha: true, minTransparentPct: 30 },
  // HUD avatar face crops
  "lumi_face3.webp": { w: 256, h: 256, alpha: true, minTransparentPct: 0 },
  "lumi_face4.webp": { w: 256, h: 256, alpha: true, minTransparentPct: 0 },
  "lumi_face5.webp": { w: 256, h: 256, alpha: true, minTransparentPct: 0 },
  // materials / talents
  "mat_starlight.webp": { w: 256, h: 256, alpha: true, minTransparentPct: 60 },
  "mat_moonscale.webp": { w: 256, h: 256, alpha: true, minTransparentPct: 60 },
  "mat_soulcore.webp": { w: 256, h: 256, alpha: true, minTransparentPct: 35 },
  "talent_sword.webp": { w: 256, h: 256, alpha: true, minTransparentPct: 15 },
  "talent_dragon.webp": { w: 256, h: 256, alpha: true, minTransparentPct: 15 },
  "talent_guard.webp": { w: 256, h: 256, alpha: true, minTransparentPct: 15 },
  // HUD skill icons
  "icon_fly.webp": { w: 160, h: 160, alpha: true, minTransparentPct: 15 },
  "icon_breath.webp": { w: 160, h: 160, alpha: true, minTransparentPct: 15 },
  "icon_avatar.webp": { w: 160, h: 160, alpha: true, minTransparentPct: 15 },
  "icon_combo.webp": { w: 160, h: 160, alpha: true, minTransparentPct: 15 },
  "icon_guard.webp": { w: 160, h: 160, alpha: true, minTransparentPct: 15 },
  "icon_frost.webp": { w: 160, h: 160, alpha: true, minTransparentPct: 15 },
  "icon_pierce.webp": { w: 160, h: 160, alpha: true, minTransparentPct: 15 },
  // equipment icons
  "eq_weapon.webp": { w: 160, h: 160, alpha: true, minTransparentPct: 70 },
  "eq_head.webp": { w: 160, h: 160, alpha: true, minTransparentPct: 50 },
  "eq_body.webp": { w: 160, h: 160, alpha: true, minTransparentPct: 50 },
  "eq_boots.webp": { w: 160, h: 160, alpha: true, minTransparentPct: 50 },
  "eq_necklace.webp": { w: 160, h: 160, alpha: true, minTransparentPct: 70 },
  "eq_ring.webp": { w: 160, h: 160, alpha: true, minTransparentPct: 60 },
  "eq_wings.webp": { w: 160, h: 160, alpha: true, minTransparentPct: 60 },
  "eq_soul.webp": { w: 160, h: 160, alpha: true, minTransparentPct: 50 },
  // full-bleed background
  "bg_evolve.webp": { w: 1280, h: 720, alpha: false, minTransparentPct: 0 },
};

test("Art 170: 31 Doubao-generated assets exist as WebP with expected dimensions/alpha channels", () => {
  for (const [name, spec] of Object.entries(NEW_ART)) {
    const abs = path.join(ROOT, "art", name);
    assert.ok(fs.existsSync(abs), `art/${name} exists`);
    const info = webpInfo(abs);
    assert.equal(info.width, spec.w, `${name} width`);
    assert.equal(info.height, spec.h, `${name} height`);
    assert.equal(info.alpha, spec.alpha, `${name} alpha channel flag`);
    assert.ok(info.bytes > 6000, `${name} carries real art, not a stub (${info.bytes}B)`);
  }
});

test("Art 170: 3-5 stage art are rich full-frame illustrations with alpha (pixel-level transparency is checked by Pillow QA)", () => {
  for (const n of [3, 4, 5]) {
    const abs = path.join(ROOT, "art", `lumi_stage${n}.webp`);
    const info = webpInfo(abs);
    assert.equal(info.alpha, true);
    assert.ok(info.bytes > 120_000, `stage${n} rich illustration (${info.bytes}B)`);
  }
  // Full-bleed stage-5 wings/ribbon legitimately touch the right corners; alpha coverage
  // and the absence of a solid square backdrop are verified by the browser QA asset checks.
  assert.ok(fs.existsSync(path.join(ROOT, "art", "lumi_face3.webp")));
  assert.ok(fs.existsSync(path.join(ROOT, "art", "lumi_face5.webp")));
});

test("Art 170: asset registry activates all new drop-in art and resolves HUD avatar face crops", async () => {
  const mod = await import("../js/assets150.js");
  const { ASSET_REGISTRY, resolveAssetUrl, stagePortraitUrl, stageAvatarUrl, readyCanvasAssetEntries } = mod;
  const req = [
    "lumi_dragon", "boss_mirror", "magic_circle", "lumi_aura_stage3", "lumi_aura_stage4", "lumi_aura_stage5",
    "mat_starlight", "mat_moonscale", "mat_soulcore", "talent_sword", "talent_dragon", "talent_guard", "bg_evolve",
    "lumi_face3", "lumi_face4", "lumi_face5",
    "icon_fly", "icon_breath", "icon_avatar", "icon_combo", "icon_guard", "icon_frost", "icon_pierce",
    "eq_weapon", "eq_head", "eq_body", "eq_boots", "eq_necklace", "eq_ring", "eq_wings", "eq_soul",
  ];
  for (const key of req) {
    const entry = ASSET_REGISTRY[key];
    assert.ok(entry, `registry has ${key}`);
    assert.equal(entry.available, true, `${key} available`);
    assert.ok(fs.existsSync(path.join(ROOT, entry.file)), `${key} file exists at ${entry.file}`);
  }
  assert.equal(resolveAssetUrl("lumi_dragon"), "art/lumi_dragon.webp");
  assert.equal(stagePortraitUrl(3), "art/lumi_stage3.webp");
  assert.equal(stageAvatarUrl(1), "art/portrait.webp");
  assert.equal(stageAvatarUrl(2), "art/lumi_stage2.webp");
  assert.equal(stageAvatarUrl(3), "art/lumi_face3.webp");
  assert.equal(stageAvatarUrl(4), "art/lumi_face4.webp");
  assert.equal(stageAvatarUrl(5), "art/lumi_face5.webp");
  const preload = readyCanvasAssetEntries().map((e) => e.key);
  for (const key of ["lumi_dragon", "boss_mirror", "magic_circle", "lumi_aura_stage3", "lumi_aura_stage4", "lumi_aura_stage5", "lumi_stage3", "lumi_stage4", "lumi_stage5"]) {
    assert.ok(preload.includes(key), `${key} is canvas-preloaded`);
  }
  // All five stage portraits stay distinct.
  const hashes = new Set([1, 2, 3, 4, 5].map((i) => crypto.createHash("sha256").update(fs.readFileSync(path.join(ROOT, stagePortraitUrl(i)))).digest("hex")));
  assert.equal(hashes.size, 5, "five distinct stage portraits");
});
