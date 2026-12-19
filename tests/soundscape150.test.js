import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { WORLD_SOUNDS, soundscapeProgress } from "../js/soundscape.js";
import { sanitizeSettings } from "../js/settings.js";
import { setMasterVolume, getMasterVolume } from "../js/audio.js";

test("Stage 7 Soundscape: progressive 6-layer restoration, NPC dialogue reaction, and one-time rewards", () => {
  assert.equal(WORLD_SOUNDS.length, 6);
  const s = fresh();
  let spoken = null;
  const fx = [];
  const g = new Game(s, (ev, ...args) => {
    if (ev === "fx") fx.push(args[0]);
    if (ev === "talk") spoken = args[0];
  });
  assert.equal(soundscapeProgress(s).count, 0);

  // 1. Chimes restore at stage 3 -> Mira reflects restored wind chimes
  s.stage = 3;
  g.checkSoundscape();
  assert.equal(s.soundscape.unlocked.chimes, true);
  assert.ok(fx.includes("soundRestore"));
  g.p.x = g.mira.x;
  g.p.y = g.mira.y;
  g.interact(g.mira);
  assert.ok(spoken && spoken[0][1].includes("风铃"), "Mira dialogue reflects restored wind chimes");

  // 2. Birds restore at stage 5
  s.stage = 5;
  g.checkSoundscape();
  assert.equal(s.soundscape.unlocked.birds, true);

  // 3. Waves restore upon catching a fish
  s.fish[0] = 1;
  g.onFishCatch({ i: 0 });
  assert.equal(s.soundscape.unlocked.waves, true);

  // 4. Cicadas restore at stage 7
  s.stage = 7;
  g.checkSoundscape();
  assert.equal(s.soundscape.unlocked.cicadas, true);

  // 5. Companion melody restores at bond >= 5
  s.bonds[0] = 5;
  g.checkSoundscape();
  assert.equal(s.soundscape.unlocked.melody, true);

  // 6. Starbell Anthem restores at stage 11
  s.stage = 11;
  g.checkSoundscape();
  assert.equal(s.soundscape.unlocked.anthem, true);
  assert.equal(soundscapeProgress(s).complete, true);

  // Claim each sound reward + grand mastery reward strictly once
  const coins0 = s.coins;
  const pts0 = s.points;
  for (const w of WORLD_SOUNDS) {
    const r = g.claimSoundReward(w.id);
    assert.ok(r, `Claimed ${w.id}`);
    assert.equal(g.claimSoundReward(w.id), null, `No duplicate claim for ${w.id}`);
  }
  const grand = g.claimSoundReward("grand");
  assert.ok(grand);
  assert.equal(g.claimSoundReward("grand"), null);
  assert.ok(s.coins > coins0 + 900);
  assert.ok(s.points >= pts0 + 3);
  assert.ok(s.dragon.materials.soulcore >= 4);

  // Audio volume control bounds
  assert.equal(sanitizeSettings({ masterVolume: 2.5 }).masterVolume, 1);
  assert.equal(sanitizeSettings({ masterVolume: -1 }).masterVolume, 0);
  setMasterVolume(0.6);
  assert.equal(getMasterVolume(), 0.6);
  setMasterVolume(0.85);
});
