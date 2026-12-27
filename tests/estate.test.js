import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Estate, estateHtml } from "../js/estate.js";
import { atPoint, locations, makeSites, nearby, proximity, route, walkable } from "../js/estateMap.js";
import { hearthHtml } from "../js/hearth.js";
import { CROPS, FURNITURE } from "../js/cottage.js";
import { flowers } from "../js/terrace.js";
import { fresh } from "../js/story.js";
import { FIXED_DT } from "../js/perf.js";

const areas=["room","flowers","farm"];
function furnished() {
  const s=fresh();
  s.cottage.owned=FURNITURE.map(f=>f.id);
  s.cottage.layout=s.cottage.owned.slice();
  s.cottage.guest=0;
  s.life.wild.cat.adopted=s.life.wild.fox.adopted=true;
  return s;
}

// Stub the DOM and painting only. Use the real estate, player rig, inventory,
// pathfinder, input dispatch and close-ups. No timers or network requests.
function setup(t,area,s=fresh()) {
  for(const name of ["document","Image","devicePixelRatio"]) {
    const descriptor=Object.getOwnPropertyDescriptor(globalThis,name);
    t.after(()=>descriptor ? Object.defineProperty(globalThis,name,descriptor) : delete globalThis[name]);
  }
  const noop=()=>{};
  const gradient=()=>({addColorStop:noop});
  const context=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},
    {get:(obj,key)=>obj[key]??noop});
  function element() {
    const children=new Map();
    return {
      style:{},dataset:{},classList:{add:noop,remove:noop,toggle:noop},
      append:noop,setAttribute:noop,contains:()=>false,getContext:()=>context,
      firstElementChild:{setAttribute:noop},clientWidth:900,clientHeight:600,
      querySelector(sel) {
        if (!children.has(sel)) children.set(sel,element());
        return children.get(sel);
      },
    };
  }
  globalThis.Image=class {naturalWidth=1536;};
  globalThis.document={activeElement:null,createElement:element};
  globalThis.devicePixelRatio=1;
  const events={saves:0,leaves:0};
  const e=new Estate(element(),s,null,false,true,()=>events.saves++,area,dest=>{events.leaves++;events.destination=dest;});
  return {s,e,events};
}
function site(e,id) {
  const o=e.list.find(a=>a.id===id);
  assert.ok(o,e.area+" / "+id);
  return o;
}
function finishWalk(e) {
  const zone=e.area;
  for(let i=0;e.path.length;i++) {
    assert.ok(i<12/FIXED_DT,"walk stalled in "+zone);
    const {x,y}=e.p;
    e.step();
    if (e.area!==zone) break; // Doorways place the player beside the destination gate.
    assert.ok(walkable(zone,e.list,e.p.x,e.p.y),"walk crossed a footprint in "+zone);
    assert.ok(Math.hypot(e.p.x-x,e.p.y-y)<250*FIXED_DT,"walk skipped a movement step");
    if(i%8===7) e.updateInfo();
  }
  e.updateInfo();
}
function clickSite(e,id) {
  const o=site(e,id);
  e.canvas.onclick({offsetX:(o.x-e.camX)*e.scale,offsetY:(o.y-o.h/2-e.camY)*e.scale});
  finishWalk(e);
}

test("The HUD has no remote estate shortcuts and neither scene nor close-up exposes a tab strip",()=>{
  const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
  const menu=html.match(/<nav\b[^>]*\bid="menu"[^>]*>[\s\S]*?<\/nav>/)?.[0];
  assert.ok(menu);
  assert.doesNotMatch(menu,/data-action="(?:home|cottage|farm|farmland|flowers|garden|market|tank|closet|mail)\b/);
  assert.doesNotMatch(estateHtml+hearthHtml,/hearth-tabs|home:(?:tab|plant|water|harvest|garden|kitchen)\b/);
  assert.match(estateHtml,/data-action="home:use"/);
  assert.match(estateHtml,/data-action="home:map".*<kbd>M<\/kbd>/);
  assert.match(hearthHtml,/data-action="home:back"/);
});

for(const area of areas) test(area+" · each door and facility is reachable from every entrance without clipping",()=>{
  const list=makeSites(area,furnished()), {bounds:[l,t,r,b],spawn:[x,y]}=locations[area];
  for(const [u,v] of [[l-1,y],[r+1,y],[x,t-1],[x,b+1]]) assert.equal(walkable(area,list,u,v),false);
  const doors=list.filter(o=>o.id.startsWith("to:"));
  assert.deepEqual(doors.map(o=>o.id),["to:field"]);
  const starts=[{id:"spawn",ax:x,ay:y},...doors,...list.filter(o=>o.solid===1)];
  const failures=[];
  for(const o of list) {
    assert.equal(atPoint(list,o.x,o.y-o.h/2)?.id,o.id,"hit target "+o.id);
    if(o.solid) assert.equal(walkable(area,list,o.x,o.y-(o.solid===1?o.h*.5:10)),false,o.id);
    assert.ok(walkable(area,list,o.ax,o.ay),"approach to "+o.id);
    for(const start of starts) {
      let p={x:start.ax,y:start.ay};
      const path=route(area,list,p,o.ax,o.ay), label=start.id+" → "+o.id;
      assert.ok(walkable(area,list,p.x,p.y),start.id);
      while(path.length) {
        const q=path.pop(), dx=q.x-p.x, dy=q.y-p.y;
        const samples=Math.ceil(Math.hypot(dx,dy)/2);
        for(let i=1;i<=samples;i++) {
          assert.ok(walkable(area,list,p.x+dx*i/samples,p.y+dy*i/samples),label);
        }
        p=q;
      }
      assert.ok(proximity(o,p.x,p.y)<=60,label);
      const n=nearby(list,p); // after a close-up, the prior prompt is cleared
      if(n!==o) failures.push(label+" yields "+n?.id);
    }
  }
  assert.deepEqual(failures,[]);
});

test("Each homestead is a separate stop. Door, map, Esc and Leave preserve the origin",t=>{
  const {e,events}=setup(t,"room");
  const trails={yard:"room",farm:"glass",glass:"farm"};
  for(const area of ["room","yard","farm","flowers","glass","pier","pasture","springhouse"]){
    e.enter(area);
    const dest=trails[area],before=events.leaves;
    assert.deepEqual(e.list.filter(o=>o.id.startsWith("gate:")).map(o=>o.id),dest?["gate:"+dest]:[]);
    assert.deepEqual(e.list.filter(o=>o.id.startsWith("to:")).map(o=>o.name),["铃谷原野"]);
    assert.equal(e.list.some(o=>o.id==="stairs"),area==="room");
    e.act("walk:to:field");
    finishWalk(e);
    assert.equal(events.leaves,before+1);
    assert.equal(events.destination,undefined);
    assert.equal(e.area,area);
    e.key("KeyM");
    assert.equal(events.destination,"map");
    e.key("Escape");
    assert.equal(events.destination,undefined);
    e.act("map");
    assert.equal(events.destination,"map");
    e.act("leave");
    assert.equal(events.destination,undefined);
    assert.equal(events.leaves,before+5);
    if(dest){
      e.act("walk:gate:"+dest);
      finishWalk(e);
      assert.equal(events.leaves,before+6);
      assert.equal(events.destination,dest);
    }
    assert.equal(e.area,area);
    assert.equal(e.path.length,0);
    assert.ok(!e.sheet);
  }
});

test("The stairs link the six rooms only. Escape returns to the ground floor",t=>{
  const {e,events}=setup(t,"room");
  for(const room of ["pantry","study","bedroom","orchard","gallery","vault"]){
    e.act("walk:stairs");
    finishWalk(e);
    assert.equal(e.sheet?.tab,"stairs");
    assert.doesNotMatch(e.host.innerHTML,/door:(?:farm|flowers|yard|glass|springhouse|pasture|pier)/);
    e.key("KeyM");
    e.act("door:pasture");
    assert.equal(e.area,"room");
    e.act("door:"+room);
    assert.equal(e.area,room);
    assert.ok(walkable(room,e.list,e.p.x,e.p.y));
    assert.equal(e.list.some(o=>o.id.startsWith("gate:")||o.id==="to:field"),false);
    e.key("Escape");
    assert.equal(e.area,"room");
    assert.equal(events.leaves,0);
  }
  e.enter("study");
  e.key("KeyM");
  assert.equal(events.destination,"map");
  assert.equal(e.area,"study");
});

test("The map respects active rooms, fishing lines and seed queues",t=>{
  const {e,events}=setup(t,"pier");
  clickSite(e,"rod:1");
  assert.ok(e.line);
  e.key("Escape");
  assert.equal(events.leaves,0);
  assert.equal(e.line,null);
  e.key("KeyE");
  assert.ok(e.line);
  e.key("KeyM");
  assert.equal(events.destination,"map");
  assert.equal(e.line,null);
  e.enter("farm");
  e.act("walk:plot:1");
  assert.ok(e.path.length>0);
  e.act("map");
  assert.equal(e.path.length,0);
  assert.equal(e.orders.length,0);
  assert.equal(events.saves,0);
  assert.equal(events.leaves,2);
});

test("Pointing at room furnishings reveals the matching star without activating it",t=>{
  const {e,events}=setup(t,"room");
  const closet=site(e,"closet");
  const labels=new Set();
  for(const {b,o} of e.labels)b.classList.toggle=(name,on)=>{if(name==="near")on?labels.add(o.id):labels.delete(o.id);};
  e.canvas.onpointermove({offsetX:(closet.x-e.camX)*e.scale,offsetY:(closet.y-closet.h/2-e.camY)*e.scale});
  e.updateInfo();
  assert.deepEqual([...labels],["closet"]);
  e.canvas.onpointerleave();
  e.updateInfo();
  assert.equal(labels.has("closet"),false);
  assert.equal(e.path.length,0);
  assert.equal(events.saves,0);
  assert.ok(!e.sheet);
});

test("Only a walk to the selected facility opens its close-up, then back restores the actor",t=>{
  const {e,events}=setup(t,"room",furnished());
  for(const [area,ids] of Object.entries({
    room:["closet","tank","kitchen","echoes","dragon","room"],flowers:["mail","wild"],farm:["market"],
  })) {
    e.enter(area);
    for(const id of ids) {
      e.act("walk:"+id);
      finishWalk(e);
      assert.equal(e.sheet?.tab,id);
      const {x,y}=e.p;
      assert.ok(proximity(site(e,id),x,y)<=60);
      e.act("back");
      assert.ok(!e.sheet);
      assert.deepEqual([e.p.x,e.p.y],[x,y]);
      assert.equal(e.area,area);
    }
  }
  assert.equal(events.leaves,0);
});

test("Distant facilities, gates and crops reject use, and steering cancels click-to-walk before arrival",t=>{
  const {e,s,events}=setup(t,"room");
  const before=JSON.stringify(s);
  for(const [area,ids] of Object.entries({
    room:["stairs","to:field","kitchen"],flowers:["wild","mail","bed:0"],farm:["wheel","market","plot:0"],
  })) {
    e.enter(area);
    for(const id of ids) {
      const o=site(e,id);
      assert.ok(proximity(o,e.p.x,e.p.y)>65,id);
      e.use(o);
      assert.equal(e.area,area);
      assert.ok(!e.sheet);
      e.act("walk:"+id);
      assert.ok(e.path.length);
      e.step();
      e.key("KeyA");
      assert.equal(e.path.length,0);
      assert.ok(!e.target);
      e.stop();
      assert.equal(e.area,area);
      assert.ok(!e.sheet);
    }
  }
  assert.equal(events.leaves,0);
  assert.equal(events.saves,0);
  assert.equal(JSON.stringify(s),before);
});

function clock(t) {
  let time=1_700_000_000_000;
  const realNow=Date.now;
  Date.now=()=>time;
  t.after(()=>{Date.now=realNow;});
  return ms=>{time+=ms;};
}

test("Adjacent plots keep the selected row through planting, E watering, ripening and collecting once",t=>{
  const advance=clock(t);
  const {e,s,events}=setup(t,"farm"), c=s.cottage, gold=s.coins;
  const initial={...c.pantry};
  // Do not reset to spawn. Each click must reach its own plot even when the
  // next interaction falls within the range of the previous row as well.
  const order=[0,3,6,7,4,1,2,5,8];
  for(const i of order) {
    const crop=CROPS[i];
    e.key("Digit"+(i+1));
    assert.equal(e.choice,i);
    clickSite(e,"plot:"+i);
    assert.equal(e.near?.id,"plot:"+i);
    assert.equal(c.plots[i]?.crop,crop.id);
    assert.match(e.prompt.innerHTML,/浇水/);
    e.key("KeyE");
    assert.equal(c.plots[i].watered,true);
    assert.equal(c.plots[i].readyAt,Date.now()+crop.seconds*1000*2/3);
    assert.equal(e.prompt.disabled,true);
    e.act("use");
    assert.equal(c.plots[i].crop,crop.id);
  }
  assert.equal(events.saves,18);
  assert.equal(s.coins,gold);
  assert.deepEqual(c.pantry,initial);
  const last=c.plots[8];
  advance(last.readyAt-Date.now()-1);
  e.updateInfo();
  assert.equal(e.prompt.disabled,true);
  advance(1);
  e.updateInfo();
  assert.match(e.prompt.innerHTML,/采收/);
  assert.equal(e.prompt.disabled,false);
  e.act("use");
  for(const i of order.slice(0,-1)) {
    clickSite(e,"plot:"+i);
    assert.equal(c.plots[i],null);
  }
  assert.deepEqual(c.plots,Array(9).fill(null));
  assert.equal(events.saves,27);
  assert.equal(s.coins,gold+27);
  for(const crop of CROPS) assert.equal(c.pantry[crop.id],initial[crop.id]+2);
});

test("The flower beds use their own seeds, watering and flower album with no remote harvesting",t=>{
  const advance=clock(t);
  const {e,s}=setup(t,"flowers"), terrace=s.life.terrace;
  const farm=JSON.stringify(s.cottage);
  for(let i=0;i<flowers.length;i++) {
    e.act("seeds");
    assert.equal(e.picker.hidden,false);
    e.act("choose:"+i);
    assert.equal(e.picker.hidden,true);
    clickSite(e,"bed:"+i);
    assert.equal(e.near?.id,"bed:"+i);
    assert.equal(terrace.flowers[i]?.type,i);
    e.act("use");
    assert.equal(terrace.flowers[i].watered,true);
    assert.equal(terrace.flowers[i].readyAt,Date.now()+flowers[i].seconds*500);
  }
  assert.deepEqual(terrace.album,[false,false,false]);
  advance(Math.max(...flowers.map(f=>f.seconds))*500);
  e.updateInfo();
  assert.match(e.prompt.innerHTML,/花签/);
  e.key("KeyE");
  clickSite(e,"bed:1");
  clickSite(e,"bed:0");
  assert.deepEqual(terrace.album,[true,true,true]);
  assert.equal(JSON.stringify(s.cottage),farm);
});

test("Direct movement stops at a field edge at both walking and running speeds",t=>{
  const {e}=setup(t,"farm");
  const middle=site(e,"plot:7");
  for(const fast of [false,true]) {
    e.enter("farm");
    if(fast) e.key("ShiftLeft");
    e.key("ArrowUp");
    for(let i=0;i<2/FIXED_DT;i++) {
      e.step();
      assert.ok(walkable("farm",e.list,e.p.x,e.p.y));
      assert.ok(e.p.y>middle.y-middle.h/2);
    }
    e.updateInfo();
    assert.equal(e.near?.id,middle.id);
    assert.ok(!walkable("farm",e.list,e.p.x,e.p.y-2));
  }
});

test("Placed furniture, a visiting friend and both pets respond to clicks in the room",t=>{
  const {e,events}=setup(t,"room",furnished());
  for(const id of [...FURNITURE.map(f=>"use:"+f.id),"visit","pet:cat","pet:fox"]) {
    e.tip.textContent="";
    clickSite(e,id);
    assert.equal(e.near?.id,id);
    assert.ok(e.tip.textContent,id);
    assert.ok(!e.sheet);
  }
  assert.equal(e.dim,true);
  assert.equal(events.leaves,0);
  e.act("decorate");
  assert.equal(e.sheet?.tab,"decor");
  e.act("back");
  for(const outside of ["flowers","farm"]) {
    e.enter(outside);
    e.act("decorate");
    assert.ok(!e.sheet);
  }
});

function pointAtPlot(e,index,shiftKey=true) {
  const o=site(e,"plot:"+index);
  e.canvas.onclick({
    offsetX:(o.x-e.camX)*e.scale,
    offsetY:(o.y-o.h/2-e.camY)*e.scale,
    shiftKey,
  });
}
function finishOrders(e) {
  for(let n=0;e.orders.length;n++) {
    assert.ok(n<60/FIXED_DT,"queue stalled");
    const x=e.p.x,y=e.p.y;
    e.step();
    assert.ok(walkable(e.area,e.list,e.p.x,e.p.y));
    assert.ok(Math.hypot(e.p.x-x,e.p.y-y)<=250*FIXED_DT);
  }
}

test("Shift clicks visit the selected plots in order, retaining seed choices and paying only on arrival",t=>{
  const advance=clock(t);
  const {e,s,events}=setup(t,"farm"), gold=s.coins, first={...s.cottage.pantry};
  const order=[0,3,6,7,4,1,2,5,8], visits=[];
  e.commit=()=>{
    const i=Number(e.near.id.split(":")[1]);
    assert.ok(proximity(site(e,"plot:"+i),e.p.x,e.p.y)<43);
    visits.push(i);
    events.saves++;
  };
  for(const i of order) {
    e.key("Digit"+(i+1));
    pointAtPlot(e,i,i!==0);
    pointAtPlot(e,i); // Repeating a destination does not repeat the action.
  }
  assert.equal(e.orders.length,9);
  assert.equal(events.saves,0);
  assert.deepEqual(s.cottage.plots,Array(9).fill(null));
  finishOrders(e);
  assert.deepEqual(visits,order);
  assert.deepEqual(s.cottage.plots.map(p=>p.crop),CROPS.map(c=>c.id));
  assert.equal(s.coins,gold);
  for(const i of order) pointAtPlot(e,i);
  finishOrders(e);
  assert.ok(s.cottage.plots.every(p=>p.watered));
  assert.equal(s.coins,gold);
  advance(200_000);
  for(const i of order) pointAtPlot(e,i);
  finishOrders(e);
  assert.deepEqual(visits,[...order,...order,...order]);
  assert.equal(events.saves,27);
  assert.equal(s.coins,gold+27);
  assert.equal(Number(e.find(".estate-gold b").textContent),s.coins);
  for(const {id} of CROPS) assert.equal(s.cottage.pantry[id],first[id]+2);
});

test("A queued watering cannot turn into a harvest while walking, even at the exact deadline",t=>{
  const advance=clock(t);
  const {e,s,events}=setup(t,"farm"), gold=s.coins;
  clickSite(e,"plot:0");
  const crop=s.cottage.plots[0];
  pointAtPlot(e,8);
  pointAtPlot(e,0);
  advance(crop.readyAt-Date.now());
  finishOrders(e);
  assert.equal(events.saves,2);
  assert.equal(s.cottage.plots[0],crop);
  assert.equal(crop.watered,false);
  assert.equal(s.coins,gold);
  assert.match(e.tip.textContent,/跳过/);
  e.key("KeyE");
  assert.equal(s.coins,gold+3);
});

test("Esc, manual steering, blur and plain clicks cancel unattended orders. E affects only one nearby plot",t=>{
  clock(t);
  const {e,s,events}=setup(t,"farm");
  const pair=()=>{pointAtPlot(e,0);pointAtPlot(e,2);};
  for(const interrupt of ["Escape","KeyD","KeyQ","blur"]) {
    pair();
    if(interrupt==="blur") e.stop();
    else e.key(interrupt);
    if(!e.picker.hidden) e.toggleSeeds();
    assert.equal(e.orders.length,0);
    assert.equal(e.path.length,0);
    assert.equal(events.leaves,0);
    assert.equal(events.saves,0);
  }
  pair();
  e.key("KeyE");
  assert.equal(e.orders.length,0);
  assert.equal(events.saves,1);
  assert.ok(s.cottage.plots[7]);
  pair();
  clickSite(e,"plot:5");
  assert.equal(e.orders.length,0);
  assert.equal(events.saves,2);
  assert.ok(s.cottage.plots[5]);
  assert.equal(s.cottage.plots[0],null);
  assert.equal(s.cottage.plots[2],null);
  e.key("Escape");
  assert.equal(events.leaves,1);
});

test("Festival is reached by walking to its lantern. Entering the garden drops the previous farm toast.",t=>{
  const {e}=setup(t,"farm");
  let seen=0;
  e.festival=()=>seen++;
  e.say("previous harvest");
  e.enter("flowers");
  e.updateInfo();
  assert.equal(e.tip.hidden,true);
  assert.equal(e.workHint.hidden,true);
  e.use(site(e,"festival"));
  assert.equal(seen,0);
  clickSite(e,"festival");
  assert.equal(seen,1);
  assert.match(e.prompt.innerHTML,/星灯夜航/);
  e.key("KeyE");
  assert.equal(seen,2);
});

function withNian(follow=true) {
  const s=fresh();
  Object.assign(s.nian,{wins:1,mood:10,follow});
  return s;
}
function spend(e,seconds) {
  for(let i=0;i<Math.round(seconds/FIXED_DT);i++)e.step();
  e.updateInfo();
}

test("The returning cub paths to its own cushion. Nest pats and naps reward once per visit",t=>{
  const {s,e}=setup(t,"room",withNian());
  assert.equal(e.cub.state,"arrive");
  spend(e,2.9);
  assert.equal(e.cub.state,"nap");
  assert.equal(s.nian.mood,10);
  spend(e,6);
  const nest=site(e,"rest:nest");
  assert.ok(Math.abs(e.cub.x-nest.x)<1 && Math.abs(e.cub.y-nest.y+22)<1);
  assert.equal(e.cub.pose,2);
  assert.equal(s.nian.mood,15);
  clickSite(e,"rest:nest");
  assert.equal(e.cub.state,"wake");
  assert.equal(s.nian.mood,25);
  e.key("KeyE");
  assert.equal(s.nian.mood,25);
  clickSite(e,"stairs");
  e.act("door:study");
  e.key("Escape");
  spend(e,9);
  assert.equal(s.nian.mood,25);
});
test("A chair and hearth offer shared tea, a mat and canopy bed let Lumi sleep. Escape and movement stand up",t=>{
  const {e,s,events}=setup(t,"room",withNian());
  clickSite(e,"use:chair");
  assert.equal(e.lounge.pose,"sit");
  assert.ok(e.signs.hidden);
  spend(e,3.1);
  assert.equal(e.cub.state,"cuddle");
  assert.ok(Math.abs(e.cub.x-e.lounge.x)>58);
  const previous=s.nian.mood;
  e.key("KeyE");
  spend(e,1);
  assert.equal(s.nian.mood,previous);
  spend(e,1);
  assert.equal(s.nian.mood,previous+6);
  e.key("Escape");
  assert.equal(e.signs.hidden,false);
  clickSite(e,"rest:fire");
  assert.equal(e.lounge.pose,"warm");
  spend(e,4.5);
  e.key("KeyT");
  assert.ok(e.lounge.tea>0);
  spend(e,4);
  assert.equal(s.nian.mood,previous+6);
  e.key("KeyD");
  assert.equal(e.lounge.prop,null);
  e.stop();
  clickSite(e,"rest:mat");
  assert.equal(e.lounge.pose,"sleep");
  e.key("KeyT");
  assert.equal(e.lounge.tea,0);
  spend(e,4.5);
  assert.equal(e.cub.pose,2);
  e.key("KeyE");
  assert.equal(e.lounge.prop,null);
  s.cottage.owned.push("bed");
  s.cottage.layout[8]="bed";
  e.refresh();
  assert.ok(!e.list.some(o=>o.id==="rest:mat"));
  clickSite(e,"use:bed");
  assert.equal(e.lounge.pose,"sleep");
  e.key("Escape");
  assert.equal(events.leaves,0);
});
test("Companions play with butterflies on dry days and stay close in a downpour. A resting cub stays indoors",t=>{
  const {s,e}=setup(t,"farm",withNian(false));
  assert.equal(e.cub,null);
  e.enter("room");
  assert.equal(e.cub.state,"nap");
  s.nian.follow=true;
  e.enter("flowers");
  e.sky={weather:"storm"};
  spend(e,6);
  assert.equal(e.cub.state,"follow");
  assert.ok(Math.abs(e.cub.x-e.p.x)<49);
  assert.equal(s.nian.mood,10);
  e.sky={weather:"clear"};
  spend(e,1.45);
  assert.equal(e.cub.state,"chase");
  assert.ok(e.cub.hop>0);
  spend(e,1.5);
  assert.equal(s.nian.mood,20);
  e.key("KeyD");
  spend(e,.18);
  assert.equal(e.cub.state,"follow");
});
test("Only a real harvest starts a berry fetch. Delivery grants one extra berry, every three harvests, subject to the pantry limit",t=>{
  const advance=clock(t);
  const {s,e}=setup(t,"farm",withNian());
  const initial=s.cottage.pantry.berry;
  e.sky={weather:"rain"};
  spend(e,.2);
  for(const plot of [7,0,1,8,3,6,5]){
    e.key("Digit2");
    clickSite(e,"plot:"+plot);
    e.key("KeyE");
    assert.equal(e.cub.state,"follow");
    advance(200_000);
    if(plot===5)s.cottage.pantry.berry=999;
    clickSite(e,"plot:"+plot);
    if(plot===7||plot===8){
      assert.equal(e.cub.state,"forage");
      assert.equal(s.cottage.pantry.berry,initial+Number(plot===8));
    }
    spend(e,6);
    assert.ok(!s.cottage.plots[plot]);
    assert.equal(e.cub.state,"follow");
    assert.equal(s.cottage.pantry.berry,plot===5?999:initial+([7,0,1].includes(plot)?1:2));
  }
  assert.equal(s.nian.mood,24);
});
