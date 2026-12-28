import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fresh } from "../js/story.js";
import { renderHeroHub } from "../js/ui150.js";
import { WORLD_SOUNDS } from "../js/soundscape.js";

const render = s => renderHeroHub(s, { heroTab: "echoes" });

test("铃谷回响与家园布局隔离，六张图鉴按存档展示条件、场景和对白", () => {
  const s = fresh();
  const locked = render(s);
  assert.doesNotMatch(locked, /class="[^"]*echo-card/);
  assert.equal(locked.match(/class="chime-page dormant"/g).length, 6);
  assert.match(locked, /data-action="soundClaim:grand" disabled/);
  const scenes = [...locked.matchAll(/--scenery:url\('([^']+)'\)/g)];
  assert.equal(scenes.length, 6);
  for (const [, path] of scenes) assert.ok(existsSync(path), path);
  for (const sound of WORLD_SOUNDS) {
    assert.ok(locked.includes(sound.unlockHint));
    assert.ok(!locked.includes(sound.npcLine));
    assert.ok(!locked.includes("soundClaim:" + sound.id));
    s.soundscape.unlocked[sound.id] = true;
  }
  const ready = render(s);
  for (const sound of WORLD_SOUNDS) {
    assert.ok(ready.includes(sound.name) && ready.includes(sound.desc));
    assert.ok(ready.includes(sound.npcLine) && ready.includes(sound.visualEffect));
    assert.ok(!ready.includes(sound.unlockHint));
  }
  assert.equal(ready.match(/data-action="soundClaim:/g).length, 7);
  assert.doesNotMatch(ready, /data-action="soundClaim:grand" disabled/);
  s.soundscape.claimed = { ...s.soundscape.unlocked };
  s.soundscape.grandClaimed = true;
  const snapshot = JSON.stringify(s.soundscape);
  const complete = render(s);
  assert.equal(complete.match(/已领取/g).length, 6);
  assert.match(complete, /已达成/);
  assert.doesNotMatch(complete, /soundClaim:/);
  assert.equal(JSON.stringify(s.soundscape), snapshot);
});
