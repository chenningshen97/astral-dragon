import test from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {fresh,parseSave} from "../js/story.js";
import {FIXED_DT} from "../js/perf.js";
import {cloudAction,cloudEvent,cloudKey} from "../js/cloud2.js";
import {sagaGoal} from "../js/saga2.js";
import {SAGA,FATES} from "../js/saga2Story.js";

// Exercise the same navigation, dialogue, real encounter start and win event
// as the desktop. No chapter writes, forced warp, direct award or fake echo.
function harness(s=fresh()){
  const h={active:"",html:"",wins:[],alerts:[]};
  const env={
    get active(){return h.active;},
    close(){h.active="";h.html="";},
    show(page,html){h.active=page;h.html=html;},
    note(line){h.alerts.push(line);},
    save(){h.snapshot=JSON.stringify(s);},
    btn(id,label){return '<button data-action="'+id+'">'+label+'</button>';},
  };
  const g=env.g=new Game(s,(kind,name,item)=>{
    if(kind==="sky2")cloudEvent(env,"site",name);
    if(kind==="duel2"&&name==="win"){
      h.wins.push(item.index);
      cloudEvent(env,"win",item);
    }
  });
  const report=()=>JSON.stringify({
    chapter:s.sky.saga.chapter,step:s.sky.saga.step,zone:s.zone,hp:s.hp,ko:!!g.ko,
    x:g.p.x,y:g.p.y,path:g.path?.length,id:g.target?.id,near:g.nearby()?.id,
    alert:h.alerts.at(-1),goal:sagaGoal(s),html:h.html.slice(-330)
  });
  function until(done,cap=120*7){
    for(let i=0;i<cap&&!done();i++)g.tick(FIXED_DT,{});
    assert.ok(done(),report());
    assert.ok(!g.ko,report());
  }
  const act=id=>cloudAction(env,id);
  const has=id=>h.html.includes('data-action="'+id+'"');
  function click(id){
    assert.ok(has(id),id+" missing "+report());
    act(id);
  }
  function read(){
    for(let i=0;i<20&&h.active==="scene2"&&has("sky:next");i++){
      assert.equal(cloudKey(env,"Enter",{}),true);
    }
    assert.ok(!has("sky:next"),report());
  }
  function route(){
    const goal=sagaGoal(s);
    if(h.active==="opening2")click("sky:track");
    else act("sky:track");
    assert.equal(s.zone,goal.zone,report());
    until(()=>h.active==="scene2");
    read();
  }
  function gate(plateId="platebook"){
    const target=g.goal(true),plate=g.objects.find(o=>o.id.startsWith(plateId));
    assert.ok(plate,report());
    // Mouse click on open ground, stand four seconds, move to the other
    // trigger. Neither the guide nor the recording is given player positions.
    g.go(plate,false);
    until(()=>!g.path.length);
    assert.equal(g.nearby()?.id,plate.id,report());
    g.interact();read();
    for(let i=0;i<480;i++)g.tick(FIXED_DT,{});
    assert.equal(g.nearby()?.id,plate.id,report());
    g.go(target,false);
    until(()=>!g.path.length);
    assert.equal(g.nearby()?.id,target.id,report());
    assert.ok(cloudKey(env,"Digit0",{}));
    assert.ok(g.echo2.actor,report());
    g.interact();
    assert.equal(h.active,"scene2",report());
    read();
  }
  function battle(n){
    assert.ok(!g.duel,report());
    click("sky:begin");
    assert.equal(g.duel?.index,n.boss,report());
    assert.equal(h.active,"",report());
    const lord=g.duel.lord;
    // Accelerate damage only. The phase floors, invulnerability, event,
    // payout and scene handoff all run through the production game tick.
    for(let i=0;i<3;i++){
      until(()=>lord.phaseInv<=0||!lord.phaseInv);
      assert.equal(lord.phase,i+1);
      g.damage(lord,1e7,false,"charge");
    }
    until(()=>!g.duel);
    assert.equal(h.active,"scene2",report());
    assert.equal(h.wins.at(-1),n.boss);
    assert.equal(s.sky.battle.wins[n.boss],1);
    read();
  }
  return Object.assign(h,{act,click,read,route,gate,battle,report,env,g,has,until});
}

test("2.0 · opening to finale through the guide, six islands, choices, real gates, boss return and saved replay",async t=>{
  const h=harness(),s=h.g.s,a=s.sky.saga;
  let atPlatform;
  h.act("sky:titleScreen");
  assert.ok(h.has("sky:track"));
  for(const [chapter,c] of SAGA.entries()){
    for(const [step,n] of c.nodes.entries()){
      assert.equal(a.chapter,chapter,h.report());
      assert.equal(a.step,step,h.report());
      h.route();
      if(n.items){
        for(let i=1;i<n.items.length;i++)h.route();
      }else if(n.left!==undefined){
        assert.equal(a.step,step);
        h.gate();
      }else if(n.answers||n.final){
        assert.equal(a.step,step);
        if(n.final){
          assert.ok(!h.has("sky:pick:2"));
          atPlatform=h.snapshot;
        }
        h.click("sky:pick:"+(chapter%2));h.read();
      }else if(n.code){
        h.click("sky:pick:"+((Number(n.code[0])+1)%n.buttons.length));h.read();
        assert.equal(a.motif,0);
        for(const digit of n.code){h.click("sky:pick:"+digit);h.read();}
      }else if(n.boss!==undefined){
        if(n.boss===0){
          h.click("sky:resume");
          assert.equal(h.g.duel,null);
          assert.equal(a.step,step);
          h.route();
          h.click("sky:begin");
          assert.ok(cloudKey(h.env,"Escape",{}));
          h.click("sky:quit");
          assert.equal(h.g.duel,null);
          assert.equal(a.step,step);
          assert.deepEqual(h.wins,[]);
          h.route();
          h.click("sky:begin");
          h.until(()=>h.g.p.inv<=0);
          h.g.hurt(1e7,h.g.duel.lord);
          assert.ok(h.g.ko);
          h.g.revive();
          assert.equal(s.zone,0);
          assert.equal(a.step,step);
          assert.deepEqual(h.wins,[]);
          h.act("sky:book");
          assert.ok(h.has("sky:track"));
          h.route();
        }
        h.battle(n);
      }
      assert.equal(h.active,"",h.report());
      const saved=parseSave(h.snapshot);
      assert.equal(saved.zone,s.zone);
      assert.deepEqual(saved.sky.saga,a);
      assert.equal(a.chapter===chapter?a.step:-1,step+1===c.nodes.length?-1:step+1,h.report());
    }
  }
  assert.deepEqual(h.wins,[0,1,2,3,4,5,6,7]);
  assert.equal(s.sky.visited,63);
  assert.equal(s.sky.battle.bosses,255);
  assert.equal(a.ending,2);
  assert.equal(sagaGoal(s).label,FATES[1].name);
  h.act("sky:saga");h.click("saga2:resetBook");h.read();
  h.click("sky:pick:0");h.read();
  h.route();
  assert.equal(s.zone,7);
  assert.equal(a.step,1);
  assert.equal(a.cycle,2);
  assert.equal(a.album,2);
  assert.equal(s.sky.battle.bosses,255);
  await t.test("closing the final decision, earning the hidden ending in play, then returning to the platform",()=>{
    reachThirdFate(harness(parseSave(atPlatform)));
  });
});

// The only fixture here is an actual save taken above before making the
// final choice. Finish six optional tales and take all four companions out.
function reachThirdFate(h){
  const s=h.g.s,a=s.sky.saga;
  function journal(key){
    h.act("sky:saga");
    h.click("saga2:"+key);
    h.read();
  }
  function pick(id){h.click("sky:pick:"+id);h.read();}
  for(let i=0;i<6;i++){
    journal("pursue"+i);
    assert.equal(a.track,i);
    h.route();
    pick(0);
    h.route();
    if(i===0){h.route();h.route();}
    if(i===1)pick(1);
    if(i===2)for(const digit of "0201")pick(digit);
    if(i===3||i===4)pick(1);
    if(i===5)h.gate("plate5");
    assert.equal(a.side[i],2,h.report());
    h.route();pick(i%2);
    assert.equal(a.track,-1);
  }
  h.route();
  assert.ok(!h.has("sky:pick:2"));
  h.env.close(); // Esc
  for(let i=0;i<4;i++){
    journal("team"+i);
    assert.equal(a.party,i);
    for(let z=7;z<11;z++){
      h.act("sky:dest");h.click("sky:travel:"+z);
      assert.equal(s.zone,z,h.report());
      journal("trip"+i);
    }
    assert.ok(a.bond[i]>=40);
  }
  h.route();
  assert.equal(s.zone,12);
  pick(2);
  assert.equal(a.ending,3);
  assert.equal(a.album,4);
  assert.equal(sagaGoal(s).label,FATES[2].name);
  assert.deepEqual(parseSave(h.snapshot).sky.saga,a);
}
