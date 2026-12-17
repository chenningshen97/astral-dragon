import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import {
  fresh,
  parseSave,
  needsMigration,
  tales,
  key,
  backupKey,
} from "../js/story.js";
import { arts, artIds, canUseArt } from "../js/combat.js";
import { combatKeys, MultiTouchController } from "../js/input.js";
import {
  styles,
  weaponStyle,
  weaponTier,
  rollGear,
  equipItem,
} from "../js/gear.js";
import { newGait, advanceGait } from "../js/motion.js";
import { FramePacer, FIXED_DT } from "../js/perf.js";
import { StageFX } from "../js/vfx.js";
import { walk } from "../js/world.js";

function run(g, seconds, input = {}) {
  for (let n = Math.round(seconds * 120); n > 0; n--) g.tick(FIXED_DT, input);
}

test("1.2 profiles migrate without touching inventory IDs, mailbox or original JSON", () => {
  const s = fresh();
  delete s.side;
  s.stage = 11;
  s.ending = 1;
  s.gear.bag.push(rollGear(s, { slot: "weapon", rarity: 4 }));
  const it = s.gear.bag[0];
  delete it.vfxStyle;
  equipItem(s, it.id);
  s.gear.mailbox.push({ ...it, id: "mail", name: "守夜星剑·极" });
  const raw = JSON.stringify(s);
  for (let i = 1; i <= 3; i++) {
    assert.equal(key(i), "bellvale.story.1." + i);
    assert.equal(backupKey(i), "bellvale.backup.1." + i);
  }
  assert.ok(needsMigration(raw));
  const v = parseSave(raw);
  assert.deepEqual(v.side, fresh().side);
  assert.equal(v.gear.mailbox[0].vfxStyle, "night");
  assert.equal(v.gear.equipped.weapon, it.id);
  assert.equal(v.gear.bag[0].vfxStyle, "flame");
  assert.equal(needsMigration(JSON.stringify(v)), false);
  assert.equal(JSON.stringify(s), raw);
  assert.deepEqual(
    parseSave(
      JSON.stringify({ ...s, side: { track: "bad", vigil: { step: 99 } } }),
    ).side,
    fresh().side,
  );
});

for (const id of ["tide", "vigil"]) {
  test(
    id +
      " · both choices, exit routing, resume, one-time rewards and NPC callbacks",
    () => {
      const replies = [];
      for (const choice of [0, 1]) {
        let s = fresh(),
          callback,
          question,
          lines;
        s.stage = id === "tide" ? 3 : 11;
        s.ending = id === "tide" ? null : choice;
        s.zone = id === "tide" ? 0 : 3;
        const story = tales[id];
        const events = (ev, arg, fn) => {
          if (ev === "talk") {
            lines = arg;
            callback = fn;
          }
          if (ev === "panel" && arg === "choice") question = fn;
        };
        let g;
        for (const [index, step] of story.steps.entries()) {
          s = parseSave(JSON.stringify(s));
          g = new Game(s, events);
          g.p.inv = 100;
          g.guide(id);
          const gold = s.coins,
            ore = s.ore;
          callback = null;
          for (let t = 0; t < 3600 && !callback; t++) g.tick(FIXED_DT);
          assert.equal(s.zone, step[0]);
          assert.equal(g.goal()?.id, step[1]);
          assert.ok(
            callback,
            "unreachable step " + index + " at " + g.p.x + "," + g.p.y,
          );
          assert.ok(lines.length >= 2);
          const finish = callback;
          finish();
          if (step[4]) {
            assert.equal(question, id);
            g.advanceTale(id, index, choice);
          }
          assert.equal(s.side[id].step, index + 1);
          if (index === story.steps.length - 1) {
            assert.equal(s.coins, gold + story.reward.coins);
            assert.equal(s.ore, ore + story.reward.ore);
            assert.equal(s.side.track, "main");
            finish();
            g.advanceTale(id, index, choice);
            assert.equal(s.coins, gold + story.reward.coins);
            assert.equal(
              s.gear.bag.filter((x) => x.name === story.reward.name).length,
              1,
            );
          }
        }
        assert.equal(s.side[id].choice, choice);
        g.change(0);
        g.p.x = g.mira.x;
        g.p.y = g.mira.y;
        g.interact(g.mira);
        replies.push(lines[0][1]);
        assert.equal(s.stage, id === "tide" ? 3 : 11);
      }
      assert.notEqual(replies[0], replies[1]);
    },
  );
}

test("locked quests cannot steal the main marker, or block the main ending", () => {
  const s = fresh(),
    g = new Game(s);
  g.guide("vigil");
  g.guide("tide");
  assert.equal(g.goal().id, "mira");
  s.stage = 10;
  s.side.tide.step = 2;
  let complete;
  g.emit = (type, lines, cb) => {
    if (type === "talk") complete = cb;
  };
  g.guide("main");
  run(g, 1);
  complete();
  assert.equal(s.stage, 11);
  assert.equal(s.side.tide.step, 2);
});

function arena(...points) {
  const g = new Game(fresh());
  for (const [x, y = 0] of points) {
    g.spawn(0, g.p.x + x, g.p.y + y);
    Object.assign(g.mobs.at(-1), { hp: 1000, speed: 0, cool: 100 });
  }
  g.p.energy = 100;
  return g;
}

for (const name of artIds) {
  test(
    name + " · cost, cooldown, keyboard, cancel without delayed damage",
    () => {
      const g = arena([60]),
        p = g.p,
        a = arts[name];
      assert.equal(combatKeys["Key" + a.key], name);
      if (a.cost) {
        p.energy = a.cost - 1;
        assert.equal(g.command(name), false);
        assert.equal(p.cooldowns[name], 0);
        p.energy = 100;
      }
      assert.ok(g.command(name));
      assert.equal(p.energy, 100 - a.cost);
      assert.equal(p.cooldowns[name], a.cd);
      run(g, 0.025);
      g.command("dash", { x: -1, y: 0 });
      assert.equal(p.art, null);
      assert.equal(p.shield, 0);
      run(g, 0.6);
      assert.equal(g.mobs[0].hp, 1000);
      assert.equal(g.command(name), false);
      run(g, a.cd - 0.6);
      assert.ok(canUseArt(p, name));
    },
  );
}

test("guard parries once, restores energy and repels only inside ring; later hit is reduced", () => {
  const g = arena([80], [161]);
  g.p.energy = 1;
  g.command("guard");
  run(g, 0.1);
  g.hurt(40);
  g.hurt(40);
  assert.equal(g.s.hp, 120);
  assert.equal(g.p.energy, 25);
  assert.ok(g.mobs[0].knock > 300);
  assert.equal(g.mobs[1].hp, 1000);
  const late = arena();
  late.command("guard");
  run(late, 0.25);
  late.hurt(40);
  assert.equal(late.s.hp, 110);
  run(late, 1.2);
  late.hurt(40);
  assert.equal(late.s.hp, 70);
});

test("frost expands from its release position and interrupts a charge just once", () => {
  const g = arena([28], [200], [226]);
  const [near, far, out] = g.mobs;
  far.wind = 2;
  g.command("frost");
  run(g, 0.12);
  assert.equal(near.hp, 1000);
  run(g, 0.11);
  assert.ok(near.hp < 1000);
  assert.equal(far.hp, 1000);
  const hp = near.hp;
  g.command("dash", { x: -1, y: 0 });
  run(g, 0.25);
  assert.equal(far.wind, 0);
  assert.ok(far.slow > 0 && far.stun > 0);
  assert.equal(near.hp, hp);
  assert.equal(far.hp, hp);
  assert.equal(out.hp, 1000);
});

test("dragon charge sweeps a bounded path, cancels sword recovery and respects map edges", () => {
  const g = arena([70], [170], [170, 55], [260]);
  g.command("attack");
  run(g, 0.025);
  assert.equal(canUseArt(g.p, "pierce"), false);
  run(g, 0.1);
  const x = g.p.x,
    hits = g.p.comboHits;
  assert.ok(g.command("pierce", { x: 1, y: 0 }));
  run(g, 0.4);
  assert.ok(Math.abs(g.p.x - x - 210) < 0.001);
  assert.equal(g.p.comboHits, hits + 2);
  assert.equal(g.mobs[2].hp, 1000);
  assert.equal(g.mobs[3].hp, 1000);
  g.p.x = 1498;
  g.p.y = 430;
  run(g, 5);
  g.command("pierce", { x: 1, y: 0 });
  run(g, 0.4);
  assert.ok(walk(0, g.p.x, g.p.y));
});

test("all 24 style and quality combinations are stable and monotone", () => {
  for (const w of styles) {
    for (let r = 0; r <= 5; r++) {
      const item = rollGear(fresh(), {
        slot: "weapon",
        rarity: r,
        name: w.name + "·极",
      });
      assert.equal(item.vfxStyle, w.id);
      assert.equal(weaponStyle({ name: item.name }).id, w.id);
      assert.equal(weaponStyle({ ...item, name: "改名" }).id, w.id);
      const tier = weaponTier(r);
      if (r > 0)
        for (const k of ["scale", "width", "sparks", "ghosts", "layers"])
          assert.ok(tier[k] >= weaponTier(r - 1)[k]);
      assert.equal(tier.shock, r >= 3);
      assert.equal(tier.sigil, r >= 4);
      assert.equal(tier.aurora, r === 5);
    }
  }
  assert.equal(weaponStyle({ vfxStyle: "bogus" }), styles[0]);
});

test("pooled effects stay bounded, use equipped style, and scale down with reduced FX", () => {
  const g = arena([80]),
    fx = new StageFX();
  const it = rollGear(g.s, { slot: "weapon", rarity: 5 });
  g.s.gear.bag.push(it);
  equipItem(g.s, it.id);
  g.emit = (type, ...args) => {
    if (type === "fx") fx.event({ freeze: 0 }, ...args);
  };
  run(g, 0.1, { attack: true });
  assert.equal(fx.items.find((e) => e.kind === "slash").style.id, "night");
  assert.ok(fx.items.some((e) => e.kind === "sigil"));
  const total = fx.cursor;
  fx.reset();
  fx.lite = true;
  fx.event({}, "cut", g.p);
  assert.ok(fx.cursor - total < total);
  assert.ok(!fx.items.some((e) => e.kind === "sigil"));
  for (let i = 0; i < 500; i++) fx.add("ghost", 0, 0, 0.2);
  assert.equal(fx.items.length, 110);
  assert.equal(new Set(fx.items).size, 110);
  fx.reset();
  assert.equal(fx.free.length, 110);
});

test("speed-driven gait, contact peaks, braking, patrol identity, boundaries", () => {
  const strides = [];
  for (const speed of [0, 50, 51, 258, 350]) {
    const g = newGait();
    let steps = 0;
    for (let i = 0; i < 120; i++)
      if (advanceGait(g, speed / 120, 0, FIXED_DT)) steps++;
    assert.equal(steps, Math.floor(speed / 38));
    assert.ok(g.shadow > 0.7 && g.stretch < 1.1);
    strides.push(g.amplitude);
    for (let i = 0; i < 120; i++) advanceGait(g, 0, 0, FIXED_DT);
    assert.ok(Math.abs(g.lean) + Math.abs(g.rebound) + g.speed < 0.0001);
  }
  assert.deepEqual(
    [...strides].sort((a, b) => a - b),
    strides,
  );
  assert.equal(strides[0], 0);
  assert.ok(strides[2] - strides[1] < 0.01);
  const game = arena(),
    mira = game.mira;
  game.miraIdx = 1;
  game.miraWait = 0;
  run(game, 1);
  assert.equal(game.mira, mira);
  assert.ok(mira.gait.phase > 0);
  game.p.x = mira.x;
  game.p.y = mira.y;
  run(game, 0.6);
  assert.ok(mira.gait.speed < 0.001);
});

test("freeze, menu and slow motion accumulate time only in exact 1/120 steps", () => {
  const pacer = new FramePacer("120");
  pacer.resetClock(0);
  assert.equal(pacer.advance(25, true, true).steps, 0);
  assert.equal(pacer.advance(50, true, false, 0.025).steps, 0);
  let count = 0;
  for (let i = 1; i <= 120; i++)
    count += pacer.advance(50 + (i * 1000) / 120, true, false, 0, 0.36).steps;
  assert.equal(count, 43);
});

test("art pointer release never steals held attack or stick", () => {
  const calls = [];
  const c = new MultiTouchController({
    getSettings: () => ({ stickMode: "floating" }),
    onCommand: (x) => calls.push(x),
  });
  const button = (id) => ({ id, setPointerCapture() {} });
  c.onStickDown({ pointerId: 1, clientX: 60, clientY: 240 }, true);
  c.onButtonDown(button("attack"), { pointerId: 2 });
  for (const id of artIds) {
    const b = button(id);
    c.onButtonDown(b, { pointerId: 3 });
    c.onButtonUp(b, { pointerId: 3 });
    assert.equal(c.stickPointer, 1);
    assert.equal(c.holdingAttack, true);
  }
  assert.deepEqual(calls, ["attack", ...artIds]);
});

test("buffered charge fires on the combo cancel frame, dash clears a pending skill", () => {
  for (const cancel of [false, true]) {
    const g = arena([120]);
    g.command("attack");
    run(g, 0.025);
    g.command("pierce");
    assert.equal(g.p.queuedArt, "pierce");
    if (cancel) g.command("dash");
    run(g, 0.1);
    assert.equal(g.p.art, cancel ? null : "pierce");
    assert.equal(g.p.queuedArt, null);
  }
});

test("long pier inlet is reachable at different grid offsets without cutting corners", () => {
  for (let i = 0; i < 50; i++) {
    const s = fresh();
    s.stage = 3;
    s.zone = 3;
    s.side.tide.step = 1;
    const g = new Game(s, (e, d, fn) => {
      if (e === "talk") fn?.();
    });
    g.p.x = 410 + i;
    g.p.y = 625 + i * 0.7;
    g.guide("tide");
    for (let j = 0; j < 1200 && g.path.length; j++) {
      g.tick(FIXED_DT);
      assert.ok(walk(3, g.p.x, g.p.y));
    }
    assert.equal(s.side.tide.step, 2, "offset " + i);
  }
});

test("blue bird patrol persists across landmark refresh and pauses near player", () => {
  const s = fresh();
  s.stage = 7;
  s.zone = 1;
  const g = new Game(s),
    bird = g.bird;
  run(g, 0.75);
  assert.equal(g.bird, bird);
  assert.ok(bird.gait.phase > 0);
  g.p.x = bird.x;
  g.p.y = bird.y;
  run(g, 0.5);
  assert.ok(bird.gait.speed < 0.001);
});
