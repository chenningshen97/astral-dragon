import test from "node:test";
import assert from "node:assert/strict";
import { SUITS, OUTFITS, normalizeOutfit, prepareOutfit, costumeSheet } from "../js/wardrobe.js";
import { fresh, parseSave, stats } from "../js/story.js";
import { prepareLumi, drawLumiCell } from "../js/rig.js";
import { WingRig } from "../js/wings.js";

test("衣橱 · 四个部位可混搭，旧档和异常值恢复原装，不改变装备与战斗数值", () => {
  const s = fresh(), before = stats(s), gear = structuredClone(s.gear);
  delete s.life;
  assert.deepEqual(parseSave(JSON.stringify(s)).life.outfit, {hair:0,dress:0,wings:0,weapon:0});
  s.life = {outfit:{hair:2,dress:-1,wings:14,weapon:"1",atk:9999}};
  assert.deepEqual(parseSave(JSON.stringify(s)).life.outfit, {hair:2,dress:0,wings:0,weapon:0});
  assert.deepEqual(SUITS.slice(3,5), ["锦鲤迎春","青瓷映雪"]);
  for (const options of Object.values(OUTFITS)) {
    assert.equal(options.length,SUITS.length);
    assert.equal(new Set(options.map(x => x.name)).size, options.length);
  }
  for (const hair of OUTFITS.hair.keys()) for (const dress of OUTFITS.dress.keys())
    for (const wings of OUTFITS.wings.keys()) for (const weapon of OUTFITS.weapon.keys()) {
      const outfit = {hair,dress,wings,weapon};
      s.life.outfit = normalizeOutfit(outfit);
      assert.deepEqual(s.life.outfit, outfit);
      assert.deepEqual(stats(s), before);
      assert.deepEqual(s.gear, gear);
    }
  assert.deepEqual(parseSave(JSON.stringify(s)).life.outfit, s.life.outfit);
});

test("衣橱 · 预烘焙三张动作图集，剑装独立且收剑隐藏，羽翼切换即时更新骨架", t => {
  const old = { document: globalThis.document, Path2D: globalThis.Path2D };
  t.after(() => {
    for (const [key,value] of Object.entries(old))
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
  });
  const draws = [], empty = () => {};
  let sealed = false, writes = 0;
  const gradient = () => {
    assert.ok(!sealed, "gradient in render loop");
    return { addColorStop: empty };
  };
  const context = canvas => new Proxy({
    canvas, globalAlpha: 1,
    drawImage: img => draws.push(img),
    createLinearGradient: gradient, createRadialGradient: gradient, createConicGradient: gradient,
    getImageData: (x,y,w,h) => {
      assert.ok(!sealed, "pixel read in render loop");
      return {data: new Uint8ClampedArray(w*h*4)};
    },
    putImageData: () => writes++,
  }, {get:(obj,key) => obj[key] ?? empty});
  globalThis.Path2D = class { constructor() { assert.ok(!sealed, "path in render loop"); } };
  globalThis.document = { createElement(tag) {
    assert.equal(tag, "canvas");
    assert.ok(!sealed, "canvas in render loop");
    const cv = {getContext: () => context(cv)};
    return cv;
  }};
  const assets = {lumi:{width:64,height:64},combat:{width:64,height:64},follow:{width:64,height:64}};
  prepareLumi(assets);
  prepareOutfit(assets,normalizeOutfit());
  assert.equal(writes,0);
  const suit = {hair:2,dress:1,wings:2,weapon:0};
  prepareOutfit(assets,suit);
  for (const [sheet,img] of Object.entries(assets)) {
    assert.notEqual(costumeSheet(sheet,img,suit),img);
    assert.equal(costumeSheet(sheet,img,normalizeOutfit()),img);
  }
  assert.equal(writes,3);
  // The former base-3 signature would alias hair:3 with dress:1.
  const dressOnly=normalizeOutfit({dress:1});
  prepareOutfit(assets,dressOnly);
  assert.equal(costumeSheet("lumi",assets.lumi,normalizeOutfit({hair:3})),assets.lumi);
  for (const id of [3,4]) {
    Object.assign(suit,{hair:id,dress:id,wings:id});
    prepareOutfit(assets,suit);
    for (const [sheet,img] of Object.entries(assets))
      assert.notEqual(costumeSheet(sheet,img,suit),img);
  }
  assert.equal(writes,12);
  sealed = true;
  const c = context(null), rig = new WingRig(), blades = new Set(), shapes = [];
  rig.update({vx:0,vy:0}, {row:"front",squashY:1,face:1}, "Idle", 1/120, 0, 1);
  for (const id of [0,1,2,3,4,0]) {
    suit.weapon = id;
    prepareOutfit(assets,suit);
    const atlas = costumeSheet("lumi",assets.lumi,suit);
    for (const drawn of [0,1]) {
      draws.length = 0;
      drawLumiCell(c,atlas,"lumi",5,false,"night",{drawn},false,id);
      const edges = draws.filter(tex => tex !== atlas);
      assert.equal(edges.length,drawn);
      if (drawn) blades.add(edges[0]);
    }
    rig.draw(c,1,false,false,.1,-1,id);
    assert.ok(rig.left.joints.every(Number.isFinite));
    shapes.push([...rig.left.joints]);
  }
  assert.equal(writes,12);
  assert.equal(blades.size,5);
  assert.notDeepEqual(shapes[0],shapes[1]);
  assert.notDeepEqual(shapes[1],shapes[2]);
  assert.notDeepEqual(shapes[2],shapes[3]);
  assert.notDeepEqual(shapes[3],shapes[4]);
  assert.deepEqual(shapes[0],shapes[5]);
});
