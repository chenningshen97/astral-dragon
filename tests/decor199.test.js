import test from "node:test";
import assert from "node:assert/strict";
import { fresh, parseSave } from "../js/story.js";
import { WINGS, decorState, setFinish, setFrame, putAway, craft, pieces } from "../js/decor.js";
import { makeSites, locations, route, walkable, proximity, relocate, freeSpot } from "../js/estateMap.js";
import { stageProps } from "../js/decorArt.js";
import { Fireside } from "../js/estateLife.js";

const roundTrip=s=>parseSave(JSON.stringify(s));
const placement=(area,id="chair",turn=0,x=386,y=350)=>({area,id,x,y,turn});

test("Old cottages gain independent rooms without altering owned furnishings, food, or coins",()=>{
  const s=fresh();
  delete s.decor;
  const next=roundTrip(s);
  assert.deepEqual(next.decor,decorState());
  assert.deepEqual(next.cottage,s.cottage);
  assert.equal(next.coins,s.coins);
  for(const area of WINGS)assert.ok(setFinish(next,area,"floor",WINGS.indexOf(area)));
  assert.ok(setFinish(next,"room","shade",3));
  assert.ok(setFinish(next,"bedroom","mat",2));
  assert.equal(setFinish(next,"bedroom","mat",3),false);
  assert.equal(setFinish(next,"room","__proto__",0),false);
  assert.equal(setFinish(next,"farm","floor",1),false);
  assert.deepEqual(roundTrip(next).decor,next.decor);
  assert.deepEqual(WINGS.map(a=>next.decor.rooms[a].floor),[0,1,2,3,4]);
});

test("Furniture recipes use exactly one payment and keep old ownership across rooms",()=>{
  const s=fresh();
  s.coins=0;
  for(const p of pieces.filter(o=>o.recipe)){
    const [item,n]=p.recipe;
    s.cottage.pantry[item]=n-1;
    assert.ok(craft(s,p.id));
    assert.ok(craft(s,p.id,true));
    assert.equal(s.cottage.pantry[item],n-1);
    assert.equal(s.cottage.owned.includes(p.id),false);
    s.cottage.pantry[item]=n;s.coins=p.price;
    const buy=p.index%2===0;
    assert.equal(craft(s,p.id,buy),"");
    assert.ok(craft(s,p.id,!buy));
    assert.equal(s.coins,buy?0:p.price);
    assert.equal(s.cottage.pantry[item],buy?n:0);
    s.coins=0;
  }
  assert.equal(roundTrip(s).cottage.owned.length,pieces.length);
});

for(const area of WINGS)test(area+" · each painted room and each usable furnishing is reachable",()=>{
  const s=fresh();s.nian.wins=1;
  assert.ok(relocate(s,placement(area)));
  assert.ok(relocate(s,placement(area,"chair",3)));
  const copy=roundTrip(s);
  assert.equal(copy.cottage.layout.includes("chair"),false);
  assert.deepEqual(copy.decor.placed,[placement(area,"chair",3)]);
  const list=makeSites(area,copy);
  assert.ok(list.some(o=>o.id==="stairs"));
  assert.ok(list.some(o=>o.id===(area==="room"?"to:field":"to:room")));
  assert.equal(list.filter(o=>o.id==="use:chair").length,1);
  assert.equal(stageProps(copy,area).filter(o=>o.id==="chair").length,1);
  const [x,y]=locations[area].spawn;
  assert.ok(walkable(area,list,x,y));
  for(const o of list){
    assert.ok(walkable(area,list,o.ax,o.ay),o.id);
    const point=route(area,list,{x,y},o.ax,o.ay)[0]||{x,y};
    assert.ok(proximity(o,point.x,point.y)<=60,o.id);
  }
});

test("Reposition, rotate and pack never duplicate furniture or consume an invalid drop",()=>{
  const s=fresh();
  assert.ok(relocate(s,placement("room","shelf",1,106,248)));
  assert.ok(relocate(s,placement("study","shelf",0)));
  assert.equal(makeSites("room",s).some(o=>o.id==="use:shelf"),false);
  const before=JSON.stringify(s);
  for(const p of [placement("study","chair"),placement("study","lamp",1,450,535),
    placement("study","lamp",4),placement("study","desk"),placement("farm"),
    placement("study","shelf",2,30,560),placement("room","shelf",1,458,465)]){
    assert.equal(relocate(s,p),false,p.id);
    assert.equal(JSON.stringify(s),before);
  }
  assert.equal(freeSpot("study",makeSites("study",s),placement("study","lamp",2,450,480)),false);
  putAway(s,"shelf");
  assert.equal(makeSites("study",s).some(o=>o.id==="use:shelf"),false);
  assert.ok(s.cottage.owned.includes("shelf"));
  assert.equal(roundTrip(s).decor.placed.length,0);
});

test("Wall prints are room-specific, bounded and reject remote URLs or scriptable formats",()=>{
  const s=fresh();
  const photo="data:image/webp;base64,UklGRi4AAABXRUJQ";
  assert.ok(setFrame(s,"study",photo));
  for(const bad of ["https://example.org/one.jpg","data:image/svg+xml;base64,AAAAAAAAAAAA",photo+"\"",photo.repeat(4100)]) {
    assert.equal(setFrame(s,"room",bad),false);
    s.decor.rooms.room.frame=bad;
    assert.equal(roundTrip(s).decor.rooms.room.frame,"");
  }
  assert.equal(setFrame(s,"farm",photo),false);
  assert.equal(roundTrip(s).decor.rooms.study.frame,photo);
  assert.ok(setFrame(s,"study",""));
  assert.equal(roundTrip(s).decor.rooms.study.frame,"");
});

test("Malformed decor entries do not pollute the floor or the inventory",()=>{
  const p=placement("bedroom","shelf",1);
  const s=fresh();
  s.decor={rooms:{study:{wall:-4,floor:"c",curtain:9,light:1}},nest:{shade:11},placed:[
    null,{...p,id:"__proto__"},{...p,area:"farm"},{...p,x:51},p,{...p,turn:0}
  ]};
  const result=roundTrip(s).decor;
  assert.deepEqual(result.placed,[p]);
  assert.deepEqual(result.rooms.study,{wall:0,floor:0,curtain:0,light:1,frame:""});
  assert.equal(result.nest.shade,0);
});

test("Bedroom offers a permanent resting place before purchasing the portable bed",()=>{
  const s=fresh(),pose=new Fireside();
  const bed=makeSites("bedroom",s).find(o=>o.id==="rest:canopy");
  pose.start({say(){}},bed);
  assert.equal(pose.pose,"sleep");
  pose.leave();
  assert.equal(pose.prop,null);
});
