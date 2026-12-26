import test from "node:test";
import assert from "node:assert/strict";
import { fresh, parseSave } from "../js/story.js";
import { homeReady, roomButtons, hearthHtml } from "../js/hearth.js";
import { FURNITURE, ANCHORS, cottageAction } from "../js/cottage.js";
import { spots, itemIcon, eggStages } from "../js/room.js";

test("The house marker follows real-world crop and egg deadlines without claiming anything", () => {
  const s=fresh(), now=103000;
  assert.equal(homeReady(),false);
  assert.equal(homeReady(s.cottage,now),false);
  assert.ok(cottageAction(s,"warm",now).ok);
  assert.ok(cottageAction(s,"plant:1:berry",now).ok);
  assert.ok(cottageAction(s,"water:1",now).ok);
  const saved=JSON.stringify(s);
  const c=parseSave(saved).cottage;
  assert.equal(homeReady(c,now+23999),false);
  assert.equal(homeReady(c,now+24000),true);
  assert.deepEqual(c,s.cottage);
  assert.ok(cottageAction(s,"harvest:1",now+24000).ok);
  assert.equal(homeReady(s.cottage,now+114999),false);
  assert.equal(homeReady(s.cottage,now+115000),true);
  assert.ok(cottageAction(s,"hatch",now+115000).ok);
  assert.equal(homeReady(s.cottage,now+115001),false);
});

test("Interactive furniture follows placement, storage and guests; placement hides other targets", () => {
  const s=fresh(), c=s.cottage;
  const buttons=()=>roomButtons(c,"");
  assert.match(buttons(),/home:use:shelf/);
  assert.match(buttons(),/home:poke/);
  assert.doesNotMatch(buttons(),/home:visit|home:use:desk/);
  assert.ok(cottageAction(s,"buy:desk").ok);
  assert.doesNotMatch(buttons(),/home:use:desk/);
  assert.ok(cottageAction(s,"place:desk:5").ok);
  assert.match(buttons(),/home:use:desk/);
  assert.ok(cottageAction(s,"store:desk").ok);
  assert.doesNotMatch(buttons(),/home:use:desk/);
  c.guest=0;
  assert.match(buttons(),/home:visit/);
  const edit=roomButtons(c,"shelf");
  assert.doesNotMatch(edit,/home:(visit|use|poke|tab)/);
  assert.equal(spots.length,ANCHORS.length);
  assert.equal(edit.match(/home:place:shelf:/g).length,spots.length);
  for(const name of ANCHORS) assert.ok(edit.includes(name));
});

test("The five tabs and atlas art are available without starting a second rendering loop", () => {
  for(const id of ["room","decor","farm","dragon","echoes"])
    assert.ok(hearthHtml.includes('data-action="home:tab:'+id+'"'));
  for(const id of [...FURNITURE.map(f=>f.id),...eggStages,"water","mix","read","sleep","hold","yawn"]) {
    const svg=itemIcon(id);
    const [x,y,w,h]=svg.match(/viewBox="([\d ]+)"/)[1].split(" ").map(Number);
    assert.ok(w>0 && h>0 && x+w<=1254 && y+h<=1254,id);
  }
});
