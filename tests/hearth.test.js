import test from "node:test";
import assert from "node:assert/strict";
import { fresh, parseSave } from "../js/story.js";
import { Hearth, homeReady, roomButtons, hearthHtml } from "../js/hearth.js";
import { CROPS, RECIPES, FURNITURE, ANCHORS, cottageAction } from "../js/cottage.js";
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

test("A facility opens with a single canvas, back and photo controls, without a navigation strip", () => {
  assert.equal(hearthHtml.match(/<canvas/g).length,1);
  assert.match(hearthHtml,/data-action="home:back"/);
  assert.match(hearthHtml,/data-action="photo"/);
  assert.doesNotMatch(hearthHtml,/hearth-tabs|data-action="(close|home:tab:)/);
  for(const id of [...FURNITURE.map(f=>f.id),...eggStages,"water","mix","read","sleep","hold","yawn"]) {
    const svg=itemIcon(id);
    const [x,y,w,h]=svg.match(/viewBox="([\d ]+)"/)[1].split(" ").map(Number);
    assert.ok(w>0 && h>0 && x+w<=1254 && y+h<=1254,id);
  }
});

// Exercise the same constructor, action dispatch and redraw as a scene interaction.
// Stub only the DOM/canvas surfaces, leaving the real save and commands in place.
function openFacility(t,s) {
  for (const key of ["Image","document","devicePixelRatio"]) {
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    t.after(()=>old ? Object.defineProperty(globalThis,key,old) : delete globalThis[key]);
  }
  globalThis.Image=class { naturalWidth=1536; };
  globalThis.document={activeElement:null,createElement:()=>({
    getContext:()=>new Proxy({},{get:()=>()=>{}}),
  })};
  globalThis.devicePixelRatio=2;
  return tab=>{
    const nodes={};
    let saves=0, paints=0;
    const root={querySelector:q=>nodes[q]??={
      dataset:{},scrollTop:0,clientWidth:450,contains:()=>false,setAttribute(){},
      getContext:()=>({setTransform(){},drawImage(){paints++}}),
    }};
    const h=new Hearth(root,s,null,false,true,()=>saves++,tab);
    return {h,nodes,saves:()=>saves,paints:()=>paints};
  };
}

test("Each close-up has its own title and rejects navigation and remote farming", t=>{
  const s=fresh(), open=openFacility(t,s);
  const before=JSON.stringify(s), names=new Set();
  for (const tab of ["room","decor","dragon","kitchen","closet","tank","mail","wild","echoes","market"]) {
    const {h,nodes,saves}=open(tab);
    assert.equal(nodes[".hearth"].dataset.facility,tab);
    names.add(nodes["#home-title"].textContent);
    const html=h.page.innerHTML+nodes["#home-items"].innerHTML;
    assert.ok(h.page.innerHTML.length,tab);
    assert.doesNotMatch(html,/home:(tab|plant|water|harvest|seed|garden|kitchen)|terrace:(seed|plant|water|press|replace)/);
    for (const cmd of ["tab:farm","tab:flowers","tab:dragon","seed:berry","plant:1:berry","garden","kitchen"]) h.act(cmd);
    h.terrace("plant:1:0");
    if (tab!=="market") h.act("sellall:berry");
    if (tab!=="kitchen") h.act("cook:jam");
    if (tab!=="dragon") h.act("warm");
    assert.equal(h.tab,tab);
    assert.equal(saves(),0);
  }
  assert.equal(names.size,10);
  assert.equal(JSON.stringify(s),before);
});

test("Room mementos and props only animate or speak, even the desk, planter and globe",t=>{
  const s=fresh();
  s.cottage.layout=FURNITURE.map(f=>f.id);
  const {h,saves}=openFacility(t,s)("room");
  for (const item of FURNITURE) {
    h.act("use:"+item.id);
    assert.ok(h.tip.textContent);
    assert.equal(h.tab,"room");
  }
  h.act("trophy:0");
  assert.match(h.tip.textContent,/小镇西广场/);
  assert.equal(saves(),0);
});

test("The harvest counter shows stock, price per piece and income, without repainting an idle cover",t=>{
  const s=fresh(), funds=s.coins;
  s.cottage.pantry.melon=3;
  const {h,saves,paints,nodes}=openFacility(t,s)("market");
  for(const crop of CROPS) {
    assert.ok(h.page.innerHTML.includes("home:sell:"+crop.id+'"'));
    assert.ok(h.page.innerHTML.includes("home:sellall:"+crop.id+'"'));
  }
  assert.equal(h.page.innerHTML.match(/class="crop-icon"/g).length,9);
  assert.equal(nodes["#home-items"].innerHTML,"");
  h.tick(.016);
  h.tick(.016);
  assert.equal(paints(),1);
  assert.match(h.page.innerHTML,/西瓜 ×3[\s\S]+每份 9 金 · 共 27 金/);
  h.act("sell:melon");
  assert.equal(s.coins,funds+9);
  assert.match(h.page.innerHTML,/西瓜 ×2/);
  h.act("sellall:melon");
  assert.equal(s.coins,funds+27);
  assert.equal(nodes["#home-coins"].textContent,s.coins);
  assert.equal(s.cottage.pantry.berry,2);
  assert.match(h.page.innerHTML,/home:sellall:melon"[^>]*disabled/);
  h.act("sellall:melon");
  assert.equal(saves(),2);
});

test("All seven dishes use the kitchen pantry, and the hatchling can eat all nine crops",t=>{
  const s=fresh(), open=openFacility(t,s);
  s.cottage.pantry.melon=2;
  const {h,saves}=open("kitchen");
  for(const r of RECIPES) assert.ok(h.page.innerHTML.includes("home:cook:"+r.id+'"'));
  assert.equal(h.page.innerHTML.match(/home:cook:/g).length,7);
  h.act("cook:juice");
  assert.equal(saves(),1);
  assert.equal(s.cottage.pantry.melon,1);
  assert.match(h.page.innerHTML,/home:cook:juice"[^>]*disabled/);
  s.cottage.dragon.level=1;
  const nest=open("dragon").h;
  assert.equal(nest.page.innerHTML.match(/home:feed:/g).length,9);
  nest.act("feed:melon");
  assert.equal(s.cottage.pantry.melon,0);
  assert.equal(s.cottage.dragon.feeds,1);
});

test("The aquarium and mailbox accept their own commands only",t=>{
  const s=fresh(), open=openFacility(t,s);
  s.fish[1]=1;
  const tank=open("tank");
  tank.h.terrace("open:welcome");
  assert.equal(tank.saves(),0);
  tank.h.terrace("stock:1");
  tank.h.terrace("feed");
  assert.equal(tank.saves(),2);
  assert.equal(s.life.terrace.meals,1);
  const mail=open("mail"), n=s.cottage.pantry.berry;
  mail.h.terrace("take:1");
  assert.equal(mail.saves(),0);
  mail.h.terrace("open:welcome");
  mail.h.terrace("claim:welcome");
  assert.equal(s.cottage.pantry.berry,n+3);
  mail.h.terrace("back");
  assert.equal(mail.saves(),3);
  assert.equal(mail.h.tab,"mail");
});

test("新春衣橱 · 实际四面试穿、两套切换、保存旧搭配与换装印章",t=>{
  const s=fresh(),{h,saves}=openFacility(t,s)("closet");
  const initial={...s.life.outfit};
  assert.match(h.page.innerHTML,/锦鲤迎春/);
  assert.match(h.page.innerHTML,/青瓷映雪/);
  const icons=Array.from(h.page.innerHTML.matchAll(/<linearGradient id="(look-\w+)"/g),m=>m[1]);
  assert.equal(icons.length,20);
  assert.equal(new Set(icons).size,20);
  h.act("suit:3");
  assert.deepEqual(s.life.outfit,{hair:3,dress:3,wings:3,weapon:3});
  for (const [row,face] of [["side",1],["back",1],["side",-1],["front",1]]) {
    h.act("turn");
    assert.equal(h.room.rig.sprite.row,row);
    assert.equal(h.room.opts.face,face);
  }
  h.act("suit:4");
  h.act("wear:wings:3");
  h.act("wear:weapon:5");
  assert.equal(saves(),3);
  assert.deepEqual(s.life.outfit,{hair:4,dress:4,wings:3,weapon:4});
  assert.deepEqual(s.spring.prior,initial);
  assert.equal(s.spring.dressed,true);
  const decoded=parseSave(JSON.stringify(s));
  assert.deepEqual(decoded.life.outfit,s.life.outfit);
  assert.deepEqual(decoded.spring.prior,initial);
  assert.equal(decoded.spring.dressed,true);
});

test("新春衣橱 · 分开搭齐也可获得换装印章",t=>{
  const s=fresh(),{h}=openFacility(t,s)("closet");
  for(const part of ["hair","dress","weapon"]) h.act("wear:"+part+":4");
  assert.equal(s.spring.dressed,false);
  h.act("wear:wings:4");
  assert.equal(s.spring.dressed,true);
  assert.deepEqual(s.spring.prior,{hair:4,dress:4,wings:0,weapon:4});
});
