import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {WEAPONS} from "../js/arsenal.js";
import {Game} from "../js/engine.js";
import {fresh} from "../js/story.js";
import {journeyHud} from "../js/shanhai.js";

const source = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const css = source("js/desktop.css");

test("试剑、冒险与首页共用桌面布局，回镇时头像仍对齐安全区", () => {
  for (const entry of ["battle", "play", "index"]) {
    const html = source(entry + ".html");
    assert.match(html, /href="\.\/bell\.css[^]*href="\.\/js\/desktop\.css/);
    const hud = html.match(/<main id="hud">([^]*?)<\/main>/)[1];
    assert.match(hud, /id="top"[^]*id="hero"[^]*id="armed"[^]*id="menu"[^]*id="pad"/);
    assert.equal((hud.match(/class="action art evo-btn"/g) || []).length, 4);
  }
  assert.match(css, /#hud #top #hero\s*\{[^}]*top:\s*var\(--top\)/);
  assert.doesNotMatch(css, /--dock-y:\s*clamp/);
});

test("窄窗口和已解锁的技能都能让换武栏独占上行，提示框也要留出高度", () => {
  assert.match(css, /#armed\s*\{[^}]*grid-area:\s*var\(--weapon-area,\s*2\s*\/\s*2\)/);
  const rows = [...css.matchAll(/@media\s*\(max-width:(\d+)px\)\s*\{\s*(body[^{]*)\{[^}]*--weapon-area:\s*1\s*\/\s*1\s*\/\s*2\s*\/\s*-1;\s*--weapon-space:(\d+)px/g)];
  const narrow = rows.find(m => m[2].trim() === "body");
  const extra = rows.find(m => m[2].includes(".evo-btn:not([hidden])"));
  assert.ok(narrow && +narrow[1] >= 1211);
  assert.ok(extra && +extra[1] >= 1758);
  for (const rule of [narrow,extra]) assert.ok(+rule[3] >= 41 + 21 + 4); // bar, caption, gap
  for (const id of ["use","toast"]) {
    assert.match(css, new RegExp("#"+id+"\\s*\\{[^}]*bottom:[^}]*var\\(--weapon-space,"));
  }
});

test("试剑中切换巨剑后退回探索，六个按钮恢复存档中的选中武器", t => {
  const original = globalThis.document;
  t.after(() => {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  });
  const nodes = {armed:{dataset:{}}, trailBar:{}, trek:{}};
  globalThis.document = {
    getElementById:id => nodes[id],
    body:{classList:{toggle(){}}},
  };
  const story = new Game(fresh());
  const training = new Game(fresh());
  training.spar("dummy");
  assert.ok(training.command("weapon5"));
  for (const game of [story, training, story]) {
    journeyHud(game, !!game.arena);
    assert.ok(!nodes.armed.hidden);
    assert.equal(!!nodes.trailBar.hidden, !!game.arena);
    const buttons = [...nodes.armed.innerHTML.matchAll(/data-action="weapon199:(\d+)"[^>]*aria-pressed="(true|false)"/g)];
    assert.deepEqual(buttons.map(m => +m[1]), WEAPONS.map((_,i) => i));
    assert.deepEqual(buttons.filter(m => m[2] === "true").map(m => +m[1]), [game.arena ? 5 : 0]);
  }
});
