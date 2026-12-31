import test from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {fresh} from "../js/story.js";
import {StageFX} from "../js/vfx.js";
import {FIXED_DT as dt} from "../js/perf.js";
import {pause242,impactTime242,apply242,tuning242,Lens242,pressure242} from "../js/tempo242.js";
import {flourish242,reaction242,linkSpark242} from "../js/impact212.js";
import {Hunt240} from "../js/hunt240.js";
import {defaultSettings,sanitizeSettings,loadSettings,saveSettings} from "../js/settings.js";

function arena(w=0){
 const fx=new StageFX(),v={freeze:0},audio=[],hits=[];
 const g=new Game(fresh(),(ev,...args)=>{
  if(ev==="flow241")audio.push(args);
  if(ev!=="fx")return;
  if(args[0]==="hit")hits.push({...args[1].hitMeta});
  fx.event(v,...args);
 });
 g.spar("dummy");
 if(w)g.command("weapon"+w);
 const p=g.p,m=g.mobs[0];m.x=p.x+85;m.y=p.y;
 function step(n,attack=false){for(let i=0;i<n;i++)g.tick(dt,{attack});}
 return {g,p,m,fx,v,hits,audio,step};
}

test("六种节奏按接触而非挥空计时，巨剑满蓄可独占 15 tick，群怪不相加",()=>{
 for(let w=0;w<6;w++){
  const {g,p,m,fx,v}=arena(w);
  assert.equal(pause242(w),[4,2,4,2,5,8][w]*dt);
  assert.equal(pause242(w,true),[8,5,9,8,12,15][w]*dt);
  g.swing();
  assert.equal(v.freeze,0);
  for(let i=0;i<15;i++)g.damage(m,4,false,"sword",0,{form:w,swingSerial:1,beat:0});
  assert.equal(fx.stopCount,1);assert.equal(v.freeze,pause242(w));
  fx.update(.41);v.freeze=0;
  g.damage(m,5,false,"sword",0,{form:w,swingSerial:2,beat:4,finisher:true});
  assert.equal(v.freeze,pause242(w,true));
  assert.equal(p.ars.weapon,w);
 }
 const h={form:5,slot241:3,accent241:1,direct242:true,chargeTier:3};
 assert.equal(impactTime242(h,"spell",true),.125);
 assert.equal(impactTime242({...h,accent241:0},"spell",false),0);
 assert.equal(impactTime242({passive242:true},"spell",false,.08),0);
});

test("亮金窗口只为真实按键及下次成功命中结算一次，持续按住和错过不触发",()=>{
 const {g,m,step,p,hits,audio}=arena();
 g.command("attack");step(17);
 const f=g.flow241;
 assert.ok(f.rhythm.window(null,p.attack,p.total,f.clock));
 g.command("flow1");step(26);
 assert.equal(f.rhythm.total,1);
 assert.ok(hits.some(h=>h.linked242));
 assert.equal(audio.filter(v=>v[0]==="link242").length,1);
 assert.ok(p.energy>=18&&p.link242>0);
 assert.ok(p.rating.feed.tags.includes("完美衔接"));
 step(200);assert.equal(f.rhythm.total,1);
 const auto=arena();auto.step(270,true);assert.equal(auto.g.flow241.rhythm.total,0);
 const miss=arena();miss.m.x+=550;miss.g.command("attack");miss.step(16);miss.m.x=miss.p.x+80;
 miss.g.command("flow1");miss.step(31);
 assert.equal(miss.g.flow241.rhythm.total,0);
 assert.ok(m.hp>0);
});

test("同一施法中的自动追击不消耗衔接，也不造成第二次顿帧",()=>{
 const {g,step,m,v,fx}=arena(1);
 g.command("flow2");step(27);
 assert.ok(g.flow241.clone>0);
 v.freeze=0;fx.update(.5);g.flow241.assist(m);
 assert.equal(v.freeze,0);
 assert.equal(g.flow241.rhythm.total,0);
});
test("技能后摇可换武或接普攻，巨剑重劈不能提早翻滚取消",()=>{
 const {g,step}=arena(2);
 g.command("flow2");step(12);g.command("weapon1");assert.equal(g.p.ars.weapon,2);
 step(74);g.command("weapon1");
 assert.equal(g.p.ars.weapon,1);assert.ok(g.p.ars.link>0);
 assert.ok(g.flow241.cd[10]>0);
 const h=arena(5);
 h.g.command("flow3");h.step(148);h.g.command("flowRelease");
 assert.equal(h.g.flow241.cast.stage,3);
 h.step(39);h.g.command("dash");
 assert.equal(h.g.flow241.cast.id,23);
 h.step(40);h.g.command("dash");
 assert.equal(h.g.flow241.cast,null);assert.ok(h.p.dash>0);
 assert.deepEqual(h.audio.filter(a=>a[0]==="tier242").map(a=>a[1]),[2,3]);
});
test("星剑无需天赋也可打出第五击的月牙，换武不改变剑气归属",()=>{
 const {g,p,step,m}=arena();
 const rear=g.spawn(2,p.x+290,p.y);
 rear.speed=0;rear.cool=50;rear.hp=9000;
 p.combo=3;p.chain=.2;g.swing();
 step(28);
 const shot=g.shots.find(b=>b.kind==="swordwave");
 assert.equal(shot.form,0);assert.equal(shot.waveBeat,4);
 assert.ok(shot.hitIds.has(m),"未解锁剑气扩散时，已经砍中的目标不能重复受伤");
 g.command("weapon2");assert.equal(shot.form,0);
 step(50);
 assert.ok(shot.hitIds.has(rear)&&rear.hp<9000,"月牙仍可伤到更远的目标");
});
test("太刀收刀保留斩线，精准格挡触发局部慢放；精简模式下仍能反击",()=>{
 const {g,m,fx,step,hits}=arena(4);
 g.command("flow3");step(72);
 assert.ok(m.seal242>g.time);step(62);
 assert.equal(m.seal242,0);assert.ok(hits.some(h=>h.finisher));
 const b=arena(4);b.p.inv=0;
 b.g.command("flow1");b.step(8);b.g.hurt(18,b.m);b.step(8);
 assert.ok(b.fx.timeScale<1);assert.ok(b.hits.some(h=>h.perfect242));
 try{
  apply242({reducedFx:true});assert.equal(b.fx.timeScale,1);
  const h=arena(4);h.p.inv=0;
  h.g.command("flow1");h.step(6);h.g.hurt(12,h.m);h.step(9);
  assert.ok(h.hits.some(q=>q.perfect242));assert.equal(h.fx.timeScale,1);
 }finally{apply242(defaultSettings());}
 assert.equal(fx.timeScale,1);
});
test("星穹斩击中仍存活的目标只绽放当前兵器的落印",()=>{
 for(let w=1;w<6;w++){
  const {g,fx,m}=arena(w);
  g.damage(m,4,true,"execute",0,{form:w,swingSerial:5,finisher:true});
  const marks=fx.items.filter(e=>e.kind==="flourish242");
  assert.equal(marks.length,1);
  assert.equal(marks[0].form,w);
 }
});

test("六兵终结动作独立、有界，时间不写回，画布栈平衡",()=>{
 const distinct=new Set();
 for(let w=0;w<6;w++){
  const {g,p,fx}=arena(w),m=g.spawn(2,p.x+100,p.y);
  m.hp=1;g.damage(m,6000,true,"sword",0,{form:w,beat:4,finisher:true,swingSerial:123});
  const e=fx.items.find(x=>x.kind==="flourish242");
  assert.equal(e?.form,w);Object.freeze(e);
  let depth=0,calls=0;
  const ctx=new Proxy({globalAlpha:1,save(){depth++},restore(){depth--}},{
   get(o,k){return o[k]??((...v)=>{calls++;assert.ok(!String(k).includes("Gradient"));for(const x of v)assert.ok(Number.isFinite(x));});}
  });
  for(let n=0;n<=24;n++)flourish242(ctx,e,n/24,n%2);
  distinct.add(calls);assert.equal(depth,0);
  linkSpark242(ctx,.4);reaction242(ctx,{volt242:1,heat242:1,weak242:1,armor242:1,seal242:1,angle:0},0,0,.9,false);
  assert.equal(depth,0);
  assert.equal(fx.free.length+fx.items.length,110);
 }
 assert.equal(distinct.size,6);
});
test("破甲看距离、格挡时机与元素弱点；镜头不改物理位置",()=>{
 const h={direct242:true};
 assert.ok(pressure242(2,'sword',h,220)>pressure242(2,'sword',h,81));
 assert.ok(pressure242(4,'parry',{...h,perfect242:true},81)>pressure242(4,'parry',h,81));
 assert.ok(pressure242(3,'spell',h,60,true)>pressure242(3,'spell',h,60));
 const lens=new Lens242(),p=Object.freeze({x:580,y:384});
 lens.follow(1290,640);lens.tap(.2,4);
 for(let i=0;i<28;i++)lens.update(p,{holding:true,charge:.9},dt,false);
 assert.ok(lens.zoom>0&&lens.zoom<.1&&lens.x<=88&&lens.y<=50);
 lens.update(p,null,dt,true);assert.equal(lens.zoom+lens.kx+lens.ky+lens.x+lens.y,0);
});
test("设置接受旧档且不覆盖其他设置，零顿帧与关慢镜均生效",()=>{
 const obj={getItem:k=>obj[k]??null,setItem:(k,v)=>{obj[k]=v}};
 const cfg=sanitizeSettings({shake:.3,musicVolume:.6,quality:"low"});
 assert.equal(cfg.combatSlow,true);assert.equal(cfg.bladeLight,1);assert.equal(cfg.battleFx,1);
 saveSettings({...cfg,hitPause:0,bladeLight:2,battleFx:-1,combatSlow:false},obj);
 try{
  apply242(loadSettings(obj));
  assert.equal(tuning242.blade,1.4);assert.equal(tuning242.shake,.3);assert.equal(tuning242.fx,.35);
  const {g,v,m,fx}=arena();g.damage(m,5,true,"sword",0,{finisher:true});
  fx.event(v,"pop",{x:1,y:1,type:3});assert.equal(fx.timeScale,1);assert.equal(v.freeze,0);
 }finally{apply242(defaultSettings());}
});
test("星轨六猎场沿用各武器音色和停顿，按键区独立于镜头",()=>{
 for(let w=0;w<6;w++){
  const sounds=[];
  const q=new Hunt240(w,{s:{level:14,hp:80,forge217:{hits:[0,0,0,0,0,0]}},d:{blade:w,pair:[0,1],hatched:1},difficulty:"normal",sound:(...a)=>sounds.push(a)});
  q.p.x=725;q.p.y=445;q.next=q.petTimer=55;
  q.key("KeyJ",true);q.key("KeyJ",false);
  for(let i=0;i<66&&!q.hold;i++)q.step(dt);
  assert.ok(q.hold>0);
  for(const cue of ["swing242","strike242"])assert.ok(sounds.some(v=>v[0]===cue&&v[1]===w));
  q.cine242.zoom=.1;q.cine242.x=12;
  q.pointer(720,500);
  if(q.walk)assert.ok(Math.abs(q.walk.x-732)<.001);
 }
});
