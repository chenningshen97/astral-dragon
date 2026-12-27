import test from "node:test";
import assert from "node:assert/strict";
import {createCottage,sanitizeCottage,cottageAction,FIELD_CROPS,MARKET_GOODS} from "../js/cottage.js";
import {calendarSeeds,cropSeason,growth,stock21,animalAction,pollinate,thisFair,result21,compete} from "../js/homestead21.js";
import {day21,hour21,season21,sleep21} from "../js/calendar21.js";
import {editTile} from "../js/homeYard21.js";
import {makeSites,locations,route,walkable} from "../js/estateMap.js";
import {visitors,guestTick,busy} from "../js/homeGuests21.js";
import {Fireside,EstateCub} from "../js/estateLife.js";

const start=1_801_116_000_000;
const land=()=>({cottage:createCottage(),clock:0,coins:100,life:{wild:{cat:{adopted:true},fox:{adopted:true}}}});
const doJob=(s,id,t=start)=>assert.equal(cottageAction(s,id,t).ok,true,id);
const load=s=>{s.cottage=sanitizeCottage(JSON.parse(JSON.stringify(s.cottage)));};
test("家园 2.1 · 老存档保持稀疏仓库、布置与生长时间，新时间跨季往前走",()=>{
  const s=land();
  doJob(s,"plant:0:berry");doJob(s,"water:0");
  delete s.cottage.acre;
  const {pantry,layout,plots}=s.cottage;
  s.cottage.offset=1199;
  load(s);
  assert.deepEqual(s.cottage.pantry,pantry);
  assert.deepEqual(s.cottage.layout,layout);
  assert.deepEqual(s.cottage.plots,plots);
  assert.equal(s.cottage.acre.herd.filter(x=>x.owned).length,2);
  for(let i=0;i<31;i++){
    const today=day21(s);sleep21(s);load(s);
    assert.equal(hour21(s),7);
    assert.equal(day21(s),today+1);
    assert.equal(season21(s),Math.floor(today/7)%4);
  }
});

test("四季园艺 · 39 种作物可播种、自动浇水、跨存档生长六阶段并收获上市",()=>{
  assert.equal(new Set(FIELD_CROPS.map(x=>x.id)).size,39);
  assert.equal(new Set(MARKET_GOODS.map(x=>x.id)).size,46);
  assert.equal(new Set(calendarSeeds).size,16);
  calendarSeeds.forEach((id,i)=>assert.equal(cropSeason(id),i>>2));
  for(const {id,seconds} of FIELD_CROPS){
    const s=land();
    doJob(s,"wheel");
    doJob(s,"plant:0:"+id);
    const p=s.cottage.plots[0];
    const when=seconds*1000*2/3;
    assert.equal(p.readyAt,start+when,id);
    assert.deepEqual([0,.1,.25,.5,.8,1].map(f=>growth(p,start+f*when)),[0,1,2,3,4,5]);
    assert.equal(cottageAction(s,"harvest:0",p.readyAt-1).ok,false);
    load(s);
    assert.deepEqual(s.cottage.plots[0],p);
    const before=s.cottage.pantry[id]||0;
    doJob(s,"harvest:0",p.readyAt);
    assert.equal(s.cottage.pantry[id],before+2,id);
    doJob(s,"sellall:"+id);
  }
});

test("丰收节 · 邻田授粉消耗、异色巨型、三地块计分、每日只领奖一次",()=>{
  const s=land();
  doJob(s,"plant:0:berry");
  doJob(s,"plant:1:tulip");
  assert.ok(pollinate(s,0,1,start));
  doJob(s,"wheel");doJob(s,"plant:2:sakura");doJob(s,"plant:3:grape");doJob(s,"plant:4:ume");
  assert.ok(pollinate(s,0,2,start));
  assert.ok(pollinate(s,2,3,start));
  assert.ok(pollinate(s,3,4,start));
  s.cottage.pantry.honey=1;
  assert.equal(pollinate(s,3,4,start),"");
  assert.equal(s.cottage.pantry.honey,0);
  assert.equal(pollinate(s,0,1,start),"");
  assert.ok(pollinate(s,1,2,start));
  load(s);
  doJob(s,"harvest:0",start+200000);doJob(s,"harvest:1",start+200000);
  assert.equal(s.cottage.pantry.berry,5);
  assert.equal(s.cottage.pantry.tulip,5);
  assert.equal(compete(s),false);
  doJob(s,"harvest:2",start+200000);
  assert.equal(result21(s).rank,3);
  const before=s.coins;
  assert.equal(compete(s),true);
  assert.equal(s.coins,before+156);
  load(s);
  assert.equal(s.cottage.acre.ribbons,1);
  assert.equal(compete(s),false);
  sleep21(s);
  assert.equal(thisFair(s).claimed,false);
  assert.equal(result21(s).score,0);
  assert.equal(s.cottage.acre.best,266);
  assert.equal(s.cottage.acre.giants,1);
});

test("牧场 · 五种伙伴分别领养、取名、跟随、休眠、互动、喂食与计时产物",()=>{
  for(const [i,d] of stock21.entries()){
    const s=land(),run=(cmd,t=start,name)=>animalAction(s,i,cmd,t,name);
    if(d.cost){
      s.coins=0;
      assert.ok(run("adopt"));
      assert.ok(run("grass"));
      s.coins=100;
      assert.equal(run("adopt"),"");
    }
    assert.equal(s.coins,100-d.cost);
    assert.ok(run("adopt"));
    assert.ok(run("name",start,"<a>"));
    assert.equal(run("name",start,"年糕"),"");
    assert.equal(run("lead"),"");
    assert.equal(s.cottage.acre.lead,i);
    assert.equal(run("sleep"),"");
    assert.equal(s.cottage.acre.lead,-1);
    assert.ok(run("rub"));
    assert.equal(run("sleep"),"");
    assert.equal(run("rub"),"");
    assert.ok(run("rub"));
    s.cottage.pantry[d.feed]=1;
    assert.equal(run("feed"),"");
    assert.ok(run("grass"));
    assert.equal(s.cottage.pantry[d.feed],0);
    load(s);
    const when=start+d.seconds*1000;
    const a=s.cottage.acre.herd[i];
    assert.equal(a.name,"年糕");
    assert.ok(run("collect",when-1));
    s.cottage.pantry[d.id]=998;
    assert.ok(run("collect",when));
    assert.equal(a.due,when);
    s.cottage.pantry[d.id]=0;
    assert.equal(run("collect",when),"");
    assert.equal(s.cottage.pantry[d.id],2);
    assert.ok(run("collect",when));
    doJob(s,"sellall:"+d.id);
  }
});

test("庭院 · 自由造景、旋转与撤走设施必须保留通往小屋和原野的路",()=>{
  const s=land();
  s.cottage.acre.tiles=[];
  for(const [index,type] of [1,2,3,4,5,6,0].entries()){
    const i=index*2+27;
    assert.equal(editTile(s,i,type,0),true);
    assert.equal(editTile(s,i,type,3),true);
    assert.equal(editTile(s,i,type,3),false);
  }
  assert.equal(editTile(s,6,1,3),false);
  assert.equal(editTile(s,97,4,1),false);
  assert.equal(editTile(s,27,-1,0),true);
  const before=s.cottage.acre.tiles;
  load(s);
  assert.deepEqual(s.cottage.acre.tiles,before);
  const list=makeSites("yard",s);
  const [x,y]=locations.yard.spawn;
  const doors=list.filter(o=>o.id.startsWith("gate:")||o.id.startsWith("to:"));
  assert.deepEqual(doors.map(o=>o.id),["gate:room","to:field"]);
  for(const o of doors){
    assert.ok(walkable("yard",list,o.ax,o.ay));
    const dest=route("yard",list,{x,y},o.ax,o.ay)[0];
    assert.ok(Math.hypot(dest.x-o.ax,dest.y-o.ay)<12);
  }
});

test("居家 · 伙伴与小动物会走去家具边，点选时停下，减弱动态时保持原位",()=>{
  const s=land();s.cottage.guest=0;
  const e={area:"room",list:makeSites("room",s),lounge:new Fireside()};
  const before=JSON.stringify(s);
  visitors(e);
  assert.equal(e.guests.length,3);
  const settled=new Set();
  for(let i=0;i<25*120;i++){
    guestTick(e,1/120);
    for(const o of e.guests)if(busy(o))settled.add(o);
  }
  assert.equal(settled.size,3);
  const who=e.target=e.guests[0],p=[who.x,who.y];
  for(let i=0;i<1200;i++)guestTick(e,1/120);
  assert.deepEqual([who.x,who.y],p);
  assert.equal(before,JSON.stringify(s));
  e.reduced=true;visitors(e);
  assert.equal(e.guests.length,0);
  e.say=()=>{};
  e.lounge.start(e,makeSites("springhouse",s).find(o=>o.id==="rest:tub"));
  assert.equal(e.lounge.pose,"tub");
  e.lounge.start(e,{id:"use:suite15_2",x:10,y:20});
  assert.equal(e.lounge.pose,"sit");
  e.lounge.start(e,{id:"use:suite5_2",x:10,y:20});
  assert.equal(e.lounge.pose,"sleep");
})

test("居家 · 小年兽走到椅侧才跳上膝头，饮茶或起身沿原弧落地，不改变寻路坐标",()=>{
  const s=land();s.nian={wins:1,follow:true,name:0};
  const e={s,p:{x:420,y:450,vx:0,vy:0},area:"room",list:makeSites("room",s),lounge:new Fireside(),careRewards:{},say(){}};
  const a=e.cub=new EstateCub(e);
  const tick=count=>{while(count-->0)a.tick(e,1/120);};
  e.lounge.start(e,e.list.find(o=>o.id==="use:chair"));
  tick(20);
  assert.equal(a.perch,0);
  tick(600);
  assert.equal(a.perch,1);
  assert.equal(Math.abs(a.seatX-e.lounge.x),14);
  assert.ok(walkable("room",e.list,a.x,a.y));
  e.lounge.tea=3;
  tick(20);
  assert.ok(a.perch>0&&a.perch<1);
  tick(40);assert.equal(a.perch,0);
  e.lounge.tea=0;
  tick(60);assert.equal(a.perch,1);
  e.lounge.leave();tick(60);assert.equal(a.perch,0);
});
