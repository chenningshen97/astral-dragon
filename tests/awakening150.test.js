import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh, parseSave } from "../js/story.js";
import { FIXED_DT } from "../js/perf.js";
import {
  AWAKENING_CHAPTERS,
  AWAKENING_NODES,
  AWAKENING_SIDES,
  PUZZLE_SEQUENCE,
} from "../js/awakening.js";
import { walk, route, spawns, dist } from "../js/world.js";

test("Stage 6 Awakening: full 8-chapter 22-node playthrough works for both original endings, choices, puzzle, and Awakening Boss", () => {
  assert.equal(AWAKENING_CHAPTERS.length, 8);
  assert.equal(AWAKENING_NODES.length, 22);

  const choiceDialogues = [];
  for (const endingChoice of [0, 1]) {
    let s = fresh();
    s.stage = 11;
    s.ending = endingChoice;
    s.level = 15;
    s.zone = 0;

    let pendingCb = null;
    let pendingPanel = null;
    let lastLines = null;
    const emit = (ev, arg, fn) => {
      if (ev === "talk") {
        lastLines = arg;
        pendingCb = fn;
      }
      if (ev === "panel") pendingPanel = { name: arg, arg: fn };
    };

    const g = new Game(s, emit);
    assert.equal(g.trackAwakening(true), true);

    for (let step = 0; step < AWAKENING_NODES.length; step++) {
      const node = AWAKENING_NODES[step];
      assert.equal(s.awakening.step, step, `at step ${step}`);
      if (s.zone !== node.zone) g.change(node.zone);
      g.refresh();

      if (node.needKills) {
        // Step 4: Partner Co-op defeat 2 enemies in Moon Grove
        for (let k = 0; k < 2; k++) {
          const m = g.mobs.find((x) => x.hp > 0);
          assert.ok(m, "Moon Grove enemy exists");
          g.damage(m, 99999, true, "sword");
        }
        assert.ok(pendingCb, "Step 4 triggers partner co-op dialogue");
        const cb = pendingCb;
        pendingCb = null;
        cb();
        assert.equal(s.awakening.step, step + 1);
        continue;
      }

      if (node.needBoss) {
        // Step 18: Defeat dedicated Awakening Boss 「镜渊星影」
        const boss = g.mobs.find((m) => m.type === 8 && m.hp > 0);
        assert.ok(boss, "Awakening Boss type 8 spawned");
        // Verify Phase 2 transition at <=55% HP summons 2 Mirror Clones
        g.damage(boss, Math.round(boss.max * 0.5), true, "sword");
        assert.equal(boss.phase, 2, "Awakening Boss enters Phase 2");
        assert.ok(g.mobs.some((m) => m.isMirrorClone), "Phase 2 spawns mirror clones");
        boss.phaseInv = 0;
        g.damage(boss, 99999, true, "sword");
        assert.equal(s.awakening.bossDefeated, true);
        assert.ok(pendingCb);
        const cb = pendingCb;
        pendingCb = null;
        cb();
        assert.equal(s.awakening.step, step + 1);
        continue;
      }

      const targetObj = g.objects.find((o) => o.id === node.targetId);
      assert.ok(targetObj, `Target ${node.targetId} present in zone ${node.zone} at step ${step}`);
      assert.ok(walk(node.zone, targetObj.x, targetObj.y), `Target ${node.targetId} walkable`);
      const pth = route(node.zone, spawns[node.zone], targetObj);
      assert.equal(dist(pth.at(-1), targetObj), 0, `Target ${node.targetId} path-reachable`);

      g.p.x = targetObj.x;
      g.p.y = targetObj.y;
      pendingCb = null;
      pendingPanel = null;
      g.interact(targetObj);

      if (node.puzzle) {
        assert.equal(pendingPanel?.name, "awPuzzle");
        // Wrong order resets
        assert.equal(g.solvePuzzleStep(2), false);
        assert.equal(g.puzzleSeq, 0);
        // Correct 4-step sequence solves puzzle
        for (let pi = 0; pi < PUZZLE_SEQUENCE.length; pi++) {
          assert.equal(g.solvePuzzleStep(pi), true);
        }
        assert.equal(s.awakening.puzzleDone, true);
        assert.ok(pendingCb);
        const cb = pendingCb;
        pendingCb = null;
        cb();
      } else if (node.choiceKey) {
        assert.equal(pendingPanel?.name, "awChoice");
        assert.equal(g.advanceAwakening(step, endingChoice), true);
        const lines = node.lines(s.awakening);
        if (step === 11) choiceDialogues.push(lines[0][1]);
      } else {
        assert.ok(pendingCb, `Step ${step} opened talk callback`);
        const cb = pendingCb;
        pendingCb = null;
        cb();
      }
      assert.equal(s.awakening.step, step + 1, `Advanced past step ${step}`);
    }

    // Completed all 22 nodes + anti-duplicate protection + save round-trip
    assert.equal(s.awakening.step, 22);
    assert.equal(s.dragon.trials.trial_eternal, true);
    assert.ok(s.dragon.materials.soulcore >= 5);
    assert.equal(g.advanceAwakening(21), false, "Cannot re-claim completed awakening node");
    const reloaded = parseSave(JSON.stringify(s));
    assert.equal(reloaded.awakening.step, 22);
    assert.equal(reloaded.awakening.choices.oathWill, endingChoice);
  }

  assert.notEqual(choiceDialogues[0], choiceDialogues[1], "Story choices produce distinct dialogue");
});

test("Stage 6 Awakening Side Quests: both partner side stories complete cleanly with one-time rewards", () => {
  const s = fresh();
  s.stage = 11;
  s.bonds = [4, 4];
  let cb = null;
  const g = new Game(s, (ev, arg, fn) => {
    if (ev === "talk") cb = fn;
  });

  for (const sideId of Object.keys(AWAKENING_SIDES)) {
    const def = AWAKENING_SIDES[sideId];
    assert.equal(g.trackAwakeningSide(sideId), true);
    const bondBefore = s.bonds[def.partner];
    for (let i = 0; i < def.steps.length; i++) {
      const step = def.steps[i];
      if (s.zone !== step.zone) g.change(step.zone);
      g.refresh();
      const obj = g.objects.find((o) => o.id === step.targetId);
      assert.ok(obj, `${sideId} step ${i} target ${step.targetId}`);
      assert.ok(walk(step.zone, obj.x, obj.y), `${sideId} target walkable`);
      g.p.x = obj.x;
      g.p.y = obj.y;
      cb = null;
      g.interact(obj);
      assert.ok(cb);
      const fn = cb;
      cb = null;
      fn();
    }
    assert.equal(s.awakening.sides[sideId], def.steps.length);
    assert.equal(s.awakening.claimedSides[sideId], true);
    assert.equal(s.bonds[def.partner], bondBefore + 3);
    assert.equal(g.advanceAwakeningSide(sideId), false, "No duplicate side completion");
  }
});
