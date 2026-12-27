import test from "node:test";
import assert from "node:assert/strict";
import {fresh, parseSave} from "../js/story.js";
import {walk} from "../js/world.js";
import {battleState} from "../js/duel2.js";
import {sagaState,sagaSites,sagaGoal,sagaAct,sagaWin,sagaPanel} from "../js/saga2.js";
import {SAGA,BOSS_ZONES,POINTS,FATES} from "../js/saga2Story.js";
import {TALES} from "../js/saga2Tales.js";
import {ALLIES} from "../js/saga2Friends.js";
import {skyPlaces} from "../js/sky2.js";

function island(s,z){
  s.zone=z;s.sky.visited|=1<<(z-7);
}
function resume(s){
  const restored=parseSave(JSON.stringify(s));
  assert.deepEqual(restored.sky.saga,s.sky.saga);
  return restored;
}
function site(s){
  const goal=sagaGoal(s);
  const items=skyPlaces(s);
  const found=items.filter(o=>o.saga===goal.id);
  assert.equal(found.length,1,goal.id+" @ "+s.zone);
  for(const marker of sagaSites(s))assert.ok(walk(s.zone,marker.x,marker.y),marker.label);
  return found[0];
}
const checkLines=view=>{
  assert.ok(view?.title);
  for(const pair of view.lines){
    assert.equal(pair.length,2);
    for(const t of pair)assert.ok(typeof t==="string"&&t.length>0&&!t.includes("undefined"),view.title);
  }
};
function begin(s){island(s,7);return s;}
const press=(s,choice=-1,echo=null)=>sagaAct(s,site(s).id,choice,echo);
function adventure(save,branch){
  let s=save,bosses=[],beats=0;
  for(let ch=0;ch<SAGA.length;ch++){
    const chapter=SAGA[ch];
    island(s,chapter.zone);
    for(let k=0;k<chapter.nodes.length;k++){
      const a=s.sky.saga,n=chapter.nodes[k];
      beats++;
      assert.equal(a.chapter,ch);assert.equal(a.step,k);
      const id=site(s).id;
      let response=press(s);
      checkLines(response);
      if(n.items){
        // A collected object is gone; revisiting its old id cannot consume another one.
        const mask=a.mask;
        sagaAct(s,id);
        assert.equal(a.mask,mask);
        for(let j=1;j<n.items.length;j++)checkLines(press(s));
      }else if(n.boss!==undefined){
        assert.equal(response.boss,n.boss);
        assert.equal(s.zone,BOSS_ZONES[n.boss]);
        assert.equal(a.step,k);
        assert.equal(sagaWin(s,(n.boss+1)%8),null);
        checkLines(sagaWin(s,n.boss));
        bosses.push(n.boss);
        assert.equal(sagaWin(s,n.boss),null);
      }else if(n.left!==undefined){
        assert.equal(a.step,k);
        const [x,y]=POINTS[n.left];
        checkLines(press(s,-1,{x:x+200,y}));
        assert.equal(a.step,k);
        checkLines(press(s,-1,{x:x+8,y}));
      }else if(n.code){
        press(s,(Number(n.code[0])+1)%n.buttons.length);
        assert.equal(a.motif,0);
        assert.equal(a.step,k);
        for(const key of n.code)checkLines(press(s,+key));
      }else if(n.answers){
        assert.equal(response.choices.length,2);
        checkLines(press(s,branch%2));
        assert.equal(a.decisions[ch],branch%2);
      }else if(n.final){
        assert.ok(response.choices.length>=branch+1);
        if(branch!==2)assert.equal(response.choices.length,2);
        checkLines(press(s,branch));
      }
      if(k===chapter.nodes.length-1){
        assert.equal(a.chapter,ch+1);
        assert.equal(a.step,0);
      }else assert.equal(a.step,k+1);
      s=resume(s);
    }
  }
  assert.deepEqual(bosses,[0,1,2,3,4,5,6,7]);
  assert.equal(beats,61);
  assert.equal(s.sky.saga.ending,branch+1);
  assert.equal(sagaGoal(s).label,FATES[branch].name);
  return s;
}

test("all twelve chapters persist through every step, lock, echo, boss and three endings",()=>{
  const base=begin(fresh());
  let s=adventure(base,0);
  s.sky.saga.bond[0]=60;s.sky.saga.house[0]=true;
  s.cottage.pantry.berry=4;
  const prior=s.sky.saga.album;
  assert.equal(prior,1);
  assert.ok(sagaAct(s,"resetBook").choices);
  assert.equal(s.sky.saga.chapter,12);
  sagaAct(s,"resetBook",0);
  assert.equal(s.sky.saga.cycle,2);
  assert.equal(s.sky.saga.bond[0],60);
  assert.equal(s.sky.saga.house[0],true);
  assert.equal(s.cottage.pantry.berry,4);
  assert.equal(s.sky.saga.album,1);
  assert.ok(s.sky.saga.decisions.every(v=>v===-1));
  assert.equal(s.sky.saga.chapter,0);
  s=adventure(s,1);
  assert.equal(s.sky.saga.album,3);
  sagaAct(s,"resetBook",0);
  s.sky.saga.side.fill(3,0,6);s.sky.saga.bond.fill(60);
  s=adventure(s,2);
  assert.equal(s.sky.saga.cycle,3);
  assert.equal(s.sky.saga.album,7);
  assert.equal(s.sky.saga.side.filter(v=>v===3).length,6);
  assert.equal(sagaAct(s,"fate0").lines,FATES[0].lines);
});

function lamps(start,target){
  // Solve independently of the UI, using the physical neighbouring-switch rule.
  for(let state=0;state<8;state++){
    let cursor=start,sequence=[];
    for(let i=0;i<3;i++)if(state&1<<i){
      sequence.push(i);
      for(let j=0;j<3;j++)if(Math.abs(i-j)<=1)cursor^=1<<j;
    }
    if(cursor===target)return sequence;
  }
  throw Error("Unsolvable circuit");
}

test("36 distinct optional errands, full reloads between puzzles, branches and one-time rewards",()=>{
  assert.equal(TALES.length,36);
  assert.equal(new Set(TALES.map(t=>t.souvenir)).size,36);
  let s=begin(fresh());
  for(let i=0;i<TALES.length;i++){
    island(s,7+Math.floor(i/6));
    const t=TALES[i],a=s.sky.saga,v=t.task;
    assert.equal(a.side[i],0);
    sagaAct(s,"pursue"+i);
    assert.equal(a.track,i);
    assert.ok(press(s).choices);
    assert.equal(a.side[i],0);
    checkLines(press(s,0));
    assert.equal(a.side[i],1);
    s=resume(s);
    const before=s.coins;
    if(v.finds){
      const ids=new Set();
      for(const [name] of v.finds){
        assert.equal(site(s).label,name);ids.add(site(s).id);
        checkLines(press(s));s=resume(s);
      }
      assert.equal(ids.size,3);
    }else if(v.echo){
      const o=sagaSites(s).find(o=>o.id==="plate"+i);
      assert.ok(o);
      checkLines(press(s));assert.equal(s.sky.saga.side[i],1);
      checkLines(press(s,-1,o));
    }else if(v.key){
      s.cottage.pantry[v.key]=0;
      checkLines(press(s,0));assert.equal(s.sky.saga.side[i],1);
      if(i===1){
        s.cottage.pantry[v.key]=1;
        checkLines(press(s,0));
        assert.equal(s.cottage.pantry[v.key],0);
        assert.equal(s.coins,before);
      }else{
        checkLines(press(s,1));
        assert.equal(s.coins,before-v.price);
      }
    }else if(v.code){
      for(const key of v.code){checkLines(press(s,Number(key)));s=resume(s);}
    }else if(v.start!==undefined){
      for(const key of lamps(v.start,v.target)){checkLines(press(s,key));s=resume(s);}
    }else{
      checkLines(press(s,(v.right+1)%v.buttons.length));
      assert.equal(s.sky.saga.side[i],1);
      checkLines(press(s,v.right));
    }
    assert.equal(s.sky.saga.side[i],2);
    const ending=site(s).id;
    assert.equal(press(s).choices.length,2);
    checkLines(press(s,i%2));
    const pay=s.coins;
    sagaAct(s,ending,i%2);
    assert.equal(s.coins,pay);
    assert.equal(s.sky.saga.side[i],3);
    assert.equal(s.sky.saga.notes[i],i%2);
    assert.equal(s.sky.saga.track,-1);
    assert.equal(sagaAct(s,"pursue"+i).title,t.souvenir);
    s=resume(s);
  }
  assert.equal(s.sky.saga.chapter,0);
  assert.equal(s.sky.saga.side.filter(v=>v===3).length,36);
});

test("four friends, twenty two-way letters, gifts, travel, recruitment and house persistence",()=>{
  let s=begin(fresh());
  for(const [i,person] of ALLIES.entries()){
    const p="friend"+i;
    checkLines(sagaAct(s,p));
    assert.equal(s.sky.saga.bond[i],0);
    island(s,8+i);
    assert.ok(sagaSites(s).some(o=>o.friend===i));
    checkLines(sagaAct(s,p));
    checkLines(sagaAct(s,p,0));
    assert.equal(s.sky.saga.party,i);
    assert.ok(!sagaSites(s).some(o=>o.friend===i));
    sagaAct(s,"stay"+i);
    assert.equal(s.sky.saga.house[i],false);
    for(let z=7;z<=12;z++){
      island(s,z);
      const before=s.sky.saga.bond[i];
      checkLines(sagaAct(s,"trip"+i));checkLines(sagaAct(s,"trip"+i));
      assert.equal(s.sky.saga.bond[i],before+9);
    }
    s.cottage.pantry[person.gift]=3;
    for(let j=0;j<3;j++)checkLines(sagaAct(s,"offer"+i));
    s.meals=1;checkLines(sagaAct(s,"meal"+i));
    assert.equal(s.meals,0);assert.equal(s.cottage.pantry[person.gift],0);
    assert.equal(s.sky.saga.bond[i],100);
    checkLines(sagaAct(s,"stay"+i));
    assert.equal(s.sky.saga.house[i],true);
    for(let j=0;j<5;j++){
      const card="letter"+i+"n"+j,odd=j%2;
      const opening=sagaAct(s,card);
      assert.equal(opening.choices.length,2);
      const ore=s.ore;
      checkLines(sagaAct(s,card,odd));
      assert.equal(s.ore,ore+2);
      const replay=sagaAct(s,card,1-odd);
      assert.equal(s.ore,ore+2);
      assert.equal(replay.lines[1][1],opening.choices[odd]);
      s=resume(s);
    }
    checkLines(sagaAct(s,"team"+i));
    assert.equal(s.sky.saga.party,-1);
    island(s,7);
  }
  assert.deepEqual(s.sky.saga.house,[true,true,true,true]);
  const html=sagaPanel(s,(id,label)=>{
    assert.ok(id.startsWith("saga2:"));
    return "<button>"+label+"</button>";
  });
  assert.doesNotMatch(html,/undefined|NaN/);
  assert.match(html,/往来书信/);
});

test("site validation, sanitization, remapped echo controls, district outcomes",()=>{
  const s=begin(fresh());
  assert.deepEqual(s.sky.saga,sagaState());
  assert.deepEqual(s.sky.battle,battleState());
  const a=sagaState({chapter:127,step:-1,party:0,ending:7,track:12.5,side:[{},null],bond:[0,101],house:[true,true]});
  assert.deepEqual(a,sagaState());
  s.sky.saga=sagaState({chapter:1,step:1});
  s.sky.keymap={Digit0:"KeyF",KeyF:"Digit0"};
  assert.match(press(s).lines[1][1],/按 F .*按 0/);
  const pos=site(s);
  island(s,9);
  sagaAct(s,pos.id,0,POINTS[3]);
  assert.equal(s.sky.saga.step,1);
  s.sky.saga=sagaState({chapter:8,decisions:[0,0,0,0,0]});
  const landmark=sagaSites(s).find(o=>o.id==="after9");
  const ore=s.ore;
  sagaAct(s,landmark.id);
  sagaAct(s,landmark.id);
  assert.equal(s.ore,ore+3);
  s.sky.saga.decisions[4]=1;
  assert.notEqual(sagaSites(s).find(o=>o.id==="after9").label,landmark.label);
});

test("2.0 · replay tape, walking, nearest-site interaction and scene dispatch at all 11 echo gates",async()=>{
  const {Game}=await import("../js/engine.js");
  const {cloudEvent,cloudAction}=await import("../js/cloud2.js");
  let tested=0;
  function play(s,left){
    const g=new Game(s,(k,o)=>{if(k==="sky2")cloudEvent(env,"site",o);});
    let saved=false,scene="";
    const env={g,show(key){scene=key;},save(){saved=true;}};
    const plate=sagaSites(s).find(o=>o.id.startsWith(left));
    const target=site(s);
    Object.assign(g.p,{x:plate.x,y:plate.y});
    for(let j=0;j<480;j++)g.tick(1/120,{});
    const dx=target.x-plate.x,dy=target.y-plate.y,r=Math.hypot(dx,dy);
    const input={x:dx/r,y:dy/r};
    for(let j=0;j<320&&Math.hypot(g.p.x-target.x,g.p.y-target.y)>8;j++)g.tick(1/120,input);
    assert.equal(g.nearby()?.id,target.id);
    cloudAction(env,"sky:echo");
    assert.ok(Math.hypot(g.echo2.actor.x-plate.x,g.echo2.actor.y-plate.y)<10);
    g.interact();
    assert.equal(scene,"scene2");
    assert.ok(saved);
    tested++;
  }
  SAGA.forEach((c,chapter)=>c.nodes.forEach((n,step)=>{
    if(n.left===undefined)return;
    const s=fresh();island(s,c.zone);
    s.sky.saga=sagaState({chapter,step});
    play(s,"platebook");
    assert.equal(s.sky.saga.step,step+1);
  }));
  TALES.forEach((t,i)=>{
    if(!t.task.echo)return;
    const s=fresh();island(s,7+Math.floor(i/6));
    s.sky.saga=sagaState({side:TALES.map((_,j)=>j===i?1:3),track:i});
    play(s,"plate"+i);
    assert.equal(s.sky.saga.side[i],2);
  });
  assert.equal(tested,11);
});
