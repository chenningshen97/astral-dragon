import test from "node:test";
import assert from "node:assert/strict";
import {RainKit,prepareCanopy,reflectedPose} from "../js/rain217.js";
import {LumiRig} from "../js/rig.js";
import {fresh} from "../js/story.js";
import {Game} from "../js/engine.js";
import {setMirrorLook,prepareOutfit} from "../js/wardrobe.js";

test("雨伞 · 走动、转身和收伞，不影响战斗和身法输入",()=>{
 for(const hz of [30,60,120]){
   const k=new RainKit(),p={face:1,vx:231,drawn:0},dt=1/hz;
   for(let i=0;i<hz;i++)k.step(p,"Run","rain",dt);
   assert.ok(k.show&&k.open===1&&k.cord>.3&&k.bank<0);
   p.vx=-231;p.face=-1;
   for(let i=0;i<hz;i++)k.step(p,"Run","rain",dt);
   assert.ok(k.side<-.9&&k.cord<-.3&&k.bank>0);
   for(const state of ["Dash","Charge","Hit","Cast","Guard","Attack2","Fly","Interact","Death"]){
     k.step(p,state,"rain",dt);
     assert.equal(k.show,false);
     for(let i=0;i<hz;i++)k.step(p,"Idle","rain",dt);
     assert.equal(k.show,true);
   }
   for(let i=0;i<hz;i++)k.step(p,"Idle","snow",dt);
   assert.equal(k.show,false);assert.ok(k.frost>.65);
   k.step(p,"Run",null,dt);
   assert.equal(k.frost,0);
   for(let i=0;i<hz;i++)k.step(p,"Idle","rain",dt,true);
   assert.equal(k.cord,0);assert.equal(k.show,true);
   const p2={...p,drawn:.22};
   k.step(p2,"Idle","rain",dt);assert.equal(k.show,false);
   assert.deepEqual(p2,{face:-1,vx:-231,drawn:.22});
 }
});

test("镜夜换装 · 在其他衣橱换装，可正常卸下奖励套装并保留解锁",()=>{
 const s=fresh(),m=s.soundscape.mirror;
 m.wins=1;m.worn=true;setMirrorLook(null,s);
 assert.equal(m.worn,true);
 prepareOutfit(null,s.life.outfit,s.sky);
 assert.equal(m.worn,false);assert.equal(m.wins,1);
});

test("天气 · 伞面预烘焙，积水映像随波移动，无帧内渐变或画布创建",()=>{
 const doc=globalThis.document,path=globalThis.Path2D;
 let warmed=false,depth=0,creates=0;
 const calls=[];
 const c=new Proxy({
   globalAlpha:1,save(){depth++},restore(){depth--},
   createLinearGradient(){assert.equal(warmed,false);return {addColorStop(){}};},
   drawImage(img,...args){assert.ok(args.every(Number.isFinite));calls.push(args);}
 },{get:(o,k)=>o[k]??(()=>{})});
 globalThis.document={createElement(){assert.equal(warmed,false);creates++;return {getContext(){return c}};}};
 globalThis.Path2D=class{constructor(){assert.equal(warmed,false)}bezierCurveTo(){}moveTo(){}quadraticCurveTo(){}};
 try {
   prepareCanopy();warmed=true;prepareCanopy();assert.equal(creates,1);
   const k=new RainKit(),g={p:{x:425,y:235,face:-1,drawn:0}},v={c,rig:{state:"Idle",sprite:{lift:0},acting:{}}};
   for(let i=0;i<130;i++){k.back(v,g,{weather:"storm"},i/120,1/120,false);k.front(v,g.p,i/120);}
   assert.ok(k.cy<g.p.y-120);assert.equal(depth,0);
   calls.length=0;
   reflectedPose(c,{width:1256},7,4,128);
   reflectedPose(c,{width:1256,height:1256},7,4,128,.34);
   assert.equal(calls.length,20);assert.notEqual(calls[0][4],calls[10][4]);
 } finally {globalThis.document=doc;globalThis.Path2D=path;}
});

test("收剑呼气 · 只在实际拔剑后触发，重新出刀当帧终止",()=>{
 const r=new LumiRig(),p=new Game(fresh()).p;
 p.drawn=0;p.peace=3.5;r.update(p,1/120);
 assert.equal(r.acting.exhale,0);
 p.drawn=1;p.peace=0;r.update(p,1/120);
 p.drawn=0;p.peace=3.5;r.update(p,1/120);
 assert.ok(r.acting.exhale>.8);
 p.attack=.15;p.total=.29;p.drawn=1;r.update(p,1/120);
 assert.equal(r.acting.exhale,0);
});
