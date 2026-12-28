import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { Game } from "../js/engine.js";
import { fresh } from "../js/story.js";
import { FIXED_DT } from "../js/perf.js";
import { WEAPONS } from "../js/arsenal.js";
import { StageFX } from "../js/vfx.js";
import { paintRelease } from "../js/nightfall215.js";

function trial(w,lite=false) {
  const fx=new StageFX(),view={vfx:fx,freeze:0};
  fx.lite=lite;
  const events=[];
  const g=new Game(fresh(),(event,...args)=>{
    if(event==="zone") fx.reset();
    if(event==="fx") { events.push(args[0]); fx.event(view,...args); }
  });
  g.spar("dummy");
  g.command("weapon"+w);
  assert.equal(g.p.ars.weapon,w);
  return {g,fx,events};
}
function tick(g,n) {
  for(let i=0;i<n;i++)g.tick(FIXED_DT);
}
const finish=e=>e.kind==="dragon"||e.kind==="release";

test("R / 满龙息 K · 六种真实架势各自收招，71 步命中一次，伤害与消耗一致",()=>{
  const damage=new Set();
  for(const key of ["ultimate","skill"]) for(const lite of [false,true]) {
    for(const [w,weapon] of WEAPONS.entries()) {
      const {g,fx,events}=trial(w,lite);
      g.command(key);
      assert.equal(g.p.energy,0);
      assert.equal(fx.nightfall.running,!lite);
      assert.equal(fx.castForm,w);
      if(!lite)assert.equal(fx.nightfall.form,w);
      tick(g,70);
      assert.equal(g.arena.stats.totalDamage,0);
      assert.ok(!fx.items.some(finish));
      tick(g,1);
      assert.ok(g.arena.stats.totalDamage>0);
      damage.add(g.arena.stats.totalDamage);
      assert.equal(g.p.rating.feed.label,weapon.ultimate);
      assert.equal(fx.castForm,null);
      const results=fx.items.filter(finish);
      assert.equal(results.length,1);
      assert.equal(results[0].form,w);
      assert.equal(results[0].kind,w?"release":"dragon");
      assert.equal(results[0].life,weapon.release);
      assert.ok(fx.items.some(e=>e.kind==="ring" && e.r===370));
      tick(g,40);
      assert.equal(events.filter(e=>e==="nova").length,1);
      assert.equal(g.s.arsenal.weapon,0);
    }
  }
  assert.equal(damage.size,1);
  assert.equal(new Set(WEAPONS.map(x=>x.ultimate)).size,6);
});

test("试剑切换、电影失效、关闭演出及重置不会串武器，普通武技不会放出必杀",()=>{
  const {g,fx}=trial(4);
  g.command("ultimate");
  fx.nightfall.stop();
  fx.lite=true;
  g.command("weapon1");
  tick(g,108);
  const moon=fx.items.find(finish);
  assert.equal(moon.form,4);
  const {x,y,face}=moon;
  g.command("weapon1");
  assert.equal(g.p.ars.weapon,1);
  g.p.x+=30; g.p.face=-face;
  assert.deepEqual([moon.form,moon.x,moon.y,moon.face],[4,x,y,face]);
  g.p.energy=100;g.command("ultimate");tick(g,71);
  assert.deepEqual(fx.items.filter(finish).map(e=>e.form),[4,1]);
  const v={c:{save(){},restore(){}}};
  for(let i=0;i<155;i++)fx.paint(v,{},FIXED_DT,g,true);
  assert.ok(!fx.items.some(finish));
  fx.reset();
  assert.equal(fx.free.length,110);
  assert.equal(fx.castForm,null);
  for(let w=0;w<6;w++){
    const {fx,g}=trial(w);
    g.p.energy=5;g.command("skill");tick(g,128);
    assert.ok(!fx.items.some(finish));
  }
});

test("每把兵器实际绘制不同的透明图层，前后景各自平衡，不在战斗帧创建渐变",()=>{
  const art={};
  for(const key of ["nocturne215","lance215","lotus215"]){
    assert.ok(existsSync(new URL("../art/"+key+".webp",import.meta.url)));
    art[key]={key};
  }
  const styles=new Set();
  let depth=0,draws=new Set();
  const c=new Proxy({
    globalAlpha:1,
    save(){depth++},
    restore(){assert.ok(depth-->0)},
    drawImage(img,...args){
      assert.ok(img?.key);
      assert.ok(args.every(Number.isFinite));
      draws.add([img.key,...args.slice(0,4)].join("/"));
    },
    createRadialGradient(){assert.fail("unbaked glow")},
    createLinearGradient(){assert.fail("unbaked light")}
  },{get:(target,key)=>target[key]??(()=>{})});
  const v={c,w:1024,h:576};
  for(let form=1;form<6;form++){
    draws=new Set();
    for(const lite of [true,false])for(const front of [false,true]) {
      for(let i=0;i<=60;i++){
        paintRelease(v,art,{form,x:200,y:160,face:lite?-1:1},i/60,front,lite?.26:1.15,lite);
        assert.equal(depth,0);
      }
    }
    assert.ok(draws.size>0);
    styles.add([...draws].sort().join(","));
  }
  assert.equal(styles.size,5);
});
