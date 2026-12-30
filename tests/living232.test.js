import test from "node:test";
import assert from "node:assert/strict";
import {Game} from "../js/engine.js";
import {fresh,stats} from "../js/story.js";
import {FIXED_DT as h} from "../js/perf.js";
import {spiritStep,castSpirit,guardSpirit,visitSpirit,onRoad} from "../js/spiritAI217.js";
import {drawSpirit,prepareSpirits,spiritEffects} from "../js/spiritArt217.js";
import {pose231,sheets231} from "../js/guardian231.js";
import {pounce232} from "../js/living232.js";
import {makeSites} from "../js/estateMap.js";
import {stepTravel,newGait} from "../js/motion.js";
import {LumiRig} from "../js/rig.js";

const clear={night:false,weather:"clear"};
function scene(id){
 const s=fresh();
 s.spirits.pack[id].owned=true;s.spirits.active=id;
 return {s,p:{x:450,y:465,face:1,gait:newGait(),drawn:0},sky:{...clear}};
}
function wait(w,seconds,inside=false){
 for(let k=0;k<Math.round(seconds/h);k++)visitSpirit(w,h,1,inside);
 return w.spirit;
}
function arena(id,awakened=true){
 const {s}=scene(id),g=new Game(s);s.stage=4;g.load(1);
 s.veil232={evolved:awakened?1<<id:0};
 s.spirits.auto=false;s.spirits.pack[id].xp=180;
 g.mobs=g.mobs.slice(0,2);
 for(const [k,m] of g.mobs.entries()){m.x=g.p.x+93+k*53;m.y=g.p.y;m.hp=m.max=10000;}
 const st=stats(g.s);
 const step=n=>{while(n-->0)spiritStep(g,h,clear,st);};
 step(1);return {g,s,st,step};
}
test("四灵会在水边玩水、扑蝶、落肩与试探，走开立即打断",()=>{
 const dragon=scene(0);
 assert.notEqual(wait(dragon,2).kind,"splash");
 dragon.area="pier";assert.equal(wait(dragon,.32,true).kind,"splash");
 const wave=dragon.spirit.splashX;assert.ok(Number.isFinite(wave));
 const road=scene(0);road.p.x=214;road.p.y=624;
 for(let k=0;k<280;k++)onRoad(road,h,0);
 assert.equal(road.spirit.kind,"splash");
 const tiger=scene(1);
 assert.equal(wait(tiger,3.71).kind,"chase");assert.ok(tiger.spirit.air>25);
 assert.equal(pounce232(1.85),0);assert.ok(pounce232(.7)>.98);
 const bird=scene(2);assert.equal(wait(bird,11.8).kind,"shoulder");
 assert.ok(Math.abs(bird.spirit.y-bird.p.y+57)<4);
 assert.ok(bird.spirit.landing>.95);
 const turtle=scene(3);assert.equal(wait(turtle,7).kind,"retreat");
 assert.equal(wait(turtle,1).kind,"peek");
 for(const w of [bird,turtle,tiger,dragon]){
   w.p.x-=5;visitSpirit(w,h,1);assert.equal(w.spirit.kind,"follow");assert.equal(w.spirit.idle,0);
 }
 const retreat=pose231({},3,1,false,0,0,"retreat",-1,0,1);
 assert.ok(retreat.hx<-10&&retreat.blink);
 assert.equal(pose231({},3,1,false,0,0,"peek",-1,0,.6).shy,0);
});
test("小屋各自寻找偏爱的休息处，不阻断主动探索或把姿势写入存档",()=>{
 const seen=new Set();
 for(let i=0;i<4;i++){
   const w=scene(i);w.area="room";w.list=makeSites("room",w.s);
   const o=wait(w,12,true);assert.equal(o.kind,"nap");assert.ok(o.x>83&&o.y>272);
   assert.ok(Math.hypot(o.nestX-o.x,o.nestY-o.y)<4);
   seen.add(Math.round(o.x));
   assert.doesNotMatch(JSON.stringify(w.s),/nestX|landing|echoLeft|hintTime|motionTime/);
   w.p.y-=3;assert.equal(wait(w,h,true).kind,"follow");
 }
 assert.equal(seen.size,4);
 const w=scene(2);w.treasure218={x:555,y:470};
 assert.equal(wait(w,1).kind,"find");assert.equal(wait(w,11).kind,"shoulder");
 w.treasure218={x:225,y:430,danger:true};assert.equal(wait(w,h).kind,"alert");
});
test("受伤迎敌动作不重复吸收伤害，神兽不会常驻警戒",()=>{
 const {g,s,step}=arena(1);
 s.hp-=2;step(1);assert.equal(g.spirit.kind,"defend");
 assert.equal(guardSpirit(g,76),76);
 step(120);assert.equal(g.spirit.kind,"alert");assert.equal(g.spirit.guard,0);
});
test("进化保留基础段数、冷却和命中确认，青龙首击治疗一次，玄武增盾延时",()=>{
 for(const flag of [false,true]){
   const {g,s,st,step}=arena(0,flag);
   const hp=s.hp=Math.round(st.max/2);
   assert.ok(castSpirit(g));step(104);
   assert.equal(s.hp,hp+(flag?Math.round(st.max*.04):0));
   assert.equal(g.spirit.cast.turn,2);
   const t=arena(3,flag);
   assert.ok(castSpirit(t.g,true));t.step(50);
   assert.equal(t.g.spirit.shield,Math.ceil(t.st.max*(flag?.22:.16)));
   t.step(625);assert.equal(t.g.spirit.brace>0,flag);t.step(120);assert.equal(t.g.spirit.brace,0);
 }
 const {g,s,st,step}=arena(0);s.hp=Math.round(st.max/2);
 const hp=s.hp;castSpirit(g);g.mobs[0].phaseInv=1;step(110);assert.equal(s.hp,hp);
});
test("进化白虎只追原目标，朱雀只在原地爆发，离开落点和失效目标不受伤",()=>{
 for(const i of [1,2])for(const evolved of [false,true]){
   const {g,s,step}=arena(i,evolved);
   const [a,b]=g.mobs, hits=[];
   const damage=g.damage.bind(g);
   g.damage=(m,n,...args)=>{if(m===a)hits.push(n);damage(m,n,...args);};
   assert.ok(castSpirit(g));const cd=s.spirits.cd;
   step(124);assert.equal(g.spirit.cast.turn,i===1?1:2);
   assert.equal(hits.length,(i===1?1:2)+(evolved?1:0));
   if(evolved)assert.ok(Math.abs(hits.at(-1)-hits[0]*(i===1?.55:.42))<1);
   if(i===1)assert.equal(b.hp,b.max);
   assert.ok(Math.abs(s.spirits.cd-cd+124*h)<.02);
   const probe=arena(i);castSpirit(probe.g);probe.step(72);
   const m=probe.g.mobs[0],hp=m.hp;m.x+=325;
   probe.step(53);assert.equal(m.hp,hp);
 }
});
test("露弥先看向正在撒娇的伙伴，骤停后衣裙和发丝分开回落，战斗时清除惯性",()=>{
 const w=scene(1),rig=new LumiRig(),p=w.p;
 for(let k=0;k<120;k++){
   stepTravel(p,h*253,h*45,h,258,1);rig.update(p,h,1,false,-1,false,{weather:"storm"});
 }
 assert.ok(rig.flow232.water>.89);assert.notEqual(rig.flow232.hem,rig.flow232.pull);
 stepTravel(p,-h*253,0,h,258,1);rig.update(p,h);
 assert.ok(Math.abs(rig.flow232.sway)>.5);
 stepTravel(p,0,0,h,258,1);rig.update(p,h);
 assert.ok(Math.abs(rig.flow232.drop)>.005);
 p.hitTimer=.3;rig.update(p,h);assert.equal(rig.flow232.pull,0);
 rig.reset();p.hitTimer=0;p.gait=newGait();p.brake=0;w.s.spirits.pack[1].mood=3;
 for(let k=0;k<236;k++){visitSpirit(w,h,1);rig.update(p,h);}
 assert.equal(w.spirit.kind,"stroke");assert.ok(Math.abs(rig.acting.gaze)>.52);
 p.x+=4;visitSpirit(w,h,1);rig.update(p,h);assert.equal(rig.flow232.touch,0);
});
test("十二种形态和进化饰品在两档特效下共用缓存，追加演出不污染画布",()=>{
 const {document,Path2D}=globalThis;
 let allocated=0,painted=0;
 const stack=[];
 function check(...args){for(const x of args)if(typeof x==="number")assert.ok(Number.isFinite(x));}
 function ramp(){allocated++;return {addColorStop(){}};}
 const c=new Proxy({
   globalAlpha:.72,createRadialGradient:ramp,createLinearGradient:ramp,
   drawImage(im,...args){assert.ok(im);check(...args);painted++;},
   save(){stack.push(this.globalAlpha);},restore(){assert.ok(stack.length);this.globalAlpha=stack.pop();}
 },{get:(target,key)=>key in target?target[key]:check});
 try{
   globalThis.document={createElement(){allocated++;return {getContext:()=>c};}};
   globalThis.Path2D=class{constructor(){allocated++;}};
   prepareSpirits(Object.fromEntries(sheets231.map(name=>[name,{}])));
   const before=allocated;
   for(let i=0;i<4;i++){
     const {g,s,step}=arena(i);
     const o=g.spirit;
     s.spirits.pack[i].gear=15;
     for(const skin of [0,1,2])for(const lite of [false,true]){
       s.spirits.pack[i].skin=skin;
       for(const gesture of ["shoulder","chase","splash","nest","nap","defend","stroke","peek"]){
         o.kind=gesture;o.motionTime=.53;o.guard=.61;
         const prev=painted;
         drawSpirit(c,o,s,g.p,2,lite);spiritEffects(c,o,g.p,lite);
         assert.ok(painted>prev);assert.equal(stack.length,0);assert.equal(c.globalAlpha,.72);
       }
     }
     castSpirit(g,true);
     for(let frame=0;frame<166;frame+=4){
       step(4);drawSpirit(c,o,s,g.p,2,false);spiritEffects(c,o,g.p,false);
       assert.equal(stack.length,0);assert.equal(c.globalAlpha,.72);
     }
   }
   assert.equal(before,allocated);
 }finally{
   if(document===undefined)delete globalThis.document;else globalThis.document=document;
   if(Path2D===undefined)delete globalThis.Path2D;else globalThis.Path2D=Path2D;
 }
});
