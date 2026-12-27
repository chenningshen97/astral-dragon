import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/engine.js";
import { fresh, parseSave, needsMigration } from "../js/story.js";
import { walk, dist, route, spawns } from "../js/world.js";
import { ECHOES, echoPanel, renderEchoes, createEchoes, sanitizeEchoes, echoVisible } from "../js/encounters.js";
import { weatherAt } from "../js/weather.js";
import { FIXED_DT } from "../js/perf.js";

function fixture(data) {
  const s = Object.assign(fresh(), data);
  const panels = [];
  const g = new Game(s, (event, ...args) => {
    if (event === "panel") panels.push(args[0]);
  });
  const walkPath = () => {
    for (let i = 0; i < 1800 && g.path.length; i++) g.tick(FIXED_DT);
    assert.equal(g.path.length, 0);
  };
  const seek = z => {
    assert.equal(g.echoAction("echo:go:" + z), "travel");
    walkPath();
    assert.equal(s.zone, z);
    assert.equal(panels.at(-1), "echo");
    assert.ok(dist(g.p, ECHOES[z]) < 110);
    assert.ok(echoVisible(s));
  };
  const press = key => {
    assert.ok(echoPanel(s).includes('data-action="echo:' + key + '"'), "available option: " + key);
    return g.echoAction("echo:" + key);
  };
  const solve = z => {
    press("begin:" + z);
    for (const i of [[1,2,0], [0,1,1], [0,2], [1,0,2]][z])
      press("tap:" + z + ":" + s.echoes.puzzle[z] + ":" + i);
  };
  return { g, s, seek, panels, walkPath, press, solve };
}

test("Legacy migration, malformed puzzle seeds, one-way trophies and isolated profiles", () => {
  const old = fresh();
  delete old.echoes;
  old.coins = 500;
  assert.ok(needsMigration(JSON.stringify(old)));
  const migrated = parseSave(JSON.stringify(old));
  assert.deepEqual(migrated.echoes, createEchoes());
  assert.equal(migrated.coins, 500);
  assert.deepEqual(sanitizeEchoes({
    step: [2, 2, 2, 3], puzzle: [Infinity, 28, -1, 5], won: [true, 1, {}, false], choice: [5, 9, "0", -3],
  }), { step: [5, 2, 2, 3], puzzle: [0,0,0,0], won: [true, false, false, false], choice: [0,-1,-1,-1] });
  migrated.echoes.won[0] = true;
  assert.deepEqual(fresh().echoes, createEchoes());
});

test("Overland entrance and four encounter anchors are reachable; weather can be awaited without aging crops or bounties", () => {
  const { g, s, panels, walkPath } = fixture({ clock: 59.999 });
  const sign=g.objects.find(o => o.id === "overland");
  assert.equal(sign.home,"zone0");
  g.go(sign);
  walkPath();
  assert.equal(panels.at(-1), "overland");
  for (let z = 0; z < 4; z++) {
    const d = ECHOES[z];
    assert.ok(walk(z, d.x, d.y));
    assert.equal(dist(route(z, spawns[z], d).at(-1), d), 0);
    const { g: r, s: state, walkPath: finish } = fixture({
      zone: z, stage: 11, clock: [59.999, 179.999, 59.999, 239.999][z],
    });
    const before = JSON.stringify([state.clock, state.cottage.plots, state.garden, state.bounties]);
    assert.equal(r.echoAction("echo:go:" + z), "travel");
    assert.equal(JSON.stringify([state.clock, state.cottage.plots, state.garden, state.bounties]), before);
    assert.equal(weatherAt(state).phase, d.phase);
    assert.equal(weatherAt(state).weather, d.weather);
    finish();
    assert.equal(state.echoes.step[z], 1);
  }
  assert.ok(s.clock < 62);
});

test("Quest routing honours story and combat gates and aborts on manual movement", () => {
  const { g, s } = fixture();
  for (const z of [1, 2]) {
    assert.equal(g.echoAction("echo:go:" + z), "cottage");
    assert.ok(!g.target);
  }
  assert.ok(renderEchoes(s).includes('data-action="echo:go:2" disabled'));
  g.echoAction("echo:go:3");
  assert.equal(g.target.id, "bay");
  g.tick(FIXED_DT, { x: 1 });
  assert.ok(!g.target);
  assert.equal(s.zone, 0);
  assert.equal(s.cottage.offset, 0);
  const before = JSON.stringify(s);
  g.echoAction("echo:choose:0:1");
  assert.equal(JSON.stringify(s), before);
  for (const flag of ["arena", "trial", "evoTrial", "ko"]) {
    g[flag] = true;
    assert.equal(g.echoAction("echo:go:3"), undefined);
    assert.equal(JSON.stringify(s), before);
    g[flag] = null;
  }
  const boss = fixture({ zone: 2, stage: 8 });
  assert.equal(boss.g.echoAction("echo:go:3"), undefined);
  assert.equal(boss.g.target, null);
});

test("All four puzzles, both endings, real route chains and idempotent rewards", () => {
  for (let z = 0; z < 4; z++) for (const choice of [0, 1]) {
    const { g, s, seek, solve, press } = fixture({ zone: z === 2 ? 3 : 0, stage: [0,3,9,0][z] });
    seek(z);
    assert.ok(echoPanel(s).includes(ECHOES[z].title));
    solve(z);
    if (z === 3) {
      assert.equal(s.echoes.step[3], 3);
      assert.equal(press("fight:3"), "travel");
      const keeper = g.mobs.find(o => o.nightEcho);
      assert.ok(keeper);
      g.damage(keeper, 1e6);
      assert.equal(s.kills, 0);
      assert.equal(g.queue.length, 0);
    }
    assert.equal(s.echoes.step[z], 4);
    const d = ECHOES[z], coins = s.coins, count = s.cottage.pantry[d.ingredient];
    press("choose:" + z + ":" + choice);
    assert.equal(s.coins, coins + d.coins);
    assert.equal(s.cottage.pantry[d.ingredient], count + 2);
    assert.ok(s.echoes.won[z]);
    assert.ok(!g.objects.some(o => o.id === "echo" + z));
    const after = JSON.stringify(s);
    const recovered = parseSave(after);
    assert.deepEqual(s.echoes, recovered.echoes);
    assert.ok(renderEchoes(recovered).includes(d.endings[choice]));
    g.echoAction("echo:choose:" + z + ":" + (1 - choice));
    assert.equal(JSON.stringify(s), after);
  }
});

test("Mid-puzzle progress survives weather changes and reloads; stale taps and wrong routes cannot skip", () => {
  const { s, g, seek, press } = fixture({ stage: 4, zone: 1 });
  seek(1);
  press("begin:1");
  press("tap:1:0:2");
  g.echoAction("echo:tap:1:0:2");
  assert.equal(s.echoes.puzzle[1], 13);
  press("tap:1:13:2");
  press("tap:1:27:2");
  assert.equal(s.echoes.puzzle[1], 0);
  press("tap:1:0:0");
  s.clock += 240;
  assert.ok(echoVisible(s));
  const reloaded = fixture(parseSave(JSON.stringify(s)));
  reloaded.seek(1);
  reloaded.press("tap:1:11:1");
  reloaded.press("tap:1:24:1");
  assert.equal(reloaded.s.echoes.step[1], 4);
});

test("The keeper telegraphs an undertow, vanishes at dawn and allows rematches without duplicate loot", () => {
  const { s, g, seek, press, solve } = fixture();
  seek(3);
  solve(3);
  press("fight:3");
  assert.equal(g.echoAction("echo:fight:3"), undefined);
  assert.equal(g.mobs.length, 1);
  for (let i = 0; i < 240 && !g.hazards.length; i++) g.tick(FIXED_DT);
  assert.ok(g.hazards.some(h => h.nightEcho && h.delay > 1));
  const coins = s.coins;
  s.clock += 60;
  g.tick(FIXED_DT);
  assert.ok(!g.mobs.length && !g.hazards.length);
  assert.equal(s.coins, coins);
  assert.equal(s.echoes.step[3], 3);
  press("fight:3");
  assert.ok(weatherAt(s).night);
  assert.equal(g.mobs.length, 1);
  assert.equal(s.stage, 0);
});

test("Fresh Lumi sees a telegraphed undertow even with an opening stardrop and can finish without grinding", () => {
  const { s, g, seek, press, solve } = fixture();
  seek(3);
  solve(3);
  press("fight:3");
  const start = s.clock;
  let warning = false;
  for (let i = 0; i < 1200 && s.echoes.step[3] === 3; i++) {
    if (i === 20) g.command("skill");
    g.tick(FIXED_DT, { attack: true });
    if (g.hazards.some(h => h.nightEcho)) warning = true;
  }
  assert.ok(warning);
  assert.ok(s.clock - start > 2);
  assert.ok(!g.ko);
  assert.equal(s.echoes.step[3], 4);
  assert.equal(s.kills, 0);
});

test("Evening follows a different patrol, and a completed umbrella story changes Mira's dawn line", () => {
  const run = clock => {
    const s = Object.assign(fresh(), { stage: 3, clock });
    const lines = [];
    const game = new Game(s, (event, text) => { if (event === "talk") lines.push(text); });
    game.miraIdx = 1;
    game.miraWait = 0;
    game.p.x = 1080;
    game.p.y = 470;
    for (let i = 0; i < 180; i++) game.tick(FIXED_DT);
    assert.ok(walk(0, game.mira.x, game.mira.y));
    return { s, game, lines };
  };
  const day = run(0), night = run(180);
  assert.ok(dist(day.game.mira, night.game.mira) > 30);
  const { s, game, lines } = day;
  s.echoes = sanitizeEchoes({ won: [true], choice: [1] });
  Object.assign(game.p, { x: game.mira.x, y: game.mira.y });
  game.interact(game.mira);
  assert.match(lines[0][0][1], /小伞/);
});
