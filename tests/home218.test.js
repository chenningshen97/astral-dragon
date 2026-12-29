import test from "node:test";
import assert from "node:assert/strict";
import {fresh,parseSave} from "../js/story.js";
import {cottageAction} from "../js/cottage.js";
import {FIXED_DT} from "../js/perf.js";
import {locations,makeSites,proximity,route,walkable} from "../js/estateMap.js";
import {spiritAction} from "../js/spirits217.js";
import {bedCosts,refuge218,moveBed,upgradeBed,dishes218,feedDish,mealBonus,caller218,welcomeGuest} from "../js/homeNest218.js";
import {refreshPark,tickPark,toss218,syncVisitor} from "../js/homePark218.js";
import {wireGrip,gripKeys} from "../js/homeGrip218.js";
import {Estate} from "../js/estate.js";

const load=s=>parseSave(JSON.stringify(s));
const noop=()=>{};
test("Home · seed new fields on a pre-218 slot without mutating the old copy or trusting invalid placements",()=>{
  const source=fresh();delete source.cottage.refuge;
  source.meals=4;source.fish[2]=8;
  const s=load(source);
  assert.equal(source.cottage.refuge,undefined);
  assert.deepEqual(s.cottage.refuge,refuge218());
  assert.deepEqual(s.fish,source.fish);
  s.cottage.refuge={beds:[{x:2,y:null,level:99,turn:-3}],dishes:[-3,7,Infinity,100],visits:-1};
  assert.deepEqual(load(s).cottage.refuge,{...refuge218(),dishes:[0,7,0,0]});
});
test("Home · fish cookery spends only accepted pantry ingredients, never an album fish",()=>{
  const s=fresh();
  for(const [i,d] of dishes218.entries()){
    const cmd="feast:"+i;
    s.cottage.pantry[d.crop]=0;s.meals=d.fish;s.fish[i]=1;
    assert.equal(cottageAction(s,cmd).ok,false);
    assert.equal(s.meals,d.fish);
    s.cottage.pantry[d.crop]=1;s.meals=0;
    assert.equal(cottageAction(s,cmd).ok,false);
    assert.equal(s.cottage.pantry[d.crop],1);
    s.meals=d.fish;
    assert.equal(cottageAction(s,cmd).ok,true);
    assert.equal(s.cottage.pantry[d.crop],0);
    assert.equal(s.meals,0);
    assert.equal(s.fish[i],1);
    assert.equal(s.cottage.refuge.dishes[i],1);
    assert.equal(feedDish(s,i,i),""); // unowned
    const v=s.spirits.pack[i];v.owned=true;v.xp=52;
    assert.ok(mealBonus(s,i,i)>mealBonus(s,(i+1)%4,i));
    assert.ok(feedDish(s,i,i));
    assert.equal(v.xp,52+d.bonus+6);
    assert.equal(feedDish(s,i,i),"");
  }
  assert.equal(s.cottage.refuge.recipes,15);
  s.cottage.refuge.dishes[0]=1;s.spirits.pack[0].xp=300;
  assert.equal(feedDish(s,0,0),"");
  assert.equal(load(s).cottage.refuge.dishes[0],1);
  assert.equal(cottageAction(s,"feast:0:oops").ok,false);
});
test("Home · owned beds can be moved, turned and upgraded independently, without blocking doors",()=>{
  const s=fresh(),q=s.cottage.refuge;
  assert.equal(upgradeBed(s,0),"");
  assert.ok(spiritAction(s,0,"pact"));
  s.coins=0;
  assert.equal(upgradeBed(s,0),"");
  assert.equal(moveBed(s,0,314,280,1),false);
  s.coins=bedCosts.reduce((a,b)=>a+b,0);
  for(let j=1;j<=3;j++){
    assert.ok(upgradeBed(s,0));
    assert.equal(mealBonus(s,0,0),18+3*j);
  }
  assert.equal(s.coins,0);assert.equal(upgradeBed(s,0),"");
  assert.equal(moveBed(s,0,450,436,0),false);
  assert.equal(moveBed(s,0,670,265,0),false);
  assert.equal(moveBed(s,0,282,314,4),false);
  assert.ok(moveBed(s,0,282,314,3));
  assert.deepEqual(load(s).cottage.refuge,q);
});
test("Home · daily visitors are gated by story and time, with one shared reward each day",()=>{
  const s=fresh();s.stage=8;
  for(let i=0;i<3;i++){
    s.clock=i*240+70;
    assert.equal(caller218(s),i);
    const key=["potions","flowers","ore"][i],old=s[key];
    assert.equal(welcomeGuest(s,(i+1)%3),"");
    assert.ok(welcomeGuest(s,i));assert.equal(s[key],old+1);
    const copy=load(s);assert.ok(welcomeGuest(copy,i));
    assert.equal(copy[key],old+1);
    s.clock=i*240+210;assert.equal(caller218(s),-1);
    assert.equal(welcomeGuest(s,i),"");
  }
  assert.equal(load(s).cottage.refuge.visits,7);
  s.clock=310;s.stage=1;assert.equal(caller218(s),0);
  s.stage=7;s.cottage.guest=0;assert.equal(caller218(s),0);
});
test("Home · every door is reachable, including the garden arch on the north row",()=>{
  const s=fresh();
  for(const zone of ["room","yard","park"]){
    const [x,y]=locations[zone].spawn;
    const list=makeSites(zone,s);
    for(const target of zone==="park"?["returnPark","pavilion"]:["refuge"]){
      const o=list.find(a=>a.id===target);
      assert.ok(walkable(zone,list,o.ax,o.ay));
      const dest=route(zone,list,{x,y},o.ax,o.ay)[0];
      assert.ok(proximity(o,dest.x,dest.y)<=60);
    }
  }
});
test("Home · four distinct residents fetch at 120 Hz, and return to their own nests overnight",()=>{
  const s=fresh();
  for(const v of s.spirits.pack)v.owned=true;
  s.spirits.active=0;
  const e={s,p:{x:460,y:443},room:{rig:{triggerGesture:noop}},stop:noop,commit:noop,say:noop,sky:{}};
  refreshPark(e);assert.equal(e.pack218.length,4);
  toss218(e,713,374);
  const first=e.ball218.pet;
  for(let i=0;i<600&&e.ball218;i++)tickPark(e,FIXED_DT);
  assert.equal(e.ball218,null);
  assert.equal(first.v.xp,5);
  assert.equal(s.spirits.active,0);
  e.sky.night=true;
  for(let i=0;i<860;i++)tickPark(e,FIXED_DT);
  for(const a of e.pack218){
    assert.ok(a.nap);assert.ok(Math.hypot(a.x-a.bed.x,a.y-a.bed.y)<6);
  }
  assert.equal(e.sorted218[0].y<=e.sorted218[3].y,true);
});
test("Home · world-space grips capture one pointer and update placement only on a valid release",()=>{
  const s=fresh();let saves=0,clicks=0;
  const cv={style:{},onclick:()=>clicks++,onpointermove:noop,onpointerleave:noop};
  const e={s,area:"room",p:{x:454,y:465},lounge:{},canvas:cv,scale:1.5,camX:10,camY:6,stop:noop,
    refresh(){this.list=makeSites(this.area,this.s);},commit(){saves++;},say:noop};
  const ev=(x,y,pointerId=1)=>({offsetX:(x-10)*1.5,offsetY:(y-6)*1.5,button:0,pointerId});
  e.refresh();wireGrip(e);
  const start=ev(73,340),end=ev(386,318);
  cv.onpointerdown(start);cv.onpointermove(ev(386,318,2));cv.onpointerup(start);cv.onclick(start);
  assert.equal(saves,0);assert.equal(clicks,1);
  cv.onpointerdown(start);cv.onpointermove(end);cv.onpointercancel(end);
  assert.equal(saves,0);
  cv.onpointerdown(start);cv.onpointermove(end);assert.ok(gripKeys(e,"KeyR"));
  assert.equal(saves,0);cv.onpointerup(end);cv.onclick(end);
  assert.equal(clicks,1);assert.equal(saves,1);
  assert.deepEqual(load(s).decor.placed,[{area:"room",id:"chair",x:386,y:350,turn:1}]);
  assert.ok(gripKeys(e,"KeyR"));assert.equal(s.decor.placed[0].turn,2);
  cv.onpointerdown(end);cv.onpointermove(ev(454,443));cv.onpointerup(ev(454,443));
  assert.equal(saves,2);assert.equal(s.decor.placed[0].x,386);
});
test("Home · escaping the park returns to the original entrance, daytime callers leave at night",t=>{
  const original=Object.getOwnPropertyDescriptor(globalThis,"document");
  t.after(()=>original?Object.defineProperty(globalThis,"document",original):delete globalThis.document);
  globalThis.document={createElement:()=>({dataset:{},classList:{add:noop},remove:noop})};
  const s=fresh();s.clock=70;
  const e={s,area:"room",labels:[],list:makeSites("room",s),props:[],guests:[],signs:{append:noop}};
  syncVisitor(e);syncVisitor(e);
  assert.equal(e.guests.length,1);assert.equal(e.labels.length,1);assert.equal(e.props.length,1);
  s.clock=210;syncVisitor(e);assert.equal(e.guests.length,0);assert.equal(e.props.length,0);assert.equal(e.labels.length,0);
  for(const origin of ["room","yard"]){
    let back=null;
    Estate.prototype.back.call({orders:[],picker:{hidden:true},lounge:{},area:"park",parkFrom:origin,enter:(area,from)=>back=[area,from]});
    assert.deepEqual(back,[origin,"park"]);
  }
});
test("Home · the pavilion can contract a first guardian and spend a crafted meal without opening combat",async()=>{
  const {PetLodge}=await import("../js/homeCare218.js");
  const {photoHtml}=await import("../js/photo.js");
  const s=fresh();s.meals=2;
  assert.equal(cottageAction(s,"feast:1").ok,true);
  let saved=0;
  const ctx=new Proxy({},{get:(o,k)=>o[k]??noop});
  const e={s,sky:{night:false},careId:1,room:{},host:{querySelector:()=>({getContext:()=>ctx})},commit(){saved++;}};
  const lodge=new PetLodge(e);
  assert.match(e.host.innerHTML,/home:care:pact/);
  lodge.act("care:pact");assert.equal(s.spirits.active,1);
  lodge.act("care:bed");assert.equal(s.cottage.refuge.beds[1].level,1);
  lodge.act("care:meal:1");assert.equal(s.spirits.pack[1].xp,21);
  assert.equal(s.cottage.refuge.dishes[1],0);
  lodge.act("care:meal:1");lodge.act("care:hug");lodge.tick(.36);
  assert.equal(saved,3);assert.equal(lodge.mode,"hug");
  lodge.key("ArrowRight");assert.equal(e.careId,2);
  lodge.act("care:bed");assert.equal(saved,3);
  assert.match(photoHtml,/photo:scene:16">灵兽乐园/);
});
test("Home · the first visitor can be met, yet cannot fetch or earn a meal before making a pact",()=>{
  const s=fresh(),e={s,p:{x:450,y:420},sky:{},say:noop,ball218:null};
  refreshPark(e);
  assert.ok(e.visiting218?.wild);
  assert.equal(e.pack218.length,0);assert.equal(e.sorted218.length,1);
  toss218(e);assert.equal(e.ball218,null);
  assert.ok(spiritAction(s,2,"pact"));
  refreshPark(e);
  assert.equal(e.visiting218,null);assert.equal(e.pack218.length,1);
  const v=s.spirits.pack[2];v.pet=35;
  tickPark(e,FIXED_DT,1.6);assert.ok(v.pet<35);
  assert.equal(v.travel,1.6);
});
test("Home · photo composition finishes the last resident, even when the hero is drawn separately",async()=>{
  const {parkScene}=await import("../js/homeScenery218.js");
  const c=new Proxy({},{get:(o,k)=>o[k]??noop});
  let drawn=0;
  const s=fresh(),e={s,p:{y:Infinity},drawLumi(){drawn++;}};
  const before=JSON.stringify(s);
  refreshPark(e);
  parkScene(c,s,1.75,true,e,{night:false});
  assert.equal(drawn,1);
  assert.equal(JSON.stringify(s),before);
  for(const [i,v] of s.spirits.pack.entries()){
    v.owned=true;s.cottage.refuge.beds[i].level=1+i%3;
  }
  refreshPark(e);
  parkScene(c,s,1.75,true,e,{night:true});
  assert.equal(drawn,2);
});
