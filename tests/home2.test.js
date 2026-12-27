import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave} from "../js/story.js";
import {cottageAction,cropStage,ALL_CROPS,PRODUCTS,ALL_RECIPES,jobStatus} from "../js/cottage.js";
import {jobs,specialties} from "../js/homeCatalog2.js";
import {pieces,ROOMS,craft} from "../js/decor.js";
import {cropIcon} from "../js/harvest.js";
import {stageProps} from "../js/decorArt.js";
import {locations,makeSites,walkable,route,proximity,relocate} from "../js/estateMap.js";
import {EstateCub} from "../js/estateLife.js";
import {rollGear} from "../js/gear.js";
import {exhibit,land} from "../js/homeVisits2.js";

const saved=s=>parseSave(JSON.stringify(s));
const t=1700000100000;
test("Old homes retain their plots, furniture and kitchen. New counters never advance on load.",()=>{
  const old=fresh();
  assert.ok(cottageAction(old,"plant:2:mint",t).ok);
  delete old.cottage.ranch;
  delete old.sky;
  delete old.decor.arms;
  for(const name of ROOMS.slice(5))delete old.decor.rooms[name];
  const copy=saved(old);
  assert.deepEqual(copy.cottage.ranch,fresh().cottage.ranch);
  assert.deepEqual(copy.cottage.pantry,old.cottage.pantry);
  assert.deepEqual(copy.cottage.plots,old.cottage.plots);
  assert.deepEqual(copy.cottage.layout,old.cottage.layout);
  assert.deepEqual(copy.decor.arms,["","",""]);
  assert.equal(Object.keys(copy.decor.rooms).length,11);
  assert.equal(copy.sky.awards.length,150);
});

test("All 30 seeds have a four-stage lifetime and can be harvested, saved and sold independently",()=>{
  let s=fresh();
  assert.equal(ALL_CROPS.length,30);
  assert.equal(new Set(PRODUCTS.map(a=>cropIcon(a.id))).size,32);
  for(const a of ALL_CROPS){
    const first=s.cottage.pantry[a.id]??0;
    assert.ok(cottageAction(s,"plant:8:"+a.id,t).ok,a.id);
    assert.ok(cottageAction(s,"water:8",t).ok);
    s=saved(s);
    const p=s.cottage.plots[8];
    assert.equal(p.readyAt,t+a.seconds*1000*2/3);
    assert.deepEqual([0,.35,.75,1].map(u=>cropStage(p,t+(p.readyAt-t)*u)),[0,1,2,3]);
    assert.equal(cottageAction(s,"harvest:8",p.readyAt-1).ok,false);
    assert.ok(cottageAction(s,"harvest:8",p.readyAt).ok);
    assert.equal(saved(s).cottage.pantry[a.id],first+2);
    const coins=s.coins;
    assert.ok(cottageAction(s,"sellall:"+a.id,p.readyAt).ok);
    assert.equal(s.coins,coins+(first+2)*a.price);
    assert.equal(saved(s).cottage.pantry[a.id],0);
  }
});
test("Real-time ranch work spends feed once and trees set their next deadline after picking",()=>{
  let s=fresh();
  for(const [id,job] of Object.entries(jobs)){
    const cmd="ranch:"+id,before=s.cottage.pantry[job.need];
    assert.ok(cottageAction(s,cmd,t).ok);
    s=saved(s);
    const at=s.cottage.ranch.schedule[id];
    assert.equal(at,t+job.seconds*1000);
    assert.equal(jobStatus(s.cottage,id,at-1)[1],null);
    assert.equal(cottageAction(s,cmd,at-1).ok,false);
    if(job.need)assert.equal(s.cottage.pantry[job.need],before-job.cost);
    assert.ok(cottageAction(s,cmd,at).ok);
    assert.equal(cottageAction(s,cmd,at).ok,false);
    assert.equal(s.cottage.pantry[job.item],job.amount);
    assert.equal(s.cottage.ranch.schedule[id],job.tree?at+job.seconds*1000:undefined);
  }
  const before=JSON.stringify(s);
  for(const id of ["ranch:__proto__","ranch:lemon","ranch:hive:0","wheel:0","helper"]){
    assert.equal(cottageAction(s,id,t).ok,false);
    assert.equal(JSON.stringify(s),before);
  }
});
test("Ten new recipes reject missing ingredients with no debit and consume the listed goods together",()=>{
  assert.equal(ALL_RECIPES.length,17);
  for(const a of specialties){
    const s=fresh(),cmd="cook:"+a.id,before=JSON.stringify(s);
    assert.equal(cottageAction(s,cmd,t).ok,false);
    assert.equal(JSON.stringify(s),before);
    Object.assign(s.cottage.pantry,a.needs);
    const stock=a.output==="potions"?s:s.companion.gifts;
    const n=stock[a.output];
    assert.ok(cottageAction(s,cmd,t).ok,a.id);
    assert.equal(stock[a.output],n+1);
    for(const id of Object.keys(a.needs))assert.equal(s.cottage.pantry[id],0);
  }
});
test("Waterwheel and Nian are alternatives. The cub walks to the plot before watering it and respects a queued job.",()=>{
  const s=fresh(),now=Date.now();
  s.nian.wins=1;s.nian.follow=true;
  for(const cmd of ["plant:0:rice","wheel","plant:1:oat","helper","plant:2:lemon"])
    assert.ok(cottageAction(s,cmd,now).ok);
  assert.deepEqual(s.cottage.plots.slice(0,3).map(v=>v.watered),[true,true,false]);
  assert.equal(s.cottage.ranch.irrigation,false);
  let updates=0;
  const e={s,p:{x:450,y:478,vx:0,vy:0},careRewards:{},area:"farm",sky:{weather:"clear"},list:makeSites("farm",s),
    orders:[{}],picker:{hidden:true},fx:{work(){updates++;}},commit(){},updateInfo(){},t:0};
  const cub=new EstateCub(e);
  const tick=frames=>{for(let n=0;n<frames;n++){e.t+=1/120;cub.tick(e,1/120);}};
  tick(480);
  assert.equal(updates,0);
  e.orders.length=0;
  tick(12);
  assert.equal(s.cottage.plots[2].watered,false);
  tick(960);
  assert.equal(s.cottage.plots[2].watered,true);
  assert.equal(updates,1);
  tick(480);
  assert.equal(updates,1);
});
test("All eleven home areas and four residents have reachable interaction points and a way out",()=>{
  const s=fresh();s.sky.saga.bond.fill(65);s.sky.saga.house.fill(true);
  let residents=0;
  for(const area of ROOMS){
    const list=makeSites(area,saved(s)),[x,y]=locations[area].spawn;
    assert.ok(walkable(area,list,x,y));
    const inside=!["glass","springhouse","pasture","pier"].includes(area);
    assert.equal(list.some(v=>v.id==="stairs"),inside);
    assert.ok(list.some(v=>v.id===(inside&&area!=="room"?"to:room":"to:field")));
    for(const o of list){
      if(o.id.startsWith("guest:"))residents++;
      assert.ok(walkable(area,list,o.ax,o.ay),area+" "+o.id);
      const p=route(area,list,{x,y},o.ax,o.ay)[0]||{x,y};
      assert.ok(proximity(o,p.x,p.y)<=60,area+" "+o.id);
    }
  }
  assert.equal(residents,4);
});
test("All 96 themed objects can leave storage, appear once on stage and survive a round trip",()=>{
  assert.equal(pieces.length,105);
  assert.equal(new Set(pieces.map(a=>a.id)).size,105);
  for(const it of pieces.slice(9)){
    const s=fresh();
    s.coins=999;
    assert.equal(craft(s,it.id,true),"");
    assert.ok(relocate(s,{id:it.id,x:291,y:456,area:"glass",turn:1}),it.id);
    assert.equal(stageProps(saved(s),"glass").filter(p=>p.id===it.id).length,1);
  }
});
test("Only owned weapons may be displayed. An exhibit is neither a copy nor an inventory move.",()=>{
  const s=fresh(),it=rollGear(s,{slot:"weapon",rarity:4});
  const boot=rollGear(s,{slot:"boots"});
  s.gear.bag.push(it,boot);
  const before=JSON.stringify(s.gear);
  assert.equal(exhibit(s,0,boot.id),false);
  assert.equal(exhibit(s,-1,it.id),false);
  assert.ok(exhibit(s,2,it.id));
  assert.ok(exhibit(s,0,it.id));
  assert.deepEqual(saved(s).decor.arms,[it.id,"",""]);
  assert.ok(exhibit(s,0,""));
  assert.equal(JSON.stringify(s.gear),before);
});
test("The home pier uses the same skill window as the coast and pays out exactly once",()=>{
  const s=fresh(),before=s.coins;
  const e={s,line:{start:0,spot:0,o:{x:148,y:304}},t:0,say(){},commit(){},find(){return {};},room:{rig:{triggerGesture(){}}}};
  const line=e.line;
  land(e);assert.equal(s.coins,before);
  e.line=line;e.t=Math.PI/4.1;
  land(e);land(e);
  assert.equal(s.coins,before+55);
  assert.equal(s.fish[4],1);
  assert.equal(saved(s).cottage.ranch.catches,1);
});
